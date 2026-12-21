import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../game-core.js';
import {E62_SOURCE} from '../physical-playtest-e62-source.js';
import {PLAYTEST_LAYOUT} from '../physical-playtest-layout.js';
import {PLOTS,plotByOrdinal,districtPolygon,pointInPolygon,polygonEdgeDistance,DIGITAL_TILE_DIAMETER,MAP_UNITS_PER_MM,PLAYTEST_NODE_POS,PLAYTEST_DISTRICT_POS} from '../physical-playtest-map.js';
import {choosePlot,ensurePlotAssignments,plotAssignments} from '../physical-plot-state.js';

test('E6.2 source keeps exact vertex registry and canonical 47 district links; temporary capacity remains 90',()=>{
 assert.deepEqual(E62_SOURCE.boardMm,[900,600]);
 assert.equal(E62_SOURCE.vertices.length,709);
 assert.equal(E62_SOURCE.districts.length,21);
 assert.equal(E62_SOURCE.districts.reduce((n,d)=>n+d.adjacent.length,0),94);
 assert.equal(E62_SOURCE.objects.filter(x=>x.type===0).length,70);
 assert.equal(PLAYTEST_LAYOUT.productionDiameterMm,50);
 assert.equal(PLAYTEST_LAYOUT.productionReserveMm,55);
 assert.equal(PLAYTEST_LAYOUT.displayDiameterMm,18);
 assert.equal(PLOTS.length,90);assert.equal(new Set(PLOTS.map(s=>s.id)).size,90);
 for(const d of G.DISTRICTS){
  const source=E62_SOURCE.districts.find(x=>x.id===d.id);
  assert.deepEqual([...source.adjacent].sort(),G.districtNeighbors(d.id).sort(),d.id);
  const slots=PLOTS.filter(x=>x.districtId===d.id);
  assert.equal(slots.length,d.sites,d.id);
  assert.ok(pointInPolygon(PLAYTEST_DISTRICT_POS[d.id],districtPolygon(d.id)),d.id);
  assert.deepEqual(slots.map(x=>x.ordinal),Array.from({length:d.sites},(_,i)=>i+1));
 }
 assert.deepEqual(Object.keys(PLAYTEST_NODE_POS).sort(),[...G.LOGISTICS_NODES,...G.NEUTRAL_MATERIAL_SUPPLIERS].map(x=>x.id).sort());
});
test('all digital hexes lie inside their district, with no overlapping conservative circular footprints',()=>{
 const r=DIGITAL_TILE_DIAMETER/2;
 for(const [i,s] of PLOTS.entries()){
  const p=districtPolygon(s.districtId);
  assert.ok(pointInPolygon([s.x,s.y],p),s.id);
  assert.ok(polygonEdgeDistance([s.x,s.y],p)>=r+.99*MAP_UNITS_PER_MM,s.id);
  assert.ok(s.vertices.every(v=>pointInPolygon([v.x,v.y],p)),s.id);
  for(const other of PLOTS.slice(0,i)){
   assert.ok(Math.hypot(s.x-other.x,s.y-other.y)>=2*r-1e-6,s.id+' / '+other.id);
  }
  assert.equal(plotByOrdinal(s.districtId,s.ordinal),s);
 }
});
function state(districtId='civic'){
 const s=G.createInitialState({rng:()=>.1,boundedDistrictRisks:true});
 s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;
 s.developmentSlotsUsed=[0,0,0];s.activationMainActionUsed=false;
 s.newsCurrentIds=['H03'];s.newsF04Notices=null;s.newsE01Contracts=null;
 s.players.forEach(p=>{p.capital=100;p.portfolio=[];p.workersLeft=3;
  p.workers.forEach(w=>{w.used=false;w.jailed=false;w.districtId=districtId;});});
 s.activeWorkerId=s.players[0].workers[0].id;
 return s;
}
function built(id,districtId='civic',projectId='tenement',extra={}){
 return {id,districtId,projectId,playerId:0,status:'complete',startedRound:1,completedRound:1,
  materialsDelivered:[...G.projectById(projectId).materials],warehouseInventory:[],...extra};
}
test('legacy plot migration fills holes without reassigning existing plot or using retired construction',()=>{
 const s=state();s.constructions=[built('A','civic','tenement',{plotSlot:4}),built('B'),
  built('C','civic','tenement',{status:'abandoned',plotSlot:1})];
 assert.equal(ensurePlotAssignments(s),true);
 assert.equal(s.constructions[0].plotSlot,4);assert.equal(s.constructions[1].plotSlot,1);
 assert.equal(ensurePlotAssignments(s),false);
 const restored=JSON.parse(JSON.stringify(s));
 assert.equal(ensurePlotAssignments(restored),false);
 assert.equal(choosePlot(restored,'civic'),2);
 assert.equal(choosePlot(restored,'civic',{requested:4}),null);
 assert.equal(choosePlot(restored,'civic',{requested:5}),5);
 assert.equal(choosePlot(restored,'presidio'),null);
});
test('duplicate plot fails atomically instead of silently shifting buildings',()=>{
 const s=state();s.constructions=[built('A','civic','tenement',{plotSlot:1}),built('B','civic','tenement',{plotSlot:1}),built('C','soma')];
 const snapshot=JSON.stringify(s);
 assert.throws(()=>ensurePlotAssignments(s),/duplicate plot/);
 assert.equal(JSON.stringify(s),snapshot);
});
test('explicit plot selection spends normal cost/action once; occupied plot rejected before mutation',()=>{
 const s=state();s.players[0].portfolio=['tenement'];
 s.constructions=[built('A','civic','tenement',{plotSlot:2})];
 const snapshot=JSON.stringify(s);
 assert.equal(G.beginConstruction(s,0,'tenement','civic',{plotSlot:2}).ok,false);
 assert.equal(JSON.stringify(s),snapshot);
 const result=G.beginConstruction(s,0,'tenement','civic',{plotSlot:5});
 assert.equal(result.ok,true,JSON.stringify(result));assert.equal(result.construction.plotSlot,5);
 assert.equal(G.districtConstructionCount(s,'civic'),2);
 assert.equal(s.players[0].capital,97);assert.equal(s.players[0].workers[0].used,true);
 assert.equal(plotAssignments(s,'civic').get('A'),2);
});
test('redevelopment reuses the same occupied plot, not a second or lower-numbered one',()=>{
 const s=state('innersunset');
 s.constructions=[built('W','sunset','wagonboarding',{plotSlot:4,wagonLevel:3})];
 s.players[0].portfolio=['speculative'];
 const result=G.beginConstruction(s,0,'speculative','sunset',{redevelopId:'W'});
 assert.equal(result.ok,true,JSON.stringify(result));assert.equal(result.completedImmediately,true);
 assert.equal(result.construction.plotSlot,4);assert.equal(s.constructions[0].status,'redeveloped');
 assert.equal(G.districtConstructionCount(s,'sunset'),1);
 assert.equal(choosePlot(s,'sunset',{requested:4}),null);
});
