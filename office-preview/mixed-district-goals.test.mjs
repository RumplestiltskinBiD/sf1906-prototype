import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=activation33';
import {initialBotGame,seeded,stepBot} from './bot.mjs';
import {regionalGoalPlan} from './bot-regional-planner.mjs';
import {GOAL_CARD_PRESENTATION as faces} from './goal-card-view.js';
const cases=[
 ['C16','bernal',['Жилое','Общественное'],'tenement','std_fire','polytechnic_campus'],
 ['C17','civic',['Бизнес','Общественное'],'insurance','std_fire','coastal_resort']
];
const site=(id,projectId,districtId,playerId=0,status='complete')=>({id,playerId,projectId,districtId,status,materialsDelivered:[...G.projectById(projectId).materials],completedRound:1});
function fixture(id){const s=initialBotGame(seeded(5));s.players.forEach(p=>{p.capital=60;p.prestige=10;p.goals=[];p.goalTakenRound=null});s.phase='declare';s.round=2;s.goalSessionClaims=[];s.goalMarket=[{id,uid:'combined-1'},null,null,null,null];s.constructions=[];return s}
for(const [id,d,types,a,b,mixed] of cases){
 test(id+' two distinct matching buildings in exact district, no double count of dual category',()=>{
  const spec=G.districtGoalSpec(id),g=G.cityGoalById(id);assert.equal(spec.districtId,d);assert.equal(G.cityGoalTarget(id),2);assert.deepEqual(spec.requiredTypes,types);assert.deepEqual(faces[id].types,types);assert.deepEqual(faces[id].ids,[d]);assert.deepEqual(g.reward,{capital:6,prestige:5,influence:0});assert.equal(g.failPrestige,3);assert.ok(types.every(t=>G.projectTypes(mixed).includes(t)));
  const s=fixture(id),p=G.currentDeclarer(s),q=s.players.find(x=>x.id!==p).id;
  s.constructions=[site('mixed',mixed,d,p),site('rival',b,d,q),site('remote',a,'financial',p),site('unfinished',b,d,p,'under-construction')];
  assert.equal(G.cityGoalProgress(s,p,id),1);assert.equal(G.cityGoalEvaluation(s,p,id).complete,false);
  // A dual-category building can fill either category, but never both.
  for(const [x,y] of [[a,b],[mixed,a],[mixed,b],[mixed,mixed]]){s.constructions=[site('x',x,d,p),site('y',y,d,p)];assert.equal(G.cityGoalProgress(s,p,id),2);assert.deepEqual(G.cityGoalEvaluation(s,p,id).constructionIds,['x','y']);}
  s.constructions=[site('x',a,d,p),site('y',a,d,p)];assert.equal(G.cityGoalProgress(s,p,id),1);assert.equal(G.cityGoalEvaluation(s,p,id).complete,false);
  s.constructions=[site('x',b,d,p),site('y',a,d,p)];assert.ok(G.claimCityGoal(s,0).ok);const cash=s.players[p].capital,before=s.players[p].prestige;
  assert.equal(G.reportCompletedCityGoals(s).length,0);s.round++;assert.equal(G.reportCompletedCityGoals(s).length,1);assert.equal(s.players[p].capital,cash+6);assert.equal(s.players[p].prestige,before+5);assert.equal(G.reportCompletedCityGoals(s).length,0);
  const t=fixture(id),pid=G.currentDeclarer(t);assert.ok(G.claimCityGoal(t,0).ok);t.round=6;assert.equal(G.failIncompleteCityGoals(t)[0].prestige,-3);assert.equal(t.players[pid].prestige,7);
 });
}
test('bot plans complementary categories and real sites, a single dual-category hand cannot fulfill alone',()=>{
 for(const [id,d,types,a,b,mixed] of cases){
  const s=fixture(id),p=G.currentDeclarer(s);s.round=1;s.players[p].capital=60;s.players[p].debugIncomeAdjustment=2;s.players[p].portfolio=[a];s.market=[];
  const before=JSON.stringify(s),plan=regionalGoalPlan(s,p,id,{allowMarket:true});assert.ok(plan&&plan.score>0,id+': '+JSON.stringify(plan));assert.equal(plan.steps.length,2);assert.ok(plan.steps.every(t=>t.district===d));assert.equal(JSON.stringify(s),before);
  const probe={...s,constructions:plan.steps.map((t,i)=>site('plan'+i,t.id,t.district,p))};assert.ok(G.cityGoalEvaluation(probe,p,id).complete);
  const r=stepBot(s,{controlled:[p],rng:seeded(10)});assert.equal(r.method,'claimCityGoal',id);assert.ok(r.ok);
  const t=fixture(id),q=G.currentDeclarer(t);t.players[q].portfolio=[mixed];t.market=[];t.districts[d].sites=1;assert.equal(regionalGoalPlan(t,q,id,{allowMarket:true}),null);
 }
});
