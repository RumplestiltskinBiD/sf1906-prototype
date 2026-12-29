// Display-only: no engine imports or effects. Card texts are read from the draft registry.
import {PARTNERSHIP_CARDS} from './office-preview/partnership-cards.js?v=routes5';
import {renderTileIcon} from './physical-tile-icons.js?v=dist37';
export const ROUTES=Object.freeze({
 ferry:Object.freeze({label:'Морские',terminal:'Ferry Building',icon:'port'}),
 rail:Object.freeze({label:'Железнодорожные',terminal:'Third & Townsend',icon:'rail'})
});
const translate=s=>s.replace(/\bLumber\b/g,'дерева').replace(/\bSteel\b/g,'стали').replace(/\bVP\b/g,'ВП');
const el=(d,tag,cls,text)=>{const n=d.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const icon=(d,id,label)=>renderTileIcon(d,id,{size:32,ink:'#293b3e',surface:'#f6efdb',label});
export function createCard(d,c){
 const r=ROUTES[c.route];if(!r)throw new Error('Unassigned partnership '+c.id);
 const card=el(d,'article','partner-card');card.dataset.card=c.id;card.dataset.route=c.route;
 const top=el(d,'div','card-top'),route=el(d,'div','route-label');
 route.append(icon(d,r.icon,r.terminal),el(d,'span','',r.terminal));
 top.append(route,el(d,'span','card-id',c.id));
 card.append(top,el(d,'h2','card-name',c.name));
 for(const [key,title,mark] of [['oneOff','Разовая сделка','delivery'],['permanent','Постоянный договор','partnership']]){
  const block=el(d,'section','contract '+key);
  const h=el(d,'h3');if(key==='permanent')h.append(icon(d,mark,'Партнёрство'));h.append(d.createTextNode(title));block.append(h);
  if(c[key].requirementText)block.append(el(d,'p','requirement',translate(c[key].requirementText)));
  const effect=el(d,'p','effect-text');
  const quick=c[key].effect.requiresWorkerAction===false;
  if(quick)effect.append(icon(d,'quick','Быстрое действие без рабочего'));
  const wording=quick?c[key].text.replace(/ без рабочего(?=[:;,])/u,''):c[key].text;
  effect.append(el(d,'span','effect-wording',translate(wording)));block.append(effect);card.append(block);
 }
 card.append(el(d,'div','card-foot',c.id==='T06'?'Параметры предварительные':'ЭПИЦЕНТР · КАНДИДАТ'));
 return card;
}
function mount(d){
 const route=d.getElementById('route'),pick=d.getElementById('card'),zoom=d.getElementById('zoom'),out=d.getElementById('cards');
 function options(){pick.replaceChildren(new Option('Все карты','all'));for(const c of PARTNERSHIP_CARDS.filter(c=>route.value==='all'||c.route===route.value))pick.add(new Option(c.id+' · '+c.name,c.id));}
 function refresh(){out.replaceChildren();out.style.setProperty('--zoom',zoom.value);for(const [key,r] of Object.entries(ROUTES)){
  const list=PARTNERSHIP_CARDS.filter(c=>c.route===key&&(route.value==='all'||route.value===key)&&(pick.value==='all'||pick.value===c.id));if(!list.length)continue;
  const section=el(d,'section','route-section'),heading=el(d,'h2','route-title');
  heading.append(icon(d,r.icon,r.label),d.createTextNode(r.label+' '),el(d,'small','',r.terminal));
  const grid=el(d,'div','route-grid');for(const c of list){
   const wrapper=el(d,'div','candidate'),frame=el(d,'div','card-frame');frame.append(createCard(d,c));wrapper.append(frame);
   const detail=[c.note,c.sharedRule,c.implementationOpenQuestion].filter(Boolean).join(' ');
   if(detail)wrapper.append(el(d,'p','',translate(detail)));
   grid.append(wrapper);
  }section.append(heading,grid);out.append(section);
 }}
 route.onchange=()=>{options();refresh()};pick.onchange=refresh;zoom.onchange=refresh;d.getElementById('print').onclick=()=>window.print();options();refresh();
}
if(typeof document!=='undefined')mount(document);
