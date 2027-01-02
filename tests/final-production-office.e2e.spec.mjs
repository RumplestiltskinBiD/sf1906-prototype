import {test,expect} from '@playwright/test';
import {initialBotGame,seeded} from '../office-preview/bot.mjs';
import {projectById} from '../office-preview/game-core.js';
import {E614_ORDINALS} from '../office-preview/physical-playtest-e614-state.js';
const KEY='sf1906_office_preview_v1';
if(process.env.SF_CHROMIUM)test.use({launchOptions:{executablePath:process.env.SF_CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--single-process','--no-zygote']}});
function game(){
 const s=initialBotGame(seeded(5));Object.assign(s,{phase:'development',view:'city',round:6,developmentPlayer:0,developmentComplete:true,developmentSlotsUsed:[3,3,3],pressCampaignQueuedRound:6,pendingPressCampaigns:[],newsCurrentIds:['E01'],newsLastResolvedRound:6,projectMarketRefreshedRound:6,uiNewsAnnouncementRound:6});
 s.players.forEach(p=>{p.capital=20;p.prestige=10;p.goals=[];p.suspicion=0;p.workers.forEach(w=>{w.used=true;w.jailed=false});});
 for(const d of Object.values(s.districts)){d.earthquakeRisk=0;d.fireRisk=0;}s.districts.mission.earthquakeRisk=3;
 s.constructions=[
  {id:'B',projectId:'steam_bakery',playerId:0,districtId:'outerrichmond',breadStock:2,breadProductionRound:6,breadProductionQuantity:2},
  {id:'F',projectId:'fishery',playerId:1,districtId:'mission',fishStock:0,contrabandStock:0},
  {id:'B2',projectId:'steam_bakery',playerId:2,districtId:'northbeach',breadStock:2,breadProductionRound:6,breadProductionQuantity:2}
 ].map(c=>({...c,status:'complete',plotSlot:E614_ORDINALS[c.districtId][0],materialsDelivered:[...projectById(c.projectId).materials],startedRound:1,completedRound:6}));
 return s;
}
for(const [width,height] of [[1280,900],[390,844],[932,430]])test('1906 final bread before catastrophe '+width+'×'+height,async({page})=>{
 await page.setViewportSize({width,height});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(({key,state})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(state));localStorage.setItem('sf1906_office_preview_config_v1',JSON.stringify({roles:['human','human','human']}));},{key:KEY,state:game()});
 await page.goto('/office-preview/map-first-game.html?office=50');await expect(page.locator('.version-badge')).toHaveText('ОФИС 59');
 if(await page.locator('#annualNewsDialog').isVisible())await page.locator('#annualNewsDialog button').first().click();
 await page.locator('#endRoundBtn').click();
 await expect(page.locator('#yearTransitionSheet')).toContainText('1906');
 await expect(page.locator('#yearTransitionSheet')).toContainText('+1 VP');
 await expect(page.locator('#catastropheFinaleDialog')).not.toBeVisible();
 const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY);
 await page.locator('[data-bread-output="4"]').click();
 expect((await saved()).constructions[0].breadStock).toBe(4);
 await page.reload();await expect(page.locator('#yearTransitionSheet')).toContainText('Зелёный');
 await page.locator('[data-bread-output="2"]').click();
 await expect(page.locator('#catastropheFinaleDialog')).toBeVisible();
 await page.locator('[data-finale-skip]').click();
 const s=await saved();
 expect(s.catastropheFinale.entries.find(c=>c.constructionId==='B').stockVp).toBe(4);
 expect(s.catastropheFinale.entries.find(c=>c.constructionId==='F').stockVp).toBe(0);
 expect(s.catastropheFinale.entries.find(c=>c.constructionId==='B2').stockVp).toBe(2);
 expect(s.players.map(p=>p.breadIncomePenalty)).toEqual([2,0,2]);
 expect(s.players.map(p=>p.capital)).toEqual([20,20,20]);
 await page.reload();await expect(page.locator('#catastropheFinaleDialog')).toBeVisible();
 expect((await saved()).catastropheFinale).toEqual(s.catastropheFinale);
 expect(errors).toEqual([]);
});
