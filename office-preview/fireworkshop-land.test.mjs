import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=departments20';
import {initialBotGame,seeded} from './bot.mjs';
import {gameTileView,tileLayoutKind} from './physical-playtest-tile-adapter.js';
import {changeDistrictRiskCounters} from './district-risk-state.js';
function fixture(){const s=initialBotGame(seeded(5));s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;s.activationMainActionUsed=false;s.newsCurrentIds=['E01'];s.newsH02Incident=null;s.round=3;s.projectMarketRefreshedRound=3;s.players.forEach(p=>p.capital=30);s.players[0].workers[0].districtId='soma';s.activeWorkerId=s.players[0].workers[0].id;s.constructions=[];s.nextConstructionId=4;s.procurementRemaining=0;return s}
function site(id,p,projectId,district='soma',plotSlot=1,extra={}){return {id,playerId:p,projectId,districtId:district,plotSlot,status:'complete',materialsDelivered:[...G.projectById(projectId).materials],warehouseInventory:[],startedRound:1,completedRound:1,...extra}}
test('workshop completion no longer changes land; same income, risk reduction, VP, slot and recipe',()=>{
 const p=G.projectById('fireworkshop');assert.deepEqual([p.open,p.income,p.prestige,p.risk.earthquake,p.risk.fire],[5,1,2,0,-1]);assert.deepEqual(p.materials,['Lumber','Masonry','Steel']);assert.equal(G.LAND_VALUE_COMPLETION_CHANGE.fireworkshop,undefined);assert.equal(G.LAND_VALUE_COMPLETION_CHANGE.firehouse,1);
 for(const land of [0,3,6]){
  const s=fixture();s.districts.soma.landValue=land;s.players[0].portfolio=[p.id];changeDistrictRiskCounters(s,'soma',{fire:2});const before=G.districtRisk(s,'soma').fire.raw,vp=s.players[0].prestige;
  const started=G.beginConstruction(s,0,p.id,'soma');assert.ok(started.ok,JSON.stringify(started));const c=started.construction;const v=gameTileView(s,c);assert.equal(v.catalog.landChange,0);assert.equal(tileLayoutKind(p.id),'provisional');assert.equal(s.districts.soma.landValue,land);
  c.materialsDelivered=[...p.materials];assert.ok(G.completeConstruction(s,c).ok);assert.equal(s.districts.soma.landValue,land);assert.equal(G.districtRisk(s,'soma').fire.raw,Math.max(0,before-1));assert.equal(G.buildingIncome(s,0),1);assert.equal(s.players[0].prestige,vp+2);
  assert.equal(G.completeConstruction(s,c).ok,false);const saved=JSON.parse(JSON.stringify(s));assert.equal(saved.districts.soma.landValue,land);assert.equal(gameTileView(saved,saved.constructions[0]).live.hasAction,false);
 }
});
test('existing workshop still discounts modernization for every owner with unchanged service radius, incomplete does not',()=>{
 const s=fixture(),neighbor=G.districtNeighbors('soma').find(x=>G.districtById(x).buildable);
 s.constructions=[site('FIRE',1,'firehouse'),site('W',2,'fireworkshop',neighbor,1),site('T',0,'factory','soma',2)];
 const range=G.firehouseInspectionDistricts(s,'FIRE');assert.ok(range.includes(neighbor));assert.equal(G.firehouseHasWorkshop(s,'FIRE'),true);
 s.constructions[1].status='under-construction';assert.equal(G.firehouseHasWorkshop(s,'FIRE'),false);assert.deepEqual(G.firehouseInspectionDistricts(s,'FIRE'),range);
 s.constructions[1].status='complete';const capital=s.players[0].capital;assert.ok(G.useFirehouseAction(s,0,'FIRE','upgrade','T').ok);assert.equal(s.players[0].capital,capital-1);assert.equal(s.constructions[2].fireSafetyModernized,true);
});
