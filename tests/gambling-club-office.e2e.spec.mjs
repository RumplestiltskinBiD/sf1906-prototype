import {test,expect} from '@playwright/test';
import {initialBotGame,seeded} from '../office-preview/bot.mjs';
import {projectById} from '../office-preview/game-core.js';
import {E614_ORDINALS} from '../office-preview/physical-playtest-e614-state.js';
const KEY='sf1906_office_preview_v1';
if(process.env.SF_CHROMIUM)test.use({launchOptions:{executablePath:process.env.SF_CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--single-process','--no-zygote']}});
function fixture(){
 const s=initialBotGame(seeded(5));Object.assign(s,{phase:'development',view:'city',developmentPlayer:0,developmentComplete:false,activationMainActionUsed:false,newsCurrentIds:['E01'],newsH02Incident:null,round:3,projectMarketRefreshedRound:3,activeWorkerId:s.players[0].workers[0].id,newspaperAnnouncementRound:3,nextConstructionId:4,procurementRemaining:0});
 s.players.forEach(p=>{p.capital=30;p.portfolio=[]});
 s.constructions=[['C1',1,'fishery',{fishStock:2,contrabandStock:1}],['C2',2,'gambling_club',{}]].map(([id,playerId,projectId,extra],i)=>({id,playerId,projectId,districtId:'soma',plotSlot:E614_ORDINALS.soma[i],status:'complete',materialsDelivered:[...projectById(projectId).materials],warehouseInventory:[],startedRound:1,completedRound:1,...extra}));return s;
}
for(const [width,height] of [[1280,900],[390,844],[932,430]])test('gambling club real contraband sale '+width+'×'+height,async({page})=>{
 await page.setViewportSize({width,height});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(({key,state})=>{localStorage.setItem(key,JSON.stringify(state));localStorage.setItem('sf1906_office_preview_config_v1',JSON.stringify({roles:['human','human','human']}));},{key:KEY,state:fixture()});
 await page.goto('/office-preview/map-first-game.html?office=50');await expect(page.locator('.version-badge')).toHaveText('ОФИС 59');
 if(await page.locator('#botSetup').isVisible())await page.locator('#botClose').click();
 if(await page.locator('#annualNewsDialog').isVisible())await page.locator('#annualNewsDialog button').first().click();
 const club=page.locator('[data-construction-token=C2]');
 await expect(club.locator('[data-game-tile-layout=reviewed]')).toHaveCount(1);
 await expect(club.locator('[data-icon=contraband-receive]')).toHaveCount(1);
 await expect(club.locator('[data-component-slot]')).toHaveCount(0);
 await page.locator('#actionDelivery').dispatchEvent('click');
 await page.locator('[data-delivery-goods=C1][data-delivery-contraband=C1]').dispatchEvent('click');
 await page.locator('[data-ds-contraband=C1]').click();
 await page.locator('[data-load=Contraband]').click();
 await page.locator('#deliveryBeginRoute').click();await page.locator('#deliveryLockRoute').click();
 await page.locator('[data-construction-token=C2][data-delivery-drop-target=C2]').dispatchEvent('click');
 await page.locator('[data-drop-kind=contraband-sale][data-drop-id=C2][data-drop-type=Contraband]').click();
 await page.locator('#deliveryConfirm').click();
 const saved=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),KEY);
 expect(saved.constructions.find(c=>c.id==='C1')).toMatchObject({fishStock:2,contrabandStock:0});
 expect(saved.players.map(p=>p.suspicion)).toEqual([1,0,0]);expect(saved.players.map(p=>p.capital)).toEqual([35,31,31]);
 await page.locator('#helpBtn').click();await page.locator('#rulesSearch').fill('Игорный клуб');await expect(page.locator('.rg-result').filter({hasText:'Игорный клуб'}).first()).toBeVisible();
 expect(errors).toEqual([]);
});
