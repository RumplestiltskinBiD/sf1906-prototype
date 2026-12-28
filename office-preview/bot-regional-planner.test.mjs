import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=departments20';
import {initialBotGame,seeded,stepBot} from './bot.mjs';
import {regionalGoalPlan,regionalInvestmentPlans,workerDistance} from './bot-regional-planner.mjs';
function fixture(){const s=initialBotGame(seeded(201));s.phase='declare';s.round=1;s.players[0].capital=20;s.players[0].debugIncomeAdjustment=2;s.players[0].portfolio=['fishery','tenement'];s.constructions=[];return s}
function virtual(s,p,steps){return {...s,constructions:[...s.constructions,...steps.filter(x=>x.kind!=='pending').map((x,i)=>({id:'test-'+i,projectId:x.id,districtId:x.district,playerId:p,status:'complete'}))]}}
test('three-district C06 can be planned from zero, uses actual distinct places, no state writes or hidden cards',()=>{
 const s=fixture(),before=JSON.stringify(s),p=regionalGoalPlan(s,0,'C06',{allowMarket:true});
 assert.ok(p&&p.score>0);assert.equal(p.steps.length,3);assert.equal(new Set(p.steps.map(x=>x.district)).size,3);
 assert.ok(p.steps.every(x=>G.COASTAL_GOAL_DISTRICTS.includes(x.district)));assert.ok(G.cityGoalEvaluation(virtual(s,0,p.steps),0,'C06').complete);
 assert.ok(p.steps.filter(x=>x.kind==='market').length<=1);assert.ok(p.cost>0&&p.actions>=3&&p.expectedRound<=6);assert.equal(JSON.stringify(s),before);
 const shuffled=structuredClone(s);shuffled.deck.reverse();assert.deepEqual(regionalGoalPlan(shuffled,0,'C06',{allowMarket:true}),p);
 const noMarket=regionalGoalPlan(s,0,'C06');assert.ok(noMarket);assert.ok(noMarket.steps.every(x=>x.kind!=='market'));assert.equal(new Set(noMarket.steps.filter(x=>x.kind==='hand').map(x=>x.key)).size,noMarket.steps.filter(x=>x.kind==='hand').length);
});
test('worker horizon is individual and legal; capped funds, occupied plots and late horizon prevent impossible promises',()=>{
 const s=fixture(),plan=regionalGoalPlan(s,0,'C06',{allowMarket:true});
 const positions=new Map(G.playerWorkers(s,0).map(w=>[w.id,{district:w.districtId,available:1}]));
 for(const step of plan.steps){
   const w=positions.get(step.workerId),distance=workerDistance(w.district,step.district);
   assert.ok(step.buildRound>=w.available+Math.max(0,distance-1));
   w.district=step.district;w.available=step.buildRound+1;
 }
 const poor=fixture();poor.round=6;poor.players[0].capital=1;assert.equal(regionalGoalPlan(poor,0,'C06'),null);
 const full=fixture();for(const id of G.COASTAL_GOAL_DISTRICTS)full.districts[id].sites=0;assert.equal(regionalGoalPlan(full,0,'C06',{allowMarket:true}),null);
 const blocked=fixture();blocked.players[0].workers.forEach(w=>w.jailed=true);assert.equal(regionalGoalPlan(blocked,0,'C06'),null);
});
test('west and Mission Bay plans preserve actual goal criteria, different cards and district capacity',()=>{
 const s=fixture();s.players[0].portfolio=['tenement','cottages','fishery'];
 const west=regionalGoalPlan(s,0,'C01');assert.ok(west);assert.ok(west.steps.every(x=>G.projectTypes(x.id).includes('Жилое')&&G.FARM_DISTRICTS.includes(x.district)));assert.equal(new Set(west.steps.map(x=>x.district)).size,2);assert.ok(G.cityGoalEvaluation(virtual(s,0,west.steps),0,'C01').complete);
 const quarter=regionalGoalPlan(s,0,'C05');assert.ok(quarter);assert.ok(quarter.steps.every(x=>x.district==='missionbay'));assert.ok(G.cityGoalEvaluation(virtual(s,0,quarter.steps),0,'C05').complete);
 const empty=fixture();empty.players[0].portfolio=[];empty.market=[];assert.equal(regionalGoalPlan(empty,0,'C05'),null); // three identical public categories cannot fulfill diversity
});
test('bot actually claims a feasible coastal goal through the ordinary City Hall action; no hidden advantage',()=>{
 const s=fixture(),p=G.currentDeclarer(s);assert.notEqual(p,null);
 s.players[p].capital=20;s.players[p].debugIncomeAdjustment=2;s.players[p].portfolio=['fishery','tenement'];s.goalMarket=[{id:'C06',uid:'coast-1'},null,null,null,null];
 const before=s.players[p].capital,r=stepBot(s,{controlled:[p],rng:seeded(10)});
 assert.equal(r.method,'claimCityGoal');assert.ok(r.ok);assert.equal(s.players[p].capital,before);assert.ok(s.players[p].goals.some(x=>x.id==='C06'&&x.status==='active'));
 const plan=regionalInvestmentPlans(s,p);assert.ok(plan.every(x=>x.moves>0&&x.cost>0));
});
