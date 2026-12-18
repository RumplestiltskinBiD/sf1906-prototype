import csv, json, statistics
from pathlib import Path
from collections import defaultdict
groups = {}
all_games = {}
for i in range(1,6):
    by_id = defaultdict(dict)
    with next(Path(f"inputs/{i}").rglob("topic_counts.csv")).open(encoding="utf-8-sig", newline="") as f:
        for r in csv.DictReader(f):
            gid = int(r["game_id"])
            t = r["topic"]
            by_id[gid][t] = tuple(int(r[k]) for k in ("positive","negative","mixed","unclear"))
            by_id[gid]["name"] = r["title"]
            by_id[gid]["total"] = int(r["unique_comments"])
    for gid,v in by_id.items():
        assert len(v) == 13
        if gid in all_games:
            other = all_games[gid]
            assert all(other[k]==v[k] for k in v if k!="name"), (gid, other, v)
        all_games[gid]=v
    groups[i]=by_id
top = groups[5]
non = {i:g for i,g in all_games.items() if i not in top}
assert len(all_games)==208 and sum(g["total"] for g in all_games.values())==552282 and len(top)==99
topics = sorted(set(next(iter(top.values()))) - {"name","total"})
def summarize(gs):
    out={}
    for t in topics:
        vals=list(gs.values())
        eligible=[g for g in vals if g["total"]>=100]
        sums=[sum(g[t][i] for g in vals) for i in range(4)]
        out[t]={"counts":sums,
                "games_with_5":[sum(g[t][i]>=5 for g in eligible) for i in range(2)],
                "per_1000_game_mean":[round(statistics.mean(1000*g[t][i]/g["total"] for g in eligible),3) for i in range(2)],
                "examples":[[[g["name"],g[t][i],g["total"]] for g in sorted(eligible,key=lambda g: (g[t][i]/g["total"],g[t][i]),reverse=True) if g[t][i]>=10][:4] for i in range(2)]}
    return {"n":len(gs),"eligible":sum(g["total"]>=100 for g in gs.values()),"comments":sum(g["total"] for g in gs.values()),"topics":out}
priority=[312484,183394,169786,193738,341169,380607,31260,251247,247763,182874,167791,266192]
result={"all":summarize(all_games),"top":summarize(top),"outside":summarize(non),"priority":{i:all_games[i] for i in priority if i in all_games}}
Path("synthesis.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
print("SYNTHESIS_JSON " + json.dumps(result,ensure_ascii=False,separators=(",",":")))
