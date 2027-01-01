import {PARTNER_ROUTES,partnerMarketCards} from './partnership-market.mjs?v=57';
import {partnerOccupied} from './partnership-effects.mjs?v=northern57';
import {renderTileIcon} from './physical-tile-icons.js?v=production50';
import {TERMINAL_DRAFT} from '../physical-partnership-map-draft.mjs?v=1';
import {MAP_UNITS_PER_MM as U} from './physical-playtest-map.js';
import {RESOURCE_COLORS} from './physical-tile-approved-icons.js?v=botcrime43';
const NS='http://www.w3.org/2000/svg';
function el(doc,tag,cls,text){const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function svg(doc,tag,attrs,text){const n=doc.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(text!==undefined)n.textContent=String(text);return n;}
function icon(doc,id,size=20){return renderTileIcon(doc,id,{size,ink:'#324c50',surface:'#f4ecda'});}
const heading=(doc,route)=>{const r=PARTNER_ROUTES[route],n=el(doc,'h4','partner-route-label');n.append(icon(doc,r.icon),doc.createTextNode(r.label),el(doc,'small','',r.terminal));return n;};
const previewText='Заключайте договор через место представителя на соответствующем терминале в фазе развития.';
export function renderPartnerMarket(doc,root,state,{onOpen,focusedRoute=null,details=false}={}){
 root.replaceChildren();
 if(!details){
  const header=el(doc,'div','partner-market-heading');header.append(el(doc,'b','','ПАРТНЁРЫ'),el(doc,'small','','Предложения на '+(1899+state.round)+' год'));
  root.append(header);
 }
 for(const route of Object.keys(PARTNER_ROUTES)){
  if(focusedRoute&&route!==focusedRoute)continue;
  const section=el(doc,'section','partner-market-route');section.dataset.partnerRoute=route;
  section.append(heading(doc,route));const occ=partnerOccupied(state,route);if(occ!=null)section.append(el(doc,'small','partner-terminal-status','Терминал занят до следующего года · '+(state.players?.[occ.playerId]?.name||'занято')));const grid=el(doc,'div','partner-market-grid');
  for(const card of partnerMarketCards(state,route)){
   if(!details){
    const button=el(doc,'button','partner-offer',card.name);button.type='button';button.dataset.partnerOffer=card.id;button.onclick=()=>onOpen(route,card.id);grid.append(button);
   }else{
    const article=el(doc,'article','partner-offer-detail');article.dataset.partnerCard=card.id;
    article.append(el(doc,'h4','',card.name));
    for(const [key,title] of [['oneOff','Разовая сделка'],['permanent','Постоянный договор']]){
     const rule=card[key],block=el(doc,'div','partner-contract');block.dataset.partnerMode=key;block.append(el(doc,'b','',title));
     if(rule.requirementText)block.append(el(doc,'small','',rule.requirementText));
     block.append(el(doc,'p','',rule.text.replace(/\bLumber\b/g,'кубик дерева').replace(/\bSteel\b/g,'сталь')));
     if(rule.effect.rewardsBySteel){
      const tiers=el(doc,'div','partner-reward-tiers');for(const t of rule.effect.rewardsBySteel){const row=el(doc,'span','');row.append(icon(doc,'steel',16),doc.createTextNode(t.steel+' → $'+t.money+(t.vp?' + '+t.vp+' ВП':'')));tiers.append(row);}block.append(tiers);
     }
     article.append(block);
    }grid.append(article);
   }
  }
  if(!grid.childElementCount)grid.append(el(doc,'p','partner-market-empty','Нет свободных предложений в этом году.'));
  section.append(grid);root.append(section);
 }
 if(details)root.append(el(doc,'p','partner-market-note',previewText+' Один постоянный договор в офисе не запрещает разовые сделки с другими партнёрами. Один визит на каждом терминале за год: представитель или руководитель коммерческого отдела II.'));
 else {const b=el(doc,'button','partner-market-help','Подробнее о партнёрах');b.type='button';b.onclick=()=>onOpen(null,null);root.append(b);}
}
function box(doc,r,extra={}){return svg(doc,'rect',{x:r.x,y:r.y,width:r.w,height:r.h,rx:.7,fill:'#d2e7e5',stroke:'#547273','stroke-width':.85,...extra});}
function label(doc,x,y,text,size=4.5){return svg(doc,'text',{x,y,fill:'#324c50','font-size':size,'font-weight':700,'text-anchor':'middle','dominant-baseline':'central','pointer-events':'none'},text);}
function actionSlot(doc,route,onOpen,occupant=null){
 const r=TERMINAL_DRAFT[route].worker,g=svg(doc,'g',{'data-partner-terminal':route,role:'button',tabindex:0,'aria-label':'Партнёры · '+PARTNER_ROUTES[route].terminal,class:'partner-terminal-action'});
 g.append(svg(doc,'title',{},'Партнёры · '+PARTNER_ROUTES[route].terminal),box(doc,r,{fill:occupant?.color||'#f5f0e2',stroke:'#44555a','stroke-width':.6,'stroke-dasharray':'1.4 .8'}),renderTileIcon(doc,'partnership',{x:r.x+(r.w-6.2)/2,y:r.y+(r.h-6.2)/2,size:6.2,ink:'#44555a',surface:'#f5f0e2'}));
 if(occupant?.leader){g.setAttribute('data-leader-occupied','true');g.append(label(doc,r.x+r.w-2.8,r.y+2.8,'Р',3.3));g.querySelector('title').textContent+=' · руководитель';}
 const open=e=>{e.stopPropagation();onOpen(route,null);};g.onclick=open;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open(e);}};return g;
}
export function renderFerryTerminal(doc,onOpen,occupant=null){
 const f=TERMINAL_DRAFT.ferry,g=svg(doc,'g',{transform:'scale('+U+')','data-partner-site':'ferry',class:'partner-ferry'});
 g.append(svg(doc,'polygon',{points:f.approach.map(x=>x.join(',')).join(' '),fill:'#bdd2d3',stroke:'#547273','stroke-width':.6}),box(doc,f),label(doc,792,233,'Ferry Building',4.6),renderTileIcon(doc,'port',{x:774.2,y:239.6,size:7.8,ink:'#44555a',surface:'#d2e7e5'}),actionSlot(doc,'ferry',onOpen,occupant));
 return g;
}
export function renderRailTerminal(doc,node,{stock,selecting,onOpen,occupant=null}){
 const r=TERMINAL_DRAFT.rail,g=svg(doc,'g',{class:'partner-rail-site',transform:'scale('+U+')','data-partner-site':'rail'});
 const source=svg(doc,'g',{class:'supply-node node-'+node.kind+' e614-node'+(selecting?' source-available':''),'data-delivery-node':node.id,'data-stock-count':stock.length});
 source.append(svg(doc,'title',{},node.name+' · '+stock.join(', ')),box(doc,{...r,h:31.5},{class:'e614-node-box'}),label(doc,732,318.1,'SP Railway',4.3));
 const railKind=renderTileIcon(doc,'rail',{x:715,y:315.2,size:5.4,ink:'#44555a',surface:'#d2e7e5'});railKind.setAttribute('data-logistics-kind-icon','rail');railKind.setAttribute('pointer-events','none');source.append(railKind);
 if(stock.length<=4){for(const [i,[x,y]] of r.supply.entries()){
  source.append(box(doc,{x:x-4,y:y-4,w:8,h:8},{rx:.45,fill:'#edf4ef','stroke-width':.45}));
  if(stock[i])source.append(box(doc,{x:x-3.8,y:y-3.8,w:7.6,h:7.6},{rx:.3,fill:RESOURCE_COLORS[stock[i]],stroke:'#514b43','stroke-width':.4,'data-stock-material':stock[i],'pointer-events':'none'}));
 }}else{
  const types=[...new Set(stock)];types.forEach((type,i)=>{const x=730+(i-(types.length-1)/2)*8.5;source.append(box(doc,{x:x-3,y:327,w:6,h:6},{fill:RESOURCE_COLORS[type],'data-stock-material':type}),label(doc,x,338,stock.filter(t=>t===type).length,4.2));});
 }
 g.append(box(doc,r),source,svg(doc,'line',{x1:718,y1:344,x2:742,y2:344,stroke:'#91aaac','stroke-width':.5}),renderTileIcon(doc,'rail',{x:717.2,y:349,size:5.5,ink:'#44555a',surface:'#d2e7e5'}),actionSlot(doc,'rail',onOpen,occupant));
 return g;
}
export function renderWoodAllocation(doc,root,ports,initial,onChange){
 const control=el(doc,'div','partner-wood-allocation'),choices=new Map();
 control.append(el(doc,'b','','Свободные места дерева в портах'));
 for(const port of ports){
  const row=el(doc,'label','partner-wood-row'),name=el(doc,'span','',port.name+' · '+port.free+' свободно');
  const input=el(doc,'input','');input.type='number';input.min='0';input.max=String(Math.min(3,port.free));input.step='1';input.value=String(initial[port.id]||0);
  input.dataset.partnerWoodPort=port.id;input.setAttribute('aria-label',port.name);choices.set(port.id,input);row.append(name,input);control.append(row);
 }
 const status=el(doc,'small','');control.append(status);root.append(control);
 const update=()=>{const allocation=Object.fromEntries([...choices].map(([id,input])=>[id,Number(input.value)]));const n=Object.values(allocation).reduce((a,b)=>a+b,0);status.textContent=ports.length===0?'Нет свободных мест в портах.':n===3?'3 дерева · денежная награда':n>3?'Максимум 3 кубика':n===0?'Выберите 1–3 кубика':n+' дерева · без денежной награды';onChange(allocation);};
 for(const input of choices.values())input.oninput=update;update();
}
