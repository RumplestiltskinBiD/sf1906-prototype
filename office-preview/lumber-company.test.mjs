import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=activation33';
import {initialBotGame,seeded,stepBot} from './bot.mjs';
import {gameTileView,tileLayoutKind} from './physical-playtest-tile-adapter.js';
import {reviewedTileSlots} from './physical-tile-layouts.js';
const ID=G.LUMBER_YARD_ID;
function fixture(){const s=initialBotGame(seeded(5));s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;s.activationMainActionUsed=false;s.newsCurrentIds=['E01'];s.newsH02Incident=null;s.round=3;s.projectMarketRefreshedRound=3;s.players.forEach(p=>p.capital=30);s.players[0].workers[0].districtId='innerrichmond';s.activeWorkerId=s.players[0].workers[0].id;s.constructions=[];s.nextConstructionId=4;s.procurementRemaining=0;return s}
const site=(id,playerId,projectId,districtId='innerrichmond',plotSlot=1,extra={})=>({id,playerId,projectId,districtId,plotSlot,status:'complete',materialsDelivered:[...G.projectById(projectId).materials],warehouseInventory:[],startedRound:1,completedRound:1,...extra});
const source={kind:'supplier',id:'C1'};
const plan=(s,resource='Lumber',n=3)=>({playerId:0,haulerId:G.availableDeliveryHaulers(s)[0].id,source,cargo:Array(n).fill(resource),route:['innerrichmond'],drops:[{kind:'warehouse',id:'C2',routeIndex:0,materials:Array(n).fill(resource)}]});
test('company catalog, two copies, construction permitted only Richmond, new source only after completion, reviewed face',()=>{
 const p=G.projectById(ID);assert.equal(p.name,'Лесоторговая компания');assert.deepEqual([p.open,p.income,p.prestige,p.risk.fire,p.risk.earthquake],[3,1,1,1,0]);assert.deepEqual(p.types,['Торговое']);assert.deepEqual(p.materials,['Lumber','Masonry','Steel']);assert.deepEqual(p.allowedDistricts,['innerrichmond','outerrichmond']);assert.equal(G.createProjectCardPool({rng:seeded(10)}).filter(c=>c.id===ID).length,G.PROJECT_COPIES);
 const s=fixture();s.players[0].portfolio=[ID];for(const d of G.DISTRICTS.filter(d=>d.buildable)){s.players[0].workers[0].districtId=d.id;assert.ok(G.selectWorker(s,0,s.players[0].workers[0].id).ok);const e=G.constructionEligibility(s,0,ID,d.id);assert.equal(e.ok,p.allowedDistricts.includes(d.id),d.id+' '+JSON.stringify(e))}
 s.players[0].workers[0].districtId='innerrichmond';const vp=s.players[0].prestige,land=s.districts.innerrichmond.landValue;const start=G.beginConstruction(s,0,ID,'innerrichmond');assert.ok(start.ok);const c=start.construction;
 assert.equal(G.deliverySourceInfo(s,0,{kind:'supplier',id:c.id}),null);c.materialsDelivered=[...p.materials];assert.ok(G.completeConstruction(s,c).ok);assert.equal(G.buildingIncome(s,0),1);assert.equal(s.players[0].prestige,vp+1);assert.equal(s.districts.innerrichmond.landValue,land);
 const v=gameTileView(s,c);assert.equal(tileLayoutKind(ID),'reviewed');assert.equal(reviewedTileSlots(v,50).length,0);assert.equal(v.live.hasAction,false);assert.equal(v.catalog.supply.unitPrice,3);assert.equal(G.deliverySourceInfo(s,2,{kind:'supplier',id:c.id}).unlimited,true);
 c.status='abandoned';assert.equal(G.deliverySourceInfo(s,0,{kind:'supplier',id:c.id}),null);
});
test('same purchase for owner and rival, no commission, renewable unlimited source, wrong resources and capacity rejected',()=>{
 for(const owner of [0,1]){const s=fixture();s.constructions=[site('C1',owner,ID),site('C2',0,'std_warehouse','innerrichmond',2)];
  const info=G.deliverySourceInfo(s,0,source);assert.equal(info.unlimited,true);assert.equal(info.building,true);assert.deepEqual(info.inventory,['Lumber','Lumber','Lumber']);assert.equal(info.unitPrice,3);
  assert.equal(G.validateDeliveryPlan(s,plan(s,'Steel',1)).ok,false);assert.equal(G.validateDeliveryPlan(s,plan(s,'Lumber',4)).ok,false);
  const p=plan(s),q=G.validateDeliveryPlan(s,p);assert.ok(q.ok,JSON.stringify(q));assert.equal(q.cost.materialCost,9);assert.equal(q.cost.total,10);const cash=s.players.map(x=>x.capital);assert.ok(G.executeDelivery(s,p).ok);assert.deepEqual(s.players.map((x,i)=>x.capital-cash[i]),[-10,0,0]);assert.deepEqual(s.constructions[1].warehouseInventory,['Lumber','Lumber','Lumber']);assert.deepEqual(G.deliverySourceInfo(s,2,source).inventory,info.inventory);assert.equal(G.replenishIndustrialProduction(s).length,0);
  const reload=JSON.parse(JSON.stringify(s));assert.equal(G.deliverySourceInfo(reload,1,source).unitPrice,3);assert.equal(G.materialSuppliers(reload).length,G.NEUTRAL_MATERIAL_SUPPLIERS.length+1);
 }
});
test('company follows ordinary procurement and R07 global lumber-price change',()=>{
 const s=fixture();s.constructions=[site('C1',1,ID),site('C2',0,'std_warehouse','innerrichmond',2)];
 Object.assign(s.research.R07,{status:'funded',holderId:2,fundedRound:1});s.procurementRemaining=2;
 assert.equal(G.purchaseMaterialUnitPrice(s,source,'Lumber'),4);const q=G.validateDeliveryPlan(s,plan(s));assert.ok(q.ok,JSON.stringify(q));assert.equal(q.cost.materialGross,12);assert.equal(q.cost.procurementUsed,2);assert.equal(q.cost.total,5);assert.ok(G.executeDelivery(s,plan(s)).ok);assert.equal(s.players[0].capital,25);assert.equal(s.players[1].capital,30);
});
test('bot uses company as public local source when competing nodes are empty',()=>{
 const s=fixture();s.constructions=[site('C1',1,ID),site('C2',0,'cottages','innerrichmond',2,{status:'under-construction',materialsDelivered:['Lumber','Masonry']})];for(const n of G.LOGISTICS_NODES)s.logisticsSupply[n.id]=[];
 // OFFICE33 may legitimately acquire/fund research before the freight.
 // The contract is to use the public local source within this activation.
 let r;for(let i=0;i<8;i++){r=stepBot(s,{controlled:[0],rng:seeded(2)});assert.ok(r.ok,JSON.stringify(r));if(r.method==='executeDelivery'||r.method==='endActivation')break;}
 assert.equal(r.method,'executeDelivery');assert.equal(s.constructions[1].status,'complete');assert.ok(s.log.some(x=>JSON.stringify(x).includes('Лесоторговая компания')));
});
test('company works as extra public pickup en route, no extra charge per cube or owner payment',()=>{
 const s=fixture();s.constructions=[site('C1',2,ID),site('C2',0,'std_warehouse','outerrichmond',2),site('C3',0,'std_warehouse','western',1,{warehouseInventory:['Steel']})];
 const p={playerId:0,haulerId:G.availableDeliveryHaulers(s)[0].id,source:{kind:'warehouse',id:'C3'},cargo:['Steel'],route:['western','innerrichmond','outerrichmond'],pickups:[{source,cargo:['Lumber','Lumber'],routeIndex:1}],drops:[{kind:'warehouse',id:'C2',routeIndex:2,materials:['Steel','Lumber','Lumber']}]};
 const q=G.validateDeliveryPlan(s,p);assert.ok(q.ok,JSON.stringify(q));assert.equal(q.cost.loadingCost,1);assert.equal(q.cost.materialCost,6);assert.equal(q.cost.total,10);assert.ok(G.executeDelivery(s,p).ok);assert.equal(s.players[0].capital,20);assert.equal(s.players[2].capital,30);assert.deepEqual(s.constructions[1].warehouseInventory,['Steel','Lumber','Lumber']);assert.deepEqual(G.deliverySourceInfo(s,1,source).inventory,['Lumber','Lumber','Lumber']);
});
