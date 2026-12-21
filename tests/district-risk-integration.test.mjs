import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../game-core.js';
import * as C from '../catastrophe-core.js';
import {changeDistrictRiskCounters} from '../district-risk-state.js';

function game({bounded=true,district='civic'}={}){
 const s=G.createInitialState({rng:()=>.23,boundedDistrictRisks:bounded});
 s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;
 s.developmentSlotsUsed=[0,0,0];s.activationMainActionUsed=false;
 s.newsCurrentIds=['H03'];s.newsF04Notices=null;s.newsE01Contracts=null;s.newsLastResolvedRound=0;
 s.players.forEach(p=>{p.capital=100;p.prestige=0;p.portfolio=[];
   p.workers.forEach(w=>{w.used=false;w.jailed=false;w.districtId=district;});p.workersLeft=3;});
 s.activeWorkerId=s.players[0].workers[0].id;s.constructions=[];
 return s;
}
function site(s,id,projectId,districtId='civic',playerId=0,extra={}){
 const c={id,projectId,districtId,playerId,status:'under-construction',startedRound:1,
  completedRound:null,materialsDelivered:[...G.projectById(projectId).materials],warehouseInventory:[],...extra};
 s.constructions.push(c);return c;
}
function finish(s,id,projectId,districtId='civic',playerId=0,extra={}){
 const c=site(s,id,projectId,districtId,playerId,extra);
 const result=G.completeConstruction(s,c);
 assert.equal(result.ok,true,JSON.stringify(result));return c;
}
const risks=(s,d='civic')=>{const r=G.districtRisk(s,d);return {fire:r.fire.raw,earthquake:r.earthquake.raw};};
test('explicit bounded game initializes all 21 districts, legacy default unchanged',()=>{
 const s=game();assert.equal(s.districtRiskModel,'bounded-v1');
 for(const d of G.DISTRICTS){
  assert.deepEqual(risks(s,d.id),{fire:d.fireBase||0,earthquake:d.earthquakeBase||0});
  assert.equal(s.districts[d.id].sites,d.sites);
  assert.equal(s.districts[d.id].landValue,d.landValue);
 }
 assert.equal(game({bounded:false}).districtRiskModel,undefined);
});
test('completed fire service at zero does not accumulate a negative reserve; later buildings add risk',()=>{
 const s=game();
 finish(s,'S','std_fire');
 assert.deepEqual(risks(s),{fire:0,earthquake:0});
 assert.equal(G.districtRisk(s,'civic').fire.net,0);
 const preview=G.districtRiskPreview(s,'civic','tenement');
 assert.equal(preview.after.fire.raw,1);
 finish(s,'H','tenement','civic',1);
 assert.equal(risks(s).fire,1);
 assert.equal(G.districtRisk(s,'civic').sources.find(x=>x.constructionId==='S').fire,-1);
 assert.equal(G.districtAccess(s,'civic').fire,true,'service access preserved');
});
test('completed projects saturate both axes, failed or repeated completion never changes risk',()=>{
 const s=game();changeDistrictRiskCounters(s,'civic',{fire:9,earthquake:9});
 const c=site(s,'F','factory','civic',0,{materialsDelivered:[]});
 const before=JSON.stringify(s);
 assert.equal(G.completeConstruction(s,c).ok,false);
 assert.equal(JSON.stringify(s),before);
 c.materialsDelivered=[...G.projectById('factory').materials];
 const preview=G.districtRiskPreview(s,'civic','factory');
 assert.deepEqual([preview.after.fire.raw,preview.after.earthquake.raw],[10,10]);
 assert.equal(G.completeConstruction(s,c).ok,true);
 assert.deepEqual(risks(s),{fire:10,earthquake:10});
 assert.equal(G.completeConstruction(s,c).ok,false);
 finish(s,'S','std_fire');assert.equal(risks(s).fire,9);
 assert.equal(risks(s,'financial').fire,G.districtById('financial').fireBase||0);
});
test('R02 choice is applied once at actual completion; paid preview agrees at upper bound',()=>{
 const s=game();Object.assign(s.research.R02,{status:'funded',holderId:2,fundedRound:1});
 changeDistrictRiskCounters(s,'civic',{earthquake:8});
 const c=site(s,'A','brickapartments');
 const preview=G.districtRiskPreview(s,'civic','brickapartments',{reinforce:true});
 assert.equal(preview.after.earthquake.raw,9);
 assert.equal(G.completeConstruction(s,c).reason,'reinforcement-choice-required');
 assert.equal(risks(s).earthquake,8);
 const money=s.players[0].capital;
 assert.equal(G.resolveReinforcementChoice(s,c.id,true).ok,true);
 assert.equal(s.players[0].capital,money-2);
 assert.equal(risks(s).earthquake,9);
 assert.equal(G.resolveReinforcementChoice(s,c.id,true).reason,'not-pending');
 assert.equal(risks(s).earthquake,9);
});
test('R03 funds existing stations once for all owners; future station and workshop use their own deltas',()=>{
 const s=game();
 finish(s,'S','std_fire','civic',1);
 finish(s,'F','firehouse','financial',2);
 changeDistrictRiskCounters(s,'civic',{fire:3});
 changeDistrictRiskCounters(s,'financial',{fire:4});
 const a=risks(s).fire,b=risks(s,'financial').fire,neighbor=risks(s,'soma').fire;
 Object.assign(s.research.R03,{status:'held',holderId:0,fundedRound:null});
 assert.equal(G.fundResearch(s,0,'R03').ok,true);
 assert.equal(risks(s).fire,a-1);assert.equal(risks(s,'financial').fire,b-1);
 assert.equal(risks(s,'soma').fire,neighbor);
 assert.equal(G.fundResearch(s,0,'R03').reason,'already-funded');
 assert.equal(risks(s).fire,a-1);
 changeDistrictRiskCounters(s,'sunset',{fire:4});
 finish(s,'T','std_fire','sunset',0);
 assert.equal(risks(s,'sunset').fire,2);
 finish(s,'W','fireworkshop','sunset',1);
 assert.equal(risks(s,'sunset').fire,1);
});
test('R03 at zero loses its unused protection; next completed home raises P',()=>{
 const s=game();finish(s,'S','std_fire','civic',1);finish(s,'F','firehouse','financial',2);
 Object.assign(s.research.R03,{status:'held',holderId:0,fundedRound:null});
 assert.equal(G.fundResearch(s,0,'R03').ok,true);assert.equal(risks(s).fire,0);
 finish(s,'H','tenement');assert.equal(risks(s).fire,1);
});
test('wagon extension saturates; redevelopment subtracts nominal old contribution then applies new completion',()=>{
 const s=game({district:'innersunset'});
 finish(s,'W','wagonboarding','sunset');
 changeDistrictRiskCounters(s,'sunset',{fire:9});
 assert.equal(G.upgradeWagonBoarding(s,0,'W').ok,true);
 assert.equal(risks(s,'sunset').fire,10);
 assert.equal(G.upgradeWagonBoarding(s,0,'W').reason,'already-upgraded');
 s.round=2;
 assert.equal(G.upgradeWagonBoarding(s,0,'W').ok,true);
 assert.equal(risks(s,'sunset').fire,10);
 s.players[0].portfolio=['speculative'];
 const snapshot=JSON.stringify(s);
 const preview=G.districtRiskPreview(s,'sunset','speculative',{redevelopId:'W'});
 assert.equal(preview.afterRemoval.fire,7);
 assert.equal(preview.after.fire.raw,8);
 assert.equal(preview.after.earthquake.raw,1);
 assert.equal(JSON.stringify(s),snapshot);
 const result=G.beginConstruction(s,0,'speculative','sunset',{redevelopId:'W'});
 assert.equal(result.ok,true,JSON.stringify(result));assert.equal(result.completedImmediately,true);
 assert.equal(risks(s,'sunset').fire,8,'10 minus nominal 3 plus 1');
 assert.equal(risks(s,'sunset').earthquake,1);
});
test('voluntary modernization at zero is one-shot and preserves service access and personal token',()=>{
 const s=game();finish(s,'FH','firehouse');const c=finish(s,'A','factory');
 changeDistrictRiskCounters(s,'civic',{fire:-10});
 const result=G.useFirehouseAction(s,0,'FH','upgrade','A');
 assert.equal(result.ok,true,JSON.stringify(result));assert.equal(c.fireSafetyModernized,true);
 assert.equal(risks(s).fire,0);assert.equal(G.districtAccess(s,'civic').fire,true);
 finish(s,'H','tenement','civic',1);assert.equal(risks(s).fire,1);
});
test('inspection reduces actual P once for each tied building and never creates reserve',()=>{
 const s=game();finish(s,'FH','firehouse');
 const a=finish(s,'A','factory','civic',1),b=finish(s,'B','factory','civic',2);
 changeDistrictRiskCounters(s,'civic',{fire:-3});
 assert.equal(risks(s).fire,1);
 const result=G.useFirehouseAction(s,0,'FH','inspect','civic');
 assert.equal(result.ok,true,JSON.stringify(result));assert.equal(a.fireSafetyModernized,true);assert.equal(b.fireSafetyModernized,true);
 assert.equal(risks(s).fire,0);
 finish(s,'H','tenement');assert.equal(risks(s).fire,1);
});
test('F04 urgent repairs reduce actual P, bribe leaves it unchanged',()=>{
 for(const method of ['urgent','bribe']){
  const s=game();const c=finish(s,'A','factory');
  s.newsCurrentIds=['F04'];G.ensureNewspaper(s);
  const before=risks(s).fire;
  const r=G.resolveF04Notice(s,0,method);assert.equal(r.ok,true,JSON.stringify(r));
  assert.equal(risks(s).fire,before-(method==='urgent'?1:0));
  assert.equal(!!c.fireSafetyModernized,method==='urgent');
  assert.equal(G.resolveF04Notice(s,0,method).reason,'already-closed');
 }
});
test('F01 highest district reads stored actual P, not nominal sum',()=>{
 const s=game();changeDistrictRiskCounters(s,'civic',{fire:10});
 s.newsCurrentIds=['F01'];
 const p=G.f01NoticePreview(s);assert.equal(p.maxFireRisk,10);
 assert.deepEqual(p.highestDistrictIds,['civic']);
});
test('legacy snapshot opts in once; reload retains stored values and rejects old catastrophe adapter',()=>{
 const s=game({bounded:false});finish(s,'S','std_fire');finish(s,'H','tenement');
 assert.equal(G.districtRisk(s,'civic').fire.net,0);
 assert.equal(G.enableBoundedDistrictRisks(s),true);
 changeDistrictRiskCounters(s,'civic',{fire:5});
 const restored=JSON.parse(JSON.stringify(s));
 assert.equal(G.enableBoundedDistrictRisks(restored),false);
 assert.equal(risks(restored).fire,5);
 assert.throws(()=>C.fromGame(restored),/bounded-v1/);
 assert.doesNotThrow(()=>C.fromGame(game({bounded:false})));
});

test('bounded Phase II handoff preserves real P0 without restoring or reapplying station protection',()=>{
 const s=game();
 finish(s,'S','std_fire','civic',1);finish(s,'F','firehouse','financial',2);
 Object.assign(s.research.R03,{status:'held',holderId:0,fundedRound:null});
 assert.equal(G.fundResearch(s,0,'R03').ok,true);
 const snapshot=JSON.stringify(s),handoff=C.boundedPhaseIIHandoff(s);
 assert.equal(handoff.model,'bounded-phase2-handoff-v1');
 assert.equal(handoff.protectionAlreadyApplied,true);
 assert.equal(Object.keys(handoff.districts).length,18);
 assert.deepEqual(handoff.districts.civic,{z:0,p:0,stations:[{id:'S',projectId:'std_fire',protection:2}]});
 assert.equal(JSON.stringify(s),snapshot);
 assert.throws(()=>C.begin(handoff),/approved simulation contract/);
 assert.throws(()=>C.boundedPhaseIIHandoff(game({bounded:false})),/bounded-v1/);
});
