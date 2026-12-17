#!/usr/bin/env python3
"""Aggregate one game's entire comment corpus; never export comment text or usernames."""
import argparse
import csv
import hashlib
import io
import json
import math
import re
import sys
import zipfile
from collections import Counter
from pathlib import Path

PATTERNS = {
    "interaction_general": r"\b(?:player interaction|interactivity|interactive|positive interaction|negative interaction|multiplayer solitaire|no interaction|lack of interaction)\b",
    "mutual_benefit": r"\b(?:positive (?:player )?interaction|mutual(?:ly)? benefit(?:s|icial)?|win[- ]win|"
                      r"benefit(?:s|ing)? (?:both players|my opponent|your opponent|other players|everyone)|"
                      r"other players use your|opponents use your|using each other['’]s|use each other['’]s)\b",
    "shared_resource_or_network": r"\b(?:shared (?:economy|market|network|resources|infrastructure)|"
        r"(?:other players['’]|another player['’]s|opponents?['’]s?|each other['’]s) (?:coal|iron|beer|resources|canals?|rails?|railroads?|links?|network|industries|brewer(?:y|ies))|"
        r"(?:use|used|using|take|took|taking|consume|consumed|consuming) (?:their|my|your|someone else['’]s) (?:coal|iron|beer|resources))\b",
    "blocking_space": r"\b(?:block(?:ed|ing) (?:me|my|you|your|a|the|each other)|cut (?:me|you|them) off|"
        r"(?:grabbed|took|takes|taking|fight(?:ing)? for|jockeying for) (?:my|your|the last|the same)?\s*(?:spot|space|slot)|"
        r"(?:fight|race|competition) for (?:space|spots|routes|links)|blocking|blocked)\b",
    "adaptation": r"\b(?:adapt(?:s|ing|ation)? (?:to|your)|adjust(?:ing)? (?:your|my|our) (?:plans?|strateg(?:y|ies))|"
        r"(?:change|changing|rethink(?:ing)?|rework(?:ing)?) (?:my|your|their|our) (?:plans?|strateg(?:y|ies))|"
        r"backup plans?|back-up plans?|pivot(?:ing)?|tactical flexibility)\b",
    "plan_derailed": r"\b(?:(?:plans?|strategy) (?:fell apart|fall apart|were ruined|was ruined|was blocked|got blocked)|"
        r"(?:ruin(?:ed|s)?|wreck(?:ed|s)?|foil(?:ed|s)?|upend(?:ed|s)?|disrupt(?:ed|s)?) (?:my|your|their|the) plans?|"
        r"nothing (?:useful )?(?:left )?to do|(?:lost|lose) (?:my|your|a|a whole) turn|wast(?:ed|e) (?:my|your|a|a whole) turn)\b",
    "rules_friction": r"\b(?:fiddly|overcomplicated|rules overhead|rules (?:are|were) (?:confusing|complicated|unclear)|"
        r"hard to (?:teach|learn|remember)|difficult to (?:teach|learn|remember)|steep learning curve|bookkeeping|"
        r"unintuitive|counterintuitive)\b",
    "downtime": r"\b(?:analysis paralysis|downtime|down time|long turns|waiting between turns|"
        r"wait(?:ing|ed)? (?:a long time|too long)|slow(?:s|ed)? (?:the game|play) down)\b",
    "scarcity_or_supply": r"\b(?:resource scarcity|shortage of (?:coal|beer|iron)|not enough (?:coal|beer|iron|resources)|"
        r"no (?:more )?(?:beer|coal|iron) (?:left|available)|ran out of (?:coal|beer|iron)|"
        r"beer (?:supply|shortage|bottleneck)|scarce (?:resources|beer|coal|iron))\b",
    "beer_mechanic": r"\b(?:beer|brewer(?:y|ies))\b",
    "replay": r"\b(?:replayability|replay value|played it again|want to play (?:it )?again|"
        r"never the same (?:game|twice)|different every (?:game|time))\b",
}
OPINION = re.compile(
    r"(?P<praises_interaction>\b(?:(?:love|loved|enjoy|enjoyed|like|liked|appreciate) (?:the |how much )?(?:player |positive )?(?:interaction|interactivity)|"
    r"(?:player interaction|interactivity) (?:is|was) (?:great|excellent|fantastic|fun|refreshing))\b)"
    r"|(?P<insufficient_interaction>\b(?:not enough (?:player )?interaction|wish (?:it|there) (?:had|was|were) more (?:player )?interaction|"
    r"too little (?:player )?interaction|wanted more (?:player )?interaction)\b)"
    r"|(?P<too_punishing>\b(?:too punish(?:ing|ment)|overly punish(?:ing|ment)|too brutal|overly brutal|too unforgiving)\b)"
    r"|(?P<likes_adaptation>\b(?:love|loved|enjoy|enjoyed|like|liked) (?:having to |being forced to )?(?:adapt(?:ing)?|pivot(?:ing)?|adjust(?:ing)? (?:my|your) plans?)\b)",
    re.I,
)
COMPILED = {k: re.compile(v, re.I) for k, v in PATTERNS.items()}
HEADERS = ("id", "name", "rating", "comment")
BANDS = ("low", "mid", "high", "unrated")


def rating_band(value):
    try:
        n = float(value)
    except ValueError:
        return "unrated"
    if not math.isfinite(n) or not 1 <= n <= 10:
        return "unrated"
    return "low" if n < 6 else "mid" if n < 8 else "high"


def calculate(rows, game_id):
    headers = {field.strip().casefold(): i for i, field in enumerate(next(rows, []))}
    if set(HEADERS) - headers.keys():
        raise ValueError(f"Unexpected columns: {list(headers)!r}")
    id_i, name_i, rate_i, comment_i = (headers[k] for k in HEADERS)
    source_rows = blanks = duplicates = 0
    name = str(game_id)
    seen = set()
    counts = Counter()
    tags = {k: Counter() for k in COMPILED}
    opinions = {k: Counter() for k in OPINION.groupindex}
    cross = Counter()
    matched_any = 0

    wanted = str(game_id)
    last_col = max(id_i, name_i, rate_i, comment_i)
    for row in rows:
        if len(row) <= id_i or row[id_i] != wanted:
            continue
        if len(row) <= last_col:
            raise ValueError(f"Truncated data row for game ID {game_id}")
        source_rows += 1
        name = row[name_i] or name
        comment = row[comment_i].strip()
        if not comment:
            blanks += 1
            continue
        normalized = " ".join(comment.casefold().split())
        fingerprint = hashlib.blake2b(normalized.encode("utf-8"), digest_size=16).digest()
        if fingerprint in seen:
            duplicates += 1
            continue
        seen.add(fingerprint)
        band = rating_band(row[rate_i])
        counts[band] += 1
        hit = {k for k, matcher in COMPILED.items() if matcher.search(comment)}
        for topic in hit:
            tags[topic][band] += 1
        matched_any += bool(hit)
        for k in {m.lastgroup for m in OPINION.finditer(comment)}:
            opinions[k][band] += 1
        for first, second in (
            ("blocking_space", "adaptation"), ("blocking_space", "plan_derailed"),
            ("shared_resource_or_network", "mutual_benefit"),
            ("scarcity_or_supply", "plan_derailed"), ("rules_friction", "downtime"),
        ):
            if first in hit and second in hit:
                cross[f"{first}+{second}"] += 1

    def summary(counter):
        return {"total": sum(counter.values()), **{b: counter[b] for b in BANDS}}

    if not seen:
        raise ValueError(f"No nonblank comments found for game ID {game_id}")
    return {"game": name, "id": game_id, "total_game_rows": source_rows,
            "blank_comments": blanks, "duplicate_comments": duplicates,
            "unique_text_comments": len(seen), "comments_by_rating": summary(counts),
            "comments_matching_any_topic": matched_any,
            "topics": {k: summary(v) for k, v in tags.items()},
            "explicit_wording_signals": {k: summary(v) for k, v in opinions.items()},
            "same_comment_cooccurrence": dict(cross),
            "method": "All text comments for the BGG ID, deduplicated by case and whitespace. English phrase matches, not a census of opinions. Different tags can overlap. A missed phrase is not proof of no opinion. Rating bands describe the game's rating given with the comment, not whether the specific mechanic is liked. No text or usernames are exported."}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("--game-id", type=int, required=True)
    parser.add_argument("--out", type=Path, default=Path("output/game_summary.json"))
    args = parser.parse_args()
    csv.field_size_limit(16 * 1024 * 1024)
    if zipfile.is_zipfile(args.archive):
        with zipfile.ZipFile(args.archive) as z, z.open("bgg-26m-reviews.csv") as f, \
             io.TextIOWrapper(f, encoding="utf-8-sig", newline="") as s:
            report = calculate(csv.reader(s), args.game_id)
    else:
        with args.archive.open(encoding="utf-8-sig", newline="") as s:
            report = calculate(csv.reader(s), args.game_id)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False))


if __name__ == "__main__":
    main()
