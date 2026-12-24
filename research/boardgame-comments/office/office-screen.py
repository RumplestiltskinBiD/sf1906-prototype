"""Aggregate phrase screen of the previous historical review corpus. No raw texts emitted."""
import csv, io, re, json, zipfile, hashlib, collections, pathlib, sys
selection=json.loads(pathlib.Path("office-selection.json").read_text())
# La Granja Deluxe was not in earlier corpus; separately identify as supplemental.
selection.append([341945,"La Granja: Deluxe Master Set","supplement"])
states={str(gid):dict(title=name,group=group,seen=set(),counts={}) for gid,name,group in selection}
terms={
 'boards':r'(?:player|personal|individual|character|faction|company|corporation|farm|zoo|habitat|bird|action|production|home|estate|vineyard|resource)\s*[- ]?\s*(?:boards?|mats?)|(?:dual[- ]layer(?:ed)?|double[- ]layer(?:ed)?|recessed|indented|layered) (?:player )?(?:boards?|mats?)',
 'development':r'(?:upgrad(?:e[sd]?|ing)|develop(?:ment|ing|s)?|customiz(?:e[sd]?|ation|ing)|customis(?:e[sd]?|ation|ing)|expand(?:ing|ed|s)?|build(?:ing|s)?) (?:of |out |up |on )?(?:your |my |the |one.s |their |a |our )?(?:own |personal |individual |player |farm |company |faction )?(?:player |personal |individual |farm |company |faction )?(?:board|mat|tableau)s?|(?:player|personal|individual|farm|company|faction) (?:board|mat) (?:upgrades?|development|customi[sz]ation|progression)|(?:unlocking|unlock|unlocks) (?:new )?(?:spaces|slots|actions|abilities) (?:on |of )?(?:your |the |my )?(?:own |player |personal )?(?:board|mat)|(?:tableau|engine)[- ]build(?:ing|er)?',
 'card_choices':r'multi[- ](?:use|purpose|functional) cards?|(?:multiple|different) uses (?:for|of) (?:the |each )?cards?|(?:card|cards)[- ]tuck(?:ing|ed)?|tuck(?:ing|ed|s)? (?:the |a |your |another |bird )?cards?|(?:cards?|tiles?) (?:tucked |slid |slipped |placed )?under(?:neath)? (?:the |your |my |a )?(?:player |personal |farm )?(?:boards?|mats?)'
}
pos_adj=r'great|excellent|fantastic|wonderful|clever|elegant|rewarding|fun|refreshing|intuitive|clear|nice|neat|beautiful|impressive|brilliant|enjoyable|awesome|amazing|good|well[- ]designed|well[- ]made|sturdy|helpful|smart|satisfying|interesting|genius|gorgeous|lovely|innovative|perfect'
neg_adj=r'confusing|clunky|frustrating|tedious|boring|unclear|unintuitive|fiddly|overcomplicated|poor|bad|awful|disappointing|overwhelming|flimsy|cheap|thin|warped|small|crowded|ugly|annoying|unnecessary|unwieldy|hard to read|difficult to read|difficult to use|too big|too small|too large|too fiddly|hard to use'
adv=r'(?:(?:really|very|quite|a bit|incredibly|surprisingly|extremely|pretty|rather|especially|particularly|too|absolutely|super)\s+){0,2}'
det=r'(?:(?:the|these|their|your|my|our|its|this game.s|those|a|an)\s+)?'
mods=r'(?:(?:dual[- ]layer(?:ed)?|double[- ]layer(?:ed)?|recessed|indented|layered|individual|personal|player|actual|physical|wooden|cardboard|new|upgraded|asymmetric(?:al)?|different|unique)\s+){0,2}'
be=r'(?:is|are|was|were|feels?|felt|seems?|seemed|looks?|looked|works?|worked)'
verb_p=r'love[ds]?|loving|like[ds]?|enjoy(?:s|ed)?|appreciat(?:e[ds]?|ing)|was impressed by|am impressed by|really into'
verb_n=r'hate[ds]?|dislike[ds]?|(?:do not|don.t|did not|didn.t) like|(?:do not|don.t|did not|didn.t) enjoy|was disappointed by|struggl(?:e[ds]?|ing) with'
negation=re.compile(r"\b(?:not|never|hardly|barely|no longer|don.t|didn.t|doesn.t)\b",re.I)
matchers={}
for key,term in terms.items():
 a=r'\b(?:'+term+r')\b'
 # tight associations only. Do not equate topic mention with praise.
 p=re.compile(r'\b(?:'+verb_p+r')\s+'+det+mods+a+r'|\b'+adv+r'(?:'+pos_adj+r')\s+'+mods+a+r'|'+a+r'\s+(?:'+be+r')\s+'+adv+r'(?:'+pos_adj+r')\b|'+a+r'\s*[-,:]\s*'+adv+r'(?:'+pos_adj+r')\b',re.I)
 n=re.compile(r'\b(?:'+verb_n+r')\s+'+det+mods+a+r'|\b'+adv+r'(?:'+neg_adj+r')\s+'+mods+a+r'|'+a+r'\s+(?:'+be+r')\s+'+adv+r'(?:'+neg_adj+r')\b|'+a+r'\s+(?:'+be+r')\s+(?:not|never)\s+'+adv+r'(?:'+pos_adj+r')\b',re.I)
 matchers[key]=(re.compile(a,re.I),p,n)
for g in states.values():g['counts']={k:collections.Counter() for k in terms}
csv.field_size_limit(16*1024*1024)
nrow=0
with zipfile.ZipFile("input.zip") as z, z.open("bgg-26m-reviews.csv") as f,io.TextIOWrapper(f,encoding="utf-8-sig",newline="") as s:
 rows=csv.reader(s);cols={v.strip().lower():i for i,v in enumerate(next(rows))}
 idcol,ccol=cols['id'],cols['comment']
 for row in rows:
  nrow+=1
  if len(row)<=max(idcol,ccol):continue
  g=states.get(row[idcol])
  if not g:continue
  c=row[ccol].strip().replace('’',"'")
  if not c:continue
  digest=hashlib.blake2b(" ".join(c.casefold().split()).encode("utf-8"),digest_size=16).digest()
  if digest in g['seen']:continue
  g['seen'].add(digest)
  for key,(a,p,n) in matchers.items():
   if not a.search(c):continue
   positive=any(not negation.search(c[max(0,m.start()-14):m.start()]) for m in p.finditer(c))
   negative=bool(n.search(c))
   signal='mixed' if positive and negative else 'positive' if positive else 'negative' if negative else 'unclear'
   g['counts'][key][signal]+=1
result=[dict(id=int(i),title=g['title'],group=g['group'],n=len(g['seen']),counts={k:dict(v) for k,v in g['counts'].items()}) for i,g in states.items()]
pathlib.Path("office-screen-result.json").write_text(json.dumps(result,ensure_ascii=False,indent=2))
original=[g for g in result if g['group']=='original']
print('Corpus',len(original),sum(g['n'] for g in original), 'archive rows',nrow,flush=True)
for topic in terms:
 print('\nTOPIC',topic,flush=True)
 for signal in ('positive','negative'):
  print(signal, 'total', sum(g['counts'][topic].get(signal,0) for g in original),flush=True)
  print('absolute',[(g['title'],g['counts'][topic].get(signal,0),g['n']) for g in sorted(result,key=lambda g:g['counts'][topic].get(signal,0),reverse=True)[:15]],flush=True)
  print('rate',[(g['title'],g['counts'][topic].get(signal,0),g['n'], round(1000*g['counts'][topic].get(signal,0)/g['n'],2)) for g in sorted((g for g in result if g['n']>=100 and g['counts'][topic].get(signal,0)>=3),key=lambda g:g['counts'][topic].get(signal,0)/g['n'],reverse=True)[:15]],flush=True)
