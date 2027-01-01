import {stepBot} from './bot.mjs?v=northern57';
import {OFFICE_CATASTROPHE_PROFILE} from './bot-catastrophe-profiles.mjs?v=production50';
import {catastropheForecast} from './bot-catastrophe.mjs?v=northern57';
import * as G from './game-core.js?v=northern57';

const CONFIG='sf1906_office_preview_config_v1';
const DEFAULT=['human','economist','builder'];
const valid=roles=>Array.isArray(roles)&&roles.length===3&&roles.every(r=>['human','economist','builder'].includes(r));
export function decisionOwner(s){
 if(s.finished)return null;
 const bakery=G.currentBakeryReward(s);if(bakery)return bakery.playerId;
 let x=G.f04NoticePreview(s)?.notices.find(n=>n.status==='choose');if(x)return x.playerId;
 x=G.currentReinforcementChoice(s);if(x)return s.constructions.find(c=>c.id===(x.id??x.constructionId))?.playerId;
 for(const fn of ['currentBreadProductionChoice','currentSailorRecruitment','currentWorkforceLink','currentPressCampaign','currentE01PendingContract','currentPartnerCompletion','currentBasinExchange']){
   x=G[fn](s);if(x)return x.playerId;
 }
 if(s.phase==='draft')return G.currentDraftPlayer(s);
 if(s.phase==='declare')return G.c03OfferPlayer(s)??G.currentDeclarer(s)??null;
 if(s.phase==='bids')return G.currentBidTask(s)?.player;
 if(s.phase==='upkeep')return s.yearTransition?.playerId;
 if(s.phase==='crime-assessment')return G.currentAnnualCrimeAssessment(s)?.playerId;
 if(s.phase==='development'&&!s.developmentComplete)return G.currentDeveloper(s);
 return null;
}
const names={organizeE02TradeEvent:'организует торговое событие',chooseE01Contract:'выбирает арендный контракт',settleE04Strike:'урегулирует забастовку',chooseE06Relief:'решает вопрос общественных работ',returnC02Lot:'возвращает похищенный груз',fileF01Notice:'подаёт пожарную жалобу',completeF02Operation:'проводит спасательную операцию',completeC01Raid:'проводит полицейский рейд',completeH01Expedition:'организует санитарную экспедицию',completeH02Expedition:'устраняет транспортный кризис',chooseF04Notice:'выбирает объект предписания',resolveF04Notice:'устраняет пожарное предписание',donateH04:'финансирует санитарные пункты',acceptC03Offer:'принимает сомнительное разрешение',declineC03Offer:'отклоняет сомнительное разрешение',claimE03WarehouseAid:'передаёт помощь из склада',settleLegalCase:'улаживает дело',resolveAnnualCrimeAssessment:'оплачивает годовой штраф',resolvePressCampaign:'выбирает газетную кампанию',useSocialClub:'налаживает связи',officeInvestor:'привлекает инвестора',officeFundResearch:'финансирует исследование через офис',officePublicRelations:'укрепляет общественные связи',officeReportGoal:'досрочно отчитывает цель',officeClaimGoal:'принимает цель через офис',officeAssign:'развивает отдел',officeProject:'работает с проектами через бюро',officeTransit:'организует поездку руководителем',revealStarterDraft:'открывает стартовые проекты',toggleStarterDraftCard:'выбирает проект',confirmStarterDraft:'подтверждает стартовые проекты',claimProject:'подаёт заявку',passDeclaration:'заканчивает заявки',submitBid:'делает ставку',selectWorker:'выбирает представителя',beginConstruction:'начинает стройку',executeDelivery:'организует доставку',moveWorker:'перемещает представителя',endActivation:'завершает ход',fundResearch:'финансирует исследование',resolveReinforcementChoice:'определяет укрепление',useFirehouseAction:'готовит пожарную защиту',claimCityGoal:'берёт цель',beginBidding:'начинаются торги',resolveTenders:'подводятся итоги торгов',cleanupMarket:'завершение года',activateBakery:'активирует пекарню',resolveBakeryReward:'выбирает награду артели',useAdvertisingAgency:'заказывает рекламу',takeBankLoan:'берёт кредит'};
export function setupBotUI({getState,render,beforeAction,afterAction,blocked=()=>false}){
 let config;
 try{config=JSON.parse(localStorage.getItem(CONFIG)||'null')}catch{}
 let roles=valid(config?.roles)?config.roles:DEFAULT.slice();
 let catastropheAware=config?.catastropheAware===true;
 let paused=true, timer=null, steps=0, last='Готово к запуску', note='', delay=220, busy=false;
 const button=document.createElement('button');button.type='button';button.id='botSettingsBtn';button.className='icon-btn';button.textContent='🤖';button.title='Настройки ботов';button.setAttribute('aria-label','Настройки ботов');
 document.querySelector('.top-actions').prepend(button);
 const dialog=document.createElement('dialog');dialog.id='botSetup';
 dialog.style.cssText='max-width:min(420px,92vw);width:100%;max-height:85dvh;overflow:auto;background:#202529;color:#f5f2e8;border:1px solid #6c777c;border-radius:12px;padding:18px;z-index:9999';
 dialog.innerHTML='<h2 style="margin:0 0 8px">Тест с ботами</h2><p style="font-size:13px">Отдельное сохранение. Боты используют обычные правила, планируют цели, инициативу, газетные события и последовательность действий в активации. Общие переходы в партии с людьми подтверждаются вручную.</p><div id="botRoleRows"></div><label style="display:flex;gap:8px;align-items:flex-start;margin:12px 0;padding:9px;border:1px solid #72887b;border-radius:8px"><input type="checkbox" id="botCatastropheAware" style="width:20px;height:20px;flex-shrink:0"><span><b>Боты готовятся к катастрофе</b><small style="display:block;margin-top:3px;color:#d0d6ca">Тест: У3 — повреждение, У4 — разрушение, П4 — пожар, +1 соседям. Меняет только решения ботов.</small></span></label><div id="botCatastropheReport" style="margin:8px 0;font-size:12px;line-height:1.4" hidden></div><label style="display:block;margin:10px 0">Скорость <select id="botSpeed"><option value="220">Обычная</option><option value="20">Быстрая</option><option value="800">Медленная</option></select></label><p id="botLast" style="font-size:13px;overflow-wrap:anywhere"></p><div style="display:flex;flex-wrap:wrap;gap:8px"><button class="primary-btn" id="botRun">Играть / продолжить</button><button class="secondary-btn" id="botPause">Пауза</button><button class="secondary-btn" id="botClose">Закрыть</button></div><p style="font-size:12px">На паузе за всех можно играть вручную. Отмена действия останавливает ботов. Если бот не сможет выбрать допустимое действие, он остановится.</p>';
 document.body.append(dialog);
 const status=document.createElement('div');status.id='botStatus';status.hidden=true;
 status.style.cssText='position:fixed;left:50%;top:max(52px,env(safe-area-inset-top));transform:translateX(-50%);z-index:2147483645;background:#202529;color:#fff;border:1px solid #7e9f8b;border-radius:10px;padding:6px 9px;max-width:92vw;box-shadow:0 3px 14px #0008;font-size:12px;align-items:center;gap:8px';
 status.innerHTML='<span id="botStatusText"></span><button class="secondary-btn" id="botQuickPause">Ⅱ</button>';
 document.body.append(status);
 const $=id=>document.getElementById(id);
 const controlled=()=>roles.flatMap((r,i)=>r==='human'?[]:[i]);
 const automaticOnly=()=>!paused&&controlled().length===3;
 const controlsDecision=s=>!blocked()&&!paused&&(controlled().includes(decisionOwner(s))||(decisionOwner(s)==null&&controlled().length===3&&!s.finished));
 function paintCatastrophe(){
   const report=$('botCatastropheReport');report.hidden=!$('botCatastropheAware').checked;
   if(report.hidden)return;
   const s=getState(),f=catastropheForecast(s,OFFICE_CATASTROPHE_PROFILE);
   report.textContent=(s.finished?'Итоговый прогноз':'Прогноз, если катастрофа сейчас')+': '+f.burning+' из '+f.total+' районов горят; '+f.lost+' из '+f.built+' зданий потеряны. '+f.own.map(p=>s.players[p.playerId].name+': '+(p.built-p.lost)+'/'+p.built+' выживших').join(' · ')+'. Очки не меняются.';
 }
 $('botCatastropheAware').onchange=paintCatastrophe;
 function paint(){
   const s=getState(),owner=decisionOwner(s);
   button.title=(paused?'Боты: пауза / настройки':'Боты: '+(controlsDecision(s)?'выполняют ход':'ожидание человека'))+(catastropheAware?' · готовятся к катастрофе':'');
   button.style.opacity=paused?'0.65':'1';
   $('botLast').textContent=note||last;
   status.hidden=!controlsDecision(s)||dialog.open;
   status.style.display=status.hidden?'none':'flex';
   $('botStatusText').textContent=(owner==null?'Переход этапа':s.players[owner].name+' · бот')+' · '+last;
 }
 function pause(message='Боты на паузе'){
   paused=true;clearTimeout(timer);timer=null;note=message;paint();
 }
 function open(){
   pause('Выбор управления');
   $('botRoleRows').replaceChildren(...roles.map((role,i)=>{
     const label=document.createElement('label');label.style.cssText='display:flex;justify-content:space-between;align-items:center;margin:10px 0;gap:8px';
     label.textContent=getState().players[i].name;
     const sel=document.createElement('select');sel.id='botRole'+i;
     for(const [v,t] of [['human','Человек'],['economist','Бот · экономист'],['builder','Бот · застройщик']]){const opt=document.createElement('option');opt.value=v;opt.textContent=t;sel.append(opt)}
     sel.value=role;label.append(sel);return label;
   }));
   $('botSpeed').value=String(delay);$('botCatastropheAware').checked=catastropheAware;paintCatastrophe();if(!dialog.open)dialog.showModal();paint();
 }
 function tick(){
   timer=null;if(paused||dialog.open||busy||!controlsDecision(getState())){paint();return;}
   const s=getState();let oldPhase=s.phase,oldRound=s.round;
   busy=true;
   try{
     const result=stepBot(s,{controlled:controlled(),styles:Object.fromEntries(roles.map((r,i)=>[i,r])),advanceShared:controlled().length===3,catastropheAware,catastropheProfile:OFFICE_CATASTROPHE_PROFILE});
     if(result.waiting){pause('Ожидание выбора: '+result.waiting);return;}
     // An engine response can signal a newly created mandatory choice.
     const transitional=['pending-press-campaign','upkeep-choice','crime-choice','pending-building-choice','f04-choice','reinforcement-choice','e01-choice','bread-production-choice'];
     if(!result.ok&&!transitional.includes(result.reason)){pause('Бот остановлен: '+(result.reason||'неизвестное действие'));render();return;}
     beforeAction();
     last=(result.playerId==null?'':s.players[result.playerId].name+': ')+(names[result.method]||result.method||'решение');
     note='';afterAction(result,oldPhase,oldRound);steps++;
     if(steps>1500)pause('Защитная остановка: слишком много шагов');
     render();
   }catch(e){console.error(e);pause('Ошибка бота: '+e.message);render();}
   finally{busy=false;refresh();}
 }
 function refresh(){
   paint();if(paused||dialog.open||busy||timer!==null)return;
   if(controlsDecision(getState()))timer=setTimeout(tick,delay);
 }
 button.onclick=open;$('botQuickPause').onclick=()=>{pause();render();};
 $('botRun').onclick=()=>{
   roles=roles.map((r,i)=>$('botRole'+i).value);delay=Number($('botSpeed').value)||220;
   catastropheAware=$('botCatastropheAware').checked;localStorage.setItem(CONFIG,JSON.stringify({roles,catastropheAware}));paused=false;note='';steps=0;dialog.close();render();refresh();
 };
 $('botPause').onclick=()=>{pause();dialog.close();render();};
 $('botClose').onclick=()=>{dialog.close();render();};
 dialog.addEventListener('cancel',()=>pause());
 // Prevent accidental human actions in automatic turns. Pausing enables manual
 // recovery; opening the bot settings is always possible.
 for(const type of ['click','pointerdown','keydown','submit']){
   document.addEventListener(type,e=>{
     if(!controlsDecision(getState())||dialog.open)return;
     // The read-only rulebook can interrupt automatic play and resumes it on close.
     if(e.target instanceof Node&&(status.contains(e.target)||button.contains(e.target)||document.getElementById('helpBtn')?.contains(e.target)))return;
     e.preventDefault();e.stopImmediatePropagation();
   },true);
 }
 if(!valid(config?.roles))open();
 else note='Сохранение загружено. Нажмите 🤖, чтобы продолжить автоматические ходы.';
 return {refresh,pause,controlsDecision,automaticOnly};
}
