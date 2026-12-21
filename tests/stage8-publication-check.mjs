import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { createInitialState } from '../game-core.js';
import { createInitialState as createPlaytestState } from '../playtest/game-core.js';
import { createHash } from 'node:crypto';

const ROOT='http://127.0.0.1:4173/sf1906-prototype/';
const PREVIEW=ROOT+'playtest/index.html?playtest=physical';
const E614=PREVIEW+'&layout=e614';
const E614_KEY='sf1906_physical_playtest_e614_v1';
const STABLE='sf1906_phase1_ui_v030a';
const EXP='sf1906_physical_playtest_v1';
const browser=await chromium.launch();
const errors=[];
function monitor(page){
  page.on('pageerror', e=>errors.push(String(e)));
  page.on('response', r=>{if(r.url().startsWith(ROOT)&&r.status()>=400)errors.push(r.status()+' '+r.url());});
  page.on('requestfailed', r=>{if(r.url().startsWith(ROOT)&&r.failure()?.errorText!=='net::ERR_ABORTED')errors.push(r.url()+' '+r.failure()?.errorText);});
}
const read=(page,key)=>page.evaluate(k=>localStorage.getItem(k),key);
const seed=createInitialState({rng:()=>.1});
seed.phase='development';seed.view='city';seed.developmentPlayer=0;seed.developmentComplete=false;
seed.developmentSlotsUsed=[0,0,0];seed.activationMainActionUsed=false;seed.newsCurrentIds=['H03'];seed.newsF04Notices=null;seed.newsE01Contracts=null;
seed.players.forEach(p=>{p.capital=50;});seed.constructions=[];seed.activeWorkerId=seed.players[0].workers[0].id;
try{
  const c=await browser.newContext({viewport:{width:1440,height:1000}});
  const page=await c.newPage();monitor(page);
  await page.addInitScript(({key,raw})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,raw);},{key:STABLE,raw:JSON.stringify(seed)});
  await page.goto(ROOT);
  await page.locator('.version-badge').waitFor();
  assert.ok(!(await page.locator('.version-badge').innerText()).includes('PLAYTEST'));
  const stable=await read(page,STABLE);assert.ok(stable);
  await page.goto(PREVIEW);
  await page.waitForFunction(()=>document.querySelector('.version-badge')?.textContent.includes('PLAYTEST'));
  await page.waitForFunction(k=>localStorage.getItem(k)!==null,EXP);
  const fresh=await read(page,EXP);
  assert.equal(JSON.parse(fresh).districtRiskModel,'bounded-v1');
  assert.equal(await read(page,STABLE),stable);
  await page.reload();
  await page.waitForFunction(()=>document.querySelector('.version-badge')?.textContent.includes('PLAYTEST'));
  assert.equal(await read(page,STABLE),stable);
  const beforeStableReturn=await read(page,EXP);
  await page.goto(E614);
  await page.waitForFunction(()=>document.querySelector('.version-badge')?.textContent.includes('E6.14-test.1'));
  await page.waitForFunction(k=>localStorage.getItem(k)!==null,E614_KEY);
  const e614=JSON.parse(await read(page,E614_KEY));
  assert.equal(e614.physicalLayout,'E6.14-test.1');
  assert.equal(Object.values(e614.districts).reduce((n,d)=>n+d.sites,0),70);
  assert.equal(await read(page,EXP),beforeStableReturn);
  assert.equal(await read(page,STABLE),stable);
  const newSave=await read(page,E614_KEY);
  await page.reload();
  await page.waitForFunction(()=>document.querySelector('.version-badge')?.textContent.includes('E6.14-test.1'));
  assert.equal(await read(page,EXP),beforeStableReturn);
  assert.equal(await read(page,STABLE),stable);
  assert.equal(JSON.parse(await read(page,E614_KEY)).physicalLayout,'E6.14-test.1');
  await page.goto(ROOT+'playtest/index.html');
  await page.waitForURL(ROOT);
  assert.equal(await read(page,EXP),beforeStableReturn);
  assert.equal(await read(page,STABLE),stable);
  assert.ok(newSave);assert.ok(await read(page,E614_KEY));
  console.log('PASS stable root, fresh E6.2 and E6.14 previews, reload, no-query redirect, three isolated saves');
  await c.close();
  for(const viewport of [{width:1440,height:1000},{width:390,height:844},{width:932,height:430}]){
    const c=await browser.newContext({viewport});
    const p=await c.newPage();monitor(p);
    await p.addInitScript(({key,raw})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,raw);},{key:STABLE,raw:JSON.stringify(seed)});
    await p.goto(PREVIEW+'&import=legacy');
    await p.waitForFunction(()=>document.querySelectorAll('#plotSlotLayer [data-plot-slot]').length===90);
    assert.equal(await p.locator('#districtCounterLayer [data-counter-kind]').count(),54);
    assert.equal(await p.locator('#mapDistricts [data-district]').count(),21);
    assert.equal(await p.locator('#supplyNodeLayer [data-delivery-node]').count(),5);
    assert.equal(await p.locator('#supplyNodeLayer [data-delivery-supplier]').count(),3);
    assert.equal(await read(p,STABLE),JSON.stringify(seed));
    const x=JSON.parse(await read(p,EXP));assert.equal(x.districtRiskModel,'bounded-v1');
    assert.equal(x.players[0].capital,50);
    console.log('PASS nested Pages path '+viewport.width+'x'+viewport.height+' — 90 plots, 54 counters, 8 suppliers, separate saves');
    await c.close();
  }
  for(const viewport of [{width:1440,height:1000},{width:390,height:844},{width:932,height:430}]){
    const c=await browser.newContext({viewport});
    const p=await c.newPage();monitor(p);
    const s=createPlaytestState({rng:()=>.1,boundedDistrictRisks:true,physicalLayout:'E6.14-test.1'});
    if(s.newsH02Incident)s.newsH02Incident.resolvedRound=s.round;
    s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;
    s.developmentSlotsUsed=[0,0,0];s.activationMainActionUsed=false;
    s.newsCurrentIds=['H03'];s.newsF04Notices=null;s.newsE01Contracts=null;s.newsLastResolvedRound=0;
    s.players.forEach(p=>{p.capital=50;});s.constructions=[];
    s.players[0].portfolio=['tenement'];s.players[0].bureauContracts=1;s.districts.sunset.landValue=6;s.players[0].workers[0].districtId='sunset';s.activeWorkerId=s.players[0].workers[0].id;
    const old=createPlaytestState({rng:()=>.1,boundedDistrictRisks:true});
    const snapshots={[STABLE]:JSON.stringify(seed),[EXP]:JSON.stringify(old),[E614_KEY]:JSON.stringify(s)};
    await p.addInitScript(snapshots=>{for(const [k,v] of Object.entries(snapshots))if(localStorage.getItem(k)===null)localStorage.setItem(k,v);},snapshots);
    const map=ROOT+'playtest/maps/SF1906_E6_14_test1.svg';
    const mapResponse=p.waitForResponse(r=>r.url()===map&&r.ok());
    await p.goto(E614);
    await p.waitForFunction(()=>document.querySelectorAll('#plotSlotLayer [data-plot-slot]').length===70);
    const asset=await mapResponse;
    assert.equal(createHash('sha256').update(await asset.body()).digest('hex'),'5b67bc2b5182b2a500cb943a5fe82a467880ace3e9572e5c682cd75563527402');
    assert.match(await p.locator('.version-badge').innerText(),/E6.14-test.1/);
    assert.equal(await p.locator('#playersBar [data-office="0"] [data-bureau-contract]').count(),1,'saved contract visible in published HUD');
    assert.equal(await p.locator('#plotSlotLayer [data-plot-district="twinpeaks"]').count(),0);
    assert.equal(await p.locator('#districtCounterLayer [data-counter-kind]').count(),54);
    assert.equal(await p.locator('#mapDistricts [data-district]').count(),21);
    assert.equal(await p.locator('#supplyNodeLayer [data-delivery-node]').count(),5);
    assert.equal(await p.locator('#supplyNodeLayer [data-delivery-supplier]').count(),3);
    assert.equal(await read(p,STABLE),snapshots[STABLE]);assert.equal(await read(p,EXP),snapshots[EXP]);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth<=1));
    const worker=p.locator('[data-worker-token="'+s.players[0].workers[0].id+'"]');
    assert.equal(await p.locator('[data-worker-token]').count(),9);
    const diameter=await worker.evaluate(el=>Number(el.querySelector('circle').getAttribute('r'))*2*el.transform.baseVal.getItem(1).matrix.a/(1536/900));
    assert.ok(Math.abs(diameter-12)<.00001);
    if(viewport.width===1440){
      await p.locator('#districtCounterLayer [data-counter-district="civic"] .e614-counter-hit').click();
      const sites=p.locator('#contextPanel .district-stats div').filter({hasText:'ПЛОЩАДКИ'}).locator('strong');
      assert.equal(await sites.innerText(),'0 / 4','live context card uses E6.14 capacity, not the old hardcoded 5');
      await p.locator('#officeBtn').click();await p.locator('[data-start-project="tenement"]').click();
      const p6=p.locator('[data-plot-slot="sunset-6"]');await p6.locator('polygon').click();
      assert.match(await p.locator('#contextPanel .construction-confirm').innerText(),/Земля: \$0 \(контракт бюро\)/);
      await p.locator('#confirmConstruction').click();
      const newState=JSON.parse(await read(p,E614_KEY));assert.equal(newState.players[0].capital,50);assert.equal(newState.players[0].bureauContracts,0);assert.equal(newState.constructions[0].plotSlot,6);assert.equal(newState.constructions[0].districtId,'sunset');
      await p.reload();await p.waitForFunction(()=>document.querySelector('[data-plot-slot="sunset-6"]')?.classList.contains('occupied'));
      assert.equal(JSON.parse(await read(p,E614_KEY)).constructions[0].plotSlot,6);
      await p.locator('#districtCounterLayer [data-counter-district="sunset"] .e614-counter-hit').click();
      assert.equal(await sites.innerText(),'1 / 4');
      assert.equal(await read(p,STABLE),snapshots[STABLE]);assert.equal(await read(p,EXP),snapshots[EXP]);
    }
    console.log('PASS E6.14 nested Pages path '+viewport.width+'x'+viewport.height+' — exact approved SVG, 70 plots, 54 counters, 8 suppliers, separate saves');
    await c.close();
  }
  // Actual nested Pages E6.14 path: old pool marks cannot block automatic
  // hire. Verify capacity and actual payment, not just presentational text.
  for(const viewport of [{width:1440,height:1000},{width:390,height:844},{width:932,height:430}]){
    const c=await browser.newContext({viewport});
    const p=await c.newPage();monitor(p);
    const s=createPlaytestState({rng:()=>.1,boundedDistrictRisks:true,physicalLayout:'E6.14-test.1'});
    if(s.newsH02Incident)s.newsH02Incident.resolvedRound=s.round;
    s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;
    s.developmentSlotsUsed=[0,0,0];s.activationMainActionUsed=false;
    s.newsCurrentIds=['H03'];s.newsF04Notices=null;s.newsE01Contracts=null;s.newsLastResolvedRound=0;
    s.players.forEach(p=>{p.capital=50;});s.players[0].bureauContracts=1;s.activeWorkerId=s.players[0].workers[0].id;
    s.haulersUsed=['dray2a','dray2b','wagon3a','wagon3b','heavy4','freight5','standard'];
    s.logisticsSupply.pacificmail=['Lumber','Lumber','Lumber','Lumber'];
    s.constructions=[{id:'W',projectId:'warehouse',playerId:0,districtId:'soma',plotSlot:5,status:'complete',
      startedRound:1,completedRound:1,materialsDelivered:['Lumber','Masonry','Steel'],warehouseInventory:[]}];
    await p.addInitScript(({key,raw})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,raw);},{key:E614_KEY,raw:JSON.stringify(s)});
    await p.goto(E614);await p.waitForFunction(()=>document.querySelectorAll('#plotSlotLayer [data-plot-slot]').length===70);
    await p.locator('#actionDelivery').click();await p.locator('[data-delivery-node="pacificmail"] .e614-node-box').click();
    assert.equal(await p.locator('[data-hauler]').count(),0);
    assert.ok((await p.locator('.delivery-cost-preview').innerText()).includes('Найм $1 за рейс · 3 места'));
    const load=p.locator('[data-load="Lumber"]');
    for(let i=0;i<3;i++)await load.click();
    assert.ok(await load.isDisabled());assert.ok((await p.locator('.cargo-box').innerText()).includes('Груз 3/3'));
    await p.locator('#deliveryBeginRoute').click();
    if(viewport.width!==1440){
      await p.locator('#deliveryLockRoute').click();
      await p.locator('[data-construction-token="W"] .game-tile-hit').click();
    }
    const drop=p.locator('[data-drop-kind="warehouse"][data-drop-id="W"][data-drop-type="Lumber"]');
    for(let i=0;i<3;i++)await drop.click();
    assert.ok((await p.locator('#deliveryConfirm').innerText()).includes('$4'));
    await p.locator('#deliveryConfirm').click();
    await p.reload();await p.waitForFunction(()=>document.querySelector('[data-construction-token="W"]'));
    const saved=JSON.parse(await read(p,E614_KEY));
    assert.equal(saved.players[0].capital,46);assert.equal(saved.players[0].bureauContracts,1);
    assert.deepEqual(saved.haulersUsed,s.haulersUsed);assert.deepEqual(saved.constructions[0].warehouseInventory,['Lumber','Lumber','Lumber']);
    assert.deepEqual(saved.logisticsSupply.pacificmail,['Lumber']);
    console.log('PASS published universal carrier '+viewport.width+'x'+viewport.height+' — automatic hire, old marks ignored, three cubes, one $1 charge, reload');
    await c.close();
  }
  // Common visitor bonus is paid in the actual nested E6.14 path, including
  // a building that formerly had no reward and a former per-card commission.
  for(const viewport of [{width:1440,height:1000},{width:390,height:844},{width:932,height:430}]){
    const c=await browser.newContext({viewport});
    const p=await c.newPage();monitor(p);
    const s=createPlaytestState({rng:()=>.1,boundedDistrictRisks:true,physicalLayout:'E6.14-test.1'});
    if(s.newsH02Incident)s.newsH02Incident.resolvedRound=s.round;
    s.phase='development';s.view='city';s.market=s.market.map((m,i)=>({...m,id:['sailorlodging','steam_bakery','tenement','insurance','skyscraper'][i]}));s.developmentPlayer=0;s.developmentComplete=false;
    s.developmentSlotsUsed=[0,0,0];s.activationMainActionUsed=false;
    s.newsCurrentIds=['H03'];s.newsF04Notices=null;s.newsE01Contracts=null;s.newsLastResolvedRound=0;
    s.players.forEach(p=>{p.capital=50;});s.activeWorkerId=s.players[0].workers[0].id;
    s.constructions=[
      {id:'AD',projectId:'ad_agency',playerId:1,districtId:'civic',plotSlot:1,status:'complete',startedRound:1,completedRound:1,materialsDelivered:['Lumber','Masonry','Steel'],warehouseInventory:[]},
      {id:'CL',projectId:'club',playerId:1,districtId:'civic',plotSlot:3,status:'complete',startedRound:1,completedRound:1,materialsDelivered:['Lumber','Masonry','Masonry'],warehouseInventory:[]}
    ];
    await p.addInitScript(({key,raw})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,raw);},{key:E614_KEY,raw:JSON.stringify(s)});
    await p.goto(E614);await p.waitForFunction(()=>document.querySelectorAll('#plotSlotLayer [data-plot-slot]').length===70);
    assert.ok((await p.locator('.visitor-rule').innerText()).includes('владельцу +$1 из банка'));
    await p.locator('#helpBtn').click();
    const help=await p.locator('#toast').innerText();assert.ok(help.includes('City Hall'));assert.ok(help.includes('владельцу +$1 из банка'));
    await p.locator('[data-advertising-action="AD"]').click();
    let saved=JSON.parse(await read(p,E614_KEY));
    assert.deepEqual(saved.players.map(p=>p.capital),[48,51,50]);assert.equal(saved.players[0].advertisingIncomeBonus,2);
    assert.equal(saved.log.filter(e=>e.msg.includes('из банка за посещение')).length,1);
    await p.locator('#undoBtn').click();
    saved=JSON.parse(await read(p,E614_KEY));assert.deepEqual(saved.players.map(p=>p.capital),[50,50,50]);
    await p.locator('[data-club-action="CL"]').click();
    saved=JSON.parse(await read(p,E614_KEY));assert.deepEqual(saved.players.map(p=>p.capital),[49,51,50]);
    assert.equal(saved.log.filter(e=>e.msg.includes('из банка за посещение')).length,1);
    await p.reload();await p.waitForFunction(()=>document.querySelector('[data-club-action="CL"]')?.disabled);
    assert.equal(JSON.parse(await read(p,E614_KEY)).players[1].capital,51);
    console.log('PASS published common visitor reward '+viewport.width+'x'+viewport.height+' — advertising, club, no double reward, undo and reload');
    // Inspect the same compact cards on the published nested route.
    await p.locator('.nav-btn[data-view="hall"]').click();
    const card=p.locator('#projectMarket .project-card').filter({hasText:'Матросская ночлежка'});
    const copy=await card.innerText();
    assert.ok(copy.includes('незаконно +$6'));assert.ok(!copy.includes('★'));assert.ok(copy.includes('$1/год'));
    const passive=p.locator('#projectMarket .project-card').filter({hasText:'Арендные резиденции'});
    assert.equal(await passive.locator('.card-rules').count(),0);
    await p.locator('#settingsBtn').click();await p.locator('#e614CommonRules summary').click();
    assert.ok((await p.locator('#e614CommonRules').innerText()).includes('если уже 3 ★'));
    await p.locator('#settingsDrawer [data-close-drawer]').click();
    console.log('PASS published concise cards / common rules '+viewport.width+'x'+viewport.height);
    await c.close();
  }
  assert.deepEqual(errors,[]);
  console.log('PASS no page errors or failed local runtime resources');
}finally{await browser.close();}
