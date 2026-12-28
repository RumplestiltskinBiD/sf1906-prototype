import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=activation33';
import {initialBotGame,seeded,stepBot} from './bot.mjs';
import {regionalGoalPlan} from './bot-regional-planner.mjs';
import {GOAL_CARD_PRESENTATION as faces} from './goal-card-view.js';
const id='C18',districts=['marina','northbeach','chinatown'];
const site=(id,projectId,districtId,playerId=0,status='complete')=>({id,playerId,projectId,districtId,status,materialsDelivered:[...G.projectById(projectId).materials],completedRound:1});
function fixture(){const s=initialBotGame(seeded(5));s.players.forEach(p=>{p.capital=60;p.prestige=10;p.goals=[];p.goalTakenRound=null});s.phase='declare';s.round=2;s.goalSessionClaims=[];s.goalMarket=[{id,uid:'north-1'},null,null,null,null];s.constructions=[];return s}
test('C18 exactly one own finished building in each northern district, any category, normal claim/report and failure',()=>{
 const spec=G.districtGoalSpec(id),g=G.cityGoalById(id);
 assert.deepEqual(G.districtGoalEligibleDistricts(spec),districts);assert.equal(G.cityGoalTarget(id),3);assert.ok(districts.every(d=>G.districtById(d).buildable));assert.ok(G.districtNeighbors('marina').includes('northbeach'));assert.ok(G.districtNeighbors('northbeach').includes('chinatown'));
 assert.deepEqual(faces[id].ids,districts);assert.equal(faces[id].stat,'3/3');assert.equal(faces[id].types,undefined);assert.equal(faces[id].landmarkId,undefined);assert.deepEqual(g.reward,{capital:10,prestige:8,influence:0});assert.equal(g.failPrestige,4);
 const s=fixture(),p=G.currentDeclarer(s),q=s.players.find(x=>x.id!==p).id;
 s.constructions=[site('a','pub','marina',p),site('b','tenement','marina',p),site('rival','pub','northbeach',q),site('unfinished','tenement','chinatown',p,'under-construction'),site('remote','pub','financial',p)];
 assert.equal(G.cityGoalProgress(s,p,id),1);assert.equal(G.cityGoalEvaluation(s,p,id).complete,false);
 s.constructions.push(site('c','std_fire','northbeach',p));assert.equal(G.cityGoalProgress(s,p,id),2);assert.equal(G.cityGoalEvaluation(s,p,id).complete,false);
 s.constructions.push(site('d','insurance','chinatown',p));assert.equal(G.cityGoalProgress(s,p,id),3);assert.deepEqual(G.cityGoalEvaluation(s,p,id).constructionIds,['a','c','d']);
 const cash=s.players[p].capital,before=s.players[p].prestige;assert.ok(G.claimCityGoal(s,0).ok);assert.equal(G.reportCompletedCityGoals(s).length,0);s.round++;
 assert.equal(G.reportCompletedCityGoals(s).length,1);assert.equal(s.players[p].capital,cash+10);assert.equal(s.players[p].prestige,before+8);assert.equal(G.reportCompletedCityGoals(s).length,0);
 const t=fixture(),pid=G.currentDeclarer(t);assert.ok(G.claimCityGoal(t,0).ok);t.round=6;assert.equal(G.failIncompleteCityGoals(t)[0].prestige,-4);assert.equal(t.players[pid].prestige,6);
});
test('C18 bot plans only remaining distinct districts and rejects blocked requirement',()=>{
 const s=fixture(),p=G.currentDeclarer(s);s.round=1;s.players[p].capital=60;s.players[p].debugIncomeAdjustment=2;s.players[p].portfolio=['tenement','pub'];s.market=[];
 s.constructions=[site('existing','coastal_resort','marina',p)];
 const before=JSON.stringify(s),plan=regionalGoalPlan(s,p,id,{allowMarket:true});assert.ok(plan&&plan.score>0,JSON.stringify(plan));assert.equal(plan.steps.length,2);assert.deepEqual(new Set(plan.steps.map(t=>t.district)),new Set(['northbeach','chinatown']));assert.equal(JSON.stringify(s),before);
 const r=stepBot(s,{controlled:[p],rng:seeded(10)});assert.equal(r.method,'claimCityGoal');assert.ok(r.ok);
 const t=fixture(),q=G.currentDeclarer(t);t.players[q].portfolio=['tenement','pub','insurance'];t.market=[];t.districts.chinatown.sites=0;assert.equal(regionalGoalPlan(t,q,id,{allowMarket:true}),null);
});
