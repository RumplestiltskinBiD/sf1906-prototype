import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createInitialState,DISTRICTS} from '../game-core.js';
import {changeDistrictRiskCounters} from '../district-risk-state.js';
import {COUNTER_TYPES,districtCounterValues,layoutDistrictCounters,boxesOverlap,counterBox} from '../district-counter-view.js';

test('counter values have one fixed order and read authoritative state without mutation',()=>{
 const s=createInitialState({rng:()=>.1,boundedDistrictRisks:true});
 assert.deepEqual(COUNTER_TYPES.map(x=>x.key),['land','fire','earthquake']);
 changeDistrictRiskCounters(s,'civic',{fire:10,earthquake:-10});
 const snapshot=JSON.stringify(s);
 assert.deepEqual(districtCounterValues(s,'civic'),{land:3,fire:10,earthquake:0});
 assert.equal(JSON.stringify(s),snapshot);
 s.districts.civic.landValue=7;assert.throws(()=>districtCounterValues(s,'civic'));
 s.districts.civic.landValue=3;s.districts.civic.fireRisk=11;
 assert.throws(()=>districtCounterValues(s,'civic'));
 assert.throws(()=>districtCounterValues(createInitialState(),'civic'));
});
const rectangle=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
test('free district placements are deterministic and avoid obstacles',()=>{
 const regions=[{id:'a',polygon:rectangle(0,0,200,150),anchor:[100,50]},
  {id:'b',polygon:rectangle(200,0,200,150),anchor:[300,50]}];
 const obstacles=[{x:60,y:30,width:70,height:30}];
 const first=layoutDistrictCounters(regions,obstacles),second=layoutDistrictCounters(regions,obstacles);
 assert.deepEqual(first,second);
 assert.equal(first.length,2);
 assert.ok(first.every(p=>!p.external));
 for(const p of first)assert.ok(obstacles.every(o=>!boxesOverlap(p.box,o,3)));
 assert.equal(boxesOverlap(first[0].box,first[1].box,3),false);
});
test('crowded district gets a named margin placement rather than covering components',()=>{
 const regions=Array.from({length:18},(_,i)=>({id:'r'+i,
  polygon:rectangle(30+(i%6)*180,50+Math.floor(i/6)*180,120,100),
  anchor:[90+(i%6)*180,100+Math.floor(i/6)*180]}));
 const obstacles=regions.map(r=>({x:r.polygon[0][0],y:r.polygon[0][1],width:120,height:100}));
 const placements=layoutDistrictCounters(regions,obstacles);
 assert.equal(placements.length,18);
 assert.ok(placements.every(p=>p.external));
 for(const [i,p] of placements.entries()){
  assert.ok(p.box.x>=0&&p.box.x+p.box.width<=1536&&p.box.y>=0&&p.box.y+p.box.height<=1024);
  assert.ok(obstacles.every(o=>!boxesOverlap(p.box,o,3)));
  assert.ok(placements.slice(0,i).every(q=>!boxesOverlap(p.box,q.box,3)));
 }
});
test('all 18 actual legacy district outlines accept a temporary group on the digital canvas',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const regions=DISTRICTS.filter(d=>d.buildable!==false).map(d=>{
  const match=html.match(new RegExp('data-district="'+d.id+'"><path d="([^"]+)"'));
  assert.ok(match,d.id);
  const coords=match[1].match(/-?\d+(?:\.\d+)?/g).map(Number);
  const polygon=[];for(let i=0;i<coords.length;i+=2)polygon.push([coords[i],coords[i+1]-11]);
  const xs=polygon.map(p=>p[0]),ys=polygon.map(p=>p[1]);
  return {id:d.id,polygon,anchor:[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2]};
 });
 const placements=layoutDistrictCounters(regions,[]);
 assert.equal(placements.length,18);
 assert.equal(new Set(placements.map(p=>p.id)).size,18);
 for(const [i,p] of placements.entries()){
  assert.ok(p.box.x>=0&&p.box.x+p.box.width<=1536&&p.box.y>=0&&p.box.y+p.box.height<=1024);
  assert.ok(placements.slice(0,i).every(q=>!boxesOverlap(p.box,q.box,3)),p.id);
 }
});
