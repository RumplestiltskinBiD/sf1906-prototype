import {test,expect} from '@playwright/test';
import {initialBotGame,seeded} from '../office-preview/bot.mjs';
import {projectById} from '../office-preview/game-core.js';
import {E614_ORDINALS} from '../office-preview/physical-playtest-e614-state.js';
const KEY='sf1906_office_preview_v1';
if(process.env.SF_CHROMIUM)test.use({launchOptions:{executablePath:process.env.SF_CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--single-process','--no-zygote']}});
function fixture(){
 const s=initialBotGame(seeded(5));Object.assign(s,{phase:'development',view:'city',developmentPlayer:0,developmentComplete:false,activationMainActionUsed:false,newsCurrentIds:['E01'],newsH02Incident:null,round:3,projectMarketRefreshedRound:3,activeWorkerId:s.players[0].workers[0].id,newspaperAnnouncementRound:3,nextConstructionId:4,procurementRemaining:0});
 s.players.forEach(p=>{p.capital=30;p.portfolio=[]});
 s.constructions=[['C1',1,'distillery',{spiritsStock:2,contrabandStock:1}],['C2',2,'gambling_club',{}],['C3',2,'pub',{}]].map(([id,playerId,projectId,extra],i)=>({id,playerId,projectId,districtId:'soma',plotSlot:E614_ORDINALS.soma[i],status:'complete',materialsDelivered:[...projectById(projectId).materials],warehouseInventory:[],startedRound:1,completedRound:1,...extra}));
 return s;
}
for(const [width,height] of [[1280,900],[390,844],[932,430]]){
 test('distillery laboratory and combined freight '+width+'×'+height,async({page})=>{
  test.setTimeout(60000);await page.setViewportSize({width,height});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/physical-tile-lab.html?building=distillery&v=37');
  await page.locator('#side').selectOption('back');
  for(const d of [50,45,40]){
   while(Number((await page.locator('#diameterLabel').innerText()).split(' ')[0])>d)await page.locator('#minus').click();
   await expect(page.locator('#catalog svg[data-audit-issues]').first()).toHaveAttribute('data-audit-issues','0');
   const root=page.locator('[data-reviewed-layout=distillery]');
   await expect(root.locator('[data-component-slot=stock]')).toHaveCount(3);
   expect(await root.locator('[data-production-resource] path').evaluateAll(a=>a.map(e=>e.getAttribute('fill')))).toEqual(['#E77DAD','#E77DAD','#008C83']);
  }
  await page.goto('/physical-icon-lab.html?nav=1&v=35');
  await expect(page.locator('#productionColors [data-production-resource]')).toHaveCount(5);
  await page.addInitScript(({key,state})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(state));localStorage.setItem('sf1906_office_preview_config_v1',JSON.stringify({roles:['human','human','human']}));},{key:KEY,state:fixture()});
  await page.goto('/office-preview/map-first-game.html?office=38');
  await expect(page.locator('.version-badge')).toHaveText('ОФИС 38');
  if(await page.locator('#botSetup').isVisible())await page.locator('#botClose').click();
  if(await page.locator('#annualNewsDialog').isVisible())await page.locator('#annualNewsDialog button').first().click();
  const source=page.locator('[data-construction-token=C1]');
  await expect(source.locator('[data-live-resource=SpiritsProduce]')).toHaveCount(2);
  await expect(source.locator('[data-live-resource=Contraband]')).toHaveCount(1);
  await page.locator('#actionDelivery').dispatchEvent('click');
  await page.locator('[data-delivery-goods=C1][data-delivery-contraband=C1]').dispatchEvent('click');
  await expect(page.locator('[data-ds-contraband=C1]')).toBeVisible();
  await page.locator('[data-ds-goods=C1]').click();
  for(let i=0;i<2;i++)await page.locator('[data-load=SpiritsProduce]').click();
  await expect(source.locator('[data-live-resource=SpiritsProduce]')).toHaveCount(0);
  await expect(source.locator('[data-live-resource=Contraband]')).toHaveCount(1);
  await page.locator('#deliveryBeginRoute').click();
  await source.dispatchEvent('click');
  await page.locator('[data-extra-cargo=Contraband]').click();
  await expect(source).toHaveAttribute('data-pending-pickup','3');
  await page.locator('#deliveryFinishPickup').click();await page.locator('#deliveryLockRoute').click();
  await page.locator('[data-construction-token=C3][data-delivery-drop-target=C3]').dispatchEvent('click');
  for(let i=0;i<2;i++)await page.locator('[data-drop-kind=goods-sale][data-drop-id=C3][data-drop-type=SpiritsProduce]').click();
  await page.locator('[data-construction-token=C2][data-delivery-drop-target=C2]').dispatchEvent('click');
  await page.locator('[data-drop-kind=contraband-sale][data-drop-id=C2][data-drop-type=Contraband]').click();
  await page.locator('#deliveryConfirm').click();
  const saved=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),KEY);
  expect(saved.constructions.find(c=>c.id==='C1')).toMatchObject({spiritsStock:0,contrabandStock:0});
  expect(saved.players.map(p=>p.suspicion)).toEqual([1,0,0]);expect(saved.players[0].capital).toBe(40);
  await page.reload();await expect(page.locator('.version-badge')).toHaveText('ОФИС 38');
  const afterReload=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),KEY);expect(afterReload.constructions.find(c=>c.id==='C1')).toMatchObject({spiritsStock:0,contrabandStock:0});
  expect(errors).toEqual([]);
 });
}
