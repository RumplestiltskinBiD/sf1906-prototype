// Temporary digital counter layout for the physical playtest.
// The values have no independent storage. Geometry is replaceable in stage 4/6.
import {renderTileIcon} from './physical-tile-icons.js?v=departments20';
export const COUNTER_WIDTH=96;
export const COUNTER_HEIGHT=48;
export const COUNTER_TYPES=Object.freeze([
  {key:'land',label:'Стоимость земли',icon:'land',color:'#b88d3c',ink:'#302514'},
  {key:'fire',label:'Пожароопасность',icon:'fire',color:'#a34436',ink:'#ffffff'},
  {key:'earthquake',label:'Уязвимость',icon:'earthquake',color:'#666e72',ink:'#ffffff'}
].map(Object.freeze));
const SVG_NS='http://www.w3.org/2000/svg';
function element(doc,tag,attrs={},text=null){
  const n=doc.createElementNS(SVG_NS,tag);
  for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));
  if(text!==null)n.textContent=String(text);
  return n;
}
export function districtCounterValues(state,districtId){
  if(state?.districtRiskModel!=='bounded-v1')throw Error('Expected bounded playtest state');
  const d=state.districts[districtId];
  const values={land:d?.landValue,fire:d?.fireRisk,earthquake:d?.earthquakeRisk};
  for(const {key} of COUNTER_TYPES){
    if(!Number.isInteger(values[key])||values[key]<0||values[key]>(key==='land'?6:10))
      throw Error('Invalid counter '+districtId+'/'+key);
  }
  return values;
}
export function counterBox(x,y,{width=COUNTER_WIDTH,height=COUNTER_HEIGHT}={}){
  return {x:x-width/2,y:y-height/2,width,height};
}
export function boxesOverlap(a,b,gap=2){
  return a.x<b.x+b.width+gap&&a.x+a.width+gap>b.x&&a.y<b.y+b.height+gap&&a.y+a.height+gap>b.y;
}
function insidePoint(x,y,polygon){
  let inside=false;
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
    const [xi,yi]=polygon[i],[xj,yj]=polygon[j];
    if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside;
  }
  return inside;
}
function within(box,polygon){
  // Sample the perimeter as well as corners to reject narrow concave cutouts.
  for(let t=0;t<=1;t+=.125){
    if(!insidePoint(box.x+t*box.width,box.y,polygon)||
       !insidePoint(box.x+t*box.width,box.y+box.height,polygon)||
       !insidePoint(box.x,box.y+t*box.height,polygon)||
       !insidePoint(box.x+box.width,box.y+t*box.height,polygon))return false;
  }
  return true;
}
function polygonBounds(p){
  const xs=p.map(a=>a[0]),ys=p.map(a=>a[1]);
  return {x:Math.min(...xs),y:Math.min(...ys),width:Math.max(...xs)-Math.min(...xs),height:Math.max(...ys)-Math.min(...ys)};
}
function distance(x,y,anchor){return (x-anchor[0])**2+(y-anchor[1])**2;}
function candidates(region,obstacles,placed){
  const bounds=polygonBounds(region.polygon),out=[];
  // A fixed anchor is preferred; if crowded, only the temporary digital block moves.
  for(const scale of [1,.85,.7]){
    const width=COUNTER_WIDTH*scale,height=COUNTER_HEIGHT*scale;
    for(let y=bounds.y+height/2+3;y<=bounds.y+bounds.height-height/2-3;y+=5){
      for(let x=bounds.x+width/2+3;x<=bounds.x+bounds.width-width/2-3;x+=5){
        const box=counterBox(x,y,{width,height});
        if(!within(box,region.polygon))continue;
        if(obstacles.some(o=>boxesOverlap(box,o,3))||placed.some(p=>boxesOverlap(box,p.box,3)))continue;
        out.push({id:region.id,x,y,scale,box,external:false,score:distance(x,y,region.anchor)+(1-scale)*60000});
      }
    }
    if(out.length)break;
  }
  return out.sort((a,b)=>a.score-b.score);
}
// The present raster map was not built to hold physical counters. If no free
// in-district area exists, use a clearly named temporary margin callout.
// This is NOT a production layout or a change to the district boundary.
export function layoutDistrictCounters(regions,obstacles,{width=1536,height=1024,railX=1390}={}){
  const placed=[];
  const ordered=[...regions].sort((a,b)=>{
    const x=polygonBounds(a.polygon),y=polygonBounds(b.polygon);
    return x.width*x.height-y.width*y.height||a.id.localeCompare(b.id);
  });
  const external=[];
  for(const region of ordered){
    const choice=candidates(region,obstacles,placed)[0];
    if(choice)placed.push(choice);else external.push(region);
  }
  // Two right-hand margin columns, outside the legacy coastline. Use only
  // free boxes. Explicit failure is preferable to silently covering gameplay.
  for(const region of external.sort((a,b)=>a.anchor[1]-b.anchor[1]||a.id.localeCompare(b.id))){
    let best=null;
    for(const x of [railX,railX+100,railX-100]){
      for(let y=38;y<=height-30;y+=53){
        const box=counterBox(x,y);
        if(box.x<0||box.x+box.width>width||
           obstacles.some(o=>boxesOverlap(box,o,3))||placed.some(p=>boxesOverlap(box,p.box,3)))continue;
        if(regions.some(r=>r.polygon.some(([px,py])=>px>=box.x&&px<=box.x+box.width&&py>=box.y&&py<=box.y+box.height)||within(box,r.polygon)||[[box.x,box.y],[box.x+box.width,box.y],[box.x,box.y+box.height],[box.x+box.width,box.y+box.height]].some(([px,py])=>insidePoint(px,py,r.polygon))))continue;
        const score=distance(x,y,region.anchor);
        if(!best||score<best.score)best={id:region.id,x,y,scale:1,box,external:true,score};
      }
    }
    if(!best)throw Error('No temporary counter location for '+region.id);
    placed.push(best);
  }
  return regions.map(r=>placed.find(p=>p.id===r.id));
}
export function renderDistrictCounterGroup(doc,{id,name,values,placement}){
  const g=element(doc,'g',{'class':'district-counter-group','data-counter-district':id,
    'data-counter-placement':placement.external?'margin':'district','role':'img',
    'aria-label':name+': земля '+values.land+', П '+values.fire+', У '+values.earthquake,
    transform:'translate('+placement.x+' '+placement.y+') scale('+placement.scale+')'});
  g.append(element(doc,'title',{},name+' · Земля '+values.land+' · П '+values.fire+' · У '+values.earthquake));
  g.append(element(doc,'rect',{class:'district-counter-back',x:-48,y:-24,width:96,height:48,rx:5}));
  // The short district label keeps a relocated group unambiguous and avoids
  // relying on the raster background or on color alone.
  g.append(element(doc,'text',{class:'district-counter-name',x:0,y:-11},name));
  COUNTER_TYPES.forEach((type,i)=>{
    const value=values[type.key],x=-31+i*31;
    const c=element(doc,'g',{'class':'district-counter '+(value===0?'counter-empty':'counter-filled'),
      'data-counter-kind':type.key,'data-counter-value':value,
      transform:'translate('+x+' 7)'});
    c.append(element(doc,'title',{},type.label+': '+value));
    if(value===0)c.append(element(doc,'rect',{class:'counter-slot',x:-14,y:-13,width:28,height:26,rx:3,stroke:type.color}));
    else {
      c.append(element(doc,'path',{class:'counter-die',d:'M0 -14 L13 -5 L11 9 L0 14 L-11 9 L-13 -5 Z',fill:type.color}));
      c.append(element(doc,'path',{class:'counter-facets',d:'M0 -14 L0 -5 L13 -5 M0 -5 L-13 -5 M0 14 L0 9 L11 9 M0 9 L-11 9'}));
    }
    c.append(element(doc,'text',{class:'counter-number',x:0,y:4,fill:value===0?'#423e37':type.ink},value));
    c.append(renderTileIcon(doc,type.icon,{x:-14,y:8,size:9,ink:'#292822',surface:'#f4ead5',decorative:true}));
    g.append(c);
  });
  return g;
}
