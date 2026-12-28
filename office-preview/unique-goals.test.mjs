import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=activation33';
import {initialBotGame,seeded} from './bot.mjs';
function inventory(s){return [...s.goalMarket.filter(Boolean),...s.goalDeck,...s.goalDiscard,...s.players.flatMap(p=>p.goals)]}
function check(s){const all=inventory(s);assert.equal(all.length,18);assert.equal(new Set(all.map(c=>c.id)).size,18);assert.equal(new Set(all.map(c=>c.uid)).size,18);}
test('unique deck conserves all 18 cards across turnover, exhausted market and completed/failed claims',()=>{
 const rng=seeded(71),s=initialBotGame(rng);check(s);
 assert.equal(s.goalMarket.filter(Boolean).length,5);
 // Exercise actual claim function, using each player's existing year order.
 // Force all available offers to be taken for six years, including the final one.
 for(let yr=1;yr<=6;yr++){
  s.round=yr;s.phase='declare';s.goalSessionClaims=[];
  for(let turn=0;turn<s.players.length;turn++){
   s.declarationIndex=turn;const p=G.currentDeclarer(s);assert.notEqual(p,null);
   const i=s.goalMarket.findIndex(Boolean);if(i<0){assert.equal(G.claimCityGoal(s,0).reason,'empty-slot');continue;}
   assert.ok(G.claimCityGoal(s,i).ok);assert.equal(G.claimCityGoal(s,i).ok,false);
   const g=s.players[p].goals.at(-1);g.status=yr%2?'completed':'failed';
   check(s);
  }
  G.refreshCityGoalMarket(s,{rng});check(s);
 }
 assert.equal(s.players.flatMap(p=>p.goals).length,18);
 assert.ok(s.goalMarket.every(c=>c===null));assert.equal(s.goalDeck.length,0);assert.equal(s.goalDiscard.length,0);
 G.refreshCityGoalMarket(s,{rng});assert.ok(s.goalMarket.every(c=>c===null));check(s);
});
test('unclaimed cards rotate/recycle without creating copies or recycling a held goal; serialized state remains stable',()=>{
 const rng=seeded(22),s=initialBotGame(rng);
 s.phase='declare';s.round=1;s.declarationIndex=0;
 const claimed=s.goalMarket[0].id;assert.ok(G.claimCityGoal(s,0).ok);
 for(let i=0;i<20;i++){G.refreshCityGoalMarket(s,{rng});check(s);assert.equal(s.goalMarket.filter(Boolean).length,5);assert.ok(!s.goalMarket.some(g=>g?.id===claimed));}
 const saved=JSON.parse(JSON.stringify(s));check(saved);assert.equal(saved.players.flatMap(p=>p.goals).length,1);
 G.refreshCityGoalMarket(saved,{rng});check(saved);
});
