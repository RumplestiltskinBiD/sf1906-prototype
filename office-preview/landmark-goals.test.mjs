import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=activation33';
import {initialBotGame,seeded,stepBot} from './bot.mjs';
import {regionalGoalPlan} from './bot-regional-planner.mjs';
import {GOAL_CARD_PRESENTATION as faces} from './goal-card-view.js';
const cases=[
 ['C14','twinpeaks',['innersunset','sunset','noe'],'Жилое','tenement',12,9],
 ['C15','park',['outerrichmond','innerrichmond','western','haight','innersunset','sunset'],'Торговое','pub',8,7]
];
const site=(id,projectId,districtId,playerId=0,status='complete')=>({id,playerId,projectId,districtId,status,materialsDelivered:[...G.projectById(projectId).materials],completedRound:1});
function fixture(id){const s=initialBotGame(seeded(5));s.players.forEach(p=>{p.capital=60;p.prestige=10;p.goals=[];p.goalTakenRound=null});s.phase='declare';s.round=2;s.goalSessionClaims=[];s.goalMarket=[{id,uid:'landmark-1'},null,null,null,null];s.constructions=[];return s}
for(const [id,landmark,districts,type,project,money,vp] of cases){
 test(id+' three distinct adjacent districts, own completed buildings, correct type, usual report',()=>{
  const spec=G.districtGoalSpec(id),g=G.cityGoalById(id);
  assert.equal(G.cityGoalTarget(id),3);assert.equal(spec.landmarkId,landmark);assert.deepEqual(G.districtGoalEligibleDistricts(spec),districts);assert.deepEqual(G.districtNeighbors(landmark),districts);assert.ok(districts.every(d=>G.districtById(d).buildable));assert.equal(G.districtById(landmark).buildable,false);
  assert.deepEqual(faces[id].ids,districts);assert.equal(faces[id].stat,'3/'+districts.length);assert.equal(faces[id].landmarkId,landmark);assert.deepEqual(faces[id].types,[type]);assert.deepEqual(g.reward,{capital:money,prestige:vp,influence:0});assert.equal(g.failPrestige,4);
  const s=fixture(id),p=G.currentDeclarer(s),q=s.players.find(x=>x.id!==p).id;
  s.constructions=[site('a',project,districts[0],p),site('b',project,districts[0],p),site('bad-type',type==='Жилое'?'pub':'tenement',districts[1],p),site('rival',project,districts[1],q),site('unfinished',project,districts[2],p,'under-construction'),site('landmark',project,landmark,p),site('nonneighbor',project,'financial',p)];
  assert.equal(G.cityGoalProgress(s,p,id),1);assert.equal(G.cityGoalEvaluation(s,p,id).complete,false);
  s.constructions.push(site('c',project,districts[1],p));assert.equal(G.cityGoalProgress(s,p,id),2);assert.equal(G.cityGoalEvaluation(s,p,id).complete,false);
  // A mixed category still counts once in one district.
  const mixed=type==='Жилое'?'family_farm':'fishery';s.constructions.push(site('d',mixed,districts.at(-1),p));assert.equal(G.cityGoalProgress(s,p,id),3);assert.deepEqual(G.cityGoalEvaluation(s,p,id).constructionIds,['a','c','d']);
  const cash=s.players[p].capital,before=s.players[p].prestige;assert.ok(G.claimCityGoal(s,0).ok);assert.equal(G.reportCompletedCityGoals(s).length,0);s.round++;
  assert.equal(G.reportCompletedCityGoals(s).length,1);assert.equal(s.players[p].capital,cash+money);assert.equal(s.players[p].prestige,before+vp);assert.equal(G.reportCompletedCityGoals(s).length,0);
  const t=fixture(id),pid=G.currentDeclarer(t);assert.ok(G.claimCityGoal(t,0).ok);t.round=6;assert.equal(G.failIncompleteCityGoals(t)[0].prestige,-4);assert.equal(t.players[pid].prestige,6);
 });
}
test('park permits every combination of three of six; all buildings in one district do not qualify',()=>{
 const s=fixture('C15'),districts=G.districtGoalEligibleDistricts(G.districtGoalSpec('C15'));
 for(let i=0;i<districts.length;i++)for(let j=i+1;j<districts.length;j++)for(let k=j+1;k<districts.length;k++){
  s.constructions=[i,j,k].map((n,index)=>site('g'+index,'pub',districts[n]));assert.ok(G.cityGoalEvaluation(s,0,'C15').complete);
 }
 s.constructions=[0,1,2].map(n=>site('r'+n,'pub',districts[0]));assert.equal(G.cityGoalEvaluation(s,0,'C15').complete,false);
});
test('bot plans actual distinct districts, no redundant covered district, rejects insufficient projects/closed districts',()=>{
 for(const [id,landmark,districts,type,project] of cases){
  const s=fixture(id),p=G.currentDeclarer(s);s.round=1;s.players[p].capital=60;s.players[p].debugIncomeAdjustment=2;s.players[p].portfolio=type==='Жилое'?['tenement','cottages']:['pub','shops'];s.market=[];
  s.constructions=[site('existing',project,districts[0],p)];
  const before=JSON.stringify(s),plan=regionalGoalPlan(s,p,id,{allowMarket:true});assert.ok(plan&&plan.score>0,id+': '+JSON.stringify(plan));assert.equal(plan.steps.length,2);assert.equal(new Set(plan.steps.map(t=>t.district)).size,2);assert.ok(plan.steps.every(t=>districts.includes(t.district)&&t.district!==districts[0]&&G.projectTypes(t.id).includes(type)));assert.equal(JSON.stringify(s),before);
  const r=stepBot(s,{controlled:[p],rng:seeded(10)});assert.equal(r.method,'claimCityGoal',id);assert.ok(r.ok);
  const t=fixture(id),q=G.currentDeclarer(t);t.players[q].portfolio=[project,project];t.market=[];for(const d of districts)t.districts[d].sites=0;assert.equal(regionalGoalPlan(t,q,id,{allowMarket:true}),null);
 }
});
