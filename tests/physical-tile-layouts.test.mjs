import test from 'node:test';
import assert from 'node:assert/strict';
import {PROJECTS,STANDARD_PROJECTS,GOODS_BUYER_CAPACITIES,LAND_VALUE_COMPLETION_CHANGE} from '../game-core.js';
import {createTileView} from '../physical-tile-view.js';
import {REVIEWED_TILE_LAYOUTS,reviewedTileSlots,reviewedSlotMargins,drawReviewedTileArtwork} from '../physical-tile-layouts.js';
const view=(p,side)=>createTileView({slot:{id:p.id,districtId:'test',n:1},building:{projectId:p.id,status:side==='front'?'under':'complete',owner:0,delivered:[]},project:p,facts:{capacity:GOODS_BUYER_CAPACITIES[p.id]??0,landChange:p.landChange??LAND_VALUE_COMPLETION_CHANGE[p.id]??0}});
function docStub(){const doc={createElementNS(ns,tag){return {tag,attrs:{},children:[],ownerDocument:doc,textContent:'',setAttribute(k,v){this.attrs[k]=String(v)},append(...nodes){this.children.push(...nodes)}}}};return doc;}
const flat=n=>[n,...n.children.flatMap(flat)];
test('reviewed slots preserve real component dimensions and fit all supported diameters',()=>{
 for(const p of PROJECTS.filter(p=>REVIEWED_TILE_LAYOUTS[p.id]&&!REVIEWED_TILE_LAYOUTS[p.id].batch))for(const d of Array.from({length:26},(_,i)=>i+40))for(const side of ['front','back']){
  const v=view(p,side),slots=reviewedTileSlots(v,d);
  assert.ok(reviewedSlotMargins(v,d).every(m=>m>=.2),p.id+' '+side+' '+d+' '+reviewedSlotMargins(v,d));
  if(side==='front')assert.deepEqual(slots.map(s=>s.resource),p.materials);
  else assert.equal(slots.filter(s=>s.kind==='goods').length,GOODS_BUYER_CAPACITIES[p.id]??0);
  for(const s of slots){assert.equal(s.w,s.kind==='worker'?14:8);assert.equal(s.h,s.kind==='worker'?9:8);}
  for(let i=0;i<slots.length;i++)for(let j=i+1;j<slots.length;j++){const a=slots[i],b=slots[j];assert.ok(a.x+a.w<=b.x||b.x+b.w<=a.x||a.y+a.h<=b.y||b.y+b.h<=a.y,p.id+' overlap');}
 }
});
test('reviewed faces retain live catalog values, action separation, and do not duplicate sale rewards',()=>{
 const doc=docStub();
 for(const p of PROJECTS.filter(p=>REVIEWED_TILE_LAYOUTS[p.id]&&!REVIEWED_TILE_LAYOUTS[p.id].batch)){
  for(const side of ['front','back']){
   const v=view(p,side),g=doc.createElementNS('svg','g'),before=JSON.stringify(v);
   assert.equal(drawReviewedTileArtwork(g,v,50,{surface:'#A58B43',filled:true}),true);
   const n=flat(g);assert.equal(JSON.stringify(v),before);
   if(side==='front'){assert.ok(n.some(x=>x.textContent==='$'+p.open));assert.ok(n.some(x=>x.textContent==='VP'));}
   else{assert.ok(n.some(x=>x.attrs['data-icon']==='fire'));assert.ok(!n.some(x=>x.attrs['data-icon']==='income'));assert.ok(!n.some(x=>/за товар/.test(x.textContent)));assert.equal(n.filter(x=>x.attrs['data-action-frame']).length,0);if(p.id==='wholesale_market'){assert.ok(n.some(x=>x.textContent==='Новый тип'));assert.ok(n.some(x=>x.attrs['data-icon']==='completion'));assert.ok(n.some(x=>x.textContent==='+3$'));}}
   assert.equal(n.filter(x=>x.attrs['data-placed']).length,reviewedTileSlots(v,50).length);
  }
 }
});

test('first four retain requirement, procurement limit and distinct receive semantics',()=>{
 const doc=docStub();
 for(const p of PROJECTS.filter(p=>REVIEWED_TILE_LAYOUTS[p.id]&&!REVIEWED_TILE_LAYOUTS[p.id].batch))for(const side of ['front','back']){
  const v=view(p,side),g=doc.createElementNS('svg','g');drawReviewedTileArtwork(g,v,50,{surface:'#A58B43'});const n=flat(g);
  assert.equal(n.filter(x=>x.attrs['data-requirement']==='TR3').length,0);if(p.id==='shops'&&side==='front'){const land=n.find(x=>x.attrs['data-layout-block']==='land-requirement');assert.ok(land);assert.equal(flat(land).filter(x=>x.attrs['data-icon']==='land').length,1);assert.ok(flat(land).some(x=>x.textContent==='≥1'));}
  assert.equal(n.filter(x=>x.attrs['data-icon']==='contraband-receive').length,0);
  if(side==='back'&&p.id==='shops'){
   assert.ok(n.some(x=>x.textContent==='до 2'));assert.ok(n.some(x=>x.textContent==='$1'));assert.ok(n.some(x=>x.textContent==='$0'));
   assert.equal(n.filter(x=>x.attrs['data-icon']==='material').length,1);
  }
  if(side==='back'&&p.id==='wholesale_market')assert.ok(reviewedTileSlots(v,50).every(s=>Math.abs(s.y+s.h/2-35.9)<1e-9));
 }
});

test('approved Broker House name matches catalog and both printed faces without changing stable ID or economics',()=>{
 const p=PROJECTS.find(p=>p.id==='commission_house');
 assert.equal(p.name,'Дом брокеров');
 assert.equal(REVIEWED_TILE_LAYOUTS[p.id].title.join(' '),p.name);
 assert.deepEqual([p.open,p.income,p.prestige,p.risk.earthquake,p.risk.fire,p.materials],[4,2,1,0,1,['Lumber','Masonry','Steel']]);
 const doc=docStub();
 for(const side of ['front','back']){
  const v=view(p,side),g=doc.createElementNS('svg','g');
  assert.equal(v.name,p.name);assert.equal(drawReviewedTileArtwork(g,v,50,{surface:'#A58B43'}),true);
  const title=flat(g).filter(n=>n.attrs.class==='tile-title').map(n=>n.textContent).join(' ');
  assert.equal(title,p.name);
 }
});

test('first four use a shared bottom VP anchor and catalog-matching compact titles',()=>{
 const doc=docStub(),names={commission_house:'Дом брокеров',pub:'Пивная',shops:'Торговый ряд',wholesale_market:'Оптовый рынок'};
 for(const p of PROJECTS.filter(p=>Object.hasOwn(names,p.id))){
  assert.equal(p.name,names[p.id]);assert.equal(REVIEWED_TILE_LAYOUTS[p.id].title.join(' '),p.name);
  for(const d of [50,51,65]){const g=doc.createElementNS('svg','g');drawReviewedTileArtwork(g,view(p,'front'),d,{surface:'#A58B43'});const nodes=flat(g),vp=nodes.find(n=>n.attrs['data-layout-block']==='reward-vp'),income=nodes.find(n=>n.attrs['data-layout-block']==='reward-income-value');assert.ok(vp&&income);assert.equal(Number(vp.children[0].attrs.y),d*.865);assert.ok(Number(vp.children[0].attrs.y)>Number(income.children[0].attrs.y));assert.equal(Number(vp.children[0].attrs.x),d/2);}
 }
});

test('second four preserve catalog effects, real sizes and bottom VP without invented auction price',()=>{
 const doc=docStub();for(const p of [...PROJECTS,...STANDARD_PROJECTS].filter(p=>REVIEWED_TILE_LAYOUTS[p.id]?.batch===2)){
 assert.equal(REVIEWED_TILE_LAYOUTS[p.id].title.join(' '),p.name);
 for(const d of [40,45,50,51,65])for(const side of ['front','back']){const v=view(p,side),slots=reviewedTileSlots(v,d),g=doc.createElementNS('svg','g');drawReviewedTileArtwork(g,v,d,{surface:'#A58B43'});const n=flat(g);
 for(const s of slots){assert.equal(s.w,s.kind==='worker'?14:8);assert.equal(s.h,s.kind==='worker'?9:8);}for(let i=0;i<slots.length;i++)for(let j=i+1;j<slots.length;j++){const a=slots[i],b=slots[j];assert.ok(a.x+a.w<=b.x||b.x+b.w<=a.x||a.y+a.h<=b.y||b.y+b.h<=a.y);}
 if(side==='front'){assert.deepEqual(slots.map(s=>s.resource),p.materials);if(p.standard){assert.ok(!n.some(x=>x.textContent==='Без торгов'||x.attrs['data-layout-block']==='price'));}else assert.ok(n.some(x=>x.textContent==='$'+p.open));assert.ok(n.some(x=>x.attrs['data-layout-block']==='reward-vp'));if(p.id==='rare_goods_shop'){assert.ok(n.some(x=>x.textContent==='другие'));assert.ok(!n.some(x=>x.attrs['data-icon']==='income-cap'));assert.ok(n.some(x=>x.attrs['data-icon']==='neighbor'));}}
 else{assert.equal(slots.filter(s=>s.kind==='storage').length,p.warehouseCapacity??0);assert.equal(slots.filter(s=>s.kind==='goods').length,GOODS_BUYER_CAPACITIES[p.id]??0);assert.equal(n.filter(x=>x.attrs['data-icon']==='contraband-receive').length,p.acceptsContraband?1:0);if(p.id==='club')assert.ok(n.some(x=>x.attrs['data-worker-formula']==='influence'));if(p.id==='warehouse'&&d>=50)assert.equal(slots.filter(s=>s.y===slots[0].y).length,4);}
 }}
});

test('all eight share reference style: two measured dividers, serif titles, inset material and warehouse cells, framed artwork',()=>{
 const doc=docStub();for(const p of [...PROJECTS,...STANDARD_PROJECTS].filter(p=>REVIEWED_TILE_LAYOUTS[p.id]))for(const side of ['front','back']){const g=doc.createElementNS('svg','g');drawReviewedTileArtwork(g,view(p,side),50,{surface:'#A58B43'});const n=flat(g);const ds=n.filter(x=>x.attrs['data-style-divider']);assert.equal(ds.length,side==='front'?2:0);for(const d of ds)assert.equal(d.attrs.stroke,'#F2E1B4');assert.ok(n.filter(x=>x.attrs.class==='tile-title').every(x=>x.attrs['font-family'].includes('Georgia')));const slots=n.filter(x=>['material','storage'].includes(x.attrs['data-component-slot']));assert.equal(n.filter(x=>x.attrs['data-cell-inset']).length,slots.length);assert.equal(n.filter(x=>x.attrs['data-art-panel']).length,side==='back'&&!REVIEWED_TILE_LAYOUTS[p.id].artBand&&!REVIEWED_TILE_LAYOUTS[p.id].wideShop&&!REVIEWED_TILE_LAYOUTS[p.id].tradeProducer&&!REVIEWED_TILE_LAYOUTS[p.id].residential&&!REVIEWED_TILE_LAYOUTS[p.id].functionalArtBottom?1:0);assert.equal(n.filter(x=>x.attrs['data-art-band']).length,side==='back'&&(REVIEWED_TILE_LAYOUTS[p.id].artBand||REVIEWED_TILE_LAYOUTS[p.id].wideShop||REVIEWED_TILE_LAYOUTS[p.id].tradeProducer||REVIEWED_TILE_LAYOUTS[p.id].residential||REVIEWED_TILE_LAYOUTS[p.id].functionalArtBottom)?1:0);}
});

test('completion Income appears on construction faces only across all reviewed projects, sizes and component states',()=>{
 const doc=docStub();
 for(const p of [...PROJECTS,...STANDARD_PROJECTS].filter(p=>REVIEWED_TILE_LAYOUTS[p.id]))
 for(const d of [40,50,51,65])for(const filled of [false,true])for(const side of ['front','back']){
  const v=view(p,side),before=JSON.stringify(v),g=doc.createElementNS('svg','g');
  assert.equal(drawReviewedTileArtwork(g,v,d,{surface:'#A58B43',filled}),true);
  const n=flat(g),ids=n.map(x=>x.attrs['data-layout-block']),icons=n.map(x=>x.attrs['data-icon']);
  assert.equal(icons.filter(x=>x==='income').length,side==='front'?(REVIEWED_TILE_LAYOUTS[p.id].medicalIncome?2:p.income||p.completionIncomeByCategory&&!Number.isFinite(p.completionIncomeByCategory.cap)?1:0):['ad_agency','bank'].includes(p.id)?1:0,p.id+' '+side);
  assert.equal(icons.filter(x=>x==='income-cap').length,side==='front'&&Number.isFinite(p.completionIncomeByCategory?.cap)?1:0,p.id+' '+side);
  assert.equal(ids.includes('reward-income-value'),Boolean(side==='front'&&p.income&&!REVIEWED_TILE_LAYOUTS[p.id].medicalIncome));
  assert.equal(ids.includes('reward-income-formula'),Boolean(side==='front'&&p.completionIncomeByCategory));
  assert.ok(!ids.some(x=>x?.startsWith('property-income')));
  if(side==='back'&&p.id==='wholesale_market')assert.ok(n.some(x=>x.textContent==='+3$'));
  if(side==='back'&&p.id==='club')assert.ok(n.some(x=>x.attrs['data-worker-formula']==='influence'));
  assert.equal(JSON.stringify(v),before);
 }
});

test('approved market back has centred two-line title, unframed art, side risk and exactly three 8mm printed cells',()=>{
 const p=PROJECTS.find(p=>p.id==='wholesale_market'),doc=docStub();for(const d of [40,50,65])for(const filled of [false,true]){const g=doc.createElementNS('svg','g'),v=view(p,'back');drawReviewedTileArtwork(g,v,d,{surface:'#A58B43',filled});const n=flat(g),title=n.filter(x=>x.attrs.class==='tile-title');assert.deepEqual(title.map(x=>x.textContent),['Рынок','оптовый']);assert.ok(title.every(x=>Number(x.attrs.x)===d/2));assert.equal(n.filter(x=>x.attrs['data-align-row']==='new-type').length,4);assert.equal(n.filter(x=>x.attrs['data-art-band']).length,1);const cells=reviewedTileSlots(v,d);assert.equal(cells.length,3);assert.ok(cells.every(s=>s.w===8&&s.h===8&&Math.abs(s.y+4-Math.min(d*.718,d-11.8))<1e-9));}
});

test('approved rare goods and pharmacy use unobstructed wide art, lower fire, preserved title and construction-only effects',()=>{const doc=docStub();for(const id of ['rare_goods_shop','chinese_herbal_pharmacy']){const p=PROJECTS.find(p=>p.id===id);for(const d of [40,50,65])for(const side of ['front','back']){const g=doc.createElementNS('svg','g');const v=view(p,side);drawReviewedTileArtwork(g,v,d,{surface:'#A58B43'});const n=flat(g),icons=n.filter(x=>x.attrs['data-icon']);assert.equal(n.filter(x=>x.attrs.class==='tile-title').map(x=>x.textContent).join(' '),p.name);if(side==='front'){assert.deepEqual(reviewedTileSlots(v,d).map(s=>s.resource),p.materials);assert.ok(n.some(x=>x.textContent==='VP'));assert.equal(icons.filter(x=>x.attrs['data-icon']==='medical').length,id==='chinese_herbal_pharmacy'?1:0);if(id==='chinese_herbal_pharmacy'){assert.ok(n.some(x=>x.textContent==='Chinatown'));assert.equal(icons.filter(x=>x.attrs['data-icon']==='income').length,2);assert.ok(!icons.some(x=>x.attrs['data-icon']==='completion'));}}else{assert.ok(n.some(x=>x.attrs['data-art-band']));assert.ok(!n.some(x=>x.attrs['data-art-panel']));const fire=icons.find(x=>x.attrs['data-icon']==='fire');assert.ok(Math.abs((Number(fire.attrs.x)+1.75)/d-.17)<1e-8);assert.ok(Math.abs((Number(fire.attrs.y)+1.75)/d-.69)<1e-8);assert.equal(Number(fire.attrs.width),3.5);const kp=icons.find(x=>x.attrs['data-icon']==='contraband-receive');assert.ok(Math.abs(Number(kp.attrs.x)+Number(kp.attrs.width)/2-d/2)<1e-8);assert.ok(Math.abs(Number(kp.attrs.y)-d*.66)<1e-8);assert.equal(reviewedTileSlots(v,d).length,0);assert.ok(icons.some(x=>x.attrs['data-icon']==='contraband-receive'));assert.ok(!icons.some(x=>x.attrs['data-icon']==='income'));}}}});

test('all approved construction VP labels omit one and plus; producer stock and positive risks use shared notation',()=>{const doc=docStub();for(const p of [...PROJECTS,...STANDARD_PROJECTS].filter(p=>REVIEWED_TILE_LAYOUTS[p.id]))for(const side of ['front','back']){const g=doc.createElementNS('svg','g'),v=view(p,side);drawReviewedTileArtwork(g,v,50,{surface:'#A58B43'});const n=flat(g),vp=n.find(x=>x.attrs['data-layout-block']==='reward-vp');if(side==='front'&&p.prestige)assert.equal(vp.children[0].textContent,p.prestige===1?'VP':p.prestige+' VP');if(side==='back'){assert.equal(n.filter(x=>x.attrs['data-icon']==='earthquake').length,p.risk.earthquake>0?p.risk.earthquake:0);if(p.risk.fire>0){const fire=n.find(x=>x.attrs['data-icon']==='fire');assert.equal(flat(fire).find(x=>x.tag==='text').textContent,p.risk.fire===1?'':String(p.risk.fire));}const layout=REVIEWED_TILE_LAYOUTS[p.id];if(layout.tradeProducer){const slots=reviewedTileSlots(v,50);assert.equal(slots.length,layout.stockCapacity);assert.ok(slots.every(s=>s.kind==='stock'&&s.resource===layout.stockResource&&s.w===8&&s.h===8));assert.ok(!n.some(x=>x.textContent==='+$3'||x.textContent==='+$6'));}}}});

test('residential review candidates use current catalog, common styling, five cells in two rows and repeated earthquake icons',()=>{const doc=docStub();for(const id of ['tenement','residential_quarter','speculative','brickapartments']){const p=PROJECTS.find(x=>x.id===id);assert.equal(Boolean(REVIEWED_TILE_LAYOUTS[id].draft),false);const v=view(p,'front'),g=doc.createElementNS('svg','g');drawReviewedTileArtwork(g,v,50,{surface:'#466B50'});const n=flat(g),slots=reviewedTileSlots(v,50);assert.deepEqual(slots.map(x=>x.resource),p.materials);assert.ok(slots.every(x=>x.w===8&&x.h===8));if(id==='brickapartments'){assert.equal(new Set(slots.map(x=>x.y)).size,2);assert.equal(p.income,5);assert.equal(p.prestige,3);assert.ok(n.some(x=>x.textContent==='3 VP'));}if(id==='speculative'){assert.equal(v.catalog.landMax,2);assert.ok(n.some(x=>x.textContent==='≤2'));}const back=doc.createElementNS('svg','g');drawReviewedTileArtwork(back,view(p,'back'),50,{surface:'#466B50'});const b=flat(back);assert.equal(b.filter(x=>x.attrs['data-art-band']).length,1);assert.equal(b.filter(x=>x.attrs['data-icon']==='earthquake').length,p.risk.earthquake);assert.ok(!b.some(x=>x.attrs['data-icon']==='income'));}});

test('semantic layout blocks always contain artwork, including inline Income',()=>{
 const doc=docStub();
 for(const p of [...PROJECTS,...STANDARD_PROJECTS].filter(p=>REVIEWED_TILE_LAYOUTS[p.id])){
  for(const d of [40,50,65])for(const side of ['front','back'])for(const filled of [false,true]){
   const g=doc.createElementNS('svg','g');
   drawReviewedTileArtwork(g,view(p,side),d,{surface:'#466B50',filled});
   const blocks=flat(g).filter(n=>n.attrs['data-layout-block']);
   for(const b of blocks)assert.ok(b.children.length>0,p.id+' '+side+' '+d+' '+b.attrs['data-layout-block']);
   const layout=REVIEWED_TILE_LAYOUTS[p.id];
   if(side==='front'&&p.income&&(layout.residential||layout.tradeProducer)){
    const value=blocks.find(b=>b.attrs['data-layout-block']==='reward-income-value');
    assert.ok(value&&flat(value).some(n=>n.attrs['data-icon']==='income'),p.id+' inline Income');
    assert.ok(!blocks.some(b=>b.attrs['data-layout-block']==='reward-income'),p.id+' redundant Income block');
   }
  }
 }
});

test('approved shops and large warehouse use wide bands, left risk and unchanged physical sizes',()=>{
 const doc=docStub();
 for(const id of ['shops','warehouse'])for(const d of [40,50,51,65])for(const filled of [false,true]){
  const p=PROJECTS.find(x=>x.id===id),v=view(p,'back'),slots=reviewedTileSlots(v,d),g=doc.createElementNS('svg','g');
  drawReviewedTileArtwork(g,v,d,{surface:'#A58B43',filled});
  const n=flat(g),fire=n.find(x=>x.attrs['data-icon']==='fire');
  assert.equal(Number(fire.attrs.width),3.5);
  assert.equal(n.filter(x=>x.attrs['data-art-band']).length,1);assert.ok(!n.some(x=>x.attrs['data-art-panel']||x.attrs['data-action-frame']));
  assert.ok(slots.every(s=>s.w===(s.kind==='worker'?14:8)&&s.h===(s.kind==='worker'?9:8)));
  if(id==='shops'){
   const [w,b]=slots;assert.ok(Math.abs(w.y+w.h/2-b.y-b.h/2)<1e-8);
   const formula=n.find(x=>x.attrs['data-worker-formula']==='procurement');assert.ok(formula);
   assert.deepEqual(flat(formula).filter(x=>x.tag==='text').map(x=>x.textContent),['$1','до 2','$0']);
   // At 40 mm the fixed physical pieces can encroach on the nominal anchor.
   // Preserve the proportional coordinate; browser audit reports insufficient room.
   // The existing zero-collision release contract is 50–65 mm.
   if(d>=50)assert.ok(Number(fire.attrs.x)+3.5<w.x);
   else assert.ok(Number(fire.attrs.x)+3.5>=w.x);
  }else{assert.equal(slots.length,5);const last=slots.at(-1);assert.ok(Number(fire.attrs.x)+3.5<last.x);assert.ok(Math.abs(Number(fire.attrs.y)+1.75-last.y-4)<1e-8);}
 }
});

test('three standard functional faces keep proportional risk anchors and physical pieces',()=>{
 const doc=docStub();
 for(const id of ['shops','commission_house','pub'])for(let d=40;d<=65;d++)for(const filled of [false,true]){
  const p=PROJECTS.find(x=>x.id===id),v=view(p,'back'),g=doc.createElementNS('svg','g'),slots=reviewedTileSlots(v,d);
  drawReviewedTileArtwork(g,v,d,{surface:'#A58B43',filled});
  const n=flat(g),fire=n.find(x=>x.attrs['data-icon']==='fire');
  assert.ok(Math.abs((Number(fire.attrs.x)+1.75)/d-.17)<1e-10);
  assert.ok(Math.abs((Number(fire.attrs.y)+1.75)/d-.69)<1e-10);
  assert.equal(Number(fire.attrs.width),3.5);
  assert.ok(slots.every(s=>Math.abs((s.y+s.h/2)/d-.69)<1e-10));
  assert.ok(!n.some(x=>x.attrs['data-action-frame']||x.attrs['data-art-panel']));
  assert.equal(n.filter(x=>x.attrs['data-art-band']).length,1);
  if(id==='commission_house'){const formula=n.find(x=>x.attrs['data-worker-formula']==='commission');assert.ok(formula);assert.ok(flat(formula).some(x=>x.attrs['data-icon']==='project'));assert.ok(flat(formula).some(x=>x.textContent==='$4'));}
  if(id==='pub')assert.equal(slots.filter(s=>s.kind==='goods').length,2);
 }
});

test('approved club uses catalog name, horizontal worker and two pink flanks, lower left fire',()=>{
 const p=PROJECTS.find(x=>x.id==='club'),doc=docStub();
 assert.equal(p.name,'Клуб и ресторан');
 assert.deepEqual([p.open,p.income,p.prestige,p.landMin,p.risk.fire,p.risk.earthquake],[4,2,2,2,1,0]);
 for(const d of [40,50,51,65])for(const filled of [false,true])for(const side of ['front','back']){
  const v=view(p,side),g=doc.createElementNS('svg','g');drawReviewedTileArtwork(g,v,d,{surface:'#624D73',filled});const n=flat(g);
  assert.deepEqual(n.filter(x=>x.attrs.class==='tile-title').map(x=>x.textContent),['Клуб','и ресторан']);
  if(side==='front'){assert.deepEqual(reviewedTileSlots(v,d).map(s=>s.resource),p.materials);continue;}
  const [w,l,r]=reviewedTileSlots(v,d);assert.equal(w.kind,'worker');assert.deepEqual([l.kind,r.kind],['goods','goods']);
  assert.ok(Math.abs(w.y+w.h/2-l.y-l.h/2)<1e-8&&Math.abs(w.y+w.h/2-r.y-r.h/2)<1e-8);
  assert.ok(Math.abs(w.x-l.x-l.w-1)<1e-8&&Math.abs(r.x-w.x-w.w-1)<1e-8);
  const fire=n.find(x=>x.attrs['data-icon']==='fire');assert.equal(Number(fire.attrs.width),3.5);
  assert.ok(Math.abs((Number(fire.attrs.x)+1.75)/d-.31)<1e-8);assert.ok(Math.abs((Number(fire.attrs.y)+1.75)/d-.8)<1e-8);
  assert.ok(n.some(x=>x.attrs['data-worker-formula']==='influence'));assert.ok(n.some(x=>x.attrs['data-art-band']));assert.ok(!n.some(x=>x.attrs['data-art-panel']));
 }
});
test('approved market uses original completion icon and proportional fire 2',()=>{
 const doc=docStub(),p=PROJECTS.find(x=>x.id==='wholesale_market');
 for(const d of [40,50,65]){const g=doc.createElementNS('svg','g');drawReviewedTileArtwork(g,view(p,'back'),d,{surface:'#A58B43'});const n=flat(g),fire=n.find(x=>x.attrs['data-icon']==='fire'),completion=n.find(x=>x.attrs['data-icon']==='completion');
 assert.ok(Math.abs((Number(fire.attrs.x)+1.75)/d-.17)<1e-8&&Math.abs((Number(fire.attrs.y)+1.75)/d-.69)<1e-8);
 assert.equal(Number(fire.attrs.width),3.5);assert.ok(flat(fire).some(x=>x.textContent==='2'));assert.ok(flat(completion).some(x=>x.attrs.d==='M27 50L43 66L74 33'));
 }
});

test('approved producers keep inner arrows, fixed stock and standard risk anchors',()=>{
 const doc=docStub();
 for(const id of ['brewery','customs_warehouse'])for(const d of [40,50,51,65])for(const filled of [false,true]){
  const p=PROJECTS.find(x=>x.id===id),v=view(p,'back'),g=doc.createElementNS('svg','g');drawReviewedTileArtwork(g,v,d,{surface:'#353B40',filled});const n=flat(g),slots=reviewedTileSlots(v,d);
  assert.equal(slots.length,2);assert.ok(slots.every(s=>s.w===8&&s.h===8&&Math.abs(s.y+s.h/2-d*.69)<1e-8));
  assert.equal(n.filter(x=>x.attrs['data-icon']==='production').length,2);
  assert.ok(!n.some(x=>x.attrs['data-layout-block']==='production'));
  const fire=n.find(x=>x.attrs['data-icon']==='fire');assert.equal(Number(fire.attrs.width),3.5);assert.ok(Math.abs((Number(fire.attrs.x)+1.75)/d-.17)<1e-8);
  if(id==='customs_warehouse'){const u=n.find(x=>x.attrs['data-icon']==='earthquake');assert.equal(Number(u.attrs.width),3.5);assert.ok(Math.abs((Number(u.attrs.x)+1.75)/d-.83)<1e-8);}
  for(const [i,s] of slots.entries()){const block=n.find(x=>x.attrs['data-layout-block']==='component-'+i);const arrow=flat(block).find(x=>x.attrs['data-icon']==='production');assert.ok(arrow);assert.ok(Math.abs(Number(arrow.attrs.x)+Number(arrow.attrs.width)/2-s.x-4)<1e-8);assert.ok(Math.abs(Number(arrow.attrs.y)+Number(arrow.attrs.height)/2-s.y-4)<1e-8);if(filled)assert.ok(block.children.indexOf(arrow)<block.children.findIndex(x=>x.attrs['data-placed']==='cube'));}
 }
});

test('approved bakery keeps non-producing timber stock and standard warehouse has wide art and three neutral cells',()=>{
 const doc=docStub();
 for(const id of ['bakery','std_warehouse'])for(const d of [40,50,65])for(const filled of [false,true]){
 const p=[...PROJECTS,...STANDARD_PROJECTS].find(x=>x.id===id),v=view(p,'back'),g=doc.createElementNS('svg','g');drawReviewedTileArtwork(g,v,d,{surface:'#A58B43',filled});const n=flat(g),slots=reviewedTileSlots(v,d);
 const fire=n.find(x=>x.attrs['data-icon']==='fire');assert.equal(Number(fire.attrs.width),3.5);assert.ok(Math.abs((Number(fire.attrs.x)+1.75)/d-.17)<1e-8);
 assert.ok(n.some(x=>x.attrs['data-art-band']));assert.ok(!n.some(x=>x.attrs['data-art-panel']));assert.ok(!n.some(x=>x.attrs['data-icon']==='production'));
 if(id==='bakery'){assert.equal(slots.length,1);assert.equal(slots[0].resource,'Lumber');assert.ok(Math.abs(slots[0].y+4-d*.74)<1e-8);const b=n.find(x=>x.attrs['data-layout-block']==='component-0');assert.ok(flat(b).some(x=>x.attrs['data-icon']==='lumber'));assert.ok(n.some(x=>x.textContent==='$7 / +VP'));}
 else{assert.equal(slots.length,3);assert.ok(slots.every(s=>s.kind==='storage'&&s.w===8&&s.h===8&&Math.abs(s.y+4-d*.69)<1e-8));assert.deepEqual(n.filter(x=>x.attrs.class==='tile-title').map(x=>x.textContent),['Склад','строительный']);}
 }
});

test('approved housing and remaining candidates share 16mm wide art and fixed risks',()=>{const doc=docStub();for(const id of ['tenement','residential_quarter','speculative','brickapartments'])for(const d of [40,50,65]){const p=PROJECTS.find(x=>x.id===id),v=view(p,'back'),g=doc.createElementNS('svg','g');drawReviewedTileArtwork(g,v,d,{surface:'#466B50'});const n=flat(g),a=n.find(x=>x.attrs['data-art-band']);assert.ok(a);assert.ok(Math.abs(Number(a.attrs.transform.match(/scale\([^ ]+ ([^)]+)\)/)[1])*60-d*.32)<1e-8);assert.equal(reviewedTileSlots(v,d).length,0);const fire=n.find(x=>x.attrs['data-icon']==='fire');if(fire){assert.equal(Number(fire.attrs.width),3.5);assert.ok(Math.abs((Number(fire.attrs.x)+1.75)/d-.17)<1e-8);assert.ok(Math.abs((Number(fire.attrs.y)+1.75)/d-.69)<1e-8);}const u=n.filter(x=>x.attrs['data-icon']==='earthquake');assert.equal(u.length,p.risk.earthquake);for(const [i,el] of u.entries()){assert.equal(Number(el.attrs.width),3.5);assert.ok(Math.abs(Number(el.attrs.x)+1.75-(d*.83-(u.length-1-i)*3.75))<1e-8);}}});

test('approved luxury and cottages preserve catalog requirements and completion rewards',()=>{const doc=docStub();for(const id of ['luxury','cottages']){const p=PROJECTS.find(x=>x.id===id);for(const d of [40,50,65])for(const side of ['front','back']){const v=view(p,side),g=doc.createElementNS('svg','g');drawReviewedTileArtwork(g,v,d,{surface:'#466B50'});const n=flat(g);if(side==='front'){assert.deepEqual(reviewedTileSlots(v,d).map(s=>s.resource),p.materials);assert.ok(n.some(x=>x.textContent==='$'+p.open));if(id==='luxury'){assert.ok(n.some(x=>x.textContent==='≥3'));assert.ok(n.some(x=>x.attrs['data-icon']==='firehouse'));const row=n.filter(x=>x.attrs['data-align-row']==='construction-requirements');assert.equal(row.length,3);assert.ok(row.every(x=>Math.abs(Number(x.attrs['data-row-step'])-d*.22)<1e-8));}else{assert.ok(n.some(x=>x.textContent==='→ $2'));assert.equal(v.catalog.firstDistrictBonus,2);}}else{assert.ok(n.some(x=>x.attrs['data-art-band']));assert.ok(!n.some(x=>x.attrs['data-icon']==='income'));assert.equal(n.filter(x=>x.attrs['data-icon']==='fire').length,p.risk.fire);}}}});

test('approved cottage rename keeps canonical name, two-line title and stable economics',()=>{const p=PROJECTS.find(x=>x.id==='cottages');assert.equal(p.name,'Викторианские коттеджи');assert.deepEqual([p.open,p.income,p.prestige,p.firstDistrictBonus,p.risk.fire,p.risk.earthquake],[3,1,2,2,1,0]);const doc=docStub();for(const side of ['front','back']){const g=doc.createElementNS('svg','g');drawReviewedTileArtwork(g,view(p,side),50,{surface:'#466B50'});assert.deepEqual(flat(g).filter(x=>x.attrs.class==='tile-title').map(x=>x.textContent),['Коттеджи','викторианские']);}});

test('shops and club use approved symmetric plain construction requirements',()=>{const doc=docStub();for(const id of ['shops','club'])for(const d of [40,50,65]){const p=PROJECTS.find(x=>x.id===id),v=view(p,'front'),g=doc.createElementNS('svg','g');drawReviewedTileArtwork(g,v,d,{surface:'#A58B43'});const n=flat(g),row=n.filter(x=>x.attrs['data-align-row']==='construction-requirements');assert.deepEqual(row.map(x=>x.attrs['data-layout-block']),['price','land-requirement']);assert.ok(row.every(x=>Math.abs(Number(x.attrs['data-row-step'])-d*.22)<1e-8));assert.ok(!n.some(x=>x.attrs['data-requirement']==='TR3'));assert.ok(flat(row[1]).some(x=>x.textContent==='≥'+p.landMin));assert.ok(flat(row[0]).some(x=>x.textContent==='$'+p.open));assert.deepEqual(reviewedTileSlots(v,d).map(s=>s.resource),p.materials);}});

test('all reviewed land requirements share approved optical offset only on construction side',()=>{const doc=docStub();for(const id of Object.keys(REVIEWED_TILE_LAYOUTS)){const p=PROJECTS.find(x=>x.id===id);if(!p)continue;for(const d of [40,50,65])for(const side of ['front','back']){const g=doc.createElementNS('svg','g');drawReviewedTileArtwork(g,view(p,side),d,{surface:'#A58B43'});const n=flat(g),shift=n.filter(x=>x.attrs['data-row-offset-y']!==undefined);assert.equal(shift.length,Number(side==='front'&&(p.landMin!=null||p.landMax!=null||Boolean(p.freeLandDistrict))),id);assert.ok(shift.every(x=>Number(x.attrs['data-row-offset-y'])===.6));assert.ok(!n.some(x=>x.attrs['data-requirement']==='TR3'));}}});

test('approved business pair shares preferred wide art, fixed slots, original action icons and stable catalog values',()=>{const doc=docStub();for(const id of ['bureau','ad_agency']){const p=PROJECTS.find(x=>x.id===id);assert.deepEqual([p.open,p.income,p.prestige,p.landMin??null,p.risk.fire,p.risk.earthquake],id==='bureau'?[4,0,1,null,0,0]:[6,3,1,2,1,0]);if(id==='ad_agency')assert.equal(p.name,'Рекламное агентство');for(const d of [40,50,65])for(const filled of [false,true])for(const side of ['front','back']){const v=view(p,side),g=doc.createElementNS('svg','g');drawReviewedTileArtwork(g,v,d,{surface:'#624D73',filled});const n=flat(g),slots=reviewedTileSlots(v,d);if(side==='front'){assert.deepEqual(slots.map(x=>x.resource),p.materials);assert.ok(slots.every(x=>x.w===8&&x.h===8));assert.ok(n.some(x=>x.textContent==='VP'));if(id==='ad_agency'){assert.ok(n.some(x=>x.textContent==='≥2'));assert.ok(n.some(x=>x.textContent==='3'));}}else{assert.equal(slots.length,1);assert.deepEqual([slots[0].w,slots[0].h],[14,9]);const a=n.find(x=>x.attrs['data-art-band']);assert.ok(a);assert.ok(Math.abs(Number(a.attrs.transform.match(/scale\([^ ]+ ([^)]+)\)/)[1])*60-d*.32)<1e-8);const f=n.find(x=>x.attrs['data-worker-formula']);assert.equal(f.attrs['data-worker-formula'],id==='bureau'?'land-contract':'advertising');assert.ok(flat(f).some(x=>x.attrs['data-icon']===(id==='bureau'?'land':'income')));assert.ok(flat(f).some(x=>x.textContent===(id==='bureau'?'−$2':'+2')));assert.ok(!n.some(x=>x.attrs['data-layout-block']?.startsWith('property-income')));}}}});

test('approved hotel and bank preserve catalog values, preferred art and bank action Income distinct from completion',()=>{const doc=docStub();for(const id of ['hotel','bank']){const p=PROJECTS.find(x=>x.id===id);assert.deepEqual([p.open,p.income,p.prestige,p.landMin,p.risk.fire,p.risk.earthquake],id==='hotel'?[6,4,3,3,0,0]:[6,2,1,2,0,0]);for(const d of [40,50,65])for(const side of ['front','back'])for(const filled of [false,true]){const v=view(p,side),g=doc.createElementNS('svg','g');drawReviewedTileArtwork(g,v,d,{surface:'#624D73',filled});const n=flat(g),slots=reviewedTileSlots(v,d);if(side==='front'){assert.deepEqual(slots.map(x=>x.resource),p.materials);assert.ok(slots.every(x=>x.w===8&&x.h===8));assert.ok(n.some(x=>x.textContent===String(p.income)));assert.ok(n.some(x=>x.textContent==='≥'+p.landMin));const row=n.filter(x=>x.attrs['data-align-row']==='construction-requirements');assert.deepEqual(row.map(x=>x.attrs['data-layout-block']),id==='hotel'?['price','land-requirement','access-fire','access-clinic']:['price','land-requirement']);assert.ok(row.every(x=>Math.abs(Number(x.attrs['data-row-step'])-d*(id==='hotel'?.18:.22))<1e-8));}else{const art=n.find(x=>x.attrs['data-art-band']);assert.ok(art);assert.ok(Math.abs(Number(art.attrs.transform.match(/scale\([^ ]+ ([^)]+)\)/)[1])*60-d*.32)<1e-8);assert.ok(!n.some(x=>x.attrs['data-layout-block']==='reward-income-value'));if(id==='bank'){assert.deepEqual(slots.map(s=>[s.w,s.h]),[[14,9]]);const f=n.find(x=>x.attrs['data-worker-formula']==='bank');assert.ok(f);assert.ok(flat(f).some(x=>x.textContent==='+$5'));assert.ok(flat(f).some(x=>x.textContent==='−1'));assert.equal(flat(f).filter(x=>x.attrs['data-icon']==='income').length,1);assert.ok(!flat(f).some(x=>x.attrs['data-icon']==='credit'));}else assert.equal(slots.length,0);}}}});

test('approved skyscrapers preserve 4+2 and 4+1 stock-free construction, side Income and G4.2 press choice',()=>{const doc=docStub();for(const id of ['skyscraper','press_tower']){const p=PROJECTS.find(x=>x.id===id);assert.deepEqual([p.open,p.income,p.prestige,p.landMin,p.risk.fire,p.risk.earthquake],id==='skyscraper'?[7,7,4,3,1,0]:[6,4,3,3,1,0]);for(const d of [40,50,65])for(const filled of [false,true])for(const side of ['front','back']){const v=view(p,side),g=doc.createElementNS('svg','g');drawReviewedTileArtwork(g,v,d,{surface:'#624D73',filled});const n=flat(g),slots=reviewedTileSlots(v,d);if(side==='front'){assert.deepEqual(slots.map(x=>x.resource),p.materials);assert.equal(slots.filter(x=>x.y===slots[0].y).length,4);assert.equal(slots.filter(x=>x.y!==slots[0].y).length,id==='skyscraper'?2:1);assert.ok(slots.every(s=>s.w===8&&s.h===8));const inc=n.find(x=>x.attrs['data-layout-block']==='reward-income-value'),icon=flat(inc).find(x=>x.attrs['data-icon']==='income');assert.equal(Number(icon.attrs.width),7);assert.equal(Number(icon.attrs.y)+3.5,slots[4].y+4);assert.ok(Number(icon.attrs.x)+7<slots[4].x);assert.ok(flat(inc).some(x=>x.textContent===String(p.income)));const vp=n.find(x=>x.attrs['data-layout-block']==='reward-vp').children[0];assert.equal(Number(vp.attrs.x),d/2);assert.equal(Number(vp.attrs.y),d*.865);assert.equal(n.filter(x=>x.attrs['data-icon']==='warehouse').length,id==='skyscraper'?1:0);}else{assert.equal(slots.length,0);assert.ok(n.some(x=>x.attrs['data-art-band']));assert.ok(!n.some(x=>x.attrs['data-icon']==='income'));if(id==='press_tower'){const get=k=>n.find(x=>x.attrs['data-layout-block']===k);assert.ok(flat(get('press-newspaper')).some(x=>x.attrs['data-icon']==='newspaper'));assert.ok(flat(get('press-influence-choice')).some(x=>x.attrs['data-icon']==='influence'));assert.ok(flat(get('press-influence-choice')).some(x=>x.textContent==='−$2'));assert.equal(get('press-choice-divider').children[0].textContent,'или');assert.equal(get('press-cash-choice').children[0].textContent,'+$2');assert.ok(Number(get('press-influence-choice').children[0].attrs.y)<Number(get('press-cash-choice').children[0].attrs.y));}}}}});

test('approved material factories preserve catalog, fixed stock and exclusive Owner price without public market price',()=>{const doc=docStub();for(const id of ['brickworks','foundry']){const p=PROJECTS.find(x=>x.id===id),brick=id==='brickworks',layout=REVIEWED_TILE_LAYOUTS[id];assert.deepEqual([p.open,p.income,p.prestige,p.risk.fire,p.risk.earthquake],brick?[4,1,1,1,1]:[6,2,1,2,1]);for(const d of [40,50,65])for(const filled of [false,true])for(const side of ['front','back']){const v=view(p,side),g=doc.createElementNS('svg','g');drawReviewedTileArtwork(g,v,d,{surface:'#353B40',filled});const n=flat(g),slots=reviewedTileSlots(v,d);if(side==='front'){assert.deepEqual(slots.map(s=>s.resource),p.materials);assert.ok(n.some(x=>x.textContent==='VP'));assert.ok(!n.some(x=>x.attrs['data-layout-block']==='owner-price'));}else{assert.equal(slots.length,brick?2:1);assert.ok(slots.every(s=>s.kind==='stock'&&s.resource===layout.stockResource&&s.w===8&&s.h===8));assert.equal(n.filter(x=>x.attrs['data-icon']==='production').length,slots.length);assert.equal(n.filter(x=>x.attrs['data-icon']==='income').length,0);assert.equal(n.filter(x=>x.attrs['data-layout-block']==='owner-bundle').length,brick?1:0);assert.deepEqual(flat(n.find(x=>x.attrs['data-layout-block']==='owner-price')).filter(x=>x.tag==='text').map(x=>x.textContent),brick?['Owner','$1']:['Owner $1']);assert.ok(n.some(x=>x.attrs['data-art-band']));}}}});

test('approved W2 woodworks: construction income and completed housing premium without annual or owner marker',()=>{const doc=docStub(),p=PROJECTS.find(x=>x.id==='woodworks');for(const d of [40,50,65])for(const side of ['front','back']){const v=view(p,side),g=doc.createElementNS('svg','g');drawReviewedTileArtwork(g,v,d,{surface:'#353B40'});const n=flat(g),slots=reviewedTileSlots(v,d);if(side==='front'){assert.deepEqual(slots.map(s=>s.resource),p.materials);assert.ok(n.some(x=>x.textContent==='$4'));assert.ok(n.some(x=>x.textContent==='VP'));assert.equal(n.filter(x=>x.attrs['data-icon']==='income').length,1);}else{assert.equal(slots.length,0);assert.ok(n.some(x=>x.attrs['data-art-band']));assert.ok(n.some(x=>x.textContent==='+$2'));assert.equal(n.filter(x=>x.attrs['data-icon']==='completion').length,1);assert.equal(n.filter(x=>x.attrs['data-icon']==='neighbor').length,1);assert.ok(!n.some(x=>['year','income'].includes(x.attrs['data-icon'])||x.textContent.includes('Owner')));}}});

test('family farm is an isolated draft with correct two-sided print semantics',async()=>{
 const {TILE_DRAFT_PROJECTS}=await import('../physical-tile-drafts.js');const p=TILE_DRAFT_PROJECTS.find(x=>x.id==='family_farm');
 assert.ok(p.draft&&REVIEWED_TILE_LAYOUTS[p.id].draft);assert.ok(![...PROJECTS,...STANDARD_PROJECTS].some(x=>x.id===p.id));
 assert.deepEqual(p.types,['Жилое','Промышленное']);assert.deepEqual(p.materials,['Lumber','Lumber','Steel']);assert.deepEqual([p.open,p.income,p.prestige,p.risk.fire,p.risk.earthquake],[3,2,1,1,0]);
 assert.deepEqual(p.allowedDistricts,['innerrichmond','outerrichmond','innersunset','sunset']);
 for(let d=40;d<=65;d++)for(const side of ['front','back']){const v=view(p,side),slots=reviewedTileSlots(v,d),g=docStub().createElementNS('svg','g');assert.ok(reviewedSlotMargins(v,d).every(m=>m>=.2));assert.ok(slots.every(s=>s.w===8&&s.h===8));drawReviewedTileArtwork(g,v,d,{surface:'#466B50'});const n=flat(g),icons=n.map(x=>x.attrs['data-icon']);
  if(side==='front'){assert.deepEqual(slots.map(s=>s.resource),p.materials);assert.ok(n.some(x=>x.textContent==='$3'));assert.ok(n.some(x=>x.attrs['data-layout-block']==='west-requirement'));assert.ok(n.some(x=>x.textContent==='VP'));assert.equal(icons.filter(x=>x==='income').length,1);}
  else{assert.equal(slots.length,2);assert.ok(slots.every(s=>s.kind==='stock'));assert.equal(icons.filter(x=>x==='production').length,2);assert.equal(icons.filter(x=>x==='fire').length,1);assert.equal(icons.filter(x=>x==='income').length,0);}
 }
});

test('livery stable remains lab-only, with exact cost, shared transit and no extra component',async()=>{
 const {TILE_DRAFT_PROJECTS}=await import('../physical-tile-drafts.js');const p=TILE_DRAFT_PROJECTS.find(x=>x.id==='livery_stable');
 assert.ok(!PROJECTS.some(x=>x.id===p.id));assert.equal(REVIEWED_TILE_LAYOUTS[p.id].draft,true);
 assert.deepEqual([p.open,p.income,p.prestige,p.materials],[4,2,1,['Lumber','Lumber','Steel']]);
 assert.deepEqual(p.allowedDistricts,['innerrichmond','outerrichmond','innersunset','sunset']);
 for(let d=40;d<=65;d++)for(const side of ['front','back'])for(const filled of [false,true]){
  const v=view(p,side),slots=reviewedTileSlots(v,d),g=docStub().createElementNS('svg','g');
  assert.ok(reviewedSlotMargins(v,d).every(m=>m>=.2));assert.ok(slots.every(s=>s.w===8&&s.h===8));drawReviewedTileArtwork(g,v,d,{surface:'#353B40',filled});const n=flat(g),icons=n.map(x=>x.attrs['data-icon']);
  if(side==='front'){assert.deepEqual(slots.map(s=>s.resource),p.materials);assert.ok(n.some(x=>x.textContent==='$4'));assert.ok(n.some(x=>x.attrs['data-layout-block']==='west-requirement'));assert.ok(n.some(x=>x.attrs['data-layout-block']==='reward-vp'));assert.equal(icons.filter(x=>x==='income').length,1);}
  else{assert.equal(slots.length,0);assert.equal(icons.filter(x=>x==='district-transit-area').length,1);assert.equal(icons.filter(x=>x==='delivery').length,0);assert.equal(icons.filter(x=>x==='fire').length,1);assert.equal(icons.filter(x=>x==='income').length,0);for(const label of ['=','$0'])assert.ok(n.some(x=>x.textContent===label));}
 }
});

test('Office 12 approved lab factory revision keeps fixed stock, removes owner formula and sets new income without modifying root engine',async()=>{
 const {TILE_LAB_PROJECT_OVERRIDES}=await import('../physical-tile-drafts.js');const doc=docStub();
 for(const [id,n,income] of [['brickworks',2,3],['foundry',1,4]]){
  const legacy=PROJECTS.find(p=>p.id===id);assert.equal(legacy.income,income-2);assert.equal(LAND_VALUE_COMPLETION_CHANGE[id],undefined);const p={...legacy,...TILE_LAB_PROJECT_OVERRIDES[id]};assert.equal(p.income,income);
  for(const d of [40,50,65])for(const side of ['front','back']){
   const v=view(p,side),g=doc.createElementNS('svg','g');drawReviewedTileArtwork(g,v,d,{surface:'#353B40'});const nodes=flat(g),slots=reviewedTileSlots(v,d);
   assert.ok(!nodes.some(x=>['owner-price','owner-bundle'].includes(x.attrs['data-layout-block'])));
   if(side==='back'){assert.equal(slots.length,n);assert.ok(slots.every(s=>s.w===8&&s.h===8));if(n===2)assert.equal(slots[1].x-slots[0].x,9);}
   else{assert.equal(v.catalog.baseIncome,income);assert.equal(v.catalog.landChange,-1);assert.equal(nodes.filter(x=>x.attrs['data-icon']==='income').length,1);assert.equal(nodes.filter(x=>x.attrs['data-icon']==='land').length,1);assert.ok(nodes.some(x=>x.textContent==='↓1'));}
  }
 }
});

test('Richmond approved lumber yard: no root engine project, unlimited public sale formula, no stock/worker slots',async()=>{
 const {TILE_DRAFT_PROJECTS}=await import('../physical-tile-drafts.js');const p=TILE_DRAFT_PROJECTS.find(x=>x.id==='lumber_yard'),doc=docStub();
 assert.ok(p.draft&&p.labApproved);assert.ok(!PROJECTS.some(x=>x.id===p.id));assert.deepEqual(p.types,['Торговое']);assert.deepEqual(p.allowedDistricts,['innerrichmond','outerrichmond']);assert.deepEqual([p.open,p.income,p.prestige,p.risk.fire,p.risk.earthquake],[3,2,2,1,0]);assert.deepEqual(p.materials,['Lumber','Masonry','Steel']);
 for(const d of [40,50,65])for(const side of ['front','back']){
  const v=view(p,side),g=doc.createElementNS('svg','g');assert.equal(drawReviewedTileArtwork(g,v,d,{surface:'#A58B43'}),true);const nodes=flat(g),slots=reviewedTileSlots(v,d);
  if(side==='front'){assert.deepEqual(slots.map(x=>x.resource),p.materials);assert.ok(slots.every(x=>x.w===8&&x.h===8));assert.ok(nodes.some(x=>x.textContent==='Richmond'));assert.ok(!nodes.some(x=>x.textContent==='Sunset'));assert.equal(v.catalog.baseIncome,2);}
  else{assert.equal(slots.length,0);assert.ok(nodes.some(x=>x.textContent==='∞'));assert.ok(nodes.some(x=>x.textContent==='$3'));assert.ok(nodes.some(x=>x.attrs['data-icon']==='lumber'));assert.equal(nodes.filter(x=>x.attrs['data-icon']==='fire').length,1);assert.deepEqual(v.catalog.supply,{resource:'Lumber',unitPrice:3,unlimited:true});}
 }
});

test('approved resort: root lab only, two receipt cells, geographically free land not a placement restriction',async()=>{
 const {TILE_DRAFT_PROJECTS}=await import('../physical-tile-drafts.js');const p=TILE_DRAFT_PROJECTS.find(x=>x.id==='coastal_resort'),doc=docStub();
 assert.deepEqual(p.materials,['Lumber','Masonry','Masonry','Steel']);assert.ok(p.draft&&p.labApproved);assert.ok(!PROJECTS.some(x=>x.id===p.id));assert.deepEqual(p.types,['Бизнес','Общественное']);assert.deepEqual(p.freeLandDistricts,['marina','northbeach']);assert.equal(p.allowedDistricts,undefined);assert.deepEqual([p.open,p.income,p.prestige,p.risk.fire,p.risk.earthquake],[4,2,2,1,0]);
 for(const d of [40,50,65])for(const side of ['front','back']){
  const v=createTileView({slot:{id:p.id,districtId:'test',n:1},building:{projectId:p.id,status:side==='front'?'under':'complete',owner:0,delivered:[]},project:p,facts:{capacity:p.goodsBuyerCapacity,landChange:0}}),g=doc.createElementNS('svg','g');assert.equal(drawReviewedTileArtwork(g,v,d,{surface:'#624D73'}),true);const nodes=flat(g),slots=reviewedTileSlots(v,d);
  if(side==='front'){assert.deepEqual(slots.map(x=>x.resource),p.materials);assert.ok(slots.every(x=>x.w===8&&x.h===8));assert.ok(nodes.some(x=>x.textContent==='Marina'));assert.ok(nodes.some(x=>x.textContent==='North Beach'));assert.equal(nodes.filter(x=>x.attrs['data-icon']==='land').length,1);}
  else{assert.equal(slots.length,2);assert.ok(slots.every(x=>x.kind==='goods'&&x.w===8&&x.h===8));assert.equal(nodes.filter(x=>x.attrs['data-icon']==='production').length,0);assert.equal(nodes.filter(x=>x.attrs['data-icon']==='fire').length,1);}
 }
});

test('approved fishery: isolated from root engine, north concession, two pink and one cyan production slot',async()=>{
 const {TILE_DRAFT_PROJECTS}=await import('../physical-tile-drafts.js');const p=TILE_DRAFT_PROJECTS.find(x=>x.id==='fishery'),doc=docStub();
 assert.ok(p.draft&&p.labApproved);assert.ok(!PROJECTS.some(x=>x.id===p.id));
 assert.deepEqual(p.types,['Промышленное','Торговое']);assert.deepEqual(p.freeLandDistricts,['marina','northbeach']);assert.equal(p.allowedDistricts,undefined);
 assert.deepEqual([p.open,p.income,p.prestige,p.risk.fire,p.risk.earthquake],[5,1,1,1,0]);
 assert.deepEqual(p.materials,['Lumber','Lumber','Steel']);
 for(const d of [40,50,65])for(const side of ['front','back']){
  const v=view(p,side),g=doc.createElementNS('svg','g');assert.equal(drawReviewedTileArtwork(g,v,d,{surface:'#A58B43'}),true);
  const nodes=flat(g),slots=reviewedTileSlots(v,d);
  if(side==='front'){assert.deepEqual(slots.map(x=>x.resource),p.materials);assert.ok(nodes.some(x=>x.textContent==='Marina'));assert.ok(nodes.some(x=>x.textContent==='North Beach'));assert.equal(nodes.filter(x=>x.attrs['data-icon']==='land').length,1);}
  else{assert.deepEqual(slots.map(x=>x.resource),['FishProduce','FishProduce','Contraband']);assert.equal(slots.length,3);assert.ok(slots.every(x=>x.kind==='stock'&&x.w===8&&x.h===8));const arrows=nodes.filter(x=>x.attrs['data-icon']==='production');assert.equal(arrows.length,3);assert.deepEqual(arrows.map(a=>flat(a).find(x=>x.attrs.d==='M50 3L86 41H65V95H35V41H14Z').attrs.fill),['#E77DAD','#E77DAD','#008C83']);assert.equal(nodes.filter(x=>x.attrs['data-icon']==='fire').length,1);}
 }
});

test('approved gambling club: root lab/office parity, unbounded receive symbol without slots',async()=>{
 const {TILE_DRAFT_PROJECTS}=await import('../physical-tile-drafts.js');
 const {PROJECTS:officeProjects}=await import('../office-preview/game-core.js');
 const p=TILE_DRAFT_PROJECTS.find(x=>x.id==='gambling_club'),doc=docStub();
 assert.ok(p.draft&&p.labApproved&&REVIEWED_TILE_LAYOUTS[p.id].draft);
 assert.ok(![...PROJECTS,...STANDARD_PROJECTS].some(x=>x.id===p.id));
 const live=officeProjects.find(x=>x.id===p.id);assert.ok(live);for(const field of ['name','open','income','prestige','risk','materials','types','acceptsContraband'])assert.deepEqual(live[field],p[field]);
 assert.deepEqual(p.types,['Бизнес','Торговое']);
 assert.deepEqual([p.open,p.income,p.prestige,p.risk.fire,p.risk.earthquake],[5,3,1,1,0]);
 assert.deepEqual(p.materials,['Lumber','Masonry','Masonry','Steel']);
 assert.equal(p.acceptsContraband,true);assert.equal(p.goodsBuyerCapacity,undefined);assert.equal(p.contrabandStockCapacity,undefined);assert.equal(p.allowedDistricts,undefined);
 for(let d=40;d<=65;d++)for(const side of ['front','back']){
  const v=view(p,side),g=doc.createElementNS('svg','g');assert.equal(drawReviewedTileArtwork(g,v,d,{surface:'#A58B43'}),true);
  const nodes=flat(g),slots=reviewedTileSlots(v,d);
  if(side==='front'){
   assert.deepEqual(slots.map(x=>x.resource),p.materials);assert.ok(slots.every(x=>x.w===8&&x.h===8));assert.ok(reviewedSlotMargins(v,d).every(m=>m>=1.5));
   assert.ok(nodes.some(x=>x.textContent==='$5'));assert.ok(nodes.some(x=>x.textContent==='VP'));
   assert.equal(nodes.filter(x=>x.attrs['data-icon']==='income').length,1);
   assert.ok(nodes.some(x=>x.textContent==='3'));
  }else{
   assert.equal(slots.length,0);assert.equal(nodes.filter(x=>x.attrs['data-icon']==='contraband-receive').length,1);
   assert.equal(nodes.filter(x=>x.attrs['data-icon']==='production').length,0);
   assert.equal(nodes.filter(x=>x.attrs['data-icon']==='fire').length,1);
   assert.equal(nodes.filter(x=>x.attrs['data-icon']==='income').length,0);
  }
 }
});

test('approved distillery: five real construction cells and two pink plus one cyan stock cells',async()=>{
 const {TILE_DRAFT_PROJECTS}=await import('../physical-tile-drafts.js');
 const {PROJECTS:officeProjects}=await import('../office-preview/game-core.js');
 const p=TILE_DRAFT_PROJECTS.find(x=>x.id==='distillery'),doc=docStub();
 assert.ok(p.draft&&p.labApproved&&REVIEWED_TILE_LAYOUTS[p.id].draft);
 assert.ok(![...PROJECTS,...STANDARD_PROJECTS].some(x=>x.id===p.id));
 const live=officeProjects.find(x=>x.id===p.id);assert.ok(live);for(const field of ['name','open','income','prestige','risk','materials','types','contrabandStockCapacity'])assert.deepEqual(live[field],p[field]);
 assert.deepEqual(p.types,['Промышленное']);
 assert.deepEqual([p.open,p.income,p.prestige,p.risk.fire,p.risk.earthquake],[5,3,2,2,0]);
 assert.deepEqual(p.materials,['Lumber','Lumber','Masonry','Steel','Steel']);
 for(let d=40;d<=65;d++)for(const side of ['front','back']){
  const v=view(p,side),g=doc.createElementNS('svg','g');assert.equal(drawReviewedTileArtwork(g,v,d,{surface:'#353B40'}),true);
  const nodes=flat(g),slots=reviewedTileSlots(v,d);
  assert.ok(slots.every(x=>x.w===8&&x.h===8));assert.ok(reviewedSlotMargins(v,d).every(m=>m>=1.5));
  if(side==='front'){assert.deepEqual(slots.map(x=>x.resource),p.materials);assert.ok(nodes.some(x=>x.textContent==='$5'));assert.ok(nodes.some(x=>x.textContent==='2 VP'));assert.equal(nodes.filter(x=>x.attrs['data-icon']==='income').length,1);assert.ok(nodes.some(x=>x.textContent==='3'));}
  else{assert.deepEqual(slots.map(x=>x.resource),['SpiritsProduce','SpiritsProduce','Contraband']);const arrows=nodes.filter(x=>x.attrs['data-icon']==='production');assert.equal(arrows.length,3);assert.deepEqual(arrows.map(a=>flat(a).find(x=>x.attrs.d==='M50 3L86 41H65V95H35V41H14Z').attrs.fill),['#E77DAD','#E77DAD','#008C83']);assert.equal(nodes.filter(x=>x.attrs['data-icon']==='fire').length,1);assert.equal(nodes.filter(x=>x.attrs['data-icon']==='earthquake').length,0);assert.equal(nodes.filter(x=>x.attrs['data-icon']==='income').length,0);}
 }
});

test('OFFICE 42 physical lab override agrees with fifteen current market VP, legacy engine untouched',async()=>{
 const {TILE_LAB_PROJECT_OVERRIDES}=await import('../physical-tile-drafts.js');
 const {PROJECTS:officeProjects}=await import('../office-preview/game-core.js');
 const scores={hotel:6,luxury:5,factory:2,firehouse:2,police:2,clinic:2,school:1,skyscraper:6,bank:2,customs_warehouse:2,foundry:2,hall_of_justice:3,cannery:2,cottages:1,club:1},legacy={hotel:3,luxury:3,factory:0,firehouse:3,police:3,clinic:3,school:2,skyscraper:4,bank:1,customs_warehouse:2,foundry:1,hall_of_justice:2,cannery:1,cottages:2,club:2};
 const doc=docStub();
 for(const [id,vp] of Object.entries(scores)){
  const p=PROJECTS.find(x=>x.id===id);assert.equal(p.prestige,legacy[id]);assert.equal(TILE_LAB_PROJECT_OVERRIDES[id].prestige,vp);assert.equal(officeProjects.find(x=>x.id===id).prestige,vp);
  if(Object.hasOwn(REVIEWED_TILE_LAYOUTS,id)){
   const v=view({...p,...TILE_LAB_PROJECT_OVERRIDES[id]},'front'),g=doc.createElementNS('svg','g');assert.equal(drawReviewedTileArtwork(g,v,50,{surface:'#A58B43'}),true);
   assert.ok(flat(g).some(x=>x.textContent===(vp===1?'VP':vp+' VP')));
  }else assert.equal(REVIEWED_TILE_LAYOUTS[id],undefined,'do not promote provisional artwork');
 }
});

test('OFFICE 42 lab and actual catalog agree on all eight rewards; new printed numbers fit approved layouts',async()=>{
 const {TILE_DRAFT_PROJECTS,TILE_LAB_PROJECT_OVERRIDES}=await import('../physical-tile-drafts.js');
 const {PROJECTS:office}=await import('../office-preview/game-core.js');
 const expected={lumber_yard:[2,2],livery_stable:[1,2],bank:[2,3],customs_warehouse:[2,2],luxury:[5,3],hall_of_justice:[3,1],foundry:[2,4],cannery:[2,1]};
 for(const [id,[vp,income]] of Object.entries(expected)){
  const p={...[...PROJECTS,...TILE_DRAFT_PROJECTS].find(x=>x.id===id),...TILE_LAB_PROJECT_OVERRIDES[id]};
  assert.deepEqual([p.prestige,p.income],[vp,income],id);
  const live=office.find(x=>x.id===id);assert.deepEqual([live.prestige,live.income],[vp,income],id);
  if(!REVIEWED_TILE_LAYOUTS[id])continue;
  for(const d of [40,45,50,65])for(const side of ['front','back']){
   const v=view(p,side),g=docStub().createElementNS('svg','g');
   const margins=reviewedSlotMargins(v,d);
   // Existing four-in-row front layouts have a documented -0.18mm margin at 40mm;
   // this data-only test must not alter their approved geometry. Compare slots,
   // require full clearance at 45mm+ and all unaffected layouts.
   const fourRow40=d===40&&side==='front'&&['bank','customs_warehouse','luxury','foundry'].includes(id);
   if(fourRow40){const legacy=PROJECTS.find(x=>x.id===id);assert.deepEqual(margins,reviewedSlotMargins(view(legacy,side),d));assert.ok(margins.every(m=>m>=-.18));}
   else assert.ok(margins.every(m=>m>=.2),id+' '+d+' '+side);
   assert.equal(drawReviewedTileArtwork(g,v,d,{surface:'#A58B43'}),true);
   if(side==='front'){
    const n=flat(g),reward=n.find(x=>x.attrs['data-layout-block']==='reward-vp'),incomeBlock=n.find(x=>x.attrs['data-layout-block']==='reward-income-value');
    assert.ok(reward&&flat(reward).some(x=>x.textContent===(vp===1?'VP':vp+' VP')),id);
    assert.ok(incomeBlock&&flat(incomeBlock).some(x=>x.textContent===String(income)||x.textContent==='+'+income||x.textContent==='$'+income),id+' income');
   }
  }
 }
});
