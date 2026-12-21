import {test,expect} from '@playwright/test';
const URL='/map-first-lab.html';
const add=(page,t)=>page.locator('[data-add-cargo="'+t+'"]');
const unload=(page,t,kind='construction')=>page.locator('[data-unload="'+t+'"][data-target-kind="'+kind+'"]');
const site=(page,id)=>page.locator('[data-building="'+id+'"] .hit');
const source=(page,id)=>page.locator('[data-lab-source="'+id+'"] .source-outline');
const quote=page=>page.locator('.delivery-quote');
const total=page=>page.locator('.quote-total');
async function routeList(page,id){await page.locator('#deliveryNeighbors').click();await page.locator('[data-next-district="'+id+'"]').click();}
async function chooseThree(page){await add(page,'Lumber').click();await add(page,'Masonry').click();await add(page,'Steel').click();}
async function layout(page,viewport){
 const a=await page.locator('#mapViewport').boundingBox(),b=await page.locator('#context').boundingBox();
 expect(a.width).toBeGreaterThan(200);expect(a.height).toBeGreaterThan(110);
 expect(a.x+a.width<=b.x+1||a.y+a.height<=b.y+1).toBeTruthy();
 const d=await page.evaluate(()=>({x:scrollX,y:scrollY,w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,vw:innerWidth,vh:innerHeight}));
 expect(d).toMatchObject({x:0,y:0,w:viewport.width,h:viewport.height,vw:viewport.width,vh:viewport.height});
}
for(const viewport of [{width:1366,height:768},{width:390,height:844},{width:932,height:430}]){
 test('map source, three cubes, district route, real construction, cancellation and undo '+viewport.width+'×'+viewport.height,async({page},info)=>{
  const errors=[];page.on('pageerror',err=>errors.push(err.message));
  await page.setViewportSize(viewport);
  await page.addInitScript(()=>localStorage.setItem('sf1906_physical_playtest_e614_v1','untouched-test-save'));
  await page.goto(URL);
  await expect(page.locator('[data-lab-source]')).toHaveCount(8);
  const port=page.locator('[data-lab-source="pacificmail"]');
  const cubes=t=>port.locator('rect[data-stock-material'+(t?'="'+t+'"':'')+']');
  await expect(cubes()).toHaveCount(4);
  await expect(cubes('Masonry')).toHaveCount(2);
  await expect(cubes('Masonry').first()).toHaveAttribute('fill','#F5F4F0');
  await expect(cubes('Lumber')).toHaveAttribute('fill','#A66B35');
  await expect(cubes('Steel')).toHaveAttribute('fill','#58636F');
  await expect(page.locator('[data-lab-source="gray-quarry"] [data-stock-unlimited]')).toHaveAttribute('fill','#F5F4F0');
  await expect(page.locator('[data-lab-source="gray-quarry"]')).toContainText('∞');
  await source(page,'pacificmail').click();
  await expect(page.locator('#contextBody h2')).toContainText('Pacific Mail');
  await chooseThree(page);
  await expect(cubes()).toHaveCount(4); // no speculative consumption
  await expect(page.locator('.lab-cube.cube-Masonry').first()).toHaveCSS('background-color','rgb(245, 244, 240)');
  await expect(add(page,'Masonry')).toBeDisabled();
  await expect(total(page)).toHaveText('Итого $5');
  await expect(quote(page)).toContainText('Найм $1');
  await expect(page.locator('[data-player="0"] strong')).toHaveText('$14');
  await layout(page,viewport);
  await page.screenshot({path:info.outputPath('delivery-load-'+viewport.width+'.png')});
  await page.locator('#deliveryNext').click();
  await expect(page.locator('[data-lab-district="missionbay"]')).toBeVisible();
  // District selection is on the map; the accessible neighboring list is the alternative.
  if(viewport.width===1366)await page.locator('[data-lab-district="missionbay"]').click();else await routeList(page,'missionbay');
  // Tapping an adjacent construction explicitly extends the draft by one legal segment.
  await site(page,'warehouse').click();
  await expect(page.locator('.delivery-body h2')).toHaveText('Potrero');
  await expect(total(page)).toHaveText('Итого $7');
  await expect(page.locator('#confirmDeliveryLab')).toBeDisabled();
  await unload(page,'Lumber').click();await unload(page,'Masonry').click();await unload(page,'Steel').click();
  await expect(page.locator('#confirmDeliveryLab')).toBeEnabled();
  await layout(page,viewport);
  await page.screenshot({path:info.outputPath('delivery-ready-'+viewport.width+'.png')});
  // Cancel does not spend money, change supply or complete a plot.
  await page.locator('#cancelDelivery').click();
  await expect(page.locator('[data-player="0"] strong')).toHaveText('$14');
  await expect(cubes()).toHaveCount(4);
  await expect(page.locator('[data-building="warehouse"] [data-game-tile-side="front"]')).toHaveCount(1);
  // List-first path uses the same flow.
  await page.locator('#deliveryBtn').click();
  await page.locator('[data-delivery-source-list="pacificmail"]').click();
  await chooseThree(page);await page.locator('#deliveryNext').click();await routeList(page,'missionbay');
  await site(page,'warehouse').click();await unload(page,'Lumber').click();await unload(page,'Masonry').click();await unload(page,'Steel').click();
  await page.locator('#confirmDeliveryLab').click();
  await expect(page.locator('[data-player="0"] strong')).toHaveText('$7');
  await expect(page.locator('[data-building="warehouse"] [data-game-tile-side="back"]')).toHaveCount(1);
  await expect(port).toHaveAttribute('data-stock-count','1');
  await expect(cubes()).toHaveCount(1);
  await expect(cubes('Masonry')).toHaveCount(1);
  await expect(page.locator('#workers button:enabled')).toHaveCount(3);
  await page.locator('#actions').click();
  await expect(page.locator('#deliveryBtn')).toBeDisabled();
  await page.locator('#undo').click();
  await expect(page.locator('[data-player="0"] strong')).toHaveText('$14');
  await expect(cubes()).toHaveCount(4);
  await expect(page.locator('[data-building="warehouse"] [data-game-tile-side="front"]')).toHaveCount(1);
  await expect(port).toHaveAttribute('data-stock-count','4');
  await expect(cubes()).toHaveCount(4);
  await expect(cubes('Masonry')).toHaveCount(2);
  await expect(page.locator('#deliveryBtn')).toBeEnabled();
  expect(await page.evaluate(()=>localStorage.getItem('sf1906_physical_playtest_e614_v1'))).toBe('untouched-test-save');
  expect(errors).toEqual([]);
 });
}
test('multi-stop unload and refill, real existing costs and one hire, main action still works',async({page})=>{
 await page.goto(URL);
 await source(page,'pacificmail').click();
 await chooseThree(page);await page.locator('#deliveryNext').click();
 await site(page,'mission-warehouse').click();
 await unload(page,'Lumber','warehouse').click();await unload(page,'Masonry','warehouse').click();
 await expect(page.locator('.cargo-line').first()).toContainText('1/3');
 await routeList(page,'soma');
 await source(page,'southernpacific').click();
 await add(page,'Steel').click();await add(page,'Steel').click();
 await expect(add(page,'Masonry')).toBeDisabled();
 await expect(quote(page)).toContainText('Догрузка $1');
 await expect(quote(page)).toContainText('Найм $1');
 await expect(total(page)).toHaveText('Итого $12');
 await page.locator('#deliveryNext').click();
 await site(page,'soma-warehouse').click();
 await unload(page,'Steel','warehouse').click();await unload(page,'Steel','warehouse').click();await unload(page,'Steel','warehouse').click();
 await expect(page.locator('#confirmDeliveryLab')).toBeEnabled();
 await page.locator('#confirmDeliveryLab').click();
 await expect(page.locator('[data-player="0"] strong')).toHaveText('$2');
 await expect(page.locator('.delivery-body')).toContainText('5 куб.');
 await page.locator('#actions').click();await page.locator('[data-choose-building="bureau"]').click();
 await page.locator('.worker-options button').first().click();await page.locator('#confirmVisit').click();
 await expect(page.locator('[data-player="0"] .contract')).toHaveCount(1);
 await expect(page.locator('[data-player="1"] strong')).toHaveText('$15');
 await expect(page.locator('#deliveryBtn')).toBeDisabled();
});
