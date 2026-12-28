import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js';
import {initialBotGame,seeded,planBotActivation,stepBot} from './bot.mjs';
import {contrabandRisk,legalCaseCandidate,newspaperFreeCandidate} from './bot-strategy.mjs';
import {grantOfficeCard,assignOfficeCard} from './office-state.mjs';
import {E614_ORDINALS} from './physical-playtest-e614-state.js';
const site=(id,projectId,districtId,playerId,slot=0,extra={})=>({id,projectId,playerId,districtId,plotSlot:E614_ORDINALS[districtId][slot],status:'complete',materialsDelivered:[...G.projectById(projectId).materials],warehouseInventory:[],startedRound:1,completedRound:1,...extra});
function fixture(cash=10,stars=0,round=3){
 const s=initialBotGame(seeded(5));Object.assign(s,{phase:'development',view:'city',developmentPlayer:0,developmentComplete:false,activationMainActionUsed:true,newsCurrentIds:['E01'],round,projectMarketRefreshedRound:round,constructions:[],nextConstructionId:10,newsH02Incident:null,newsH01Incident:null,newsC01Incident:null,newsF02Incident:null,newsC02Incident:null,newsF04Notices:null,procurementRemaining:0});
 s.players.forEach(p=>{p.capital=cash;p.portfolio=[];p.goals=[];p.suspicion=0;p.workers.forEach(w=>{w.districtId='soma';w.used=false;w.jailed=false});});s.players[0].suspicion=stars;
 s.activeWorkerId=s.players[0].workers[0].id;s.researchMarket=[];s.researchMarketRound=round;for(const n of G.LOGISTICS_NODES)s.logisticsSupply[n.id]=[];
 return s;
}
function simple(s){s.constructions=[site('C1','customs_warehouse','soma',1,0,{contrabandStock:2}),site('C2','gambling_club','soma',2,1)];return s}
function plan(s){const before=JSON.stringify(s),p=planBotActivation(s,0,'economist');assert.equal(JSON.stringify(s),before,'planning is read-only');return p}
const next=s=>stepBot(s,{controlled:[0],rng:seeded(10)});
test('zero stars: profitable real public contraband sale, payouts, one star, no second ordinary or reserved contraband delivery',()=>{
 const s=simple(fixture(10));const p=plan(s);assert.equal(p.first.kind,'delivery');assert.equal(p.first.trip.kind,'contraband');assert.deepEqual(p.first.trip.plan.cargo,[G.CONTRABAND_CARGO]);assert.ok(G.validateDeliveryPlan(s,p.first.trip.plan).ok);
 const cash=s.players.map(x=>x.capital);const r=next(s);assert.equal(r.method,'executeDelivery');assert.ok(r.ok,JSON.stringify(r));assert.equal(s.constructions[0].contrabandStock,1);assert.deepEqual(s.players.map((x,i)=>x.capital-cash[i]),[5,1,1]);assert.equal(s.players[0].suspicion,1);assert.equal(s.lastContrabandDeliveryKey,G.currentContrabandDeliveryKey(s,0));assert.equal(plan(s).first.kind,'end');
 // Even dispatch III cannot bypass one contraband sale per activation.
 for(const [tier,needs] of [['Промышленное'],['Торговое','partner'],['Промышленное','research','goal']].entries())for(const [slot,type] of needs.entries()){
  const id='D'+tier+'-'+slot;assert.ok(grantOfficeCard(s,0,{id,types:[type],name:id}));assert.ok(assignOfficeCard(s,0,'dispatch',tier,slot,id).ok);
 }
 const illegal={...p.first.trip.plan,officeDelivery:true};assert.equal(G.validateDeliveryPlan(s,illegal).reason,'contraband-once-per-activation');assert.notEqual(plan(s).first.trip?.kind,'contraband');
});
test('mixed producer combines pink+cyan in legal capacity-three trip with one star and actual extra load fee',()=>{
 const s=fixture(8);s.constructions=[site('C1','distillery','soma',0,0,{spiritsStock:2,contrabandStock:1}),site('C2','gambling_club','soma',1,1),site('C3','pub','soma',2,2)];
 const p=plan(s);assert.equal(p.first.kind,'delivery');assert.equal(p.first.trip.kind,'contraband');const trip=p.first.trip.plan;assert.equal(trip.cargo.length,1);assert.equal(trip.pickups[0].cargo.length,2);
 const checked=G.validateDeliveryPlan(s,trip);assert.ok(checked.ok,JSON.stringify(checked));assert.equal(checked.cost.loadingCost,1);assert.equal(checked.cost.total,2);
 const cash=s.players.map(x=>x.capital);assert.ok(next(s).ok);assert.equal(s.constructions[0].contrabandStock,0);assert.equal(s.constructions[0].spiritsStock,0);assert.equal(s.players[0].suspicion,1);assert.deepEqual(s.players.map((x,i)=>x.capital-cash[i]),[13,1,2]);
});
test('no buyer, no cargo, unaffordable or high-risk trip at three stars is not forced',()=>{
 for(const scenario of ['no-buyer','empty','unaffordable','three-stars','all-jailed']){
  const s=simple(fixture(scenario==='unaffordable'?0:10,scenario==='three-stars'?3:0));
  if(scenario==='no-buyer')s.constructions.pop();
  if(scenario==='empty')s.constructions[0].contrabandStock=0;
  if(scenario==='all-jailed')s.players[0].workers.forEach(w=>w.jailed=true);
  const p=plan(s);assert.notEqual(p.first.trip?.kind,'contraband',scenario);
 }
});
test('risk prices actual assessment options and arrest, free legal settlement only when eligible and valuable',()=>{
 const s=simple(fixture(12,1,1));const a=contrabandRisk(s,0,5).cost;s.players[0].suspicion=0;assert.ok(a>contrabandRisk(s,0,5).cost);
 s.players[0].suspicion=3;assert.ok(contrabandRisk(s,0,5).cost>5);
 s.players[0].suspicion=2;assert.equal(legalCaseCandidate(s,0),null);
 s.constructions.push(site('C3','std_police','soma',1,2));s.players[0].capital=20;
 const c=legalCaseCandidate(s,0);assert.ok(c,JSON.stringify(G.legalCaseOptions(s,0)));assert.equal(c.method,'settleLegalCase');assert.equal(newspaperFreeCandidate(s,0)?.method,'settleLegalCase');assert.ok(G.settleLegalCase(s,...c.args).ok);assert.equal(s.players[0].suspicion,1);assert.equal(legalCaseCandidate(s,0),null);
});
test('hidden decks and human-controlled turn do not affect or trigger bot contraband',()=>{
 const s=simple(fixture(10));const a=plan(s);const b=structuredClone(s);b.deck.reverse();b.newsDeck.reverse();assert.deepEqual(plan(b),a);
 const before=JSON.stringify(s);const r=stepBot(s,{controlled:[1,2],rng:seeded(10)});assert.equal(r.waiting,'human');assert.equal(JSON.stringify(s),before);
});
