// Laboratory-only candidate glyphs. Do not register as approved icons before review.
import {renderTileIcon,TILE_INK} from './physical-tile-icons.js?stable-final=1';
export const TRANSIT_ICON_DRAFTS=Object.freeze([
 {id:'T0',title:'Было',caption:'Существующий знак доставки, контрольный вариант.'},
 {id:'T1',title:'Радиус + стрелки',caption:'Утверждённый знак радиуса: въезд и выезд показаны внутри противоположных соседей.'},
 {id:'T2',title:'Два района',caption:'Два соприкасающихся гекса, встречные стрелки пересекают общую границу.'},
 {id:'T3',title:'Транзит через район',caption:'Выделенный центральный гекс и сквозная двусторонняя стрелка.'},
 {id:'T4',title:'Пересечение границы',caption:'Два соседних гекса и одна компактная стрелка через их общую границу.'},
 {id:'T5',title:'Неправильные районы',caption:'Две территории неправильной формы и стрелка через их общую границу.'},
 {id:'T6',title:'Границы своего района',caption:'Выделенный центр радиуса; стрелки именно пересекают его границы, а не лежат внутри соседей.'}
].map(Object.freeze));
const ns='http://www.w3.org/2000/svg';
const e=(doc,tag,a={})=>{const el=doc.createElementNS(ns,tag);for(const [k,v] of Object.entries(a))el.setAttribute(k,String(v));return el;};
const hex=(doc,cx,cy,r,ink,solid=false)=> {
 const points=Array.from({length:6},(_,i)=>{const a=(60*i-90)*Math.PI/180;return [cx+r*Math.cos(a),cy+r*Math.sin(a)].map(x=>x.toFixed(3)).join(',')}).join(' ');
 return e(doc,'polygon',{points,fill:ink,'fill-opacity':solid?1:.13,stroke:ink,'stroke-width':3.3,'stroke-linejoin':'round'});
};
const arrow=(doc,d,ink,width=6)=>e(doc,'path',{d,fill:'none',stroke:ink,'stroke-width':width,'stroke-linejoin':'round','stroke-linecap':'round'});
export function renderTransitDraft(doc,id,{x=0,y=0,size=24,ink=TILE_INK,surface='#5D583F'}={}){
 const def=TRANSIT_ICON_DRAFTS.find(d=>d.id===id);if(!def)throw Error('Unknown transit candidate');
 if(id==='T0')return renderTileIcon(doc,'delivery',{x,y,size,ink,surface});
 if(id==='T4'){const svg=renderTileIcon(doc,'district-crossing',{x,y,size,ink,surface});svg.setAttribute('data-transit-draft','T4');return svg;}
 const svg=e(doc,'svg',{x,y,width:size,height:size,viewBox:'0 0 100 100',role:'img','aria-label':def.title,'data-transit-draft':id});
 if(id==='T1'){
  // Keep the existing approved seven-hex geometry intact; only overlay the arrows.
  svg.append(renderTileIcon(doc,'neighbor',{x:0,y:0,size:100,ink,surface}));
  // Arrows run along the southwest-to-northeast line. Each sits inside a neighboring hex.
  svg.append(arrow(doc,'M15 70L32 60 M23 58L32 60L30 69',ink,4.7),arrow(doc,'M68 40L85 30 M76 28L85 30L83 39',ink,4.7));
 }else if(id==='T2'){
  const r=26,dx=Math.sqrt(3)*r;
  svg.append(hex(doc,50-dx/2,50,r,ink),hex(doc,50+dx/2,50,r,ink));
  const top='M23 41H77 M66 30L77 41L66 52',bottom='M77 59H23 M34 48L23 59L34 70';
  svg.append(arrow(doc,top,surface,10),arrow(doc,bottom,surface,10),arrow(doc,top,ink,5.5),arrow(doc,bottom,ink,5.5));
 }else if(id==='T5'){
  // Two irregular map regions, sharing the same bent boundary. No building hexes.
  const region=d=>e(doc,'path',{d,fill:ink,'fill-opacity':'.13',stroke:ink,'stroke-width':3.3,'stroke-linejoin':'round'});
  svg.append(region('M8 24L28 16L42 21L54 35L45 53L52 70L39 83L15 78L6 56Z'),
             region('M42 21L58 12L84 19L95 43L89 69L69 83L52 70L45 53L54 35Z'));
  const cross='M29 50H70 M61 42L70 50L61 58';
  svg.append(arrow(doc,cross,surface,9),arrow(doc,cross,ink,5.5));
 }else if(id==='T6'){
  // Reuse the same radius geometry as T1, but arrows cross the central district's top and bottom borders.
  svg.append(renderTileIcon(doc,'neighbor',{x:0,y:0,size:100,ink,surface}));
  const enter='M50 17V42 M43 35L50 42L57 35',leave='M50 58V83 M43 76L50 83L57 76';
  svg.append(arrow(doc,enter,surface,9),arrow(doc,leave,surface,9),arrow(doc,enter,ink,4.7),arrow(doc,leave,ink,4.7));
 }else{
  const r=18,dx=Math.sqrt(3)*r;
  svg.append(hex(doc,50-dx,50,r,ink),hex(doc,50,50,r,ink,true),hex(doc,50+dx,50,r,ink));
  // Stroke changes colour at the highlighted central district; separate segments retain contrast.
  svg.append(arrow(doc,'M10 50H90 M23 39L10 50L23 61 M77 39L90 50L77 61',surface,10));
  svg.append(arrow(doc,'M10 50H33 M23 39L10 50L23 61 M67 50H90 M77 39L90 50L77 61',ink,5.5),arrow(doc,'M34 50H66',surface,5.5));
 }
 return svg;
}
