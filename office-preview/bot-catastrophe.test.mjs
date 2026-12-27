import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=office-market5';
import {initialBotGame,seeded,stepBot,simulate} from './bot.mjs';
import {createCatastrophePlanner,catastropheForecast,shouldReinforce,catastropheInput} from './bot-catastrophe.mjs?v=1';
import {DISTRICT_IDS} from '../catastrophe-core.js';
import {districtNeighbors as laboratoryNeighbors} from '../game-core.js';
function fixture(){
 const s=initialBotGame(seeded(5));s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;s.developmentSlotsUsed=[0,0,0];s.round=3;s.projectMarketRefreshedRound=3;s.newsCurrentIds=['E01'];s.players.forEach(p=>p.capital=30);s.players[0].portfolio=['hall_of_justice','pub'];s.constructions=[];s.nextConstructionId=1;
 for(const id of DISTRICT_IDS){s.districts[id].earthquakeRisk=0;s.districts[id].fireRisk=0;}
 return s;
}
test('forecast reads physical counters and no mutation; safe site preferred over a burning site, real protection saves existing buildings',()=>{
 const s=fixture();s.districts.soma.fireRisk=4;
 s.constructions.push({id:'C1',projectId:'pub',playerId:0,districtId:'soma',plotSlot:1,status:'complete'});
 const before=JSON.stringify(s),planner=createCatastrophePlanner(s,0);
 assert.equal(catastropheInput(s).soma.p,4);assert.equal(catastropheForecast(s).lost,1);
 assert.ok(planner.project('pub','financial').score>planner.project('pub','soma').score);
 const protectedSite=planner.project('std_fire','soma');assert.equal(protectedSite.safe,true);assert.ok(protectedSite.saved>0);
 assert.equal(JSON.stringify(s),before);
});
test('reinforcement actually selected by bot when it prevents collapse, never for human or unaffordable case',()=>{
 const s=fixture();s.districts.financial.earthquakeRisk=3;
 s.research.R02={status:'funded',holderId:0,fundedRound:1};
 const c={id:'C1',projectId:'hall_of_justice',playerId:0,districtId:'financial',plotSlot:1,status:'under-construction',materialsDelivered:[...G.projectById('hall_of_justice').materials],warehouseInventory:[],startedRound:1};
 s.constructions=[c];s.nextConstructionId=2;s.pendingReinforcements=['C1'];
 assert.ok(G.constructionReinforcementOption(s,c.id).ok);
 assert.equal(shouldReinforce(s,0,c),true);
 const before=JSON.stringify(s);assert.equal(stepBot(s,{controlled:[1,2],catastropheAware:true}).waiting,'human');assert.equal(JSON.stringify(s),before);
 const base=structuredClone(s),empty=structuredClone(s);empty.players[0].capital=1;
 assert.equal(shouldReinforce(empty,0,empty.constructions[0]),false);
 assert.ok(stepBot(base,{controlled:[0],catastropheAware:false}).ok);assert.equal(base.constructions[0].earthquakeReinforcement||0,0);
 const r=stepBot(s,{controlled:[0],catastropheAware:true});assert.ok(r.ok,JSON.stringify(r));assert.equal(s.constructions[0].earthquakeReinforcement,1);assert.equal(s.players[0].capital,28);
 assert.equal(s.districts.financial.earthquakeRisk,3);
});
test('optional preparation runs all six years within real rules, off switch yields deterministic baseline',()=>{
 const a=simulate(1,{capital:20,incomeAdjustment:2}),b=simulate(1,{capital:20,incomeAdjustment:2,catastropheAware:false}),c=simulate(1,{capital:20,incomeAdjustment:2,catastropheAware:true});
 assert.ok(a.ok&&b.ok&&c.ok);assert.deepEqual(a.state,b.state);
 // OFFICE 14: the approved new card changes the initial shuffled deck.
 // Seed 1 now has zero losses even without preparation, so strict improvement
 // in that one game is mathematically impossible. Preserve deterministic
 // off-switch and full-game assertions; test aggregate relative losses over
 // the first three consecutive seeds, not a selected winning seed.
 assert.ok(catastropheForecast(c.state).lost<=catastropheForecast(a.state).lost);
 assert.ok(c.state.constructions.filter(x=>x.status==='complete').length>=10);
 let ordinary=catastropheForecast(a.state).lost,prepared=catastropheForecast(c.state).lost;
 for(const seed of [2,3]){
  const normal=simulate(seed,{capital:20,incomeAdjustment:2}),cautious=simulate(seed,{capital:20,incomeAdjustment:2,catastropheAware:true});
  assert.ok(normal.ok&&cautious.ok);ordinary+=catastropheForecast(normal.state).lost;prepared+=catastropheForecast(cautious.state).lost;
 }
 assert.ok(prepared<ordinary,'preparation should reduce aggregate losses across the deterministic sample');
});
test('laboratory and physical playtest use the same buildable district graph',()=>{
 for(const id of DISTRICT_IDS){
   assert.ok(G.districtById(id)?.buildable);
   assert.deepEqual(G.districtNeighbors(id).filter(x=>DISTRICT_IDS.includes(x)).sort(),laboratoryNeighbors(id).filter(x=>DISTRICT_IDS.includes(x)).sort());
 }
 assert.deepEqual(G.DISTRICTS.filter(d=>d.buildable!==false).map(d=>d.id).sort(),[...DISTRICT_IDS].sort());
});
