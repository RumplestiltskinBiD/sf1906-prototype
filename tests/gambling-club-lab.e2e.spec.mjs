import {test,expect} from '@playwright/test';
if(process.env.SF_CHROMIUM)test.use({launchOptions:{executablePath:process.env.SF_CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--single-process','--no-zygote']}});
for(const viewport of [{width:1440,height:1000},{width:390,height:844},{width:932,height:430}])test('gambling club draft and physical audit '+viewport.width+'×'+viewport.height,async({page})=>{
 await page.setViewportSize(viewport);
 await page.goto('/physical-tile-lab.html?building=gambling_club&v=gambling1');
 const club=page.locator('[data-project-id=gambling_club]');
 await expect(club).toHaveAttribute('data-review-status','draft');
 await expect(page.locator('#batch')).toHaveValue('15');
 await expect(club.locator('[data-preview-side=front] [data-component-slot=material]')).toHaveCount(4);
 await expect(club.locator('[data-preview-side=back] [data-icon=contraband-receive]')).toHaveCount(1);
 await expect(club.locator('[data-preview-side=back] [data-component-slot]')).toHaveCount(0);
 await page.evaluate(()=>document.fonts.ready);
 for(const d of [40,41,42,43,44,45,46,50,55,65]){
  await page.locator('#diameter').evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input'))},d);
  for(const filled of [false,true]){
   await page.locator('#filled').setChecked(filled);
   const audit=await club.locator('[data-preview-side]').evaluateAll(es=>es.map(e=>({side:e.dataset.previewSide,issues:e.dataset.auditIssues,details:e.parentElement.querySelector('.audit-details')?.textContent})));
   expect(audit.every(x=>x.issues==='0'),JSON.stringify(audit)).toBe(true);
  }
 }
 await page.locator('#building').selectOption('all');await page.locator('#batch').selectOption('all');
 await expect(club).toHaveCount(0);
 await page.locator('#batch').selectOption('review');await expect(club).toHaveAttribute('data-review-status','draft');
});
