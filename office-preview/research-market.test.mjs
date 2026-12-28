import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=activation33';
import {RESEARCH_CARDS} from './research-cards.js?v=activation33';
import {initialBotGame,seeded} from './bot.mjs';
import {OFFICE_DEPARTMENTS,grantOfficeCard,assignOfficeCard} from './office-state.mjs?v=activation33';
function fixture(){const s=initialBotGame(seeded(5));s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;s.activationMainActionUsed=false;s.newsCurrentIds=['E01'];s.round=3;s.projectMarketRefreshedRound=3;s.players.forEach(p=>p.capital=30);s.constructions=[];s.researchMarketRound=3;s.researchMarket=['R01','R02'];s.researchDeck=RESEARCH_CARDS.map(c=>c.id).filter(id=>!s.researchMarket.includes(id));return s}
function unlockFinance(s,level){const d=OFFICE_DEPARTMENTS.find(d=>d.id==='finance');for(let i=0;i<level;i++)for(const [j,t] of d.tiers[i].needs.entries()){const id='finance-'+i+'-'+j;assert.ok(grantOfficeCard(s,0,{id,name:id,types:[t],debug:true}));assert.ok(assignOfficeCard(s,0,'finance',i,j,id).ok);}}
test('scale two open for 2–3 and three for 4–5; initial offer deterministic for seeded fresh game, no duplicate IDs',()=>{
 for(const players of [2,3,4,5]){
  const s={round:1,players:Array.from({length:players},(_,id)=>({id})),research:G.createResearchState()};
  G.ensureResearchMarket(s,{rng:seeded(71)});assert.equal(G.researchOpenIds(s).length,players<=3?2:3);assert.equal(G.researchClosedCount(s),RESEARCH_CARDS.length-G.researchOpenIds(s).length);
  assert.equal(new Set([...s.researchMarket,...s.researchDeck]).size,RESEARCH_CARDS.length);
 }
 const a=initialBotGame(seeded(42)),b=initialBotGame(seeded(42));assert.deepEqual(a.researchMarket,b.researchMarket);assert.deepEqual(a.researchDeck,b.researchDeck);assert.equal(a.researchMarketRound,1);
});
test('normal acquisition only public row; held card can be funded later; no intra-year replacement',()=>{
 const s=fixture();assert.ok(G.selectWorker(s,0,s.players[0].workers[0].id).ok);const before=JSON.stringify(s);
 assert.equal(G.acquireResearch(s,0,'R03',{kind:'civic'}).reason,'research-unavailable');assert.equal(JSON.stringify(s),before);
 assert.ok(G.acquireResearch(s,0,'R01',{kind:'civic'}).ok);assert.equal(s.research.R01.status,'held');assert.deepEqual(G.researchOpenIds(s),['R02']);assert.equal(s.researchDeck.includes('R01'),false);
 const current=JSON.stringify(s.researchMarket);assert.ok(G.fundResearch(s,0,'R01').ok);assert.equal(s.research.R01.status,'funded');assert.equal(JSON.stringify(s.researchMarket),current);
 assert.deepEqual(G.refreshResearchMarket(s),['R02']);assert.equal(s.researchMarketRound,3);
});
test('annual turnover rotates unchosen proposals to bottom; no replacement within same round; held/funded excluded forever',()=>{
 const s=fixture();s.research.R01={status:'held',holderId:0,fundedRound:null};G.ensureResearchMarket(s);
 assert.deepEqual(s.researchMarket,['R02']);s.round=4;assert.deepEqual(G.refreshResearchMarket(s),['R03','R04']);assert.equal(s.researchDeck.at(-1),'R02');
 s.round=5;assert.deepEqual(G.refreshResearchMarket(s),['R05','R06']);assert.ok(![...s.researchMarket,...s.researchDeck].includes('R01'));
 const row=JSON.stringify(s.researchMarket),deck=JSON.stringify(s.researchDeck);G.refreshResearchMarket(s);assert.equal(JSON.stringify(s.researchMarket),row);assert.equal(JSON.stringify(s.researchDeck),deck);
});
test('office finance cannot bypass public row, uses same disappearing offer and same reward',()=>{
 const s=fixture();unlockFinance(s,3);const before=JSON.stringify(s);assert.equal(G.officeFundResearch(s,0,'R05',3).reason,'research-unavailable');assert.equal(JSON.stringify(s),before);
 assert.deepEqual(G.officeResearchOptions(s,0,3).map(x=>x.id),['R01','R02']);
 const cash=s.players[0].capital;assert.ok(G.officeFundResearch(s,0,'R01',3).ok);assert.equal(s.players[0].capital,cash);assert.deepEqual(G.researchOpenIds(s),['R02']);assert.equal(s.research.R01.status,'funded');
});
test('legacy migration preserves holders, funded effects, hidden card order and zero available after depletion',()=>{
 const s=fixture();delete s.researchMarket;delete s.researchDeck;delete s.researchMarketRound;
 Object.assign(s.research.R01,{status:'funded',holderId:1,fundedRound:1});Object.assign(s.research.R02,{status:'held',holderId:0});
 G.ensureResearchMarket(s);assert.deepEqual(s.researchMarket,['R03','R04']);assert.equal(s.research.R01.holderId,1);assert.equal(s.research.R02.status,'held');
 const before=JSON.stringify(s);G.ensureResearchMarket(s);assert.equal(JSON.stringify(s),before);
 for(const id of Object.keys(s.research))s.research[id]={status:'funded',holderId:0,fundedRound:1};
 s.round++;G.refreshResearchMarket(s);assert.deepEqual(s.researchMarket,[]);assert.deepEqual(s.researchDeck,[]);assert.equal(G.researchClosedCount(s),0);
});
test('real annual transition refreshes row exactly once, end of final year does not deal new research',()=>{
 const s=fixture();s.developmentComplete=true;s.developmentSlotsUsed=[3,3,3];s.developmentPlayer=null;const r=G.cleanupMarket(s,{rng:seeded(7)});assert.ok(r.ok,JSON.stringify(r));assert.equal(s.round,4);assert.deepEqual(G.researchOpenIds(s),['R03','R04']);assert.equal(s.researchMarketRound,4);
 const final=fixture();final.round=6;final.researchMarketRound=6;final.developmentComplete=true;final.developmentSlotsUsed=[3,3,3];final.developmentPlayer=null;const a=G.cleanupMarket(final,{rng:seeded(8)});assert.ok(a.ok&&a.finished,JSON.stringify(a));assert.deepEqual(G.researchOpenIds(final),['R01','R02']);assert.equal(final.researchMarketRound,6);
});
