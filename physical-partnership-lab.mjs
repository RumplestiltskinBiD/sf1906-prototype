// Display-only: no engine imports or effects. Card texts are read from the draft registry.
import {PARTNERSHIP_CARDS} from './office-preview/partnership-cards.js?v=routes7';
import {renderTileIcon} from './physical-tile-icons.js?v=dist37';
export const ROUTES=Object.freeze({
 ferry:Object.freeze({label:'Морские',terminal:'Ferry Building',icon:'port'}),
 rail:Object.freeze({label:'Железнодорожные',terminal:'Third & Townsend',icon:'rail'})
});
const translate=s=>s.replace(/\bLumber\b/g,'дерева').replace(/\bSteel\b/g,'стали').replace(/\bVP\b/g,'ВП');
const el=(d,tag,cls,text)=>{const n=d.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const icon=(d,id,label)=>renderTileIcon(d,id,{size:32,ink:'#293b3e',surface:'#f6efdb',label});
// Finance amounts are rendered from the draft registry, not hardcoded card values.
function financeVisual(d,rule){
 const e=rule.effect,credit=e.type==='finance-agreement'&&Number.isFinite(e.amount),investor=e.type==='partner-income-bonus';
 if(!credit&&!investor)return null;
 const container=el(d,'div','finance-visual'),row=el(d,'div','finance-row');
 const add=(id,amount,label)=>{const item=el(d,'span','finance-stat');item.append(icon(d,id,label),el(d,'b','',amount));row.append(item)};
 if(credit){add('credit','+$'+e.amount,'Кредит: получить '+e.amount+' долларов');add('income','−'+e.annualIncomeDeduction,'Снижение дохода на '+e.annualIncomeDeduction);}
 else add('income','+'+e.annualIncomeBonus,'Увеличение дохода на '+e.annualIncomeBonus);
 container.append(row,el(d,'p','finance-duration',credit?'Снижение дохода до конца партии.':'Пока партнёр в офисе.'));
 return container;
}
// Steel tiers are shown directly from the contract data.
function constructionVisual(d,rule){
 if(!Array.isArray(rule.effect.rewardsBySteel))return null;
 const container=el(d,'div','steel-contract');
 container.append(el(d,'p','steel-caption',rule.effect.frequency==='once-per-game-year'?'Раз в год за 1 своё новое готовое здание:':'За 1 своё новое готовое здание:'));
 const table=el(d,'div','steel-rewards');
 for(const tier of rule.effect.rewardsBySteel){
  const row=el(d,'div','steel-tier'),steel=el(d,'span','steel-count');
  steel.append(icon(d,'steel','Сталь в рецепте'),el(d,'b','',String(tier.steel)));
  row.append(steel,el(d,'b','steel-cash','+$'+tier.money));
  const vp=el(d,'span','steel-vp');if(tier.vp)vp.append(icon(d,'vp','Победные очки'),el(d,'b','','+'+tier.vp));row.append(vp);
  table.append(row);
 }
 container.append(table);return container;
}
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
  const finance=financeVisual(d,c[key]);if(finance){block.append(finance);card.append(block);continue;}
  const construction=constructionVisual(d,c[key]);if(construction){block.append(construction);card.append(block);continue;}
  const effect=el(d,'p','effect-text');
  const quick=c[key].effect.requiresWorkerAction===false;
  if(quick)effect.append(icon(d,'quick','Быстрое действие без рабочего'));
  const wording=quick?c[key].text.replace(/ без рабочего(?=[:;,])/u,''):c[key].text;
  effect.append(el(d,'span','effect-wording',translate(wording)));block.append(effect);card.append(block);
 }
 card.append(el(d,'div','card-foot',c.oneFinancialAgreementPerPlayerPerGame?'1 финансовый договор за партию':c.id==='T06'?'Параметры предварительные':'ЭПИЦЕНТР · КАНДИДАТ'));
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
