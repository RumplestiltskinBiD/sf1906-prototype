import {test,expect} from '@playwright/test';
import {createInitialState,projectById} from '../game-core.js';

const EXP='sf1906_physical_playtest_v1';
const URL='/?playtest=physical';
const token=id=>'[data-construction-token="'+id+'"]';
function game(){
 const s=createInitialState({rng:()=>.1,boundedDistrictRisks:true});
 if(s.newsH02Incident)s.newsH02Incident.resolvedRound=s.round;
 s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;
 s.developmentSlotsUsed=[0,0,0];s.activationMainActionUsed=false;s.activeWorkerId=s.players[0].workers[0].id;
 s.newsCurrentIds=['H03'];s.newsF04Notices=null;s.newsE01Contracts=null;s.newsLastResolvedRound=0;
 s.players.forEach(p=>{p.capital=50;});s.constructions=[];
 s.logisticsSupply={broadway:['Lumber','Lumber','Masonry'],pacificmail:['Masonry','Steel','Lumber','Masonry'],
  southernpacific:['Lumber','Masonry','Steel','Lumber'],chinabasin:['Lumber','Masonry','Steel','Lumber'],unioniron:['Steel','Masonry']};
 s.haulersUsed=[];
 return s;
}
function con(id,projectId,districtId,plotSlot,{status='complete',owner=0,delivered=null,...extra}={}){
 return {id,projectId,districtId,plotSlot,playerId:owner,status,startedRound:1,completedRound:status==='complete'?1:null,
  materialsDelivered:delivered??[...projectById(projectId).materials],warehouseInventory:[],...extra};
}
async function seed(page,s){
 await page.addInitScript(({key,value})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,value);},{key:EXP,value:JSON.stringify(s)});
}
async function saved(page){return JSON.parse(await page.evaluate(k=>localStorage.getItem(k),EXP));}
test.beforeEach(async({page})=>{
 page.on('pageerror',error=>{throw error;});
});
test('reviewed and provisional faces share the map, real component fills and enlarged inspection',async({page})=>{
 const s=game();s.constructions=[
  con('H','tenement','civic',1,{status:'under-construction',delivered:['Lumber']}),
  con('F','factory','soma',1,{status:'under-construction',delivered:['Lumber','Masonry','Masonry']}),
  con('W','warehouse','civic',2,{owner:1,warehouseInventory:['Masonry','Steel']}),
  con('S','std_fire','soma',2,{owner:2})
 ];
 await seed(page,s);await page.goto(URL);
 const h=page.locator(token('H')),f=page.locator(token('F')),w=page.locator(token('W')),fire=page.locator(token('S'));
 await expect(h.locator('[data-reviewed-layout="tenement"]')).toHaveCount(1);
 await expect(h.locator('[data-placed="cube"]')).toHaveCount(1);
 await expect(f.locator('[data-provisional-layout="factory"]')).toHaveCount(1);
 await expect(f.locator('[data-live-piece="cube"]')).toHaveCount(3);
 await expect(w.locator('[data-game-tile-owner="1"]')).toHaveCount(1);
 await expect(w.locator('[data-live-resource="Masonry"]')).toHaveCount(1);
 await expect(w.locator('[data-live-resource="Steel"]')).toHaveCount(1);
 await expect(fire.locator('[data-game-tile-side="back"][data-game-tile-layout="provisional"]')).toHaveCount(1);
 await w.locator('.game-tile-hit').click();
 const inspector=page.locator('.game-tile-inspector');
 await expect(inspector).toBeVisible();
 await expect(inspector.locator('[data-reviewed-layout="warehouse"]')).toHaveCount(1);
 await expect(inspector).toContainText('Запас 2/5');
 const ids=await page.locator('.game-tile-face [id]').evaluateAll(els=>els.map(e=>e.id));
 expect(new Set(ids).size).toBe(ids.length);
});
test('actual completion switches approved front to back on the same plot and undo restores pieces',async({page})=>{
 const s=game();s.constructions=[con('H','tenement','civic',4,{status:'under-construction'})];
 await seed(page,s);await page.goto(URL);
 const h=page.locator(token('H'));
 const transform=await h.getAttribute('transform');
 await expect(h.locator('[data-game-tile-side="front"]')).toHaveCount(1);
 await expect(h.locator('[data-placed="cube"]')).toHaveCount(projectById('tenement').materials.length);
 await page.locator('#officeBtn').click();await page.locator('[data-complete-build="H"]').click();
 await expect(h.locator('[data-game-tile-side="back"]')).toHaveCount(1);
 await expect(h).toHaveAttribute('transform',transform);
 expect((await saved(page)).constructions[0]).toMatchObject({status:'complete',plotSlot:4});
 const close=page.locator('#officeDrawer [data-close-drawer]');
 if(await close.isVisible())await close.click();
 await page.locator('#undoBtn').click();
 await expect(h.locator('[data-game-tile-side="front"]')).toHaveCount(1);
 await expect(h.locator('[data-placed="cube"]')).toHaveCount(projectById('tenement').materials.length);
 expect((await saved(page)).constructions[0]).toMatchObject({status:'under-construction',plotSlot:4});
});
test('warehouse tile source remains interactive, real delivery changes stock and partial approved front',async({page})=>{
 const s=game();s.constructions=[
  con('W','warehouse','northbeach',1,{warehouseInventory:['Lumber']}),
  con('H','tenement','northbeach',2,{status:'under-construction',delivered:[]})];
 await seed(page,s);await page.goto(URL);
 await page.locator('#actionDelivery').click();
 const wh=page.locator(token('W'));
 await expect(wh).toHaveAttribute('data-delivery-warehouse','W');
 await wh.locator('.game-tile-hit').click();
 await page.locator('[data-hauler="standard"]').click();
 await page.locator('[data-load="Lumber"]').click();
 await page.locator('#deliveryBeginRoute').click();
 await page.locator('[data-drop-id="H"][data-drop-type="Lumber"]').click();
 await expect(page.locator('.delivery-total')).toContainText('Материалы $0');
 await page.locator('#deliveryConfirm').click();
 expect((await saved(page)).constructions.find(c=>c.id==='W').warehouseInventory).toEqual([]);
 expect((await saved(page)).constructions.find(c=>c.id==='H').materialsDelivered).toEqual(['Lumber']);
 await expect(wh.locator('[data-live-piece="cube"]')).toHaveCount(0);
 await expect(page.locator(token('H')+' [data-placed="cube"]')).toHaveCount(1);
});
test('mobile real delivery can complete provisional Factory via the hex hit area',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 const s=game();s.logisticsSupply.pacificmail=['Steel','Steel'];
 s.constructions=[con('F','factory','soma',5,{status:'under-construction',delivered:['Lumber','Masonry','Masonry']})];
 await seed(page,s);await page.goto(URL);
 await page.locator('#actionDelivery').click();
 await page.locator('[data-delivery-node="pacificmail"]').click();
 await page.locator('[data-hauler="dray2a"]').click();
 await page.locator('[data-load="Steel"]').click();
 await page.locator('[data-load="Steel"]').click();
 await page.locator('#deliveryBeginRoute').click();
 await page.locator('#deliveryLockRoute').click();
 const f=page.locator(token('F'));
 await expect(f).toHaveClass(/delivery-drop-available/);
 await f.locator('.game-tile-hit').click();
 await page.locator('[data-drop-id="F"][data-drop-type="Steel"]').click();
 await page.locator('[data-drop-id="F"][data-drop-type="Steel"]').click();
 await page.locator('#deliveryConfirm').click();
 expect((await saved(page)).constructions[0]).toMatchObject({status:'complete',plotSlot:5});
 await expect(f.locator('[data-provisional-layout="factory"]')).toHaveCount(1);
 await expect(f.locator('[data-game-tile-side="back"]')).toHaveCount(1);
});
test('actual bank action marks visiting player while owner and legal action button remain correct',async({page})=>{
 const s=game();s.constructions=[con('B','bank','civic',1,{owner:1})];
 await seed(page,s);await page.goto(URL);
 const b=page.locator(token('B'));
 await expect(b.locator('[data-game-tile-owner="1"]')).toHaveCount(1);
 await expect(b.locator('[data-action-occupant]')).toHaveCount(0);
 const action=page.locator('[data-bank-action="B"]');
 await expect(action).toBeEnabled();await action.click();
 const x=await saved(page);
 expect(x.actionSpaceOccupancy.B).toBe(0);
 await expect(b.locator('[data-action-occupant="0"]')).toHaveCount(1);
 await expect(b.locator('[data-game-tile-owner="1"]')).toHaveCount(1);
 await expect(action).toBeDisabled();
});
