import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js';
import {initialBotGame,seeded,planBotActivation,stepBot,quotePartnerFreight,futurePartnerValue} from './bot.mjs';
import {E614_ORDINALS} from './physical-playtest-e614-state.js';
function fixture(card='T02',capital=25){
 const s=initialBotGame(seeded(5));Object.assign(s,{phase:'development',view:'city',developmentPlayer:0,developmentComplete:false,activationMainActionUsed:false,round:6,developmentSlotsUsed:[2,0,0],newsCurrentIds:[],researchMarket:[],researchMarketRound:6,constructions:[]});
 s.players.forEach(p=>{p.capital=capital;p.portfolio=[];p.goals=[];p.workersLeft=3;p.workers.forEach(w=>{w.districtId=card==='T06'?'soma':'financial';w.used=false;w.jailed=false;});});
 s.activeWorkerId=s.players[0].workers[0].id;s.partnershipMarket.rows={ferry:card==='T02'||card==='T04'?[card]:[],rail:card==='T06'?[card]:[]};
 s.partnershipMarket.round=s.round;for(const n of G.LOGISTICS_NODES)s.logisticsSupply[n.id]=[];return s;
}
function site(id,type,d,owner=0,slot=0,status='complete',delivered=G.projectById(type).materials){return {id,projectId:type,districtId:d,playerId:owner,plotSlot:E614_ORDINALS[d][slot],status,materialsDelivered:[...delivered],completedRound:status==='complete'?1:null};}
function claim(s,id,mode='oneOff'){assert.ok(G.claimPartnerContract(s,0,id,mode).ok);}
function next(s){return stepBot(s,{controlled:[0],rng:seeded(10)});}
test('export with no visible steel, no money or already-spent delivery is not picked',()=>{
 for(const kind of ['empty','poor','spent']){
  const s=fixture('T02',kind==='poor'?0:25);if(kind!=='empty')s.logisticsSupply.broadway=['Steel','Steel'];if(kind==='spent')s.lastDeliveryKey=G.currentDeliveryKey(s,0);
  const before=JSON.stringify(s),p=planBotActivation(s,0);assert.notEqual(p.first.candidate?.method,'claimPartnerContract');assert.equal(JSON.stringify(s),before);
 }
});
test('profitable same-window export is claimed and executed, without invented steel or duplicate shipment',()=>{
 const s=fixture();s.logisticsSupply.broadway=['Steel','Steel'];
 const p=planBotActivation(s,0);assert.equal(p.first.candidate?.method,'claimPartnerContract');assert.equal(p.followTrip.kind,'partner');
 let r=next(s);if(r.method==='selectWorker')r=next(s);assert.equal(r.method,'claimPartnerContract');assert.ok(r.ok);
 r=next(s);assert.equal(r.method,'executeDelivery');assert.ok(r.ok);assert.equal(s.partnershipMarket.history.filter(e=>e.kind==='delivery'&&e.cardId==='T02').length,1);assert.deepEqual(s.logisticsSupply.broadway,[]);assert.equal(quotePartnerFreight(s,0,'T02'),null);
});
test('export can combine distinct real steel sources, but not factories',()=>{
 const s=fixture();s.logisticsSupply.broadway=['Steel'];s.logisticsSupply.pacificmail=['Steel'];claim(s,'T02');const p=quotePartnerFreight(s,0,'T02');assert.ok(p);assert.equal(p.plan.drops[0].materials.length,2);assert.equal(p.plan.pickups.length,1);assert.ok(G.validateDeliveryPlan(s,p.plan).ok);
 const a=fixture();a.constructions=[{...site('factory','foundry','soma'),industryStock:1}];claim(a,'T02');assert.equal(quotePartnerFreight(a,0,'T02'),null);
});
test('Wells cannot be claimed for a hypothetical portfolio project without a real delivery',()=>{
 const s=fixture('T06');s.players[0].portfolio=['distillery'];const p=planBotActivation(s,0);assert.notEqual(p.first.candidate?.method,'claimPartnerContract');
});
test('Wells accepts a real five-cube material+pink delivery, preserving provenance and consuming the contract once',()=>{
 const s=fixture('T06');s.constructions=[site('c','tenement','soma',0,0,'under-construction',[]),{...site('beer','brewery','soma',1,1),beerStock:2},site('buyer','pub','missionbay',0)];s.logisticsSupply.pacificmail=['Lumber','Lumber','Masonry'];
 claim(s,'T06');const q=quotePartnerFreight(s,0,'T06');assert.ok(q);assert.ok(q.peakLoad>3);assert.ok(q.plan.drops.some(d=>d.kind==='goods-sale'));assert.ok(q.plan.drops.some(d=>d.kind==='construction'));assert.equal(G.validateDeliveryPlan(s,{...q.plan,haulerId:'standard'}).ok,false);
 const r=G.executeDelivery(s,q.plan);assert.ok(r.ok,JSON.stringify(r));assert.equal(s.constructions[0].status,'complete');assert.equal(s.constructions[1].beerStock,0);assert.equal(s.partnershipMarket.history.find(h=>h.kind==='carriage').peakLoad,q.peakLoad);assert.equal(quotePartnerFreight(s,0,'T06'),null);
});

test('electrification contract is rejected if no profitable, supplied district exists',()=>{
 const s=fixture('T04');s.constructions=[site('a','cottages','soma',0,0),site('b','cottages','soma',1,1),site('c','cottages','soma',2,2)];
 assert.notEqual(planBotActivation(s,0).first.candidate?.method,'claimPartnerContract');
 s.logisticsSupply.pacificmail=['Lumber'];const p=planBotActivation(s,0);assert.equal(p.first.candidate?.method,'claimPartnerContract');assert.equal(p.followTrip.plan.drops[0].kind,'partner-grid');
});
test('later Wells quote requires another activation, legal project, visible stock and actual advantage, without mutating state',()=>{
 const s=fixture('T06');s.developmentSlotsUsed[0]=1;s.players[0].portfolio=['distillery'];s.logisticsSupply.southernpacific=['Lumber','Lumber','Masonry','Steel'];s.logisticsSupply.pacificmail=['Steel'];claim(s,'T06');
 const before=JSON.stringify(s);assert.ok(futurePartnerValue(s,0,'T06',null)>0);assert.equal(JSON.stringify(s),before);
 const t=structuredClone(s);t.developmentSlotsUsed[0]=2;assert.equal(futurePartnerValue(t,0,'T06',null),0);
 const empty=structuredClone(s);for(const n of G.LOGISTICS_NODES)empty.logisticsSupply[n.id]=[];assert.equal(futurePartnerValue(empty,0,'T06',null),0);
});
test('Oakland Land bot values actual next completion, including capped and cancelling land changes',()=>{
 const s=fixture('T07');s.partnershipMarket.rows.ferry=['T07'];
 s.constructions=[site('c','std_clinic','soma',0,0,'under-construction',['Lumber','Masonry'])];s.logisticsSupply.southernpacific=['Steel'];
 s.districts.soma.landValue=2;
 assert.equal(G.partnerContractPreview(s,0,'T07','oneOff').ok,true);claim(s,'T07');
 assert.equal(G.partnerLandCompletionPreview(s,0,'soma',1).money,6);
 assert.equal(G.partnerLandCompletionPreview(s,0,'soma',-1).money,0);
 G.setLandValue(s,'soma',6);assert.equal(G.partnerLandCompletionPreview(s,0,'soma',1).money,0);
 G.setLandValue(s,'soma',2);
 const p=planBotActivation(s,0);assert.ok(p.first.kind==='delivery'||p.followTrip);
 let r=next(s);if(r.method==='selectWorker')r=next(s);assert.equal(r.method,'executeDelivery');assert.ok(r.ok);
 assert.equal(s.partnershipMarket.history.find(h=>h.kind==='land-completion')?.money,6);
});
test('Raven Line bot selects port without police and executes real private contraband delivery',()=>{
 const s=fixture('T08');s.partnershipMarket.rows.ferry=['T08'];
 s.constructions=[site('guard','std_police','soma',1),site('buyer','gambling_club','northbeach',0)];
 assert.equal(G.claimPartnerContract(s,0,'T08','oneOff',{portId:'broadway'}).ok,true);
 const decision=planBotActivation(s,0);assert.ok(decision.first.kind==='delivery'||decision.followTrip);
 let r=next(s);if(r.method==='selectWorker')r=next(s);assert.equal(r.method,'executeDelivery');assert.ok(r.ok);
 assert.equal(G.ravenCargo(s,0).stock,1);assert.equal(G.suspicionLevel(s,0),1);
});
test('Raven Line bot chooses a legal port for annual arrival without spending a worker',()=>{
 const s=fixture('T08');s.partnershipMarket.permanentByPlayer[0]='T08';s.constructions=[site('guard','std_police','soma',1),site('buyer','gambling_club','northbeach',0)];
 const workers=s.players[0].workersLeft;
 const result=next(s);assert.equal(result.method,'useRavenArrival');assert.equal(result.ok,true);
 assert.equal(G.ravenCargo(s,0).portId,'broadway');assert.equal(s.players[0].workersLeft,workers);
});
test('Raven Line bot evaluates a viable real contract, and rejects one-off without a buyer or remaining shipment',()=>{
 const s=fixture('T08');s.partnershipMarket.rows.ferry=['T08'];
 assert.notEqual(planBotActivation(s,0).first.candidate?.method,'claimPartnerContract');
 s.constructions=[site('buyer','gambling_club','northbeach',0)];
 const spent=structuredClone(s);spent.lastDeliveryKey=G.currentDeliveryKey(spent,0);assert.notEqual(planBotActivation(spent,0).first.candidate?.method,'claimPartnerContract');
 const p=planBotActivation(s,0);assert.equal(p.first.candidate?.method,'claimPartnerContract');assert.equal(p.first.candidate?.args[1],'T08');assert.deepEqual(p.first.candidate?.args[3],{portId:'broadway'});
 let r=next(s);if(r.method==='selectWorker')r=next(s);
 assert.equal(r.method,'claimPartnerContract');assert.ok(r.ok);assert.ok(G.ravenCargo(s,0)?.stock);
});
test('Basin Rail bot resolves annual order for non-first player, consolidates actual recipe materials without new stock',()=>{
 const s=fixture('T09');s.round=2;s.partnershipMarket.round=2;s.partnershipMarket.permanentByPlayer[0]='T09';s.partnershipMarket.newPermanentRound[0]=1;
 s.developmentPlayer=1;s.developmentSlotsUsed=[0,0,0];s.constructions=[site('c','std_clinic','missionbay',0,0,'under-construction',[])];
 s.logisticsSupply.chinabasin=['Lumber','Masonry','Lumber'];s.logisticsSupply.pacificmail=['Steel'];s.logisticsSupply.southernpacific=[];s.logisticsSupply.unioniron=[];
 const before=s.players[0].capital;const result=next(s);
 assert.equal(result.method,'useBasinExchange');assert.ok(result.ok);assert.equal(result.playerId,0);assert.equal(s.players[0].capital,before-1);
 assert.deepEqual([...s.logisticsSupply.chinabasin].sort(),['Lumber','Masonry','Steel']);
 assert.equal(G.currentBasinExchange(s),null);assert.equal(s.developmentPlayer,1);
});
test('Chicago Ice bot selects the empty own producer for a real subsequent sale',()=>{
 const s=fixture('T10');s.partnershipMarket.rows.rail=['T10'];s.players[0].workers.forEach(w=>w.districtId='soma');
 s.constructions=[{...site('mine','brewery','soma',0,0),beerStock:0},{...site('rival','brewery','soma',1,1),beerStock:0},site('buyer','pub','soma',1,2)];
 const a=planBotActivation(s,0);assert.equal(a.first.candidate?.method,'claimPartnerContract');assert.equal(a.first.candidate.args[1],'T10');assert.equal(a.first.candidate.args[2],'oneOff');assert.equal(a.first.candidate.args[3].producerId,'mine');
 let r=next(s);if(r.method==='selectWorker')r=next(s);assert.equal(r.method,'claimPartnerContract');assert.ok(r.ok);
 r=next(s);assert.equal(r.method,'executeDelivery');assert.ok(r.ok);assert.equal(s.constructions[0].beerStock,0);assert.equal(s.players[0].capital,31);
});

test('Northern Supply bot quotes and actually delivers complete mixed cargo with correct producer',()=>{
 const s=fixture('T11');s.partnershipMarket.rows.ferry=['T11'];s.logisticsSupply.pacificmail=['Lumber','Steel'];
 s.constructions=[{...site('P','brewery','soma',1),beerStock:2}];
 const p=planBotActivation(s,0);assert.equal(p.first.candidate?.method,'claimPartnerContract');assert.equal(p.followTrip.plan.drops[0].kind,'partner-northern');
 let r=next(s);if(r.method==='selectWorker')r=next(s);assert.equal(r.method,'claimPartnerContract');assert.ok(r.ok);
 r=next(s);assert.equal(r.method,'executeDelivery');assert.ok(r.ok);
 assert.equal(s.constructions[0].beerStock,1);assert.equal(s.partnershipMarket.history.filter(h=>h.kind==='delivery'&&h.cardId==='T11').length,1);
});

test('French Relief Fund bot makes a real annual donation at reachable medicine instead of storing spare cash',()=>{
 const s=fixture('T12');s.partnershipMarket.permanentByPlayer[0]='T12';s.partnershipMarket.reliefFund={0:3};s.constructions=[site('MED','std_clinic','financial')];
 const plan=planBotActivation(s,0);assert.equal(plan.first.candidate?.method,'donateReliefFund');assert.equal(plan.first.candidate.args[2],3);
 let result=next(s);if(result.method==='selectWorker')result=next(s);assert.equal(result.method,'donateReliefFund');assert.ok(result.ok);
 assert.equal(s.players[0].capital,22);assert.equal(G.reliefFundBalance(s,0),6);assert.equal(s.activationMainActionUsed,true);
});
test('French Relief Fund bot can claim one-off at rail terminal and pays correct amount',()=>{
 const s=fixture('T12');s.partnershipMarket.rows.rail=['T12'];s.players[0].workers.forEach(w=>w.districtId='soma');s.constructions=[site('MED','std_clinic','soma')];
 const plan=planBotActivation(s,0);assert.equal(plan.first.candidate?.method,'claimPartnerContract');assert.equal(plan.first.candidate.args[2],'oneOff');
 let result=next(s);if(result.method==='selectWorker')result=next(s);assert.equal(result.method,'claimPartnerContract');assert.ok(result.ok);
 assert.equal(s.players[0].capital,22);assert.equal(s.partnershipMarket.history.find(h=>h.kind==='fund-donation').vp,3);
});

test('Arctic Club bot pays only when an affordable research add-on improves influence',()=>{
 const s=fixture('T13');s.round=3;s.partnershipMarket.permanentByPlayer[0]='T13';s.players.forEach((p,i)=>p.influence=[1,3,6][i]);Object.assign(s.research.R01,{status:'held',holderId:0,acquiredRound:3});
 let r=next(s);assert.equal(r.method,'fundResearch');assert.ok(r.ok);assert.equal(r.expedition?.cost,1);assert.equal(s.players[0].capital,21);assert.equal(s.players[0].influence,4);
 const late=fixture('T13');late.partnershipMarket.permanentByPlayer[0]='T13';Object.assign(late.research.R01,{status:'held',holderId:0,acquiredRound:6});r=next(late);assert.equal(r.method,'fundResearch');assert.ok(r.ok);assert.equal(r.expedition,null);assert.equal(late.players[0].capital,22);
});
