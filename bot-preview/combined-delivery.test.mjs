import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js';
import {initialBotGame,seeded} from './bot.mjs';
function fixture(){
 const s=initialBotGame(seeded(5));
 s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;s.activationMainActionUsed=false;
 s.players.forEach(p=>p.capital=13);s.round=3;
 if(s.newsH02Incident)s.newsH02Incident.resolvedRound=s.round;
 s.activeNewsCardId='E01';s.procurementRemaining=0;
 const build=(id,projectId,playerId,districtId,plotSlot,status='complete')=>({id,projectId,playerId,districtId,plotSlot,status,materialsDelivered:status==='complete'?[...G.projectById(projectId).materials]:[],warehouseInventory:[],startedRound:1,completedRound:status==='complete'?1:null});
 s.constructions=[{...build('C1','brewery',1,'soma',1),beerStock:2},build('C2','pub',2,'soma',2),build('C3','bakery',0,'soma',4),build('C4','std_fire',0,'potrero',1,'under-construction')];
 s.logisticsSupply.pacificmail=['Lumber'];s.logisticsSupply.southernpacific=['Lumber','Masonry','Steel'];
 const plan={playerId:0,haulerId:G.availableDeliveryHaulers(s)[0].id,source:{kind:'goods',id:'C1'},cargo:['Beer','Beer'],route:['soma','missionbay','potrero'],
 pickups:[{source:{kind:'node',id:'pacificmail'},routeIndex:0,cargo:['Lumber']},{source:{kind:'node',id:'southernpacific'},routeIndex:0,cargo:['Lumber','Masonry','Steel']}],
 drops:[{kind:'goods-sale',id:'C2',routeIndex:0,materials:['Beer','Beer'],goodsSourceIds:['C1','C1']},{kind:'bakery',id:'C3',routeIndex:0,materials:['Lumber']},{kind:'construction',id:'C4',routeIndex:2,materials:['Lumber','Masonry','Steel']}]};
 return {s,plan};
}
test('SoMa: sell two beers, deliver port lumber, refill rail and complete Potrero fire post',()=>{
 const {s,plan}=fixture();
 const check=G.validateDeliveryPlan(s,plan); assert.equal(check.ok,true,JSON.stringify(check));
 assert.equal(check.cost.loadingCost,2);assert.equal(check.cost.total,10);
 assert.equal(G.executeDelivery(s,plan).ok,true);
 assert.equal(s.players[0].capital,9);assert.equal(s.players[1].capital,15);assert.equal(s.players[2].capital,15);
 assert.equal(s.constructions[0].beerStock,0);assert.equal(G.goodsBuyerUsed(s,s.constructions[1]),2);
 assert.deepEqual(G.bakeryInventory(s.constructions[2]),['Lumber']);assert.equal(s.constructions[3].status,'complete');
});
test('still rejects a full wagon with no intervening unloading opportunity',()=>{
 const {s,plan}=fixture();
 plan.drops[0].routeIndex=2;s.constructions[1].districtId='potrero';
 assert.equal(G.validateDeliveryPlan(s,plan).reason,'capacity');
 const before=JSON.stringify(s);assert.equal(G.executeDelivery(s,plan).ok,false);assert.equal(JSON.stringify(s),before);
});
test('cannot unload at a stop before pickup arrives',()=>{
 const {s,plan}=fixture();s.logisticsSupply.broadway=['Lumber'];
 plan.pickups[0].source.id='broadway';plan.pickups[0].routeIndex=0;
 assert.equal(G.validateDeliveryPlan(s,plan).reason,'pickup-route');
});
