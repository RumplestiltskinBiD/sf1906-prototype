import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../game-core.js';

function devState({rng=()=>0.1}={}){
  const s=G.createInitialState({rng});
  // Base-economy fixture: isolate standard $1 roads from a random H02 draw.
  if(s.newsH02Incident)s.newsH02Incident.resolvedRound=s.round;
  s.phase='development';
  s.view='city';
  s.developmentPlayer=0;
  s.developmentComplete=false;
  s.activationMainActionUsed=false;
  s.activeWorkerId=null;
  s.pendingWorkerAction=null;
  s.players.forEach(p=>{p.capital=100;});
  return s;
}
function construction(id,playerId,projectId,districtId,status='under-construction',materialsDelivered=[],warehouseInventory=[]){
  return {id,playerId,projectId,districtId,status,materialsDelivered:[...materialsDelivered],warehouseInventory:[...warehouseInventory],startedRound:1,completedRound:status==='complete'?1:null};
}

test('initial state is internally consistent',()=>{
  const s=G.createInitialState({rng:()=>0.1});
  assert.equal(s.version,'0.44');
  assert.equal(s.players.length,3);
  assert.equal(s.market.length,5);
  assert.equal(s.starterDraftHands.length,3);
  assert.ok(s.starterDraftHands.every(h=>h.length===5));
  assert.equal(Object.values(s.logisticsSupply).flat().length,17);
  assert.equal(G.DELIVERY_HAULERS.filter(h=>h.limited).length,6);
  assert.equal(G.DELIVERY_HAULERS.find(h=>h.id==='standard').capacity,3);
  assert.equal(G.DELIVERY_HAULERS.find(h=>h.id==='standard').baseCost,3);
  assert.equal(G.LOGISTICS_NODES.find(n=>n.id==='pacificmail').kind,'rail-port');
  assert.equal(G.LOGISTICS_NODES.find(n=>n.id==='unioniron').kind,'industrial-rail-port');
});


test('Influence starts on unique 2/3/4 spaces and freezes annual order',()=>{
  const s=G.createInitialState({rng:()=>0.1});
  assert.deepEqual([...s.players.map(p=>p.influence)].sort((a,b)=>a-b),[2,3,4]);
  assert.equal(new Set(s.players.map(p=>p.influence)).size,3);
  const frozen=[...G.turnOrder(s)];
  assert.equal(s.firstPlayer,frozen[0]);
  const last=frozen.at(-1);
  const before=s.players[last].influence;
  const move=G.moveInfluence(s,last,1);
  assert.equal(move.ok,true);
  assert.ok(s.players[last].influence>before);
  assert.deepEqual(G.turnOrder(s),frozen,'mid-year Influence must not reorder the year');
});

test('Influence skips occupied spaces both forward and backward',()=>{
  const s=G.createInitialState({rng:()=>0.1});
  s.players[0].influence=2;
  s.players[1].influence=3;
  s.players[2].influence=4;
  s.yearTurnOrder=[2,1,0];
  s.firstPlayer=2;
  const up=G.moveInfluence(s,0,1);
  assert.deepEqual({from:up.from,to:up.to,steps:up.steps},{from:2,to:5,steps:1});
  const down=G.moveInfluence(s,0,-1);
  assert.deepEqual({from:down.from,to:down.to,steps:down.steps},{from:5,to:2,steps:-1});
  assert.deepEqual(G.turnOrder(s),[2,1,0]);
  assert.deepEqual(G.setYearTurnOrderFromInfluence(s),[2,1,0]);
});


test('v0.44 City Hall goal catalog and all five requirement evaluators work',()=>{
  assert.deepEqual(G.CITY_GOALS.map(g=>g.id),['C01','C02','C03','C04','C05']);
  const s=devState();
  s.constructions=[
    construction('W1',0,'tenement','outerrichmond','complete'),
    construction('W2',0,'luxury','innersunset','complete'),
    construction('B1',0,'bank','financial','complete'),
    construction('B2',0,'bureau','civic','complete'),
    construction('I1',0,'factory','soma','complete'),
    construction('T1',0,'warehouse','soma','complete'),
    construction('P1',0,'firehouse','civic','complete'),
    construction('P2',0,'clinic','western','complete'),
    construction('M1',0,'tenement','missionbay','complete'),
    construction('M2',0,'bank','missionbay','complete'),
    construction('M3',0,'warehouse','missionbay','complete')
  ];
  for(const id of ['C01','C02','C03','C04','C05']){
    const e=G.cityGoalEvaluation(s,0,id);
    assert.equal(e.complete,true,id);
    assert.equal(e.progress,G.cityGoalTarget(id),id);
  }
});

test('City Hall player can take at most one goal without ending project declaration',()=>{
  const s=G.createInitialState({rng:()=>0.1});
  s.phase='declare';s.declarationIndex=0;
  const pid=G.currentDeclarer(s);
  const r=G.claimCityGoal(s,0);
  assert.equal(r.ok,true);
  assert.equal(G.currentDeclarer(s),pid,'taking a goal must not advance declaration');
  assert.equal(s.players[pid].goals.length,1);
  assert.equal(s.goalMarket[0],null);
  assert.equal(G.claimCityGoal(s,1).reason,'already-taken');
  assert.equal(G.passDeclaration(s).ok,true);
  assert.notEqual(G.currentDeclarer(s),pid);
});

test('goal completed with old buildings reports without fees in the next City Hall',()=>{
  const s=G.createInitialState({rng:()=>0.1});
  const p=s.players[0];
  p.capital=10;p.prestige=0;
  s.constructions=[
    construction('OLD1',0,'tenement','outerrichmond','complete'),
    construction('OLD2',0,'luxury','innersunset','complete')
  ];
  p.goals=[{uid:'X',id:'C01',status:'active',acquiredRound:1,preExistingConstructionIds:['OLD1','OLD2']}];
  s.round=1;
  assert.equal(G.reportCompletedCityGoals(s).length,0,'same City Hall cannot report newly acquired goal');
  s.round=2;
  const reports=G.reportCompletedCityGoals(s);
  assert.equal(reports.length,1);
  assert.equal(Object.hasOwn(reports[0],'retroactiveCount'),false);
  assert.equal(Object.hasOwn(p.goals[0],'retroactiveCount'),false);
  assert.equal(Object.hasOwn(p.goals[0],'preExistingConstructionIds'),false);
  assert.equal(p.capital,14);
  assert.equal(p.prestige,4);
  assert.equal(p.goals[0].status,'completed');
});

test('city goal immediately recognizes prior construction with no retroactive metadata or fee',()=>{
  const s=G.createInitialState({rng:()=>0.1});
  s.phase='declare';s.declarationIndex=0;
  const pid=G.currentDeclarer(s);
  s.constructions=[
    construction('HOME1',pid,'tenement','outerrichmond','complete'),
    construction('HOME2',pid,'cottages','innersunset','complete')
  ];
  // The goal matching the two older western homes is deliberately chosen.
  const index=s.goalMarket.findIndex(x=>x?.id==='C01');
  assert.ok(index>=0);
  const before=s.players[pid].capital;
  const result=G.claimCityGoal(s,index);
  assert.equal(result.ok,true);
  const entry=s.players[pid].goals.at(-1);
  assert.equal(Object.hasOwn(entry,'preExistingConstructionIds'),false);
  const ev=G.cityGoalEvaluation(s,pid,entry);
  assert.equal(ev.complete,true);
  assert.equal(ev.progress,2);
  assert.equal(Object.hasOwn(ev,'retroactiveCount'),false);
  assert.equal(s.players[pid].capital,before,'claiming an already satisfied goal must never charge a registration fee');
  assert.equal(G.reportCompletedCityGoals(s).length,0,'report stays at next City Hall');
  s.round=2;
  assert.equal(G.reportCompletedCityGoals(s).length,1);
  assert.equal(s.players[pid].capital,before+4);
});

test('C04 report moves Influence before next-year order is recalculated',()=>{
  const s=G.createInitialState({rng:()=>0.1});
  s.players[0].influence=2;s.players[1].influence=3;s.players[2].influence=4;
  s.yearTurnOrder=[2,1,0];s.firstPlayer=2;
  s.constructions=[
    construction('CIV1',0,'firehouse','civic','complete'),
    construction('CIV2',0,'clinic','western','complete')
  ];
  s.players[0].goals=[{uid:'C04X',id:'C04',status:'active',acquiredRound:1,preExistingConstructionIds:[]}];
  s.round=2;
  const before=G.turnOrder(s);
  const reports=G.reportCompletedCityGoals(s);
  assert.equal(reports.length,1);
  assert.equal(s.players[0].influence,5,'+1 skips occupied 3 and 4');
  assert.deepEqual(G.turnOrder(s),before,'current stored order stays frozen until recalculation');
  assert.deepEqual(G.setYearTurnOrderFromInfluence(s),[0,2,1]);
});

test('goal market refresh keeps leftovers after three claims but flushes them after fewer claims',()=>{
  const keep=G.createInitialState({rng:()=>0.1});
  const beforeKeep=keep.goalMarket.map(x=>x?.uid);
  keep.goalMarket[0]=null;keep.goalMarket[1]=null;keep.goalMarket[2]=null;
  keep.goalSessionClaims=[{},{},{}];
  const kr=G.refreshCityGoalMarket(keep,{rng:()=>0.2});
  assert.equal(kr.claims,3);
  assert.equal(keep.goalMarket.length,5);
  assert.equal(keep.goalMarket[3]?.uid,beforeKeep[3]);
  assert.equal(keep.goalMarket[4]?.uid,beforeKeep[4]);
  assert.equal(new Set(keep.goalMarket.filter(Boolean).map(x=>x.id)).size,5,'no duplicate goal types in one market');

  const flush=G.createInitialState({rng:()=>0.1});
  const old=new Set(flush.goalMarket.filter(Boolean).map(x=>x.uid));
  flush.goalMarket[0]=null;flush.goalSessionClaims=[{}];
  const fr=G.refreshCityGoalMarket(flush,{rng:()=>0.2});
  assert.equal(fr.claims,1);
  assert.equal(flush.goalMarket.filter(Boolean).length,5);
  assert.ok(flush.goalMarket.filter(Boolean).every(x=>!old.has(x.uid)),'remaining old market is discarded after weak demand');
  assert.equal(new Set(flush.goalMarket.filter(Boolean).map(x=>x.id)).size,5);
});

test('final Phase I goal check rewards completed goals and penalizes only incomplete goals',()=>{
  const s=G.createInitialState({rng:()=>0.1});
  s.round=6;s.phase='development';s.developmentComplete=true;
  s.newsCurrentIds=['E05'];s.newsLastResolvedRound=5;
  s.players[0].prestige=10;
  s.constructions=[
    construction('B1',0,'bank','financial','complete'),
    construction('B2',0,'bureau','civic','complete')
  ];
  s.players[0].goals=[
    {uid:'DONE',id:'C02',status:'active',acquiredRound:5,preExistingConstructionIds:[]},
    {uid:'FAIL',id:'C05',status:'active',acquiredRound:5,preExistingConstructionIds:[]}
  ];
  const r=G.cleanupMarket(s,{rng:()=>0.9});
  assert.equal(r.ok,true);assert.equal(r.finished,true);
  assert.equal(s.players[0].goals.find(g=>g.uid==='DONE').status,'completed');
  assert.equal(s.players[0].goals.find(g=>g.uid==='FAIL').status,'failed');
  assert.equal(s.players[0].prestige,9,'10 +4 VP for C02 −5 VP for failed C05');
});
test('district adjacency is symmetric and references valid districts',()=>{
  const ids=new Set(G.DISTRICTS.map(d=>d.id));
  for(const [id,neighbors] of Object.entries(G.DISTRICT_ADJACENCY)){
    assert.ok(ids.has(id),id);
    for(const n of neighbors){
      assert.ok(ids.has(n),`${id} -> ${n}`);
      assert.ok(G.DISTRICT_ADJACENCY[n]?.includes(id),`asymmetric: ${id} -> ${n}`);
    }
  }
});

test('worker movement allows Golden Gate Park but blocks Presidio and Twin Peaks',()=>{
  const s=devState();
  const w=G.playerWorkers(s,0)[0];
  w.districtId='western';
  assert.equal(G.selectWorker(s,0,w.id).ok,true);
  assert.equal(G.workerCanReachDistrict(s,0,'park',w.id),true);
  assert.equal(G.workerCanReachDistrict(s,0,'presidio',w.id),false);
  w.districtId='innersunset';
  assert.equal(G.workerCanReachDistrict(s,0,'twinpeaks',w.id),false);
});

test('Market Street is a geographic tag, never a free representative travel link',()=>{
  const s=devState();
  const w=G.playerWorkers(s,0)[0];
  w.districtId='noe';
  assert.deepEqual(G.MARKET_STREET_DISTRICTS,['noe','mission','civic','soma','financial']);
  assert.equal(G.districtHasMarketStreet('noe'),true);
  assert.equal(G.workerCanReachDistrict(s,0,'financial',w.id),false);
  assert.equal(G.workerCanReachDistrict(s,0,'civic',w.id),false);
  assert.equal(G.workerCanReachDistrict(s,0,'mission',w.id),true);
  assert.equal(G.workerCanReachDistrict(s,0,'noe',w.id),true);
  assert.equal(G.workerCanReachDistrict(s,0,'northbeach',w.id),false);
  assert.equal(G.workerReachableDistricts(s,0,w.id).includes('soma'),false);
  assert.equal(G.workerReachableDistricts(s,0,w.id).includes('mission'),true);
  assert.equal(G.deliveryNeighbors('noe').includes('financial'),false);
});
test('streetcar removed from active project pool, but a legacy construction is safe',()=>{
  const s=devState();
  assert.equal(G.PROJECTS.some(p=>p.id==='streetcar'),false);
  assert.equal(G.projectById('streetcar')?.retired,true);
  assert.equal(G.createProjectCardPool({rng:()=>0.1}).some(p=>p.id==='streetcar'),false);
  assert.equal(s.deck.some(p=>p.id==='streetcar'),false);
  assert.equal(s.market.some(p=>p?.id==='streetcar'),false);
  assert.equal(s.starterDraftHands.some(hand=>hand.some(p=>p.id==='streetcar')),false);
  const w=s.players[0].workers[0];
  w.districtId='civic';G.selectWorker(s,0,w.id);
  s.players[0].portfolio=['streetcar'];
  assert.equal(G.constructionEligibility(s,0,'streetcar','civic').ok,false);
  assert.equal(G.beginConstruction(s,0,'streetcar','civic').ok,false);
  s.constructions.push(construction('LEG-1',0,'streetcar','civic','under-construction',['Lumber','Masonry','Steel']));
  const prior=s.districts.civic.landValue;
  const r=G.completeConstructionFromStorage(s,'LEG-1');
  assert.equal(r.ok,true);
  assert.equal(s.constructions.at(-1).status,'complete');
  assert.equal(s.districts.civic.landValue,Math.min(6,prior+1));
});

test('v0.43A exposes canonical building types and historical ground classes',()=>{
  assert.deepEqual(G.projectTypes('tenement'),['Жилое']);
  assert.deepEqual(G.projectTypes('club'),['Бизнес','Торговое']);
  assert.deepEqual(G.projectTypes('factory'),['Промышленное']);
  assert.deepEqual(G.projectTypes('firehouse'),['Общественное']);
  assert.equal(G.districtById('marina').earthquakeBase,2);
  assert.deepEqual(G.POOR_GROUND_DISTRICTS,['marina','financial','soma','mission','missionbay']);
  assert.deepEqual(G.STABLE_GROUND_DISTRICTS,['pacific','chinatown']);
  assert.equal(G.districtSoilClass('pacific'),'stable');
  assert.equal(G.districtSoilClass('western'),'normal');
});

test('starter draft completes for all players and transitions to declarations',()=>{
  const s=G.createInitialState({rng:()=>0.2});
  for(let pid=0;pid<3;pid++){
    assert.equal(G.currentDraftPlayer(s),pid);
    assert.equal(G.revealStarterDraft(s).ok,true);
    const hand=s.starterDraftHands[pid];
    assert.equal(G.toggleStarterDraftCard(s,hand[0].uid).ok,true);
    assert.equal(G.toggleStarterDraftCard(s,hand[1].uid).ok,true);
    const r=G.confirmStarterDraft(s);
    assert.equal(r.ok,true);
    assert.equal(s.players[pid].portfolio.length,2);
  }
  assert.equal(s.phase,'declare');
  assert.equal(s.starterDiscards.length,9);
});

test('tender tie uses Influence then earlier declaration',()=>{
  const s=G.createInitialState({rng:()=>0.3});
  s.phase='ready';
  const m=s.market[0];
  m.claims=[{player:0,order:1},{player:1,order:0}];
  m.bids={0:5,1:5};
  s.players[0].influence=3;
  s.players[1].influence=2;
  s.players[0].capital=20;
  s.players[1].capital=20;
  assert.equal(G.resolveTenders(s).ok,true);
  assert.equal(m.result.player,0);
  assert.equal(m.result.price,5);

  const s2=G.createInitialState({rng:()=>0.31});
  s2.phase='ready';
  const m2=s2.market[0];
  m2.claims=[{player:0,order:1},{player:1,order:0}];
  m2.bids={0:5,1:5};
  s2.players[0].influence=2;
  s2.players[1].influence=2;
  s2.players[0].capital=20;
  s2.players[1].capital=20;
  G.resolveTenders(s2);
  assert.equal(m2.result.player,1);
});

test('Warehouse recipe is exactly Lumber + Masonry + Steel',()=>{
  assert.deepEqual(G.projectById('warehouse').materials,['Lumber','Masonry','Steel']);
  assert.equal(G.CONSTRUCTION_STAGING_CAPACITY,3);
  assert.equal(G.WAREHOUSE_STORAGE_CAPACITY,5);
});

test('4+ resource construction can begin without a Warehouse',()=>{
  const s=devState();
  const w=G.playerWorkers(s,0)[0];w.districtId='soma';
  G.selectWorker(s,0,w.id);
  s.players[0].portfolio=['factory'];
  const e=G.constructionEligibility(s,0,'factory','soma');
  assert.equal(e.ok,true,e.reasons.join(' | '));
  assert.equal(e.reasons.some(x=>x.includes('Warehouse')),false);
});

test('final Delivery may exceed staging 3 only when it completes the project exactly',()=>{
  const s=devState();
  s.logisticsSupply.pacificmail=['Steel','Steel'];
  s.constructions=[construction('F1',0,'factory','soma','under-construction',['Lumber','Masonry','Masonry'])];
  const finalPlan={playerId:0,source:{kind:'node',id:'pacificmail'},haulerId:'dray2a',cargo:['Steel','Steel'],route:['soma'],drops:[{kind:'construction',id:'F1',materials:['Steel','Steel']}]};
  const valid=G.validateDeliveryPlan(s,finalPlan);
  assert.equal(valid.ok,true,JSON.stringify(valid));
  assert.equal(G.executeDelivery(s,finalPlan).ok,true);
  assert.equal(s.constructions[0].status,'complete');

  const s2=devState();
  s2.logisticsSupply.pacificmail=['Steel'];
  s2.constructions=[construction('F2',0,'factory','soma','under-construction',['Lumber','Masonry','Masonry'])];
  const partial={playerId:0,source:{kind:'node',id:'pacificmail'},haulerId:'dray2a',cargo:['Steel'],route:['soma'],drops:[{kind:'construction',id:'F2',materials:['Steel']}]};
  const invalid=G.validateDeliveryPlan(s2,partial);
  assert.equal(invalid.ok,false);
  assert.equal(invalid.reason,'target-capacity');
});

test('same-district Delivery is valid and has zero road cost',()=>{
  const s=devState();
  s.logisticsSupply.pacificmail=['Masonry','Steel'];
  s.constructions=[construction('C1',0,'insurance','soma')];
  const plan={playerId:0,source:{kind:'node',id:'pacificmail'},haulerId:'dray2a',cargo:['Masonry','Steel'],route:['soma'],drops:[{kind:'construction',id:'C1',materials:['Masonry','Steel']}]};
  const v=G.validateDeliveryPlan(s,plan);
  assert.equal(v.ok,true,JSON.stringify(v));
  assert.equal(v.cost.routeCost,0);
  assert.equal(v.cost.materialCost,3);
  assert.equal(v.cost.haulerCost,0);
  assert.equal(v.cost.total,3);
  const r=G.executeDelivery(s,plan);
  assert.equal(r.ok,true);
  assert.deepEqual(s.constructions[0].materialsDelivered,['Masonry','Steel']);
});


test('historical neutral suppliers are unlimited expensive Delivery sources',()=>{
  assert.deepEqual(
    G.NEUTRAL_MATERIAL_SUPPLIERS.map(x=>[x.name,x.districtId,x.resource,x.unitPrice]),
    [
      ['Gray Brothers Quarry','noe','Masonry',3],
      ['Engle & Son Lumber Yard','marina','Lumber',3],
      ['Axford Bros. Iron Foundry','mission','Steel',5]
    ]
  );
  const s=devState();
  s.players[0].capital=20;
  s.procurementRemaining=2;
  s.constructions=[construction('I1',0,'insurance','mission')];

  const source=G.deliverySourceInfo(s,0,{kind:'supplier',id:'gray-quarry'});
  assert.equal(source.unlimited,true);
  assert.ok(source.inventory.every(x=>x==='Masonry'));
  assert.equal(source.unitPrice,3);

  const first={playerId:0,source:{kind:'supplier',id:'gray-quarry'},haulerId:'dray2a',cargo:['Masonry'],route:['noe','mission'],drops:[{kind:'construction',id:'I1',materials:['Masonry']}]};
  let v=G.validateDeliveryPlan(s,first);
  assert.equal(v.ok,true,JSON.stringify(v));
  assert.equal(v.cost.materialCost,0);
  assert.equal(v.cost.procurementDiscount,3);
  assert.equal(v.cost.routeCost,1);
  assert.equal(v.cost.total,1);
  assert.equal(G.executeDelivery(s,first).ok,true);
  assert.equal(s.procurementRemaining,1,'Procurement covers premium suppliers, one credit per paid cube');

  const second={...first,haulerId:'dray2b'};
  assert.equal(G.validateDeliveryPlan(s,second).reason,'delivery-once-per-activation');
  s.developmentSlotsUsed[0]=1; s.procurementRemaining=0; // next activation: no remaining discount
  v=G.validateDeliveryPlan(s,second);
  assert.equal(v.ok,true,JSON.stringify(v));
  assert.equal(G.executeDelivery(s,second).ok,true);
  assert.deepEqual(s.constructions[0].materialsDelivered,['Masonry','Masonry']);
  assert.equal(s.players[0].capital,15);
  assert.equal(G.deliverySourceInfo(s,0,{kind:'supplier',id:'gray-quarry'}).inventory.length,5,'supplier stock never depletes');
});

test('neutral supplier only offers its own material at its fixed premium',()=>{
  const s=devState();
  const lumber=G.deliverySourceInfo(s,0,{kind:'supplier',id:'engle-lumber'});
  const steel=G.deliverySourceInfo(s,0,{kind:'supplier',id:'axford-iron'});
  assert.deepEqual(new Set(lumber.inventory),new Set(['Lumber']));
  assert.deepEqual(new Set(steel.inventory),new Set(['Steel']));
  assert.equal(G.deliveryMaterialCost(s,{kind:'supplier',id:'engle-lumber'},['Lumber','Lumber']).cost,6);
  assert.equal(G.deliveryMaterialCost(s,{kind:'supplier',id:'axford-iron'},['Steel','Steel']).cost,10);
});

test('multi-drop route charges each crossed border once and preserves cargo multiset',()=>{
  const s=devState();
  s.logisticsSupply.broadway=['Lumber','Lumber'];
  s.constructions=[
    construction('C1',0,'tenement','pacific'),
    construction('C2',0,'tenement','western')
  ];
  const plan={playerId:0,source:{kind:'node',id:'broadway'},haulerId:'dray2a',cargo:['Lumber','Lumber'],route:['northbeach','pacific','western'],drops:[
    {kind:'construction',id:'C1',materials:['Lumber']},
    {kind:'construction',id:'C2',materials:['Lumber']}
  ]};
  const v=G.validateDeliveryPlan(s,plan);
  assert.equal(v.ok,true,JSON.stringify(v));
  assert.equal(v.cost.routeCost,2);
  const r=G.executeDelivery(s,plan);
  assert.equal(r.ok,true);
  assert.equal(s.constructions[0].materialsDelivered.length,1);
  assert.equal(s.constructions[1].materialsDelivered.length,1);
});

test('Delivery rejects forbidden routes, opponent targets, off-route targets, overflow and wrong materials',()=>{
  const s=devState();
  s.logisticsSupply.broadway=['Lumber','Masonry','Steel','Lumber'];
  s.constructions=[
    construction('OWN',0,'warehouse','northbeach'),
    construction('OPP',1,'warehouse','northbeach'),
    construction('FAR',0,'tenement','western')
  ];
  const base={playerId:0,source:{kind:'node',id:'broadway'},haulerId:'standard'};
  let v=G.validateDeliveryPlan(s,{...base,cargo:['Lumber'],route:['northbeach','pacific','western','park'],drops:[{kind:'construction',id:'FAR',materials:['Lumber']}]});
  assert.equal(v.reason,'route');
  v=G.validateDeliveryPlan(s,{...base,cargo:['Lumber'],route:['northbeach'],drops:[{kind:'construction',id:'OPP',materials:['Lumber']}]});
  assert.equal(v.reason,'target');
  v=G.validateDeliveryPlan(s,{...base,cargo:['Lumber'],route:['northbeach'],drops:[{kind:'construction',id:'FAR',materials:['Lumber']}]});
  assert.equal(v.reason,'target-route');
  v=G.validateDeliveryPlan(s,{...base,cargo:['Lumber','Lumber'],route:['northbeach'],drops:[{kind:'construction',id:'OWN',materials:['Lumber','Lumber']}]});
  assert.equal(v.reason,'target-material');
});

test('limited haulers are shared once per round; Standard Hauler is reusable',()=>{
  const s=devState();
  s.logisticsSupply.broadway=['Lumber','Lumber','Lumber'];
  s.constructions=[
    construction('C1',0,'tenement','northbeach'),
    construction('C2',0,'tenement','northbeach')
  ];
  const limited={playerId:0,source:{kind:'node',id:'broadway'},haulerId:'dray2a',cargo:['Lumber'],route:['northbeach'],drops:[{kind:'construction',id:'C1',materials:['Lumber']}]};
  assert.equal(G.executeDelivery(s,limited).ok,true);
  assert.equal(G.validateDeliveryPlan(s,limited).reason,'delivery-once-per-activation');
  s.developmentSlotsUsed[0]=1;
  assert.equal(G.validateDeliveryPlan(s,limited).reason,'hauler-used');

  const standard1={...limited,haulerId:'standard',drops:[{kind:'construction',id:'C2',materials:['Lumber']}]};
  assert.equal(G.executeDelivery(s,standard1).ok,true);
  const standard2={...limited,haulerId:'standard',drops:[{kind:'construction',id:'C1',materials:['Lumber']}]};
  assert.equal(G.validateDeliveryPlan(s,standard2).reason,'delivery-once-per-activation');
  s.developmentSlotsUsed[0]=2;
  assert.equal(G.validateDeliveryPlan(s,standard2).ok,true);
  assert.equal(G.executeDelivery(s,standard2).ok,true);
});


test('retired Freight Yard cannot be selected as a pickup or drop and rejection is atomic',()=>{
 const s=devState();
 s.logisticsSupply.broadway=['Lumber'];
 const oldPickup={playerId:0,source:{kind:'freight-yard',id:'freightyard'},
   haulerId:'standard',cargo:['Lumber'],route:['western'],
   drops:[{kind:'construction',id:'C1',materials:['Lumber']}]};
 assert.equal(G.deliverySourceInfo(s,0,oldPickup.source),null);
 const before=JSON.stringify(s);
 assert.equal(G.validateDeliveryPlan(s,oldPickup).reason,'source');
 assert.equal(JSON.stringify(s),before,'former yard source must not change game state');
 const oldDrop={playerId:0,source:{kind:'node',id:'broadway'},haulerId:'standard',
   cargo:['Lumber'],route:['northbeach','pacific','western'],
   drops:[{kind:'freight-yard',id:'freightyard',materials:['Lumber']}]};
 assert.equal(G.validateDeliveryPlan(s,oldDrop).reason,'target-route');
 assert.equal(G.executeDelivery(s,oldDrop).ok,false);
 assert.equal(JSON.stringify(s),before,'retired yard cannot spend materials, haulage or capital');
 assert.equal(G.deliveryPlanCost(s,oldDrop).yardRentCost,undefined);
});

test('retired Freight Yard refunds original paid resources and rent once to each owning player, without legacy storage',()=>{
 const s=devState();
 const original=s.players.map(p=>p.capital);
 s.freightYardInventories=[['Lumber','Steel'],['Masonry'],[]];
 const beforeSupply=JSON.stringify(s.logisticsSupply);
 const converted=G.migrateRetiredFreightYard(s);
 assert.equal(converted.migrated,true);
 assert.deepEqual(converted.refunds,[
  {playerId:0,materials:['Lumber','Steel'],resources:3,rent:2,amount:5},
  {playerId:1,materials:['Masonry'],resources:1,rent:2,amount:3}
 ]);
 assert.deepEqual(s.players.map((p,i)=>p.capital-original[i]),[5,3,0]);
 assert.equal(Object.hasOwn(s,'freightYardInventories'),false);
 assert.equal(JSON.stringify(s.logisticsSupply),beforeSupply);
 assert.ok(s.log.some(entry=>entry.msg.includes('отменена аренда старого Грузового двора')));
 const frozen=JSON.stringify(s);
 assert.deepEqual(G.migrateRetiredFreightYard(s),{migrated:false,refunds:[]});
 assert.equal(JSON.stringify(s),frozen,'reload cannot repeat any refund or append duplicate logs');
});

test('retired Freight Yard migration tolerates empty/malformed legacy storage without touching standard warehouses',()=>{
 const s=devState();
 s.constructions=[
  construction('W1',0,'std_warehouse','western','complete',['Lumber','Masonry','Steel'],['Steel']),
  construction('W2',1,'warehouse','soma','complete',['Lumber','Masonry','Steel'],['Masonry'])
 ];
 s.freightYardInventories=[['Lumber','invalid','Masonry'],null,[]];
 const stock=s.constructions.map(w=>[...w.warehouseInventory]);
 const cash=s.players.map(p=>p.capital);
 const out=G.migrateRetiredFreightYard(s);
 assert.deepEqual(out.refunds.map(p=>p.amount),[4]); // 1+1 resources +$2 rent
 assert.equal(s.players[0].capital,cash[0]+4);
 assert.equal(s.players[1].capital,cash[1]);
 assert.deepEqual(s.constructions.map(w=>w.warehouseInventory),stock);
 assert.equal(G.warehouseStorageCapacity(s.constructions[0]),3);
 assert.equal(G.warehouseStorageCapacity(s.constructions[1]),5);
 assert.equal(Object.hasOwn(s,'freightYardInventories'),false);
});

test('Warehouse stores max 5 and can supply missing resources in same district',()=>{
  const s=devState();
  s.constructions=[
    construction('W1',0,'warehouse','soma','complete',['Lumber','Masonry','Steel'],['Steel','Steel']),
    construction('F1',0,'factory','soma','under-construction',['Lumber','Masonry','Masonry'])
  ];
  const c=G.canCompleteConstruction(s,'F1');
  assert.equal(c.ok,true);
  assert.equal(c.warehouseUse,2);
  const r=G.completeConstructionFromStorage(s,'F1');
  assert.equal(r.ok,true);
  assert.equal(s.constructions[1].status,'complete');
  assert.deepEqual(G.warehouseInventory(s.constructions[0]),[]);

  const s2=devState();
  s2.constructions=[construction('W2',0,'warehouse','northbeach','complete',['Lumber','Masonry','Steel'],['Lumber','Lumber','Masonry','Masonry','Steel'])];
  s2.logisticsSupply.broadway=['Lumber'];
  const v=G.validateDeliveryPlan(s2,{playerId:0,source:{kind:'node',id:'broadway'},haulerId:'standard',cargo:['Lumber'],route:['northbeach'],drops:[{kind:'warehouse',id:'W2',materials:['Lumber']}]});
  assert.equal(v.reason,'target-capacity');
});

test('Procurement discounts the two most expensive purchased materials and is consumed',()=>{
  const s=devState();
  s.procurementRemaining=2;
  s.logisticsSupply.broadway=['Steel','Masonry','Lumber'];
  s.constructions=[construction('C1',0,'warehouse','northbeach')];
  const plan={playerId:0,source:{kind:'node',id:'broadway'},haulerId:'wagon3a',cargo:['Steel','Masonry','Lumber'],route:['northbeach'],drops:[{kind:'construction',id:'C1',materials:['Steel','Masonry','Lumber']}]};
  const v=G.validateDeliveryPlan(s,plan);
  assert.equal(v.ok,true);
  assert.equal(v.cost.materialGross,4);
  assert.equal(v.cost.procurementDiscount,3);
  assert.equal(v.cost.materialCost,1);
  assert.equal(G.executeDelivery(s,plan).ok,true);
  assert.equal(s.procurementRemaining,0);
});

test('invalid Delivery does not mutate state',()=>{
  const s=devState();
  s.players[0].capital=0;
  s.logisticsSupply.broadway=['Steel'];
  s.constructions=[construction('C1',0,'warehouse','northbeach')];
  const plan={playerId:0,source:{kind:'node',id:'broadway'},haulerId:'standard',cargo:['Steel'],route:['northbeach'],drops:[{kind:'construction',id:'C1',materials:['Steel']}]};
  const before=JSON.stringify(s);
  const r=G.executeDelivery(s,plan);
  assert.equal(r.ok,false);
  assert.equal(r.reason,'capital');
  assert.equal(JSON.stringify(s),before);
});

test('round cleanup refreshes city supply and haulers but preserves staged and Warehouse resources',()=>{
  const s=devState();
  s.developmentComplete=true;
  s.haulersUsed=['dray2a','freight5'];
  s.constructions=[
    construction('W1',0,'warehouse','soma','complete',['Lumber','Masonry','Steel'],['Steel','Lumber']),
    construction('C1',0,'insurance','soma','under-construction',['Masonry'])
  ];
  const r=G.cleanupMarket(s,{rng:()=>0.99});
  assert.equal(r.ok,true);
  assert.deepEqual(s.haulersUsed,[]);
  assert.ok(Object.values(s.logisticsSupply).flat().every(x=>x==='Steel'));
  assert.deepEqual(G.warehouseInventory(s.constructions[0]),['Steel','Lumber']);
  assert.deepEqual(s.constructions[1].materialsDelivered,['Masonry']);
  assert.equal(s.firstPlayer,1);
  assert.ok(s.players.every(p=>p.workersLeft===3));
});


test('year transition pays income first, then $1 upkeep per unfinished construction',()=>{
  const s=devState();
  s.developmentComplete=true;
  s.newsCurrentIds=['E05'];
  s.newsLastResolvedRound=0;
  s.players[0].capital=0;
  s.constructions=[
    construction('C1',0,'tenement','civic','under-construction',['Lumber']),
    construction('C2',0,'warehouse','civic','under-construction',[])
  ];
  assert.equal(G.constructionUpkeepDue(s,0),2);
  const r=G.cleanupMarket(s,{rng:()=>0.99});
  assert.equal(r.ok,true);
  assert.equal(s.round,2);
  assert.equal(s.phase,'declare');
  assert.equal(s.players[0].capital,1,'base income 3 then upkeep 2');
  assert.equal(G.constructionUpkeepDue(s,0),2);
});

test('insufficient upkeep pauses after income and player closure frees the site and loses staged materials',()=>{
  const s=devState();
  s.developmentComplete=true;
  s.newsCurrentIds=['E05'];
  s.newsLastResolvedRound=0;
  s.players[0].capital=0;
  s.yearTurnOrder=[0,1,2];
  s.firstPlayer=0;
  s.constructions=[
    construction('C1',0,'tenement','civic','under-construction',['Lumber']),
    construction('C2',0,'warehouse','civic'),
    construction('C3',0,'insurance','civic'),
    construction('C4',0,'bureau','civic')
  ];
  const r=G.cleanupMarket(s,{rng:()=>0.99});
  assert.equal(r.ok,false);
  assert.equal(r.reason,'upkeep-choice');
  assert.equal(s.phase,'upkeep');
  assert.equal(s.players[0].capital,3,'income is credited before upkeep choice');
  assert.equal(r.due,4);
  const portfolioBefore=[...s.players[0].portfolio];
  const sitesBefore=G.districtConstructionCount(s,'civic');
  const close=G.closeConstructionForUpkeep(s,0,'C1',{rng:()=>0.99});
  assert.equal(close.ok,true);
  assert.equal(s.round,2);
  assert.equal(s.phase,'declare');
  assert.equal(s.players[0].capital,0,'remaining 3 unfinished projects cost $3');
  const closed=s.constructions.find(c=>c.id==='C1');
  assert.equal(closed.status,'abandoned');
  assert.deepEqual(closed.lostMaterials,['Lumber']);
  assert.deepEqual(closed.materialsDelivered,[]);
  assert.equal(G.districtConstructionCount(s,'civic'),sitesBefore-1);
  assert.deepEqual(s.players[0].portfolio,portfolioBefore,'closed project never returns to hand');
});

test('upkeep can require several closures before the remaining sites are affordable',()=>{
  const s=devState();
  s.developmentComplete=true;
  s.newsCurrentIds=['E05'];
  s.newsLastResolvedRound=0;
  s.players[0].capital=0;
  s.yearTurnOrder=[0,1,2];
  s.firstPlayer=0;
  const districts=['civic','western','mission','soma','financial','pacific'];
  s.constructions=districts.map((district,i)=>construction('X'+i,0,'bureau',district));
  let r=G.cleanupMarket(s,{rng:()=>0.99});
  assert.equal(r.reason,'upkeep-choice');
  assert.equal(s.players[0].capital,3);
  r=G.closeConstructionForUpkeep(s,0,'X0',{rng:()=>0.99});
  assert.equal(r.reason,'upkeep-choice');
  r=G.closeConstructionForUpkeep(s,0,'X1',{rng:()=>0.99});
  assert.equal(r.reason,'upkeep-choice');
  r=G.closeConstructionForUpkeep(s,0,'X2',{rng:()=>0.99});
  assert.equal(r.ok,true);
  assert.equal(s.players[0].capital,0);
  assert.equal(s.constructions.filter(c=>c.status==='abandoned').length,3);
  assert.equal(G.unfinishedConstructions(s,0).length,3);
});

test('one player can start multiple constructions in the same year using separate representatives',()=>{
  const s=devState();
  s.yearTurnOrder=[0,1,2];s.firstPlayer=0;s.developmentPlayer=0;
  s.players[0].portfolio=['tenement','warehouse'];
  let w=G.playerWorkers(s,0)[0];w.districtId='civic';
  assert.equal(G.selectWorker(s,0,w.id).ok,true);
  assert.equal(G.beginConstruction(s,0,'tenement','civic').ok,true);
  assert.equal(G.endActivation(s,0).nextPlayer,1);
  for(const pid of [1,2]){
    const other=G.playerWorkers(s,pid)[0];other.districtId='civic';
    assert.equal(G.selectWorker(s,pid,other.id).ok,true);
    assert.equal(G.moveWorker(s,pid,G.workerReachableDistricts(s,pid).find(id=>id!==G.activeWorker(s,pid)?.districtId)).ok,true);
    assert.equal(G.endActivation(s,pid).ok,true);
  }
  assert.equal(G.currentDeveloper(s),0);
  w=G.playerWorkers(s,0).find(x=>!x.used);w.districtId='civic';
  assert.equal(G.selectWorker(s,0,w.id).ok,true);
  const second=G.beginConstruction(s,0,'warehouse','civic');
  assert.equal(second.ok,true);
  assert.equal(s.round,1);
  assert.equal(G.unfinishedConstructions(s,0).length,2);
});

test('next year recomputes order from current Influence only after upkeep is resolved',()=>{
  const s=devState();
  s.developmentComplete=true;
  s.newsCurrentIds=['E05'];
  s.newsLastResolvedRound=0;
  s.players[0].influence=5;s.players[1].influence=4;s.players[2].influence=3;
  s.yearTurnOrder=[2,1,0];s.firstPlayer=2;
  assert.deepEqual(G.turnOrder(s),[2,1,0]);
  const r=G.cleanupMarket(s,{rng:()=>0.99});
  assert.equal(r.ok,true);
  assert.deepEqual(G.turnOrder(s),[0,1,2]);
  assert.equal(s.firstPlayer,0);
});

test('Bank loan action occupies the bank and permanently reduces Income',()=>{
  const s=devState();
  const w=G.playerWorkers(s,0)[0];
  w.districtId='civic';
  G.selectWorker(s,0,w.id);
  s.constructions=[construction('B1',1,'bank','civic','complete',['Masonry','Masonry','Steel','Steel'])];
  const beforeOwnerInf=s.players[1].influence,beforeOwner=s.players[1].capital,before=s.players[0].capital,income=G.roundIncome(s,0);
  const r=G.takeBankLoan(s,0,'B1');
  assert.equal(r.ok,true);
  assert.equal(r.received,5);
  assert.equal(s.players[0].capital,before+5);
  assert.equal(s.players[0].loans.length,1);
  assert.equal(Object.hasOwn(r.loan,'principal'),false);
  assert.equal(Object.hasOwn(r.loan,'interestPaid'),false);
  assert.equal(G.roundIncome(s,0),income-1);
  assert.equal(G.actionSpaceOccupant(s,'B1'),0);
  assert.equal(w.used,true);
  assert.equal(s.players[1].capital,beforeOwner+1);
  assert.equal(s.players[1].influence,beforeOwnerInf);
  assert.equal(typeof G.repayLoan,'undefined');
});

test('Fire House and Clinic service reach own and adjacent districts without a Street Network gate',()=>{
  const s=devState();
  s.constructions=[
    construction('FIRE',0,'firehouse','civic','complete',['Lumber','Masonry','Steel']),
    construction('CLINIC',0,'clinic','civic','complete',['Lumber','Masonry','Masonry'])
  ];
  const civic=G.districtAccess(s,'civic');
  const pacific=G.districtAccess(s,'pacific');
  const outer=G.districtAccess(s,'outerrichmond');
  assert.equal(civic.fire,true);
  assert.equal(civic.clinic,true);
  assert.equal(pacific.fire,true);
  assert.equal(pacific.clinic,true);
  assert.equal(outer.fire,false);
  assert.equal(outer.clinic,false);
});


test('complete six-year Phase I lifecycle reaches finished state with workers resetting between years',()=>{
  const s=G.createInitialState({rng:()=>0.42});
  for(let pid=0;pid<3;pid++){
    G.revealStarterDraft(s);
    const hand=s.starterDraftHands[pid];
    G.toggleStarterDraftCard(s,hand[0].uid);
    G.toggleStarterDraftCard(s,hand[1].uid);
    assert.equal(G.confirmStarterDraft(s).ok,true);
  }

  for(let round=1;round<=6;round++){
    assert.equal(s.phase,'declare');
    for(let i=0;i<3;i++)assert.equal(G.passDeclaration(s).ok,true);
    assert.equal(G.beginBidding(s).ok,true);
    assert.equal(s.phase,'ready');
    assert.equal(G.resolveTenders(s).ok,true);
    assert.equal(s.phase,'development');

    let activations=0;
    while(!s.developmentComplete){
      const pid=G.currentDeveloper(s);
      const worker=G.playerWorkers(s,pid).find(w=>!w.used);
      assert.ok(worker,`round ${round}, player ${pid}`);
      assert.equal(G.selectWorker(s,pid,worker.id).ok,true);
      assert.equal(G.moveWorker(s,pid,G.workerReachableDistricts(s,pid).find(id=>id!==G.activeWorker(s,pid)?.districtId)).ok,true);
      assert.equal(G.endActivation(s,pid).ok,true);
      activations++;
      assert.ok(activations<=9);
    }
    assert.equal(activations,9);
    assert.ok(s.players.every(p=>p.workersLeft===0));

    const cleaned=G.cleanupMarket(s,{rng:()=>0.7});
    assert.equal(cleaned.ok,true);
    if(round<6){
      assert.equal(cleaned.finished,false);
      assert.equal(s.round,round+1);
      assert.equal(s.phase,'declare');
      assert.ok(s.players.every(p=>p.workersLeft===3));
    }else{
      assert.equal(cleaned.finished,true);
      assert.equal(s.phase,'finished');
      assert.equal(s.finished,true);
    }
  }
});

test('Bureau contract discounts the next paid land and is consumed',()=>{
  const s=devState();
  const w=G.playerWorkers(s,0)[0];
  w.districtId='civic';
  G.selectWorker(s,0,w.id);
  s.constructions=[construction('BU',0,'bureau','civic','complete',['Lumber','Masonry','Steel'])];
  assert.equal(G.takeBureauContract(s,0,'BU').ok,true);
  assert.equal(s.players[0].bureauContracts,1);
  assert.equal(G.endActivation(s,0).ok,true);

  // Bring player 0 back to a fresh activation for the construction test.
  s.developmentPlayer=0;
  s.activationMainActionUsed=false;
  const w2=G.playerWorkers(s,0).find(x=>!x.used);
  w2.districtId='civic';
  assert.equal(G.selectWorker(s,0,w2.id).ok,true);
  s.players[0].portfolio=['tenement'];
  const e=G.constructionEligibility(s,0,'tenement','civic');
  assert.equal(e.baseCost,3);
  assert.equal(e.cost,1);
  assert.equal(e.bureauDiscount,2);
  const r=G.beginConstruction(s,0,'tenement','civic');
  assert.equal(r.ok,true);
  assert.equal(s.players[0].bureauContracts,0);
});

test('Social Club pays owner on opponent use and grants Influence to visitor',()=>{
  const s=devState();
  const w=G.playerWorkers(s,0)[0];
  w.districtId='civic';
  G.selectWorker(s,0,w.id);
  s.constructions=[construction('CL',1,'club','civic','complete',['Lumber','Masonry','Masonry'])];
  const visitorMoney=s.players[0].capital;
  const ownerMoney=s.players[1].capital;
  const visitorInf=s.players[0].influence;
  const r=G.useSocialClub(s,0,'CL');
  assert.equal(r.ok,true);
  assert.equal(s.players[0].capital,visitorMoney-1);
  assert.equal(s.players[1].capital,ownerMoney+1);
  assert.ok(s.players[0].influence>visitorInf);
  assert.equal(new Set(s.players.map(p=>p.influence)).size,3);
});


test('Delivery log preserves causal order for partial then completing shipment',()=>{
  const s=devState();
  s.logisticsSupply.pacificmail=['Masonry','Steel'];
  s.logisticsSupply.southernpacific=['Masonry'];
  s.constructions=[construction('C1',0,'insurance','soma')];

  const first={playerId:0,source:{kind:'node',id:'pacificmail'},haulerId:'dray2a',cargo:['Masonry','Steel'],route:['soma'],drops:[{kind:'construction',id:'C1',materials:['Masonry','Steel']}]};
  const r1=G.executeDelivery(s,first);
  assert.equal(r1.ok,true);
  assert.equal(s.constructions[0].status,'under-construction');
  assert.deepEqual(s.constructions[0].materialsDelivered,['Masonry','Steel']);
  const firstDeliveryIndex=s.log.findIndex(x=>x.msg.includes('Pacific Mail / Pier 40')&&x.msg.includes('выполняет Delivery'));
  assert.ok(firstDeliveryIndex>=0);
  assert.match(s.log[firstDeliveryIndex].msg,/«Страховая компания» \(SoMa\): Камень ×1, Сталь ×1/);
  assert.equal(s.log.some(x=>x.msg.includes('завершил «Страховая компания»')),false);

  s.developmentSlotsUsed[0]=1; // next activation, same project
  const second={playerId:0,source:{kind:'node',id:'southernpacific'},haulerId:'dray2b',cargo:['Masonry'],route:['soma'],drops:[{kind:'construction',id:'C1',materials:['Masonry']}]};
  const r2=G.executeDelivery(s,second);
  assert.equal(r2.ok,true);
  assert.equal(s.constructions[0].status,'complete');

  const secondDeliveryIndex=s.log.findIndex(x=>x.msg.includes('Southern Pacific · Third & Townsend')&&x.msg.includes('выполняет Delivery'));
  const completionIndex=s.log.findIndex(x=>x.msg.includes('завершил «Страховая компания»'));
  assert.ok(secondDeliveryIndex>firstDeliveryIndex);
  assert.ok(completionIndex>secondDeliveryIndex,'completion must be logged after the Delivery that caused it');
  assert.match(s.log[secondDeliveryIndex].msg,/«Страховая компания» \(SoMa\): Камень ×1/);
});


test('logistics node profiles specialize sources while preserving citywide 40/35/25 balance',()=>{
  const expected={
    broadway:{Lumber:.60,Masonry:.30,Steel:.10},
    pacificmail:{Lumber:.40,Masonry:.40,Steel:.20},
    southernpacific:{Lumber:.40,Masonry:.35,Steel:.25},
    chinabasin:{Lumber:.35,Masonry:.40,Steel:.25},
    unioniron:{Lumber:.20,Masonry:.25,Steel:.55}
  };
  for(const node of G.LOGISTICS_NODES){
    assert.deepEqual(node.weights,expected[node.id]);
    assert.ok(Math.abs(Object.values(node.weights).reduce((a,b)=>a+b,0)-1)<1e-9,node.id);
  }
  const total=G.LOGISTICS_NODES.reduce((s,n)=>s+n.throughput,0);
  const weighted={Lumber:0,Masonry:0,Steel:0};
  for(const node of G.LOGISTICS_NODES)for(const type of Object.keys(weighted))weighted[type]+=node.throughput*node.weights[type];
  assert.ok(Math.abs(weighted.Lumber/total-.40)<.001);
  assert.ok(Math.abs(weighted.Masonry/total-.35)<.01);
  assert.ok(Math.abs(weighted.Steel/total-.25)<.01);
});

test('logistics node map coordinates match approved historical placement pass',()=>{
  const pos=Object.fromEntries(G.LOGISTICS_NODES.map(n=>[n.id,[n.x,n.y,n.districtId,n.kind]]));
  assert.deepEqual(pos.broadway,[1048,195,'northbeach','port']);
  assert.deepEqual(pos.pacificmail,[1195,525,'soma','rail-port']);
  assert.deepEqual(pos.southernpacific,[1052,560,'soma','rail']);
  assert.deepEqual(pos.chinabasin,[1225,625,'missionbay','rail-port']);
  assert.deepEqual(pos.unioniron,[1222,850,'potrero','industrial-rail-port']);
});

test('node-specific random resource thresholds work at profile boundaries',()=>{
  const node=id=>G.LOGISTICS_NODES.find(n=>n.id===id);
  assert.equal(G.randomLogisticsResource(()=>.59,node('broadway').weights),'Lumber');
  assert.equal(G.randomLogisticsResource(()=>.61,node('broadway').weights),'Masonry');
  assert.equal(G.randomLogisticsResource(()=>.95,node('broadway').weights),'Steel');
  assert.equal(G.randomLogisticsResource(()=>.54,node('unioniron').weights),'Steel');
});

test('district risk keeps raw values above Level III instead of capping at 3',()=>{
  const s=devState();
  s.constructions=[
    construction('F1',0,'factory','soma','complete'),
    construction('F2',0,'factory','soma','complete'),
    construction('F3',1,'factory','soma','complete'),
    construction('F4',2,'factory','soma','complete'),
    construction('H1',0,'firehouse','soma','complete'),
    construction('H2',1,'firehouse','soma','complete')
  ];
  const risk=G.districtRisk(s,'soma');
  assert.equal(risk.earthquake.raw,5);
  assert.equal(risk.earthquake.level,3);
  assert.equal(risk.fire.raw,7);
  assert.equal(risk.fire.level,3);
  assert.equal(G.riskLevel(99),3);
});

test('district risk preview is deterministic and does not mutate current city risk',()=>{
  const s=devState();
  const before=G.districtRisk(s,'missionbay');
  assert.equal(before.earthquake.raw,2);
  assert.equal(before.fire.raw,0);
  const preview=G.districtRiskPreview(s,'missionbay','factory');
  assert.equal(preview.after.earthquake.raw,3);
  assert.equal(preview.after.fire.raw,2);
  const unchanged=G.districtRisk(s,'missionbay');
  assert.deepEqual(unchanged,before);
});

test('risk from a project enters the district only after construction is completed',()=>{
  const s=devState();
  const c=construction('T1',0,'tenement','civic','under-construction',['Lumber','Lumber','Masonry']);
  s.constructions=[c];
  assert.equal(G.districtRisk(s,'civic').fire.raw,0);
  const r=G.completeConstruction(s,c);
  assert.equal(r.ok,true);
  assert.equal(G.districtRisk(s,'civic').fire.raw,1);
  assert.ok(s.log.some(x=>x.msg.includes('Риск Civic Center:')&&x.msg.includes('П 0→1')));
});


test('risk preview respects safety already built below zero instead of overstating the next project',()=>{
  const s=devState();
  s.constructions=[construction('H1',0,'firehouse','civic','complete')];
  const before=G.districtRisk(s,'civic');
  assert.equal(before.fire.raw,0);
  assert.equal(before.fire.net,-1);
  const preview=G.districtRiskPreview(s,'civic','factory');
  assert.equal(preview.after.fire.raw,1);
  s.constructions.push(construction('F1',0,'factory','civic','complete'));
  assert.equal(G.districtRisk(s,'civic').fire.raw,1);
});

test('fixed $5 bank loans reward every foreign use, including a second bank of the same owner; max two per game',()=>{
 const s=devState(),materials=['Masonry','Masonry','Steel','Steel'];
 s.constructions=[construction('B1',1,'bank','civic','complete',materials),construction('B2',1,'bank','civic','complete',materials),construction('B3',0,'bank','civic','complete',materials)];
 const player=s.players[0],owner=s.players[1],before=player.capital,ownerBefore=owner.capital,influence=owner.influence,income=G.roundIncome(s,0);
 // A historical save may still carry the obsolete influence reward tracker.
 s.bankOwnerRewarded={1:true};
 const activate=i=>{s.activationMainActionUsed=false;const w=player.workers[i];w.districtId='civic';assert.equal(G.selectWorker(s,0,w.id).ok,true);return w;};
 activate(0);assert.equal(G.takeBankLoan(s,0,'B1').received,5);
 const next=activate(1);assert.equal(G.takeBankLoan(s,0,'B1').reason,'occupied');assert.equal(next.used,false);
 assert.equal(G.takeBankLoan(s,0,'B2').received,5);
 assert.equal(player.capital,before+10);assert.equal(owner.capital,ownerBefore+2);assert.equal(owner.influence,influence);
 assert.equal(G.roundIncome(s,0),income-2);assert.deepEqual(player.loans.map(l=>l.received),[5,5]);
 const third=activate(2);assert.equal(G.takeBankLoan(s,0,'B3').reason,'max-loans');assert.equal(third.used,false);assert.equal(G.actionSpaceOccupant(s,'B3'),null);
 // No repayment or reset restores Income, even after a year of interest.
 assert.equal(typeof G.repayLoan,'undefined');assert.equal(player.capital,before+10);assert.equal(player.loans.length,2);
 const saved=JSON.parse(JSON.stringify(s));assert.equal(G.roundIncome(saved,0),income-2);assert.equal(saved.players[0].loans.length,2);
});
test('own bank pays exactly $5 without owner bonus or influence',()=>{
 const s=devState(),w=G.playerWorkers(s,0)[0];w.districtId='civic';G.selectWorker(s,0,w.id);
 s.constructions=[construction('B1',0,'bank','civic','complete',['Masonry','Masonry','Steel','Steel'])];
 const before=s.players[0].capital,inf=s.players[0].influence;
 assert.equal(G.takeBankLoan(s,0,'B1').received,5);assert.equal(s.players[0].capital,before+5);assert.equal(s.players[0].influence,inf);
});

test('bank loan persists across annual income and remains available in the last year without final penalty',()=>{
 const s=devState(),w=G.playerWorkers(s,0)[0];w.districtId='civic';G.selectWorker(s,0,w.id);
 s.constructions=[construction('B1',0,'bank','civic','complete',['Masonry','Masonry','Steel','Steel'])];
 s.newsCurrentIds=['E05'];s.newsLastResolvedRound=s.round;
 const income=G.roundIncome(s,0),vp=s.players[0].prestige;
 assert.equal(G.takeBankLoan(s,0,'B1').received,5);
 const before=s.players[0].capital;s.developmentComplete=true;
 const r=G.cleanupMarket(s,{rng:()=>.99});assert.equal(r.ok,true);
 assert.equal(s.players[0].capital,before+income-1);assert.equal(s.players[0].loans.length,1);assert.equal(G.roundIncome(s,0),income-1);
 const late=devState();late.round=G.MAX_ROUNDS;late.constructions=[construction('B1',0,'bank','civic','complete',['Masonry','Masonry','Steel','Steel'])];const lw=late.players[0].workers[0];lw.districtId='civic';G.selectWorker(late,0,lw.id);
 assert.equal(G.takeBankLoan(late,0,'B1').received,5);late.developmentComplete=true;late.newsCurrentIds=['E05'];late.newsLastResolvedRound=late.round;const cash=late.players[0].capital,points=late.players[0].prestige;
 assert.equal(G.cleanupMarket(late,{rng:()=>.99}).ok,true);assert.equal(late.players[0].capital,cash);assert.equal(late.players[0].prestige,points);
});

test('one Delivery completes either warehouse then stores surplus, with normal cost, reward and save',()=>{
 for(const projectId of ['std_warehouse','warehouse']){
  const s=devState();
  const wh=construction('W',0,projectId,'soma','under-construction',['Lumber','Masonry']);
  s.constructions=[wh];s.logisticsSupply.southernpacific=['Steel','Steel'];
  const plan={playerId:0,source:{kind:'node',id:'southernpacific'},haulerId:'dray2a',
    cargo:['Steel','Steel'],route:['soma'],drops:[
      {kind:'construction',id:wh.id,materials:['Steel'],routeIndex:0},
      {kind:'warehouse',id:wh.id,materials:['Steel'],routeIndex:0}]};
  const capital=s.players[0].capital,prestige=s.players[0].prestige;
  const before=JSON.stringify(s),quote=G.validateDeliveryPlan(s,plan);
  assert.equal(quote.ok,true,quote.reason);assert.equal(JSON.stringify(s),before);
  assert.equal(quote.cost.total,4);
  const r=G.executeDelivery(s,plan);
  assert.equal(r.ok,true);assert.deepEqual(r.completed,['W']);
  assert.equal(wh.status,'complete');assert.deepEqual(wh.materialsDelivered,['Lumber','Masonry','Steel']);
  assert.deepEqual(wh.warehouseInventory,['Steel']);assert.equal(s.players[0].capital,capital-4);
  assert.equal(s.players[0].prestige,prestige+1);assert.deepEqual(s.logisticsSupply.southernpacific,[]);
  assert.equal(s.activationMainActionUsed,false);assert.equal(s.haulersUsed.includes('dray2a'),true);
  assert.equal(G.executeDelivery(s,plan).reason,'delivery-once-per-activation');
  const saved=JSON.parse(JSON.stringify(s));assert.deepEqual(G.warehouseInventory(saved.constructions[0]),['Steel']);
  assert.equal(G.completedWarehouses(saved,0,'soma').length,1);
 }
});

test('warehouse finish-and-store enforces ownership, full recipe, stop order and capacity atomically',()=>{
 const make=(staged=['Lumber','Masonry'],owner=0,project='std_warehouse')=>{
  const s=devState();s.constructions=[construction('W',owner,project,'soma','under-construction',staged)];
  s.logisticsSupply.southernpacific=['Steel','Steel','Steel','Steel','Steel'];return s;
 };
 const plan=(extra=1,buildAt=0,storeAt=0)=>({playerId:0,source:{kind:'node',id:'southernpacific'},
  haulerId:'freight5',cargo:Array(1+extra).fill('Steel'),route:buildAt||storeAt?['soma','mission','soma']:['soma'],
  drops:[{kind:'construction',id:'W',materials:['Steel'],routeIndex:buildAt},
    {kind:'warehouse',id:'W',materials:Array(extra).fill('Steel'),routeIndex:storeAt}]});
 for(const [s,p,reason] of [
  [make(['Lumber']),plan(),'target'],[make(['Lumber','Masonry'],1),plan(),'target'],
  [make(),plan(1,2,0),'target'],[make(),plan(4),'target-capacity'],
  [make(['Lumber','Masonry'],0,'tenement'),plan(),'target-material']
 ]){
  const before=JSON.stringify(s);assert.equal(G.validateDeliveryPlan(s,p).reason,reason);
  assert.equal(G.executeDelivery(s,p).ok,false);assert.equal(JSON.stringify(s),before);
 }
 // Storage exactly at capacity; a later return to the same district also works.
 for(const [extra,project,storeAt] of [[3,'std_warehouse',0],[4,'warehouse',2]]){
  const s=make(undefined,0,project);const p=plan(extra,0,storeAt);
  assert.equal(G.validateDeliveryPlan(s,p).ok,true);
  assert.equal(G.executeDelivery(s,p).ok,true);
  assert.equal(s.constructions[0].warehouseInventory.length,extra);
 }
});

test('unfinished warehouse cannot be used as a delivery source before the trip completes it',()=>{
 const s=devState();s.constructions=[construction('W',0,'std_warehouse','soma','under-construction',['Lumber','Masonry'])];
 assert.equal(G.deliverySourceInfo(s,0,{kind:'warehouse',id:'W'}),null);
});
