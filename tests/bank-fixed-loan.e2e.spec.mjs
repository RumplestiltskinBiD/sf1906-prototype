import {test,expect} from '@playwright/test';
import {createInitialState,projectById,roundIncome} from '../game-core.js';
const KEY='sf1906_phase1_ui_v030a';
for(const viewport of [{width:1366,height:768},{width:390,height:844},{width:932,height:430}])test('fixed bank loan UI, foreign dollar and reload '+viewport.width+'x'+viewport.height,async({page})=>{
 await page.setViewportSize(viewport);
 const s=createInitialState({rng:()=>.2});s.phase='development';s.view='city';s.developmentComplete=false;s.developmentPlayer=0;s.activeWorkerId=s.players[0].workers[0].id;s.activationMainActionUsed=false;s.actionSpaceOccupancy={};s.players[0].workers[0].districtId='civic';s.players[0].capital=10;s.players[0].loans=[{id:'L1',principal:6,received:6,takenRound:1,interestPaid:true}];s.nextLoanId=2;s.bankOwnerRewarded={1:true};s.constructions=[{id:'B1',playerId:1,projectId:'bank',districtId:'civic',status:'complete',materialsDelivered:[...projectById('bank').materials],warehouseInventory:[],startedRound:1,completedRound:1}];
 const owner=s.players[1].capital,inf=s.players[1].influence,income=roundIncome(s,0),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(({key,val})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,val);},{key:KEY,val:JSON.stringify(s)});await page.goto('/');
 const btn=page.locator('[data-bank-action="B1"]');await expect(btn).toBeEnabled();await expect(btn.locator('strong')).toHaveText('+$5');await expect(btn).toContainText('владельцу +$1 из банка');await btn.dispatchEvent('click');
 const read=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),KEY);
 let a=await read();expect(a.players[0].capital).toBe(15);expect(a.players[1].capital).toBe(owner+1);expect(a.players[1].influence).toBe(inf);expect(a.players[0].loans.map(l=>l.received)).toEqual([6,5]);expect(a.players[0].loans[0].principal).toBe(6);expect(a.players[0].loans[1].principal).toBeUndefined();expect(roundIncome(a,0)).toBe(income-1);expect(a.actionSpaceOccupancy.B1).toBe(0);await expect(btn).toBeDisabled();await page.reload();a=await read();expect(a.players[0].loans).toHaveLength(2);expect(a.players[1].capital).toBe(owner+1);await expect(page.locator('#repayLoanBtn')).toHaveCount(0);expect(errors).toEqual([]);
});
