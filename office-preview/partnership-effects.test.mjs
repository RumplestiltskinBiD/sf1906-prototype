import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js';
import {ensurePartnershipMarket,openPartnerIds} from './partnership-market.mjs';
import {E614_LAYOUT_ID} from './physical-playtest-e614-state.js';
const fresh=()=>{
 const s=G.createInitialState({rng:()=>.31,boundedDistrictRisks:true,physicalLayout:E614_LAYOUT_ID});
 Object.assign(s,{phase:'development',view:'city',developmentPlayer:0,developmentComplete:false,activationMainActionUsed:false,developmentSlotsUsed:[0,0,0],newsCurrentIds:[],newsF04Notices:null,newsH01Incident:null,newsH02Incident:null,newsC01Incident:null,newsF02Incident:null,newsF03Incident:null});
 s.players.forEach(p=>{p.capital=50;p.workersLeft=3;p.workers.forEach(w=>{w.used=false;w.jailed=false;w.districtId='financial';});});
 s.activeWorkerId=s.players[0].workers[0].id;s.partnershipMarket.rows={ferry:['T01','T02','T04'],rail:['T03','T05','T06']};
 return s;
};
function ready(s,p,district){
 s.developmentPlayer=p;s.activationMainActionUsed=false;s.developmentComplete=false;if(s.__readyRound!==s.round){s.__readyRound=s.round;s.developmentSlotsUsed=[0,0,0];}else s.developmentSlotsUsed[p]=(s.developmentSlotsUsed[p]||0)+1;
 const player=s.players[p];player.workers.forEach(w=>{w.used=false;w.districtId=district;});player.workersLeft=3;s.activeWorkerId=player.workers[0].id;
}
function con(s,id,projectId,districtId,playerId=0,status='complete',inventory=[]){
 const c={id,projectId,districtId,playerId,status,materialsDelivered:[...G.projectById(projectId).materials],warehouseInventory:inventory,startedRound:s.round,completedRound:status==='complete'?s.round:null};
 s.constructions.push(c);return c;
}
function deal(s,id,mode='oneOff',p=0,allocation=null){ready(s,p,id==='T01'||id==='T02'||id==='T04'?'financial':'soma');return G.claimPartnerContract(s,p,id,mode,allocation);}
function trip(s,kind,id,cargo,from='broadway',route=['northbeach','marina'],haul='standard',p=0){
 return {playerId:p,haulerId:haul,source:{kind:'node',id:from},cargo,route,drops:[{kind,id,materials:cargo,routeIndex:route.length-1}]};
}
test('T01 fills only free maritime slots, full-three bonus; no railway or duplicate terminal use',()=>{
 const s=fresh();s.logisticsSupply.broadway=[];s.logisticsSupply.pacificmail=['Steel','Steel','Masonry'];
 const before=s.players[0].capital;
 assert.equal(G.claimPartnerContract(s,0,'T01','oneOff',{southernpacific:1}).ok,false);
 assert.equal(s.activationMainActionUsed,false);
 assert.equal(G.claimPartnerContract(s,0,'T01','oneOff',{broadway:2,pacificmail:1}).ok,true);
 assert.equal(s.players[0].capital,before+4);assert.deepEqual(s.logisticsSupply.broadway,['Lumber','Lumber']);
 assert.equal(s.activationMainActionUsed,true);assert.equal(G.partnerOccupied(s,'ferry').playerId,0);
 ready(s,1,'financial');assert.equal(G.claimPartnerContract(s,1,'T02','oneOff').reason,'terminal-used');
 assert.equal(s.players[1].workersLeft,3);assert.equal(openPartnerIds(s,'ferry').includes('T01'),false);
});
test('T01 permanent needs own industrial building and allows partial no-money quick action only once/year',()=>{
 const s=fresh();s.logisticsSupply.broadway=['Lumber','Steel'];
 con(s,'R','brickworks','soma',1);
 assert.equal(G.claimPartnerContract(s,0,'T01','permanent').reason,'requirement');
 con(s,'I','foundry','soma');
 assert.equal(G.claimPartnerContract(s,0,'T01','permanent').ok,true);const before=s.players[0].capital;
 assert.equal(G.usePartnerWood(s,0,{broadway:1}).ok,true);assert.equal(s.players[0].capital,before);
 assert.equal(G.usePartnerWood(s,0,{pacificmail:1}).ok,false);assert.equal(G.partnerAnnualUsed(s,0,'T01'),true);
 assert.equal(s.players[0].office.cards.some(c=>c.id==='partner:T01'),true);
});
test('T03 independent one-off with permanent, loan persists and is one per game; investor bonus removed on replacement',()=>{
 const s=fresh();con(s,'I','foundry','soma');con(s,'H','cottages','sunset');
 assert.equal(deal(s,'T01','permanent').ok,true);const income=G.roundIncome(s,0),money=s.players[0].capital;
 assert.equal(deal(s,'T03','oneOff').ok,true);assert.equal(G.permanentPartner(s,0).id,'T01');assert.equal(s.players[0].capital,money+8);assert.equal(G.roundIncome(s,0),income-1);
 s.round=2;ensurePartnershipMarket(s);s.partnershipMarket.rows.rail=['T03','T06'];assert.equal(deal(s,'T03','permanent').reason,'finance-used');assert.equal(deal(s,'T06','permanent').ok,true);assert.equal(G.partnerIncomePenalty(s,0),1);
 const a=fresh();con(a,'C1','foundry','soma');con(a,'C2','cottages','sunset');const base=G.roundIncome(a,0);
 assert.equal(deal(a,'T03','permanent').ok,true);assert.equal(G.roundIncome(a,0),base+3);
 assert.equal(deal(a,'T01','permanent').reason,'permanent-used');
 a.round=2;ensurePartnershipMarket(a);a.partnershipMarket.rows.ferry=['T01','T02'];assert.equal(deal(a,'T01','permanent').ok,true);assert.equal(G.roundIncome(a,0),base);
});
test('T02 one-off export pays ordinary delivery cost, removes steel, and does not place Gas House Cove',()=>{
 const s=fresh();s.logisticsSupply.broadway=['Steel','Steel'];assert.equal(deal(s,'T02').ok,true);
 const plan=trip(s,'partner-export:marina','oops',['Steel']); // forged kind/id is rejected atomically
 assert.equal(G.validateDeliveryPlan(s,plan).ok,false);
 const t=trip(s,'partner-export','partner-export:marina',['Steel','Steel']);const cost=G.deliveryPlanCost(s,t).total;const before=s.players[0].capital;
 assert.equal(G.executeDelivery(s,t).ok,true);assert.equal(s.players[0].capital,before+16-cost);assert.deepEqual(s.logisticsSupply.broadway,[]);
 assert.equal(s.partnershipMarket.gasHouseCove,false);assert.equal(G.partnerOneOffs(s,0).length,0);
});
test('T02 permanent pier persists, export limited once yearly and no other player gains access',()=>{
 const s=fresh();con(s,'I','foundry','soma');s.logisticsSupply.broadway=['Steel','Steel'];assert.equal(deal(s,'T02','permanent').ok,true);assert.equal(s.partnershipMarket.gasHouseCove,true);
 const t=trip(s,'partner-export','partner-export:marina',['Steel']);const before=s.players[0].capital,cost=G.deliveryPlanCost(s,t).total;
 assert.equal(G.executeDelivery(s,t).ok,true);assert.equal(s.players[0].capital,before+7-cost);
 ready(s,0,'financial');assert.equal(G.validateDeliveryPlan(s,t).ok,false);
 ready(s,1,'financial');assert.equal(G.validateDeliveryPlan(s,{...t,playerId:1}).ok,false);
 s.round=2;ensurePartnershipMarket(s);s.partnershipMarket.rows.rail=['T06','T03'];assert.equal(deal(s,'T06','permanent').ok,true);assert.equal(s.partnershipMarket.gasHouseCove,true);assert.equal(G.partnerDeliveryTargets(s,0).some(t=>t.kind==='partner-export'),false);
});
test('T04 completed buildings of all players count; one marker shared globally with no second payout',()=>{
 const s=fresh();for(let i=0;i<4;i++)con(s,'I'+i,'cottages','soma',i%3);
 s.partnershipMarket.rows.ferry=['T04','T01'];s.logisticsSupply.pacificmail=['Lumber','Lumber'];assert.equal(deal(s,'T04','permanent').ok,true);
 const t=trip(s,'partner-grid','partner-grid:soma',['Lumber'],'pacificmail',['soma']);const before=s.players[0].capital,cost=G.deliveryPlanCost(s,t).total;
 assert.equal(G.executeDelivery(s,t).ok,true);assert.equal(s.players[0].capital,before+8-cost);assert.equal(s.partnershipMarket.electrifiedDistricts.soma.playerId,0);
 s.round=2;ensurePartnershipMarket(s);ready(s,0,'soma');assert.equal(G.validateDeliveryPlan(s,t).ok,false);
});
test('T05 one-off stays pending across years, rewards only selected later completion; passing a small project preserves it',()=>{
 const s=fresh();s.partnershipMarket.rows.rail=['T05','T03'];const old=con(s,'old','std_fire','soma');assert.equal(deal(s,'T05').ok,true);assert.equal(G.currentPartnerCompletion(s),null);
 const a=con(s,'A','std_clinic','soma',0,'under-construction');assert.equal(G.completeConstruction(s,a).ok,true);assert.equal(G.currentPartnerCompletion(s).steel,1);
 assert.equal(G.choosePartnerCompletion(s,0,a.id,false).ok,true);assert.equal(G.partnerOneOffs(s,0).length,1);
 s.round=2;ensurePartnershipMarket(s);ready(s,0,'soma');assert.equal(G.partnerOneOffs(s,0).length,1);
 const b=con(s,'B','factory','soma',0,'under-construction');assert.equal(G.completeConstruction(s,b).ok,true);const award=G.currentPartnerCompletion(s);assert.equal(award.steel,2);
 const before=s.players[0].capital,vp=s.players[0].prestige;assert.equal(G.choosePartnerCompletion(s,0,b.id,true).ok,true);assert.equal(s.players[0].capital,before+3);assert.equal(s.players[0].prestige,vp+1);assert.equal(G.choosePartnerCompletion(s,0,b.id,true).ok,false);
});
test('T06 special carrier allows 5 simultaneously but not a second use, no staging bypass',()=>{
 const s=fresh();s.partnershipMarket.rows.rail=['T06','T03'];assert.equal(deal(s,'T06','permanent').ok,true);
 s.logisticsSupply.southernpacific=['Lumber','Lumber','Masonry','Masonry','Steel'];
 const wh=con(s,'W','warehouse','mission');const t=trip(s,'warehouse','W',['Lumber','Lumber','Masonry','Masonry','Steel'],'southernpacific',['soma','mission']);
 assert.equal(G.validateDeliveryPlan(s,t).reason,'capacity');
 const special={...t,haulerId:'partner-wells-annual'};assert.equal(G.deliveryPlanCost(s,special).haulerCost,2);
 assert.equal(G.executeDelivery(s,special).ok,true);assert.equal(wh.warehouseInventory.length,5);ready(s,0,'soma');assert.equal(G.deliveryHauler(s,'partner-wells-annual',0),null);
 assert.equal(G.availableDeliveryHaulers(s,0).length,1);
});
test('T04 one-off uses fixed $6 for any eligible district and pending logistics expires at new year',()=>{
 const s=fresh();for(let i=0;i<5;i++)con(s,'I'+i,'cottages','soma',i%3);
 s.partnershipMarket.rows.ferry=['T04','T01'];s.logisticsSupply.pacificmail=['Lumber'];assert.equal(deal(s,'T04','oneOff').ok,true);
 const t=trip(s,'partner-grid','partner-grid:soma',['Lumber'],'pacificmail',['soma']);const before=s.players[0].capital,cost=G.deliveryPlanCost(s,t).total;
 assert.equal(G.executeDelivery(s,t).ok,true);assert.equal(s.players[0].capital,before+6-cost);
 const a=fresh();assert.equal(deal(a,'T02').ok,true);a.round++;ensurePartnershipMarket(a);
 assert.equal(G.partnerOneOffs(a,0).length,0);
});
test('T05 permanent chooses once per year, no reward from rivals, preserves pending one-off on replacement',()=>{
 const s=fresh();con(s,'I','foundry','soma');s.partnershipMarket.rows.rail=['T05','T03'];assert.equal(deal(s,'T05','permanent').ok,true);
 const a=con(s,'A','std_clinic','soma',0,'under-construction');assert.equal(G.completeConstruction(s,a).ok,true);
 assert.equal(G.currentPartnerCompletion(s).money,1);assert.equal(G.choosePartnerCompletion(s,0,a.id,true).ok,true);
 const b=con(s,'B','std_fire','soma',0,'under-construction');assert.equal(G.completeConstruction(s,b).ok,true);assert.equal(G.currentPartnerCompletion(s),null);
 s.round=2;ensurePartnershipMarket(s);ready(s,0,'soma');const c=con(s,'C','std_clinic','soma',0,'under-construction');assert.equal(G.completeConstruction(s,c).ok,true);assert.equal(G.currentPartnerCompletion(s).money,1);
});
test('invalid export provenance, multiple exports or four-plus staged cubes do not mutate stock or pay reward',()=>{
 const s=fresh();s.logisticsSupply.broadway=['Steel','Steel'];assert.equal(deal(s,'T02').ok,true);
 const x=trip(s,'partner-export','partner-export:marina',['Steel','Steel']);x.drops=[{...x.drops[0],materials:['Steel']},{...x.drops[0],materials:['Steel']}];
 const before=structuredClone(s);assert.equal(G.executeDelivery(s,x).ok,false);assert.deepEqual(s,before);
 const a=fresh();a.partnershipMarket.rows.rail=['T06','T03'];assert.equal(deal(a,'T06').ok,true);
 const c=con(a,'C','distillery','soma',0,'under-construction');c.materialsDelivered=[];
 a.logisticsSupply.southernpacific=['Lumber','Lumber','Masonry','Steel'];
 const t=trip(a,'construction',c.id,['Lumber','Lumber','Masonry','Steel'],'southernpacific',['soma'],'partner-wells-one');
 const copy=structuredClone(a);assert.equal(G.executeDelivery(a,t).reason,'target-capacity');assert.deepEqual(a,copy);
});

test('T07 permanent: each own completion combines net land delta before clamp, no opponent payoff, no annual limit',()=>{
 const s=fresh();s.partnershipMarket.rows.ferry=['T07','T01'];
 assert.equal(G.claimPartnerContract(s,0,'T07','permanent').ok,true);
 const capital=s.players[0].capital;
 G.setLandValue(s,'soma',2);
 const a=con(s,'land-a','tenement','soma',0,'under-construction');
 assert.equal(G.completeConstruction(s,a).ok,true);assert.equal(s.districts.soma.landValue,3);assert.equal(s.players[0].capital,capital+1);
 const b=con(s,'land-b','std_clinic','soma',0,'under-construction');
 assert.equal(G.completeConstruction(s,b).ok,true);assert.equal(s.districts.soma.landValue,5);assert.equal(s.players[0].capital,capital+3);
 const rival=con(s,'land-rival','std_fire','soma',1,'under-construction');
 assert.equal(G.completeConstruction(s,rival).ok,true);assert.equal(s.districts.soma.landValue,6);assert.equal(s.players[0].capital,capital+3);
 const c=con(s,'land-cap','tenement','soma',0,'under-construction');
 assert.equal(G.completeConstruction(s,c).ok,true);assert.equal(s.districts.soma.landValue,6);assert.equal(s.players[0].capital,capital+3);
 G.setLandValue(s,'mission',0);
 const d=con(s,'land-industry','brickworks','mission',0,'under-construction');
 assert.equal(G.completeConstruction(s,d).ok,true);assert.equal(s.districts.mission.landValue,0);assert.equal(s.players[0].capital,capital+3);
 assert.equal(s.partnershipMarket.history.filter(h=>h.kind==='land-completion').length,4);
 assert.equal(G.partnerAnnualUsed(s,0,'T07'),false);
});
test('T07 one-off survives yearly refresh and saved state, pays actual net steps only for next own completion',()=>{
 const s=fresh();s.partnershipMarket.rows.ferry=['T07','T01'];
 assert.equal(G.claimPartnerContract(s,0,'T07','oneOff').ok,true);
 s.round=2;ensurePartnershipMarket(s);
 const a=JSON.parse(JSON.stringify(s)),cash=a.players[0].capital;
 G.setLandValue(a,'mission',4);
 const c=con(a,'land-c','std_clinic','mission',0,'under-construction');
 assert.equal(G.completeConstruction(a,c).ok,true);assert.equal(a.districts.mission.landValue,6);assert.equal(a.players[0].capital,cash+6);assert.equal(G.partnerOneOffs(a,0).length,0);
 G.setLandValue(a,'mission',0);
 const d=con(a,'land-after','tenement','mission',0,'under-construction');
 assert.equal(G.completeConstruction(a,d).ok,true);assert.equal(a.districts.mission.landValue,0);assert.equal(a.players[0].capital,cash+6);
});
test('T07 one-off consumes on zero-growth next own completion and prevents duplicate payout',()=>{
 const s=fresh();s.partnershipMarket.rows.ferry=['T07','T01'];
 assert.equal(G.claimPartnerContract(s,0,'T07','oneOff').ok,true);
 G.setLandValue(s,'soma',2);const cash=s.players[0].capital;
 const a=con(s,'land-zero','brickworks','soma',0,'under-construction');
 assert.equal(G.completeConstruction(s,a).ok,true);assert.equal(s.districts.soma.landValue,2);assert.equal(s.players[0].capital,cash);assert.equal(G.partnerOneOffs(s,0).length,0);
 assert.equal(G.completeConstruction(s,a).ok,false);assert.equal(s.players[0].capital,cash);
});

test('T08 arrives in unguarded open port; guard built after arrival does not erase private cargo or bypass suspicion',()=>{
 const s=fresh();s.partnershipMarket.rows.ferry=['T08','T01'];con(s,'guard','std_police','soma',1);
 const ports=G.ravenAvailablePorts(s);assert.ok(!ports.some(p=>p.districtId==='soma'));assert.ok(ports.some(p=>p.id==='broadway'));
 const before=structuredClone(s);
 assert.equal(G.claimPartnerContract(s,0,'T08','oneOff',{portId:'pacificmail'}).reason,'raven-port');assert.deepEqual(s,before);
 assert.equal(G.claimPartnerContract(s,0,'T08','oneOff',{portId:'broadway'}).ok,true);
 const cargo=G.ravenCargo(s,0);assert.equal(cargo.stock,2);assert.equal(cargo.districtId,'northbeach');
 con(s,'laterguard','std_police','northbeach',2);
 const buyer=con(s,'buyer','gambling_club','northbeach',0);
 const src={kind:'contraband',id:'raven:0'};
 assert.equal(G.deliverySourceInfo(s,1,src),null);assert.equal(G.deliverySourceInfo(s,0,src).inventory.length,2);
 const plan={playerId:0,haulerId:'standard',source:src,cargo:['Contraband'],route:['northbeach'],drops:[{kind:'contraband-sale',id:buyer.id,materials:['Contraband'],routeIndex:0}]};
 const cash=s.players[0].capital,cost=G.deliveryPlanCost(s,plan).total;
 assert.equal(G.executeDelivery(s,plan).ok,true);assert.equal(s.players[0].capital,cash+8-cost);assert.equal(G.suspicionLevel(s,0),1);
 assert.equal(G.ravenCargo(s,0).stock,1);assert.equal(G.partnerOneOffs(s,0).length,1);
 assert.equal(G.executeDelivery(s,plan).ok,false);
 s.__readyRound=s.round;ready(s,0,'financial');assert.equal(G.executeDelivery(s,plan).ok,true);assert.equal(G.ravenCargo(s,0).stock,0);assert.equal(G.suspicionLevel(s,0),2);
 assert.equal(G.partnerOneOffs(s,0).length,0);
});
test('T08 permanent one arrival a year, port reselected, old stock leaves and all protected ports skip',()=>{
 const s=fresh();s.partnershipMarket.rows.ferry=['T08','T01'];
 assert.equal(G.claimPartnerContract(s,0,'T08','permanent',{portId:'broadway'}).ok,true);
 assert.equal(G.ravenCargo(s,0).stock,1);assert.equal(G.ravenArrivalPending(s,0),false);
 assert.equal(G.useRavenArrival(s,0,'pacificmail').ok,false);
 s.round=2;ensurePartnershipMarket(s);ready(s,0,'financial');
 assert.equal(G.ravenCargo(s,0),null);assert.equal(G.ravenArrivalPending(s,0),true);
 assert.equal(G.useRavenArrival(s,0,'pacificmail').ok,true);assert.equal(G.ravenCargo(s,0).portId,'pacificmail');assert.equal(G.ravenCargo(s,0).stock,1);assert.equal(G.useRavenArrival(s,0,'broadway').ok,false);
 const loaded=JSON.parse(JSON.stringify(s));assert.deepEqual(G.ravenCargo(loaded,0),G.ravenCargo(s,0));
 loaded.round=3;ensurePartnershipMarket(loaded);ready(loaded,0,'financial');
 for(const d of new Set(G.LOGISTICS_NODES.filter(n=>n.kind.includes('port')).map(n=>n.districtId)))con(loaded,'guard-'+d,'std_police',d,1);
 assert.equal(G.ravenAvailablePorts(loaded).length,0);
 assert.equal(G.useRavenArrival(loaded,0,null).ok,true);assert.equal(G.ravenArrivalPending(loaded,0),false);assert.equal(G.ravenCargo(loaded,0),null);
});
test('T08 one-off cargo expires on year transition, other players cannot use or duplicate it',()=>{
 const s=fresh();s.partnershipMarket.rows.ferry=['T08','T01'];assert.equal(G.claimPartnerContract(s,0,'T08','oneOff',{portId:'broadway'}).ok,true);
 s.round=2;ensurePartnershipMarket(s);assert.equal(G.ravenCargo(s,0),null);assert.equal(G.partnerOneOffs(s,0).length,0);
 assert.equal(G.deliverySourceInfo(s,0,{kind:'contraband',id:'raven:0'}),null);
});

test('T09 one-off exchanges two actual public pairs atomically, no private or extra resources, $1 once',()=>{
 const s=fresh();s.partnershipMarket.rows.rail=['T09','T03'];ready(s,0,'soma');
 s.logisticsSupply.chinabasin=['Lumber','Masonry'];s.logisticsSupply.pacificmail=['Steel','Steel'];s.logisticsSupply.broadway=['Steel'];s.logisticsSupply.southernpacific=[];s.logisticsSupply.unioniron=[];
 const before=structuredClone(s);
 assert.equal(G.claimPartnerContract(s,0,'T09','oneOff',{swaps:[{nodeId:'broadway',basinType:'Lumber',otherType:'Steel'}]}).ok,false);
 assert.deepEqual(s,before);
 const legs=[{nodeId:'pacificmail',basinType:'Lumber',otherType:'Steel'},{nodeId:'pacificmail',basinType:'Masonry',otherType:'Steel'}];
 assert.equal(G.claimPartnerContract(s,0,'T09','oneOff',{swaps:[...legs,legs[0]]}).ok,false);assert.deepEqual(s,before);
 assert.equal(G.claimPartnerContract(s,0,'T09','oneOff',{swaps:legs}).ok,true);
 assert.deepEqual(s.logisticsSupply.chinabasin,['Steel','Steel']);assert.deepEqual(s.logisticsSupply.pacificmail,['Lumber','Masonry']);
 assert.equal(s.players[0].capital,before.players[0].capital-1);assert.equal(s.activationMainActionUsed,true);assert.equal(G.partnerOneOffs(s,0).length,0);
 assert.deepEqual(G.deliverySourceInfo(s,1,{kind:'node',id:'chinabasin'}).inventory,['Steel','Steel']);
 assert.equal(G.partnerOccupied(s,'rail').playerId,0);
});
test('T09 permanent starts next year before any player acts, owner may differ from first player; can skip for free',()=>{
 const s=fresh();s.partnershipMarket.rows.rail=['T09','T03'];ready(s,0,'soma');
 assert.equal(G.claimPartnerContract(s,0,'T09','permanent').ok,true);assert.equal(G.currentBasinExchange(s),null);
 s.round=2;ensurePartnershipMarket(s);ready(s,1,'financial');s.developmentSlotsUsed=[0,0,0];s.lastDeliveryKey=null;
 s.logisticsSupply.chinabasin=['Lumber'];s.logisticsSupply.southernpacific=['Steel'];
 assert.deepEqual(G.currentBasinExchange(s),{playerId:0,cardId:'T09',round:2});
 assert.equal(G.canUseFreeAction(s,1),false);assert.equal(G.canTakeMainAction(s,1),false);
 const cash=s.players[0].capital;const swaps=[{nodeId:'southernpacific',basinType:'Lumber',otherType:'Steel'}];
 assert.equal(G.useBasinExchange(s,1,swaps).ok,false);
 assert.equal(G.useBasinExchange(s,0,swaps).ok,true);assert.equal(s.players[0].capital,cash-1);
 assert.deepEqual(s.logisticsSupply.chinabasin,['Steel']);assert.equal(G.currentBasinExchange(s),null);assert.equal(G.useBasinExchange(s,0,swaps).ok,false);
 assert.equal(G.canUseFreeAction(s,1),true);assert.equal(s.activationMainActionUsed,false);
 const loaded=JSON.parse(JSON.stringify(s));assert.equal(G.currentBasinExchange(loaded),null);
 loaded.round=3;ensurePartnershipMarket(loaded);ready(loaded,1,'financial');loaded.developmentSlotsUsed=[0,0,0];
 assert.equal(G.currentBasinExchange(loaded).playerId,0);assert.equal(G.useBasinExchange(loaded,0,[]).ok,true);assert.equal(loaded.players[0].capital,cash-1);
});
test('T09 excludes a port closed by fire, rejects empty/no money/identical or unavailable stock without mutation',()=>{
 const s=fresh();s.partnershipMarket.rows.rail=['T09','T03'];ready(s,0,'soma');
 s.newsCurrentIds=['F03'];s.newsF03Incident={round:s.round,portId:'pacificmail'};s.logisticsSupply.chinabasin=['Lumber'];s.logisticsSupply.pacificmail=['Steel'];s.logisticsSupply.southernpacific=['Steel'];s.logisticsSupply.unioniron=['Lumber'];
 assert.ok(!G.basinAvailableSwaps(s).some(x=>x.nodeId==='pacificmail'));assert.ok(G.basinAvailableSwaps(s).some(x=>x.nodeId==='southernpacific'));
 const before=structuredClone(s);
 for(const swaps of [[],[{nodeId:'pacificmail',basinType:'Lumber',otherType:'Steel'}],[{nodeId:'unioniron',basinType:'Lumber',otherType:'Lumber'}],[{nodeId:'southernpacific',basinType:'Masonry',otherType:'Steel'}]])assert.equal(G.claimPartnerContract(s,0,'T09','oneOff',{swaps}).ok,false);
 assert.deepEqual(s,before);
 s.players[0].capital=0;
 assert.equal(G.claimPartnerContract(s,0,'T09','oneOff',{swaps:[{nodeId:'southernpacific',basinType:'Lumber',otherType:'Steel'}]}).reason,'capital');
});

test('T10 paid cold storage shares capacity, refuses rival goods, pays on actual sale only, then spoils after replacement',()=>{
 const s=fresh();s.partnershipMarket.rows.rail=['T10','T03'];ready(s,0,'soma');
 assert.equal(G.claimPartnerContract(s,0,'T10','permanent').reason,'requirement');
 const w=con(s,'ice-w','std_warehouse','mission',0,'complete',['Lumber']);
 const a=con(s,'ice-a','brewery','soma');a.beerStock=2;
 const b=con(s,'ice-b','brewery','soma',1);b.beerStock=2;
 const pub=con(s,'ice-pub','pub','mission',1);
 const cash=s.players[0].capital;assert.equal(G.claimPartnerContract(s,0,'T10','permanent').ok,true);assert.equal(s.players[0].capital,cash-1);
 const cargo=[G.BEER_CARGO,G.BEER_CARGO];
 const plan={playerId:0,haulerId:'standard',source:{kind:'goods',id:a.id},cargo,route:['soma','mission'],drops:[{kind:'warehouse',id:w.id,routeIndex:1,materials:cargo,goodsSourceIds:[a.id,a.id]}]};
 const rival=structuredClone(plan);rival.source.id=b.id;rival.drops[0].goodsSourceIds=[b.id,b.id];
 assert.equal(G.validateDeliveryPlan(s,rival).reason,'cold-storage-owner');
 const before=s.players[0].capital,cost=G.deliveryPlanCost(s,plan).total;
 assert.equal(G.executeDelivery(s,plan).ok,true);assert.equal(a.beerStock,0);assert.deepEqual(w.warehouseInventory,['Lumber',...cargo]);assert.equal(s.players[0].capital,before-cost);
 G.settleColdStorageSpoilage(s);assert.equal(w.warehouseInventory.length,3);
 s.round=2;ensurePartnershipMarket(s);s.partnershipMarket.rows.rail=['T06','T03'];assert.equal(deal(s,'T06','permanent').ok,true);assert.equal(G.coldStorageActive(s,0),false);
 const sale={playerId:0,haulerId:'standard',source:{kind:'warehouse',id:w.id},cargo:[G.BEER_CARGO],route:['mission'],drops:[{kind:'goods-sale',id:pub.id,routeIndex:0,materials:[G.BEER_CARGO],goodsSourceIds:[w.id]}]};
 const c=s.players[0].capital,r=s.players[1].capital;assert.equal(G.executeDelivery(s,sale).ok,true);assert.equal(s.players[0].capital,c+3);assert.equal(s.players[1].capital,r+1);
 G.settleColdStorageSpoilage(s);assert.deepEqual(w.warehouseInventory,['Lumber']);assert.equal(b.beerStock,2);
});
test('T10 one-off costs $1, tops up exactly one chosen own producer anywhere, no pending deal',()=>{
 const s=fresh();s.partnershipMarket.rows.rail=['T10','T03'];ready(s,0,'soma');
 const a=con(s,'ice-a','brewery','marina');a.beerStock=1;
 const b=con(s,'ice-b','brewery','soma',1);b.beerStock=0;
 const c=con(s,'ice-c','fishery','soma');c.fishStock=0;c.contrabandStock=0;
 const full=con(s,'ice-full','brewery','soma');full.beerStock=2;
 s.players[0].capital=0;
 assert.equal(G.claimPartnerContract(s,0,'T10','oneOff',{producerId:a.id}).reason,'capital');s.players[0].capital=10;
 for(const id of [b.id,full.id,'invalid'])assert.equal(G.claimPartnerContract(s,0,'T10','oneOff',{producerId:id}).reason,'ice-producer');
 const stockBefore=JSON.stringify(s.logisticsSupply);
 assert.equal(G.claimPartnerContract(s,0,'T10','oneOff',{producerId:c.id}).ok,true);assert.equal(s.players[0].capital,9);
 assert.equal(a.beerStock,1);assert.equal(b.beerStock,0);assert.equal(c.fishStock,2);assert.equal(c.contrabandStock,0);assert.equal(JSON.stringify(s.logisticsSupply),stockBefore);
 assert.equal(G.coldStorageActive(s,0),false);assert.equal(G.partnerOneOffs(s,0).length,0);
 assert.equal(G.claimPartnerContract(s,0,'T10','oneOff',{producerId:a.id}).ok,false);
 assert.equal(JSON.parse(JSON.stringify(s)).constructions.find(x=>x.id===c.id).fishStock,2);
});
test('T10 refills bakery to selected 2 or 4, never skips output or existing spoilage penalty',()=>{
 for(const qty of [2,4]){
  const s=fresh();s.partnershipMarket.rows.rail=['T10','T03'];ready(s,0,'soma');
  const a=con(s,'bakery','steam_bakery','sunset');a.breadProductionRound=s.round;a.breadProductionQuantity=qty;a.breadStock=0;
  assert.equal(G.claimPartnerContract(s,0,'T10','oneOff',{producerId:a.id}).ok,true);
  assert.equal(a.breadStock,qty);assert.equal(a.breadProductionQuantity,qty);
  assert.equal(G.settleBreadSpoilage(s).spoiled,qty);assert.equal(s.players[0].breadIncomePenalty,qty);
 }
});
test('T10 permanent storage rescues bakery products from spoilage with actual shared-capacity freight',()=>{
 const s=fresh();s.partnershipMarket.rows.rail=['T10','T03'];ready(s,0,'soma');
 const w=con(s,'W','std_warehouse','soma',0,'complete',['Steel']);
 const a=con(s,'B','steam_bakery','soma');a.breadProductionRound=s.round;a.breadProductionQuantity=4;a.breadStock=4;
 assert.equal(G.claimPartnerContract(s,0,'T10','permanent').ok,true);
 const plan={playerId:0,haulerId:'standard',source:{kind:'goods',id:a.id},cargo:['Bread','Bread'],route:['soma'],drops:[{kind:'warehouse',id:w.id,routeIndex:0,materials:['Bread','Bread'],goodsSourceIds:[a.id,a.id]}]};
 assert.equal(G.executeDelivery(s,plan).ok,true);assert.equal(G.settleBreadSpoilage(s).spoiled,2);
 G.settleColdStorageSpoilage(s);assert.deepEqual(w.warehouseInventory,['Steel','Bread','Bread']);
});
test('T10 rejects pink storage without service, overfill and smuggled stock',()=>{
 const s=fresh();ready(s,0,'soma');const w=con(s,'W','std_warehouse','soma',0,'complete',['Steel','Steel']);
 const a=con(s,'A','brewery','soma');a.beerStock=2;
 const plan={playerId:0,haulerId:'standard',source:{kind:'goods',id:a.id},cargo:[G.BEER_CARGO],route:['soma'],drops:[{kind:'warehouse',id:w.id,routeIndex:0,materials:[G.BEER_CARGO],goodsSourceIds:[a.id]}]};
 assert.equal(G.validateDeliveryPlan(s,plan).reason,'cold-storage-inactive');s.partnershipMarket.permanentByPlayer[0]='T10';
 assert.equal(G.validateDeliveryPlan(s,plan).ok,true);
 plan.cargo.push(G.BEER_CARGO);plan.drops[0].materials.push(G.BEER_CARGO);plan.drops[0].goodsSourceIds.push(a.id);
 assert.equal(G.validateDeliveryPlan(s,plan).reason,'target-capacity');
});
test('T10 renewal charges one dollar, ends contract if unable to pay, and leaves merchandise sellable until year end',async()=>{
 const {renewColdStorage}=await import('./partnership-effects.mjs');const s=fresh();s.partnershipMarket.permanentByPlayer[0]='T10';s.players[0].capital=1;
 const w=con(s,'W','warehouse','soma',0,'complete',[G.FISH_CARGO,'Steel']);
 s.round++;renewColdStorage(s);assert.equal(s.players[0].capital,0);assert.equal(G.coldStorageActive(s,0),true);
 s.round++;renewColdStorage(s);assert.equal(G.coldStorageActive(s,0),false);assert.equal(w.warehouseInventory.length,2);
 G.settleColdStorageSpoilage(s);assert.deepEqual(w.warehouseInventory,['Steel']);
});
test('T10 lawful pink goods in a surviving warehouse count as recovery stock once; contraband never counts',async()=>{
 const {ownedLegalRecoveryStock}=await import('../catastrophe-survival-score.mjs');
 const s=fresh();s.partnershipMarket.permanentByPlayer[0]='T10';
 const w=con(s,'W','std_warehouse','soma',0,'complete',[G.FISH_CARGO,'Steel','Contraband']);
 assert.deepEqual(ownedLegalRecoveryStock(s,w,G),[G.FISH_CARGO,'Steel']);
});

test('T11 full mixed shipment consumes actual materials and goods, pays exporter and producer exactly once',()=>{
 for(const mode of ['oneOff','permanent']){
  const s=fresh();s.partnershipMarket.rows.ferry=['T11'];s.logisticsSupply.pacificmail=['Lumber','Steel'];
  const producer=con(s,'P','brewery','soma',1);producer.beerStock=2;
  assert.ok(G.claimPartnerContract(s,0,'T11',mode).ok);
  const target=G.partnerDeliveryTargets(s,0).find(t=>t.portId==='pacificmail');
  const plan={playerId:0,haulerId:'standard',source:{kind:'node',id:'pacificmail'},cargo:['Lumber','Steel'],pickups:[{source:{kind:'goods',id:'P'},cargo:['Beer'],routeIndex:0}],route:['soma'],drops:[{kind:target.kind,id:target.id,materials:['Lumber','Steel','Beer'],goodsSourceIds:[null,null,'P'],routeIndex:0}]};
  const before=structuredClone(s),cost=G.deliveryPlanCost(s,plan).total;
  for(const bad of [{...plan,drops:[{...plan.drops[0],goodsSourceIds:[null,null,'wrong']}]},{...plan,cargo:['Steel'],drops:[{...plan.drops[0],materials:['Steel','Beer'],goodsSourceIds:[null,'P']}]},{...plan,drops:[{...plan.drops[0],id:'partner-northern:mission'}]}]){
   assert.equal(G.executeDelivery(s,bad).ok,false);assert.deepEqual(s,before);
  }
  assert.ok(G.executeDelivery(s,plan).ok);
  assert.equal(s.players[0].capital,before.players[0].capital-cost+(mode==='oneOff'?14:12));
  assert.equal(s.players[0].prestige,before.players[0].prestige+1);
  assert.equal(s.players[1].capital,before.players[1].capital+1);
  assert.equal(producer.beerStock,1);assert.deepEqual(s.logisticsSupply.pacificmail,[]);
  assert.equal(G.partnerDeliveryTargets(s,0).filter(t=>t.cardId==='T11').length,0);
  assert.equal(G.partnerDeliveryTargets(s,1).filter(t=>t.cardId==='T11').length,0);
  const saved=JSON.parse(JSON.stringify(s));assert.equal(G.partnerMode(saved,0,'T11'),null);
  saved.round++;ensurePartnershipMarket(saved);assert.equal(G.partnerMode(saved,0,'T11'),mode==='permanent'?'permanent':null);
 }
});
test('T11 no target at a closed port, no rail-only terminal, and no new public supplies',()=>{
 const s=fresh();s.partnershipMarket.rows.ferry=['T11'];assert.ok(G.claimPartnerContract(s,0,'T11','permanent').ok);
 const supply=structuredClone(s.logisticsSupply);s.newsCurrentIds=['F03'];s.newsF03Incident={round:s.round,portId:'pacificmail'};
 const targets=G.partnerDeliveryTargets(s,0).filter(t=>t.cardId==='T11');
 assert.ok(targets.length);assert.equal(targets.some(t=>t.portId==='pacificmail'||t.portId==='southernpacific'),false);
 assert.deepEqual(s.logisticsSupply,supply);
});

test('T12 requires completed own medicine, one-off amount and real terminal action, no pending cards',()=>{
 const s=fresh();s.partnershipMarket.rows.rail=['T12'];ready(s,0,'soma');
 assert.equal(G.claimPartnerContract(s,0,'T12','oneOff',{amount:3}).reason,'requirement');
 con(s,'C','clinic','soma',1);assert.equal(G.claimPartnerContract(s,0,'T12','permanent').reason,'requirement');
 con(s,'A','std_clinic','mission',0);const before=s.players[0].capital,vp=s.players[0].prestige;
 for(const amount of [0,4,1.5])assert.equal(G.claimPartnerContract(s,0,'T12','oneOff',{amount}).reason,'fund-amount');
 assert.equal(G.claimPartnerContract(s,0,'T12','oneOff',{amount:2}).ok,true);
 assert.equal(s.players[0].capital,before-2);assert.equal(s.players[0].prestige,vp+2);
 assert.equal(s.activationMainActionUsed,true);assert.equal(G.reliefFundBalance(s,0),0);assert.equal(s.partnershipMarket.pendingDeals.length,0);
});
test('T12 annual donation uses one own reachable medical site, same limit, thresholds and settles exactly once',()=>{
 const s=fresh();s.partnershipMarket.rows.rail=['T12'];const a=con(s,'A','std_clinic','soma'),b=con(s,'B','clinic','mission');con(s,'C','clinic','financial',1);
 ready(s,0,'soma');assert.ok(G.claimPartnerContract(s,0,'T12','permanent').ok);
 ready(s,0,'soma');const before=structuredClone(s);
 for(const [id,amount] of [['C',3],['A',0],['A',4]]){assert.equal(G.donateReliefFund(s,0,id,amount).ok,false);assert.deepEqual(s,before);}
 assert.ok(G.donateReliefFund(s,0,a.id,3).ok);assert.equal(G.actionSpaceOccupant(s,a.id),0);assert.equal(s.players[0].capital,before.players[0].capital-3);
 assert.equal(s.players[0].prestige,before.players[0].prestige);assert.equal(G.reliefFundBalance(s,0),3);
 ready(s,0,'soma');assert.equal(G.donateReliefFund(s,0,b.id,1).reason,'not-active');
 s.round++;s.actionSpaceOccupancy={};ensurePartnershipMarket(s);ready(s,0,'soma');const expected=structuredClone(s);G.moveInfluence(expected,0,1);
 assert.ok(G.donateReliefFund(s,0,b.id,2).ok);assert.equal(G.reliefFundBalance(s,0),5);assert.equal(s.players[0].influence,expected.players[0].influence);
 const saved=JSON.parse(JSON.stringify(s));assert.equal(G.reliefFundBalance(saved,0),5);
 saved.round++;ensurePartnershipMarket(saved);saved.partnershipMarket.rows.rail=['T03'];ready(saved,0,'soma');
 assert.ok(G.claimPartnerContract(saved,0,'T03','permanent').ok);assert.equal(G.reliefFundBalance(saved,0),0);assert.equal(saved.players[0].prestige,before.players[0].prestige+5);
 assert.equal(saved.partnershipMarket.history.filter(h=>h.kind==='fund-score').length,1);
});

test('T13 one-off persists until next funding, no requirements; atomic personal contribution and normal research reward',()=>{
 const s=fresh();s.partnershipMarket.rows.rail=['T13'];assert.ok(deal(s,'T13','oneOff').ok);
 assert.equal(s.players[0].capital,50);assert.equal(G.partnerOneOffs(s,0).some(d=>d.cardId==='T13'),true);
 s.round=2;ensurePartnershipMarket(s);ready(s,0,'civic');assert.equal(G.partnerOneOffs(s,0).some(d=>d.cardId==='T13'),true);
 Object.assign(s.research.R01,{status:'held',holderId:0,acquiredRound:2});
 const expected=structuredClone(s);G.moveInfluence(expected,0,2);const workers=JSON.stringify(s.players[0].workers),vp=s.players[0].prestige;
 s.players[0].capital=3;const unchanged=JSON.stringify(s);assert.equal(G.fundResearch(s,0,'R01',{donate:true}).reason,'capital');assert.equal(JSON.stringify(s),unchanged);
 s.players[0].capital=50;const r=G.fundResearch(s,0,'R01',{donate:true});assert.ok(r.ok);assert.equal(r.expedition.cost,1);assert.equal(s.players[0].capital,46);assert.equal(s.players[0].prestige,vp+2);assert.equal(s.players[0].influence,expected.players[0].influence);assert.equal(JSON.stringify(s.players[0].workers),workers);assert.equal(G.partnerOneOffs(s,0).length,0);
 assert.equal(s.partnershipMarket.history.filter(x=>x.kind==='expedition-donation').length,1);assert.equal(G.fundResearch(s,0,'R01',{donate:true}).reason,'already-funded');
});
test('T13 permanent works for more than one study in same year; optional and no phantom award after replacement',()=>{
 const s=fresh();s.partnershipMarket.rows.rail=['T13'];assert.ok(deal(s,'T13','permanent').ok);s.round=2;ensurePartnershipMarket(s);ready(s,0,'civic');
 for(const id of ['R01','R02','R05'])Object.assign(s.research[id],{status:'held',holderId:0,acquiredRound:2});
 const expected=structuredClone(s);G.moveInfluence(expected,0,4);let r=G.fundResearch(s,0,'R01',{donate:true});assert.ok(r.ok);r=G.fundResearch(s,0,'R02',{donate:true});assert.ok(r.ok);assert.equal(s.players[0].capital,41);assert.equal(s.players[0].influence,expected.players[0].influence);
 assert.ok(G.fundResearch(s,0,'R05').ok);assert.equal(s.players[0].capital,37);assert.equal(s.partnershipMarket.history.filter(x=>x.kind==='expedition-donation').length,2);
 delete s.partnershipMarket.permanentByPlayer[0];Object.assign(s.research.R06,{status:'held',holderId:0,acquiredRound:2});assert.equal(G.fundResearch(s,0,'R06',{donate:true}).reason,'expedition-unavailable');
});
test('T13 declined one-off ends on successful normal funding, not on acquisition or failed financing',()=>{
 const s=fresh();s.partnershipMarket.rows.rail=['T13'];assert.ok(deal(s,'T13','oneOff').ok);ready(s,0,'civic');Object.assign(s.research.R01,{status:'held',holderId:0,acquiredRound:1});
 assert.ok(G.fundResearch(s,0,'R01').ok);assert.equal(s.players[0].capital,47);assert.equal(G.partnerOneOffs(s,0).length,0);assert.equal(s.partnershipMarket.history.filter(x=>x.kind==='expedition-donation').length,0);
});
