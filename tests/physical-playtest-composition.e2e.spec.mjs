import {test,expect} from '@playwright/test';
import {mkdir} from 'node:fs/promises';
import {createInitialState,projectById,DISTRICTS,PROJECTS,STANDARD_PROJECTS} from '../game-core.js';

const EXP='sf1906_physical_playtest_v1';
const URL='/?playtest=physical';
const ART='artifacts/stage6';
const catalog=[...PROJECTS,...STANDARD_PROJECTS];
const districts=DISTRICTS.filter(d=>d.buildable!==false);
function game(){
 const s=createInitialState({rng:()=>.1,boundedDistrictRisks:true});
 if(s.newsH02Incident)s.newsH02Incident.resolvedRound=s.round;
 s.phase='development';s.view='city';s.developmentPlayer=0;s.developmentComplete=false;
 s.developmentSlotsUsed=[0,0,0];s.activationMainActionUsed=false;
 s.newsCurrentIds=['H03'];s.newsF04Notices=null;s.newsE01Contracts=null;s.newsLastResolvedRound=0;
 s.players.forEach(p=>{p.capital=50;});s.constructions=[];
 s.activeWorkerId=s.players[0].workers[0].id;
 return s;
}
function construction(id,p,districtId,ordinal,owner,complete){
 return {id,projectId:p.id,districtId,plotSlot:ordinal,playerId:owner,status:complete?'complete':'under-construction',
 startedRound:1,completedRound:complete?1:null,materialsDelivered:complete?[...p.materials]:p.materials.slice(0,Math.min(2,p.materials.length)),
 warehouseInventory:[]};
}
// Deliberate synthetic visual stress states, not claimed achievable outcomes
// of one legal game. Use real project IDs and the real presentation adapter.
function fill(s,n,resources=false){
 for(let i=0;i<n;i++){
  const d=districts[i%districts.length],ordinal=1+Math.floor(i/districts.length),p=catalog[i%catalog.length];
  const c=construction('V'+i,p,d.id,ordinal,i%3,n===90||i%3!==0);
  if(resources&&c.status==='complete'){
   if(p.warehouseCapacity)c.warehouseInventory=Array.from({length:p.warehouseCapacity},(_,j)=>['Lumber','Masonry','Steel'][j%3]);
   if(p.id==='brickworks')c.industrialInventory=['Masonry','Masonry'];
   if(p.id==='foundry')c.industrialInventory=['Steel'];
   if(p.id==='bakery')c.bakeryInventory=['Lumber'];
   if(p.id==='brewery')c.beerStock=2;
   if(p.id==='steam_bakery'){c.breadProductionQuantity=4;c.breadStock=4;}
   if(p.id==='customs_warehouse')c.contrabandStock=2;
   if(['pub','club','shops','wholesale_market'].includes(p.id)){c.goodsIntakeCount=1;c.goodsIntakeRound=s.round;}
   if(['bank','bureau','club','shops','firehouse','hall_of_justice','polytechnic_campus','commission_house','ad_agency'].includes(p.id))s.actionSpaceOccupancy[c.id]=(c.playerId+1)%3;
  }
  s.constructions.push(c);
 }
 return s;
}
async function seed(page,s){
 await page.addInitScript(({key,value})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,value);},{key:EXP,value:JSON.stringify(s)});
}
async function stored(page){return JSON.parse(await page.evaluate(k=>localStorage.getItem(k),EXP));}
async function open(page,s,viewport={width:1920,height:1200}){
 await page.setViewportSize(viewport);await seed(page,s);await page.goto(URL);
 await expect(page.locator('#plotSlotLayer [data-plot-slot]')).toHaveCount(90);
 await expect(page.locator('#districtCounterLayer [data-counter-kind]')).toHaveCount(54);
 await expect(page.locator('#playtestCompositionLayer [data-panel-envelope]')).toHaveCount(21);
 await expect(page.locator('[data-construction-token]')).toHaveCount(s.constructions.length);
 await expect(page.locator('#districtCounterLayer')).toHaveAttribute('data-margin-count','4');
 await page.evaluate(()=>document.fonts.ready);
}
async function validate(page){
 const issues=await page.evaluate(()=>{
  const svg=document.querySelector('.city-board'),inv=svg.getCTM().inverse();
  const bbox=(el,localBounds=null)=>{
   const b=localBounds||el.getBBox(),m=inv.multiply(el.getCTM());
   const ps=[[b.x,b.y],[b.x+b.width,b.y],[b.x,b.y+b.height],[b.x+b.width,b.y+b.height]].map(([x,y])=>new DOMPoint(x,y).matrixTransform(m));
   const xs=ps.map(p=>p.x),ys=ps.map(p=>p.y);
   return {x:Math.min(...xs),y:Math.min(...ys),r:Math.max(...xs),b:Math.max(...ys)};
  };
  const rects=Array.from(document.querySelectorAll('[data-panel-envelope]'),el=>({id:el.dataset.panelEnvelope,...bbox(el)}));
  const map=new Map(rects.map(p=>[p.id,p]));
  const inside=(a,b,tol=1)=>a.x>=b.x-tol&&a.y>=b.y-tol&&a.r<=b.r+tol&&a.b<=b.b+tol;
  const hit=(a,b,tol=.5)=>a.x<b.r-tol&&a.r>b.x+tol&&a.y<b.b-tol&&a.b>b.y+tol;
  const problems=[];
  // SVG getBBox includes even clipped descendants. Audit the actual
  // enforced clip as a conservative painted envelope, not unclipped glyphs.
  function clipShape(el,tag){
   const id=el.getAttribute('clip-path')?.match(/^url\(#(.+)\)$/)?.[1];
   const clip=id&&document.getElementById(id);
   if(!clip||clip.getAttribute('clipPathUnits')!=='userSpaceOnUse'||getComputedStyle(el).clipPath==='none'||clip.children.length!==1||clip.firstElementChild.localName!==tag){
    problems.push('missing enforced '+tag+' clip '+(el.dataset.workerToken||el.dataset.playtestDistrictLabel));return null;
   }
   return clip.firstElementChild;
  }
  function labelEnvelope(el){
   const clip=clipShape(el,'rect'),hit=el.querySelector('.playtest-label-hit');
   if(!clip||!hit)return bbox(el);
   if(['x','y','width','height'].some(k=>Number(clip.getAttribute(k))!==Number(hit.getAttribute(k))))problems.push('label clip differs from hit surface '+el.dataset.playtestDistrictLabel);
   return bbox(hit);
  }
  function workerEnvelope(el){
   const clip=clipShape(el,'circle'),circle=el.querySelector('circle');
   if(!clip||!circle)return bbox(el);
   const r=Number(clip.getAttribute('r')),cx=Number(clip.getAttribute('cx')),cy=Number(clip.getAttribute('cy'));
   if(r!==18.4||cx!==0||cy!==0||Number(circle.getAttribute('r'))!==16)problems.push('unexpected representative footprint '+el.dataset.workerToken);
   return bbox(el,{x:cx-r,y:cy-r,width:r*2,height:r*2});
  }
  const inner=[
   ...Array.from(document.querySelectorAll('[data-counter-district] .district-counter-back'),e=>({id:e.closest('[data-counter-district]').dataset.counterDistrict,kind:'counter',...bbox(e)})),
   ...Array.from(document.querySelectorAll('[data-playtest-district-label]'),e=>({id:e.dataset.playtestDistrictLabel,kind:'label',...labelEnvelope(e)})),
   ...Array.from(document.querySelectorAll('[data-worker-token]'),e=>{
    // The title contains the district name, but mapping comes from the
    // canonical live worker records in the saved state.
    const s=JSON.parse(localStorage.getItem('sf1906_physical_playtest_v1'));
    const w=s.players[Number(e.dataset.workerPlayer)].workers.find(w=>w.id===e.dataset.workerToken);
    return {id:w.districtId,kind:'worker '+w.id,...workerEnvelope(e)};
   }),
   ...Array.from(document.querySelectorAll('[data-playtest-event-district]'),e=>({id:e.dataset.playtestEventDistrict,kind:e.dataset.playtestEventKind,...bbox(e)}))
  ];
  for(const [i,p] of inner.entries()){
   if(!map.has(p.id)||!inside(p,map.get(p.id)))problems.push('outside '+p.id+' '+p.kind);
   for(const q of inner.slice(0,i))if(hit(p,q))problems.push('inner collision '+p.id+' '+p.kind+' / '+q.id+' '+q.kind+' '+JSON.stringify([p,q]));
  }
  const plots=Array.from(document.querySelectorAll('#plotSlotLayer [data-plot-slot]'),e=>({id:e.dataset.plotSlot,...bbox(e)}));
  const nodes=Array.from(document.querySelectorAll('#supplyNodeLayer > *'),e=>({id:e.dataset.deliveryNode||e.dataset.deliverySupplier,...bbox(e)}));
  const call={id:'CALL',...bbox(document.querySelector('#callBuildingNode'))};
  for(const p of rects)for(const q of [...plots,...nodes,call])if(hit(p,q))problems.push('panel collision '+p.id+' / '+q.id);
  for(const n of nodes)for(const q of plots)if(hit(n,q))problems.push('node collision '+n.id+' / '+q.id);
  for(let i=0;i<nodes.length;i++)for(const q of [...nodes.slice(0,i),call])if(hit(nodes[i],q))problems.push('node collision '+nodes[i].id+' / '+q.id);
  // A rotated nested group has a conservative un-clipped getBBox, which
  // is not its painted outline. Verify the actual enforced clip AND hit
  // polygons against the original slot, vertex by vertex, in root units.
  function polygonPoints(el,transform){
   return Array.from(el.points,p=>new DOMPoint(p.x,p.y).matrixTransform(transform));
  }
  function sameHex(a,b){return a.length===6&&b.length===6&&a.every(p=>b.some(q=>Math.hypot(p.x-q.x,p.y-q.y)<.06));}
  for(const token of document.querySelectorAll('[data-construction-token]')){
   const id=token.dataset.constructionToken,slotId=token.querySelector('[data-slot-id]')?.dataset.slotId;
   const slot=document.querySelector('[data-plot-slot="'+slotId+'"] polygon'),hit=token.querySelector('.game-tile-hit'),face=token.querySelector('.game-tile-face');
   const clipId=face?.getAttribute('clip-path')?.match(/^url\(#(.+)\)$/)?.[1];
   const clip=clipId&&document.getElementById(clipId),polygon=clip?.querySelector('[data-game-tile-footprint]');
   if(!slot||!hit||!face||!polygon||clip.getAttribute('clipPathUnits')!=='userSpaceOnUse'||getComputedStyle(face).clipPath==='none'){
    problems.push('missing exact clipped footprint '+id);continue;
   }
   const expected=polygonPoints(slot,inv.multiply(slot.getCTM()));
   const hitPoints=polygonPoints(hit,inv.multiply(hit.getCTM()));
   const painted=polygonPoints(polygon,inv.multiply(face.getCTM()));
   if(!sameHex(expected,hitPoints)||!sameHex(expected,painted))problems.push('tile outside slot '+id);
  }
  return problems;
 });
 expect(issues).toEqual([]);
}
async function capture(page,name,{empty=false,mobile=false}={}){
 await mkdir(ART,{recursive:true});
 if(mobile)await page.screenshot({path:ART+'/'+name+'.png',fullPage:false,animations:'disabled'});
 else await page.locator('.city-board').screenshot({path:ART+'/'+name+'.png',animations:'disabled',style:'body *{visibility:hidden!important}body .city-board,body .city-board *{visibility:visible!important}'+(empty?'body .city-board #workerLayer,body .city-board #workerLayer *{visibility:hidden!important}':'')});
}
test.beforeEach(async({page})=>{page.on('pageerror',error=>{throw error;});});
test('stage6 empty board and actual first-year representatives: stable map and screenshots',async({page})=>{
 const s=game();await open(page,s);
 await capture(page,'01-empty-board',{empty:true});
 await expect(page.locator('[data-worker-token]')).toHaveCount(9);
 await capture(page,'02-first-year');await validate(page);
 const before=await page.locator('[data-counter-district]').evaluateAll(els=>els.map(e=>e.getAttribute('transform')));
 await page.locator('#riskViewBtn').click();
 await validate(page);
 expect(await page.locator('[data-counter-district]').evaluateAll(els=>els.map(e=>e.getAttribute('transform')))).toEqual(before);
});
test('stage6 partially built city, mixed faces',async({page})=>{
 const s=fill(game(),45,true);await open(page,s);
 await capture(page,'03-partial-45');await validate(page);
});
test('stage6 full 90-plot stress city with stock and nine workers at Civic',async({page})=>{
 const s=fill(game(),90,true);await open(page,s);
 await capture(page,'04-full-90');await validate(page);
});
test('stage6 resources, distributed representatives and newspaper aid',async({page})=>{
 const s=fill(game(),60,true);s.newsCurrentIds=['E03'];s.newsE03Aid={round:s.round,claims:[]};
 let i=0;s.players.forEach(p=>p.workers.forEach(w=>{w.districtId=districts[i++%districts.length].id;}));
 await open(page,s);
 await expect(page.locator('[data-playtest-event-kind="e03"]')).toHaveCount(2);
 await capture(page,'05-resources-workers');await validate(page);
});
for(const viewport of [{width:390,height:844},{width:932,height:430}]){
 test('stage6 mobile '+viewport.width+'x'+viewport.height+' overview and detail',async({page})=>{
  const s=fill(game(),60,true);await open(page,s,viewport);
  await page.locator('.city-board').scrollIntoViewIfNeeded();
  await capture(page,'06-mobile-'+viewport.width+'-overview',{mobile:true});await validate(page);
  await page.locator('#mapZoomDetail').click();
  await page.locator('#cityBoardScroll').evaluate(el=>{el.scrollLeft=Math.round((el.scrollWidth-el.clientWidth)*.65);});
  await capture(page,'07-mobile-'+viewport.width+'-detail',{mobile:true});await validate(page);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
 });
}
test('stage6 original district selection remains usable without choosing a specific plot',async({page})=>{
 const s=game();s.players[0].portfolio=['tenement'];s.players[0].workers[0].districtId='civic';s.districts.soma.fireRisk=10;
 await open(page,s);
 await page.locator('#officeBtn').click();await page.locator('[data-start-project="tenement"]').click();
 const path=page.locator('[data-district="soma"] path');await path.scrollIntoViewIfNeeded();
 const pt=await path.evaluate(el=>{
  const b=el.getBoundingClientRect();
  for(let y=b.top+3;y<b.bottom-3;y+=3)for(let x=b.left+3;x<b.right-3;x+=3)
   if(document.elementFromPoint(x,y)===el)return {x,y};
  return null;
 });
 expect(pt).not.toBeNull();await page.mouse.click(pt.x,pt.y);
 const pending=await stored(page);
 expect(pending.selectedDistrictId).toBe('soma');
 expect(pending.pendingConstruction.plotSlot??null).toBeNull();
 await expect(page.locator('#contextPanel .construction-confirm')).toContainText('участок 1');
 await expect(page.locator('#contextPanel .risk-preview-box')).toContainText('П 10 → 10');
 await expect(page.locator('#contextPanel .risk-preview-box')).toContainText('Часть изменения теряется на границе 0–10');
 // The additional district label is an explicit accessible choice, not
 // a forced click or bypass of the existing eligibility engine.
 await page.locator('[data-playtest-district-label="soma"]').click();
 expect((await stored(page)).pendingConstruction.plotSlot??null).toBeNull();
 await page.locator('#confirmConstruction').click();
 expect((await stored(page)).constructions[0]).toMatchObject({districtId:'soma',plotSlot:1,status:'under-construction'});
 expect((await stored(page)).districts.soma.fireRisk).toBe(10);
});
