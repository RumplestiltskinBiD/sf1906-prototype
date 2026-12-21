import {test,expect} from '@playwright/test';
import {createInitialState,projectById,DISTRICTS} from '../game-core.js';

const EXP='sf1906_physical_playtest_v1';
const URL='/?playtest=physical';
const groups='#districtCounterLayer [data-counter-district]';
function game(){
 const s=createInitialState({rng:()=>.1,boundedDistrictRisks:true});
 s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;
 s.developmentSlotsUsed=[0,0,0];s.activationMainActionUsed=false;
 s.newsCurrentIds=['H03'];s.newsF04Notices=null;s.newsE01Contracts=null;
 s.players.forEach(p=>{p.capital=50;});s.constructions=[];
 s.activeWorkerId=s.players[0].workers[0].id;
 return s;
}
async function seed(page,s,key=EXP){
 await page.addInitScript(({key,value})=>{
  if(localStorage.getItem(key)===null)localStorage.setItem(key,value);
 },{key,value:JSON.stringify(s)});
}
async function checkGroups(page,s){
 await expect(page.locator(groups)).toHaveCount(18);
 await expect(page.locator(groups+' [data-counter-kind]')).toHaveCount(54);
 const actual=await page.locator(groups).evaluateAll(els=>els.map(g=>({
  id:g.dataset.counterDistrict,
  values:Array.from(g.querySelectorAll('[data-counter-kind]'),e=>[e.dataset.counterKind,Number(e.dataset.counterValue)])
 })));
 const expected=DISTRICTS.filter(d=>d.buildable!==false).map(d=>{
  const x=s.districts[d.id];
  return {id:d.id,values:[['land',x.landValue],['fire',x.fireRisk],['earthquake',x.earthquakeRisk]]};
 });
 expect(actual).toEqual(expected);
}
async function checkCollisions(page){
 const collisions=await page.evaluate(()=>{
  const groupRects=[...document.querySelectorAll('#districtCounterLayer .district-counter-back')].map(e=>e.getBoundingClientRect());
  const other=[...document.querySelectorAll('#districtMetaLayer > *, #plotSlotLayer > *, #supplyNodeLayer > *, #constructionLayer > *, #workerLayer > *, #e03TokenLayer > *, #callBuildingNode')].map(e=>e.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0);
  const hits=(a,b)=>a.left<b.right-.25&&a.right>b.left+.25&&a.top<b.bottom-.25&&a.bottom>b.top+.25;
  return groupRects.flatMap((r,i)=>[
   ...groupRects.slice(0,i).flatMap((q,j)=>hits(r,q)?['group '+i+'/'+j]:[]),
   ...other.flatMap((q,j)=>hits(r,q)?['object '+i+'/'+j]:[])
  ]);
 });
 expect(collisions).toEqual([]);
}
test.beforeEach(async({page})=>{
 page.on('pageerror',error=>{throw error;});
});
test('all 54 counters are always on the experimental map, with empty zero and ten',async({page})=>{
 const s=game();s.districts.civic.fireRisk=10;s.districts.civic.earthquakeRisk=0;
 await seed(page,s);await page.goto(URL);
 await checkGroups(page,s);
 const civic=page.locator(groups+'[data-counter-district="civic"]');
 await expect(civic.locator('[data-counter-kind="fire"]')).toHaveClass(/counter-filled/);
 await expect(civic.locator('[data-counter-kind="fire"] .counter-number')).toHaveText('10');
 await expect(civic.locator('[data-counter-kind="earthquake"]')).toHaveClass(/counter-empty/);
 await expect(civic.locator('[data-counter-kind="earthquake"] .counter-number')).toHaveText('0');
 await expect(page.locator('#districtCounterLegend')).toBeVisible();
 await checkCollisions(page);
 await page.locator('#riskViewBtn').click();
 await checkGroups(page,s);await checkCollisions(page);
 await page.locator('[data-district="missionbay"]').click();
 await expect(page.locator('#contextPanel .district-risk-panel')).toContainText('У 2 / 10');
});
test('actual construction updates map counter, undo restores it and reload preserves it',async({page})=>{
 const s=game();
 s.constructions=[{id:'H',playerId:0,projectId:'tenement',districtId:'civic',status:'under-construction',
 startedRound:1,completedRound:null,warehouseInventory:[],materialsDelivered:[...projectById('tenement').materials]}];
 await seed(page,s);await page.goto(URL);
 const fire=page.locator(groups+'[data-counter-district="civic"] [data-counter-kind="fire"]');
 await expect(fire).toHaveAttribute('data-counter-value','0');
 await page.locator('#officeBtn').click();await page.locator('[data-complete-build="H"]').click();
 await expect(fire).toHaveAttribute('data-counter-value','1');
 const close=page.locator('#officeDrawer [data-close-drawer]');
 if(await close.isVisible())await close.click();
 await page.locator('#undoBtn').click();
 await expect(fire).toHaveAttribute('data-counter-value','0');
 await page.locator('#officeBtn').click();await page.locator('[data-complete-build="H"]').click();
 await page.reload();await expect(fire).toHaveAttribute('data-counter-value','1');
 await checkCollisions(page);
});
for(const viewport of [{width:390,height:844},{width:932,height:430}]){
 test('mobile groups survive overview, detail zoom and map scroll '+viewport.width+'×'+viewport.height,async({page})=>{
  await page.setViewportSize(viewport);
  const s=game();await seed(page,s);await page.goto(URL);
  await checkGroups(page,s);await checkCollisions(page);
  await page.locator('#mapZoomDetail').click();
  await checkGroups(page,s);await checkCollisions(page);
  const scroll=page.locator('#cityBoardScroll');
  await scroll.evaluate(el=>{el.scrollLeft=el.scrollWidth-el.clientWidth;});
  await checkGroups(page,s);
  await page.locator('#mapZoomFit').click();
  await checkGroups(page,s);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
 });
}
test('densely occupied districts retain all groups without covering live map objects',async({page})=>{
 const s=game();
 for(const d of DISTRICTS.filter(d=>d.buildable!==false)){
  for(let i=0;i<5;i++){
   const pr=i%2?'warehouse':'tenement';
   s.constructions.push({id:d.id+i,playerId:i%3,projectId:pr,districtId:d.id,
     status:'complete',startedRound:1,completedRound:1,warehouseInventory:pr==='warehouse'?['Lumber','Masonry','Steel']:[],
     materialsDelivered:[...projectById(pr).materials]});
  }
 }
 await seed(page,s);await page.goto(URL);
 await checkGroups(page,s);await checkCollisions(page);
});
test('normal game has no experimental counter groups',async({page})=>{
 const s=createInitialState({rng:()=>.1});
 s.phase='development';s.view='city';s.developmentPlayer=0;
 await seed(page,s,'sf1906_phase1_ui_v030a');await page.goto('/');
 await expect(page.locator(groups)).toHaveCount(0);
 await expect(page.locator('#districtCounterLegend')).toBeHidden();
});
