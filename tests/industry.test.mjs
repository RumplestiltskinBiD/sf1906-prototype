import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../game-core.js';

function state() {
  const s=G.createInitialState({rng:()=>0.1});
  s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;
  s.activeWorkerId=null;s.activationMainActionUsed=false;
  s.players.forEach(p=>{p.capital=100;});
  s.constructions=[];
  return s;
}
function building(id,playerId,projectId,districtId,{status='complete',stock=[],materials=[]}={}){
  return {id,playerId,projectId,districtId,status,startedRound:1,
    completedRound:status==='complete'?1:null,materialsDelivered:[...materials],
    warehouseInventory:[],industrialInventory:[...stock]};
}

test('exactly six industrial types and recipe/cost/risk/income data',()=>{
  const types=G.PROJECTS.filter(p=>G.projectTypes(p.id).length===1&&G.projectTypes(p.id)[0]==='Промышленное');
  assert.deepEqual(types.map(p=>p.id),['steam_bakery','factory','brickworks','woodworks','foundry','cannery']);
  const expected=[
    ['steam_bakery',5,1,1,0,2,['Lumber','Lumber','Masonry','Steel']],
    ['brickworks',4,1,1,1,1,['Lumber','Masonry','Masonry','Steel']],
    ['woodworks',4,2,1,0,2,['Lumber','Lumber','Masonry','Steel']],
    ['foundry',6,2,1,1,2,['Lumber','Masonry','Steel','Steel']],
    ['cannery',4,1,1,0,1,['Lumber','Masonry','Masonry','Steel']]
  ];
  for(const [id,open,income,vp,earthquake,fire,materials] of expected){
    const p=G.projectById(id);
    assert.equal(p.open,open);assert.equal(p.income,income);assert.equal(p.prestige,vp);
    assert.deepEqual(p.risk,{earthquake,fire});assert.deepEqual(p.materials,materials);
  }
  const pool=G.createProjectCardPool({rng:()=>0.1});
  assert.equal(pool.length,G.PROJECTS.length*G.PROJECT_COPIES);
  for(const id of ['brickworks','woodworks','foundry','cannery']){
    assert.equal(pool.filter(p=>p.id===id).length,G.PROJECT_COPIES);
  }
});

test('industrial output replenishes to cap, does not pile up, and belongs to owner',()=>{
  const s=state();
  s.constructions=[
    building('BR',0,'brickworks','mission',{stock:['Masonry']}),
    building('FO',0,'foundry','soma'),
    building('WORK',0,'woodworks','soma'),
    building('UNDER',0,'brickworks','soma',{status:'under-construction'})
  ];
  assert.equal(G.deliverySourceInfo(s,0,{kind:'industry',id:'BR'}).inventory.length,1);
  assert.equal(G.deliverySourceInfo(s,1,{kind:'industry',id:'BR'}).ownerId,0,'rival can now purchase plant output');
  assert.equal(G.deliverySourceInfo(s,0,{kind:'industry',id:'UNDER'}),null);
  assert.equal(G.deliverySourceInfo(s,0,{kind:'industry',id:'WORK'}),null);
  assert.equal(G.replenishIndustrialProduction(s).length,2);
  assert.deepEqual(G.industrialInventory(s.constructions[0]),['Masonry','Masonry']);
  assert.deepEqual(G.industrialInventory(s.constructions[1]),['Steel']);
  assert.deepEqual(G.replenishIndustrialProduction(s),[],'no duplicate generation within capacity');
  assert.deepEqual(G.industrialInventory(s.constructions[3]),[],'unfinished does not generate');
});

test('own brickworks gives a $1 bundle price for two Masonry but still pays hauler',()=>{
  const s=state();
  s.constructions=[
    building('BR',0,'brickworks','soma',{stock:['Masonry','Masonry']}),
    building('WH',0,'warehouse','soma')
  ];
  const plan={playerId:0,source:{kind:'industry',id:'BR'},
    haulerId:'standard',cargo:['Masonry','Masonry'],route:['soma'],
    drops:[{kind:'warehouse',id:'WH',routeIndex:0,materials:['Masonry','Masonry']}]};
  const check=G.validateDeliveryPlan(s,plan);
  assert.equal(check.ok,true,check.reason);
  assert.equal(check.cost.materialCost,1,'owner buys two Masonry in one pickup for $1');
  assert.equal(check.cost.haulerCost,3,'standard hauler remains required');
  const paid=G.executeDelivery(s,plan);
  assert.equal(paid.ok,true);
  assert.equal(s.players[0].capital,96,'no commission on own bricks, $1 materials + $3 carrier');
  assert.deepEqual(G.industrialInventory(s.constructions[0]),[]);
  assert.deepEqual(G.warehouseInventory(s.constructions[1]),['Masonry','Masonry']);
  assert.equal(G.replenishIndustrialProduction(s).length,1);
  assert.deepEqual(G.industrialInventory(s.constructions[0]),['Masonry','Masonry']);
});

test('woodworking premium pays each factory owner for every new nearby housing completion without annual cap',()=>{
  const s=state(),recipe=['Lumber','Lumber','Masonry'];
  const adjacent=G.districtNeighbors('mission')[0];
  const distant=Object.keys(s.districts).find(id=>id!=='mission'&&!G.districtNeighbors('mission').includes(id));
  assert.ok(adjacent);assert.ok(distant);
  const wood=building('WOOD',0,'woodworks','mission');
  const second=building('WOOD2',2,'woodworks','mission');
  const unfinished=building('UNDER',0,'woodworks','mission',{status:'under-construction'});
  s.constructions=[wood,second,unfinished,building('OLD',1,'tenement','mission')];
  const finish=(id,owner,project,district,materials=recipe)=>{
    const c=building(id,owner,project,district,{status:'under-construction',materials});
    s.constructions.push(c);
    const result=G.completeConstruction(s,c);assert.equal(result.ok,true,result.reason);return c;
  };
  finish('FAR',1,'tenement',distant);
  finish('NONHOME',1,'brickworks','mission',['Lumber','Masonry','Masonry','Steel']);
  assert.deepEqual(s.players.map(p=>p.capital),[100,100,100],'distant housing, old housing and nonhousing do not pay');
  finish('RIVAL',1,'tenement','mission');
  assert.deepEqual(s.players.map(p=>p.capital),[102,100,102],'each factory owner receives $2; rival builder receives nothing');
  assert.equal(wood.woodworkingRewardRound,undefined);assert.equal(second.woodworkingRewardRound,undefined);
  assert.equal(unfinished.woodworkingRewardRound,undefined);
  finish('OWN',0,'tenement',adjacent);
  assert.deepEqual(s.players.map(p=>p.capital),[104,100,104],'second housing in the same year also pays both factories');
  wood.woodworkingRewardRound=1; // legacy save flag must not suppress rewards
  finish('THIRD',1,'tenement','mission');
  assert.deepEqual(s.players.map(p=>p.capital),[106,100,106],'third same-year completion pays even with legacy flag');
  s.round=2;
  finish('NEXT',0,'tenement',adjacent);
  assert.deepEqual(s.players.map(p=>p.capital),[108,100,108],'new year and adjacent district qualify');
  assert.equal(wood.woodworkingRewardRound,1);assert.equal(second.woodworkingRewardRound,undefined);
  assert.equal(unfinished.woodworkingRewardRound,undefined);
});

test('cannery adds $1 per completed home in its own district, no cap, any owner',()=>{
  const s=state();
  s.constructions=[
    building('CAN',0,'cannery','mission'),
    building('H1',1,'tenement','mission'),
    building('H2',0,'luxury','mission'),
    building('H3',2,'speculative','mission'),
    building('H4',0,'tenement','mission'),
    building('H5',0,'tenement','soma')
  ];
  assert.equal(G.canneryIncomeBonus(s,s.constructions[0]),4);
  assert.equal(G.buildingIncome(s,0),1+4+3+2+2,'cannery + homes with their normal income');
  assert.equal(G.roundIncome(s,0),3+(1+4+3+2+2));
  s.constructions.push(building('H6',2,'tenement','mission'));
  assert.equal(G.canneryIncomeBonus(s,s.constructions[0]),5,'fifth completed home also counts');
  assert.equal(G.buildingIncome(s,0),1+5+3+2+2);
  s.constructions.pop();
  s.constructions.splice(1,4);
  assert.equal(G.canneryIncomeBonus(s,s.constructions[0]),0,'adjacent housing excluded');
  assert.equal(G.buildingIncome(s,0),1+2);
  s.constructions.push(building('INCOMPLETE',1,'tenement','mission',{status:'under-construction'}));
  assert.equal(G.canneryIncomeBonus(s,s.constructions[0]),0);
});

test('industrial inventory and annual bonus flags survive serializing a save',()=>{
  const s=state();
  s.constructions=[building('BR',0,'brickworks','mission',{stock:['Masonry']}),
    building('WO',0,'woodworks','mission')];
  s.constructions[1].woodworkingRewardRound=3;
  const saved=JSON.parse(JSON.stringify(s));
  assert.deepEqual(G.industrialInventory(saved.constructions[0]),['Masonry']);
  assert.equal(saved.constructions[1].woodworkingRewardRound,3);
  assert.equal(G.deliverySourceInfo(saved,0,{kind:'industry',id:'BR'}).inventory.length,1);
});


test('brickworks sale to rival yields $1 total commission for TWO Masonry in same pickup',()=>{
  const s=state();
  s.developmentPlayer=1;
  s.constructions=[
    building('BR',0,'brickworks','soma',{stock:['Masonry','Masonry']}),
    building('WH',1,'warehouse','soma')
  ];
  const src={kind:'industry',id:'BR'};
  assert.equal(G.deliverySourceInfo(s,1,src).ownerId,0);
  assert.equal(G.deliveryMaterialCost(s,src,['Masonry','Masonry'],1).cost,2);
  assert.equal(G.deliveryMaterialCost(s,src,['Masonry','Masonry'],1).ownerPayment,1);
  const plan={playerId:1,source:src,haulerId:'standard',
    cargo:['Masonry','Masonry'],route:['soma'],drops:[
      {kind:'warehouse',id:'WH',routeIndex:0,materials:['Masonry','Masonry']}
    ]};
  const check=G.validateDeliveryPlan(s,plan);
  assert.equal(check.ok,true,check.reason);
  assert.equal(check.cost.materialCost,2);
  assert.deepEqual(check.cost.industrySales,[{ownerId:0,amount:1}]);
  assert.equal(G.executeDelivery(s,plan).ok,true);
  assert.equal(s.players[1].capital,95,'buyer pays $2 for bricks + $3 standard hauler');
  assert.equal(s.players[0].capital,101,'owner receives exactly $1, not $2');
  assert.deepEqual(G.industrialInventory(s.constructions[0]),[]);
  assert.deepEqual(G.warehouseInventory(s.constructions[1]),['Masonry','Masonry']);
});

test('brickworks rival buying one Masonry receives normal price and owner earns $1',()=>{
  const s=state();s.developmentPlayer=1;
  s.constructions=[building('BR',0,'brickworks','soma',{stock:['Masonry','Masonry']}),
    building('WH',1,'warehouse','soma')];
  const plan={playerId:1,source:{kind:'industry',id:'BR'},haulerId:'standard',
    cargo:['Masonry'],route:['soma'],
    drops:[{kind:'warehouse',id:'WH',materials:['Masonry'],routeIndex:0}]};
  const r=G.executeDelivery(s,plan);
  assert.equal(r.ok,true);
  assert.equal(r.cost.materialCost,1);
  assert.equal(s.players[0].capital,101);
  assert.equal(s.players[1].capital,96);
  assert.deepEqual(G.industrialInventory(s.constructions[0]),['Masonry']);
});

test('own single Masonry costs standard $1, separate purchases do not unlock pair discount',()=>{
  const s=state();
  s.constructions=[building('BR',0,'brickworks','soma',{stock:['Masonry','Masonry']}),
    building('WH',0,'warehouse','soma')];
  const src={kind:'industry',id:'BR'};
  assert.equal(G.deliveryMaterialCost(s,src,['Masonry'],0).cost,1);
  assert.equal(G.deliveryMaterialCost(s,src,['Masonry','Masonry'],0).cost,1);
  assert.equal(G.deliveryMaterialCost(s,src,['Masonry'],0).ownerPayment,0);
  const plan={playerId:0,source:src,haulerId:'standard',
    cargo:['Masonry'],route:['soma'],
    drops:[{kind:'warehouse',id:'WH',materials:['Masonry'],routeIndex:0}]};
  assert.equal(G.executeDelivery(s,plan).ok,true);
  assert.equal(s.players[0].capital,96,'own single brick costs 1, standard hauler 3');
  assert.equal(G.industrialInventory(s.constructions[0]).length,1);
});

test('foundry Steel sells at $2 to rivals ($1 commission), $1 to owner (no commission)',()=>{
  for(const buyer of [0,1]){
    const s=state();s.developmentPlayer=buyer;
    s.constructions=[building('FO',0,'foundry','soma',{stock:['Steel']}),
      building('WH',buyer,'warehouse','soma')];
    const src={kind:'industry',id:'FO'};
    const offer=G.deliveryMaterialCost(s,src,['Steel'],buyer);
    assert.equal(offer.cost,buyer===0?1:2);
    assert.equal(offer.ownerPayment,buyer===0?0:1);
    const plan={playerId:buyer,source:src,haulerId:'standard',
      cargo:['Steel'],route:['soma'],
      drops:[{kind:'warehouse',id:'WH',materials:['Steel'],routeIndex:0}]};
    assert.equal(G.executeDelivery(s,plan).ok,true);
    assert.equal(s.players[buyer].capital,100-3-(buyer===0?1:2)+(buyer===0?0:0));
    if(buyer===1)assert.equal(s.players[0].capital,101);
    else assert.equal(s.players[0].capital,96,'no self-sale commission');
    assert.deepEqual(G.industrialInventory(s.constructions[0]),[]);
  }
});

test('invalid or unaffordable factory deliveries do not pay commission or consume inventory',()=>{
  const s=state();s.developmentPlayer=1;s.players[1].capital=1;
  s.constructions=[building('BR',0,'brickworks','soma',{stock:['Masonry','Masonry']}),
    building('WH',1,'warehouse','soma')];
  const plan={playerId:1,source:{kind:'industry',id:'BR'},haulerId:'standard',
    cargo:['Masonry','Masonry'],route:['soma'],
    drops:[{kind:'warehouse',id:'WH',routeIndex:0,materials:['Masonry','Masonry']}]};
  assert.equal(G.executeDelivery(s,plan).ok,false);
  assert.equal(s.players[0].capital,100);
  assert.deepEqual(G.industrialInventory(s.constructions[0]),['Masonry','Masonry']);
});

test('factory purchase with additional source pickup still uses same material pricing and commission',()=>{
  const s=state();s.developmentPlayer=1;
  s.constructions=[
    building('BR',0,'brickworks','soma',{stock:['Masonry','Masonry']}),
    building('WH',1,'warehouse','soma')
  ];
  const src={kind:'industry',id:'BR'};
  const node=G.LOGISTICS_NODES.find(n=>n.districtId==='soma');
  assert.ok(node);
  s.logisticsSupply[node.id]=['Steel'];
  const plan={playerId:1,source:{kind:'node',id:node.id},haulerId:'standard',
    cargo:['Steel'],route:['soma'],
    pickups:[{source:src,routeIndex:0,cargo:['Masonry','Masonry']}],
    drops:[{kind:'warehouse',id:'WH',routeIndex:0,materials:['Steel','Masonry','Masonry']}]};
  const result=G.executeDelivery(s,plan);
  assert.equal(result.ok,true,result.reason);
  assert.equal(result.cost.materialCost,4,'Steel $2 + two bricks $2');
  assert.equal(result.cost.loadingCost,1,'extra loading fee still applies');
  assert.equal(s.players[0].capital,101,'one sale, $1 commission');
  assert.deepEqual(G.industrialInventory(s.constructions[0]),[]);
});

test('linked workforce doubles uncapped cannery income, including housing of other players',()=>{const s=state();const can=building('CAN',0,'cannery','mission');s.constructions=[can,{...building('LINK',0,'workers_complex','mission'),linkedIndustryId:'CAN'},...Array.from({length:4},(_,i)=>building('H'+i,1,'tenement','mission'))];assert.equal(G.canneryIncomeBonus(s,can),5);assert.equal(G.workforceIncomeBonus(s,can),6);assert.equal(G.buildingIncome(s,0),12);});
