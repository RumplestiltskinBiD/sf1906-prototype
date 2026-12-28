import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=activation33';
import {initialBotGame,seeded,planBotDispatchTransit,stepBot} from './bot.mjs?v=activation33';
import {grantOfficeCard,assignOfficeCard} from './office-state.mjs?v=activation33';

function fixture(){
 const s=initialBotGame(seeded(5));s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;s.activationMainActionUsed=false;s.newsCurrentIds=['E01'];s.round=6;s.projectMarketRefreshedRound=6;s.constructions=[];
 const p=s.players[0];p.portfolio=[];p.capital=7;p.workers.forEach(w=>w.districtId='northbeach');
 s.researchMarketRound=6;s.researchMarket=['R09'];s.researchDeck=Object.keys(s.research).filter(id=>id!=='R09');
 assert.ok(grantOfficeCard(s,0,{id:'doc',types:['Промышленное'],name:'test'}));assert.ok(assignOfficeCard(s,0,'dispatch',0,0,'doc').ok);
 return s;
}
test('real transit moves a representative into reach of a funded research action, no leader or state mutation in planning',()=>{
 const s=fixture(),before=JSON.stringify(s),plan=planBotDispatchTransit(s,0);
 assert.ok(plan);assert.equal(plan.nextMethod,'acquireResearch');assert.equal(JSON.stringify(s),before);
 const cap=s.players[0].capital,r=stepBot(s,{controlled:[0],rng:seeded(10)});
 assert.equal(r.method,'officeTransit');assert.ok(r.ok);assert.equal(s.players[0].capital,cap);
 assert.equal(s.players[0].office.leaderUsedRound,6);assert.equal(s.activationMainActionUsed,false);
 assert.equal(s.players[0].workers.find(w=>w.id===plan.workerId).districtId,plan.target);
 let next=stepBot(s,{controlled:[0],rng:seeded(10)});
 if(next.method==='selectWorker')next=stepBot(s,{controlled:[0],rng:seeded(10)});
 assert.equal(next.method,'acquireResearch');assert.ok(next.ok);assert.equal(s.research.R09.holderId,0);
 assert.equal(s.players[0].office.history.filter(h=>h.kind==='action').length,1);
});
test('idle movement is not enough to spend the leader; no money or open research, no reachable productive action',()=>{
 const s=fixture();s.players[0].capital=0;s.researchMarket=[];
 const before=JSON.stringify(s);assert.equal(planBotDispatchTransit(s,0),null);assert.equal(JSON.stringify(s),before);
 const r=stepBot(s,{controlled:[0],rng:seeded(11)});
 assert.ok(r.ok);assert.notEqual(r.method,'officeTransit');assert.equal(s.players[0].office.leaderUsedRound,null);
});
test('leader already spent and occupied activation are respected, no alternative rule path',()=>{
 const s=fixture();s.players[0].office.leaderUsedRound=6;assert.equal(planBotDispatchTransit(s,0),null);
 s.players[0].office.leaderUsedRound=null;s.activationMainActionUsed=true;assert.equal(planBotDispatchTransit(s,0),null);
});
