import test from 'node:test';
import assert from 'node:assert/strict';
import {initialBotGame,seeded,stepBot,chooseBid,simulate} from './bot.mjs';
import * as G from './game-core.js?v=physical-playtest-e614-r9-balance1';

// Auction never reads a rival's sealed bid; public influence decides tie risk.
test('auction increases a losing tie with money left for construction',()=>{
 const s=initialBotGame(seeded(123));
 s.players[0].capital=20;s.players[0].influence=2;s.players[1].influence=5;
 s.market[0]={id:'pub',discount:0,claims:[{player:0,order:1},{player:1,order:0}],bids:{1:20}};
 const q={player:0,slot:0},min=G.openingPrice(s.market[0]),bid=chooseBid(s,q);
 assert.ok(bid>min&&bid<=s.players[0].capital-6);
 s.market[0].bids[1]=min;
 assert.equal(chooseBid(s,q),bid);
 s.players[0].capital=min+3;assert.equal(chooseBid(s,q),min);
});
test('uncontrolled player decision is not mutated',()=>{
 const s=initialBotGame(seeded(4)),before=JSON.stringify(s),p=G.currentDraftPlayer(s);
 const r=stepBot(s,{controlled:[0,1,2].filter(i=>i!==p),rng:seeded(4)});
 assert.equal(r.waiting,'human');assert.equal(JSON.stringify(s),before);
});
test('shared transitions remain manual in mixed-player games',()=>{
 const s=initialBotGame(seeded(4));s.phase='ready';
 const before=JSON.stringify(s),r=stepBot(s,{controlled:[1,2],advanceShared:false,rng:seeded(4)});
 assert.equal(r.waiting,'shared');assert.equal(JSON.stringify(s),before);
});
test('same rules and saves: full adjusted balance game ends',()=>{
 const r=simulate(2,{capital:20,incomeAdjustment:2});assert.equal(r.ok,true,JSON.stringify(r.result));
 assert.ok(r.state.players.every(p=>p.debugIncomeAdjustment===2));
 assert.ok(r.state.players.flatMap(p=>p.goals).some(g=>g.status==='completed'));
 assert.ok(r.actions.fundResearch>=1);
});
test('same rules: normal capital and annual income also finish',()=>{
 const r=simulate(3);assert.equal(r.ok,true,JSON.stringify(r.result));
 assert.ok(r.state.players.every(p=>G.debugIncomeAdjustment(r.state,p.id)===0));
});
