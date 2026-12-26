import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js';
import {initialBotGame,seeded} from './bot.mjs';
function fixture({cash=12,land=2,id='civic',project='bakery'}={}){
 const s=initialBotGame(seeded(5));
 s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;s.activationMainActionUsed=false;
 s.players[0].capital=cash;s.players[0].bureauContracts=1;s.players[0].portfolio=[project];
 s.constructions=[];s.districts[id].landValue=land;
 const w=G.playerWorkers(s,0)[0];w.districtId=id;G.selectWorker(s,0,w.id);
 return s;
}
test('paid plot: decline contract, pay actual land price, preserve token',()=>{
 const s=fixture();
 const check=G.constructionEligibility(s,0,'bakery','civic',{useBureauContract:false,plotSlot:1});
 assert.equal(check.ok,true,JSON.stringify(check));assert.equal(check.cost,2);assert.equal(check.bureauDiscountAvailable,2);assert.equal(check.bureauDiscount,0);
 const r=G.beginConstruction(s,0,'bakery','civic',{useBureauContract:false,plotSlot:1});
 assert.equal(r.ok,true);assert.equal(s.players[0].capital,10);assert.equal(s.players[0].bureauContracts,1);
});
test('paid plot: explicit contract pays only standard fee and consumes token',()=>{
 const s=fixture({cash:12,land:4,project:'std_fire'});
 const check=G.constructionEligibility(s,0,'std_fire','civic',{useBureauContract:true,plotSlot:1});
 assert.equal(check.ok,true,JSON.stringify(check));assert.equal(check.landCost,0);assert.equal(check.bureauDiscountAvailable,4);
 const r=G.beginConstruction(s,0,'std_fire','civic',{useBureauContract:true,plotSlot:1});
 assert.equal(r.ok,true);assert.equal(s.players[0].capital,12-check.standardFee);assert.equal(s.players[0].bureauContracts,0);
});
test('free plot never consumes contract even if requested',()=>{
 const s=fixture({land:0});
 const r=G.beginConstruction(s,0,'bakery','civic',{useBureauContract:true,plotSlot:1});
 assert.equal(r.ok,true,JSON.stringify(r));assert.equal(r.landCost,0);assert.equal(s.players[0].bureauContracts,1);
});
test('unaffordable paid plot is blocked without contract; opting in makes same plot possible',()=>{
 const s=fixture({cash:0,land:4});
 const before=JSON.stringify(s);
 assert.equal(G.beginConstruction(s,0,'bakery','civic',{useBureauContract:false,plotSlot:1}).ok,false);
 assert.equal(JSON.stringify(s),before);
 assert.equal(G.beginConstruction(s,0,'bakery','civic',{useBureauContract:true,plotSlot:1}).ok,true);
 assert.equal(s.players[0].bureauContracts,0);
});
test('legacy API automatically applies token (existing bot behaviour)',()=>{
 const s=fixture({land:4});
 assert.equal(G.beginConstruction(s,0,'bakery','civic',{plotSlot:1}).ok,true);
 assert.equal(s.players[0].bureauContracts,0);
});
test('requested contract without token cannot make land free',()=>{
 const s=fixture({land:4});s.players[0].bureauContracts=0;
 const r=G.beginConstruction(s,0,'bakery','civic',{useBureauContract:true,plotSlot:1});
 assert.equal(r.ok,true);assert.equal(r.landCost,4);assert.equal(s.players[0].capital,8);
});
test('E05 subsidy already covers land and fee: no optional contract and token retained',()=>{
 const s=fixture({cash:0,land:5,project:'std_fire'});s.newsCurrentIds=['E05'];
 const check=G.constructionEligibility(s,0,'std_fire','civic',{useBureauContract:true,plotSlot:1});
 assert.equal(check.e05Subsidy,true);assert.equal(check.bureauDiscountAvailable,0);assert.equal(check.cost,0);
 assert.equal(G.beginConstruction(s,0,'std_fire','civic',{useBureauContract:true,plotSlot:1}).ok,true);
 assert.equal(s.players[0].bureauContracts,1);
});
