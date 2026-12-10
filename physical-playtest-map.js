// Map adapter: exact E6.2 outlines, separate 90-slot digital layout.
import {E62_SOURCE} from './physical-playtest-e62-source.js';
import {PLAYTEST_LAYOUT} from './physical-playtest-layout.js';
import {shapeVertices} from './physical-map-geometry.js';
import {NODE_PLACEMENTS} from './physical-playtest-composition.js';
export const MAP_UNITS_PER_MM=1536/900;
export const DIGITAL_TILE_DIAMETER=PLAYTEST_LAYOUT.displayDiameterMm*MAP_UNITS_PER_MM;
// Most existing SVG layers have translate(0 -11); coordinates in those
// layers receive +11, while logistics and the counter layer do not.
export function mapPoint(x,y,{translated=true}={}){
 return [x*MAP_UNITS_PER_MM,y*MAP_UNITS_PER_MM+(translated?11:0)];
}
export function districtPolygon(id,{translated=true}={}){
 const d=E62_SOURCE.districts.find(d=>d.id===id);
 if(!d)throw Error('Unknown district geometry: '+id);
 return d.ring.map(i=>mapPoint(...E62_SOURCE.vertices[i],{translated}));
}
export function districtPath(id){
 return 'M '+districtPolygon(id).map(p=>p.join(' ')).join(' L ')+' Z';
}
export const PLOTS=Object.freeze(PLAYTEST_LAYOUT.slots.map(s=>{
 const [x,y]=mapPoint(s.x,s.y);
 const vertices=shapeVertices('hex',DIGITAL_TILE_DIAMETER,{x,y});
 return Object.freeze({...s,x,y,vertices:Object.freeze(vertices)});
}));
export function plotByOrdinal(districtId,ordinal){
 return PLOTS.find(s=>s.districtId===districtId&&s.ordinal===ordinal)||null;
}
export function plotPoints(slot){return slot.vertices.map(v=>v.x+','+v.y).join(' ');}
export function pointInPolygon(p,poly){
 let inside=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j];
  if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;
 }
 return inside;
}
function edgeDistance(p,a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));
 return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy);
}
export function polygonEdgeDistance(p,poly){
 return Math.min(...poly.map((a,i)=>edgeDistance(p,a,poly[(i+1)%poly.length])));
}
function bounds(poly){
 return [Math.min(...poly.map(p=>p[0])),Math.min(...poly.map(p=>p[1])),Math.max(...poly.map(p=>p[0])),Math.max(...poly.map(p=>p[1]))];
}
function interiorAnchor(d){
 const poly=districtPolygon(d.id),[x0,y0,x1,y1]=bounds(poly);
 const slots=PLOTS.filter(s=>s.districtId===d.id);
 let best=null,score=-Infinity;
 for(let y=y0+4;y<y1;y+=5)for(let x=x0+4;x<x1;x+=5){
  const p=[x,y];if(!pointInPolygon(p,poly))continue;
  const edge=polygonEdgeDistance(p,poly);
  const free=Math.min(edge,...slots.map(s=>Math.hypot(s.x-x,s.y-y)-DIGITAL_TILE_DIAMETER/2));
  if(free>score){best=p;score=free;}
 }
 if(!best)throw Error('No district anchor: '+d.id);
 return best;
}
export const PLAYTEST_DISTRICT_POS=Object.freeze(Object.fromEntries(E62_SOURCE.districts.map(d=>[d.id,interiorAnchor(d)])));
// Stage 6 reserves the same fixed envelopes for every resource state.
export const PLAYTEST_NODE_POS=Object.freeze(Object.fromEntries(Object.entries(NODE_PLACEMENTS).map(([id,n])=>[id,Object.freeze([n.x,n.y])])));
