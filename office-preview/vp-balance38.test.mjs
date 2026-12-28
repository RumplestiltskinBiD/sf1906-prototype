import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js';
import {initialBotGame,seeded} from './bot.mjs';
import {gameTileView,tileLayoutKind} from './physical-playtest-tile-adapter.js';
import {E614_ORDINALS} from './physical-playtest-e614-state.js';
const TARGETS={hotel:6,luxury:5,factory:2,firehouse:2,police:2,clinic:2,school:1};
function fixture(){const s=initialBotGame(seeded(5));Object.assign(s,{phase:'development',view:'city',developmentPlayer:0,developmentComplete:false,activationMainActionUsed:false,newsCurrentIds:['E04'],newsH02Incident:null,round:3,projectMarketRefreshedRound:3,activeWorkerId:null,nextConstructionId:4,procurementRemaining:0});s.players.forEach(p=>{p.capital=30;p.portfolio=[];p.prestige=10});s.constructions=[];return s}
function site(id,p,projectId,i,extra={}){return {id,playerId:p,projectId,districtId:'soma',plotSlot:E614_ORDINALS.soma[i],status:'complete',materialsDelivered:[...G.projectById(projectId).materials],warehouseInventory:[],startedRound:1,completedRound:1,...extra}}
test('seven approved completion scores: cash, requirements, printed data and existing standard points',()=>{
 for(const [id,vp] of Object.entries(TARGETS)){
  const s=fixture(),p=G.projectById(id);assert.equal(p.prestige,vp);
  const c=site('C1',0,id,0,{status:'under-construction',completedRound:null});s.constructions=[c];
  const view=gameTileView(s,c);assert.equal(view.catalog.baseVP,vp);
  const before=s.players[0].prestige;const r=G.completeConstruction(s,c);
  assert.ok(r.ok,id+' '+JSON.stringify(r));assert.equal(r.prestige,vp);assert.equal(s.players[0].prestige,before+vp);
 }
 for(const p of G.STANDARD_PROJECTS)assert.equal(p.prestige,1);
 assert.equal(G.projectById('skyscraper').prestige,6);
 assert.equal(G.projectById('press_tower').prestige,3);
 assert.equal(G.projectById('distillery').prestige,2);
});
test('school retains zero-to-two conditional VP with exactly one base VP',()=>{
 for(const homes of [0,1,2,3]){
  const s=fixture();const c=site('C1',0,'school',0,{status:'under-construction'});s.constructions=[c];
  for(let i=0;i<homes;i++)s.constructions.push(site('H'+i,1,'tenement',i+1));
  const result=G.completeConstruction(s,c);assert.ok(result.ok,JSON.stringify(result));assert.equal(result.schoolHousingVp,Math.min(2,homes));assert.equal(result.prestige,1+Math.min(2,homes));assert.equal(s.players[0].prestige,11+Math.min(2,homes));
 }
});
test('skyscraper: exact 3+3 deliveries require completed own local warehouse',()=>{
 const s=fixture(),d='civic';s.newsCurrentIds=['E01'];s.players[0].portfolio=['skyscraper'];s.districts[d].landValue=3;s.players[0].workers[0].districtId=d;assert.ok(G.selectWorker(s,0,s.players[0].workers[0].id).ok);
 const started=G.beginConstruction(s,0,'skyscraper',d,{plotSlot:E614_ORDINALS.civic[0]});assert.ok(started.ok,JSON.stringify(started));const c=started.construction;
 s.logisticsSupply.pacificmail=['Lumber','Masonry','Masonry','Steel','Steel','Steel'];
 const plan=materials=>({playerId:0,haulerId:G.availableDeliveryHaulers(s)[0].id,source:{kind:'node',id:'pacificmail'},cargo:materials,route:['soma',d],drops:[{kind:'construction',id:c.id,routeIndex:1,materials}]});
 let q=G.validateDeliveryPlan(s,plan(['Lumber','Masonry','Masonry']));assert.ok(q.ok,JSON.stringify(q));assert.ok(G.executeDelivery(s,plan(['Lumber','Masonry','Masonry'])).ok);assert.equal(c.status,'under-construction');
 assert.ok(G.endActivation(s,0).ok);
 while(G.currentDeveloper(s)!==0){const id=G.currentDeveloper(s);const w=G.availableWorkers(s,id)[0];assert.ok(G.selectWorker(s,id,w.id).ok);const to=G.workerReachableDistricts(s,id,w.id).find(x=>x!==w.districtId);assert.ok(G.moveWorker(s,id,to).ok);assert.ok(G.endActivation(s,id).ok);}
 const final=plan(['Steel','Steel','Steel']);
 const before=JSON.stringify(s);assert.equal(G.validateDeliveryPlan(s,final).reason,'local-warehouse-required');assert.equal(G.executeDelivery(s,final).ok,false);assert.equal(JSON.stringify(s),before);
 const warehouse=site('WH',1,'std_warehouse',1,{districtId:d,plotSlot:E614_ORDINALS.civic[1]});s.constructions.push(warehouse);
 assert.equal(G.validateDeliveryPlan(s,final).reason,'local-warehouse-required');
 warehouse.playerId=0;warehouse.status='under-construction';assert.equal(G.validateDeliveryPlan(s,final).reason,'local-warehouse-required');
 warehouse.status='complete';warehouse.districtId='soma';assert.equal(G.validateDeliveryPlan(s,final).reason,'local-warehouse-required');
 warehouse.districtId=d;q=G.validateDeliveryPlan(s,final);assert.ok(q.ok,JSON.stringify(q));assert.ok(G.executeDelivery(s,plan(['Steel','Steel','Steel'])).ok);
 const completed=s.constructions.find(x=>x.id===c.id);assert.equal(completed.status,'complete');assert.equal(s.players[0].prestige,16);assert.equal(G.buildingIncome(s,0),7);assert.equal(s.constructions.length,2);
});

test('direct completion and warehouse completion share the mandatory local warehouse condition',()=>{
 for(const id of ['std_warehouse','warehouse']){const s=fixture(),c=site('C1',0,'skyscraper',0,{status:'under-construction'});s.constructions=[c];assert.equal(G.canCompleteConstruction(s,c.id).reason,'local-warehouse-required');assert.equal(G.completeConstruction(s,c).ok,false);const wh=site('WH',0,id,1);s.constructions.push(wh);assert.equal(G.canCompleteConstruction(s,c.id).warehouseUse,0);assert.equal(G.completeConstruction(s,c).prestige,6);}
});

test('OFFICE 41 eight approved rewards: actual completion VP, base income, live view; steam bakery unchanged',()=>{
 const rewards={lumber_yard:[2,2],livery_stable:[1,2],bank:[2,3],customs_warehouse:[2,2],luxury:[5,3],hall_of_justice:[3,1],foundry:[2,4],cannery:[2,1],steam_bakery:[1,1]};
 for(const [id,[vp,income]] of Object.entries(rewards)){
  const s=fixture(),p=G.projectById(id);assert.deepEqual([p.prestige,p.income],[vp,income],id);
  const c=site('C1',0,id,0,{status:'under-construction',completedRound:null});s.constructions=[c];
  const view=gameTileView(s,c);assert.equal(view.catalog.baseVP,vp,id);assert.equal(view.catalog.baseIncome,income,id);
  const result=G.completeConstruction(s,c);assert.ok(result.ok,id+' '+JSON.stringify(result));assert.equal(result.prestige,vp,id);assert.equal(s.players[0].prestige,10+vp,id);assert.equal(G.buildingIncome(s,0),income,id);
 }
});

test('OFFICE 42 modest houses and club one VP each; first district reward, income, and service awards preserved',()=>{
 for(const [id,income] of [['cottages',1],['club',2]]){
  const s=fixture(),p=G.projectById(id);assert.deepEqual([p.prestige,p.income],[1,income]);const c=site('C1',0,id,0,{status:'under-construction',completedRound:null});s.constructions=[c];
  const before=s.players[0].capital;assert.equal(gameTileView(s,c).catalog.baseVP,1);const result=G.completeConstruction(s,c);
  assert.ok(result.ok,JSON.stringify(result));assert.equal(result.prestige,1);assert.equal(s.players[0].prestige,11);assert.equal(G.buildingIncome(s,0),income);
  assert.equal(s.players[0].capital,before+(id==='cottages'?2:0));
 }
 for(const id of ['firehouse','police','clinic'])assert.equal(G.projectById(id).prestige,2);
 for(const id of ['std_fire','std_police','std_clinic'])assert.equal(G.projectById(id).prestige,1);
});
