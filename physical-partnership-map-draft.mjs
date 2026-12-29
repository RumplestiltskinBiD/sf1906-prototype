// Experimental printed layout only. Coordinates in millimetres on frozen
// E6.14 (900 × 600). No changes to the game, plots, district graph or SVG.
import {renderTileIcon,RESOURCE_COLORS} from './physical-tile-icons.js?v=dist37';
import {E614} from './office-preview/physical-playtest-e614-data.js';

const NS='http://www.w3.org/2000/svg';
const freeze=o=>Object.freeze(o);
export const TERMINAL_DRAFT=freeze({
 ferry:freeze({id:'ferry',district:'financial',x:770,y:227,w:44,h:26,
  worker:freeze({x:789,y:239,w:14,h:9}),
  approach:freeze([[757.8,234],[770,234],[770,249],[762.2,249]].map(freeze))}),
 rail:freeze({id:'rail',district:'soma',x:715,y:313,w:30,h:48,
  worker:freeze({x:723,y:348,w:14,h:9}),
  supply:freeze([[725.5,327],[734.5,327],[725.5,336],[734.5,336]].map(freeze))})
});
export const VIEWS=freeze({both:freeze([615,180,215,196]),ferry:freeze([625,180,205,126]),rail:freeze([650,294,160,103]),full:freeze([0,0,900,600])});
const COLORS=freeze({fill:'#d2e7e5',edge:'#547273',ink:'#44555a',slot:'#f5f0e2',divider:'#91aaac',pier:'#bdd2d3',financial:'#346fa4'});
function e(doc,tag,attrs={},value){
 const n=doc.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);return n;
}
function title(doc,parent,t){parent.append(e(doc,'title',{},t));}
function label(doc,parent,x,y,s,size=4.4){parent.append(e(doc,'text',{x,y,fill:COLORS.ink,'font-size':size,'text-anchor':'middle','dominant-baseline':'central','font-family':'Arial, Helvetica, sans-serif','font-weight':'600'},s));}
function box(doc,parent,r,attrs={}){parent.append(e(doc,'rect',{x:r.x,y:r.y,width:r.w,height:r.h,rx:.7,fill:COLORS.fill,stroke:COLORS.edge,'stroke-width':.85,...attrs}));}
function action(doc,parent,terminal,mark){
 const r=terminal.worker;
 box(doc,parent,r,{fill:COLORS.slot,stroke:COLORS.ink,'stroke-width':.55,'stroke-dasharray':'1.4 .8','data-worker-space':terminal.id});
 parent.append(renderTileIcon(doc,'partnership',{x:r.x+(r.w-6.2)/2,y:r.y+(r.h-6.2)/2,size:6.2,ink:COLORS.ink,surface:COLORS.slot}));
 if(mark){
  const piece=e(doc,'rect',{x:r.x+.35,y:r.y+.35,width:r.w-.7,height:r.h-.7,rx:.6,fill:'#448bc2',stroke:'#273943','stroke-width':.4,'data-demo-worker':terminal.id});
  parent.append(piece);title(doc,piece,'Пример занятой ячейки, не состояние игры');
  parent.append(renderTileIcon(doc,'worker',{x:r.x+(r.w-5.8)/2,y:r.y+(r.h-5.8)/2,size:5.8,ink:'#fff9ec',surface:'#448bc2'}));
 }
}
export function renderTerminalDraft(doc,root,{occupied=false}={}){
 root.replaceChildren();
 const {ferry,rail}=TERMINAL_DRAFT;
 const f=e(doc,'g',{'data-terminal':'ferry','data-district':'financial'});
 title(doc,f,'Ferry Building · Financial District · одна печатная рабочая ячейка');
 f.append(e(doc,'polygon',{points:ferry.approach.map(x=>x.join(',')).join(' '),fill:COLORS.pier,stroke:COLORS.edge,'stroke-width':.6,'data-pier-approach':'true'}));
 // A navy shoreline cap connects the passenger pier to the Financial District
 // without adding a single land polygon or construction plot.
 f.append(e(doc,'path',{d:'M758 234L762.2 249',stroke:COLORS.financial,'stroke-width':1.6,'stroke-linecap':'round','data-financial-connection':'true'}));
 box(doc,f,ferry,{'data-terminal-box':'ferry'});
 label(doc,f,792,233,'Ferry Building',4.6);
 f.append(renderTileIcon(doc,'port',{x:774.2,y:239.6,size:7.8,ink:COLORS.ink,surface:COLORS.fill}));
 action(doc,f,ferry,occupied);
 root.append(f);
 const r=e(doc,'g',{'data-terminal':'rail','data-district':'soma'});
 title(doc,r,'SP Railway · Third & Townsend · существующий железнодорожный узел, 4 места ресурсов и 1 печатная рабочая ячейка');
 box(doc,r,rail,{'data-terminal-box':'rail'});
 label(doc,r,730,318.1,'SP Railway',4.5);
 for(const [i,[cx,cy]] of rail.supply.entries()){
  box(doc,r,{x:cx-4,y:cy-4,w:8,h:8},{rx:.45,stroke:COLORS.edge,'stroke-width':.45,fill:'#edf4ef','data-existing-supply-slot':i+1});
  if(occupied){const material=['Lumber','Masonry','Steel','Lumber'][i];box(doc,r,{x:cx-3.8,y:cy-3.8,w:7.6,h:7.6},{rx:.3,stroke:'#4d4942','stroke-width':.4,fill:RESOURCE_COLORS[material],'data-demo-supply':material});}
 }
 r.append(e(doc,'line',{x1:718,y1:344,x2:742,y2:344,stroke:COLORS.divider,'stroke-width':.5}));
 r.append(renderTileIcon(doc,'rail',{x:717.2,y:349,size:5.5,ink:COLORS.ink,surface:COLORS.fill}));
 action(doc,r,rail,occupied);
 root.append(r);
 return root;
}

// Numeric check for the proposed printed geometry: conservative boxes for
// all existing physical components. The station is deliberately drawn inside
// its exact existing footprint. Ferry is a pier on water, not new land.
function bounds(item){return {x:item.x-item.w/2,y:item.y-item.h/2,w:item.w,h:item.h};}
function rectGap(a,b){return Math.hypot(Math.max(0,a.x-b.x-b.w,b.x-a.x-a.w),Math.max(0,a.y-b.y-b.h,b.y-a.y-a.h));}
function inside(inner,outer){return inner.x>=outer.x&&inner.y>=outer.y&&inner.x+inner.w<=outer.x+outer.w&&inner.y+inner.h<=outer.y+outer.h;}
function pointIn(poly,x,y){let odd=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [xi,yi]=poly[i],[xj,yj]=poly[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)odd=!odd;}return odd;}
export function checkTerminalDraft(){
 const {ferry,rail}=TERMINAL_DRAFT,station=E614.items.find(i=>i.id==='SP Railway');
 if(!station)throw Error('Missing canonical SP Railway');
 const original=bounds(station);
 const nearest=E614.items.map(item=>({id:item.id,gap:rectGap(ferry,bounds(item))})).sort((a,b)=>a.gap-b.gap)[0];
 const approach={x:Math.min(...ferry.approach.map(p=>p[0])),y:Math.min(...ferry.approach.map(p=>p[1])),w:Math.max(...ferry.approach.map(p=>p[0]))-Math.min(...ferry.approach.map(p=>p[0])),h:Math.max(...ferry.approach.map(p=>p[1]))-Math.min(...ferry.approach.map(p=>p[1]))};
 const approachNearest=E614.items.map(item=>({id:item.id,gap:rectGap(approach,bounds(item))})).sort((a,b)=>a.gap-b.gap)[0];
 const corners=[[ferry.x,ferry.y],[ferry.x+ferry.w,ferry.y],[ferry.x,ferry.y+ferry.h],[ferry.x+ferry.w,ferry.y+ferry.h]];
 const pierOnWater=corners.every(([x,y])=>!E614.districts.some(d=>pointIn(d.polygon,x,y)));
 const foldClearance=r=>Math.min(...[300,600].map(x=>Math.max(0,Math.abs((r.x+r.w/2)-x)-r.w/2)),Math.max(0,Math.abs((r.y+r.h/2)-300)-r.h/2));
 const supplyBoxes=rail.supply.map(([x,y])=>({x:x-4,y:y-4,w:8,h:8}));
 const checks={
  stationSameFootprint:['x','y','w','h'].every(k=>rail[k]===original[k]),
  bothWorkerSpacesInside:inside(ferry.worker,ferry)&&inside(rail.worker,rail),
  supplyInside:supplyBoxes.every(b=>inside(b,rail)),
  supplyGap:Math.min(...supplyBoxes.map(b=>rectGap(b,rail.worker))),
  foldClearance:Math.min(foldClearance(rail.worker),foldClearance(ferry.worker)),
  pierOnWater,nearest,approachNearest,plots:E614.items.filter(i=>i.type===0).length
 };
 return {...checks,ok:checks.stationSameFootprint&&checks.bothWorkerSpacesInside&&checks.supplyInside&&checks.supplyGap>=1&&checks.foldClearance>=6&&pierOnWater&&nearest.gap>=3&&approachNearest.gap>=3};
}
