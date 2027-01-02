import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js';
import {initialBotGame,seeded,stepBot} from './bot.mjs';
import {settleCatastropheFinale} from './catastrophe-finale.mjs';
import {E614_ORDINALS} from './physical-playtest-e614-state.js';
const site=(id,projectId,districtId,playerId,slot,extra={})=>({id,projectId,districtId,playerId,plotSlot:E614_ORDINALS[districtId][slot],status:'complete',materialsDelivered:[...G.projectById(projectId).materials],warehouseInventory:[],startedRound:1,completedRound:6,...extra});
function fixture(){
 const s=initialBotGame(seeded(5));
 Object.assign(s,{phase:'development',view:'city',round:6,developmentPlayer:0,developmentComplete:true,developmentSlotsUsed:[3,3,3],pressCampaignQueuedRound:6,pendingPressCampaigns:[],newsCurrentIds:['E01'],newsLastResolvedRound:6,projectMarketRefreshedRound:6,uiNewsAnnouncementRound:6});
 s.players.forEach(p=>{p.capital=20;p.prestige=10;p.goals=[];p.suspicion=0;p.workers.forEach(w=>{w.used=true;w.jailed=false});});
 for(const d of Object.values(s.districts)){d.earthquakeRisk=0;d.fireRisk=0;}s.districts.mission.earthquakeRisk=3;
 s.constructions=[
  site('B','steam_bakery','outerrichmond',0,0,{breadProductionRound:6,breadProductionQuantity:2,breadStock:2}),
  site('L','steam_bakery','mission',1,0,{breadProductionRound:6,breadProductionQuantity:4,breadStock:4}),
  site('F','fishery','outerrichmond',0,1,{fishStock:0,contrabandStock:0}),
  site('I','brickworks','outerrichmond',0,2,{industrialInventory:['Masonry']}),
  site('W','warehouse','outerrichmond',0,3,{warehouseInventory:['Steel']}),
  site('UN','brewery','mission',1,1,{status:'under-construction',materialsDelivered:[],beerStock:0})
 ];
 return s;
}
test('first spoilage then refill owned producers; final bread choice gates quake and no new income or neutral stock',()=>{
 let s=fixture(),supply=structuredClone(s.logisticsSupply),cash=s.players.map(p=>p.capital);
 const r=G.cleanupMarket(s);assert.equal(r.finalProduction,true);assert.equal(s.finished,false);
 assert.equal(settleCatastropheFinale(s),null);
 assert.deepEqual(s.players.map(p=>p.breadIncomePenalty),[2,4,0]);
 assert.deepEqual(s.players.map(p=>p.capital),cash);
 assert.deepEqual(s.logisticsSupply,supply);
 assert.equal(s.constructions[0].breadStock,0);
 assert.equal(s.constructions[2].fishStock,2);assert.equal(s.constructions[2].contrabandStock,1);
 assert.deepEqual(s.constructions[3].industrialInventory,['Masonry','Masonry']);assert.deepEqual(s.constructions[4].warehouseInventory,['Steel']);assert.equal(s.constructions[5].beerStock,0);
 assert.equal(G.cleanupMarket(s).reason,'bread-production-choice');
 assert.equal(G.chooseBreadProduction(s,'L',4).ok,false);
 assert.equal(G.chooseBreadProduction(s,'B',4).ok,true);assert.equal(s.constructions[0].breadProductionRound,7);
 assert.equal(settleCatastropheFinale(s),null);
 s=JSON.parse(JSON.stringify(s));const bot=stepBot(s,{controlled:[1]});assert.equal(bot.method,'chooseBreadProduction');assert.equal(bot.quantity,4);assert.equal(s.finished,true);assert.equal(s.round,6);
 const f=settleCatastropheFinale(s);assert.equal(f.entries.find(e=>e.constructionId==='B').stockVp,4);assert.equal(f.entries.find(e=>e.constructionId==='L').stockVp,0);
 assert.equal(f.entries.find(e=>e.constructionId==='F').stockVp,2,'no cyan VP');assert.equal(f.entries.find(e=>e.constructionId==='I').stockVp,2);
 assert.equal(f.entries.find(e=>e.constructionId==='W').stockVp,1);
 assert.equal(G.chooseBreadProduction(s,'B',4).ok,false);const after=JSON.stringify(s);assert.deepEqual(settleCatastropheFinale(s),f);assert.equal(JSON.stringify(s),after);
});
test('without bread final production runs once, no extra year',()=>{
 const s=fixture();s.constructions=s.constructions.filter(c=>c.projectId!=='steam_bakery');
 assert.equal(G.cleanupMarket(s).finished,true);assert.equal(s.round,6);assert.equal(s.constructions[0].fishStock,2);assert.equal(G.cleanupMarket(s).ok,false);
});

test('French Relief Fund converts donations once at game end even if medical facility is lost',()=>{
 const s=fixture();s.constructions=s.constructions.filter(c=>c.projectId!=='steam_bakery');
 s.constructions.push(site('MED','std_clinic','mission',0,0));s.partnershipMarket.permanentByPlayer[0]='T12';s.partnershipMarket.reliefFund={0:7};
 assert.equal(G.cleanupMarket(s).finished,true);assert.equal(s.players[0].prestige,17);assert.equal(G.reliefFundBalance(s,0),0);
 const f=settleCatastropheFinale(s);assert.equal(f.players[0].phaseOneVP,17);
 assert.equal(s.partnershipMarket.history.filter(h=>h.kind==='fund-score').length,1);const after=JSON.stringify(s);
 assert.deepEqual(settleCatastropheFinale(s),f);assert.equal(JSON.stringify(s),after);
});
