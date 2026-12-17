#!/usr/bin/env python3
"""Scan the archive once for selected editions. Export aggregate counts only."""
import argparse
import csv
import hashlib
import io
import json
import re
import unicodedata
import zipfile
from collections import Counter
from pathlib import Path

TOPICS = {
    "rules": r"rules(?:et)?|rulebook|learning curve|(?:game )?teach(?:ing)?|player aid|iconography|bookkeeping|rules overhead",
    "tempo": r"play ?time|duration|pace|pacing|downtime|down time|analysis paralysis|length(?: of (?:the )?game)?|waiting between turns",
    "interaction": r"(?:player |positive |negative )?interaction|interactivity|shared (?:economy|board|resources)|multiplayer solitaire|blocking|take-that",
    "choices": r"(?:action |strategic |tactical )?choices|(?:strategic |tactical )?decisions|strategy|decision space|strategic depth|action selection|worker placement",
    "luck": r"(?:the )?luck of the draw|luck|randomness|dice|card draw|variance|random draws",
    "replay": r"replayability|replay value|variability|variety|varied setup|asymmetry",
    "theme": r"theme|theming|thematic integration|setting|historical theme|immersion|atmosphere",
    "production": r"components|component quality|art(?:work)?|graphic design|board layout|production quality|table presence",
    "scoring": r"(?:final |endgame |end game )?scoring|scoring system|endgame|end game|victory points|point salad",
    "setup": r"setup|set-up|teardown|tear-down|pack-up|setup time|set-up time",
    "balance": r"balance|player balance|first.player advantage|runaway leader|snowballing|catch-up mechanism",
}
PRAISE_VERB = ("love|loved|like|liked|enjoy|enjoyed|appreciate|appreciated|"
               "really enjoy|really like|really love|was impressed by|am impressed by")
CRITIC_VERB = (r"hate|hated|dislike|disliked|struggled with|was disappointed by|don't like|"
               r"do not like|didn't like|did not like|don't enjoy|did not enjoy")
POS_END = (r"great|excellent|fantastic|wonderful|clever|elegant|rewarding|fun|refreshing|"
           r"intuitive|clear|easy to learn|easy to teach|smooth|engaging|well balanced|"
           r"beautiful|impressive|brilliant|enjoyable|fair")
NEG_END = (r"confusing|clunky|frustrating|tedious|boring|unclear|unintuitive|"
           r"fiddly|overcomplicated|overlong|too long|too slow|too heavy|too random|"
           r"too punishing|too complex|too many|unfair|broken|poor|bad|awful|"
           r"hard to learn|hard to teach|difficult to teach|difficult to learn|disappointing|"
           r"overwhelming|draggy|a slog")
ADVERB = r"(?:(?:really|very|quite|a bit|incredibly|surprisingly|extremely|pretty|rather|too)\s+)?"
BE_VERB = r"(?:is|are|was|were|feels?|felt|seems?|seemed)"
MODIFIER = r"(?:(?:the|its|this game's|some of the|overall|actual|entire|core)\s+)?"
CATCH_NEG_POS = re.compile(r"\b(?:not|never|hardly|barely|no longer|don't|didn't|doesn't)\b", re.I)
SPECIAL = {
    "rules": (r"\beasy to (?:teach|learn)\b|\bclear (?:rules|rulebook)\b",
              r"\bhard to (?:teach|learn)\b|\bsteep learning curve\b|\bconfusing (?:rules|rulebook)\b"),
    "tempo": (r"\bno downtime\b|\bminimal downtime\b|\b(?:fast|quick) paced\b",
              r"\btoo much downtime\b|\btoo much analysis paralysis\b|\bgame (?:drags|dragged)\b"),
    "interaction": (r"\b(?:great|excellent|fantastic) (?:player )?interaction\b",
                    r"\b(?:too little|not enough|too much) (?:player )?interaction\b|\binteraction (?:is|was) lacking\b"),
    "replay": (r"\b(?:excellent|great|high) replay(?:ability| value)\b",
               r"\b(?:low|little|poor|no) replay(?:ability| value)\b"),
    "production": (r"\bbeautiful artwork\b|\bexcellent components\b", r"\bpoor components\b|\bcheap components\b"),
    "balance": (r"\bvery well balanced\b", r"\bfeels unbalanced\b|\btoo much first.player advantage\b"),
}


def key(s):
    return "".join(c for c in unicodedata.normalize("NFKC", s).casefold() if c.isalnum())


def setup_matchers():
    result = {}
    for topic, phrase in TOPICS.items():
        anchor = r"\b(?:" + phrase + r")\b"
        extras = SPECIAL.get(topic, (r"(?!x)x", r"(?!x)x"))
        prefix = r"\b(?:i|we)\s+"
        end = r"(?:\s+(?:of (?:the|this) game|in this game))?\s+" + BE_VERB + r"\s+"
        pos = re.compile(prefix + "(?:" + PRAISE_VERB + r")\s+" + MODIFIER + anchor + "|" +
                         anchor + end + ADVERB + "(?:" + POS_END + r")\b|" + extras[0], re.I)
        neg = re.compile(prefix + "(?:" + CRITIC_VERB + r")\s+" + MODIFIER + anchor + "|" +
                         anchor + end + ADVERB + "(?:" + NEG_END + r")\b|" + extras[1], re.I)
        flipped = re.compile(anchor + end + r"(?:not|hardly|never)\s+" + ADVERB +
                             "(?:" + POS_END + r")\b", re.I)
        result[topic] = (re.compile(anchor, re.I), pos, neg, flipped, tuple(re.compile(r, re.I) for r in extras))
    return result


def signals(comment, matcher):
    anchor, pos, neg, flipped, (extra_p, extra_n) = matcher
    p = any(not CATCH_NEG_POS.search(comment[max(0, m.start() - 13):m.start()])
            for m in pos.finditer(comment))
    n = bool(neg.search(comment) or flipped.search(comment))
    # Do not silently drop idioms without the exact topic anchor (for example
    # "hard to teach" or "game drags"). Do not treat "no downtime" as criticism.
    if not (p or n or anchor.search(comment) or extra_p.search(comment) or extra_n.search(comment)):
        return None
    return "mixed" if p and n else "positive" if p else "negative" if n else "unclear"


def score_comment(comment, totals, compiled):
    any_p = any_n = False
    for topic, matcher in compiled.items():
        signal = signals(comment, matcher)
        if signal is None:
            continue
        totals[topic][signal] += 1
        any_p |= signal in ("positive", "mixed")
        any_n |= signal in ("negative", "mixed")
    return any_p, any_n


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("selection", type=Path)
    parser.add_argument("--out", type=Path, default=Path("output"))
    args = parser.parse_args()
    with args.selection.open(encoding="utf-8") as f:
        games = json.load(f)
    if len({g[0] for g in games}) != len(games):
        raise ValueError("Duplicate IDs in selection")
    states = {str(gid): {"id": gid, "name": label, "group": group,
                         "rows": 0, "blanks": 0, "duplicates": 0,
                         "identified": 0, "seen": set(),
                         "topics": {k: Counter() for k in TOPICS}, "observed_names": Counter()}
              for gid, label, group in games}
    compiled = setup_matchers()
    csv.field_size_limit(16 * 1024 * 1024)
    scanned = 0
    with zipfile.ZipFile(args.archive) as z, z.open("bgg-26m-reviews.csv") as f, \
         io.TextIOWrapper(f, encoding="utf-8-sig", newline="") as s:
        rows = csv.reader(s)
        cols = {key(v): i for i, v in enumerate(next(rows, []))}
        id_col, name_col, comment_col = (cols[k] for k in ("id", "name", "comment"))
        last = max(id_col, name_col, comment_col)
        for row in rows:
            scanned += 1
            if len(row) <= last:
                continue
            g = states.get(row[id_col])
            if not g:
                continue
            g["rows"] += 1
            if row[name_col]:
                g["observed_names"][row[name_col].strip()] += 1
            comment = row[comment_col].strip().replace("’", "'")
            if not comment:
                g["blanks"] += 1
                continue
            digest = hashlib.blake2b(" ".join(comment.casefold().split()).encode("utf-8"),
                                    digest_size=16).digest()
            if digest in g["seen"]:
                g["duplicates"] += 1
                continue
            g["seen"].add(digest)
            p, n = score_comment(comment, g["topics"], compiled)
            g["identified"] += bool(p or n)

    args.out.mkdir(parents=True, exist_ok=True)
    reports = []
    missing = []
    bands = ("positive", "negative", "mixed", "unclear")
    with (args.out / "topic_counts.csv").open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["game_id", "title", "group", "unique_comments", "topic", *bands])
        for g in states.values():
            total = len(g["seen"])
            observed = g["observed_names"].most_common(1)
            if not total or not observed or key(observed[0][0]) != key(g["name"]):
                missing.append([g["id"], g["name"], observed[0][0] if observed else None])
                continue
            positive, negative = [], []
            for t, counts in g["topics"].items():
                w.writerow([g["id"],g["name"],g["group"],total,t,*(counts[b] for b in bands)])
                if counts["positive"]:
                    positive.append([t, counts["positive"]])
                if counts["negative"]:
                    negative.append([t, counts["negative"]])
            reports.append({"id":g["id"],"game":g["name"],"comments":total,"explicit":g["identified"],
                            "praise":sorted(positive,key=lambda x:(-x[1],x[0]))[:2],
                            "criticism":sorted(negative,key=lambda x:(-x[1],x[0]))[:2]})
    summary = {"archive_rows_scanned_once":scanned,"games_verified":len(reports),
               "unique_text_comments":sum(g["comments"] for g in reports),
               "comments_with_explicit_signal":sum(g["explicit"] for g in reports),
               "unmatched_ids_or_titles":missing,"games":reports,
               "method":"English phrase matching, not human or model sentiment annotation. Positive/negative are explicit matches; mixed is counted separately per topic. Unclear means a phrase was found without a clear direction, not neutral opinion. Percentages by game use all unique nonblank comments as denominator."}
    (args.out / "batch_summary.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(summary, ensure_ascii=False))
    if not reports:
        raise SystemExit("No selected archive titles matched; check edition IDs and labels")


if __name__ == "__main__":
    main()
