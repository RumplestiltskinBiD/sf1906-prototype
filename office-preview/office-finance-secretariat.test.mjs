import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=activation33';
import {initialBotGame,seeded,stepBot} from './bot.mjs';
import {OFFICE_DEPARTMENTS,ensureOffice,grantOfficeCard,assignOfficeCard,officeLevel} from './office-state.mjs?v=activation33';
import {officeInvestor,officePublicRelations,officeActionAvailable} from './office-actions.mjs?v=activation33';
function fixture(){const s=initialBotGame(seeded(5));s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;s.activationMainActionUsed=false;s.newsCurrentIds=['E01'];s.round=3;s.projectMarketRefreshedRound=3;s.players.forEach(p=>p.capital=30);s.constructions=[];s.researchMarket=['R01','R03'];s.researchDeck=Object.keys(s.research).filter(id=>!s.researchMarket.includes(id));s.researchMarketRound=s.round;return s}
function unlock(s,dept,level,p=0){const d=OFFICE_DEPARTMENTS.find(d=>d.id===dept);for(let i=0;i<level;i++)for(const [j,t] of d.tiers[i].needs.entries()){const id=dept+'-'+p+'-'+i+'-'+j;assert.ok(grantOfficeCard(s,p,{id,name:id,types:[t],debug:true}));assert.ok(assignOfficeCard(s,p,dept,i,j,id).ok);}assert.equal(officeLevel(s,p,dept),level);}
function built(id,d,p=0,projectId='tenement'){return {id,playerId:p,projectId,districtId:d,status:'complete'}}
function coastal(s){s.constructions=['marina','financial','sunset'].map((d,i)=>built('C'+i,d));}
const workerSnapshot=s=>JSON.stringify({workers:s.players[0].workers,workersLeft:s.players[0].workersLeft,activeWorkerId:s.activeWorkerId,activationMainActionUsed:s.activationMainActionUsed,lastDeliveryKey:s.lastDeliveryKey});
test('five working departments, unchanged old slots and additive migration including empty legacy placeholders',()=>{
 const s=fixture();unlock(s,'architecture',1);
 const prev=JSON.stringify(s.players[0].office.assignments.architecture);
 delete s.players[0].office.assignments.finance;s.players[0].office.assignments.secretariat=[];
 const o=ensureOffice(s,0);assert.equal(JSON.stringify(o.assignments.architecture),prev);
 assert.deepEqual(o.assignments.finance,[[null],[null,null],[null,null,null]]);
 assert.deepEqual(o.assignments.secretariat,[[null],[null,null],[null,null,null]]);
 assert.equal(OFFICE_DEPARTMENTS.filter(d=>d.tiers.length).length,5);
 assert.equal(OFFICE_DEPARTMENTS.find(d=>d.id==='commerce').tiers.length,3);
});
test('finance I +$2, secretariat I exactly one free influence step; one shared leader per year',()=>{
 const s=fixture();unlock(s,'finance',1);unlock(s,'secretariat',1);
 const w=workerSnapshot(s),cash=s.players[0].capital;assert.ok(officeInvestor(s,0).ok);assert.equal(s.players[0].capital,cash+2);assert.equal(workerSnapshot(s),w);
 const before=JSON.stringify(s);assert.equal(officePublicRelations(s,0).ok,false);assert.equal(officeInvestor(s,0).ok,false);assert.equal(JSON.stringify(s),before);
 s.round++;const expected=structuredClone(s);G.moveInfluence(expected,0,1);assert.ok(officePublicRelations(s,0).ok);assert.equal(s.players[0].influence,expected.players[0].influence);assert.equal(workerSnapshot(s),w);
});
test('finance II funds available research at printed cost and preserves ordinary global effects, rewards, office document and representative',()=>{
 const s=fixture();unlock(s,'finance',2);const money=s.players[0].capital,vp=s.players[0].prestige,w=workerSnapshot(s);
 const choices=G.officeResearchOptions(s,0,2);assert.ok(choices.some(r=>r.id==='R01'&&r.cost===3));assert.ok(!choices.some(r=>r.id==='R03'));
 const r=G.officeFundResearch(s,0,'R01',2);assert.ok(r.ok,JSON.stringify(r));assert.equal(s.players[0].capital,money-3);assert.equal(s.players[0].prestige,vp+2);assert.equal(s.research.R01.holderId,0);assert.equal(s.research.R01.status,'funded');assert.ok(s.players[0].office.cards.some(c=>c.id==='research:R01'));assert.equal(workerSnapshot(s),w);assert.equal(r.landValueChanges.length,7);
 const after=JSON.stringify(s);assert.equal(G.officeFundResearch(s,0,'R02',2).ok,false);assert.equal(JSON.stringify(s),after);
});
test('finance III sponsor pays exactly zero, no unavailable or other-player held research, prerequisite still enforced',()=>{
 const s=fixture();unlock(s,'finance',3);s.players[0].capital=0;
 Object.assign(s.research.R02,{status:'held',holderId:1});s.researchDeck=s.researchDeck.filter(id=>id!=='R02');
 const prior=JSON.stringify(s);assert.equal(G.officeFundResearch(s,0,'R03',3).reason,'research-prerequisite');assert.equal(G.officeFundResearch(s,0,'R02',3).reason,'research-unavailable');assert.equal(JSON.stringify(s),prior);
 s.constructions=[built('A','soma',1,'std_fire'),built('B','mission',2,'std_fire')];
 const vp=s.players[0].prestige,r=G.officeFundResearch(s,0,'R03',3);assert.ok(r.ok,JSON.stringify(r));assert.equal(s.players[0].capital,0);assert.equal(s.players[0].prestige,vp+2);assert.equal(s.research.R03.status,'funded');assert.equal(r.cost,0);assert.equal(s.players[0].office.leaderUsedRound,s.round);
 const next=fixture();unlock(next,'finance',2);next.players[0].capital=0;assert.equal(G.officeFundResearch(next,0,'R01',2).reason,'capital');assert.notEqual(next.players[0].office.leaderUsedRound,next.round);
});
test('office sponsored R05 produces normal seeded forecast and does not alter current supplies',()=>{
 const s=fixture();unlock(s,'finance',3);s.researchMarket=['R05','R06'];s.researchDeck=Object.keys(s.research).filter(id=>!s.researchMarket.includes(id));const current=JSON.stringify(s.logisticsSupply);const r=G.officeFundResearch(s,0,'R05',3,{rng:seeded(10)});
 assert.ok(r.ok,JSON.stringify(r));assert.equal(r.cost,0);assert.equal(s.researchLogisticsForecast.round,s.round+1);assert.equal(JSON.stringify(s.logisticsSupply),current);
});
test('secretariat II reports current-year exact completed goal, honours R06 withholding, no duplicate payout or second card',()=>{
 const s=fixture();unlock(s,'secretariat',2);coastal(s);const p=s.players[0];p.goals=[{uid:'coast',id:'C06',status:'active',acquiredRound:s.round,advanceAmount:3},{uid:'incomplete',id:'C04',status:'active',acquiredRound:s.round}];p.goalTakenRound=s.round;
 const w=workerSnapshot(s);const before=JSON.stringify(s);assert.equal(G.officeReportGoal(s,0,'incomplete').ok,false);assert.equal(JSON.stringify(s),before);
 const quote=G.officeGoalReportOptions(s,0)[0];assert.equal(quote.uid,'coast');assert.equal(quote.capital,7);
 const cash=p.capital,vp=p.prestige;assert.ok(G.officeReportGoal(s,0,'coast').ok);assert.equal(p.capital,cash+7);assert.equal(p.prestige,vp+8);assert.equal(p.goals[0].reportedRound,s.round);assert.equal(p.goalTakenRound,s.round);assert.equal(workerSnapshot(s),w);
 s.round++;assert.equal(G.reportCompletedCityGoals(s).length,0);assert.equal(G.officeReportGoal(s,0,'coast').ok,false);assert.equal(p.office.cards.filter(c=>c.id==='goal:C06').length,1);
});
test('secretariat III claims one open goal outside City Hall, immediate report optional and market replenishes only its slot',()=>{
 for(const reportNow of [true,false]){
  const s=fixture();unlock(s,'secretariat',3);coastal(s);s.goalMarket=[{id:'C06',uid:'coast'}, {id:'C01',uid:'other'},null,null,null];s.goalDeck=[{id:'C04',uid:'new'}];s.goalDiscard=[];s.goalSessionClaims=[];const p=s.players[0];const cash=p.capital,vp=p.prestige,w=workerSnapshot(s);
  assert.equal(G.officeGoalClaimOptions(s,0)[0].complete,true);const r=G.officeClaimGoal(s,0,'coast',{reportNow,rng:seeded(5)});assert.ok(r.ok,JSON.stringify(r));
  assert.equal(p.goalTakenRound,s.round);assert.equal(p.goals[0].status,reportNow?'completed':'active');assert.equal(p.capital,cash+(reportNow?10:0));assert.equal(p.prestige,vp+(reportNow?8:0));assert.equal(p.goals[0].advanceAmount,undefined);
  assert.deepEqual(s.goalMarket,[{id:'C04',uid:'new'},{id:'C01',uid:'other'},null,null,null]);assert.deepEqual(s.goalSessionClaims,[]);assert.equal(workerSnapshot(s),w);
  p.office.leaderUsedRound=null;const before=JSON.stringify(s);assert.equal(G.officeClaimGoal(s,0,'other').ok,false);assert.equal(JSON.stringify(s),before);
  s.round++;const reports=G.reportCompletedCityGoals(s);assert.equal(reports.length,reportNow?0:1);assert.equal(p.capital,cash+10);assert.equal(p.prestige,vp+8);
 }
});
test('incomplete office goal remains a binding promise, no premature reward or waived penalty; not usable on other turn/draft',()=>{
 const s=fixture();unlock(s,'secretariat',3);s.goalMarket=[{id:'C06',uid:'coast'},null,null,null,null];const p=s.players[0],cash=p.capital;p.prestige=5;
 s.phase='draft';assert.equal(G.officeClaimGoal(s,0,'coast').ok,false);s.phase='development';s.developmentPlayer=1;assert.equal(G.officeClaimGoal(s,0,'coast').ok,false);s.developmentPlayer=0;
 const r=G.officeClaimGoal(s,0,'coast');assert.ok(r.ok);assert.equal(r.report,null);assert.equal(p.capital,cash);assert.equal(p.goals[0].status,'active');assert.equal(G.failIncompleteCityGoals(s).length,1);assert.equal(p.prestige,1);
});
test('bots use investor when cash is short and report early through the actual secretary action',()=>{
 const a=fixture();unlock(a,'finance',1);a.players[0].capital=2;assert.equal(stepBot(a,{controlled:[0],rng:seeded(5)}).method,'officeInvestor');assert.equal(a.players[0].capital,4);
 const b=fixture();unlock(b,'secretariat',2);b.players[0].capital=10;coastal(b);b.players[0].goals=[{uid:'coast',id:'C06',status:'active',acquiredRound:b.round}];b.players[0].goalTakenRound=b.round;
 assert.equal(stepBot(b,{controlled:[0],rng:seeded(5)}).method,'officeReportGoal');assert.equal(b.players[0].capital,20);
});

test('T13 patronage with Finance II and III: sponsor cannot pay the extra dollar, no worker, ordinary document and rewards',()=>{
 for(const level of [2,3]){
  const s=fixture();unlock(s,'finance',level);s.partnershipMarket.permanentByPlayer[0]='T13';
  const cash=s.players[0].capital,w=workerSnapshot(s),vp=s.players[0].prestige,expected=structuredClone(s);G.moveInfluence(expected,0,2);
  assert.ok(G.officeResearchOptions(s,0,level).find(x=>x.id==='R01').expedition.affordable);
  const r=G.officeFundResearch(s,0,'R01',level,{donate:true});assert.ok(r.ok);assert.equal(r.expedition.cost,1);assert.equal(s.players[0].capital,cash-(level===2?4:1));assert.equal(s.players[0].prestige,vp+2);assert.equal(s.players[0].influence,expected.players[0].influence);assert.equal(workerSnapshot(s),w);
 }
 const s=fixture();unlock(s,'finance',3);s.partnershipMarket.permanentByPlayer[0]='T13';s.players[0].capital=0;
 const prior=JSON.stringify(s);assert.equal(G.officeFundResearch(s,0,'R01',3,{donate:true}).reason,'capital');assert.equal(JSON.stringify(s),prior);
 assert.ok(G.officeFundResearch(s,0,'R01',3).ok);assert.equal(s.players[0].capital,0);
});
