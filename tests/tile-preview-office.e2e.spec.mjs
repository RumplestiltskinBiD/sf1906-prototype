import {test,expect} from '@playwright/test';
import {initialBotGame,seeded} from '../office-preview/bot.mjs';
import {projectById} from '../office-preview/game-core.js';
import {E614_ORDINALS} from '../office-preview/physical-playtest-e614-state.js';
const KEY='sf1906_office_preview_v1';
if(process.env.SF_CHROMIUM)test.use({launchOptions:{executablePath:process.env.SF_CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--single-process','--no-zygote']}});
function game(){
 const s=initialBotGame(seeded(5));
 Object.assign(s,{phase:'development',view:'city',round:3,developmentPlayer:0,developmentComplete:false,activationMainActionUsed:false,developmentSlotsUsed:[0,0,0],newsCurrentIds:['E01'],newsLastResolvedRound:2,projectMarketRefreshedRound:3,uiNewsAnnouncementRound:3});
 s.players.forEach(p=>{p.capital=30;p.goals=[];p.suspicion=0;p.workers.forEach(w=>{w.districtId='soma';w.used=false;w.jailed=false});});
 s.activeWorkerId=s.players[0].workers[0].id;
 const b=(id,playerId,projectId,districtId,slot,extra={})=>({id,playerId,projectId,districtId,plotSlot:E614_ORDINALS[districtId][slot],status:'complete',materialsDelivered:[...projectById(projectId).materials],warehouseInventory:[],startedRound:1,completedRound:1,...extra});
 s.constructions=[
  b('F',1,'fishery','soma',0,{fishStock:2,contrabandStock:1}),
  b('P',0,'pub','soma',1),
  b('FH',0,'firehouse','mission',0),
  b('BUILD',0,'factory','mission',1,{status:'under-construction',materialsDelivered:['Lumber'],completedRound:null}),
  b('FH2',1,'firehouse','civic',0)
 ];
 s.actionSpaceOccupancy={FH2:2};s.players[2].workers[0].used=true;s.developmentSlotsUsed[2]=1;
 return s;
}
for(const [width,height] of [[1280,900],[390,844],[932,430],[390,670]])test('tap opens large live tile and does not interrupt delivery '+width+'×'+height,async({page},testInfo)=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width,height});
 await page.addInitScript(({key,state})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(state));localStorage.setItem('sf1906_office_preview_config_v1',JSON.stringify({roles:['human','human','human']}));},{key:KEY,state:game()});
 await page.goto('/office-preview/map-first-game.html?office=50&ui=tile2');
 if(await page.locator('#annualNewsDialog').isVisible())await page.locator('#annualNewsDialog button').first().click();
 if(await page.locator('#botSetup').isVisible())await page.locator('#botClose').click();
 const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY);
 const tap=async(id)=>{const tile=page.locator('[data-construction-token="'+id+'"] .game-tile-hit');await tile.click();};
 await tap('F');
 const preview=page.locator('.map-first-context-top .game-tile-inspector');
 await expect(preview).toBeVisible();
 await expect(preview.locator('[data-game-tile-project=fishery]')).toBeVisible();
 await expect(preview.locator('.game-tile-owner')).toContainText('Красный');
 await expect(preview.locator('[data-notch-owner="1"]')).toHaveAttribute('transform',/^rotate\(0 /);
 await expect(page.locator('[data-construction-token=F] [data-notch-owner="1"]')).toHaveAttribute('transform',/^rotate\(60 /);

 await expect(preview.locator('[data-live-resource=FishProduce]')).toHaveCount(2);
 await expect(preview.locator('[data-live-resource=Contraband]')).toHaveCount(1);
 const layout=await preview.evaluate(e=>{
  const svg=e.querySelector('svg'),r=svg.getBoundingClientRect(),scroll=e.closest('.map-first-panel-scroll').getBoundingClientRect();
  return {w:r.width,h:r.height,y:r.top,bottom:r.bottom,scrollTop:scroll.top,scrollBottom:scroll.bottom,overflow:e.scrollWidth-e.clientWidth};
 });
 expect(layout.w).toBeGreaterThanOrEqual(145);
 expect(Math.abs(layout.w-layout.h)).toBeLessThanOrEqual(2);
 expect(layout.y).toBeGreaterThanOrEqual(layout.scrollTop-1);
 expect(layout.bottom).toBeLessThanOrEqual(layout.scrollBottom+1);
 expect(layout.overflow).toBeLessThanOrEqual(1);
 const buttons=page.locator('.map-first-footer .map-first-building-actions button');
 await expect(buttons).toHaveCount(2);
 for(const b of await buttons.all()){
   await expect(b).toBeVisible();
   expect(await b.evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&e.scrollHeight<=e.clientHeight+1;})).toBe(true);
 }
 await page.screenshot({path:testInfo.outputPath('large-tile.png')});
 await expect(page.locator('.map-first-context-more .game-tile-inspector')).toHaveCount(0);
 // The occupied foreign service still displays both the original action
 // cell and the actual owner/occupant; occupation on the board is unchanged.
 await tap('FH2');
 await expect(preview.locator('.game-tile-owner')).toContainText('Красный');
 await expect(preview.locator('.game-tile-action-status')).toContainText('Модернизация / инспекция');
 await expect(preview.locator('.game-tile-action-occupant')).toContainText('Занято: Зелёный');
 await expect(preview.locator('[data-live-piece=action-marker]')).toHaveCount(0);
 await expect(preview.locator('[data-component-slot=worker]')).toBeVisible();
 await expect(page.locator('[data-construction-token=FH2] [data-live-piece=action-marker][data-action-occupant="2"]')).toHaveCount(1);
 await expect(preview.locator('[data-notch-owner="1"]')).toHaveAttribute('transform',/^rotate\(0 /);
 const actionLayout=await preview.evaluate(e=>{const sc=e.closest('.map-first-panel-scroll').getBoundingClientRect(),a=e.querySelector('.game-tile-action-status').getBoundingClientRect(),i=e.querySelector('svg').getBoundingClientRect();return a.top>=sc.top-1&&a.bottom<=i.top+1&&i.bottom<=sc.bottom+1&&i.width>=145;});
 expect(actionLayout).toBe(true);
 await page.screenshot({path:testInfo.outputPath('occupied-tile.png')});
 // A second map tap replaces the tile immediately.
 await tap('BUILD');await expect(preview.locator('[data-game-tile-project=factory][data-game-tile-side=front]')).toBeVisible();
 await expect(page.locator('.map-first-building-actions button').filter({hasText:'Доставить материалы'})).toBeEnabled();
 // Select production from the same contextual panel and finish an actual delivery.
 await tap('F');
 await page.getByRole('button',{name:'Забрать розовые товары · доставка',exact:true}).click();
 await expect(page.locator('.map-first-sidebar')).toHaveAttribute('data-tab','actions');
 await page.locator('[data-load=FishProduce]').click();
 await page.locator('#deliveryBeginRoute').click();await page.locator('#deliveryLockRoute').click();
 await page.locator('[data-construction-token=P][data-delivery-drop-target=P]').dispatchEvent('click');
 await expect(page.locator('[data-drop-kind=goods-sale][data-drop-id=P][data-drop-type=FishProduce]')).toBeVisible();
 await page.locator('[data-drop-kind=goods-sale][data-drop-id=P][data-drop-type=FishProduce]').click();
 await page.locator('#deliveryConfirm').click();
 expect((await saved()).constructions.find(c=>c.id==='F').fishStock).toBe(1);
 await tap('F');await expect(preview.locator('[data-live-resource=FishProduce]')).toHaveCount(1);
 // The same one-tap tile panel still delegates special actions to existing rules.
 await tap('FH');
 await expect(preview.locator('.game-tile-action-occupant')).toHaveText('Свободно');
 await page.getByRole('button',{name:'Пожарная модернизация',exact:true}).click();
 await expect(page.locator('#fireTargetPanel')).toBeVisible();
 await tap('P');
 await expect(page.locator('.map-first-sidebar')).toHaveAttribute('data-tab','actions');
 await expect(page.locator('#fireTargetPanel [data-fire-target=P]')).toHaveClass(/map-first-selected-target/);
 await page.locator('#fireTargetPanel [data-fire-target=P]').click();
 expect((await saved()).constructions.find(c=>c.id==='P').fireSafetyModernized).toBe(true);
 await page.reload();expect((await saved()).constructions.find(c=>c.id==='F').fishStock).toBe(1);
 expect((await saved()).constructions.find(c=>c.id==='P').fireSafetyModernized).toBe(true);
 expect(errors).toEqual([]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
});

test('reviewed bank formula is unobscured in the green owner preview',async({page})=>{
 const state=game();
 state.constructions.push({id:'BANK',projectId:'bank',districtId:'financial',playerId:2,plotSlot:E614_ORDINALS.financial[0],status:'complete',materialsDelivered:[...projectById('bank').materials],warehouseInventory:[],startedRound:1,completedRound:1});
 state.actionSpaceOccupancy.BANK=1;
 await page.setViewportSize({width:390,height:844});
 await page.addInitScript(({key,state})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(state));localStorage.setItem('sf1906_office_preview_config_v1',JSON.stringify({roles:['human','human','human']}));},{key:KEY,state});
 await page.goto('/office-preview/map-first-game.html?office=50&ui=tile2');
 if(await page.locator('#annualNewsDialog').isVisible())await page.locator('#annualNewsDialog button').first().click();
 if(await page.locator('#botSetup').isVisible())await page.locator('#botClose').click();
 const map=page.locator('[data-construction-token=BANK]');
 await expect(map.locator('[data-notch-owner="2"]')).toHaveAttribute('transform',/^rotate\(120 /);
 await expect(map.locator('[data-live-piece=action-marker][data-action-occupant="1"]')).toHaveCount(1);
 await map.locator('.game-tile-hit').click();
 const preview=page.locator('.map-first-context-top .game-tile-inspector');
 await expect(preview.locator('.game-tile-owner')).toContainText('Зелёный');
 await expect(preview.locator('.game-tile-action-occupant')).toContainText('Занято: Красный');
 await expect(preview.locator('[data-notch-owner="2"]')).toHaveAttribute('transform',/^rotate\(0 /);
 await expect(preview.locator('[data-worker-formula=bank]')).toBeVisible();
 await expect(preview.locator('[data-live-piece=action-marker]')).toHaveCount(0);
 expect(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).actionSpaceOccupancy.BANK,KEY)).toBe(1);
});
