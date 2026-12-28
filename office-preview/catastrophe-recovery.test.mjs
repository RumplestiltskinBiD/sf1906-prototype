import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from './catastrophe-core.js';
import * as G from './game-core.js';
import {initialBotGame,seeded} from './bot.mjs';
function fixture(){
 const s=initialBotGame(seeded(5));s.players.forEach(p=>p.prestige=10);s.log=[];s.constructions=[];
 const add=(id,projectId,playerId,districtId,extras={})=>s.constructions.push({id,projectId,playerId,districtId,status:'complete',materialsDelivered:[...G.projectById(projectId).materials],...extras});
 add('W','warehouse',0,'soma',{warehouseInventory:['Lumber','Masonry','Steel']});
 add('F','foundry',0,'soma',{industrialInventory:['Steel']});
 add('D','distillery',0,'soma',{spiritsStock:2,contrabandStock:1});
 add('CL','gambling_club',0,'soma',{goodsIntakeCount:9,contrabandStock:5}); // sold goods and nonexistent stock never qualify
 add('X','std_warehouse',1,'mission',{warehouseInventory:['Lumber','Steel']});
 add('P','fishery',1,'mission',{fishStock:2,contrabandStock:1});
 add('S','std_warehouse',1,'northbeach',{warehouseInventory:['Lumber']});
 add('U','cottages',1,'soma',{status:'under-construction',materialsDelivered:['Lumber','Masonry']});
 add('T','luxury',1,'mission',{propertyTitleRegistered:true});
 add('L','club',2,'soma',{propertyTitleRegistered:true});
 add('B','bakery',2,'soma',{bakeryInventory:[],bakeryUsedRound:s.round}); // consumed visual marker
 add('B2','bakery',2,'northbeach',{bakeryInventory:['Lumber']});
 add('N','family_farm',2,'northbeach',{farmStock:2});
 add('OLD','pub',2,'soma',{status:'redeveloped',goodsIntakeCount:2});
 const v=Object.fromEntries(C.DISTRICT_IDS.map(id=>[id,{z:0,p:0}]));v.mission.z=4;v.northbeach.z=3;
 const sim=C.run(C.begin(v,{damage:3,collapse:4,ignition:4,spread:1,damageFire:1}));
 return {s,sim,v};
}
test('only survived completed structures and real legal stock: damaged counts, lost resources and contraband do not',()=>{
 const {s,sim}=fixture();const before=JSON.stringify(s),p=C.recoveryResults(s,sim);assert.equal(JSON.stringify(s),before);
 assert.ok(p.ok);assert.deepEqual(p.players.map(x=>[x.buildingVp,x.stockVp,x.deedVp,x.totalVp]),[[4,6,0,10],[1,1,1,3],[4,3,0,7]]);
 assert.equal(p.entries.find(x=>x.constructionId==='S').quake,'damaged');assert.equal(p.entries.find(x=>x.constructionId==='S').survived,true);
 assert.equal(p.entries.find(x=>x.constructionId==='D').stockVp,2);assert.equal(p.entries.find(x=>x.constructionId==='P').stockLost,2);
 assert.equal(p.entries.find(x=>x.constructionId==='X').stockVp,0);assert.equal(p.entries.find(x=>x.constructionId==='B').stockVp,0);
 assert.ok(!p.entries.some(x=>['U','OLD'].includes(x.constructionId)));assert.equal(p.pendingVp,20);
});
test('refuse unfinished or malformed catastrophe; awards only once without altering Phase I source copy',()=>{
 const {s,sim,v}=fixture(),before=JSON.stringify(s);assert.equal(C.recoveryResults(s,C.begin(v,{damage:3,collapse:4})).reason,'simulation-incomplete');
 assert.equal(C.recoveryResults(s,{done:true,nodes:{}}).reason,'invalid-simulation');
 const copy=structuredClone(s),r=C.awardRecoveryVp(copy,sim);assert.equal(r.prestige,20);assert.deepEqual(copy.players.map(x=>x.prestige),[20,13,17]);assert.equal(JSON.stringify(s),before);
 assert.equal(C.awardRecoveryVp(copy,sim).prestige,0);assert.equal(C.recoveryResults(copy,sim).pendingVp,0);assert.equal(C.awardRegisteredPropertyTitleVp(copy,sim).prestige,0);
});
test('registered property award and recovery base point cannot double even if deed was settled first',()=>{
 const {s,sim}=fixture();assert.equal(C.awardRegisteredPropertyTitleVp(s,sim).prestige,2);
 assert.equal(C.recoveryResults(s,sim).pendingVp,18);assert.equal(C.awardRecoveryVp(s,sim).prestige,18);
 assert.deepEqual(s.players.map(p=>p.prestige),[20,13,17]);assert.equal(C.awardRegisteredPropertyTitleVp(s,sim).prestige,0);
});
