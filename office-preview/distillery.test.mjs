import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js';
import {initialBotGame,seeded,stepBot} from './bot.mjs';
import {gameTileView,tileLayoutKind} from './physical-playtest-tile-adapter.js';
import {reviewedTileSlots} from './physical-tile-layouts.js';
import {reviewedLivePieces} from './physical-tile-playtest-artwork.js';
import {projectedPickupConstruction} from './delivery-draft-preview.mjs';
import {E614_ORDINALS} from './physical-playtest-e614-state.js';
const ID=G.DISTILLERY_PROJECT_ID;
function fixture(){const s=initialBotGame(seeded(5));Object.assign(s,{phase:'development',view:'city',developmentPlayer:0,developmentComplete:false,activationMainActionUsed:false,newsCurrentIds:['E01'],newsH02Incident:null,round:3,projectMarketRefreshedRound:3,activeWorkerId:null,nextConstructionId:4,procurementRemaining:0});s.players.forEach(p=>{p.capital=30;p.portfolio=[]});s.constructions=[];return s}
function site(id,p,projectId,i,extra={}){return {id,playerId:p,projectId,districtId:'soma',plotSlot:E614_ORDINALS.soma[i],status:'complete',materialsDelivered:[...G.projectById(projectId).materials],warehouseInventory:[],startedRound:1,completedRound:1,...extra}}
test('distillery two normal cards, exact recipe, ordinary land, completion risk/income/VP and independent stock',()=>{
 const p=G.projectById(ID);assert.deepEqual([p.open,p.income,p.prestige,p.risk.fire,p.risk.earthquake],[5,3,2,2,0]);assert.deepEqual(p.types,['Промышленное']);assert.deepEqual(p.materials,['Lumber','Lumber','Masonry','Steel','Steel']);assert.equal(G.createProjectCardPool({rng:seeded(10)}).filter(c=>c.id===ID).length,G.PROJECT_COPIES);assert.equal(p.allowedDistricts,undefined);assert.equal(p.freeLandDistricts,undefined);
 const s=fixture(),d='soma';s.players[0].portfolio=[ID];s.districts[d].landValue=3;s.players[0].workers[0].districtId=d;assert.ok(G.selectWorker(s,0,s.players[0].workers[0].id).ok);const vp=s.players[0].prestige;
 const c=G.beginConstruction(s,0,ID,d,{plotSlot:E614_ORDINALS.soma[0]});assert.ok(c.ok,JSON.stringify(c));assert.equal(c.cost,3);assert.equal(tileLayoutKind(ID),'reviewed');assert.equal(reviewedTileSlots(gameTileView(s,c.construction),50).length,5);
 c.construction.materialsDelivered=[...p.materials];assert.ok(G.completeConstruction(s,c.construction).ok);assert.equal(s.players[0].prestige,vp+2);assert.equal(G.buildingIncome(s,0),3);assert.equal(s.districts[d].landValue,3);
 assert.deepEqual(G.pinkInventory(c.construction),[G.SPIRITS_CARGO,G.SPIRITS_CARGO]);assert.deepEqual(G.contrabandInventory(c.construction),[G.CONTRABAND_CARGO]);const v=gameTileView(s,c.construction);assert.equal(v.live.hasAction,false);assert.equal(v.live.capacity,3);assert.deepEqual(reviewedTileSlots(v,50).map(x=>x.resource),[G.SPIRITS_CARGO,G.SPIRITS_CARGO,G.CONTRABAND_CARGO]);assert.equal(G.acceptsContraband(ID),false);
});
test('mixed route uses ordinary payouts, stock, cyan suspicion and refill; no extra component or transfer rule',()=>{
 const s=fixture();s.constructions=[site('C1',1,ID,0,{spiritsStock:2,contrabandStock:1}),site('C2',2,'gambling_club',1),site('C3',2,'pub',2)];
 const plan={playerId:0,haulerId:G.availableDeliveryHaulers(s)[0].id,source:{kind:'goods',id:'C1'},cargo:[G.SPIRITS_CARGO,G.SPIRITS_CARGO],route:['soma'],pickups:[{source:{kind:'contraband',id:'C1'},cargo:[G.CONTRABAND_CARGO],routeIndex:0}],drops:[{kind:'goods-sale',id:'C3',routeIndex:0,materials:[G.SPIRITS_CARGO,G.SPIRITS_CARGO],goodsSourceIds:['C1','C1']},{kind:'contraband-sale',id:'C2',routeIndex:0,materials:[G.CONTRABAND_CARGO]}]};
 assert.deepEqual(G.deliverySourceInfo(s,0,{kind:'goods',id:'C1'}).inventory,[G.SPIRITS_CARGO,G.SPIRITS_CARGO]);
 const proj=projectedPickupConstruction(s.constructions[0],plan);assert.equal(proj.count,3);assert.equal(proj.construction.spiritsStock,0);assert.equal(proj.construction.contrabandStock,0);assert.equal(s.constructions[0].spiritsStock,2);
 const q=G.validateDeliveryPlan(s,plan);assert.ok(q.ok,JSON.stringify(q));assert.equal(q.cost.total,2);
 const before=s.players.map(p=>p.capital);assert.ok(G.executeDelivery(s,plan).ok);assert.deepEqual(s.players.map((p,i)=>p.capital-before[i]),[10,3,3]);assert.equal(s.players[0].suspicion,1);assert.equal(s.players[1].suspicion,0);assert.equal(s.players[2].suspicion,0);
 assert.equal(s.constructions[0].spiritsStock,0);assert.equal(s.constructions[0].contrabandStock,0);
 assert.equal(G.goodsBuyerRemaining(s,s.constructions[2]),0);
 s.developmentComplete=true;s.developmentSlotsUsed=[3,3,3];s.developmentPlayer=null;assert.ok(G.cleanupMarket(s,{rng:seeded(7)}).ok);assert.equal(s.constructions[0].spiritsStock,2);assert.equal(s.constructions[0].contrabandStock,1);
});
test('bot uses the legal pink trade source and cyan stays in its own printed slot',()=>{
 const s=fixture();s.constructions=[site('C1',1,ID,0,{spiritsStock:2,contrabandStock:1}),site('C2',2,'pub',1)];
 const w=G.availableWorkers(s,0)[0];assert.ok(G.selectWorker(s,0,w.id).ok);const target=G.workerReachableDistricts(s,0,w.id).find(x=>x!==w.districtId);assert.ok(G.moveWorker(s,0,target).ok);
 const r=stepBot(s,{controlled:[0],rng:seeded(3),styles:{0:'economist'}});assert.ok(r.ok,JSON.stringify(r));assert.equal(r.method,'executeDelivery');assert.equal(s.constructions[0].spiritsStock,0);assert.equal(s.constructions[0].contrabandStock,1);
 const live=reviewedLivePieces(gameTileView(s,s.constructions[0]),50);assert.equal(live.length,1);assert.equal(live[0].slot.resource,G.CONTRABAND_CARGO);
});
test('five-material recipe completes through two real deliveries without requiring a new warehouse rule',()=>{
 const s=fixture(),d='soma';s.players[0].portfolio=[ID];s.players[0].workers[0].districtId=d;assert.ok(G.selectWorker(s,0,s.players[0].workers[0].id).ok);
 const site=G.beginConstruction(s,0,ID,d,{plotSlot:E614_ORDINALS.soma[0]});assert.ok(site.ok,JSON.stringify(site));const c=site.construction;
 s.logisticsSupply.pacificmail=['Lumber','Lumber','Masonry','Steel','Steel'];
 const plan=materials=>({playerId:0,haulerId:G.availableDeliveryHaulers(s)[0].id,source:{kind:'node',id:'pacificmail'},cargo:materials,route:[d],drops:[{kind:'construction',id:c.id,routeIndex:0,materials}]});
 let q=G.validateDeliveryPlan(s,plan(['Lumber','Lumber','Masonry']));assert.ok(q.ok,JSON.stringify(q));assert.ok(G.executeDelivery(s,plan(['Lumber','Lumber','Masonry'])).ok);assert.equal(c.status,'under-construction');
 assert.ok(G.endActivation(s,0).ok);
 while(G.currentDeveloper(s)!==0){const id=G.currentDeveloper(s);const w=G.availableWorkers(s,id)[0];assert.ok(G.selectWorker(s,id,w.id).ok);const to=G.workerReachableDistricts(s,id,w.id).find(x=>x!==w.districtId);assert.ok(G.moveWorker(s,id,to).ok);assert.ok(G.endActivation(s,id).ok);}
 q=G.validateDeliveryPlan(s,plan(['Steel','Steel']));assert.ok(q.ok,JSON.stringify(q));assert.ok(G.executeDelivery(s,plan(['Steel','Steel'])).ok);
 const completed=s.constructions.find(x=>x.id===c.id);assert.equal(completed.status,'complete');assert.equal(completed.spiritsStock,2);assert.equal(completed.contrabandStock,1);
});
