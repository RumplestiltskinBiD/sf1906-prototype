import {test,expect} from '@playwright/test';
import {initialBotGame,seeded} from '../office-preview/bot.mjs';
const KEY='sf1906_office_preview_v1',URL='/office-preview/map-first-game.html?office=51&ui=economy205';
if(process.env.SF_CHROMIUM)test.use({launchOptions:{executablePath:process.env.SF_CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--single-process','--no-zygote']}});
test('new game starts at 20/5, reload and live rules agree',async({page})=>{
 await page.setViewportSize({width:390,height:844});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem('sf1906_office_preview_config_v1',JSON.stringify({roles:['human','human','human']})));
 await page.goto(URL);if(await page.locator('#botSetup').isVisible())await page.locator('#botClose').click();
 const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY);
 const state=await saved();expect(state.baseRoundIncome).toBe(5);expect(state.players.map(p=>p.capital)).toEqual([20,20,20]);
 expect(state.players.every(p=>!p.debugIncomeAdjustment)).toBe(true);
 await expect(page.locator('#playersBar')).toContainText('$20');
 await page.reload();expect((await saved()).baseRoundIncome).toBe(5);
 await page.locator('#helpBtn').click();await page.locator('.rg-topic').filter({hasText:'Начало и игровой год'}).click();await expect(page.locator('#rulesBody')).toContainText('Стартовый капитал $20');await expect(page.locator('#rulesBody')).toContainText('Базовый доход новых партий $5');
 expect(errors).toEqual([]);
});
test('legacy save is not granted new starting money or double income',async({page})=>{
 const s=initialBotGame(seeded(4));delete s.baseRoundIncome;s.players[0].capital=35;s.players[0].debugIncomeAdjustment=2;
 await page.addInitScript(({key,state})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(state));localStorage.setItem('sf1906_office_preview_config_v1',JSON.stringify({roles:['human','human','human']}));},{key:KEY,state:s});
 await page.goto(URL);await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.baseRoundIncome===3,KEY);const loaded=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY);
 expect(loaded.baseRoundIncome).toBe(3);expect(loaded.players[0].capital).toBe(35);expect(loaded.players[0].debugIncomeAdjustment).toBe(2);
});
