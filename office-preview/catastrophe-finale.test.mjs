import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js';
import {initialBotGame,seeded} from './bot.mjs';
import {settleCatastropheFinale} from './catastrophe-finale.mjs';
import {catastropheInput,simulateCatastropheScenario} from './bot-catastrophe.mjs';
import {beginCatastropheProfile,runCatastropheProfile,OFFICE_CATASTROPHE_PROFILE} from './bot-catastrophe-profiles.mjs';
import {run} from '../catastrophe-core.js';
function fixture(){
 const s=initialBotGame(seeded(5));s.players.forEach(p=>p.prestige=10);s.log=[];s.constructions=[];
 const add=(id,projectId,playerId,districtId,extras={})=>s.constructions.push({id,projectId,playerId,districtId,status:'complete',materialsDelivered:[...G.projectById(projectId).materials],...extras});
 add('W','warehouse',0,'soma',{warehouseInventory:['Lumber','Masonry','Steel']});
 add('T','luxury',0,'mission',{propertyTitleRegistered:true});
 add('F','fishery',1,'mission',{fishStock:2,contrabandStock:1});
 add('O','orphanage',2,'northbeach');
 add('S','std_warehouse',1,'northbeach',{warehouseInventory:['Lumber']});
 for(const d of G.DISTRICTS)if(d.buildable){s.districts[d.id].earthquakeRisk=0;s.districts[d.id].fireRisk=0}
 s.districts.mission.earthquakeRisk=3;
 s.districts.northbeach.earthquakeRisk=2;
 s.phase='finished';s.finished=true;s.round=6;return s;
}
test('not before phase I settlement; no changes or score in a live year',()=>{
 const s=fixture();s.finished=false;s.phase='development';const before=JSON.stringify(s);assert.equal(settleCatastropheFinale(s),null);assert.equal(JSON.stringify(s),before);
});
test('final settlement exact B-min profile, real stock/deed/special VP and no double score after reload',()=>{
 const s=fixture(),expected=simulateCatastropheScenario(s,'B-min'),risks=structuredClone(s.districts);
 const r=settleCatastropheFinale(s);assert.deepEqual(r.simulation,expected);assert.deepEqual(s.districts,risks);
 assert.deepEqual(r.players.map(p=>p.finalVP),[15,12,15]);assert.deepEqual(r.winners,[0,2]);
 assert.equal(r.players[0].stockVp,3);assert.equal(r.players[0].deedVp,1);assert.equal(r.players[2].orphanageVp,4);
 assert.equal(r.simulation.guaranteedSource,null);assert.equal(r.entries.find(x=>x.constructionId==='F').stockLost,2);
 const reload=JSON.parse(JSON.stringify(s)),before=JSON.stringify(reload);assert.deepEqual(settleCatastropheFinale(reload),r);assert.equal(JSON.stringify(reload),before);
});
test('laboratory step-by-step and full B-min match for both a natural and a fallback ignition',()=>{
 for(const fallback of [false,true]){
  const s=fixture();if(fallback)s.districts.mission.earthquakeRisk=1;
  const input=catastropheInput(s),occupied=s.constructions.map(c=>c.districtId);
  const started=beginCatastropheProfile(input,occupied,OFFICE_CATASTROPHE_PROFILE);
  assert.equal(!!started.guaranteedSource,fallback);
  assert.deepEqual(run(started),runCatastropheProfile(input,occupied,OFFICE_CATASTROPHE_PROFILE));
 }
});
test('empty natural ignition creates a real loss when a developed district exists',()=>{
 const s=fixture();s.districts.mission.earthquakeRisk=0;s.districts.northbeach.earthquakeRisk=0;
 const r=settleCatastropheFinale(s);
 assert.ok(r.simulation.guaranteedSource);assert.equal(r.entries.filter(e=>!e.survived).length>0,true);
});
