// Isolated map-first construction draft. Only the canonical engine starts a building.
import {STANDARD_PROJECTS,projectById,playerWorkers,activeWorker,selectWorker,constructionEligibility,beginConstruction,isStandardProject} from './game-core.js?v=departments20';
import {PLOTS,plotByOrdinal} from './physical-playtest-e614-map.js';
import {RESOURCE_COLORS} from './physical-tile-approved-icons.js?v=departments20';
const node=(tag,cls,text)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(text!=null)a.textContent=text;return a;};
const button=(text,fn,{id='',cls='',disabled=false,attrs={}}={})=>{const b=node('button',cls,text);b.type='button';b.disabled=disabled;if(id)b.id=id;for(const [k,v] of Object.entries(attrs))b.setAttribute(k,v);b.addEventListener('click',fn);return b;};
const live=c=>!['abandoned','redeveloped'].includes(c.status);
const names={Lumber:'Дерево',Masonry:'Камень',Steel:'Сталь'};
const short={Lumber:'Д',Masonry:'К',Steel:'С'};
function materialRow(types){
 const a=node('span','cube-row');for(const t of types){const c=node('span','lab-cube cube-'+t,short[t]);c.style.backgroundColor=RESOURCE_COLORS[t];c.setAttribute('aria-label',names[t]);c.title=names[t];a.append(c);}return a;
}
function landText(check){
 const suffix=check.bureauDiscount>0?' (контракт бюро)':check.e05Subsidy?' (E05)':check.districtLandWaived?' (бесплатная земля)':check.redevelopment?' (перестройка)':'';
 return 'Земля: $'+check.landCost+suffix;
}
const slotKey=t=>t?.slot.id;
export function createConstructionLab({getState,playerId,enter,leave,render,setStatus,districtName,pickWorker,focusMap,onExecute}){
 let projectId=null,target=null,listOpen=false,workerTrials=[],results=new Map();
 const state=()=>getState(),player=()=>state().players[playerId],project=id=>projectById(id,state());
 const projectIds=()=>[...new Set([...player().portfolio.filter(id=>!isStandardProject(id)),...STANDARD_PROJECTS.map(p=>p.id)])].filter(id=>project(id)&&!project(id).retired);
 const canOpen=()=>state().phase==='development'&&!state().activationMainActionUsed&&playerWorkers(state(),playerId).some(w=>!w.used&&!w.jailed);
 function reset(){projectId=null;target=null;listOpen=false;workerTrials=[];results.clear();}
 function freeTargets(){
  const occupancy=new Map(state().constructions.filter(live).map(c=>[c.districtId+'-'+c.plotSlot,c]));
  return PLOTS.filter(p=>!occupancy.has(p.id)).map(slot=>({slot,redevelopId:null}));
 }
 function redevelopmentTargets(){
  return state().constructions.filter(c=>live(c)&&c.status==='complete'&&c.projectId==='wagonboarding'&&c.playerId===playerId).map(c=>({slot:plotByOrdinal(c.districtId,c.plotSlot),redevelopId:c.id})).filter(t=>t.slot);
 }
 function allTargets(){return [...freeTargets(),...redevelopmentTargets()];}
 function resolveTarget(t){return allTargets().find(a=>slotKey(a)===slotKey(t)&&a.redevelopId===t.redevelopId)||null;}
 function eligible(s,id,t){return constructionEligibility(s,playerId,id,t.slot.districtId,{plotSlot:t.slot.ordinal,redevelopId:t.redevelopId});}
 // Work on at most one disposable state per representative per render. The
 // exact plot, fee, requirements, range, contract and eligibility all come from core.
 function prepare(){
  results=new Map();workerTrials=[];
  if(!canOpen())return;
  for(const w of playerWorkers(state(),playerId)){
   if(w.used||w.jailed)continue;
   const copy=structuredClone(state());if(selectWorker(copy,playerId,w.id).ok)workerTrials.push({w,copy});
  }
 }
 function evaluate(id,t){
  if(!id||!t)return null;
  const key=id+'|'+slotKey(t)+'|'+(t.redevelopId||'');if(results.has(key))return results.get(key);
  const check=eligible(state(),id,t),trials=workerTrials.map(({w,copy})=>({w,check:eligible(copy,id,t)})),opts=trials.filter(x=>x.check.ok);
  const selectedWorker=activeWorker(state(),playerId);
  const result={check,opts,best:check.ok?check:opts[0]?.check||(selectedWorker?check:[...trials].sort((a,b)=>a.check.reasons.length-b.check.reasons.length)[0]?.check)||check,kind:check.ok?'available':opts.length?(selectedWorker?'alternate':'available'):'blocked'};
  results.set(key,result);return result;
 }
 function status(t){const r=evaluate(projectId,t);return r?.kind||'neutral';}
 function open({id=null,at=null}={}){
  if(!canOpen()){setStatus('Основное действие уже использовано или нет свободного представителя.');return false;}
  if(at&&!resolveTarget(at)){setStatus('Этот участок недоступен.');return false;}
  reset();projectId=projectIds().includes(id)?id:null;target=at;enter();render();return true;
 }
 function selectProject(id){if(!projectIds().includes(id))return;projectId=id;listOpen=false;render();}
 function selectTarget(t,{fromList=false}={}){const resolved=resolveTarget(t);if(!resolved){setStatus('Этот участок недоступен.');return;}target=resolved;listOpen=false;render();if(fromList)focusMap(target.redevelopId?'building':'plot',target.redevelopId||slotKey(target));}
 function cancel(){reset();leave();render();setStatus('Строительство отменено. Деньги и проекты не изменились.');}
 function confirm(){
  if(!projectId||!target)return;
  const t=resolveTarget(target);if(!t){setStatus('Выбранный участок уже недоступен.');render();return;}
  const check=eligible(state(),projectId,t);
  if(!check.ok){setStatus(check.reasons[0]||'Начать строительство нельзя.');render();return;}
  const before=structuredClone(state()),r=beginConstruction(state(),playerId,projectId,t.slot.districtId,{plotSlot:t.slot.ordinal,redevelopId:t.redevelopId});
  if(!r.ok){setStatus(r.reasons?.[0]||'Начать строительство нельзя.');render();return;}
  reset();onExecute(before,r.construction.id);
  setStatus((r.redevelopment?'Перестройка начата':'Стройка начата')+' · −$'+r.cost+' · представитель #'+r.worker.number);
  render();
 }
 function targetLabel(t){return districtName(t.slot.districtId)+' · участок '+t.slot.ordinal+(t.redevelopId?' · перестройка':'');}
 function priceLine(check){
  const row=node('span','build-quote-inline',landText(check)+' · сбор $'+check.standardFee);
  return row;
 }
 function projectCard(id,at){
  const p=project(id),r=at?evaluate(id,at):null;
  const b=button('',()=>selectProject(id),{cls:'action-card build-project '+(r?.kind==='blocked'?'unavailable':'available'),attrs:{'data-build-project':id}});
  const main=node('span','build-project-copy');main.append(node('b','',p.name),node('small','',p.types?.join(' · ')||p.type));
  const stats=node('span','build-card-stats');stats.append(materialRow(p.materials),node('small','',p.prestige+' VP · доход $'+p.income));
  main.append(stats);if(p.effect)main.append(node('small','build-card-effect',p.effect));
  if(r){
   main.append(priceLine(r.best));
   if(r.kind==='alternate')main.append(node('small','', 'Другой представитель'));
   if(r.kind==='blocked')main.append(node('small','build-block-reason',r.best.reasons[0]||'Недоступно'));
  }
  b.append(main,node('span','arrow','›'));return b;
 }
 function projectList(body){
  body.append(node('h2','',target?'Проекты для участка':'Выберите проект'));
  if(target)body.append(node('div','caption',targetLabel(target)));
  const ids=projectIds();
  for(const [label,group] of [['В офисе',ids.filter(id=>!isStandardProject(id))],['Стандартные проекты',ids.filter(isStandardProject)]]){
   if(!group.length)continue;
   body.append(node('h3','build-group-label',label));
   const cards=node('div','action-cards');let sorted=group;
   if(target)sorted=[...group].sort((a,b)=>Number(evaluate(a,target).kind==='blocked')-Number(evaluate(b,target).kind==='blocked'));
   sorted.forEach(id=>cards.append(projectCard(id,target)));body.append(cards);
  }
 }
 function projectHeader(body,p){
  body.append(node('h2','',p.name));
  const row=node('div','build-materials');row.append(materialRow(p.materials),node('span','caption',p.prestige+' VP · доход $'+p.income));body.append(row);
  if(p.effect){const d=node('details','project-description');d.append(node('summary','','Эффект здания'),node('p','',p.effect));body.append(d);}
 }
 function targetsList(body){
  const group=node('div','build-target-list');
  const possible=allTargets().map(t=>({t,r:evaluate(projectId,t)})).filter(x=>x.r.kind!=='blocked');
  for(const {t,r} of possible){
   const b=button(targetLabel(t),()=>selectTarget(t,{fromList:true}),{cls:'action-card',attrs:{'data-build-target-list':slotKey(t)}});b.append(node('small','', '$'+r.best.cost+(r.kind==='alternate'?' · другой представитель':'')));group.append(b);
  }
  if(!possible.length)group.append(node('p','','Нет подходящих участков. Выберите другой проект.'));
  body.append(group);
 }
 function changeProject(){projectId=null;listOpen=false;render();}
 function changeTarget(){target=null;listOpen=false;render();}
 function renderPanel(root){
  root.replaceChildren();root.classList.add('construction-context');
  const body=node('div','construction-body'),foot=node('div','construction-foot');root.append(body,foot);
  if(!projectId){
   projectList(body);
   const actions=node('div','build-buttons');
   if(target)actions.append(button('Другой участок',changeTarget,{id:'buildChangePlot'}));
   actions.append(button('Отмена',cancel,{id:'cancelBuild'}));foot.append(actions);return;
  }
  const p=project(projectId);
  projectHeader(body,p);
  if(!target){
   body.append(node('p','','Нажмите подсвеченный участок. Зелёный — доступен, янтарный — с другим представителем.'));
   const count=allTargets().filter(t=>status(t)!=='blocked').length;
   body.append(node('div','caption','Подходящих участков: '+count));
   body.append(button(listOpen?'Скрыть список участков':'Выбрать из списка',()=>{listOpen=!listOpen;render();},{id:'buildTargets'}));
   if(listOpen)targetsList(body);
   const actions=node('div','build-buttons');actions.append(button('Другой проект',changeProject,{id:'buildChangeProject'}),button('Отмена',cancel,{id:'cancelBuild'}));foot.append(actions);return;
  }
  body.append(node('div','build-address',targetLabel(target)));
  const r=evaluate(projectId,target),c=r.best;
  const w=activeWorker(state(),playerId);
  if(r.check.ok)body.append(node('div','build-ready','Представитель #'+w.number+' · 1 основное действие'));
  else{
   const message=r.opts.length?(w?'Выберите подходящего представителя':'Выберите представителя'):r.best.reasons.join(' ');
   body.append(node('div',r.opts.length?'caption':'notice build-block-reason',message));
   if(r.opts.length){const workers=node('div','worker-options build-workers');for(const {w} of r.opts)workers.append(button('#'+w.number+' · '+districtName(w.districtId),()=>pickWorker(w.id),{attrs:{'data-build-worker':w.id}}));body.append(workers);}
  }
  if(c.redeemedLumber)body.append(node('div','caption','Повторно используется дерево ×'+c.redeemedLumber));
  if(!c.bureauDiscount&&player().bureauContracts)body.append(node('div','caption','Контракт сохраняется.'));
  const quote=node('div','build-quote');
  quote.append(node('span','build-land',landText(c)),node('span','build-fee','Сбор за оформление: $'+c.standardFee),node('strong','build-total','Итого: $'+c.cost));
  foot.append(node('div','build-confirm-address',targetLabel(target)),quote,button(target.redevelopId?'Начать перестройку':'Начать строительство',confirm,{id:'confirmBuild',cls:'primary',disabled:!r.check.ok}));
  const actions=node('div','build-buttons');actions.append(button('Проект',changeProject,{id:'buildChangeProject'}),button('Участок',changeTarget,{id:'buildChangePlot'}),button('Отмена',cancel,{id:'cancelBuild'}));foot.append(actions);
 }
 return {open,reset,prepare,canOpen,renderPanel,selectTarget,selectProject,freeTargets,redevelopmentTargets,status,projectIds,project,
  get workerOptions(){return projectId&&target?evaluate(projectId,target).opts.map(x=>x.w.id):[];},get projectId(){return projectId;},get target(){return target;},get hint(){return projectId?target?'Проверьте участок и подтвердите':'Выберите подсвеченный участок':target?'Выберите проект для участка':'Выберите проект или свободный участок';}};
}
