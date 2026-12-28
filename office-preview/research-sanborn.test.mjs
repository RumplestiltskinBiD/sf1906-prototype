import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=activation33';
import {initialBotGame,seeded} from './bot.mjs';
import {OFFICE_DEPARTMENTS,grantOfficeCard,assignOfficeCard} from './office-state.mjs?v=activation33';
function fixture(){
 const s=initialBotGame(seeded(5));s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;s.activationMainActionUsed=false;s.newsCurrentIds=['E01'];s.round=3;s.projectMarketRefreshedRound=3;s.players.forEach(p=>p.capital=30);s.constructions=[];
 s.researchMarketRound=3;s.researchMarket=['R09','R02'];s.researchDeck=Object.keys(s.research).filter(id=>!s.researchMarket.includes(id));
 for(const d of Object.values(s.districts))d.fireRisk=0;
 Object.assign(s.districts.soma,{fireRisk:5,earthquakeRisk:2});Object.assign(s.districts.mission,{fireRisk:10,earthquakeRisk:3});s.districts.missionbay.fireRisk=4;
 return s;
}
function unlockFinance(s,level){const d=OFFICE_DEPARTMENTS.find(d=>d.id==='finance');for(let i=0;i<level;i++)for(const [j,t] of d.tiers[i].needs.entries()){const id='finance-'+i+'-'+j;assert.ok(grantOfficeCard(s,0,{id,name:id,types:[t],debug:true}));assert.ok(assignOfficeCard(s,0,'finance',i,j,id).ok);}}
function acquire(s){assert.ok(G.selectWorker(s,0,s.players[0].workers[0].id).ok);assert.ok(G.acquireResearch(s,0,'R09',{kind:'civic'}).ok);}
const affected=[{districtId:'soma',from:5,to:4},{districtId:'mission',from:10,to:9}];
function verify(s){assert.equal(s.districts.soma.fireRisk,4);assert.equal(s.districts.mission.fireRisk,9);assert.equal(s.districts.missionbay.fireRisk,4);assert.equal(s.districts.soma.earthquakeRisk,2);assert.equal(s.districts.mission.earthquakeRisk,3);assert.equal(s.research.R09.status,'funded');assert.equal(s.players[0].office.cards.filter(c=>c.id==='research:R09').length,1);}
test('R09 funding lowers actual P >=5 once, no owner surcharge or new marker, no change to U or land',()=>{
 const s=fixture(),land=Object.values(s.districts).map(d=>d.landValue);acquire(s);const before=JSON.stringify(s);const preview=G.researchFundingPreview(s,0,'R09');assert.ok(preview.ok);assert.deepEqual(preview.fireRiskChanges,affected);assert.equal(JSON.stringify(s),before);
 const cash=s.players.map(p=>p.capital),vp=s.players[0].prestige;
 const result=G.fundResearch(s,0,'R09');assert.ok(result.ok);assert.deepEqual(result.fireRiskChanges,affected);verify(s);assert.deepEqual(s.players.map(p=>p.capital),[cash[0]-4,...cash.slice(1)]);assert.equal(s.players[0].prestige,vp+2);assert.deepEqual(Object.values(s.districts).map(d=>d.landValue),land);
 s.districts.soma.fireRisk=6;const funded=JSON.stringify(s);assert.equal(G.fundResearch(s,0,'R09').reason,'already-funded');assert.equal(JSON.stringify(s),funded);
 const reload=JSON.parse(funded);G.ensureResearchMarket(reload);G.enableBoundedDistrictRisks(reload);assert.equal(reload.districts.soma.fireRisk,6);assert.equal(reload.districts.mission.fireRisk,9);
});
test('R09 can legally fund before any district reaches threshold; no risk change and no repeat',()=>{
 const s=fixture();for(const d of Object.values(s.districts))d.fireRisk=4;acquire(s);const r=G.fundResearch(s,0,'R09');assert.ok(r.ok);assert.deepEqual(r.fireRiskChanges,[]);assert.ok(Object.values(s.districts).every(d=>d.fireRisk===4));
});
test('R09 both office routes share ordinary funding and do not replace the market slot',()=>{
 for(const level of [2,3]){
  const s=fixture();unlockFinance(s,level);const cash=s.players[0].capital;
  const r=G.officeFundResearch(s,0,'R09',level);assert.ok(r.ok,JSON.stringify(r));assert.deepEqual(r.fireRiskChanges,affected);verify(s);assert.equal(s.players[0].capital,cash-(level===2?4:0));assert.deepEqual(G.researchOpenIds(s),['R02']);
 }
});
test('R09 migration appends to closed queue in old OFFICE22 saves, no midyear refill or automatic effect',()=>{
 const s=fixture();delete s.research.R09;s.researchMarket=['R02'];s.researchDeck=s.researchDeck.filter(id=>id!=='R09');G.ensureResearchMarket(s);
 assert.equal(s.research.R09.status,'available');assert.deepEqual(G.researchOpenIds(s),['R02']);assert.equal(s.researchDeck.at(-1),'R09');assert.equal(s.districts.soma.fireRisk,5);
 assert.equal(G.acquireResearch(s,0,'R09',{kind:'civic'}).reason,'research-unavailable');
});
test('insufficient funds leaves everything untouched',()=>{
 const s=fixture();acquire(s);s.players[0].capital=3;const before=JSON.stringify(s);assert.equal(G.fundResearch(s,0,'R09').reason,'capital');assert.equal(JSON.stringify(s),before);
});
