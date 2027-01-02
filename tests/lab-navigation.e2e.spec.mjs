import {test,expect} from '@playwright/test';
if(process.env.SF_CHROMIUM) test.use({launchOptions:{executablePath:process.env.SF_CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--single-process','--no-zygote']}});
const pages=[
 ['Тайлы','physical-tile-lab.html','tiles','#catalog svg'],
 ['Карты целей','physical-goal-lab.html','goals','#compare .sf-goal-face'],
 ['Партнёры','physical-partnership-lab.html','partners','#cards .partner-card'],
 ['Иконки','physical-icon-lab.html','icons','#candidates svg'],
 ['Редактор карты','physical-map-lab.html','map','#mapSvg'],
 ['Катастрофа','catastrophe.html','catastrophe','#mapWindow svg'],
 ['География (архив)','physical-geographic-requirement-lab.html','geography','#catalog svg'],
];
for(const [width,height] of [[1280,900],[390,844],[932,430]]){
 test('shared laboratory navigation '+width+'×'+height,async({page})=>{
  test.setTimeout(60000);
  await page.setViewportSize({width,height});
  const errors=[];page.on('pageerror',err=>errors.push(err.message));
  // Existing deep links remain valid, not just the new common entry.
  await page.goto('/physical-tile-lab.html?batch=all&v=25');
  const nav=page.locator('.lab-nav');
  for(const [label,path,id,content] of pages){
   await expect(nav.getByRole('link')).toHaveCount(7);
   if(id!=='tiles'){
    await nav.getByRole('link',{name:label,exact:true}).click();
    await expect(page).toHaveURL(new RegExp('/'+path.replace('.','\\.')+'\\?nav=1(?:&v=(?:1|17|35|recovery44))?$'));
   }
   await expect(nav).toHaveAttribute('data-current',id);
   await expect(nav.locator('a[aria-current="page"]')).toHaveText(label);
   await expect(page.locator(content).first()).toBeAttached();
   expect(await nav.locator('a').evaluateAll(as=>as.every(a=>a.getBoundingClientRect().right<=innerWidth+1&&a.getBoundingClientRect().left>=0))).toBe(true);
   if(id==='tiles'){
    await expect(page.locator('#batch')).toHaveValue('all');
    await page.locator('#side').selectOption('back');
    await nav.getByRole('link',{name:label,exact:true}).click();
    await expect(page.locator('#side')).toHaveValue('back');
   }
   if(id==='goals'){
    await expect(page.locator('#compare .sf-goal-face')).toHaveCount(18);
    await page.locator('#goal').selectOption('C18');
    await expect(page.locator('#compare .sf-goal-face')).toHaveCount(1);
    await page.locator('#goal').selectOption('all');
   }
   await page.emulateMedia({media:'print'});
   await expect(nav).toBeHidden();
   await page.emulateMedia({media:'screen'});
  }
  await nav.getByRole('link',{name:'Тайлы',exact:true}).click();
  await expect(page).toHaveURL(/physical-tile-lab\.html\?batch=all&nav=1&v=42$/);
  await expect(page.locator('#batch')).toHaveValue('all');
  expect(errors).toEqual([]);
 });
}
test('game settings open labs in a separate tab and leave the game save unchanged',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.addInitScript(()=>localStorage.setItem('sf1906_office_preview_config_v1',JSON.stringify({roles:['human','human','human']})));
 await page.goto('/office-preview/map-first-game.html?office=50&nav=1');
 await expect(page.locator('.version-badge')).toHaveText('ОФИС 59');
 if(await page.locator('#botSetup').isVisible())await page.locator('#botClose').click();
 const saved=await page.evaluate(()=>localStorage.getItem('sf1906_office_preview_v1'));
 const url=page.url();
 await page.locator('#settingsBtn').click();
 await expect(page.locator('#openLabsLink')).toBeVisible();
 const destination=await page.locator('#openLabsLink').evaluate(a=>a.href);
 const [popup]=await Promise.all([page.waitForEvent('popup'),page.locator('#openLabsLink').click()]);
 await expect(popup).toHaveURL(destination);
 expect(new URL(destination).pathname).toMatch(/physical-tile-lab\.html$/);
 expect(new URL(destination).searchParams.get('batch')).toBe('all');
 expect(new URL(destination).searchParams.get('nav')).toBe('1');
 await expect(popup.locator('.lab-nav a')).toHaveCount(7);
 expect(page.url()).toBe(url);
 expect(await page.evaluate(()=>localStorage.getItem('sf1906_office_preview_v1'))).toEqual(saved);
 await popup.close();
});
