import * as G from './game-core.js?v=office-market5';
import {categoryStripe,BUILDING_TYPE_COLORS} from './building-type-palette.js';
import {OFFICE_DEPARTMENTS,OFFICE_TYPE_LABELS,ensureOffice,officeLevel,officeAvailableCards,assignOfficeCard} from './office-state.mjs?v=4';
import {officeActionAvailable,officeBlindProject,beginOfficeProjectChoice,officeProjectSources,officeProjectChoices,finishOfficeProjectChoice,cancelOfficeProjectChoice,officeTransitTargets,officeTransit,officeBuildOptions,officeDoubleConstruction} from './office-actions.mjs?v=market5';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const roman=['I','II','III'];
const labels=OFFICE_TYPE_LABELS;
const colors={...BUILDING_TYPE_COLORS,research:'#3c8490',partner:'#96725d',goal:'#aa6e42'};
const stripe=types=>types.length===1?colors[types[0]]:categoryStripe(types,colors);
const cardChip=c=>'<span class="company-doc" style="--doc-color:'+stripe(c.types)+'" title="'+esc(c.name)+'"><b>'+esc(c.name)+'</b><small>'+esc(c.types.map(t=>labels[t]).join(' / '))+(c.debug?' · ТЕСТ':'')+'</small></span>';
const reasonText=r=>({'office-turn':'Доступно в свою активацию','office-leader-unavailable':'Лидер уже занят или отдел не открыт','capital':'Недостаточно денег','hand-limit':'Рука заполнена','empty-deck':'Колода пуста','empty-market':'Нет доступных проектов','project-source':'Сначала выберите источник','capital-or-hand':'Недостаточно денег или рука заполнена','office-card':'Нет подходящей свободной карты','office-slot':'Сначала завершите предыдущий уровень','office-action':'Нужен свободный представитель','first-construction':'Первая стройка или расстояние недоступны','office-transit':'Перемещение недоступно'}[r]||r);
export function renderCompanyOffice(root,state,pid,{refresh,notify,startDelivery,busy=false,planning=false}){
 const player=state.players[pid],o=ensureOffice(state,pid);
 const docs=officeAvailableCards(state,pid);
 const onTurn=!planning&&!busy&&G.canUseFreeAction(state,pid);
 const used=o.leaderUsedRound===state.round;
 const slotsFilled=Object.values(o.assignments).flat(2).filter(Boolean).length;
 const options=busy||planning?[]:officeProjectChoices(state,pid);
 const source=o.projectChoice?.source;
 const choice=options.length?'<div class="company-choice" id="companyProjectChoice"><h4>'+(source==='deck'?'Закрытая колода':source==='market'?'Открытый рынок':'Выбор проекта')+' · руководитель уже использован</h4><p>Один проект по указанной цене. Отказ не возвращает действие лидера.</p><div class="company-projects">'+options.map(c=>'<button type="button" class="company-project-pick" data-company-project="'+esc(c.uid)+'" '+(player.capital<c.price||player.portfolio.length>=G.HAND_LIMIT?'disabled':'')+'><small>'+(c.source==='deck'?'Колода':'Мэрия')+'</small><b>'+esc(G.projectById(c.id).name)+'</b><strong>$'+c.price+'</strong></button>').join('')+'</div><button type="button" class="secondary-btn" data-company-cancel-project>Отказаться</button></div>':'';
 let departments='';
 for(const d of OFFICE_DEPARTMENTS){
  const level=officeLevel(state,pid,d.id),current=officeLevel(state,pid,d.id);
  if(!d.tiers.length){departments+='<article class="company-dept placeholder" data-company-dept="'+d.id+'" style="--dept-color:'+colors[d.type]+'"><header><b>'+esc(d.name)+'</b><small>'+esc(d.type)+'</small></header><div class="company-placeholder">Будущий отдел · в этом тесте не работает</div></article>';continue;}
  departments+='<article class="company-dept" style="--dept-color:'+colors[d.type]+'" data-company-dept="'+d.id+'"><header><b>'+esc(d.name)+'</b><span>'+level+'/3</span></header>'+d.tiers.map((t,i)=>{
   const open=level>i,slots=o.assignments[d.id][i];
   const fields=t.needs.map((need,j)=>{
    const card=o.cards.find(c=>c.id===slots[j]),matching=officeAvailableCards(state,pid,need);
    if(card)return '<div class="company-slot filled">'+cardChip(card)+'</div>';
    const active=onTurn&&current===i&&matching.length;
    return '<div class="company-slot" style="--slot-color:'+colors[need]+'"><b>'+esc(labels[need])+'</b>'+(active?'<select aria-label="Карта опыта: '+esc(labels[need])+'" data-company-select="'+d.id+':'+i+':'+j+'"><option value="">Выбрать карту</option>'+matching.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+(c.debug?' [тест]':'')+'</option>').join('')+'</select><button type="button" class="secondary-btn company-assign" data-company-assign="'+d.id+':'+i+':'+j+'">Вложить</button>':'<small>'+(current<i?'После предыдущего уровня':matching.length?'В свою активацию':'Нет карты')+'</small>')+'</div>';
   }).join('');
   const available=!planning&&!busy&&officeActionAvailable(state,pid,d.id,i+1)&&!(d.id==='architecture'&&i<2&&player.portfolio.length>=G.HAND_LIMIT)&&!(d.id==='architecture'&&i===2&&(state.activationMainActionUsed||!G.availableWorkers(state,pid).length))&&!(d.id==='dispatch'&&i<2&&!G.availableWorkers(state,pid).length);
   return '<section class="company-tier '+(open?'unlocked':'locked')+'"><div class="company-tier-head"><span class="company-tier-number">'+roman[i]+'</span><div><b>'+esc(t.title)+'</b><small>'+esc(t.text)+'</small></div></div><div class="company-slots">'+fields+'</div><button type="button" class="company-action" data-company-action="'+d.id+':'+(i+1)+'" '+(available?'':'disabled')+'>'+(available?'Руководитель · выполнить':open?(used?'Лидер уже использован':'Не сейчас'):'Закрыто')+'</button><div class="company-action-form" data-company-form="'+d.id+':'+(i+1)+'"></div></section>';
  }).join('')+'</article>';
 }
 root.innerHTML='<section class="company-board"><div class="company-heading"><div><small>ПРОТОТИП · 1 / 3 / 6 КАРТ</small><h2>Компания</h2></div><span class="company-tag">190'+(state.round-1)+'</span></div><div class="company-grid"><article class="company-leader '+(used?'spent':'')+'"><div class="company-portrait">♜</div><div><small>КАБИНЕТ</small><b>Руководитель</b><strong>'+(planning?'Доступно после драфта':used?'Действие использовано':'1 действие доступно')+'</strong><span>Одно офисное действие в год · на все отделы</span></div></article>'+departments+'</div>'+choice+'<section class="company-inbox"><h4>Архив компании · '+docs.length+' свободных, '+slotsFilled+' вложено</h4><p>Карты опыта остаются в архиве до назначения. Смешанная постройка даёт одну карту с двумя цветами. Вложение постоянно.</p><div class="company-docs">'+(docs.length?docs.map(cardChip).join(''):'<span class="company-empty">Завершайте здания, финансируйте исследования и отчитывайте цели.</span>')+'</div><small>Партнёрства пока выдаются только через настройки теста. Это не настоящие договоры.</small></section></section>';
 function finish(r,success='Готово'){
  if(!r?.ok){notify('Офис: '+reasonText(r?.reason));return false;}
  notify(success);refresh();return true;
 }
 function actionForm(key){root.querySelectorAll('.company-action-form').forEach(el=>el.replaceChildren());return root.querySelector('[data-company-form="'+key+'"]');}
 function projectSourceForm(key){
  const form=actionForm(key),sources=officeProjectSources(state);
  form.innerHTML='<p>Выбери источник. После выбора действие лидера расходуется; сменить источник нельзя.</p><button type="button" class="primary-btn" data-company-project-source="market" '+(sources.market?'':'disabled')+'>Открытый рынок · '+sources.market+' проектов</button> <button type="button" class="secondary-btn" data-company-project-source="deck" '+(sources.deck?'':'disabled')+'>Посмотреть '+(sources.deck===1?'1 закрытый проект':sources.deck+' закрытых проекта')+'</button>';
 }
 function transitForm(key,level){
  const form=actionForm(key),workers=G.availableWorkers(state,pid);
  form.innerHTML='<label>Представитель<select data-transit-worker>'+workers.map(w=>'<option value="'+esc(w.id)+'">#'+w.number+' · '+esc(G.districtById(w.districtId).name)+'</option>').join('')+'</select></label><label>Район назначения<select data-transit-target></select></label><button type="button" class="primary-btn" data-transit-confirm>Переместить · $'+(level===2?1:0)+'</button>';
  const worker=form.querySelector('[data-transit-worker]'),target=form.querySelector('[data-transit-target]'),btn=form.querySelector('[data-transit-confirm]');
  const update=()=>{target.innerHTML=officeTransitTargets(state,pid,worker.value,level).map(t=>'<option value="'+esc(t.districtId)+'">'+esc(t.name)+' · '+t.distance+' р.</option>').join('');btn.disabled=!target.options.length||player.capital<(level===2?1:0);};
  worker.onchange=update;update();
  btn.onclick=()=>finish(officeTransit(state,pid,worker.value,target.value,level),'Представитель перевезён, основное действие сохранено');
 }
 function buildForm(key){
  const form=actionForm(key),workers=G.availableWorkers(state,pid);
  form.innerHTML='<p>Выбери одного представителя и две доступные площадки. Обе стройки будут проверены перед единым подтверждением.</p><label>Представитель<select data-double-worker>'+workers.map(w=>'<option value="'+esc(w.id)+'">#'+w.number+' · '+esc(G.districtById(w.districtId).name)+'</option>').join('')+'</select></label><label>Первая стройка<select data-double-first></select></label><label>Вторая стройка<select data-double-second></select></label><button type="button" class="primary-btn" data-double-confirm>Начать обе стройки</button>';
  const worker=form.querySelector('[data-double-worker]'),first=form.querySelector('[data-double-first]'),second=form.querySelector('[data-double-second]'),btn=form.querySelector('[data-double-confirm]');
  let f=[],s=[];
  const opts=a=>a.map((v,i)=>'<option value="'+i+'">'+esc(v.label)+'</option>').join('');
  const updateSecond=()=>{const a=f[Number(first.value)];s=a?officeBuildOptions(state,pid,worker.value,a):[];second.innerHTML=opts(s);btn.disabled=!s.length;};
  const update=()=>{f=officeBuildOptions(state,pid,worker.value);first.innerHTML=opts(f);updateSecond();};
  worker.onchange=update;first.onchange=updateSecond;update();
  btn.onclick=()=>finish(officeDoubleConstruction(state,pid,worker.value,f[Number(first.value)],s[Number(second.value)]),'Две стройки начаты одним действием');
 }
 root.onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled||busy||planning)return;
  if(b.dataset.companyAssign){
   const key=b.dataset.companyAssign,[dept,i,j]=key.split(':'),select=root.querySelector('[data-company-select="'+key+'"]');
   if(!select?.value){notify('Выберите карту опыта');return;}
   const r=assignOfficeCard(state,pid,dept,+i,+j,select.value);
   finish(r,r.unlocked?'Открыт уровень '+r.level:'Карта закреплена за отделом');
  }else if(b.dataset.companyAction){
   const key=b.dataset.companyAction,[dept,l]=key.split(':'),level=+l;
   if(dept==='architecture'&&level===1){
    const r=officeBlindProject(state,pid);finish(r,r.unaffordable?'Проект «'+G.projectById(r.projectId).name+'» стоит $'+r.cost+'; возвращён, лидер использован.':'Получен проект: '+G.projectById(r.projectId)?.name);
   }else if(dept==='architecture'&&level===2){projectSourceForm(key);}
   else if(dept==='architecture'&&level===3)buildForm(key);
   else if(dept==='dispatch'&&level<=2)transitForm(key,level);
   else if(dept==='dispatch'&&level===3)startDelivery(pid);
  }else if(b.dataset.companyProjectSource){if(finish(beginOfficeProjectChoice(state,pid,b.dataset.companyProjectSource),'Выбери один проект из выбранного источника'))root.querySelector('#companyProjectChoice')?.scrollIntoView({block:'nearest'});}
  else if(b.dataset.companyProject){const r=finishOfficeProjectChoice(state,pid,b.dataset.companyProject);finish(r,r.ok?'Получен проект: '+G.projectById(r.projectId).name:'');}
  else if(b.hasAttribute('data-company-cancel-project'))finish(cancelOfficeProjectChoice(state,pid),'Выбор закрыт, лидер использован');
 };
}
