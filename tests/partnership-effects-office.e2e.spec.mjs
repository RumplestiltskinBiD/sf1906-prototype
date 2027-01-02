import {test,expect} from '@playwright/test';
import {initialBotGame,seeded} from '../office-preview/bot.mjs';
import {projectById} from '../office-preview/game-core.js';
import {OFFICE_DEPARTMENTS,grantOfficeCard,assignOfficeCard} from '../office-preview/office-state.mjs';
import {E614_ORDINALS} from '../office-preview/physical-playtest-e614-state.js';
const KEY='sf1906_office_preview_v1';
if(process.env.SF_CHROMIUM)test.use({launchOptions:{executablePath:process.env.SF_CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--single-process','--no-zygote']}});
function game(route='ferry'){
 const s=initialBotGame(seeded(5));
 Object.assign(s,{phase:'development',view:'city',developmentPlayer:0,developmentComplete:false,activationMainActionUsed:false,developmentSlotsUsed:[0,0,0],newsCurrentIds:['E01'],uiNewsAnnouncementRound:1,newsE01Contracts:null});
 s.players.forEach(p=>{p.capital=50;p.workersLeft=3;p.workers.forEach(w=>{w.districtId=route==='ferry'?'financial':'soma';w.used=false;w.jailed=false});});
 s.activeWorkerId=s.players[0].workers[0].id;s.partnershipMarket.rows={ferry:['T02','T04'],rail:['T03','T06']};
 s.logisticsSupply.broadway=['Steel','Steel','Lumber'];
 return s;
}
async function load(page,width,height,s){
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width,height});
 await page.addInitScript(({key,state})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(state));localStorage.setItem('sf1906_office_preview_config_v1',JSON.stringify({roles:['human','human','human']}));},{key:KEY,state:s});
 await page.goto('/office-preview/map-first-game.html?office=59&ui=arctic1');
 if(await page.locator('#annualNewsDialog').isVisible())await page.locator('#annualNewsDialog button').first().click();
 if(await page.locator('#botSetup').isVisible())await page.locator('#botClose').click();
 await expect(page.locator('.version-badge')).toHaveText('ОФИС 59');
 return {errors,saved:()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY)};
}
for(const [width,height] of [[1280,900],[390,844],[932,430]])test('actual one-off with permanent, reload and terminal occupancy '+width+'×'+height,async({page})=>{
 const s=game('rail');s.partnershipMarket.permanentByPlayer[0]='T01';
 // Earlier permanent partner is held, not a simultaneous new agreement.
 const {errors,saved}=await load(page,width,height,s);
 await page.locator('[data-partner-terminal=rail]').click();
 const b=page.locator('[data-partner-claim=T03][data-partner-claim-mode=oneOff]');
 await expect(b).toBeEnabled();await page.screenshot({path:'/tmp/p52-contract-'+width+'.png'});await b.click();
 const result=await saved();expect(result.players[0].capital).toBe(58);expect(result.partnershipMarket.permanentByPlayer[0]).toBe('T01');
 expect(result.partnershipMarket.creditPenalty[0]).toBe(1);expect(result.partnershipMarket.usedTerminals.rail.playerId).toBe(0);
 expect(result.activationMainActionUsed).toBe(true);
 await expect(page.locator('[data-worker-terminal=rail]')).toHaveCount(1);
 await page.reload();expect((await saved()).partnershipMarket).toEqual(result.partnershipMarket);
 await page.locator('#officeBtn').click();
 if(width<=640||height<=500)await page.locator('[data-office-sector=partners]').click();
 await expect(page.locator('#partnerOfficePanel')).toContainText('Саусалито');await page.screenshot({path:'/tmp/p52-office-'+width+'.png'});
 expect(errors).toEqual([]);
});
test('actual export delivery through Marina, not a free cash button',async({page})=>{
 const s=game();const {errors,saved}=await load(page,390,844,s);
 await page.locator('[data-partner-terminal=ferry]').click();
 await page.locator('[data-partner-claim=T02][data-partner-claim-mode=oneOff]').click();
 await page.locator('#actionDelivery').dispatchEvent('click');
 await page.locator('[data-delivery-node=broadway]').dispatchEvent('click');
 await page.locator('[data-load=Steel]').click();await page.locator('[data-load=Steel]').click();
 await page.locator('#deliveryBeginRoute').click();
 await page.locator('.district[data-district=marina]').dispatchEvent('click');
 await expect(page.locator('[data-partner-delivery-target="partner-export:marina"]')).toHaveCount(1);
 await page.locator('[data-partner-delivery-target="partner-export:marina"]').dispatchEvent('click');
 for(let i=0;i<2;i++)await page.locator('[data-drop-kind=partner-export][data-drop-type=Steel]').click();
 await page.locator('#deliveryLockRoute').click();
 await page.locator('#deliveryConfirm').click();
 const result=await saved();expect(result.players[0].capital).toBe(60);expect(result.partnershipMarket.gasHouseCove).toBe(false);expect(result.partnershipMarket.pendingDeals.length).toBe(0);
 expect(result.logisticsSupply.broadway).toEqual(['Lumber']);expect(errors).toEqual([]);
});
test('Wells Fargo selects five-place carrier but keeps delivery price',async({page})=>{
 const s=game('rail');s.logisticsSupply.southernpacific=['Lumber','Lumber','Masonry','Masonry','Steel'];
 s.constructions=[{id:'W',projectId:'warehouse',playerId:0,districtId:'mission',plotSlot:E614_ORDINALS.mission[0],status:'complete',materialsDelivered:[...projectById('warehouse').materials],warehouseInventory:[],startedRound:1,completedRound:1}];
 const {errors,saved}=await load(page,390,844,s);
 await page.locator('[data-partner-terminal=rail]').click();
 await page.locator('[data-partner-claim=T06][data-partner-claim-mode=permanent]').click();
 await page.locator('#actionDelivery').dispatchEvent('click');
 await page.locator('[data-delivery-node=southernpacific]').dispatchEvent('click');
 const special=page.locator('[data-hauler=partner-wells-annual]');await expect(special).toBeVisible();await special.click();
 for(const t of ['Lumber','Lumber','Masonry','Masonry','Steel'])await page.locator('[data-load='+t+']').click();
 await expect(page.locator('#haulerViz')).toHaveAttribute('data-cargo-count','5');await page.screenshot({path:'/tmp/p52-wells.png'});
 await page.locator('#deliveryBeginRoute').click();await page.locator('.district[data-district=mission]').dispatchEvent('click');
 await page.locator('[data-construction-token=W]').dispatchEvent('click');
 for(const t of ['Lumber','Lumber','Masonry','Masonry','Steel'])await page.locator('[data-drop-kind=warehouse][data-drop-type='+t+']').click();
 await page.locator('#deliveryLockRoute').click();await page.locator('#deliveryConfirm').click();
 const result=await saved();expect(result.constructions[0].warehouseInventory.length).toBe(5);expect(result.partnershipMarket.annualUses['0:T06']).toBe(1);
 expect(result.players[0].capital).toBe(41);expect(errors).toEqual([]);
});
test('Sausalito one-off fills public maritime slots through a real selection',async({page})=>{
 const s=game();s.partnershipMarket.rows.ferry=['T01','T02'];s.logisticsSupply.broadway=[];
 const {errors,saved}=await load(page,390,844,s);
 await page.locator('[data-partner-terminal=ferry]').click();
 await expect(page.locator('[data-partner-wood-port=broadway]')).toHaveValue('3');
 await expect(page.locator('[data-partner-wood-port=southernpacific]')).toHaveCount(0);
 await page.locator('[data-partner-claim=T01][data-partner-claim-mode=oneOff]').click();
 const result=await saved();expect(result.players[0].capital).toBe(54);expect(result.logisticsSupply.broadway).toEqual(['Lumber','Lumber','Lumber']);expect(errors).toEqual([]);
});
test('Oakland electifies a real district by unloading wood and leaves one shared marker',async({page})=>{
 const s=game();s.logisticsSupply.pacificmail=['Lumber'];s.constructions=[];
 for(let i=0;i<3;i++)s.constructions.push({id:'B'+i,projectId:'std_clinic',playerId:i,districtId:'soma',plotSlot:E614_ORDINALS.soma[i],status:'complete',materialsDelivered:[...projectById('std_clinic').materials],startedRound:1,completedRound:1});
 const {errors,saved}=await load(page,390,844,s);
 await page.locator('[data-partner-terminal=ferry]').click();await page.locator('[data-partner-claim=T04][data-partner-claim-mode=permanent]').click();
 await page.locator('#actionDelivery').dispatchEvent('click');await page.locator('[data-delivery-node=pacificmail]').dispatchEvent('click');await page.locator('[data-load=Lumber]').click();await page.locator('#deliveryBeginRoute').click();
 await page.locator('[data-partner-delivery-target="partner-grid:soma"]').dispatchEvent('click');await page.locator('[data-drop-kind=partner-grid][data-drop-type=Lumber]').click();
 await page.locator('#deliveryLockRoute').click();await page.locator('#deliveryConfirm').click();
 const result=await saved();expect(result.players[0].capital).toBe(54);expect(result.partnershipMarket.electrifiedDistricts.soma.playerId).toBe(0);
 await expect(page.locator('[data-partner-map-marker="partner-grid:soma"]')).toContainText('СЕТЬ');expect(errors).toEqual([]);
});
test('American Bridge asks at the actual completion and pays the selected tier',async({page})=>{
 const s=game('rail');s.partnershipMarket.rows.rail=['T05','T06'];s.logisticsSupply.southernpacific=['Steel'];
 s.constructions=[{id:'C',projectId:'std_clinic',playerId:0,districtId:'soma',plotSlot:E614_ORDINALS.soma[0],status:'under-construction',materialsDelivered:['Lumber','Masonry'],startedRound:1}];
 const {errors,saved}=await load(page,390,844,s);
 await page.locator('[data-partner-terminal=rail]').click();await page.locator('[data-partner-claim=T05][data-partner-claim-mode=oneOff]').click();
 await page.locator('#actionDelivery').dispatchEvent('click');await page.locator('[data-delivery-node=southernpacific]').dispatchEvent('click');await page.locator('[data-load=Steel]').click();await page.locator('#deliveryBeginRoute').click();
 await page.locator('[data-construction-token=C]').dispatchEvent('click');await page.locator('[data-drop-kind=construction][data-drop-type=Steel]').click();await page.locator('#deliveryLockRoute').click();await page.locator('#deliveryConfirm').click();
 await expect(page.locator('#partnerCompletionDialog')).toBeVisible();const before=await saved();
 await page.locator('[data-partner-completion=claim]').click();const after=await saved();expect(after.players[0].capital).toBe(before.players[0].capital+2);expect(after.partnershipMarket.pendingDeals.length).toBe(0);expect(after.partnershipMarket.completionOffers.length).toBe(0);expect(errors).toEqual([]);
});
for(const [width,height] of [[1280,900],[390,844],[932,430]])test('Oakland Land real one-off completion pays net value and persists '+width+'×'+height,async({page})=>{
 const s=game();s.partnershipMarket.rows.ferry=['T07','T04'];s.logisticsSupply.southernpacific=['Steel'];
 s.districts.soma.landValue=2;
 s.constructions=[{id:'C',projectId:'std_clinic',playerId:0,districtId:'soma',plotSlot:E614_ORDINALS.soma[0],status:'under-construction',materialsDelivered:['Lumber','Masonry'],startedRound:1}];
 const {errors,saved}=await load(page,width,height,s);
 await page.locator('[data-partner-terminal=ferry]').click();
 await page.locator('[data-partner-claim=T07][data-partner-claim-mode=oneOff]').click();
 expect((await saved()).partnershipMarket.pendingDeals[0].cardId).toBe('T07');
 await page.locator('#actionDelivery').dispatchEvent('click');await page.locator('[data-delivery-node=southernpacific]').dispatchEvent('click');await page.locator('[data-load=Steel]').click();await page.locator('#deliveryBeginRoute').click();
 await page.locator('[data-construction-token=C]').dispatchEvent('click');await page.locator('[data-drop-kind=construction][data-drop-type=Steel]').click();await page.locator('#deliveryLockRoute').click();await page.locator('#deliveryConfirm').click();
 const result=await saved();expect(result.districts.soma.landValue).toBe(4);expect(result.partnershipMarket.pendingDeals).toHaveLength(0);
 expect(result.partnershipMarket.history.find(h=>h.kind==='land-completion')).toMatchObject({cardId:'T07',money:6,before:2,after:4});
 await page.reload();expect((await saved()).partnershipMarket).toEqual(result.partnershipMarket);expect(errors).toEqual([]);
});

for(const [width,height] of [[1280,900],[390,844],[932,430]])test('Raven Line port selection, private ship and ordinary contraband sale '+width+'×'+height,async({page})=>{
 const s=game();s.partnershipMarket.rows.ferry=['T08','T04'];s.constructions=[
  {id:'P',projectId:'std_police',playerId:1,districtId:'soma',plotSlot:E614_ORDINALS.soma[0],status:'complete',materialsDelivered:[...projectById('std_police').materials],startedRound:1,completedRound:1},
  {id:'B',projectId:'gambling_club',playerId:0,districtId:'northbeach',plotSlot:E614_ORDINALS.northbeach[0],status:'complete',materialsDelivered:[...projectById('gambling_club').materials],startedRound:1,completedRound:1}];
 const {errors,saved}=await load(page,width,height,s);
 await page.locator('[data-partner-terminal=ferry]').click();
 const port=page.locator('[data-raven-port=oneOff]');await expect(port.locator('option[value=pacificmail]')).toHaveCount(0);await port.selectOption('broadway');
 await page.locator('[data-partner-claim=T08][data-partner-claim-mode=oneOff]').click();
 expect((await saved()).partnershipMarket.ravenCargo[0]).toMatchObject({portId:'broadway',stock:2});
 await page.locator('#actionDelivery').dispatchEvent('click');await page.locator('[data-delivery-raven="0"]').dispatchEvent('click');
 await page.locator('[data-load=Contraband]').click();await page.locator('#deliveryBeginRoute').click();
 await page.locator('[data-construction-token=B]').dispatchEvent('click');await page.locator('[data-drop-kind=contraband-sale][data-drop-type=Contraband]').click();
 await page.locator('#deliveryLockRoute').click();await page.locator('#deliveryConfirm').click();
 const result=await saved();expect(result.partnershipMarket.ravenCargo[0].stock).toBe(1);expect(result.partnershipMarket.history.find(h=>h.kind==='raven-pickup').units).toBe(1);
 expect(result.players[0].capital).toBe(57);await page.reload();expect((await saved()).partnershipMarket.ravenCargo[0].stock).toBe(1);expect(errors).toEqual([]);
});
test('Raven Line annual arrival opens a free port choice and persists it once',async({page})=>{
 const s=game();s.round=2;s.partnershipMarket.round=2;s.partnershipMarket.permanentByPlayer[0]='T08';
 const {errors,saved}=await load(page,390,844,s);
 await expect(page.locator('#ravenArrivalDialog')).toBeVisible();await page.locator('[data-raven-arrival=broadway]').click();
 const result=await saved();expect(result.partnershipMarket.ravenCargo[0]).toMatchObject({portId:'broadway',stock:1,round:2});
 expect(result.activationMainActionUsed).toBe(false);await page.reload();await expect(page.locator('#ravenArrivalDialog')).not.toBeVisible();expect(errors).toEqual([]);
});

for(const [width,height] of [[1280,900],[390,844],[932,430]])test('Basin Rail swaps two public cubes in the real rail terminal and displays rail and port icons '+width+'×'+height,async({page})=>{
 const s=game('rail');s.partnershipMarket.rows.rail=['T09','T03'];s.logisticsSupply.chinabasin=['Lumber','Masonry'];s.logisticsSupply.pacificmail=['Steel','Steel'];s.logisticsSupply.southernpacific=[];s.logisticsSupply.unioniron=[];
 const {errors,saved}=await load(page,width,height,s);
 for(const [id,types] of [['broadway',['port']],['pacificmail',['port','rail']],['southernpacific',['rail']],['chinabasin',['port','rail']],['unioniron',['port','rail']]]){
  const node=page.locator('[data-delivery-node='+id+']');
  expect(await node.locator('[data-logistics-kind-icon]').evaluateAll(xs=>xs.map(x=>x.dataset.logisticsKindIcon))).toEqual(types);
 }
 await page.locator('[data-partner-terminal=rail]').click();
 const block=page.locator('[data-partner-card=T09] [data-partner-mode=oneOff]');
 await expect(block.locator('[data-partner-claim=T09]')).toBeDisabled();
 await block.locator('[data-basin-swap-select]').selectOption({label:'Дерево ↔ Сталь · Pacific Mail / Pier 40'});
 await block.locator('[data-basin-swap-add]').click();
 await block.locator('[data-basin-swap-select]').selectOption({label:'Камень ↔ Сталь · Pacific Mail / Pier 40'});
 await block.locator('[data-basin-swap-add]').click();
 await expect(block.locator('[data-partner-claim=T09]')).toBeEnabled();
 await block.locator('[data-partner-claim=T09]').click();const result=await saved();
 expect(result.logisticsSupply.chinabasin).toEqual(['Steel','Steel']);expect(result.logisticsSupply.pacificmail).toEqual(['Lumber','Masonry']);expect(result.players[0].capital).toBe(49);
 await page.reload();expect((await saved()).logisticsSupply).toEqual(result.logisticsSupply);expect(errors).toEqual([]);
});
test('Basin Rail annual order is offered to owner before another first player, then resumes without spending a worker',async({page})=>{
 const s=game('rail');s.round=2;s.partnershipMarket.round=2;s.partnershipMarket.permanentByPlayer[0]='T09';s.partnershipMarket.newPermanentRound[0]=1;s.developmentPlayer=1;s.firstPlayer=1;
 s.logisticsSupply.chinabasin=['Lumber'];s.logisticsSupply.southernpacific=['Steel'];s.logisticsSupply.pacificmail=[];s.logisticsSupply.unioniron=[];
 const {errors,saved}=await load(page,390,844,s);
 await expect(page.locator('#basinExchangeDialog')).toBeVisible();
 await page.locator('#basinExchangeDialog [data-basin-swap-select]').selectOption({label:'Дерево ↔ Сталь · Southern Pacific · Third & Townsend'});
 await page.locator('#basinExchangeDialog [data-basin-swap-add]').click();await page.locator('#basinApply').click();
 const result=await saved();expect(result.logisticsSupply.chinabasin).toEqual(['Steel']);expect(result.players[0].capital).toBe(49);expect(result.developmentPlayer).toBe(1);expect(result.activationMainActionUsed).toBe(false);
 await page.reload();await expect(page.locator('#basinExchangeDialog')).not.toBeVisible();expect(errors).toEqual([]);
});

for(const [width,height] of [[1280,900],[390,844],[932,430]])test('Chicago Ice real rail contract and pink storage '+width+'×'+height,async({page})=>{
 const s=game('rail');s.partnershipMarket.rows.rail=['T10','T03'];s.constructions=[
  {id:'ICE-P',projectId:'brewery',playerId:0,districtId:'soma',plotSlot:E614_ORDINALS.soma[0],status:'complete',materialsDelivered:[...projectById('brewery').materials],beerStock:2,startedRound:1,completedRound:1},
  {id:'ICE-W',projectId:'std_warehouse',playerId:0,districtId:'soma',plotSlot:E614_ORDINALS.soma[1],status:'complete',materialsDelivered:[...projectById('std_warehouse').materials],warehouseInventory:['Steel'],startedRound:1,completedRound:1}
 ];
 const {errors,saved}=await load(page,width,height,s);
 await page.locator('[data-partner-terminal=rail]').click();
 await page.locator('[data-partner-claim=T10][data-partner-claim-mode=permanent]').click();
 expect((await saved()).players[0].capital).toBe(49);
 await page.locator('#actionDelivery').dispatchEvent('click');
 await page.locator('[data-delivery-goods=ICE-P]').dispatchEvent('click');
 await page.locator('[data-load=Beer]').click();await page.locator('[data-load=Beer]').click();
 await page.locator('#deliveryBeginRoute').click();
 await page.locator('[data-construction-token=ICE-W]').dispatchEvent('click');
 await page.locator('[data-drop-kind=warehouse][data-drop-type=Beer]').click();
 await page.locator('[data-drop-kind=warehouse][data-drop-type=Beer]').click();
 await page.locator('#deliveryLockRoute').click();await page.locator('#deliveryConfirm').click();
 const result=await saved();expect(result.players[0].capital).toBe(48);expect(result.constructions.find(c=>c.id==='ICE-P').beerStock).toBe(0);
 expect(result.constructions.find(c=>c.id==='ICE-W').warehouseInventory).toEqual(['Steel','Beer','Beer']);
 await page.reload();expect((await saved()).constructions.find(c=>c.id==='ICE-W').warehouseInventory).toEqual(['Steel','Beer','Beer']);
 expect(errors).toEqual([]);
});
test('Chicago Ice stored goods remain visible and sellable in the same year after replacing partner',async({page})=>{
 const s=game('rail');s.partnershipMarket.permanentByPlayer[0]='T06';
 s.constructions=[
  {id:'ICE-W',projectId:'std_warehouse',playerId:0,districtId:'soma',plotSlot:E614_ORDINALS.soma[0],status:'complete',materialsDelivered:[...projectById('std_warehouse').materials],warehouseInventory:['Steel','Beer','Beer'],startedRound:1,completedRound:1},
  {id:'ICE-B',projectId:'pub',playerId:1,districtId:'soma',plotSlot:E614_ORDINALS.soma[1],status:'complete',materialsDelivered:[...projectById('pub').materials],startedRound:1,completedRound:1}
 ];
 const {errors,saved}=await load(page,390,844,s);
 await page.locator('#actionDelivery').dispatchEvent('click');
 await page.locator('[data-delivery-warehouse=ICE-W]').dispatchEvent('click');
 await page.locator('[data-load=Beer]').click();await page.locator('[data-load=Beer]').click();
 await page.locator('#deliveryBeginRoute').click();await page.locator('[data-construction-token=ICE-B]').dispatchEvent('click');
 await page.locator('[data-drop-kind=goods-sale][data-drop-type=Beer]').click();
 await page.locator('[data-drop-kind=goods-sale][data-drop-type=Beer]').click();
 await page.locator('#deliveryLockRoute').click();await page.locator('#deliveryConfirm').click();
 const result=await saved();expect(result.constructions.find(c=>c.id==='ICE-W').warehouseInventory).toEqual(['Steel']);
 expect(result.players[0].capital).toBe(57);expect(result.players[1].capital).toBe(52);expect(errors).toEqual([]);
});
for(const [width,height] of [[1280,900],[390,844],[932,430]])test('Chicago Ice one-off chooses a remote producer, pays $1, no pending storage '+width+'×'+height,async({page})=>{
 const s=game('rail');s.partnershipMarket.rows.rail=['T10','T03'];s.constructions=[
  {id:'ICE-A',projectId:'brewery',playerId:0,districtId:'soma',plotSlot:E614_ORDINALS.soma[0],status:'complete',materialsDelivered:[...projectById('brewery').materials],beerStock:1,startedRound:1,completedRound:1},
  {id:'ICE-B',projectId:'steam_bakery',playerId:0,districtId:'sunset',plotSlot:E614_ORDINALS.sunset[0],status:'complete',materialsDelivered:[...projectById('steam_bakery').materials],breadStock:0,breadProductionRound:1,breadProductionQuantity:4,startedRound:1,completedRound:1},
  {id:'ICE-R',projectId:'brewery',playerId:1,districtId:'soma',plotSlot:E614_ORDINALS.soma[1],status:'complete',materialsDelivered:[...projectById('brewery').materials],beerStock:0,startedRound:1,completedRound:1}
 ];
 const {errors,saved}=await load(page,width,height,s);await page.locator('[data-partner-terminal=rail]').click();
 const selector=page.locator('[data-ice-producer=oneOff]');await expect(selector.locator('option')).toHaveCount(2);await selector.selectOption('ICE-B');
 await page.locator('[data-partner-claim=T10][data-partner-claim-mode=oneOff]').click();
 const result=await saved();expect(result.players[0].capital).toBe(49);
 expect(result.constructions.find(c=>c.id==='ICE-B').breadStock).toBe(4);expect(result.constructions.find(c=>c.id==='ICE-A').beerStock).toBe(1);expect(result.constructions.find(c=>c.id==='ICE-R').beerStock).toBe(0);
 expect(result.partnershipMarket.pendingDeals.length).toBe(0);expect(result.partnershipMarket.permanentByPlayer[0]).toBeUndefined();
 await page.reload();expect((await saved()).constructions.find(c=>c.id==='ICE-B').breadStock).toBe(4);expect(errors).toEqual([]);
});
for(const [width,height] of [[1280,900],[390,844],[932,430]])test('Northern Supply actual mixed pickup and export '+width+'×'+height,async({page})=>{
 const s=game();s.partnershipMarket.rows.ferry=['T11'];s.logisticsSupply.pacificmail=['Lumber','Steel'];
 s.constructions=[{id:'NORTH-P',projectId:'brewery',playerId:1,districtId:'soma',plotSlot:E614_ORDINALS.soma[0],status:'complete',materialsDelivered:[...projectById('brewery').materials],beerStock:2,startedRound:1,completedRound:1}];
 const {errors,saved}=await load(page,width,height,s);
 await page.locator('[data-partner-terminal=ferry]').click();
 await page.locator('[data-partner-claim=T11][data-partner-claim-mode=oneOff]').click();
 await page.locator('#actionDelivery').dispatchEvent('click');
 await page.locator('[data-delivery-node=pacificmail]').dispatchEvent('click');
 await page.locator('[data-load=Lumber]').click();await page.locator('[data-load=Steel]').click();await page.locator('#deliveryBeginRoute').click();
 await page.locator('#deliveryShowPickups').click();
 await page.locator('[data-extra-source-id=NORTH-P]').click();await page.locator('[data-extra-cargo=Beer]').click();await page.locator('#deliveryFinishPickup').click();
 await page.locator('[data-partner-delivery-target="partner-northern:soma"]').dispatchEvent('click');
 for(const t of ['Lumber','Steel','Beer'])await page.locator('[data-drop-kind=partner-northern][data-drop-type='+t+']').click();
 await page.locator('#deliveryLockRoute').click();await page.locator('#deliveryConfirm').click();
 const result=await saved();expect(result.players[0].capital).toBe(59);expect(result.players[0].prestige).toBe(s.players[0].prestige+1);expect(result.players[1].capital).toBe(51);
 expect(result.constructions[0].beerStock).toBe(1);expect(result.logisticsSupply.pacificmail).toEqual([]);expect(result.partnershipMarket.pendingDeals.length).toBe(0);
 await page.reload();expect((await saved()).partnershipMarket).toEqual(result.partnershipMarket);expect(errors).toEqual([]);
});
for(const [width,height] of [[1280,900],[390,844],[932,430]])test('French Relief Fund actual clinical donation with cancel, influence and reload '+width+'×'+height,async({page})=>{
 const s=game('rail');s.partnershipMarket.permanentByPlayer[0]='T12';s.partnershipMarket.reliefFund={0:3};
 s.constructions=[{id:'MED',projectId:'std_clinic',playerId:0,districtId:'soma',plotSlot:E614_ORDINALS.soma[0],status:'complete',materialsDelivered:[...projectById('std_clinic').materials],startedRound:1,completedRound:1}];
 const {errors,saved}=await load(page,width,height,s);const before=await saved();
 await page.locator('[data-construction-token=MED] .game-tile-hit').click();
 await page.getByRole('button',{name:'Пожертвовать в фонд',exact:true}).click();
 await expect(page.locator('#reliefFundDialog')).toBeVisible();await page.locator('[data-relief-cancel]').click();
 expect((await saved()).players[0].capital).toBe(before.players[0].capital);
 await page.getByRole('button',{name:'Пожертвовать в фонд',exact:true}).click();
 await page.locator('[data-relief-donate="2"]').click();
 const result=await saved();expect(result.players[0].capital).toBe(before.players[0].capital-2);expect(result.partnershipMarket.reliefFund[0]).toBe(5);
 expect(result.players[0].prestige).toBe(before.players[0].prestige);expect(result.players[0].influence).toBeGreaterThan(before.players[0].influence);
 expect(result.activationMainActionUsed).toBe(true);expect(result.actionSpaceOccupancy.MED).toBe(0);
 await page.reload();expect((await saved()).partnershipMarket.reliefFund[0]).toBe(5);expect(errors).toEqual([]);
});
test('French Relief Fund one-off via terminal chooses a real donation amount and permanent deal stays empty',async({page})=>{
 const s=game('rail');s.partnershipMarket.rows.rail=['T12'];
 s.constructions=[{id:'MED',projectId:'clinic',playerId:0,districtId:'soma',plotSlot:E614_ORDINALS.soma[0],status:'complete',materialsDelivered:[...projectById('clinic').materials],startedRound:1,completedRound:1}];
 const {errors,saved}=await load(page,390,844,s);const before=await saved();
 await page.locator('[data-partner-terminal=rail]').click();await page.locator('[data-fund-amount]').selectOption('2');
 await page.locator('[data-partner-claim=T12][data-partner-claim-mode=oneOff]').click();
 const result=await saved();expect(result.players[0].capital).toBe(48);expect(result.players[0].prestige).toBe(before.players[0].prestige+2);expect(result.partnershipMarket.permanentByPlayer[0]).toBeUndefined();expect(result.activationMainActionUsed).toBe(true);expect(errors).toEqual([]);
});

for(const [width,height] of [[1280,900],[390,844],[932,430]])test('Arctic Club research contribution '+width+'×'+height,async({page})=>{
 const s=game('rail');s.partnershipMarket.rows.rail=['T13'];Object.assign(s.research.R01,{status:'held',holderId:0,acquiredRound:1});
 const {errors,saved}=await load(page,width,height,s);await page.locator('[data-partner-terminal=rail]').click();await page.locator('[data-partner-claim=T13][data-partner-claim-mode=oneOff]').click();
 await page.locator('#researchBtn').click();const donate=page.locator('[data-research-fund=R01][data-expedition-donate="1"]');await expect(donate).toBeEnabled();await donate.click();
 const result=await saved();expect(result.players[0].capital).toBe(46);expect(result.research.R01.status).toBe('funded');expect(result.partnershipMarket.pendingDeals.length).toBe(0);expect(result.partnershipMarket.history.filter(x=>x.kind==='expedition-donation').length).toBe(1);
 await page.reload();expect((await saved()).partnershipMarket).toEqual(result.partnershipMarket);expect(errors).toEqual([]);
});

for(const level of [2,3])test('Arctic Club via Finance '+level+' on mobile',async({page})=>{
 const s=game('rail');s.round=2;s.uiNewsAnnouncementRound=2;s.researchMarket=['R01','R02'];s.researchDeck=Object.keys(s.research).filter(id=>!s.researchMarket.includes(id));s.researchMarketRound=2;s.partnershipMarket.permanentByPlayer[0]='T13';
 for(const [i,t] of OFFICE_DEPARTMENTS.find(d=>d.id==='finance').tiers.slice(0,level).entries())for(const [j,type] of t.needs.entries()){
  const id='finance:'+i+':'+j;grantOfficeCard(s,0,{id,name:id,types:[type]});assignOfficeCard(s,0,'finance',i,j,id);
 }
 const {errors,saved}=await load(page,390,844,s);await page.locator('#officeBtn').click();await page.locator('[data-office-sector=finance]').click();await page.locator('[data-company-action="finance:'+level+'"]').click();await page.locator('[data-office-research]').selectOption('R01');await expect(page.locator('[data-office-expedition-confirm]')).toBeEnabled();await page.locator('[data-office-expedition-confirm]').click();
 const result=await saved();expect(result.players[0].capital).toBe(level===2?46:49);expect(result.research.R01.status).toBe('funded');expect(result.players[0].workersLeft).toBe(3);expect(result.partnershipMarket.history.filter(x=>x.kind==='expedition-donation').length).toBe(1);expect(errors).toEqual([]);
});
