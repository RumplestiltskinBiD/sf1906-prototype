import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=activation33';
import {initialBotGame,seeded,stepBot} from './bot.mjs';
import {influenceGain,e01Choice,pressChoice,newspaperMainCandidates,newspaperFreeCandidate,c03Choice,crimePayment,projectEventBonus} from './bot-strategy.mjs?v=activation33';
function fixture(issue='E01'){
 const s=initialBotGame(seeded(5));s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;s.activationMainActionUsed=false;s.newsCurrentIds=[issue];s.round=3;s.newsLastResolvedRound=0;s.projectMarketRefreshedRound=3;s.constructions=[];s.pendingBakeryRewards=[];s.pendingReinforcements=[];s.pendingPressCampaigns=[];s.pendingSailorRecruitments=[];s.pendingWorkforceLinks=[];s.pendingBreadProduction=[];s.newsF02Incident=null;s.newsH01Incident=null;s.newsH02Incident=null;s.newsC01Incident=null;s.newsC02Incident=null;s.newsC03Offer=null;s.newsF04Notices=null;
 s.players.forEach((p,i)=>{p.capital=20;p.influence=[2,3,4,5,6][i];p.portfolio=[];p.goals=[];p.suspicion=0;p.workers.forEach(w=>{w.districtId='civic';w.used=false;w.jailed=false});});
 s.yearTurnOrder=[...s.players.map(p=>p.id)].reverse();s.activeWorkerId=s.players[0].workers[0].id;s.researchMarket=[];s.researchMarketRound=3;
 return s;
}
const site=(id,projectId,districtId,playerId=0)=>({id,playerId,projectId,districtId,status:'complete',materialsDelivered:[...G.projectById(projectId).materials],completedRound:1});
function ensure(s){G.ensureNewspaper(s,{rng:()=>.4});return s}
function next(s){return stepBot(s,{controlled:[0],rng:seeded(10)})}
function best(s,method){const before=JSON.stringify(s),c=newspaperMainCandidates(s,0).find(c=>c.method===method);assert.ok(c,method);assert.equal(JSON.stringify(s),before);return c}
test('influence value measures overtaken rivals, leadership, public trade potential, and final-year irrelevance without mutation',()=>{
 const s=fixture();s.players[0].influence=2;s.players[1].influence=6;s.players[2].influence=9;
 const noPass=influenceGain(s,0,1);s.players[1].influence=3;s.players[2].influence=4;
 const noTrade=influenceGain(s,0,1);assert.ok(noTrade>noPass+3);
 s.constructions=[site('b','brewery','soma',1),site('p','pub','soma',2)];
 const old=JSON.stringify(s),trade=influenceGain(s,0,1);assert.ok(trade>noTrade);assert.equal(JSON.stringify(s),old);
 s.round=6;assert.equal(influenceGain(s,0,1),0);
});
test('cash versus influence reward follows cash needs and actual position, real E01 choice spends no representative',()=>{
 const s=ensure(fixture());s.players[0].capital=20;s.constructions=[site('b','brewery','soma',1),site('p','pub','soma',2)];
 assert.equal(e01Choice(s,0),'civic');assert.equal(pressChoice(s,0),'influence');
 s.players[0].influence=1;s.players[1].influence=8;s.players[2].influence=10;s.players[0].capital=1;
 assert.equal(e01Choice(s,0),'cash');assert.equal(pressChoice(s,0),'cash');
 s.players[0].capital=20;s.players[0].influence=2;s.players[1].influence=3;s.players[2].influence=4;
 s.newsE01Contracts={round:3,claims:[{round:3,playerId:0,constructionId:'a',projectId:'tenement',choice:null}]};
 const w=s.players[0].workersLeft,b=s.players[0].prestige,r=next(s);
 assert.equal(r.method,'chooseE01Contract');assert.ok(r.ok);assert.equal(s.players[0].workersLeft,w);assert.equal(s.players[0].prestige,b+1);assert.equal(G.influenceOrder(s)[0],0);assert.deepEqual(s.yearTurnOrder,[2,1,0]);
});
test('E02 chooses own venue to earn influence, legal event consumes one real main action',()=>{
 const s=ensure(fixture('E02'));s.constructions=[site('a','pub','civic',0),site('b','pub','civic',1)];
 const c=best(s,'organizeE02TradeEvent');assert.equal(c.args[1],'a');
 const all=newspaperMainCandidates(s,0);assert.ok(all.find(c=>c.args[1]==='a').score>all.find(c=>c.args[1]==='b').score);
 const r=next(s);assert.equal(r.method,'organizeE02TradeEvent');assert.ok(r.ok);assert.equal(s.activationMainActionUsed,true);assert.equal(s.newsE02TradeWeek.events.length,1);assert.equal(newspaperMainCandidates(s,0).length,0);
});
test('E03 exploits the finite aid delivery with real materials and normal cost/once-per-activation limit',()=>{
 const s=ensure(fixture('E03'));s.players[0].capital=20;s.logisticsSupply={broadway:['Lumber','Masonry'],pacificmail:[],southernpacific:[],chinabasin:[],unioniron:[]};
 const r=next(s);assert.equal(r.method,'executeDelivery');assert.ok(r.ok,JSON.stringify(r));assert.equal(s.newsE03Aid.claims.length,1);assert.equal(s.newsE03Aid.claims[0].playerId,0);assert.equal(new Set(s.newsE03Aid.claims[0].materials).size,2);assert.equal(s.activationMainActionUsed,false);assert.equal(G.canUseFreeAction(s,0),true);assert.equal(s.lastDeliveryKey,G.currentDeliveryKey(s,0));
});
test('E04, E06, C02, F01, F02, ongoing C01/H01/H02 enumerate only real legal event actions',()=>{
 for(const [issue,method] of [['E04','settleE04Strike'],['E06','chooseE06Relief'],['C02','returnC02Lot'],['F01','fileF01Notice'],['F02','completeF02Operation'],['C01','completeC01Raid'],['H01','completeH01Expedition'],['H02','completeH02Expedition']]){
  const s=fixture(issue);
  s.players[0].workers.forEach(w=>w.districtId='mission');
  s.constructions=[site('fire','std_fire','mission'),site('police','std_police','mission'),site('clinic','std_clinic','mission'),site('rival','brewery','soma',1)];
  s.districts.soma.fireRisk=7;s.logisticsSupply=Object.fromEntries(G.LOGISTICS_NODES.map(n=>[n.id,['Lumber','Masonry','Steel']]));
  ensure(s);if(issue==='C02'){const opt=G.c02ReturnOptions(s,0);s.players[0].workers.forEach(w=>w.districtId=opt.districtId);}
  if(issue==='C01'||issue==='H01'||issue==='H02')s.newsCurrentIds=['E01']; // persistent despite the next issue
  const c=best(s,method),pre=s.players[0].workersLeft;const result=G[method](s,...c.args);
  assert.ok(result.ok,issue+JSON.stringify(result));assert.equal(s.players[0].workersLeft,pre-1);assert.equal(s.activationMainActionUsed,true);
 }
});
test('H04 contribution uses spare cash and does not spend the worker; poor bot declines',()=>{
 const s=ensure(fixture('H04'));s.players[0].capital=8;assert.equal(newspaperFreeCandidate(s,0),null);
 s.players[0].capital=30;const c=newspaperFreeCandidate(s,0);assert.ok(c);assert.equal(c.method,'donateH04');const r=next(s);
 assert.equal(r.method,'donateH04');assert.ok(r.ok);assert.equal(s.players[0].capital,20);assert.equal(s.players[0].prestige,4);assert.equal(s.activationMainActionUsed,false);assert.equal(newspaperFreeCandidate(s,0),null);
});
test('C03 choice relies on hand need, suspicion and capital, not the next hidden project; C04 fee compares loss of rank',()=>{
 const s=fixture('C03');s.phase='declare';s.newsC03Offer=G.createC03Offer(s);s.newsC03Offer.order=[0,1,2];s.newsC03Offer.cursor=0;
 assert.equal(c03Choice(s,0),'acceptC03Offer');const other=structuredClone(s);other.deck.reverse();assert.equal(c03Choice(other,0),c03Choice(s,0));
 s.players[0].suspicion=2;assert.equal(c03Choice(s,0),'declineC03Offer');
 s.players[0].influence=5;s.players[1].influence=4;s.players[2].influence=3;assert.equal(crimePayment(s,0,{cash:true,cost:3,influence:true,steps:1}),'cash');
 s.round=6;assert.equal(crimePayment(s,0,{cash:true,cost:3,influence:true,steps:1}),'influence');
});
test('E01/E05 improve scoring of qualifying completions only, fulfilled contract cannot repeat',()=>{
 const s=ensure(fixture('E01'));assert.ok(projectEventBonus(s,0,'tenement')>0);assert.equal(projectEventBonus(s,0,'pub'),0);
 s.newsE01Contracts={round:3,claims:[{playerId:0,choice:'cash'}]};assert.equal(projectEventBonus(s,0,'tenement'),0);
 s.newsCurrentIds=['E05'];assert.ok(projectEventBonus(s,0,'std_fire')>0);assert.equal(projectEventBonus(s,0,'pub'),0);
});
test('uncontrolled player and no active event cannot be mutated by strategist',()=>{
 const s=ensure(fixture('E02'));s.constructions=[site('a','pub','civic')];const pre=JSON.stringify(s),r=stepBot(s,{controlled:[1,2]});
 assert.equal(r.waiting,'human');assert.equal(JSON.stringify(s),pre);s.newsCurrentIds=['F03'];assert.deepEqual(newspaperMainCandidates(s,0),[]);
});
test('F04 chooses reachable modernization, closes actual notice and evaluates bribe only when legal and worthwhile',()=>{
 const s=fixture('F04');s.constructions=[site('remote','brewery','sunset'),site('local','brewery','civic'),site('station','firehouse','civic',1)];ensure(s);
 const notice=G.f04NoticePreview(s).notices.find(n=>n.playerId===0);assert.equal(notice.status,'choose');
 const first=next(s);assert.equal(first.method,'chooseF04Notice');assert.ok(first.ok);assert.equal(s.newsF04Notices.notices.find(n=>n.playerId===0).constructionId,'local');
 const c=best(s,'useFirehouseAction');assert.equal(c.args[3],'local');const result=G.useFirehouseAction(s,...c.args);assert.ok(result.ok);assert.equal(s.newsF04Notices.notices.find(n=>n.playerId===0).status,'closed');assert.ok(s.constructions.find(c=>c.id==='local').fireSafetyModernized);
 assert.ok(!newspaperMainCandidates(s,0).some(c=>c.method==='resolveF04Notice'));
});
test('C03 through stepBot takes public offer only for its own eligible turn; no peek-based valuation',()=>{
 const s=fixture('C03');s.phase='declare';s.newsC03Offer=G.createC03Offer(s);s.newsC03Offer.order=[0,1,2];s.newsC03Offer.cursor=0;
 const r=next(s);assert.equal(r.method,'acceptC03Offer');assert.ok(r.ok);assert.equal(s.players[0].portfolio.length,1);assert.equal(s.players[0].suspicion,1);
 const pre=JSON.stringify(s),human=next(s);assert.equal(human.waiting,'human');assert.equal(JSON.stringify(s),pre);
});
