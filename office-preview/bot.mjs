import {influenceGain,cashValue,e01Choice,pressChoice,bakeryChoice,projectEventBonus,chooseF04Target,c03Choice,crimePayment,contrabandRisk,newspaperMainCandidates,newspaperFreeCandidate} from './bot-strategy.mjs?v=arctic59';
import {REGIONAL_GOAL_IDS,regionalGoalPlan,regionalInvestmentPlans,workerDistance} from './bot-regional-planner.mjs?v=arctic59';
import {createCatastrophePlanner,shouldReinforce} from './bot-catastrophe.mjs?v=arctic59';
import {OFFICE_DEPARTMENTS,officeLevel,officeAvailableCards,assignOfficeCard,officeLeaderReady,ensureOffice} from './office-state.mjs?v=arctic59';
import {officeBlindProject,beginOfficeProjectChoice,officeProjectChoices,finishOfficeProjectChoice,cancelOfficeProjectChoice,officeTransitTargets,officeTransit,officeInvestor,officePublicRelations} from './office-actions.mjs?v=arctic59';
// Isolated E6.14 test opponent. No UI, save migration, or modifications to game-core.
// All real game mutations are made by public engine actions. Candidate probes use clones.
import * as G from './game-core.js?v=arctic59';
import {PARTNERSHIP_CARDS,partnershipCardById} from './partnership-cards.js?v=routes17';
import {RESEARCH_CARDS} from './research-cards.js?v=production50';
import {E614_LAYOUT_ID} from './physical-playtest-e614-state.js';

const own=(s,p)=>s.constructions.filter(c=>c.playerId===p);
const completed=s=>s.constructions.filter(c=>c.status==='complete');
function researchSafetyValue(s,p,card,planner){
 if(!planner)return 0;
 const e=card?.effect;
 if(!e)return 0;
 if(e.type==='optional-building-earthquake-reinforcement')
  return s.round<G.MAX_ROUNDS&&s.players[p].portfolio.some(id=>G.projectRisk(id).earthquake>0)?1:0;
 if(!['fire-risk-remediation-once','citywide-firehouse-upgrade'].includes(e.type)&&!e.phase2)return 0;
 const next=structuredClone(s);
 if(e.type==='fire-risk-remediation-once'){
  for(const d of G.DISTRICTS)if(G.districtRisk(s,d.id).fire.raw>=e.minimumCurrentFireRisk)
   next.districts[d.id].fireRisk=Math.max(0,next.districts[d.id].fireRisk+e.fireRiskDelta);
 }else if(e.type==='citywide-firehouse-upgrade'){
  for(const c of completed(s))if(G.fireServiceProtection(s,c.projectId)>0)
   next.districts[c.districtId].fireRisk=Math.max(0,next.districts[c.districtId].fireRisk+e.fireProtectionInOwnDistrictBefore-e.fireProtectionInOwnDistrictAfter);
 }
 next.research[card.id]={status:'funded',holderId:p,fundedRound:s.round};
 return planner.stateBenefit(next)*(s.round>=5?3.1:2.45);
}

const missing=c=>subtract(G.projectById(c.projectId).materials,c.materialsDelivered??[]);
function subtract(a,b){const out=[...a];for(const x of b){const i=out.indexOf(x);if(i>=0)out.splice(i,1)}return out}
function match(stock,need,max=3){const remaining=[...need],out=[];for(const x of stock){const i=remaining.indexOf(x);if(i>=0&&out.length<max){out.push(x);remaining.splice(i,1)}}return out}
function route(from,to){const q=[[from]],seen=new Set([from]);while(q.length){const p=q.shift();if(p.at(-1)===to)return p;for(const n of G.deliveryNeighbors(p.at(-1))){if(!seen.has(n)){seen.add(n);q.push([...p,n])}}}return null}
export function freightRoute(s,from,to){
 const yards=G.completedLiveryDistricts(s);if(!yards.size)return route(from,to);
 const q=[{path:[from],cost:0}],seen=new Set();
 while(q.length){q.sort((a,b)=>a.cost-b.cost||a.path.length-b.path.length);const a=q.shift(),last=a.path.at(-1);if(seen.has(last))continue;seen.add(last);if(last===to)return a.path;
  for(const n of G.deliveryNeighbors(last))if(!seen.has(n))q.push({path:[...a.path,n],cost:a.cost+G.freightRoadEdgeCost(s,last,n,yards)});
 }
 return null;
}
// Goal evaluation is delegated to the real engine. Synthetic completed sites
// are used only on read-only shallow copies, never inserted into the real game.
const activeGoals=(s,p)=>(s.players[p].goals||[]).filter(g=>g.status==='active'&&!G.cityGoalEvaluation(s,p,g.id).complete);
const withSites=(s,sites)=>({...s,constructions:[...s.constructions,...sites]});
const virtualSite=(p,id,d,serial=0)=>({id:'bot-probe-'+serial,playerId:p,projectId:id,districtId:d,status:'complete'});
function goalDelta(s,p,goal,site){
 const before=G.cityGoalEvaluation(s,p,goal.id);if(before.complete)return 0;
 const after=G.cityGoalEvaluation(withSites(s,[site]),p,goal.id);
 return after.complete?2:after.progress>before.progress?1:0;
}
function plausibleDistricts(s,p,id){
 const card=G.projectById(id);if(!card||card.retired||id==='workers_complex')return [];
 const workers=G.playerWorkers(s,p).filter(w=>!w.jailed);
 const local=new Set(workers.flatMap(w=>[w.districtId,...G.districtNeighbors(w.districtId)]));
 return G.DISTRICTS.filter(d=>{
  const ds=s.districts[d.id];if(!d.buildable||!ds||!local.has(d.id)||G.districtConstructionCount(s,d.id)>=ds.sites)return false;
  if((card.landMin??0)>ds.landValue||(card.landMax??999)<ds.landValue)return false;
  if(card.wagonDistricts&&!card.wagonDistricts.includes(d.id))return false;
  if(card.allowedDistricts&&!card.allowedDistricts.includes(d.id))return false;
  if(id==='sailorlodging'&&!G.LOGISTICS_NODES.some(n=>n.districtId===d.id&&n.kind.includes('port')))return false;
  if(id==='customs_warehouse'&&!d.port)return false;
  const access=G.districtAccess(s,d.id);
  if(card.accessAll?.some(key=>!access[key])||card.accessAny?.length&&!card.accessAny.some(key=>access[key]))return false;
  const families=[['firehouse','std_fire'],['clinic','std_clinic'],['police','std_police']];
  const family=families.find(f=>f.includes(id));
  if(family&&s.constructions.some(c=>c.districtId===d.id&&family.includes(c.projectId)&&!['abandoned','redeveloped'].includes(c.status)))return false;
  return true;
 }).map(d=>d.id);
}
function goalBuildBonus(s,p,id,d=null){
 const goals=activeGoals(s,p);if(!goals.length)return 0;
 const ds=d?[d]:plausibleDistricts(s,p,id);
 return Math.max(0,...ds.map(district=>goals.reduce((sum,g)=>{
  const delta=goalDelta(s,p,g,virtualSite(p,id,district));
  return sum+(delta===2?10+(s.round>=5?4:0):delta===1?4:0);
 },0)));
}
function chooseGoal(s,p){
 const player=s.players[p],unfinished=activeGoals(s,p);
 let best=null;
 for(const [i,g] of s.goalMarket.entries()){
  if(!g)continue;
  const goal=G.cityGoalById(g.id),evaluation=G.cityGoalEvaluation(s,p,g.id);
  let score=-1;
  if(evaluation.complete)score=20+goal.reward.prestige+goal.reward.capital*.3;
  else if(!unfinished.length&&s.round<=5&&player.capital>=8&&REGIONAL_GOAL_IDS.includes(g.id)){
   const plan=regionalGoalPlan(s,p,g.id,{allowMarket:true});
   if(plan&&plan.score>0)score=plan.score;
  }else if(!unfinished.length&&s.round<=5&&player.capital>=8){
   // Take a realistic promise, not a random one: require a legal-looking
   // completion in the hand or a standard public service. Two-site plans are
   // allowed earlier only, and use distinct cards/sites.
   const ids=[...player.portfolio,...(['C04',G.COASTAL_GOAL_ID].includes(g.id)?['std_fire','std_clinic','std_police']:[])];
   const pending=own(s,p).filter(c=>c.status==='under-construction'&&missing(c).length<=2);
   const prospective=pending.map((c,j)=>({...c,id:'bot-pending-'+j,status:'complete'}));
   const base=withSites(s,prospective);
   const sites=ids.flatMap((id,k)=>plausibleDistricts(s,p,id).map(d=>({...virtualSite(p,id,d,k+'-'+d),cardIndex:k})));
   const one=sites.filter(site=>G.cityGoalEvaluation(withSites(base,[site]),p,g.id).complete);
   if(G.cityGoalEvaluation(base,p,g.id).complete||one.length)score=8+goal.reward.prestige+goal.reward.capital*.25;
   else if(s.round<=3&&player.capital>=14&&g.id!=='C05'){
    const first=sites.filter(site=>goalDelta(base,p,g,site)>0);
    if(first.some(a=>sites.some(b=>a.cardIndex!==b.cardIndex&&a.districtId!==b.districtId&&G.cityGoalEvaluation(withSites(base,[a,b]),p,g.id).complete)))score=4+goal.reward.prestige;
   }
  }
  if(score>=0){score+=influenceGain(s,p,goal.reward.influence??0)*(evaluation.complete?1:.6);if(!best||score>best.score)best={i,score,complete:evaluation.complete};}
 }
 return best;
}
function projectValue(s,id,style='economist',pid=null,planner=null){
 const p=G.projectById(id);if(!p)return -999;
 const years=Math.max(0,6-s.round);const early=style==='economist'?1.1:.7;
 const producers=completed(s).filter(c=>G.pinkProducerInfo(c.projectId));
 const buyers=completed(s).filter(c=>G.goodsBuyerCapacity(c.projectId)>0);
 const tradeWeight=style==='economist'?1.5:1;
 const utility={bakery:5,brewery:(buyers.length?14:7)*tradeWeight,[G.FARM_PROJECT_ID]:(buyers.length?14:7)*tradeWeight,[G.FISHERY_PROJECT_ID]:(buyers.length?14:7)*tradeWeight,[G.DISTILLERY_PROJECT_ID]:(buyers.length?14:7)*tradeWeight,[G.LIVERY_STABLE_ID]:6,[G.LUMBER_YARD_ID]:3,[G.BREAD_FACTORY_ID]:(buyers.length?9:-3)*tradeWeight,pub:(producers.length?7:1)*tradeWeight,[G.COASTAL_RESORT_ID]:(producers.length?7:1)*tradeWeight,shops:5,club:(producers.length?6:2)*tradeWeight,ad_agency:5,woodworks:2,sailorlodging:3,wholesale_market:(producers.length?8:2)*tradeWeight,warehouse:2,commission_house:1,bank:1,workers_complex:2}[id]??0;
 const late=s.round>=5?1.5:0;
 const safeSites=planner&&pid!==null?plausibleDistricts(s,pid,id):[];
 const preparation=safeSites.length?Math.max(...safeSites.map(d=>planner.project(id,d).score+planner.warehouseOpportunity(id,d)))*.35:0;
 return 8+(p.income??0)*years*early+(p.prestige??0)*(style==='builder'?2.4+late:1.6+late)+utility*Math.min(1,years/2)-p.materials.length*(1.7+(s.round===6?1:0))-(p.landMin??0)*1.5-(p.accessAll?.length??0)*5-(['workers_complex','wagonboarding'].includes(id)?4:0)+(pid!==null?goalBuildBonus(s,pid,id):0)+preparation;
}
// Public claims, opening price and visible influence only, never inspect sealed bids.
export function chooseBid(s,q,style='economist',planner=null){
 const m=s.market[q.slot],p=s.players[q.player],min=G.openingPrice(m);
 const rival=m.claims.some(c=>c.player!==q.player&&(s.players[c.player].influence>p.influence||
   (s.players[c.player].influence===p.influence&&c.order<(m.claims.find(a=>a.player===q.player)?.order??99))));
 const reserve=Math.max(6,G.projectById(m.id).materials.length+3)+(s.constructions.some(c=>c.playerId===q.player&&c.status==='under-construction')?2:0);
 const room=Math.max(0,p.capital-min-reserve);
 const value=projectValue(s,m.id,style,q.player,planner)-min;
 const increment=rival?1+(value>=12&&room>=2?1:0):value>=16&&room>=2?1:0;
 return Math.min(p.capital,min+Math.min(room,increment));
}
function tradeSiteBonus(s,id,district,style){
 if(s.round>=5)return 0;
 const source=!!G.pinkProducerInfo(id),buyer=G.goodsBuyerCapacity(id)>0;
 if(!source&&!buyer)return 0;
 const partners=completed(s).filter(c=>source?G.goodsBuyerCapacity(c.projectId)>0:G.pinkProducerInfo(c.projectId));
 const distance=Math.min(9,...partners.map(c=>(route(district,c.districtId)?.length??10)-1));
 return Math.max(0,4-distance*2)*(style==='economist'?1.5:1);
}
// Estimate public-stock improvement for actual visible recipes, not hidden deck.
function basinBotPlan(s,p){
 if(s.players[p].capital<3)return {swaps:[],score:0};
 const needs=own(s,p).filter(c=>c.status==='under-construction').map(c=>({materials:missing(c),district:c.districtId,weight:1.6}));
 for(const id of s.players[p].portfolio){const project=G.projectById(id);if(project?.materials?.length)needs.push({materials:project.materials,district:null,weight:1});}
 if(!needs.length)return {swaps:[],score:0};
 const nodes=G.LOGISTICS_NODES.filter(n=>n.kind.includes('rail'));
 const base=Object.fromEntries(nodes.map(n=>[n.id,[...(s.logisticsSupply[n.id]||[])]]));
 const evaluatedNeeds=needs.map(need=>({...need,distances:Object.fromEntries(nodes.map(n=>[n.id,need.district?(freightRoute(s,n.districtId,need.district)?.length??10):1]))}));
 function apply(stock,x){
  const copy={...stock,chinabasin:[...stock.chinabasin],[x.nodeId]:[...stock[x.nodeId]]};
  copy.chinabasin[copy.chinabasin.indexOf(x.basinType)]=x.otherType;copy[x.nodeId][copy[x.nodeId].indexOf(x.otherType)]=x.basinType;return copy;
 }
 function value(stock){
  return Math.max(0,...evaluatedNeeds.map(({materials,distances,weight})=>Math.max(0,...nodes.map(n=>{
   const count=match(stock[n.id]||[],materials,3).length;
   const distance=distances[n.id];
   return weight*(count*2.4+(count===materials.length?2:0)-Math.max(0,distance-1)*.4);
  }))));
 }
 const original=value(base);let best={swaps:[],score:0};
 for(const a of G.basinAvailableSwaps(s)){
  const first=apply(base,a),v=value(first)-original;
  if(v>best.score)best={swaps:[a],score:v};
  for(const b of G.basinAvailableSwaps(s,[a])){
   const score=value(apply(first,b))-original;
   if(score>best.score)best={swaps:[a,b],score};
  }
 }
 return best;
}
function ravenBotPort(s,p){
 const buyers=completed(s).filter(c=>G.acceptsContraband(c.projectId));const options=G.ravenAvailablePorts(s);
 let best=null;for(const port of options){
  for(const buyer of buyers){const path=freightRoute(s,port.districtId,buyer.districtId);if(!path)continue;
   const fee=1+G.freightRouteCost(s,path)+(G.e04StrikePreview(s).active&&G.E04_MARINE_NODE_IDS.includes(port.id)?G.E04_MARINE_SURCHARGE:0);
   if(s.players[p].capital<fee)continue;
   const net=G.CONTRABAND_CARRIER_PAYMENT+1+Number(buyer.playerId===p)-fee;
   const score=net-contrabandRisk(s,p,net).cost;if(!best||score>best.score)best={portId:port.id,score};
  }
 }
 return best||{portId:options[0]?.id??null,score:0};
}
function landPartnerProspect(s,p,mode){
 const player=s.players[p],windows=G.developmentSlotsRemaining(s,p)+3*Math.max(0,G.MAX_ROUNDS-s.round);
 const ongoing=own(s,p).filter(c=>c.status==='under-construction');
 if(!windows)return 0;
 const candidates=ongoing.map(c=>({id:c.projectId,land:s.districts[c.districtId]?.landValue??6}));
 if(windows>1)for(const id of player.portfolio){
  const ds=G.DISTRICTS.filter(d=>d.buildable!==false&&G.districtConstructionCount(s,d.id)<(s.districts[d.id]?.sites??0));
  const cheapest=Math.min(6,...ds.map(d=>s.districts[d.id]?.landValue??6));
  candidates.push({id,land:cheapest});
 }
 const rewards=candidates.map(({id,land})=>Math.max(0,Math.min(6,land+(G.LAND_VALUE_COMPLETION_CHANGE[id]||0)+1)-land));
 const best=Math.max(0,...rewards);
 return mode==='oneOff'?best*3:Math.min(windows,Math.max(0,G.MAX_ROUNDS-s.round)+1)*best;
}
function coldPartnerProspect(s,p,mode){
 const producers=G.completedPinkProducers(s).filter(c=>c.playerId===p);
 const warehouses=G.completedWarehouses(s,p).filter(c=>G.warehouseInventory(c).length<G.warehouseStorageCapacity(c));
 const room=warehouses.reduce((n,w)=>n+G.warehouseStorageCapacity(w)-G.warehouseInventory(w).length,0);
 const goods=producers.reduce((n,c)=>n+G.pinkInventory(c).length,0);
 if(!room||!goods)return 0;
 const near=producers.some(c=>warehouses.some(w=>(freightRoute(s,c.districtId,w.districtId)?.length??99)<=3));
 if(!near)return 0;
 const unsold=Math.max(0,goods-completed(s).reduce((n,c)=>n+G.goodsBuyerRemaining(s,c),0));
 return Math.min(room,goods)*(s.round>=5?1.8:1+Math.min(1,unsold))+(mode==='permanent'?1:0);
}
function materialSources(s,p){return [...G.LOGISTICS_NODES.map(n=>({kind:'node',id:n.id})),...G.materialSuppliers(s).map(n=>({kind:'supplier',id:n.id})),...completed(s).filter(c=>G.INDUSTRIAL_PRODUCTION[c.projectId]).map(c=>({kind:'industry',id:c.id})),...G.completedWarehouses(s,p).map(c=>({kind:'warehouse',id:c.id}))].map(source=>({source,info:G.deliverySourceInfo(s,p,source)})).filter(x=>x.info?.inventory.length)}
function bestDelivery(s,p,targetId=null,officeDelivery=false,allKinds=false,planner=null,{onlyPartnerCard=null,onlyWells=false,excludeWells=false}={}){
 // A targeted quote follows only worker selection + start of a new plot;
 // neither changes completed stock or risk. Reuse its caller's forecast.
 // General freight after a real hypothetical delivery/upgrade refreshes it.
 if(targetId===null)planner=planner?.forState(s)??null;
 if(!G.canUseFreeAction(s,p)||(!officeDelivery&&s.lastDeliveryKey===G.currentDeliveryKey(s,p)))return allKinds?[]:null;
 const hauler=G.availableDeliveryHaulers(s).find(h=>h.id==='standard'&&h.available);if(!hauler)return allKinds?[]:null;
 let best=null;const byKind=new Map(),sources=materialSources(s,p);
 function consider(plan,score,kind='construction',bonus=0,completion=null){
  if(officeDelivery)plan.officeDelivery=true;
  if(targetId!==null&&!plan.drops.some(d=>d.kind==='construction'&&d.id===targetId))return;
  const criminal=kind==='contraband';
  if(criminal){
   const initialRisk=contrabandRisk(s,p);
   if(!Number.isFinite(initialRisk.cost))return;
   if(initialRisk.arrestWorkerId)plan.arrestWorkerId=initialRisk.arrestWorkerId;
  }
  const checked=G.validateDeliveryPlan(s,plan);
  if(!checked.ok||checked.hauler.partnerMode&&checked.peakLoad<=hauler.capacity||(kind==='goods'||criminal||kind==='partner')&&score<=checked.cost.total)return;
  const net=score-checked.cost.total;
  const penalty=criminal?contrabandRisk(s,p,net).cost:0;
  // Cash shortages make extra earnings useful, but a bonus cannot turn an
  // actual cash-loss trip into a profitable one.
  const cashOnly=kind==='goods'||criminal||kind==='recovery'||kind==='partner';
  const value=(planner&&cashOnly?cashValue(s,p,net):net)+bonus-penalty+(planner?.stockDelta(plan,completion)??0);
  if(value<=0)return;
  const found={plan,value,cost:checked.cost.total,kind,peakLoad:checked.peakLoad};
  if(!best||value>best.value)best=found;
  if(value>(byKind.get(kind)?.value??-Infinity))byKind.set(kind,found);
 }
 function constructionScore(c,need,n){
  const finishes=n===need.length,project=G.projectById(c.projectId);
  const bridge=G.partnerMode(s,p,'T05'),steel=project.materials.filter(t=>t==='Steel').length;
  const tier=bridge?partnershipCardById('T05')[bridge].effect.rewardsBySteel.find(t=>t.steel===steel):null;
  const landReward=G.partnerLandCompletionPreview(s,p,c.districtId,G.LAND_VALUE_COMPLETION_CHANGE[c.projectId]||0)?.money||0;
  return (finishes?12+goalBuildBonus(s,p,c.projectId,c.districtId)+(project.prestige??0)*(s.round>=5?2:0)+projectEventBonus(s,p,c.projectId)+(tier?tier.money*.7+tier.vp*2:0)+landReward*.8:0)+n*4+(project.income??0)*.8-(s.round===6&&!finishes?9:0);
 }
 function buildPlan(c,need,first,second=null,service=hauler){
  const a=match(first.info.inventory,need,service.capacity);if(!a.length)return;
  const b=second?match(second.info.inventory,subtract(need,a),service.capacity-a.length):[];if(second&&!b.length)return;
  const cargo=[...a,...b];if(service.partnerMode&&cargo.length<=3)return;const mid=second?freightRoute(s,first.info.districtId,second.info.districtId):[first.info.districtId];
  const tail=freightRoute(s,mid?.at(-1),c.districtId);if(!mid||!tail)return;
  const path=[...mid,...tail.slice(1)];
  const plan={playerId:p,haulerId:service.id,source:first.source,cargo:a,route:path,drops:[{kind:'construction',id:c.id,routeIndex:path.length-1,materials:cargo}]};
  if(second)plan.pickups=[{source:second.source,cargo:b,routeIndex:mid.length-1}];
  const finishes=cargo.length===need.length;
  consider(plan,constructionScore(c,need,cargo.length),'construction',finishes?(planner?.project(c.projectId,c.districtId).score??0):0,finishes?c:null);
 }
 const wells=excludeWells?null:G.availableDeliveryHaulers(s,p).find(h=>h.partnerMode&&h.available);
 if(!onlyPartnerCard)for(const c of own(s,p).filter(c=>c.status==='under-construction'&&(targetId===null||c.id===targetId))){
  if(!G.hasRequiredConstructionWarehouse(s,c))continue;
  const need=missing(c),special=need.length>hauler.capacity?wells:null;
  for(const a of sources){if(!onlyWells)buildPlan(c,need,a);if(special)buildPlan(c,need,a,null,special);for(const b of sources){if(a.source.kind===b.source.kind&&a.source.id===b.source.id)continue;if(!onlyWells)buildPlan(c,need,a,b);if(special)buildPlan(c,need,a,b,special)}}
  // Wells Fargo is useful for actual mixed freight, even on a small project.
  // Bound the search to one material pickup + one visible goods producer,
  // and test both destination orders with the real capacity validator.
  if(wells&&need.length>=2){
   const buyers=completed(s).filter(x=>G.goodsBuyerRemaining(s,x)>0);
   for(const a of sources){
    const material=match(a.info.inventory,need,hauler.capacity);if(material.length<2)continue;
    for(const producer of G.completedPinkProducers(s)){
     const source={kind:'goods',id:producer.id},info=G.deliverySourceInfo(s,p,source);
     if(!info?.inventory.length)continue;
     for(const buyer of buyers){
      const goods=info.inventory.slice(0,Math.min(wells.capacity-material.length,G.goodsBuyerRemaining(s,buyer)));
      if(material.length+goods.length<=hauler.capacity)continue;
      const finishes=material.length===need.length;
      const gross=goods.length*(G.PINK_CARRIER_PAYMENT+Number(producer.playerId===p)+Number(buyer.playerId===p));
      const reward=constructionScore(c,need,material.length)+gross;
      for(const goodsFirst of [false,true]){
       const mid=freightRoute(s,a.info.districtId,producer.districtId),first=goodsFirst?buyer.districtId:c.districtId,last=goodsFirst?c.districtId:buyer.districtId;
       const leg=mid&&freightRoute(s,mid.at(-1),first),tail=leg&&freightRoute(s,first,last);if(!mid||!leg||!tail)continue;
       const full=[...mid,...leg.slice(1),...tail.slice(1)],i=mid.length+leg.length-2,j=full.length-1;
       const construction={kind:'construction',id:c.id,routeIndex:goodsFirst?j:i,materials:material};
       const sale={kind:'goods-sale',id:buyer.id,routeIndex:goodsFirst?i:j,materials:goods,goodsSourceIds:goods.map(()=>producer.id)};
       consider({playerId:p,haulerId:wells.id,source:a.source,cargo:material,pickups:[{source,cargo:goods,routeIndex:mid.length-1}],route:full,drops:[construction,sale]},reward,'construction',finishes?(planner?.project(c.projectId,c.districtId).score??0):0,finishes?c:null);
      }
     }
    }
   }
  }
 }
 if(targetId!==null||onlyWells)return allKinds?[...byKind.values()].sort((a,b)=>b.value-a.value):best;
 // Quote actual legal partner freight, including 2 steel from separate sources.
 for(const t of G.partnerDeliveryTargets(s,p).filter(t=>!onlyPartnerCard||t.cardId===onlyPartnerCard)){
  if(t.kind==='partner-northern'){
   const goods=[...G.completedPinkProducers(s).map(c=>({kind:'goods',id:c.id})),...G.completedWarehouses(s,p).map(c=>({kind:'warehouse',id:c.id}))].map(source=>({source,info:G.deliverySourceInfo(s,p,source)})).filter(a=>a.info?.inventory.some(x=>G.PINK_GOODS.includes(x)));
   const wood=sources.filter(a=>a.info.inventory.includes('Lumber')),steel=sources.filter(a=>a.info.inventory.includes('Steel'));
   const paths=new Map(),path=(a,b)=>{const k=a+'>'+b;if(!paths.has(k))paths.set(k,freightRoute(s,a,b));return paths.get(k);};
   const orders=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
   for(const a of wood)for(const b of steel)for(const g of goods){
    const pink=g.info.inventory.find(x=>G.PINK_GOODS.includes(x));
    const items=[{...a,cargo:['Lumber']},{...b,cargo:['Steel']},{...g,cargo:[pink]}];
    const seenOrders=new Set();
    for(const order of orders){
     const picks=[];for(const i of order){const x=items[i],same=picks.find(y=>y.source.kind===x.source.kind&&y.source.id===x.source.id);if(same)same.cargo.push(...x.cargo);else picks.push({...x,cargo:[...x.cargo]});}
     const key=picks.map(x=>x.source.kind+':'+x.source.id).join('|');if(seenOrders.has(key))continue;seenOrders.add(key);
     let route=[picks[0].info.districtId];const extra=[];
     for(const x of picks.slice(1)){const leg=path(route.at(-1),x.info.districtId);if(!leg){route=null;break;}route.push(...leg.slice(1));extra.push({source:x.source,cargo:x.cargo,routeIndex:route.length-1});}
     if(!route)continue;const tail=path(route.at(-1),t.districtId);if(!tail)continue;route.push(...tail.slice(1));
     consider({playerId:p,haulerId:hauler.id,source:picks[0].source,cargo:picks[0].cargo,pickups:extra,route,drops:[{kind:t.kind,id:t.id,routeIndex:route.length-1,materials:['Lumber','Steel',pink],goodsSourceIds:[null,null,g.source.id]}]},t.money+Number(g.source.kind==='warehouse'||g.info.ownerId===p),'partner',t.vp*1.5);
    }
   }
   continue;
  }
  const eligible=sources.filter(a=>t.kind!=='partner-export'||['node','warehouse'].includes(a.source.kind));
  for(const a of eligible){
   const n=Math.min(t.max,a.info.inventory.filter(x=>x===t.material).length),path=freightRoute(s,a.info.districtId,t.districtId);
   if(!n||!path)continue;
   for(let k=1;k<=n;k++){const cargo=Array(k).fill(t.material);consider({playerId:p,haulerId:hauler.id,source:a.source,cargo,route:path,drops:[{kind:t.kind,id:t.id,routeIndex:path.length-1,materials:cargo}]},t.money*k,'partner');}
   if(n<t.max)for(const b of eligible){
    if(a.source.kind===b.source.kind&&a.source.id===b.source.id||!b.info.inventory.includes(t.material))continue;
    const mid=freightRoute(s,a.info.districtId,b.info.districtId),tail=mid&&freightRoute(s,b.info.districtId,t.districtId);if(!mid||!tail)continue;
    const full=[...mid,...tail.slice(1)];
    consider({playerId:p,haulerId:hauler.id,source:a.source,cargo:[t.material],pickups:[{source:b.source,cargo:[t.material],routeIndex:mid.length-1}],route:full,drops:[{kind:t.kind,id:t.id,routeIndex:full.length-1,materials:[t.material,t.material]}]},t.money*2,'partner');
   }
  }
 }
 if(onlyPartnerCard)return best;

 // Optional recovery freight: real capacity, public stock and actual costs.
 if(planner&&s.round>=G.MAX_ROUNDS-1){
  for(const wh of G.completedWarehouses(s,p)){
   const remaining=Math.min(hauler.capacity,G.warehouseStorageCapacity(wh)-G.warehouseInventory(wh).length);
   if(remaining<=0||planner.probability(wh.districtId)<=.15)continue;
   const candidates=sources.filter(a=>!(a.source.kind==='warehouse'&&a.source.id===wh.id));
   function stockTrip(a,b=null,limit=remaining){
    const first=a.info.inventory.filter(x=>Object.hasOwn(G.RESOURCE_PRICES,x)).sort((x,y)=>G.RESOURCE_PRICES[x]-G.RESOURCE_PRICES[y]).slice(0,limit);
    if(!first.length)return;
    const second=b?b.info.inventory.filter(x=>Object.hasOwn(G.RESOURCE_PRICES,x)).sort((x,y)=>G.RESOURCE_PRICES[x]-G.RESOURCE_PRICES[y]).slice(0,limit-first.length):[];
    if(b&&!second.length)return;
    const mid=b?freightRoute(s,a.info.districtId,b.info.districtId):[a.info.districtId];
    const tail=mid&&freightRoute(s,mid.at(-1),wh.districtId);
    if(!tail)return;
    const path=[...mid,...tail.slice(1)],cargo=[...first,...second];
    const plan={playerId:p,haulerId:hauler.id,source:a.source,cargo:first,route:path,drops:[{kind:'warehouse',id:wh.id,routeIndex:path.length-1,materials:cargo}]};
    if(b)plan.pickups=[{source:b.source,cargo:second,routeIndex:mid.length-1}];
    if(planner.stockDelta(plan)<=0)return;
    const quote=G.deliveryPlanCost(s,plan),reserve=s.round<G.MAX_ROUNDS?8:own(s,p).some(c=>c.status==='under-construction')?5:0;
    if(s.players[p].capital-quote.total<reserve)return;
    consider(plan,0,'recovery');
   }
   for(const a of candidates){
    for(let n=1;n<=Math.min(remaining,a.info.inventory.length);n++)stockTrip(a,null,n);
    if(a.info.inventory.length<remaining)
     for(const b of candidates)if(b.source.kind!==a.source.kind||b.source.id!==a.source.id)stockTrip(a,b);
   }
  }
 }
  // E03: compete for the actual two-material relief contract, using ordinary
  // validated freight and visible source inventories; no extra delivery.
  if(targetId===null&&G.e03AidPreview(s).active&&!G.e03AidPreview(s).claims.some(c=>c.playerId===p)){
   for(const t of G.e03AidPreview(s).tokens.filter(t=>!t.claimed)){
    for(const a of sources)for(const m of new Set(a.info.inventory.filter(x=>G.E03_AID_MATERIALS.includes(x)))){
     const routeA=freightRoute(s,a.info.districtId,t.districtId);
     for(const n of new Set(a.info.inventory.filter(x=>G.E03_AID_MATERIALS.includes(x)&&x!==m))){
      if(routeA)consider({playerId:p,haulerId:hauler.id,source:a.source,cargo:[m,n],route:routeA,drops:[{kind:'e03-aid',id:t.districtId,routeIndex:routeA.length-1,materials:[m,n]}]},13+5+influenceGain(s,p,1),'aid');
     }
     for(const b of sources){
      if(a.source.kind===b.source.kind&&a.source.id===b.source.id)continue;
      const mid=freightRoute(s,a.info.districtId,b.info.districtId),tail=mid&&freightRoute(s,b.info.districtId,t.districtId);
      if(!mid||!tail)continue;const path=[...mid,...tail.slice(1)];
      for(const n of new Set(b.info.inventory.filter(x=>G.E03_AID_MATERIALS.includes(x)&&x!==m)))
       consider({playerId:p,haulerId:hauler.id,source:a.source,cargo:[m],route:path,pickups:[{source:b.source,cargo:[n],routeIndex:mid.length-1}],drops:[{kind:'e03-aid',id:t.districtId,routeIndex:path.length-1,materials:[m,n]}]},13+5+influenceGain(s,p,1),'aid');
     }
    }
   }
  }
 const buyers=completed(s).filter(x=>G.goodsBuyerRemaining(s,x)>0);
 for(const c of [...G.completedPinkProducers(s),...G.completedWarehouses(s,p).filter(w=>G.warehouseInventory(w).some(t=>G.PINK_GOODS.includes(t)))]){
  const source={kind:G.isWarehouseConstruction(c)?'warehouse':'goods',id:c.id},info=G.deliverySourceInfo(s,p,source);
  if(!info?.inventory.length)continue;
  const stock=info.inventory.filter(t=>G.PINK_GOODS.includes(t)).slice(0,hauler.capacity);
  const gross=(buyer,n)=>n*(3+Number(c.playerId===p)+Number(buyer.playerId===p));
  const drop=(buyer,materials,index)=>({kind:'goods-sale',id:buyer.id,routeIndex:index,materials,goodsSourceIds:materials.map(()=>c.id)});
  const cash=s.players[p].capital;
  if(G.coldStorageActive(s,p)&&c.playerId===p&&!G.isWarehouseConstruction(c)){
   for(const w of G.completedWarehouses(s,p)){
    const path=freightRoute(s,c.districtId,w.districtId),room=G.warehouseStorageCapacity(w)-G.warehouseInventory(w).length,cargo=stock.slice(0,room);
    if(!path||!cargo.length||!room||room<0)continue;
    const demand=buyers.reduce((n,b)=>n+G.goodsBuyerRemaining(s,b),0);
    // Saving unsold production for next year or moving legal stock into safer districts.
    const expected=s.round>=5?0:Math.min(cargo.length,Math.max(0,cargo.length-demand))*2.5;
    const safeBonus=s.round>=5&&planner?Math.max(0,planner.probability(w.districtId)-planner.probability(c.districtId))*cargo.length*2:0;
    const refillBonus=s.round>=5&&planner?planner.probability(c.districtId)*cargo.length*1.4:0;
    if(expected+safeBonus+refillBonus>0)consider({playerId:p,haulerId:hauler.id,source,cargo,route:path,drops:[{kind:'warehouse',id:w.id,routeIndex:path.length-1,materials:cargo,goodsSourceIds:cargo.map(()=>c.id)}]},expected,'cold-storage',safeBonus+refillBonus);
   }
  }
  for(const buyer of buyers){
   const path=freightRoute(s,c.districtId,buyer.districtId);if(!path)continue;
   const a=stock.slice(0,G.goodsBuyerRemaining(s,buyer));if(!a.length)continue;
   const buildPlan=(cargo,route,drops,reward)=>consider({playerId:p,haulerId:hauler.id,source,cargo,route,drops},reward,'goods',(cash<12&&s.round<6?5:0)+(c.projectId===G.BREAD_FACTORY_ID&&c.playerId===p?cargo.length*Math.max(1,6-s.round):0));
   buildPlan(a,path,[drop(buyer,a,path.length-1)],gross(buyer,a.length));
   // Split a load between two establishments when the first cannot take it.
   for(const other of buyers.filter(b=>b.id!==buyer.id&&a.length<stock.length)){
    const b=stock.slice(a.length,a.length+G.goodsBuyerRemaining(s,other));
    const tail=freightRoute(s,buyer.districtId,other.districtId);if(!b.length||!tail)continue;
    const full=[...path,...tail.slice(1)];
    buildPlan([...a,...b],full,[drop(buyer,a,path.length-1),drop(other,b,full.length-1)],gross(buyer,a.length)+gross(other,b.length));
   }
  }
 }
 // Commerce I/III: value a single actual legal pink delivery against all
 // other freight and the shared leader action. Look at visible stock only.
 if(!officeDelivery&&(G.commerceDeliveryReady(s,p,1)||G.commerceDeliveryReady(s,p,3))){
  const producers=G.completedPinkProducers(s).filter(c=>G.pinkInventory(c).length);
  const targets=[...
    (G.commerceDeliveryReady(s,p,1)?completed(s).filter(c=>G.goodsBuyerCapacity(c.projectId)>0).map(c=>({...c,level:1,max:G.commerceBuyerRemaining(s,c,1)})):[]),
    ...G.commerceExportTargets(s,p).map(t=>({...t,level:3}))];
  function commercialTrip(t,a,b=null){
   const first=G.pinkInventory(a).slice(0,Math.min(hauler.capacity,t.max));
   const second=b?G.pinkInventory(b).slice(0,Math.min(hauler.capacity,t.max)-first.length):[];
   if(!first.length||b&&!second.length)return;
   const cargo=[...first,...second];
   if(t.level===1&&cargo.length<=G.goodsBuyerRemaining(s,t))return;
   const mid=b?freightRoute(s,a.districtId,b.districtId):[a.districtId],tail=mid&&freightRoute(s,mid.at(-1),t.districtId);
   if(!tail)return;
   const full=[...mid,...tail.slice(1)];
   const gross=cargo.length*(G.PINK_CARRIER_PAYMENT+Number(t.level===1&&t.playerId===p))+first.length*Number(a.playerId===p)+second.length*Number(b?.playerId===p);
   const plan={playerId:p,commerceLevel:t.level,haulerId:hauler.id,source:{kind:'goods',id:a.id},cargo:first,route:full,drops:[{kind:t.level===3?'commerce-export':'goods-sale',id:t.id,routeIndex:full.length-1,materials:cargo,goodsSourceIds:[...first.map(()=>a.id),...second.map(()=>b.id)]}]};
   if(b)plan.pickups=[{source:{kind:'goods',id:b.id},cargo:second,routeIndex:mid.length-1}];
   const bonus=(t.level===3&&cargo.length===3?(s.round>=5?3:2):0)-leaderCost(s,p);
   const bread=[a,...(b?[b]:[])].reduce((n,c)=>n+(c.playerId===p&&c.projectId===G.BREAD_FACTORY_ID?(c===a?first.length:second.length)*Math.max(1,6-s.round):0),0);
   consider(plan,gross,'goods',bonus+bread);
  }
  for(const t of targets)for(const a of producers){
   commercialTrip(t,a);
   if(G.pinkInventory(a).length<Math.min(hauler.capacity,t.max))for(const b of producers)if(b.id!==a.id)commercialTrip(t,a,b);
  }
 }
 // OFFICE 43: actual one-cube contraband freight is a competing action.
 // Use public sources and completed buyers. Mixed-load producers can add up
 // to two pink cubes at the same district, paying the normal extra loading;
 // both destination orders use genuine routes and engine validation.
 if(s.lastContrabandDeliveryKey!==G.currentContrabandDeliveryKey(s,p)&&G.playerWorkers(s,p).some(w=>!w.jailed)){
  const illicitBuyers=completed(s).filter(c=>G.acceptsContraband(c.projectId));
  const liquidity=s.players[p].capital<12&&s.round<G.MAX_ROUNDS?3:0;
  const ship=G.ravenCargo(s,p);
  for(const producer of [...G.completedContrabandSources(s),...(ship?.stock?[{id:'raven:'+p,districtId:ship.districtId,playerId:p,raven:true}]:[])]){
   if(!producer.raven&&!G.contrabandInventory(producer).length)continue;
   const source={kind:'contraband',id:producer.id},cargo=[G.CONTRABAND_CARGO];
   const pink=producer.raven?[]:G.pinkInventory(producer).slice(0,hauler.capacity-1);
   for(const buyer of illicitBuyers){
    const path=freightRoute(s,producer.districtId,buyer.districtId);
    if(!path)continue;
    const gross=G.CONTRABAND_CARRIER_PAYMENT+Number(producer.playerId===p)+Number(buyer.playerId===p);
    const rivalCommission=Number(producer.playerId!==p)+Number(buyer.playerId!==p);
    const illicitDrop=index=>({kind:'contraband-sale',id:buyer.id,routeIndex:index,materials:cargo});
    consider({playerId:p,haulerId:hauler.id,source,cargo,route:path,drops:[illicitDrop(path.length-1)]},gross,'contraband',liquidity-.25*rivalCommission);
    if(!pink.length)continue;
    for(const pinkBuyer of buyers){
     const materials=pink.slice(0,G.goodsBuyerRemaining(s,pinkBuyer));if(!materials.length)continue;
     const pinkGross=materials.length*(G.PINK_CARRIER_PAYMENT+Number(producer.playerId===p)+Number(pinkBuyer.playerId===p));
     const rivalPink=materials.length*(Number(producer.playerId!==p)+Number(pinkBuyer.playerId!==p));
     const pinkDrop=index=>({kind:'goods-sale',id:pinkBuyer.id,routeIndex:index,materials,goodsSourceIds:materials.map(()=>producer.id)});
     const pickups=[{source:{kind:'goods',id:producer.id},cargo:materials,routeIndex:0}];
     // Carry both cargoes at first, then deliver to either buyer first.
     const tail=freightRoute(s,buyer.districtId,pinkBuyer.districtId);
     if(tail){const full=[...path,...tail.slice(1)];consider({playerId:p,haulerId:hauler.id,source,cargo,pickups,route:full,drops:[illicitDrop(path.length-1),pinkDrop(full.length-1)]},gross+pinkGross,'contraband',liquidity-.25*(rivalCommission+rivalPink));}
     const first=freightRoute(s,producer.districtId,pinkBuyer.districtId),last=first&&freightRoute(s,pinkBuyer.districtId,buyer.districtId);
     if(first&&last){const full=[...first,...last.slice(1)];consider({playerId:p,haulerId:hauler.id,source,cargo,pickups,route:full,drops:[pinkDrop(first.length-1),illicitDrop(full.length-1)]},gross+pinkGross,'contraband',liquidity-.25*(rivalCommission+rivalPink));}
    }
   }
  }
 }
 for(const c of own(s,p).filter(c=>c.status==='complete'&&c.projectId==='bakery'&&c.bakeryUsedRound!==s.round&&!G.bakeryFuelSources(s,p,c.id).length))for(const a of sources){
  if(!a.info.inventory.includes('Lumber'))continue;const path=freightRoute(s,a.info.districtId,c.districtId);if(!path)continue;
  consider({playerId:p,haulerId:hauler.id,source:a.source,cargo:['Lumber'],route:path,drops:[{kind:'bakery',id:c.id,materials:['Lumber'],routeIndex:path.length-1}]},7,'bakery');
 }
 return allKinds?[...byKind.values()].sort((a,b)=>b.value-a.value):best;
}
export function quotePartnerFreight(s,p,cardId,officeDelivery=false,planner=null){
 return bestDelivery(s,p,null,officeDelivery,false,planner,cardId==='T06'?{onlyWells:true}:{onlyPartnerCard:cardId});
}
// A later activation is only a risk-discounted preview; do not reserve
// stock, consume a leader or execute a future action on the live state.
export function futurePartnerValue(s,p,cardId,planner){
 if(G.developmentSlotsRemaining(s,p)<=1)return 0;
 const next=structuredClone(s);next.activationMainActionUsed=false;next.lastDeliveryKey=null;next.developmentSlotsUsed[p]++;
 if(cardId!=='T06')return (quotePartnerFreight(next,p,cardId,false,planner)?.value??0)*.55;
 // Quote known projects with a genuinely reachable unused representative.
 // Only the marginal benefit over ordinary freight is credited. Bound the
 // work to four distinct legal project/site combinations.
 let best=0,checked=0;const sites=new Set();
 const ids=[...new Set(next.players[p].portfolio)].filter(id=>G.projectById(id)?.materials?.length>=2).sort((a,b)=>G.projectById(b).materials.length-G.projectById(a).materials.length);
 for(const c of own(next,p).filter(c=>c.status==='under-construction')){
  const special=bestDelivery(next,p,c.id,false,false,planner,{onlyWells:true});
  const ordinary=bestDelivery(next,p,c.id,false,false,planner,{excludeWells:true});
  if(special)best=Math.max(best,(special.value-(ordinary?.value??0))*.55);
 }
 for(const w of G.availableWorkers(next,p)){
  const selected=structuredClone(next);if(!G.selectWorker(selected,p,w.id).ok)continue;
  for(const id of ids)for(const d of G.workerReachableDistricts(selected,p,w.id)){
   const key=id+'|'+d;if(sites.has(key))continue;sites.add(key);
   if(!G.constructionEligibility(selected,p,id,d).ok)continue;
   const probe=structuredClone(selected),r=G.beginConstruction(probe,p,id,d);if(!r.ok)continue;
   const special=bestDelivery(probe,p,r.construction.id,false,false,planner,{onlyWells:true});
   if(special){const ordinary=bestDelivery(probe,p,r.construction.id,false,false,planner,{excludeWells:true});best=Math.max(best,(special.value-(ordinary?.value??0))*.55);}
   if(++checked>=4)return Math.min(7,best);
  }
 }
 return Math.min(7,best);
}
// Expedition patronage is an optional paid add-on, not an annual free bonus.
function expeditionBotValue(s,p,cost,reward,offer){
 if(!offer?.affordable || s.players[p].capital-cost-offer.cost<(s.round<5?4:0))return 0;
 const probe={...s,players:s.players.map(x=>({...x}))};probe.players[p].capital-=cost;
 G.moveInfluence(probe,p,reward.influence||0);
 return Math.max(0,influenceGain(probe,p,offer.influence)+cashValue(probe,p,-offer.cost));
}
function expeditionBotWants(s,p,preview){return expeditionBotValue(s,p,preview.cost,preview.reward,preview.expedition)>0;}
function expeditionProspect(s,p,mode,leader=false){
 if(s.round>=G.MAX_ROUNDS||s.players[p].capital<5)return 0;
 const held=Object.values(s.research||{}).filter(x=>x.status==='held'&&x.holderId===p).length;
 const open=G.researchOpenIds(s).length;
 const future=Object.values(s.research||{}).filter(x=>x.status==='available').length;
 const years=G.MAX_ROUNDS-s.round;
 const near=held+(G.developmentSlotsRemaining(s,p)>(leader?0:1)?Math.min(open,1):0);
 if(!near&&!future)return 0;
 const expected=mode==='oneOff'?Math.min(1,near+Math.min(future,years)*.4):Math.min(3,near+Math.min(future,years)*.4);
 const margin=Math.max(0,influenceGain(s,p,1)+cashValue(s,p,-1));
 return Math.max(0,expected*margin-(mode==='permanent'&&G.permanentPartner(s,p)?2:0));
}
function reliefBotDonation(s,p,mode='permanent'){
 const cash=s.players[p].capital,remaining=G.developmentSlotsRemaining(s,p),reserve=s.round>=G.MAX_ROUNDS&&remaining<=1?0:s.round>=5?3:6;
 const e=partnershipCardById('T12')[mode].effect,balance=G.reliefFundBalance(s,p);
 let best={amount:0,score:0};for(let n=1;n<=Math.min(e.maxDonation,cash-reserve);n++){
  const steps=e.influenceThreshold?Math.floor((balance+n)/e.influenceThreshold)-Math.floor(balance/e.influenceThreshold):0;
  const score=n*(s.round>=5?3.1:2.45)+cashValue(s,p,-n)+influenceGain(s,p,steps);
  if(score>best.score)best={amount:n,score};
 }
 return best;
}
function reliefPartnerProspect(s,p,mode,leader=false){
 const q=reliefBotDonation(s,p,mode),remaining=G.developmentSlotsRemaining(s,p);
 if(mode==='oneOff')return q;
 const sites=own(s,p).filter(c=>c.status==='complete'&&['clinic','std_clinic'].includes(c.projectId));
 if(!sites.length)return {score:0};
 const reachable=G.availableWorkers(s,p).some(w=>sites.some(c=>G.workerCanReachDistrict(s,p,c.districtId,w.id)));
 const years=G.MAX_ROUNDS-s.round,windows=years+Number(reachable&&(leader?remaining>0:remaining>1));
 return {score:windows?Math.max(0,Math.min(windows,3)*1.8+(q.amount?1:0)-(G.permanentPartner(s,p)?2:0)):0};
}
function chooseMain(s,p,style,planner=null,{allowDeferred=false,shortlist=false}={}){
 planner=planner?.forState(s)??null;
 const player=s.players[p];let best=null;const byMethod=new Map();
 function consider(worker,score,method,args,moveTarget=null,bundle=null,deferred=false){const c={worker,score,method,args,moveTarget,bundle,deferred};if(!best||score>best.score)best=c;if(score>(byMethod.get(method)?.score??-Infinity))byMethod.set(method,c);}
 const open=own(s,p).filter(c=>c.status==='under-construction');
 const warehousePreparation=d=>{
   if(s.round>=5||G.completedWarehouses(s,p,d).length||own(s,p).some(c=>G.isWarehouseConstruction(c)&&c.districtId===d&&c.status==='under-construction'))return false;
   const pending=open.some(c=>c.projectId==='skyscraper'&&c.districtId===d);
   return (pending||player.portfolio.includes('skyscraper'))&&s.districts[d].landValue>=3&&s.districts[d].sites-G.districtConstructionCount(s,d)>=(pending?1:2);
 };
 const spent=s.lastDeliveryKey===G.currentDeliveryKey(s,p),extra=spent&&officeLeaderReady(s,p,'dispatch',3);
 const evaluatedSites=new Set(),partnerQuotes=new Map();
 const canDefer=allowDeferred&&spent&&!extra&&!open.length&&(s.round<G.MAX_ROUNDS||G.developmentSlotsRemaining(s,p)>1);
 const regional=activeGoals(s,p).filter(g=>REGIONAL_GOAL_IDS.includes(g.id)).map(g=>regionalGoalPlan(s,p,g.id)).filter(Boolean);
 const investments=regionalInvestmentPlans(s,p);
 const activeTarget=regional.flatMap(plan=>plan.steps.filter(t=>t.kind!=='pending').map(t=>({...t,plan})));
 const regionalPriority=(id,d)=>Math.max(0,...activeTarget.filter(t=>t.district===d&&t.id===id).map(t=>Math.min(8,(G.cityGoalById(t.plan.goalId).reward.prestige*2+G.cityGoalById(t.plan.goalId).reward.capital*.4)/Math.max(1,t.plan.actions))));
 function plannedMove(worker,d){
  let score=-Infinity,target=null;
  for(const t of [...activeTarget,...investments]){
   if(t.workerId!==worker.id)continue;
   const before=workerDistance(worker.districtId,t.district),after=workerDistance(d,t.district);
   if(before<=1||after>=before)continue;
   // Compare move now with ordinary future-build value per activation.
   // Concessions and freight change the estimate, not the actual rules.
   const card=G.projectById(t.id),regionalBonus=t.plan?regionalPriority(t.id,t.district)+4:0;
   const future=projectValue(s,t.id,style)+12+card.materials.length*4+(card.income??0)*.8-t.deliveryCost-t.buildCost-8+6
      -(card.standard?(t.plan?3:12):0)+regionalBonus+tradeSiteBonus(s,t.id,t.district,style);
   const value=future/Math.max(2,before)-1;
   if(value>score){score=value;target=t.district;}
  }
  return {score,target};
 }
 for(const worker of G.availableWorkers(s,p)){
  const probe=structuredClone(s);if(!G.selectWorker(probe,p,worker.id).ok)continue;
  const districts=G.workerReachableDistricts(probe,p,worker.id);
  if(G.partnerMode(s,p,'T12')==='permanent'){
   const q=reliefBotDonation(s,p);
   if(q.amount)for(const con of own(s,p).filter(c=>['clinic','std_clinic'].includes(c.projectId)&&c.status==='complete')){
    if(G.reliefDonationPreview(probe,p,con.id,q.amount).ok)consider(worker.id,q.score,'donateReliefFund',[p,con.id,q.amount]);
   }
  }
  for(const d of districts){
   // Only one pending project unless a new one can be completed immediately.
   for(const id of new Set([...player.portfolio,...(player.capital>=9?['std_fire','std_clinic','std_police']:[]),...(warehousePreparation(d)||(planner?.warehouseOpportunity('std_warehouse',d)??0)>0?['std_warehouse']:[])])){
    const key=id+'|'+d;
    if(evaluatedSites.has(key))continue;
    if(!G.hasRequiredConstructionWarehouse(s,{projectId:id,playerId:p,districtId:d}))continue;
    const check=G.constructionEligibility(probe,p,id,d);if(!check.ok)continue;
    const tmp=structuredClone(probe);const start=G.beginConstruction(tmp,p,id,d);if(!start.ok)continue;
    // Once a worker legally reaches this exact project/district, the cargo,
    // land payment, project score and future delivery are identical for the
    // other workers that can reach it. Preserve the first deterministic tie.
    evaluatedSites.add(key);
    let trip=bestDelivery(tmp,p,start.construction.id,extra,false,planner);
     let deferred=false;
     if(!trip&&canDefer){
      // A quote, not an extra trip: use currently visible stock/prices on a
      // disposable state to check a later delivery is affordable. Only plan
      // a new site when there is a later window and no other unfinished site.
      if(G.isStandardProject(id)&&goalBuildBonus(s,p,id,d)<=0&&projectEventBonus(s,p,id)<=0&&!(planner?.warehouseOpportunity(id,d)>0))continue;
      const later={...tmp,lastDeliveryKey:null};trip=bestDelivery(later,p,start.construction.id,false,false,planner);
      if(trip)deferred=true;
     }
     if(!trip)continue;
     const finishes=trip.plan.drops.some(x=>x.id===start.construction.id&&x.materials.length===missing(start.construction).length);
    if(open.length&&!finishes)continue;
    let score=projectValue(s,id,style)+trip.value-check.cost-8-(open.length?8:0)+goalBuildBonus(s,p,id,d)+tradeSiteBonus(s,id,d,style)+regionalPriority(id,d)+(planner&&!finishes?planner.project(id,d).score*.35:0)+(planner?.warehouseOpportunity(id,d)??0);
    if(id==='std_warehouse'&&warehousePreparation(d))score+=16;
    if(finishes)score+=6; if(s.round===6&&!finishes)score-=8; if(G.projectById(id).standard)score-=goalBuildBonus(s,p,id,d)>0||(planner?.warehouseOpportunity(id,d)??0)>0?3:12; if(s.round===6&&!finishes&&G.developmentSlotsRemaining(s,p)<=1)continue; if(!finishes&&s.lastDeliveryKey===G.currentDeliveryKey(s,p))score-=10;
    if(deferred){
      // Future progress has value but cannot outrank a comparable completed
      // action just by counting materials we have not yet delivered.
      if(!finishes&&s.round>=5)continue;
      score=Math.min(10,score*.43-3-check.cost*.35);
      consider(worker.id,score,'beginConstruction',[p,id,d],null,null,true);
     }else consider(worker.id,score,'beginConstruction',[p,id,d],null,trip);
   }
  }
  for(const c of completed(s).filter(c=>districts.includes(c.districtId)&&G.actionSpaceOccupant(s,c.id)==null)){
   if(c.projectId==='ad_agency'&&player.capital>=2&&s.round<6)consider(worker.id,2*(6-s.round)-2,'useAdvertisingAgency',[p,c.id]);
   if(c.projectId==='bank'&&player.capital<5&&player.loans.length<G.MAX_ACTIVE_LOANS)consider(worker.id,8,'takeBankLoan',[p,c.id]);
   if(c.projectId==='commission_house'&&player.capital<7&&player.portfolio.length)consider(worker.id,6,'useCommissionHouse',[p,c.id,player.portfolio.map(id=>projectValue(s,id,style)).indexOf(Math.min(...player.portfolio.map(id=>projectValue(s,id,style))))]);
   if(c.projectId==='club'&&player.capital>=1&&s.round<6){const value=influenceGain(s,p,1)+cashValue(s,p,-1);if(value>0)consider(worker.id,value,'useSocialClub',[p,c.id]);}
   if(planner&&c.projectId==='firehouse'){
    for(const target of G.firehouseUpgradeCandidates(probe,p,c.id)){
     const tmp=structuredClone(probe),r=G.useFirehouseAction(tmp,p,c.id,'upgrade',target.id);
     if(!r.ok)continue;
     const benefit=planner.stateBenefit(tmp),fee=r.impacts[0]?.cost||2;
     if(benefit>0.15)consider(worker.id,benefit*(s.round>=5?3.1:2.45)+cashValue(s,p,-fee),'useFirehouseAction',[p,c.id,'upgrade',target.id]);
    }
   }
   if(c.projectId==='bureau'&&!player.bureauContracts&&player.portfolio.length&&player.capital>=3&&(s.round<6||G.developmentSlotsRemaining(s,p)>1))consider(worker.id,3,'takeBureauContract',[p,c.id]);
   if(c.projectId==='shops'&&open.length&&player.capital>=1&&(!spent||extra)){
    const tmp=structuredClone(probe);const r=G.useShoppingProcurement(tmp,p,c.id);if(r.ok){const trip=bestDelivery(tmp,p,null,extra,false,planner);if(trip&&G.deliveryPlanCost(tmp,trip.plan).procurementDiscount>1)consider(worker.id,6+trip.value,'useShoppingProcurement',[p,c.id],null,trip);}
   }
  }
  if(districts.includes('civic'))for(const card of RESEARCH_CARDS){
   if(!G.researchIsOpen(s,card.id)||player.capital<card.fundingCost+(s.round<5?5:0))continue;
   const req=card.requirement?.completedCitywide;
   if(req&&completed(s).filter(c=>req.projectIds?.includes(c.projectId)).length<req.count)continue;
   const expedition=G.partnerOneOffs(s,p).some(d=>d.cardId==='T13')||G.permanentPartner(s,p)?.id==='T13'?{affordable:player.capital>=card.fundingCost+1,cost:1,influence:1}:null;
   const score=expeditionBotValue(s,p,card.fundingCost,card.sponsorReward,expedition)+card.sponsorReward.vp*(s.round>=5?3:1.5)-card.fundingCost*.5+influenceGain(s,p,card.sponsorReward.influence??0)+researchSafetyValue(s,p,card,planner);
   consider(worker.id,score,'acquireResearch',[p,card.id,{kind:'civic'}]);
  }
  for(const card of PARTNERSHIP_CARDS)for(const mode of ['oneOff','permanent']){
   const available=G.partnerContractPreview(probe,p,card.id,mode);if(!available.ok)continue;
   const late=s.round===6,years=Math.max(0,6-s.round);
   const steelPlans=[...player.portfolio,...open.map(c=>c.projectId)].map(id=>G.projectById(id)).filter(c=>c?.materials?.includes('Steel'));
   let score=-Infinity;
   if(card.id==='T01')score=mode==='oneOff'?(available.wood?.units===3?5:1):2+years*.45;
   if(['T02','T04','T06','T11'].includes(card.id)){
    const key=card.id+':'+mode;
    if(!partnerQuotes.has(key)){
     const draft=structuredClone(probe);let trip=null,later=0;
     if(G.claimPartnerContract(draft,p,card.id,mode).ok){
      trip=quotePartnerFreight(draft,p,card.id,extra,planner);
      if(!trip)later=futurePartnerValue(draft,p,card.id,planner);
     }
     partnerQuotes.set(key,{trip,later});
    }
    const {trip,later}=partnerQuotes.get(key);
    // No speculative expiring deal; a later shipment must have a concrete
    // visible plan and another action window. Never reserve it as today's trip.
    if(!trip&&!(later>0))continue;
    const old=mode==='permanent'?G.permanentPartner(s,p):null;
    const future=mode==='permanent'?years*.65:0;
    const replace=old?(old.id==='T03'?years*1.5:2):0;
    const score=(trip?.value??later)+.5+future-replace;
    if(score>0)consider(worker.id,score,'claimPartnerContract',[p,card.id,mode],null,trip);
    continue;
   }
   if(card.id==='T03')score=mode==='oneOff'?5.5+Math.max(0,12-player.capital)*.25-years*.45:2+years*1.7;
   if(card.id==='T05'&&steelPlans.length)score=mode==='oneOff'?4.5:4+years*.9;
   if(card.id==='T07'){const prospect=landPartnerProspect(s,p,mode);if(!prospect)continue;score=prospect*.8;}
   if(card.id==='T13'){const score=expeditionProspect(probe,p,mode);if(score>0)consider(worker.id,score,'claimPartnerContract',[p,card.id,mode]);continue;}
   if(card.id==='T12'){
    const q=reliefPartnerProspect(probe,p,mode);
    if(q.score>0)consider(worker.id,q.score,'claimPartnerContract',[p,card.id,mode,mode==='oneOff'?{amount:q.amount}:null]);
    continue;
   }
   if(card.id==='T10'){
    if(mode==='oneOff'){
     const buyerRoom=completed(s).reduce((n,c)=>n+G.goodsBuyerRemaining(s,c),0);
     if(!buyerRoom||spent&&!extra&&G.developmentSlotsRemaining(s,p)<=1)continue;
     const producers=G.pinkRefillOptions(s,p).sort((a,b)=>b.units-a.units);
     for(const producer of producers){
      const draft=structuredClone(probe);const alloc={producerId:producer.id};
      if(!G.claimPartnerContract(draft,p,card.id,mode,alloc).ok)continue;
      const trip=bestDelivery(draft,p,null,extra,false,planner);
      const immediate=trip?.plan&&G.deliveryPickups(trip.plan).some(x=>x.source.kind==='goods'&&x.source.id===producer.id&&x.cargo.some(t=>G.PINK_GOODS.includes(t)))&&trip.plan.drops.some(d=>d.kind==='goods-sale'||d.kind==='commerce-export');
      const future=G.developmentSlotsRemaining(s,p)>1?Math.min(buyerRoom,producer.units)*1.5:0;
      if(immediate||future>0)consider(worker.id,Math.max(0,future)-1+(immediate?trip.value:0),'claimPartnerContract',[p,card.id,mode,alloc],null,immediate?trip:null);
     }continue;
    }
    const prospect=coldPartnerProspect(s,p,mode);if(!prospect)continue;score=prospect-1;
   }
   if(card.id==='T09'){
    if(mode==='permanent'&&late)continue;
    if(!partnerQuotes.has('T09'))partnerQuotes.set('T09',basinBotPlan(s,p));
    const q=partnerQuotes.get('T09'),future=mode==='permanent'?years*.65:0;
    if(mode==='oneOff'&&(!q.swaps.length||q.score<=1))continue;
    score=(mode==='permanent'?q.score*.35:q.score)+future-1-(mode==='permanent'&&G.permanentPartner(s,p)?2:0);
    if(score>0)consider(worker.id,score,'claimPartnerContract',[p,card.id,mode,mode==='oneOff'?{swaps:q.swaps}:null]);continue;
   }
   if(card.id==='T08'){
    if((mode==='oneOff'||late)&&G.developmentSlotsRemaining(s,p)<=1&&spent&&!extra)continue;
    const port=ravenBotPort(s,p);if(!port.portId||port.score<=0)continue;
    const future=mode==='permanent'?years*.65:Math.min(1,G.developmentSlotsRemaining(s,p)-1)*port.score*.4;
    score=port.score+future-(mode==='permanent'&&G.permanentPartner(s,p)?2:0);
    if(score>0)consider(worker.id,score,'claimPartnerContract',[p,card.id,mode,{portId:port.portId}]);continue;
   }
   if(mode==='permanent'){if(G.permanentPartner(s,p))score-=2;else score+=2;if(late&&card.id==='T03')score=-Infinity;}
   if(score>0)consider(worker.id,score,'claimPartnerContract',[p,card.id,mode]);
  }
  for(const event of newspaperMainCandidates(probe,p))consider(worker.id,event.score,event.method,event.args);
  // Move toward affordable materials and buildable cheap land rather than idling.
  for(const d of districts.filter(d=>d!==worker.districtId)){
   const land=s.districts[d]?.landValue??9;
   const near=Math.min(...G.LOGISTICS_NODES.map(n=>(route(d,n.districtId)?.length??99)-1));
   const room=(s.districts[d]?.sites??0)-G.districtConstructionCount(s,d);
   const westTargets=s.round<6&&player.capital>=8?[...new Set(player.portfolio.flatMap(id=>[G.FARM_PROJECT_ID,G.LIVERY_STABLE_ID,G.LUMBER_YARD_ID].includes(id)?G.projectById(id).allowedDistricts:[]))].filter(id=>G.districtConstructionCount(s,id)<(s.districts[id]?.sites??0)):[];
   const coastalTarget=activeGoals(s,p).some(g=>g.id===G.COASTAL_GOAL_ID)?
     G.COASTAL_GOAL_DISTRICTS.filter(id=>!own(s,p).some(c=>c.status==='complete'&&c.districtId===id)&&G.districtConstructionCount(s,id)<(s.districts[id]?.sites??0)):[];
   const resortTargets=s.round<6&&player.capital>=8?[...new Set(player.portfolio.flatMap(id=>G.projectById(id)?.freeLandDistricts??[]))].filter(id=>G.districtConstructionCount(s,id)<(s.districts[id]?.sites??0)):[];
   const destinations=[...new Set([...westTargets,...coastalTarget,...resortTargets])];
   const travelDistance=(from)=>Math.min(99,...destinations.map(id=>(route(from,id)?.length??100)-1));const farmMove=destinations.length&&travelDistance(worker.districtId)>travelDistance(d)?5:0;
   const next=new Set([d,...G.districtNeighbors(d)]);const civicReach=next.has('civic')&&G.researchOpenIds(s).length>0?2:0;const actions=completed(s).filter(c=>next.has(c.districtId)&&['ad_agency','shops','bureau','bank','commission_house'].includes(c.projectId)).length;const fallback=-5-land-near+Math.min(room,3)+farmMove+civicReach+Math.min(actions,2),planned=plannedMove(worker,d);consider(worker.id,Math.max(fallback,planned.score)+(planner?planner.movement(d):0),'moveWorker',[p,d],planned.score>=fallback?planned.target:null);
  }
 }
 return shortlist?[...byMethod.values()].sort((a,b)=>b.score-a.score).slice(0,2):best;
}

/**
 * OFFICE 24: spend the annual leader only for a deliberate transit.
 * Before committing, run the real transit on a detached state and evaluate
 * the next main action with the same ordinary policy. Prefer a newly useful
 * action by the transported representative (including replacing an already
 * useful action if the gain is substantial). A two-leg positioning move is
 * allowed only if both legs lead toward the same explicit investment/goal.
 * Ordinary fallback movement, return to origin, and spending a leader just
 * because one remains are not a plan. The probes grant no real movement,
 * cash, workers or hidden information.
 */
export function planBotDispatchTransit(s,p,style='economist',planner=null,baseline=null){
 if(!officeLeaderReady(s,p,'dispatch',1)||s.activationMainActionUsed)return null;
 baseline=baseline||chooseMain(s,p,style,planner);
 if(!baseline)return null;
 let best=null;
 for(const worker of G.availableWorkers(s,p)){
  for(const option of officeTransitTargets(s,p,worker.id,1)){
   const target=option.districtId,probe=structuredClone(s);
   if(!officeTransit(probe,p,worker.id,target,1).ok)continue;
   const next=chooseMain(probe,p,style,planner);
   if(!next||next.worker!==worker.id)continue;
   const improvement=next.score-baseline.score;
   const threshold=baseline.method==='moveWorker'?1:4;
   const usefulAction=next.method!=='moveWorker'&&next.score>=1&&improvement>=threshold;
   let goalProgress=false;
   if(baseline.method==='moveWorker'&&next.method==='moveWorker'&&next.moveTarget&&s.round<G.MAX_ROUNDS&&next.args[1]!==worker.districtId){
    const fromDistance=workerDistance(worker.districtId,next.moveTarget);
    const midDistance=workerDistance(target,next.moveTarget);
    const lastDistance=workerDistance(next.args[1],next.moveTarget);
    goalProgress=fromDistance<99&&midDistance<fromDistance&&lastDistance<midDistance&&improvement>=-1;
   }
   if(!usefulAction&&!goalProgress)continue;
   const score=improvement+(usefulAction?100:0);
   if(!best||score>best.score)best={workerId:worker.id,target,score,nextMethod:next.method,nextDistrict:next.method==='moveWorker'?next.args[1]:null,goal:goalProgress?next.moveTarget:null};
  }
 }
 return best;
}

/** OFFICE 33: bounded lookahead across one actual activation.
 * A hypothetical state is discarded after valuation. No hidden cards,
 * future draws, new workers, routes or free goods are granted. Execution
 * sends just the first ordinary engine action, then replans from live state.
 */
const regularSpent=(s,p)=>s.lastDeliveryKey===G.currentDeliveryKey(s,p);
const canOfficeDelivery=(s,p)=>regularSpent(s,p)&&officeLeaderReady(s,p,'dispatch',3);
const leaderCost=(s,p)=>G.developmentSlotsRemaining(s,p)<=1?.5:2.1;
function availableTrip(s,p,allKinds=false,planner=null){
 return bestDelivery(s,p,null,canOfficeDelivery(s,p),allKinds,planner);
}
function tripScore(s,p,trip){return trip.value-(trip.plan.officeDelivery?leaderCost(s,p):0);}
function settleKnownDeliveryChoices(d,p,planner){
 // These are already-earned, deterministic choices. Stop at any other
 // pending decision; don't value a guessed hidden outcome.
 for(let i=0;i<8;i++){
  const bakery=G.currentBakeryReward(d);
  if(bakery){if(bakery.playerId!==p||!G.resolveBakeryReward(d,bakery.id,bakeryChoice(d,p)).ok)return;continue;}
  const bridge=G.currentPartnerCompletion(d);if(bridge){if(bridge.playerId!==p||!G.choosePartnerCompletion(d,p,bridge.constructionId,bridge.steel>=2||d.round===6).ok)return;continue;}
  const rent=G.currentE01PendingContract(d);
  if(rent){if(rent.playerId!==p||!G.chooseE01Contract(d,p,e01Choice(d,p)).ok)return;continue;}
  const rein=G.currentReinforcementChoice(d);
  if(rein){const c=d.constructions.find(c=>c.id===(rein.id??rein.constructionId));if(!c||c.playerId!==p||!G.resolveReinforcementChoice(d,c.id,!!(planner&&shouldReinforce(d,p,c,planner.profile))).ok)return;continue;}
  return;
 }
}
function afterTrip(s,p,trip,planner){
 const draft=structuredClone(s);
 if(!G.executeDelivery(draft,trip.plan).ok)return null;
 settleKnownDeliveryChoices(draft,p,planner);
 return draft;
}
function afterMain(s,p,c){
 const d=structuredClone(s);
 if(!G.selectWorker(d,p,c.worker).ok)return null;
 const r=G[c.method](d,...c.args);if(!r.ok)return null;
 if(c.method==='acquireResearch'){
  // Actual funding remains a separate engine action. Keep its known cost
  // reserved when pricing freight, without simulating any future forecast.
  const fee=G.researchFundingPreview(d,p,c.args[1]);
  if(fee.ok)d.players[p].capital-=fee.cost+(expeditionBotWants(d,p,fee)?fee.expedition.cost:0);
 }
 return d;
}
function assignDeliveryScore(s,p,planner,c,d){
 // The old action score already contains its associated delivery quote.
 // Remove that quote before adding a real legal post-action trip, once only.
 let value=c.score-(c.bundle?.value??0),trip=null;
 if(!d)return {value:-Infinity,trip:null};
 if(c.bundle&&G.validateDeliveryPlan(d,c.bundle.plan).ok)trip=c.bundle;
 else trip=availableTrip(d,p,false,planner);
 if(trip){
  const v=tripScore(d,p,trip);
  if(v>0){value+=v;
   if(!trip.plan.officeDelivery&&officeLeaderReady(d,p,'dispatch',3)){
    const after=afterTrip(d,p,trip,planner),more=after&&availableTrip(after,p,false,planner);
    if(more?.plan.officeDelivery)value+=Math.max(0,tripScore(after,p,more));
   }
  }else trip=null;
 }
 return {value,trip};
}
function ordinaryActivation(s,p,style,planner){
 const mainAvailable=!s.activationMainActionUsed&&G.availableWorkers(s,p).length>0;
 const trips=availableTrip(s,p,true,planner);
 let best={score:mainAvailable?-1e9:0,first:{kind:'end'},sequence:[]};
 const update=plan=>{if(plan.score>best.score)best=plan;};
 if(!mainAvailable){
  const trip=trips[0];if(trip&&tripScore(s,p,trip)>0)update({score:tripScore(s,p,trip),first:{kind:'delivery',trip},sequence:['delivery']});
  return best;
 }
 const candidates=chooseMain(s,p,style,planner,{allowDeferred:true,shortlist:true});
 // At most two different worker-action families are quoted.
 for(const c of candidates){
  const d=afterMain(s,p,c),q=assignDeliveryScore(s,p,planner,c,d);
  if(Number.isFinite(q.value))update({score:q.value,first:{kind:'main',candidate:c},sequence:['main',...(q.trip?['delivery']:[])],main:c,followTrip:q.trip});
 }
 // Preserve a distinct cash-generating alternative even when a construction
 // delivery scores higher in isolation. Quote at most two initial trips.
 const cashTrip=trips.find(x=>x.kind==='goods'||x.kind==='aid'||x.kind==='contraband'||x.kind==='partner');
 const recoveryTrip=planner?trips.find(x=>x.kind==='recovery'):null;
 const selected=[trips[0],cashTrip??trips[1],recoveryTrip].filter((x,i,a)=>x&&a.indexOf(x)===i);
 for(const trip of selected){
  const d=afterTrip(s,p,trip,planner);if(!d)continue;
  const c=chooseMain(d,p,style,planner,{allowDeferred:true});
  // A mandatory unmodelled choice ends the lookahead, and is re-evaluated live.
  let score=tripScore(s,p,trip),main=null;
  if(c){const q=assignDeliveryScore(d,p,planner,c,afterMain(d,p,c));
   if(Number.isFinite(q.value)){score+=q.value;main=c;}
  }
  // Small tie-break: collect urgently contested goods before a non-dependent worker.
  if(trip.kind==='goods'||trip.kind==='aid'||trip.kind==='contraband')score+=.2;
  update({score,first:{kind:'delivery',trip},sequence:['delivery',...(main?['main']:[])],main});
 }
 return best;
}
export function planBotActivation(s,p,style='economist',planner=null){
 if(!G.canUseFreeAction(s,p))return {score:0,first:{kind:'end'},sequence:[]};
 const base=ordinaryActivation(s,p,style,planner);
 let best=base;
 const addPrefix=(method,args,fn,value)=>{
  const d=structuredClone(s),r=fn(d,...args);
  if(!r.ok)return;
  const rest=ordinaryActivation(d,p,style,planner),score=rest.score+value-leaderCost(s,p);
  if(score>best.score+.05)best={score,first:{kind:'leader',method,args},sequence:['leader',...rest.sequence],main:rest.main};
 };
 const player=s.players[p],last=G.developmentSlotsRemaining(s,p)<=1;
 // Only deterministic public-office choices enter the lookahead. Hidden-deck
 // purchases and funded forecast research keep their separate policy.
 if(officeLeaderReady(s,p,'finance',1)&&(player.capital<12||last))
  addPrefix('officeInvestor',[p],officeInvestor,cashValue(s,p,2));
 if(officeLeaderReady(s,p,'commerce',2)){
  const years=G.MAX_ROUNDS-s.round,old=G.permanentPartner(s,p),candidates=[];
  for(const o of G.officePartnerContractOptions(s,p)){
   const raven=o.id==='T08'?ravenBotPort(s,p):null;if(raven&&(!raven.portId||raven.score<=0||(last&&s.lastDeliveryKey===G.currentDeliveryKey(s,p)&&(o.mode==='oneOff'||years===0))))continue;
   const basin=o.id==='T09'?basinBotPlan(s,p):null;if(basin&&(o.mode==='oneOff'&&(!basin.swaps.length||basin.score<=1)||o.mode==='permanent'&&!years))continue;
   const ice=o.id==='T10'&&o.mode==='oneOff'?G.pinkRefillOptions(s,p).sort((a,b)=>b.units-a.units)[0]:null;
   if(o.id==='T10'&&o.mode==='oneOff'&&(!ice||!completed(s).some(c=>G.goodsBuyerRemaining(s,c)>0)))continue;
   const fund=o.id==='T12'?reliefPartnerProspect(s,p,o.mode,true):null;
   if(fund&&fund.score<=0)continue;
   const allocation=fund&&o.mode==='oneOff'?{amount:fund.amount}:ice?{producerId:ice.id}:raven?{portId:raven.portId}:basin&&o.mode==='oneOff'?{swaps:basin.swaps}:null;const d=structuredClone(s),r=G.officeClaimPartnerContract(d,p,o.id,o.mode,allocation);if(!r.ok)continue;
   const permanent=o.mode==='permanent',replacement=permanent&&old?(old.id==='T03'?years*1.5:2):0;
   let value=cashValue(s,p,d.players[p].capital-player.capital)-replacement,priority=value;
   if(o.id==='T03')value+=permanent?years*1.7:-years*.45;
   if(o.id==='T01'&&permanent)value+=years*.65;
   if(fund)value+=permanent?fund.score:fund.amount*(s.round>=5?3.1:2.45);
   if(o.id==='T10'){if(ice)value+=Math.min(ice.units,completed(s).reduce((n,c)=>n+G.goodsBuyerRemaining(s,c),0))*1.5;else{const prospect=coldPartnerProspect(s,p,o.mode);if(!prospect)continue;value+=prospect*.7;}}
   if(o.id==='T13'){const prospect=expeditionProspect(s,p,o.mode,true);if(!prospect)continue;value+=prospect;}
   if(o.id==='T07'){const prospect=landPartnerProspect(s,p,o.mode);if(!prospect)continue;value+=prospect*.45;}
   if(raven){value+=permanent?years*.65:0;priority+=raven.score;}
   if(basin)value+=permanent?years*.65:basin.score;
   if(o.id==='T05'){
    const steel=[...player.portfolio,...own(s,p).filter(c=>c.status==='under-construction').map(c=>c.projectId)].some(id=>G.projectById(id)?.materials?.includes('Steel'));
    if(!steel)continue;value+=permanent?2+years*.45:2;
   }
   if(['T02','T04','T06','T11'].includes(o.id)){
    const trip=quotePartnerFreight(d,p,o.id,false,planner),later=trip?0:futurePartnerValue(d,p,o.id,planner);
    if(!trip&&!later)continue;
    // Present shipment is part of ordinaryActivation; don't count it twice.
    value+=later+(permanent?years*.65:0);priority+=(trip?.value??0);
   }
   if(permanent&&!old)value+=1;
   candidates.push({o,value,priority:priority+value,allocation});
  }
  for(const {o,value,allocation} of candidates.sort((a,b)=>b.priority-a.priority).slice(0,2))addPrefix('officeClaimPartnerContract',[p,o.id,o.mode,allocation],G.officeClaimPartnerContract,value);
 }
 const eligible=G.officeGoalReportOptions(s,p).sort((a,b)=>b.capital-a.capital||b.prestige-a.prestige)[0];
 if(eligible&&(eligible.capital>0||last)){
  // VP and influence of an already-completed goal would arrive next year
  // anyway; only liquidity/timing is incremental to the annual leader.
  addPrefix('officeReportGoal',[p,eligible.uid],G.officeReportGoal,cashValue(s,p,eligible.capital)*.85);
 }
 if(last&&officeLeaderReady(s,p,'secretariat',1)&&s.round<G.MAX_ROUNDS&&influenceGain(s,p,1)>0){
  // This action cannot alter the present freight/worker feasibility; compare
  // its marginal value directly instead of doing another expensive search.
  const score=base.score+influenceGain(s,p,1)-leaderCost(s,p);
  if(score>best.score+.05)best={score,first:{kind:'leader',method:'officePublicRelations',args:[p]},sequence:['leader',...base.sequence],main:base.main};
 }
 // Existing transit probe verifies a useful worker action, not idle travel.
 // Compare it against the current activation, only when we would ordinarily
 // choose the worker first; after a delivery we replan on the new cash.
 if(base.first.kind==='main'&&officeLeaderReady(s,p,'dispatch',1)&&!s.activationMainActionUsed){
  const c=base.first.candidate;
  const transit=planBotDispatchTransit(s,p,style,planner,c);
  if(transit){
   addPrefix('officeTransit',[p,transit.workerId,transit.target,1],officeTransit,transit.goal?.8:0);
  }
 }
 return best;
}

// A confirmed main action may have reserved a *decision*, not a game
// resource. Keep its precisely evaluated delivery for the current activation.
// The engine still revalidates the full trip; invalidation or a reload falls
// back to ordinary live planning. Nothing is serialized or granted early.
const confirmedFollowTrips=new WeakMap();

// A single step; a caller must explicitly supply the set of computer players.
// Returns without acting when a human decision is needed. No auto-advance of shared
// boundaries unless the caller explicitly requests it (headless simulation).
export function stepBot(s,{controlled=[],styles={},advanceShared=false,rng=Math.random,catastropheAware=false,catastropheProfile='current'}={}){
 const allowed=new Set(controlled);const style=p=>styles[p]??(p===2?'builder':'economist');
 const prepared=p=>allowed.has(p)&&(catastropheAware===true||Array.isArray(catastropheAware)&&catastropheAware.includes(p));
 const plannerFor=p=>prepared(p)?createCatastrophePlanner(s,p,catastropheProfile):null;
 const act=(p,method,...args)=>{if(!allowed.has(p))return {ok:false,waiting:'human',playerId:p};const result=G[method](s,...args);return {...result,method,playerId:p};};
 const global=(method,...args)=>advanceShared?{...G[method](s,...args),method}:{ok:false,waiting:'shared',method};
 if(s.finished)return {ok:true,finished:true};
 const bakery=G.currentBakeryReward(s);if(bakery)return act(bakery.playerId,'resolveBakeryReward',bakery.id,bakeryChoice(s,bakery.playerId));
 let x=G.f04NoticePreview(s)?.notices.find(n=>n.status==='choose');if(x)return act(x.playerId,'chooseF04Notice',x.playerId,chooseF04Target(s,x.playerId,x.candidateIds));
 x=G.currentReinforcementChoice(s);if(x){const c=s.constructions.find(c=>c.id===(x.id??x.constructionId));return act(c?.playerId,'resolveReinforcementChoice',c?.id,!!(prepared(c?.playerId)&&shouldReinforce(s,c.playerId,c,catastropheProfile)))}
 x=G.currentBreadProductionChoice(s);if(x)return act(x.playerId,'chooseBreadProduction',x.id,s.finalProductionPrepared?4:2);
 x=G.currentSailorRecruitment(s);if(x)return act(x.playerId,'resolveSailorRecruitment',x.id,'lawful');
 x=G.currentWorkforceLink(s);if(x)return act(x.playerId,'resolveWorkforceLink',x.id,G.availableWorkforceTargets(s,x.playerId,x.districtId,x.id)[0]?.id);
 x=G.currentPressCampaign(s);if(x)return act(x.playerId,'resolvePressCampaign',x.id,pressChoice(s,x.playerId));
 x=G.currentE01PendingContract(s);if(x)return act(x.playerId,'chooseE01Contract',x.playerId,e01Choice(s,x.playerId));
 x=G.currentPartnerCompletion(s);if(x){const pp=s.players[x.playerId],better=[...pp.portfolio,...own(s,x.playerId).filter(c=>c.status==='under-construction').map(c=>c.projectId)].some(id=>G.projectById(id)?.materials?.filter(t=>t==='Steel').length> x.steel);return act(x.playerId,'choosePartnerCompletion',x.playerId,x.constructionId,x.steel>=2||s.round===6||!better);}
 x=G.currentBasinExchange(s);if(x){const q=basinBotPlan(s,x.playerId),rank=Math.max(0,G.turnOrder(s).indexOf(x.playerId));return act(x.playerId,'useBasinExchange',x.playerId,q.score*Math.max(.55,1-rank*.12)>1?q.swaps:[]);}
 if(s.phase==='draft'){
  const p=G.currentDraftPlayer(s);if(!allowed.has(p))return {ok:false,waiting:'human',playerId:p};
  if(!s.draftRevealed)return act(p,'revealStarterDraft');
  const planner=plannerFor(p);
  const cards=[...s.starterDraftHands[p]].sort((a,b)=>projectValue(s,b.id,style(p),planner?p:null,planner)-projectValue(s,a.id,style(p),planner?p:null,planner));
  if(s.draftSelection.length<G.STARTER_KEEP){const card=cards.find(c=>!s.draftSelection.includes(c.uid));return act(p,'toggleStarterDraftCard',card.uid)}
  return act(p,'confirmStarterDraft');
 }
 if(s.phase==='declare'){
  const offer=G.c03OfferPlayer(s);if(offer!=null){if(!allowed.has(offer))return {ok:false,waiting:'human',playerId:offer};return act(offer,c03Choice(s,offer),offer);}
  const p=G.currentDeclarer(s);if(p==null)return global('beginBidding');
  if(!allowed.has(p))return {ok:false,waiting:'human',playerId:p};
  const player=s.players[p];
  if(player.goalTakenRound!==s.round){const goal=chooseGoal(s,p);if(goal)return act(p,'claimCityGoal',goal.i,{takeAdvance:goal.complete&&G.cityGoalAdvanceOptions(s,p).available&&player.capital<12})}
  const planner=plannerFor(p);
  const regionalMarket=activeGoals(s,p).filter(g=>REGIONAL_GOAL_IDS.includes(g.id)).map(g=>regionalGoalPlan(s,p,g.id,{allowMarket:true})).filter(Boolean).flatMap(plan=>plan.steps.filter(x=>x.kind==='market'));
  if(player.portfolio.length>=4||(!regionalMarket.length&&player.portfolio.filter(id=>!G.projectById(id).accessAll?.length&&G.projectById(id).materials.length<=4).length>=2))return act(p,'passDeclaration');
  const candidates=s.market.map((m,i)=>({m,i})).filter(({m})=>m&&player.capital>=G.openingPrice(m)+6&&(s.round<6||G.projectById(m.id).prestige>0||goalBuildBonus(s,p,m.id)>0)).map(({m,i})=>({i,v:projectValue(s,m.id,style(p),p,planner)-G.openingPrice(m)-m.claims.length+(regionalMarket.some(x=>x.key==='market:'+m.uid)?5:0)})).sort((a,b)=>b.v-a.v);
  if(candidates[0]?.v>0)return act(p,'claimProject',candidates[0].i);return act(p,'passDeclaration');
 }
 if(s.phase==='bids'){const q=G.currentBidTask(s);return act(q.player,'submitBid',chooseBid(s,q,style(q.player),plannerFor(q.player)));}
 if(s.phase==='ready')return global('resolveTenders',{rng});
 if(s.phase==='upkeep'){const p=s.yearTransition.playerId,c=G.unfinishedConstructions(s,p)[0];return act(p,'closeConstructionForUpkeep',p,c.id,{rng});}
 if(s.phase==='crime-assessment'){
  const q=G.currentAnnualCrimeAssessment(s);const pay=crimePayment(s,q.playerId,q);return act(q.playerId,'resolveAnnualCrimeAssessment',q.playerId,pay,q.unjailed[0],{rng});
 }
 if(s.phase!=='development')return {ok:false,reason:'unknown-phase',phase:s.phase};
 if(s.developmentComplete)return global('cleanupMarket',{rng});
 const p=G.currentDeveloper(s);if(!allowed.has(p))return {ok:false,waiting:'human',playerId:p};
 // First-pass office policy, no synthetic partners and no hidden project info.
 const player=s.players[p],office=player.office?ensureOffice(s,p):null,planner=plannerFor(p);
 const officeResult=(result,method)=>({...result,method,playerId:p});
 const follow=confirmedFollowTrips.get(s);
 if(follow){
  if(follow.key!==G.currentDeliveryKey(s,p)||follow.playerId!==p||!s.activationMainActionUsed)confirmedFollowTrips.delete(s);
  else{
   if(follow.fundId){
    const fee=G.researchFundingPreview(s,p,follow.fundId);
    if(fee.ok&&player.capital>=fee.cost+(s.round<5?4:0)){
     // This was already budgeted in the plan; do the real funding first.
     return act(p,'fundResearch',p,follow.fundId,{rng,donate:expeditionBotWants(s,p,fee)});
    }
   }
   confirmedFollowTrips.delete(s);
   if(G.validateDeliveryPlan(s,follow.trip.plan).ok)return act(p,'executeDelivery',follow.trip.plan);
  }
 }
 if(G.canUseFreeAction(s,p)&&G.ravenArrivalPending(s,p))return act(p,'useRavenArrival',p,ravenBotPort(s,p).portId);
 if(G.canUseFreeAction(s,p)&&G.partnerMode(s,p,'T01')==='permanent'&&G.partnershipPortOptions(s).reduce((a,t)=>a+t.free,0)>=3)return act(p,'usePartnerWood',p);
 const newsFree=newspaperFreeCandidate(s,p);if(newsFree)return act(p,newsFree.method,...newsFree.args);
 if(office&&G.canUseFreeAction(s,p)){
  const order=style(p)==='builder'?['architecture','dispatch','secretariat','finance','commerce']:['dispatch','architecture','commerce','finance','secretariat'];
  for(const id of order){
   const dept=OFFICE_DEPARTMENTS.find(d=>d.id===id),level=officeLevel(s,p,id);
   const tier=dept.tiers[level];if(!tier)continue;
   const slots=office.assignments[id][level],available=officeAvailableCards(s,p);
   // Reserve cards for a whole tier before committing one; no stranded cards.
   const selections=[];
   for(let j=0;j<tier.needs.length;j++){if(slots[j])continue;const ix=available.findIndex(c=>c.types.includes(tier.needs[j]));if(ix<0){selections.length=0;break;}selections.push([j,available.splice(ix,1)[0].id]);}
   if(selections.length){const [j,cardId]=selections[0];return officeResult(assignOfficeCard(s,p,id,level,j,cardId),'officeAssign');}
  }
  const revealed=officeProjectChoices(s,p);
  if(revealed.length){
   const chosen=revealed.filter(c=>c.price<=player.capital-5).sort((a,b)=>projectValue(s,b.id,style(p),p,planner)-b.price-projectValue(s,a.id,style(p),p,planner)+a.price)[0];
   return officeResult(chosen?finishOfficeProjectChoice(s,p,chosen.uid):cancelOfficeProjectChoice(s,p),'officeProject');
  }
  const claimable=G.officeGoalClaimOptions(s,p);
  const completedClaim=claimable.filter(g=>g.complete).sort((a,b)=>b.reward.prestige-a.reward.prestige||b.reward.capital-a.reward.capital)[0];
  if(completedClaim)return officeResult(G.officeClaimGoal(s,p,completedClaim.uid,{rng}),'officeClaimGoal');
  const financeLevel=officeLevel(s,p,'finance');
  if(financeLevel>=2){
   const choices=G.officeResearchOptions(s,p,financeLevel).filter(r=>player.capital-r.cost>=(s.round<5?5:0)).sort((a,b)=>(expeditionBotValue(s,p,b.cost,b.reward,b.expedition)+b.reward.vp*2+influenceGain(s,p,b.reward.influence??0)-b.cost+researchSafetyValue(s,p,RESEARCH_CARDS.find(c=>c.id===b.id),planner))-(expeditionBotValue(s,p,a.cost,a.reward,a.expedition)+a.reward.vp*2+influenceGain(s,p,a.reward.influence??0)-a.cost+researchSafetyValue(s,p,RESEARCH_CARDS.find(c=>c.id===a.id),planner)));
   if(choices.length&&(financeLevel===3||G.developmentSlotsRemaining(s,p)<=1||s.round>=5||!player.portfolio.length))return officeResult(G.officeFundResearch(s,p,choices[0].id,financeLevel,{rng,donate:expeditionBotWants(s,p,choices[0])}),'officeFundResearch');
  }
  if(s.round<6&&player.portfolio.length<2&&player.capital>=12&&officeLeaderReady(s,p,'architecture',1)){
   if(officeLevel(s,p,'architecture')>=2){
    // Choose before revealing: evaluate only the public row, never closed cards.
    const affordable=s.market.filter(m=>m&&!m.sold&&G.openingPrice(m)<=player.capital-5);
    const good=affordable.some(m=>projectValue(s,m.id,style(p),p,planner)-G.openingPrice(m)>0);
    if(good||(!s.deck.length&&affordable.length))return officeResult(beginOfficeProjectChoice(s,p,'market'),'officeProject');
    if(s.deck.length)return officeResult(beginOfficeProjectChoice(s,p,'deck'),'officeProject');
   }else if(s.deck.length)return officeResult(officeBlindProject(s,p),'officeProject');
  }
  if(G.developmentSlotsRemaining(s,p)<=1){
   if(claimable.length&&s.round<6){const plan=chooseGoal(s,p),c=claimable.find(g=>g.slot===plan?.i);if(c&&plan.score>0)return officeResult(G.officeClaimGoal(s,p,c.uid,{rng}),'officeClaimGoal');}
  }
 }
 for(const c of own(s,p).filter(c=>c.status==='complete'&&c.projectId==='bakery'&&c.bakeryUsedRound!==s.round))if(G.bakeryFuelSources(s,p,c.id).length)return act(p,'activateBakery',p,c.id,bakeryChoice(s,p));
 for(const id of Object.keys(s.research)){const preview=G.researchFundingPreview(s,p,id);if(preview.ok&&s.players[p].capital>=preview.cost+(s.round<5?4:0))return act(p,'fundResearch',p,id,{rng,donate:expeditionBotWants(s,p,preview)})}
 const plan=planBotActivation(s,p,style(p),planner);
 if(plan?.first.kind==='leader'){
  const {method,args}=plan.first;
  if(method==='officeInvestor')return officeResult(officeInvestor(s,...args),method);
  if(method==='officePublicRelations')return officeResult(officePublicRelations(s,...args),method);
  if(method==='officeTransit')return officeResult(officeTransit(s,...args),method);
  return officeResult(G[method](s,...args),method);
 }
 if(plan?.first.kind==='delivery')return act(p,'executeDelivery',plan.first.trip.plan);
 if(plan?.first.kind==='main'){
  const c=plan.first.candidate;
  if(s.activeWorkerId!==c.worker)return act(p,'selectWorker',p,c.worker);
  const r=act(p,c.method,...c.args);
  if(r.ok&&plan.followTrip)confirmedFollowTrips.set(s,{key:G.currentDeliveryKey(s,p),playerId:p,trip:plan.followTrip,...(c.method==='acquireResearch'?{fundId:c.args[1]}:{})});
  return r;
 }
 return act(p,'endActivation',p);
}
export function initialBotGame(rng=Math.random){return G.createInitialState({rng,boundedDistrictRisks:true,physicalLayout:E614_LAYOUT_ID})}
// Simple, repeatable RNG solely for experiments.
export function seeded(seed){let n=seed>>>0;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)}
export function simulate(seed,{maxSteps=1000,capital=null,incomeAdjustment=0,styles={},catastropheAware=false,catastropheProfile='current'}={}){
 const rng=seeded(seed),state=initialBotGame(rng),actions={};let steps=0;
 for(const player of state.players){if(capital!==null)player.capital=capital;player.debugIncomeAdjustment=incomeAdjustment;}
 while(!state.finished&&steps<maxSteps){const r=stepBot(state,{controlled:[0,1,2],advanceShared:true,rng,styles,catastropheAware,catastropheProfile});steps++;actions[r.method??r.reason??'unknown']=(actions[r.method??r.reason??'unknown']??0)+1;
  // Several engine calls legitimately signal a mandatory decision while advancing state.
  if(!r.ok&&!['pending-press-campaign','upkeep-choice','crime-choice'].includes(r.reason))return {ok:false,seed,steps,result:r,state,actions};
 }
 return {ok:state.finished,seed,steps,state,actions};
}
