import {test,expect} from '@playwright/test';
import {createInitialState,projectById} from '../game-core.js';
import {PLOTS} from '../physical-playtest-e614-map.js';
const URL='/?playtest=physical&layout=e614',KEY='sf1906_physical_playtest_e614_v1',OLD='sf1906_physical_playtest_v1',STABLE='sf1906_phase1_ui_v030a';
function game(){
 const s=createInitialState({rng:()=>.1,boundedDistrictRisks:true,physicalLayout:'E6.14-test.1'});
 if(s.newsH02Incident)s.newsH02Incident.resolvedRound=s.round;
 s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;
 s.developmentSlotsUsed=[0,0,0];s.activationMainActionUsed=false;s.activeWorkerId=s.players[0].workers[0].id;
 s.newsCurrentIds=['H03'];s.newsF04Notices=null;s.newsE01Contracts=null;s.newsLastResolvedRound=0;
 s.players.forEach(p=>{p.capital=50;});s.constructions=[];
 s.logisticsSupply={broadway:['Lumber','Lumber','Masonry'],pacificmail:['Masonry','Steel','Lumber','Masonry'],
  southernpacific:['Lumber','Masonry','Steel','Lumber'],chinabasin:['Lumber','Masonry','Steel','Lumber'],unioniron:['Steel','Masonry']};
 s.haulersUsed=[];return s;
}
function con(id,projectId,districtId,plotSlot,{owner=0,status='complete',delivered, ...extra}={}){
 return {id,projectId,districtId,plotSlot,playerId:owner,status,startedRound:1,completedRound:status==='complete'?1:null,materialsDelivered:delivered??[...projectById(projectId).materials],warehouseInventory:[],...extra};
}
async function seed(page,s,key=KEY){
 await page.addInitScript(({key,value})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,value);},{key,value:JSON.stringify(s)});
}
async function raw(page,key){return page.evaluate(k=>localStorage.getItem(k),key);}
async function saved(page){return JSON.parse(await raw(page,KEY));}
test.beforeEach(async({page},info)=>{if(!info.title.includes('incompatible save'))page.on('pageerror',error=>{throw error;});});
async function open(page,s){
 await seed(page,s);await page.goto(URL);
 await expect(page.locator('.version-badge')).toContainText('E6.14-test.1');
 await expect(page.locator('#plotSlotLayer [data-plot-slot]')).toHaveCount(70);
 await expect(page.locator('#districtCounterLayer [data-counter-kind]')).toHaveCount(54);
 await expect(page.locator('#mapDistricts [data-district]')).toHaveCount(21);
 await expect(page.locator('#supplyNodeLayer [data-delivery-node]')).toHaveCount(5);
 await expect(page.locator('#supplyNodeLayer [data-delivery-supplier]')).toHaveCount(3);
 await expect(page.locator('#devMapImage')).toHaveAttribute('href','./maps/SF1906_E6_14_test1.svg');
 await expect(page.locator('#plotSlotLayer [data-plot-district="twinpeaks"]')).toHaveCount(0);
}
test('byte-identical map with 70 clickable sites and independent old saves; actual selection, undo, reload',async({page},info)=>{
 const s=game();s.players[0].portfolio=['tenement'];s.players[0].workers[0].districtId='sunset';
 const old=createInitialState({rng:()=>.1,boundedDistrictRisks:true}),stable=createInitialState({rng:()=>.1});
 await seed(page,old,OLD);await seed(page,stable,STABLE);await open(page,s);
 await page.locator('.city-board').screenshot({path:info.outputPath('E614-empty.png')});
 await page.locator('#officeBtn').click();await page.locator('[data-start-project="tenement"]').click();
 const hex=page.locator('[data-plot-slot="sunset-6"]');await hex.locator('polygon').click();
 await expect(hex).toHaveClass(/selected/);
 await expect(page.locator('#contextPanel .construction-confirm')).toContainText('участок 6');
 await page.locator('#confirmConstruction').click();
 expect((await saved(page)).constructions[0]).toMatchObject({districtId:'sunset',plotSlot:6,status:'under-construction'});
 await expect(hex).toHaveClass(/occupied/);
 await page.locator('#undoBtn').click();expect((await saved(page)).constructions).toHaveLength(0);
 await page.locator('#officeBtn').click();await page.locator('[data-start-project="tenement"]').click();
 await hex.locator('polygon').click();await page.locator('#confirmConstruction').click();
 await page.reload();await expect(hex).toHaveClass(/occupied/);
 expect((await saved(page)).constructions[0]).toMatchObject({districtId:'sunset',plotSlot:6});
 expect(await raw(page,OLD)).toBe(JSON.stringify(old));expect(await raw(page,STABLE)).toBe(JSON.stringify(stable));
});
test('full 70-site stress view retains tiles, counters and nine representatives without changing the map',async({page},info)=>{
 const s=game();s.constructions=PLOTS.map((p,i)=>con('X'+i,'tenement',p.districtId,p.ordinal,{owner:i%3}));
 s.players.forEach(p=>p.workers.forEach(w=>{w.districtId='marina';}));
 await open(page,s);
 await expect(page.locator('[data-construction-token]')).toHaveCount(70);
 await expect(page.locator('[data-worker-token]')).toHaveCount(9);
 await expect(page.locator('#plotSlotLayer .occupied')).toHaveCount(70);
 await expect(page.locator('#districtCounterLayer')).toHaveAttribute('data-margin-count','0');
 const missing=await page.locator('[data-construction-token]').evaluateAll(els=>els.filter(e=>!e.querySelector('[data-game-tile-footprint]')).map(e=>e.dataset.constructionToken));
 expect(missing).toEqual([]);
 await page.locator('.city-board').screenshot({path:info.outputPath('E614-full.png')});
});
for(const viewport of [{width:390,height:844},{width:932,height:430}]){
 test('real port delivery and reload at '+viewport.width+'×'+viewport.height,async({page},info)=>{
  await page.setViewportSize(viewport);
  const s=game();s.logisticsSupply.pacificmail=['Steel','Steel'];
  s.constructions=[con('F','factory','soma',5,{status:'under-construction',delivered:['Lumber','Masonry','Masonry']})];
  await open(page,s);
  const port=page.locator('[data-delivery-node="pacificmail"]');
  await expect(port.locator('rect[data-stock-material="Steel"]')).toHaveCount(2);
  await expect(page.locator('[data-delivery-node="broadway"] rect[data-stock-material="Masonry"]')).toHaveAttribute('fill','#F5F4F0');
  await expect(page.locator('[data-delivery-supplier="gray-quarry"] rect[data-stock-unlimited]')).toHaveAttribute('fill','#F5F4F0');
  await page.locator('#actionDelivery').click();
  await port.locator('.e614-node-box').click();
  await expect(page.locator('[data-hauler]')).toHaveCount(0);
  await expect(page.locator('.delivery-cost-preview')).toContainText('Найм $1 за рейс · 3 места');
  await page.locator('[data-load="Steel"]').click();await page.locator('[data-load="Steel"]').click();
  await page.locator('#deliveryBeginRoute').click();await page.locator('#deliveryLockRoute').click();
  const f=page.locator('[data-construction-token="F"]');
  await expect(f).toHaveClass(/delivery-drop-available/);
  await f.locator('.game-tile-hit').click();
  await page.locator('[data-drop-id="F"][data-drop-type="Steel"]').click();
  await page.locator('[data-drop-id="F"][data-drop-type="Steel"]').click();
  await page.locator('#deliveryConfirm').click();
  expect((await saved(page)).constructions[0]).toMatchObject({status:'complete',plotSlot:5});
  expect((await saved(page)).logisticsSupply.pacificmail).toEqual([]);
  await expect(port.locator('[data-stock-material]')).toHaveCount(0);
  await expect(port.locator('.stock-empty')).toHaveText('0');
  await page.reload();
  await expect(port).toHaveAttribute('data-stock-count','0');
  await expect(port.locator('[data-stock-material]')).toHaveCount(0);
  await expect(f.locator('[data-game-tile-side="back"]')).toHaveCount(1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  await page.screenshot({path:info.outputPath('E614-mobile-'+viewport.width+'.png')});
 });
}
test('an incompatible save is rejected without replacing the saved party',async({page})=>{
 const s=game();s.districts.sunset.sites=5;await seed(page,s);await page.goto(URL);
 await expect(page.getByRole('heading',{name:'Не удалось открыть сохранение эксперимента'})).toBeVisible();
 expect(await raw(page,KEY)).toBe(JSON.stringify(s));
});

test('district inspection reports the actual capacity and free sites for all 18 buildable districts',async({page})=>{
 const s=game();s.constructions=[con('M1','tenement','marina',1),con('M2','tenement','marina',2)];
 await open(page,s);
 const counts=new Map();
 for(const plot of PLOTS)counts.set(plot.districtId,(counts.get(plot.districtId)||0)+1);
 expect(counts.size).toBe(18);
 for(const [id,capacity] of counts){
  await page.locator('#districtCounterLayer [data-counter-district="'+id+'"] .e614-counter-hit').click();
  const used=id==='marina'?2:0;
  const stats=page.locator('#contextPanel .district-stats');
  await expect(stats.locator('div').filter({hasText:'ПЛОЩАДКИ'}).locator('strong')).toHaveText(used+' / '+capacity);
  await expect(stats.locator('div').filter({hasText:'СВОБОДНО'}).locator('strong')).toHaveText(String(capacity-used));
 }
});

const withoutDisplay=s=>{const {e614WorkerPositions,...game}=s;return game;};
async function center(locator){
 // Centre in view rather than just barely intersecting a scroll container;
 // verify that sticky HUD and other tokens do not intercept the real gesture.
 await locator.evaluate(el=>el.scrollIntoView({block:'center',inline:'center',behavior:'instant'}));
 const circle=locator.locator('circle');
 const b=await circle.boundingBox();expect(b).not.toBeNull();
 const point={x:b.x+b.width/2,y:b.y+b.height/2};
 expect(await locator.evaluate((el,p)=>el.contains(document.elementFromPoint(p.x,p.y)),point),'worker centre must be hittable').toBe(true);
 return point;
}
async function dragTarget(page,district,start){
 const {districtPolygon}=await import('../physical-playtest-e614-map.js');
 const poly=districtPolygon(district);
 return page.evaluate(({poly,start})=>{
  const m=document.querySelector('#workerLayer').getScreenCTM(),inverse=m.inverse();
  function inside(p){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p.y)!==(b[1]>p.y)&&p.x<(b[0]-a[0])*(p.y-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;}
  for(const distance of [38,26,18,12])for(let i=0;i<16;i++){
   const x=start.x+Math.cos(i*Math.PI/8)*distance,y=start.y+Math.sin(i*Math.PI/8)*distance;
   if(x<8||x>innerWidth-8||y<8||y>innerHeight-8)continue;
   if(inside(new DOMPoint(x,y).matrixTransform(inverse)))return {x,y};
  }
  throw Error('No visible target within district');
 },{poly,start});
}
async function mouseDrag(page,start,end){
 await page.mouse.move(start.x,start.y);await page.mouse.down();
 await page.mouse.move(end.x,end.y,{steps:5});await page.mouse.up();
}
test('12 mm loose representative can be dragged twice, stays within the district and persists without a game action',async({page})=>{
 const s=game(),w=s.players[0].workers[0];w.districtId='sunset';
 await open(page,s);
 const token=page.locator('[data-worker-token="'+w.id+'"]');
 const diameter=await token.evaluate(el=>Number(el.querySelector('circle').getAttribute('r'))*2*el.transform.baseVal.getItem(1).matrix.a/(1536/900));
 expect(diameter).toBeCloseTo(12,5);
 const before=await saved(page),initial=await token.getAttribute('transform');
 const start=await center(token),target=await dragTarget(page,'sunset',start);
 await mouseDrag(page,start,target);
 const first=await token.getAttribute('transform');expect(first).not.toBe(initial);
 const firstState=await saved(page);
 expect(firstState.e614WorkerPositions[w.id].districtId).toBe('sunset');
 expect(withoutDisplay(firstState)).toEqual(withoutDisplay(before));
 const again=await center(token),target2=await dragTarget(page,'sunset',again);
 await mouseDrag(page,again,target2);
 const second=await token.getAttribute('transform');expect(second).not.toBe(first);
 expect(withoutDisplay(await saved(page))).toEqual(withoutDisplay(before));
 await page.reload();await expect(token).toHaveAttribute('transform',second);
 const third=await center(token),outside=await page.locator('.city-board').evaluate(el=>{const r=el.getBoundingClientRect();return {x:r.left+3,y:r.top+3};});
 await mouseDrag(page,third,outside);
 const {canPlaceWorker}=await import('../physical-playtest-e614-workers.js');
 expect(canPlaceWorker('sunset',(await saved(page)).e614WorkerPositions[w.id].point)).toBe(true);
 expect(withoutDisplay(await saved(page))).toEqual(withoutDisplay(before));
 await expect(page.locator('#undoBtn')).toBeDisabled();
});
test('real bank visitor is the numbered worker on the tile, temporary peek reveals formula and snaps back without releasing occupancy',async({page},info)=>{
 const s=game(),w=s.players[0].workers[1];s.activeWorkerId=w.id;
 s.constructions=[con('B','bank','civic',1,{owner:1})];await open(page,s);
 const button=page.locator('[data-bank-action="B"]');await button.click();
 const token=page.locator('[data-worker-token="'+w.id+'"]');
 await expect(token).toHaveAttribute('data-worker-building','B');
 await expect(token.locator('text')).toHaveText(String(w.number));
 const state=await saved(page);
 expect(state.actionSpaceOccupancy.B).toBe(0);expect(state.actionSpaceWorkerIds.B).toBe(w.id);
 await expect(page.locator('[data-worker-token]')).toHaveCount(9);
 const rect=page.locator('[data-construction-token="B"] [data-live-piece="action-marker"]');
 await expect(rect).toHaveAttribute('visibility','hidden');
 await expect(button).toBeDisabled();
 const home=await token.getAttribute('transform'),p=await center(token);
 await page.mouse.move(p.x,p.y);await page.mouse.down();await page.mouse.move(p.x+40,p.y-30,{steps:5});
 await expect(token).not.toHaveAttribute('transform',home);
 await page.locator('.city-board').screenshot({path:info.outputPath('E614-bank-peek.png')});
 await page.mouse.up();await expect(token).toHaveAttribute('transform',home);
 expect(await saved(page)).toEqual(state);
 await page.reload();await expect(token).toHaveAttribute('data-worker-building','B');await expect(token).toHaveAttribute('transform',home);
 await expect(button).toBeDisabled();
});
for(const viewport of [{width:390,height:844},{width:932,height:430}]){
 test('actual touch can move loose worker and peek at occupied tile '+viewport.width+'×'+viewport.height,async({page})=>{
  await page.setViewportSize(viewport);
  const s=game(),w=s.players[0].workers[0],bound=s.players[1].workers[0];w.districtId='sunset';bound.used=true;
  s.actionSpaceOccupancy={B:1};s.actionSpaceWorkerIds={B:bound.id};
  s.constructions=[con('B','bank','civic',1,{owner:0})];await open(page,s);
  const client=await page.context().newCDPSession(page);
  await client.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  async function touch(type,p){await client.send('Input.dispatchTouchEvent',{type,touchPoints:p?[{x:p.x,y:p.y,id:1}]:[]});}
  const loose=page.locator('[data-worker-token="'+w.id+'"]'),locked=page.locator('[data-worker-token="'+bound.id+'"]');
  const before=await saved(page),a=await center(loose),b=await dragTarget(page,'sunset',a);
  const home=await loose.getAttribute('transform');
  const scrollBefore=await page.evaluate(()=>[scrollX,scrollY,document.querySelector('.city-board-scroll').scrollLeft]);
  await touch('touchStart',a);
  for(let i=1;i<=5;i++)await touch('touchMove',{x:a.x+(b.x-a.x)*i/5,y:a.y+(b.y-a.y)*i/5});
  await expect(loose).not.toHaveAttribute('transform',home);
  await touch('touchEnd');
  await expect(loose).not.toHaveAttribute('transform',home);
  expect(await page.evaluate(()=>[scrollX,scrollY,document.querySelector('.city-board-scroll').scrollLeft])).toEqual(scrollBefore);
  expect(withoutDisplay(await saved(page))).toEqual(withoutDisplay(before));
  const p=await center(locked),anchor=await locked.getAttribute('transform');
  await touch('touchStart',p);await touch('touchMove',{x:p.x+24,y:p.y-20});
  await expect(locked).not.toHaveAttribute('transform',anchor);
  await touch('touchEnd');await expect(locked).toHaveAttribute('transform',anchor);
  // A cancelled gesture restores the position too.
  await touch('touchStart',p);await touch('touchMove',{x:p.x+22,y:p.y+18});
  await touch('touchCancel');await expect(locked).toHaveAttribute('transform',anchor);
  expect(withoutDisplay(await saved(page))).toEqual(withoutDisplay(before));
  await page.reload();await expect(locked).toHaveAttribute('data-worker-building','B');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
 });
}
test('old owner-only occupancy is shown without inventing a worker number and can be lifted',async({page})=>{
 const s=game();s.constructions=[con('B','bank','civic',1,{owner:0})];s.actionSpaceOccupancy={B:1};
 await open(page,s);
 const legacy=page.locator('[data-worker-building="B"][data-legacy-occupied-worker]');
 await expect(legacy).toHaveCount(1);await expect(legacy.locator('text')).toHaveText('•');
 const before=await saved(page),home=await legacy.getAttribute('transform'),p=await center(legacy);
 await page.mouse.move(p.x,p.y);await page.mouse.down();await page.mouse.move(p.x+40,p.y-25,{steps:4});
 await expect(legacy).not.toHaveAttribute('transform',home);await page.mouse.up();
 await expect(legacy).toHaveAttribute('transform',home);expect(await saved(page)).toEqual(before);
});

for(const viewport of [{width:1440,height:1000},{width:390,height:844},{width:932,height:430}]){
 test('finish warehouse and store surplus in one port Delivery '+viewport.width+'×'+viewport.height,async({page})=>{
  await page.setViewportSize(viewport);
  const s=game(),project=viewport.width===1440?'warehouse':'std_warehouse';
  s.logisticsSupply.pacificmail=['Steel','Steel'];
  s.constructions=[con('W',project,'soma',5,{status:'under-construction',delivered:['Lumber','Masonry']})];
  await open(page,s);
  const before=await saved(page);
  await page.locator('#actionDelivery').click();
  await page.locator('[data-delivery-node="pacificmail"] .e614-node-box').click();
  await expect(page.locator('[data-hauler]')).toHaveCount(0);
  await expect(page.locator('.delivery-cost-preview')).toContainText('Найм $1 за рейс · 3 места');
  await page.locator('[data-load="Steel"]').click();await page.locator('[data-load="Steel"]').click();
  await page.locator('#deliveryBeginRoute').click();
  const tile=page.locator('[data-construction-token="W"]');
  if(viewport.width!==1440){
   await page.locator('#deliveryLockRoute').click();
   await expect(tile).toHaveClass(/delivery-drop-available/);
   await tile.locator('.game-tile-hit').click();
  }
  await expect(page.locator('[data-drop-kind="warehouse"][data-drop-id="W"]')).toHaveCount(0);
  await page.locator('[data-drop-kind="construction"][data-drop-id="W"][data-drop-type="Steel"]').click();
  await expect(page.locator('#deliveryConfirm')).toBeDisabled();
  await expect(page.locator('[data-drop-kind="warehouse"][data-drop-id="W"][data-drop-type="Steel"]')).toBeEnabled();
  await page.locator('[data-drop-kind="warehouse"][data-drop-id="W"][data-drop-type="Steel"]').click();
  await expect(page.locator('#deliveryConfirm')).toBeEnabled();await page.locator('#deliveryConfirm').click();
  const result=await saved(page);
  expect(result.constructions[0]).toMatchObject({status:'complete',materialsDelivered:['Lumber','Masonry','Steel'],warehouseInventory:['Steel'],plotSlot:5});
  expect(result.players[0].capital).toBe(before.players[0].capital-5); // $4 steel + $1 universal hire
  expect(result.players[0].prestige).toBe(before.players[0].prestige+1);
  expect(result.logisticsSupply.pacificmail).toEqual([]);expect(result.activationMainActionUsed).toBe(before.activationMainActionUsed);
  await page.reload();await expect(tile.locator('[data-game-tile-side="back"]')).toHaveCount(1);
  expect((await saved(page)).constructions[0].warehouseInventory).toEqual(['Steel']);
 });
}

for(const viewport of [{width:320,height:700},{width:390,height:844},{width:932,height:430}]){
 test('compact phone header keeps navigation controls usable at '+viewport.width+'×'+viewport.height,async({page},info)=>{
  await page.setViewportSize(viewport);
  const s=game();s.view='hall';s.constructions=[con('M1','tenement','marina',1,{status:'under-construction',delivered:[]})];
  await seed(page,s);await page.goto(URL);
  await expect(page.locator('.version-badge')).toContainText('E6.14-test.1');
  await expect(page.locator('#hallView')).toBeVisible();
  await expect(page.locator('.brand-mobile')).toBeVisible();
  await expect(page.locator('.brand-mobile')).toHaveText('Эпицентр');
  await expect(page.locator('.brand-full')).toBeHidden();
  await expect(page.locator('.version-short')).toBeVisible();
  await expect(page.locator('.version-short')).toHaveText('E6.14-test.1');
  await expect(page.locator('.version-full')).toBeHidden();
  await expect(page.locator('.mobile-object-strip')).toBeHidden();
  const geometry=await page.evaluate(()=>{
   const rect=sel=>{const r=document.querySelector(sel).getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height,cy:r.y+r.height/2};};
   return {title:rect('.brand-mobile'),badge:rect('.version-short'),controls:['#undoBtn','#helpBtn','#settingsBtn'].map(rect),status:rect('.round-hud'),header:rect('.topbar'),overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth};
  });
  const {title,badge,controls,status,header,overflow}=geometry;
  expect(overflow).toBeLessThanOrEqual(1);
  expect(title.right).toBeLessThanOrEqual(badge.left);
  expect(badge.right).toBeLessThanOrEqual(controls[0].left);
  for(const button of controls){
   expect(Math.abs(button.cy-title.cy)).toBeLessThan(3);
   expect(button.width).toBeGreaterThanOrEqual(36);
   expect(button.height).toBeGreaterThanOrEqual(36);
   expect(button.right).toBeLessThanOrEqual(header.right);
  }
  if(viewport.width<=640){
   expect(status.top).toBeGreaterThanOrEqual(controls[0].bottom);
   expect(header.height).toBeLessThan(104);
  }else expect(header.height).toBeLessThan(60);
  const original=await raw(page,KEY);
  await expect(page.locator('#undoBtn')).toBeDisabled();
  await page.locator('#helpBtn').click();
  await expect(page.locator('#toast')).toContainText('City Hall');
  await page.locator('#settingsBtn').click();
  await expect(page.locator('#settingsDrawer')).toHaveClass(/open/);
  await page.locator('#settingsDrawer [data-close-drawer]').click();
  await expect(page.locator('#settingsDrawer')).not.toHaveClass(/open/);
  expect(await raw(page,KEY)).toBe(original);
  await page.screenshot({path:info.outputPath('E614-compact-header-'+viewport.width+'.png')});
  await page.locator('.nav-btn[data-view="city"]').click();
  await expect(page.locator('#districtCounterLayer [data-counter-kind]')).toHaveCount(54);
  await expect(page.locator('.mobile-object-strip')).toBeVisible();
  await expect(page.locator('[data-mobile-object="M1"]')).toBeVisible();
  const strip=await page.locator('.mobile-object-strip').boundingBox(),hud=await page.locator('.round-hud').boundingBox(),actions=await page.locator('.top-actions').boundingBox();
  expect(strip.y).toBeGreaterThanOrEqual(Math.max(hud.y+hud.height,actions.y+actions.height)-1);
  expect(strip.width).toBeGreaterThan(viewport.width*.9);
 });
}
test('E614 desktop keeps full title and playtest version',async({page})=>{
 await page.setViewportSize({width:1366,height:768});
 await open(page,game());
 await expect(page.locator('.brand-full')).toBeVisible();
 await expect(page.locator('.brand-full')).toHaveText('San Francisco 1906');
 await expect(page.locator('.brand-mobile')).toBeHidden();
 await expect(page.locator('.version-full')).toBeVisible();
 await expect(page.locator('.version-short')).toBeHidden();
});

test('E614 Bureau action creates visible contract token, uses representative, pays original owner and reloads',async({page})=>{
 const s=game();s.constructions=[con('BU','bureau','civic',1,{owner:1}),con('BU2','bureau','civic',3)];
 await open(page,s);
 const badge=page.locator('#playersBar [data-office="0"] [data-bureau-contract]');
 await expect(badge).toHaveCount(0);
 await expect(page.locator('[data-construction-token="BU"] [data-worker-formula="land-contract"]')).toContainText('$0');
 await page.locator('[data-bureau-action="BU"]').click();
 expect((await saved(page)).players[0].bureauContracts).toBe(1);
 expect((await saved(page)).players[0].workersLeft).toBe(2);
 expect((await saved(page)).players[1].capital).toBe(s.players[1].capital+1);
 await expect(badge).toBeVisible();
 await expect(page.locator('[data-bureau-action="BU2"]')).toBeDisabled();
 await page.reload();await expect(badge).toBeVisible();
 expect((await saved(page)).players[0].bureauContracts).toBe(1);
});
for(const viewport of [{width:1440,height:1000},{width:390,height:844},{width:932,height:430}]){
 test('E614 saved Bureau contract pays $0 for $6 land, keeps standard fee and consumes token after confirmed build '+viewport.width+'×'+viewport.height,async({page})=>{
  await page.setViewportSize(viewport);
  const s=game();s.players[0].bureauContracts=1;s.players[0].capital=2;s.districts.civic.landValue=6;
  await open(page,s);
  const badge=page.locator('#playersBar [data-office="0"] [data-bureau-contract]');
  await expect(badge).toBeVisible();
  await page.locator('[data-standard-build="std_warehouse"]').click();
  const hex=page.locator('[data-plot-slot="civic-3"]');
  await hex.locator('polygon').click();
  const confirmation=page.locator('#contextPanel .construction-confirm');
  await expect(confirmation).toContainText('Земля: $0 (контракт бюро)');
  await expect(confirmation).toContainText('Сбор за оформление: $2');
  expect((await saved(page)).players[0].bureauContracts).toBe(1);
  await page.locator('#confirmConstruction').click();
  const after=await saved(page);
  expect(after.players[0].capital).toBe(0);
  expect(after.players[0].bureauContracts).toBe(0);
  expect(after.constructions[0]).toMatchObject({projectId:'std_warehouse',plotSlot:3,districtId:'civic',status:'under-construction',materialsDelivered:[]});
  await expect(badge).toHaveCount(0);
  await page.reload();await expect(hex).toHaveClass(/occupied/);
  expect((await saved(page)).players[0].bureauContracts).toBe(0);
 });
}

for(const viewport of [{width:1440,height:1000},{width:390,height:844},{width:932,height:430}]){
 test('E614 universal carrier automatically loads three cubes from old save; no fourth or second delivery; fixed $1 hire '+viewport.width+'×'+viewport.height,async({page},info)=>{
  await page.setViewportSize(viewport);
  const s=game();s.haulersUsed=['dray2a','dray2b','wagon3a','wagon3b','heavy4','freight5','standard'];
  s.players[0].bureauContracts=1;s.logisticsSupply.pacificmail=['Lumber','Lumber','Lumber','Lumber'];
  s.constructions=[con('W','warehouse','soma',5,{warehouseInventory:[]})];
  await open(page,s);
  const before=await saved(page);expect(before.haulersUsed).toEqual(s.haulersUsed);
  await page.locator('#actionDelivery').click();
  await page.locator('[data-delivery-node="pacificmail"] .e614-node-box').click();
  await expect(page.locator('[data-hauler],.hauler-grid')).toHaveCount(0);
  await expect(page.locator('.delivery-cost-preview')).toContainText('Найм $1 за рейс · 3 места');
  const lumber=page.locator('[data-load="Lumber"]');
  for(let n=1;n<=3;n++){
   await expect(lumber).toBeEnabled();await lumber.click();
   await expect(page.locator('.cargo-box')).toContainText('Груз '+n+'/3');
   await expect(page.locator('.delivery-cost-preview')).toContainText('Найм $1 за рейс · 3 места');
  }
  await expect(lumber).toBeDisabled();
  await expect(page.locator('.delivery-cost-preview')).toContainText('Материалы $3');
  await page.screenshot({path:info.outputPath('E614-carrier-load-'+viewport.width+'.png')});
  await page.locator('#deliveryBeginRoute').click();
  const tile=page.locator('[data-construction-token="W"]');
  if(viewport.width!==1440){
   await expect(page.locator('.ux3-route-price')).toContainText('Найм $1 · 3 места');
   await page.locator('#deliveryLockRoute').click();
   await expect(tile).toHaveClass(/delivery-drop-available/);await tile.locator('.game-tile-hit').click();
   await expect(page.locator('.ux3-unload-footer')).toContainText('Найм $1 · 3 места');
  }else await expect(page.locator('.delivery-total')).toContainText('Найм $1 · 3 места');
  const drop=page.locator('[data-drop-kind="warehouse"][data-drop-id="W"][data-drop-type="Lumber"]');
  for(let n=0;n<3;n++)await drop.click();
  await expect(page.locator('#deliveryConfirm')).toContainText('$4');await page.locator('#deliveryConfirm').click();
  const result=await saved(page);
  expect(result.players[0].capital).toBe(before.players[0].capital-4);
  expect(result.players[0].bureauContracts).toBe(1);expect(result.haulersUsed).toEqual(s.haulersUsed);
  expect(result.constructions[0].warehouseInventory).toEqual(['Lumber','Lumber','Lumber']);
  expect(result.logisticsSupply.pacificmail).toEqual(['Lumber']);
  await expect(page.locator('#actionDelivery')).toBeDisabled();
  await page.reload();await expect(tile).toHaveCount(1);await expect(page.locator('#actionDelivery')).toBeDisabled();
  expect((await saved(page)).constructions[0].warehouseInventory).toEqual(['Lumber','Lumber','Lumber']);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
 });
}

for(const viewport of [{width:1440,height:1000},{width:390,height:844},{width:932,height:430}]){
 test('E614 generic foreign building visit pays owner once, leaves client price, undo and reload work '+viewport.width+'×'+viewport.height,async({page})=>{
  await page.setViewportSize(viewport);
  const s=game();s.constructions=[con('AD','ad_agency','civic',1,{owner:1}),con('CL','club','civic',3,{owner:1})];
  await open(page,s);
  const hint=page.locator('.visitor-rule');
  await expect(hint).toContainText('владельцу +$1 из банка');
  const before=await saved(page),ad=page.locator('[data-advertising-action="AD"]');
  await ad.click();
  let after=await saved(page);
  expect(after.players[0].capital).toBe(before.players[0].capital-2);
  expect(after.players[1].capital).toBe(before.players[1].capital+1);
  expect(after.players[0].advertisingIncomeBonus).toBe(2);
  expect(after.actionSpaceOccupancy.AD).toBe(0);
  expect(after.log.filter(e=>e.msg.includes('из банка за посещение'))).toHaveLength(1);
  await expect(ad).toBeDisabled();
  await page.locator('#undoBtn').click();
  let undone=await saved(page);expect(undone.players.map(p=>p.capital)).toEqual(before.players.map(p=>p.capital));
  expect(undone.actionSpaceOccupancy.AD).toBeUndefined();
  const club=page.locator('[data-club-action="CL"]');await expect(club).toContainText('Ужин $1 в банк');await club.click();
  after=await saved(page);expect(after.players[0].capital).toBe(before.players[0].capital-1);
  expect(after.players[1].capital).toBe(before.players[1].capital+1);
  expect(after.actionSpaceOccupancy.CL).toBe(0);
  expect(after.log.filter(e=>e.msg.includes('из банка за посещение'))).toHaveLength(1);
  await page.reload();await expect(club).toBeDisabled();
  expect((await saved(page)).players[1].capital).toBe(after.players[1].capital);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
 });
}

for(const viewport of [{width:1440,height:1000},{width:390,height:844},{width:932,height:430}]){
 test('E614 concise building cards and accessible common rules at '+viewport.width+'×'+viewport.height,async({page})=>{
  await page.setViewportSize(viewport);
  const s=game();s.view='hall';s.market=s.market.map((m,i)=>({...m,id:['sailorlodging','steam_bakery','tenement','insurance','skyscraper'][i]}));
  s.selectedMarketUid=s.market[0].uid;s.selectedProjectId='sailorlodging';
  s.players[0].portfolio=['sailorlodging','steam_bakery','bureau','tenement','insurance'];
  s.constructions=[con('SL','sailorlodging','marina',1),con('BU','bureau','civic',1)];
  await seed(page,s);await page.goto(URL);
  await expect(page.locator('.version-badge')).toContainText('E6.14-test.1');
  const market=page.locator('#projectMarket'),sailor=market.locator('.project-card').filter({hasText:'Матросская ночлежка'});
  await expect(sailor.locator('.card-rules')).toContainText('законно +$2 или незаконно +$6');
  await expect(sailor).not.toContainText('★');
  await expect(sailor.locator('.card-income')).toContainText('$1/год');
  const bakery=market.locator('.project-card').filter({hasText:'Паровая пекарня'});
  await expect(bakery.locator('.card-rules')).toContainText('непроданный хлеб портится');
  await expect(bakery).not.toContainText('штраф');
  const simple=market.locator('.project-card').filter({hasText:'Арендные резиденции'});
  await expect(simple.locator('.card-rules')).toHaveCount(0);await expect(simple.locator('.card-requirement-band')).toHaveCount(0);
  await expect(simple.locator('.card-income')).toContainText('$2/год');
  await expect(market.locator('.project-card').filter({hasText:'Страховая компания'}).locator('.card-rules')).toHaveCount(0);
  await expect(market.locator('.project-card').filter({hasText:'Стальной деловой небоскрёб'}).locator('.card-requirement-band')).toContainText('Земля 3+');
  expect(await market.locator('.card-rule span').evaluateAll(els=>els.every(e=>e.scrollHeight<=e.clientHeight+1))).toBe(true);
  await sailor.locator('.project-title').click();
  await expect(page.locator('#contextPanel')).toContainText('незаконно +$6');
  await expect(page.locator('#contextPanel')).not.toContainText('★★★');
  if(await page.locator('#contextClose').isVisible())await page.locator('#contextClose').click();
  const before=await saved(page);
  await page.locator('#settingsBtn').click();
  await page.locator('#e614CommonRules summary').click();
  await expect(page.locator('#e614CommonRules')).toHaveAttribute('open','');
  await expect(page.locator('#e614CommonRules')).toContainText('если уже 3 ★');
  await expect(page.locator('#e614CommonRules')).toContainText('каждый непроданный хлеб');
  await page.locator('#settingsDrawer [data-close-drawer]').click();
  await page.locator('#officeBtn').click();
  const office=page.locator('#officeContent'),hand=office.locator('.hand-card').filter({hasText:'Строительное бюро'});
  await expect(hand.locator('.card-rules')).toContainText('платная земля $0');
  await expect(hand.locator('.card-rules')).not.toContainText('−$2');
  const builtSailor=office.locator('.construction-card.completed').filter({hasText:'Матросская ночлежка'});
  await expect(builtSailor).toContainText('незаконно +$6');await expect(builtSailor).not.toContainText('★');
  await expect(builtSailor).not.toContainText('арест');
  await page.locator('#officeDrawer [data-close-drawer]').click();
  expect((await saved(page)).players).toEqual(before.players);
  expect((await saved(page)).constructions).toEqual(before.constructions);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
 });
}
