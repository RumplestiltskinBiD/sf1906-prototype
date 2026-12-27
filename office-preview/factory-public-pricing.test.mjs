import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=factory11';
import {initialBotGame,seeded} from './bot.mjs';
import {gameTileView,tileLayoutKind} from './physical-playtest-tile-adapter.js';
import {reviewedTileSlots} from './physical-tile-layouts.js';
function fixture(){const s=initialBotGame(seeded(5));s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;s.activationMainActionUsed=false;s.newsCurrentIds=['E01'];s.newsH02Incident=null;s.round=3;s.projectMarketRefreshedRound=3;s.players.forEach(p=>p.capital=30);s.constructions=[];s.nextConstructionId=4;s.procurementRemaining=0;return s}
const site=(id,playerId,projectId,plotSlot,extra={})=>({id,playerId,projectId,districtId:'soma',plotSlot,status:'complete',materialsDelivered:[...G.projectById(projectId).materials],warehouseInventory:[],startedRound:1,completedRound:1,...extra});
function plan(s,resource,n){return {playerId:0,haulerId:G.availableDeliveryHaulers(s)[0].id,source:{kind:'industry',id:'C1'},cargo:Array(n).fill(resource),route:['soma'],drops:[{kind:'warehouse',id:'C2',routeIndex:0,materials:Array(n).fill(resource)}]}}
for(const [id,resource,n,price,income] of [['brickworks','Masonry',2,1,2],['foundry','Steel',1,2,3]]){
 test(id+' public price regardless of owner, no commission, annual income and real stock settlement',()=>{
  for(const owner of [0,1]){
   const s=fixture(),base=G.roundIncome(s,owner);s.constructions=[site('C1',owner,id,1,{industrialInventory:Array(n).fill(resource)}),site('C2',0,'std_warehouse',2)];
   assert.equal(G.roundIncome(s,owner),base+income);assert.equal(G.projectById(id).income,income);assert.equal(G.industrialProductionCapacity(s,s.constructions[0]),n);
   const p=plan(s,resource,n),q=G.validateDeliveryPlan(s,p);assert.ok(q.ok,JSON.stringify(q));assert.equal(q.cost.materialCost,n*price);assert.equal(q.cost.total,n*price+1);
   const balances=s.players.map(x=>x.capital);assert.ok(G.executeDelivery(s,p).ok);assert.deepEqual(s.players.map((x,i)=>x.capital-balances[i]),[-(n*price+1),0,0]);assert.deepEqual(s.constructions[0].industrialInventory,[]);assert.deepEqual(s.constructions[1].warehouseInventory,Array(n).fill(resource));
   assert.equal(G.replenishIndustrialProduction(s)[0].added,n);assert.equal(G.replenishIndustrialProduction(s).length,0);
   const v=gameTileView(s,s.constructions[0]);assert.equal(v.catalog.materialPricing,'public');assert.equal(v.catalog.baseIncome,income);assert.equal(tileLayoutKind(id),'reviewed');assert.equal(reviewedTileSlots(v,50).length,n);
  }
 });
 test(id+' ordinary procurement still applies to every paid unit without commission',()=>{
  const s=fixture();s.procurementRemaining=2;s.constructions=[site('C1',1,id,1,{industrialInventory:Array(n).fill(resource)}),site('C2',0,'std_warehouse',2)];const p=plan(s,resource,n);
  const q=G.validateDeliveryPlan(s,p);assert.ok(q.ok,JSON.stringify(q));assert.equal(q.cost.materialGross,n*price);assert.equal(q.cost.materialCost,0);assert.equal(q.cost.procurementUsed,n);assert.equal(q.cost.total,1);
  assert.ok(G.executeDelivery(s,p).ok);assert.equal(s.players[0].capital,29);assert.equal(s.players[1].capital,30);assert.equal(s.procurementRemaining,2-n);
 });
}
