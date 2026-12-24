import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js';
import {initialBotGame,seeded,stepBot} from './bot.mjs';
import {projectedSourceStock,projectedPickupConstruction} from './delivery-draft-preview.mjs';
import {gameTileView} from './physical-playtest-tile-adapter.js';
function fixture(){
 const s=initialBotGame(seeded(5));s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;s.activationMainActionUsed=false;
 s.players.forEach(p=>p.capital=20);s.newsCurrentIds=['E01'];s.procurementRemaining=0;
 const build=(id,projectId,playerId,plotSlot)=>({id,projectId,playerId,districtId:'soma',plotSlot,status:'complete',materialsDelivered:[...G.projectById(projectId).materials],warehouseInventory:[],startedRound:1,completedRound:1});
 s.constructions=[build('C1','bakery',0,1),{...build('C2','brewery',1,2),beerStock:2},build('C3','pub',2,4)];
 s.logisticsSupply.pacificmail=['Lumber','Lumber','Steel'];s.logisticsSupply.southernpacific=['Lumber','Masonry','Steel'];
 const plan={playerId:0,haulerId:G.availableDeliveryHaulers(s)[0].id,source:{kind:'node',id:'pacificmail'},cargo:['Lumber'],route:['soma'],drops:[{kind:'bakery',id:'C1',routeIndex:0,materials:['Lumber']}]};
 return {s,plan};
}
test('confirmed delivery queues immediate mandatory reward, not a second payment; pending survives save',()=>{
 const {s,plan}=fixture();
 assert.equal(G.executeDelivery(s,plan).ok,true);
 assert.equal(s.players[0].capital,18);assert.equal(G.currentBakeryReward(s).id,'C1');assert.equal(G.canUseFreeAction(s,0),false);
 assert.equal(G.endActivation(s,0).reason,'pending-building-choice');
 const saved=JSON.parse(JSON.stringify(s));
 assert.equal(G.currentBakeryReward(saved).id,'C1');
 assert.equal(G.resolveBakeryReward(saved,'C1','cash').ok,true);assert.equal(saved.players[0].capital,25);
 assert.equal(G.currentBakeryReward(saved),null);
 assert.deepEqual(G.bakeryInventory(saved.constructions[0]),[]);assert.deepEqual(G.bakeryDisplayInventory(saved,saved.constructions[0]),['Lumber']);
 assert.deepEqual(gameTileView(saved,saved.constructions[0]).live.stock,['Lumber']);
 assert.equal(G.resolveBakeryReward(saved,'C1','cash').ok,false);
 assert.equal(G.activateBakery(saved,0,'C1','vp').ok,false);
 // Different activation in the same year: cannot deliver again, including older saves with an empty used bakery.
 saved.developmentSlotsUsed[0]++;assert.equal(G.validateDeliveryPlan(saved,plan).reason,'bakery-used');
 saved.round++;assert.deepEqual(G.bakeryDisplayInventory(saved,saved.constructions[0]),[]);
 assert.equal(G.validateDeliveryPlan(saved,plan).ok,true);
});
test('VP reward adds exactly one point; bot resolves own reward but never human choice',()=>{
 const {s,plan}=fixture();assert.equal(G.executeDelivery(s,plan).ok,true);
 const before=JSON.stringify(s);assert.equal(stepBot(s,{controlled:[1,2]}).waiting,'human');assert.equal(JSON.stringify(s),before);
 const points=s.players[0].prestige;assert.equal(G.resolveBakeryReward(s,'C1','vp').ok,true);assert.equal(s.players[0].prestige,points+1);assert.equal(s.players[0].capital,18);
 const b=fixture();G.executeDelivery(b.s,b.plan);assert.equal(stepBot(b.s,{controlled:[0]}).method,'resolveBakeryReward');assert.equal(b.s.players[0].capital,25);
});
test('local warehouse fuel remains a free action, marks used bakery and disallows later delivery',()=>{
 const {s,plan}=fixture();
 s.constructions.push({id:'C4',projectId:'warehouse',playerId:0,districtId:'soma',plotSlot:5,status:'complete',warehouseInventory:['Lumber'],materialsDelivered:[]});
 assert.equal(G.activateBakery(s,0,'C1','cash').ok,true);assert.equal(s.players[0].capital,27);
 assert.deepEqual(s.constructions.at(-1).warehouseInventory,[]);
 assert.deepEqual(G.bakeryDisplayInventory(s,s.constructions[0]),['Lumber']);
 assert.equal(G.validateDeliveryPlan(s,plan).reason,'bakery-used');
});
test('node preview subtracts only assigned source and type, restores on undo/cancel without mutating actual stock',()=>{
 const {s,plan}=fixture(),stock=s.logisticsSupply.pacificmail;
 plan.pickups=[{source:{kind:'node',id:'southernpacific'},routeIndex:0,cargo:['Steel']},{source:{kind:'node',id:'pacificmail'},routeIndex:2,cargo:['Lumber']}];
 assert.deepEqual(projectedSourceStock(stock,{kind:'node',id:'pacificmail'},plan),{stock:['Steel'],count:2});
 assert.deepEqual(projectedSourceStock(s.logisticsSupply.southernpacific,{kind:'node',id:'southernpacific'},plan),{stock:['Lumber','Masonry'],count:1});
 plan.pickups.pop();assert.deepEqual(projectedSourceStock(stock,{kind:'node',id:'pacificmail'},plan).stock,['Lumber','Steel']);
 assert.deepEqual(projectedSourceStock(stock,{kind:'node',id:'pacificmail'},null).stock,stock);
 assert.deepEqual(stock,['Lumber','Lumber','Steel']);
});
test('construction source preview subtracts from brewery, warehouse, industry and contraband without mutation',()=>{
 const {s}=fixture(),beer=s.constructions[1];
 const warehouse={id:'W',projectId:'warehouse',status:'complete',warehouseInventory:['Lumber','Steel']};
 const industry={id:'I',projectId:'foundry',status:'complete',industrialInventory:['Steel','Steel']};
 const contraband={id:'K',projectId:'customs_warehouse',status:'complete',contrabandStock:1};
 const draft={source:{kind:'goods',id:'C2'},cargo:['Beer','Beer'],pickups:[
 {source:{kind:'warehouse',id:'W'},cargo:['Steel']},{source:{kind:'industry',id:'I'},cargo:['Steel']},{source:{kind:'contraband',id:'K'},cargo:['Contraband']}]};
 assert.equal(projectedPickupConstruction(beer,draft).construction.beerStock,0);
 assert.deepEqual(projectedPickupConstruction(warehouse,draft).construction.warehouseInventory,['Lumber']);
 assert.deepEqual(projectedPickupConstruction(industry,draft).construction.industrialInventory,['Steel']);
 assert.equal(projectedPickupConstruction(contraband,draft).construction.contrabandStock,0);
 assert.equal(beer.beerStock,2);assert.equal(warehouse.warehouseInventory.length,2);assert.equal(industry.industrialInventory.length,2);assert.equal(contraband.contrabandStock,1);
});
