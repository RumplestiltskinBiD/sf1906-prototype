import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=research23';
import {initialBotGame,seeded,stepBot} from './bot.mjs';
import {regionalGoalPlan} from './bot-regional-planner.mjs';
import {GOAL_CARD_PRESENTATION as faces} from './goal-card-view.js';
const cases=[
 ['C08','western',3,null,8,7,4],
 ['C09','outerrichmond',3,null,12,9,4],
 ['C10','sunset',3,null,10,8,4],
 ['C11','haight',2,'Промышленное',8,6,4],
 ['C12','northbeach',2,'Торговое',6,5,3],
 ['C13','potrero',2,'Промышленное',6,5,3]
];
const site=(id,projectId,districtId,playerId=0,status='complete')=>({id,playerId,projectId,districtId,status,materialsDelivered:[...G.projectById(projectId).materials],completedRound:1});
function fixture(id){const s=initialBotGame(seeded(5));s.players.forEach(p=>{p.capital=40;p.prestige=10;p.goals=[];p.goalTakenRound=null});s.phase='declare';s.round=2;s.goalSessionClaims=[];s.goalMarket=[{id,uid:'district-1'},null,null,null,null];s.constructions=[];return s}
for(const [id,d,count,type,money,vp,penalty] of cases){
 test(id+' district, ownership, category, progress and payment',()=>{
  const g=G.cityGoalById(id),spec=G.districtGoalSpec(id);assert.equal(spec.districtId,d);assert.equal(G.cityGoalTarget(id),count);assert.equal(spec.type,type);assert.deepEqual(g.reward,{capital:money,prestige:vp,influence:0});assert.equal(g.failPrestige,penalty);
  assert.deepEqual(faces[id].ids,[d]);assert.equal(Number(faces[id].stat),count);assert.deepEqual(faces[id].types,type?[type]:undefined);
  const s=fixture(id),p=G.currentDeclarer(s),q=s.players.find(x=>x.id!==p).id;
  // Same project type may count twice; mixed-category projects count once.
  const project=type==='Промышленное'?'brewery':type==='Торговое'?'fishery':'tenement';
  const wrong=d==='soma'?'mission':'soma';
  s.constructions=[site('wrong-district',project,wrong,p),site('rival',project,d,q),site('unfinished',project,d,p,'under-construction')];
  if(type)s.constructions.push(site('wrong-category','tenement',d,p));
  for(let i=0;i<count-1;i++)s.constructions.push(site('valid'+i,project,d,p));
  assert.equal(G.cityGoalProgress(s,p,id),count-1);assert.equal(G.cityGoalEvaluation(s,p,id).complete,false);
  s.constructions.push(site('last',project,d,p));assert.equal(G.cityGoalProgress(s,p,id),count);assert.ok(G.cityGoalEvaluation(s,p,id).complete);
  const cash=s.players[p].capital,before=s.players[p].prestige;
  assert.ok(G.claimCityGoal(s,0).ok);assert.equal(G.reportCompletedCityGoals(s).length,0);s.round++;
  assert.equal(G.reportCompletedCityGoals(s).length,1);assert.equal(s.players[p].capital,cash+money);assert.equal(s.players[p].prestige,before+vp);assert.equal(G.reportCompletedCityGoals(s).length,0);
  const t=fixture(id),pid=G.currentDeclarer(t);assert.ok(G.claimCityGoal(t,0).ok);t.round=6;assert.equal(G.failIncompleteCityGoals(t)[0].prestige,-penalty);assert.equal(t.players[pid].prestige,10-penalty);
 });
}
test('18 unique goal types, same three-copy temporary test convention, five distinct market cards',()=>{
 assert.equal(G.CITY_GOALS.length,18);
 for(let seed=1;seed<=10;seed++){const pool=G.createCityGoalPool({rng:seeded(seed*100003)});assert.equal(pool.market.length,5);assert.equal(new Set(pool.market.map(g=>g.id)).size,5);const all=[...pool.market,...pool.deck];assert.equal(all.length,18*G.CITY_GOAL_COPIES);for(const g of G.CITY_GOALS)assert.equal(all.filter(c=>c.id===g.id).length,G.CITY_GOAL_COPIES);}
});
test('bot plans actual district and category, rejects wrong type, closed sites and impossible late game',()=>{
 for(const [id,d,count,type] of cases){
  const s=fixture(id),p=G.currentDeclarer(s);const project=type==='Промышленное'?'brewery':type==='Торговое'?'shops':'tenement';
  s.round=1;s.players[p].capital=60;s.players[p].debugIncomeAdjustment=2;s.players[p].portfolio=Array(count).fill(project);s.market=[];
  const before=JSON.stringify(s),plan=regionalGoalPlan(s,p,id,{allowMarket:true});
  assert.ok(plan&&plan.score>0,id+': '+JSON.stringify(plan));assert.equal(plan.steps.length,count);assert.ok(plan.steps.every(t=>t.district===d&&(!type||G.projectTypes(t.id).includes(type))));assert.equal(JSON.stringify(s),before);
  // One visible promise, no secret cards or free constructions.
  const r=stepBot(s,{controlled:[p],rng:seeded(10)});assert.equal(r.method,'claimCityGoal',id);assert.ok(r.ok);
  const t=fixture(id),q=G.currentDeclarer(t);t.districts[d].sites=0;t.players[q].portfolio=Array(count).fill(project);t.market=[];assert.equal(regionalGoalPlan(t,q,id,{allowMarket:true}),null);
  if(type){const wrong=fixture(id),a=G.currentDeclarer(wrong);wrong.players[a].portfolio=['tenement','tenement'];wrong.market=[];assert.equal(regionalGoalPlan(wrong,a,id,{allowMarket:true}),null);}
 }
});
