import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js';
import {initialBotGame,seeded} from './bot.mjs';
import {newspaperMainCandidates} from './bot-strategy.mjs';
import {newsCard,SERVICE_OPERATION_OWNER_INFLUENCE as OWNER_STEPS} from './newspaper-cards.js';

const scenarios=[
 ['F02','completeF02Operation','std_fire','firehouse','fire',2],
 ['F02','completeF02Operation','std_police','police','manhunt',2],
 ['C01','completeC01Raid','std_police','police',null,2],
 ['H01','completeH01Expedition','std_clinic','clinic',null,2],
 ['H02','completeH02Expedition','std_clinic','clinic',null,3]
];
function fixture(issue){
 const s=initialBotGame(seeded(5));
 Object.assign(s,{phase:'development',view:'city',developmentPlayer:0,developmentComplete:false,activationMainActionUsed:false,newsCurrentIds:[issue],round:3,newsLastResolvedRound:2,projectMarketRefreshedRound:3,constructions:[],newsF02Incident:null,newsH01Incident:null,newsH02Incident:null,newsC01Incident:null,developmentSlotsUsed:[0,0,0]});
 s.players.forEach((p,i)=>{p.capital=20;p.prestige=0;p.influence=[2,3,4][i];p.workers.forEach(w=>{w.districtId='civic';w.used=false;w.jailed=false});});
 s.yearTurnOrder=[2,1,0];s.activeWorkerId=s.players[0].workers[0].id;
 for(const p of ['pendingBakeryRewards','pendingReinforcements','pendingPressCampaigns','pendingSailorRecruitments','pendingWorkforceLinks','pendingBreadProduction'])s[p]=[];
 G.ensureNewspaper(s,{rng:()=>.4});
 return s;
}
function site(id,projectId,playerId,status='complete'){
 return {id,playerId,projectId,districtId:'civic',status,materialsDelivered:status==='complete'?[...G.projectById(projectId).materials]:[],completedRound:status==='complete'?1:null};
}
for(const [issue,method,std,market,kind,vp] of scenarios){
 const args=id=>[0,...(kind?[kind]:[]),id];
 for(const type of [std,market])for(const owner of [0,1])test(issue+' '+type+' owner '+owner+' actual award once',()=>{
  const s=fixture(issue);
  assert.equal(newsCard(issue).designV2.foreignServiceOwnerInfluence,OWNER_STEPS);
  s.constructions=[site('S',type,owner)];
  const expected=structuredClone(s);
  G.moveInfluence(expected,0,1);
  if(owner!==0)G.moveInfluence(expected,owner,OWNER_STEPS);
  const oldOrder=[...s.yearTurnOrder],oldWorkers=s.players[0].workersLeft;
  const r=G[method](s,...args('S'));assert.ok(r.ok,JSON.stringify(r));
  const op=r.operation??r.operationRecord;
  assert.equal(op.ownerInfluenceSteps,owner===0?0:1);
  assert.deepEqual(s.players.map(p=>p.influence),expected.players.map(p=>p.influence));
  assert.deepEqual(s.players.map(p=>p.prestige),[vp,0,0]);
  assert.equal(s.players[0].workersLeft,oldWorkers-1);
  assert.equal(s.players[0].capital,20-op.cost);
  assert.equal(s.players[1].capital,20+(issue==='F02'&&owner===1?1:0));
  assert.deepEqual(s.yearTurnOrder,oldOrder);
  const copy=JSON.parse(JSON.stringify(s)),before=JSON.stringify(copy);
  assert.equal(G[method](copy,...args('S')).ok,false);
  assert.equal(JSON.stringify(copy),before);
  // A loaded already-resolved legacy operation had no owner bonus. No
  // retroactive award is inferred from old source/owner IDs.
  const rec=issue==='F02'?copy.newsF02Incident.actions[0]:copy['news'+issue+'Incident'].operation;
  delete rec.ownerInfluenceSteps;
  const prev=copy.players.map(p=>p.influence);
  G.ensureNewspaper(copy,{rng:()=>.4});
  assert.deepEqual(copy.players.map(p=>p.influence),prev);
 });
 test(issue+' '+(kind||method)+' invalid or unfinished service pays nobody',()=>{
  const s=fixture(issue);s.constructions=[site('S',std,1,'under-construction')];
  const before=JSON.stringify(s);
  assert.equal(G[method](s,...args('S')).ok,false);
  assert.equal(JSON.stringify(s),before);
 });
 test(issue+' '+(kind||method)+' bot considers reward to rival',()=>{
  const s=fixture(issue);s.constructions=[site('mine',std,0),site('rival',std,1)];
  const before=JSON.stringify(s),c=newspaperMainCandidates(s,0).filter(x=>x.method===method&&(!kind||x.args[1]===kind));
  assert.equal(c.length,2);
  assert.ok(c.find(x=>x.args.at(-1)==='mine').score>c.find(x=>x.args.at(-1)==='rival').score,JSON.stringify(c));
  assert.equal(JSON.stringify(s),before);
 });
}
for(const playerCount of [4,5])test('H02 foreign owner in '+playerCount+'-player simulation',()=>{
 const s=initialBotGame(seeded(5),{playerCount});
 Object.assign(s,{phase:'development',view:'city',round:3,developmentPlayer:0,developmentComplete:false,activationMainActionUsed:false,developmentSlotsUsed:Array(playerCount).fill(0),newsCurrentIds:['H02'],newsLastResolvedRound:2,newsH02Incident:G.createH02Incident(3,()=>.4)});
 s.players.forEach((p,i)=>{p.capital=20;p.prestige=0;p.influence=2+i;p.workers.forEach(w=>{w.districtId='civic';w.used=false;w.jailed=false});});
 s.activeWorkerId=s.players[0].workers[0].id;s.constructions=[site('S','std_clinic',playerCount-1)];
 const expected=structuredClone(s);G.moveInfluence(expected,0,1);G.moveInfluence(expected,playerCount-1,1);
 const r=G.completeH02Expedition(s,0,'S');assert.ok(r.ok,JSON.stringify(r));
 assert.equal(r.operation.ownerInfluenceSteps,1);assert.deepEqual(s.players.map(p=>p.influence),expected.players.map(p=>p.influence));
});
