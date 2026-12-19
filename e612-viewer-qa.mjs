import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const file='SF1906_E6_12_northeast_water.html',html=readFileSync(file,'utf8');
const final=JSON.parse(readFileSync('e612-northeast-water.json'));
assert.deepEqual(JSON.parse(html.match(/const FINAL=(.*);\nconst \$/)[1]),final);
const browser=await chromium.launch({headless:true}),u=pathToFileURL(resolve(file)).href;
for(const viewport of [{width:1440,height:1000},{width:390,height:844},{width:932,height:430}]){
 const page=await browser.newPage({viewport});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(u+'#before-after');await page.waitForSelector('svg[data-map="final"]');
 async function compare(viewBox){
  assert.equal(await page.locator('#maps svg[data-map]').count(),2);
  assert.equal(await page.locator('#maps [data-component]').count(),192);
  assert.equal(await page.locator('#maps [data-id]').count(),42);
  const a=await page.locator('#maps svg[data-map]').evaluateAll(s=>s.map(x=>({viewBox:x.getAttribute('viewBox'),w:x.getBoundingClientRect().width,h:x.getBoundingClientRect().height})));
  assert.equal(a[0].viewBox,viewBox);assert.equal(a[1].viewBox,viewBox);assert.ok(Math.abs(a[0].w-a[1].w)<1&&Math.abs(a[0].h-a[1].h)<1);
 }
 await compare('0 0 900 600');
 assert.ok(await page.locator('#parts').isChecked());await page.screenshot({path:'e612-before-after-'+viewport.width+'.png',fullPage:true});
 await page.click('#northMode');await compare('345 0 515 335');
 assert.equal(await page.locator('#maps [data-moved]').count(),26);assert.equal(await page.locator('#maps [data-change]').count(),6);assert.equal(await page.locator('#maps [data-water-gap="20"]').count(),1);
 await page.screenshot({path:'e612-north-'+viewport.width+'.png',fullPage:true});
 await page.uncheck('#limits');assert.equal(await page.locator('#maps [data-change]').count(),0);
 
 await page.click('#mainMode');assert.equal(await page.locator('#maps [data-component]').count(),96);
 await page.click('[data-zoom="final"]');assert.ok(await page.locator('#zoom').isVisible());await page.click('#closeZoom');
 const download=page.waitForEvent('download');await page.click('#downloadJson');const f=await download;assert.equal(f.suggestedFilename(),'e612-northeast-water.json');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1),false);
 assert.deepEqual(errors,[]);await page.close();
 console.log('PASS',viewport);
}
await browser.close();
