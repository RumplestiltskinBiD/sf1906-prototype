import {test,expect} from '@playwright/test';
import {initialBotGame,seeded} from '../office-preview/bot.mjs';
import {projectById} from '../office-preview/game-core.js';
import {E614_ORDINALS} from '../office-preview/physical-playtest-e614-state.js';
const KEY='sf1906_office_preview_v1';
if(process.env.SF_CHROMIUM)test.use({launchOptions:{executablePath:process.env.SF_CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--single-process','--no-zygote']}});
function game(){
 const s=initialBotGame(seeded(5));
 Object.assign(s,{phase:'development',view:'city',round:6,developmentPlayer:0,developmentComplete:false,activationMainActionUsed:false,developmentSlotsUsed:[0,0,0],newsCurrentIds:[],newsLastResolvedRound:5,projectMarketRefreshedRound:6,uiNewsAnnouncementRound:6});
 s.players.forEach((p,i)=>{p.capital=20;p.prestige=0;p.influence=[2,3,4][i];p.goals=[];p.workers.forEach(w=>{w.districtId='mission';w.used=false;w.jailed=false});});
 s.yearTurnOrder=[2,1,0];s.activeWorkerId=s.players[0].workers[0].id;
 const b=(id,playerId,projectId,districtId,slot)=>({id,playerId,projectId,districtId,plotSlot:E614_ORDINALS[districtId][slot],status:'complete',materialsDelivered:[...projectById(projectId).materials],warehouseInventory:[],startedRound:1,completedRound:1});
 s.constructions=[b('FH',0,'firehouse','mission',0),b('FAC',1,'factory','mission',1),b('WOOD',2,'woodworks','mission',2),b('FOUNDRY',1,'foundry','soma',0),b('OTHERWOOD',2,'woodworks','soma',1),b('LAST',1,'factory','potrero',0)];
 return s;
}
for(const [width,height] of [[1280,900],[390,844],[932,430],[390,670]])test('Fire inspection options fit and scroll '+width+'×'+height,async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width,height});
 await page.addInitScript(({key,state})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(state));localStorage.setItem('sf1906_office_preview_config_v1',JSON.stringify({roles:['human','human','human']}));},{key:KEY,state:game()});
 await page.goto('/office-preview/map-first-game.html?office=49');
 if(await page.locator('#annualNewsDialog').isVisible())await page.locator('#annualNewsDialog button').first().click();
 if(await page.locator('#botSetup').isVisible())await page.locator('#botClose').click();
 const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY);
 const open=async()=>{
  await page.locator('.map-first-action-directory summary').click();
  await page.locator('#cityActions [data-fire-mode="inspect"][data-firehouse-id="FH"]').click();
  await expect(page.locator('#fireTargetPanel')).toBeVisible();
 };
 await open();
 const buttons=page.locator('#fireTargetPanel [data-fire-target]');
 await expect(buttons).toHaveCount(9);
 await expect(buttons.filter({hasText:'Mission'}).first()).toContainText('2 объект');
 await expect(page.locator('#fireTargetPanel [data-fire-target="civic"]')).toBeDisabled();
 const bad=await buttons.evaluateAll(rows=>rows.flatMap((b,i)=>{
  const box=b.getBoundingClientRect(), last=b.lastElementChild.getBoundingClientRect(), next=rows[i+1]?.getBoundingClientRect();
  return last.bottom>box.bottom-2||b.scrollHeight>b.clientHeight+1||b.scrollWidth>b.clientWidth+1||(next&&next.top<box.bottom)?[{id:b.dataset.fireTarget,height:box.height,textBottom:last.bottom,buttonBottom:box.bottom}]:[];
 }));
 expect(bad).toEqual([]);
 await page.locator('#cancelFireAction').click();await expect(page.locator('#fireTargetPanel')).toHaveCount(0);
 expect((await saved()).activationMainActionUsed).toBe(false);
 await open();
 // Scroll to a far-away option and choose it rather than the first visible card.
 await page.locator('#fireTargetPanel [data-fire-target="potrero"]').click();
 const check=async()=>{const s=await saved();expect(s.constructions.find(c=>c.id==='LAST').fireSafetyModernized).toBe(true);expect(s.constructions.find(c=>c.id==='FAC').fireSafetyModernized).not.toBe(true);expect(s.players[1].capital).toBe(17);expect(s.players[0].workers[0].used).toBe(true);};
 await check();await page.reload();await check();
 expect(errors).toEqual([]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
});
