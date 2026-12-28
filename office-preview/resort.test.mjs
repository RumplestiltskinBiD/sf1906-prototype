import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=activation33';
import {initialBotGame,seeded,stepBot} from './bot.mjs';
import {gameTileView,tileLayoutKind} from './physical-playtest-tile-adapter.js';
import {reviewedTileSlots} from './physical-tile-layouts.js';
import {projectedDeliveryTarget} from './delivery-draft-preview.mjs';
const ID=G.COASTAL_RESORT_ID;
function fixture(){const s=initialBotGame(seeded(5));s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;s.activationMainActionUsed=false;s.newsCurrentIds=['E01'];s.newsH02Incident=null;s.round=3;s.projectMarketRefreshedRound=3;s.players.forEach(p=>p.capital=30);s.players[0].portfolio=[ID];s.constructions=[];s.nextConstructionId=4;s.procurementRemaining=0;return s}
function site(id,p,projectId,districtId='northbeach',plotSlot=1,extra={}){return {id,playerId:p,projectId,districtId,plotSlot,status:'complete',materialsDelivered:[...G.projectById(projectId).materials],warehouseInventory:[],startedRound:1,completedRound:1,...extra}}
test('approved resort category, cost and legal build anywhere; concession in two districts without consuming Bureau token',()=>{
 const p=G.projectById(ID);assert.deepEqual([p.open,p.income,p.prestige,p.risk.fire,p.risk.earthquake],[4,2,2,1,0]);assert.deepEqual(p.types,['Бизнес','Общественное']);assert.deepEqual(p.materials,['Lumber','Masonry','Masonry','Steel']);assert.deepEqual(p.freeLandDistricts,['marina','northbeach']);assert.equal(G.createProjectCardPool({rng:seeded(10)}).filter(c=>c.id===ID).length,G.PROJECT_COPIES);assert.equal(p.allowedDistricts,undefined);
 for(const d of ['marina','northbeach','financial','soma','sunset']){
  const s=fixture();s.districts[d].landValue=3;s.players[0].workers[0].districtId=d;assert.ok(G.selectWorker(s,0,s.players[0].workers[0].id).ok);s.players[0].bureauContracts=1;
  const waived=G.RESORT_FREE_LAND_DISTRICTS.includes(d),q=G.constructionEligibility(s,0,ID,d,{useBureauContract:false});assert.ok(q.ok,JSON.stringify(q));assert.equal(q.landCost,waived?0:3);assert.equal(q.districtLandWaived,waived);assert.equal(q.bureauDiscountAvailable,waived?0:3);
  const c=G.beginConstruction(s,0,ID,d,{useBureauContract:true});assert.ok(c.ok,JSON.stringify(c));assert.equal(c.cost,0);assert.equal(s.players[0].bureauContracts,waived?1:0);assert.equal(s.districts[d].landValue,3);
  const front=gameTileView(s,c.construction);assert.deepEqual(front.catalog.freeLandDistricts,['marina','northbeach']);assert.equal(tileLayoutKind(ID),'reviewed');assert.deepEqual(reviewedTileSlots(front,50).map(x=>x.resource),p.materials);c.construction.materialsDelivered=['Lumber','Masonry','Steel'];assert.equal(G.completeConstruction(s,c.construction).ok,false);assert.equal(c.construction.status,'under-construction');c.construction.materialsDelivered=[...p.materials];const vp=s.players[0].prestige;assert.ok(G.completeConstruction(s,c.construction).ok);assert.equal(G.buildingIncome(s,0),2);assert.equal(s.players[0].prestige,vp+2);
  const v=gameTileView(s,c.construction);assert.equal(v.live.hasAction,false);assert.equal(v.live.capacity,2);assert.equal(reviewedTileSlots(v,50).filter(x=>x.kind==='goods').length,2);
 }
 const s=fixture();s.players[0].portfolio=['chinese_herbal_pharmacy'];s.players[0].workers[0].districtId='chinatown';G.selectWorker(s,0,s.players[0].workers[0].id);s.districts.chinatown.landValue=3;s.players[0].bureauContracts=1;const check=G.constructionEligibility(s,0,'chinese_herbal_pharmacy','chinatown');assert.ok(check.ok);assert.equal(check.landCost,0);assert.equal(check.bureauDiscountAvailable,0);
});
const trade=(s,resource=G.FARM_CARGO,n=2)=>({playerId:0,haulerId:G.availableDeliveryHaulers(s)[0].id,source:{kind:'goods',id:'C1'},cargo:Array(n).fill(resource),route:['northbeach'],drops:[{kind:'goods-sale',id:'C2',routeIndex:0,materials:Array(n).fill(resource),goodsSourceIds:Array(n).fill('C1')}]});
test('resort accepts all pink goods with same shared capacity, payouts and annual renewal; no special action',()=>{
 for(const [type,project,stock] of [[G.FARM_CARGO,G.FARM_PROJECT_ID,{farmStock:2}],[G.BEER_CARGO,'brewery',{beerStock:2}],[G.BREAD_CARGO,G.BREAD_FACTORY_ID,{breadStock:2}]]){
  const s=fixture();s.constructions=[site('C1',1,project,'northbeach',1,stock),site('C2',2,ID,'northbeach',2)];const plan=trade(s,type);const preview=projectedDeliveryTarget(s,s.constructions[1],plan.drops);assert.equal(G.goodsBuyerUsed(s,preview.construction),2);assert.equal(G.goodsBuyerUsed(s,s.constructions[1]),0);
  const before=s.players.map(p=>p.capital),q=G.validateDeliveryPlan(s,plan);assert.ok(q.ok,JSON.stringify(q));assert.equal(q.cost.total,1);assert.ok(G.executeDelivery(s,plan).ok);assert.deepEqual(s.players.map((p,i)=>p.capital-before[i]),[5,2,2]);assert.equal(G.goodsBuyerRemaining(s,s.constructions[1]),0);const saved=JSON.parse(JSON.stringify(s));assert.equal(G.goodsBuyerRemaining(saved,saved.constructions[1]),0);saved.round++;assert.equal(G.goodsBuyerRemaining(saved,saved.constructions[1]),2);
 }
});
test('wrong cargo, uncompleted resort and exhausted shared slot denied; ordinary bot uses resort buyer',()=>{
 const s=fixture();s.constructions=[site('C1',1,G.FARM_PROJECT_ID,'northbeach',1,{farmStock:2}),site('C2',2,ID,'northbeach',2,{status:'under-construction'})];assert.equal(G.validateDeliveryPlan(s,trade(s)).ok,false);
 s.constructions[1].status='complete';assert.equal(G.validateDeliveryPlan(s,trade(s,'Lumber',1)).ok,false);s.constructions[1].goodsIntakeRound=s.round;s.constructions[1].goodsIntakeCount=1;assert.equal(G.validateDeliveryPlan(s,trade(s)).ok,false);s.constructions[1].goodsIntakeCount=0;
 // OFFICE33 deliberately compares building + freight against a sale rather
  // than mandating freight as the first action. Isolate the buyer/source
  // contract by spending the ordinary worker via a real legal move first.
  const worker=G.availableWorkers(s,0)[0];assert.ok(G.selectWorker(s,0,worker.id).ok);
  const target=G.workerReachableDistricts(s,0,worker.id).find(id=>id!==worker.districtId);
  assert.ok(G.moveWorker(s,0,target).ok);
  const r=stepBot(s,{controlled:[0],rng:seeded(2)});assert.ok(r.ok,JSON.stringify(r));assert.equal(r.method,'executeDelivery');assert.equal(G.goodsBuyerRemaining(s,s.constructions[1]),0);
});
test('four-material resort completes on the last delivery, including an old three-material construction save',()=>{
 const s=fixture(),p=G.projectById(ID);s.constructions=[site('C1',0,ID,'northbeach',1,{status:'under-construction',materialsDelivered:['Lumber','Masonry','Steel'],completedRound:null})];
 s.logisticsSupply.broadway=['Masonry'];const old=JSON.parse(JSON.stringify(s)),before=old.players[0].prestige;
 const plan={playerId:0,haulerId:G.availableDeliveryHaulers(old)[0].id,source:{kind:'node',id:'broadway'},cargo:['Masonry'],route:['northbeach'],drops:[{kind:'construction',id:'C1',routeIndex:0,materials:['Masonry']}]};
 assert.equal(G.canCompleteConstruction(old,'C1').ok,false);
 assert.equal(G.validateDeliveryPlan(old,plan).ok,true);
 assert.equal(G.executeDelivery(old,plan).ok,true);
 assert.equal(old.constructions[0].status,'complete');assert.deepEqual(old.constructions[0].materialsDelivered,p.materials);assert.equal(old.players[0].prestige,before+2);
 assert.equal(G.buildingIncome(old,0),2);
});
