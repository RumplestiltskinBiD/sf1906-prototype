import {test,expect} from '@playwright/test';
import {initialBotGame,seeded} from '../office-preview/bot.mjs';
import * as G from '../office-preview/game-core.js';
import {OFFICE_DEPARTMENTS,grantOfficeCard,assignOfficeCard} from '../office-preview/office-state.mjs';
import {E614_ORDINALS} from '../office-preview/physical-playtest-e614-state.js';
const KEY='sf1906_office_preview_v1';
if(process.env.SF_CHROMIUM)test.use({launchOptions:{executablePath:process.env.SF_CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--single-process','--no-zygote']}});
function game(level=3){
 const s=initialBotGame(seeded(5));Object.assign(s,{phase:'development',view:'city',developmentPlayer:0,developmentComplete:false,activationMainActionUsed:false,developmentSlotsUsed:[0,0,0],newsCurrentIds:['E01'],uiNewsAnnouncementRound:1,newsE01Contracts:null});
 s.players.forEach(p=>{p.capital=50;p.workersLeft=3;p.workers.forEach(w=>{w.districtId='financial';w.used=false;w.jailed=false});});s.activeWorkerId=s.players[0].workers[0].id;s.partnershipMarket.rows={ferry:['T02','T04'],rail:['T03','T06']};
 for(const [i,t] of OFFICE_DEPARTMENTS.find(d=>d.id==='commerce').tiers.slice(0,level).entries())for(const [j,type] of t.needs.entries()){
  const id=`com:${i}:${j}`;grantOfficeCard(s,0,{id,name:id,types:[type]});assignOfficeCard(s,0,'commerce',i,j,id);
 }
 s.constructions=[{id:'P',projectId:G.BREAD_FACTORY_ID,playerId:1,districtId:'soma',plotSlot:E614_ORDINALS.soma[0],status:'complete',materialsDelivered:[...G.projectById(G.BREAD_FACTORY_ID).materials],startedRound:1,completedRound:1,breadStock:4,breadProductionQuantity:4},{id:'B',projectId:'pub',playerId:2,districtId:'soma',plotSlot:E614_ORDINALS.soma[1],status:'complete',materialsDelivered:[...G.projectById('pub').materials],startedRound:1,completedRound:1,goodsIntakeRound:1,goodsIntakeCount:G.goodsBuyerCapacity('pub')}];
 return s;
}
async function load(page,width,height,s){
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize({width,height});
 await page.addInitScript(({key,state})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(state));localStorage.setItem('sf1906_office_preview_config_v1',JSON.stringify({roles:['human','human','human']}));},{key:KEY,state:s});
 await page.goto('/office-preview/map-first-game.html?office=52&ui=commerce1');
 if(await page.locator('#annualNewsDialog').isVisible())await page.locator('#annualNewsDialog button').first().click();
 if(await page.locator('#botSetup').isVisible())await page.locator('#botClose').click();
 await expect(page.locator('.version-badge')).toHaveText('ОФИС 52');
 return {errors,saved:()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY)};
}
async function office(page,width,height,level){await page.locator('#officeBtn').click();if(width<=640||height<=500)await page.locator('[data-office-sector=commerce]').click();const button=page.locator(`[data-company-action="commerce:${level}"]`);await expect(button).toBeEnabled();await button.click();}
for(const [width,height] of [[1280,900],[390,844],[932,430]]){
 test('commerce II actual leader contract, dispatch preserved and reload '+width+'×'+height,async({page})=>{
  const {errors,saved}=await load(page,width,height,game());await office(page,width,height,2);
  await page.locator('[data-commerce-route=rail]').click();await expect(page.locator('#partnerTitle')).toContainText('руководитель');
  await page.locator('[data-partner-claim=T03][data-partner-claim-mode=oneOff]').click();
  const r=await saved();expect(r.players[0].capital).toBe(58);expect(r.players[0].office.leaderUsedRound).toBe(1);expect(r.activationMainActionUsed).toBe(false);expect(r.players[0].workersLeft).toBe(3);expect(r.partnershipMarket.usedTerminals.rail.leader).toBe(true);
  await expect(page.locator('[data-partner-terminal=rail]')).toHaveAttribute('data-leader-occupied','true');await page.reload();expect((await saved()).partnershipMarket.usedTerminals.rail.leader).toBe(true);expect(errors).toEqual([]);
 });
 test('commerce III actual delivery export three goods and VP '+width+'×'+height,async({page})=>{
  const s=game(),{errors,saved}=await load(page,width,height,s);await office(page,width,height,3);
  await page.locator('[data-construction-token=P]').dispatchEvent('click');
  for(let i=0;i<3;i++)await page.locator('[data-load=Bread]').click();await page.locator('#deliveryBeginRoute').click();
  await page.locator('[data-partner-delivery-target="commerce-export:pacificmail"]').dispatchEvent('click');
  for(let i=0;i<3;i++)await page.locator('[data-drop-kind=commerce-export][data-drop-type=Bread]').click();
  await page.locator('#deliveryLockRoute').click();await page.locator('#deliveryConfirm').click();
  const r=await saved();expect(r.players[0].prestige).toBe(s.players[0].prestige+1);expect(r.players[0].capital).toBe(58);expect(r.players[1].capital).toBe(53);expect(r.constructions.find(c=>c.id==='P').breadStock).toBe(1);expect(r.players[0].office.leaderUsedRound).toBe(1);expect(errors).toEqual([]);
 });
}
for(const [width,height] of [[1280,900],[390,844],[932,430]])test('commerce I actual overflow and cancel '+width+'×'+height,async({page})=>{
 const s=game(1),{errors,saved}=await load(page,width,height,s);await office(page,width,height,1);
 await page.locator('#cancelDelivery').click();expect((await saved()).players[0].office.leaderUsedRound).not.toBe(1);
 await office(page,width,height,1);await page.locator('[data-construction-token=P]').dispatchEvent('click');
 for(let i=0;i<2;i++)await page.locator('[data-load=Bread]').click();await page.locator('#deliveryBeginRoute').click();
 await page.locator('[data-construction-token=B]').dispatchEvent('click');
 for(let i=0;i<2;i++)await page.locator('[data-drop-kind=goods-sale][data-drop-type=Bread]').click();
 await page.locator('#deliveryLockRoute').click();await page.locator('#deliveryConfirm').click();
 const r=await saved();expect(r.players[0].capital).toBe(55);expect(r.players[1].capital).toBe(52);expect(r.players[2].capital).toBe(52);expect(r.players[0].office.leaderUsedRound).toBe(1);expect(r.constructions.find(c=>c.id==='B').goodsIntakeCount).toBe(G.goodsBuyerCapacity('pub'));expect(errors).toEqual([]);
});
