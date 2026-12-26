// E6.14 UI coordinates derived only from the frozen source, in the existing SVG viewBox.
import {E614} from './physical-playtest-e614-data.js';
import {MAP_UNITS_PER_MM as U,mapPoint,pointInPolygon,polygonEdgeDistance} from './physical-playtest-map.js';
const districts=Object.fromEntries(E614.districts.map(d=>[d.id,d]));
export const PLOTS=Object.freeze(E614.items.filter(x=>x.type===0).map(i=>{
 const [x,y]=mapPoint(i.x,i.y);
 // Source hex outline includes the actual 0.5 mm side clearance.
 const vertices=[[0,-i.h/2],[i.w/2,-i.h/4],[i.w/2,i.h/4],[0,i.h/2],[-i.w/2,i.h/4],[-i.w/2,-i.h/4]].map(([dx,dy])=>({x:x+dx*U,y:y+dy*U}));
 return Object.freeze({id:i.id,districtId:i.district,ordinal:Number(i.id.split('-').at(-1)),x,y,vertices});
}));
export const DIGITAL_TILE_DIAMETER=50*U;
export function plotByOrdinal(id,ordinal){return PLOTS.find(s=>s.districtId===id&&s.ordinal===ordinal)||null;}
export function plotPoints(s){return s.vertices.map(v=>v.x+','+v.y).join(' ');}
export function districtPolygon(id,{translated=true}={}){return districts[id].polygon.map(([x,y])=>mapPoint(x,y,{translated}));}
export function districtPath(id){return 'M '+districtPolygon(id).map(p=>p.join(' ')).join(' L ')+' Z';}
export const PLAYTEST_DISTRICT_POS=Object.freeze(Object.fromEntries(E614.districts.map(d=>[d.id,mapPoint(d.label.x,d.label.y)])));
const NODE_IDS={'Broadway':'broadway','Pacific Mail':'pacificmail','SP Railway':'southernpacific','China Basin':'chinabasin','Union Iron':'unioniron','Quarry':'gray-quarry','Engle':'engle-lumber','Axford':'axford-iron'};
export const NODE_PLACEMENTS=Object.freeze(Object.fromEntries(E614.items.filter(i=>i.type===1).map(i=>[NODE_IDS[i.id],i])));
export const PLAYTEST_NODE_POS=Object.fromEntries(Object.entries(NODE_PLACEMENTS).map(([id,i])=>[id,mapPoint(i.x,i.y,{translated:false})]));
export const COUNTERS=Object.fromEntries(E614.items.filter(i=>i.type===2).map(i=>[i.district,i]));
export const EVENT_KINDS=Object.freeze(['f02-fire','f02-manhunt','h01','h02','c01','c02','e03','route']);
export const PANEL_WORKER_SCALE=.22, PANEL_EVENT_SCALE=.20;
// Representatives and temporary event markers are not printed components.
// Plan their digital-only hit locations in remaining land, independent of occupancy.
function inFreeSpace(p,d,obstacles,rx,ry){
 const corners=[[-rx,-ry],[rx,-ry],[rx,ry],[-rx,ry]].map(([x,y])=>[p[0]+x,p[1]+y]);
 return ![300,600].some(x=>Math.abs(p[0]-x)<rx+6)&&Math.abs(p[1]-300)>=ry+6
   &&corners.every(q=>pointInPolygon(q,d.polygon)&&polygonEdgeDistance(q,d.polygon)>=.35)
   && !obstacles.some(o=>{
    if(o.type===0){
     const poly=[[0,-o.h/2],[o.w/2,-o.h/4],[o.w/2,o.h/4],[0,o.h/2],[-o.w/2,o.h/4],[-o.w/2,-o.h/4]].map(([x,y])=>[x+o.x,y+o.y]);
     return pointInPolygon(p,poly)||polygonEdgeDistance(p,poly)<Math.hypot(rx,ry)+.3;
    }
    return Math.abs(p[0]-o.x)<rx+o.w/2+.4&&Math.abs(p[1]-o.y)<ry+o.h/2+.4;
   });
}
function labelBox(l){
 const w=Math.max(...l.lengths)+3,h=l.size*l.lines.length+3;
 const angle=l.rotation*Math.PI/180;
 return {x:l.x,y:l.y,w:Math.abs(w*Math.cos(angle))+Math.abs(h*Math.sin(angle)),h:Math.abs(w*Math.sin(angle))+Math.abs(h*Math.cos(angle))};
}
function positionsFor(d){
 const items=E614.items.filter(i=>i.district===d.id);
 const obs=[...items,labelBox(d.label)];
 if(d.id===E614.uniqueTile.district){const t=E614.uniqueTile;obs.push({x:t.centerMm[0],y:t.centerMm[1],w:t.w,h:t.h});}
 const xmin=Math.min(...d.polygon.map(p=>p[0])),xmax=Math.max(...d.polygon.map(p=>p[0]));
 const ymin=Math.min(...d.polygon.map(p=>p[1])),ymax=Math.max(...d.polygon.map(p=>p[1]));
 let candidates=[];
 for(let y=ymin+1;y<ymax;y+=1.5)for(let x=xmin+1;x<xmax;x+=1.5)candidates.push([x,y]);
 candidates.sort((a,b)=>Math.hypot(a[0]-d.label.x,a[1]-d.label.y)-Math.hypot(b[0]-d.label.x,b[1]-d.label.y));
 function take(rx,ry){
  const found=candidates.find(p=>inFreeSpace(p,d,obs,rx,ry));
  if(!found)throw Error('No digital-only marker location in '+d.id);
  obs.push({x:found[0],y:found[1],w:2*rx,h:2*ry});
  return mapPoint(...found);
 }
 // Closed districts may be inspected; only the park needs workers.
 const status=take(8,3);
 const workers=d.passable===false||['presidio','twinpeaks'].includes(d.id)?[]:Array.from({length:9},()=>take(2.5,2.5));
 const events=(d.slots||d.id==='park')?Array.from({length:EVENT_KINDS.length},()=>take(2.5,2.5)):[];
 return {status,workers,events};
}
const MARKERS=Object.fromEntries(E614.districts.map(d=>[d.id,positionsFor(d)]));
export const panelStatusPosition=id=>MARKERS[id].status;
export function panelWorkerPosition(id,index,count){
 if(index<0||index>=count||count>9||!MARKERS[id].workers[index])throw Error('Invalid worker location '+id);
 return MARKERS[id].workers[index];
}
export function panelEventPosition(id,kind){
 const p=MARKERS[id].events[EVENT_KINDS.indexOf(kind)];
 if(!p)throw Error('Invalid event location '+id+'/'+kind);
 return p;
}
