// Temporary live presentation layered on the shared printed design.
// No game rules, no catalog lookup, no changes to approved printed artwork.
import {reviewedTileSlots} from './physical-tile-layouts.js?v=warehouse39';
import {renderTileIcon,RESOURCE_COLORS,TILE_INK,materialIconId} from './physical-tile-icons.js?v=warehouse39';
import {OWNERS} from './physical-map-geometry.js';
const NS='http://www.w3.org/2000/svg';
function e(doc,tag,attrs={},value){
 const n=doc.createElementNS(NS,tag);
 for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));
 if(value!==undefined)n.textContent=String(value);
 return n;
}
function cube(doc,x,y,w,h,resource,{goods=false}={}){
 const fill=goods?RESOURCE_COLORS.Beer:RESOURCE_COLORS[resource]||'#b9afa1';
 return e(doc,'rect',{x:x+.25,y:y+.25,width:w-.5,height:h-.5,rx:.4,fill,
  stroke:'#252c2e','stroke-width':.35,'data-live-piece':goods?'goods':'cube',...(goods?{}:{'data-live-resource':resource})});
}
function worker(doc,s,owner){
 return e(doc,'rect',{x:s.x+.25,y:s.y+.25,width:s.w-.5,height:s.h-.5,rx:.5,
  fill:OWNERS[owner]?.color||'#929ba6',stroke:'#252c2e','stroke-width':.4,
  'data-live-piece':'action-marker','data-action-occupant':owner});
}
export function reviewedLivePieces(view,d){
 if(view.side!=='back'||!view.live.playtest)return [];
 const stock=[...(view.live.stock||[])];let goods=view.live.goodsUsed||0;
 const pieces=[];
 for(const slot of reviewedTileSlots(view,d)){
  if(slot.kind==='storage'||slot.kind==='stock'){
   const i=slot.kind==='stock'&&slot.resource?stock.indexOf(slot.resource):stock.length?0:-1;
   if(i>=0)pieces.push({slot,kind:'cube',resource:stock.splice(i,1)[0]});
  }else if(slot.kind==='goods'&&goods>0){
   pieces.push({slot,kind:'goods'});goods--;
  }else if(slot.kind==='worker'&&view.live.occupantId!=null){
   pieces.push({slot,kind:'action-marker',owner:view.live.occupantId});
  }
 }
 return pieces;
}
export function drawReviewedLivePieces(artwork,view,d,unitsPerMm){
 if(view.side!=='back'||!view.live.playtest)return;
 const doc=artwork.ownerDocument,root=e(doc,'g',{transform:'scale('+unitsPerMm+')','data-live-overlay':'true','pointer-events':'none'});
 for(const p of reviewedLivePieces(view,d)){
  const s=p.slot;
  root.append(p.kind==='action-marker'?worker(doc,s,p.owner):cube(doc,s.x,s.y,s.w,s.h,p.resource,{goods:p.kind==='goods'}));
 }
 // Extra capacity from a night shift is real, but the approved print still
 // has its original cells. Do not invent extra printed slots or hide stock.
 const stock=view.live.stock;
 if(stock){
  const n=reviewedTileSlots(view,d).filter(s=>s.kind==='stock'||s.kind==='storage').length;
  if(view.live.capacity>n||stock.length>n){
   const label=e(doc,'g',{'data-live-overflow':'true'});
   label.append(e(doc,'rect',{x:d*.30,y:d*.465,width:d*.4,height:d*.075,rx:1,fill:'#20282c',opacity:.93}),
     e(doc,'text',{x:d/2,y:d*.522,'font-size':d*.056,'font-weight':'bold','text-anchor':'middle',fill:'#fff4db'},stock.length+'/'+view.live.capacity));
   root.append(label);
  }
 }
 artwork.append(root);
}
function wrapTitle(name,max=22){
 const result=[];let current='';
 for(const word of String(name).split(/\s+/)){
  if(current&&current.length+word.length+1>max){result.push(current);current=word;}
  else current+=(current?' ':'')+word;
 }
 if(current)result.push(current);
 return result;
}
export function provisionalComponentSlots(view,d=50){
 const cells=[],c=6.2;
 if(view.side==='front'){
  const rows=view.required.length>4?[view.required.slice(0,3),view.required.slice(3)]:[view.required];
  rows.forEach((row,j)=>row.forEach((resource,i)=>cells.push({kind:'material',resource,x:d/2+(i-(row.length-1)/2)*(c+.8)-c/2,y:d*(rows.length===2?.51:.57)+j*(c+.6),w:c,h:c})));
 }else{
  const capacity=view.live.capacity??0;
  if(view.live.stockKind&&capacity){
   for(let i=0;i<capacity;i++){
    const row=Math.floor(i/4),n=Math.min(4,capacity-row*4);
    cells.push({kind:view.live.stockKind,x:d/2+(i%4-(n-1)/2)*(c+.7)-c/2,y:d*.54+row*(c+.5),w:c,h:c});
   }
  }
  if(view.live.hasAction)cells.push({kind:'worker',x:d/2-7,y:d*.57,w:14,h:9});
 }
 return cells;
}
export function drawProvisionalPlaytestArtwork(artwork,view,d,unitsPerMm){
 const doc=artwork.ownerDocument,root=e(doc,'g',{transform:'scale('+unitsPerMm+')','data-provisional-layout':view.projectId,'data-diameter-mm':d});
 const text=(x,y,v,size,fill=TILE_INK)=>root.append(e(doc,'text',{x,y,'text-anchor':'middle','font-size':size,'font-weight':'bold','font-family':'system-ui,sans-serif',fill,style:'fill:'+fill+';stroke:none;text-anchor:middle'},v));
 const lines=wrapTitle(view.name);
 const shown=lines.slice(0,3);
 if(lines.length>3)shown[2]+='…';
 text(d/2,d*.135,'ЧЕРНОВИК',d*.043);
 shown.forEach((line,i)=>text(d/2,d*.205+i*d*.067,line,d*(line.length>21?.045:.054)));
 if(view.side==='front'){
  text(d/2,d*.435,(view.standard?'Стандартный':('Ставка $'+(view.catalog.open??'—')))+' · Доход '+(view.catalog.baseIncome??'—'),d*.055);
  const remaining=[...view.delivered];
  for(const [i,s] of provisionalComponentSlots(view,d).entries()){
   root.append(e(doc,'rect',{x:s.x,y:s.y,width:s.w,height:s.h,rx:.4,fill:'#e5d7bd',stroke:'#463d32','stroke-width':.35,'data-component-slot':s.kind,'data-slot-index':i,'data-resource':s.resource}));
   const at=remaining.indexOf(s.resource);
   if(at>=0){remaining.splice(at,1);root.append(cube(doc,s.x,s.y,s.w,s.h,s.resource));}
   else root.append(renderTileIcon(doc,materialIconId(s.resource),{x:s.x+.8,y:s.y+.8,size:s.w-1.6,ink:'#302b23',surface:'#e5d7bd'}));
  }
  text(d/2,d*.835,'П '+(view.catalog.fire??'—')+' · У '+(view.catalog.earthquake??'—'),d*.055);
  if(view.catalog.landChange)text(d/2,d*.902,'Земля '+(view.catalog.landChange>0?'+':'')+view.catalog.landChange,d*.045);
 }else{
  text(d/2,d*.435,'VP '+(view.live.vp??view.catalog.baseVP??'—')+' · Готово',d*.065);
  const stock=[...(view.live.stock||[])];let goods=view.live.goodsUsed||0;
  for(const [i,s] of provisionalComponentSlots(view,d).entries()){
   root.append(e(doc,'rect',{x:s.x,y:s.y,width:s.w,height:s.h,rx:.4,fill:s.kind==='worker'?'none':'#e5d7bd',stroke:TILE_INK,'stroke-width':.35,'stroke-dasharray':s.kind==='worker'?'1.5 .8':'none','data-component-slot':s.kind,'data-slot-index':i}));
   if(s.kind==='worker'){
    if(view.live.occupantId!=null)root.append(worker(doc,s,view.live.occupantId));
    else root.append(renderTileIcon(doc,'worker',{x:s.x+4,y:s.y+1.5,size:6,ink:TILE_INK}));
   }else if(s.kind==='goods'){if(goods>0){root.append(cube(doc,s.x,s.y,s.w,s.h,null,{goods:true}));goods--;}}
   else if(stock.length)root.append(cube(doc,s.x,s.y,s.w,s.h,stock.shift()));
  }
  if(view.live.stockKind)text(d/2,d*.83,(view.live.stockKind==='goods'?'Приём ':'Запас ')+(view.live.stockKind==='goods'?view.live.goodsUsed:(view.live.stock||[]).length)+'/'+view.live.capacity,d*.06);
  else if(view.live.hasAction)text(d/2,d*.83,'Основное действие',d*.055);
  else text(d/2,d*.70,'Свойства в карточке',d*.048);
 }
 artwork.append(root);
}
