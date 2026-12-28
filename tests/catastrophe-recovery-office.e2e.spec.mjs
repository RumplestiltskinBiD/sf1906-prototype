import {test,expect} from '@playwright/test';
import {initialBotGame,seeded} from '../office-preview/bot.mjs';
import {projectById} from '../office-preview/game-core.js';
const KEY='sf1906_office_preview_v1';
if(process.env.SF_CHROMIUM)test.use({launchOptions:{executablePath:process.env.SF_CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--single-process','--no-zygote']}});
function game(){
 const s=initialBotGame(seeded(5));s.finished=true;s.phase='finished';s.round=6;s.players.forEach(p=>p.prestige=10);s.log=[];
 for(const d of Object.values(s.districts)){d.earthquakeRisk=0;d.fireRisk=0;}s.districts.mission.earthquakeRisk=4;s.districts.soma.earthquakeRisk=3;
 s.constructions=[
  {id:'W',projectId:'warehouse',playerId:0,districtId:'soma',status:'complete',warehouseInventory:['Lumber','Masonry','Steel']},
  {id:'D',projectId:'distillery',playerId:0,districtId:'soma',status:'complete',spiritsStock:2,contrabandStock:1},
  {id:'X',projectId:'std_warehouse',playerId:1,districtId:'mission',status:'complete',warehouseInventory:['Lumber','Steel']},
  {id:'U',projectId:'cottages',playerId:0,districtId:'soma',status:'under-construction'},
 ].map(c=>({...c,materialsDelivered:c.status==='complete'?[...projectById(c.projectId).materials]:['Lumber','Masonry']}));
 return s;
}
for(const [width,height] of [[1280,900],[390,844],[932,430]])test('OFFICE recovery lab awards only surviving stock on '+width+'×'+height,async({page})=>{
 await page.setViewportSize({width,height});const errors=[];page.on('pageerror',e=>errors.push(e.message));const serialized=JSON.stringify(game());
 await page.goto('/catastrophe.html');await page.evaluate(([key,save])=>localStorage.setItem(key,save),[KEY,serialized]);await page.reload();
 await page.locator('#loadOfficeSaved').click();await expect(page.locator('#message')).toContainText('Загружена копия партии OFFICE');await expect(page.locator('#profileNote')).toContainText('У4+');
 await expect(page.locator('#applyRecoveryAward')).toBeDisabled();await page.locator('#quake').click();await page.locator('#all').click();
 await expect(page.locator('#recoveryPreview')).toContainText('Всего доступно 7 VP');
 await expect(page.locator('[data-recovery-player="0"]')).toContainText('2 выживших зданий (+2 VP), 5 запасов (+5 VP)');
 await expect(page.locator('[data-recovery-player="1"]')).toContainText('потеряно 1 зданий / 2 легальных запасов');
 await page.locator('#applyRecoveryAward').click();await expect(page.locator('#recoveryFeedback')).toContainText('начислено 7 VP');await expect(page.locator('#applyRecoveryAward')).toBeDisabled();
 await expect(page.locator('[data-recovery-player="0"]')).toContainText('Текущие VP копии: 17');
 expect(await page.evaluate(k=>localStorage.getItem(k),KEY)).toBe(serialized);
 await page.locator('#reset').click();await expect(page.locator('#applyRecoveryAward')).toBeDisabled();
 expect(errors).toEqual([]);
});
