import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=activation33';
import {initialBotGame,seeded,stepBot} from './bot.mjs';
import {regionalGoalPlan} from './bot-regional-planner.mjs';
const id=G.CAPITAL_GOAL_ID;
function fixture(){const s=initialBotGame(seeded(5));s.players.forEach(p=>{p.capital=30;p.prestige=10;p.goals=[];p.goalTakenRound=null});s.phase='declare';s.round=2;s.goalSessionClaims=[];s.goalMarket=[{id,uid:'capital-1'},null,null,null,null];s.constructions=[];return s}
const site=(id,projectId,districtId,playerId=0,status='complete')=>({id,playerId,projectId,districtId,status,materialsDelivered:[...G.projectById(projectId).materials],completedRound:1});
test('C07 uses each canonical recipe, only own completed buildings; same district and project allowed',()=>{
 const goal=G.cityGoalById(id);assert.equal(goal.name,'Капитальная застройка');assert.equal(G.cityGoalTarget(id),2);
 assert.deepEqual(goal.reward,{capital:10,prestige:8,influence:0});assert.equal(goal.failPrestige,4);
 assert.deepEqual(G.PROJECTS.filter(p=>G.isCapitalGoalProject(p.id)).map(p=>p.id).sort(),['brickapartments','distillery','factory','press_tower','skyscraper']);
 const s=fixture();s.constructions=[site('A','brickapartments','financial'),site('B','coastal_resort','marina'),site('C','skyscraper','financial',1),site('D','factory','mission',0,'under-construction')];
 // Stored materials or an oversized delivered-array cannot make a smaller recipe eligible.
 s.constructions[1].materialsDelivered.push('Steel','Steel');assert.equal(G.cityGoalProgress(s,0,id),1);assert.equal(G.cityGoalEvaluation(s,0,id).complete,false);
 s.constructions.push(site('E','brickapartments','financial'));assert.deepEqual(G.cityGoalEvaluation(s,0,id),{complete:true,constructionIds:['A','E'],progress:2});
 s.constructions[4]=site('E','skyscraper','soma');assert.equal(G.cityGoalEvaluation(s,0,id).complete,true);
 s.constructions[4]=site('E','distillery','soma');assert.equal(G.cityGoalEvaluation(s,0,id).complete,true);
});
test('ordinary goal pool and existing-building claim, next-year reward, duplicate report and failed promise',()=>{
 const pool=G.createCityGoalPool({rng:seeded(71)});assert.equal(pool.market.length,5);assert.equal([...pool.market,...pool.deck].filter(c=>c.id===id).length,G.CITY_GOAL_COPIES);
 const s=fixture(),p=G.currentDeclarer(s);s.constructions=[site('A','factory','mission',p),site('B','press_tower','financial',p)];
 assert.ok(G.claimCityGoal(s,0).ok);const cash=s.players[p].capital,vp=s.players[p].prestige;
 assert.equal(G.reportCompletedCityGoals(s).length,0);s.round++;
 assert.equal(G.reportCompletedCityGoals(s).length,1);assert.equal(s.players[p].capital,cash+10);assert.equal(s.players[p].prestige,vp+8);assert.equal(G.reportCompletedCityGoals(s).length,0);
 const t=fixture(),q=G.currentDeclarer(t);assert.ok(G.claimCityGoal(t,0).ok);t.round=6;const before=t.players[q].prestige;assert.equal(G.failIncompleteCityGoals(t)[0].prestige,-4);assert.equal(t.players[q].prestige,before-4);assert.equal(G.failIncompleteCityGoals(t).length,0);
});
test('bot plans with actual big cards and construction budget; excludes small projects and hidden cards',()=>{
 const s=fixture(),p=G.currentDeclarer(s);s.players[p].portfolio=['brickapartments','factory'];s.players[p].capital=35;s.players[p].debugIncomeAdjustment=2;s.market=[];
 const before=JSON.stringify(s),plan=regionalGoalPlan(s,p,id,{allowMarket:true});
 assert.ok(plan&&plan.score>0);assert.equal(plan.steps.length,2);assert.ok(plan.steps.every(t=>G.isCapitalGoalProject(t.id)&&t.materials>=5));assert.ok(plan.actions>=4);assert.equal(JSON.stringify(s),before);
 const r=stepBot(s,{controlled:[p],rng:seeded(9)});assert.equal(r.method,'claimCityGoal');assert.ok(r.ok);
 const t=fixture(),q=G.currentDeclarer(t);t.players[q].portfolio=['coastal_resort','tenement'];t.market=[];assert.equal(regionalGoalPlan(t,q,id,{allowMarket:true}),null);
 t.players[q].portfolio=['brickapartments','factory'];t.round=6;t.players[q].capital=1;assert.equal(regionalGoalPlan(t,q,id,{allowMarket:true}),null);
});
