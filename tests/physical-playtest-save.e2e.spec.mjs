import {test,expect} from '@playwright/test';
import {createInitialState,projectById,districtRisk,enableBoundedDistrictRisks} from '../game-core.js';

const STABLE='sf1906_phase1_ui_v030a';
const EXP='sf1906_physical_playtest_v1';
const URL='/?playtest=physical';
const IMPORT=URL+'&import=legacy';
test.beforeEach(async({page},info)=>{
 if(!info.title.includes('damaged'))page.on('pageerror',error=>{throw error;});
});
function game(){
 const s=createInitialState({rng:()=>.1});
 s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;
 s.developmentSlotsUsed=[0,0,0];s.activationMainActionUsed=false;
 s.newsCurrentIds=['H03'];s.newsF04Notices=null;s.newsE01Contracts=null;
 s.players.forEach(p=>{p.capital=50;});s.constructions=[];
 s.activeWorkerId=s.players[0].workers[0].id;
 return s;
}
function build(id,projectId,status='complete'){
 return {id,playerId:0,projectId,districtId:'civic',status,startedRound:1,
  completedRound:status==='complete'?1:null,warehouseInventory:[],
  materialsDelivered:[...projectById(projectId).materials]};
}
async function seed(page,key,value){
 await page.addInitScript(({key,value})=>{
  if(localStorage.getItem(key)===null)localStorage.setItem(key,value);
 },{key,value:JSON.stringify(value)});
}
const raw=(page,key)=>page.evaluate(key=>localStorage.getItem(key),key);
const saved=async(page,key=EXP)=>JSON.parse(await raw(page,key));

test('fresh experimental game does not automatically copy or modify stable party',async({page})=>{
 const s=game();s.players[0].capital=432;
 await seed(page,STABLE,s);
 await page.goto(URL);
 await expect(page.locator('.version-badge')).toContainText('PLAYTEST');
 await expect.poll(async()=>!!await raw(page,EXP)).toBe(true);
 const x=await saved(page);expect(x.districtRiskModel).toBe('bounded-v1');
 expect(x.players[0].capital).not.toBe(432);
 expect(await raw(page,STABLE)).toBe(JSON.stringify(s));
 await page.reload();
 expect((await saved(page)).districtRiskModel).toBe('bounded-v1');
});
test('copy legacy party once, complete a site, undo exact P and reload without re-copy',async({page})=>{
 const s=game();s.constructions=[build('S','std_fire'),build('H','tenement','under-construction')];
 const old=districtRisk(s,'civic');
 expect(old.fire.net).toBe(-1);
 await seed(page,STABLE,s);await page.goto(IMPORT);
 await expect(page.locator('.version-badge')).toContainText('PLAYTEST');
 let x=await saved(page);
 expect(x.districts.civic.fireRisk).toBe(0);
 expect(x.players[0].capital).toBe(50);
 await page.locator('#officeBtn').click();
 await page.locator('[data-complete-build="H"]').click();
 x=await saved(page);expect(x.districts.civic.fireRisk).toBe(1);
 expect(x.constructions.find(c=>c.id==='H').status).toBe('complete');
 const close=page.locator('#officeDrawer [data-close-drawer]');
 if(await close.isVisible())await close.click();
 await expect(page.locator('#undoBtn')).toBeEnabled();
 await page.locator('#undoBtn').click();
 x=await saved(page);expect(x.districts.civic.fireRisk).toBe(0);
 expect(x.constructions.find(c=>c.id==='H').status).toBe('under-construction');
 await page.locator('#officeBtn').click();
 await page.locator('[data-complete-build="H"]').click();
 await page.reload();
 x=await saved(page);expect(x.districts.civic.fireRisk).toBe(1);
 expect(x.constructions.find(c=>c.id==='H').status).toBe('complete');
 expect(await raw(page,STABLE)).toBe(JSON.stringify(s));
});
for(const viewport of [{width:390,height:844},{width:932,height:430}]){
 test('bounded risk panel uses actual 0–10 values on '+viewport.width+'×'+viewport.height,async({page})=>{
  await page.setViewportSize(viewport);
  const s=game();await seed(page,STABLE,s);
  await page.goto(IMPORT);
  await page.locator('#riskViewBtn').click();
  await page.locator('[data-district="missionbay"]').click();
  const panel=page.locator('#contextPanel .district-risk-panel');
  await expect(panel).toBeVisible();
  await expect(panel).toContainText('У 2 / 10');
  await expect(panel).toContainText('П 0 / 10');
  await expect(panel).toContainText('без запаса');
  await expect(panel).not.toContainText('без верхнего лимита');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
 });
}
test('reset experimental party preserves ordinary game and older save key',async({page})=>{
 const s=game();await seed(page,STABLE,s);
 const older='sf1906_phase1_ui_v028';
 await seed(page,older,{version:'0.28',marker:'do not delete'});
 await page.goto(IMPORT);
 await page.locator('#settingsBtn').click();
 page.once('dialog',d=>d.accept());
 await page.locator('#newGameBtn').click();
 await expect.poll(async()=> (await saved(page))?.phase).toBe('draft');
 expect((await saved(page)).districtRiskModel).toBe('bounded-v1');
 expect(await raw(page,STABLE)).toBe(JSON.stringify(s));
 expect(await raw(page,older)).toBe(JSON.stringify({version:'0.28',marker:'do not delete'}));
});
test('damaged experimental save fails closed instead of resetting it',async({page})=>{
 const s=createInitialState({rng:()=>.1,boundedDistrictRisks:true});
 s.districts.civic.fireRisk=11;
 await seed(page,EXP,s);
 await page.goto(URL);
 await expect(page.getByRole('heading',{name:'Не удалось открыть сохранение эксперимента'})).toBeVisible();
 expect(await raw(page,EXP)).toBe(JSON.stringify(s));
});

test('bounded construction preview clips at ten and shows no phantom overflow',async({page})=>{
 const s=game();enableBoundedDistrictRisks(s);s.players[0].portfolio=['tenement'];
 s.players[0].workers[0].districtId='civic';s.districts.soma.fireRisk=10;
 await seed(page,EXP,s);await page.goto(URL);
 await page.locator('#officeBtn').click();
 await page.locator('[data-start-project="tenement"]').click();
 // Stage 4: a real selectable hex now occupies the old district centre.
 // Click the intended plot rather than forcing a click through that layer.
 const hex=page.locator('[data-plot-slot="soma-5"]');
 await hex.locator('polygon').click();
 await expect(hex).toHaveClass(/selected/);
 await expect(page.locator('#contextPanel .construction-confirm')).toContainText('участок 5');
 const preview=page.locator('#contextPanel .risk-preview-box');
 await expect(preview).toBeVisible();
 await expect(preview).toContainText('П 10 → 10');
 await expect(preview).toContainText('Часть изменения теряется на границе 0–10');
 await expect(preview).not.toContainText('overflow');
 expect((await saved(page)).districts.soma.fireRisk).toBe(10);
});
