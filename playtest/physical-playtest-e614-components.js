import {COUNTERS,NODE_PLACEMENTS} from './physical-playtest-e614-map.js';
import {MAP_UNITS_PER_MM as U} from './physical-playtest-map.js';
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
export function renderE614Node(doc,n,{stock=[],supplier=false,selecting=false,closed=false,price,resourceClass,kindLabel}){
 const i=NODE_PLACEMENTS[n.id],vertical=i.h>i.w,w=Math.max(i.w,i.h),h=Math.min(i.w,i.h);
 const className=(supplier?'neutral-supplier-node '+resourceClass:'supply-node node-'+n.kind)+(selecting?' source-available':'')+(closed?' f03-port-closed':'');
 const g=el(doc,'g',{class:className+' e614-node',transform:'translate('+i.x*U+' '+i.y*U+') scale('+U+')'+(vertical?' rotate(-90)':''),[supplier?'data-delivery-supplier':'data-delivery-node']:n.id});
 g.append(el(doc,'title',{},n.name+' · '+(supplier?n.resource+' $'+price:closed?'ПОЖАР · поставки перенаправлены':stock.join(', '))));
 g.append(el(doc,'rect',{class:'e614-node-box',x:-w/2,y:-h/2,width:w,height:h,rx:1}));
 const txt=(y,size,s)=>el(doc,'text',{y,'font-size':size,'font-weight':700,'text-anchor':'middle','dominant-baseline':'central'},s);
 g.append(txt(-h/2+5,4.7,i.id));
 if(supplier){g.append(txt(1,5,n.code+' $'+price),txt(7,3.8,'∞'));}
 else if(closed){g.append(txt(2,5,'ПОЖАР'));}
 else{
  // All resources remain available to the delivery chooser, even when pips
  // are summarized in this bounded digital node footprint.
  const shown=stock.length>12?stock.slice(0,11):stock;
  for(let j=0;j<shown.length;j++)g.append(el(doc,'circle',{class:'node-resource '+resourceClass(shown[j]),cx:(j%6-2.5)*5,cy:Math.floor(j/6)*5-1,r:2.1}));
  if(stock.length>12)g.append(el(doc,'text',{x:12.5,y:5.7,'font-size':3.5,'text-anchor':'middle'},'+'+(stock.length-11)));
  if(!shown.length)g.append(txt(3,4.6,'0'));
  g.append(txt(h/2-3,3.7,kindLabel));
 }
 return g;
}
