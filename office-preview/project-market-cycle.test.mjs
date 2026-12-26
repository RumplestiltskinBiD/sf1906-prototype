import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=office-market3';
import {initialBotGame,seeded,simulate} from './bot.mjs';
import {grantOfficeCard,assignOfficeCard} from './office-state.mjs?v=1';
import {beginOfficeProjectChoice,officeProjectChoices,finishOfficeProjectChoice,cancelOfficeProjectChoice} from './office-actions.mjs?v=market3';

function fixture(round=1){
 const s=initialBotGame(seeded(141));
 s.round=round;s.phase='ready';s.view='hall';s.firstPlayer=0;s.yearTurnOrder=[0,1,2];
 s.players.forEach(p=>{p.capital=50;p.portfolio=[];p.suspicion=0});
 s.newsCurrentIds=['E02'];s.newsDeck=['C03','E02','E01','H04','E05'];s.newsLastResolvedRound=0;
 s.market[0].claims=[{player:0,order:0},{player:1,order:1}];
 s.market[0].bids={0:10,1:11};
 s.market[4].age=1;s.market[4].discount=1;
 return s;
}
function unlock(s,p=0){
 const needs=[['Жилое',0,0],['Бизнес',1,0],['research',1,1]];
 for(const [type,tier,slot] of needs){
  const card={id:'test-'+type,name:type,types:[type]};
  grantOfficeCard(s,p,card);
  assert.equal(assignOfficeCard(s,p,'architecture',tier,slot,card.id).ok,true);
 }
}
test('after auction: award once, old project expires, two fresh survive at -$1, refill row',()=>{
 const s=fixture(),old=structuredClone(s.market),deck=s.deck.map(c=>c.uid);
 const r=G.resolveTenders(s,{rng:seeded(10)});
 assert.equal(r.ok,true);
 assert.equal(s.market.length,5);assert.ok(s.market.every(m=>m&&!m.sold&&!m.claims.length));
 assert.equal(s.players[1].capital,39);
 assert.equal(s.players[1].portfolio[0],old[0].id);
 assert.equal(s.lastProjectTenderResults.results[0].result.price,11);
 assert.equal(G.tenderSummary(s)[0].result.price,11);
 assert.deepEqual(s.market.slice(0,3).map(m=>m.uid),deck.slice(0,3));
 assert.deepEqual(s.market.slice(3).map(m=>m.uid),old.slice(1,3).map(m=>m.uid));
 assert.ok(s.market.slice(3).every(m=>m.age===1&&m.discount===1));
 assert.ok(s.expired.some(c=>c.uid===old[3].uid));assert.ok(s.expired.some(c=>c.uid===old[4].uid));
 assert.ok(!s.expired.some(c=>c.uid===old[0].uid));
 assert.equal(s.projectMarketRefreshedRound,s.round);
 const snapshot=JSON.stringify(s);
 assert.equal(G.refreshProjectMarketAfterTenders(s),false);assert.equal(G.ensureProjectMarketPreview(s),false);
 assert.equal(JSON.stringify(s),snapshot);
});
test('office II sees five open and five closed; purchase leaves vacancy until next year; C03 still draws from real deck',()=>{
 const s=fixture();G.resolveTenders(s,{rng:seeded(10)});unlock(s);
 const row=structuredClone(s.market),deck=structuredClone(s.deck);
 assert.equal(beginOfficeProjectChoice(s,0).ok,true);
 const opts=officeProjectChoices(s,0);
 assert.equal(opts.filter(c=>c.source==='market').length,5);
 assert.equal(opts.filter(c=>c.source==='deck').length,5);
 const c=opts.find(c=>c.uid===row[3].uid);
 assert.equal(c.price,G.openingPrice(row[3]));
 const capital=s.players[0].capital;
 assert.equal(finishOfficeProjectChoice(s,0,c.uid).ok,true);
 assert.equal(s.players[0].capital,capital-c.price);
 assert.deepEqual(s.deck,deck);assert.equal(s.market[3].sold,true);
 assert.deepEqual(s.market.filter(m=>!m.sold).map(m=>m.uid),row.filter((_,i)=>i!==3).map(m=>m.uid));
 s.developmentComplete=true;s.developmentSlotsUsed=[3,3,3];s.developmentPlayer=null;
 const r=G.cleanupMarket(s,{rng:seeded(7)});assert.equal(r.ok,true,JSON.stringify(r));
 assert.equal(s.round,2);assert.equal(s.market[3].uid,deck[0].uid);
 assert.equal(s.deck[0].uid,deck[1].uid);
 for(const i of [0,1,2,4])assert.deepEqual(s.market[i],row[i]);
 const pid=G.c03OfferPlayer(s);assert.notEqual(pid,null);
 const n=s.deck.length, top=s.deck[0];assert.equal(G.acceptC03Offer(s,pid).ok,true);
 assert.equal(s.deck.length,n-1);assert.equal(s.players[pid].portfolio.at(-1),top.id);
 assert.equal(s.players[pid].suspicion,1);
});
test('closed deck exhaustion does not replace cards with duplicates or generate projects',()=>{
 const s=fixture();s.deck=s.deck.slice(0,1);const top=s.deck[0].uid;
 G.resolveTenders(s,{rng:seeded(3)});
 assert.equal(s.deck.length,0);assert.equal(s.market.length,5);assert.equal(s.market[0].uid,top);
 assert.equal(s.market.filter(Boolean).length,3);
 s.developmentComplete=true;s.developmentSlotsUsed=[3,3,3];s.developmentPlayer=null;
 const before=structuredClone(s.market);
 assert.equal(G.cleanupMarket(s,{rng:seeded(3)}).ok,true);
 assert.deepEqual(s.market,before);
});
test('legacy midyear migration is once-only and preserves pending project choices',()=>{
 const s=fixture();s.phase='development';s.developmentPlayer=0;s.developmentComplete=false;s.developmentSlotsUsed=[0,0,0];
 delete s.projectMarketRefreshedRound;s.market[0].sold=true;s.market[0].result={player:1,price:11,reason:'ставка $11'};
 s.players[1].portfolio.push(s.market[0].id);
 unlock(s);
 assert.equal(beginOfficeProjectChoice(s,0).ok,true);
 const before=JSON.stringify(s);
 assert.equal(G.ensureProjectMarketPreview(s),false);assert.equal(JSON.stringify(s),before);
 assert.equal(cancelOfficeProjectChoice(s,0).ok,true);
 const cap=s.players.map(p=>p.capital),hands=s.players.map(p=>[...p.portfolio]);
 assert.equal(G.ensureProjectMarketPreview(s),true);
 assert.deepEqual(s.players.map(p=>p.capital),cap);assert.deepEqual(s.players.map(p=>p.portfolio),hands);
 const reloaded=JSON.parse(JSON.stringify(s));
 assert.equal(G.ensureProjectMarketPreview(reloaded),false);assert.deepEqual(reloaded,s);
});
test('last year has office market, no year 1906 refill or ageing at final scoring',()=>{
 const s=fixture(6);G.resolveTenders(s,{rng:seeded(10)});
 const rows=structuredClone(s.market),deck=structuredClone(s.deck);
 s.developmentComplete=true;s.developmentSlotsUsed=[3,3,3];s.developmentPlayer=null;
 assert.equal(G.cleanupMarket(s,{rng:seeded(3)}).finished,true);
 assert.equal(s.round,6);assert.deepEqual(s.market,rows);assert.deepEqual(s.deck,deck);
});
test('legacy upkeep already aged row is replenished without second discount',()=>{
 const s=fixture();s.phase='upkeep';s.market=[G.emptyMarketCard(s.market[1])];s.market[0].age=1;s.market[0].discount=1;
 const old=s.market[0].uid;
 // Complete the already-paid upkeep sequence via an actual mandatory closure.
 s.constructions=[{id:'C99',projectId:'pub',playerId:0,districtId:'soma',plotSlot:1,status:'under-construction',materialsDelivered:[],startedRound:1}];
 s.players[0].capital=0;s.yearTransition={stage:'upkeep',fromRound:1,cursor:0,playerId:0,due:1,playerOrder:[0,1,2]};
 const r=G.closeConstructionForUpkeep(s,0,'C99',{rng:seeded(3)});
 assert.ok(r.ok,JSON.stringify(r));
 assert.equal(s.round,2);assert.equal(s.market.length,5);
 assert.equal(s.market[4].uid,old);assert.equal(s.market[4].discount,1);
});
