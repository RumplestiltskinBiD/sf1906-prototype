import {test,expect} from '@playwright/test';
import {createInitialState,projectById,districtNeighbors} from '../game-core.js';
const URL='/?playtest=physical&layout=e614&ui=map-first';
const LEGACY='sf1906_physical_playtest_e614_v1',KEY='sf1906_physical_playtest_e614_map_first_v1';
function game(){
 const s=createInitialState({rng:()=>.1,boundedDistrictRisks:true,physicalLayout:'E6.14-test.1'});
 if(s.newsH02Incident)s.newsH02Incident.resolvedRound=s.round;
 s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;s.developmentSlotsUsed=[0,0,0];s.activationMainActionUsed=false;s.activeWorkerId=s.players[0].workers[0].id;
 s.newsCurrentIds=['H03'];s.newsF04Notices=null;s.newsE01Contracts=null;s.newsLastResolvedRound=0;
 s.players.forEach(p=>p.capital=50);s.players[0].workers[1].districtId='marina';s.players[0].portfolio=['tenement'];
 s.constructions=[{id:'W',projectId:'std_warehouse',districtId:'soma',plotSlot:5,playerId:0,status:'complete',startedRound:1,completedRound:1,materialsDelivered:[...projectById('std_warehouse').materials],warehouseInventory:[]}];
 s.logisticsSupply={broadway:['Lumber','Masonry'],pacificmail:['Lumber','Masonry','Steel'],southernpacific:['Lumber'],chinabasin:['Masonry'],unioniron:['Steel']};s.haulersUsed=[];return s;
}
async function seed(page,s,key=LEGACY){await page.addInitScript(({key,value})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,value);},{key,value:JSON.stringify(s)});}
const saved=(page,key=KEY)=>page.evaluate(k=>localStorage.getItem(k),key);
const camera=page=>page.evaluate(()=>{
 const v=document.getElementById('cityBoardScroll'),r=v.getBoundingClientRect(),b=document.querySelector('.city-board').getBoundingClientRect();
 return {x:(r.left+v.clientWidth/2-b.left)/b.width,y:(r.top+v.clientHeight/2-b.top)/b.height,w:b.width,h:b.height,vw:v.clientWidth,vh:v.clientHeight,zoom:Number(v.dataset.cameraZoom)};
});
async function centered(page,selector){
 await expect.poll(()=>page.evaluate(sel=>{
  const v=document.getElementById('cityBoardScroll'),b=document.querySelector(sel)?.getBoundingClientRect(),r=v.getBoundingClientRect();if(!b)return false;
  const x=b.left+b.width/2,y=b.top+b.height/2;
  const dx=x-r.left-v.clientWidth/2,dy=y-r.top-v.clientHeight/2;
  return x>=r.left-1&&x<=r.right+1&&y>=r.top-1&&y<=r.bottom+1
   &&(Math.abs(dx)<4||v.scrollLeft<=1||v.scrollLeft+v.clientWidth>=v.scrollWidth-1)
   &&(Math.abs(dy)<4||v.scrollTop<=1||v.scrollTop+v.clientHeight>=v.scrollHeight-1);
 },selector)).toBe(true);
}
async function mapUncovered(page){
 const v=await page.locator('#cityBoardScroll').boundingBox();
 const side=await page.locator('.map-first-sidebar').boundingBox();
 expect(v.width).toBeGreaterThan(180);expect(v.height).toBeGreaterThan(95);
 expect(Math.min(v.x+v.width,side.x+side.width)-Math.max(v.x,side.x)<=1||Math.min(v.y+v.height,side.y+side.height)-Math.max(v.y,side.y)<=1).toBe(true);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.documentElement.scrollHeight<=innerHeight+1)).toBe(true);
 return v;
}
for(const viewport of [{width:1366,height:768},{width:390,height:844},{width:932,height:430}]){
 const mobile=viewport.width<1000;
 test('real game shell, fixed map, camera, office and read-only copy '+viewport.width+'×'+viewport.height,async({browser},info)=>{
  const context=await browser.newContext({viewport,hasTouch:mobile,isMobile:mobile}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  const s=game();await seed(page,s);await page.goto(URL);
  await expect(page.locator('.version-badge')).toHaveText('E6.14 · UX 2');
  await expect(page.locator('[data-plot-slot]')).toHaveCount(70);
  await expect(page.locator('[data-worker-token]')).toHaveCount(9);
  await expect(page.locator('#workerDock')).toBeVisible();
  await expect(page.locator('#cityActions .worker-selector')).toBeHidden();
  await expect.poll(async()=> (await camera(page)).zoom).toBe(1);
  const original=await saved(page,LEGACY);
  expect(original).toBe(JSON.stringify(s));
  expect(JSON.parse(await saved(page)).constructions[0].id).toBe('W');
  const v=await mapUncovered(page);
  await page.locator('#mapFirstCollapse').click();
  await expect.poll(async()=>{const r=await page.locator('#cityBoardScroll').boundingBox();return viewport.width===390?r.height>v.height+30:r.width>v.width+100;}).toBe(true);
  await page.locator('#mapFirstCollapse').click();
  await page.locator('#mapZoomDetail').click();await page.locator('#mapZoomDetail').click();
  const c=await camera(page);expect(c.x).toBeCloseTo(.5,2);expect(c.y).toBeCloseTo(.5,2);
  await page.locator('#mapZoomDetail').click();
  const bigger=await camera(page);expect(bigger.w).toBeGreaterThan(c.w*1.35);expect(bigger.x).toBeCloseTo(c.x,2);expect(bigger.y).toBeCloseTo(c.y,2);
  if(mobile){
   await page.locator('#mapZoomMinus').click();
   const cdp=await context.newCDPSession(page),r=await page.locator('#cityBoardScroll').boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2,before=await camera(page);
   const points=d=>[{x:x-d,y,id:0},{x:x+d,y,id:1}];
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points(25)});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:points(39)});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:points(43)});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await expect.poll(async()=> (await camera(page)).w).toBeGreaterThan(before.w*1.2);
   const after=await camera(page);expect(after.x).toBeCloseTo(before.x,2);expect(after.y).toBeCloseTo(before.y,2);
  }
  await page.locator('#mapZoomFit').click();
  await page.locator('[data-dock-worker="P1W2"]').click();await centered(page,'[data-worker-token="P1W2"]');
  expect(JSON.parse(await saved(page)).activeWorkerId).toBe('P1W2');
  await page.locator('#officeBtn').click();await expect(page.locator('#officeDrawer')).toHaveClass(/open/);
  await page.locator('[data-office-map-object="W"]').click();await centered(page,'[data-construction-token="W"]');
  await expect(page.locator('#officeDrawer')).not.toHaveClass(/open/);
  await expect(page.locator('#contextPanel .focused-object-detail')).toContainText('Склад');
  await mapUncovered(page);
  await page.locator('[data-map-first-tab="actions"]').click();
  const panel=page.locator('.map-first-panel-scroll');
  await page.locator(".map-first-action-directory summary").click();
  const beforeScroll=await page.locator('#cityBoardScroll').boundingBox();
  await panel.evaluate(el=>el.scrollTop=el.scrollHeight);
  expect(await panel.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
  expect(await page.locator('#cityBoardScroll').boundingBox()).toEqual(beforeScroll);
  // Real UI action; only the copied party is written.
  await page.locator('[data-dock-worker="P1W1"]').click();
  await page.locator('#actionMoveWorker').click();
  const district=districtNeighbors('civic').find(id=>id==='western')||districtNeighbors('civic')[0];
  const target=page.locator('#districtCounterLayer [data-district="'+district+'"]');
  // Counter groups' actual attribute is data-counter-district.
  const mark=page.locator('#districtCounterLayer [data-counter-district="'+district+'"]');
  if(await mark.count())await mark.first().press('Enter');
  else if(await target.count())await target.first().press('Enter');
  else await page.locator('#mapDistricts [data-district="'+district+'"] path').click({force:true});
  await expect.poll(async()=>JSON.parse(await saved(page)).players[0].workers[0].districtId).toBe(district);
  expect(JSON.parse(await saved(page)).activationMainActionUsed).toBe(true);
  await page.reload();await expect(page.locator('.version-badge')).toHaveText('E6.14 · UX 2');
  expect(JSON.parse(await saved(page)).players[0].workers[0].districtId).toBe(district);
  expect(await saved(page,LEGACY)).toBe(original);
  await page.screenshot({path:info.outputPath('real-shell-'+viewport.width+'.png')});
  expect(errors).toEqual([]);await context.close();
 });
}
test('incompatible original save is refused without replacing it',async({page})=>{
 const s=game();s.districts.sunset.sites=5;await seed(page,s);await page.goto(URL);
 await expect(page.getByRole('heading',{name:'Не удалось открыть сохранение эксперимента'})).toBeVisible();
 expect(await saved(page,LEGACY)).toBe(JSON.stringify(s));expect(await saved(page)).toBeNull();
});
test('new mode keeps the actual original playtest URL independent',async({page})=>{
 const s=game();await seed(page,s);await page.goto('/?playtest=physical&layout=e614');
 await expect(page.locator('.version-badge')).toContainText('E6.14-test.1');
 expect(await saved(page)).toBeNull();await expect(page.locator('.map-first-sidebar')).toHaveCount(0);
});
