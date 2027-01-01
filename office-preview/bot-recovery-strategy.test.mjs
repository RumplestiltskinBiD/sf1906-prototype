import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=research23';
import {initialBotGame,seeded,planBotActivation,stepBot} from './bot.mjs';
import {createCatastrophePlanner,catastropheInput,BOT_CATASTROPHE_RULES} from './bot-catastrophe.mjs';
import {begin,run} from '../catastrophe-core.js';
import {recoveryResults} from './catastrophe-core.js';
import {E614_ORDINALS} from './physical-playtest-e614-state.js';
const site=(id,projectId,districtId,playerId,slot=0,extra={})=>({id,projectId,districtId,playerId,plotSlot:E614_ORDINALS[districtId][slot],status:'complete',materialsDelivered:[...G.projectById(projectId).materials],warehouseInventory:[],startedRound:1,completedRound:1,...extra});
function fixture(cash=20,round=6){
 const s=initialBotGame(seeded(5));Object.assign(s,{phase:'development',view:'city',developmentPlayer:0,developmentComplete:false,activationMainActionUsed:true,newsCurrentIds:['E01'],round,projectMarketRefreshedRound:round,constructions:[],nextConstructionId:10,newsH02Incident:null,newsH01Incident:null,newsC01Incident:null,newsF02Incident:null,newsC02Incident:null,newsF04Notices:null,procurementRemaining:0});
 s.players.forEach(p=>{p.capital=cash;p.portfolio=[];p.goals=[];p.suspicion=0;p.workers.forEach(w=>{w.districtId='missionbay';w.used=false;w.jailed=false});});
 s.activeWorkerId=s.players[0].workers[0].id;s.researchMarket=[];s.researchMarketRound=round;s.developmentSlotsUsed[0]=2;
 for(const d of G.DISTRICTS)if(d.buildable){s.districts[d.id].earthquakeRisk=0;s.districts[d.id].fireRisk=0;}
 for(const n of G.LOGISTICS_NODES)s.logisticsSupply[n.id]=[];
 s.logisticsSupply.chinabasin=['Lumber','Masonry','Masonry'];return s;
}
function plan(s,p=0){const before=JSON.stringify(s),a=planBotActivation(s,p,'economist',createCatastrophePlanner(s,p));assert.equal(JSON.stringify(s),before);return a;}
test('late legal recovery cargo fills owned safe warehouse; actual payment, normal delivery limit and same scoring',()=>{
 const s=fixture();s.constructions=[site('C1','std_warehouse','missionbay',0)];
 const ordinary=planBotActivation(s,0,'economist');assert.equal(ordinary.first.kind,'end');
 const a=plan(s);assert.equal(a.first.kind,'delivery');assert.equal(a.first.trip.kind,'recovery');assert.equal(a.first.trip.plan.cargo.length,3);
 const quote=G.validateDeliveryPlan(s,a.first.trip.plan);assert.ok(quote.ok,JSON.stringify(quote));
 assert.equal(quote.cost.total,4);const r=stepBot(s,{controlled:[0],catastropheAware:[0],rng:seeded(10)});
 assert.equal(r.method,'executeDelivery');assert.ok(r.ok,JSON.stringify(r));assert.equal(s.players[0].capital,16);
 assert.equal(s.constructions[0].warehouseInventory.length,3);assert.equal(plan(s).first.kind,'end');
 const sim=run(begin(catastropheInput(s),BOT_CATASTROPHE_RULES));assert.equal(recoveryResults(s,sim).players[0].stockVp,3);
});
test('refuse unsafe, full, rival, unfinished or unaffordable storage; no early blind stockpiling',()=>{
 for(const type of ['unsafe','full','rival','unfinished','no-cash','early']){
  const s=fixture(type==='no-cash'?0:20,type==='early'?3:6);
  s.constructions=[site('C1','std_warehouse','missionbay',type==='rival'?1:0,0,type==='full'?{warehouseInventory:['Masonry','Masonry','Masonry']}:type==='unfinished'?{status:'under-construction',materialsDelivered:[]}: {})];
  if(type==='unsafe')s.districts.missionbay.fireRisk=4;
  assert.notEqual(plan(s).first.trip?.kind,'recovery',type);
 }
});
test('stock opportunity cost: warehouse transfers cannot duplicate VP; final producer refill removes sale opportunity cost',()=>{
 const s=fixture();s.constructions=[site('C1','std_warehouse','missionbay',0,0,{warehouseInventory:['Lumber','Masonry']}),site('C2','std_warehouse','mission',0),site('C3','brewery','soma',0,0,{beerStock:2}),site('C4','pub','soma',1,1)];
 const transfer={source:{kind:'warehouse',id:'C1'},cargo:['Lumber','Masonry'],drops:[{kind:'warehouse',id:'C2',materials:['Lumber','Masonry']}]};
 assert.equal(createCatastrophePlanner(s,0).stockDelta(transfer),0);
 s.districts.missionbay.fireRisk=4;
 assert.ok(createCatastrophePlanner(s,0).stockDelta(transfer)>0);
 const sale={source:{kind:'goods',id:'C3'},cargo:['Beer','Beer'],drops:[{kind:'goods-sale',id:'C4',materials:['Beer','Beer']}]};
 s.districts.missionbay.fireRisk=0;
 assert.equal(createCatastrophePlanner(s,0).stockDelta(sale),0,'goods are replenished before catastrophe');
});
test('saving owned stocked warehouse is worth more than a rival warehouse; title guarantee is not counted twice',()=>{
 const s=fixture();s.districts.missionbay.fireRisk=4;
 s.constructions=[site('C1','std_warehouse','missionbay',0,0,{warehouseInventory:['Lumber','Masonry','Steel']})];
 const mine=createCatastrophePlanner(s,0).project('std_fire','missionbay');
 assert.equal(mine.saved,4);
 s.constructions[0].propertyTitleRegistered=true;
 assert.equal(createCatastrophePlanner(s,0).project('std_fire','missionbay').saved,3);
 s.constructions[0].playerId=1;
 assert.equal(createCatastrophePlanner(s,0).project('std_fire','missionbay').saved,0);
});
test('completion competes with filling a warehouse, rather than automatically stockpiling',()=>{
 const s=fixture();s.constructions=[site('C1','std_warehouse','missionbay',0),site('C2','tenement','missionbay',0,1,{status:'under-construction',materialsDelivered:['Lumber','Lumber']})];
 const a=plan(s);assert.equal(a.first.kind,'delivery');assert.equal(a.first.trip.kind,'construction');assert.ok(G.validateDeliveryPlan(s,a.first.trip.plan).ok);
});
test('new warehouse is only a potential investment with time, money, and a safe usable location',()=>{
 const s=fixture();assert.equal(createCatastrophePlanner(s,0).warehouseOpportunity('std_warehouse','missionbay'),0);
 s.developmentSlotsUsed[0]=1;
 assert.ok(createCatastrophePlanner(s,0).warehouseOpportunity('std_warehouse','missionbay')>0);
 s.districts.missionbay.fireRisk=4;
 assert.equal(createCatastrophePlanner(s,0).warehouseOpportunity('std_warehouse','missionbay'),0);
});
test('a late affordable partial load is not discarded merely because the full load is expensive',()=>{
 const s=fixture(3);s.constructions=[site('C1','std_warehouse','missionbay',0)];
 const a=plan(s);assert.equal(a.first.trip?.kind,'recovery');assert.equal(a.first.trip.plan.cargo.length,2);
 assert.ok(G.validateDeliveryPlan(s,a.first.trip.plan).ok);
});
test('prepared planning observes no hidden draws and never controls a human',()=>{
 const s=fixture();s.constructions=[site('C1','std_warehouse','missionbay',0)];
 const copy=structuredClone(s);copy.deck.reverse();copy.newsDeck.reverse();
 assert.deepEqual(plan(s),plan(copy));
 const before=JSON.stringify(s);assert.equal(stepBot(s,{controlled:[1,2],catastropheAware:true}).waiting,'human');assert.equal(JSON.stringify(s),before);
});
test('mixed benchmark seat rotation is stable across split batches and fair across counts',async()=>{
 const {preparedSeatsFor}=await import('./bot-catastrophe.mjs');
 for(const n of [3,4,5]){
  const seats=Array.from({length:20},(_,i)=>preparedSeatsFor(201+i,n,'rotate'));
  assert.ok(seats.every(x=>x.length===1));
  const counts=Array.from({length:n},(_,i)=>seats.filter(x=>x[0]===i).length);
  assert.ok(Math.max(...counts)-Math.min(...counts)<=1);
  assert.deepEqual(seats.slice(5,10),Array.from({length:5},(_,i)=>preparedSeatsFor(206+i,n,'rotate')));
  assert.deepEqual(preparedSeatsFor(201,n,'all'),Array.from({length:n},(_,i)=>i));
  assert.deepEqual(preparedSeatsFor(201,n,'none'),[]);
 }
});
test('a late prepared bot may actually build and then fill a standard warehouse instead of idling',()=>{
 const s=fixture(30);s.activationMainActionUsed=false;s.developmentSlotsUsed[0]=1;s.logisticsSupply.chinabasin=['Lumber','Masonry','Steel'];
 const a=plan(s);assert.equal(a.first.kind,'main');assert.equal(a.first.candidate.method,'beginConstruction');assert.equal(a.first.candidate.args[1],'std_warehouse');
 let r=stepBot(s,{controlled:[0],catastropheAware:[0],rng:seeded(10)});
 if(r.method==='selectWorker')r=stepBot(s,{controlled:[0],catastropheAware:[0],rng:seeded(10)});
 assert.equal(r.method,'beginConstruction');assert.ok(r.ok);
 r=stepBot(s,{controlled:[0],catastropheAware:[0],rng:seeded(10)});assert.equal(r.method,'executeDelivery');assert.ok(r.ok);
 const wh=s.constructions.find(c=>c.projectId==='std_warehouse');assert.equal(wh.status,'complete');assert.equal(wh.warehouseInventory.length,0);
 // Advance to a fresh legal activation with visible supplies (not a free extra trip).
 s.lastDeliveryKey=null;s.activationMainActionUsed=true;s.developmentSlotsUsed[0]=2;s.logisticsSupply.chinabasin=['Lumber','Masonry','Masonry'];
 const b=plan(s);assert.equal(b.first.trip?.kind,'recovery');assert.equal(b.first.trip.plan.cargo.length,3);
});
test('benchmark permits only the explicitly approved arrest floor tie, not duplicate positive influence',async()=>{
 const {benchmarkInfluenceErrors}=await import('./multiplayer-benchmark-checks.mjs');
 assert.deepEqual(benchmarkInfluenceErrors([12,0,0,1].map(influence=>({influence}))),[]);
 assert.deepEqual(benchmarkInfluenceErrors([12,1,1,0].map(influence=>({influence}))),['duplicate-influence']);
 assert.deepEqual(benchmarkInfluenceErrors([12,-1,0,1].map(influence=>({influence}))),['invalid-influence']);
});
test('Chicago Ice bot uses legal cold storage of own goods before final refill',()=>{
 const s=fixture(20,6);s.partnershipMarket.permanentByPlayer[0]='T10';s.logisticsSupply.chinabasin=[];
 s.constructions=[site('W','std_warehouse','missionbay',0),site('F','brewery','missionbay',0,1,{beerStock:2})];
 const a=plan(s);assert.equal(a.first.kind,'delivery');assert.equal(a.first.trip.kind,'cold-storage');
 const r=stepBot(s,{controlled:[0],catastropheAware:[0],rng:seeded(10)});
 assert.equal(r.method,'executeDelivery');assert.ok(r.ok);assert.deepEqual(s.constructions[0].warehouseInventory,['Beer','Beer']);assert.equal(s.constructions[1].beerStock,0);
});
test('bot can sell retained stock after the ice contract was replaced instead of letting it spoil',()=>{
 const s=fixture(20,5);s.logisticsSupply.chinabasin=[];
 s.constructions=[site('W','std_warehouse','missionbay',0,0,{warehouseInventory:['Beer','Beer']}),site('B','pub','missionbay',1,1)];
 const a=planBotActivation(s,0,'economist');assert.equal(a.first.kind,'delivery');assert.equal(a.first.trip.plan.source.kind,'warehouse');
 const r=stepBot(s,{controlled:[0],rng:seeded(10)});assert.ok(r.ok);assert.equal(s.constructions[0].warehouseInventory.length,0);
});
