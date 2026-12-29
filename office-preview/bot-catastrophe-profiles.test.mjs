import test from 'node:test';
import assert from 'node:assert/strict';
import {begin,run,DISTRICT_IDS,eastToWest} from '../catastrophe-core.js';
import {runCatastropheProfile,catastropheProfile,catastropheInput,simulateCatastropheScenario,createCatastrophePlanner} from './bot-catastrophe.mjs';
import {initialBotGame,seeded} from './bot.mjs';
const input=()=>Object.fromEntries(DISTRICT_IDS.map(id=>[id,{z:0,p:0,firehouse:false,fireProtection:0}]));
test('default profile matches previous cascade exactly, A/B guaranteed one occupied initial fire with no input mutation',()=>{
 const i=input();i.missionbay.z=2;i.marina.z=3;i.financial.z=2;
 assert.deepEqual(runCatastropheProfile(i,['missionbay','financial'],'current'),run(begin(i,catastropheProfile('current').config)));
 const before=JSON.stringify(i);
 for(const id of ['A','B']){
  const s=runCatastropheProfile(i,['missionbay','financial'],id);
  assert.equal(s.guaranteedSource,['missionbay','financial'].sort(eastToWest)[0]);
  assert.ok(s.nodes[s.guaranteedSource].burning);assert.ok(s.done);
  assert.equal(s.config.ignition,5);assert.equal(s.config.spread,1);
 }
 assert.equal(JSON.stringify(i),before);
});
test('ties use effective P after quake/protection; existing natural fire never duplicated',()=>{
 const i=input();i.missionbay={z:2,p:3,firehouse:true,fireProtection:2};i.financial={z:2,p:2,firehouse:false};
 assert.equal(runCatastropheProfile(i,['missionbay','financial'],'A').guaranteedSource,'financial');
 i.missionbay={z:4,p:9,firehouse:true,fireProtection:1};
 const s=runCatastropheProfile(i,['missionbay','financial'],'A');assert.equal(s.guaranteedSource,'missionbay');
 assert.equal(s.starts.filter(x=>x==='missionbay').length,1);assert.equal(s.events.filter(x=>x.source==='missionbay').length,1);
});
test('candidate B collapses U3 but A damages U3; planner uses exactly its selected profile and retains it after cloning',()=>{
 const s=initialBotGame(seeded(4));s.round=6;s.constructions=[{id:'W',projectId:'std_warehouse',playerId:0,districtId:'missionbay',status:'complete'}];
 for(const d of DISTRICT_IDS){s.districts[d].earthquakeRisk=0;s.districts[d].fireRisk=0;}
 s.districts.missionbay.earthquakeRisk=4;s.districts.outerrichmond.earthquakeRisk=2;
 const a=createCatastrophePlanner(s,0,'A'),b=createCatastrophePlanner(s,0,'B');
 assert.equal(a.project('hall_of_justice','outerrichmond').quake,'damaged');assert.equal(b.project('hall_of_justice','outerrichmond').quake,'destroyed');
 assert.equal(b.forState(structuredClone(s)).profile,'B');
 assert.equal(simulateCatastropheScenario(s,'A').config.collapse,4);assert.equal(simulateCatastropheScenario(s,'B').config.collapse,3);
});
test('external-only loss uncertainty is available for early planning, same final fire results; no extra marker for empty city',()=>{
 const i=input();i.missionbay.z=2;
 const a=runCatastropheProfile(i,['missionbay'],'A',{trackNatural:true}),b=runCatastropheProfile(i,['missionbay'],'A');
 assert.equal(a.nodes.missionbay.externalOnly,true);assert.equal(a.nodes.missionbay.burning,b.nodes.missionbay.burning);
 assert.equal(runCatastropheProfile(input(),[],'B').guaranteedSource,null);
 assert.throws(()=>catastropheProfile('bad'));
});
test('minimum B: no extra artificial ignition when an occupied district catches fire naturally',()=>{
 const i=input();i.financial.z=2;i.missionbay.z=2;i.soma.p=5;
 // Max U elsewhere, but natural occupied source meets the guarantee.
 const occupied=['missionbay','soma','financial'];
 const s=runCatastropheProfile(i,occupied,'B-min'),natural=run(begin(i,catastropheProfile('B').config));
 assert.equal(s.guaranteedSource,null);assert.deepEqual(s.naturalOccupiedStarts,['soma']);
 assert.deepEqual(s.nodes,natural.nodes);assert.deepEqual(s.events,natural.events);
});
test('minimum B: one artificial ignition in max-U occupied district only when none occur naturally',()=>{
 const i=input();i.financial.z=1;i.missionbay.z=2;i.potrero.p=5;
 const s=runCatastropheProfile(i,['missionbay','financial'],'B-min');
 assert.equal(s.guaranteedSource,'missionbay');assert.equal(s.nodes.missionbay.origin,'external-ignition');assert.ok(s.nodes.missionbay.burning);
 assert.deepEqual(s.naturalOccupiedStarts,[]);assert.ok(s.nodes.potrero.burning);
 const p=runCatastropheProfile(i,['missionbay','financial','potrero'],'B-min');
 assert.equal(p.guaranteedSource,null);assert.deepEqual(p.naturalOccupiedStarts,['potrero']);
});
