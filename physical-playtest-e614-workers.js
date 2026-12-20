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

// Pointer capture permits a peek even when the finger leaves the tile or
// district. For a loose representative only a centre inside its district is
// accepted. Cancellation always restores the original position.
export function bindWorkerDrag(node,{home,districtId,anchored,canDrag,onDrop,onActivate}){
 let drag=null;
 const layer=node.parentNode;
 const transform=p=>node.setAttribute('transform',workerTransform(p));
 const toLayer=e=>{
  const matrix=layer.getScreenCTM();
  if(!matrix)return null;
  try{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());return [p.x,p.y];}catch{return null;}
 };
 function finish(e,cancelled=false){
  if(!drag||e.pointerId!==drag.id)return;
  const current=drag;drag=null;
  node.classList.remove('dragging');
  if(cancelled||anchored||!current.moved)transform(home);
  else{home=current.last;transform(home);onDrop(home);}
  if(node.hasPointerCapture(e.pointerId))node.releasePointerCapture(e.pointerId);
  e.stopPropagation();
  if(!cancelled&&!current.moved)onActivate();
 }
 node.addEventListener('pointerdown',e=>{
  if(drag||!e.isPrimary||e.button!==0||!canDrag())return;
  const p=toLayer(e);if(!p)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,offset:[home[0]-p[0],home[1]-p[1]],last:home,moved:false};
  // Keep the lifted marker on top of all other visual pieces.
  layer.append(node);node.setPointerCapture(e.pointerId);
  e.stopPropagation();
 });
 node.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<(e.pointerType==='touch'?6:4))return;
  drag.moved=true;node.classList.add('dragging');
  const p=toLayer(e);if(!p)return;
  const q=[p[0]+drag.offset[0],p[1]+drag.offset[1]];
  if(anchored||canPlaceWorker(districtId,q)){drag.last=q;transform(q);}
  e.stopPropagation();
 });
 node.addEventListener('pointerup',e=>finish(e));
 node.addEventListener('pointercancel',e=>finish(e,true));
 node.addEventListener('lostpointercapture',e=>finish(e,true));
 // Pointer-up is the sole path for pointer taps. A keyboard/programmatic
 // click activates only, and a completed drag never falls through to the city.
 node.addEventListener('click',e=>{e.stopPropagation();if(e.detail===0&&!drag&&canDrag())onActivate();});
 node.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&canDrag()){e.preventDefault();e.stopPropagation();onActivate();}});
}
