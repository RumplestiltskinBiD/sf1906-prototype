// Display-only representatives. True district and action occupancy remain
// authoritative; a dragged coordinate never authorizes a game move.
import {districtPolygon,panelWorkerPosition} from './physical-playtest-e614-map.js';
import {MAP_UNITS_PER_MM as U,pointInPolygon} from './physical-playtest-map.js';
export const WORKER_DIAMETER_MM=12;
export const WORKER_SCALE=WORKER_DIAMETER_MM*U/32;
export const canPlaceWorker=(districtId,point)=>Array.isArray(point)&&point.length===2
 &&point.every(Number.isFinite)&&pointInPolygon(point,districtPolygon(districtId));

export function savedWorkerPoint(positions,worker){
 const entry=positions?.[worker.id];
 return entry?.districtId===worker.districtId&&canPlaceWorker(worker.districtId,entry.point)?entry.point:null;
}
export function occupyingWorker(state,construction){
 const owner=state.actionSpaceOccupancy?.[construction.id],id=state.actionSpaceWorkerIds?.[construction.id];
 if(owner==null||!id||construction.status!=='complete')return null;
 return state.players[owner]?.workers.find(w=>w.id===id&&!w.jailed&&w.used&&w.districtId===construction.districtId)||null;
}
// Default loose pile: spread centres once, without fitting around printed
// objects. Users can put them anywhere in their district afterwards.
export function initialWorkerPoint(districtId,index,count,placed){
 const home=panelWorkerPosition(districtId,index,count),step=WORKER_DIAMETER_MM*U+2;
 const clear=p=>placed.every(q=>Math.hypot(p[0]-q[0],p[1]-q[1])>=step);
 if(clear(home))return home;
 for(let ring=1;ring<=12;ring++){
  for(let j=0;j<ring*8;j++){
   const angle=j*Math.PI/(ring*4),p=[home[0]+Math.cos(angle)*ring*step,home[1]+Math.sin(angle)*ring*step];
   if(canPlaceWorker(districtId,p)&&clear(p))return p;
  }
 }
 return home;
}
export function workerTransform(point){return 'translate('+point[0]+' '+point[1]+') scale('+WORKER_SCALE+')';}

// Mouse/pen use pointer capture; direct touch events prevent the scrollable
// map from turning a token gesture into page panning. A loose representative
// accepts only centres inside its district. A peek is always reversible.
export function bindWorkerDrag(node,{home,districtId,anchored,canDrag,onDrop,onActivate}){
 let drag=null;
 const layer=node.parentNode;
 const transform=p=>node.setAttribute('transform',workerTransform(p));
 const toLayer=e=>{
  const matrix=layer.getScreenCTM();
  if(!matrix)return null;
  try{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());return [p.x,p.y];}catch{return null;}
 };
 function begin(e,id,kind){
  if(drag||!canDrag())return false;
  const p=toLayer(e);if(!p)return false;
  drag={id,kind,x:e.clientX,y:e.clientY,offset:[home[0]-p[0],home[1]-p[1]],last:home,moved:false};
  return true;
 }
 function move(e,id,kind){
  if(!drag||drag.id!==id||drag.kind!==kind)return;
  if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<(kind==='touch'?6:4))return;
  drag.moved=true;node.classList.add('dragging');
  const p=toLayer(e);if(!p)return;
  const q=[p[0]+drag.offset[0],p[1]+drag.offset[1]];
  if(anchored||canPlaceWorker(districtId,q)){drag.last=q;transform(q);}
 }
 function finish(id,kind,cancelled=false){
  if(!drag||id!==drag.id||kind!==drag.kind)return;
  const current=drag;drag=null;
  node.classList.remove('dragging');
  if(cancelled||anchored||!current.moved)transform(home);
  else{home=current.last;transform(home);onDrop(home);}
  if(kind==='pointer'&&node.hasPointerCapture(id))node.releasePointerCapture(id);
  if(!cancelled&&!current.moved)onActivate();
 }
 node.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'||!e.isPrimary||e.button!==0||!begin(e,e.pointerId,'pointer'))return;
  layer.append(node);node.setPointerCapture(e.pointerId);
  e.stopPropagation();
 });
 node.addEventListener('pointermove',e=>{
  if(!drag||drag.kind!=='pointer'||drag.id!==e.pointerId)return;
  move(e,e.pointerId,'pointer');e.stopPropagation();
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])node.addEventListener(type,e=>{
  if(!drag||drag.kind!=='pointer'||drag.id!==e.pointerId)return;
  e.stopPropagation();finish(e.pointerId,'pointer',type!=='pointerup');
 });
 // A touch sequence keeps its original target even when the marker moves;
 // avoid reparenting it mid-gesture or relying on SVG implicit capture.
 const touchById=list=>Array.from(list).find(t=>drag?.kind==='touch'&&drag.id===t.identifier);
 node.addEventListener('touchstart',e=>{
  if(e.touches.length!==1)return;
  const t=e.changedTouches[0];if(!t||!begin(t,t.identifier,'touch'))return;
  e.preventDefault();e.stopPropagation();
 },{passive:false});
 node.addEventListener('touchmove',e=>{
  const t=touchById(e.changedTouches);if(!t)return;
  e.preventDefault();e.stopPropagation();
  move(t,t.identifier,'touch');
 },{passive:false});
 for(const type of ['touchend','touchcancel'])node.addEventListener(type,e=>{
  const t=touchById(e.changedTouches);if(!t)return;
  e.preventDefault();e.stopPropagation();finish(t.identifier,'touch',type==='touchcancel');
 },{passive:false});
 // Taps are handled by the corresponding drag path; keyboard/programmatic
 // click activates only, and a completed drag never falls through to the city.
 node.addEventListener('click',e=>{e.stopPropagation();if(e.detail===0&&!drag&&canDrag())onActivate();});
 node.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&canDrag()){e.preventDefault();e.stopPropagation();onActivate();}});
}
