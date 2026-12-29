import {E614} from './physical-playtest-e614-data.js';
import {districtById,projectById} from './game-core.js?v=production50';
const name=id=>districtById(id)?.name??id;
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
const svgEl=(tag,attrs)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n;};
export function mountCatastropheFinale({dialog,button}){
 let result=null,stage=0,shown=null;
 const body=dialog.querySelector('[data-finale-body]'),heading=dialog.querySelector('[data-finale-heading]');
 const prev=dialog.querySelector('[data-finale-prev]'),next=dialog.querySelector('[data-finale-next]'),skip=dialog.querySelector('[data-finale-skip]');
 const close=dialog.querySelector('[data-finale-close]');
 const max=()=>result.simulation.events.length+2;
 function show(){
  if(!result)return;
  const {simulation:sim,entries,players}=result,final=stage===max(),quake=stage===0;
  const events=sim.events.slice(0,Math.max(0,stage-1));
  const burning=new Set(quake?[]:[...sim.starts,...events.flatMap(e=>e.ignited)]);
  const pressure=Object.fromEntries(Object.values(sim.nodes).map(n=>[n.id,n.initialAfterQuakeP]));
  for(const event of events)for(const hit of event.hits)pressure[hit.id]=hit.after;
  heading.textContent=quake?'1 · Землетрясение':stage===1?'2 · Начальные очаги':final?'4 · Восстановление города':'3 · Распространение пожара · '+(stage-1)+' / '+sim.events.length;
  body.replaceChildren();
  if(quake)body.append(el('p','finale-note','У 0–1: район цел. У 2: повреждения, П +1. У ≥3: район разрушен и загорается. Красный контур обозначает разрушение.'));
  else if(stage===1)body.append(el('p','finale-note','Начальные очаги: '+(sim.starts.map(name).join(', ')||'нет')+'. '+(sim.guaranteedSource?'Дополнительный очаг в '+name(sim.guaranteedSource)+': ни один застроенный район не загорелся естественно.':'Дополнительный очаг не нужен.')));
  else if(!final){const e=events.at(-1);body.append(el('p','finale-note',name(e.source)+' передаёт +'+sim.config.spread+' П всем соседним районам. '+(e.ignited.length?'Загорелись: '+e.ignited.map(name).join(', ')+'.':'Новых очагов нет.')));}
  if(final){
   body.append(el('h3','finale-winner',(result.winners.length>1?'Ничья: ':'Победитель: ')+result.winners.map(i=>players[i].name).join(', ')));
   const grid=el('div','finale-score-grid');
   for(const p of [...players].sort((a,b)=>b.finalVP-a.finalVP)){
    const card=el('article','finale-score');
    card.append(el('h4','',p.name),el('strong','finale-total',p.finalVP+' VP'),el('p','','До катастрофы: '+p.phaseOneVP+' VP'),el('p','','Здания: выжило '+p.survivingBuildings+' · потеряно '+p.lostBuildings),el('p','','Здания +'+p.buildingVp+' · запасы +'+p.stockVp+' · права +'+p.deedVp),el('p','','Приют +'+p.orphanageVp+' · медицина +'+p.medicalVp),el('small','','Запасы: сохранено '+p.survivingStock+' · потеряно '+p.lostStock));
    grid.append(card);
   }
   body.append(grid);
  }
  const map=svgEl('svg',{viewBox:'0 0 900 600',role:'img','aria-label':'Карта состояния районов'});
  map.classList.add('finale-map');
  const labels=[];
  for(const d of E614.districts){
   const n=sim.nodes[d.id],fire=burning.has(d.id),destroyed=n?.quake==='destroyed',damage=n?.quake==='damaged';
   const fill=fire?'#a44731':destroyed?'#7b3738':damage?'#c9a35a':n?'#72977c':'#586d76';
   const poly=svgEl('polygon',{points:d.polygon.map(p=>p.join(',')).join(' '),fill,stroke:destroyed?'#f33':'#e5e1ce','stroke-width':destroyed?3:1.5});
   poly.append(svgEl('title',{}));poly.lastChild.textContent=name(d.id)+(n?' · У'+n.z+' П'+pressure[d.id]:'');map.append(poly);
   if(n){const x=d.label.x,y=d.label.y,t=svgEl('text',{x,y,'text-anchor':'middle','font-size':14,fill:'#fff','font-weight':'700','paint-order':'stroke',stroke:'#26332e','stroke-width':3});t.textContent=name(d.id).replace('District','').replace('Western Addition','Western').replace('Pacific Heights','Pacific');labels.push(t);}
  }
  map.append(...labels);
  body.append(map,el('p','finale-legend','Зелёный — цел · охра — повреждён · красный — разрушен / горит'));
  const detail=el('details','finale-details');detail.append(el('summary','','Районы и здания'));
  for(const n of Object.values(sim.nodes)){
   const sites=entries.filter(e=>e.districtId===n.id);
   if(!sites.length&&!burning.has(n.id)&&n.quake==='intact')continue;
   const lost=n.quake==='destroyed'||burning.has(n.id);
   const item=el('section','finale-district');
   item.append(el('strong','',name(n.id)+' · У'+n.z+' / П'+pressure[n.id]+' · '+(burning.has(n.id)?'пожар':n.quake==='destroyed'?'разрушен':n.quake==='damaged'?'повреждён':'цел')));
   for(const e of sites)item.append(el('div','',projectById(e.projectId)?.name+' · '+players[e.playerId].name+' · '+(lost?'потеряно':'сохранилось')+(lost?'':(' · запасов '+e.stock.length))));
   detail.append(item);
  }
  body.append(detail);
  prev.disabled=stage===0;next.textContent=final?'Закрыть':'Далее →';skip.hidden=final;
  body.scrollTop=0;
 }
 function open(at=0){if(!result)return;stage=at;show();if(!dialog.open)dialog.showModal();}
 prev.addEventListener('click',()=>{if(stage>0){stage--;show();}});
 next.addEventListener('click',()=>{if(stage>=max())dialog.close();else{stage++;show();}});
 skip.addEventListener('click',()=>{stage=max();show();});
 close.addEventListener('click',()=>dialog.close());
 button.addEventListener('click',()=>open(max()));
 return {sync(value){
  result=value;button.hidden=!result;
  if(!result){shown=null;if(dialog.open)dialog.close();return;}
  if(value!==shown){shown=value;open();}
 }};
}
