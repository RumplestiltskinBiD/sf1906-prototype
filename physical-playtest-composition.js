// Fixed screen-only map composition. No new gameplay rules or component sizes.
import {PLAYTEST_COMPOSITION} from './physical-playtest-composition-data.js';
export const PANEL_COUNTER_SCALE=.86;
export const PANEL_COUNTER_DY=-16.5;
export const PANEL_STATUS_DY=11.5;
export const PANEL_WORKER_SCALE=.25;
export const PANEL_EVENT_SCALE=.24;
export const PANEL_WORKER_STEP=9.5;
export const PANEL_EVENT_STEP=10.4;
export const PANELS=Object.freeze(Object.fromEntries(PLAYTEST_COMPOSITION.panels.map(p=>[p.id,Object.freeze(p)])));
const NODE_IDS={'Broadway':'broadway','Pacific Mail':'pacificmail','SP Railway':'southernpacific',
 'China Basin':'chinabasin','Union Iron':'unioniron','Quarry':'gray-quarry','Engle':'engle-lumber','Axford':'axford-iron'};
export const NODE_PLACEMENTS=Object.freeze(Object.fromEntries(PLAYTEST_COMPOSITION.nodes.map(n=>{
 const id=NODE_IDS[n.id];if(!id)throw Error('Unknown source node '+n.id);
 return [id,Object.freeze(n)];
})));
export const PANEL_LINKS=Object.freeze(PLAYTEST_COMPOSITION.panels.filter(p=>p.external));
export const NODE_LINKS=Object.freeze(Object.values(NODE_PLACEMENTS).filter(n=>n.external));
export const EVENT_KINDS=Object.freeze(['f02-fire','f02-manhunt','h01','h02','c01','c02','e03','route']);
export function panel(id){const p=PANELS[id];if(!p)throw Error('Missing composition panel '+id);return p;}
export function panelCounterPlacement(id){
 const p=panel(id);
 return {id,x:p.x,y:p.y+PANEL_COUNTER_DY,scale:PANEL_COUNTER_SCALE,external:p.external};
}
// Existing district/meta/worker/event layers have translate(0 -11).
// These functions return their local positions (root units + 11 in Y).
export function panelStatusPosition(id){
 const p=panel(id);return [p.x,p.y+(p.height===46?-4:PANEL_STATUS_DY)+11];
}
export function panelWorkerPosition(id,index,count){
 const p=panel(id);
 if(!Number.isInteger(index)||index<0||index>=count||count>9)throw Error('Invalid worker row '+id);
 return [p.x+(index-(count-1)/2)*PANEL_WORKER_STEP,p.y+(p.height===46?6:23)+11];
}
export function panelEventPosition(id,kind){
 const p=panel(id),index=EVENT_KINDS.indexOf(kind);
 if(index<0)throw Error('Unknown map event '+kind);
 return [p.x+(index-(EVENT_KINDS.length-1)/2)*PANEL_EVENT_STEP,p.y+(p.height===46?17:33)+11];
}
export function panelBox(p){return {x:p.x-p.width/2,y:p.y-p.height/2,width:p.width,height:p.height};}
export function nodeBox(n){return {x:n.box.x,y:n.box.y,width:n.box.w,height:n.box.h};}
export function linkStart(x,y,box,target){
 const dx=target[0]-x,dy=target[1]-y;
 const factor=Math.min(dx===0?Infinity:box.width/(2*Math.abs(dx)),dy===0?Infinity:box.height/(2*Math.abs(dy)));
 if(!Number.isFinite(factor)||factor>=1)return [x,y];
 return [x+dx*factor,y+dy*factor];
}
// Route lines stay underneath tiles. The stop number itself is in its
// district's reserved event row, never over a construction or worker.
