import {test,expect} from '@playwright/test';
if(process.env.SF_CHROMIUM)test.use({launchOptions:{executablePath:process.env.SF_CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--single-process','--no-zygote']}});
for(const viewport of [{width:1440,height:1000},{width:390,height:844},{width:932,height:430}])test('approved distillery physical audit '+viewport.width+'×'+viewport.height,async({page})=>{
 await page.setViewportSize(viewport);
 await page.goto('/physical-tile-lab.html?building=distillery&v=37');
 const tile=page.locator('[data-project-id=distillery]');
 await expect(tile).toHaveAttribute('data-review-status','approved');
 await expect(page.locator('#batch')).toHaveValue('all');
 await expect(tile.locator('[data-preview-side=front] [data-component-slot=material]')).toHaveCount(5);
 await expect(tile.locator('[data-preview-side=back] [data-component-slot=stock]')).toHaveCount(3);
 expect(await tile.locator('[data-preview-side=back] [data-production-resource] path').evaluateAll(a=>a.map(e=>e.getAttribute('fill')))).toEqual(['#E77DAD','#E77DAD','#008C83']);
 await page.evaluate(()=>document.fonts.ready);
 for(let d=40;d<=65;d++){
  await page.locator('#diameter').evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input'))},d);
  for(const filled of [false,true]){
   await page.locator('#filled').setChecked(filled);
   const audit=await tile.locator('[data-preview-side]').evaluateAll(es=>es.map(e=>({side:e.dataset.previewSide,issues:e.dataset.auditIssues,details:e.parentElement.querySelector('.audit-details')?.textContent})));
   expect(audit.every(x=>x.issues==='0'),JSON.stringify(audit)).toBe(true);
  }
 }
 await page.locator('#building').selectOption('all');await page.locator('#batch').selectOption('all');await expect(tile).toHaveCount(1);
 await page.locator('#batch').selectOption('review');await expect(tile).toHaveAttribute('data-review-status','approved');
});
