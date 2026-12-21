// Isolated UX lab. Uses the experiment's existing map, tile renderer and core.
// No localStorage/sessionStorage, no changes to the production app or rules.
import {createInitialState,projectById,playerWorkers,activeWorker,selectWorker,workerReachableDistricts,takeBureauContract,takeBankLoan,useAdvertisingAgency,useSocialClub,roundIncome,actionSpaceOccupant,LOGISTICS_NODES,NEUTRAL_MATERIAL_SUPPLIERS,setLandValue,isStandardProject} from './game-core.js?v=physical-playtest-e614-r9';
import {PLOTS,plotByOrdinal,districtPolygon,panelWorkerPosition,DIGITAL_TILE_DIAMETER,PLAYTEST_DISTRICT_POS} from './physical-playtest-e614-map.js';
import {E614} from './physical-playtest-e614-data.js';
import {gameTileView,renderGameTile} from './physical-playtest-tile-adapter.js?v=physical-playtest-e614-r9';
import {createDeliveryLab} from './map-first-lab-delivery.js?v=2.1';
import {createConstructionLab} from './map-first-lab-construction.js?v=3';
import {renderE614Node} from './physical-playtest-e614-components.js?v=stock-cubes-1';
const $=id=>document.getElementById(id);
const NS='http://www.w3.org/2000/svg', PID=0, W=1536,H=1024;
const colors=['#286baa','#a84b42','#417a48'];
const demoScenario=new URLSearchParams(location.search).get('scenario');
const live=c=>!['abandoned','redeveloped'].includes(c.status);
const districtName=id=>E614.districts.find(d=>d.id===id)?.name||id;
const actions={
 bureau:{run:takeBureauContract,label:'Получить контракт'},
 bank:{run:takeBankLoan,label:'Взять кредит'},
 ad_agency:{run:useAdvertisingAgency,label:'Запустить рекламу'},
 club:{run:useSocialClub,label:'Ужин и связи'}
};
const names={turn:'Основное действие уже выполнено',worker:'Выберите представителя','wrong-phase':'Активация недоступна','worker-range':'Слишком далеко от представителя',occupied:'Здание уже использовано в этом году','has-contract':'Контракт уже есть','max-loans':'Максимум 2 кредита',capital:'Недостаточно денег','main-used':'Основное действие уже выполнено',used:'Представитель использован',jailed:'Представитель арестован','main-action-unavailable':'Основное действие недоступно'};
function fixture(){
 const s=createInitialState({rng:()=>.1,boundedDistrictRisks:true,physicalLayout:'E6.14-test.1'});
 Object.assign(s,{phase:'development',view:'city',developmentPlayer:PID,developmentComplete:false,developmentSlotsUsed:[0,0,0],activationMainActionUsed:false,activeWorkerId:null,newsCurrentIds:['H03'],newsF04Notices:null,newsE01Contracts:null,newsLastResolvedRound:0});
 if(s.newsH02Incident)s.newsH02Incident.resolvedRound=s.round;
 s.players.forEach(p=>{p.capital=14;p.portfolio=[];});
 s.players[PID].portfolio=['tenement','chinese_herbal_pharmacy','customs_warehouse'];
 ['civic','pacific','noe'].forEach((d,i)=>s.players[PID].workers[i].districtId=d);
 const con=(id,projectId,districtId,plotSlot,playerId,status='complete')=>({id,projectId,districtId,plotSlot,playerId,status,startedRound:1,completedRound:status==='complete'?1:null,materialsDelivered:status==='complete'?[...projectById(projectId,s).materials]:[],warehouseInventory:[]});
 s.constructions=[
  con('bureau','bureau','civic',1,1),
  con('bank','bank','financial',1,2),
  con('ad','ad_agency','pacific',1,0),
  con('club','club','mission',1,2),
  con('housing','tenement','sunset',6,0),
  con('warehouse','std_warehouse','potrero',1,0,'under-construction'),
  con('soma-warehouse','warehouse','soma',1,0),
  con('mission-warehouse','std_warehouse','mission',4,0)
 ];
 if(demoScenario==='contract'){
  s.players[PID].bureauContracts=1;setLandValue(s,'financial',6);
 }
 if(demoScenario==='redevelop'){
  const c=s.constructions.find(c=>c.id==='housing');Object.assign(c,{projectId:'wagonboarding',districtId:'innersunset',plotSlot:1,wagonLevel:1,materialsDelivered:[...projectById('wagonboarding',s).materials]});
 }
 s.logisticsSupply={broadway:['Lumber','Lumber','Masonry'],pacificmail:['Lumber','Masonry','Steel','Masonry'],southernpacific:['Lumber','Masonry','Steel','Steel'],chinabasin:['Lumber','Masonry','Steel','Lumber'],unioniron:['Steel','Masonry']};
 s.constructions.find(c=>c.id==='soma-warehouse').warehouseInventory=['Lumber'];
 for(const c of s.constructions)if(!plotByOrdinal(c.districtId,c.plotSlot))throw Error('Missing fixture plot '+c.id);
 return s;
}
let state=fixture(), previous=null,lastOperation='Посещение', selected=null, mode='idle', collapsed=false, zoom=1, baseScale=1, suppressClick=false;
const board=$('board'), viewport=$('mapViewport'), plane=$('mapPlane');
const delivery=createDeliveryLab({getState:()=>state,playerId:PID,render,setStatus,districtName,
 enter:()=>{build.reset();mode='delivery';selected=null;expand();},
 leave:()=>{mode='idle';selected=null;},
 onExecute:(before,kind)=>{previous=before;lastOperation=kind;}
});
const build=createConstructionLab({getState:()=>state,playerId:PID,render,setStatus,districtName,pickWorker,
 enter:()=>{delivery.reset();mode='build';selected=null;expand();},
 leave:()=>{mode='idle';selected=null;},
 onExecute:(before,id)=>{previous=before;lastOperation='Строительство';mode='building';selected=id;expand();}
});
const active=()=>activeWorker(state,PID);
const allWorkers=()=>playerWorkers(state,PID);
const byId=id=>state.constructions.find(c=>c.id===id);
const project=c=>projectById(c.projectId,state);
const service=c=>c.status==='complete'?actions[c.projectId]:null;
const textOf=reason=>names[reason]||'Действие недоступно';
function svg(tag,attrs={},text){
 const el=document.createElementNS(NS,tag);
 Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,String(v)));
 if(text!=null)el.textContent=text;
 return el;
}
function icon(c,namespace){
 const slot=svg('svg',{viewBox:'-26 -28 52 56',class:'building-icon','aria-hidden':'true'});
 slot.append(renderGameTile(document,gameTileView(state,c),{diameter:50,namespace,clip:true}));return slot;
}
function trial(c,w){
 if(!service(c))return {ok:false,reason:'no-action'};
 if(state.activationMainActionUsed)return {ok:false,reason:'turn'};
 if(!w)return {ok:false,reason:'worker'};
 // Ask the real core on a disposable snapshot; UI never reimplements eligibility,
 // payment, occupancy, movement, or yearly action constraints.
 const copy=structuredClone(state);
 const pick=selectWorker(copy,PID,w.id);if(!pick.ok)return pick;
 const result=service(c).run(copy,PID,c.id);
 return result.ok?{...result,after:copy}:result;
}
function options(c){return allWorkers().map(w=>({w,r:trial(c,w)})).filter(x=>x.r.ok);}
function check(c){const w=active();if(w)return trial(c,w);const opts=options(c);return opts[0]?.r||trial(c,allWorkers()[0]);}
function statusFor(c){
 if(!service(c))return 'Нет действия посещения';
 const r=check(c);
 return r.ok?(active()?'Доступно':'Есть подходящий представитель'):textOf(r.reason);
}
function available(c){return !!service(c)&&check(c).ok;}
function setStatus(message){$('status').textContent=message;}
function expand(){if(collapsed){collapsed=false;$('context').classList.remove('collapsed');$('collapse').setAttribute('aria-expanded','true');$('collapse').textContent='Свернуть ▾';}}
function chooseBuilding(id){
 if(mode==='delivery'&&delivery.activeDraft){delivery.selectTarget(id);return;}
 if(mode==='build'){
  const t=build.redevelopmentTargets().find(t=>t.redevelopId===id);
  if(t){build.selectTarget(t);return;}
 }
 build.reset();selected=id;mode='building';expand();render();$('contextBody').scrollTop=0;}
function openActions(){if(delivery.activeDraft){setStatus('Сначала завершите или отмените рейс.');return;}delivery.reset();build.reset();selected=null;mode='list';expand();render();$('contextBody').scrollTop=0;}
function pickWorker(id){
 if(delivery.activeDraft){setStatus('Доставка не требует представителя.');return;}
 const r=selectWorker(state,PID,id);
 if(!r.ok){setStatus(textOf(r.reason));return;}
 expand();if(mode==='idle')mode='list';render();
}
function reset(){delivery.reset();build.reset();state=fixture();previous=null;selected=null;mode='idle';expand();zoom=1;render();resizeMap(false);setStatus('Демонстрационная партия. Сохранения не используются.');}
function confirm(){
 const c=byId(selected),w=active();if(!c||!w||!service(c))return;
 const result=trial(c,w);if(!result.ok){setStatus(textOf(result.reason));render();return;}
 previous=structuredClone(state);lastOperation='Посещение';
 const before=state.players[c.playerId].capital;
 const actual=service(c).run(state,PID,c.id);
 if(!actual.ok){previous=null;setStatus(textOf(actual.reason));render();return;}
 setStatus('Посещение выполнено · представитель #'+w.number+(c.playerId!==PID?' · владельцу +$'+(state.players[c.playerId].capital-before)+' из банка':''));
 render();
}
function renderPlayers(){
 $('players').innerHTML=state.players.map(p=>'<div class="player '+(p.id===PID?'active':'')+'" data-player="'+p.id+'"><span class="player-name"><span class="dot" style="--owner:'+colors[p.id]+'"></span>'+p.name+'</span><span class="player-info"><strong>$'+p.capital+'</strong><span>VP '+p.prestige+'</span>'+(p.id===PID?'<span>Вл '+p.influence+'</span>':'')+(p.bureauContracts?'<span class="contract" aria-label="Контракт получен">Контракт</span>':'')+'</span></div>').join('');
 $('workers').innerHTML=allWorkers().map(w=>'<button class="worker '+(mode==='build'&&build.workerOptions.includes(w.id)?'worker-build-ready':'')+'" data-worker="'+w.id+'" aria-label="Представитель '+w.number+' · '+districtName(w.districtId)+'" aria-pressed="'+(active()?.id===w.id)+'" '+(w.used||w.jailed||state.activationMainActionUsed?'disabled':'')+'><strong>'+w.number+'</strong><small>'+districtName(w.districtId)+'</small></button>').join('');
 $('actionCount').textContent=state.constructions.filter(available).length;
 $('actions').setAttribute('aria-pressed',mode==='list');
 $('undo').disabled=!previous||delivery.activeDraft;
 $('buildBtn').setAttribute('aria-pressed',mode==='build');
 $('buildBtn').disabled=!build.canOpen()||delivery.activeDraft;
 $('buildBtn').title=build.canOpen()?'Начать строительство':'Основное действие недоступно';
 $('deliveryBtn').setAttribute('aria-pressed',mode==='delivery');
 $('deliveryBtn').disabled=!delivery.canStart()&&!delivery.done;
 $('deliveryBtn').title=delivery.canStart()?'Доставка · одно бесплатное действие за активацию':'Доставка уже выполнена';
}
function buttonSvg(g,label,fn){
 g.setAttribute('role','button');g.setAttribute('tabindex','0');g.setAttribute('aria-label',label);
 g.addEventListener('click',()=>{if(!suppressClick)fn();});
 g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn();}});
}
function openBuild(options={}){
 if(delivery.activeDraft){setStatus('Сначала завершите или отмените рейс.');return;}
 build.open(options);
}
function renderBuildPlots(){
 const layer=$('buildPlots');layer.replaceChildren();if(mode==='delivery'||!build.canOpen())return;
 for(const t of build.freeTargets()){
  const {slot}=t,selectedPlot=build.target?.slot.id===slot.id,kind=mode==='build'?build.status(t):'neutral';
  const g=svg('g',{class:'build-plot '+kind+(selectedPlot?' selected':''),'data-build-plot':slot.id,'data-build-status':kind});
  g.append(svg('polygon',{points:slot.vertices.map(v=>v.x+','+(v.y-11)).join(' ')}));
  const label=districtName(slot.districtId)+' · участок '+slot.ordinal;
  buttonSvg(g,label,()=>mode==='build'?build.selectTarget(t):openBuild({at:t}));layer.append(g);
 }
}
function renderMap(){
 const w=active(), highlight=$('districtHighlights');highlight.replaceChildren();
 if(w&&mode!=='delivery'&&mode!=='build')for(const d of workerReachableDistricts(state,PID,w.id)){
  highlight.append(svg('polygon',{points:districtPolygon(d,{translated:false}).map(p=>p.join(',')).join(' '),class:'district-glow'}));
 }
 renderDeliveryMap();renderBuildPlots();
 $('tiles').replaceChildren();
 for(const c of state.constructions.filter(live)){
  const rt=mode==='build'?build.redevelopmentTargets().find(t=>t.redevelopId===c.id):null;
  const pos=plotByOrdinal(c.districtId,c.plotSlot),g=svg('g',{transform:'translate('+pos.x+' '+(pos.y-11)+')',class:'tile-target '+(selected===c.id||delivery.focus===c.id?'selected ':'')+(mode==='delivery'&&delivery.activeDraft&&delivery.targetKinds(c).length?'delivery-target ':'')+(mode!=='delivery'&&service(c)&&(mode==='list'||w)?available(c)?'available':'unavailable':''),'data-building':c.id,'data-building-plot':pos.id});
  if(rt){g.classList.add('build-redevelopment',build.status(rt));g.setAttribute('data-build-status',build.status(rt));if(build.target?.redevelopId===c.id)g.classList.add('selected');}
  g.append(renderGameTile(document,gameTileView(state,c),{diameter:DIGITAL_TILE_DIAMETER,namespace:'lab-map',clip:true}));
  // Use the frozen physical plot footprint, not new coordinates.
  const points=pos.vertices.map(v=>(v.x-pos.x)+','+(v.y-pos.y)).join(' ');
  g.append(svg('polygon',{points,class:'selection-ring'}),svg('circle',{r:24,class:'hit','data-hit':'building'}));
  buttonSvg(g,project(c).name+' · '+districtName(c.districtId),()=>{
   const source=delivery.sources().find(x=>x.source.id===c.id&&x.info.inventory.length);
   if(mode==='delivery'&&delivery.view==='sources'&&source){delivery.selectSource(source.source);return;}
   if(mode==='delivery'&&delivery.activeDraft&&source&&source.info.districtId===delivery.last&&c.status==='complete'){
     // Warehouse: unload via its tile; load from the separate source marker/list.
     if(delivery.targetKinds(c).length)delivery.selectTarget(c.id);else delivery.selectSource(source.source);
     return;
   }
   chooseBuilding(c.id);
  });
  $('tiles').append(g);
 }
 $('mapWorkers').replaceChildren();
 for(const w of allWorkers()){
  const occupied=state.constructions.find(c=>actionSpaceOccupant(state,c.id)===PID&&w.used&&w.districtId===c.districtId);
  let p=occupied?plotByOrdinal(occupied.districtId,occupied.plotSlot):null;
  // Demo marker rests beside its occupied tile to keep the printed effect readable.
  const [x,y]=p?[p.x+28,p.y-20]:panelWorkerPosition(w.districtId,0,1);
  const g=svg('g',{transform:'translate('+x+' '+(y-11)+')',class:'worker-target '+(w.used?'used ': '')+(active()?.id===w.id?'selected':''),'data-map-worker':w.id});
  g.append(svg('circle',{r:12*1536/900/2,fill:colors[PID],class:'worker-disk'}),svg('text',{x:0,y:0},w.number),svg('circle',{r:17,class:'hit','data-hit':'worker',fill:'transparent'}));
  buttonSvg(g,'Представитель '+w.number+' · '+districtName(w.districtId),()=>pickWorker(w.id));$('mapWorkers').append(g);
 }
 updateHits();
 if(mode==='delivery'){
  $('mapHint').textContent=delivery.view==='sources'?'Нажмите на синий источник':delivery.view==='load'||delivery.view==='extra'?'Выберите груз · 3 места':delivery.view==='done'?'Доставка выполнена':'Синие районы — следующий шаг · контур — разгрузка';
  return;
 }
 if(mode==='build'){$('mapHint').textContent=build.hint;return;}
 $('mapHint').textContent=state.activationMainActionUsed?'Основное действие выполнено':w?'Зелёный контур: доступно представителю #'+w.number:mode==='list'?'Подсвечены доступные здания':'Выберите тайл, участок или действие';
}
function renderDeliveryMap(){
 const districts=$('deliveryDistricts'),lines=$('deliveryRoute'),nodes=$('deliverySources');
 districts.replaceChildren();lines.replaceChildren();nodes.replaceChildren();
 const d=delivery.draft;
 if(mode==='delivery'&&d){
  if(delivery.view==='route'){
   for(const id of delivery.neighbors){
    const points=districtPolygon(id,{translated:false}).map(p=>p.join(',')).join(' ');
    const g=svg('polygon',{points,class:'delivery-neighbor','data-lab-district':id});
    buttonSvg(g,'Перейти в '+districtName(id),()=>delivery.move(id));districts.append(g);
   }
  }
  for(const [i,id] of d.route.entries()){
   const [x,y]=PLAYTEST_DISTRICT_POS[id];const current=i===d.route.length-1;
   if(current){districts.append(svg('polygon',{points:districtPolygon(id,{translated:false}).map(p=>p.join(',')).join(' '),class:'delivery-current','pointer-events':'none'}));}
   if(i){const [px,py]=PLAYTEST_DISTRICT_POS[d.route[i-1]];
     lines.append(svg('line',{x1:px,y1:py-11,x2:x,y2:y-11,class:'delivery-route-line'}));}
  }
  const [x,y]=PLAYTEST_DISTRICT_POS[d.route.at(-1)];
  lines.append(svg('circle',{cx:x,cy:y-11,r:12,class:'delivery-route-end'}));
 }
 for(const item of delivery.sources()){
  const {source,info}=item;
  // Identical stock view in the lab and the actual E6.14 experiment.
  const node=LOGISTICS_NODES.find(n=>n.id===source.id)||NEUTRAL_MATERIAL_SUPPLIERS.find(n=>n.id===source.id);if(!node)continue;
  const status=delivery.sourceStatus(source),selectedSource=d&&(d.source.id===source.id||delivery.extra?.source.id===source.id);
  const g=renderE614Node(document,node,{stock:info.inventory,supplier:info.unlimited,price:info.unitPrice,resourceClass:node.resource?.toLowerCase(),kindLabel:({port:'П',rail:'ЖД','rail-port':'П+Ж','industrial-rail-port':'П+Ж'})[node.kind]});
  g.classList.add('delivery-source',selectedSource?'source-selected':!status?'source-ready':'source-disabled');
  g.setAttribute('data-lab-source',source.id);g.querySelector('.e614-node-box').classList.add('source-outline');
  buttonSvg(g,info.name+' · '+(info.unlimited?'безлимитно':info.inventory.length+' куб.'),()=>delivery.selectSource(source));nodes.append(g);
 }
}
function effectSummary(c,r){
 const p=state.players[PID],after=r.after?.players[PID];
 if(!after)return '';
 const parts=[];
 const delta=after.capital-p.capital;
 if(delta)parts.push((delta>0?'+$':'−$')+Math.abs(delta)+(c.projectId==='bank'?' сейчас':''));
 const income=roundIncome(r.after,PID)-roundIncome(state,PID);
 if(income)parts.push((income>0?'+':'−')+Math.abs(income)+' доход/год');
 if(after.bureauContracts>p.bureauContracts)parts.push('Контракт · земля $0');
 const influence=after.influence-p.influence;if(influence)parts.push('+'+influence+' Влияние');
 return parts.join(' · ')||'Основное действие';
}
function renderContext(){
 const el=$('contextBody');el.classList.toggle('delivery-context',mode==='delivery');el.classList.toggle('construction-context',mode==='build');
 if(mode==='build'){$('contextLabel').textContent='Строительство';build.renderPanel(el);return;}
 if(mode==='delivery'){$('contextLabel').textContent='Доставка';delivery.renderPanel(el);return;}
 $('contextLabel').textContent=mode==='list'?'Доступные действия':mode==='building'?'Выбранное здание':'Посещение';
 el.replaceChildren();
 if(mode==='idle'){el.append($('emptyContext').content.cloneNode(true));return;}
 if(mode==='list'){
  const group=document.createElement('div');group.className='action-cards';
  const list=state.constructions.filter(service).sort((a,b)=>Number(available(b))-Number(available(a)));
  if(!active()&&!state.activationMainActionUsed){const p=document.createElement('p');p.textContent='Выберите здание — затем подходящего представителя.';el.append(p);}
  for(const c of list){
   const b=document.createElement('button');b.className='action-card '+(available(c)?'available':'unavailable');b.dataset.chooseBuilding=c.id;
   b.innerHTML='<span class="available-dot"></span><span><b>'+project(c).name+'</b><small>'+districtName(c.districtId)+' · '+statusFor(c)+'</small></span><span class="arrow">›</span>';group.append(b);
  }el.append(group);return;
 }
 const c=byId(selected);if(!c)return;
 const head=document.createElement('div');head.className='building-head';
 const title=document.createElement('div');title.innerHTML='<h2>'+project(c).name+'</h2><span class="caption">'+districtName(c.districtId)+' · '+state.players[c.playerId].name+'</span>';
 head.append(icon(c,'lab-context'),title);el.append(head);
 if(!service(c)){
  const p=document.createElement('p');p.textContent=c.status==='complete'?'У здания нет действия посещения.':'Стройплощадка · материалы можно привезти доставкой.';el.append(p);
  if(c.status==='under-construction'){
   const recipe=document.createElement('p');recipe.textContent='Материалы: '+project(c).materials.map(t=>({Lumber:'Д',Masonry:'К',Steel:'С'})[t]||t).join(' · ')+' · доставлено '+(c.materialsDelivered||[]).length+'/'+project(c).materials.length;el.append(recipe);
  }
  const rt=build.redevelopmentTargets().find(t=>t.redevelopId===c.id);
  if(rt&&build.canOpen()){const b=document.createElement('button');b.className='primary';b.textContent='Перестроить';b.onclick=()=>openBuild({at:rt});el.append(b);}
  const stock=delivery.sources().find(x=>x.source.id===c.id&&x.info.inventory.length);
  if(stock&&delivery.canStart()){const b=document.createElement('button');b.className='primary';b.textContent='Забрать материалы';b.onclick=()=>delivery.selectSource(stock.source);el.append(b);}
  else if(c.status==='under-construction'&&delivery.canStart()){const b=document.createElement('button');b.className='primary';b.textContent='Доставить сюда';b.onclick=()=>delivery.start();el.append(b);}
  return;
 }
 if(state.activationMainActionUsed){const p=document.createElement('div');p.className='notice';p.textContent='Основное действие выполнено. Можно отменить или повторить демосценарий.';el.append(p);return;}
 const w=active(),r=w?trial(c,w):null,opts=options(c);
 const prospective=r?.ok?r:opts[0]?.r;
 if(prospective){
  const eff=document.createElement('div');eff.className='effect';
  const st=document.createElement('strong');st.textContent=effectSummary(c,prospective);eff.append(st);
  const details=document.createElement('small');details.textContent=(w&&r?.ok?'Представитель #'+w.number+' · ':'1 представитель · ')+(c.playerId!==PID?'владельцу +$1 из банка':'своё здание, без выплаты за визит');eff.append(details);el.append(eff);
 }
 if(!r?.ok){
  const p=document.createElement('p');p.textContent=r?textOf(r.reason):'Выберите представителя';el.append(p);
  if(opts.length){
   const optionsEl=document.createElement('div');optionsEl.className='worker-options';
   for(const {w} of opts){const b=document.createElement('button');b.dataset.worker=w.id;b.textContent='#'+w.number+' · '+districtName(w.districtId);optionsEl.append(b);}el.append(optionsEl);
  }else if(!r){const p=document.createElement('div');p.className='notice';p.textContent=textOf(check(c).reason);el.append(p);}
 }
 const b=document.createElement('button');b.id='confirmVisit';b.className='primary';b.textContent=service(c).label;b.disabled=!r?.ok;b.addEventListener('click',confirm);el.append(b);
}
function render(){if(mode==='build')build.prepare();renderPlayers();renderMap();renderContext();}
function updateHits(){
 const scale=baseScale*zoom;
 document.querySelectorAll('[data-hit="building"]').forEach(el=>{
  const c=byId(el.parentNode.dataset.building),p=plotByOrdinal(c.districtId,c.plotSlot);
  const nearest=Math.min(...PLOTS.filter(t=>t.id!==p.id).map(t=>Math.hypot(t.x-p.x,t.y-p.y)));
  // A larger touch halo must not consume neighboring vacant hexes.
  el.setAttribute('r',Math.max(24,Math.min(22/scale,nearest*.48)));
 });
 document.querySelectorAll('[data-hit="worker"]').forEach(el=>{
  const g=el.parentNode,point=g.transform.baseVal.getItem(0).matrix;
  // Do not steal the centre of an adjacent building at overview scale.
  // Large worker buttons above the board remain the accessible fallback.
  const nearest=Math.min(...PLOTS.map(p=>Math.hypot(p.x-point.e,p.y-11-point.f)));
  el.setAttribute('r',Math.max(12,Math.min(18/scale,nearest-12)));
 });
}
function resizeMap(preserve=true,anchor=null){
 const oldW=board.clientWidth||1,oldH=board.clientHeight||1;
 const oldLeft=board.offsetLeft,oldTop=board.offsetTop;
 const ax=anchor?.x??viewport.clientWidth/2,ay=anchor?.y??viewport.clientHeight/2;
 const cx=(viewport.scrollLeft+ax-oldLeft)/oldW,cy=(viewport.scrollTop+ay-oldTop)/oldH;
 baseScale=Math.max(.08,Math.min(viewport.clientWidth/W,viewport.clientHeight/H));
 const width=Math.round(W*baseScale*zoom),height=Math.round(H*baseScale*zoom);
 board.style.width=width+'px';board.style.height=height+'px';plane.style.width=Math.max(width,viewport.clientWidth)+'px';plane.style.height=Math.max(height,viewport.clientHeight)+'px';
 if(preserve){viewport.scrollLeft=board.offsetLeft+cx*width-ax;viewport.scrollTop=board.offsetTop+cy*height-ay;}else{viewport.scrollLeft=(plane.clientWidth-viewport.clientWidth)/2;viewport.scrollTop=(plane.clientHeight-viewport.clientHeight)/2;}
 updateHits();$('minus').disabled=zoom<=1;$('plus').disabled=zoom>=5;
}
function setZoom(next,anchor){zoom=Math.min(5,Math.max(1,next));resizeMap(true,anchor);}
$('plus').onclick=()=>setZoom(zoom*1.5);$('minus').onclick=()=>setZoom(zoom/1.5);$('fit').onclick=()=>{zoom=1;resizeMap(false);};
new ResizeObserver(()=>resizeMap()).observe(viewport);
viewport.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();const rect=viewport.getBoundingClientRect();setZoom(zoom*Math.exp(-e.deltaY*.005),{x:e.clientX-rect.left,y:e.clientY-rect.top});}},{passive:false});
let drag=null;
viewport.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;drag={x:e.clientX,y:e.clientY,left:viewport.scrollLeft,top:viewport.scrollTop};suppressClick=false;});
window.addEventListener('pointermove',e=>{if(!drag)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5){suppressClick=true;viewport.classList.add('dragging');viewport.scrollLeft=drag.left+drag.x-e.clientX;viewport.scrollTop=drag.top+drag.y-e.clientY;}});
window.addEventListener('pointerup',()=>{drag=null;viewport.classList.remove('dragging');setTimeout(()=>suppressClick=false,0);});
let pinch=null;
viewport.addEventListener('touchstart',e=>{if(e.touches.length===2){pinch={distance:Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY),zoom};}},{passive:true});
viewport.addEventListener('touchmove',e=>{if(pinch&&e.touches.length===2){e.preventDefault();const a=e.touches[0],b=e.touches[1],rect=viewport.getBoundingClientRect();setZoom(pinch.zoom*Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/pinch.distance,{x:(a.clientX+b.clientX)/2-rect.left,y:(a.clientY+b.clientY)/2-rect.top});}},{passive:false});
viewport.addEventListener('touchend',()=>{pinch=null;});viewport.addEventListener('touchcancel',()=>{pinch=null;});
$('actions').onclick=openActions;$('buildBtn').onclick=()=>{if(mode==='build'){expand();render();}else openBuild();};$('reset').onclick=reset;$('deliveryBtn').onclick=()=>{if(delivery.activeDraft){expand();render();return;}if(delivery.done){expand();render();return;}delivery.start();};
$('undo').onclick=()=>{if(previous&&!delivery.activeDraft){state=previous;previous=null;delivery.reset();build.reset();if(mode==='delivery'||mode==='build'||lastOperation==='Строительство'){mode='idle';selected=null;}setStatus(lastOperation==='Доставка'?'Доставка отменена.':lastOperation==='Строительство'?'Начало строительства отменено.':'Посещение отменено.');render();}};
$('collapse').onclick=()=>{collapsed=!collapsed;$('context').classList.toggle('collapsed',collapsed);$('collapse').setAttribute('aria-expanded',String(!collapsed));$('collapse').textContent=collapsed?'Развернуть ▸':'Свернуть ▾';};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.worker)pickWorker(b.dataset.worker);if(b.dataset.chooseBuilding)chooseBuilding(b.dataset.chooseBuilding);if(b.hasAttribute('data-open-actions'))openActions();});
$('office').onclick=()=>{
 const p=state.players[PID],body=$('officeBody');
 body.innerHTML='<p><b>$'+p.capital+'</b> · VP '+p.prestige+' · Влияние '+p.influence+'</p><p>'+(p.bureauContracts?'Контракт бюро · следующая платная земля $0':'Нет контракта бюро')+'</p><h3>Проекты в офисе</h3>';
 const list=document.createElement('div');list.className='action-cards';
 for(const id of p.portfolio.filter(id=>!isStandardProject(id))){
  const b=document.createElement('button');b.className='action-card';b.dataset.officeBuild=id;b.textContent=projectById(id,state).name;b.disabled=!build.canOpen()||delivery.activeDraft;b.onclick=()=>{$('officeDialog').close();openBuild({id});};list.append(b);
 }
 body.append(list);const standard=document.createElement('button');standard.className='action-card';standard.id='officeStandardBuild';standard.textContent='Стандартные проекты';standard.disabled=!build.canOpen()||delivery.activeDraft;standard.onclick=()=>{$('officeDialog').close();openBuild();};body.append(standard);
 const h=document.createElement('h3');h.textContent='На карте';const built=document.createElement('ul');for(const c of state.constructions.filter(c=>c.playerId===PID&&live(c))){const li=document.createElement('li');li.textContent=project(c).name+' · '+districtName(c.districtId);built.append(li);}body.append(h,built);
 $('officeDialog').showModal();
};
$('officeClose').onclick=()=>$('officeDialog').close();
render();resizeMap(false);
