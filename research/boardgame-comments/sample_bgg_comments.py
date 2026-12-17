#!/usr/bin/env python3
"""Sample written board-game comments from a local CSV or ZIP. No network."""
import argparse
import csv
import hashlib
import io
import math
import random
import re
import sys
import unicodedata
import zipfile
from collections import Counter, defaultdict
from contextlib import contextmanager
from pathlib import Path

DEFAULT = {"224517": "Brass: Birmingham", "251247": "Barrage",
           "161533": "Lisboa", "342942": "Ark Nova"}
BANDS = ("low", "mid", "high", "unrated")
FIELDS = ("game_id", "game", "rating", "rating_band", "comment")


def key(s):
    s = unicodedata.normalize("NFKC", s).casefold()
    return "".join(c for c in s if c.isalnum())


def positive(s):
    n = int(s)
    if n < 1:
        raise argparse.ArgumentTypeError("must be at least 1")
    return n


@contextmanager
def input_text(source, member):
    if source.suffix.lower() != ".zip":
        if member:
            raise ValueError("--member requires a ZIP input")
        with source.open(encoding="utf-8-sig", newline="") as stream:
            yield stream
        return
    with zipfile.ZipFile(source) as archive:
        choices = [n for n in archive.namelist()
                   if n.lower().endswith(".csv") and not n.startswith("__MACOSX/")]
        if not member:
            review_files = [n for n in choices
                            if re.search(r"review|comment|rating", Path(n).stem, re.I)]
            candidates = review_files or choices
            if len(candidates) != 1:
                raise ValueError("specify --member with one CSV in the ZIP: " + ", ".join(choices))
            member = candidates[0]
        if member not in choices:
            raise ValueError("CSV member not found: " + member)
        with archive.open(member) as binary, io.TextIOWrapper(
                binary, encoding="utf-8-sig", newline="") as stream:
            yield stream


def rating_info(raw):
    try:
        n = float(raw.replace(",", "."))
    except ValueError:
        return "", "unrated"
    if not math.isfinite(n) or not 1 <= n <= 10:
        return "", "unrated"
    return format(n, ".12g"), "low" if n < 6 else "mid" if n < 8 else "high"


def excel_text(value):
    # Prevent untrusted comment/title text from running as a spreadsheet formula.
    if value.lstrip().startswith(("=", "+", "-", "@")) or value.startswith(("\t", "\r", "\n")):
        return "'" + value
    return value


def run(args):
    chosen = dict.fromkeys(map(key, args.game or DEFAULT))
    named_default = {key(name): gid for gid, name in DEFAULT.items()}
    for gid in chosen:
        chosen[gid] = DEFAULT.get(gid, next(
            (v for v in (args.game or []) if key(v) == gid), gid))
    rng = random.Random(args.seed)
    pools = defaultdict(list)
    counts, matched, dropped, duplicate = (Counter() for _ in range(4))
    seen = defaultdict(set)
    csv.field_size_limit(16 * 1024 * 1024)

    with input_text(args.input, args.member) as stream:
        first_line = stream.readline()
        if not first_line.strip():
            raise ValueError("input CSV is empty")
        stream.seek(0)
        try:
            delimiter = csv.Sniffer().sniff(first_line, delimiters=",;\t").delimiter
        except csv.Error:
            delimiter = ","
        reader = csv.DictReader(stream, delimiter=delimiter)
        columns = {key(c): c for c in (reader.fieldnames or [])}
        def pick(*names):
            return next((columns[n] for n in names if n in columns), None)
        id_col = pick("id", "gameid", "bggid", "boardgameid", "objectid")
        name_col = pick("name", "gamename", "boardgamename", "title", "game")
        comment_col = pick("comment", "comments", "commenttext", "review", "reviewtext", "text")
        rating_col = pick("rating", "userrating", "score")
        if not comment_col or not (id_col or name_col):
            raise ValueError("need comment and game ID or name columns; got: "
                             + ", ".join(reader.fieldnames or []))
        for row in reader:
            def read(col):
                return (row.get(col) or "").strip() if col else ""
            raw_id, name = read(id_col), read(name_col)
            match_id = re.fullmatch(r"0*(\d+)(?:\.0+)?", raw_id)
            game_id = str(int(match_id[1])) if match_id else ""
            name_key = key(name)
            group = (game_id if game_id in chosen
                     else name_key if name_key in chosen
                     else named_default.get(name_key) if not game_id
                     else None)
            if group not in chosen:
                continue
            matched[group] += 1
            comment = read(comment_col)
            if len(comment) < args.min_chars:
                dropped[group] += 1
                continue
            fingerprint = hashlib.blake2b(
                " ".join(comment.casefold().split()).encode("utf-8"), digest_size=16).digest()
            if fingerprint in seen[group]:
                duplicate[group] += 1
                continue
            seen[group].add(fingerprint)
            rating, band = rating_info(read(rating_col))
            bucket = (group, band)
            counts[bucket] += 1
            pool = pools[bucket]
            data = (game_id or (group if group.isdecimal() else ""),
                    excel_text(name or chosen[group]), rating, band, excel_text(comment))
            if len(pool) < args.per_game:
                pool.append(data)
            else:
                index = rng.randrange(counts[bucket])
                if index < len(pool):
                    pool[index] = data

    if not any(counts.values()):
        raise ValueError("no eligible comments for " + ", ".join(chosen.values())
                         + "; check --game and --min-chars")
    paths = [args.out / name for name in ("comments_sample.csv", "sample_summary.csv")]
    if args.input.resolve() in [p.resolve() for p in paths]:
        raise ValueError("output must not overwrite the input")
    args.out.mkdir(parents=True, exist_ok=True)
    with paths[0].open("w", encoding="utf-8-sig", newline="") as comments, \
         paths[1].open("w", encoding="utf-8-sig", newline="") as summary:
        output = csv.writer(comments)
        report = csv.writer(summary)
        output.writerow(FIELDS)
        report.writerow(["game", "source_rows", "empty_or_short", "duplicates",
                         "eligible_low", "eligible_mid", "eligible_high", "eligible_unrated",
                         "selected_low", "selected_mid", "selected_high", "selected_unrated"])
        for group, label in chosen.items():
            selected = Counter()
            for band in BANDS:
                rng.shuffle(pools[group, band])
            order = list(BANDS[:3])
            rng.shuffle(order)
            while sum(selected.values()) < args.per_game:
                available = [b for b in order if pools[group, b]]
                if not available:
                    available = ["unrated"] if pools[group, "unrated"] else []
                if not available:
                    break
                for band in available:
                    output.writerow(pools[group, band].pop())
                    selected[band] += 1
                    if sum(selected.values()) == args.per_game:
                        break
            report.writerow([excel_text(label), matched[group], dropped[group], duplicate[group],
                             *(counts[group, b] for b in BANDS), *(selected[b] for b in BANDS)])
            print(f"{label}: {sum(selected.values())}/{sum(counts[group, b] for b in BANDS)} selected"
                  + (" (no matching rows)" if not matched[group] else ""))
    print(f"Output: {paths[0]} and {paths[1]}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path, help="Local UTF-8 CSV or ZIP containing comments CSV")
    parser.add_argument("--member", help="CSV name inside a ZIP with multiple candidate files")
    parser.add_argument("--game", action="append", help="BGG ID or exact title; repeat per game")
    parser.add_argument("--per-game", type=positive, default=100, help="Maximum per game (default 100)")
    parser.add_argument("--min-chars", type=positive, default=1, help="Minimum length (default 1)")
    parser.add_argument("--seed", type=int, default=42, help="Sampling seed (default 42)")
    parser.add_argument("--out", type=Path, default=Path("comments_output"))
    args = parser.parse_args()
    if args.game and not all(key(v) for v in args.game):
        parser.error("--game must be a nonempty ID or title")
    try:
        run(args)
    except (OSError, UnicodeError, csv.Error, ValueError, zipfile.BadZipFile) as exc:
        parser.exit(2, f"Error: {exc}\n")


if __name__ == "__main__":
    main()
