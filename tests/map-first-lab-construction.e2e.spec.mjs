import {test,expect} from '@playwright/test';
const URL='/map-first-lab.html';
const plot=(p,id)=>p.locator('[data-build-plot="'+id+'"]');
const project=(p,id)=>p.locator('[data-build-project="'+id+'"]');
const worker=(p,n)=>p.locator('#workers button').nth(n-1);
const capital=p=>p.locator('[data-player="0"] strong');
const contract=p=>p.locator('[data-player="0"] .contract');
const confirm=p=>p.locator('#confirmBuild');
const tile=(p,id)=>p.locator('[data-building-plot="'+id+'"]');
async function layout(page,viewport){
 const a=await page.locator('#mapViewport').boundingBox(),b=await page.locator('#context').boundingBox(),c=await confirm(page).boundingBox();
 expect(a.width).toBeGreaterThan(200);expect(a.height).toBeGreaterThan(110);
 expect(a.x+a.width<=b.x+1||a.y+a.height<=b.y+1).toBeTruthy();
 expect(c.y).toBeGreaterThanOrEqual(b.y);expect(c.y+c.height).toBeLessThanOrEqual(b.y+b.height+1);
 expect(await page.evaluate(()=>({x:scrollX,y:scrollY,w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,vw:innerWidth,vh:innerHeight}))).toMatchObject({x:0,y:0,w:viewport.width,h:viewport.height,vw:viewport.width,vh:viewport.height});
 expect(await page.locator('.action-bar').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBeTruthy();
}
for(const viewport of [{width:1366,height:768},{width:390,height:844},{width:932,height:430}]){
 test('project first and plot first; real build, cancellation, undo '+viewport.width+'×'+viewport.height,async({page},info)=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize(viewport);
  await page.addInitScript(()=>localStorage.setItem('sf1906_physical_playtest_e614_v1','untouched-test-save'));
  await page.goto(URL);await page.locator('#buildBtn').click();await project(page,'tenement').click();
  await expect(plot(page,'civic-3')).toHaveAttribute('data-build-status','available');
  await expect(plot(page,'outerrichmond-2')).toHaveAttribute('data-build-status','blocked');
  await worker(page,3).click();await expect(plot(page,'civic-3')).toHaveAttribute('data-build-status','alternate');
  await plot(page,'civic-3').click();await expect(confirm(page)).toBeDisabled();
  await expect(worker(page,1)).toHaveClass(/worker-build-ready/);await worker(page,1).click();
  await expect(page.locator('.build-land')).toHaveText('Земля: $3');await expect(page.locator('.build-fee')).toHaveText('Сбор за оформление: $0');await expect(page.locator('.build-total')).toHaveText('Итого: $3');
  await expect(confirm(page)).toBeEnabled();await layout(page,viewport);await page.screenshot({path:info.outputPath('construction-ready-'+viewport.width+'.png')});
  await page.locator('#cancelBuild').click();await expect(tile(page,'civic-3')).toHaveCount(0);await expect(capital(page)).toHaveText('$14');
  await plot(page,'civic-3').click();await project(page,'tenement').click();await confirm(page).click();
  await expect(tile(page,'civic-3').locator('[data-game-tile-project="tenement"][data-game-tile-side="front"]')).toHaveCount(1);
  await expect(capital(page)).toHaveText('$11');await expect(page.locator('#buildBtn')).toBeDisabled();await expect(page.locator('#workers button:enabled')).toHaveCount(0);await expect(page.locator('#deliveryBtn')).toBeEnabled();
  await page.locator('#undo').click();await expect(capital(page)).toHaveText('$14');await expect(plot(page,'civic-3')).toBeVisible();
  await page.locator('#office').click();await page.locator('[data-office-build="tenement"]').click();await expect(plot(page,'civic-3')).toHaveAttribute('data-build-status','available');await expect(capital(page)).toHaveText('$14');
  expect(await page.evaluate(()=>localStorage.getItem('sf1906_physical_playtest_e614_v1'))).toBe('untouched-test-save');expect(errors).toEqual([]);
 });
}
test('Bureau contract, separate fee, failed requirement, free Chinatown land',async({page})=>{
 await page.goto(URL+'?scenario=contract');await expect(contract(page)).toHaveCount(1);await worker(page,1).click();
 await page.locator('#buildBtn').click();await project(page,'customs_warehouse').click();await plot(page,'civic-3').click();await expect(confirm(page)).toBeDisabled();await expect(page.locator('.build-block-reason')).toContainText('портовом районе');await expect(contract(page)).toHaveCount(1);await expect(capital(page)).toHaveText('$14');await page.locator('#cancelBuild').click();
 await plot(page,'financial-2').click();await project(page,'std_warehouse').click();await expect(page.locator('.build-land')).toHaveText('Земля: $0 (контракт бюро)');await expect(page.locator('.build-fee')).toHaveText('Сбор за оформление: $2');await expect(page.locator('.build-total')).toHaveText('Итого: $2');await page.locator('#cancelBuild').click();await expect(contract(page)).toHaveCount(1);
 await plot(page,'financial-2').click();await project(page,'std_warehouse').click();await confirm(page).click();await expect(capital(page)).toHaveText('$12');await expect(contract(page)).toHaveCount(0);await expect(tile(page,'financial-2')).toHaveCount(1);
 await page.locator('#undo').click();await expect(contract(page)).toHaveCount(1);await expect(capital(page)).toHaveText('$14');
 await worker(page,2).click();await plot(page,'chinatown-1').click();await project(page,'chinese_herbal_pharmacy').click();await expect(page.locator('.build-land')).toHaveText('Земля: $0 (бесплатная земля)');await expect(page.locator('.construction-body')).toContainText('Контракт сохраняется');await confirm(page).click();await expect(contract(page)).toHaveCount(1);await expect(capital(page)).toHaveText('$14');await expect(tile(page,'chinatown-1')).toHaveCount(1);
});
test('wagon redevelopment is canonical and reuses lumber',async({page})=>{
 await page.goto(URL+'?scenario=redevelop');await page.locator('[data-building="housing"] .hit').click();await page.getByRole('button',{name:'Перестроить',exact:true}).click();await project(page,'tenement').click();await worker(page,3).click();
 await expect(page.locator('.build-land')).toHaveText('Земля: $0 (перестройка)');await expect(page.locator('.construction-body')).toContainText('Повторно используется дерево ×1');await confirm(page).click();await expect(tile(page,'innersunset-1')).toHaveCount(1);await expect(tile(page,'innersunset-1').locator('[data-game-tile-project="tenement"]')).toHaveCount(1);await expect(capital(page)).toHaveText('$14');await expect(page.locator('[data-building="housing"]')).toHaveCount(0);await page.locator('#undo').click();await expect(page.locator('[data-building="housing"]')).toHaveCount(1);
});
test('start and deliver materials to new construction in the same activation',async({page})=>{
 await page.goto(URL);await worker(page,1).click();await plot(page,'soma-2').click();await project(page,'std_warehouse').click();await expect(page.locator('.build-total')).toHaveText('Итого: $4');await confirm(page).click();await expect(capital(page)).toHaveText('$10');
 await page.getByRole('button',{name:'Доставить сюда'}).click();await page.locator('[data-lab-source="pacificmail"] .source-outline').click();for(const t of ['Lumber','Masonry','Steel'])await page.locator('[data-add-cargo="'+t+'"]').click();await page.locator('#deliveryNext').click();await tile(page,'soma-2').locator('.hit').click();for(const t of ['Lumber','Masonry','Steel'])await page.locator('[data-unload="'+t+'"][data-target-kind="construction"]').click();await expect(page.locator('.quote-total')).toHaveText('Итого $5');await page.locator('#confirmDeliveryLab').click();await expect(tile(page,'soma-2').locator('[data-game-tile-side="back"]')).toHaveCount(1);await expect(capital(page)).toHaveText('$5');await expect(page.locator('#buildBtn')).toBeDisabled();
});
