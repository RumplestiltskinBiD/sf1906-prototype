// Optional opponent policy only. The actual catastrophe laboratory owns the
// cascade algorithm; the adapter reads today's bounded physical risk counters.
import {begin,run,stats,DISTRICT_IDS} from '../catastrophe-core.js';
import * as G from './game-core.js?v=northern57';
import {ownedLegalRecoveryStock,RECOVERY_SCORE_RULES} from '../catastrophe-survival-score.mjs?v=northern57';
import {cashValue} from './bot-strategy.mjs?v=northern57';
import {RESEARCH_CARDS} from './research-cards.js?v=production50';
import {BOT_CATASTROPHE_RULES,catastropheProfile,runCatastropheProfile} from './bot-catastrophe-profiles.mjs?v=production50';
export {BOT_CATASTROPHE_RULES,catastropheProfile,runCatastropheProfile};
export const preparedSeatsFor=(seed,players,mode)=>mode==='all'?Array.from({length:players},(_,i)=>i):mode==='last'?[players-1]:mode==='rotate'?[((seed%players)+players)%players]:[];
const playable=new Set(DISTRICT_IDS);
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const completed=s=>(s.constructions||[]).filter(c=>c.status==='complete'&&playable.has(c.districtId));
export function catastropheInput(s){
 const sites=completed(s);
 return Object.fromEntries(DISTRICT_IDS.map(id=>{
  const risk=G.districtRisk(s,id);
  const fireProtection=sites.filter(c=>c.districtId===id).reduce((n,c)=>n+G.fireServiceProtection(s,c.projectId),0);
  return [id,{z:risk.earthquake.raw,p:risk.fire.raw+fireProtection,firehouse:fireProtection>0,fireProtection}];
 }));
}
export function simulateCatastropheScenario(s,id='current'){return runCatastropheProfile(catastropheInput(s),completed(s).map(c=>c.districtId),id);}
export function catastropheForecast(s,config=BOT_CATASTROPHE_RULES){
 const simulation=typeof config==='string'?simulateCatastropheScenario(s,config):run(begin(catastropheInput(s),config)),sites=completed(s);
 const lost=sites.filter(c=>simulation.nodes[c.districtId].burning||simulation.nodes[c.districtId].quake==='destroyed');
 return {...stats(simulation),built:sites.length,lost:lost.length,
  own:s.players.map(p=>({playerId:p.id,built:sites.filter(c=>c.playerId===p.id).length,lost:lost.filter(c=>c.playerId===p.id).length})),
  stations:sites.filter(c=>G.fireServiceProtection(s,c.projectId)>0).length,
  reinforced:sites.filter(c=>c.earthquakeReinforcement>0).length,
  modernized:sites.filter(c=>c.fireSafetyModernized).length};
}
const damage=n=>n.burning||n.quake==='destroyed';

// Decision weights only: NOT catastrophe rules or actual points. Match the
// existing bot's VP-to-action scale, with a transparent uncertainty margin
// for years when future public construction can still change today's map.
const vpWeight=s=>s.round>=5?3.1:2.45;
const future=s=>Math.max(0,G.MAX_ROUNDS-s.round)/5;
function survival(s,n,config=BOT_CATASTROPHE_RULES){
 if(!n)return 0;
 const margin=future(s);
 // A future relative-maximum ignition can move as players build. In early
 // years discount only this extra uncertainty; at 1905 use the exact profile.
 if(damage(n))return n.externalOnly?margin*.65*(1-margin*.5*Math.max(n.z/config.collapse,(n.naturalP??n.p)/config.ignition)):.12*margin;
 const pressure=Math.max(n.z/config.collapse,n.p/config.ignition);
 return clamp(1-margin*.5*pressure,0,1);
}
const medical=RESEARCH_CARDS.find(c=>c.effect?.phase2?.type==='medical-survivor-neighbor-earthquake-award');
function specialVp(s,c,sim){
 let bonus=c.projectId==='orphanage'?4:0;
 const e=medical?.effect?.phase2;
 if(e&&G.researchCardState(s,medical.id)?.status==='funded'&&e.eligibleMedicalProjects.includes(c.projectId)
  &&G.districtNeighbors(c.districtId).some(id=>e.neighboringEarthquakeStatuses.includes(sim.nodes[id]?.quake)))bonus+=e.pointsPerEligibleBuilding;
 return bonus;
}
function projectedStockCount(s,c){
 if(s.finished)return ownedLegalRecoveryStock(s,c,G).length;
 if(G.INDUSTRIAL_PRODUCTION[c.projectId])return G.industrialProductionCapacity(s,c);
 if(c.projectId===G.BREAD_FACTORY_ID)return Math.max(...G.BREAD_FACTORY_OUTPUTS);
 if(G.pinkProducerInfo(c.projectId))return G.pinkProducerInfo(c.projectId).capacity;
 return ownedLegalRecoveryStock(s,c,G).length;
}
function recoverable(s,c,sim){
 return (c.propertyTitleRegistered?0:RECOVERY_SCORE_RULES.buildingVp)
   +projectedStockCount(s,c)*RECOVERY_SCORE_RULES.stockVp*(1-.75*future(s))+specialVp(s,c,sim);
}
function expectedOwned(s,sim,p){
 return completed(s).filter(c=>c.playerId===p).reduce((v,c)=>v+recoverable(s,c,sim)*survival(s,sim.nodes[c.districtId],sim.config),0);
}
export function createCatastrophePlanner(s,p,profileId='current',context=new WeakMap()){
 if(context.has(s))return context.get(s);
 const profile=catastropheProfile(profileId),occupied=completed(s).map(c=>c.districtId);
 const simulateInput=(input,sites=occupied,round=s.round)=>runCatastropheProfile(input,sites,profile.id,{trackNatural:round<G.MAX_ROUNDS});
 const input=catastropheInput(s),baseline=simulateInput(input),original=expectedOwned(s,baseline,p),cache=new Map(),projections=new Map();
 function project(id,d,reinforce=false){
  const key=id+':'+d+':'+reinforce;if(cache.has(key))return cache.get(key);
  if(!playable.has(d))return {score:-20,safe:false,saved:0};
  const preview=G.districtRiskPreview(s,d,id,{reinforce});if(!preview)return {score:-20,safe:false,saved:0};
  const protection=input[d].fireProtection+G.fireServiceProtection(s,id);
  const projected={...input,[d]:{z:preview.after.earthquake.raw,p:preview.after.fire.raw+protection,fireProtection:protection,firehouse:protection>0}};
  const sim=simulateInput(projected,[...occupied,d]),n=sim.nodes[d];
  const saved=expectedOwned(s,sim,p)-original;
  const newSite={projectId:id,districtId:d};
  const ownVp=(RECOVERY_SCORE_RULES.buildingVp+projectedStockCount(s,newSite)*RECOVERY_SCORE_RULES.stockVp*(1-.75*future(s))+specialVp(s,newSite,sim))*survival(s,n,sim.config);
  const value={score:vpWeight(s)*(ownVp+saved),safe:!damage(n),saved,ownVp,probability:survival(s,n,sim.config),quake:n.quake,fire:n.burning,after:preview.after};
  cache.set(key,value);projections.set(key,sim);return value;
 }
 function stateBenefit(next){
  const sim=simulateInput(catastropheInput(next),completed(next).map(c=>c.districtId),next.round);return expectedOwned(next,sim,p)-original;
 }
 // Only actual stored goods count. Moving an already-owned cube between safe
 // locations is not a new VP; moving it away from unsafe risk may save it.
 const stockHorizon=s.round>=G.MAX_ROUNDS?1:s.round===G.MAX_ROUNDS-1?.55:s.round===G.MAX_ROUNDS-2?.2:0;
 function stockDelta(plan,completion=null){
  if(!stockHorizon)return 0;
  let points=0;
  let sim=baseline;
  if(completion){project(completion.projectId,completion.districtId);sim=projections.get(completion.projectId+':'+completion.districtId+':false')??baseline;}
  for(const pickup of [{source:plan.source,cargo:plan.cargo},...(plan.pickups??[])]){
   if(!['warehouse','goods','industry'].includes(pickup.source?.kind))continue;
   const c=s.constructions.find(x=>x.id===pickup.source.id&&x.playerId===p&&x.status==='complete');
   if(!c)continue;
   // Every producer refills before the earthquake, even in 1905. Only stock
   // taken from non-refilling storage is an actual opportunity cost.
   if(pickup.source.kind!=='warehouse')continue;
   const stock=[...ownedLegalRecoveryStock(s,c,G)];
   for(const cube of pickup.cargo){const ix=stock.indexOf(cube);if(ix>=0){stock.splice(ix,1);points-=survival(s,sim.nodes[c.districtId],sim.config);}}
  }
  for(const drop of plan.drops??[]){
   if(drop.kind!=='warehouse')continue;
   const c=s.constructions.find(x=>x.id===drop.id&&x.playerId===p&&x.status==='complete');
   if(!c)continue;
   points+=drop.materials.filter(x=>Object.hasOwn(G.RESOURCE_PRICES,x)||G.PINK_GOODS.includes(x)).length*survival(s,sim.nodes[c.districtId],sim.config);
  }
  return points*RECOVERY_SCORE_RULES.stockVp*stockHorizon*vpWeight(s);
 }
 function warehouseOpportunity(id,d){
  const cap=G.projectById(id)?.warehouseCapacity??0;
  if(!cap||s.round<4||s.players[p].capital<12)return 0;
  const remaining=(G.MAX_ROUNDS-s.round)*G.WORKERS_PER_PLAYER+G.developmentSlotsRemaining(s,p)-1;
  if(remaining<=0)return 0;
  const existing=G.completedWarehouses(s,p).reduce((v,c)=>v+Math.max(0,G.warehouseStorageCapacity(c)-G.warehouseInventory(c).length)*survival(s,baseline.nodes[c.districtId],baseline.config),0);
  const room=Math.max(0,Math.min(cap,remaining*3)-existing);
  const local=new Set([d,...G.deliveryNeighbors(d)]);
  const available=G.LOGISTICS_NODES.some(n=>local.has(n.districtId)&&(s.logisticsSupply[n.id]?.length??0)>0)
   ||G.materialSuppliers(s).some(n=>local.has(n.districtId))
   ||completed(s).some(c=>G.INDUSTRIAL_PRODUCTION[c.projectId]&&local.has(c.districtId)&&G.industrialInventory(c).length);
  if(!available||!room)return 0;
  // Discount unknown future cash, supplies and the additional delivery cost.
  return Math.max(0,room*(project(id,d).probability??0)*vpWeight(s)*.7-room*.8);
 }
 function movement(d){
  const n=baseline.nodes[d];if(!n)return -1;
  return (survival(s,n,baseline.config)-.5)*1.5;
 }
 const result={profile:profile.id,project,stateBenefit,movement,stockDelta,warehouseOpportunity,forState:next=>createCatastrophePlanner(next,p,profile.id,context),probability:d=>survival(s,baseline.nodes[d],baseline.config)};
 context.set(s,result);return result;
}
export function shouldReinforce(s,p,c,profileId='current'){
 const option=G.constructionReinforcementOption(s,c.id);if(!option.ok||!option.affordable)return false;
 const planner=createCatastrophePlanner(s,p,profileId),normal=planner.project(c.projectId,c.districtId),strong=planner.project(c.projectId,c.districtId,true);
 const benefit=strong.score-normal.score;
 return benefit>Math.max(.5,-cashValue(s,p,-option.cost));
}
