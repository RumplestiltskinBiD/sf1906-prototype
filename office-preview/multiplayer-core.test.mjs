import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=research23';
import {initialBotGame,seeded,simulate,stepBot} from './bot.mjs?v=transit24';
import {E614_ORDINALS} from './physical-playtest-e614-state.js';
const counts=[2,3,4,5];

test('2–5 seats, five distinct cards per participant, unique influence and unchanged physical supply/area',()=>{
 for(const playerCount of counts){
  const s=initialBotGame(seeded(5),{playerCount});
  assert.equal(s.players.length,playerCount);
  assert.deepEqual(s.players.map(p=>p.id),Array.from({length:playerCount},(_,i)=>i));
  assert.equal(new Set(s.players.map(p=>p.key)).size,playerCount);
  assert.deepEqual(s.players.map(p=>p.influence).sort((a,b)=>a-b),Array.from({length:playerCount},(_,i)=>i+2));
  assert.equal(new Set(s.players.flatMap(p=>p.workers.map(w=>w.id))).size,3*playerCount);
  assert.ok(s.players.every(p=>p.workers.length===3&&p.capital===20));
  assert.equal(s.starterDraftHands.length,playerCount);
  assert.ok(s.starterDraftHands.every(h=>h.length===5));
  const cardUids=[...s.starterDraftHands.flat(),...s.market,...s.deck].map(c=>c.uid);
  assert.equal(new Set(cardUids).size,cardUids.length);
  assert.equal(cardUids.length,G.PROJECTS.length*G.PROJECT_COPIES);
  assert.equal(s.market.length,5);assert.equal(s.goalMarket.length,5);
  assert.equal(G.researchOpenIds(s).length,playerCount>=4?3:2);
  assert.equal(G.researchClosedCount(s),9-(playerCount>=4?3:2));
  for(const [id,ordinals] of Object.entries(E614_ORDINALS))assert.equal(s.districts[id].sites,ordinals.length);
  // Adding a project changes shuffle consumption and may draw supply-changing
  // newspapers at setup. Assert the exact rules, not a seed-specific baseline.
  for(const n of G.LOGISTICS_NODES){
   let expected=n.throughput-(s.newsCurrentIds.includes('H03')&&G.H03_SEA_PORT_IDS.includes(n.id)?1:0);
   const fire=s.newsF03Incident,theft=s.newsC02Incident;
   if(fire)expected=(fire.portId===n.id?0:expected)+fire.allocations.filter(a=>a.toPortId===n.id).length;
   if(theft?.portId===n.id)expected-=theft.materials.length;
   assert.equal(s.logisticsSupply[n.id].length,expected,n.id);
  }
 }
 for(const invalid of [0,1,6,2.5,'5',null])assert.throws(()=>initialBotGame(seeded(5),{playerCount:invalid}),/playerCount/);
});

test('legacy influence normalization covers every seat, stable first-player tie breaker',()=>{
 for(const playerCount of counts){
  const s=initialBotGame(seeded(5),{playerCount});
  s.players.forEach(p=>p.influence=2);delete s.yearTurnOrder;s.firstPlayer=playerCount-1;
  const order=G.normalizeInfluenceTrack(s);
  assert.deepEqual(order,[playerCount-1,...Array.from({length:playerCount-1},(_,i)=>i)]);
  assert.equal(new Set(s.players.map(p=>p.influence)).size,playerCount);
  assert.equal(s.firstPlayer,playerCount-1);
  G.normalizeInfluenceTrack(s,{fresh:true,rng:seeded(71)});
  assert.equal(new Set(s.players.map(p=>p.influence)).size,playerCount);
 }
});

test('all seats draft, claim one goal, bid in one same-project auction, and take exactly three activations in turn order',()=>{
 for(const playerCount of counts){
  const s=initialBotGame(seeded(5),{playerCount});
  // Control event for this deterministic lifecycle test, not the general simulator.
  s.newsCurrentIds=['E01'];s.newsC03Offer=null;s.newsF04Notices=null;s.newsE01Contracts={round:1,claims:[]};
  for(let i=0;i<playerCount;i++){
   assert.equal(G.currentDraftPlayer(s),i);assert.ok(G.revealStarterDraft(s).ok);
   for(const c of s.starterDraftHands[i].slice(0,2))assert.ok(G.toggleStarterDraftCard(s,c.uid).ok);
   assert.ok(G.confirmStarterDraft(s).ok);assert.equal(s.players[i].portfolio.length,2);
  }
  assert.equal(s.phase,'declare');assert.equal(s.starterDiscards.length,playerCount*3);
  const order=G.turnOrder(s);assert.equal(order.length,playerCount);
  const project=s.market[0].id,price=G.openingPrice(s.market[0]),prior=s.players.map(p=>p.capital);
  for(let i=0;i<playerCount;i++){
   assert.equal(G.currentDeclarer(s),order[i]);assert.equal(G.beginBidding(s).ok,false);
   assert.ok(G.claimCityGoal(s,i).ok);assert.equal(G.claimCityGoal(s,(i+1)%5).ok,false);
   assert.ok(G.claimProject(s,0).ok);
  }
  assert.equal(G.currentDeclarer(s),null);
  assert.ok(G.beginBidding(s).ok);assert.equal(s.bidQueue.length,playerCount);
  for(const pid of order){assert.equal(G.currentBidTask(s).player,pid);assert.ok(G.submitBid(s,price).ok);}
  assert.equal(s.phase,'ready');assert.ok(G.resolveTenders(s,{rng:seeded(10)}).ok);
  assert.equal(s.players[order[0]].portfolio.length,3);assert.equal(s.players[order[0]].portfolio.at(-1),project);assert.equal(s.players[order[0]].capital,prior[order[0]]-price);
  for(const pid of order.slice(1)){assert.equal(s.players[pid].portfolio.length,2);assert.equal(s.players[pid].capital,prior[pid]);}
  const actions=[];while(!s.developmentComplete){
   const pid=G.currentDeveloper(s),w=G.availableWorkers(s,pid)[0];
   assert.ok(w);assert.ok(G.selectWorker(s,pid,w.id).ok);
   assert.ok(G.moveWorker(s,pid,G.workerReachableDistricts(s,pid,w.id).find(d=>d!==w.districtId)).ok);
   assert.ok(G.endActivation(s,pid).ok);actions.push(pid);
  }
  assert.deepEqual(actions,[...order,...order,...order]);
  assert.deepEqual(s.developmentSlotsUsed,Array(playerCount).fill(3));
  assert.ok(G.cleanupMarket(s,{rng:seeded(11)}).ok);assert.equal(s.round,2);
  assert.equal(s.yearTurnOrder.length,playerCount);assert.equal(s.players.length,playerCount);
  assert.deepEqual(s.developmentSlotsUsed,Array(playerCount).fill(0));
  assert.equal(G.researchOpenIds(s).length,playerCount>=4?3:2);
 }
});

test('fifth participant can acquire and finance research and receives a company experience document',()=>{
 const s=initialBotGame(seeded(5),{playerCount:5});
 s.phase='development';s.developmentPlayer=4;s.developmentComplete=false;s.activationMainActionUsed=false;s.newsCurrentIds=['E01'];s.newsF04Notices=null;s.newsC03Offer=null;
 s.researchMarket=['R09','R01','R02'];s.researchDeck=Object.keys(s.research).filter(id=>!s.researchMarket.includes(id));
 assert.ok(G.selectWorker(s,4,s.players[4].workers[0].id).ok);
 assert.ok(G.acquireResearch(s,4,'R09',{kind:'civic'}).ok);
 const cash=s.players[4].capital;assert.ok(G.fundResearch(s,4,'R09').ok);
 assert.equal(s.players[4].capital,cash-4);assert.equal(s.research.R09.holderId,4);
 assert.ok(s.players[4].office.cards.some(c=>c.id==='research:R09'));
 assert.equal(G.researchOpenIds(s).length,2);
});

test('mixed human control honors fourth/fifth seat; bot never acts for an uncontrolled player',()=>{
 const s=initialBotGame(seeded(5),{playerCount:5});s.starterDraftPlayer=4;
 const original=JSON.stringify(s),r=stepBot(s,{controlled:[0,1,2,3],rng:seeded(6)});
 assert.equal(r.waiting,'human');assert.equal(r.playerId,4);assert.equal(JSON.stringify(s),original);
 assert.ok(stepBot(s,{controlled:[4],rng:seeded(6)}).ok);
});

test('fifth participant can sign a real partner deal; terminal and cash remain shared/correct',()=>{
 const s=initialBotGame(seeded(5),{playerCount:5});s.phase='development';s.developmentPlayer=4;s.developmentComplete=false;s.activationMainActionUsed=false;s.newsCurrentIds=['E01'];s.newsF04Notices=null;
 s.partnershipMarket.rows.rail=['T03','T06'];const w=s.players[4].workers[0];w.districtId='soma';
 assert.ok(G.selectWorker(s,4,w.id).ok);const cash=s.players[4].capital;
 assert.ok(G.claimPartnerContract(s,4,'T03','oneOff').ok);assert.equal(s.players[4].capital,cash+8);assert.equal(G.partnerOccupied(s,'rail').playerId,4);assert.equal(G.partnerIncomePenalty(s,4),1);assert.equal(s.players[4].workersLeft,2);
});
