import {test,expect} from '@playwright/test';
if(process.env.SF_CHROMIUM)test.use({launchOptions:{executablePath:process.env.SF_CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--single-process','--no-zygote']}});
const projects=[['hotel','Гранд-отель',6],['luxury','Роскошные апартаменты',4],['factory','Крупная фабрика',2],['firehouse','Муниципальная пожарная часть',2],['police','Городской полицейский участок',2],['clinic','Районная клиника',2],['school','Муниципальная начальная школа',1],['skyscraper','Стальной деловой небоскрёб',6]];
for(const [width,height] of [[1280,900],[390,844],[932,430]])test('OFFICE 40 actual laboratory and rulebook VP '+width+'×'+height,async({page})=>{
 await page.setViewportSize({width,height});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const [id,,vp] of [...projects.slice(0,2),projects.at(-1)]){
  await page.goto('/physical-tile-lab.html?building='+id+'&v=40');await page.locator('#side').selectOption('front');
  await expect(page.locator('[data-project-id="'+id+'"] [data-layout-block=reward-vp]')).toHaveText(vp+' VP');
  await expect(page.locator('[data-project-id="'+id+'"] [data-preview-side=front]')).toHaveAttribute('data-audit-issues','0');
 }
 await page.locator('#vpBalanceReview summary').click();await expect(page.locator('#vpBalanceSummary li')).toHaveCount(8);
 for(const [id,,vp] of projects)await expect(page.locator('[data-vp-balance-project="'+id+'"]')).toContainText(vp+' VP');
 await page.addInitScript(()=>localStorage.setItem('sf1906_office_preview_config_v1',JSON.stringify({roles:['human','human','human']})));
 await page.goto('/office-preview/map-first-game.html?office=40');await expect(page.locator('.version-badge')).toHaveText('ОФИС 40');
 if(await page.locator('#botSetup').isVisible())await page.locator('#botClose').click();
 await page.locator('#helpBtn').click();
 for(const [id,name,vp] of projects){
  await page.locator('#rulesSearch').fill(name);await page.locator('.rg-result').filter({hasText:name}).first().click();
  await expect(page.locator('#rg-item-'+id+' .rg-chips').filter({hasText:'Победные очки'})).toContainText(vp+' VP');
 }
 expect(errors).toEqual([]);
});
