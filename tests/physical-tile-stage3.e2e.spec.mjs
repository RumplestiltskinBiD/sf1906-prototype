import {test,expect} from '@playwright/test';
for(const viewport of [{width:1440,height:1000},{width:390,height:844},{width:932,height:430}]){
 test('second four audit 50mm free and filled '+viewport.width+'x'+viewport.height,async({page})=>{
 await page.setViewportSize(viewport);await page.goto('/physical-tile-lab.html');await page.locator('#batch').selectOption('2');await expect(page.locator('[data-preview-side]')).toHaveCount(8);
 for(const filled of [false,true]){await page.locator('#filled').setChecked(filled);const faces=await page.locator('[data-preview-side]').evaluateAll(es=>es.map(e=>({name:e.getAttribute('aria-label'),issues:e.dataset.auditIssues,details:e.parentElement.querySelector('.audit-details')?.textContent})));expect(faces.every(f=>f.issues==='0'),JSON.stringify(faces)).toBe(true);}
 const club=page.locator('[data-project-id="club"] [data-preview-side="back"]');await expect(club.locator('[data-component-slot="worker"]')).toHaveCount(1);await expect(club.locator('[data-component-slot="goods"]')).toHaveCount(2);await expect(club.locator('[data-category-fill="gradient"]')).toHaveCount(1);
 await page.locator('#filled').uncheck();const inside=await club.locator('[data-worker-formula]').evaluate(g=>{const a=g.getBBox(),b=g.parentElement.querySelector('[data-component-slot="worker"]').getBBox();return a.x>=b.x&&a.y>=b.y&&a.x+a.width<=b.x+b.width&&a.y+a.height<=b.y+b.height;});expect(inside).toBe(true);
 await page.locator('#batch').selectOption('all');await expect(page.locator('[data-preview-side]')).toHaveCount(36);
 });
}
test('second four audit all supported sizes without shrinking pieces',async({page})=>{await page.goto('/physical-tile-lab.html');await page.locator('#batch').selectOption('2');for(let d=40;d<=65;d++){await page.locator('#diameter').evaluate((e,v)=>{e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}));},d);const f=await page.locator('[data-preview-side]').evaluateAll(es=>es.map(e=>({issues:e.dataset.auditIssues,unmeasured:e.dataset.auditUnmeasured,name:e.getAttribute('aria-label'),detail:e.parentElement.querySelector('.audit-details')?.textContent})));expect(f.every(x=>x.unmeasured==='0'),JSON.stringify(f)).toBe(true);if(d>=50)expect(f.every(x=>x.issues==='0'),d+' '+JSON.stringify(f)).toBe(true);}});

test('shared reference styling is visible for all eight pairs without excluding the dividers from audit',async({page})=>{
 await page.goto('/physical-tile-lab.html');await page.locator('#batch').selectOption('all');await expect(page.locator('[data-preview-side]')).toHaveCount(36);
 await expect(page.locator('[data-tile-paper-texture]')).toHaveCount(36);await expect(page.locator('[data-tile-border="inner"]')).toHaveCount(36);await expect(page.locator('[data-style-divider]')).toHaveCount(36);await expect(page.locator('[data-art-panel]')).toHaveCount(0);await expect(page.locator('[data-art-band]')).toHaveCount(18);
 const b=await page.locator('[data-preview-side="front"]').evaluateAll(async es=>{const {measureTileBlocks}=await import('/physical-tile-zones.js');return es.map(e=>measureTileBlocks(e.querySelector('[data-reviewed-layout]')).filter(b=>b.zone==='divider'));});expect(b.every(x=>x.length===2&&x.every(y=>y.box))).toBe(true);
});

for(const viewport of [{width:390,height:844},{width:932,height:430}]){
 test('all eight physical tiles show completion Income only on construction faces '+viewport.width+'x'+viewport.height,async({page})=>{
  await page.setViewportSize(viewport);await page.goto('/physical-tile-lab.html');await page.locator('#batch').selectOption('all');
  await expect(page.locator('[data-preview-side]')).toHaveCount(36);
  for(const filled of [false,true]){
   await page.locator('#filled').setChecked(filled);
   const backs=page.locator('[data-preview-side="back"]');
   await expect(backs.locator('[data-icon="income"],[data-icon="income-cap"],[data-layout-block^="property-income"]')).toHaveCount(0);
   const fronts=page.locator('[data-preview-side="front"]');
   await expect(fronts.locator('[data-icon="income"]')).toHaveCount(17);
   await expect(fronts.locator('[data-icon="income-cap"]')).toHaveCount(0);
   await expect(page.locator('[data-project-id="wholesale_market"] [data-preview-side="back"] [data-layout-block="passive-result"]')).toHaveText('+3$');
   await expect(page.locator('[data-project-id="club"] [data-preview-side="back"] [data-worker-formula]')).toHaveCount(1);
  }
 });
}

for(const viewport of [{width:1440,height:1000},{width:390,height:844},{width:932,height:430}]){
 test('market approved art band, aligned effect and risk clearance '+viewport.width+'x'+viewport.height,async({page})=>{
  await page.setViewportSize(viewport);await page.goto('/physical-tile-lab.html');const back=page.locator('[data-project-id="wholesale_market"] [data-preview-side="back"]');
  await expect(back.locator('[data-art-band]')).toHaveCount(1);await expect(back.locator('[data-art-panel]')).toHaveCount(0);await expect(back.locator('[data-component-slot="goods"][data-width-mm="8"][data-height-mm="8"]')).toHaveCount(3);
  for(const filled of [false,true]){await page.locator('#filled').setChecked(filled);const b=await back.evaluate(async svg=>{const {measureTileBlocks}=await import('/physical-tile-zones.js');const blocks=measureTileBlocks(svg.querySelector('[data-reviewed-layout]'));return Object.fromEntries(blocks.map(b=>[b.id,b.box]));});const row=['passive-condition','passive-completion','passive-location','passive-result'].map(id=>b[id]);for(let i=0;i<row.length;i++){expect(row[i].y+row[i].h/2).toBeCloseTo(29,2);if(i)expect(row[i].x-row[i-1].x-row[i-1].w).toBeCloseTo(1.05,2);}expect((row[0].x+row[3].x+row[3].w)/2).toBeCloseTo(25,2);expect(b['fire-risk'].y).toBeGreaterThan(b.illustration.y+b.illustration.h);expect(b['fire-risk'].x+b['fire-risk'].w).toBeLessThan(b['component-0'].x);expect(b.illustration.y+b.illustration.h).toBeLessThan(row[0].y);await expect(back).toHaveAttribute('data-audit-issues','0');}
 });
}

for(const viewport of [{width:1440,height:1000},{width:390,height:844},{width:932,height:430}])test('rare goods and pharmacy approved lower fire clear of art and labels '+viewport.width+'x'+viewport.height,async({page})=>{await page.setViewportSize(viewport);await page.goto('/physical-tile-lab.html');await page.locator('#batch').selectOption('all');for(const id of ['rare_goods_shop','chinese_herbal_pharmacy'])for(const filled of [false,true]){await page.locator('#filled').setChecked(filled);const back=page.locator('[data-project-id="'+id+'"] [data-preview-side="back"]'),front=page.locator('[data-project-id="'+id+'"] [data-preview-side="front"]');const b=await back.evaluate(async svg=>{const {measureTileBlocks}=await import('/physical-tile-zones.js');return Object.fromEntries(measureTileBlocks(svg.querySelector('[data-reviewed-layout]')).map(v=>[v.id,v.box]));});expect(b['fire-risk'].y).toBeGreaterThan(b.illustration.y+b.illustration.h);await expect(back.locator('[data-icon="fire"]')).toHaveAttribute('width','3.5');await expect(back.locator('[data-component-slot]')).toHaveCount(0);await expect(back.locator('[data-icon="contraband-receive"]')).toHaveCount(1);await expect(back).toHaveAttribute('data-audit-issues','0');expect(await front.getAttribute('data-audit-issues'),await front.evaluate(e=>e.parentElement.querySelector('.audit-details')?.textContent)).toBe('0');await expect(back.locator('[data-icon="income"]')).toHaveCount(0);if(id==='chinese_herbal_pharmacy'){await expect(front.locator('[data-icon="medical"]')).toHaveCount(1);await expect(front.locator('[data-icon="income"]')).toHaveCount(2);}}});

test('third group stock layout and notation at 50 mm',async({page})=>{await page.goto('/physical-tile-lab.html');await page.locator('#batch').selectOption('3');await expect(page.locator('[data-preview-side]')).toHaveCount(8);for(const filled of [false,true]){await page.locator('#filled').setChecked(filled);for(const [id,n,resource] of [['brewery',2,'Beer'],['customs_warehouse',2,'Contraband'],['bakery',1,'Lumber']]){const back=page.locator('[data-project-id="'+id+'"] [data-preview-side="back"]');await expect(back.locator('[data-component-slot="stock"][data-resource="'+resource+'"][data-width-mm="8"][data-height-mm="8"]')).toHaveCount(n);await expect(back.locator('[data-icon="income"]')).toHaveCount(0);const detail=await back.evaluate(e=>e.parentElement.querySelector('.audit-details')?.textContent);expect(await back.getAttribute('data-audit-issues'),detail).toBe('0');}await expect(page.locator('[data-project-id="customs_warehouse"] [data-preview-side="back"] [data-icon="earthquake"]')).toHaveCount(1);}});

for(const viewport of [{width:1440,height:1000},{width:390,height:844},{width:932,height:430}])test('approved producers print arrows inside fixed stock '+viewport.width+'x'+viewport.height,async({page})=>{
 await page.setViewportSize(viewport);await page.goto('/physical-tile-lab.html?batch=3');
 for(const filled of [false,true]){await page.locator('#filled').setChecked(filled);
 for(const id of ['brewery','customs_warehouse']){
 const back=page.locator('[data-project-id="'+id+'"] [data-preview-side="back"]');
 await expect(back.locator('[data-component-slot="stock"]')).toHaveCount(2);await expect(back.locator('[data-icon="production"]')).toHaveCount(2);
 const inside=await back.locator('[data-icon="production"]').evaluateAll(es=>es.every(a=>{const s=a.parentElement.querySelector('[data-component-slot="stock"]'),b=s.getBoundingClientRect(),g=a.getBoundingClientRect();return g.left>=b.left-.01&&g.top>=b.top-.01&&g.right<=b.right+.01&&g.bottom<=b.bottom+.01;}));expect(inside).toBe(true);
 expect(await back.getAttribute('data-audit-issues'),id+' '+await back.evaluate(e=>e.parentElement.querySelector('.audit-details')?.textContent)).toBe('0');
 }
 }
});

for(const viewport of [{width:1440,height:1000},{width:390,height:844},{width:932,height:430}])test('housing candidates share printed style and catalog values '+viewport.width+'x'+viewport.height,async({page})=>{await page.setViewportSize(viewport);await page.goto('/physical-tile-lab.html?batch=4');await expect(page.locator('[data-review-status="draft"]')).toHaveCount(0);await expect(page.locator('[data-review-status="approved"]')).toHaveCount(4);await expect(page.locator('[data-preview-side]')).toHaveCount(8);for(const filled of [false,true]){await page.locator('#filled').setChecked(filled);const faces=await page.locator('[data-preview-side]').evaluateAll(es=>es.map(e=>({label:e.getAttribute('aria-label'),issues:e.dataset.auditIssues,details:e.parentElement.querySelector('.audit-details')?.textContent})));expect(faces.every(x=>x.issues==='0'),JSON.stringify(faces)).toBe(true);}const brick=page.locator('[data-project-id="brickapartments"]');await expect(brick.locator('[data-preview-side="front"] [data-component-slot="material"]')).toHaveCount(5);await expect(brick.locator('[data-preview-side="front"] [data-layout-block="reward-vp"]')).toHaveText('3 VP');await expect(brick.locator('[data-preview-side="back"] [data-icon="earthquake"]')).toHaveCount(2);await page.locator('#batch').selectOption('review');await expect(page.locator('[data-preview-side]')).toHaveCount(36);});

test('tile laboratory shows printed faces without board-hole ownership markers',async({page})=>{await page.goto('/physical-tile-lab.html?batch=review');await expect(page.locator('[data-preview-side]')).toHaveCount(36);const markers=page.locator('#catalog .slot-hole,#catalog .slot-guide,#catalog .owner-seat,#catalog .owner-symbol');expect(await markers.count()).toBeGreaterThan(0);expect(await markers.evaluateAll(es=>es.every(e=>getComputedStyle(e).display==='none'||e.closest('.slot-guide')&&getComputedStyle(e.closest('.slot-guide')).display==='none'))).toBe(true);});

for(const viewport of [{width:1440,height:1000},{width:390,height:844},{width:932,height:430}])test('approved club horizontal row and lower risk '+viewport.width+'x'+viewport.height,async({page})=>{
 await page.setViewportSize(viewport);await page.goto('/physical-tile-lab.html?batch=review');
 const club=page.locator('[data-project-id="club"]'),back=club.locator('[data-preview-side="back"]');
 for(const filled of [false,true]){
  await page.locator('#filled').setChecked(filled);
  for(const face of ['front','back'])await expect(club.locator('[data-preview-side="'+face+'"] .tile-title')).toHaveText(['Клуб','и ресторан']);
  const b=await back.evaluate(async svg=>{const {measureTileBlocks}=await import('/physical-tile-zones.js');const blocks=Object.fromEntries(measureTileBlocks(svg.querySelector('[data-reviewed-layout]')).map(v=>[v.id,v.box]));const cells=[...svg.querySelectorAll('[data-component-slot]')].map(e=>{const {x,y,width,height}=e.getBBox();return {x,y,width,height}});return {blocks,cells};});
  const [w,l,r]=b.cells;expect(w.y+w.height/2).toBeCloseTo(l.y+l.height/2,6);expect(w.y+w.height/2).toBeCloseTo(r.y+r.height/2,6);
  expect(l.x+l.width).toBeLessThan(w.x);expect(w.x+w.width).toBeLessThan(r.x);
  expect(b.blocks['fire-risk'].y).toBeGreaterThan(l.y+l.height);
  expect(b.blocks.illustration.y+b.blocks.illustration.h).toBeLessThan(w.y);
  await expect(back.locator('[data-icon="fire"]')).toHaveAttribute('width','3.5');
  expect(await back.getAttribute('data-audit-issues'),await back.evaluate(e=>e.parentElement.querySelector('.audit-details')?.textContent)).toBe('0');
 }
});

for(const viewport of [{width:1440,height:1000},{width:390,height:844},{width:932,height:430}])test('approved bakery and standard warehouse art and stock '+viewport.width+'x'+viewport.height,async({page})=>{
 await page.setViewportSize(viewport);await page.goto('/physical-tile-lab.html?batch=review');
 for(const filled of [false,true]){await page.locator('#filled').setChecked(filled);for(const id of ['bakery','std_warehouse']){
 const back=page.locator('[data-project-id="'+id+'"] [data-preview-side="back"]');
 await expect(back.locator('[data-art-band]')).toHaveCount(1);await expect(back.locator('[data-icon="production"]')).toHaveCount(0);await expect(back.locator('[data-icon="fire"]')).toHaveAttribute('width','3.5');
 expect(await back.getAttribute('data-audit-issues'),id+' '+await back.evaluate(e=>e.parentElement.querySelector('.audit-details')?.textContent)).toBe('0');
 if(id==='bakery'){await expect(back.locator('[data-layout-block="component-0"] [data-icon="lumber"]')).toHaveCount(1);await expect(back.locator('[data-layout-block="bakery-reward"]')).toHaveText('$7 / +VP');}
 else {await expect(back.locator('.tile-title')).toHaveText(['Склад','строительный']);await expect(back.locator('[data-component-slot="storage"]')).toHaveCount(3);}
 }}
});

for(const viewport of [{width:1440,height:1000},{width:390,height:844},{width:932,height:430}])test('luxury construction price and requirements centered '+viewport.width+'x'+viewport.height,async({page})=>{await page.setViewportSize(viewport);await page.goto('/physical-tile-lab.html?batch=5');await expect(page.locator('[data-preview-side]')).toHaveCount(4);await expect(page.locator('[data-project-id="cottages"] h2')).toHaveText('Викторианские коттеджи');for(const side of ['front','back'])await expect(page.locator('[data-project-id="cottages"] [data-preview-side="'+side+'"] .tile-title')).toHaveText(['Коттеджи','викторианские']);for(const filled of [false,true]){await page.locator('#filled').setChecked(filled);const f=page.locator('[data-project-id="luxury"] [data-preview-side="front"]');const row=await f.evaluate(async svg=>{const {measureTileBlocks}=await import('/physical-tile-zones.js');const b=Object.fromEntries(measureTileBlocks(svg.querySelector('[data-reviewed-layout]')).map(v=>[v.id,v.box]));return ['price','land-requirement','access-fire'].map(k=>b[k]);});for(let i=0;i<3;i++){expect(row[i].y+row[i].h/2).toBeCloseTo(17.25,2);expect(row[i].x+row[i].w/2).toBeCloseTo(14+i*11,2);}const faces=await page.locator('[data-preview-side]').evaluateAll(es=>es.map(e=>({issues:e.dataset.auditIssues,details:e.parentElement.querySelector('.audit-details')?.textContent})));expect(faces.every(x=>x.issues==='0'),JSON.stringify(faces)).toBe(true);}});

for(const viewport of [{width:1440,height:1000},{width:390,height:844},{width:932,height:430}])test('shops and club symmetric plain construction requirements '+viewport.width+'x'+viewport.height,async({page})=>{await page.setViewportSize(viewport);await page.goto('/physical-tile-lab.html?batch=all');for(const id of ['shops','club'])for(const filled of [false,true]){await page.locator('#filled').setChecked(filled);const f=page.locator('[data-project-id="'+id+'"] [data-preview-side="front"]');await expect(f.locator('[data-requirement="TR3"]')).toHaveCount(0);await expect(f.locator('[data-layout-block="land-requirement"] [data-icon="land"]')).toHaveCount(1);const row=await f.evaluate(async svg=>{const {measureTileBlocks}=await import('/physical-tile-zones.js');const b=Object.fromEntries(measureTileBlocks(svg.querySelector('[data-reviewed-layout]')).map(v=>[v.id,v.box]));return ['price','land-requirement'].map(k=>b[k]);});for(let i=0;i<2;i++){expect(row[i].y+row[i].h/2).toBeCloseTo(17.25,2);expect(row[i].x+row[i].w/2).toBeCloseTo(19.5+i*11,2);}expect(await f.getAttribute('data-audit-issues'),await f.evaluate(e=>e.parentElement.querySelector('.audit-details')?.textContent)).toBe('0');}});
