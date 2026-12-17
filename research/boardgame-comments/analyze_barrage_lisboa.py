#!/usr/bin/env python3
"""Read the archive once and report separately on Barrage and Lisboa."""
import argparse
import csv
import io
import itertools
import json
import re
import zipfile
from pathlib import Path
import analyze_bgg_game as base

PROFILES = {
    251247: {
        "water_geography": r"\b(?:upstream|downstream|water flow|water rights?|headwaters?|river basins?|water drops?)\b",
        "water_denial": r"\b(?:(?:steal(?:ing)?|stole|den(?:y|ies|ied|ying)|divert(?:s|ed|ing)?|"
                        r"cut(?:s|ting)? off|block(?:s|ed|ing)?|tak(?:e|es|ing)|took) "
                        r"(?:(?:all|the|my|your|their|someone else['’]s|other players['’])\s+){0,3}water|"
                        r"water (?:denial|blocking|scarcity)|dams? (?:cut|cuts|block|blocks|deny|denies))\b",
        "construction_wheel": r"\b(?:construction wheel|resource wheel|building wheel|rondel)\b",
        "action_pressure": r"\b(?:turn order|worker placement|action spaces?|first player|"
                            r"starting (?:player|position|order)|early (?:dam|lead)|turn-order)\b",
        "hard_to_recover": r"\b(?:cannot recover|can['’]t recover|hard to recover|couldn['’]t recover|"
                            r"never recovered|snowball(?:s|ing)?|runaway leader|locked out|no way back)\b",
    },
    161533: {
        "earthquake_rebuilding": r"\b(?:earthquake|tsunami|rebuild(?:ing)? (?:the |a )?city|rebuild(?:ing)? lisboa|"
                                r"city (?:reconstruction|rebuilding)|post-disaster|great lisbon earthquake)\b",
        "rubble": r"\b(?:rubble|debris|wreckage)\b",
        "public_buildings_and_shops": r"\b(?:public buildings?|public construction|shops?|store fronts?|storefronts?|"
                                      r"opening (?:a |the )?(?:shop|store)|building plans?)\b",
        "nobles_and_following": r"\b(?:nobles?|marquis|pombal|da maia|(?:follow|following) (?:a |the )?(?:visit|action)|state officials?)\b",
        "decrees_and_scoring": r"\b(?:decrees?|wigs|treasury|endgame scoring|end game scoring|final scoring)\b",
        "learning_material": r"\b(?:player aid|reference sheet|quick reference|teach(?:ing)?|first play|"
                             r"rulebooks?|learning curve|iconography|icons?|rules reference)\b",
    },
}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("--out", type=Path, default=Path("output/pair_summary.json"))
    args = parser.parse_args()
    csv.field_size_limit(16 * 1024 * 1024)
    retained = {str(gid): [] for gid in PROFILES}
    rows_scanned = 0
    with zipfile.ZipFile(args.archive) as z, z.open("bgg-26m-reviews.csv") as f, \
         io.TextIOWrapper(f, encoding="utf-8-sig", newline="") as s:
        rows = csv.reader(s)
        header = next(rows, [])
        id_col = [h.strip().casefold() for h in header].index("id")
        for row in rows:
            rows_scanned += 1
            if len(row) <= id_col:
                continue
            target = retained.get(row[id_col])
            if target is not None:
                target.append(row)

    general = {k: v for k, v in base.COMPILED.items() if k != "beer_mechanic"}
    reports = []
    for gid, profile in PROFILES.items():
        base.COMPILED = {**general, **{name: re.compile(pattern, re.I) for name, pattern in profile.items()}}
        reports.append(base.calculate(itertools.chain([header], retained.pop(str(gid))), gid))
    out = {"archive_rows_scanned_once": rows_scanned, "reports": reports}
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(out, ensure_ascii=False))


if __name__ == "__main__":
    main()
