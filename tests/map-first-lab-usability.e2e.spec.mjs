import {test,expect} from '@playwright/test';
const URL='/map-first-lab.html';
const port=p=>p.locator('[data-lab-source="pacificmail"]');
const plus=p=>p.locator('#plus');
const camera=p=>p.evaluate(()=>{
 const v=document.getElementById('mapViewport'),r=v.getBoundingClientRect(),b=document.getElementById('board').getBoundingClientRect();
 return {x:(r.left+v.clientWidth/2-b.left)/b.width,y:(r.top+v.clientHeight/2-b.top)/b.height,left:v.scrollLeft,top:v.scrollTop,w:b.width,h:b.height,vw:v.clientWidth,vh:v.clientHeight};
});
async function centered(page,selector){
 const v=await page.locator('#mapViewport').boundingBox(),b=await page.locator(selector).boundingBox();
 expect(b).not.toBeNull(); const x=b.x+b.width/2,y=b.y+b.height/2;
 // Exact centering where there is scrollable map space; at an edge native
 // clamping may prevent exact centering, but the object must remain on-screen.
 expect(x).toBeGreaterThanOrEqual(v.x-1);expect(x).toBeLessThanOrEqual(v.x+v.width+1);
 expect(y).toBeGreaterThanOrEqual(v.y-1);expect(y).toBeLessThanOrEqual(v.y+v.height+1);
 const result=await page.evaluate(sel=>{
  const v=document.getElementById('mapViewport'),b=document.querySelector(sel).getBoundingClientRect(),r=v.getBoundingClientRect();
  const dx=b.left+b.width/2-r.left-v.clientWidth/2,dy=b.top+b.height/2-r.top-v.clientHeight/2;
  return {x:Math.abs(dx)<3||v.scrollLeft<=1||v.scrollLeft+v.clientWidth>=v.scrollWidth-1,y:Math.abs(dy)<3||v.scrollTop<=1||v.scrollTop+v.clientHeight>=v.scrollHeight-1};
 },selector);expect(result).toEqual({x:true,y:true});
}
async function insidePanel(page,selector){
 const a=await page.locator(selector).boundingBox(),b=await page.locator('#context').boundingBox(),c=await page.locator('.delivery-body').boundingBox();
 expect(a.y).toBeGreaterThanOrEqual(c.y-1);expect(a.y+a.height).toBeLessThanOrEqual(c.y+c.height+1);expect(a.x).toBeGreaterThanOrEqual(b.x-1);expect(a.x+a.width).toBeLessThanOrEqual(b.x+b.width+1);
}
for(const viewport of [{width:1366,height:768},{width:390,height:844},{width:932,height:430}]){
 test('zoom and list-to-map navigation '+viewport.width+'×'+viewport.height,async({browser},info)=>{
  const mobile=viewport.width!==1366;
  const context=await browser.newContext({viewport,hasTouch:mobile,isMobile:mobile});const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(URL);
  await plus(p).click();await plus(p).click();const center=await camera(p);expect(center.x).toBeCloseTo(.5,2);expect(center.y).toBeCloseTo(.5,2);expect(center.left).toBeGreaterThan(0);
  await p.locator('#mapViewport').evaluate(v=>{v.scrollLeft=v.scrollWidth*.28;v.scrollTop=v.scrollHeight*.24;});const before=await camera(p);
  await plus(p).click();const after=await camera(p);expect(after.x).toBeCloseTo(before.x,2);expect(after.y).toBeCloseTo(before.y,2);
  await p.locator('#minus').click();const smaller=await camera(p);expect(smaller.x).toBeCloseTo(before.x,2);expect(smaller.y).toBeCloseTo(before.y,2);
  if(mobile){
   // Real two-finger gesture in a touch-enabled Chromium context. The same
   // map point stays under the midpoint of the two touches.
   const cdp=await context.newCDPSession(p),r=await p.locator('#mapViewport').boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;
   const beforePinch=await camera(p);
   const points=d=>[{x:x-d,y,id:0},{x:x+d,y,id:1}];
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points(30)});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:points(40)});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:points(48)});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await expect.poll(async()=> (await camera(p)).w).toBeGreaterThan(beforePinch.w*1.25);
   const afterPinch=await camera(p);expect(afterPinch.x).toBeCloseTo(beforePinch.x,2);expect(afterPinch.y).toBeCloseTo(beforePinch.y,2);
  }
  await p.locator('#workers button').nth(2).click();await centered(p,'[data-map-worker="P1W3"]');
  await p.locator('#actions').click();await p.locator('[data-choose-building="bureau"]').click();await centered(p,'[data-building="bureau"]');await expect(p.locator('.building-info')).toContainText('Макс. 1 контракт');
  await p.locator('#deliveryBtn').click();await p.locator('[data-delivery-source-list="pacificmail"]').click();await centered(p,'[data-lab-source="pacificmail"]');
  await p.locator('#cancelDelivery').click();await p.locator('#buildBtn').click();await p.locator('[data-build-project="tenement"]').click();await p.locator('#buildTargets').click();await p.locator('[data-build-target-list="civic-3"]').click();await centered(p,'[data-build-plot="civic-3"]');
  await p.locator('#cancelBuild').click();await p.locator('#office').click();await p.locator('[data-office-building="soma-warehouse"]').click();await centered(p,'[data-building="soma-warehouse"]');await expect(p.locator('.building-info')).toContainText('Хранение 5');
  const links=await p.locator('.action-bar > button').evaluateAll(bs=>bs.every(b=>b.getBoundingClientRect().right<=innerWidth+1&&b.getBoundingClientRect().left>=0));expect(links).toBeTruthy();expect(errors).toEqual([]);
  await p.screenshot({path:info.outputPath('focused-building-'+viewport.width+'.png')});await context.close();
 });
}
for(const viewport of [{width:390,height:844},{width:932,height:430}]){
 test('mobile touch loading, compact route, list navigation and no-scroll unloading '+viewport.width+'×'+viewport.height,async({browser},info)=>{
  const context=await browser.newContext({viewport,hasTouch:true,isMobile:true});const p=await context.newPage();await p.goto(URL);
  await p.locator('#deliveryBtn').tap();await p.locator('[data-delivery-source-list="pacificmail"]').tap();
  const loadHeight=(await p.locator('#mapViewport').boundingBox()).height;
  for(const t of ['Lumber','Masonry','Steel']){
   const button=p.locator('[data-add-cargo="'+t+'"]');await insidePanel(p,'[data-add-cargo="'+t+'"]');await button.tap();
   // A render must leave the entire cargo control group at the same position.
   await insidePanel(p,'[data-add-cargo="'+t+'"]');expect(await p.locator('.delivery-body').evaluate(el=>el.scrollTop)).toBe(0);
  }
  await expect(p.locator('.quote-total')).toHaveText('Итого $5');await p.screenshot({path:info.outputPath('touch-load-'+viewport.width+'.png')});
  await p.locator('#deliveryNext').tap();await expect(p.locator('#context')).toHaveClass(/route-compact/);
  const route=await p.locator('#mapViewport').boundingBox();
  if(viewport.width===390)expect(route.height).toBeGreaterThan(loadHeight+65);else expect(route.width).toBeGreaterThan(680);
  await p.screenshot({path:info.outputPath('route-compact-'+viewport.width+'.png')});
  await p.locator('#deliveryNeighbors').tap();await expect(p.locator('#context')).not.toHaveClass(/route-compact/);await p.locator('[data-next-district="missionbay"]').tap();await expect(p.locator('#context')).toHaveClass(/route-compact/);
  await p.locator('#deliveryNeighbors').tap();await p.locator('[data-next-district="mission"]').tap();await expect(p.locator('#context')).toHaveClass(/route-compact/);
  await p.locator('#deliveryTargets').tap();await p.locator('[data-delivery-target-list="mission-warehouse"]').tap();await centered(p,'[data-building="mission-warehouse"]');await expect(p.locator('#context')).not.toHaveClass(/route-compact/);
  for(const t of ['Lumber','Masonry','Steel']){
   const selector='[data-unload="'+t+'"][data-target-kind="warehouse"]';await insidePanel(p,selector);await p.locator(selector).tap();await insidePanel(p,selector);expect(await p.locator('.delivery-body').evaluate(el=>el.scrollTop)).toBe(0);
  }
  await expect(p.locator('#confirmDeliveryLab')).toBeEnabled();await expect(p.locator('.quote-total')).toHaveText('Итого $7');
  expect(await p.locator('.route-navigation button').evaluateAll(bs=>bs.every(b=>b.scrollWidth<=b.clientWidth+1))).toBeTruthy();
  await p.screenshot({path:info.outputPath('touch-unload-'+viewport.width+'.png')});await p.locator('#confirmDeliveryLab').tap();
  await expect(p.locator('[data-player="0"] strong')).toHaveText('$7');await expect(p.locator('.delivery-body')).toContainText('3 куб.');
  await context.close();
 });
}
