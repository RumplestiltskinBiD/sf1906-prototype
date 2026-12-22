// UI-only delivery draft for the isolated UX lab. All final costs, route,
// capacity, target legality and effects use the existing game-core functions.
import {LOGISTICS_NODES,NEUTRAL_MATERIAL_SUPPLIERS,completedWarehouses,completedIndustrialProducers,deliverySourceInfo,deliveryHaulerProfiles,deliveryNeighbors,deliveryPlanCost,deliveryPickups,deliveryAllCargo,validateDeliveryPlan,executeDelivery,canUseFreeAction,currentDeliveryKey,projectById,warehouseInventory,warehouseStorageCapacity,deliveryWarehouseReady,CONSTRUCTION_STAGING_CAPACITY} from './game-core.js?v=physical-playtest-e614-r9';
import {RESOURCE_COLORS} from './physical-tile-approved-icons.js';
const TYPES=['Lumber','Masonry','Steel'];
const labels={Lumber:'Дерево',Masonry:'Камень',Steel:'Сталь'};
const short={Lumber:'Д',Masonry:'К',Steel:'С'};
const reasons={capital:'Недостаточно денег',unassigned:'Разгрузите весь груз',capacity:'Не более 3 кубиков одновременно','source-stock':'Груз закончился','target-capacity':'Нет места для этого груза','target-material':'Материал не нужен','target-route':'Цель не на маршруте','same-warehouse':'Нельзя вернуть груз в склад-источник','unload-before-pickup':'Груз нужно сначала погрузить','duplicate-pickup':'Источник уже использован на этой остановке','delivery-once-per-activation':'Доставка уже выполнена','not-active-player':'Нет доступной активации',route:'Выберите соседний район'};
const same=(a,b)=>a?.kind===b?.kind&&a?.id===b?.id;
const count=(arr,type)=>arr.filter(x=>x===type).length;
const remove=(arr,type)=>{const i=arr.indexOf(type);if(i>=0)arr.splice(i,1);};
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;};
const btn=(txt,fn,{id='',cls='',disabled=false,attr={}}={})=>{const b=el('button',cls,txt);b.type='button';if(id)b.id=id;b.disabled=disabled;for(const [k,v] of Object.entries(attr))b.setAttribute(k,v);b.addEventListener('click',fn);return b;};
const cube=(type)=>{const chip=el('span','lab-cube cube-'+type,short[type]);chip.style.backgroundColor=RESOURCE_COLORS[type];chip.title=labels[type];return chip;};
export function createDeliveryLab({getState,playerId,render,setStatus,enter,leave,onExecute,districtName,focusMap}){
 let draft=null,view='sources',focus=null,extra=null,history=[],showNeighbors=false,showTargets=false,showSources=false,routeExpanded=false,completed=null;
 const state=()=>getState(), con=id=>state().constructions.find(c=>c.id===id);
 const carrier=()=>deliveryHaulerProfiles(state())[0];
 const canStart=()=>canUseFreeAction(state(),playerId)&&state().lastDeliveryKey!==currentDeliveryKey(state(),playerId);
 const sourceInfo=source=>deliverySourceInfo(state(),playerId,source);
 const last=()=>draft?.route.at(-1);
 const routeIndex=()=>draft.route.length-1;
 const compact=()=>view==='route'&&!focus&&!showNeighbors&&!showTargets&&!showSources&&!routeExpanded;
 function clearRoutePanels(){showNeighbors=showTargets=showSources=routeExpanded=false;}
 function toggleRouteDetails(){if(compact())routeExpanded=true;else{focus=null;clearRoutePanels();}render();}
 function routeMap(){focus=null;clearRoutePanels();render();}
 const sources=()=>[
  ...LOGISTICS_NODES.map(n=>({kind:'node',id:n.id})),
  ...NEUTRAL_MATERIAL_SUPPLIERS.map(n=>({kind:'supplier',id:n.id})),
  ...completedWarehouses(state(),playerId).map(c=>({kind:'warehouse',id:c.id})),
  ...completedIndustrialProducers(state()).map(c=>({kind:'industry',id:c.id}))
 ].map(s=>({source:s,info:sourceInfo(s)})).filter(x=>x.info);
 const assigned=()=>draft?.drops.flatMap(d=>d.materials)||[];
 function aboard(){const cargo=deliveryAllCargo(draft);for(const t of assigned())remove(cargo,t);return cargo;}
 function snapshot(){return structuredClone({draft,view,focus,extra,showNeighbors,showTargets,showSources,routeExpanded});}
 function remember(){history.push(snapshot());}
 function restore(s){({draft,view,focus,extra,showNeighbors,showTargets,showSources,routeExpanded}=s);}
 function reset(){draft=null;view='sources';focus=null;extra=null;history=[];completed=null;clearRoutePanels();}
 function start(){if(!canStart()){setStatus('Доставка уже выполнена в этой активации.');return;}reset();enter();render();}
 function cancel(){reset();leave();render();setStatus('Доставка отменена. Деньги и ресурсы не изменились.');}
 function sourceRemaining(source,type){
  const info=sourceInfo(source);if(!info)return 0;
  if(info.unlimited)return info.resource===type?carrier().capacity:0;
  const already=draft?deliveryPickups(draft).filter(p=>same(p.source,source)).flatMap(p=>p.cargo):[];
  return Math.max(0,count(info.inventory,type)-count(already,type));
 }
 function sourceStatus(source){
  if(!canStart())return 'Доставка уже выполнена';
  const info=sourceInfo(source);if(!info)return 'Источник недоступен';
  if(!draft)return info.inventory.length?'':'Нет груза';
  if(view==='load')return same(draft.source,source)?'Выбранный источник':'Сначала закончите выбор груза';
  if(view==='extra')return same(extra?.source,source)?'Выбранный источник':'Сначала закончите погрузку';
  if(info.districtId!==last())return 'Источник в другом районе';
  if(aboard().length>=carrier().capacity)return 'Перевозчик заполнен';
  if(deliveryPickups(draft).some(p=>same(p.source,source)&&p.routeIndex===routeIndex()))return 'Уже погружено на этой остановке';
  if(!TYPES.some(t=>sourceRemaining(source,t)>0))return 'Нет груза';
  return '';
 }
 function selectSource(source,{fromList=false}={}){
  const info=sourceInfo(source);if(!info)return;
  if(!canStart()){setStatus('Доставка уже выполнена в этой активации.');return;}
  if(!draft){
   if(!info.inventory.length){setStatus('В источнике нет груза.');return;}
   reset();enter();draft={playerId,source:{...source},haulerId:carrier().id,cargo:[],route:[info.districtId],pickups:[],drops:[]};view='load';render();if(fromList)focusMap('source',source.id);return;
  }
  if(view==='load'&&same(source,draft.source)||view==='extra'&&same(source,extra?.source))return;
  const why=sourceStatus(source);if(why){setStatus(why);return;}
  remember();extra={source:{...source},routeIndex:routeIndex(),cargo:[]};view='extra';focus=null;clearRoutePanels();render();if(fromList)focusMap('source',source.id);
 }
 function canAdd(type){
  if(view==='load'){const info=sourceInfo(draft.source);return draft.cargo.length<carrier().capacity&&count(draft.cargo,type)<count(info.inventory,type);}
  if(view==='extra')return aboard().length+extra.cargo.length<carrier().capacity&&count(extra.cargo,type)<sourceRemaining(extra.source,type);
  return false;
 }
 function changeCargo(type,add){
  const cargo=view==='load'?draft.cargo:extra?.cargo;if(!cargo)return;
  if(add&&!canAdd(type)||!add&&!cargo.includes(type))return;
  remember();if(add)cargo.push(type);else remove(cargo,type);render();
 }
 function next(){
  if(view==='load'&&draft.cargo.length){remember();view='route';focus=null;clearRoutePanels();render();}
  else if(view==='extra'&&extra.cargo.length){remember();draft.pickups.push(extra);extra=null;view='route';focus=null;clearRoutePanels();render();}
 }
 function move(id,{fromList=false}={}){
  if(view!=='route')return;
  if(id===last())return;
  if(!deliveryNeighbors(last()).includes(id)){setStatus('Маршрут: выберите соседний район.');return;}
  remember();draft.route.push(id);focus=null;clearRoutePanels();render();if(fromList)focusMap('district',id);
 }
 function dropsFor(id,kind){return draft.drops.filter(d=>d.id===id&&d.kind===kind).flatMap(d=>d.materials);}
 function targetKinds(c){
  if(!c||c.playerId!==playerId||!draft)return [];
  const out=[];
  if(c.status==='under-construction')out.push('construction');
  if(warehouseStorageCapacity(c)>0&&deliveryWarehouseReady(state(),c,draft.route,draft.drops,routeIndex())&&!deliveryPickups(draft).some(p=>p.source.kind==='warehouse'&&p.source.id===c.id))out.push('warehouse');
  return out;
 }
 function canDrop(c,kind,type){
  if(!draft||view!=='route'||c.districtId!==last()||!aboard().includes(type)||!targetKinds(c).includes(kind))return false;
  const planned=dropsFor(c.id,kind);
  if(kind==='warehouse')return warehouseInventory(c).length+planned.length<warehouseStorageCapacity(c);
  const recipe=projectById(c.projectId,state()).materials||[], staged=[...(c.materialsDelivered||[]),...planned];
  if(count(staged,type)>=count(recipe,type))return false;
  if(staged.length<CONSTRUCTION_STAGING_CAPACITY)return true;
  // Match the existing staged-construction UI guard; the core validates
  // the complete recipe and all segments at confirmation.
  const next=[...staged,type],remaining=aboard();remove(remaining,type);
  return TYPES.every(t=>Math.max(0,count(recipe,t)-count(next,t))<=count(remaining,t));
 }
 function targetSummary(c){
  if(c.status==='under-construction'){
   const recipe=projectById(c.projectId,state()).materials||[],staged=[...(c.materialsDelivered||[]),...dropsFor(c.id,'construction')];
   return TYPES.flatMap(t=>Array(Math.max(0,count(recipe,t)-count(staged,t))).fill(t));
  }
  return [];
 }
 function selectTarget(id,{fromList=false}={}){
  if(view!=='route')return false;
  const c=con(id);if(!c||!targetKinds(c).length){setStatus('Здесь нет подходящей точки разгрузки.');return true;}
  if(c.districtId!==last()){
   if(!deliveryNeighbors(last()).includes(c.districtId)){setStatus('Сначала проложите маршрут до '+districtName(c.districtId)+'.');return true;}
   remember();draft.route.push(c.districtId);
  }
  focus=id;clearRoutePanels();render();
  // Reframe after opening the unload panel; map taps keep the existing scale.
  focusMap('building',id,{zoomIn:fromList});return true;
 }
 function addDrop(id,kind,type){
  const c=con(id);if(!c||!canDrop(c,kind,type))return;
  remember();let d=draft.drops.find(d=>d.id===id&&d.kind===kind&&d.routeIndex===routeIndex());
  if(!d){d={id,kind,routeIndex:routeIndex(),materials:[]};draft.drops.push(d);}
  d.materials.push(type);render();
 }
 function plan(){if(!draft)return null;return view==='extra'&&extra.cargo.length?{...draft,pickups:[...draft.pickups,extra]}:draft;}
 const quote=()=>draft?deliveryPlanCost(state(),plan()):null;
 const check=()=>draft&&view==='route'?validateDeliveryPlan(state(),draft):null;
 function undoDraft(){if(!history.length)return;restore(history.pop());render();}
 function confirm(){
  const valid=check();if(!valid?.ok){setStatus(reasons[valid?.reason]||'Проверьте маршрут и груз.');return;}
  const before=structuredClone(state()),r=executeDelivery(state(),draft);
  if(!r.ok){setStatus(reasons[r.reason]||'Доставка не выполнена');return;}
  const deliveryCount=deliveryAllCargo(draft).length;
  completed={cost:r.cost.total,count:deliveryCount,completed:r.completed||[],route:[...draft.route]};
  draft=null;view='done';extra=null;focus=null;history=[];onExecute(before,'Доставка');render();setStatus('Рейс выполнен · '+deliveryCount+' куб. · −$'+r.cost.total);
 }
 function cargoLine(cargo,text){const row=el('div','cargo-line');row.append(el('span','caption',text));const icons=el('span','cube-row');for(const t of cargo)icons.append(cube(t));row.append(icons);return row;}
 function costLine(){
  const q=quote(),c=el('div','delivery-quote');
  if(!q)return c;
  const row=el('div','quote-terms');row.append(el('span','','Найм $'+q.haulerCost),el('span','','Дорога $'+q.routeCost),el('span','','Груз $'+q.materialCost));
  if(q.loadingCost)row.append(el('span','','Догрузка $'+q.loadingCost));
  if(q.marineSurcharge)row.append(el('span','','Надбавка $'+q.marineSurcharge));
  if(q.stolenLotCost)row.append(el('span','','Выкуп $'+q.stolenLotCost));
  c.append(row,el('strong','quote-total','Итого $'+q.total));c.dataset.total=q.total;return c;
 }
 function sourceCard({source,info}){
  const blocked=!!sourceStatus(source);
  const b=btn('',()=>selectSource(source,{fromList:true}),{cls:'action-card '+(blocked?'unavailable':'available'),disabled:blocked,attr:{'data-delivery-source-list':source.id}});
  const main=el('span');main.append(el('b','',info.name),el('small','',districtName(info.districtId)+(info.unlimited?' · безлимитно':info.inventory.length?' · '+info.inventory.length+' куб.':' · пусто')));
  b.append(main);const row=el('span','cube-row');for(const t of TYPES)if(info.inventory.includes(t))row.append(cube(t));b.append(row);return b;
 }
 // Preserve scroll on repeated cargo edits at the same stop. New stops,
 // sources and newly opened lists reset intentionally. Never scroll the page.
 function renderPanel(root){
  const key=[view,view==='extra'?extra?.source.id:draft?.source.id,last(),focus,showNeighbors,showTargets,showSources,routeExpanded].join('|');
  const previous=root.querySelector('.delivery-body'),offset=root.dataset.deliveryPanelKey===key?previous?.scrollTop||0:0;
  renderPanelContent(root);root.dataset.deliveryPanelKey=key;
  const body=root.querySelector('.delivery-body');if(body)body.scrollTop=offset;
 }
 function renderPanelContent(root){
  root.replaceChildren();root.classList.add('delivery-context');
  const body=el('div','delivery-body'),foot=el('div','delivery-foot');root.append(body,foot);
  if(view==='done'){
   body.append(el('h2','','Доставка выполнена'),el('div','effect',completed.count+' куб. · −$'+completed.cost));
   if(completed.completed.length)body.append(el('p','','Стройка завершена. Все изменения применены игровым ядром.'));
   body.append(el('p','','Основное действие осталось доступно, если его ещё не использовали.'));
   foot.append(btn('К действиям',()=>{reset();leave();render();},{cls:'primary'}));return;
  }
  if(view==='sources'){
   body.append(el('h2','','Выберите источник'),el('p','','Нажмите на порт, поставщика или склад на карте. Представитель не нужен.'));
   const list=el('div','action-cards');for(const item of sources().sort((a,b)=>Number(!!sourceStatus(a.source))-Number(!!sourceStatus(b.source))))list.append(sourceCard(item));body.append(list);
   foot.append(btn('Отмена',cancel,{id:'cancelDelivery'}));return;
  }
  const load=view==='load'||view==='extra',src=sourceInfo(view==='extra'?extra.source:draft.source);
  if(load){
   body.append(el('h2','delivery-load-title',src.name));
   const chosen=view==='extra'?extra.cargo:draft.cargo;
   body.append(cargoLine(view==='extra'?[...aboard(),...chosen]:chosen,'На борту '+(view==='extra'?aboard().length+chosen.length:chosen.length)+'/'+carrier().capacity));
   const controls=el('div','cargo-controls');
   for(const t of TYPES){
    if(!src.inventory.includes(t))continue;
    const row=el('div','cargo-control');
    const availableCount=view==='extra'?sourceRemaining(extra.source,t):count(src.inventory,t);
    const name=el('span');name.append(cube(t),el('span','',labels[t]),el('small','caption',src.unlimited?'∞':'доступно '+availableCount));row.append(name);
    row.append(btn('−',()=>changeCargo(t,false),{disabled:!chosen.includes(t),attr:{'data-remove-cargo':t,'aria-label':'Убрать '+labels[t]}}),el('strong','',count(chosen,t)),btn('+',()=>changeCargo(t,true),{disabled:!canAdd(t),attr:{'data-add-cargo':t,'aria-label':'Погрузить '+labels[t]}}));
    controls.append(row);
   }
   body.append(controls,el('div','caption delivery-source-caption',districtName(src.districtId)+' · '+carrier().name));
   const actions=el('div','delivery-action-row');actions.append(btn(view==='extra'?'Погрузить и продолжить':'К маршруту',next,{id:'deliveryNext',cls:'primary',disabled:!chosen.length}),btn('Отмена',view==='extra'?()=>{extra=null;view='route';clearRoutePanels();render();}:cancel,{id:'cancelDelivery'}));foot.append(costLine(),actions);return;
  }
  const heading=el('div','delivery-route-heading');heading.append(el('h2','',districtName(last())),cargoLine(aboard(),'На борту '+aboard().length+'/'+carrier().capacity));body.append(heading);
  const route=el('div','route-trail');for(const [i,d] of draft.route.entries()){if(i)route.append(el('span','','›'));route.append(el('span',i===draft.route.length-1?'current':'',districtName(d)));}
  if(focus){
   const c=con(focus);if(c){const target=el('div','drop-target');target.append(el('h3','',projectById(c.projectId,state()).name));
    if(c.status==='under-construction'){const need=targetSummary(c);target.append(cargoLine(need,need.length?'Нужно на стройку':'Рецепт собран'));}
    for(const kind of targetKinds(c)){
     const row=el('div','drop-controls');row.append(el('span','caption',kind==='construction'?'В стройку':'На хранение'));
     for(const t of TYPES){const b=btn('+'+short[t],()=>addDrop(c.id,kind,t),{disabled:!canDrop(c,kind,t),attr:{'data-unload':t,'data-target-kind':kind,'aria-label':'Разгрузить '+labels[t]+(kind==='warehouse'?' на склад':' в стройку')}});row.append(b);}target.append(row);
    }
    body.append(target);
   }
  }
  const local=sources().filter(x=>x.info.districtId===last()&&!sourceStatus(x.source));
  const targets=state().constructions.filter(c=>(c.districtId===last()||deliveryNeighbors(last()).includes(c.districtId))&&targetKinds(c).length);
  function toggleList(which){
   const was={neighbors:showNeighbors,targets:showTargets,sources:showSources}[which];
   focus=null;clearRoutePanels();
   if(!was){if(which==='neighbors')showNeighbors=true;else if(which==='targets')showTargets=true;else showSources=true;}
   render();
  }
  const toggles=el('div','delivery-toggles route-navigation');
  toggles.append(btn('Районы '+(showNeighbors?'▴':'▾'),()=>toggleList('neighbors'),{id:'deliveryNeighbors'}),btn('Разгрузка '+(showTargets?'▴':'▾'),()=>toggleList('targets'),{id:'deliveryTargets'}));
  if(local.length)toggles.append(btn('Догрузить '+(showSources?'▴':'▾'),()=>toggleList('sources'),{id:'deliverySourcesList'}));
  if(focus)toggles.append(btn('К карте',routeMap,{id:'deliveryRouteMap'}));
  body.append(toggles);
  if(showNeighbors){const list=el('div','route-choices');for(const id of deliveryNeighbors(last()))list.append(btn(districtName(id),()=>move(id,{fromList:true}),{attr:{'data-next-district':id}}));body.append(list);}
  if(showTargets){const list=el('div','route-choices');for(const c of targets)list.append(btn(projectById(c.projectId,state()).name+' · '+districtName(c.districtId),()=>selectTarget(c.id,{fromList:true}),{attr:{'data-delivery-target-list':c.id}}));if(!targets.length)list.append(el('p','','Нет целей на этой или соседней остановке.'));body.append(list);}
  if(showSources){const list=el('div','extra-sources');for(const item of local)list.append(sourceCard(item));body.append(list);}
  const trace=el('div','delivery-route-history');trace.append(route);body.append(trace);
  const q=check();
  foot.append(costLine());
  if(!q?.ok&&aboard().length===0)foot.append(el('div','delivery-error',reasons[q?.reason]||'Маршрут недопустим'));
  const row=el('div','delivery-action-row');row.append(btn('Подтвердить рейс',confirm,{id:'confirmDeliveryLab',cls:'primary',disabled:!q?.ok}),btn('↶',undoDraft,{id:'undoDeliveryStep',disabled:!history.length,attr:{'aria-label':'Отменить шаг рейса','title':'Отменить шаг рейса'}}),btn('Отмена',cancel,{id:'cancelDelivery'}));foot.append(row);
 }
 return {start,cancel,reset,selectSource,selectTarget,move,renderPanel,sourceStatus,sources,canStart,targetKinds,toggleRouteDetails,
  get compact(){return compact();},
  get view(){return view;},get draft(){return draft;},get focus(){return focus;},get last(){return last();},get extra(){return extra;},get neighbors(){return draft&&view==='route'?deliveryNeighbors(last()):[];},get activeDraft(){return !!draft;},get done(){return view==='done';}};
}
