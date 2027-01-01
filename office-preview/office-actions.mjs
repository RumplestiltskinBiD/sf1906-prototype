import * as G from './game-core.js?v=northern57';
import {E614_ORDINALS} from './physical-playtest-e614-state.js';
import {ensureOffice,officeLeaderReady,spendOfficeLeader,officeLevel,OFFICE_INVESTOR_AMOUNT} from './office-state.mjs?v=northern57';
const bad=reason=>({ok:false,reason});
const ready=(s,p,d,l)=>G.canUseFreeAction(s,p)&&officeLeaderReady(s,p,d,l);
const canBuy=(s,p)=>s.players[p]?.portfolio.length<G.HAND_LIMIT;
const deckOptions=(s,n=2)=>(s.deck||[]).slice(0,n).map(c=>({...c,source:'deck',price:G.projectById(c.id)?.open})).filter(c=>Number.isFinite(c.price));
const marketOptions=s=>(s.market||[]).filter(m=>m&&!m.sold&&G.projectById(m.id)).map(c=>({...c,source:'market',price:G.openingPrice(c)}));
function buyProject(s,p,option){
 const player=s.players[p];
 if(!canBuy(s,p)||player.capital<option.price)return bad('capital-or-hand');
 if(option.source==='deck'){
  const i=s.deck.findIndex(c=>c.uid===option.uid);
  if(i<0||i>4)return bad('project-unavailable');
  s.deck.splice(i,1);
 }else{
  const c=s.market.find(c=>c?.uid===option.uid&&!c.sold);
  if(!c)return bad('project-unavailable');
  c.sold=true;c.result={player:p,price:option.price,reason:'Архитектурное бюро'};
  if(s.projectMarketRefreshedRound===s.round)G.refillProjectMarketVacancies(s);
 }
 player.capital-=option.price;player.portfolio.push(option.id);
 G.logEvent(s,player.name+': архитектурное бюро получает проект «'+G.projectById(option.id).name+'» за $'+option.price+'.','good');
 return {ok:true,projectId:option.id,cost:option.price};
}
// Blind level I: revealing is the leader action. If unaffordable, leave top in place.
export function officeBlindProject(s,p){
 if(!ready(s,p,'architecture',1))return bad('office-leader-unavailable');
 if(!canBuy(s,p))return bad('hand-limit');
 const card=deckOptions(s)[0];if(!card)return bad('empty-deck');
 spendOfficeLeader(s,p,'architecture',1);
 if(s.players[p].capital<card.price){
  G.logEvent(s,s.players[p].name+': верхний проект «'+G.projectById(card.id).name+'» за $'+card.price+' недоступен, возвращён в колоду.','accent');
  return {ok:true,unaffordable:true,projectId:card.id,cost:card.price};
 }
 return buyProject(s,p,card);
}
export function officeProjectSources(s){return {market:marketOptions(s).length,deck:Math.min(2,s.deck?.length||0)};}
export function beginOfficeProjectChoice(s,p,source){
 if(!ready(s,p,'architecture',2))return bad('office-leader-unavailable');
 if(!canBuy(s,p))return bad('hand-limit');
 if(!['market','deck'].includes(source))return bad('project-source');
 const options=source==='deck'?deckOptions(s):marketOptions(s);if(!options.length)return bad('empty-market');
 spendOfficeLeader(s,p,'architecture',2);
 ensureOffice(s,p).projectChoice={key:G.currentDeliveryKey(s,p),source,uids:options.map(c=>c.uid)};
 G.logEvent(s,s.players[p].name+': руководитель выбирает '+(source==='deck'?'закрытую колоду (до двух проектов)':'открытый рынок')+' архитектурного бюро.','accent');
 return {ok:true};
}
export function officeProjectChoices(s,p){
 const pending=s.players[p]?.office?.projectChoice;
 if(!pending||!G.canUseFreeAction(s,p)||pending.key!==G.currentDeliveryKey(s,p))return [];
 // Old OFFICE 3 saves may already have exposed five deck cards and the market.
 const options=pending.source==='deck'?deckOptions(s):pending.source==='market'?marketOptions(s):[...deckOptions(s,5),...marketOptions(s)];
 return options.filter(c=>pending.uids.includes(c.uid));
}
export function finishOfficeProjectChoice(s,p,uid){
 const option=officeProjectChoices(s,p).find(c=>c.uid===uid);
 if(!option)return bad('project-unavailable');
 const r=buyProject(s,p,option);
 if(r.ok){delete ensureOffice(s,p).projectChoice;G.ensureProjectMarketPreview(s);}
 return r;
}
export function cancelOfficeProjectChoice(s,p){
 if(!offIceActiveChoice(s,p))return bad('office-turn');
 delete ensureOffice(s,p).projectChoice;G.ensureProjectMarketPreview(s);return {ok:true};
}
function offIceActiveChoice(s,p){return G.canUseFreeAction(s,p)&&s.players[p]?.office?.projectChoice?.key===G.currentDeliveryKey(s,p);}
export function officeTransitTargets(s,p,workerId,level){
 if(![1,2].includes(level)||!ready(s,p,'dispatch',level))return [];
 const w=G.availableWorkers(s,p).find(w=>w.id===workerId);if(!w)return [];
 const max=level===1?1:3,dist=new Map([[w.districtId,0]]),q=[w.districtId];
 for(let i=0;i<q.length;i++){
  const id=q[i],n=dist.get(id);if(n>=max)continue;
  for(const next of G.districtNeighbors(id))if(!dist.has(next)&&G.districtById(next)?.passable!==false){dist.set(next,n+1);q.push(next);}
 }
 return [...dist].filter(([,n])=>n>0).map(([districtId,distance])=>({districtId,distance,name:G.districtById(districtId).name})).sort((a,b)=>a.distance-b.distance||a.name.localeCompare(b.name));
}
export function officeTransit(s,p,workerId,target,level){
 if(!officeTransitTargets(s,p,workerId,level).some(d=>d.districtId===target))return bad('office-transit');
 const cost=level===2?1:0,player=s.players[p];if(player.capital<cost)return bad('capital');
 const worker=G.availableWorkers(s,p).find(w=>w.id===workerId);
 const from=worker.districtId;
 if(!spendOfficeLeader(s,p,'dispatch',level))return bad('office-leader-unavailable');
 player.capital-=cost;worker.districtId=target;
 if(s.e614WorkerPositions)delete s.e614WorkerPositions[workerId];
 G.logEvent(s,player.name+': диспетчерская перевозит представителя #'+worker.number+' из '+G.districtById(from).name+' в '+G.districtById(target).name+' за $'+cost+'; основное действие сохранено.','accent');
 return {ok:true,from,to:target,cost};
}
function prepareBuildDraft(s,p,workerId,first=null){
 if(!ready(s,p,'architecture',3)||s.activationMainActionUsed)return null;
 const draft=structuredClone(s);
 if(!G.selectWorker(draft,p,workerId).ok||!G.canTakeMainAction(draft,p))return null;
 const initialRange=G.workerReachableDistricts(draft,p,workerId);
 if(first){
  const firstResult=G.beginConstruction(draft,p,first.projectId,first.districtId,{plotSlot:first.plotSlot,useBureauContract:first.useBureauContract===true});
  if(!firstResult.ok)return null;
  // A single representative is used once across this atomic two-site action.
  // Restore ONLY its action availability inside the staged copy; no effects
  // (payment, site occupancy, project removal, movement) are rolled back.
  const worker=G.playerWorkers(draft,p).find(w=>w.id===workerId);
  worker.used=false;draft.players[p].workersLeft=G.availableWorkers(draft,p).length;
  draft.activationMainActionUsed=false;draft.activeWorkerId=workerId;
 }
 return {draft,initialRange};
}
export function officeBuildOptions(s,p,workerId,first=null){
 const setup=prepareBuildDraft(s,p,workerId,first);if(!setup)return [];
 const {draft,initialRange}=setup;
 const ids=[...new Set([...draft.players[p].portfolio,...G.STANDARD_PROJECTS.map(p=>p.id)])];
 const districts=G.workerReachableDistricts(draft,p,workerId).filter(id=>initialRange.includes(id));
 const options=[];
 for(const projectId of ids)for(const districtId of districts){
  for(const plotSlot of E614_ORDINALS[districtId]||[]){
   const check=G.constructionEligibility(draft,p,projectId,districtId,{plotSlot,useBureauContract:false});
   const discounted=G.constructionEligibility(draft,p,projectId,districtId,{plotSlot,useBureauContract:true});
   const variants=[{check,useBureauContract:false},...(discounted.bureauDiscount>0?[{check:discounted,useBureauContract:true}]:[])];
   for(const v of variants)if(v.check.ok)options.push({projectId,districtId,plotSlot,useBureauContract:v.useBureauContract,cost:v.check.cost,label:G.projectById(projectId).name+' · '+G.districtById(districtId).name+' #'+plotSlot+' · $'+v.check.cost+(v.useBureauContract?' · контракт':'')});
  }
 }
 return options;
}
export function officeDoubleConstruction(s,p,workerId,first,second){
 if(!first||!second||!ready(s,p,'architecture',3)||s.activationMainActionUsed)return bad('office-action');
 const setup=prepareBuildDraft(s,p,workerId,first);
 if(!setup||!setup.initialRange.includes(second.districtId))return bad('first-construction');
 const d=setup.draft;
 const r=G.beginConstruction(d,p,second.projectId,second.districtId,{plotSlot:second.plotSlot,useBureauContract:second.useBureauContract===true});
 if(!r.ok)return {ok:false,reason:r.reasons?.join(' ')||r.reason||'second-construction'};
 if(!spendOfficeLeader(d,p,'architecture',3))return bad('office-leader-unavailable');
 G.logEvent(d,d.players[p].name+': руководитель согласовал две стройки одним действием представителя.','accent');
 Object.assign(s,d);
 return {ok:true,construction:r.construction};
}
export function officeInvestor(s,p){
 if(!ready(s,p,'finance',1)||!spendOfficeLeader(s,p,'finance',1))return bad('office-leader-unavailable');
 s.players[p].capital+=OFFICE_INVESTOR_AMOUNT;G.logEvent(s,s.players[p].name+': финансовый отдел привлёк частного инвестора · +$'+OFFICE_INVESTOR_AMOUNT+'.','good');return {ok:true,capital:OFFICE_INVESTOR_AMOUNT};
}
export function officePublicRelations(s,p){
 if(!ready(s,p,'secretariat',1)||!spendOfficeLeader(s,p,'secretariat',1))return bad('office-leader-unavailable');
 const influence=G.moveInfluence(s,p,1);G.logEvent(s,s.players[p].name+': секретариат укрепляет общественные связи · +1 Influence.','good');return {ok:true,influence};
}
export function officeActionAvailable(s,p,deptId,level){
 if(!ready(s,p,deptId,level))return false;
 if(deptId==='commerce'&&level===2)return G.officePartnerContractOptions(s,p).length>0;
 if(deptId==='commerce')return G.commerceDeliveryReady(s,p,level)&&G.completedPinkProducers(s).some(c=>G.pinkInventory(c).length>0)&&(level===3?G.commerceExportTargets(s,p).length>0:s.constructions.some(c=>c.status==='complete'&&G.goodsBuyerCapacity(c.projectId)>0));
 if(deptId==='finance'&&level>1)return G.officeResearchOptions(s,p,level).length>0;
 if(deptId==='secretariat'&&level===2)return G.officeGoalReportOptions(s,p).length>0;
 if(deptId==='secretariat'&&level===3)return G.officeGoalClaimOptions(s,p).length>0;
 return true;
}
