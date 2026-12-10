import test from 'node:test';
import assert from 'node:assert/strict';
import {DISTRICTS,LOGISTICS_NODES,NEUTRAL_MATERIAL_SUPPLIERS} from '../game-core.js';
import {PLOTS,DIGITAL_TILE_DIAMETER,districtPolygon,pointInPolygon,polygonEdgeDistance} from '../physical-playtest-map.js';
import {PANELS,NODE_PLACEMENTS,panelBox,nodeBox,panelCounterPlacement,panelStatusPosition,panelWorkerPosition,panelEventPosition,EVENT_KINDS,PANEL_WORKER_SCALE,PANEL_EVENT_SCALE} from '../physical-playtest-composition.js';
import {counterBox,boxesOverlap,COUNTER_WIDTH,COUNTER_HEIGHT} from '../district-counter-view.js';
const corners=b=>[[b.x,b.y],[b.x+b.width,b.y],[b.x+b.width,b.y+b.height],[b.x,b.y+b.height]];
const inBox=(p,b)=>p[0]>=b.x&&p[0]<=b.x+b.width&&p[1]>=b.y&&p[1]<=b.y+b.height;
function hitsBoundary(poly,b){
 // Slab clipping detects even short concave intrusions between rectangle corners.
 for(let i=0;i<poly.length;i++){
  const [x,y]=poly[i],[u,v]=poly[(i+1)%poly.length],dx=u-x,dy=v-y;
  let lo=0,hi=1,ok=true;
  for(const [p,q] of [[-dx,x-b.x],[dx,b.x+b.width-x],[-dy,y-b.y],[dy,b.y+b.height-y]]){
   if(p===0){if(q<0){ok=false;break;}}
   else{const t=q/p;if(p<0)lo=Math.max(lo,t);else hi=Math.min(hi,t);if(lo>hi){ok=false;break;}}
  }
  if(ok)return true;
 }
 return false;
}
function contained(b,poly){return corners(b).every(p=>pointInPolygon(p,poly))&&!hitsBoundary(poly,b);}
function touchesLand(b){return DISTRICTS.some(d=>{
 const poly=districtPolygon(d.id,{translated:false});
 return corners(b).some(p=>pointInPolygon(p,poly))||poly.some(p=>inBox(p,b))||hitsBoundary(poly,b);
});}
test('fixed stage 6 panels and logistics occupy their own district or water, not any other district',()=>{
 assert.equal(Object.keys(PANELS).length,21);
 const buildable=DISTRICTS.filter(d=>d.buildable!==false);
 assert.equal(buildable.length,18);
 assert.equal(buildable.filter(d=>!PANELS[d.id].external).length,14);
 assert.deepEqual(buildable.filter(d=>PANELS[d.id].external).map(d=>d.id).sort(),['chinatown','innersunset','marina','northbeach']);
 for(const d of DISTRICTS){
  const p=PANELS[d.id],b=panelBox(p);
  assert.ok(p.external?!touchesLand(b):contained(b,districtPolygon(d.id,{translated:false})),d.id);
 }
 for(const n of [...LOGISTICS_NODES,...NEUTRAL_MATERIAL_SUPPLIERS]){
  const p=NODE_PLACEMENTS[n.id],b=nodeBox(p);
  assert.equal(p.districtId,n.districtId);
  assert.ok(p.external?!touchesLand(b):contained(b,districtPolygon(n.districtId,{translated:false})),n.id);
 }
});
test('all fixed furniture, CALL and 90 plot envelopes have no mutual overlaps; reflow retains logical IDs',()=>{
 const items=[...Object.values(PANELS).map(p=>({id:p.id,...panelBox(p)})),...Object.entries(NODE_PLACEMENTS).map(([id,p])=>({id,...nodeBox(p)})),{id:'CALL',x:1434,y:12,width:94,height:46}];
 const r=DIGITAL_TILE_DIAMETER/2;
 assert.equal(PLOTS.length,90);
 assert.equal(new Set(PLOTS.map(p=>p.id)).size,90);
 for(const p of PLOTS){
  const poly=districtPolygon(p.districtId,{translated:false});
  assert.ok(pointInPolygon([p.x,p.y-11],poly));
  assert.ok(polygonEdgeDistance([p.x,p.y-11],poly)>=r+1.6,p.id);
  const box={x:p.x-r,y:p.y-11-r,width:2*r,height:2*r};
  for(const q of items)assert.ok(!boxesOverlap(box,q,0),p.id+' '+q.id);
 }
 for(let i=0;i<items.length;i++){
  const p=items[i];assert.ok(p.x>=0&&p.y>=0&&p.x+p.width<=1536&&p.y+p.height<=1024,p.id);
  for(const q of items.slice(0,i))assert.ok(!boxesOverlap(p,q,0),p.id+' '+q.id);
 }
});
test('worst-case nine representatives and eight independent event markers remain outside counter and label rows',()=>{
 for(const d of DISTRICTS){
  const p=PANELS[d.id],b=panelBox(p),items=[];
  if(d.buildable!==false){
   const q=panelCounterPlacement(d.id);
   items.push({id:'counter',...counterBox(q.x,q.y,{width:COUNTER_WIDTH*q.scale,height:COUNTER_HEIGHT*q.scale})});
  }
  const [sx,sy]=panelStatusPosition(d.id);
  // Stage 6 status text uses dominant-baseline:central and the actual
  // interactive rect is centred on the status anchor.
  items.push({id:'status',x:sx-42,y:sy-11-5,width:84,height:10});
  for(let i=0;i<9;i++){
   const [x,y]=panelWorkerPosition(d.id,i,9),r=18*PANEL_WORKER_SCALE;
   items.push({id:'worker'+i,x:x-r,y:y-11-r,width:2*r,height:2*r});
  }
  for(const kind of EVENT_KINDS){
   const [x,y]=panelEventPosition(d.id,kind),r=20*PANEL_EVENT_SCALE;
   items.push({id:kind,x:x-r,y:y-11-r,width:2*r,height:2*r});
  }
  for(let i=0;i<items.length;i++){
   const q=items[i];assert.ok(corners(q).every(v=>inBox(v,b)),d.id+' '+q.id);
   for(const z of items.slice(0,i))assert.ok(!boxesOverlap(q,z,0),d.id+' '+q.id+' '+z.id);
  }
 }
});
