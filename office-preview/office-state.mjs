// Isolated office prototype. Requirements are data, not a combination lookup.
// One achievement card can be committed once (including a two-color building).
// OFFICE 22: balance adjustment approved after the first five bot games.
export const OFFICE_INVESTOR_AMOUNT=2;
export const COMMERCE_OVERFLOW=2, COMMERCE_EXPORT_LIMIT=3;
export const OFFICE_TYPES=Object.freeze(['Жилое','Бизнес','Промышленное','Общественное','Торговое','research','partner','goal']);
export const OFFICE_TYPE_LABELS=Object.freeze({Жилое:'Жилое',Бизнес:'Бизнес',Промышленное:'Промышленное',Общественное:'Общественное',Торговое:'Торговое',research:'Исследование',partner:'Партнёрство',goal:'Городская цель'});
export const OFFICE_DEPARTMENTS=Object.freeze([
 {id:'architecture',name:'Архитектурное бюро',type:'Жилое',tiers:[
  {needs:['Жилое'],title:'Получить проект',text:'Открыть верхний проект колоды и купить по обычной начальной цене.'},
  {needs:['Бизнес','research'],title:'Выбрать проект',text:'Выбрать заранее: купить проект открытого рынка или раскрыть два верхних проекта колоды и купить один.'},
  {needs:['Промышленное','partner','goal'],title:'Двойная стройка',text:'Начать два строительства за одно основное действие представителя. Все обычные расходы сохраняются.'}
 ]},
 {id:'dispatch',name:'Диспетчерская',type:'Промышленное',tiers:[
  {needs:['Промышленное'],title:'Местная поездка',text:'Переместить свободного представителя на один соседний район без основного действия.'},
  {needs:['Торговое','partner'],title:'Дальний экипаж',text:'За $1 переместить свободного представителя на 1–3 района по существующим связям.'},
  {needs:['Промышленное','research','goal'],title:'Дополнительная доставка',text:'Дополнительный обычный рейс за год; все расходы и ограничения груза сохраняются.'}
 ]},
 {id:'commerce',name:'Коммерческий отдел',type:'Торговое',tiers:[
  {needs:['Торговое'],title:'Оптовый сбыт',text:'В одном обычном рейсе продать до '+COMMERCE_OVERFLOW+' розовых товаров сверх годового лимита одного получателя.'},
  {needs:['Бизнес','partner'],title:'Деловые переговоры',text:'Заключить разовую сделку или постоянное партнёрство руководителем вместо представителя. Свободный терминал занят до конца года.'},
  {needs:['Промышленное','Торговое','research'],title:'Экспорт товаров',text:'Доставить до '+COMMERCE_EXPORT_LIMIT+' розовых товаров в один морской порт. Обычная оплата перевозчику и производителю; +1 VP за три товара.'}
 ]},
 {id:'finance',name:'Финансовый отдел',type:'Бизнес',tiers:[
  {needs:['Бизнес'],title:'Частный инвестор',text:'Получить $'+OFFICE_INVESTOR_AMOUNT+' разового финансирования из банка.'},
  {needs:['Промышленное','research'],title:'Финансирование науки',text:'Выбрать одно открытое исследование и оплатить его обычную стоимость без действия представителя.'},
  {needs:['Торговое','research','goal'],title:'Спонсорская программа',text:'Выбрать открытое исследование: спонсор покрывает расходы, компания получает обычное признание.'}
 ]},
 {id:'secretariat',name:'Секретариат',type:'Общественное',tiers:[
  {needs:['Общественное'],title:'Общественные связи',text:'Получить один шаг влияния.'},
  {needs:['Жилое','Общественное'],title:'Досрочный отчёт',text:'Отчитаться по одной выполненной городской цели сейчас, сохранив обычную награду и условия аванса.'},
  {needs:['Бизнес','partner','goal'],title:'Переговоры с мэрией',text:'Взять открытую цель вне мэрии, при выполнении можно сразу отчитаться. Лимит одной новой цели в год сохраняется.'}
 ]}
]);
export const departmentById=id=>OFFICE_DEPARTMENTS.find(d=>d.id===id);
export function ensureOffice(state,playerId){
 const player=state.players?.[playerId];if(!player)return null;
 if(!player.office||typeof player.office!=='object')player.office={cards:[],assignments:{},leaderUsedRound:null,history:[],debugPartnerSerial:0};
 const o=player.office;
 if(!Array.isArray(o.cards))o.cards=[];
 if(!o.assignments||typeof o.assignments!=='object')o.assignments={};
 if(!Array.isArray(o.history))o.history=[];
 for(const d of OFFICE_DEPARTMENTS.filter(d=>d.tiers.length)){
   if(!Array.isArray(o.assignments[d.id]))o.assignments[d.id]=[];
   for(const [i,tier] of d.tiers.entries()){
     if(!Array.isArray(o.assignments[d.id][i]))o.assignments[d.id][i]=[];
     for(let j=0;j<tier.needs.length;j++)if(o.assignments[d.id][i][j]===undefined)o.assignments[d.id][i][j]=null;
   }
 }
 return o;
}
export function grantOfficeCard(state,playerId,card){
 const o=ensureOffice(state,playerId);
 if(!o||!card?.id||o.cards.some(c=>c.id===card.id)||!card.types?.length||!card.types.every(t=>OFFICE_TYPES.includes(t)))return false;
 o.cards.push({...card,types:[...new Set(card.types)],round:state.round});
 return true;
}
export function grantDebugPartner(state,playerId){
 const o=ensureOffice(state,playerId);if(!o||state.finished)return false;
 o.debugPartnerSerial=(o.debugPartnerSerial||0)+1;
 return grantOfficeCard(state,playerId,{id:'debug-partner:'+o.debugPartnerSerial,types:['partner'],name:'Тестовое партнёрство №'+o.debugPartnerSerial,debug:true});
}
export function officeLevel(state,playerId,deptId){
 const d=departmentById(deptId),o=state.players?.[playerId]?.office;if(!d||!o)return 0;
 let level=0;
 for(const [i,t] of d.tiers.entries()){
  const a=o.assignments[deptId]?.[i]||[];
  if(!t.needs.every((need,j)=>o.cards.some(c=>c.id===a[j]&&c.types.includes(need))))break;
  level++;
 }
 return level;
}
export function usedOfficeCards(state,playerId){const o=state.players?.[playerId]?.office;return new Set(Object.values(o?.assignments||{}).flat(2).filter(Boolean));}
export function officeAvailableCards(state,playerId,type=null){
 const o=state.players?.[playerId]?.office,used=usedOfficeCards(state,playerId);
 return (o?.cards||[]).filter(c=>!used.has(c.id)&&(!type||c.types.includes(type)));
}
export function officeTurn(state,playerId){
 return state.phase==='development'&&!state.developmentComplete&&!state.finished&&state.developmentPlayer===playerId;
}
export function assignOfficeCard(state,playerId,deptId,tier,slot,cardId){
 if(!officeTurn(state,playerId))return {ok:false,reason:'office-turn'};
 const d=departmentById(deptId),o=ensureOffice(state,playerId),need=d?.tiers?.[tier]?.needs?.[slot];
 if(!need||!o||officeLevel(state,playerId,deptId)!==tier||o.assignments[deptId][tier][slot])return {ok:false,reason:'office-slot'};
 const card=officeAvailableCards(state,playerId,need).find(c=>c.id===cardId);
 if(!card)return {ok:false,reason:'office-card'};
 o.assignments[deptId][tier][slot]=cardId;
 const level=officeLevel(state,playerId,deptId);
 o.history.push({kind:'assign',round:state.round,deptId,tier,slot,cardId});
 state.log?.push({msg:state.players[playerId].name+': документ «'+card.name+'» вложен в '+d.name+(level===tier+1?' · открыт уровень '+level:'')+'.',cls:'accent'});
 return {ok:true,level,unlocked:level===tier+1};
}
export function officeLeaderReady(state,playerId,deptId,level){
 const o=state.players?.[playerId]?.office;
 return !!o&&officeTurn(state,playerId)&&o.leaderUsedRound!==state.round&&officeLevel(state,playerId,deptId)>=level;
}
export function spendOfficeLeader(state,playerId,deptId,level){
 if(!officeLeaderReady(state,playerId,deptId,level))return false;
 const o=ensureOffice(state,playerId);o.leaderUsedRound=state.round;
 o.history.push({kind:'action',round:state.round,deptId,level});
 return true;
}
