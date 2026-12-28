import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js';
import {initialBotGame,seeded} from './bot.mjs';
import {gameTileView,tileLayoutKind} from './physical-playtest-tile-adapter.js';
import {reviewedTileSlots} from './physical-tile-layouts.js';
import {E614_ORDINALS} from './physical-playtest-e614-state.js';
const ID='gambling_club';
function fixture(){const s=initialBotGame(seeded(5));Object.assign(s,{phase:'development',view:'city',developmentPlayer:0,developmentComplete:false,activationMainActionUsed:false,newsCurrentIds:['E01'],newsH02Incident:null,round:3,projectMarketRefreshedRound:3,activeWorkerId:null,nextConstructionId:4,procurementRemaining:0});s.players.forEach(p=>{p.capital=30;p.portfolio=[]});s.constructions=[];return s}
function site(id,p,projectId,i,extra={}){return {id,playerId:p,projectId,districtId:'soma',plotSlot:E614_ORDINALS.soma[i],status:'complete',materialsDelivered:[...G.projectById(projectId).materials],warehouseInventory:[],startedRound:1,completedRound:1,...extra}}
test('club enters regular deck, completes at normal land price, awards income and VP, uses approved tile',()=>{
 const p=G.projectById(ID);assert.deepEqual([p.open,p.income,p.prestige,p.risk.fire,p.risk.earthquake],[5,3,1,1,0]);assert.deepEqual(p.types,['Бизнес','Торговое']);assert.deepEqual(p.materials,['Lumber','Masonry','Masonry','Steel']);assert.equal(G.acceptsContraband(ID),true);assert.equal(G.contrabandSourceCapacity(ID),0);assert.equal(G.goodsBuyerCapacity(ID),0);
 assert.equal(G.createProjectCardPool({rng:seeded(10)}).filter(c=>c.id===ID).length,G.PROJECT_COPIES);
 const s=fixture(),d='soma';s.players[0].portfolio=[ID];s.districts[d].landValue=3;s.players[0].workers[0].districtId=d;assert.ok(G.selectWorker(s,0,s.players[0].workers[0].id).ok);
 const vp=s.players[0].prestige,land=s.districts[d].landValue;const c=G.beginConstruction(s,0,ID,d,{plotSlot:E614_ORDINALS.soma[0]});assert.ok(c.ok,JSON.stringify(c));assert.equal(c.cost,3);
 assert.equal(tileLayoutKind(ID),'reviewed');const front=gameTileView(s,c.construction);assert.equal(front.catalog.open,5);assert.equal(reviewedTileSlots(front,50).length,4);
 c.construction.materialsDelivered=[...p.materials];assert.ok(G.completeConstruction(s,c.construction).ok);assert.equal(s.players[0].prestige,vp+1);assert.equal(G.buildingIncome(s,0),3);assert.equal(s.districts[d].landValue,land);
 const back=gameTileView(s,c.construction);assert.equal(back.catalog.acceptsContraband,true);assert.equal(back.live.hasAction,false);assert.equal(reviewedTileSlots(back,50).length,0);
 assert.equal(G.contrabandInventory(c.construction).length,0);assert.equal(G.pinkInventory(c.construction).length,0);
});
test('same club receives two separate lawful-engine criminal shipments in one year, no receiver cap',()=>{
 const s=fixture();s.constructions=[site('C1',1,'fishery',0,{fishStock:2,contrabandStock:1}),site('C2',2,ID,1),site('C3',1,'customs_warehouse',2,{contrabandStock:2})];
 const plan=(p,source)=>({playerId:p,haulerId:G.availableDeliveryHaulers(s)[0].id,source:{kind:'contraband',id:source},cargo:[G.CONTRABAND_CARGO],route:['soma'],drops:[{kind:'contraband-sale',id:'C2',routeIndex:0,materials:[G.CONTRABAND_CARGO]}]});
 const before=s.players.map(p=>p.capital);assert.ok(G.validateDeliveryPlan(s,plan(0,'C1')).ok);assert.ok(G.executeDelivery(s,plan(0,'C1')).ok);assert.deepEqual(s.players.map((p,i)=>p.capital-before[i]),[5,1,1]);
 assert.equal(G.validateDeliveryPlan(s,plan(0,'C3')).ok,false,'ordinary delivery still limited per activation');
 const w=G.availableWorkers(s,0)[0];assert.ok(G.selectWorker(s,0,w.id).ok);const target=G.workerReachableDistricts(s,0,w.id).find(x=>x!==w.districtId);assert.ok(G.moveWorker(s,0,target).ok);assert.ok(G.endActivation(s,0).ok);
 const p=G.currentDeveloper(s),capital=s.players.map(x=>x.capital),stars=s.players.map(x=>x.suspicion||0);assert.notEqual(p,0);
 const q=G.validateDeliveryPlan(s,plan(p,'C3'));assert.ok(q.ok,JSON.stringify(q));assert.ok(G.executeDelivery(s,plan(p,'C3')).ok);
 assert.equal(s.players[2].capital-capital[2],p===2?6:1);assert.equal(s.players[p].suspicion,stars[p]+1);
 assert.equal(s.constructions[0].contrabandStock,0);assert.equal(s.constructions[2].contrabandStock,1);
 assert.equal(G.contrabandInventory(s.constructions[1]).length,0);
 const saved=JSON.parse(JSON.stringify(s));assert.equal(G.acceptsContraband(saved.constructions[1].projectId),true);
});
test('farm remains pink-only after card-copy correction',()=>{
 const p=G.projectById(G.FARM_PROJECT_ID,{physicalPlaytestVersion:'E6.14'});assert.equal(G.contrabandSourceCapacity(G.FARM_PROJECT_ID),0);assert.doesNotMatch([p.actionText,p.limits,p.benefit].join(' '),/бирюзов|контрабанд/i);
});
