import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=activation33';
import {initialBotGame,seeded,freightRoute} from './bot.mjs';
import {gameTileView,tileLayoutKind} from './physical-playtest-tile-adapter.js';
import {reviewedTileSlots} from './physical-tile-layouts.js';
function fixture(){const s=initialBotGame(seeded(5));s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;s.activationMainActionUsed=false;s.newsCurrentIds=['E01'];s.newsH02Incident=null;s.round=3;s.projectMarketRefreshedRound=3;s.players.forEach(p=>p.capital=30);s.players[0].portfolio=[G.LIVERY_STABLE_ID];s.constructions=[];s.nextConstructionId=1;s.procurementRemaining=0;return s}
function site(id,p,projectId,districtId,plotSlot=1,extra={}){return {id,playerId:p,projectId,districtId,plotSlot,status:'complete',materialsDelivered:[...G.projectById(projectId).materials],warehouseInventory:[],startedRound:1,completedRound:1,...extra}}
function trade(s){return {playerId:0,haulerId:G.availableDeliveryHaulers(s)[0].id,source:{kind:'goods',id:'C1'},cargo:[G.FARM_CARGO,G.FARM_CARGO],route:['outerrichmond','innerrichmond','western'],drops:[{kind:'goods-sale',id:'C2',routeIndex:2,materials:[G.FARM_CARGO,G.FARM_CARGO],goodsSourceIds:['C1','C1']}]}}
test('stable catalog, exact recipe, two project cards, valid western districts, completion income and one VP',()=>{
 const p=G.projectById(G.LIVERY_STABLE_ID);assert.deepEqual([p.open,p.income,p.prestige,p.risk.fire,p.risk.earthquake],[4,2,1,1,0]);assert.deepEqual(p.types,['Промышленное','Торговое']);assert.deepEqual(p.materials,['Lumber','Lumber','Steel']);assert.equal(G.createProjectCardPool({rng:seeded(10)}).filter(c=>c.id===p.id).length,G.PROJECT_COPIES);
 const s=fixture();for(const d of G.DISTRICTS.filter(d=>d.buildable)){s.players[0].workers[0].districtId=d.id;assert.ok(G.selectWorker(s,0,s.players[0].workers[0].id).ok);const e=G.constructionEligibility(s,0,p.id,d.id);assert.equal(e.ok,G.FARM_DISTRICTS.includes(d.id),d.id+' '+JSON.stringify(e))}
 s.players[0].workers[0].districtId='innerrichmond';const income=G.roundIncome(s,0),vp=s.players[0].prestige;const start=G.beginConstruction(s,0,p.id,'innerrichmond');assert.ok(start.ok);const c=start.construction;
 assert.equal(G.freightRoadEdgeCost(s,'western','innerrichmond'),1);c.materialsDelivered=[...p.materials];assert.ok(G.completeConstruction(s,c).ok);assert.equal(G.roundIncome(s,0),income+2);assert.equal(s.players[0].prestige,vp+1);assert.equal(G.freightRoadEdgeCost(s,'western','innerrichmond'),0);assert.deepEqual(s.players[0].office.cards.find(x=>x.id==='building:'+c.id).types,p.types);
 const v=gameTileView(s,c);assert.equal(tileLayoutKind(p.id),'reviewed');assert.equal(reviewedTileSlots(v,50).length,0);
});
test('public freight crossing applies in both directions, no stacking, not to civic tariff, H02 base and zero edges',()=>{
 const s=fixture(),route=['western','innerrichmond','outerrichmond'];assert.ok(G.deliveryNeighbors(route[0]).includes(route[1]));assert.ok(G.deliveryNeighbors(route[1]).includes(route[2]));assert.equal(G.freightRouteCost(s,route),2);
 s.constructions=[site('C1',2,G.LIVERY_STABLE_ID,'innerrichmond')];assert.equal(G.freightRouteCost(s,route),0);assert.equal(G.freightRouteCost(s,[...route].reverse()),0);assert.equal(G.freightRouteCost(s,['western','innerrichmond']),0);assert.equal(G.freightRouteCost(s,['civic','western']),1);assert.equal(G.paidRoadEdgeCost(s),1);
 s.constructions.push(site('C2',1,G.LIVERY_STABLE_ID,'outerrichmond'));assert.equal(G.freightRouteCost(s,route),0);
 s.newsH02Incident={districtId:G.H02_ORIGIN_DISTRICTS[0],startRound:3,resolvedRound:null};assert.equal(G.paidRoadEdgeCost(s),2);assert.equal(G.freightRouteCost(s,route),0);assert.equal(G.freightRouteCost(s,['civic','western']),2);
 s.constructions[0].status='abandoned';assert.equal(G.freightRouteCost(s,route),2);s.constructions[1].status='under-construction';assert.equal(G.freightRouteCost(s,route),4);
});
test('matched actual rival and owner delivery, quote and settlement, no payment to stable owner',()=>{
 for(const owner of [0,2]){const s=fixture();s.constructions=[site('C1',1,G.FARM_PROJECT_ID,'outerrichmond',2,{farmStock:2}),site('C2',1,'pub','western',1)];const plan=trade(s);
 const before=G.validateDeliveryPlan(s,plan);assert.ok(before.ok,JSON.stringify(before));assert.equal(before.cost.routeCost,2);assert.equal(before.cost.total,3);
 s.constructions.push(site('C3',owner,G.LIVERY_STABLE_ID,'innerrichmond'));const check=G.validateDeliveryPlan(s,plan);assert.ok(check.ok,JSON.stringify(check));assert.equal(check.cost.routeCost,0);assert.equal(check.cost.total,1);
 for(const key of ['materialCost','haulerCost','loadingCost','stolenLotCost','marineSurcharge'])assert.equal(check.cost[key],before.cost[key]);
 const cash=s.players.map(p=>p.capital);assert.ok(G.executeDelivery(s,plan).ok);assert.deepEqual(s.players.map((p,i)=>p.capital-cash[i]),[5,4,0]);assert.equal(s.constructions[0].farmStock,0);
 }
});
test('minimum-cost bot routes exploit public stable and keep actual transport adjacency',()=>{
 const s=fixture();const before=freightRoute(s,'soma','outerrichmond');assert.equal(G.freightRouteCost(s,before),4);s.constructions=[site('C1',2,G.LIVERY_STABLE_ID,'innerrichmond')];const after=freightRoute(s,'soma','outerrichmond');assert.equal(G.freightRouteCost(s,after),2);assert.equal(G.freightRouteCost(s,freightRoute(s,'soma','innersunset')),2);
 assert.ok(after.every((d,i)=>i===0||G.deliveryNeighbors(after[i-1]).includes(d)));assert.equal(new Set(after).size,after.length);
});
