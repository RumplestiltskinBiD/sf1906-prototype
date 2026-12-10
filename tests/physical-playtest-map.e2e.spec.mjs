import {test,expect} from '@playwright/test';
import {createInitialState,DISTRICTS} from '../game-core.js';

const EXP='sf1906_physical_playtest_v1';
const URL='/?playtest=physical';
function game(){
 const s=createInitialState({rng:()=>.1,boundedDistrictRisks:true});
 s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;
 s.developmentSlotsUsed=[0,0,0];s.activationMainActionUsed=false;
 s.newsCurrentIds=['H03'];s.newsF04Notices=null;s.newsE01Contracts=null;
 s.players.forEach(p=>{p.capital=50;});s.constructions=[];
 s.players[0].portfolio=['tenement'];
 s.activeWorkerId=s.players[0].workers[0].id;
 return s;
}
async function seed(page,s,key=EXP){
 await page.addInitScript(({key,value})=>{
  if(localStorage.getItem(key)===null)localStorage.setItem(key,value);
 },{key,value:JSON.stringify(s)});
}
async function saved(page){
 return JSON.parse(await page.evaluate(k=>localStorage.getItem(k),EXP));
}
test.beforeEach(async({page})=>{
 page.on('pageerror',error=>{throw error;});
});
test('experimental map has 90 hexes in 18 districts, all nodes, no old raster',async({page})=>{
 const s=game();await seed(page,s);await page.goto(URL);
 await expect(page.locator('#plotSlotLayer [data-plot-slot]')).toHaveCount(90);
 await expect(page.locator('#plotSlotLayer .empty')).toHaveCount(90);
 await expect(page.locator('#mapDistricts [data-district]')).toHaveCount(21);
 await expect(page.locator('#supplyNodeLayer [data-delivery-node]')).toHaveCount(5);
 await expect(page.locator('#supplyNodeLayer [data-delivery-supplier]')).toHaveCount(3);
 await expect(page.locator('#devMapImage')).toHaveAttribute('display','none');
 for(const d of DISTRICTS)
  await expect(page.locator('#plotSlotLayer [data-plot-district="'+d.id+'"]')).toHaveCount(d.sites);
 await expect(page.locator('#districtCounterLayer [data-counter-kind]')).toHaveCount(54);
 const invalid=await page.locator('#plotSlotLayer [data-plot-slot]').evaluateAll(els=>els.filter(e=>{
  const p=e.querySelector('polygon'),district=document.querySelector('[data-district="'+e.dataset.plotDistrict+'"] path');
  return Array.from(p.points).some(pt=>!district.isPointInFill(new DOMPoint(pt.x,pt.y)));
 }).map(e=>e.dataset.plotSlot));
 expect(invalid).toEqual([]);
});
test('click a specific empty hex and keep the construction on that plot across reload and undo',async({page})=>{
 const s=game();await seed(page,s);await page.goto(URL);
 await page.locator('#officeBtn').click();
 await page.locator('[data-start-project="tenement"]').click();
 const hex=page.locator('[data-plot-slot="soma-5"]');
 await hex.locator('polygon').click();
 await expect(hex).toHaveClass(/selected/);
 await expect(page.locator('#contextPanel .construction-confirm')).toContainText('участок 5');
 await page.locator('#confirmConstruction').click();
 let x=await saved(page);
 expect(x.constructions).toHaveLength(1);
 expect(x.constructions[0]).toMatchObject({districtId:'soma',plotSlot:5,status:'under-construction'});
 const id=x.constructions[0].id;
 const token=page.locator('[data-construction-token="'+id+'"]');
 await expect(hex).toHaveClass(/occupied/);
 const location=await token.getAttribute('transform');
 await page.locator('#undoBtn').click();
 expect((await saved(page)).constructions).toHaveLength(0);
 await expect(hex).toHaveClass(/empty/);
 await page.locator('#officeBtn').click();await page.locator('[data-start-project="tenement"]').click();
 await hex.locator('polygon').click();await page.locator('#confirmConstruction').click();
 await page.reload();
 x=await saved(page);
 expect(x.constructions[0]).toMatchObject({districtId:'soma',plotSlot:5});
 await expect(page.locator('[data-construction-token="'+x.constructions[0].id+'"]')).toHaveAttribute('transform',location);
 await expect(hex).toHaveClass(/occupied/);
});
test('worker movement still uses the canonical district graph on the new geometry',async({page})=>{
 const s=game();await seed(page,s);await page.goto(URL);
 await page.locator('#actionMoveWorker').click();
 // Use a real visible point of the path, not its bounding-box centre (a
 // concave district's centre can be water or another interactive object).
 const path=page.locator('[data-district="soma"] path');
 await path.scrollIntoViewIfNeeded();
 const pt=await path.evaluate(el=>{
  const b=el.getBoundingClientRect();
  for(let y=b.top+4;y<b.bottom-4;y+=4)for(let x=b.left+4;x<b.right-4;x+=4){
   if(document.elementFromPoint(x,y)===el)return {x,y};
  }
  return null;
 });
 expect(pt).not.toBeNull();await page.mouse.click(pt.x,pt.y);
 const x=await saved(page);
 expect(x.players[0].workers[0].districtId).toBe('soma');
 expect(x.players[0].capital).toBe(50);
});
test('normal mode retains legacy geometry and no experimental plots',async({page})=>{
 const s=createInitialState({rng:()=>.1});s.phase='development';s.view='city';s.developmentPlayer=0;
 await seed(page,s,'sf1906_phase1_ui_v030a');await page.goto('/');
 await expect(page.locator('#plotSlotLayer [data-plot-slot]')).toHaveCount(0);
 await expect(page.locator('#devMapImage')).toHaveAttribute('href','./assets/v8-map.webp?v=028');
});
