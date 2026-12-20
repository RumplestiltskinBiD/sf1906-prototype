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
  await page.locator('#actionDelivery').click();
  await page.locator('[data-delivery-node="pacificmail"] .e614-node-box').click();
  await page.locator('[data-hauler="dray2a"]').click();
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
  await page.reload();await expect(f.locator('[data-game-tile-side="back"]')).toHaveCount(1);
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
