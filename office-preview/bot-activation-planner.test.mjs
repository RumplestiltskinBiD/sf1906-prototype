import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=activation33';
import {initialBotGame,seeded,planBotActivation,stepBot} from './bot.mjs';
import {grantOfficeCard,assignOfficeCard} from './office-state.mjs?v=activation33';
import {E614_ORDINALS} from './physical-playtest-e614-state.js';
const site=(id,projectId,districtId,playerId,slot=0,status='complete',materials=G.projectById(projectId).materials)=>({id,playerId,projectId,districtId,plotSlot:E614_ORDINALS[districtId][slot],status,materialsDelivered:[...materials],completedRound:status==='complete'?1:null});
function fixture(capital=20,round=3){
 const s=initialBotGame(seeded(5));s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;s.activationMainActionUsed=false;s.newsCurrentIds=['F03'];s.round=round;s.projectMarketRefreshedRound=round;s.constructions=[];s.nextConstructionId=10;s.newsH02Incident=null;s.newsH01Incident=null;s.newsC01Incident=null;s.newsF02Incident=null;s.newsC02Incident=null;s.newsF04Notices=null;
 s.players.forEach(p=>{p.capital=capital;p.portfolio=[];p.goals=[];p.workers.forEach(w=>{w.districtId='missionbay';w.used=false;w.jailed=false});});
 s.activeWorkerId=s.players[0].workers[0].id;s.researchMarket=[];s.researchMarketRound=round;s.districts.missionbay.landValue=0;s.districts.mission.landValue=0;s.districts.soma.landValue=2;
 s.logisticsSupply={broadway:[],pacificmail:['Lumber','Masonry','Masonry'],southernpacific:['Lumber','Lumber','Steel'],chinabasin:['Lumber','Masonry','Masonry','Steel'],unioniron:['Steel','Steel']};
 return s;
}
function sale(s){s.constructions=[{...site('C1','brewery','soma',1),beerStock:2},site('C2','pub','soma',2,1)];s.players[0].portfolio=['tenement'];return s;}
function plan(s){const before=JSON.stringify(s),p=planBotActivation(s,0,'economist');assert.equal(JSON.stringify(s),before,'planning is read-only');return p}
function next(s){return stepBot(s,{controlled:[0],rng:seeded(10)})}
function performMain(s){let r=next(s);if(r.method==='selectWorker')r=next(s);return r;}
function unlock(s,d,types){for(const [tier,needs] of types.entries())for(const [slot,type] of needs.entries()){
 const id=d+'-'+tier+'-'+slot;assert.ok(grantOfficeCard(s,0,{id,types:[type],name:id}));assert.ok(assignOfficeCard(s,0,d,tier,slot,id).ok);
}}
test('insufficient cash: sale first, then genuinely affordable new construction; no invented second delivery',()=>{
 const s=sale(fixture(1)),p=plan(s);assert.equal(p.first.kind,'delivery');assert.equal(p.first.trip.kind,'goods');assert.equal(p.main?.method,'beginConstruction');assert.equal(p.main.deferred,true);assert.deepEqual(p.sequence,['delivery','main']);
 const r=next(s);assert.ok(r.ok);assert.equal(r.method,'executeDelivery');assert.equal(s.players[0].capital,6);assert.equal(s.constructions[0].beerStock,0);assert.equal(s.activationMainActionUsed,false);
 const q=performMain(s);assert.ok(q.ok);assert.equal(q.method,'beginConstruction');assert.equal(s.activationMainActionUsed,true);const c=s.constructions.find(c=>c.playerId===0);assert.equal(c.status,'under-construction');assert.equal(c.materialsDelivered.length,0);
 assert.equal(plan(s).first.kind,'end');
});
test('cash rich: start building then deliver when completion beats the tempting goods sale',()=>{
 const s=sale(fixture(20));const p=plan(s);assert.equal(p.first.kind,'main');assert.equal(p.first.candidate.method,'beginConstruction');assert.deepEqual(p.sequence,['main','delivery']);
 const r=performMain(s);assert.equal(r.method,'beginConstruction');assert.ok(r.ok);const q=next(s);assert.equal(q.method,'executeDelivery');assert.ok(q.ok);assert.equal(s.constructions.find(c=>c.playerId===0).status,'complete');assert.equal(s.constructions[0].beerStock,2);
});
test('financial leader supplies liquidity to unlock a better real action and delivery',()=>{
 const s=fixture(3);s.players[0].portfolio=['tenement'];unlock(s,'finance',[['Бизнес']]);
 const p=plan(s);assert.equal(p.first.kind,'leader');assert.equal(p.first.method,'officeInvestor');assert.deepEqual(p.sequence,['leader','main','delivery']);
 const r=next(s);assert.ok(r.ok);assert.equal(r.method,'officeInvestor');assert.equal(s.players[0].capital,5);assert.equal(s.players[0].office.leaderUsedRound,s.round);assert.equal(s.activationMainActionUsed,false);
 assert.equal(performMain(s).method,'beginConstruction');assert.equal(next(s).method,'executeDelivery');
});
test('ordinary delivery already used: extra dispatch can be planned after worker, not a fictional free trip',()=>{
 const s=fixture(20);s.players[0].portfolio=['tenement'];unlock(s,'dispatch',[['Промышленное'],['Торговое','partner'],['Промышленное','research','goal']]);s.lastDeliveryKey=G.currentDeliveryKey(s,0);
 const p=plan(s);assert.equal(p.first.kind,'main');assert.equal(p.first.candidate.method,'beginConstruction');assert.equal(p.first.candidate.bundle.plan.officeDelivery,true);assert.equal(p.first.candidate.deferred,false);
 const r=performMain(s);assert.ok(r.ok);assert.equal(r.method,'beginConstruction');const q=next(s);assert.ok(q.ok);assert.equal(q.method,'executeDelivery');assert.equal(s.players[0].office.leaderUsedRound,s.round);assert.equal(s.constructions.find(c=>c.playerId===0).status,'complete');assert.equal(plan(s).first.kind,'end');
});
test('procurement can precede the delivery, preserving the legal material discount',()=>{
 const s=fixture(12);s.constructions=[site('C1','shops','missionbay',1),site('C2','tenement','missionbay',0,1,'under-construction',[])];
 const p=plan(s);assert.equal(p.first.kind,'main');assert.equal(p.first.candidate.method,'useShoppingProcurement');assert.deepEqual(p.sequence,['main','delivery']);
 const r=performMain(s);assert.ok(r.ok);assert.equal(r.method,'useShoppingProcurement');const q=next(s);assert.ok(q.ok);assert.equal(q.method,'executeDelivery');assert.equal(s.constructions.find(c=>c.id==='C2').status,'complete');
});
test('last activation of 1905: sale cannot justify starting an undeliverable construction',()=>{
 const s=sale(fixture(1,6));s.developmentSlotsUsed[0]=2;const p=plan(s);assert.equal(p.first.kind,'delivery');assert.notEqual(p.main?.method,'beginConstruction');
 const r=next(s);assert.ok(r.ok);assert.equal(r.method,'executeDelivery');assert.notEqual(plan(s).first.candidate?.method,'beginConstruction');
});
test('planner observes no secret draws and never executes human choices',()=>{
 const s=sale(fixture(1)),a=plan(s),t=structuredClone(s);t.deck.reverse();t.newsDeck.reverse();
 assert.deepEqual(plan(t),a);const before=JSON.stringify(s),r=stepBot(s,{controlled:[1,2],rng:seeded(10)});assert.equal(r.waiting,'human');assert.equal(JSON.stringify(s),before);
});
test('a confirmed construction keeps its evaluated cargo instead of switching to a tempting sale',()=>{
 const s=sale(fixture(20));s.players[0].portfolio=['coastal_resort'];
 // Produce and buy our own goods: a shipment is especially attractive,
 // while the four-material resort needs a partial first delivery.
 s.constructions[0].playerId=0;s.constructions[1].playerId=0;
 const p=plan(s);
 assert.equal(p.first.kind,'main');assert.equal(p.first.candidate.method,'beginConstruction');assert.equal(p.followTrip.kind,'construction');
 const r=performMain(s);assert.ok(r.ok);assert.equal(r.method,'beginConstruction');
 const q=next(s);assert.ok(q.ok);assert.equal(q.method,'executeDelivery');
 assert.ok(s.constructions.find(c=>c.projectId==='coastal_resort').materialsDelivered.length>0);
 assert.equal(s.constructions[0].beerStock,2);
});
test('a confirmed cargo quote is revalidated after the public state changes',()=>{
 const s=fixture(20);s.players[0].portfolio=['tenement'];const p=plan(s);assert.equal(p.followTrip.kind,'construction');
 assert.ok(performMain(s).ok);
 // The source is no longer available (e.g. the human changed the game while
 // paused). The previous planned route cannot bypass engine validation.
 for(const n of G.LOGISTICS_NODES)s.logisticsSupply[n.id]=[];
 const q=next(s);assert.ok(q.ok,JSON.stringify(q));assert.notEqual(q.reason,'source-stock');
 if(q.method==='executeDelivery')assert.ok(s.constructions.find(c=>c.playerId===0).materialsDelivered.length>0);
});
