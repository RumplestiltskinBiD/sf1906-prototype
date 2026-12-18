"""A separate English phrase screen; produces aggregate counts only."""
import csv, json, statistics, sys
from pathlib import Path
import analyze_bgg_batch as scan

scan.TOPICS={
 "price":r"price|price tag|price point|overpriced|affordab(?:le|ility)|expensive|costs? too much|retail price|msrp|value for money|worth (?:the money|every penny)|bang for (?:the|your) buck",
 "availability":r"out of print|out of stock|availability|reprint|restock|hard to find|readily available",
 "player_count":r"(?:[2-6]|two|three|four|five|six)[- ]players?|player count|scal(?:es|ing) (?:well|poorly)",
 "solo":r"solo (?:mode|variant|game|play)|automa|one.player mode",
 "table_space":r"table hog|table space|table footprint|big table|small table|takes up .*? table",
 "setup_storage":r"set[ -]?up|tear[ -]?down|pack[ -]?up|insert|organi[sz]er|storage",
 "readability":r"iconography|icons?|legib(?:le|ility)|font size|text size|player aids?|reference sheets?|tiny text|color ?blind|colour ?blind|symbols",
 "handling":r"fiddly|bookkeeping|upkeep|track(?:ing)? (?:all the|too many)|tedious (?:maintenance|upkeep)",
 "group_fit":r"my group|game group|my family|with (?:my|the) family|my friends|my partner|regular rotation|gets? (?:to the table|played)",
 "language":r"language independen(?:t|ce)|language dependen(?:t|ce)|translation|locali[sz]ation|language barrier|text.heavy"
}
scan.SPECIAL={
 "price":(r"\b(?:affordable|fair price|reasonable price|reasonably priced|good value for money|great value for money|worth the price|worth every penny|worth the money|well worth it|bang for (?:the|your) buck)\b",
           r"\b(?:overpriced|too expensive|price is too high|not worth (?:the price|the money|it at full price)|costs? too much|priced too high|would only buy (?:it )?on sale)\b"),
 "availability":(r"\b(?:readily available|easy to find (?:a copy|in stores))\b",r"\b(?:out of print|out of stock|hard to find (?:a copy|in stores)|impossible to find (?:a copy|in stores)|can't find a copy)\b"),
 "player_count":(r"\b(?:great|best|excellent|plays well|works well|works great) (?:at|with) (?:[2-6]|two|three|four|five|six) players\b|\bscales well\b",
                r"\b(?:drags|too long|too slow|doesn't work|does not work|boring|unplayable|too chaotic) (?:at|with) (?:[2-6]|two|three|four|five|six) players\b|\bscales poorly\b"),
 "solo":(r"\b(?:great|excellent|fun) solo (?:mode|variant|game|play)\b|\bplays well solo\b",r"\b(?:bad|weak|tedious|boring|dull|poor) solo (?:mode|variant|game|play)\b|\bsolo (?:mode|variant) (?:is|was) (?:tedious|boring|too fiddly)\b"),
 "table_space":(r"\b(?:compact footprint|fits on (?:a|our|my) small table)\b",r"\b(?:table hog|takes up too much table space|needs a huge table|doesn't fit on (?:my|our) table|too much table space)\b"),
 "setup_storage":(r"\b(?:easy|quick|fast) set[ -]?up\b|\b(?:easy|quick) to (?:set up|tear down)\b|\b(?:great|excellent) (?:insert|organi[sz]er)\b",
                  r"\b(?:tedious|fiddly|long|painful) set[ -]?up\b|\btakes (?:too long|forever) to (?:set up|pack up)\b|\b(?:terrible|useless) insert\b"),
 "readability":(r"\b(?:clear|intuitive) (?:icons?|iconography|symbols)\b|\b(?:great|excellent|helpful) player aids?\b",
                 r"\b(?:tiny text|hard to read|confusing (?:icons?|iconography|symbols)|illegible text|text is too small|not colou?r.blind friendly)\b"),
 "handling":(r"\b(?:little|minimal|no) bookkeeping\b|\b(?:easy|simple) upkeep\b",
              r"\b(?:too fiddly|very fiddly|too much bookkeeping|tedious upkeep|too much to track)\b"),
 "group_fit":(r"\b(?:a hit with|works great with|a favorite (?:of|with)) (?:my|our) (?:group|family|friends)\b|\b(?:always|often) gets? to the table\b",
              r"\b(?:never|rarely) gets? to the table\b|\b(?:hard|difficult) to get (?:it|this game) to the table\b|\b(?:fell flat with|too heavy for) (?:my|our) (?:group|family|friends)\b"),
 "language":(r"\b(?:language independent|excellent translation|great locali[sz]ation)\b",r"\b(?:bad|poor|terrible) translation\b|\b(?:too text.heavy|language barrier|translation errors?)\b")
}
d=Path("research/boardgame-comments")
files=[d/f"batch-{i:02}-games.json" for i in range(1,4)]+[next(Path("inputs/4").rglob("remaining.json")),next(Path("inputs/5").rglob("top100-selection.json"))]
all_ids={}
top_ids=set()
for k,f in enumerate(files):
    for gid,title,_ in json.loads(f.read_text()):
        all_ids.setdefault(gid,title)
        if k==4 and gid!=436217:
            top_ids.add(gid)
all_ids.pop(436217,None)
assert len(all_ids)==208 and len(top_ids)==99
Path("extended-selection.json").write_text(json.dumps([[gid,title,"top" if gid in top_ids else "outside"] for gid,title in all_ids.items()],ensure_ascii=False))
sys.argv=[sys.argv[0],"input.zip","extended-selection.json"]
scan.main()
games={}
with Path("output/topic_counts.csv").open(encoding="utf-8-sig",newline="") as f:
    for r in csv.DictReader(f):
        g=games.setdefault(int(r["game_id"]),{"title":r["title"],"n":int(r["unique_comments"]),"topics":{}})
        g["topics"][r["topic"]]=[int(r[k]) for k in ("positive","negative","mixed","unclear")]
assert len(games)==208 and sum(g["n"] for g in games.values())==552282
def summarize(gs):
    out={}
    for t in scan.TOPICS:
        values=list(gs)
        eligible=[g for g in values if g["n"]>=100]
        sums=[sum(g["topics"][t][i] for g in values) for i in range(4)]
        out[t]={"counts":sums,
                "games_with_5":[sum(g["topics"][t][i]>=5 for g in eligible) for i in range(2)],
                "per_1000_game_mean":[round(statistics.mean(1000*g["topics"][t][i]/g["n"] for g in eligible),3) for i in range(2)],
                "examples":[[[g["title"],g["topics"][t][i],g["n"]] for g in sorted(eligible,key=lambda g:(g["topics"][t][i]/g["n"],g["topics"][t][i]),reverse=True) if g["topics"][t][i]>=5][:5] for i in range(2)],
                "examples_volume":[[[g["title"],g["topics"][t][i],g["n"]] for g in sorted(values,key=lambda g:g["topics"][t][i],reverse=True) if g["topics"][t][i]>=5][:5] for i in range(2)]}
    return out
r={"n":len(games),"comments":sum(g["n"] for g in games.values()),"all":summarize(games.values()),"top":summarize([g for i,g in games.items() if i in top_ids])}
Path("output/extended_summary.json").write_text(json.dumps(r,ensure_ascii=False,indent=2)+"\n")
print("EXTENDED_JSON "+json.dumps(r,ensure_ascii=False,separators=(",",":")))
