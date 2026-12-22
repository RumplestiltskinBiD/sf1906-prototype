import {test,expect} from '@playwright/test';
import {createInitialState,projectById,deliveryPlanCost,availableDeliveryHaulers} from '../game-core.js';

const URL='/?playtest=physical&layout=e614&ui=map-first';
const LEGACY='sf1906_physical_playtest_e614_v1',KEY='sf1906_physical_playtest_e614_map_first_v1';
function fixture(){
 const s=createInitialState({rng:()=>.1,boundedDistrictRisks:true,physicalLayout:'E6.14-test.1'});
 if(s.newsH02Incident)s.newsH02Incident.resolvedRound=s.round;
 s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;s.developmentSlotsUsed=[0,0,0];s.activationMainActionUsed=false;s.activeWorkerId=s.players[0].workers[0].id;
 s.newsCurrentIds=['H03'];s.newsF04Notices=null;s.newsE01Contracts=null;s.newsLastResolvedRound=0;
 s.players.forEach(p=>p.capital=50);s.players[0].portfolio=['tenement'];
 s.logisticsSupply={broadway:['Lumber','Masonry'],pacificmail:['Lumber','Lumber','Lumber','Lumber'],southernpacific:['Lumber'],chinabasin:['Masonry'],unioniron:['Steel']};s.haulersUsed=['standard','dray2a','heavy4'];
 return s;
}
function con(id,projectId,districtId,plotSlot,playerId=0,extra={}){
 return {id,projectId,districtId,plotSlot,playerId,status:'complete',startedRound:1,completedRound:1,materialsDelivered:[...projectById(projectId).materials],warehouseInventory:[],...extra};
}
async function seed(page,s,key=LEGACY){
 await page.addInitScript(({key,value})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,value);},{key,value:JSON.stringify(s)});
 await page.goto(URL);await expect(page.locator('.version-badge')).toHaveText('E6.14 · UX 2.1');
}
const saved=(page,key=KEY)=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
async function noOverlap(page){
 const map=await page.locator('#cityBoardScroll').boundingBox(),panel=await page.locator('.map-first-sidebar').boundingBox();
 expect(map.width).toBeGreaterThan(170);expect(map.height).toBeGreaterThan(85);
 expect(map.x+map.width<=panel.x+1||map.y+map.height<=panel.y+1).toBe(true);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1)).toBe(true);
 return map;
}
const slot=(page,id)=>page.locator('[data-plot-slot="'+id+'"] polygon');
const tile=(page,id)=>page.locator('[data-construction-token="'+id+'"] .game-tile-hit');
const footer=page=>page.locator('.map-first-footer');
const getErrors=page=>{const errors=[];page.on('pageerror',e=>errors.push(String(e)));return errors;};
for(const viewport of [{width:1366,height:768},{width:390,height:844},{width:932,height:430}]){
 test('map building context applies existing visitor action '+viewport.width,async({browser},info)=>{
  const context=await browser.newContext({viewport,hasTouch:viewport.width!==1366,isMobile:viewport.width!==1366});
  const page=await context.newPage(),errors=getErrors(page);
  const s=fixture();s.constructions=[con('BU','bureau','civic',3,1)];await seed(page,s);
  const before=await saved(page);await tile(page,'BU').click();
  const panel=page.locator('.map-first-context-top');
  await expect(panel).toContainText('Строительное бюро');
  const action=panel.getByRole('button',{name:'Получить контракт на землю'});
  await expect(action).toBeEnabled();expect((await saved(page)).players[0].bureauContracts||0).toBe(0);
  await noOverlap(page);await page.screenshot({path:info.outputPath('bureau-'+viewport.width+'.png')});
  await action.click();const after=await saved(page);
  expect(after.players[0].bureauContracts).toBe(1);
  expect(after.players[1].capital).toBe(before.players[1].capital+1);
  expect(after.activationMainActionUsed).toBe(true);expect(after.players[0].workersLeft).toBe(before.players[0].workersLeft-1);
  await page.reload();expect((await saved(page)).players[0].bureauContracts).toBe(1);
  expect(await saved(page,LEGACY)).toEqual(s);expect(errors).toEqual([]);await context.close();
 });
 test('exact map plot-first construction, contract and fixed confirm '+viewport.width,async({browser},info)=>{
  const context=await browser.newContext({viewport,hasTouch:viewport.width!==1366,isMobile:viewport.width!==1366});
  const page=await context.newPage(),errors=getErrors(page);
  const s=fixture();s.constructions=[];s.players[0].bureauContracts=1;s.players[0].capital=2;s.districts.civic.landValue=6;
  await seed(page,s);await slot(page,'civic-3').click();
  await expect(page.locator('.map-first-project-picker')).toContainText('участок 3');
  await page.locator('[data-map-first-project="std_warehouse"]').click();
  await expect(footer(page)).toContainText('Земля: $0 (контракт бюро)');
  await expect(footer(page)).toContainText('Сбор за оформление: $2');
  expect((await saved(page)).players[0].capital).toBe(2);expect((await saved(page)).players[0].bureauContracts).toBe(1);
  await noOverlap(page);await page.screenshot({path:info.outputPath('build-'+viewport.width+'.png')});
  await footer(page).locator('[data-map-first-confirm-build]').click();
  const after=await saved(page);
  expect(after.players[0].capital).toBe(0);expect(after.players[0].bureauContracts).toBe(0);
  expect(after.constructions[0]).toMatchObject({projectId:'std_warehouse',plotSlot:3,districtId:'civic',status:'under-construction'});
  await page.reload();await expect(slot(page,'civic-3').locator('..')).toHaveClass(/occupied/);
  expect(await saved(page,LEGACY)).toEqual(s);expect(errors).toEqual([]);await context.close();
 });
 test('source on map, three loads, compact route, direct unload, fixed footer '+viewport.width,async({browser},info)=>{
  const context=await browser.newContext({viewport,hasTouch:viewport.width!==1366,isMobile:viewport.width!==1366});
  const page=await context.newPage(),errors=getErrors(page);
  const s=fixture();s.constructions=[con('W','std_warehouse','soma',5)];await seed(page,s,KEY);
  const before=await saved(page);
  // Inspect a real map source before starting a delivery; the tap itself is read-only.
  await page.locator('[data-delivery-node="pacificmail"] .e614-node-box').click();
  await page.locator('[data-map-first-source="pacificmail"]').click();
  const load=page.locator('[data-load="Lumber"]');
  for(let n=1;n<=3;n++){
   await expect(load).toBeEnabled();await load.click();
   await expect(footer(page)).toContainText('Груз '+n+'/3');
   await expect(footer(page)).toContainText('Найм $1');
  }
  await expect(load).toBeDisabled();
  const mapLoad=await noOverlap(page);await page.screenshot({path:info.outputPath('load-'+viewport.width+'.png')});
  await footer(page).locator('#deliveryBeginRoute').click();
  const mapRoute=await noOverlap(page);
  if(viewport.width===390)expect(mapRoute.height).toBeGreaterThan(mapLoad.height+25);
  await expect(page.locator('.ux3-route-price')).toContainText('Найм $1');
  await page.screenshot({path:info.outputPath('route-'+viewport.width+'.png')});
  await footer(page).locator('#deliveryLockRoute').click();
  await tile(page,'W').click();
  const drop=page.locator('[data-drop-kind="warehouse"][data-drop-id="W"][data-drop-type="Lumber"]');
  const target=await page.locator('.ux3-unload-target').boundingBox(),dock=await page.locator('.ux3-unload-dock').boundingBox();
  expect(target.width).toBeGreaterThan(dock.width*.9);
  for(let i=0;i<3;i++){await expect(drop).toBeEnabled();await drop.click();}
  await expect(footer(page).locator('#deliveryConfirm')).toContainText('$4');
  await noOverlap(page);await page.screenshot({path:info.outputPath('unload-'+viewport.width+'.png')});
  await footer(page).locator('#deliveryConfirm').click();
  const after=await saved(page);expect(after.players[0].capital).toBe(before.players[0].capital-4);
  expect(after.constructions[0].warehouseInventory).toEqual(['Lumber','Lumber','Lumber']);
  expect(after.logisticsSupply.pacificmail).toEqual(['Lumber']);expect(after.haulersUsed).toEqual(before.haulersUsed);
  await page.reload();expect((await saved(page)).constructions[0].warehouseInventory).toEqual(['Lumber','Lumber','Lumber']);
  expect(errors).toEqual([]);await context.close();
 });
}
test('project-first shows alternate worker, explicit switch, cancel is non-consuming',async({page})=>{
 const s=fixture();s.constructions=[];s.players[0].bureauContracts=1;
 s.players[0].workers[1].districtId='marina';await seed(page,s);
 await page.locator('#actionBuild').click();
 await page.locator('[data-map-first-project="std_warehouse"]').click();
 await expect(slot(page,'marina-1').locator('..')).toHaveClass(/map-first-plot-other/);
 await slot(page,'marina-1').click();
 await expect(footer(page).locator('[data-map-first-confirm-build]')).toBeDisabled();
 await page.locator('[data-map-first-alternative-worker="P1W2"]').click();
 await expect(footer(page).locator('[data-map-first-confirm-build]')).toBeEnabled();
 await page.locator('.map-first-context-top').getByRole('button',{name:'Отменить строительство'}).click();
 const after=await saved(page);
 expect(after.players[0].capital).toBe(s.players[0].capital);expect(after.players[0].bureauContracts).toBe(1);expect(after.constructions).toEqual([]);
});
test('route map supports unloading before a second pickup, fixed cost matches core',async({page})=>{
 const s=fixture();s.constructions=[con('W','std_warehouse','soma',5),con('W2','std_warehouse','missionbay',5)];
 await seed(page,s);
 const before=await saved(page);
 await page.locator('#actionDelivery').click();await page.locator('[data-delivery-node="pacificmail"] .e614-node-box').click();
 await page.locator('[data-load="Lumber"]').click();
 await footer(page).locator('#deliveryBeginRoute').click();
 await tile(page,'W').click();await page.locator('[data-drop-kind="warehouse"][data-drop-id="W"][data-drop-type="Lumber"]').click();
 // Use real district target and then actual pickup node on the new stop.
 const next=page.locator('[data-counter-district="missionbay"]');await next.press('Enter');
 await page.locator('[data-delivery-node="chinabasin"] .e614-node-box').click();
 await page.locator('[data-extra-cargo="Masonry"]').click();
 await footer(page).locator('#deliveryLockRoute').click();
 await tile(page,'W2').click();await page.locator('[data-drop-kind="warehouse"][data-drop-id="W2"][data-drop-type="Masonry"]').click();
 await footer(page).locator('#deliveryConfirm').click();
 const after=await saved(page);
 expect(after.constructions.find(c=>c.id==='W').warehouseInventory).toEqual(['Lumber']);
 expect(after.constructions.find(c=>c.id==='W2').warehouseInventory).toEqual(['Masonry']);
 const quote=deliveryPlanCost(before,{playerId:0,haulerId:availableDeliveryHaulers(before)[0].id,source:{kind:'node',id:'pacificmail'},cargo:['Lumber'],route:['soma','missionbay'],pickups:[{source:{kind:'node',id:'chinabasin'},routeIndex:1,cargo:['Masonry']}],drops:[{kind:'warehouse',id:'W',routeIndex:0,materials:['Lumber']},{kind:'warehouse',id:'W2',routeIndex:1,materials:['Masonry']}]});
 expect(quote.haulerCost).toBe(1);expect(quote.loadingCost).toBe(1);
 expect(after.players[0].capital).toBe(before.players[0].capital-quote.total);
 expect(after.logisticsSupply.chinabasin).toEqual([]);
});
