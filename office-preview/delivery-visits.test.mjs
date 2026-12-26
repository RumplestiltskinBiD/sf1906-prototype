import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js';
import {initialBotGame,seeded} from './bot.mjs';
import {targetAssignment,dropForVisit} from './delivery-visits.mjs';

function fixture(){
 const s=initialBotGame(seeded(5));
 s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;s.activationMainActionUsed=false;
 s.players.forEach(p=>p.capital=30);s.round=6;s.newsCurrentIds=['E01'];s.procurementRemaining=0;
 if(s.newsH02Incident)s.newsH02Incident.resolvedRound=s.round;
 s.constructions=[{id:'C1',projectId:'hall_of_justice',playerId:0,districtId:'financial',plotSlot:3,status:'under-construction',materialsDelivered:[],warehouseInventory:[],startedRound:6}];
 s.logisticsSupply.southernpacific=['Masonry','Masonry','Steel'];
 s.logisticsSupply.broadway=['Lumber'];
 const plan={playerId:0,haulerId:G.availableDeliveryHaulers(s)[0].id,source:{kind:'node',id:'southernpacific'},cargo:['Masonry','Masonry','Steel'],route:['soma','financial','northbeach','financial'],
 pickups:[{source:{kind:'node',id:'broadway'},routeIndex:2,cargo:['Lumber']}],drops:[]};
 return {s,plan};
}
test('four materials on SoMa → Financial → Broadway → Financial, second visit gets fourth cube',()=>{
 const {s,plan}=fixture();
 const a=dropForVisit(plan.drops,'construction','C1',1);a.materials.push(...plan.cargo);
 const b=dropForVisit(plan.drops,'construction','C1',3);b.materials.push('Lumber');
 assert.deepEqual(plan.drops.map(d=>d.routeIndex),[1,3]);
 assert.equal(targetAssignment(plan.drops,'construction','C1').materials.length,4);
 const check=G.validateDeliveryPlan(s,plan);assert.equal(check.ok,true,JSON.stringify(check));
 assert.equal(check.cost.loadingCost,1);
 assert.equal(G.executeDelivery(s,plan).ok,true);
 assert.equal(s.constructions[0].status,'complete');
 assert.equal(s.logisticsSupply.broadway.length,0);
 assert.equal(s.players[0].capital,30-check.cost.total);
});
test('old erroneous merge into first stop remains invalid, no resources consumed',()=>{
 const {s,plan}=fixture();
 dropForVisit(plan.drops,'construction','C1',1).materials.push(...plan.cargo,'Lumber');
 const before=JSON.stringify(s);
 assert.equal(G.validateDeliveryPlan(s,plan).reason,'unload-before-pickup');
 assert.equal(G.executeDelivery(s,plan).ok,false);
 assert.equal(JSON.stringify(s),before);
});
test('same visit remains grouped, destination total across visits counts goods and undo correctly',()=>{
 const drops=[];
 const a=dropForVisit(drops,'goods-sale','C2',1);a.materials.push('Beer');a.goodsSourceIds=['A'];
 const again=dropForVisit(drops,'goods-sale','C2',1);assert.equal(a,again);
 const b=dropForVisit(drops,'goods-sale','C2',3);b.materials.push('Bread');b.goodsSourceIds=['B'];
 assert.deepEqual(targetAssignment(drops,'goods-sale','C2').materials,['Beer','Bread']);
 assert.deepEqual(targetAssignment(drops,'goods-sale','C2').goodsSourceIds,['A','B']);
 assert.deepEqual(targetAssignment(drops.filter(d=>d.routeIndex<3),'goods-sale','C2').materials,['Beer']);
});
