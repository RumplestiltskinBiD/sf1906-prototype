import {test,expect} from '@playwright/test';
import {initialBotGame,seeded} from '../office-preview/bot.mjs';
import {projectById} from '../office-preview/game-core.js';
import {E614_ORDINALS} from '../office-preview/physical-playtest-e614-state.js';
const KEY='sf1906_office_preview_v1';
if(process.env.SF_CHROMIUM)test.use({launchOptions:{executablePath:process.env.SF_CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--single-process','--no-zygote']}});
function fixture(){
 const s=initialBotGame(seeded(5));Object.assign(s,{phase:'development',view:'city',developmentPlayer:0,developmentComplete:false,activationMainActionUsed:true,newsCurrentIds:['E01'],newsH02Incident:null,round:3,projectMarketRefreshedRound:3,activeWorkerId:s.players[0].workers[0].id,newspaperAnnouncementRound:3,nextConstructionId:4,procurementRemaining:0});
 s.players.forEach(p=>{p.capital=10;p.portfolio=[];p.goals=[];p.suspicion=0;p.workers.forEach(w=>{w.districtId='soma';w.used=false;w.jailed=false});});
 // The main action was already used; only delivery remains for the bot.
 s.players[0].workers[0].used=true;
 s.constructions=[['C1',1,'customs_warehouse',{contrabandStock:2}],['C2',2,'gambling_club',{}]].map(([id,playerId,projectId,extra],i)=>({id,playerId,projectId,districtId:'soma',plotSlot:E614_ORDINALS.soma[i],status:'complete',materialsDelivered:[...projectById(projectId).materials],warehouseInventory:[],startedRound:1,completedRound:1,...extra}));
 return s;
}
for(const [width,height] of [[1280,900],[390,844],[932,430]])test('OFFICE 48 actual bot delivers contraband on '+width+'×'+height,async({page})=>{
 await page.setViewportSize({width,height});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(({key,state})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(state));localStorage.setItem('sf1906_office_preview_config_v1',JSON.stringify({roles:['economist','human','human']}));},{key:KEY,state:fixture()});
 await page.goto('/office-preview/map-first-game.html?office=48');await expect(page.locator('.version-badge')).toHaveText('ОФИС 48');
 if(await page.locator('#annualNewsDialog').isVisible())await page.locator('#annualNewsDialog button').first().click();
 await page.locator('#botSettingsBtn').click();await page.locator('#botRun').click();
 await expect.poll(async()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)).constructions.find(c=>c.id==='C1')?.contrabandStock,KEY)).toBe(1);
 const s=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY);
 expect(s.players.map(p=>p.suspicion)).toEqual([1,0,0]);expect(s.players.map(p=>p.capital)).toEqual([15,11,11]);expect(s.log.some(e=>e.msg.includes('контрабанда продана'))).toBe(true);
 await page.reload();await expect(page.locator('.version-badge')).toHaveText('ОФИС 48');
 const after=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY);expect(after.constructions.find(c=>c.id==='C1').contrabandStock).toBe(1);expect(after.players[0].suspicion).toBe(1);
 expect(errors).toEqual([]);
});
