import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js';
import {initialBotGame,seeded} from './bot.mjs';
test('every new OFFICE company has $20, base $5, no debug bonus',()=>{
 for(const s of [G.createInitialState({rng:seeded(10)}),initialBotGame(seeded(11))]){
  assert.equal(G.START_CAPITAL,20);assert.equal(G.BASE_ROUND_INCOME,5);assert.equal(G.baseRoundIncome(s),5);
  assert.ok(s.players.every(p=>p.capital===20&&G.roundIncome(s,p.id)===5&&G.debugIncomeAdjustment(s,p.id)===0));
  const loaded=JSON.parse(JSON.stringify(s));assert.equal(G.baseRoundIncome(loaded),5);
 }
});
test('legacy saved games keep the old implicit base and separately chosen test adjustment',()=>{
 const s=initialBotGame(seeded(12));delete s.baseRoundIncome;s.players[0].capital=35;s.players[0].debugIncomeAdjustment=2;
 assert.equal(G.baseRoundIncome(s),3);assert.equal(G.roundIncome(s,0),5);assert.equal(G.roundIncome(s,1),3);assert.equal(s.players[0].capital,35);
 s.players[0].debugIncomeAdjustment=0;assert.equal(G.roundIncome(s,0),3);
});
test('ordinary yearly income is $5 before all existing effects, not an extra bonus',()=>{
 const s=initialBotGame(seeded(13));
 Object.assign(s,{phase:'development',view:'city',developmentPlayer:null,developmentComplete:true,developmentSlotsUsed:[3,3,3],newsCurrentIds:[],newsLastResolvedRound:1,pressCampaignQueuedRound:1});
 s.players.forEach(p=>{p.workersLeft=0;p.workers.forEach(w=>w.used=true);p.goals=[];});
 const result=G.cleanupMarket(s,{rng:seeded(14)});assert.ok(result.ok,JSON.stringify(result));assert.ok(s.players.every(p=>p.capital===25));
 assert.ok(s.log.some(e=>e.msg.includes('$5 базовый')));
});
