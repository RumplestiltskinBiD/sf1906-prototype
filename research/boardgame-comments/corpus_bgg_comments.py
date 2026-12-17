#!/usr/bin/env python3
"""Aggregate every CSV row in a BGG archive; publish only per-game statistics."""
import argparse
import csv
import io
import json
import re
import unicodedata
import zipfile
from collections import Counter
from pathlib import Path

COHORTS = {
    "shared_economy": "Brass: Birmingham|Brass: Lancashire|Barrage|Carnegie|Age of Steam|Steam|Hansa Teutonica|Hansa Teutonica: Big Box|Concordia|Food Chain Magnate|Pipeline|Kanban EV|The Great Zimbabwe|Hegemony: Lead Your Class to Victory|Indonesia|Power Grid|Power Grid: Recharged|The Estates|Container|The Cost|Wildcatters|Chicago Express|Imperial|Imperial 2030|Mombasa|Clans of Caledonia|The King Is Dead: Second Edition|Dune: Imperium|Dune: Imperium – Uprising|El Grande|Tigris & Euphrates|Yellow & Yangtze|Babylonia",
    "urban_history": "Lisboa|The Downfall of Pompeii|Frostpunk: The Board Game|Earthquake|San Francisco|San Francisco Cable Car|Suburbia|Suburbia: Collector's Edition|Quadropolis|Keyflower|Caylus|Caylus 1303|Cuba|Glen More II: Chronicles|Obsession|Grand Austria Hotel|Rococo|Rococo: Deluxe Edition|Praga Caput Regni|La Granja|Gùgōng|Orléans|Istanbul|Murano|Boonlake|City of the Big Shoulders|City of the Great Machine|Nanty Narking|Barcelona|London (Second Edition)|New York 1901|The Manhattan Project|The Manhattan Project: Energy Empire|Nucleum",
    "heavy_euro": "On Mars|The Gallerist|Vinhos: Deluxe Edition|CO₂: Second Chance|Weather Machine|Inventors of the South Tigris|Anachrony|Trickerion: Legends of Illusion|Teotihuacan: City of Gods|Tzolk'in: The Mayan Calendar|Tiletum|Tekhenu: Obelisk of the Sun|Tawantinsuyu: The Inca Empire|Darwin's Journey|Bitoku|Messina 1347|Woodcraft|Evacuation|Pulsar 2849|Underwater Cities|S.E.T.I.: Search for Extraterrestrial Intelligence|SETI: Search for Extraterrestrial Intelligence|Revive|Lorenzo il Magnifico|Great Western Trail|Great Western Trail: Second Edition|Great Western Trail: Argentina|The White Castle|The Red Cathedral|Through Ice and Snow|Marco Polo II: In the Service of the Khan|The Voyages of Marco Polo|Troyes|The Castles of Burgundy|The Castles of Burgundy: Special Edition|Le Havre|Agricola|Agricola (Revised Edition)|Caverna: The Cave Farmers|A Feast for Odin|Hallertau|Fields of Arle|At the Gates of Loyang|Nusfjord",
    "contrast_engine": "Ark Nova|Wingspan|Terraforming Mars|Terraforming Mars: Ares Expedition|Lost Ruins of Arnak|Earth|Everdell|Fantastic Factories|Race for the Galaxy|Roll for the Galaxy|Res Arcana|Gizmos|Splendor|7 Wonders|7 Wonders (Second Edition)|7 Wonders Duel|It’s a Wonderful World|It's a Wonderful World|Wyrmspan|Wondrous Creatures|Forest Shuffle|Azul|Cascadia|Calico|Bunny Kingdom|Sagrada|Century: Spice Road|Concordia Venus",
}
RETAIL = {
    "Brass: Birmingham": "https://planszopedia.pl/gra-planszowa/brass-birmingham",
    "Barrage": "https://planszopedia.pl/gra-planszowa/barrage",
    "Carnegie": "https://planszopedia.pl/gra-planszowa/carnegie",
    "Ark Nova": "https://planszopedia.pl/gra-planszowa/ark-nova",
    "Lost Ruins of Arnak": "https://planszopedia.pl/gra-planszowa/zaginiona-wyspa-arnak",
    "Terraforming Mars": "https://planszopedia.pl/gra-planszowa/terraformacja-marsa",
    "Great Western Trail: Second Edition": "https://www.ceneo.pl/125913461",
    "Dune: Imperium – Uprising": "https://www.ceneo.pl/166755472",
}
TOPICS = {
    "shared_economy": r"positive interaction|mutual(?:ly)? benefit(?:s|icial)?|shared resources?|shared infrastructure|opponents?' (?:coal|iron|beer|resources?)|other players?' (?:coal|iron|beer|resources?|network)",
    "blocking": r"blocking|blocked (?:me|my|a spot|the spot|the action)|cut off|took (?:my|the last) (?:spot|space|slot)|denial|worker placement spots?",
    "low_interaction": r"multiplayer solitaire|multi-player solitaire|little interaction|low interaction|lack of (?:player )?interaction|not much (?:player )?interaction|no (?:player )?interaction",
    "tempo_waiting": r"analysis paralysis|downtime|down time|long turns|waiting (?:for|between) turns|waited (?:for|between) turns",
    "plan_change": r"plan (?:fell apart|was ruined|was blocked)|change (?:my|your|their) (?:plan|strategy)|adapt(?:ing)? to (?:other players|opponents)|(?:forced|forces) (?:me|you) to adapt",
    "disaster": r"disasters?|earthquakes?|catastroph(?:e|es|ic)|fires? spread(?:s|ing)?|flood(?:s|ed|ing)?",
    "replay": r"replayabilit(?:y|ies)|replay value|played it again|want to play (?:it )?again",
    "randomness": r"luck of the draw|too random|too much luck|mitigat(?:e|ing) luck|tactical randomness|randomness",
}
TOPIC_RE = re.compile("|".join(r"(?P<%s>\b(?:%s)\b)" % x for x in TOPICS.items()), re.I)
EURO = re.compile(r"worker placement|action drafting|tile placement|pick.up and deliver|"
                  r"network and route building|engine building|rondel|deck. bag. and pool building|"
                  r"resource management|economic|city building|industry / manufacturing|"
                  r"trains|auction", re.I)


def key(s):
    return "".join(c for c in unicodedata.normalize("NFKC", s).casefold() if c.isalnum())


def number(s, default=0.0):
    try:
        n = float(s)
        return n if 0 <= n < 1e9 else default
    except (ValueError, TypeError):
        return default


def source(archive, member):
    return io.TextIOWrapper(archive.open(member), encoding="utf-8-sig", newline="")


def metadata(archive):
    with source(archive, "games_detailed_info2025.csv") as f:
        reader = csv.DictReader(f)
        required = {"id", "name", "type", "usersrated", "yearpublished",
                    "boardgamemechanic", "boardgamecategory", "averageweight"}
        if not required.issubset(reader.fieldnames or []):
            raise ValueError(f"Unknown metadata columns: {reader.fieldnames!r}")
        return {int(row["id"]): row for row in reader if row.get("id", "").isdigit()}


def tier(votes):
    if votes >= 10000:
        return "popular_10000_plus"
    if votes >= 1500:
        return "mid_1500_9999"
    if votes >= 300:
        return "niche_300_1499"
    return "small_below_300"


def safe(s):
    return "'" + s if s.lstrip().startswith(("=", "+", "-", "@")) else s


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("--out", type=Path, default=Path("output"))
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    csv.field_size_limit(16 * 1024 * 1024)
    curated = {}
    for cohort, names in COHORTS.items():
        for name in names.split("|"):
            curated.setdefault(key(name), set()).add(cohort)
    retail = {key(name): url for name, url in RETAIL.items()}
    counters, totals, labels = {}, Counter(), {}

    with zipfile.ZipFile(args.archive) as z:
        games = metadata(z)
        with source(z, "bgg-26m-reviews.csv") as f:
            reader = csv.reader(f)
            cols = {key(name): i for i, name in enumerate(next(reader, []))}
            if not {"id", "name", "rating", "comment"}.issubset(cols):
                raise ValueError("Unexpected reviews CSV columns")
            id_i, name_i, rate_i, comment_i = (cols[k] for k in ("id", "name", "rating", "comment"))
            last = max(id_i, name_i, rate_i, comment_i)
            for row in reader:
                totals["source_rows"] += 1
                if len(row) <= last or not row[id_i].isdigit():
                    totals["unusable_rows"] += 1
                    continue
                gid = int(row[id_i])
                counts = counters.get(gid)
                if counts is None:
                    counts = counters[gid] = Counter()
                    labels[gid] = row[name_i]
                counts["rows"] += 1
                comment = row[comment_i].strip()
                rated = number(row[rate_i])
                if 1 <= rated <= 10:
                    counts["rated"] += 1
                if not comment:
                    continue
                counts["comments"] += 1
                totals["comment_rows"] += 1
                band = ("unrated" if not 1 <= rated <= 10
                        else "low" if rated < 6 else "mid" if rated < 8 else "high")
                counts[band] += 1
                counts.update({m.lastgroup for m in TOPIC_RE.finditer(comment)})

    all_rows, euro_rows, market_rows = [], [], []
    for gid, counts in sorted(counters.items(), key=lambda p: (-p[1]["comments"], p[0])):
        meta = games.get(gid, {})
        name = meta.get("name") or labels[gid]
        k = key(name)
        kind = meta.get("type", "").casefold()
        votes = int(number(meta.get("usersrated")))
        year = int(number(meta.get("yearpublished")))
        weight = number(meta.get("averageweight"))
        categories = (meta.get("boardgamecategory") or "") + " " + (meta.get("boardgamemechanic") or "")
        if counts["comments"] == 0:
            continue
        cohorts = set(curated.get(k, ()))
        if kind != "boardgame":
            cohorts.clear()
        if kind == "boardgame" and (cohorts or (
                votes >= 300 and weight >= 2.0 and EURO.search(categories))):
            cohorts.add("euro_research")
        # Votes and publication age are demand proxies, not sales or in-stock history.
        if "euro_research" in cohorts and votes >= 1500 and 0 < year <= 2023:
            cohorts.add("established_demand_proxy")
        if kind == "boardgame" and k in retail:
            cohorts.add("pl_retail_evidence")
        t = tier(votes)
        row = [gid, safe(name), kind, year or "", votes if meta else "", weight or "",
               t if meta else "", ";".join(sorted(cohorts)), counts["rows"], counts["rated"],
               counts["comments"], *(counts[b] for b in ("low","mid","high","unrated")),
               *(counts[b] for b in TOPICS), retail.get(k, "") if kind == "boardgame" else ""]
        all_rows.append(row)
        if "euro_research" in cohorts:
            euro_rows.append(row)
            totals["euro_comments"] += counts["comments"]
            totals["euro_games_" + t] += 1
        if "established_demand_proxy" in cohorts or "pl_retail_evidence" in cohorts:
            market_rows.append(row)
            totals["market_cohort_comments"] += counts["comments"]
        if cohorts.intersection(COHORTS):
            totals["curated_games"] += 1
            totals["curated_comments"] += counts["comments"]
        if "pl_retail_evidence" in cohorts:
            totals["retail_evidence_games"] += 1

    totals.update(all_games_with_comments=len(all_rows), all_games_or_items_with_rows=len(counters),
                  euro_games=len(euro_rows), market_cohort_games=len(market_rows))
    header = ["bgg_id","game","type","year","bgg_vote_count","bgg_weight","demand_tier",
              "cohorts","archive_rows","archive_valid_ratings","comment_rows","comment_rating_low",
              "comment_rating_mid","comment_rating_high","comment_unrated", *TOPICS, "pl_retail_evidence_url"]
    for filename, rows in (("all_games.csv",all_rows),("euro_research.csv",euro_rows),("market_priority.csv",market_rows)):
        with (args.out / filename).open("w", encoding="utf-8-sig", newline="") as out:
            w = csv.writer(out)
            w.writerow(header)
            w.writerows(rows)
    summary = {"counts": dict(totals), "archive": "bgg-26m-reviews.csv",
               "comment_definition": "Every nonblank comment row with a valid game ID; not unique reviewers or deduped text",
               "topic_definition": "English keyword flags; not sentiment, semantic labels, or confirmed mentions after human review",
               "demand_definition": "BGG vote count and publication date as proxies, not retail sales",
               "retail_definition": "Linked Polish retail/catalog evidence for selected titles only, not continuous stock"}
    (args.out / "summary.json").write_text(json.dumps(summary, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps(summary, ensure_ascii=False))
    if totals["comment_rows"] == 0:
        raise SystemExit("Archive contains no usable comment rows")


if __name__ == "__main__":
    main()
