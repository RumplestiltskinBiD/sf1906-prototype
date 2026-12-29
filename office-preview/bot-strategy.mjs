// Strategic marginal values for the test opponents. Only visible state and
// engine-approved outcomes are used. No random future supply/card peeking.
import * as G from './game-core.js?v=production50';

const clip=(x,a,b)=>Math.max(a,Math.min(b,x));
const finished=s=>(s.constructions??[]).filter(c=>c.status==='complete');
const rank=(s,p)=>G.influenceOrder(s).indexOf(p);
export function tradeOpportunity(s){
 const sites=finished(s);
 const produced=sites.reduce((n,c)=>n+Math.max(G.pinkInventory(c).length,G.pinkProducerCapacity(c)||0),0);
 const accepted=sites.reduce((n,c)=>n+G.goodsBuyerCapacity(c.projectId),0);
 // Expected public annual capacity, not knowledge of next year's actual stock.
 return Math.min(6,produced,accepted);
}
function rankUtility(s,p){
 if(s.round>=G.MAX_ROUNDS)return 0;
 const order=G.influenceOrder(s),r=order.indexOf(p);
 if(r<0)return 0;
 const opportunity=tradeOpportunity(s);
 const competition=1+Math.max(0,order.length-3)*.35;
 // Passing a competitor is valuable; being first with limited shared trade
 // is disproportionately valuable. The tail of a long race is not.
 const perRank=2.4+competition+opportunity*.42;
 const firstBonus=1.6+opportunity*.72;
 const current=s.players[p].influence;
 const target=r>0?s.players[order[r-1]].influence:null;
 const proximity=target===null?0:Math.max(0,2-Math.max(0,target-current)*.35);
 const lead=r===0&&order.length>1?Math.min(1.0,Math.max(0,current-s.players[order[1]].influence-1)*.25):0;
 return (order.length-1-r)*perRank+(r===0?firstBonus:0)+proximity+lead;
}
export function influenceTransition(before,after,p){
 if(before.round>=G.MAX_ROUNDS)return 0;
 // Same yearTurnOrder stays frozen in the real engine; this is next year's
 // order under current visible influence, not an instant turn-order change.
 return clip(rankUtility(after,p)-rankUtility(before,p),-18,18);
}
export function influenceGain(s,p,steps){
 if(!steps||s.round>=G.MAX_ROUNDS)return 0;
 const probe={...s,players:s.players.map(x=>({...x}))};
 G.moveInfluence(probe,p,steps);
 return influenceTransition(s,probe,p);
}
function moneyUtility(s,p,cash){
 const hasFuture=s.round<G.MAX_ROUNDS||(!s.developmentComplete&&G.developmentSlotsRemaining(s,p)>0);
 if(!hasFuture)return .08*cash;
 const base=s.round>=G.MAX_ROUNDS?.35:.68;
 return base*cash+.62*Math.min(10,cash)+.48*Math.min(4,cash);
}
export function cashValue(s,p,delta){
 const a=s.players[p].capital;
 return moneyUtility(s,p,a+delta)-moneyUtility(s,p,a);
}
export function rewardValue(s,p,{capital=0,prestige=0,influence=0}={}){
 return cashValue(s,p,capital)+prestige*(s.round>=5?3.1:2.45)+influenceGain(s,p,influence);
}
const riskValue=(s,p)=>{
 const x=G.suspicionLevel(s,p)||0,years=Math.max(0,G.MAX_ROUNDS-s.round);
 return x===0?0:x===1?1.1:x===2?3+years*.9:6+years*1.35;
};
// OFFICE 43: price only board-game consequences of taking a marginal star.
// Use the actual public annual assessment choices, not a fictional fine,
// and compare both states using the post-trip treasury.
function crimeBurden(s,p,level){
 if(level<=0)return 0;
 if(level===1)return 1.1;
 const probe={...s,players:s.players.map(x=>({...x}))};probe.players[p].suspicion=level;
 const q=G.annualCrimeOptions(probe,p),costs=[];
 if(q.cash)costs.push(-cashValue(probe,p,-q.cost));
 if(q.influence)costs.push(Math.max(.5*q.steps,-influenceGain(probe,p,-q.steps)));
 if(q.mixed)costs.push(-cashValue(probe,p,-3)+Math.max(.5,-influenceGain(probe,p,-1)));
 const annual=costs.length?Math.min(...costs):10;
 const years=Math.max(0,G.MAX_ROUNDS-s.round);
 // A known assessment plus discounted exposure; future settlement is possible
 // but never guaranteed. The third star also removes a safe illegal option.
 return (level===2?2:4.5)+annual*(1+.35*Math.min(4,years));
}
export function contrabandRisk(s,p,netCash=0){
 const workers=G.playerWorkers(s,p).filter(w=>!w.jailed);
 if(!workers.length)return {cost:Infinity,arrestWorkerId:null};
 const level=G.suspicionLevel(s,p),probe={...s,players:s.players.map(x=>({...x}))};
 probe.players[p].capital+=netCash;
 if(level<G.MAX_SUSPICION)return {cost:Math.max(.5,crimeBurden(probe,p,level+1)-crimeBurden(probe,p,level)),arrestWorkerId:null};
 // At three stars a fourth offense arrests a real staff member. Prefer a
 // used worker if any, but do not pretend the subsequent year's lost slot
 // or final imprisoned-worker VP penalty disappears.
 const worker=[...workers].sort((a,b)=>Number(b.used)-Number(a.used)||Number(a.id===s.activeWorkerId)-Number(b.id===s.activeWorkerId)||a.number-b.number)[0];
 const preview=G.arrestSanctionPreview(s,p);
 if(!preview.ok)return {cost:Infinity,arrestWorkerId:null};
 const after={...s,players:s.players.map(x=>({...x}))};after.players[p].influence=preview.influenceAfter;
 const vpValue=s.round>=5?3.1:2.45;
 const lostWork=(worker.used?0:4)+(s.round<G.MAX_ROUNDS?8:0);
 const finalJail=s.round>=G.MAX_ROUNDS-1?5*vpValue:0;
 const avoided=Math.min(3,crimeBurden(probe,p,level)*.25);
 const cost=Math.max(7,lostWork+finalJail+preview.vpPenalty*vpValue+Math.max(0,-influenceTransition(s,after,p))-avoided);
 return {cost,arrestWorkerId:worker.id};
}
export function legalCaseCandidate(s,p){
 const q=G.legalCaseOptions(s,p);
 if(!q.ok||q.level<2)return null;
 const candidates=[];
 for(const choice of ['cash','influence']){
  if(!q[choice])continue;
  const draft=structuredClone(s),r=G.settleLegalCase(draft,p,choice);if(!r.ok)continue;
  const a=s.players[p],b=draft.players[p];
  const avoidance=crimeBurden(s,p,q.level)-crimeBurden(draft,p,q.level-1);
  const score=avoidance+cashValue(s,p,b.capital-a.capital)+influenceTransition(s,draft,p);
  if(score>1)candidates.push({method:'settleLegalCase',args:[p,choice],score});
 }
 return candidates.sort((a,b)=>b.score-a.score)[0]??null;
}
function transitionValue(before,after,p){
 const a=before.players[p],b=after.players[p];
 let value=cashValue(before,p,b.capital-a.capital)+(b.prestige-a.prestige)*(before.round>=5?3.1:2.45)
   +influenceTransition(before,after,p)+riskValue(before,p)-riskValue(after,p);
 const jailed=x=>G.playerWorkers(x,p).filter(w=>w.jailed).length;
 value-=(jailed(after)-jailed(before))*(7+Math.max(0,G.MAX_ROUNDS-before.round)*2);
 const other=before.players.filter(x=>x.id!==p);
 // Shared benefit granted to all players is not the same as private gain.
 for(const x of other){
  const q=x.id,y=after.players[q];
  value-=.35/Math.max(1,other.length)*(cashValue(before,q,y.capital-x.capital)+(y.prestige-x.prestige)*2.5+influenceTransition(before,after,q));
 }
 return value;
}
function preview(s,p,method,args,bonus=0){
 const draft=structuredClone(s),r=G[method](draft,...args);
 if(!r.ok)return null;
 return {method,args,score:transitionValue(s,draft,p)+bonus};
}
export function chooseReward(s,p,variants){
 return variants.reduce((best,a)=>{const score=rewardValue(s,p,a);return !best||score>best.score?{...a,score}:best;},null)?.choice;
}
export function e01Choice(s,p){return chooseReward(s,p,[{choice:'cash',capital:6},{choice:'civic',prestige:1,influence:1}]);}
export function pressChoice(s,p){return chooseReward(s,p,[{choice:'cash',capital:2},...(s.players[p].capital>=2?[{choice:'influence',capital:-2,influence:1}]:[])]);}
export function bakeryChoice(s,p){return chooseReward(s,p,[{choice:'cash',capital:7},{choice:'vp',prestige:1}]);}
export function projectEventBonus(s,p,id){
 const issue=G.activeNewspaper(s)?.id;if(issue!=='E01'&&issue!=='E05')return 0;
 const e=G.e01ContractPreview(s),e05=G.e05RecognitionPreview(s);
 if(e.active&&e.remaining>0&&!e.claims.some(c=>c.playerId===p)&&G.projectTypes(id).includes('Жилое'))
  return Math.max(rewardValue(s,p,{capital:6}),rewardValue(s,p,{prestige:1,influence:1}));
 if(e05.active&&e05.recognizedProjectIds.includes(id))return Math.max(0,influenceGain(s,p,1));
 return 0;
}
function avoidedExposure(s,p,data){
 if(!data?.active)return 0;
 const byOwner=Object.fromEntries(s.players.map(q=>[q.id,0]));
 for(const e of data.entries??[])byOwner[e.playerId]=(byOwner[e.playerId]??0)+(e.capitalDue??0);
 const others=s.players.filter(q=>q.id!==p);
 const relative=byOwner[p]-.5*others.reduce((a,q)=>a+byOwner[q.id],0)/Math.max(1,others.length);
 return clip(relative*(s.round<G.MAX_ROUNDS?.8:.2),-2,5);
}
function f04Avoidance(s,p){
 // Same $4 audit fine if unresolved; modernization avoids loss of initiative.
 return cashValue(s,p,-Math.min(s.players[p].capital,4))*-1-Math.min(0,influenceGain(s,p,-1));
}
export function chooseF04Target(s,p,ids){
 const sites=finished(s);
 const reachable=sites.filter(c=>c.projectId==='firehouse'&&G.playerWorkers(s,p).some(w=>!w.jailed&&G.workerReachableDistricts(s,p,w.id).includes(c.districtId)));
 return [...ids].sort((a,b)=>{
  const score=id=>{const c=sites.find(x=>x.id===id);return Number(!!c?.fireSafetyModernized)*10+Number(reachable.some(h=>G.firehouseUpgradeCandidates(s,p,h.id).some(t=>t.id===id)))*4;};
  return score(b)-score(a);
 })[0];
}
export function c03Choice(s,p){
 const opt=G.c03OfferOptions(s,p),q=s.players[p];
 // Estimate the usefulness of an unknown ordinary project from hand size,
 // years and available capital. No reading the top card or a rival hand.
 return opt.canAccept&&opt.suspicion===0&&s.round<=5&&q.portfolio.length<=1&&q.capital>=9?'acceptC03Offer':'declineC03Offer';
}
export function crimePayment(s,p,q){
 const choices=[];
 if(q.cash)choices.push({choice:'cash',score:cashValue(s,p,-q.cost)});
 if(q.influence)choices.push({choice:'influence',score:influenceGain(s,p,-q.steps)});
 if(q.mixed)choices.push({choice:'mixed',score:cashValue(s,p,-3)+influenceGain(s,p,-1)});
 return choices.sort((a,b)=>b.score-a.score)[0]?.choice??'arrest';
}
export function newspaperMainCandidates(s,p){
 if(!G.canTakeMainAction(s,p))return [];
 const candidates=[];
 const add=(method,args,bonus=0)=>{const c=preview(s,p,method,args,bonus);if(c)candidates.push(c);};
 const district=G.activeNewspaper(s)?.id;
 if(district==='E02')for(const v of G.e02TradeOptions(s,p).venues.filter(x=>x.available))add('organizeE02TradeEvent',[p,v.constructionId]);
 if(district==='E04')for(const v of G.e04SettlementOptions(s,p).districts.filter(x=>x.available))add('settleE04Strike',[p,v.districtId],Math.min(2,G.developmentSlotsRemaining(s,p)*.55));
 if(district==='E06'){
  const o=G.e06ReliefOptions(s,p);
  if(o.honest)add('chooseE06Relief',[p,'honest']);
  if(o.misappropriate&&!o.arrestRequired)add('chooseE06Relief',[p,'misappropriate']);
 }
 if(district==='C02'&&G.c02ReturnOptions(s,p).available)add('returnC02Lot',[p],.7);
 if(district==='F01'){
  const o=G.f01NoticeOptions(s,p);
  if(o.canFile)for(const t of o.targets){
   const rival=s.players[t.ownerId],penalty=Math.min(6,rival.capital);
   add('fileF01Notice',[p,t.constructionId],rewardValue(s,p,{capital:Math.min(2,s.players[p].capital)})-Math.min(0,influenceGain(s,p,-1))+.4*penalty);
  }
 }
 if(district==='F02')for(const kind of ['fire','manhunt']){
  const o=G.f02OperationOptions(s,p,kind);
  for(const v of o.services.filter(x=>x.available))add('completeF02Operation',[p,kind,v.constructionId],kind==='fire'?1.5:0.6);
 }
 if(district==='F04'){
  const o=G.f04NoticeOptions(s,p);
  if(o.urgent)add('resolveF04Notice',[p,'urgent'],f04Avoidance(s,p)+.7);
  if(o.notice?.status==='open'){
   for(const c of finished(s).filter(c=>c.projectId==='firehouse'&&G.actionSpaceOccupant(s,c.id)==null)){
    if(G.firehouseUpgradeCandidates(s,p,c.id).some(t=>t.id===o.notice.constructionId))
     add('useFirehouseAction',[p,c.id,'upgrade',o.notice.constructionId],f04Avoidance(s,p)+.7);
   }
  }
 }
 // Persistent incidents may be active even while a different newspaper is open.
 for(const [method,opt,bonus] of [
  ['completeC01Raid',G.c01RaidOptions(s,p),avoidedExposure(s,p,G.c01Preview(s))],
  ['completeH01Expedition',G.h01ExpeditionOptions(s,p),avoidedExposure(s,p,G.h01Preview(s))],
  ['completeH02Expedition',G.h02ExpeditionOptions(s,p),Math.min(4,Math.max(0,G.MAX_ROUNDS-s.round)*.8+G.developmentSlotsRemaining(s,p)*.7)]
 ])for(const v of opt.services.filter(x=>x.available))add(method,[p,v.constructionId],bonus);
 return candidates.sort((a,b)=>b.score-a.score);
}
export function newspaperFreeCandidate(s,p){
 const candidates=[];
 const add=(method,args,bonus=0)=>{const c=preview(s,p,method,args,bonus);if(c&&c.score>1.0)candidates.push(c);};
 const q=s.players[p],issue=G.activeNewspaper(s)?.id;
 if(issue==='H04'&&G.h04DonationOptions(s,p).available&&q.capital>=10+(s.round<6?6:G.developmentSlotsRemaining(s,p)>1?4:0))add('donateH04',[p]);
 if(issue==='F04'){
  const o=G.f04NoticeOptions(s,p);
  if(o.bribe&&o.suspicion<2)add('resolveF04Notice',[p,'bribe'],f04Avoidance(s,p));
 }
 if(issue==='E03')for(const t of G.e03WarehouseAidOptions(s,p).tokens.filter(t=>t.available)){
  for(const pair of t.pairs)add('claimE03WarehouseAid',[p,t.districtId,pair.contributions],-pair.materials.reduce((sum,m)=>sum+(G.RESOURCE_PRICES[m]??2),0));
 }
 const settle=legalCaseCandidate(s,p);if(settle)candidates.push(settle);
 return candidates.sort((a,b)=>b.score-a.score)[0]??null;
}
