import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=research23';
import {initialBotGame,seeded,stepBot} from './bot.mjs';
import {gameTileView,tileLayoutKind} from './physical-playtest-tile-adapter.js';
import {reviewedLivePieces} from './physical-tile-playtest-artwork.js';
import {reviewedTileSlots} from './physical-tile-layouts.js';
import {projectedPickupConstruction,projectedDeliveryTarget} from './delivery-draft-preview.mjs';
const ID=G.FISHERY_PROJECT_ID;
function fixture(){const s=initialBotGame(seeded(5));s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;s.activationMainActionUsed=false;s.newsCurrentIds=['E01'];s.newsH02Incident=null;s.round=3;s.projectMarketRefreshedRound=3;s.players.forEach(p=>p.capital=30);s.players[0].portfolio=[ID];s.constructions=[];s.nextConstructionId=4;s.procurementRemaining=0;return s}
function site(id,p,projectId,districtId='northbeach',plotSlot=1,extra={}){return {id,playerId:p,projectId,districtId,plotSlot,status:'complete',materialsDelivered:[...G.projectById(projectId).materials],warehouseInventory:[],startedRound:1,completedRound:1,...extra}}
const trade=(s,resource=G.FISH_CARGO,n=2)=>({playerId:0,haulerId:G.availableDeliveryHaulers(s)[0].id,source:{kind:'goods',id:'C1'},cargo:Array(n).fill(resource),route:['northbeach'],drops:[{kind:'goods-sale',id:'C2',routeIndex:0,materials:Array(n).fill(resource),goodsSourceIds:Array(n).fill('C1')}]});
test('approved fishery is a normal project, two copies, north free land, no other geographic restriction; completes with stock',()=>{
 const p=G.projectById(ID);assert.deepEqual([p.open,p.income,p.prestige,p.risk.fire,p.risk.earthquake],[5,1,1,1,0]);assert.deepEqual(p.types,['Промышленное','Торговое']);assert.deepEqual(p.materials,['Lumber','Lumber','Steel']);assert.deepEqual(p.freeLandDistricts,['marina','northbeach']);assert.equal(p.allowedDistricts,undefined);assert.equal(G.createProjectCardPool({rng:seeded(10)}).filter(c=>c.id===ID).length,G.PROJECT_COPIES);
 for(const d of ['marina','northbeach','financial','soma','sunset']){
  const s=fixture();s.districts[d].landValue=3;s.players[0].workers[0].districtId=d;assert.ok(G.selectWorker(s,0,s.players[0].workers[0].id).ok);s.players[0].bureauContracts=1;
  const waived=G.RESORT_FREE_LAND_DISTRICTS.includes(d),q=G.constructionEligibility(s,0,ID,d,{useBureauContract:false});assert.ok(q.ok,JSON.stringify(q));assert.equal(q.landCost,waived?0:3);
  const c=G.beginConstruction(s,0,ID,d,{useBureauContract:true});assert.ok(c.ok,JSON.stringify(c));assert.equal(c.cost,0);assert.equal(s.players[0].bureauContracts,waived?1:0);assert.equal(s.districts[d].landValue,3);
  assert.deepEqual(G.pinkInventory(c.construction),[]);const front=gameTileView(s,c.construction);assert.deepEqual(front.catalog.freeLandDistricts,['marina','northbeach']);assert.equal(tileLayoutKind(ID),'reviewed');c.construction.materialsDelivered=[...p.materials];const vp=s.players[0].prestige;assert.ok(G.completeConstruction(s,c.construction).ok);assert.equal(G.buildingIncome(s,0),1);assert.equal(s.players[0].prestige,vp+1);assert.deepEqual(G.pinkInventory(c.construction),[G.FISH_CARGO,G.FISH_CARGO]);
  const v=gameTileView(s,c.construction);assert.equal(v.live.hasAction,false);assert.equal(v.live.capacity,3);assert.deepEqual(G.contrabandInventory(c.construction),[G.CONTRABAND_CARGO]);assert.deepEqual(reviewedTileSlots(v,50).map(x=>[x.kind,x.resource]),[['stock',G.FISH_CARGO],['stock',G.FISH_CARGO],['stock',G.CONTRABAND_CARGO]]);
 }
});
test('fish uses ordinary payout and common buyer limit; preview, wrong goods, no warehouse, save and round reset',()=>{
 const s=fixture();s.constructions=[site('C1',1,ID,'northbeach',1,{fishStock:2}),site('C2',2,G.COASTAL_RESORT_ID,'northbeach',2)];
 const invalid=trade(s,G.BEER_CARGO);assert.equal(G.validateDeliveryPlan(s,invalid).ok,false);assert.equal(G.validateDeliveryPlan(s,trade(s,G.FISH_CARGO,3)).ok,false);
 const plan=trade(s),projected=projectedPickupConstruction(s.constructions[0],plan);assert.equal(projected.count,2);assert.equal(projected.construction.fishStock,0);assert.equal(s.constructions[0].fishStock,2);
 const preview=projectedDeliveryTarget(s,s.constructions[1],plan.drops);assert.equal(G.goodsBuyerUsed(s,preview.construction),2);assert.equal(G.goodsBuyerUsed(s,s.constructions[1]),0);
 const before=s.players.map(p=>p.capital),q=G.validateDeliveryPlan(s,plan);assert.ok(q.ok,JSON.stringify(q));assert.equal(q.cost.total,1);assert.ok(G.executeDelivery(s,plan).ok);assert.deepEqual(s.players.map((p,i)=>p.capital-before[i]),[5,2,2]);assert.equal(s.constructions[0].fishStock,0);assert.equal(G.goodsBuyerRemaining(s,s.constructions[1]),0);
 const saved=JSON.parse(JSON.stringify(s));assert.equal(G.pinkInventory(saved.constructions[0]).length,0);assert.equal(G.goodsBuyerRemaining(saved,saved.constructions[1]),0);
 s.developmentComplete=true;s.developmentSlotsUsed=[3,3,3];s.developmentPlayer=null;const r=G.cleanupMarket(s,{rng:seeded(7)});assert.ok(r.ok,JSON.stringify(r));assert.equal(s.round,4);assert.equal(s.constructions[0].fishStock,2);assert.equal(G.goodsBuyerRemaining(s,s.constructions[1]),2);
});
test('ordinary third party bot sells fish to resort, not special rules',()=>{
 const s=fixture();s.constructions=[site('C1',1,ID,'northbeach',1,{fishStock:2}),site('C2',2,G.COASTAL_RESORT_ID,'northbeach',2)];// OFFICE33 deliberately compares building + freight against a sale rather
  // than mandating freight as the first action. Isolate the buyer/source
  // contract by spending the ordinary worker via a real legal move first.
  const worker=G.availableWorkers(s,0)[0];assert.ok(G.selectWorker(s,0,worker.id).ok);
  const target=G.workerReachableDistricts(s,0,worker.id).find(id=>id!==worker.districtId);
  assert.ok(G.moveWorker(s,0,target).ok);
  const r=stepBot(s,{controlled:[0],rng:seeded(3),styles:{0:'economist'}});assert.ok(r.ok,JSON.stringify(r));assert.equal(r.method,'executeDelivery');assert.equal(s.constructions[0].fishStock,0);assert.equal(G.goodsBuyerRemaining(s,s.constructions[1]),0);
});

test('mixed fishery supplies an independent cyan cube; sale pays same criminal rules and only carrier gains suspicion',()=>{
 const s=fixture();s.constructions=[site('C1',1,ID,'northbeach',1,{fishStock:2,contrabandStock:1}),site('C2',2,'rare_goods_shop','northbeach',2)];
 const plan={playerId:0,haulerId:G.availableDeliveryHaulers(s)[0].id,source:{kind:'contraband',id:'C1'},cargo:[G.CONTRABAND_CARGO],route:['northbeach'],drops:[{kind:'contraband-sale',id:'C2',routeIndex:0,materials:[G.CONTRABAND_CARGO]}]};
 assert.deepEqual(G.completedContrabandSources(s).map(c=>c.id),['C1']);
 assert.deepEqual(G.deliverySourceInfo(s,0,{kind:'goods',id:'C1'}).inventory,[G.FISH_CARGO,G.FISH_CARGO]);
 assert.deepEqual(G.deliverySourceInfo(s,0,{kind:'contraband',id:'C1'}).inventory,[G.CONTRABAND_CARGO]);
 const pending=projectedPickupConstruction(s.constructions[0],plan);assert.equal(pending.count,1);assert.equal(pending.construction.contrabandStock,0);assert.equal(pending.construction.fishStock,2);assert.equal(s.constructions[0].contrabandStock,1);
 const before=s.players.map(p=>p.capital),q=G.validateDeliveryPlan(s,plan);assert.ok(q.ok,JSON.stringify(q));assert.equal(q.cost.total,1);
 assert.ok(G.executeDelivery(s,plan).ok);assert.deepEqual(s.players.map((p,i)=>p.capital-before[i]),[5,1,1]);assert.deepEqual(s.players.map(p=>p.suspicion),[1,0,0]);assert.equal(s.constructions[0].contrabandStock,0);assert.equal(s.constructions[0].fishStock,2);
 const saved=JSON.parse(JSON.stringify(s));assert.equal(G.contrabandInventory(saved.constructions[0]).length,0);
 s.developmentComplete=true;s.developmentSlotsUsed=[3,3,3];s.developmentPlayer=null;assert.ok(G.cleanupMarket(s,{rng:seeded(7)}).ok);assert.equal(s.constructions[0].fishStock,2);assert.equal(s.constructions[0].contrabandStock,1);
});
test('mixed stock stays in its own printed slots after either pickup, including a combined draft',()=>{
 const s=fixture();const c=site('C1',1,ID,'northbeach',1,{fishStock:0,contrabandStock:1});s.constructions=[c];
 const pieces=reviewedLivePieces(gameTileView(s,c),50);assert.equal(pieces.length,1);assert.equal(pieces[0].slot.resource,G.CONTRABAND_CARGO);assert.equal(pieces[0].resource,G.CONTRABAND_CARGO);
 c.fishStock=2;const draft={source:{kind:'goods',id:'C1'},cargo:[G.FISH_CARGO],pickups:[{source:{kind:'contraband',id:'C1'},cargo:[G.CONTRABAND_CARGO],routeIndex:0}]};const result=projectedPickupConstruction(c,draft);assert.equal(result.count,2);assert.equal(result.construction.fishStock,1);assert.equal(result.construction.contrabandStock,0);assert.equal(c.fishStock,2);assert.equal(c.contrabandStock,1);
 const live=reviewedLivePieces(gameTileView(s,result.construction),50);assert.deepEqual(live.map(x=>[x.slot.resource,x.resource]),[[G.FISH_CARGO,G.FISH_CARGO]]);
});
