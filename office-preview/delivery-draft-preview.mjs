// Presentation only. Never change canonical state before the delivery is confirmed.
import {goodsBuyerUsed,warehouseInventory,industrialInventory,beerInventory,breadInventory,contrabandInventory} from './game-core.js?v=physical-playtest-e614-r9-bakery5';
import {RESOURCE_COLORS} from './physical-tile-icons.js';
const NS='http://www.w3.org/2000/svg';
const colors={...RESOURCE_COLORS,Contraband:'#9462bd'};
const pieceSelector='[data-placed="cube"],[data-live-piece="cube"],[data-live-piece="goods"]';
const key=n=>['x','y','width','height','fill'].map(a=>n.getAttribute(a)).join('|');
// Subtract every planned purchase at this source, including repeated route visits.
const draftPickups=draft=>draft?[{source:draft.source,cargo:draft.cargo||[]},...(draft.pickups||[])]:[];
export function projectedSourceStock(stock=[],source,draft){
 const remaining=[...stock];let count=0;
 for(const p of draftPickups(draft)){
  if(p.source?.kind!==source.kind||p.source?.id!==source.id)continue;
  for(const type of p.cargo||[]){
   const i=remaining.indexOf(type);
   if(i>=0){remaining.splice(i,1);count++;}
  }
 }
 return {stock:remaining,count};
}
export function projectedPickupConstruction(con,draft){
 if(!draft||con.status!=='complete')return {construction:con,count:0};
 const copy={...con};
 let kind,field,stock;
 if(con.projectId==='brewery'){kind='goods';field='beerStock';stock=beerInventory(copy);}
 else if(con.projectId==='steam_bakery'){kind='goods';field='breadStock';stock=breadInventory(copy);}
 else if(draftPickups(draft).some(p=>p.source?.kind==='warehouse'&&p.source.id===con.id)){kind='warehouse';field='warehouseInventory';stock=warehouseInventory(copy);}
 else if(draftPickups(draft).some(p=>p.source?.kind==='industry'&&p.source.id===con.id)){kind='industry';field='industrialInventory';stock=industrialInventory(copy);}
 else if(draftPickups(draft).some(p=>p.source?.kind==='contraband'&&p.source.id===con.id)){kind='contraband';field='contrabandStock';stock=contrabandInventory(copy);}
 if(!kind)return {construction:con,count:0};
 const preview=projectedSourceStock(stock,{kind,id:con.id},draft);
 if(!preview.count)return {construction:con,count:0};
 copy[field]=['warehouse','industry'].includes(kind)?preview.stock:preview.stock.length;
 return {construction:copy,count:preview.count};
}
export function projectedDeliveryTarget(state,con,drops=[]){
 const here=drops.filter(d=>d.id===con.id&&d.materials?.length);
 if(!here.length)return {construction:con,count:0,extra:[]};
 const materials=kind=>here.filter(d=>d.kind===kind).flatMap(d=>d.materials);
 const build=materials('construction'),storage=materials('warehouse'),bakery=materials('bakery'),goods=materials('goods-sale');
 const projected={...con};
 if(build.length)projected.materialsDelivered=[...(con.materialsDelivered||[]),...build];
 const extra=[...materials('contraband-sale')];
 if(storage.length){
  if(con.status==='complete')projected.warehouseInventory=[...(con.warehouseInventory||[]),...storage];
  else extra.push(...storage); // do not flip a not-yet-built warehouse before commit
 }
 if(bakery.length)projected.bakeryInventory=[...(con.bakeryInventory||[]),...bakery];
 if(goods.length){projected.goodsIntakeRound=state.round;projected.goodsIntakeCount=goodsBuyerUsed(state,con)+goods.length;}
 return {construction:projected,count:here.reduce((n,d)=>n+d.materials.length,0),extra};
}
function tag(piece,type){
 piece.setAttribute('data-delivery-preview-piece','true');
 if(type)piece.setAttribute('data-delivery-preview-material',type);
 piece.setAttribute('stroke','#ffe29a');
 piece.setAttribute('stroke-width','.8');
 piece.setAttribute('stroke-dasharray','1.2 .7');
}
export function flagProjectedPieces(base,tile){
 const old=new Map();
 for(const n of base.querySelectorAll(pieceSelector)){const k=key(n);old.set(k,(old.get(k)||0)+1);}
 for(const n of tile.querySelectorAll(pieceSelector)){
  const k=key(n);
  if(old.get(k)){old.set(k,old.get(k)-1);continue;}
  const type=n.dataset.liveResource||n.parentElement?.querySelector('[data-component-slot]')?.dataset.resource||
    (n.dataset.livePiece==='goods'?'goods':'');
  tag(n,type);
 }
}
export function appendPendingExtra(group,materials,diameter){
 if(!materials.length)return;
 const doc=group.ownerDocument,root=doc.createElementNS(NS,'g');
 root.setAttribute('class','delivery-preview-extra');
 root.setAttribute('pointer-events','none');
 const size=diameter*.13,gap=diameter*.025,y=diameter*.29;
 // An extra marker only for a destination without printed receiving slots,
 // e.g. contraband or storage on a warehouse still showing its build face.
 for(let i=0;i<materials.length;i++){
  const m=materials[i],cube=doc.createElementNS(NS,'rect');
  cube.setAttribute('x',String((i-(materials.length-1)/2)*(size+gap)-size/2));
  cube.setAttribute('y',String(y));cube.setAttribute('width',String(size));cube.setAttribute('height',String(size));
  cube.setAttribute('rx','1');cube.setAttribute('fill',colors[m]||'#e4d7ba');
  tag(cube,m);cube.setAttribute('stroke-width','1.5');cube.setAttribute('stroke-dasharray','2 1');root.append(cube);
 }
 group.append(root);
}
