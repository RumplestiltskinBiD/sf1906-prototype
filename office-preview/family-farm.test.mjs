import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from './game-core.js?v=departments20';
import {initialBotGame,seeded,simulate,stepBot} from './bot.mjs';
import {projectedPickupConstruction} from './delivery-draft-preview.mjs';
import {gameTileView,tileLayoutKind} from './physical-playtest-tile-adapter.js';
import {reviewedTileSlots} from './physical-tile-layouts.js';
function fixture(){const s=initialBotGame(seeded(5));s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;s.activationMainActionUsed=false;s.newsCurrentIds=['E01'];s.round=3;s.projectMarketRefreshedRound=3;s.players.forEach(p=>p.capital=30);s.players[0].portfolio=[G.FARM_PROJECT_ID];s.constructions=[];s.nextConstructionId=1;s.procurementRemaining=0;return s;}
function site(id,p,projectId,districtId,plotSlot=1,extra={}){return {id,playerId:p,projectId,districtId,plotSlot,status:'complete',materialsDelivered:[...G.projectById(projectId).materials],warehouseInventory:[],startedRound:1,completedRound:1,...extra};}
function farmSale(s,n=2){return {playerId:0,haulerId:G.availableDeliveryHaulers(s)[0].id,source:{kind:'goods',id:'C1'},cargo:Array(n).fill(G.FARM_CARGO),route:['innersunset'],drops:[{kind:'goods-sale',id:'C2',routeIndex:0,materials:Array(n).fill(G.FARM_CARGO),goodsSourceIds:Array(n).fill('C1')}]};}
test('new farm uses normal project pool, exact approved parameters and construction limited to four west districts',()=>{
 const farm=G.projectById(G.FARM_PROJECT_ID);assert.deepEqual([farm.open,farm.income,farm.prestige,farm.risk.fire,farm.risk.earthquake],[3,2,1,1,0]);assert.deepEqual(farm.types,['Жилое','Промышленное']);assert.deepEqual(farm.materials,['Lumber','Lumber','Steel']);assert.equal(G.createProjectCardPool({rng:seeded(10)}).filter(c=>c.id===farm.id).length,G.PROJECT_COPIES);
 const s=fixture();for(const d of G.DISTRICTS.filter(d=>d.buildable)){s.players[0].workers[0].districtId=d.id;assert.ok(G.selectWorker(s,0,s.players[0].workers[0].id).ok);const e=G.constructionEligibility(s,0,farm.id,d.id);assert.equal(e.ok,G.FARM_DISTRICTS.includes(d.id),d.id+' '+JSON.stringify(e));}
 s.players[0].workers[0].districtId='innersunset';const baseline=G.roundIncome(s,0),vp=s.players[0].prestige;const start=G.beginConstruction(s,0,farm.id,'innersunset');assert.ok(start.ok);const c=start.construction;assert.deepEqual(G.pinkInventory(c),[]);c.materialsDelivered=[...farm.materials];assert.ok(G.completeConstruction(s,c).ok);assert.equal(G.roundIncome(s,0),baseline+2);assert.equal(s.players[0].prestige,vp+1);assert.deepEqual(G.pinkInventory(c),[G.FARM_CARGO,G.FARM_CARGO]);assert.deepEqual(s.players[0].office.cards.find(x=>x.id==='building:'+c.id).types,farm.types);
 const v=gameTileView(s,c);assert.equal(tileLayoutKind(farm.id),'reviewed');assert.equal(v.live.stock.length,2);assert.deepEqual(reviewedTileSlots(v,50).map(x=>[x.kind,x.resource]),[['stock',G.FARM_CARGO],['stock',G.FARM_CARGO]]);
});
test('third-party sale shares normal payout, source stock, buyer capacity and immutable preview',()=>{
 const s=fixture();s.constructions=[site('C1',1,G.FARM_PROJECT_ID,'innersunset',1,{farmStock:2}),site('C2',2,'pub','innersunset',2)];const plan=farmSale(s);const v=projectedPickupConstruction(s.constructions[0],plan);assert.equal(v.count,2);assert.equal(v.construction.farmStock,0);assert.equal(s.constructions[0].farmStock,2);
 const check=G.validateDeliveryPlan(s,plan);assert.ok(check.ok,JSON.stringify(check));assert.equal(check.cost.total,1);const balances=s.players.map(x=>x.capital);assert.ok(G.executeDelivery(s,plan).ok);assert.deepEqual(s.players.map((x,i)=>x.capital-balances[i]),[5,2,2]);assert.equal(s.constructions[0].farmStock,0);assert.equal(G.goodsBuyerRemaining(s,s.constructions[1]),0);assert.ok(s.log.some(x=>x.msg.includes('Фермерские товары')));assert.equal(G.deliverySourceInfo(s,0,{kind:'goods',id:'C1'}).inventory.length,0);
});
test('wrong product, fake origin, over-capacity and ordinary material warehouse prohibited without mutation',()=>{
 const s=fixture();s.constructions=[site('C1',1,G.FARM_PROJECT_ID,'innersunset',1,{farmStock:2}),site('C2',2,'pub','innersunset',2),site('C3',0,'warehouse','innersunset',3),site('C4',1,'brewery','innersunset',1,{beerStock:2})];
 const bad=[farmSale(s,3),farmSale(s),farmSale(s),farmSale(s)];bad[1].cargo=['Beer','Beer'];bad[1].drops[0].materials=['Beer','Beer'];bad[2].drops[0].goodsSourceIds=['C4','C4'];bad[3].drops=[{kind:'warehouse',id:'C3',routeIndex:0,materials:[G.FARM_CARGO,G.FARM_CARGO]}];
 for(const plan of bad){const before=JSON.stringify(s);assert.equal(G.executeDelivery(s,plan).ok,false);assert.equal(JSON.stringify(s),before);}
});
test('annual renewal replaces unsold stock with 2; no bread spoilage penalty; bot chooses actual profitable farm trade',()=>{
 const s=fixture();s.constructions=[site('C1',1,G.FARM_PROJECT_ID,'innersunset',1,{farmStock:2}),site('C2',2,'pub','innersunset',2)];const r=stepBot(s,{controlled:[0],rng:seeded(3),styles:{0:'economist'}});assert.ok(r.ok,JSON.stringify(r));assert.equal(r.method,'executeDelivery');assert.equal(s.constructions[0].farmStock,0);
 s.constructions[0].farmStock=1;s.developmentComplete=true;s.developmentSlotsUsed=[3,3,3];s.developmentPlayer=null;const before=s.players[1].breadIncomePenalty;const res=G.cleanupMarket(s,{rng:seeded(7)});assert.ok(res.ok,JSON.stringify(res));assert.equal(s.round,4);assert.equal(s.constructions[0].farmStock,2);assert.equal(s.players[1].breadIncomePenalty,before);assert.equal(G.goodsBuyerUsed(s,s.constructions[1]),0);
});
