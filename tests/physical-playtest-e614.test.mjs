import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as G from '../game-core.js';
import {boundedPhaseIIHandoff,fromGame} from '../catastrophe-core.js';
import {E614} from '../physical-playtest-e614-data.js';
import {E614_LAYOUT_ID,E614_ORDINALS,validateE614Layout} from '../physical-playtest-e614-state.js';
import {PLOTS,plotByOrdinal,districtPolygon,COUNTERS,NODE_PLACEMENTS,panelWorkerPosition,panelStatusPosition,panelEventPosition,EVENT_KINDS} from '../physical-playtest-e614-map.js';
import {MAP_UNITS_PER_MM as U,pointInPolygon,polygonEdgeDistance} from '../physical-playtest-map.js';
import {gameTileView} from '../physical-playtest-tile-adapter.js';
import {choosePlot,ensurePlotAssignments} from '../physical-plot-state.js';

const bytes=readFileSync(new URL('../maps/e614-test1.json',import.meta.url));
const approved=JSON.parse(bytes);
test('E6.14 is the byte-identical approved JSON and render, not redrawn or merged from test.2',()=>{
 assert.equal(createHash('sha256').update(bytes).digest('hex'),'21f5e710a5be3674e0ab1cc28df937ca764f295cc988d0ecd90fdbbd2fd2c44d');
 assert.equal(E614.sha256,createHash('sha256').update(bytes).digest('hex'));
 assert.equal(createHash('sha256').update(readFileSync(new URL('../maps/SF1906_E6_14_test1.svg',import.meta.url))).digest('hex'),'5b67bc2b5182b2a500cb943a5fe82a467880ace3e9572e5c682cd75563527402');
 assert.deepEqual(E614.board,[900,600]);assert.equal(approved.layout.dia,50);
 assert.equal(PLOTS.length,70);assert.equal(new Set(PLOTS.map(p=>p.id)).size,70);
 assert.equal(Object.keys(COUNTERS).length,18);assert.equal(Object.keys(NODE_PLACEMENTS).length,8);
 assert.deepEqual(E614.uniqueTile,approved.uniqueTile);assert.equal(E614.uniqueTile.printed,false);
 assert.equal(E614_ORDINALS.twinpeaks.length,0);
 const raw=approved.layout.blocks.flatMap(b=>b.items.map(i=>({...i,x:b.x+i.x,y:b.y+i.y})));
 assert.deepEqual(E614.items,raw);
 for(const d of E614.districts){
  assert.deepEqual(d.polygon,approved.layout.blocks.find(b=>b.id===d.id).polygon);
  assert.deepEqual([...d.adjacent].sort(),G.districtNeighbors(d.id).sort());
  assert.equal(E614_ORDINALS[d.id].length,d.slots);
 }
 assert.equal(E614.districts.reduce((n,d)=>n+d.adjacent.length,0)/2,47);
 for(const slot of PLOTS){
  const i=raw.find(i=>i.id===slot.id);assert.equal(slot.x,i.x*U);assert.equal(slot.y,i.y*U+11);
  const poly=districtPolygon(i.district);
  for(const v of slot.vertices){assert.ok(pointInPolygon([v.x,v.y],poly),slot.id);assert.ok(polygonEdgeDistance([v.x,v.y],poly)>=2.999*U,slot.id);}
  assert.equal(plotByOrdinal(slot.districtId,slot.ordinal),slot);
 }
});
function state(id='sunset'){
 const s=G.createInitialState({rng:()=>.1,boundedDistrictRisks:true,physicalLayout:E614_LAYOUT_ID});
 s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;
 s.developmentSlotsUsed=[0,0,0];s.activationMainActionUsed=false;
 s.newsCurrentIds=['H03'];s.newsF04Notices=null;s.newsE01Contracts=null;
 s.players.forEach(p=>{p.capital=100;p.portfolio=[];p.workersLeft=3;p.workers.forEach(w=>{w.used=false;w.jailed=false;w.districtId=id;});});
 s.activeWorkerId=s.players[0].workers[0].id;s.players[0].portfolio=['tenement'];return s;
}
function built(districtId,plotSlot,id=districtId+'-'+plotSlot){return {id,districtId,plotSlot,projectId:'tenement',playerId:0,status:'complete',startedRound:1,completedRound:1,materialsDelivered:[...G.projectById('tenement').materials],warehouseInventory:[]};}
test('70 physical slots are actual rule capacity; sparse printed IDs are preserved',()=>{
 const s=state();
 assert.equal(Object.values(s.districts).reduce((n,d)=>n+d.sites,0),70);
 assert.equal(Object.values(G.createInitialState({boundedDistrictRisks:true}).districts).reduce((n,d)=>n+d.sites,0),90);
 assert.equal(Object.values(G.createInitialState().districts).reduce((n,d)=>n+d.sites,0),90);
 assert.deepEqual(E614_ORDINALS.sunset,[1,3,4,6]);assert.deepEqual(E614_ORDINALS.outerrichmond,[2,3,4,5]);
 assert.equal(choosePlot(s,'outerrichmond'),2);assert.equal(choosePlot(s,'sunset',{requested:2}),null);
 const before=JSON.stringify(s);assert.equal(G.beginConstruction(s,0,'tenement','sunset',{plotSlot:2}).ok,false);assert.equal(JSON.stringify(s),before);
 const r=G.beginConstruction(s,0,'tenement','sunset',{plotSlot:6});
 assert.equal(r.ok,true,JSON.stringify(r));assert.equal(r.construction.plotSlot,6);
 const saved=JSON.parse(JSON.stringify(s));validateE614Layout(saved);assert.equal(ensurePlotAssignments(saved),false);
 assert.equal(choosePlot(saved,'sunset',{requested:6}),null);assert.equal(choosePlot(saved,'sunset',{redevelopId:r.construction.id}),6);
});
test('every one of 70 occupied plots counts once and removed plots never become phantom capacity',()=>{
 const s=state();s.constructions=PLOTS.map(p=>built(p.districtId,p.ordinal));
 validateE614Layout(s);assert.equal(ensurePlotAssignments(s),false);
 for(const c of s.constructions)assert.equal(gameTileView(s,c).slotId,c.id);
 for(const d of G.DISTRICTS){
  assert.equal(G.districtConstructionCount(s,d.id),s.districts[d.id].sites);assert.equal(choosePlot(s,d.id),null);
 }
 const save=JSON.parse(JSON.stringify(s));save.constructions.find(c=>c.districtId==='sunset').plotSlot=2;
 assert.throws(()=>ensurePlotAssignments(save),/Invalid\/duplicate plot/);
 s.districts.sunset.sites=5;assert.throws(()=>validateE614Layout(s),/вместимость/);
});
test('E6.14 uses existing bounded risk and Phase II handoff; old simulation still refuses unsupported import',()=>{
 const s=state('civic');s.districts.civic.fireRisk=7;s.districts.civic.earthquakeRisk=4;
 const snapshot=JSON.stringify(s),handoff=boundedPhaseIIHandoff(s);
 assert.equal(handoff.districts.civic.p,7);assert.equal(handoff.districts.civic.z,4);
 assert.throws(()=>fromGame(s),/stage 2C/);assert.equal(JSON.stringify(s),snapshot);
});
test('all representative and event hit anchors stay on the correct land and avoid the printed folds',()=>{
 for(const d of E614.districts){
  const p=districtPolygon(d.id),a=[panelStatusPosition(d.id)];
  if(!['presidio','twinpeaks'].includes(d.id))for(let i=0;i<9;i++)a.push(panelWorkerPosition(d.id,i,9));
  if(d.slots||d.id==='park')for(const kind of EVENT_KINDS)a.push(panelEventPosition(d.id,kind));
  for(const [x,y] of a){assert.ok(pointInPolygon([x,y],p),d.id);assert.ok([300,600].every(f=>Math.abs(x/U-f)>=6),d.id);assert.ok(Math.abs((y-11)/U-300)>=6,d.id);}
  assert.equal(new Set(a.map(x=>x.join(','))).size,a.length);
 }
});

test('E6.14 representative display records the exact occupied building visitor and resets with occupancy',()=>{
 const s=state('civic'),bank={...built('civic',1,'BANK'),projectId:'bank',playerId:1};
 s.constructions=[bank];
 const visitor=s.players[0].workers[1];s.activeWorkerId=visitor.id;
 const result=G.takeBankLoan(s,0,bank.id);
 assert.equal(result.ok,true);assert.equal(s.actionSpaceOccupancy.BANK,0);
 assert.equal(s.actionSpaceWorkerIds.BANK,visitor.id);
 assert.equal(visitor.used,true);assert.equal(visitor.districtId,'civic');
 const saved=JSON.parse(JSON.stringify(s));
 assert.equal(saved.actionSpaceWorkerIds.BANK,visitor.id);
 assert.equal(G.takeBankLoan(s,0,bank.id).ok,false);
 assert.equal(s.actionSpaceWorkerIds.BANK,visitor.id);
 s.phase='ready';assert.equal(G.resolveTenders(s,{rng:()=>.1}).ok,true);
 assert.deepEqual(s.actionSpaceOccupancy,{});assert.deepEqual(s.actionSpaceWorkerIds,{});
});
test('worker display metadata is not inferred for old saves and is not added to legacy mode',async()=>{
 const {occupyingWorker,savedWorkerPoint,canPlaceWorker,WORKER_DIAMETER_MM,WORKER_SCALE,initialWorkerPoint}=await import('../physical-playtest-e614-workers.js');
 assert.equal(WORKER_DIAMETER_MM,12);assert.ok(Math.abs(WORKER_SCALE*32/U-12)<1e-10);
 const s=state('civic'),bank={...built('civic',1,'BANK'),projectId:'bank',playerId:1};
 s.constructions=[bank];s.actionSpaceOccupancy.BANK=0;s.players[0].workers[0].used=true;
 assert.equal(occupyingWorker(s,bank),null);
 s.actionSpaceWorkerIds={BANK:s.players[0].workers[0].id};
 assert.equal(occupyingWorker(s,bank),s.players[0].workers[0]);
 s.players[0].workers[0].jailed=true;assert.equal(occupyingWorker(s,bank),null);
 const w=s.players[0].workers[1],point=panelWorkerPosition('civic',0,1);
 assert.equal(canPlaceWorker('civic',point),true);
 assert.deepEqual(savedWorkerPoint({[w.id]:{districtId:'civic',point}},w),point);
 assert.equal(savedWorkerPoint({[w.id]:{districtId:'mission',point}},w),null);
 assert.equal(savedWorkerPoint({[w.id]:{districtId:'civic',point:[0,0]}},w),null);
 for(const d of E614.districts.filter(d=>!['presidio','twinpeaks'].includes(d.id))){
  const points=[];for(let i=0;i<9;i++)points.push(initialWorkerPoint(d.id,i,9,points));
  assert.ok(points.every(p=>canPlaceWorker(d.id,p)),d.id);
 }
 const old=state('civic');delete old.physicalLayout;old.constructions=[bank];
 assert.equal(G.takeBankLoan(old,0,bank.id).ok,true);
 assert.equal(old.actionSpaceOccupancy.BANK,0);assert.equal(old.actionSpaceWorkerIds,undefined);
});

test('E6.14 existing Bureau contract waives all $6 land, only the standard fee remains; successful construction spends it once',()=>{
 const s=state('civic'),p=s.players[0];
 s.districts.civic.landValue=6;p.bureauContracts=1;p.capital=2;
 // Same saved field and key as before the new rule, with no migration.
 const loaded=JSON.parse(JSON.stringify(s)),lp=loaded.players[0];validateE614Layout(loaded);
 const before=JSON.stringify(loaded);
 const e=G.constructionEligibility(loaded,0,'std_warehouse','civic');
 assert.deepEqual([e.ok,e.baseCost,e.landCost,e.standardFee,e.cost,e.bureauDiscount],[true,6,0,2,2,6]);
 assert.equal(JSON.stringify(loaded),before,'preview is not consumption');
 const r=G.beginConstruction(loaded,0,'std_warehouse','civic');
 assert.equal(r.ok,true);assert.equal(r.construction.status,'under-construction');
 assert.deepEqual([r.landCost,r.standardFee,r.cost,r.bureauDiscount,lp.capital,lp.bureauContracts],[0,2,2,6,0,0]);
 assert.deepEqual(r.construction.materialsDelivered,[]);assert.equal(lp.workersLeft,2);
 assert.equal(JSON.parse(JSON.stringify(loaded)).players[0].bureauContracts,0);
 assert.equal(G.constructionEligibility(loaded,0,'tenement','civic').landCost,6);
});
test('E6.14 Bureau does not spend a contract on already-free land: zero value, Chinatown pharmacy, E05 or redevelopment',()=>{
 const zero=state('civic');zero.districts.civic.landValue=0;zero.players[0].bureauContracts=1;
 let r=G.beginConstruction(zero,0,'std_warehouse','civic');assert.equal(r.ok,true);
 assert.deepEqual([r.landCost,r.standardFee,zero.players[0].bureauContracts],[0,2,1]);
 const china=state('chinatown');china.districts.chinatown.landValue=6;china.players[0].bureauContracts=1;china.players[0].portfolio=['chinese_herbal_pharmacy'];
 r=G.beginConstruction(china,0,'chinese_herbal_pharmacy','chinatown');assert.equal(r.ok,true);
 assert.deepEqual([r.landCost,china.players[0].bureauContracts],[0,1]);
 const sub=state('civic');sub.newsCurrentIds=['E05'];sub.newsLastResolvedRound=0;sub.players[0].bureauContracts=1;sub.districts.civic.landValue=6;
 r=G.beginConstruction(sub,0,'std_clinic','civic');assert.equal(r.ok,true);
 assert.deepEqual([r.landCost,r.standardFee,sub.players[0].bureauContracts],[0,0,1]);
 const redevelop=state('sunset');redevelop.districts.sunset.landValue=6;redevelop.players[0].bureauContracts=1;
 redevelop.constructions=[{...built('sunset',6,'W'),projectId:'wagonboarding',wagonLevel:1}];
 r=G.beginConstruction(redevelop,0,'tenement','sunset',{redevelopId:'W'});assert.equal(r.ok,true);
 assert.deepEqual([r.landCost,redevelop.players[0].bureauContracts],[0,1]);
});
test('E6.14 Bureau contract survives blocked construction for fee, land requirement and unavailable plot',()=>{
 const s=state('civic'),p=s.players[0];s.districts.civic.landValue=6;p.bureauContracts=1;p.capital=1;
 const before=JSON.stringify(s);
 assert.equal(G.beginConstruction(s,0,'std_warehouse','civic').ok,false);
 assert.equal(JSON.stringify(s),before);
 p.capital=100;p.portfolio=['speculative'];
 const after=JSON.stringify(s);assert.equal(G.beginConstruction(s,0,'speculative','civic').ok,false);
 assert.equal(JSON.stringify(s),after);
 const illegal=G.beginConstruction(s,0,'std_warehouse','civic',{plotSlot:2});
 assert.equal(illegal.ok,false);assert.equal(JSON.stringify(s),after);
});
test('E6.14 Bureau uses one shared contract across both buildings, preserves existing owner payment and carries into next year',()=>{
 const s=state('civic'),p=s.players[0];
 s.constructions=[
  {...built('civic',1,'BU1'),projectId:'bureau',playerId:1,materialsDelivered:[...G.projectById('bureau').materials]},
  {...built('civic',3,'BU2'),projectId:'bureau',playerId:0,materialsDelivered:[...G.projectById('bureau').materials]}
 ];
 const ownerCash=s.players[1].capital,cash=p.capital,first=G.takeBureauContract(s,0,'BU1');
 assert.equal(first.ok,true);assert.equal(first.freeLand,true);
 assert.deepEqual([p.bureauContracts,p.workersLeft,p.capital,s.players[1].capital],[1,2,cash,ownerCash+1]);
 assert.equal(G.actionSpaceOccupant(s,'BU1'),0);
 assert.equal(G.endActivation(s,0).ok,true);
 s.developmentPlayer=0;s.activationMainActionUsed=false;G.selectWorker(s,0,p.workers.find(w=>!w.used).id);
 const before=JSON.stringify(s);assert.equal(G.takeBureauContract(s,0,'BU2').reason,'has-contract');
 assert.equal(JSON.stringify(s),before);assert.equal(G.actionSpaceOccupant(s,'BU2'),null);
 s.developmentComplete=true;s.newsLastResolvedRound=s.round;
 const next=G.cleanupMarket(s,{rng:()=>.99});
 assert.equal(next.ok,true,JSON.stringify(next));assert.equal(s.round,2);assert.equal(p.bureauContracts,1);
});
test('E6.14 only: legacy Bureau discount and catalog stay unchanged; physical tile uses new contract terms',()=>{
 const old=G.createInitialState({rng:()=>.1,boundedDistrictRisks:true});
 old.phase='development';old.developmentPlayer=0;old.developmentComplete=false;old.activationMainActionUsed=false;old.activeWorkerId=old.players[0].workers[0].id;
 old.newsCurrentIds=['H03'];old.districts.civic.landValue=6;old.players[0].bureauContracts=1;
 assert.equal(G.constructionEligibility(old,0,'std_warehouse','civic').landCost,4);
 assert.match(G.projectById('bureau',old).actionText,/до \$2/);
 const s=state('civic');const c={...built('civic',1,'BU'),projectId:'bureau'};
 s.constructions=[c];const v=gameTileView(s,c);
 assert.equal(v.catalog.bureauFreeLand,true);assert.match(v.catalog.actionText,/контракт/);assert.match(v.catalog.effect,/\$0/);
 assert.equal(G.projectById('bureau').bureauFreeLand,undefined);
});

function carrierGame(){
 const s=state('civic');
 if(s.newsH02Incident)s.newsH02Incident.resolvedRound=s.round;
 s.newsLastResolvedRound=0;s.constructions=[];
 s.logisticsSupply.pacificmail=['Lumber','Masonry','Steel','Masonry'];
 s.logisticsSupply.southernpacific=['Lumber','Steel','Steel','Masonry'];
 return s;
}
function carrierWarehouse(id,owner,district,plotSlot){
 return {...built(district,plotSlot,id),projectId:'warehouse',playerId:owner,materialsDelivered:[...G.projectById('warehouse').materials]};
}
function carrierPlan(cargo,extra={}){
 return {playerId:0,source:{kind:'node',id:'pacificmail'},cargo,route:['soma'],
  drops:[{kind:'warehouse',id:'W',routeIndex:0,materials:cargo}],...extra};
}
test('E6.14 one universal carrier: old fully used pool in saved game does not prevent three consecutive players hiring; delivery limit stays',()=>{
 const old=carrierGame();
 old.haulersUsed=G.DELIVERY_HAULERS.map(h=>h.id);
 old.players.forEach(p=>{p.bureauContracts=1;});
 old.constructions=old.players.map((p,i)=>carrierWarehouse('W'+i,p.id,'marina',i+1));
 const s=JSON.parse(JSON.stringify(old));validateE614Layout(s);
 const expected={id:'standard',name:'Универсальный перевозчик',capacity:3,baseCost:1,limited:false,available:true};
 assert.deepEqual(G.availableDeliveryHaulers(s),[expected]);
 const used=JSON.stringify(s.haulersUsed),served=[];
 for(let i=0;i<3;i++){
  const id=G.currentDeveloper(s),cargo=Array(3).fill('Lumber'),p=s.players[id];
  served.push(id);const cash=p.capital;
  const plan=carrierPlan(cargo,{playerId:id,source:{kind:'supplier',id:'engle-lumber'},route:['marina'],drops:[{kind:'warehouse',id:'W'+id,routeIndex:0,materials:cargo}]});
  const quote=G.deliveryPlanCost(s,plan);assert.deepEqual([quote.haulerCost,quote.materialCost,quote.total],[1,9,10]);
  assert.equal(G.executeDelivery(s,plan).ok,true);
  assert.equal(p.capital,cash-10);assert.equal(p.bureauContracts,1);
  assert.deepEqual(s.constructions.find(c=>c.id==='W'+id).warehouseInventory,cargo);
  assert.equal(G.validateDeliveryPlan(s,plan).reason,'delivery-once-per-activation');
  assert.equal(JSON.stringify(s.haulersUsed),used,'hire does not add or consume pool marks');
  assert.deepEqual(G.availableDeliveryHaulers(s),[expected]);
  assert.equal(G.selectWorker(s,id,p.workers.find(w=>!w.used).id).ok,true);
  assert.equal(G.consumeMainAction(s,id).ok,true);
  assert.equal(G.endActivation(s,id).ok,true);
 }
 assert.equal(new Set(served).size,3);
 assert.deepEqual(s.developmentSlotsUsed,[1,1,1]);
 assert.equal(JSON.parse(JSON.stringify(s)).physicalLayout,E614_LAYOUT_ID);
});
test('E6.14 four simultaneous cubes rejected atomically from a port or extra pickup, even with legacy freight5 ID',()=>{
 const s=carrierGame();s.constructions=[carrierWarehouse('W',0,'soma',5),carrierWarehouse('M',0,'mission',1)];
 const first=carrierPlan(['Lumber','Masonry','Steel','Masonry'],{haulerId:'freight5'});
 const before=JSON.stringify(s);
 assert.equal(G.validateDeliveryPlan(s,first).reason,'capacity');
 assert.equal(G.executeDelivery(s,first).reason,'capacity');assert.equal(JSON.stringify(s),before);
 const full=carrierPlan(['Lumber','Masonry','Steel'],{haulerId:'heavy4',route:['soma','mission'],
  pickups:[{source:{kind:'node',id:'southernpacific'},routeIndex:0,cargo:['Steel']}],
  drops:[{kind:'warehouse',id:'M',routeIndex:1,materials:['Lumber','Masonry','Steel','Steel']}]});
 assert.equal(G.validateDeliveryPlan(s,full).reason,'capacity');assert.equal(JSON.stringify(s),before);
 const valid=carrierPlan(['Lumber','Masonry','Steel'],{haulerId:'dray2a'});
 const result=G.executeDelivery(s,valid);assert.equal(result.ok,true);assert.equal(result.hauler.capacity,3);
 assert.equal(result.cost.haulerCost,1);assert.deepEqual(s.constructions[0].warehouseInventory,valid.cargo);
});
test('E6.14 unload then reload: five cubes over journey, max three aboard, $1 hire once plus original purchases, loading, H02 roads, E04 surcharge',()=>{
 const s=carrierGame();s.newsCurrentIds=['E04'];s.newsLastResolvedRound=0;
 s.newsE04Strike={round:s.round,resolution:null,marineDeliveries:0,surchargePaid:0};
 s.newsH02Incident=G.createH02Incident(s.round,()=>.1);
 s.constructions=[carrierWarehouse('W',0,'soma',5),carrierWarehouse('M',0,'mission',1)];
 const plan=carrierPlan(['Lumber','Masonry','Steel'],{route:['soma','mission','soma'],
  pickups:[{source:{kind:'supplier',id:'axford-iron'},routeIndex:1,cargo:['Steel','Steel']}],
  drops:[{kind:'warehouse',id:'M',routeIndex:1,materials:['Lumber','Masonry']},
    {kind:'warehouse',id:'W',routeIndex:2,materials:['Steel','Steel','Steel']}]});
 const before=JSON.stringify(s),cost=G.deliveryPlanCost(s,plan);
 assert.deepEqual([cost.haulerCost,cost.materialCost,cost.loadingCost,cost.routeCost,cost.marineSurcharge,cost.total],[1,14,1,4,2,22]);
 assert.equal(JSON.stringify(s),before);
 const r=G.executeDelivery(s,plan);assert.equal(r.ok,true,JSON.stringify(r));assert.equal(s.players[0].capital,78);
 assert.deepEqual(s.constructions[0].warehouseInventory,['Steel','Steel','Steel']);
 assert.deepEqual(s.constructions[1].warehouseInventory,['Lumber','Masonry']);
 assert.equal(s.newsE04Strike.surchargePaid,2);assert.equal(s.newsE04Strike.marineDeliveries,1);
});
test('E6.14 pink goods and contraband retain separate payouts and limits; hire is $1 only',()=>{
 const make=(id,projectId,playerId,district,slot,extra)=>({...built(district,slot,id),playerId,projectId,materialsDelivered:[...G.projectById(projectId).materials],...extra});
 const s=carrierGame();
 s.constructions=[make('B','brewery',1,'soma',5,{beerStock:2}),make('P','pub',2,'mission',1,{})];
 const beer=carrierPlan(['Beer','Beer'],{source:{kind:'goods',id:'B'},route:['soma','mission'],
  drops:[{kind:'goods-sale',id:'P',routeIndex:1,materials:['Beer','Beer'],goodsSourceIds:['B','B']}]});
 const r=G.executeDelivery(s,beer);assert.equal(r.ok,true,JSON.stringify(r));assert.equal(r.cost.total,2);
 assert.deepEqual(s.players.map(p=>p.capital),[104,102,102]);assert.equal(s.constructions[0].beerStock,0);
 const c=carrierGame();c.constructions=[make('C','customs_warehouse',1,'soma',5,{contrabandStock:2}),make('S','rare_goods_shop',2,'mission',1,{fixedIncome:0})];
 const cargo=[G.CONTRABAND_CARGO],smuggle=carrierPlan(cargo,{source:{kind:'contraband',id:'C'},route:['soma','mission'],drops:[{kind:'contraband-sale',id:'S',routeIndex:1,materials:cargo}]});
 assert.equal(G.validateDeliveryPlan(c,{...smuggle,cargo:[...cargo,...cargo]}).reason,'contraband-limit');
 const cr=G.executeDelivery(c,smuggle);assert.equal(cr.ok,true,JSON.stringify(cr));assert.equal(cr.cost.total,2);
 assert.deepEqual(c.players.map(p=>p.capital),[104,101,101]);assert.equal(c.players[0].suspicion,1);assert.equal(c.constructions[0].contrabandStock,1);
});
test('universal carrier only applies in E6.14, legacy pool and paid standard carrier are unchanged',()=>{
 for(const old of [G.createInitialState({rng:()=>.1}),G.createInitialState({rng:()=>.1,boundedDistrictRisks:true})]){
  old.haulersUsed=['dray2a'];assert.equal(G.availableDeliveryHaulers(old).length,7);
  assert.equal(G.availableDeliveryHaulers(old)[0].available,false);
  assert.equal(G.deliveryHauler(old,'standard').baseCost,3);assert.equal(G.deliveryHauler(old,'freight5').capacity,5);
  assert.equal(G.deliveryPlanCost(old,carrierPlan(['Lumber'],{haulerId:'standard'})).haulerCost,3);
  assert.equal(G.deliveryPlanCost(old,carrierPlan(['Lumber'],{haulerId:'dray2a'})).haulerCost,0);
 }
});

function visitGame(id,owner=1){
 const s=state('civic');
 s.constructions=[{...built('civic',1,'VISIT'),projectId:id,playerId:owner,materialsDelivered:[...G.projectById(id).materials]}];
 return s;
}
const visitCases=[
 ['bank',s=>G.takeBankLoan(s,0,'VISIT'),5],
 ['bureau',s=>G.takeBureauContract(s,0,'VISIT'),0],
 ['shops',s=>{s.constructions.push({...built('civic',3,'SITE'),status:'under-construction',materialsDelivered:[]});return G.useShoppingProcurement(s,0,'VISIT');},-1],
 ['club',s=>G.useSocialClub(s,0,'VISIT'),-1],
 ['ad_agency',s=>G.useAdvertisingAgency(s,0,'VISIT'),-2],
 ['commission_house',s=>G.useCommissionHouse(s,0,'VISIT',0),4],
 ['hall_of_justice',s=>{s.constructions.push({...built('civic',3,'SITE'),projectId:'bank'});return G.useHallOfJustice(s,0,'VISIT','register','SITE');},-1],
 ['firehouse',s=>{s.constructions.push({...built('civic',3,'SITE'),projectId:'factory'});return G.useFirehouseAction(s,0,'VISIT','upgrade','SITE');},-2],
 ['polytechnic_campus',s=>G.acquireResearch(s,0,'R01',{kind:'building',constructionId:'VISIT'}),0]
];
for(const [id,visit,delta] of visitCases){
 test('E614 common visit bonus: '+id+' pays exactly one bank dollar only for foreign main action; own cost/effect unchanged',()=>{
  for(const owner of [0,1]){
   const s=visitGame(id,owner),before=s.players.map(p=>p.capital);
   const r=visit(s);assert.equal(r.ok,true,JSON.stringify(r));
   assert.deepEqual(s.players.map(p=>p.capital),[before[0]+delta,before[1]+(owner===1?1:0),before[2]]);
   assert.equal(s.actionSpaceOccupancy.VISIT,0);assert.equal(s.players[0].workersLeft,2);
   const rewards=s.log.filter(e=>e.msg.includes('из банка за посещение'));
   assert.equal(rewards.length,owner===1?1:0);
   const copy=JSON.parse(JSON.stringify(s));validateE614Layout(copy);
   assert.equal(copy.players[1].capital,s.players[1].capital);assert.equal(copy.actionSpaceOccupancy.VISIT,0);
  }
 });
}
test('E614 previously saved Bureau owner flag no longer blocks visit at another bureau; occupied site and failures never pay again',()=>{
 const s=visitGame('bureau',1);s.constructions.push({...s.constructions[0],id:'SECOND',plotSlot:3});
 s.bureauOwnerRewarded={1:true};s.actionSpaceOccupancy.VISIT=2;
 const loaded=JSON.parse(JSON.stringify(s)),before=JSON.stringify(loaded);
 assert.equal(G.takeBureauContract(loaded,0,'VISIT').reason,'occupied');assert.equal(JSON.stringify(loaded),before);
 assert.equal(G.takeBureauContract(loaded,0,'SECOND').ok,true);assert.equal(loaded.players[1].capital,101);
 assert.equal(loaded.bureauOwnerRewarded[1],true);assert.equal(loaded.actionSpaceOccupancy.SECOND,0);
 const fresh=visitGame('ad_agency');fresh.players[0].capital=1;
 let snap=JSON.stringify(fresh);assert.equal(G.useAdvertisingAgency(fresh,0,'VISIT').reason,'capital');assert.equal(JSON.stringify(fresh),snap);
 fresh.players[0].capital=100;fresh.constructions[0].districtId='sunset';
 snap=JSON.stringify(fresh);assert.equal(G.useAdvertisingAgency(fresh,0,'VISIT').reason,'worker-range');assert.equal(JSON.stringify(fresh),snap);
 fresh.constructions[0].districtId='civic';fresh.constructions[0].status='under-construction';
 snap=JSON.stringify(fresh);assert.equal(G.useAdvertisingAgency(fresh,0,'VISIT').reason,'no-agency');assert.equal(JSON.stringify(fresh),snap);
});
test('E614 ordinary movement, Civic research, passive presence and remote newspaper operation pay no visit reward',()=>{
 const s=visitGame('bank',1);s.constructions[0].districtId='financial';
 assert.equal(G.moveWorker(s,0,'financial').ok,true);assert.equal(s.players[1].capital,100);
 const civic=visitGame('polytechnic_campus',1);assert.equal(G.acquireResearch(civic,0,'R01',{kind:'civic'}).ok,true);assert.equal(civic.players[1].capital,100);
 const remote=visitGame('std_clinic',1);remote.newsH02Incident=G.createH02Incident(remote.round,()=>.4);
 const rr=G.completeH02Expedition(remote,0,'VISIT');assert.equal(rr.ok,true,JSON.stringify(rr));assert.equal(remote.players[1].capital,100);
});
test('E614 physical newspaper visits F02 and E02 also pay the one common bonus without occupying ordinary space or replacing special Influence',()=>{
 const f=visitGame('firehouse',1);if(f.newsH02Incident)f.newsH02Incident.resolvedRound=f.round;
 f.newsCurrentIds=['F02'];f.newsLastResolvedRound=0;f.newsF02Incident={round:1,roll:1,districtId:'northbeach',firePending:true,manhuntPending:true,actions:[]};
 const fr=G.completeF02Operation(f,0,'fire','VISIT');assert.equal(fr.ok,true,JSON.stringify(fr));assert.equal(f.players[1].capital,101);
 assert.equal(G.actionSpaceOccupant(f,'VISIT'),null);
 const e=visitGame('shops',1);e.newsCurrentIds=['E02'];e.newsLastResolvedRound=0;e.newsE02TradeWeek={round:e.round,events:[]};
 const inf=e.players[1].influence,er=G.organizeE02TradeEvent(e,0,'VISIT');assert.equal(er.ok,true,JSON.stringify(er));
 assert.equal(e.players[1].capital,101);assert.equal(e.players[1].influence,inf+1);
 assert.equal(G.actionSpaceOccupant(e,'VISIT'),null);
 const before=JSON.stringify(e);assert.equal(G.organizeE02TradeEvent(e,0,'VISIT').ok,false);assert.equal(JSON.stringify(e),before);
});
test('E614 common visit reward is not duplicated as card-specific copy; unique sale payouts and legacy card text remain',()=>{
 const s=visitGame('bank');
 assert.doesNotMatch(G.projectById('bank',s).limits,/чужое использование/);
 assert.doesNotMatch(G.projectById('bureau',s).limits,/выплата владельцу/);
 assert.doesNotMatch(G.projectById('polytechnic_campus',s).actionText,/чужой визит/);
 assert.doesNotMatch(G.projectById('shops',s).limits,/чужой платёж/);
 assert.match(G.projectById('shops',s).actionText,/\+\$1 владельцу/);
 assert.match(G.projectById('club',s).actionText,/\+\$1 владельцу/);
 assert.match(G.projectById('bank').limits,/чужое использование/);
 assert.match(G.projectById('shops').limits,/чужой платёж/);
});

test('E614 concise copy covers all projects without changing any canonical rule data or old mode',()=>{
 const s=state('civic'),legacy=G.createInitialState({rng:()=>.1,boundedDistrictRisks:true});
 const textFields=new Set(['requires','effect','benefit','actionName','actionText','limits','bureauFreeLand']);
 const ruleFields=p=>Object.fromEntries(Object.entries(p).filter(([k])=>!textFields.has(k)));
 const snap=JSON.stringify(s);
 for(const p of [...G.PROJECTS,...G.STANDARD_PROJECTS,...G.RETIRED_PROJECTS]){
  const revised=G.projectById(p.id,s);
  assert.notEqual(revised,p,p.id);
  assert.deepEqual(ruleFields(revised),ruleFields(p),p.id);
  assert.equal(G.projectById(p.id,legacy),p,p.id);
  assert.equal(G.projectById(p.id),p,p.id);
  assert.doesNotMatch([revised.requires,revised.effect,revised.limits].join(' '),/★|C1\.2|обычные повозки|нет дополнительных требований|отдельного действия нет|будет добавлена позже|чужое использование|чужой визит/i,p.id);
  assert.equal(revised.effect,[revised.benefit,revised.actionText].filter(Boolean).join(' · '),p.id);
  assert.equal(revised.limits,'',p.id);
 }
 assert.equal(JSON.stringify(s),snap);
});
test('E614 concise cards retain unique risks, terms and rewards, while removing false requirements and future abilities',()=>{
 const s=state('civic'),p=id=>G.projectById(id,s);
 assert.equal(p('tenement').effect,'');assert.equal(p('insurance').effect,'');
 assert.equal(p('firehouse').requires,'Нет другой пожарной службы в районе');
 assert.equal(p('skyscraper').requires,'Земля 3+');
 assert.match(p('sailorlodging').effect,/законно \+\$2 или незаконно \+\$6/);
 assert.match(p('steam_bakery').effect,/2 или 4 хлеба.*непроданный хлеб портится/);
 assert.match(p('rare_goods_shop').effect,/другое готовое торговое здание.*своём и соседних/);
 assert.match(p('bureau').effect,/следующая платная земля \$0/);
 assert.match(p('bank').effect,/постоянный −\$1.*До 2 кредитов/);
 assert.match(p('hall_of_justice').effect,/\$1.*1 VP.*\$2.*недострой/);
 assert.match(p('firehouse').effect,/модернизация.*инспекция/);
 assert.match(p('brickworks').effect,/2 за \$1/);
 assert.match(p('school').effect,/макс\. \+2 VP/);
 assert.match(p('club').effect,/\+\$1 владельцу/);
});

test('E6.14 stock renderer uses the approved square palette and preserves all counts within printed nodes',async()=>{
 const {renderE614Node}=await import('../physical-playtest-e614-components.js');
 const {RESOURCE_COLORS}=await import('../physical-tile-approved-icons.js');
 const doc={createElementNS(ns,tag){return {tag,attrs:{},children:[],textContent:'',setAttribute(k,v){this.attrs[k]=v},append(...nodes){this.children.push(...nodes)}}}};
 const n=G.LOGISTICS_NODES.find(n=>n.id==='pacificmail');
 const draw=stock=>renderE614Node(doc,n,{stock,kindLabel:'П+Ж'});
 const cubes=g=>g.children.filter(x=>x.attrs['data-stock-material']);
 const initial=['Lumber','Masonry','Steel','Masonry'],g=draw(initial);
 assert.equal(g.attrs['data-stock-count'],'4');assert.equal(cubes(g).length,4);
 for(const [j,c] of cubes(g).entries()){
  assert.equal(c.tag,'rect');assert.equal(c.attrs.width,c.attrs.height);
  assert.equal(c.attrs.fill,RESOURCE_COLORS[initial[j]]);
  assert.ok(c.attrs.stroke);assert.equal(c.attrs['pointer-events'],'none');
 }
 assert.equal(RESOURCE_COLORS.Masonry,'#F5F4F0');
 const max=draw(Array(12).fill('Masonry'));
 assert.equal(cubes(max).length,12);
 const box=max.children.find(x=>x.attrs.class==='e614-node-box').attrs;
 for(const {attrs:a} of cubes(max)){
  assert.ok(+a.x>=+box.x&&+a.y>=+box.y);
  assert.ok(+a.x+ +a.width<=+box.x+ +box.width&&+a.y+ +a.height<=+box.y+ +box.height);
 }
 const big=draw([...Array(8).fill('Lumber'),...Array(4).fill('Masonry'),...Array(3).fill('Steel')]);
 assert.equal(big.attrs['data-stock-count'],'15');
 assert.deepEqual(Object.fromEntries(big.children.filter(n=>n.attrs['data-stock-quantity']).map(n=>[n.attrs['data-stock-quantity'],Number(n.textContent)])),{Lumber:8,Masonry:4,Steel:3});
 const empty=draw([]);assert.equal(cubes(empty).length,0);assert.equal(empty.children.find(x=>x.attrs.class==='stock-empty').textContent,'0');
 const quarry=renderE614Node(doc,G.NEUTRAL_MATERIAL_SUPPLIERS[0],{supplier:true,price:3,resourceClass:'masonry'});
 assert.equal(quarry.attrs['data-stock-count'],'unlimited');assert.equal(cubes(quarry).length,1);assert.equal(cubes(quarry)[0].attrs.fill,RESOURCE_COLORS.Masonry);
 assert.ok(quarry.children.some(x=>x.textContent.includes('∞')));
 const closed=renderE614Node(doc,n,{stock:initial,closed:true});assert.equal(cubes(closed).length,0);
});
