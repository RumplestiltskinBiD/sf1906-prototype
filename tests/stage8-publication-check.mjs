import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { createInitialState } from '../game-core.js';

const ROOT='http://127.0.0.1:4173/sf1906-prototype/';
const PREVIEW=ROOT+'playtest/index.html?playtest=physical';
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
  await page.goto(ROOT+'playtest/index.html');
  await page.waitForURL(ROOT);
  assert.equal(await read(page,EXP),beforeStableReturn);
  assert.equal(await read(page,STABLE),stable);
  console.log('PASS stable root, fresh preview, reload, no-query redirect, isolated browser saves');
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
  assert.deepEqual(errors,[]);
  console.log('PASS no page errors or failed local runtime resources');
}finally{await browser.close();}
