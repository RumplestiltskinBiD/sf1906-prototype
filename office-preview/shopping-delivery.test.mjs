import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=office-market5';
import {initialBotGame,seeded} from './bot.mjs';
import {OFFICE_DEPARTMENTS,grantOfficeCard,assignOfficeCard} from './office-state.mjs?v=departments20';
import {ensurePlotAssignments} from './physical-plot-state.js';

export function shoppingFixture(level=0){
 const s=initialBotGame(seeded(5));
 s.round=3;s.projectMarketRefreshedRound=3;s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;s.developmentSlotsUsed=[0,0,0];s.activationMainActionUsed=false;
 s.players.forEach(p=>{p.capital=30;p.portfolio=[]});s.newsCurrentIds=['E01'];if(s.newsH02Incident)s.newsH02Incident.resolvedRound=s.round;
 const b=(id,projectId,playerId,plotSlot,status='complete')=>({id,projectId,playerId,districtId:'soma',plotSlot,status,materialsDelivered:status==='complete'?[...G.projectById(projectId).materials]:[],warehouseInventory:[],startedRound:1,completedRound:status==='complete'?1:null});
 s.constructions=[b('C1','shops',1,1),b('C2','std_warehouse',0,2),b('C3','pub',0,4,'under-construction')];s.nextConstructionId=4;ensurePlotAssignments(s);
 s.logisticsSupply.southernpacific=['Lumber','Masonry','Masonry'];
 const w=s.players[0].workers[0];w.districtId='soma';assert.ok(G.selectWorker(s,0,w.id).ok);
 const dept=OFFICE_DEPARTMENTS.find(d=>d.id==='dispatch');
 for(let i=0;i<level;i++)for(const [j,type] of dept.tiers[i].needs.entries()){
   const c={id:'test'+i+j,name:type,types:[type]};grantOfficeCard(s,0,c);assert.ok(assignOfficeCard(s,0,'dispatch',i,j,c.id).ok);
 }
 return s;
}
export function shoppingTrip(s,officeDelivery=false,materials=['Lumber']){
 return {playerId:0,haulerId:G.availableDeliveryHaulers(s)[0].id,source:{kind:'node',id:'southernpacific'},cargo:materials,route:['soma'],drops:[{kind:'warehouse',id:'C2',routeIndex:0,materials}],officeDelivery};
}
test('ordinary delivery before shopping: no money, worker, occupancy or owner reward changes on rejection',()=>{
 const s=shoppingFixture();assert.ok(G.executeDelivery(s,shoppingTrip(s)).ok);
 assert.equal(G.shoppingDeliveryAvailable(s,0),false);
 const before=JSON.stringify(s);
 assert.deepEqual(G.useShoppingProcurement(s,0,'C1'),{ok:false,reason:'no-delivery-left'});
 assert.equal(JSON.stringify(s),before);
 // The old delivery marker is scoped to the activation, not the entire year.
 s.developmentSlotsUsed[0]++;assert.equal(G.shoppingDeliveryAvailable(s,0),true);
 assert.ok(G.useShoppingProcurement(s,0,'C1').ok);
});
test('shopping before regular delivery still charges $1, rewards foreign owner, and discounts two paid units',()=>{
 const s=shoppingFixture(),cash=s.players[0].capital,owner=s.players[1].capital;
 assert.ok(G.useShoppingProcurement(s,0,'C1').ok);
 assert.equal(s.players[0].capital,cash-1);assert.equal(s.players[1].capital,owner+1);
 assert.equal(s.players[0].workersLeft,2);assert.equal(s.procurementRemaining,2);
 const plan=shoppingTrip(s,false,['Lumber','Masonry']);const cost=G.deliveryPlanCost(s,plan);
 assert.equal(cost.procurementUsed,2);assert.equal(cost.materialCost,0);
 assert.ok(G.executeDelivery(s,plan).ok);assert.equal(s.procurementRemaining,0);
});
test('after regular delivery, dispatch III permits shopping and discounted extra delivery; leader is spent only on trip',()=>{
 const s=shoppingFixture(3);assert.ok(G.executeDelivery(s,shoppingTrip(s)).ok);
 const ordinary=s.lastDeliveryKey;
 assert.equal(G.shoppingDeliveryAvailable(s,0),true);assert.ok(G.useShoppingProcurement(s,0,'C1').ok);
 assert.notEqual(s.players[0].office.leaderUsedRound,s.round);
 const plan=shoppingTrip(s,true,['Masonry','Masonry']);assert.equal(G.deliveryPlanCost(s,plan).materialCost,0);
 assert.ok(G.executeDelivery(s,plan).ok);assert.equal(s.lastDeliveryKey,ordinary);
 assert.equal(s.procurementRemaining,0);assert.equal(s.players[0].office.leaderUsedRound,s.round);
 assert.equal(G.shoppingDeliveryAvailable(s,0),false);
});
test('extra delivery first leaves ordinary delivery available; both used, or leader used elsewhere, blocks shopping',()=>{
 const s=shoppingFixture(3);assert.ok(G.executeDelivery(s,shoppingTrip(s,true)).ok);assert.equal(G.shoppingDeliveryAvailable(s,0),true);
 assert.ok(G.executeDelivery(s,shoppingTrip(s,false,['Masonry'])).ok);assert.equal(G.shoppingDeliveryAvailable(s,0),false);
 let before=JSON.stringify(s);assert.equal(G.useShoppingProcurement(s,0,'C1').reason,'no-delivery-left');assert.equal(JSON.stringify(s),before);
 const t=shoppingFixture(3);assert.ok(G.executeDelivery(t,shoppingTrip(t)).ok);t.players[0].office.leaderUsedRound=t.round;
 before=JSON.stringify(t);assert.equal(G.useShoppingProcurement(t,0,'C1').reason,'no-delivery-left');assert.equal(JSON.stringify(t),before);
 const y=shoppingFixture(2);assert.ok(G.executeDelivery(y,shoppingTrip(y)).ok);assert.equal(G.useShoppingProcurement(y,0,'C1').reason,'no-delivery-left');
});
