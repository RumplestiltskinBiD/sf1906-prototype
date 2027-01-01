import {COUNTERS,NODE_PLACEMENTS} from './physical-playtest-e614-map.js';
import {MAP_UNITS_PER_MM as U} from './physical-playtest-map.js';
import {renderTileIcon} from './physical-tile-icons.js?v=production50';
import {RESOURCE_COLORS} from './physical-tile-approved-icons.js?v=botcrime43';
const NS='http://www.w3.org/2000/svg';
function el(doc,tag,attrs,text){
 const e=doc.createElementNS(NS,tag);
 for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));
 if(text!==undefined)e.textContent=String(text);
 return e;
}
export function renderE614Counters(doc,id,name,values){
 const i=COUNTERS[id],vertical=i.h>i.w;
 const g=el(doc,'g',{class:'district-counter-group e614-counter-group','data-counter-district':id,'data-counter-placement':'district',transform:'translate('+i.x*U+' '+i.y*U+') scale('+U+')',role:'button',tabindex:0,'aria-label':'Выбрать район '+name});
 g.append(el(doc,'title',{},name+' · П '+values.fire+' · У '+values.earthquake+' · З '+values.land));
 g.append(el(doc,'rect',{class:'e614-counter-hit',x:-i.w/2,y:-i.h/2,width:i.w,height:i.h,fill:'#efe4d1',stroke:'#877962','stroke-width':.75}));
 [['fire','П','#d45343'],['earthquake','У','#5b89c9'],['land','З','#d9a137']].forEach(([key,label,color],n)=>{
  const x=vertical?0:(n-1)*24,y=vertical?(n-1)*24:0;
  const c=el(doc,'g',{'data-counter-kind':key,'data-counter-value':values[key],class:'district-counter '+(values[key]===0?'counter-empty':'counter-filled'),transform:'translate('+x+' '+y+')'});
  c.append(el(doc,'rect',{x:-9,y:-9,width:18,height:18,rx:1.2,fill:values[key]===0?'#efe4d1':color,stroke:color,'stroke-width':.65}));
  c.append(el(doc,'text',{x:0,y:-4,'font-size':4,'font-weight':700,'text-anchor':'middle','dominant-baseline':'central',fill:'#302b24'},label));
  c.append(el(doc,'text',{x:0,y:2.5,'font-size':8,'font-weight':700,'text-anchor':'middle','dominant-baseline':'central',fill:'#302b24'},values[key]));
  g.append(c);
 });
 return g;
}
// One square per remaining material. The shared approved tile palette keeps
// physical tokens, the live E6.14 panel and the map-first lab consistent.
function stockCube(doc,material,x,y,size,unlimited=false){
 return el(doc,'rect',{class:'e614-stock-cube', 'data-stock-material':material,...(unlimited?{'data-stock-unlimited':'true'}:{}),x:x-size/2,y:y-size/2,width:size,height:size,rx:.25,fill:RESOURCE_COLORS[material]||'#888',stroke:'#514b43','stroke-width':.55,'pointer-events':'none'});
}
export function renderE614Node(doc,n,{stock=[],supplier=false,selecting=false,closed=false,price,resourceClass,kindLabel}){
 const i=NODE_PLACEMENTS[n.id],vertical=i.h>i.w,w=Math.max(i.w,i.h),h=Math.min(i.w,i.h);
 const className=(supplier?'neutral-supplier-node '+resourceClass:'supply-node node-'+n.kind)+(selecting?' source-available':'')+(closed?' f03-port-closed':'');
 const g=el(doc,'g',{class:className+' e614-node',transform:'translate('+i.x*U+' '+i.y*U+') scale('+U+')'+(vertical?' rotate(-90)':''),[supplier?'data-delivery-supplier':'data-delivery-node']:n.id,'data-stock-count':supplier?'unlimited':stock.length});
 g.append(el(doc,'title',{},n.name+' · '+(supplier?n.resource+' $'+price:closed?'ПОЖАР · поставки перенаправлены':stock.join(', '))));
 g.append(el(doc,'rect',{class:'e614-node-box',x:-w/2,y:-h/2,width:w,height:h,rx:1}));
 const txt=(y,size,s,extra={})=>el(doc,'text',{y,'font-size':size,'font-weight':700,'text-anchor':'middle','dominant-baseline':'central','pointer-events':'none',...extra},s);
 g.append(txt(-h/2+4.5,4.7,i.id));
 if(supplier){
  g.append(stockCube(doc,n.resource,-9,2,7,true),txt(2,5,'$'+price+' ∞',{x:5}));
 }
 else if(closed){g.append(txt(2,5,'ПОЖАР'));}
 else{
  // Typical supplies fit in two centered rows. For exceptional accumulations
  // show the exact count by type instead of truncating the mix of materials.
  if(stock.length>12){
   const types=[...new Set(stock)],step=Math.min(13,(w-5)/types.length);
   for(const [j,t] of types.entries()){
    const x=(j-(types.length-1)/2)*step;
    g.append(stockCube(doc,t,x,-1,6.1),txt(5,4.5,stock.filter(v=>v===t).length,{x,'data-stock-quantity':t}));
   }
  }else{
   const rows=Math.ceil(stock.length/6);
   for(let j=0;j<stock.length;j++){
    const row=Math.floor(j/6),cols=Math.min(6,stock.length-row*6);
    g.append(stockCube(doc,stock[j],(j%6-(cols-1)/2)*7,(row-(rows-1)/2)*7,6.2));
   }
  }
  if(!stock.length)g.append(txt(0,5,'0',{class:'stock-empty'}));
 }
 if(!supplier){const kinds=['port','rail'].filter(k=>n.kind.includes(k));
  kinds.forEach((k,j)=>{const a=renderTileIcon(doc,k,{x:(j-(kinds.length-1)/2)*7-2.6,y:h/2-5.7,size:5.2,ink:'#324c50',surface:'#d2e7e5'});a.setAttribute('data-logistics-kind-icon',k);a.setAttribute('pointer-events','none');g.append(a);});
 }
 return g;
}
