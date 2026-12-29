import {simulate} from './bot.mjs';
import {MAX_ROUNDS,WORKERS_PER_PLAYER,CITY_GOALS,validateResearchState,cityGoalById,projectById} from './game-core.js';
import {settleCatastropheFinale} from './catastrophe-finale.mjs';
import {benchmarkInfluenceErrors} from './multiplayer-benchmark-checks.mjs';
import {writeFileSync,renameSync,mkdirSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
const n=Number(process.argv[2]),seed=Number(process.argv[3]),out=process.argv[4]||'results',prepared=process.argv[5]||'all';
if(![3,4,5].includes(n)||!Number.isInteger(seed)||!['all','none'].includes(prepared))throw Error('usage n seed directory all|none');
mkdirSync(out,{recursive:true});
const roles=Array.from({length:n},(_,i)=>i===2||i===4?'builder':'economist');
const styles=Object.fromEntries(Array.from({length:n},(_,i)=>[i,roles[(i+(seed-201)%n)%n]]));
const annual=[],seen=new Set(),goalErrors=new Set(),partnerErrors=new Set(),deliveryCosts=[];
let consumed=0,historyIndex=0,initial=null;
function observe(s,step,r){
 if(!initial)initial={capital:s.players.map(p=>p.capital),baseIncome:s.baseRoundIncome,adjustment:s.players.map(p=>p.debugIncomeAdjustment||0),order:[...s.yearTurnOrder]};
 if(s.phase==='declare'&&!seen.has(s.round)){
  seen.add(s.round);annual.push({round:s.round,order:[...s.yearTurnOrder],goals:s.goalMarket.filter(Boolean).map(g=>g.id),offers:structuredClone(s.partnershipMarket.rows)});
 }
 if(r?.ok&&r.method==='endActivation')consumed+=r.slotsConsumed||1;
 const history=s.partnershipMarket.history||[],newEvents=history.slice(historyIndex);
 if(r?.method==='executeDelivery'&&r.ok){const deals=newEvents.filter(e=>e.kind==='delivery');for(const e of deals)deliveryCosts.push({...e,cost:r.cost?.total??null,sharedCost:deals.length>1||!!r.completed?.length});}
 historyIndex=history.length;
 const goals=[...(s.goalMarket??[]).filter(Boolean),...(s.goalDeck??[]),...(s.goalDiscard??[]),...s.players.flatMap(p=>p.goals??[])];
 if(goals.length!==CITY_GOALS.length||new Set(goals.map(c=>c.id)).size!==CITY_GOALS.length)goalErrors.add('goal-inventory');
 const active=[...Object.values(s.partnershipMarket.permanentByPlayer),...s.partnershipMarket.pendingDeals.map(d=>d.cardId)];
 if(new Set(active).size!==active.length)partnerErrors.add('duplicate-active-contract');
}
const started=Date.now();
let row;
try{
 const r=simulate(seed,{maxSteps:1800,playerCount:n,styles,catastropheAware:prepared==='all',catastropheProfile:'B-min',observe});
 const s=r.state,errors=[...goalErrors,...partnerErrors,...benchmarkInfluenceErrors(s.players),...validateResearchState(s)];
 if(!r.ok||!s.finished)errors.push('not-finished');
 if(s.players.length!==n)errors.push('seat-count');
 if(consumed!==n*WORKERS_PER_PLAYER*MAX_ROUNDS)errors.push('activation-count:'+consumed);
 if(s.developmentSlotsUsed?.some(x=>x!==WORKERS_PER_PLAYER))errors.push('final-activation-count');
 if(initial.capital.some(x=>x!==20)||initial.baseIncome!==5||initial.adjustment.some(Boolean))errors.push('wrong-baseline');
 const h=s.partnershipMarket.history||[];
 const contracts=h.filter(e=>e.kind==='contract');
 const route=(id)=>['T01','T02','T04'].includes(id)?'ferry':'rail';
 const visits=contracts.map(e=>e.round+':'+route(e.cardId));
 if(new Set(visits).size!==visits.length)errors.push('terminal-duplicate');
 const perms=contracts.filter(e=>e.mode==='permanent').map(e=>e.round+':'+e.playerId);
 if(new Set(perms).size!==perms.length)errors.push('permanent-duplicate');
 const finance=contracts.filter(e=>e.cardId==='T03').map(e=>e.playerId);
 if(new Set(finance).size!==finance.length)errors.push('finance-duplicate');
 const completed=s.constructions.filter(c=>c.status==='complete'),pre=s.players.map(p=>p.prestige);
 const finale=s.finished?settleCatastropheFinale(s):null;
 if(s.finished&&(!finale||finale.players.length!==n))errors.push('catastrophe-final-count');
 const survivors=finale?.players||[];
 const summary={n,seed,ok:r.ok&&errors.length===0,errors,result:r.result??null,steps:r.steps,elapsedMs:Date.now()-started,initial,styles,prepared,annual,
   actions:r.actions,consumed,contracts,history:h,deliveryCosts,marketEnd:structuredClone(s.partnershipMarket),built:completed.map(c=>({id:c.id,projectId:c.projectId,playerId:c.playerId,district:c.districtId,stage:projectById(c.projectId)?.materials?.length})),
   players:s.players.map(p=>({id:p.id,initialRank:initial.order.indexOf(p.id)+1,style:styles[p.id],preVp:pre[p.id],finalVp:p.prestige,cash:p.capital,influence:p.influence,completedGoals:p.goals.filter(g=>g.status==='completed').map(g=>({id:g.id,vp:cityGoalById(g.id)?.reward?.prestige||0})),goals:p.goals.map(g=>({id:g.id,status:g.status})),research:Object.entries(s.research).filter(([,v])=>v.status==='funded'&&v.holderId===p.id).map(([id])=>id),built:completed.filter(c=>c.playerId===p.id).length,
    recovery:survivors.find(x=>x.playerId===p.id)||null,permanent:s.partnershipMarket.permanentByPlayer[p.id]||null})),
   winners:finale?.winners||[],burned:finale?Object.entries(finale.simulation.nodes).filter(([,d])=>d.burning).map(([id])=>id):[],destroyed:finale?Object.entries(finale.simulation.nodes).filter(([,d])=>d.quake==='destroyed').map(([id])=>id):[]};
 row={summary,state:s};
}catch(error){row={summary:{n,seed,ok:false,errors:[String(error.stack||error)],elapsedMs:Date.now()-started}};}
const name=n+'-'+seed;
writeFileSync(out+'/'+name+'.json.tmp',JSON.stringify(row.summary));renameSync(out+'/'+name+'.json.tmp',out+'/'+name+'.json');
writeFileSync(out+'/'+name+'.json.gz',gzipSync(JSON.stringify(row)));
console.log(JSON.stringify({n,seed,ok:row.summary.ok,errors:row.summary.errors,elapsedMs:row.summary.elapsedMs,built:row.summary.built?.length,contracts:row.summary.contracts?.length}));
if(!row.summary.ok)process.exitCode=1;
