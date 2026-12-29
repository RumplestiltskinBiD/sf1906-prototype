// Purely visual projection of the current delivery draft; no saved game state.
import {RESOURCE_COLORS} from "./physical-tile-icons.js?v=botcrime43";
const COLORS={Lumber:'#9b6035',Masonry:'#fffdf7',Steel:'#374151',Beer:'#ef8dbe',Bread:'#ef8dbe',FarmProduce:'#ef8dbe',FishProduce:'#ef8dbe',SpiritsProduce:'#ef8dbe',Contraband:RESOURCE_COLORS.Contraband};
const LABELS={Lumber:'Дерево',Masonry:'Камень',Steel:'Сталь',Beer:'Пиво',Bread:'Хлеб',FarmProduce:'Фермерские товары',FishProduce:'Рыбные товары',SpiritsProduce:'Спиртные напитки',Contraband:'Контрабанда'};
const SHORT={Lumber:'Д',Masonry:'К',Steel:'С',Beer:'П',Bread:'Х',FarmProduce:'А',FishProduce:'Ры',SpiritsProduce:'Сп',Contraband:'Кн'};
const q=s=>document.querySelector(s);
const esc=s=>CSS.escape(String(s));
const center=r=>({x:r.left+r.width/2,y:r.top+r.height/2});
function visibleCenter(el){
 if(!el)return null;
 const r=el.getBoundingClientRect(),v=q('#cityBoardScroll')?.getBoundingClientRect();
 if(!r.width||!r.height)return null;
 const p=center(r);
 if(v&&(p.x<v.left||p.x>v.right||p.y<v.top||p.y>v.bottom))return null;
 return p;
}
export function mapObject(source){
 if(!source)return null;
 if(source.kind==='e03-aid')return q('.city-board [data-e03-token="'+esc(source.id)+'"]')||q('.city-board [data-district="'+esc(source.id)+'"]');
 const attr=source.kind==='node'||source.kind==='stolen'?'data-delivery-node':source.kind==='supplier'?'data-delivery-supplier':'data-construction-token';
 return q('.city-board ['+attr+'="'+esc(source.id)+'"]')||(source.kind==='supplier'?q('.city-board [data-construction-token="'+esc(source.id)+'"]'):null);
}
export function mapPoint(source,fallback){
 return visibleCenter(mapObject(source))||(fallback?.getBoundingClientRect().width?center(fallback.getBoundingClientRect()):null);
}
export function mapDropPoint(source,type){
 const object=mapObject(source);
 const candidates=[...(object?.querySelectorAll('[data-delivery-preview-piece]')||[])];
 const match=candidates.filter(n=>n.dataset.deliveryPreviewMaterial===type||(n.dataset.deliveryPreviewMaterial==='goods'&&['Beer','Bread','FarmProduce','FishProduce','SpiritsProduce'].includes(type)));
 return visibleCenter(match.at(-1)||candidates.at(-1));
}
export function cargoPoint(index){
 const el=q('#haulerViz [data-cargo-slot="'+Math.max(0,index)+'"]');
 return el?.getBoundingClientRect().width?center(el.getBoundingClientRect()):null;
}
export function animateTransfer(type,from,to){
 if(!from||!to||!COLORS[type]||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const cube=document.createElement('span');cube.className='hauler-flying-cube';cube.style.setProperty('--cube',COLORS[type]);
 cube.style.left=from.x+'px';cube.style.top=from.y+'px';cube.textContent=SHORT[type];cube.setAttribute('aria-hidden','true');
 document.body.append(cube);
 const dx=to.x-from.x,dy=to.y-from.y;
 const effect=cube.animate([
  {transform:'translate(-50%,-50%) scale(.75)',opacity:0.9},
  {transform:'translate(calc(-50% + '+dx*.45+'px),calc(-50% + '+(dy*.45-15)+'px)) scale(1.08)',opacity:1,offset:.46},
  {transform:'translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px)) scale(.72)',opacity:1}
 ],{duration:420,easing:'cubic-bezier(.21,.7,.35,1)'});
 effect.onfinish=effect.oncancel=()=>cube.remove();
}
export function renderHaulerViz({cargo=[],capacity=3,district='',cost=null,goodsRevenue=0,visible=false}={}){
 const wrap=q('.city-board-wrap');if(!wrap)return;
 let el=q('#haulerViz');
 if(!el){el=document.createElement('div');el.id='haulerViz';el.setAttribute('role','status');el.setAttribute('aria-live','polite');wrap.append(el);}
 el.hidden=!visible;
 if(!visible){el.replaceChildren();return;}
 // Compact wooden cart, with always visible three cargo cells.
 const row=document.createElement('div');row.className='hv-row';
 const wagon=document.createElement('div');wagon.className='hv-wagon';
 const cells=document.createElement('div');cells.className='hv-cells';
 for(let i=0;i<capacity;i++){
  const t=cargo[i];const cell=document.createElement('span');cell.className='hv-cell'+(t?' loaded':'');cell.dataset.cargoSlot=String(i);cell.dataset.material=t||'';cell.title=t?LABELS[t]:'Свободно';cell.setAttribute('aria-label',cell.title);
  if(t){const c=document.createElement('span');c.className='hv-cube';c.style.setProperty('--cube',COLORS[t]);c.textContent=SHORT[t];cell.append(c);}
  cells.append(cell);
 }
 wagon.append(cells);
 const wheels=document.createElement('div');wheels.className='hv-wheels';wheels.innerHTML='<i></i><i></i>';wagon.append(wheels);
 const meta=document.createElement('div');meta.className='hv-meta';
 const title=document.createElement('strong');title.textContent=cargo.length+'/'+capacity+' · '+district;
 const sub=document.createElement('small');sub.textContent=cost==null?'Перевозчик':'Расход $'+cost+(goodsRevenue?' · товар +$'+goodsRevenue:'');
 meta.append(title,sub);row.append(wagon,meta);el.replaceChildren(row);
 el.dataset.cargoCount=String(cargo.length);el.dataset.district=district;
}
export function cartMarker(cargo,capacity=3){
 // SVG at the actual current map stop. The HUD stays readable at any zoom.
 let cells='';const w=capacity*16+5,left=-w/2;
 for(let i=0;i<capacity;i++){const t=cargo[i];cells+='<rect x="'+(left+4+i*16)+'" y="-10" width="14" height="14" rx="2" fill="'+(COLORS[t]||'#e4d7ba')+'" stroke="#513e2c" stroke-width="1.25"/>';}
 return '<g pointer-events="none" class="hauler-map-marker"><rect x="'+left+'" y="-14" width="'+w+'" height="22" rx="4" fill="#c6a575" stroke="#48392c" stroke-width="2"/>'+cells+'<path d="M'+(w/2)+' 2h10" stroke="#48392c" stroke-width="3"/><circle cx="-16" cy="12" r="5" fill="#48392c" stroke="#f7e6bd"/><circle cx="16" cy="12" r="5" fill="#48392c" stroke="#f7e6bd"/></g>';
}
