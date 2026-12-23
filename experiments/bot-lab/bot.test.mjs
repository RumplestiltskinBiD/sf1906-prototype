import test from 'node:test';
import assert from 'node:assert/strict';
import {initialBotGame, seeded, simulate, stepBot} from './bot.mjs';
import * as G from '../../playtest/game-core.js';

test('does not make the human draft choice or mutate the save',()=>{
 const s=initialBotGame(seeded(10));const before=structuredClone(s);
 assert.deepEqual(stepBot(s,{controlled:[1,2]}),{ok:false,waiting:'human',playerId:0});
 assert.deepEqual(s,before);
});
test('shared transitions require explicit opt-in',()=>{
 const s=initialBotGame(seeded(2));while(s.phase==='draft')assert.equal(stepBot(s,{controlled:[0,1,2]}).ok,true);
 while(G.currentDeclarer(s)!=null||G.c03OfferPlayer(s)!=null)assert.equal(stepBot(s,{controlled:[0,1,2]}).ok,true);
 const before=structuredClone(s);assert.equal(stepBot(s,{controlled:[0,1,2]}).waiting,'shared');assert.deepEqual(s,before);
});
test('deterministic full game and nontrivial actions',()=>{
 const a=simulate(8),b=simulate(8);assert.ok(a.ok);assert.ok(b.ok);assert.deepEqual(a.actions,b.actions);assert.deepEqual(a.state,b.state);
 for(const name of ['beginConstruction','executeDelivery','claimProject','endActivation'])assert.ok(a.actions[name]>0,name);
 assert.ok(a.state.constructions.filter(c=>c.status==='complete').length>=6);
});
test('30 seeded complete games, no negative capital or unfinished phase',()=>{
 const report=[];for(let seed=1;seed<=30;seed++){
  const r=simulate(seed);assert.ok(r.ok,JSON.stringify({seed,phase:r.state.phase,result:r.result}));assert.equal(r.state.phase,'finished');assert.equal(r.state.round,6);
  for(const p of r.state.players){assert.ok(p.capital>=0,`${seed}: negative capital`);assert.equal(p.workers.length,3);}
  assert.ok(r.actions.endActivation>=45,`${seed}: missing activations`);
  report.push({seed,built:r.state.constructions.filter(c=>c.status==='complete').length,moves:r.actions.moveWorker??0,deliveries:r.actions.executeDelivery??0,market:r.actions.claimProject??0,points:r.state.players.map(p=>p.prestige),capital:r.state.players.map(p=>p.capital),steps:r.steps});
 }
 console.log(JSON.stringify(report));
});
