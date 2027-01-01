// Mobile presentation only. The same canonical controls and handlers remain
// mounted in the DOM; selecting a sector changes visibility, never game state.
import {OFFICE_DEPARTMENTS,OFFICE_TYPE_LABELS,officeLevel,officeAvailableCards} from './office-state.mjs?v=northern57';
import {BUILDING_TYPE_COLORS} from './building-type-palette.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={...OFFICE_TYPE_LABELS,research:'Исслед.',partner:'Партнёр',goal:'Цель'};
const shortNames={architecture:'Архитектура',dispatch:'Диспетчерская',commerce:'Коммерция',finance:'Финансовый отдел',secretariat:'Секретариат'};
const icons={architecture:'▥',dispatch:'⇄',commerce:'◇',finance:'$',secretariat:'▤'};
const colors={...BUILDING_TYPE_COLORS,research:'#3c8490',partner:'#96725d',goal:'#aa6e42'};
let sector='overview',ownerKey=null,controller=null;
export function resetOfficeTablet(){sector='overview';ownerKey=null;controller=null;}
export function selectOfficeTabletSector(id){controller?.(id);}
export function officeTabletDepartments(state,pid){
 const o=state.players[pid]?.office;
 return OFFICE_DEPARTMENTS.map(d=>{
  const level=officeLevel(state,pid,d.id),next=d.tiers[level],slots=o?.assignments?.[d.id]?.[level]||[];
  const need=next?next.needs.filter((_,i)=>!slots[i]):[];
  return {id:d.id,name:d.name,short:shortNames[d.id],type:d.type,level,enabled:!!d.tiers.length,need,
   pending:d.id==='architecture'&&o?.projectChoice?.key===state.round+':'+pid+':'+((state.developmentSlotsUsed||[])[pid]||0)&&state.developmentPlayer===pid&&!state.developmentComplete};
 });
}
export function mountOfficeTablet(root,{state,pid,planning=false,mobile=false,researchCount=0,activeResearch=0,income=0,upkeep=0}){
 if(!root)return;
 controller=null;
 if(!mobile){root.classList.remove('office-tablet');delete root.dataset.tabletSector;return;}
 const key=(planning?'draft:':'play:')+pid;
 if(ownerKey!==key){ownerKey=key;sector='overview';}
 const p=state.players[pid],o=p.office||{},departments=officeTabletDepartments(state,pid),docs=officeAvailableCards(state,pid);
 const buildings=(state.constructions||[]).filter(c=>c.playerId===pid&&!['abandoned','redeveloped'].includes(c.status));
 const under=buildings.filter(c=>c.status==='under-construction').length;
 const activeGoals=(p.goals||[]).filter(g=>g.status==='active').length;
 const sections=planning?[]:[
  {id:'projects',name:'Проекты',icon:'▱',count:p.portfolio.length+'/5',detail:'Карты на руке'},
  {id:'partners',name:'Партнёры',icon:'◇',count:state.partnershipMarket?.permanentByPlayer?.[pid]?'1/1':'0/1',detail:'Один договор · разовые сделки'},
  {id:'research',name:'Исследования',icon:'⌕',count:researchCount,detail:'Мои · '+activeResearch+' в работе'},
  {id:'goals',name:'Городские цели',icon:'◎',count:activeGoals,detail:'Активные · '+(p.goals||[]).length+' всего'},
  {id:'buildings',name:'Здания и стройки',icon:'▦',count:buildings.length,detail:under+' строятся'},
  {id:'archive',name:'Архив опыта',icon:'▧',count:docs.length,detail:'Свободные карты'},
  {id:'staff',name:'Сотрудники',icon:'♟',count:(p.workersLeft??0)+'/3',detail:'Штат и услуги'},
  {id:'finances',name:'Финансы',icon:'$',count:'$'+p.capital,detail:'Доход +$'+income+' / год'}
 ];
 const title=id=>departments.find(d=>d.id===id)?.name||sections.find(d=>d.id===id)?.name||'Планшет';
 const allowed=new Set(['overview',...departments.map(d=>d.id),...sections.map(s=>s.id)]);
 const hasDept=id=>departments.some(d=>d.id===id);
 const leader=planning?'После драфта':o.leaderUsedRound===state.round?'Действие использовано':state.phase==='development'&&state.developmentPlayer===pid&&!state.developmentComplete?'Доступно 1 действие':'В свою активацию';
 root.classList.add('office-tablet');
 const top=document.createElement('div');top.className='office-tablet-top';
 top.innerHTML='<div class="office-tablet-breadcrumb"><button type="button" class="office-tablet-back" data-office-tablet-back aria-label="Вернуться к планшету">‹ Планшет</button><strong data-office-sector-title></strong></div>'+
 '<div class="office-tablet-status"><span class="tablet-leader"><b>♜ Руководитель</b><small>'+esc(leader)+'</small></span>'+
 (planning?'':'<span class="tablet-stat"><b>$'+p.capital+'</b><small>Капитал</small></span><span class="tablet-stat"><b>+'+income+'</b><small>Доход</small></span><span class="tablet-stat"><b>'+(p.prestige||0)+'</b><small>VP</small></span><span class="tablet-stat"><b>'+p.influence+'</b><small>Влияние</small></span>')+'</div>';
 const board=document.createElement('section');board.className='office-tablet-overview';
 board.innerHTML='<div class="tablet-panel-header"><span>ОТДЕЛЫ КОМПАНИИ</span><small>Выберите сектор для крупного просмотра</small></div><div class="tablet-departments">'+departments.map(d=>
  '<button type="button" class="tablet-sector tablet-department '+(d.enabled?'':'future')+'" data-office-sector="'+d.id+'" style="--sector-color:'+colors[d.type]+'">'+
  '<span class="tablet-sector-top"><span class="tablet-icon">'+icons[d.id]+'</span><b>'+esc(d.short)+'</b><strong>'+(d.enabled?d.level+'/3':'—')+'</strong></span>'+
  '<span class="tablet-tier-track">'+[1,2,3].map(n=>'<i class="'+(n<=d.level?'filled':'')+'"></i>').join('')+'</span>'+
  '<small>'+(d.pending?'Продолжить выбор проекта':!d.enabled?'В разработке':d.need.length?d.need.map(t=>'<span class="tablet-need" style="--need-color:'+colors[t]+'">'+esc(labels[t])+'</span>').join(' '):'Все уровни открыты')+'</small></button>').join('')+'</div>'+
 (planning?'':'<div class="tablet-panel-header"><span>ПОРТФЕЛЬ КОМПАНИИ</span></div><div class="tablet-sectors">'+sections.map(d=>
  '<button type="button" class="tablet-sector" data-office-sector="'+d.id+'"><span class="tablet-sector-top"><span class="tablet-icon">'+d.icon+'</span><b>'+esc(d.name)+'</b><strong>'+esc(d.count)+'</strong></span><small>'+esc(d.detail)+'</small></button>').join('')+'</div>');
 const tabs=root.querySelector('.office-tabs');
 if(tabs){root.insertBefore(top,tabs.nextSibling);root.insertBefore(board,top.nextSibling);}
 else{root.prepend(board);root.prepend(top);}
 const company=root.querySelector('#companyOfficeRoot');
 function show(id,{scroll=true}={}){
  if(!allowed.has(id))id='overview';
  sector=id;root.dataset.tabletSector=id;
  board.hidden=id!=='overview';
  if(tabs)tabs.hidden=id!=='overview';
  top.querySelector('.office-tablet-breadcrumb').hidden=id==='overview';
  top.querySelector('[data-office-sector-title]').textContent=title(id);
  root.querySelectorAll('[data-office-group]').forEach(el=>{
   const group=el.dataset.officeGroup;
   el.hidden=!(group===id||group==='company'&&(hasDept(id)||id==='archive')||group==='planning'&&id==='overview');
  });
  if(company){
   company.dataset.tabletFocus=id;
   company.querySelectorAll('[data-company-dept]').forEach(el=>{el.hidden=el.dataset.companyDept!==id;});
   for(const selector of ['.company-heading','.company-leader']){const el=company.querySelector(selector);if(el)el.hidden=true;}
   const grid=company.querySelector('.company-grid');if(grid)grid.hidden=!hasDept(id);
   const archive=company.querySelector('.company-inbox');if(archive)archive.hidden=id!=='archive';
   const choice=company.querySelector('.company-choice');if(choice)choice.hidden=id!=='architecture';
  }
  if(scroll)root.scrollTop=0;
 }
 board.querySelectorAll('[data-office-sector]').forEach(b=>b.onclick=()=>show(b.dataset.officeSector));
 top.querySelector('[data-office-tablet-back]').onclick=()=>show('overview');
 controller=id=>show(id);
 show(sector,{scroll:false});
}
