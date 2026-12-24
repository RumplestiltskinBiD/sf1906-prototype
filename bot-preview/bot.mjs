// Isolated E6.14 test opponent. No UI, save migration, or modifications to game-core.
// All real game mutations are made by public engine actions. Candidate probes use clones.
import * as G from './game-core.js?v=physical-playtest-e614-r9-balance1';
import {E614_LAYOUT_ID} from './physical-playtest-e614-state.js';

const own=(s,p)=>s.constructions.filter(c=>c.playerId===p);
const completed=s=>s.constructions.filter(c=>c.status==='complete');
const missing=c=>subtract(G.projectById(c.projectId).materials,c.materialsDelivered??[]);
function subtract(a,b){const out=[...a];for(const x of b){const i=out.indexOf(x);if(i>=0)out.splice(i,1)}return out}
function match(stock,need,max=3){const remaining=[...need],out=[];for(const x of stock){const i=remaining.indexOf(x);if(i>=0&&out.length<max){out.push(x);remaining.splice(i,1)}}return out}
function route(from,to){const q=[[from]],seen=new Set([from]);while(q.length){const p=q.shift();if(p.at(-1)===to)return p;for(const n of G.deliveryNeighbors(p.at(-1))){if(!seen.has(n)){seen.add(n);q.push([...p,n])}}}return null}
function projectValue(s,id,style='economist'){
 const p=G.projectById(id);if(!p)return -999;
 const years=Math.max(0,6-s.round);const early=style==='economist'?1.1:.7;
 const utility={bakery:5,brewery:3,pub:2,shops:3,club:2,ad_agency:5,woodworks:2,sailorlodging:3,wholesale_market:2,warehouse:2,commission_house:1,bank:1,workers_complex:2}[id]??0;
 return 8+(p.income??0)*years*early+(p.prestige??0)*(style==='builder'?2.2:1.3)+utility*Math.min(1,years/2)-p.materials.length*1.7-(p.landMin??0)*1.5-(p.accessAll?.length??0)*5-(['workers_complex','wagonboarding'].includes(id)?4:0);
}
function materialSources(s,p){return [...G.LOGISTICS_NODES.map(n=>({kind:'node',id:n.id})),...G.NEUTRAL_MATERIAL_SUPPLIERS.map(n=>({kind:'supplier',id:n.id})),...completed(s).filter(c=>G.INDUSTRIAL_PRODUCTION[c.projectId]).map(c=>({kind:'industry',id:c.id})),...G.completedWarehouses(s,p).map(c=>({kind:'warehouse',id:c.id}))].map(source=>({source,info:G.deliverySourceInfo(s,p,source)})).filter(x=>x.info?.inventory.length)}
function bestDelivery(s,p){
 if(!G.canUseFreeAction(s,p)||s.lastDeliveryKey===G.currentDeliveryKey(s,p))return null;
 const hauler=G.availableDeliveryHaulers(s).find(h=>h.id==='standard'&&h.available);if(!hauler)return null;
 let best=null;const sources=materialSources(s,p);
 function consider(plan,score){const checked=G.validateDeliveryPlan(s,plan);if(!checked.ok)return;const value=score-checked.cost.total;if(value>0&&(!best||value>best.value))best={plan,value,cost:checked.cost.total};}
 function buildPlan(c,need,first,second=null){
  const a=match(first.info.inventory,need,hauler.capacity);if(!a.length)return;
  const b=second?match(second.info.inventory,subtract(need,a),hauler.capacity-a.length):[];if(second&&!b.length)return;
  const cargo=[...a,...b];const mid=second?route(first.info.districtId,second.info.districtId):[first.info.districtId];
  const tail=route(mid?.at(-1),c.districtId);if(!mid||!tail)return;
  const path=[...mid,...tail.slice(1)];
  const plan={playerId:p,haulerId:hauler.id,source:first.source,cargo:a,route:path,drops:[{kind:'construction',id:c.id,routeIndex:path.length-1,materials:cargo}]};
  if(second)plan.pickups=[{source:second.source,cargo:b,routeIndex:mid.length-1}];
  const finishes=cargo.length===need.length;
  consider(plan,(finishes?12:0)+cargo.length*4+(G.projectById(c.projectId).income??0)*.8);
 }
 for(const c of own(s,p).filter(c=>c.status==='under-construction')){
  const need=missing(c);for(const a of sources){buildPlan(c,need,a);for(const b of sources){if(a.source.kind===b.source.kind&&a.source.id===b.source.id)continue;buildPlan(c,need,a,b)}}
 }
 for(const c of completed(s).filter(c=>['brewery','steam_bakery'].includes(c.projectId))){
  const source={kind:'goods',id:c.id},info=G.deliverySourceInfo(s,p,source);
  for(const buyer of completed(s).filter(x=>G.goodsBuyerRemaining(s,x)>0)){
   const path=route(c.districtId,buyer.districtId);if(!path)continue;
   const cargo=info.inventory.slice(0,Math.min(hauler.capacity,G.goodsBuyerRemaining(s,buyer)));if(!cargo.length)continue;
   const gross=cargo.length*(3+Number(c.playerId===p)+Number(buyer.playerId===p));
   consider({playerId:p,haulerId:hauler.id,source,cargo,route:path,drops:[{kind:'goods-sale',id:buyer.id,routeIndex:path.length-1,materials:cargo,goodsSourceIds:cargo.map(()=>c.id)}]},gross);
  }
 }
 for(const c of own(s,p).filter(c=>c.status==='complete'&&c.projectId==='bakery'&&c.bakeryUsedRound!==s.round&&!G.bakeryFuelSources(s,p,c.id).length))for(const a of sources){
  if(!a.info.inventory.includes('Lumber'))continue;const path=route(a.info.districtId,c.districtId);if(!path)continue;
  consider({playerId:p,haulerId:hauler.id,source:a.source,cargo:['Lumber'],route:path,drops:[{kind:'bakery',id:c.id,materials:['Lumber'],routeIndex:path.length-1}]},7);
 }
 return best;
}
function chooseMain(s,p,style){
 const player=s.players[p];let best=null;
 function consider(worker,score,method,args){if(!best||score>best.score)best={worker,score,method,args}}
 const open=own(s,p).filter(c=>c.status==='under-construction');
 for(const worker of G.availableWorkers(s,p)){
  const probe=structuredClone(s);if(!G.selectWorker(probe,p,worker.id).ok)continue;
  const districts=G.workerReachableDistricts(probe,p,worker.id);
  for(const d of districts){
   // Only one pending project unless a new one can be completed immediately.
   for(const id of new Set([...player.portfolio,...(player.capital>=9?['std_fire','std_clinic','std_police']:[])])){
    const check=G.constructionEligibility(probe,p,id,d);if(!check.ok)continue;
    const tmp=structuredClone(probe);const start=G.beginConstruction(tmp,p,id,d);if(!start.ok)continue;
    const trip=bestDelivery(tmp,p);if(!trip||!trip.plan.drops.some(x=>x.id===start.construction.id))continue;
    const finishes=trip.plan.drops.some(x=>x.id===start.construction.id&&x.materials.length===missing(start.construction).length);
    if(open.length&&!finishes)continue;
    let score=projectValue(s,id,style)+trip.value-check.cost-8-(open.length?8:0);
    if(finishes)score+=6; if(G.projectById(id).standard)score-=12; if(!finishes&&s.lastDeliveryKey===G.currentDeliveryKey(s,p))score-=10;
    consider(worker.id,score,'beginConstruction',[p,id,d]);
   }
  }
  for(const c of completed(s).filter(c=>districts.includes(c.districtId)&&G.actionSpaceOccupant(s,c.id)==null)){
   if(c.projectId==='ad_agency'&&player.capital>=2&&s.round<6)consider(worker.id,2*(6-s.round)-2,'useAdvertisingAgency',[p,c.id]);
   if(c.projectId==='bank'&&player.capital<5&&player.loans.length<G.MAX_ACTIVE_LOANS)consider(worker.id,8,'takeBankLoan',[p,c.id]);
   if(c.projectId==='commission_house'&&player.capital<7&&player.portfolio.length)consider(worker.id,6,'useCommissionHouse',[p,c.id,player.portfolio.map(id=>projectValue(s,id,style)).indexOf(Math.min(...player.portfolio.map(id=>projectValue(s,id,style))))]);
   if(c.projectId==='club'&&player.capital>=3)consider(worker.id,2,'useSocialClub',[p,c.id]);
   if(c.projectId==='bureau'&&!player.bureauContracts&&player.portfolio.length&&player.capital>=3)consider(worker.id,3,'takeBureauContract',[p,c.id]);
   if(c.projectId==='shops'&&open.length&&player.capital>=1&&s.lastDeliveryKey!==G.currentDeliveryKey(s,p)){
    const tmp=structuredClone(probe);const r=G.useShoppingProcurement(tmp,p,c.id);if(r.ok){const trip=bestDelivery(tmp,p);if(trip&&G.deliveryPlanCost(tmp,trip.plan).procurementDiscount>1)consider(worker.id,6+trip.value,'useShoppingProcurement',[p,c.id]);}
   }
  }
  if(player.capital>=8&&districts.includes('civic')){const id=['R01','R06','R05','R02','R08','R04','R03','R07'].find(id=>G.researchCardState(s,id)?.status==='available'&&!['R03','R04'].includes(id));if(id)consider(worker.id,1,'acquireResearch',[p,id,{kind:'civic'}]);}
  if(G.e06ReliefOptions(probe,p).honest)consider(worker.id,style==='builder'?5:1,'chooseE06Relief',[p,'honest']);
  // Move toward affordable materials and buildable cheap land rather than idling.
  for(const d of districts.filter(d=>d!==worker.districtId)){
   const land=s.districts[d]?.landValue??9;
   const near=Math.min(...G.LOGISTICS_NODES.map(n=>(route(d,n.districtId)?.length??99)-1));
   const room=(s.districts[d]?.sites??0)-G.districtConstructionCount(s,d);
   consider(worker.id,-5-land-near+Math.min(room,3),'moveWorker',[p,d]);
  }
 }
 return best;
}

// A single step; a caller must explicitly supply the set of computer players.
// Returns without acting when a human decision is needed. No auto-advance of shared
// boundaries unless the caller explicitly requests it (headless simulation).
export function stepBot(s,{controlled=[],styles={},advanceShared=false,rng=Math.random}={}){
 const allowed=new Set(controlled);const style=p=>styles[p]??(p===2?'builder':'economist');
 const act=(p,method,...args)=>{if(!allowed.has(p))return {ok:false,waiting:'human',playerId:p};const result=G[method](s,...args);return {...result,method,playerId:p};};
 const global=(method,...args)=>advanceShared?{...G[method](s,...args),method}:{ok:false,waiting:'shared',method};
 if(s.finished)return {ok:true,finished:true};
 let x=G.f04NoticePreview(s)?.notices.find(n=>n.status==='choose');if(x)return act(x.playerId,'chooseF04Notice',x.playerId,x.candidateIds[0]);
 x=G.currentReinforcementChoice(s);if(x){const c=s.constructions.find(c=>c.id===(x.id??x.constructionId));return act(c?.playerId,'resolveReinforcementChoice',c?.id,false)}
 x=G.currentBreadProductionChoice(s);if(x)return act(x.playerId,'chooseBreadProduction',x.id,2);
 x=G.currentSailorRecruitment(s);if(x)return act(x.playerId,'resolveSailorRecruitment',x.id,'lawful');
 x=G.currentWorkforceLink(s);if(x)return act(x.playerId,'resolveWorkforceLink',x.id,G.availableWorkforceTargets(s,x.playerId,x.districtId,x.id)[0]?.id);
 x=G.currentPressCampaign(s);if(x)return act(x.playerId,'resolvePressCampaign',x.id,'cash');
 x=G.currentE01PendingContract(s);if(x)return act(x.playerId,'chooseE01Contract',x.playerId,'cash');
 if(s.phase==='draft'){
  const p=G.currentDraftPlayer(s);if(!allowed.has(p))return {ok:false,waiting:'human',playerId:p};
  if(!s.draftRevealed)return act(p,'revealStarterDraft');
  const cards=[...s.starterDraftHands[p]].sort((a,b)=>projectValue(s,b.id,style(p))-projectValue(s,a.id,style(p)));
  if(s.draftSelection.length<G.STARTER_KEEP){const card=cards.find(c=>!s.draftSelection.includes(c.uid));return act(p,'toggleStarterDraftCard',card.uid)}
  return act(p,'confirmStarterDraft');
 }
 if(s.phase==='declare'){
  const offer=G.c03OfferPlayer(s);if(offer!=null)return act(offer,'declineC03Offer',offer);
  const p=G.currentDeclarer(s);if(p==null)return global('beginBidding');
  if(!allowed.has(p))return {ok:false,waiting:'human',playerId:p};
  const player=s.players[p];
  if(player.goalTakenRound!==s.round){const idx=s.goalMarket.findIndex(c=>c&&G.cityGoalEvaluation(s,p,c.id).complete);if(idx>=0)return act(p,'claimCityGoal',idx,{takeAdvance:G.cityGoalAdvanceOptions(s,p).available})}
  if(player.portfolio.length>=4||player.portfolio.filter(id=>!G.projectById(id).accessAll?.length&&G.projectById(id).materials.length<=4).length>=2)return act(p,'passDeclaration');
  const candidates=s.market.map((m,i)=>({m,i})).filter(({m})=>m&&player.capital>=G.openingPrice(m)+6).map(({m,i})=>({i,v:projectValue(s,m.id,style(p))-G.openingPrice(m)-m.claims.length*2})).sort((a,b)=>b.v-a.v);
  if(candidates[0]?.v>0)return act(p,'claimProject',candidates[0].i);return act(p,'passDeclaration');
 }
 if(s.phase==='bids'){const q=G.currentBidTask(s);return act(q.player,'submitBid',G.openingPrice(s.market[q.slot]));}
 if(s.phase==='ready')return global('resolveTenders',{rng});
 if(s.phase==='upkeep'){const p=s.yearTransition.playerId,c=G.unfinishedConstructions(s,p)[0];return act(p,'closeConstructionForUpkeep',p,c.id,{rng});}
 if(s.phase==='crime-assessment'){
  const q=G.currentAnnualCrimeAssessment(s);const pay=q.cash?'cash':q.influence?'influence':q.mixed?'mixed':'arrest';return act(q.playerId,'resolveAnnualCrimeAssessment',q.playerId,pay,q.unjailed[0],{rng});
 }
 if(s.phase!=='development')return {ok:false,reason:'unknown-phase',phase:s.phase};
 if(s.developmentComplete)return global('cleanupMarket',{rng});
 const p=G.currentDeveloper(s);if(!allowed.has(p))return {ok:false,waiting:'human',playerId:p};
 for(const c of own(s,p).filter(c=>c.status==='complete'&&c.projectId==='bakery'&&c.bakeryUsedRound!==s.round))if(G.bakeryFuelSources(s,p,c.id).length)return act(p,'activateBakery',p,c.id,'cash');
 if(s.players[p].capital>=8){for(const id of Object.keys(s.research)){if(G.researchFundingPreview(s,p,id).ok)return act(p,'fundResearch',p,id,{rng})}}
 if(!s.activationMainActionUsed&&G.availableWorkers(s,p).length){
  const candidate=chooseMain(s,p,style(p));
  const existingTrip=bestDelivery(s,p);
  if(existingTrip&&candidate?.method!=='useShoppingProcurement'&&existingTrip.plan.drops.some(d=>d.kind==='construction'||d.kind==='goods-sale'||d.kind==='bakery'))return act(p,'executeDelivery',existingTrip.plan);
  if(!candidate)return {ok:false,reason:'no-legal-main-candidate',playerId:p};
  if(s.activeWorkerId!==candidate.worker)return act(p,'selectWorker',p,candidate.worker);
  return act(p,candidate.method,...candidate.args);
 }
 const trip=bestDelivery(s,p);if(trip)return act(p,'executeDelivery',trip.plan);
 return act(p,'endActivation',p);
}
export function initialBotGame(rng=Math.random){return G.createInitialState({rng,boundedDistrictRisks:true,physicalLayout:E614_LAYOUT_ID})}
// Simple, repeatable RNG solely for experiments.
export function seeded(seed){let n=seed>>>0;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)}
export function simulate(seed,{maxSteps=1000}={}){
 const rng=seeded(seed),state=initialBotGame(rng),actions={};let steps=0;
 while(!state.finished&&steps<maxSteps){const r=stepBot(state,{controlled:[0,1,2],advanceShared:true,rng});steps++;actions[r.method??r.reason??'unknown']=(actions[r.method??r.reason??'unknown']??0)+1;
  // Several engine calls legitimately signal a mandatory decision while advancing state.
  if(!r.ok&&!['pending-press-campaign','upkeep-choice','crime-choice'].includes(r.reason))return {ok:false,seed,steps,result:r,state,actions};
 }
 return {ok:state.finished,seed,steps,state,actions};
}
