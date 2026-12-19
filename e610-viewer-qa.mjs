import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const browser=await chromium.launch({headless:true});
const u=pathToFileURL(resolve('SF1906_E6_10_global_geography.html')).href;
for(const viewport of [{width:1440,height:1000},{width:390,height:844},{width:932,height:430}]){
 const page=await browser.newPage({viewport});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(u+'#compare');await page.waitForSelector('svg[data-map="b"]');
 assert.equal(await page.locator('#maps svg').count(),4);
 assert.equal(await page.locator('#maps svg g[data-id]').count(),84);
 assert.equal(await page.locator('#maps [data-component]').count(),0);
 const dims=await page.locator('#maps svg').evaluateAll(s=>s.map(x=>({viewBox:x.getAttribute('viewBox'),w:x.getBoundingClientRect().width,h:x.getBoundingClientRect().height})));
 for(const a of dims){assert.equal(a.viewBox,'0 0 900 600');assert.ok(Math.abs(a.w-dims[0].w)<1);assert.ok(Math.abs(a.h-dims[0].h)<1);}
 await page.screenshot({path:'compare-'+viewport.width+'.png',fullPage:true});
 await page.check('#parts');assert.equal(await page.locator('#maps [data-component]').count(),288);
 await page.screenshot({path:'compare-parts-'+viewport.width+'.png',fullPage:true});
 await page.click('#beforeMode');assert.equal(await page.locator('#maps svg').count(),2);assert.equal(await page.locator('#maps svg[data-map="final"]').count(),1);
 await page.screenshot({path:'before-after-'+viewport.width+'.png',fullPage:true});
 await page.check('#parts');assert.equal(await page.locator('#maps [data-component]').count(),192);
 await page.screenshot({path:'before-after-parts-'+viewport.width+'.png',fullPage:true});
 await page.click('#mainMode');assert.equal(await page.locator('#maps [data-component]').count(),96);
 await page.check('#limits');assert.equal(await page.locator('#maps svg polyline').count(),2);assert.equal(await page.locator('#limitInfo').isVisible(),true);
 await page.screenshot({path:'final-'+viewport.width+'.png',fullPage:true});
 await page.click('[data-zoom="final"]');assert.equal(await page.locator('#zoom').isVisible(),true);await page.click('#closeZoom');
 const download=page.waitForEvent('download');await page.click('#downloadJson');const f=await download;assert.equal(f.suggestedFilename(),'e610-global-geography.json');
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1);assert.equal(overflow,false);
 assert.deepEqual(errors,[]);await page.close();
 console.log('PASS',viewport);
}
await browser.close();
