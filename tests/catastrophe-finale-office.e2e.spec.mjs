import {test,expect} from '@playwright/test';
import {initialBotGame,seeded} from '../office-preview/bot.mjs';
import {projectById} from '../office-preview/game-core.js';
import {E614_ORDINALS} from '../office-preview/physical-playtest-e614-state.js';
const KEY='sf1906_office_preview_v1';
if(process.env.SF_CHROMIUM)test.use({launchOptions:{executablePath:process.env.SF_CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--single-process','--no-zygote']}});
function game(){
 const s=initialBotGame(seeded(5));Object.assign(s,{phase:'development',view:'city',round:6,developmentPlayer:0,developmentComplete:true,developmentSlotsUsed:[3,3,3],pressCampaignQueuedRound:6,pendingPressCampaigns:[],newsCurrentIds:['E01'],newsLastResolvedRound:6,projectMarketRefreshedRound:6,uiNewsAnnouncementRound:6});
 s.players.forEach(p=>{p.prestige=10;p.goals=[];p.suspicion=0;p.workers.forEach(w=>{w.used=true;w.jailed=false});});
 for(const d of Object.values(s.districts)){d.earthquakeRisk=0;d.fireRisk=0;}s.districts.mission.earthquakeRisk=3;s.districts.soma.earthquakeRisk=2;
 s.constructions=[
  {id:'C1',projectId:'warehouse',playerId:0,districtId:'soma',warehouseInventory:['Lumber','Masonry','Steel']},
  {id:'C2',projectId:'fishery',playerId:1,districtId:'mission',fishStock:2,contrabandStock:1},
  {id:'C3',projectId:'orphanage',playerId:2,districtId:'northbeach'},
 ].map(c=>({...c,status:'complete',plotSlot:E614_ORDINALS[c.districtId][0],materialsDelivered:[...projectById(c.projectId).materials],startedRound:1,completedRound:1}));
 return s;
}
for(const [width,height] of [[1280,900],[390,844],[932,430]])test('OFFICE 50 final round, replay and reload '+width+'×'+height,async({page})=>{
 await page.setViewportSize({width,height});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(({key,state})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(state));localStorage.setItem('sf1906_office_preview_config_v1',JSON.stringify({roles:['human','human','human']}));},{key:KEY,state:game()});
 await page.goto('/office-preview/map-first-game.html?office=50');await expect(page.locator('.version-badge')).toHaveText('ОФИС 55');
 if(await page.locator('#annualNewsDialog').isVisible())await page.locator('#annualNewsDialog button').first().click();
 await expect(page.locator('#catastropheFinaleDialog')).not.toBeVisible();
 await page.locator('#endRoundBtn').click();
 await expect(page.locator('#catastropheFinaleDialog')).toBeVisible();
 await expect(page.locator('#finaleHeading')).toHaveText('1 · Землетрясение');
 await page.locator('[data-finale-next]').click();await expect(page.locator('#finaleHeading')).toContainText('Начальные очаги');
 await page.locator('[data-finale-next]').click();await expect(page.locator('#finaleHeading')).toContainText('Распространение пожара');
 await page.locator('[data-finale-skip]').click();await expect(page.locator('.finale-score')).toHaveCount(3);
 const s=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY);
 expect(s.players.map(p=>p.prestige)).toEqual([14,10,15]);expect(s.catastropheFinale.profile).toBe('B-min');expect(s.catastropheFinale.winners).toEqual([2]);
 const box=await page.locator('#catastropheFinaleDialog').boundingBox();expect(box.x).toBeGreaterThanOrEqual(0);expect(box.y).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(width+1);expect(box.y+box.height).toBeLessThanOrEqual(height+1);
 await page.locator('[data-finale-close]').click();await page.locator('#catastropheFinaleBtn').click();await expect(page.locator('#finaleHeading')).toContainText('Восстановление города');
 await page.reload();await expect(page.locator('#catastropheFinaleDialog')).toBeVisible();const after=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY);
 expect(after.players.map(p=>p.prestige)).toEqual([14,10,15]);expect(after.catastropheFinale).toEqual(s.catastropheFinale);
 expect(errors).toEqual([]);
});
