import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createInitialState,projectById} from '../playtest/game-core.js';
const BASE='http://127.0.0.1:4173/sf1906-prototype/playtest/';
const url=BASE+'map-first-game.html?playtest=physical&layout=e614&ui=map-first';
const LEGACY='sf1906_physical_playtest_e614_v1',KEY='sf1906_physical_playtest_e614_map_first_v1';
const browser=await chromium.launch();
try {
 for(const viewport of [{width:1366,height:768},{width:390,height:844},{width:932,height:430},{width:393,height:670},{width:844,height:330}]){
  const mobile=viewport.width<1000,ctx=await browser.newContext({viewport,hasTouch:mobile,isMobile:mobile}),page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  const s=createInitialState({rng:()=>.1,boundedDistrictRisks:true,physicalLayout:'E6.14-test.1'});
  if(s.newsH02Incident)s.newsH02Incident.resolvedRound=s.round;
  s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;s.developmentSlotsUsed=[0,0,0];s.activationMainActionUsed=false;s.activeWorkerId=s.players[0].workers[0].id;
  s.newsCurrentIds=['H03'];s.newsF04Notices=null;s.newsE01Contracts=null;s.newsLastResolvedRound=0;s.players.forEach(p=>p.capital=50);
  s.constructions=[{id:'W',projectId:'std_warehouse',districtId:'soma',plotSlot:5,playerId:0,status:'complete',startedRound:1,completedRound:1,materialsDelivered:[...projectById('std_warehouse').materials],warehouseInventory:[]}];
  s.logisticsSupply={broadway:['Lumber'],pacificmail:['Lumber','Masonry','Steel'],southernpacific:['Lumber'],chinabasin:['Masonry'],unioniron:['Steel']};s.haulersUsed=[];
  const old=JSON.stringify(s);
  await page.addInitScript(({key,value})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,value);},{key:LEGACY,value:old});
  if(viewport.width===932)await page.addInitScript(({key,value})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,value);},{key:KEY,value:JSON.stringify({...s,players:s.players.map((p,i)=>({...p,capital:i===0?45:p.capital}))})});
  await page.goto(url);await page.locator('.version-badge').filter({hasText:'E6.14 · UX 2.3'}).waitFor({state:'attached'});
  await page.locator('#cityBoardScroll[data-camera-zoom="1"]').waitFor();assert.equal(await page.locator('[data-plot-slot]').count(),70);
  const original=await page.evaluate(k=>localStorage.getItem(k),LEGACY);assert.equal(original,old);
  if(mobile){
   const hud=await page.locator('.map-first-hud').boundingBox();
   assert.ok(hud.height<=(viewport.width>viewport.height?68:112),'mobile HUD too tall: '+hud.height);
   assert.equal(await page.locator('.map-first-hud .brand-block').isVisible(),false);
   assert.equal(await page.locator('.map-first-hud .player-pill').count(),3);
   await page.locator('#settingsBtn').click();
   await page.locator('.map-first-release').filter({hasText:'E6.14 · UX 2.3'}).waitFor();
   await page.locator('#settingsDrawer [data-close-drawer]').click();
  }
  const mapWrap=await page.locator('.city-board-wrap').boundingBox(), board=await page.locator('#cityBoardScroll').boundingBox();
  assert.ok(board.height>=mapWrap.height-3,'map does not fill panel');
  assert.equal(await page.locator('.city-board-wrap #workerDock').isVisible(),true);
  assert.equal(await page.locator('.city-board-wrap #workerDock [data-dock-worker]').count(),3);
  assert.equal(await page.locator('.map-first-quick-action').count(),4);
  assert.equal(await page.locator('#mobileActionDock').isVisible(),false);
  assert.equal(await page.locator('.map-first-panel-caption').innerText(),'Действия');
  const panelBody=await page.locator('.map-first-panel-scroll').boundingBox();
  assert.ok(panelBody.height>115,'insufficient panel space: '+panelBody.height);
  await page.screenshot({path:'test-results/hud-'+viewport.width+'.png'});
  // Real old delivery handlers inside the new shell. No demo state or injected
  // actions. Select source and target from existing UI, then reload actual save.
  await page.locator('#actionDelivery').click();
  assert.equal(await page.locator('.map-first-panel-caption').innerText(),'Источник');
  assert.equal(await page.locator('.map-first-header-action #cancelDelivery').isVisible(),true);
  await page.locator('#deliveryShowSourceList').click();
  await page.locator('[data-ds-node="pacificmail"]').click();
  assert.equal(await page.locator('.map-first-panel-caption').innerText(),'Погрузка');
  await page.locator('[data-load="Lumber"]').click();
  await page.screenshot({path:'test-results/load-'+viewport.width+'.png'});
  await page.locator('#deliveryBeginRoute').click();
  await page.screenshot({path:'test-results/route-'+viewport.width+'.png'});
  await page.locator('#deliveryLockRoute').click();
  await page.locator('#deliveryToggleTargetList').click();
  await page.locator('[data-delivery-unload-target="W"]').click();
  await page.locator('[data-drop-id="W"][data-drop-type="Lumber"]').click();
  await page.screenshot({path:'test-results/unload-'+viewport.width+'.png'});
  await page.locator('#deliveryConfirm').click();
  const load=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY);
  let next=await load();
  assert.deepEqual(next.constructions[0].warehouseInventory,['Lumber']);
  assert.deepEqual(next.logisticsSupply.pacificmail,['Masonry','Steel']);
  assert.equal(next.players[0].capital,viewport.width===932?43:48);
  await page.reload();await page.locator('.version-badge').filter({hasText:'E6.14 · UX 2.3'}).waitFor({state:'attached'});
  next=await load();assert.deepEqual(next.constructions[0].warehouseInventory,['Lumber']);
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),LEGACY),old);
  const map=await page.locator('#cityBoardScroll').boundingBox(),panel=await page.locator('.map-first-sidebar').boundingBox();
  assert.ok(map.width>180&&map.height>95);
  assert.ok(map.x+map.width<=panel.x+1||map.y+map.height<=panel.y+1,'map and panel overlap');
  assert.deepEqual(errors,[]);
  await page.screenshot({path:'test-results/preview-'+viewport.width+'.png'});await ctx.close();
  console.log('PASS published real delivery, save isolation and viewport '+viewport.width+'×'+viewport.height);
 }
 const ctx=await browser.newContext(),page=await ctx.newPage();
 await page.goto(BASE+'map-first-game.html');await page.waitForURL(BASE+'index.html?playtest=physical&layout=e614');
 await page.locator('.version-badge').filter({hasText:'E6.14-test.1'}).waitFor();
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),KEY),null);
 await ctx.close();console.log('PASS guard routes non-opt-in to untouched E6.14');
}finally{await browser.close();}
