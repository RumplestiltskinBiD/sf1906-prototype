// Shared approved goal-card face. Presentation only: claims and evaluation belong to game-core.

import {E614} from './physical-playtest-e614-data.js';
import {COASTAL_GOAL_DISTRICTS,CAPITAL_GOAL_MIN_MATERIALS,DISTRICT_GOAL_SPECS,districtGoalEligibleDistricts,cityGoalById,DISTRICTS} from './game-core.js?v=activation33';
import {renderTileIcon} from './physical-tile-icons.js?v=activation33';
import {BUILDING_TYPE_COLORS} from './building-type-palette.js';
export const GOAL_CARD_PRESENTATION={
 C07:{ids:null,stat:'2',headline:'Крупные здания',diagram:'capital',rule:'Два своих завершённых здания, каждое с рецептом от '+CAPITAL_GOAL_MIN_MATERIALS+' материалов. Любые районы.'},
 C06:{ids:COASTAL_GOAL_DISTRICTS,stat:'3/4',headline:'3 разных района',rule:'По одному своему готовому зданию в любых трёх: Outer Richmond, Outer Sunset, Marina, Financial District.'},
 C01:{ids:['outerrichmond','innerrichmond','sunset','innersunset'],stat:'2/4',headline:'2 разных района',types:['Жилое'],rule:'Два своих жилых здания в двух разных выделенных районах Richmond / Sunset.'},
 C02:{ids:['financial','civic','soma'],stat:'2',headline:'Здания бизнеса',types:['Бизнес'],rule:'Два своих бизнес-здания в Financial District, Civic Center или SoMa.'},
 C03:{ids:DISTRICTS.filter(d=>d.port||d.rail).map(d=>d.id),stat:'2',headline:'В одном районе',types:['Промышленное','Торговое'],rule:'Два своих здания в одном выделенном районе с портом или ж/д: промышленное и торговое.'},
 C04:{ids:null,stat:'2',headline:'Разные службы',types:['Общественное'],rule:'Два своих завершённых общественных здания разных типов в двух разных районах. Любые районы.'},
 C05:{ids:['missionbay'],stat:'3',headline:'В одном районе',rule:'Три своих готовых здания в Mission Bay, минимум две разные категории.'},
 ...Object.fromEntries(DISTRICT_GOAL_SPECS.map(g=>[g.id,{ids:districtGoalEligibleDistricts(g),stat:g.distinctDistricts?g.count+'/'+districtGoalEligibleDistricts(g).length:String(g.count),headline:g.distinctDistricts?'В разных районах':g.type==='Промышленное'?'Промышленные здания':g.type==='Торговое'?'Торговые здания':'В одном районе',types:g.requiredTypes??(g.type?[g.type]:undefined),landmarkId:g.landmarkId,rule:cityGoalById(g.id).requirement+'.'}]))
};
const NS='http://www.w3.org/2000/svg',el=(name,attrs={})=>{const n=document.createElementNS(NS,name);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n};
function miniMap(ids,landmarkId=null){
 const set=new Set(ids),svg=el('svg',{viewBox:'16 18 820 574',role:'img','aria-label':'Подходящие районы: '+E614.districts.filter(d=>set.has(d.id)).map(d=>d.name).join(', ')});
 svg.append(el('rect',{x:16,y:18,width:820,height:574,fill:'#d7e3df'}));
 for(const d of E614.districts){const is=set.has(d.id),closed=!d.slots;const landmark=d.id===landmarkId;const fill=is?'#c58a43':landmark?'#91a68c':closed?'#bdc9b9':'#dbd7c7';const poly=el('polygon',{points:d.polygon.map(p=>p.join(',')).join(' '),fill,stroke:is?'#65421d':landmark?'#49674e':'#8d9488','stroke-width':is?7:landmark?5:2,'data-district':d.id,'data-eligible':String(is),...(landmark?{'data-landmark':'true'}:{}),class:closed&&!landmark?'sf-goal-closed':''});const title=el('title');title.textContent=d.name;poly.append(title);svg.append(poly);}
 // Draw selected boundaries again over adjacent neutral paths, so the outline is never erased.
 for(const d of E614.districts.filter(d=>set.has(d.id))){svg.append(el('polygon',{points:d.polygon.map(p=>p.join(',')).join(' '),fill:'none',stroke:'#67472a','stroke-width':5.5,'pointer-events':'none'}));}
 // Minimal north arrow outside the geography; no artificial icons inside the districts.
 const compass=el('g',{transform:'translate(790 67)','aria-hidden':'true'});compass.append(el('path',{d:'M0 -21L-9 5L0 0L9 5Z',fill:'#516b68'}));const label=el('text',{x:0,y:-35,fill:'#516b68','font-size':22});label.textContent='N';compass.append(label);svg.append(compass);
 return svg;
}
function civicDiagram(){
 const svg=el('svg',{viewBox:'16 18 820 574',role:'img','aria-label':'Два разных общественных здания в двух разных районах; конкретные районы не заданы'});
 svg.append(el('rect',{x:16,y:18,width:820,height:574,fill:'#e8e4d7'}));
 // Two abstract territories, not actual geography; matching public category and distinct A/B projects.
 for(const [x,k] of [[85,'A'],[505,'B']]){
  const polygon=el('path',{d:'M'+x+' 128l88 -38 135 30 55 74 -17 142 -101 50 -133 -37 -45 -95Z',fill:'#d6e0e6',stroke:'#607b8b','stroke-width':5.5});
  svg.append(polygon);
  svg.append(renderTileIcon(document,'completion',{x:x+68,y:176,size:125,ink:BUILDING_TYPE_COLORS['Общественное'],surface:'#FFF4DB',label:'Завершённое общественное здание'}));
  const tag=el('text',{x:x+130,y:326,fill:'#365267','font-size':42});tag.textContent=k;svg.append(tag);
 }
 const distinct=el('text',{x:424,y:249,'font-size':66,fill:'#735637'});distinct.textContent='≠';svg.append(distinct);
 const title=el('text',{x:426,y:446,'font-size':35,fill:'#365267'});title.textContent='Два разных района';svg.append(title);
 const sub=el('text',{x:426,y:491,'font-size':26,fill:'#596d73'});sub.textContent='Два разных проекта';svg.append(sub);
 return svg;
}
function capitalDiagram(){
 const svg=el('svg',{viewBox:'16 18 820 574',role:'img','aria-label':'Два завершённых здания, каждое требует не менее '+CAPITAL_GOAL_MIN_MATERIALS+' материалов. Любые районы.'});
 svg.append(el('rect',{x:16,y:18,width:820,height:574,fill:'#e8e4d7'}));
 for(const x of [226,626]){
  svg.append(renderTileIcon(document,'completion',{x:x-117,y:87,size:234,ink:'#878177',surface:'#FFF4DB',decorative:true}));
  const number=el('text',{x,y:357,'font-size':62,fill:'#69421f'});number.textContent='≥'+CAPITAL_GOAL_MIN_MATERIALS;svg.append(number);
  const label=el('text',{x,y:417,'font-size':33,fill:'#596d73'});label.textContent='материалов';svg.append(label);
 }
 const plus=el('text',{x:426,y:215,'font-size':68,fill:'#735637'});plus.textContent='+';svg.append(plus);
 const label=el('text',{x:426,y:516,'font-size':32,fill:'#365267'});label.textContent='Любые районы';svg.append(label);
 return svg;
}
function inlineIcon(id,color='#293b3e'){
 const svg=el('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});svg.append(renderTileIcon(document,id,{x:0,y:0,size:24,ink:color,surface:'#efe2c4',decorative:true}));return svg;
}
function completedIcon(type){
 const color=type?BUILDING_TYPE_COLORS[type]:'#878177';
 const svg=el('svg',{viewBox:'0 0 24 24','data-completion-category':type||'any',role:'img','aria-label':type?'Завершённое '+type.toLowerCase()+' здание':'Завершённое здание любой категории'});
 svg.append(renderTileIcon(document,'completion',{x:0,y:0,size:24,ink:color,surface:'#FFF4DB',decorative:true}));return svg;
}
export function renderGoalCard(goal){
 const ex=GOAL_CARD_PRESENTATION[goal.id],article=document.createElement('article');article.className='sf-goal-face';article.dataset.goal=goal.id;
 article.innerHTML='<div class="sf-goal-card-inner"><div class="sf-goal-card-header"><span>ГОРОДСКАЯ ЦЕЛЬ</span><span>'+goal.id+'</span></div><h3'+(goal.name.length>26?' class="sf-goal-long"':'')+'>'+goal.name+'</h3><div class="sf-goal-map-frame'+(ex.ids?'':' sf-goal-symbolic')+'"></div><div class="sf-goal-badge"><strong>'+ex.stat+'</strong><span class="sf-goal-condition">'+ex.headline+'</span></div><p class="sf-goal-rule">'+ex.rule+'</p><div class="sf-goal-reward"><span><b>+$'+goal.reward.capital+'</b></span><span><b>'+goal.reward.prestige+' VP</b></span>'+(goal.reward.influence?'<span class="sf-goal-influence-gain">+'+goal.reward.influence+'</span>':'')+'<span class="sf-goal-penalty">Провал −'+goal.failPrestige+' VP</span></div></div>';
 article.querySelector('.sf-goal-map-frame').append(ex.ids?miniMap(ex.ids,ex.landmarkId):ex.diagram==='capital'?capitalDiagram():civicDiagram());
 const category=article.querySelector('.sf-goal-condition'),symbols=document.createElement('span');symbols.className='sf-goal-category-symbol';
 (ex.types?.length?ex.types:[null]).forEach((type,i)=>{if(i){const plus=document.createElement('span');plus.className='sf-goal-plus';plus.textContent='+';symbols.append(plus);}symbols.append(completedIcon(type));});
 category.before(symbols);
 if(goal.reward.influence)article.querySelector('.sf-goal-influence-gain').append(inlineIcon('influence'));
 return article;
}

export function mountGoalCards(root, lookup){
 for(const host of root.querySelectorAll('[data-goal-face]')){
  const goal=lookup(host.dataset.goalFace);
  if(goal && GOAL_CARD_PRESENTATION[goal.id])host.replaceChildren(renderGoalCard(goal));
 }
}
