import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=office-market5';
import {initialBotGame,seeded,simulate} from './bot.mjs';
import {OFFICE_DEPARTMENTS,grantOfficeCard,grantDebugPartner,assignOfficeCard,officeAvailableCards,officeLevel,ensureOffice} from './office-state.mjs?v=departments20';
import {officeBlindProject,beginOfficeProjectChoice,officeProjectChoices,finishOfficeProjectChoice,cancelOfficeProjectChoice,officeTransitTargets,officeTransit,officeBuildOptions,officeDoubleConstruction} from './office-actions.mjs?v=market5';
function fixture(){
 const s=initialBotGame(seeded(5));s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;s.activationMainActionUsed=false;s.newsCurrentIds=['E01'];s.round=3;s.projectMarketRefreshedRound=3;s.players.forEach(p=>p.capital=30);s.players[0].portfolio=['tenement','pub'];s.constructions=[];s.nextConstructionId=1;
 return s;
}
function grant(s,type,id=type){grantOfficeCard(s,0,{id:'test:'+id,types:[type],name:id});return 'test:'+id}
function unlock(s,id,level){
 const def=OFFICE_DEPARTMENTS.find(d=>d.id===id);
 for(let i=0;i<level;i++)for(let j=0;j<def.tiers[i].needs.length;j++){const c=grant(s,def.tiers[i].needs[j],id+i+j);assert.equal(assignOfficeCard(s,0,id,i,j,c).ok,true)}
}
test('real completed building grants one document; mixed building one card usable in either department',()=>{
 const s=fixture();const c={id:'C1',projectId:'brewery',playerId:0,districtId:'soma',plotSlot:1,status:'under-construction',materialsDelivered:[...G.projectById('brewery').materials],warehouseInventory:[],startedRound:1};
 s.constructions.push(c);s.nextConstructionId=2;assert.equal(G.completeConstruction(s,c).ok,true);assert.equal(G.completeConstruction(s,c).ok,false);
 assert.equal(officeAvailableCards(s,0).length,1);const card=officeAvailableCards(s,0)[0];assert.deepEqual(card.types,['Промышленное','Торговое']);
 assert.equal(assignOfficeCard(s,0,'dispatch',0,0,card.id).ok,true);assert.equal(officeAvailableCards(s,0).length,0);
 assert.equal(assignOfficeCard(s,0,'dispatch',1,0,card.id).ok,false);
});
test('funded research and reported distinct goal earn actual documents; no repeated goal card',()=>{
 const s=fixture();s.research.R01={status:'held',holderId:0,acquiredRound:2};const prev=G.researchFundingPreview(s,0,'R01');assert.equal(prev.ok,true,JSON.stringify(prev));assert.equal(G.fundResearch(s,0,'R01').ok,true);assert.equal(officeAvailableCards(s,0,'research').length,1);
 s.constructions=[{id:'C1',playerId:0,projectId:'bank',status:'complete',districtId:'financial'},{id:'C2',playerId:0,projectId:'bureau',status:'complete',districtId:'civic'}];
 s.players[0].goals=[{uid:'a',id:'C02',status:'active',acquiredRound:1},{uid:'b',id:'C02',status:'active',acquiredRound:1}];
 assert.equal(G.reportCompletedCityGoals(s).length,2);assert.equal(officeAvailableCards(s,0,'goal').length,1);
 assert.equal(G.reportCompletedCityGoals(s).length,0);
});
test('1 / 3 / 6 cards, no sharing, future levels locked until earlier slots filled',()=>{
 const s=fixture(),r=grant(s,'Жилое'),b=grant(s,'Бизнес');assert.equal(assignOfficeCard(s,0,'architecture',1,0,b).ok,false);
 assert.equal(assignOfficeCard(s,0,'architecture',0,0,r).ok,true);assert.equal(officeLevel(s,0,'architecture'),1);
 assert.equal(assignOfficeCard(s,0,'architecture',1,0,b).ok,true);assert.equal(officeLevel(s,0,'architecture'),1);
 assert.equal(assignOfficeCard(s,0,'architecture',1,1,grant(s,'research')).ok,true);assert.equal(officeLevel(s,0,'architecture'),2);
 for(const [j,t] of ['Промышленное','partner','goal'].entries())assert.equal(assignOfficeCard(s,0,'architecture',2,j,grant(s,t)).ok,true);
 assert.equal(officeLevel(s,0,'architecture'),3);assert.equal(officeAvailableCards(s,0).length,0);
 assert.equal(officeLevel(JSON.parse(JSON.stringify(s)),0,'architecture'),3);
});
test('blind project charges normal price and spends leader; one office action across departments',()=>{
 const s=fixture();unlock(s,'architecture',1);unlock(s,'dispatch',1);const top=s.deck[0],price=G.projectById(top.id).open,n=s.deck.length;
 assert.equal(officeBlindProject(s,0).ok,true);assert.equal(s.players[0].capital,30-price);assert.equal(s.deck.length,n-1);assert.equal(s.players[0].portfolio.at(-1),top.id);
 assert.equal(officeBlindProject(s,0).ok,false);const w=s.players[0].workers[0];assert.equal(officeTransitTargets(s,0,w.id,1).length,0);s.round++;assert.ok(officeTransitTargets(s,0,w.id,1).length>0);
});
test('blind unaffordable returns top, reveal spends leader; full hand does not spend',()=>{
 const s=fixture();unlock(s,'architecture',1);s.players[0].capital=0;const top=s.deck[0];assert.equal(officeBlindProject(s,0).unaffordable,true);assert.equal(s.deck[0].uid,top.uid);assert.equal(s.players[0].office.leaderUsedRound,s.round);
 const t=fixture();unlock(t,'architecture',1);t.players[0].portfolio=Array(5).fill('pub');assert.equal(officeBlindProject(t,0).reason,'hand-limit');assert.equal(t.players[0].office.leaderUsedRound,null);
});
test('level II source is exclusive, top two only, persists through reload, no peek before use',()=>{
 const s=fixture();unlock(s,'architecture',2);const before=JSON.stringify(s);
 assert.equal(officeProjectChoices(s,0).length,0);
 assert.equal(beginOfficeProjectChoice(s,0).ok,false);assert.equal(JSON.stringify(s),before);
 assert.equal(beginOfficeProjectChoice(s,0,'deck').ok,true);
 const t=JSON.parse(JSON.stringify(s)),options=officeProjectChoices(t,0);
 assert.deepEqual(options.map(x=>x.uid),t.deck.slice(0,2).map(x=>x.uid));
 assert.ok(options.every(x=>x.source==='deck'));
 const snapshot=JSON.stringify(t);
 assert.equal(beginOfficeProjectChoice(t,0,'market').ok,false);
 assert.equal(finishOfficeProjectChoice(t,0,t.market[0].uid).ok,false);
 assert.equal(finishOfficeProjectChoice(t,0,t.deck[2].uid).ok,false);
 assert.equal(JSON.stringify(t),snapshot);
 const c=options[1],row=structuredClone(t.market),deck=t.deck.map(x=>x.uid),capital=t.players[0].capital;
 assert.equal(finishOfficeProjectChoice(t,0,c.uid).ok,true);
 assert.equal(t.players[0].capital,capital-c.price);assert.equal(t.players[0].portfolio.at(-1),c.id);
 assert.deepEqual(t.deck.map(x=>x.uid),deck.filter(uid=>uid!==c.uid));
 assert.deepEqual(t.market,row);assert.equal(finishOfficeProjectChoice(t,0,c.uid).ok,false);
});
test('level II market cannot peek at the deck, cancellation leaves leader spent',()=>{
 const s=fixture();unlock(s,'architecture',2);const deck=JSON.stringify(s.deck),market=JSON.stringify(s.market);
 assert.equal(beginOfficeProjectChoice(s,0,'market').ok,true);
 assert.equal(officeProjectChoices(s,0).length,5);
 assert.ok(officeProjectChoices(s,0).every(c=>c.source==='market'));
 assert.equal(finishOfficeProjectChoice(s,0,s.deck[0].uid).ok,false);
 assert.equal(cancelOfficeProjectChoice(s,0).ok,true);
 assert.equal(JSON.stringify(s.deck),deck);assert.equal(JSON.stringify(s.market),market);
 assert.equal(s.players[0].office.leaderUsedRound,s.round);
 assert.equal(beginOfficeProjectChoice(s,0,'deck').ok,false);
});
test('closed peek without affordable project spends the leader without moving cards',()=>{
 const s=fixture();unlock(s,'architecture',2);s.players[0].capital=0;
 const before=JSON.stringify(s.deck);
 assert.equal(beginOfficeProjectChoice(s,0,'deck').ok,true);
 assert.equal(finishOfficeProjectChoice(s,0,s.deck[0].uid).reason,'capital-or-hand');
 assert.equal(cancelOfficeProjectChoice(s,0).ok,true);assert.equal(JSON.stringify(s.deck),before);
 assert.equal(beginOfficeProjectChoice(s,0,'market').ok,false);
});
test('dispatch I and II move free available worker, no worker action; II costs $1 and respects graph',()=>{
 for(const level of [1,2]){
  const s=fixture();unlock(s,'dispatch',level);const w=s.players[0].workers[0];const targets=officeTransitTargets(s,0,w.id,level);assert.ok(targets.length);assert.equal(officeTransit(s,0,w.id,'presidio',level).ok,false);const target=targets.at(-1);assert.equal(officeTransit(s,0,w.id,target.districtId,level).ok,true);assert.equal(w.districtId,target.districtId);assert.equal(w.used,false);assert.equal(s.players[0].workersLeft,3);assert.equal(s.activationMainActionUsed,false);assert.equal(s.players[0].capital,30-(level===2?1:0));
 }
});
test('double construction atomic, one ordinary action and one leader, two paid projects and distinct plots',()=>{
 const s=fixture();unlock(s,'architecture',3);const worker=s.players[0].workers[0].id;
 const first=officeBuildOptions(s,0,worker).find(c=>c.projectId==='tenement');assert.ok(first);
 const second=officeBuildOptions(s,0,worker,first).find(c=>c.projectId==='pub');assert.ok(second);
 const before=JSON.stringify(s);assert.equal(officeDoubleConstruction(s,0,worker,first,{...first}).ok,false);assert.equal(JSON.stringify(s),before);
 const r=officeDoubleConstruction(s,0,worker,first,second);assert.equal(r.ok,true,JSON.stringify(r));assert.equal(s.constructions.length,2);assert.equal(s.players[0].portfolio.length,0);assert.equal(s.players[0].workersLeft,2);assert.equal(s.players[0].workers.filter(w=>w.used).length,1);assert.equal(s.players[0].capital,30-first.cost-second.cost);assert.equal(s.activationMainActionUsed,true);assert.equal(s.players[0].office.leaderUsedRound,s.round);
});
test('extra delivery after ordinary delivery leaves ordinary limit unchanged; no second extra',()=>{
 const s=fixture();unlock(s,'dispatch',3);s.constructions=[{id:'C1',projectId:'std_warehouse',playerId:0,districtId:'soma',plotSlot:1,status:'complete',materialsDelivered:[],warehouseInventory:[],completedRound:1}];s.logisticsSupply.southernpacific=['Lumber','Masonry'];
 const plan={playerId:0,haulerId:G.availableDeliveryHaulers(s)[0].id,source:{kind:'node',id:'southernpacific'},cargo:['Lumber'],route:['soma'],drops:[{kind:'warehouse',id:'C1',routeIndex:0,materials:['Lumber']}]};
 assert.equal(G.executeDelivery(s,plan).ok,true);const key=s.lastDeliveryKey;
 const extra={...plan,cargo:['Masonry'],drops:[{kind:'warehouse',id:'C1',routeIndex:0,materials:['Masonry']}],officeDelivery:true};
 assert.equal(G.executeDelivery(s,extra).ok,true);assert.equal(s.lastDeliveryKey,key);assert.equal(s.players[0].office.leaderUsedRound,s.round);assert.deepEqual(s.constructions[0].warehouseInventory,['Lumber','Masonry']);assert.equal(G.validateDeliveryPlan(s,extra).reason,'office-leader-unavailable');
});
test('extra delivery before ordinary one does not consume normal delivery; bad extra does not spend leader',()=>{
 const s=fixture();unlock(s,'dispatch',3);s.constructions=[{id:'C1',projectId:'std_warehouse',playerId:0,districtId:'soma',plotSlot:1,status:'complete',materialsDelivered:[],warehouseInventory:[],completedRound:1}];s.logisticsSupply.southernpacific=['Lumber','Masonry'];
 const plan={playerId:0,haulerId:G.availableDeliveryHaulers(s)[0].id,source:{kind:'node',id:'southernpacific'},cargo:['Lumber'],route:['soma'],drops:[{kind:'warehouse',id:'C1',routeIndex:0,materials:['Lumber']}],officeDelivery:true};
 const bad={...plan,route:['potrero']};const before=JSON.stringify(s);assert.equal(G.executeDelivery(s,bad).ok,false);assert.equal(JSON.stringify(s),before);
 assert.equal(G.executeDelivery(s,plan).ok,true);
 assert.notEqual(s.lastDeliveryKey,G.currentDeliveryKey(s,0));assert.equal(G.executeDelivery(s,{...plan,officeDelivery:false,cargo:['Masonry'],drops:[{kind:'warehouse',id:'C1',routeIndex:0,materials:['Masonry']}]}).ok,true);
});
test('debug partnership only grants one explicitly marked card per click',()=>{const s=fixture();grantDebugPartner(s,0);grantDebugPartner(s,0);const a=officeAvailableCards(s,0,'partner');assert.equal(a.length,2);assert.ok(a.every(c=>c.debug));});

test('draft planning does not permit office assignment or leader actions even for a fully developed fixture',()=>{
 const s=fixture();unlock(s,'architecture',1);
 const research=grant(s,'research','draft-research');
 s.phase='draft';s.starterDraftPlayer=0;s.draftRevealed=true;
 const before=JSON.stringify(s);
 assert.equal(officeLevel(s,0,'architecture'),1);
 assert.equal(assignOfficeCard(s,0,'architecture',1,1,research).ok,false);
 assert.equal(officeBlindProject(s,0).ok,false);
 assert.equal(beginOfficeProjectChoice(s,0).ok,false);
 assert.equal(JSON.stringify(s),before);
});
