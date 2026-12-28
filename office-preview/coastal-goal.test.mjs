import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=district27';
import {initialBotGame,seeded} from './bot.mjs';
function fixture(){const s=initialBotGame(seeded(5));s.players.forEach(p=>{p.capital=30;p.prestige=10;p.goals=[];p.goalTakenRound=null});s.phase='declare';s.round=2;s.goalSessionClaims=[];s.goalMarket=[{id:G.COASTAL_GOAL_ID,uid:'coast-1'},null,null,null,null];s.constructions=[];return s}
const site=(id,districtId,playerId=0,status='complete')=>({id,playerId,projectId:'tenement',districtId,status,materialsDelivered:['Lumber','Lumber','Masonry'],completedRound:1});
const id=G.COASTAL_GOAL_ID;
test('coastal goal three distinct owned completed buildings, any 3 of 4, excludes port and inland, no duplicates',()=>{
 assert.deepEqual(G.COASTAL_GOAL_DISTRICTS,['outerrichmond','sunset','marina','financial']);assert.equal(G.cityGoalTarget(id),3);const goal=G.cityGoalById(id);assert.deepEqual(goal.reward,{capital:10,prestige:8,influence:0});assert.equal(goal.failPrestige,4);
 const s=fixture();s.constructions=[site('A','outerrichmond'),site('B','outerrichmond'),site('C','northbeach'),site('D','marina',1),site('E','financial',0,'under-construction'),site('F','innersunset')];
 assert.equal(G.cityGoalProgress(s,0,id),1);assert.equal(G.cityGoalEvaluation(s,0,id).complete,false);
 s.constructions.push(site('G','marina'),site('H','sunset'));assert.equal(G.cityGoalProgress(s,0,id),3);const ev=G.cityGoalEvaluation(s,0,id);assert.ok(ev.complete);assert.deepEqual(ev.constructionIds,['A','G','H']);
 for(const omit of G.COASTAL_GOAL_DISTRICTS){s.constructions=G.COASTAL_GOAL_DISTRICTS.filter(d=>d!==omit).map((d,i)=>site('X'+i,d));assert.ok(G.cityGoalEvaluation(s,0,id).complete,omit);}
});
test('five visible distinct goals, three copies of all current goal types, coastal card can be open or in deck; no game expansion mid-save',()=>{
 let visible=0,hidden=0;
 for(let seed=1;seed<=20;seed++){const pool=G.createCityGoalPool({rng:seeded(seed*100003)});assert.equal(pool.market.length,5);assert.equal(new Set(pool.market.map(x=>x.id)).size,5);assert.equal([...pool.market,...pool.deck].length,G.CITY_GOALS.length*G.CITY_GOAL_COPIES);for(const g of G.CITY_GOALS)assert.equal([...pool.market,...pool.deck].filter(c=>c.id===g.id).length,3);visible+=Number(pool.market.some(c=>c.id===id));hidden+=Number(!pool.market.some(c=>c.id===id));}
 assert.ok(visible&&hidden);
});
test('claim once, existing buildings count, report following year only, R06/failure uses ordinary rules',()=>{
 const s=fixture();const p=G.currentDeclarer(s);assert.notEqual(p,null);
 s.constructions=[site('A','marina',p),site('B','financial',p),site('C','sunset',p)];
 assert.ok(G.claimCityGoal(s,0).ok);assert.equal(G.claimCityGoal(s,0).ok,false);const cash=s.players[p].capital,vp=s.players[p].prestige;
 assert.equal(G.reportCompletedCityGoals(s).length,0);s.round++;
 const reports=G.reportCompletedCityGoals(s);assert.equal(reports.length,1);assert.equal(s.players[p].capital,cash+10);assert.equal(s.players[p].prestige,vp+8);assert.equal(G.reportCompletedCityGoals(s).length,0);
 const t=fixture(),q=G.currentDeclarer(t);assert.ok(G.claimCityGoal(t,0).ok);t.round=6;const before=t.players[q].prestige;const failures=G.failIncompleteCityGoals(t);assert.equal(failures[0].prestige,-4);assert.equal(t.players[q].prestige,before-4);assert.equal(G.failIncompleteCityGoals(t).length,0);
});
test('coastal goal with funded R06 advance reports net ordinary reward, no special exception',()=>{
 const s=fixture(),p=G.currentDeclarer(s);Object.assign(s.research.R06,{status:'funded',holderId:2,fundedRound:1});
 const advance=G.cityGoalAdvanceOptions(s,p);assert.ok(advance.available);const cash=s.players[p].capital,vp=s.players[p].prestige;
 s.constructions=[site('A','marina',p),site('B','financial',p),site('C','sunset',p)];
 assert.ok(G.claimCityGoal(s,0,{takeAdvance:true}).ok);assert.equal(s.players[p].capital,cash+advance.amount);s.round++;
 const reports=G.reportCompletedCityGoals(s);assert.equal(reports[0].capital,10-advance.successReduction);assert.equal(s.players[p].capital,cash+advance.amount+10-advance.successReduction);assert.equal(s.players[p].prestige,vp+8);
});
