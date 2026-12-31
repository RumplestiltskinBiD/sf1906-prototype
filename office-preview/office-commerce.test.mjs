import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js';
import {OFFICE_DEPARTMENTS,ensureOffice,grantOfficeCard,assignOfficeCard,officeLevel} from './office-state.mjs';
import {officeInvestor,officeActionAvailable} from './office-actions.mjs';
import {initialBotGame,seeded,planBotActivation} from './bot.mjs';
function fixture(level=3){
 const s=initialBotGame(seeded(5));Object.assign(s,{phase:'development',view:'city',developmentPlayer:0,developmentComplete:false,activationMainActionUsed:false,developmentSlotsUsed:[0,0,0],newsCurrentIds:[],newsF04Notices:null,newsH01Incident:null,newsH02Incident:null,newsC01Incident:null,newsF02Incident:null,newsF03Incident:null});
 s.players.forEach(p=>{p.capital=50;p.workersLeft=3;p.workers.forEach(w=>{w.districtId='financial';w.used=false;w.jailed=false});});s.activeWorkerId=s.players[0].workers[0].id;
 s.partnershipMarket.rows={ferry:['T01','T02'],rail:['T03','T06']};s.constructions=[];
 for(const [i,t] of OFFICE_DEPARTMENTS.find(d=>d.id==='commerce').tiers.slice(0,level).entries())for(const [j,type] of t.needs.entries()){
  const id=`com:${i}:${j}`;assert.ok(grantOfficeCard(s,0,{id,name:id,types:[type]}));assert.ok(assignOfficeCard(s,0,'commerce',i,j,id).ok);
 }
 return s;
}
function con(s,id,projectId,districtId='soma',playerId=1,extra={}){const c={id,projectId,playerId,districtId,status:'complete',materialsDelivered:[...G.projectById(projectId).materials],startedRound:1,completedRound:1,...extra};s.constructions.push(c);return c;}
function bread(s){return con(s,'Bread',G.BREAD_FACTORY_ID,'soma',1,{breadStock:4,breadProductionQuantity:4});}
function buyer(s,id='buyer',remaining=0){const c=con(s,id,'pub','soma',2);c.goodsIntakeRound=s.round;c.goodsIntakeCount=G.goodsBuyerCapacity(c.projectId)-remaining;return c;}
function plan(s,level,kind,id,n=2){return {playerId:0,commerceLevel:level,source:{kind:'goods',id:'Bread'},haulerId:'standard',cargo:Array(n).fill(G.BREAD_CARGO),route:['soma'],drops:[{kind,id,routeIndex:0,materials:Array(n).fill(G.BREAD_CARGO),goodsSourceIds:Array(n).fill('Bread')}]};}
const workerState=s=>JSON.stringify([s.players[0].workers,s.players[0].workersLeft,s.activeWorkerId,s.activationMainActionUsed]);
function unchanged(s,fn){const before=JSON.stringify(s);assert.equal(fn().ok,false);assert.equal(JSON.stringify(s),before);}
test('additive commerce migration and 1/3/6 experience, no other slots changed',()=>{
 const s=fixture(0),o=ensureOffice(s,0);delete o.assignments.commerce;const before=JSON.stringify(o.assignments.finance);assert.deepEqual(ensureOffice(s,0).assignments.commerce,[[null],[null,null],[null,null,null]]);assert.equal(JSON.stringify(o.assignments.finance),before);assert.equal(officeLevel(fixture(),0,'commerce'),3);
});
test('I sells two genuine goods beyond one full buyer, ordinary charges and all normal payments; uses leader and normal delivery',()=>{
 const s=fixture(1),source=bread(s),b=buyer(s),t=plan(s,1,'goods-sale',b.id),w=workerState(s),before=s.players.map(p=>p.capital),cost=G.deliveryPlanCost(s,t).total;
 unchanged(s,()=>G.executeDelivery(s,{...t,commerceLevel:0}));assert.equal(officeActionAvailable(s,0,'commerce',1),true);
 assert.ok(G.executeDelivery(s,t).ok);assert.equal(source.breadStock,2);assert.equal(G.goodsBuyerRemaining(s,b),0);assert.equal(b.goodsIntakeCount,G.goodsBuyerCapacity(b.projectId));assert.deepEqual(s.players.map(p=>p.capital),[before[0]+6-cost,before[1]+2,before[2]+2]);assert.equal(workerState(s),w);assert.equal(s.lastDeliveryKey,G.currentDeliveryKey(s,0));assert.equal(s.players[0].office.leaderUsedRound,s.round);unchanged(s,()=>G.executeDelivery(s,t));assert.equal(officeActionAvailable(s,0,'commerce',1),false);
});
test('I cannot exceed +2, split excess across two buyers, stack with dispatch, fake source or use without actual excess',()=>{
 const s=fixture(),a=bread(s),b=buyer(s),c=buyer(s,'buyer2');let t=plan(s,1,'goods-sale',b.id,3);unchanged(s,()=>G.executeDelivery(s,t));
 t=plan(s,1,'goods-sale',b.id);t.drops[0].materials.pop();t.drops[0].goodsSourceIds.pop();t.drops.push({...t.drops[0],id:c.id});unchanged(s,()=>G.executeDelivery(s,t));
 t=plan(s,1,'goods-sale',b.id);unchanged(s,()=>G.executeDelivery(s,{...t,officeDelivery:true}));t.drops[0].goodsSourceIds[0]='fake';unchanged(s,()=>G.executeDelivery(s,t));
 b.goodsIntakeCount=0;unchanged(s,()=>G.executeDelivery(s,plan(s,1,'goods-sale',b.id,1)));
 s.players[0].office.leaderUsedRound=s.round;unchanged(s,()=>G.executeDelivery(s,plan(s,1,'goods-sale',c.id)));
});
test('II leader claims normal contract, occupies terminal, no worker/main action, persists and competing player cannot use it',()=>{
 const s=fixture(2),w=workerState(s);s.players[0].workers.forEach(w=>w.districtId='sunset');const moved=workerState(s);s.activeWorkerId=null;
 assert.ok(G.officePartnerContractPreview(s,0,'T03','oneOff').ok);const before=s.players[0].capital;assert.ok(G.officeClaimPartnerContract(s,0,'T03','oneOff').ok);assert.equal(s.players[0].capital,before+8);assert.equal(s.activationMainActionUsed,false);assert.equal(s.players[0].workersLeft,3);assert.equal(s.activeWorkerId,null);assert.ok(s.players[0].workers.every(w=>!w.used&&w.districtId==='sunset'));assert.deepEqual(G.partnerOccupied(s,'rail'),{playerId:0,workerId:null,leader:true});
 const clone=JSON.parse(JSON.stringify(s));assert.deepEqual(G.partnerOccupied(clone,'rail'),G.partnerOccupied(s,'rail'));unchanged(s,()=>G.officeClaimPartnerContract(s,0,'T01','oneOff'));s.developmentPlayer=1;s.activeWorkerId=s.players[1].workers[0].id;s.players[1].workers[0].districtId='soma';assert.equal(G.partnerContractPreview(s,1,'T06','oneOff').reason,'terminal-used');
});
test('II preserves permanent requirements, same-year limit and genuine experience; locked or occupied cannot act',()=>{
 const s=fixture(2),w=workerState(s);unchanged(s,()=>G.officeClaimPartnerContract(s,0,'T02','permanent'));con(s,'industry','foundry','soma',0);assert.ok(G.officeClaimPartnerContract(s,0,'T02','permanent').ok);assert.equal(G.permanentPartner(s,0).id,'T02');assert.equal(s.partnershipMarket.gasHouseCove,true);assert.ok(s.players[0].office.cards.some(c=>c.id==='partner:T02'));assert.equal(workerState(s),w);
 const t=fixture(1);unchanged(t,()=>G.officeClaimPartnerContract(t,0,'T03','oneOff'));
});
test('III exports pink goods without domestic buyer, full three award exactly one VP; partial no VP',()=>{
 for(const count of [1,2,3]){const s=fixture(),source=bread(s),t=plan(s,3,'commerce-export','commerce-export:pacificmail',count),before=s.players.map(p=>p.capital),vp=s.players[0].prestige,cost=G.deliveryPlanCost(s,t).total;assert.ok(G.executeDelivery(s,t).ok);assert.deepEqual(s.players.map(p=>p.capital),[before[0]+count*3-cost,before[1]+count,before[2]]);assert.equal(s.players[0].prestige,vp+Number(count===3));assert.equal(source.breadStock,4-count);assert.equal(s.players[0].office.leaderUsedRound,s.round);unchanged(s,()=>G.executeDelivery(s,t));}
});
test('III validates single sea port / source and cap, including several producers; not rail, no illegal/material, not a second Delivery',()=>{
 const s=fixture(),a=bread(s),b=con(s,'Fish','fishery','soma',2,{fishStock:2}),t=plan(s,3,'commerce-export','commerce-export:pacificmail');t.pickups=[{source:{kind:'goods',id:'Fish'},cargo:[G.FISH_CARGO],routeIndex:0}];t.drops[0].materials.push(G.FISH_CARGO);t.drops[0].goodsSourceIds.push('Fish');
 const fake=structuredClone(t);fake.drops[0].id='commerce-export:southernpacific';unchanged(s,()=>G.executeDelivery(s,fake));unchanged(s,()=>G.executeDelivery(s,{...t,commerceLevel:0}));const four=plan(s,3,'commerce-export','commerce-export:pacificmail',4);unchanged(s,()=>G.executeDelivery(s,four));
 const fakeSrc=structuredClone(t);fakeSrc.drops[0].goodsSourceIds[2]='Bread';unchanged(s,()=>G.executeDelivery(s,fakeSrc));s.lastDeliveryKey=G.currentDeliveryKey(s,0);unchanged(s,()=>G.executeDelivery(s,t));s.lastDeliveryKey=null;assert.ok(G.executeDelivery(s,t).ok);assert.equal(a.breadStock,2);assert.equal(b.fishStock,1);assert.equal(s.players[2].capital,51);
});
test('bot compares actual export with ordinary freight and can use full three for VP',()=>{
 const s=fixture();bread(s);s.players[0].portfolio=[];s.activationMainActionUsed=true;
 // No open partner terminals: only genuine export can yield cash.
 s.partnershipMarket.usedTerminals={ferry:{playerId:1,workerId:'x'},rail:{playerId:2,workerId:'y'}};
 const r=planBotActivation(s,0);assert.equal(r.first.kind,'delivery');assert.equal(r.first.trip.plan.commerceLevel,3);assert.ok(G.validateDeliveryPlan(s,r.first.trip.plan).ok);assert.equal(r.first.trip.plan.drops[0].materials.length,3);
});
test('bot uses commerce I for actual additional demand, not when already able to sell normally',()=>{
 const s=fixture(1);bread(s);buyer(s);s.activationMainActionUsed=true;
 const r=planBotActivation(s,0);assert.equal(r.first.kind,'delivery');assert.equal(r.first.trip.plan.commerceLevel,1);assert.ok(G.validateDeliveryPlan(s,r.first.trip.plan).ok);
});
test('bot can claim T03 with leader even after own representative has acted; no phantom contract',()=>{
 const s=fixture(2);s.activationMainActionUsed=true;s.players[0].portfolio=[];s.partnershipMarket.rows={ferry:[],rail:['T03']};
 const r=planBotActivation(s,0);assert.equal(r.first.kind,'leader');assert.equal(r.first.method,'officeClaimPartnerContract');assert.ok(G.officePartnerContractPreview(s,...r.first.args).ok);
});
test('closed maritime port excluded, and new year restores independent leader/terminal use',()=>{
 const s=fixture();bread(s);s.newsCurrentIds=['F03'];s.newsF03Incident={round:s.round,portId:'pacificmail'};assert.equal(G.commerceExportTargets(s,0).some(t=>t.id==='commerce-export:pacificmail'),false);unchanged(s,()=>G.executeDelivery(s,plan(s,3,'commerce-export','commerce-export:pacificmail',3)));
 s.newsCurrentIds=[];s.newsF03Incident=null;assert.ok(G.officeClaimPartnerContract(s,0,'T06','oneOff').ok);s.round++;s.developmentSlotsUsed=[0,0,0];assert.ok(G.commerceDeliveryReady(s,0,3));assert.ok(G.commerceExportTargets(s,0).some(t=>t.id==='commerce-export:pacificmail'));
});
