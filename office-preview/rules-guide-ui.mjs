import {GUIDE_VERSION,GUIDE_SECTIONS,GUIDE_CATALOGS,newspaperEffectShort,officeNeedLabel} from './rules-guide-content.mjs?v=production50';
import {projectById,RESOURCE_PRICES,STANDARD_PROJECT_FEE,LAND_VALUE_COMPLETION_CHANGE} from './game-core.js?v=production50';
import {TILE_ICONS,TILE_ICON_GROUPS,renderTileIcon,materialIconId,categoryIconId,RESOURCE_COLORS} from './physical-tile-icons.js?v=production50';
import {BUILDING_TYPE_COLORS} from './building-type-palette.js';
import {renderGoalCard} from './goal-card-view.js?v=production50';

const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
const button=(text,cls,fn)=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',fn);return b};
const icon=(id,{ink='#f6ead0',surface='#38564d',size=30,label}={})=>renderTileIcon(document,id,{size,ink,surface,label,decorative:!label});
const chip=(id,label,opts={})=>{const n=el('span','rg-chip');n.append(icon(id,{size:23,...opts}),el('span','',label));return n};
const iconBox=(id,opts)=>{const b=el('span','rg-icon');b.append(icon(id,opts));return b};
const normalize=s=>String(s??'').toLocaleLowerCase('ru').replace(/ё/g,'е');
const searchable=x=>normalize(JSON.stringify(x));
const aliases={start:'порядок раунд влияние начало конец',hall:'аукцион торги рынок мэрия драфт проект',workers:'рабочий работник ход представитель',construction:'строить стройка дом земля контракт склад',delivery:'доставка перевозка воз повозка логистика погрузка разгрузка транспорт',trade:'пиво хлеб деньги товар ферма рыба пекарня артель инкам',goals:'цели задача очки',science:'наука исследование технология',office:'офис лидер директор планшет отдел',news:'газета событие',crime:'арест полиция штраф звезды',end:'финиш конец очки склад доход',buildings:'постройки тайлы каталог',icons:'иконки значки символы обозначения'};
export function searchGuide(query){
 const words=normalize(query).trim().split(/\s+/).filter(Boolean);
 if(!words.length)return [];
 const matches=x=>words.every(w=>x.includes(w));
 const results=[];
 for(const s of GUIDE_SECTIONS){
  if(matches(searchable(s)+' '+aliases[s.id]))results.push({section:s.id,title:s.title,description:s.description});
  for(const item of (GUIDE_CATALOGS[s.catalog]||[])){
   if(matches(searchable(item)))results.push({section:s.id,item:item.id,title:item.name||item.title,description:s.title});
  }
 }
 for(const i of TILE_ICONS.filter(i=>i.id!=='unknown'&&i.designStatus!=='candidate'))if(matches(searchable(i)))results.push({section:'icons',item:i.id,title:i.label,description:'Обозначения'});
 return results;
}
function renderRow(data){
 const n=el('article','rg-rule');n.append(iconBox(data.icon),el('div','rg-rule-text'));
 const t=n.lastChild;t.append(el('h3','',data.title));
 for(const line of data.lines)t.append(el('p','',line));
 return n;
}
function renderExample(ex){
 const n=el('aside','rg-example');n.append(el('small','rg-kicker','ПРИМЕР'),el('h3','',ex.title));
 const flow=el('div','rg-flow');flow.setAttribute('aria-label',ex.steps.map(s=>s.label+' '+(s.amount||'')).join(' → '));
 ex.steps.forEach((s,i)=>{
  if(i)flow.append(el('span','rg-arrow','→'));
  const box=el('div','rg-step');box.append(icon(s.icon,{ink:'#365348',surface:'#f4eedf',size:34}),el('b','',s.label));
  if(s.amount)box.append(el('span','rg-amount',s.amount));
  flow.append(box);
 });
 n.append(flow,el('p','',ex.text));return n;
}
function detail(id,label,sub,content){
 const d=el('details','rg-detail');d.id='rg-item-'+id;
 const sum=el('summary','');sum.append(el('b','',label));if(sub)sum.append(el('small','',sub));d.append(sum);
 // Lazy card rendering; only expand entries the player wants to read.
 d.addEventListener('toggle',()=>{if(d.open&&d.childElementCount===1)d.append(content())});
 return d;
}
function field(name,text){const n=el('p','rg-field');n.append(el('b','',name+' · '),document.createTextNode(text));return n}
function rewardLine(cash,vp,inf){const n=el('div','rg-chips');if(cash)n.append(chip('money','+$'+cash));if(vp)n.append(chip('vp','+'+vp+' VP'));if(inf)n.append(chip('influence','+'+inf+' Влияние'));return n}
function buildingCard(base,state){
 const p=projectById(base.id,state)||base, n=el('div','rg-detail-body');
 const cat=el('div','rg-chips');for(const type of p.types||[])cat.append(chip('completion',type,{ink:BUILDING_TYPE_COLORS[type],surface:'#f6ead0'}));n.append(cat);
 const resources=el('div','rg-chips');for(const type of p.materials||[])resources.append(chip(materialIconId(type),type==='Lumber'?'Дерево':type==='Masonry'?'Камень':'Сталь',{ink:RESOURCE_COLORS[type],surface:'#33423f'}));n.append(resources);
 const values=el('div','rg-chips');values.append(chip('bid',p.standard?'Сбор $'+STANDARD_PROJECT_FEE:'Старт $'+p.open),chip('income',p.completionIncomeByCategory?'По условию':p.id==='wagonboarding'?'$1–3/год':'$'+p.income+'/год'),chip('vp',p.prestige+' VP'));
 if(p.risk?.fire)values.append(chip('fire','П '+(p.risk.fire>0?'+':'')+p.risk.fire));
 if(p.risk?.earthquake)values.append(chip('earthquake','У '+(p.risk.earthquake>0?'+':'')+p.risk.earthquake));
 if(LAND_VALUE_COMPLETION_CHANGE[p.id])values.append(chip('land','Земля '+(LAND_VALUE_COMPLETION_CHANGE[p.id]>0?'+':'')+LAND_VALUE_COMPLETION_CHANGE[p.id]));
 n.append(values);
 if(p.requires)n.append(field('Требования',p.requires));
 if(p.benefit)n.append(field('Эффект',p.benefit));
 if(p.actionText&&p.actionText!=='—')n.append(field('Действие',p.actionText));
 if(p.limits&&p.limits!=='Нет дополнительных ограничений.')n.append(field('Ограничения',p.limits));
 return n;
}
function catalogContent(s,state){
 const box=el('div','rg-catalog');
 if(s.catalog==='goals'){
  for(const g of GUIDE_CATALOGS.goals)box.append(detail(g.id,g.name,g.id+' · '+g.reward.prestige+' VP',()=>{
   const n=el('div','rg-detail-body rg-goal-illustration');n.append(renderGoalCard(g));return n;
  }));
 }else if(s.catalog==='science'){
  for(const r of GUIDE_CATALOGS.science)box.append(detail(r.id,r.name,r.id+' · $'+r.fundingCost+' · '+r.sponsorReward.vp+' VP',()=>{
   const n=el('div','rg-detail-body');n.append(field('Стоимость','$'+r.fundingCost),rewardLine(0,r.sponsorReward.vp,r.sponsorReward.influence),field('Требование',r.requirementText),field('Эффект',r.effectText));if(r.id==='R08')n.append(el('p','rg-note','Бонус фазы II пока только в отдельной лаборатории.'));return n;
  }));
 }else if(s.catalog==='office'){
  for(const d of GUIDE_CATALOGS.office){
   const n=el('article','rg-department');n.id='rg-item-'+d.id;n.append(el('h3','',d.name));
   if(!d.tiers.length)n.append(el('p','rg-note','Не внедрено: ожидает партнёрства.'));
   for(const [i,t] of d.tiers.entries()){
    const x=el('div','rg-tier');x.append(el('small','rg-kicker','УРОВЕНЬ '+['I','II','III'][i]+' · +'+t.needs.length+' ДОК.'));
    const needs=el('div','rg-chips');for(const k of t.needs)needs.append(chip(k==='research'?'research':k==='partner'?'partnership':k==='goal'?'goal':'completion',officeNeedLabel(k),BUILDING_TYPE_COLORS[k]?{ink:BUILDING_TYPE_COLORS[k],surface:'#f6ead0'}:{}));
    x.append(needs,el('b','',t.title),el('p','',t.text));n.append(x);
   }
   box.append(n);
  }
 }else if(s.catalog==='news'){
  for(const c of GUIDE_CATALOGS.news)box.append(detail(c.id,c.title,c.id+' · '+c.category,()=>{
   const n=el('div','rg-detail-body');n.append(el('p','',newspaperEffectShort(c)),el('p','rg-note','Полный текущий эффект, доступность мер и специальные условия показаны в газете во время партии.'));return n;
  }));
 }else if(s.catalog==='buildings'){
  for(const p of GUIDE_CATALOGS.buildings)box.append(detail(p.id,p.name,p.types.join(' + ')+' · '+p.materials.length+' мат.',()=>buildingCard(p,state)));
 }else if(s.catalog==='icons'){
  for(const group of TILE_ICON_GROUPS){
   const list=el('div','rg-symbols');box.append(el('h3','rg-group-title',group.label),list);
   for(const i of TILE_ICONS.filter(i=>i.group===group.id&&i.id!=='unknown'&&i.designStatus!=='candidate')){
    const n=el('article','rg-symbol');n.id='rg-item-'+i.id;
    const type=Object.keys(BUILDING_TYPE_COLORS).find(k=>categoryIconId(k)===i.id);
    n.append(iconBox(type?'completion':i.id,type?{ink:BUILDING_TYPE_COLORS[type],surface:'#f6ead0',size:36}:{size:36}),el('div',''));
    n.lastChild.append(el('b','',i.label),el('p','',type?'Цвет категории; готовое здание обозначается галочкой.':i.description));list.append(n);
   }
  }
  const n=el('div','rg-note');n.textContent='Розовые кубики — общий товар (пиво, хлеб, ферма, рыба). Белый камень, коричневое дерево и серо-синяя сталь — стройматериалы. Рамка со слотом рабочего означает действие, требующее представителя. П и У на карте — накопленные риски всего района, а на тайле — вклад здания.';box.prepend(n);
 }
 return box;
}

export function mountRulesGuide(dialog,{getState,onClose=()=>{}}){
 const nav=dialog.querySelector('#rulesNav'),body=dialog.querySelector('#rulesBody'),input=dialog.querySelector('#rulesSearch'),back=dialog.querySelector('#rulesBack'),title=dialog.querySelector('#rulesSectionTitle');
 let trigger=null;
 const goto=(id,item=null)=>{
  const section=GUIDE_SECTIONS.find(s=>s.id===id);if(!section)return;
  input.value='';dialog.dataset.mode='section';title.textContent=section.title;back.hidden=false;
  for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-current',b.dataset.section===id?'true':'false');
  body.replaceChildren(el('div','rg-section-lead',section.description));
  section.rows.forEach(r=>body.append(renderRow(r)));
  for(const e of section.examples||[])body.append(renderExample(e));
  if(section.catalog){
   body.append(el('h3','rg-catalog-title',section.catalog==='icons'?'Легенда':section.catalog==='office'?'Требования и действия':'Карты и эффекты'));
   body.append(catalogContent(section,getState()));
  }
  body.scrollTop=0;
  if(item){
   const target=dialog.querySelector('#rg-item-'+CSS.escape(item));
   if(target){if(target.tagName==='DETAILS')target.open=true;requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));}
  }
 };
 const overview=()=>{
  input.value='';dialog.dataset.mode='overview';title.textContent='Разделы правил';back.hidden=true;
  nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-current','false'));
  body.replaceChildren(el('div','rg-intro','Выберите раздел или найдите нужный термин, здание или карту.'));
  const grid=el('div','rg-grid');for(const s of GUIDE_SECTIONS){
   const b=button('','rg-topic',()=>goto(s.id));b.append(iconBox(s.icon),el('div',''));b.lastChild.append(el('b','',s.title),el('small','',s.description));grid.append(b);
  }body.append(grid);body.scrollTop=0;
 };
 for(const s of GUIDE_SECTIONS){
  const b=button('','rg-nav-item',()=>goto(s.id));b.dataset.section=s.id;b.append(icon(s.icon,{size:22}),el('span','',s.title));nav.append(b);
 }
 input.addEventListener('input',()=>{
  const q=input.value.trim();if(!q){overview();return}
  dialog.dataset.mode='search';back.hidden=false;title.textContent='Результаты поиска';body.replaceChildren();
  const results=searchGuide(q);body.append(el('p','rg-search-count',results.length?'Найдено: '+results.length:'Ничего не найдено. Попробуйте другой термин.'));
  results.forEach(r=>{const b=button('','rg-result',()=>goto(r.section,r.item));b.append(el('b','',r.title),el('small','',r.description));body.append(b);});body.scrollTop=0;
 });
 back.addEventListener('click',overview);
 dialog.querySelector('#rulesClose').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{trigger?.focus();onClose();});
 dialog.querySelector('#rulesVersion').textContent=GUIDE_VERSION+' · Фаза I';
 return {open(){if(dialog.open)return;trigger=document.activeElement;overview();dialog.showModal();dialog.querySelector('#rulesClose').focus();}};
}
