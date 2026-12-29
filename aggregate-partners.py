import os,json,statistics,collections,sys
from pathlib import Path
root=Path(sys.argv[1] if len(sys.argv)>1 else 'results')
rows=[json.loads(p.read_text()) for p in sorted(root.glob('[345]-*.json'))]
bad=[r for r in rows if not r['ok']]
good=[r for r in rows if r['ok']]
def avg(xs):return sum(xs)/len(xs) if xs else 0
def num(x):return round(x,2)
def stats(a):
 n=a[0]['n'];p=[p for r in a for p in r['players']];games=len(a)
 hist=[h for r in a for h in r['history']]
 contracts=[h for h in hist if h['kind']=='contract']
 winners=[r['players'][i] for r in a for i in r['winners']]
 west={'innerrichmond','outerrichmond','innersunset','sunset'}
 built=[b for r in a for b in r['built']]
 # Relative winner shares are tie-adjusted to give each game one total win.
 winner_rank=collections.Counter()
 for r in a:
  for i in r['winners']:winner_rank[r['players'][i]['initialRank']]+=1/len(r['winners'])
 users=[];non=[]
 for r in a:
  adopters={c['playerId'] for c in r['contracts']}
  for x in r['players']:(users if x['id'] in adopters else non).append(x)
 return {'games':games,'n':n,'built_game':num(avg([len(r['built']) for r in a])),'built_player':num(avg([x['built'] for x in p])),
 'pre_vp_player':num(avg([x['preVp'] for x in p])),'final_vp_player':num(avg([x['finalVp'] for x in p])),'winner_vp':num(avg([x['finalVp'] for x in winners])),
 'goals_game':num(avg([sum(len(x['completedGoals']) for x in r['players']) for r in a])),'goal_vp_share':num(100*sum(g['vp'] for x in p for g in x['completedGoals'])/max(1,sum(x['preVp'] for x in p))),'recovery_vp_player':num(avg([x['finalVp']-x['preVp'] for x in p])),'research_game':num(avg([sum(len(x['research']) for x in r['players']) for r in a])),
 'contracts':len(contracts),'contracts_game':num(len(contracts)/games),'permanent':sum(c['mode']=='permanent' for c in contracts),'oneoff':sum(c['mode']=='oneOff' for c in contracts),
 'terminal_occupancy_pct':num(len(contracts)/(12*games)*100),'market_mean':num(avg([sum(len(ids) for ids in y['offers'].values()) for r in a for y in r['annual']])),'empty_rows':sum(not ids for r in a for y in r['annual'] for ids in y['offers'].values()),'partner_users':len(users),'partner_user_vp':num(avg([x['finalVp'] for x in users])),'nonuser_vp':num(avg([x['finalVp'] for x in non])),
 'west_builds_pct':num(sum(b['district'] in west for b in built)/max(1,len(built))*100),
 'survival_pct':num(sum((x['recovery'] or {}).get('survivingBuildings',0) for x in p)/max(1,len(built))*100),
 'winner_rank':{k:num(v) for k,v in sorted(winner_rank.items())},'all_actions':dict(sum((collections.Counter(r['actions']) for r in a),collections.Counter()))}
card_names={'T01':'Саусалито','T02':'Mare Island','T03':'Нью-Йорк','T04':'Окленд','T05':'American Bridge','T06':'Wells Fargo'}
def partnerstats(a):
 out={}
 for id,name in card_names.items():
  history=[e for r in a for e in r['history'] if e['cardId']==id]
  contracts=[e for e in history if e['kind']=='contract']
  effects=[e for e in history if e['kind'] in {'wood','delivery','completion','carriage'}]
  nominal_income=upfront=deductions=0
  if id=='T03':
   for r in a:
    hist=[e for e in r['history'] if e['kind']=='contract']
    for p in r['players']:
     own=[e for e in hist if e['playerId']==p['id']]
     for e in own:
      if e['cardId']=='T03' and e['mode']=='oneOff':upfront+=8;deductions+=max(0,6-e['round'])
     for year in range(1,6):
      last=[e for e in own if e['mode']=='permanent' and e['round']<=year]
      if last and last[-1]['cardId']=='T03':nominal_income+=3
  used_perm=0
  for r in a:
   hh=r['history']
   for i,e in enumerate(hh):
    if e['kind']!='contract' or e['mode']!='permanent' or e['cardId']!=id:continue
    future=hh[i+1:]; next_index=next((j for j,x in enumerate(future) if x['kind']=='contract' and x['mode']=='permanent' and x['playerId']==e['playerId']),len(future))
    if id=='T03':
     until=future[next_index]['round'] if next_index<len(future) else 6
     used_perm+=int(e['round']<min(6,until))
    else:used_perm+=int(any(x['cardId']==id and x.get('mode')=='permanent' and x['playerId']==e['playerId'] and x['kind'] in {'wood','delivery','completion','carriage'} for x in future[:next_index]))
  deliveries=[d for r in a for d in r['deliveryCosts'] if d['cardId']==id and d.get('cost') is not None and not d.get('sharedCost')]
  out[id]={'name':name,'contracts':len(contracts),'oneOff':sum(e['mode']=='oneOff' for e in contracts),'permanent':sum(e['mode']=='permanent' for e in contracts),
    'effects':len(effects),'oneOffEffects':sum(e.get('mode')=='oneOff' for e in effects)+(sum(e['mode']=='oneOff' for e in contracts) if id=='T03' else 0),'permanentEffects':sum(e.get('mode')=='permanent' for e in effects),
    'used_permanent_contracts':used_perm,'expired':sum(e['kind']=='expired' for e in history),'money':sum(e.get('money',0) for e in effects),'vp':sum(e.get('vp',0) for e in effects),
    'delivery_net':sum(e['money']-e['cost'] for e in deliveries),'delivery_cost':sum(e['cost'] for e in deliveries),'delivery_n':len(deliveries),
    'units':sum(e.get('units',0) for e in effects),'peak_load':dict(collections.Counter(e.get('peakLoad') for e in effects if e['kind']=='carriage')),'cargo_total':sum(e.get('totalCargo',0) for e in effects),
    'nominal_income':nominal_income,'credit_upfront':upfront,'credit_deduction':deductions,
    'steel_tiers':dict(collections.Counter(e.get('steel') for e in effects if e['kind']=='completion')),
    'wood_partial':sum(e['kind']=='wood' and e.get('units',0)<3 for e in effects)}
 return out
result={'count':len(rows),'good':len(good),'bad':[{'n':r['n'],'seed':r['seed'],'errors':r.get('errors')} for r in bad],
 'groups':{str(n):stats(a) for n in (3,4,5) if (a:=[r for r in good if r['n']==n])},
 'partners':partnerstats(good),'partners_by_count':{str(n):partnerstats([r for r in good if r['n']==n]) for n in (3,4,5)}}
(root/'aggregate.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps(result,ensure_ascii=False,indent=2))
