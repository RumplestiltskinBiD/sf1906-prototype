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
  await expect(page.locator('.version-badge')).toHaveText('E6.14 · UX 2.3');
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
  await page.reload();await expect(page.locator('.version-badge')).toHaveText('E6.14 · UX 2.3');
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

// Browser chrome on a real phone reduces the *content* viewport substantially.
// Cover it separately, including nonzero public counters and the bureau token.
for(const viewport of [{width:393,height:670},{width:844,height:330}]){
 test('compact mobile HUD preserves public stats and touch controls '+viewport.width+'×'+viewport.height,async({browser},info)=>{
  const context=await browser.newContext({viewport,hasTouch:true,isMobile:true}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  const s=game(),p=s.players[0],opponent=s.players[1];
  p.capital=146;p.prestige=108;p.influence=13;p.suspicion=3;p.bureauContracts=1;
  opponent.workers[2].jailed=true;opponent.workers[2].arrestedRound=1;opponent.workersLeft=2;
  await seed(page,s,KEY);await seed(page,s);await page.goto(URL);
  await expect(page.locator('.version-badge')).toHaveText('E6.14 · UX 2.3');
  const hud=page.locator('.map-first-hud'),landscape=viewport.width>viewport.height;
  await expect(hud).toBeVisible();await expect(hud.locator('.brand-block')).toBeHidden();
  await expect(hud.locator('#roundStat')).toBeVisible();await expect(hud.locator('#phaseStat')).toContainText('Развитие города');
  await expect(hud.locator('#firstStat')).toBeHidden();
  const metrics=await hud.evaluate(el=>{
   const r=el.getBoundingClientRect(),top=el.querySelector('.topbar').getBoundingClientRect(),players=el.querySelector('#playersBar').getBoundingClientRect();
   const contained=(a,b)=>a.left>=b.left-1&&a.right<=b.right+1&&a.top>=b.top-1&&a.bottom<=b.bottom+1;
   return {height:r.height,topHeight:top.height,playersHeight:players.height,sideBySide:players.left>=top.right-1,
    buttons:[...el.querySelectorAll('.top-actions .icon-btn')].map(b=>{const x=b.getBoundingClientRect();return {w:x.width,h:x.height,inside:contained(x,top)};}),
    cards:[...el.querySelectorAll('.player-pill')].map(b=>{const x=b.getBoundingClientRect();return {h:x.height,inside:contained(x,players),stats:[...b.querySelectorAll('.compact-player-money,.compact-player-stats,.compact-player-workers,.compact-order,.bureau-contract-token')].every(c=>contained(c.getBoundingClientRect(),x))};})};
  });
  expect(metrics.height).toBeLessThanOrEqual(landscape?68:112);
  expect(metrics.sideBySide).toBe(landscape);
  expect(metrics.buttons).toHaveLength(3);for(const b of metrics.buttons){expect(b.w).toBeGreaterThanOrEqual(44);expect(b.h).toBeGreaterThanOrEqual(44);expect(b.inside).toBe(true);}
  expect(metrics.cards).toHaveLength(3);for(const c of metrics.cards){expect(c.h).toBeGreaterThanOrEqual(44);expect(c.inside&&c.stats).toBe(true);}
  const active=hud.locator('[data-office="0"]');
  await expect(active).toHaveClass(/dev-active/);
  await expect(active.locator('.compact-player-money')).toHaveText('$146');
  await expect(active.locator('.compact-player-stats')).toContainText('VP 108');
  await expect(active.locator('.compact-player-stats')).toContainText('Вл 13');
  await expect(active.locator('[data-suspicion-level="3"]')).toHaveText('★3');
  await expect(active.locator('[data-bureau-contract="1"]')).toBeVisible();
  await expect(hud.locator('[data-office="1"] .compact-jailed-worker')).toContainText('1');
  await expect(hud.locator('.compact-free-worker')).toHaveCount(3);
  const old=await saved(page);await mapUncovered(page);
  await page.screenshot({path:info.outputPath('compact-hud-'+viewport.width+'.png')});
  await hud.locator('[data-office="1"]').click();await expect(page.locator('#officeDrawer')).toHaveClass(/open/);
  await expect(page.locator('#officeTitle')).toContainText(opponent.name);
  await page.locator('#officeDrawer [data-close-drawer]').click();
  await page.locator('#settingsBtn').click();await expect(page.locator('#settingsDrawer')).toHaveClass(/open/);
  await expect(page.locator('#settingsDrawer .map-first-release')).toBeVisible();
  await expect(page.locator('#settingsDrawer .map-first-release')).toHaveText('Эпицентр · E6.14 · UX 2.3');
  await page.locator('#settingsDrawer [data-close-drawer]').click();
  await page.locator('#helpBtn').click();await expect(page.locator('#toast')).toHaveClass(/show/);
  expect(await saved(page)).toBe(old);
  await page.setViewportSize(landscape?{width:393,height:670}:{width:844,height:330});
  await expect.poll(async()=> (await hud.boundingBox()).height).toBeLessThanOrEqual(landscape?112:68);
  await expect(active.locator('[data-bureau-contract="1"]')).toBeVisible();
  await page.reload();await expect(active.locator('.compact-player-money')).toHaveText('$146');
  expect(await saved(page,LEGACY)).toBe(JSON.stringify(s));
  expect(errors).toEqual([]);await context.close();
 });
}

// Floating toolbars must not consume a map row, intercept vacant map space,
// alter game state, or hide the edge objects after zooming.
for(const viewport of [{width:1366,height:768},{width:393,height:670},{width:844,height:330}]){
 test('map-edge tools, risk legend and reachable edge worker '+viewport.width+'×'+viewport.height,async({browser},info)=>{
  const mobile=viewport.width<1000,ctx=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile}),page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  const s=game(),p=s.players[0];
  p.workers[1].districtId='outerrichmond';p.workers[1].used=true;
  p.workers[2].jailed=true;p.workers[2].arrestedRound=1;p.workersLeft=1;
  await seed(page,s,KEY);await seed(page,s);await page.goto(URL);
  await expect(page.locator('.version-badge')).toHaveText('E6.14 · UX 2.3');
  const map=page.locator('#cityBoardScroll'),board=page.locator('.city-board'),legend=page.locator('#districtCounterLegend');
  const wrap=page.locator('.city-board-wrap'),risk=page.locator('#riskViewBtn');
  const selectors=['#mapZoomFit','#mapZoomMinus','#mapZoomDetail','#riskViewBtn','[data-dock-worker="P1W1"]','[data-dock-worker="P1W2"]','[data-dock-worker="P1W3"]'];
  const geometry=()=>wrap.evaluate((el,selectors)=>{
   const a=el.getBoundingClientRect(),m=el.querySelector('#cityBoardScroll').getBoundingClientRect();
   const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};};
   return {full:m.height>=a.height-3&&m.width>=a.width-3,buttons:selectors.map(s=>rect(el.querySelector(s))),
    throughOverlay:!!document.elementFromPoint(m.x+m.width/2,m.y+m.height/2)?.closest('#cityBoardScroll'),
    mapW:m.width,mapH:m.height};
  },selectors);
  await expect.poll(async()=> (await geometry()).full).toBe(true);
  const g=await geometry(),r=await map.boundingBox();
  expect(g.throughOverlay).toBe(true);
  expect(g.mapH).toBeGreaterThan(170);
  for(const a of g.buttons){
   expect(a.w).toBeGreaterThanOrEqual(44);expect(a.h).toBeGreaterThanOrEqual(44);
   expect(a.x).toBeGreaterThanOrEqual(r.x-1);expect(a.y).toBeGreaterThanOrEqual(r.y-1);
   expect(a.x+a.w).toBeLessThanOrEqual(r.x+r.width+1);expect(a.y+a.h).toBeLessThanOrEqual(r.y+r.height+1);
  }
  for(let i=0;i<g.buttons.length;i++)for(let j=i+1;j<g.buttons.length;j++){
   const a=g.buttons[i],b=g.buttons[j];expect(Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)<=1||Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)<=1).toBe(true);
  }
  const old=await saved(page);await expect(legend).toBeHidden();
  await risk.click();await expect(risk).toHaveAttribute('aria-pressed','true');await expect(legend).toBeVisible();
  await expect(legend).toContainText('землетрясение');await expect(board).toHaveClass(/risk-mode/);
  if(!mobile)await expect(page.locator('#cityObjectsShortcut')).toBeVisible();
  await page.screenshot({path:info.outputPath('edge-risk-'+viewport.width+'.png')});
  await risk.click();await expect(legend).toBeHidden();
  await expect(page.locator('[data-dock-worker="P1W1"]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('[data-dock-worker="P1W2"]')).toHaveClass(/used/);
  await expect(page.locator('[data-dock-worker="P1W2"]')).toBeEnabled();
  await expect(page.locator('[data-dock-worker="P1W3"]')).toBeDisabled();
  await page.locator('[data-dock-worker="P1W2"]').click();
  await centered(page,'[data-worker-token="P1W2"]');
  // The used worker is inspectable, not reactivated. Its exact camera center
  // is outside the overlay hit boxes, even at the western edge of the board.
  expect(JSON.parse(await saved(page)).activeWorkerId).toBe('P1W1');
  expect(await page.evaluate(()=>{const e=document.querySelector('[data-worker-token="P1W2"]'),r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!hit?.closest('#cityBoardScroll')&&!hit?.closest('.city-board-toolbar,#workerDock')})).toBe(true);
  const zoomed=await camera(page);expect(zoomed.zoom).toBeGreaterThan(1);
  expect((await geometry()).buttons).toEqual(g.buttons);
  await page.locator('#mapZoomDetail').click();const increased=await camera(page);
  expect(increased.x).toBeCloseTo(zoomed.x,2);expect(increased.y).toBeCloseTo(zoomed.y,2);
  await page.locator('#mapZoomFit').click();await expect.poll(async()=> (await camera(page)).zoom).toBe(1);
  await page.screenshot({path:info.outputPath('edge-fit-'+viewport.width+'.png')});
  expect(await saved(page)).toBe(old);expect(await saved(page,LEGACY)).toBe(JSON.stringify(s));
  expect(errors).toEqual([]);await ctx.close();
 });
}
