import {test,expect} from '@playwright/test';
const URL='/map-first-lab.html';
for(const viewport of [{width:1366,height:768},{width:390,height:844},{width:932,height:430}]){
 test('map-first visit, list-first visit, no page scroll and isolated saves '+viewport.width+'×'+viewport.height,async({page},info)=>{
  const errors=[];page.on('pageerror',err=>errors.push(err.message));
  await page.setViewportSize(viewport);
  await page.addInitScript(()=>localStorage.setItem('sf1906_physical_playtest_e614_v1','untouched-test-save'));
  await page.goto(URL);
  await expect(page.locator('[data-building]')).toHaveCount(8);
  await expect(page.locator('[data-map-worker]')).toHaveCount(3);
  const map=page.locator('#mapViewport'),context=page.locator('#context');
  async function checkLayout(){
   const a=await map.boundingBox(),b=await context.boundingBox();
   expect(a.height).toBeGreaterThan(110);expect(a.width).toBeGreaterThan(200);
   expect(a.x+a.width<=b.x+1||a.y+a.height<=b.y+1).toBeTruthy();
   expect(await page.evaluate(()=>({x:window.scrollX,y:window.scrollY,w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,vw:innerWidth,vh:innerHeight}))).toMatchObject({x:0,y:0,w:viewport.width,h:viewport.height,vw:viewport.width,vh:viewport.height});
  }
  await checkLayout();
  // Object first: inspect a real tile directly, then choose a representative.
  await page.locator('[data-building="bureau"] .hit').click();
  await expect(page.locator('#contextBody h2')).toHaveText('Строительное бюро');
  await expect(page.locator('#confirmVisit')).toBeDisabled();
  await expect(page.locator('[data-player="1"] strong')).toHaveText('$14');
  await page.locator('.worker-options button').first().click();
  await expect(page.locator('#confirmVisit')).toBeEnabled();
  await expect(page.locator('.effect')).toContainText('земля $0');
  await expect(page.locator('.effect')).toContainText('владельцу +$1');
  await checkLayout();
  await page.screenshot({path:info.outputPath('map-first-'+viewport.width+'.png')});
  await page.locator('#confirmVisit').click();
  await expect(page.locator('[data-player="0"] .contract')).toHaveText('Контракт');
  await expect(page.locator('[data-player="1"] strong')).toHaveText('$15');
  await expect(page.locator('[data-player="0"] strong')).toHaveText('$14');
  await expect(page.locator('[data-worker]:disabled')).toHaveCount(3);
  await page.locator('#undo').click();
  await expect(page.locator('[data-player="1"] strong')).toHaveText('$14');
  await expect(page.locator('[data-player="0"] .contract')).toHaveCount(0);
  // List first: same confirmation and result; changing worker explains range.
  await page.locator('#workers button').nth(2).click();
  await page.locator('#actions').click();
  await expect(page.locator('[data-choose-building="bureau"]')).toContainText('Слишком далеко');
  await page.locator('[data-choose-building="bureau"]').click();
  await expect(page.locator('#confirmVisit')).toBeDisabled();
  await page.locator('#workers button').first().click();
  await expect(page.locator('#confirmVisit')).toBeEnabled();
  await page.locator('#office').click();
  await expect(page.locator('#officeDialog')).toBeVisible();
  await page.locator('#officeClose').click();
  await expect(page.locator('#contextBody h2')).toHaveText('Строительное бюро');
  await expect(page.locator('#confirmVisit')).toBeEnabled();
  await page.locator('#collapse').click();
  await expect(page.locator('#contextBody')).toBeHidden();
  await page.locator('#collapse').click();
  await expect(page.locator('#confirmVisit')).toBeEnabled();
  await checkLayout();
  await page.locator('#confirmVisit').click();
  await expect(page.locator('[data-player="1"] strong')).toHaveText('$15');
  await expect(page.locator('[data-player="0"] .contract')).toHaveText('Контракт');
  await page.locator('#actions').click();
  await expect(page.locator('#actionCount')).toHaveText('0');
  await page.locator('#reset').click();
  await expect(page.locator('[data-player="1"] strong')).toHaveText('$14');
  await expect(page.locator('[data-player="0"] .contract')).toHaveCount(0);
  const fit=await page.locator('#board').boundingBox();
  await page.locator('#plus').click();
  expect((await page.locator('#board').boundingBox()).width).toBeGreaterThan(fit.width);
  await page.locator('#fit').click();
  expect((await page.locator('#board').boundingBox()).width).toBeCloseTo(fit.width,0);
  await page.reload();
  await expect(page.locator('[data-player="1"] strong')).toHaveText('$14');
  expect(await page.evaluate(()=>localStorage.getItem('sf1906_physical_playtest_e614_v1'))).toBe('untouched-test-save');
  expect(errors).toEqual([]);
 });
}
test('second real building: own advertising campaign charges $2 and no owner reward',async({page})=>{
 await page.goto(URL);
 await page.locator('#actions').click();
 await page.locator('[data-choose-building="ad"]').click();
 await page.locator('.worker-options button').first().click();
 await expect(page.locator('.effect')).toContainText('−$2');
 await expect(page.locator('.effect')).toContainText('+2 доход/год');
 await page.locator('#confirmVisit').click();
 await expect(page.locator('[data-player="0"] strong')).toHaveText('$12');
 await expect(page.locator('[data-player="1"] strong')).toHaveText('$14');
 await expect(page.locator('[data-player="2"] strong')).toHaveText('$14');
});
