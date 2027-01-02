import {partnershipCardById} from './partnership-cards.js?v=routes17';
import {ensurePartnershipMarket,openPartnerIds,PARTNER_ROUTES} from './partnership-market.mjs?v=59';
const market=s=>s.partnershipMarket;
const key=(p,id)=>p+':'+id;
const pending=(s,p,id)=>market(s)?.pendingDeals?.find(d=>d.playerId===p&&d.cardId===id);
export const permanentPartner=(s,p)=>partnershipCardById(market(s)?.permanentByPlayer?.[p]);
export const partnerAnnualUsed=(s,p,id)=>market(s)?.annualUses?.[key(p,id)]===s.round;
export const partnerOneOffs=(s,p)=>(market(s)?.pendingDeals||[]).filter(d=>d.playerId===p);
export const partnerIncomeBonus=(s,p)=>permanentPartner(s,p)?.id==='T03'?partnershipCardById('T03').permanent.effect.annualIncomeBonus:0;
export const partnerIncomePenalty=(s,p)=>market(s)?.creditPenalty?.[p]||0;
// Storage input requires a current paid service; existing warehouse stock remains
// sellable after replacement and spoils at year end.
export const coldStorageActive=(s,p)=>permanentPartner(s,p)?.id==='T10';
export const coldStorageRetainedAtYearEnd=coldStorageActive;
// Called once after ordinary income and construction upkeep, before market refresh.
export function renewColdStorage(s){
 const m=market(s),fee=partnershipCardById('T10').permanent.effect.annualFee;
 if(!m)return;
 for(const p of s.players)if(m.permanentByPlayer[p.id]==='T10'){
  if(p.capital<fee){delete m.permanentByPlayer[p.id];log(s,p.id,'Chicago Ice · поставки льда прекращены (нет $'+fee+').');}
  else {p.capital-=fee;log(s,p.id,'Chicago Ice · лёд на новый год −$'+fee+'.');}
 }
}
export const partnerOccupied=(s,route)=>market(s)?.usedTerminals?.[route]??null;
export function partnerMode(s,p,id){
 if(pending(s,p,id))return 'oneOff';
 if(permanentPartner(s,p)?.id===id&&!partnerAnnualUsed(s,p,id))return 'permanent';
 return null;
}
export function partnerPortSlots(s,nodes,closed=null){
 return nodes.filter(n=>n.kind.includes('port')&&n.id!==closed).map(n=>({id:n.id,name:n.name,free:Math.max(0,n.throughput-(s.logisticsSupply?.[n.id]||[]).length)})).filter(n=>n.free>0);
}
export function defaultPartnerWoodPlan(s,nodes,closed=null){
 let remaining=partnershipCardById('T01').oneOff.effect.maxUnits;const allocation={};for(const n of partnerPortSlots(s,nodes,closed)){const count=Math.min(remaining,n.free);if(count)allocation[n.id]=count;remaining-=count;if(!remaining)break;}return allocation;
}
export function checkWoodPlan(s,nodes,closed,allocation){
 const allowed=Object.fromEntries(partnerPortSlots(s,nodes,closed).map(n=>[n.id,n.free]));
 if(!allocation||typeof allocation!=='object'||Array.isArray(allocation))return {ok:false,reason:'port-plan'};
 const parts=Object.entries(allocation),units=parts.reduce((sum,[,n])=>sum+n,0);
 if(!Number.isInteger(units)||units<1||units>partnershipCardById('T01').oneOff.effect.maxUnits||parts.some(([id,n])=>!Number.isInteger(n)||n<0||n>(allowed[id]||0)))return {ok:false,reason:'port-plan'};
 return {ok:true,units,allocation:Object.fromEntries(parts.filter(([,n])=>n>0))};
}
// Reallocation of actual public cargo only, no extra resources or reservation.
export function basinRailNodes(nodes,closed){
 return nodes.filter(n=>n.kind.includes('rail')&&n.id!==closed);
}
function basinSwapStock(s,nodes,closed,swaps=[]){
 const eligible=basinRailNodes(nodes,closed);const basin=eligible.find(n=>n.id==='chinabasin');
 if(!basin||!Array.isArray(swaps)||swaps.length>2)return null;
 const stock=Object.fromEntries(eligible.map(n=>[n.id,[...(s.logisticsSupply?.[n.id]||[])]]));
 const materials=['Lumber','Masonry','Steel'];
 for(const x of swaps){
  if(!x||!stock[x.nodeId]||x.nodeId==='chinabasin'||!materials.includes(x.basinType)||!materials.includes(x.otherType)||x.basinType===x.otherType)return null;
  const a=stock.chinabasin.indexOf(x.basinType),b=stock[x.nodeId].indexOf(x.otherType);if(a<0||b<0)return null;
  stock.chinabasin[a]=x.otherType;stock[x.nodeId][b]=x.basinType;
 }
 return stock;
}
export function basinSwapOptions(s,nodes,closed,swaps=[]){
 if(swaps.length>=2)return [];
 const stock=basinSwapStock(s,nodes,closed,swaps);if(!stock)return [];
 const options=[];
 for(const node of basinRailNodes(nodes,closed).filter(n=>n.id!=='chinabasin'))for(const basinType of new Set(stock.chinabasin))for(const otherType of new Set(stock[node.id])){
  if(basinType!==otherType)options.push({nodeId:node.id,nodeName:node.name,basinType,otherType});
 }
 return options;
}
export function checkBasinSwaps(s,p,nodes,closed,swaps,mode){
 const effect=partnershipCardById('T09')[mode].effect;
 if(!Array.isArray(swaps)||swaps.length<1||swaps.length>effect.maxPairs)return {ok:false,reason:'basin-plan'};
 if(s.players[p].capital<effect.cost)return {ok:false,reason:'capital'};
 const stock=basinSwapStock(s,nodes,closed,swaps);return stock?{ok:true,swaps:swaps.map(x=>({nodeId:x.nodeId,basinType:x.basinType,otherType:x.otherType})),stock,cost:effect.cost}:{ok:false,reason:'basin-plan'};
}
export function currentBasinExchange(s){
 if(s.finished||s.phase!=='development'||s.developmentComplete||s.activationMainActionUsed||
  (s.developmentSlotsUsed||[]).some(n=>n>0)||String(s.lastDeliveryKey||'').startsWith(s.round+':'))return null;
 const m=market(s);if(!m)return null;
 for(const [id,card] of Object.entries(m.permanentByPlayer||{})){
  const playerId=Number(id);if(card==='T09'&&(m.newPermanentRound?.[playerId]||0)<s.round&&!partnerAnnualUsed(s,playerId,'T09'))return {playerId,cardId:'T09',round:s.round};
 }
 return null;
}
function settleBasinSwap(s,p,mode,check){
 for(const [id,stock] of Object.entries(check.stock))s.logisticsSupply[id]=stock;
 s.players[p].capital-=check.cost;
 market(s).history.push({kind:'basin-exchange',cardId:'T09',playerId:p,mode,round:s.round,swaps:check.swaps,cost:check.cost});
 log(s,p,'Basin Rail · обмен '+check.swaps.length+' пар материалов · −$'+check.cost+'.');
 return {ok:true,swaps:check.swaps,cost:check.cost};
}
export function activateBasinExchange(s,p,nodes,closed,swaps=[]){
 if(currentBasinExchange(s)?.playerId!==p)return {ok:false,reason:'basin-window'};
 if(Array.isArray(swaps)&&!swaps.length){useAnnual(s,p,'T09');market(s).history.push({kind:'basin-skip',cardId:'T09',playerId:p,round:s.round});return {ok:true,skipped:true};}
 const check=checkBasinSwaps(s,p,nodes,closed,swaps,'permanent');if(!check.ok)return check;
 useAnnual(s,p,'T09');return settleBasinSwap(s,p,'permanent',check);
}
// Raven Line is a private source, never added to public material stock.
export function ravenPortOptions(s,nodes,closed=null){
 const guarded=new Set((s.constructions||[]).filter(c=>c.status==='complete'&&['std_police','police'].includes(c.projectId)).map(c=>c.districtId));
 return nodes.filter(n=>n.kind.includes('port')&&n.id!==closed&&!guarded.has(n.districtId))
    .map(n=>({id:n.id,districtId:n.districtId,name:n.name}));
}
export const ravenArrivalPending=(s,p)=>!s.finished&&permanentPartner(s,p)?.id==='T08'&&!partnerAnnualUsed(s,p,'T08');
export function ravenCargo(s,p){
 const cargo=market(s)?.ravenCargo?.[p];
 return !s.finished&&cargo?.round===s.round?cargo:null;
}
export function ravenSource(s,p,id){
 const cargo=ravenCargo(s,p);
 if(!cargo||id!=='raven:'+p)return null;
 return {kind:'contraband',id,name:'Raven Line · '+cargo.portName,districtId:cargo.districtId,inventory:Array(cargo.stock).fill('Contraband'),ownerId:p,raven:true,portId:cargo.portId};
}
function ravenArrive(s,p,mode,port){
 const m=market(s);m.ravenCargo??={};
 if(mode==='permanent')useAnnual(s,p,'T08');
 if(!port){m.history.push({kind:'raven-skipped',cardId:'T08',playerId:p,mode,round:s.round});log(s,p,'Raven Line · нет открытого порта без полиции.');return {ok:true,stock:0};}
 const stock=partnershipCardById('T08')[mode].effect.units;
 m.ravenCargo[p]={mode,round:s.round,portId:port.id,portName:port.name,districtId:port.districtId,stock};
 m.history.push({kind:'raven-arrival',cardId:'T08',playerId:p,mode,round:s.round,portId:port.id,stock});
 log(s,p,'Raven Line · '+port.name+' · прибыло '+stock+' контрабанды.');
 return {ok:true,stock,portId:port.id};
}
export function activateRavenArrival(s,p,nodes,closed,portId){
 if(!ravenArrivalPending(s,p))return {ok:false,reason:'not-active'};
 const ports=ravenPortOptions(s,nodes,closed);
 if(!ports.length&&portId==null)return ravenArrive(s,p,'permanent',null);
 const port=ports.find(x=>x.id===portId);
 if(!port)return {ok:false,reason:'raven-port'};
 return ravenArrive(s,p,'permanent',port);
}
export function consumeRavenCargo(s,p,units){
 const cargo=ravenCargo(s,p);if(!cargo||cargo.stock<units)throw Error('validated Raven stock disappeared');
 cargo.stock-=units;
 market(s).history.push({kind:'raven-pickup',cardId:'T08',playerId:p,round:s.round,portId:cargo.portId,units});
 if(!cargo.stock&&cargo.mode==='oneOff')finishOneOff(s,p,'T08');
}
export function partnerRequirement(s,p,card,projectById,projectTypes){
 const req=card.permanent.requirement||{};
 const own=(s.constructions||[]).filter(c=>c.playerId===p&&c.status==='complete');
 return (!req.completedOwnedBuildingsAtLeast||own.length>=req.completedOwnedBuildingsAtLeast)&&
 (!req.completedOwnedIndustrialProjectsAtLeast||own.filter(c=>projectTypes(c.projectId).includes('Промышленное')).length>=req.completedOwnedIndustrialProjectsAtLeast)&&
 (!req.completedOwnedBuildingsWithSteelAtLeast||own.filter(c=>projectById(c.projectId)?.materials?.includes('Steel')).length>=req.completedOwnedBuildingsWithSteelAtLeast)&&
 (!req.completedOwnedMedicalAtLeast||own.filter(c=>['clinic','std_clinic'].includes(c.projectId)).length>=req.completedOwnedMedicalAtLeast)&&
 (!req.completedOwnedWarehousesAtLeast||own.filter(c=>projectById(c.projectId)?.warehouseCapacity>0).length>=req.completedOwnedWarehousesAtLeast);
}
export function partnershipOfferCheck(s,p,id,mode,{projectById,projectTypes,pinkRefillOptions,nodes,closed,canAct,reachable,allocation}){
 const c=partnershipCardById(id);
 if(!c||!['oneOff','permanent'].includes(mode))return {ok:false,reason:'contract'};
 if(!openPartnerIds(s,c.route).includes(id))return {ok:false,reason:'not-open'};
 if(partnerOccupied(s,c.route)!=null)return {ok:false,reason:'terminal-used'};
 if(!canAct)return {ok:false,reason:'main-action-unavailable'};
 if(!reachable)return {ok:false,reason:'worker-range'};
 const m=market(s);
 if(mode==='permanent'&&m.newPermanentRound[p]===s.round)return {ok:false,reason:'permanent-used'};
 if(mode==='permanent'&&!partnerRequirement(s,p,c,projectById,projectTypes))return {ok:false,reason:'requirement'};
 if(id==='T12'&&!partnerRequirement(s,p,c,projectById,projectTypes))return {ok:false,reason:'requirement'};
 let donation=null;
 if(id==='T12'&&mode==='oneOff'){
  donation=allocation?.amount??Math.min(s.players[p].capital,c.oneOff.effect.maxDonation);
  if(!Number.isInteger(donation)||donation<1||donation>c.oneOff.effect.maxDonation)return {ok:false,reason:'fund-amount'};
  if(s.players[p].capital<donation)return {ok:false,reason:'capital'};
 }
 if(id==='T03'&&m.financeUsed[p])return {ok:false,reason:'finance-used'};
 if(id==='T10'&&s.players[p].capital<(mode==='oneOff'?c.oneOff.effect.cost:c.permanent.effect.annualFee))return {ok:false,reason:'capital'};
 let pinkRefill=null;
 if(id==='T10'&&mode==='oneOff'){
  const options=pinkRefillOptions(s,p);pinkRefill=allocation?.producerId!=null?options.find(x=>x.id===allocation.producerId):options[0];
  if(!pinkRefill)return {ok:false,reason:'ice-producer'};
 }
 let wood=null;
 if(id==='T01'&&mode==='oneOff'){
  wood=checkWoodPlan(s,nodes,closed,allocation??defaultPartnerWoodPlan(s,nodes,closed));if(!wood.ok)return wood;
 }
 let raven=null;
 if(id==='T08'){
  const ports=ravenPortOptions(s,nodes,closed);
  raven=allocation?.portId!=null?ports.find(x=>x.id===allocation.portId):ports[0];
  if(!raven&&(ports.length>0||mode==='oneOff'||allocation?.portId!=null))return {ok:false,reason:'raven-port'};
 }
 let basin=null;
 if(id==='T09'&&mode==='oneOff'){
  const swaps=allocation?.swaps??basinSwapOptions(s,nodes,closed).slice(0,1);
  basin=checkBasinSwaps(s,p,nodes,closed,swaps,mode);if(!basin.ok)return basin;
 }
 return {ok:true,card:c,wood,raven,basin,pinkRefill,donation};
}
function log(s,p,msg){s.log?.push({msg:s.players[p].name+': '+msg,cls:'good'});}
function woodEffect(s,p,mode,wood){
 const c=partnershipCardById('T01'),e=c[mode].effect;
 for(const [id,n] of Object.entries(wood.allocation)){s.logisticsSupply[id]??=[];s.logisticsSupply[id].push(...Array(n).fill(e.resource));}
 const money=wood.units===e.rewardRequiresUnits?e.playerReceivesMoney:0;
 s.players[p].capital+=money;market(s).history.push({kind:'wood',playerId:p,cardId:'T01',mode,round:s.round,units:wood.units,money});
 log(s,p,'Саусалито · в общие порты добавлено '+wood.units+' дерева'+(money?' · +$'+money:' · без выплаты')+'.');
 return {money,units:wood.units};
}
export const reliefFundBalance=(s,p)=>market(s)?.reliefFund?.[p]||0;
export function settleReliefFund(s,p,reason='end'){
 const amount=reliefFundBalance(s,p);if(!amount)return 0;
 const vp=amount*partnershipCardById('T12').permanent.effect.vpPerDollar;
 s.players[p].prestige=(s.players[p].prestige||0)+vp;market(s).reliefFund[p]=0;
 market(s).history.push({kind:'fund-score',playerId:p,cardId:'T12',round:s.round,reason,amount,vp});
 log(s,p,'French Relief Fund · пожертвования $'+amount+' → +'+vp+' VP.');
 return vp;
}
export function recordReliefDonation(s,p,amount,constructionId,moveInfluence){
 const m=market(s),e=partnershipCardById('T12').permanent.effect,before=reliefFundBalance(s,p),after=before+amount;
 s.players[p].capital-=amount;m.reliefFund??={};m.reliefFund[p]=after;useAnnual(s,p,'T12');
 const steps=Math.floor(after/e.influenceThreshold)-Math.floor(before/e.influenceThreshold);
 if(steps)moveInfluence(s,p,steps);
 m.history.push({kind:'fund-donation',playerId:p,cardId:'T12',round:s.round,constructionId,mode:'permanent',amount,balance:after,influence:steps});
 log(s,p,'French Relief Fund · −$'+amount+' · в фонде $'+after+(steps?' · +'+steps+' Influence':'')+'.');
 return {ok:true,amount,balance:after,influence:steps};
}
export function expeditionDonationPreview(s,p,baseCost=0){
 const id='T13',mode=pending(s,p,id)?'oneOff':permanentPartner(s,p)?.id===id?'permanent':null;
 if(!mode)return null;
 const {cost,influence}=partnershipCardById(id)[mode].effect;
 return {mode,cost,influence,affordable:s.players[p].capital>=baseCost+cost};
}
// Only invoked on a successful new research funding, after ordinary rewards.
export function settleExpeditionDonation(s,p,researchId,offer,donate,moveInfluence){
 if(!offer)return null;
 if(offer.mode==='oneOff')finishOneOff(s,p,'T13');
 if(!donate){if(offer.mode==='oneOff')log(s,p,'Arctic Club · разовый договор завершён без пожертвования.');return null;}
 s.players[p].capital-=offer.cost;const influence=moveInfluence(s,p,offer.influence);
 market(s).history.push({kind:'expedition-donation',playerId:p,cardId:'T13',researchId,mode:offer.mode,round:s.round,amount:offer.cost,influence:influence.steps});
 log(s,p,'Arctic Club · экспедиция −$'+offer.cost+' · +'+influence.steps+' Influence.');
 return {cost:offer.cost,influence,mode:offer.mode};
}
function useAnnual(s,p,id){market(s).annualUses[key(p,id)]=s.round;}
function finishOneOff(s,p,id){market(s).pendingDeals=market(s).pendingDeals.filter(d=>!(d.playerId===p&&d.cardId===id));}
function resolveMode(s,p,id,mode){if(mode==='oneOff')finishOneOff(s,p,id);else useAnnual(s,p,id);}
// Called only after the engine has validated and consumed a main action.
export function registerPartnerContract(s,p,check,mode,worker,grantOfficeCard){
 const {card:c,wood,raven,basin,pinkRefill,donation}=check, m=ensurePartnershipMarket(s),id=c.id;
 m.rows[c.route]=m.rows[c.route].filter(v=>v!==id);
 m.usedTerminals[c.route]={playerId:p,workerId:worker?.id??null,...(worker?{}:{leader:true})};
 if(mode==='permanent'){
  const previous=m.permanentByPlayer[p]||null;
  if(previous==='T12')settleReliefFund(s,p,'replacement');
  m.permanentByPlayer[p]=id;m.newPermanentRound[p]=s.round;
  grantOfficeCard(s,p,{id:'partner:'+id,types:['partner'],name:c.name});
  if(id==='T02')m.gasHouseCove=true;
  if(id==='T03')m.financeUsed[p]=true;
  log(s,p,'заключён постоянный договор «'+c.name+'»'+(previous?' · заменён '+partnershipCardById(previous)?.name:'')+'.');
 }else{
  log(s,p,'разовая сделка «'+c.name+'».');
  if(id==='T01')woodEffect(s,p,mode,wood);
  else if(id==='T09')settleBasinSwap(s,p,mode,basin);
  else if(id==='T10'){
   const producer=s.constructions.find(x=>x.id===pinkRefill.id);
   producer[pinkRefill.field]=pinkRefill.capacity;
   m.history.push({kind:'pink-refill',cardId:id,playerId:p,round:s.round,producerId:producer.id,units:pinkRefill.units});
   log(s,p,'Chicago Ice · '+pinkRefill.name+' · пополнено '+pinkRefill.units+' товаров.');
  }
  else if(id==='T12'){
   const vp=donation*c.oneOff.effect.vpPerDollar;s.players[p].capital-=donation;s.players[p].prestige=(s.players[p].prestige||0)+vp;
   m.history.push({kind:'fund-donation',playerId:p,cardId:id,round:s.round,mode:'oneOff',amount:donation,vp});
   log(s,p,'French Relief Fund · разовое пожертвование −$'+donation+' · +'+vp+' VP.');
  }
  else if(id==='T03'){m.financeUsed[p]=true;m.creditPenalty[p]=c.oneOff.effect.annualIncomeDeduction;s.players[p].capital+=c.oneOff.effect.amount;log(s,p,'кредит +$'+c.oneOff.effect.amount+' · Income −'+m.creditPenalty[p]+' до конца партии.');}
  else m.pendingDeals.push({cardId:id,playerId:p,round:s.round});
 }
 m.history.push({kind:'contract',playerId:p,cardId:id,mode,round:s.round,workerId:worker?.id??null,...(worker?{}:{leader:true})});
 if(id==='T08')ravenArrive(s,p,mode,raven);
 if(id==='T10'){const cost=mode==='oneOff'?c.oneOff.effect.cost:c.permanent.effect.annualFee;s.players[p].capital-=cost;log(s,p,'Chicago Ice · поставки льда −$'+cost+'.');}
 return {ok:true,cardId:id,mode};
}
export function activatePartnerWood(s,p,nodes,closed,allocation){
 if(partnerMode(s,p,'T01')!=='permanent')return {ok:false,reason:'not-active'};
 const check=checkWoodPlan(s,nodes,closed,allocation??defaultPartnerWoodPlan(s,nodes,closed));if(!check.ok)return check;
 useAnnual(s,p,'T01');return {ok:true,...woodEffect(s,p,'permanent',check)};
}
export const PARTNER_HAULERS=Object.freeze({
 oneOff:Object.freeze({id:'partner-wells-one',name:'Sierra Dispatch · разовая перевозка',capacity:partnershipCardById('T06').oneOff.effect.capacity,baseCost:1,limited:false,partnerMode:'oneOff'}),
 permanent:Object.freeze({id:'partner-wells-annual',name:'Sierra Dispatch · ежегодная перевозка',capacity:partnershipCardById('T06').permanent.effect.capacity,baseCost:partnershipCardById('T06').permanent.effect.baseCost,limited:false,partnerMode:'permanent'})
});
export function partnerHauler(s,p,id){
 const mode=partnerMode(s,p,'T06');const h=PARTNER_HAULERS[mode];
 return h&&h.id===id?h:null;
}
export function partnerHaulerOptions(s,p){
 const mode=partnerMode(s,p,'T06');return PARTNER_HAULERS[mode]?[PARTNER_HAULERS[mode]]:[];
}
export function consumePartnerHauler(s,p,h,peakLoad,totalCargo){
 if(!h?.partnerMode)return;
 resolveMode(s,p,'T06',h.partnerMode);market(s).history.push({kind:'carriage',playerId:p,cardId:'T06',mode:h.partnerMode,round:s.round,peakLoad,totalCargo});log(s,p,'Sierra Dispatch · перевозка вместимостью 5 (на борту одновременно до '+peakLoad+').');
}
export const isPartnerDrop=kind=>kind==='partner-export'||kind==='partner-grid'||kind==='partner-northern';
export function partnerDropDistrict(kind,id){
 if(kind==='partner-export')return id==='partner-export:marina'?'marina':null;
 if(kind==='partner-northern'&&typeof id==='string'&&id.startsWith('partner-northern:'))return id.slice('partner-northern:'.length);
 if(kind==='partner-grid'&&typeof id==='string'&&id.startsWith('partner-grid:'))return id.slice('partner-grid:'.length);
 return null;
}
export function partnerDeliveryTargets(s,p,nodes=[],closed=null,pinkGoods=[]){
 const targets=[],exportMode=partnerMode(s,p,'T02'),gridMode=partnerMode(s,p,'T04');
 if(exportMode){
  const effect=partnershipCardById('T02')[exportMode].effect;
  targets.push({id:'partner-export:marina',kind:'partner-export',districtId:'marina',name:exportMode==='oneOff'?'Экспорт стали · Marina':'Gas House Cove · экспорт стали',material:'Steel',max:effect.maxSteel,money:effect.moneyPerSteel,mode:exportMode,cardId:'T02'});
 }
 if(gridMode){
  const counts={};for(const c of s.constructions||[])if(c.status==='complete')counts[c.districtId]=(counts[c.districtId]||0)+1;
  const card=partnershipCardById('T04'),effect=card[gridMode].effect;
  for(const [districtId,n] of Object.entries(counts))if(n>=card.sharedRules.targetMinCompletedBuildings&&!market(s)?.electrifiedDistricts[districtId]){
   targets.push({id:'partner-grid:'+districtId,kind:'partner-grid',districtId,name:'Электрификация',material:'Lumber',max:1,money:Math.min(effect.maxMoney??Infinity,effect.moneyPerCompletedBuilding*n),mode:gridMode,cardId:'T04'});
  }
 }
 const northernMode=partnerMode(s,p,'T11');
 if(northernMode){
  const e=partnershipCardById('T11')[northernMode].effect;
  for(const n of nodes.filter(n=>n.kind.includes('port')&&n.id!==closed))targets.push({id:'partner-northern:'+n.districtId,kind:'partner-northern',districtId:n.districtId,portId:n.id,name:'Northern Supply · '+n.shortName,max:e.materials.length+e.pinkGoods,kitMaterials:e.materials,pinkGoods:e.pinkGoods,allowedPink:pinkGoods,money:e.money,vp:e.vp,mode:northernMode,cardId:'T11'});
 }
 return targets;
}
export function validatePartnerDrop(s,p,drop,drops,pickups,nodes,closed,pinkGoods){
 const target=partnerDeliveryTargets(s,p,nodes,closed,pinkGoods).find(t=>t.id===drop.id&&t.kind===drop.kind);
 if(!target)return {ok:false,reason:'partner-target'};
 if(target.cardId==='T11'){
  const cargo=drop.materials;
  if(cargo.length!==target.max||!target.kitMaterials.every(t=>cargo.filter(x=>x===t).length===1)||cargo.filter(t=>target.allowedPink.includes(t)).length!==target.pinkGoods||!Array.isArray(drop.goodsSourceIds)||drop.goodsSourceIds.length!==cargo.length)return {ok:false,reason:'northern-kit'};
 }else if(drop.materials.length<1||drop.materials.length>target.max||drop.materials.some(t=>t!==target.material))return {ok:false,reason:'partner-target'};
 if(drops.filter(d=>d.kind===drop.kind).length!==1)return {ok:false,reason:'partner-delivery-limit'};
 // Export is sourced from ordinary public transport nodes or the player's
 // own completed warehouse, as specified by the approved T02 draft.
 if(target.cardId==='T02'){
  const eligible=(pickups||[]).filter(p=>['node','warehouse'].includes(p.source?.kind)&&p.routeIndex<=(drop.routeIndex??Infinity)).flatMap(p=>p.cargo||[]).filter(t=>t==='Steel').length;
  if(eligible<drop.materials.length)return {ok:false,reason:'partner-export-source'};
 }
 return {ok:true,target};
}
export function settlePartnerDrop(s,p,drop,nodes,closed,pinkGoods){
 const t=partnerDeliveryTargets(s,p,nodes,closed,pinkGoods).find(a=>a.id===drop.id&&a.kind===drop.kind);
 if(!t)throw Error('validated partner destination disappeared');
 const money=t.cardId==='T11'?t.money:t.money*drop.materials.length;s.players[p].capital+=money;
 if(t.cardId==='T11'){
  s.players[p].prestige=(s.players[p].prestige||0)+t.vp;
  for(let i=0;i<drop.materials.length;i++)if(t.allowedPink.includes(drop.materials[i])){
   const producer=s.constructions.find(c=>c.id===drop.goodsSourceIds[i]);
   s.players[producer.playerId].capital+=1;
  }
 }
 if(t.cardId==='T04')market(s).electrifiedDistricts[t.districtId]={playerId:p,round:s.round};
 resolveMode(s,p,t.cardId,t.mode);market(s).history.push({kind:'delivery',playerId:p,cardId:t.cardId,mode:t.mode,round:s.round,districtId:t.districtId,units:drop.materials.length,money,...(t.vp?{vp:t.vp,portId:t.portId}: {})});
 log(s,p,t.name+' · +$'+money+(t.vp?' · +'+t.vp+' VP, производитель +$1':'')+'.');return {money,target:t};
}
// Preview the exact net growth, clamped only after adding both effects.
export function partnerLandCompletionPreview(s,p,districtId,baseChange){
 const before=s.districts?.[districtId]?.landValue;
 if(!Number.isFinite(before))return null;
 const mode=partnerMode(s,p,'T07');
 const effect=mode?partnershipCardById('T07')[mode].effect:null;
 const change=baseChange+(effect?.extraLandChange||0);
 const after=Math.max(0,Math.min(6,before+change));
 return {before,after,change,mode,money:Math.max(0,after-before)*(effect?.moneyPerIncrease||0)};
}
export function settlePartnerLandCompletion(s,construction,baseChange){
 const p=construction.playerId,preview=partnerLandCompletionPreview(s,p,construction.districtId,baseChange);
 if(!preview?.mode)return null;
 const {mode,before,after,money}=preview;
 s.districts[construction.districtId].landValue=after;
 s.players[p].capital+=money;
 if(mode==='oneOff')finishOneOff(s,p,'T07');
 market(s).history.push({kind:'land-completion',cardId:'T07',playerId:p,mode,round:s.round,constructionId:construction.id,districtId:construction.districtId,before,after,money});
 log(s,p,'Oakland Land · земля $'+before+' → $'+after+' · +$'+money+'.');
 return preview;
}
export function queuePartnerCompletion(s,construction,project){
 const p=construction.playerId,mode=partnerMode(s,p,'T05');if(!mode)return;
 const count=project.materials.filter(t=>t==='Steel').length;
 const tier=partnershipCardById('T05')[mode].effect.rewardsBySteel.find(t=>t.steel===count);
 if(!tier)return;
 ensurePartnershipMarket(s).completionOffers.push({playerId:p,cardId:'T05',mode,constructionId:construction.id,name:project.name,steel:count,money:tier.money,vp:tier.vp,round:s.round});
}
export function currentPartnerCompletion(s){return market(s)?.completionOffers?.[0]||null;}
export function resolvePartnerCompletion(s,p,id,claim){
 const offer=currentPartnerCompletion(s);if(!offer||offer.playerId!==p||offer.constructionId!==id||typeof claim!=='boolean')return {ok:false,reason:'partner-completion'};
 const m=market(s);if(claim&&partnerMode(s,p,'T05')!==offer.mode)return {ok:false,reason:'partner-mode'};
 m.completionOffers.shift();
 if(!claim){m.history.push({kind:'completion-skip',playerId:p,cardId:'T05',round:s.round,steel:offer.steel,constructionId:id});return {ok:true,claimed:false};}
 s.players[p].capital+=offer.money;s.players[p].prestige=(s.players[p].prestige||0)+offer.vp;
 resolveMode(s,p,'T05',offer.mode);
 m.history.push({kind:'completion',playerId:p,cardId:'T05',round:s.round,mode:offer.mode,steel:offer.steel,money:offer.money,vp:offer.vp,constructionId:id});
 m.completionOffers=m.completionOffers.filter(o=>!(o.playerId===p&&o.cardId==='T05'&&o.mode===offer.mode));
 log(s,p,'American Bridge · '+offer.name+' · +$'+offer.money+(offer.vp?' и +'+offer.vp+' VP':'')+'.');
 return {ok:true,claimed:true,money:offer.money,vp:offer.vp};
}
