// Presentation only. Never change canonical state before the delivery is confirmed.
import {goodsBuyerUsed} from './game-core.js?v=physical-playtest-e614-r9-delivery3';
import {RESOURCE_COLORS} from './physical-tile-icons.js';
const NS='http://www.w3.org/2000/svg';
const colors={...RESOURCE_COLORS,Contraband:'#9462bd'};
const pieceSelector='[data-placed="cube"],[data-live-piece="cube"],[data-live-piece="goods"]';
const key=n=>['x','y','width','height','fill'].map(a=>n.getAttribute(a)).join('|');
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
