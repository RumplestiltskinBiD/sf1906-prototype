import {test,expect} from '@playwright/test';
if(process.env.SF_CHROMIUM)test.use({launchOptions:{executablePath:process.env.SF_CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--single-process','--no-zygote']}});
for(const [width,height] of [[1280,900],[390,844],[932,430]]){
 test('partner lab '+width+'×'+height,async({page})=>{
  await page.setViewportSize({width,height});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/physical-partnership-lab.html?nav=1&v=1');
  const cards=page.locator('.partner-card');
  await expect(cards).toHaveCount(12);
  await expect(page.locator('[data-card=T01] .permanent .effect-text [data-icon=quick]')).toHaveCount(1);
  await expect(page.locator('[data-card=T01] .permanent .effect-wording')).not.toContainText('без рабочего');
  await expect(page.locator('[data-card=T03] .oneOff .finance-stat [data-icon=credit]')).toHaveCount(1);
  await expect(page.locator('[data-card=T03] .permanent .finance-stat')).toContainText('+3');
  await expect(page.locator('[data-card=T05] .steel-tier')).toHaveCount(6);
  await expect(page.locator('[data-card=T05] .oneOff .steel-tier').last()).toContainText('+$4');
  await expect(page.locator('[data-card=T05] .permanent .steel-tier').last()).toContainText('+$3');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await expect(page.locator('[data-route=ferry] .card-top [data-icon=port]')).toHaveCount(6);
  await expect(page.locator('[data-route=rail] .card-top [data-icon=rail]')).toHaveCount(6);
  const fitting=()=>cards.evaluateAll(cs=>cs.map(c=>({id:c.dataset.card,ok:c.scrollHeight<=c.clientHeight+1&&c.scrollWidth<=c.clientWidth+1&&[...c.querySelectorAll('.contract')].every(b=>b.scrollHeight<=b.clientHeight+1)})).filter(c=>!c.ok));
  expect(await fitting()).toEqual([]);
  await page.locator('#route').selectOption('rail');await expect(cards).toHaveCount(6);
  await page.locator('#card').selectOption('T06');await expect(cards).toHaveCount(1);
  await page.locator('#zoom').selectOption('1');expect(await fitting()).toEqual([]);
  await page.locator('#route').selectOption('all');await expect(cards).toHaveCount(12);expect(await fitting()).toEqual([]);
  await page.emulateMedia({media:'print'});await expect(page.locator('.lab-nav')).toBeHidden();
  const b=await cards.first().boundingBox();expect(Math.abs(b.width-63*96/25.4)).toBeLessThan(1);expect(Math.abs(b.height-88*96/25.4)).toBeLessThan(1);
  expect(await fitting()).toEqual([]);
  await page.emulateMedia({media:'screen'});await page.locator('#zoom').selectOption('1.4');
  await page.screenshot({path:'/tmp/partners-'+width+'.png',fullPage:true});
  await page.getByRole('link',{name:'Карты целей',exact:true}).click();
  await expect(page.locator('#compare .sf-goal-face')).toHaveCount(18);
  await page.getByRole('link',{name:'Партнёры',exact:true}).click();await expect(cards).toHaveCount(12);
  expect(errors).toEqual([]);
 });
}
