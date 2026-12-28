// Reviewed physical-tile layouts. Presentation only; numbers for price,
// materials, VP, Income, risks and requirements come from createTileView.
import {renderTileIcon,formatTileGain,materialIconId,RESOURCE_COLORS,TILE_INK} from './physical-tile-icons.js?v=warehouse39';
import {BUILDING_TYPE_COLORS} from './building-type-palette.js';
import {REVIEWED_TILE_STYLE as STYLE} from './physical-tile-style.js';
import {clippedCorner,edgeMargin} from './physical-map-geometry.js';
export const REVIEWED_TILE_LAYOUTS=Object.freeze({
 distillery:Object.freeze({batch:16,draft:false,title:['Завод','винно-спиртовой'],goods:0,art:'distillery',tradeProducer:true,stockResources:Object.freeze(['SpiritsProduce','SpiritsProduce','Contraband']),riskRow:'three-stock',denseMaterials:true,compactFiveMaterials:true,centerRequirements:true,inlineIncome:true}),
 gambling_club:Object.freeze({batch:15,draft:false,title:['Игорный клуб'],goods:0,art:'gambling-club',wideShop:true,riskRow:'standard',inlineIncome:true,centerRequirements:true,compactFourMaterials:true}),
 fishery:Object.freeze({batch:14,draft:false,title:['Рыбные','промыслы'],goods:0,art:'fishery',tradeProducer:true,stockResources:Object.freeze(['FishProduce','FishProduce','Contraband']),riskRow:'three-stock',centerRequirements:true,freeLandBand:true}),
 coastal_resort:Object.freeze({batch:13,title:['Комплекс','курортный'],goods:2,art:'coastal-resort',resort:true,centerRequirements:true,inlineIncome:true,riskRow:'standard'}),
 lumber_yard:Object.freeze({batch:12,title:['Компания','лесоторговая'],goods:0,art:'lumber-yard',publicSupply:true,inlineIncome:true,riskRow:'standard',centerRequirements:true,westernDistricts:true,districtRequirementLines:Object.freeze(['Richmond'])}),
 livery_stable:Object.freeze({batch:11,draft:false,title:['Конный двор'],goods:0,art:'livery-stable',transit:true,inlineIncome:true,riskRow:'standard',centerRequirements:true,westernDistricts:true}),
 family_farm:Object.freeze({batch:11,draft:false,title:['Ферма','семейная'],goods:0,art:'family-farm',tradeProducer:true,stockResource:'FarmProduce',stockCapacity:2,riskRow:'standard',centerRequirements:true,westernDistricts:true}),
 woodworks:Object.freeze({batch:10,title:['Фабрика','деревообрабатывающая'],goods:0,art:'woodworks',functionalArtTop:STYLE.artBandTopRatio,functionalArtBottom:STYLE.artBandTopRatio+STYLE.preferredArtHeightRatio,preferredArt:true,inlineIncome:true,housingPremium:true,riskRow:'standard'}),
 brickworks:Object.freeze({batch:9,title:['Кирпичный завод'],goods:0,art:'brickworks',functionalArtTop:STYLE.artBandTopRatio,functionalArtBottom:STYLE.artBandTopRatio+STYLE.preferredArtHeightRatio,preferredArt:true,inlineIncome:true,materialProducer:true,stockResource:'Masonry',stockCapacity:2,ownerPrice:1,riskRow:'standard'}),
 foundry:Object.freeze({batch:9,title:['Завод','литейно-механический'],goods:0,art:'foundry',functionalArtTop:STYLE.artBandTopRatio,functionalArtBottom:STYLE.artBandTopRatio+STYLE.preferredArtHeightRatio,preferredArt:true,inlineIncome:true,materialProducer:true,stockResource:'Steel',stockCapacity:1,ownerPrice:1,riskRow:'standard'}),
 skyscraper:Object.freeze({batch:8,title:['Стальной','деловой небоскрёб'],goods:0,art:'skyscraper',functionalArtTop:STYLE.artBandTopRatio,functionalArtBottom:STYLE.artBandTopRatio+STYLE.preferredArtHeightRatio,preferredArt:true,inlineIncome:true,centerRequirements:true,denseMaterials:true,upperMaterials:4,sideIncome:true,warehouseRequirement:true,riskRow:'standard'}),
 press_tower:Object.freeze({batch:8,title:['Газетный','небоскрёб'],goods:0,art:'press-tower',functionalArtTop:STYLE.artBandTopRatio,functionalArtBottom:STYLE.artBandTopRatio+STYLE.preferredArtHeightRatio,preferredArt:true,inlineIncome:true,centerRequirements:true,denseMaterials:true,upperMaterials:4,sideIncome:true,pressChoice:true,riskRow:'standard'}),
 hotel:Object.freeze({batch:7,title:['Гранд-отель'],goods:0,art:'hotel',functionalArtTop:STYLE.artBandTopRatio,functionalArtBottom:STYLE.artBandTopRatio+STYLE.preferredArtHeightRatio,preferredArt:true,inlineIncome:true,centerRequirements:true,riskRow:'standard'}),
 bank:Object.freeze({batch:7,title:['Банк','частный'],action:'bank-in-slot',goods:0,art:'bank',functionalArtTop:STYLE.artBandTopRatio,functionalArtBottom:STYLE.artBandTopRatio+STYLE.preferredArtHeightRatio,preferredArt:true,inlineIncome:true,centerRequirements:true,riskRow:'below-wide-art'}),
 bureau:Object.freeze({batch:6,title:['Бюро','строительное'],action:'land-contract-in-slot',goods:0,art:'bureau',functionalArtTop:STYLE.artBandTopRatio,functionalArtBottom:STYLE.artBandTopRatio+STYLE.preferredArtHeightRatio,preferredArt:true,inlineIncome:true,riskRow:'below-wide-art'}),
 ad_agency:Object.freeze({batch:6,title:['Агентство','рекламное'],action:'advertising-in-slot',goods:0,art:'advertising',functionalArtTop:STYLE.artBandTopRatio,functionalArtBottom:STYLE.artBandTopRatio+STYLE.preferredArtHeightRatio,preferredArt:true,inlineIncome:true,centerRequirements:true,riskRow:'below-wide-art'}),
 luxury:Object.freeze({batch:5,residential:true,title:['Роскошные','апартаменты'],goods:0,art:'luxury',riskRow:'standard',centerRequirements:true}),
 cottages:Object.freeze({batch:5,residential:true,title:['Коттеджи','викторианские'],goods:0,art:'cottages',riskRow:'standard',firstDistrictBonus:true}),
 tenement:Object.freeze({batch:4,residential:true,title:['Арендные','резиденции'],goods:0,art:'rental',riskRow:'standard'}),
 residential_quarter:Object.freeze({batch:4,residential:true,title:['Жилой квартал'],goods:0,art:'quarter',riskRow:'standard'}),
 speculative:Object.freeze({batch:4,residential:true,title:['Каркасная','застройка'],goods:0,art:'frame',riskRow:'standard'}),
 brickapartments:Object.freeze({batch:4,residential:true,denseMaterials:true,title:['Комплекс','кирпичный'],goods:0,art:'brick',riskRow:'standard'}),
 commission_house:Object.freeze({title:['Дом','брокеров'],action:'commission-in-slot',goods:0,art:'commission',functionalArtTop:.30,functionalArtBottom:.54,riskRow:'standard'}),
 pub:Object.freeze({title:['Пивная'],goods:2,art:'pub',functionalArtBottom:.54,riskRow:'standard'}),
 shops:Object.freeze({title:['Торговый ряд'],centerRequirements:true,action:'procurement-in-slot',goods:1,art:'shops',functionalArtBottom:.54,riskRow:'standard'}),
 wholesale_market:Object.freeze({title:['Оптовый рынок'],backTitle:Object.freeze(['Рынок','оптовый']),passive:'new-type',goods:3,art:'market',artBand:true,riskRow:'standard'}),
 rare_goods_shop:Object.freeze({batch:2,title:['Лавка','редких товаров'],goods:0,art:'rare',wideShop:true,riskRow:'standard'}),
 chinese_herbal_pharmacy:Object.freeze({batch:3,title:['Китайская','аптекарская лавка'],goods:0,art:'herbal',wideShop:true,riskRow:'standard',medicalIncome:true}),
 brewery:Object.freeze({batch:3,title:['Пивоварня'],goods:0,art:'brewery',tradeProducer:true,stockResource:'Beer',stockCapacity:2,riskRow:'standard'}),
 customs_warehouse:Object.freeze({batch:3,title:['Пакгауз','таможенный'],goods:0,art:'customs',tradeProducer:true,stockResource:'Contraband',stockCapacity:2,port:true,riskRow:'standard'}),
 bakery:Object.freeze({batch:3,title:['Семейная','пекарная артель'],goods:0,art:'bakery',tradeProducer:true,stockResource:'Lumber',stockCapacity:1,bakery:true,riskRow:'standard'}),
 warehouse:Object.freeze({batch:2,title:['Большой склад'],storage:true,goods:0,art:'warehouse',functionalArtBottom:.52,riskRow:'last-storage'}),
 std_warehouse:Object.freeze({batch:2,title:['Строительный склад'],backTitle:Object.freeze(['Склад','строительный']),storage:true,goods:0,art:'standard-warehouse',functionalArtTop:.30,functionalArtBottom:.59,riskRow:'standard'}),
 club:Object.freeze({batch:2,title:['Клуб','и ресторан'],centerRequirements:true,action:'influence-in-slot',goods:2,art:'club',functionalArtTop:.30,functionalArtBottom:.54,riskRow:'below-flanks'})
});
export const REVIEW_DIMENSIONS=Object.freeze({min:40,max:65,default:50,cut:8,cube:8,cubeCell:8,workerWidth:14,workerHeight:9});
const NS='http://www.w3.org/2000/svg';
const e=(doc,tag,a={},value)=>{const n=doc.createElementNS(NS,tag);for(const [k,v] of Object.entries(a))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);return n;};
const signed=n=>n>0?'+'+n:String(n);
const rect=(x,y,w,h,kind,resource=null)=>({x:x-w/2,y:y-h/2,w,h,kind,resource});
// Fixed physical components, shared placement rows.
const workerRow=d=>d*.65+Math.min(2,Math.max(0,d-40)*.2);
const goodsRow=d=>d*.635;
// Proportional anchors are stable across tile diameters; physical pieces and risk glyphs retain millimetre dimensions.
export const FUNCTIONAL_TILE_ANCHORS=Object.freeze({fireX:.17,earthquakeX:.83,rowY:.69,riskSize:3.5});
const functionalRow=d=>d*FUNCTIONAL_TILE_ANCHORS.rowY;
// Keep three fixed 8mm cubes within the safe area of small hexes.
const mixedStockLift=d=>Math.max(0,49-d)*.19;
const wideArtWorkerRow=d=>Math.max(functionalRow(d),d*(STYLE.artBandTopRatio+STYLE.preferredArtHeightRatio)+REVIEW_DIMENSIONS.workerHeight/2+1);
export function reviewedTileSlots(view,d){
 const layout=REVIEWED_TILE_LAYOUTS[view.projectId];if(!layout)return [];
 const {cubeCell:c,workerWidth:w,workerHeight:h}=REVIEW_DIMENSIONS;
 const cells=[];
 if(view.side==='front'){
  const row=view.required;
  if(layout.compactFourMaterials&&d<44){row.forEach((m,i)=>cells.push(rect(d/2+(i%2-.5)*(c+1),d*.46+Math.floor(i/2)*(c+1),c,c,'material',m)));}
  else if(layout.compactFiveMaterials&&d<50){const rows=[row.slice(0,3),row.slice(3)];rows.forEach((r,j)=>r.forEach((m,i)=>cells.push(rect(d/2+(i-(r.length-1)/2)*(c+1),d*.466+j*(c+1),c,c,'material',m))));}
  else if(layout.denseMaterials){const split=layout.upperMaterials??3,rows=[row.slice(0,split),row.slice(split)];rows.forEach((r,j)=>r.forEach((m,i)=>cells.push(rect(d/2+(i-(r.length-1)/2)*(c+1),d*.57+(j-.5)*(c+1),c,c,'material',m))));}
  else row.forEach((m,i)=>cells.push(rect(d/2+(i-(row.length-1)/2)*(c+1),d*.535,c,c,'material',m)));
 }else{
  const addRow=(n,y,kind,resource=null)=>{for(let i=0;i<n;i++)cells.push(rect(d/2+(i-(n-1)/2)*(c+1),y,c,c,kind,resource));};
  if(layout.materialProducer){if(view.catalog.materialPricing==='public')addRow(layout.stockCapacity,d*.62+4.65-(layout.stockCapacity===2?Math.max(0,41-d)*.3:0),'stock',layout.stockResource);else for(let i=0;i<layout.stockCapacity;i++)cells.push(rect(d/2+(i-(layout.stockCapacity-1)/2)*18,d*.62+4.65,c,c,'stock',layout.stockResource));}
  else if(layout.tradeProducer){if(layout.stockResources){const y=functionalRow(d)-mixedStockLift(d);layout.stockResources.forEach((resource,i)=>cells.push(rect(d/2+(i-(layout.stockResources.length-1)/2)*(c+1),y,c,c,'stock',resource)));}else addRow(layout.stockCapacity,layout.bakery?d*.74:layout.riskRow==='standard'?functionalRow(d):d*.72,'stock',layout.stockResource);}
  else if(layout.storage){
   const capacity=view.catalog.storageCapacity;
   if(capacity===5){const row=d>=50?d*.624:Math.min(d*.56,d*.75-12.6);addRow(d>=50?4:3,row,'storage');addRow(d>=50?1:2,row+c+1,'storage');}
   else if(capacity>0)addRow(capacity,layout.riskRow==='standard'?functionalRow(d):goodsRow(d),'storage');
  }else if(layout.artBand){
   addRow(view.live.capacity??layout.goods,Math.min(d*.718,d-11.8),'goods','Beer');
  }else if(layout.action==='influence-in-slot'){
   // Symmetric flanks: same centre line as the worker, fixed pieces and 1mm gaps.
   const y=d*.67;cells.push(rect(d/2,y,w,h,'worker'));
   const capacity=view.live.capacity??layout.goods;
   for(let i=0;i<capacity;i++)cells.push(rect(d/2+(i===0?-1:1)*(w/2+1+c/2),y,c,c,'goods','Beer'));
  }else{
   if(layout.action)cells.push(rect(d/2-(layout.goods?5.3:0),layout.preferredArt?wideArtWorkerRow(d):layout.riskRow==='standard'?functionalRow(d):workerRow(d),w,h,'worker'));
   const capacity=view.live.capacity??layout.goods;
   for(let i=0;i<capacity;i++)cells.push(rect(layout.action?d/2+8.3:d/2+(i-(capacity-1)/2)*(c+1),layout.riskRow==='standard'?functionalRow(d):goodsRow(d),c,c,'goods','Beer'));
  }
 }
 return cells;
}
export function reviewedSlotMargins(view,d,cutMm=REVIEW_DIMENSIONS.cut){
 const poly=clippedCorner({shape:'hex',sizeMm:d,cutMm,center:{x:d/2,y:d/2}}).vertices;
 return reviewedTileSlots(view,d).map(s=>Math.min(...[[s.x,s.y],[s.x+s.w,s.y],[s.x+s.w,s.y+s.h],[s.x,s.y+s.h]].map(([x,y])=>edgeMargin({x,y},poly))));
}
// Schematic original vector illustrations; no generated image assets.
// All are on a normalized 100×60 canvas. Replace individual artwork here later.
// Reusable architectural band: no separate picture frame. Keep the artwork
// inside the actual safe polygon rather than relying on clipping to hide errors.
function drawArtBand(doc,g,d){
 const x=d*(1-Math.sqrt(3)/2)/2+STYLE.artBandInsetMm,w=d*Math.sqrt(3)/2-2*STYLE.artBandInsetMm,y=d*.30,h=d*.222;
 const band=e(doc,'g',{transform:'translate('+x+' '+y+') scale('+w/100+' '+h/30+')','data-art-band':'true'});
 const p=(d,fill,stroke='none',sw=.5)=>band.append(e(doc,'path',{d,fill,stroke,'stroke-width':sw,'stroke-linejoin':'round'}));
 band.append(e(doc,'rect',{x:0,y:0,width:100,height:30,fill:'#ACBAB9'}));
 p('M0 12L6 10V5H10V9H16V6H21V25H0Z M83 10L90 6H94V11H100V27H83Z','#A49A87');
 p('M0 26H100V30H0Z','#8D8472');p('M0 28L100 26.8M20 30L42 26.8M84 30L71 26.8','none','#D5C7A5');
 p('M10 12L23 5L83 8L95 14L95 26L10 27Z','#B7A58B','#594C3A');
 p('M10 12Q14 1 28 2L85 6Q73 6 69 15Z','#657D7F','#42585B',.6);
 p('M69 15L85 6L97 12L95 15Z','#536D71','#42585B');
 for(const x of [16,25,34,43,52,61])p('M'+x+' 11Q'+(x+1)+' 4 '+(x+8)+' 3.1','none','#B9C8BB',.6);
 p('M10 12L69 15V27H10Z','#CCB99A','#6E5B47');p('M69 15L95 15V25L69 27Z','#9E886C');
 for(const x of [14,27,40,53])p('M'+x+' 26V20Q'+(x+5)+' 15 '+(x+10)+' 20V26Z','#415A5D','#E4D1AF',.8);
 for(const x of [73,81,89])p('M'+x+' 24V19Q'+(x+2.5)+' 16 '+(x+5)+' 19V24Z','#4C5D5D','#CBB89B');
 band.append(e(doc,'rect',{x:27,y:12.3,width:27,height:3.6,fill:'#745139',stroke:'#E6CCA0','stroke-width':.4}),e(doc,'text',{x:40.5,y:14.95,'text-anchor':'middle','font-family':STYLE.titleFont,'font-size':2.6,'font-weight':'bold',fill:TILE_INK},'MARKET'));
 p('M9 19H69L72 21.4H6Z','#934F3C');
 for(const x of [8,19,30,41,52,63])p('M'+x+' 19h4l-1 2.4h-4Z','#E5D3AE');
 for(const x of [10,30,61,80])band.append(e(doc,'rect',{x,y:25.3,width:3,height:2.5,fill:'#8E6744',stroke:'#66513D','stroke-width':.3}));
 for(const x of [20,47,76]){band.append(e(doc,'circle',{cx:x,cy:24.2,r:.65,fill:'#C6A586'}));p('M'+(x-.8)+' 25h1.6l.2 2h-2Z M'+(x-.5)+' 27v1M'+(x+.5)+' 27v1','#454B47','#454B47',.4);}
 g.append(band);
 for(const yy of [y,y+h])g.append(e(doc,'line',{x1:x,y1:yy,x2:x+w,y2:yy,stroke:STYLE.divider,'stroke-width':STYLE.dividerWidth,'stroke-linecap':'round'}));
}
// Align painted bounds in mounted SVG, at the same reference scale used by
// geometry audit. Future effect rows reuse data-align-row rather than offsets.
export function alignReviewedRows(root,measure){
 const parts=[...root.querySelectorAll('[data-align-row]')];if(!parts.length)return;
 const rows=new Map();
 for(const part of parts){const name=part.getAttribute('data-align-row');if(!rows.has(name))rows.set(name,[]);rows.get(name).push(part);part.setAttribute('transform','translate(0 0)');}
 const boxes=new Map(measure(root).map(b=>[b.id,b.box]));
 for(const row of rows.values()){
  const bounds=row.map(n=>boxes.get(n.getAttribute('data-layout-block')));
  if(bounds.some(b=>!b))continue;
  const cx=Number(row[0].getAttribute('data-row-x')),cy=Number(row[0].getAttribute('data-row-y')),gap=Number(row[0].getAttribute('data-row-gap'));
  // Symmetric construction requirements use fixed optical centres instead of equal edge gaps.
  const step=Number(row[0].getAttribute('data-row-step'));
  if(step>0){row.forEach((n,i)=>{const b=bounds[i],x=cx+(i-(row.length-1)/2)*step;n.setAttribute('transform','translate('+(x-b.x-b.w/2)+' '+(cy+Number(n.getAttribute('data-row-offset-y')||0)-b.y-b.h/2)+')');});continue;}
  let x=cx-(bounds.reduce((s,b)=>s+b.w,0)+gap*(row.length-1))/2;
  row.forEach((n,i)=>{const b=bounds[i];n.setAttribute('transform','translate('+(x-b.x)+' '+(cy-b.y-b.h/2)+')');x+=b.w+gap;});
 }
}
// Shared wide architectural strip for contraband receivers.
function drawWideShop(doc,g,art,d){
 const ph=art==='herbal',x=d*(1-Math.sqrt(3)/2)/2+STYLE.artBandInsetMm,y=d*STYLE.artBandTopRatio,w=d*Math.sqrt(3)/2-2*STYLE.artBandInsetMm,h=d*STYLE.preferredArtHeightRatio;
 const band=e(doc,'g',{transform:'translate('+x+' '+y+') scale('+w/100+' '+h/60+')','data-art-band':'true','data-building-art':art});
 const p=(d,fill,stroke='none',sw=.7)=>band.append(e(doc,'path',{d,fill,stroke,'stroke-width':sw,'stroke-linejoin':'round','stroke-linecap':'round'}));
 const r=(x,y,w,h,fill,stroke='none',sw=.6)=>band.append(e(doc,'rect',{x,y,width:w,height:h,fill,stroke,'stroke-width':sw}));
 const t=(x,y,v,s)=>band.append(e(doc,'text',{x,y,'text-anchor':'middle','font-family':STYLE.titleFont,'font-size':s,'font-weight':'bold',fill:TILE_INK},v));
 r(0,0,100,60,'#ACB9B7');p('M0 26V13H9V21H18V8H25V48H0Z M82 24V10H90V18H100V49H82Z','#A69E8D');r(0,49,100,11,'#9B8C74');p('M0 55L100 50 M19 60L34 50 M77 60L66 50','none','#CCBCA2',.6);
 if(art==='gambling-club'){
  // Turn-of-the-century club: masonry facade, ornate cornice, recessed entrance.
  p('M11 11H77V53H11Z','#C9AE8A','#715F50');p('M77 11L93 6V43L77 53Z','#927B64','#715F50');
  p('M7 11L12 5H78L82 11Z M78 5L94 6L77 11Z','#64554C');
  r(10,12,68,3,'#E6CBA3');r(12,28,64,3,'#E6CBA3');
  for(const x of [17,32,47,62]){p('M'+x+' 26V19Q'+(x+5)+' 13 '+(x+10)+' 19V26Z','#3D5057','#F1D9B3',.9);p('M'+(x+5)+' 17v9M'+x+' 21h10','none','#D8C4A5',.7);}
  r(15,32,58,8,'#513D38','#E6CBA3',.8);band.append(e(doc,'text',{x:44,y:37.7,'text-anchor':'middle','font-family':STYLE.titleFont,'font-size':4.4,'font-weight':'bold',style:'fill:#F2E1B4;stroke:none'},'BILLIARDS & CLUB'));
  for(const x of [17,55]){p('M'+x+' 52V44Q'+(x+8)+' 38 '+(x+16)+' 44V52Z','#37484E','#E6CBA3',1);p('M'+(x+8)+' 42v10','none','#B79A74',.8);}
  p('M36 53V43Q44 37 52 43V53Z','#785B42','#E6CBA3',1);p('M44 42V53','none','#E6CBA3',.65);
  r(32,52,24,2,'#9F907B');r(30,54,28,2,'#B9A891');
  for(const x of [33,53]){p('M'+x+' 42v3','none','#CCB084',.9);band.append(e(doc,'circle',{cx:x,cy:43,r:1.6,fill:'#EBCB8A',stroke:'#9F805B','stroke-width':.5}));}
  p('M83 18L89 15V27L83 31Z','#3D5057','#D3B991',.7);
 }else if(!ph){
  p('M8 18H74V53H8Z','#D1B58C');p('M74 18L96 8V43L74 53Z','#927654');p('M5 18L12 6H70L79 18Z','#6F5B49');p('M70 6L96 8L74 18Z','#897360');
  for(const x of [13,28,43,58]){r(x,12,11,14,'#53605B','#E5CDA5');p('M'+(x+5.5)+' 12v14M'+x+' 19h11','none','#E5CDA5',.6);}
  p('M80 21L90 16V28L80 33Z','#53605B','#E5CDA5');r(11,29,60,6,'#594637');t(41,33.6,'CURIOS & GOODS',4.4);p('M8 35H74L79 42H4Z','#895340');
  for(const x of [8,17,26,35,44,53,62])p('M'+x+' 35h4l-2 7h-4Z','#E5CDA5');
  r(12,42,19,10,'#405960','#D9C199');r(49,42,20,10,'#405960','#D9C199');r(36,40,8,13,'#68513B');
  for(const x of [15,22,51,59])r(x,45,3,5,'#C5A671','#776544',.3);
 }else{
  p('M16 12H74V53H16Z','#C9AA83');p('M74 12L94 4V43L74 53Z','#988261');p('M9 12Q18 11 24 3H76Q83 10 87 11L74 14Z','#526D59');p('M12 30Q19 27 22 23H74Q79 28 85 29L74 33H16Z','#934D3F');
  for(const x of [23,36,49,62]){r(x,14,9,10,'#465D60','#E4C89E',.8);p('M'+(x+4.5)+' 14v10M'+x+' 19h9','none','#E4C89E',.7);}
  r(20,33,50,6,'#684337','#E6C994');t(45,37.4,'HERBAL REMEDIES',4.1);r(22,41,17,11,'#405E54','#E5CDA5');r(52,41,17,11,'#405E54','#E5CDA5');r(42,40,7,13,'#704D37');
  for(const x of [14,76]){p('M'+x+' 29v4','none','#5D4633',.6);band.append(e(doc,'ellipse',{cx:x,cy:36,rx:3.5,ry:5,fill:'#A34C3E',stroke:'#E3B578','stroke-width':.6}));p('M'+(x-2)+' 31h4M'+(x-2)+' 41h4','none','#E3B578');}
  for(const x of [25,30,35,55,60,65])r(x,45,2.4,4.5,'#C2AE78','#6E634F',.4);
  p('M81 22L89 18V32L81 35Z','#465D60','#DBC49B');
 }
 for(const x of [7,46,87]){band.append(e(doc,'ellipse',{cx:x,cy:57,rx:2.2,ry:.7,fill:'#51483E',opacity:.4}),e(doc,'circle',{cx:x,cy:49,r:1.1,fill:'#C6A586'}));p('M'+(x-1.6)+' 50.5h3.2l.8 4h-4.8Z M'+(x-1)+' 54v3 M'+(x+1)+' 54v3','#454B47','#454B47',.65);}
 g.append(band);
 for(const yy of [y,y+h])g.append(e(doc,'line',{x1:x,y1:yy,x2:x+w,y2:yy,stroke:STYLE.divider,'stroke-width':STYLE.dividerWidth,'stroke-linecap':'round'}));
}
// Reusable wide producer illustration strip; fixed physical slots below.
function drawProducer(doc,g,art,d){
 const approved=true,x=d*(1-Math.sqrt(3)/2)/2+STYLE.artBandInsetMm,y=d*.30,w=d*Math.sqrt(3)/2-2*STYLE.artBandInsetMm,h=['family-farm','coastal-resort','fishery','distillery'].includes(art)?Math.min(d*.29,d*.39-4-.65)-(['fishery','distillery'].includes(art)?mixedStockLift(d):0):d*(art==='bakery'?.224:.29);
 const band=e(doc,'g',{transform:'translate('+x+' '+y+') scale('+w/100+' '+h/60+')','data-art-band':'true','data-building-art':art});
 const p=(d,fill,stroke='none',sw=.7)=>band.append(e(doc,'path',{d,fill,stroke,'stroke-width':sw,'stroke-linejoin':'round','stroke-linecap':'round'}));
 const r=(x,y,w,h,fill,stroke='none',sw=.6)=>band.append(e(doc,'rect',{x,y,width:w,height:h,fill,stroke,'stroke-width':sw}));
 const t=(x,y,v,s)=>band.append(e(doc,'text',{x,y,'text-anchor':'middle','font-family':STYLE.titleFont,'font-size':s,'font-weight':'bold',fill:TILE_INK},v));
 r(0,0,100,60,'#ACB9B7');p('M0 29V17H8V24H15V12H22V49H0Z M82 24V10H90V18H100V49H82Z','#A69E8D');r(0,49,100,11,'#998B77');p('M0 55L100 50 M19 60L34 50 M77 60L66 50','none','#CCBCA2',.6);
 if(art==='family-farm'){
  // Western Outside Lands: wooden family home, barn, fenced pasture.
  r(0,0,100,60,'#B3C4C1');p('M0 26Q20 11 47 26T100 21V60H0Z','#9BA997');p('M0 36Q32 26 58 37T100 32V60H0Z','#929A67');p('M0 48Q40 42 100 48V60H0Z','#A7A16F');
  p('M8 22L17 13H40L48 25V49H8Z','#D9C6A5','#6F6554');p('M5 23L17 10H40L50 23Z','#6C6355','#4F4A40');p('M40 23L48 25V49H40Z','#A68D6E','#746551');r(12,30,9,10,'#53686B','#FFF0C9');p('M16.5 30V40M12 35H21','none','#F1D8AC');r(26,35,9,14,'#745D43','#D9C6A5');r(24,16,6,6,'#52656A','#E0CBA6');p('M14 30V25M19 30V25','none','#9C8066');
  p('M54 23L65 14H83L95 27V49H54Z','#A67860','#634B3F');p('M51 25L65 10H84L97 25Z','#68594B','#514438');p('M83 25L95 27V49H83Z','#90634D','#634B3F');r(64,31,15,18,'#624D3D','#E0C3A1');p('M64 31L79 49M79 31L64 49','none','#CFB18D',.9);r(68,18,8,7,'#43585A','#E0C3A1');for(const x of [57,60,82,86,90])p('M'+x+' 27V47','none','#C29A7F',.38);
  // Small herd, distinct silhouettes in front of the barn.
  for(const [x,y] of [[48,50],[73,54]]){p('M'+x+' '+y+'q2 -2 6 -1l3 1 1 3 -2 1 -1 -2h-6Z','#EEE0BD','#514937',.5);p('M'+(x+2)+' '+(y+2)+'v2m4 -2v2m3 -3l3 -2','none','#514937',.65);p('M'+(x+3)+' '+(y-1)+'l2 2 2 -1 -1 -1Z','#69594B');}
  for(const x of [3,20,37,54,71,88,98])p('M'+x+' 49v9','none','#6D5944',.8);p('M2 51L98 53M2 55L98 57','none','#C7AC7F',.9);
 }else if(art==='distillery'){
  // Original period-inspired masonry distillery, chimney and casks.
  p('M11 20H72V51H11Z','#AB8068','#665145');p('M72 20L94 10V42L72 51Z','#89614F','#665145');
  p('M7 20L21 8H77L97 10L72 22Z','#6B655F','#514B45');
  p('M78 32V4H86V28Z','#9F7460','#654E40');r(77,3,10,3,'#C6A183','#665145');
  p('M81 1.8Q87 .6 96 1.8','none','#C6C9BE',1.2);
  r(11,21,61,3,'#C6A183');
  for(const x of [16,30,44,58]){p('M'+x+' 39V30Q'+(x+5)+' 21 '+(x+10)+' 30V39Z','#405557','#E5CDA2',.8);p('M'+(x+5)+' 28v11M'+x+' 33h10','none','#DFC8A4',.6);}
  r(16,40,52,5.5,'#5E463D','#E6C7A1',.65);
  band.append(e(doc,'text',{x:42,y:44.2,'text-anchor':'middle','font-family':STYLE.titleFont,'font-size':4.4,'font-weight':'bold',style:'fill:#F2E1B4;stroke:none'},'DISTILLERY'));
  r(31,45,17,7,'#574A40','#C7A887');p('M76 25L88 20V32L76 38Z','#405557','#E0C298',.7);
  for(const [x,y] of [[4,49],[14,51],[57,49],[65,51],[83,44]]){
   p('M'+x+' '+y+'q-1 4 0 8q4 2 8 0q1 -4 0 -8q-4 -1 -8 0Z','#AD8659','#5C4C3D',.6);
   p('M'+x+' '+(y+2)+'h8m-8 4h8','none','#665750',.9);
  }
  p('M0 58H100','none','#C6B18E',.6);
 }else if(art==='fishery'){
  // Original period-inspired wharf: wooden fish house, boats and fish crates.
  // The actual product uses the same pink stock cells as the other producers.
  r(0,0,100,60,'#B3C4C1');p('M0 24Q22 14 49 24T100 18V34H0Z','#929E94');
  r(0,31,100,29,'#77999C');p('M0 35H20M54 38H95M6 48H40M65 53H100','none','#C3D7CD',.7);
  p('M2 32H57L68 48H0Z','#AD9372','#675644');p('M2 35L59 35M2 39L62 39M2 44L66 44','none','#D2BB91',.65);
  p('M6 14H43L54 21V34H6Z','#D4BB92','#6C5541');p('M43 14L54 21V34H43Z','#9F8061','#675443');p('M3 15L15 5H43L56 19L43 17Z','#6E665A','#4E4942');
  r(11,21,10,9,'#496061','#F0DEBE');r(28,21,10,13,'#6F5542','#E7D2AD');p('M16 21V30M11 25.5H21M32 21V34','none','#DEC49F',.6);
  r(13,11,26,6,'#654C38','#E0C9A1');t(26,15.4,'FISH CO.',3.7);
  for(const [x,y] of [[5,34],[20,35],[35,38],[47,40]]){r(x,y,10,5,'#BA976C','#66523E');p('M'+x+' '+(y+2.2)+'h10','none','#E4CDA2',.5);}
  // Turn-of-the-century small fishing craft, rigging and wooden hulls.
  p('M58 31L83 31L94 27L89 39H66Z','#65513D','#3A4B49',.8);p('M61 33L89 33','none','#D3B17E',.8);
  p('M78 32V7M61 29L78 11L93 27','none','#4E5C56',.75);p('M76 11L60 28H76Z','#E0D4B5','#8A8473',.65);
  p('M57 47L79 48L90 43L84 54H64Z','#806147','#435453',.8);p('M72 48V29M72 31L59 45','none','#4E5C56',.8);p('M74 32L85 44H74Z','#E7DAC0','#8A8473',.55);
  for(const x of [3,20,37,54])p('M'+x+' 47v9','none','#554D3F',1);
 }else if(art==='coastal-resort'){
  // Harbor View-inspired turn-of-the-century public recreation grounds and salt-water baths.
  r(0,0,100,60,'#B3C4C1');r(0,38,100,14,'#76999C');p('M0 41H100M3 47H97','none','#C6D9D0',.7);r(0,52,100,8,'#B8A88A');
  p('M5 22H72V50H5Z','#D2BE9D','#755F4D');p('M72 22L94 13V42L72 50Z','#A98F73','#755F4D');p('M3 22L22 7H83L97 13L72 25Z','#687A75','#4E625E');
  for(const x of [11,25,48,62]){p('M'+x+' 44V32Q'+(x+4.5)+' 25 '+(x+9)+' 32V44Z','#48656B','#E6D6B0',.8);p('M'+(x+4.5)+' 32v12','none','#D2C7AC',.45);}
  p('M33 50V35Q39 25 45 35V50Z','#675641','#F0E0BB',.8);
  r(20,18,40,7,'#6B4E3D','#E6CDAB');t(40,23,'HARBOR VIEW',4.4);
  p('M77 26L90 20V32L77 39Z','#536D70','#DBC7A4');p('M3 49H74L82 55H0Z','#D6C1A0','#826C50');
  for(const x of [8,87,96]){p('M'+x+' 52v-9','none','#6E5842',.8);band.append(e(doc,'ellipse',{cx:x,cy:40,rx:3.4,ry:7,fill:'#728C67'}));}
 }else if(art==='lumber-yard'){
  // Early-1900s Richmond building-supply yard: timber shed and stacked sawn lumber.
  r(0,0,100,60,'#B3C4C1');p('M0 26Q19 17 47 28T100 24V60H0Z','#A4AC91');r(0,45,100,15,'#B5A184');p('M0 56L100 50 M23 60L37 50 M82 60L69 50','none','#D8C6A0',.7);
  p('M7 22H69V48H7Z','#C9AA82','#6F5540');p('M69 22L94 13V42L69 48Z','#A08565','#69513C');p('M4 23L23 7H83L97 13L69 24Z','#736759','#51483C');
  for(const x of [11,31,51]){r(x,29,14,19,'#465657','#E1C39A',.8);p('M'+x+' 37h14m-7 0v11','none','#B79A74',.8);}
  r(24,16,40,7,'#5E4B38','#D4B98B');t(44,21,'LUMBER',5);
  for(const [x,y,w] of [[4,48,23],[29,51,28],[62,47,30]]){for(let i=0;i<3;i++){r(x+i*.8,y-i*2.7,w-i*.4,2.4,['#B78C54','#D8B47A','#A67646'][i],'#6E5035',.45);p('M'+(x+3)+' '+(y-i*2.7+1.1)+'h'+(w-6),'none','#E6C890',.35);}}
  p('M72 34L88 26V43L72 48Z','#4C5F5E','#CAB28A');p('M76 37l8-5m-8 9l8-5','none','#DCC49F',.55);
 }else if(art==='livery-stable'){
  // Original schematic: Richmond livery yard, stalls, horse and waiting wagon.
  r(0,0,100,60,'#B3C4C1');p('M0 29Q24 17 51 28T100 22V60H0Z','#A3AA91');r(0,47,100,13,'#B9A582');p('M0 56L100 50 M28 60L44 50 M82 60L68 50','none','#D8C6A0',.7);
  p('M8 22H72V49H8Z','#C8AE86','#665343');p('M72 22L92 13V42L72 49Z','#987A60','#665343');p('M4 23L24 8H83L94 13L72 26Z','#6B6256','#51463C');
  for(const x of [13,33,53]){p('M'+x+' 49V32Q'+(x+7)+' 23 '+(x+14)+' 32V49Z','#45585A','#E4CDA3',.9);p('M'+x+' 41h14m-7 0v8','none','#B79A74',.8);}
  r(22,15,37,8,'#5E4B38','#D4B98B');t(40.5,20.7,'LIVERY',5.7);r(79,24,7,10,'#4A6162','#DBD0B2');
  // Horse silhouette with harness and a simple two-wheel freight wagon.
  p('M13 46Q17 41 25 43L30 35L34 32L39 35L37 39L33 38L30 47L26 49L16 48Z','#76513A','#4B3A2C',.65);
  p('M15 47L13 55M20 48L19 55M26 48L27 55M30 46L31 54M13 45Q8 43 9 49','none','#4B3A2C',1.3);
  p('M30 39L34 34M32 37L35 40M30 42L47 49','none','#E5D2A0',.65);
  r(47,44,25,8,'#A87B4D','#5A4836');r(46,41,27,3,'#D1AD72','#5A4836');p('M49 46h21M55 44v8M64 44v8M47 48L31 47','none','#634B35',.7);
  for(const x of [50,70]){band.append(e(doc,'circle',{cx:x,cy:53,r:4.5,fill:'#D6B782',stroke:'#594634','stroke-width':1.25}));p('M'+(x-4)+' 53h8M'+x+' 49v8','none','#76583D',.6);}
  for(const x of [89,96])p('M'+x+' 45v12','none','#705C45',1.1);p('M87 49H100M87 54H100','none','#D6BF96',1);
 }else if(art==='brewery'){
  p('M78 40V4H88L90 43Z','#916247','#674D3E');r(77,2,12,4,'#755243');p('M8 16H71V52H8Z','#AC795F','#60483E');p('M71 16L93 10V43L71 52Z','#805E50','#60483E');p('M5 16L19 5H77L93 10L71 19Z','#665C54','#504942');
  for(const y of [20,32])for(const x of [13,26,39,52])p('M'+x+' '+(y+8)+'v-5q4 -6 8 0v5Z','#42595D','#D4B699',.8);
  r(20,9,38,7,'#523D33');t(39,14,'BREWERY',5);p('M30 52V42Q39 32 48 42V52Z','#4C5A59','#E0BC99',1);
  for(const x of [13,55,64,78]){r(x,44,7,9,'#A17C50','#5B4C38');p('M'+x+' 47h7M'+x+' 50h7','none','#5D554A',.8);}
 }else if(art==='customs'){
  r(0,45,100,8,'#718D90');p('M0 49H100M2 52H80','none','#C3CDCA');r(0,53,100,7,'#97846A');p('M8 19H76V48H8Z','#B4A086','#665A48');p('M76 19L95 11V39L76 48Z','#8C7962','#665A48');p('M3 19L25 6H84L98 11L76 22Z','#536B70','#45585B');
  for(const x of [15,35,55]){p('M'+x+' 48V32Q'+(x+8)+' 22 '+(x+16)+' 32V48Z','#46585A','#E0CBAB');for(const y of [34,38,42,46])p('M'+(x+1)+' '+y+'h14','none','#9E927F',.6);}
  r(24,16,36,6,'#59493B');t(42,20.3,'CUSTOMS',4.5);for(const [x,y] of [[5,47],[25,49],[70,48],[80,46],[86,51]]){r(x,y,7,6,'#AC8556','#695139');p('M'+x+' '+y+'l7 6M'+(x+7)+' '+y+'l-7 6','none','#745A3F',.6);}
 }else{
  p('M14 18H73V53H14Z','#D9C3A4','#75624F');p('M73 18L91 9V43L73 53Z','#B09B7F','#75624F');p('M7 19L26 3H78L92 9L73 20Z','#6B5149','#56473F');
  for(const x of [20,38,56]){r(x,18,11,11,'#4B6060','#E4D1B0');p('M'+(x+5.5)+' 18v11M'+x+' 23.5h11','none','#E4D1B0',.5);}
  r(18,30,51,6,'#5F4936');t(43.5,34.4,'FAMILY BAKERY',4.2);p('M14 36H73L78 43H9Z','#8F5944');for(const x of [14,23,32,41,50,59,68])p('M'+x+' 36h4l-2 7h-4Z','#E6D2B0');p('M19 43H36V53H19Z M52 43H69V53H52Z','#4D6264','#DFC8A2');r(40,42,8,11,'#795C42');for(const x of [22,27,32,55,60,65])p('M'+x+' 51v-3q1.5 -4 3 0v3Z','#D6B271','#9F7B4F',.35);
 }
 for(const x of [7,46,87]){band.append(e(doc,'ellipse',{cx:x,cy:57,rx:2.2,ry:.7,fill:'#51483E',opacity:.4}),e(doc,'circle',{cx:x,cy:49,r:1.1,fill:'#C6A586'}));p('M'+(x-1.6)+' 50.5h3.2l.8 4h-4.8Z M'+(x-1)+' 54v3 M'+(x+1)+' 54v3','#454B47','#454B47',.65);}
 g.append(band);
 if(approved)for(const yy of [y,y+h])g.append(e(doc,'line',{x1:x,y1:yy,x2:x+w,y2:yy,stroke:STYLE.divider,'stroke-width':STYLE.dividerWidth,'stroke-linecap':'round'}));
}
// Housing candidates share the established broad, unframed architectural strip.
function drawHousing(doc,g,art,d){
 const x=d*(1-Math.sqrt(3)/2)/2+STYLE.artBandInsetMm,y=d*STYLE.artBandTopRatio,w=d*Math.sqrt(3)/2-2*STYLE.artBandInsetMm,h=d*STYLE.preferredArtHeightRatio;
 const band=e(doc,'g',{transform:'translate('+x+' '+y+') scale('+w/100+' '+h/60+')','data-art-band':'true','data-building-art':art});
 const p=(d,fill,stroke='none',sw=.7)=>band.append(e(doc,'path',{d,fill,stroke,'stroke-width':sw,'stroke-linejoin':'round','stroke-linecap':'round'}));
 const r=(x,y,w,h,fill,stroke='none',sw=.6)=>band.append(e(doc,'rect',{x,y,width:w,height:h,fill,stroke,'stroke-width':sw}));
 r(0,0,100,60,'#AEBEB9');p('M0 22H8V11H14V18H23V42H0Z M82 18H89V7H95V14H100V49H82Z','#A7AA96');r(0,49,100,11,'#9E927C');p('M0 55L100 51 M20 60L34 51 M82 60L69 51','none','#CEBFA6',.7);
 if(art==='luxury'){
  p('M8 11H76V53H8Z','#DECCAF','#80705C');p('M76 11L96 4V43L76 53Z','#AC977C','#80705C');p('M5 11L25 2H94L98 5L76 14Z','#6A7777','#80705C');p('M6 13H78V17H6Z M6 36H78V39H6Z','#EEE1C9','#80705C');
  for(const x of [19,40,61]){p('M'+(x-4)+' 17h15l3 3v15l-3 3h-15l-3-3v-15Z','#E8D6BA','#80705C');p('M'+(x-1)+' 20h9v12h-9Z','#496064','#80705C');p('M'+(x+3.5)+' 20v12M'+(x-1)+' 25h9','none','#E8D6BA');p('M'+(x-4)+' 34h15M'+(x-4)+' 36h15','none','#B29B7D');}
  for(const x of [14,27,54,67])p('M'+x+' 50v-7q4-6 8 0v7Z','#526468','#EEE1C9');
  p('M36 53V44Q42 35 48 44V53Z','#685343','#F0E1C5');p('M33 53H51M31 55H53','none','#DFCDB0',1.5);p('M81 22L89 18V29L81 33Z M81 38L89 34V43L81 47Z','#4B6468','#D7C8AF');
 }else if(art==='cottages'){
  for(let i=0;i<3;i++){const x=4+i*31,y=i===1?-2:3,q=e(doc,'g',{transform:'translate('+x+' '+y+')',stroke:'#7D7160','stroke-width':.7,'stroke-linejoin':'round'});
   const qp=(d,fill,stroke='#7D7160',sw=.7)=>q.append(e(doc,'path',{d,fill,stroke,'stroke-width':sw}));
   qp('M2 21H27V50H2Z',['#CBBA98','#B1C0B4','#D3B4A6'][i]);qp('M0 22L14.5 4L30 22Z',['#76584B','#657B70','#826557'][i]);qp('M7 21L14.5 12L22 21Z','#E8D6BC');qp('M12 16H17V22H12Z','#4E6565');qp('M1 24H29M1 39H29','none','#EEE0C7');qp('M4 27H12V36H4Z M17 27H25V36H17Z','#486062','#E6D3B6');qp('M8 27V36M21 27V36','none','#E6D3B6');qp('M11 40H18V50H11Z','#795B45');qp('M3 42H9V48H3Z M20 42H26V48H20Z','#4E6668','#E9D7BB');qp('M0 39H30L27 36H3Z','#D9C6AC');qp('M2 40V50M27 40V50M0 51H30','none','#F0E0C5',1);band.append(q);}
  for(const x of [4,32,63,96]){p('M'+x+' 51V40','none','#75634B',1.5);band.append(e(doc,'ellipse',{cx:x,cy:38,rx:3.5,ry:7,fill:'#708368'}));}
 }else if(art==='brick'||art==='rental'){
  const brick=art==='brick',front=brick?'#A96D55':'#BEA384',side=brick?'#8D5845':'#937D64';
  p('M9 10H72V53H9Z',front,'#755142');p('M72 10L95 3V43L72 53Z',side,'#755142');p('M7 10L30 2H94L72 12Z','#70625A','#584C45',.8);r(9,11,63,4,'#D2AB87');
  for(const yy of (brick?[18,29,40]:[18,32]))for(const xx of [14,28,42,56]){p('M'+xx+' '+(yy+8)+'v-5q4.5 -6 9 0v5Z','#42585D','#D9BA96',.9);p('M'+(xx+4.5)+' '+yy+'v8','none','#C9AD91',.5);}
  for(const yy of [27,38,49])p('M10 '+yy+'H72','none','#D0A082',.9);
  for(const yy of [20,32])for(const xx of [77,86])p('M'+xx+' '+yy+'l6 -3v8l-6 3Z','#40585A','#C19D81');
  p('M35 53V44Q40 36 45 44V53Z','#594C43','#E0BC99',.8);
 }else{
  const quarter=art==='quarter',n=quarter?4:3,step=quarter?23:30,base=quarter?4:7,bw=quarter?21:27;
  for(let i=0;i<n;i++){
   const xx=base+i*step,yy=quarter?(i%2?3:0):(i===1?-2:3),roof=quarter?['#76564A','#67766D','#846C50','#79594E'][i]:'#82705A';
   r(xx,yy+18,bw,33,quarter?['#CDB69C','#A9B6A1','#D5C2A0','#BE9B84'][i]:i===1?'#BCAD8E':'#C5AD86','#82725B',.7);
   p(quarter?'M'+(xx-1)+' '+(yy+18)+'L'+(xx+bw/2)+' '+(yy+4)+'L'+(xx+bw+1)+' '+(yy+18)+'Z':'M'+(xx-2)+' '+(yy+18)+'L'+(xx+5)+' '+(yy+10)+'H'+(xx+bw-3)+'L'+(xx+bw+2)+' '+(yy+18)+'Z',roof,'#6F5E4E',.7);
   for(const wy of (quarter?[25]:[23,34]))for(const wx of [xx+3,xx+bw/2+1]){r(wx,yy+wy,bw*.30,9,'#40595D','#E2D0AC',.8);p('M'+(wx+bw*.15)+' '+(yy+wy)+'v9','none','#E2D0AC',.5);}
   r(xx+bw*.35,yy+42,bw*.3,9,'#765A43','#D9C7A8');p('M'+xx+' '+(yy+39)+'h'+bw,'none','#E3D3B4',.9);
   if(!quarter)for(const ry of [21,29,41,47])p('M'+xx+' '+(yy+ry)+'h'+bw,'none','#8B775A',.35);
  }
 }
 for(const xx of [7,48,88]){band.append(e(doc,'ellipse',{cx:xx,cy:57,rx:2.1,ry:.7,fill:'#51483E',opacity:.4}),e(doc,'circle',{cx:xx,cy:49,r:1.1,fill:'#C9AA87'}));p('M'+(xx-1.6)+' 50.5h3.2l.8 4h-4.8Z M'+(xx-1)+' 54v3 M'+(xx+1)+' 54v3','#454B47','#454B47',.65);}
 g.append(band);
 for(const yy of [y,y+h])g.append(e(doc,'line',{x1:x,y1:yy,x2:x+w,y2:yy,stroke:STYLE.divider,'stroke-width':STYLE.dividerWidth,'stroke-linecap':'round'}));
}
function drawBuilding(doc,g,art,d,bandBottom=null,bandTop=.29){
 const large=art==='rare',band=Number.isFinite(bandBottom);
 const x=band?d*(1-Math.sqrt(3)/2)/2+STYLE.artBandInsetMm:d*(large?.18:.285),y=band?d*bandTop:d*(large?.455:.305),
       sx=band?(d*Math.sqrt(3)/2-2*STYLE.artBandInsetMm)/100:d*(large?.0064:.0043),sy=band?d*(bandBottom-bandTop)/60:d*(large?.0039:.0024);
 // Panel is part of the measured art block, not an unchecked decoration.
 const pad=STYLE.panelPadding;
 if(!band)g.append(e(doc,'rect',{x:x-pad,y:y-pad,width:100*sx+2*pad,height:60*sy+2*pad,rx:STYLE.panelRadius,fill:STYLE.panelFill,stroke:STYLE.panelStroke,'stroke-width':.18,'stroke-linejoin':'round','data-art-panel':'true'}));
 const group=e(doc,'g',{transform:'translate('+x+' '+y+') scale('+sx+' '+sy+')','data-building-art':art,...(band?{'data-art-band':'true'}:{})});
 const path=(d,fill,stroke='#615345')=>group.append(e(doc,'path',{d,fill,stroke,'stroke-width':.9,...(band?{'stroke-linejoin':'round'}:{})}));
 if(band){
  group.append(e(doc,'rect',{x:0,y:0,width:100,height:60,fill:'#B5BFBA'}));
  path('M0 9H8V3H15V12H24V44H0Z M82 15H89V6H96V10H100V45H82Z','#A69E8D','none');
  group.append(e(doc,'rect',{x:0,y:46,width:100,height:14,fill:'#9B8C74'}));
  path('M0 55L100 48 M15 60L36 49 M86 60L65 49','none','#D3C4A7');
 }else group.append(e(doc,'ellipse',{cx:50,cy:52,rx:46,ry:6,fill:'#514629',opacity:.19}));
 if(art==='woodworks'){
  const scene=e(doc,'g',{transform:'scale(.5 .6)'});group.append(scene);
  const r=(x,y,width,height,fill,stroke='none',sw=1)=>scene.append(e(doc,'rect',{x,y,width,height,fill,stroke,'stroke-width':sw,'stroke-linejoin':'round'}));
  const p=(d,fill,stroke='none',sw=1)=>scene.append(e(doc,'path',{d,fill,stroke,'stroke-width':sw,'stroke-linejoin':'round'}));
  r(0,0,200,100,'#ADBAB6');
  p('M12 48L50 19L110 48V83H12Z M110 54L146 30L188 54V83H110Z','#B09672','#766451');
  p('M8 48L50 19L114 48M106 54L146 30L192 54','none','#625C53',5);
  for(const x of [20,30,40,50,60,70,80,90,100,119,129,139,149,159,169,179])p('M'+x+' '+(x>110?56:50)+'V82','none','#806E54',.9);
  for(const x of [26,76,151])r(x,54,14,13,'#43575D','#E0C9A3');
  r(48,62,22,21,'#554C40');r(37,44,61,9,'#60513F');scene.append(e(doc,'text',{x:67.5,y:50.5,'text-anchor':'middle','font-family':STYLE.titleFont,'font-size':6,fill:TILE_INK},'WOOD WORKS'));
  for(const x of [20,28,36,128,136,144,152,160,168]){r(x,84,7,6,'#A66B35','#68513B');scene.append(e(doc,'circle',{cx:x+3.5,cy:87,r:2,fill:'#D6B181'}));}
  r(0,92,200,8,'#938975');p('M0 96H200','none','#D5C7AD',1);
 }else if(['brickworks','foundry'].includes(art)){
  const scene=e(doc,'g',{transform:'scale(.5 .6)'});group.append(scene);
  const r=(x,y,width,height,fill,stroke='none',sw=1)=>scene.append(e(doc,'rect',{x,y,width,height,fill,stroke,'stroke-width':sw,'stroke-linejoin':'round'}));
  const p=(d,fill,stroke='none',sw=1)=>scene.append(e(doc,'path',{d,fill,stroke,'stroke-width':sw,'stroke-linejoin':'round'}));
  const sign=(x,y,value)=>scene.append(e(doc,'text',{x,y,'text-anchor':'middle','font-family':STYLE.titleFont,'font-size':6,fill:TILE_INK},value));
  r(0,0,200,100,'#AEBAB7');
  if(art==='brickworks'){
   p('M24 13H34L38 75H20Z M161 5H173L177 76H157Z','#8C5748','#665349');
   p('M10 49L49 22L89 49V82H10Z M89 49L131 22L190 49V82H89Z','#AF785B','#725448');
   p('M10 49L49 22L89 49M89 49L131 22L190 49','none','#565652',5);
   for(const y of [55,64,73])p('M12 '+y+'H188','none','#D0AA87',.7);
   for(const x of [24,55,106,145])p('M'+x+' 80V62Q'+(x+10)+' 47 '+(x+20)+' 62V80Z','#465357','#D0AA87',1.5);
   r(73,49,55,9,'#60513F');sign(100.5,55.5,'BRICK WORKS');
   for(const x of [19,40,61,138,159]){r(x,85,17,5,'#B56B50','#815641',.8);r(x+3,80,14,5,'#B56B50','#815641',.8);}
  }else{
   p('M16 5H28L32 80H12Z M168 13H180L185 80H164Z','#80766C','#514C46');
   p('M7 52L39 26L71 52L103 26L135 52L167 26L194 52V85H7Z','#A09481','#635D54');
   p('M7 52L39 26L71 52L103 26L135 52L167 26L194 52','none','#505D60',5);
   for(const x of [20,48,77,107,136,165])r(x,57,15,15,'#41545B','#D6C7AB',1.5);
   r(76,47,51,8,'#5B5B54');sign(101.5,53,'IRON FOUNDRY');p('M81 85V68H120V85','#3C4749','#887B6B',2);p('M9 85H45M17 81H39M151 85H191M158 80H186','none','#606C70',3);
  }
  r(0,92,200,8,'#948A77');p('M0 96H200','none','#D5C7AD',1);
 }else if(['bureau','advertising','hotel','bank','skyscraper','press-tower'].includes(art)){
  // Approved 100×40 sketch, inside the shared 100×60 architecture band.
  const scene=e(doc,'g',{transform:'scale(1 1.5)'});group.append(scene);
  const r=(x,y,width,height,fill,stroke='none',sw=.6)=>scene.append(e(doc,'rect',{x,y,width,height,fill,stroke,'stroke-width':sw}));
  const p=(d,fill,stroke='none',sw=.6)=>scene.append(e(doc,'path',{d,fill,stroke,'stroke-width':sw,'stroke-linejoin':'round'}));
  const sign=(x,y,value,size)=>scene.append(e(doc,'text',{x,y,'text-anchor':'middle','font-family':STYLE.titleFont,'font-size':size,fill:TILE_INK},value));
  r(0,0,100,40,'#B5C0BD');p('M0 13H10V7H18V37H0Z M84 7H92V14H100V37H84Z','#8C8B83');r(0,34,100,6,'#8B8070');
  if(art==='bureau'){
   p('M10 13 L23 4 H78 L91 13Z','#48575C','#524C43');r(14,13,73,22,'#C5AE88','#736048');r(19,14,63,4,'#897256');
   for(const x of [23,36,49,62,75])r(x-3,20,6,8,'#425458','#E8D8B8',.7);
   r(42,29,16,6,'#60513C');r(33,14.6,34,3,'#544A3B');sign(50,17,'BUILDERS',2.6);
  }else if(art==='advertising'){
   r(17,6,65,29,'#B1A48E','#645A50');p('M14 6H85V9H14Z M19 2H80V6H19Z','#5D6462');
   for(const y of [12,20,28])for(const x of [24,36,48,60,72])r(x,y,6.5,5,'#47565C','#E0D3B7',.7);
   r(23,24.8,54,3.7,'#67483B');sign(50,27.6,'ADVERTISING',3);r(43,29.2,14,6.3,'#75624E');
  }else if(art==='hotel'){
   r(13,5,74,30,'#C5AE88','#736048');p('M10 5H90V9H10Z M16 1H84V5H16Z M9 22H91V24H9Z','#756451');
   for(const y of [11,17,25])for(const x of [20,30,40,50,60,70,80])p('M'+(x-3)+' '+(y+5)+'V'+(y+1)+'Q'+x+' '+(y-2)+' '+(x+3)+' '+(y+1)+'V'+(y+5)+'Z','#405960','#E8D8B8',.6);
   r(33,22,34,4,'#64503B');sign(50,25,'GRAND HOTEL',3.3);p('M39 35V29L45 26H55L61 29V35Z','#73503C','#E8D8B8',.7);
  }else if(art==='bank'){
   p('M12 12L50 2L88 12Z','#B5A68E','#6E6050',.8);r(14,12,72,22,'#CBBCA1','#736B5D');r(11,12,78,3,'#968773');
   for(const x of [21,33,67,79])r(x-2,15,4,18,'#E2D6BA','#978872');
   p('M43 32V22Q50 15 57 22V32Z','#465B60','#99866C',.9);r(35,13,30,4,'#645A50');sign(50,16,'BANK',3.5);p('M12 34H88L92 37H8Z','#AFA18B');
  }else if(art==='skyscraper'){
   r(25,4.6,50.5,31,'#C5AE88','#736048');p('M22 4.6H78.5V6.8H22Z M27.5 2.2H73V4.6H27.5Z','#827466');
   for(const y of [8.6,12.9,17.2,21.5,25.8,30.1])for(const x of [31,40,49,58,67])r(x,y,4.5,3.1,'#405960','#E8D8B8',.5);
   r(44.5,31.7,11.5,4,'#64503B');
  }else{
   r(21.5,8,57,27.7,'#B99779','#736048');r(33.5,2.5,33,6.1,'#BEAA8C');p('M31 2.5H69V4.3H31Z M19 7.7H81V9.5H19Z','#756451');
   for(const y of [11.4,16,20.6,25.2])for(const x of [27,37.5,48,58.5,69])p('M'+x+' '+(y+3.1)+'v-2.15q2.5-1.85 5 0v2.15Z','#405960','#E8D8B8',.45);
   r(25,29.5,50,3.4,'#64503B');sign(50,32,'THE DAILY PRESS',2.45);r(44,32.9,12,2.8,'#64503B');
  }
  p('M0 38H100 M17 35L12 40 M85 35L92 40','none','#C9B89A',.7);
 }else if(art==='commission'){
  path('M8 14L65 21V52L8 45Z','#D1BFA0');path('M65 21L91 8V40L65 52Z','#9E8167');path('M4 14L30 0L95 8L65 23Z','#786258');
  for(let r=0;r<2;r++)for(let c=0;c<4;c++)group.append(e(doc,'path',{transform:'translate('+(15+c*12)+' '+(22+r*12+c*1.4)+')',d:'M0 10V2Q4 -2 8 2V10Z',fill:'#405960',stroke:'#E0CFB0','stroke-width':1.1}));
 }else if(art==='pub'){
  path('M10 22L64 34V53L10 41Z','#CBB697');path('M64 34L92 20V39L64 53Z','#9F8268');path('M2 21L33 0L72 11L64 34Z','#74564F');path('M72 11L98 19L64 34Z','#987067');
  path('M23 13L34 6L41 9V19L23 15Z','#D6BD8D');path('M28 11L34 9L37 11V15L28 13Z','#4C6063');path('M16 27L29 30V42L16 39Z M39 32L52 35V47L39 44Z M68 34L79 28V45L68 50Z','#405960');path('M64 30L93 17L98 22L68 36Z','#6B3D33');
 }else if(art==='shops'){
  path('M4 17L79 26V51L4 42Z M79 26L98 15V40L79 51Z','#D4BCA0');path('M0 17L22 5L100 15L79 27Z','#78665B');
  for(let c=0;c<3;c++){const shop=e(doc,'g',{transform:'translate('+(7+c*24)+' '+(23+c*3)+')'});shop.append(e(doc,'path',{d:'M0 1L20 4V19L0 16Z',fill:'#526970'}),e(doc,'path',{d:'M-2 0L21 3L24 9L-4 5Z',fill:['#884B42','#58705A','#6F555F'][c]}),e(doc,'path',{d:'M2 6L2 16M12 7V18',stroke:'#D8C6A8','stroke-width':1.4}));group.append(shop);}
  if(band)path('M84 26L94 20V32L84 39Z','#526970','#D8C6A8');
 }else if(['rare','club','warehouse','standard-warehouse'].includes(art)){
  const storage=art.includes('warehouse'),largeWarehouse=art==='warehouse';
  path('M8 18L74 18V53L8 53Z',storage?'#B8A188':'#D1B58C');path('M74 18L96 8V43L74 53Z','#927654');
  path(storage?'M3 18L26 3H85L99 8L74 20Z':'M5 18L12 6H70L79 18Z','#6F5B49');
  if(storage){
   for(let i=0;i<(largeWarehouse?3:2);i++){const x=13+i*(largeWarehouse?20:28);path('M'+x+' 53V32Q'+(x+8)+' 24 '+(x+16)+' 32V53Z','#53605B');for(let j=0;j<3;j++)path('M'+(x+1)+' '+(36+j*5)+'h14','none','#BDA889');}
   path('M78 23L90 17V29L78 35Z','#405960');
  }else{
   for(let i=0;i<4;i++){const x=13+i*15;path('M'+x+' 13h11v13h-11Z','#53605B','#E5CDA5');path('M'+(x+5.5)+' 13v13 M'+x+' 19.5h11','none','#E5CDA5');}
   path('M11 29H71V35H11Z','#594637');path('M8 35H74L79 42H4Z','#895340');
   for(let i=0;i<7;i++)path('M'+(8+i*9)+' 35h4l-2 7h-4Z','#E5CDA5');
   path('M12 42H31V52H12Z M49 42H69V52H49Z','#405960');path('M36 40H44V53H36Z','#68513B');
   group.append(e(doc,'text',{x:41,y:33.6,'font-size':4.4,'text-anchor':'middle',fill:'#FFF4DB','font-weight':'bold'},art==='rare'?'CURIOS & GOODS':'RESTAURANT'));
  }
 }else{
  path('M5 23L71 31V51L5 43Z M71 31L97 15V36L71 51Z','#C5B39A');path('M5 23Q5 1 31 3L95 11Q73 13 71 31Z','#778786','#495C5D');
  for(let c=0;c<4;c++)group.append(e(doc,'path',{d:'M'+(9+c*16)+' '+(23+c*2)+'Q'+(10+c*16)+' '+(7+c*2)+' '+(29+c*16)+' '+(6+c*2),stroke:'#B5C5BD','stroke-width':1.8,fill:'none'}));
  for(let c=0;c<3;c++)group.append(e(doc,'path',{transform:'translate('+(10+c*20)+' '+(27+c*2.5)+')',d:'M0 14V5Q8 -3 16 5V16Z',fill:'#455B60',stroke:'#E1C9A0','stroke-width':1.5}));
 }
 g.append(group);
 if(band)for(const yy of [y,y+60*sy])g.append(e(doc,'line',{x1:x,y1:yy,x2:x+100*sx,y2:yy,stroke:STYLE.divider,'stroke-width':STYLE.dividerWidth,'stroke-linecap':'round'}));
}
// Shared anchors follow the functional row, not absolute tile coordinates.
function functionalRiskAnchors(slots,layout,d){
 const {fireX,earthquakeX,rowY,riskSize:size}=FUNCTIONAL_TILE_ANCHORS;
 if(layout.riskRow==='below-wide-art'){
  const y=wideArtWorkerRow(d),x=Math.max(d*fireX,d*(1-Math.sqrt(3)/2)/2+Math.sqrt(3)*Math.max(0,y+size/2-d*.75)+3+size/2);
  return {left:x-size/2,right:d-x-size/2,y:y-size/2,size};
 }
 if(layout.riskRow==='three-stock'){if(d>=49)return {left:d*fireX-size/2,right:d*earthquakeX-size/2,y:d*rowY-size/2,size};const y=functionalRow(d)-mixedStockLift(d)+REVIEW_DIMENSIONS.cubeCell/2+1;return {left:d*.45-size/2,right:d*.55-size/2,y,size};}
 if(layout.riskRow==='standard')return {left:d*fireX-size/2,right:d*earthquakeX-size/2,y:d*rowY-size/2,size};
 if(layout.riskRow==='below-flanks')return {left:d*.31-size/2,right:d*.69-size/2,y:d*.80-size/2,size};
 const row=layout.riskRow==='last-storage'?slots.filter(s=>s.y===Math.max(...slots.map(v=>v.y))):slots;
 const left=Math.min(...row.map(s=>s.x)),right=Math.max(...row.map(s=>s.x+s.w));
 const anchor=layout.riskRow==='worker'?row.find(s=>s.kind==='worker'):row[0];
 const gap=layout.riskRow==='worker'?2.45:1.75;
 return {left:left-gap-size,right:right+gap,y:anchor.y+anchor.h/2-size/2,size};
}
// All coordinates are millimetres in a square diameter-sized local frame.
// The parent renderer applies exactly one scale conversion, never scales
// a component to fit a smaller tile. Cells have independently fixed sizes.
export function drawReviewedTileArtwork(g,view,d,{surface,filled=false,unitsPerMm=1}={}){
 const layout=REVIEWED_TILE_LAYOUTS[view.projectId];if(!layout)return false;
 const doc=g.ownerDocument,ink=TILE_INK;
 const root=e(doc,'g',{transform:'scale('+unitsPerMm+')','data-reviewed-layout':view.projectId,'data-diameter-mm':d});
 let target=root;
 const block=(id,zone,extra={})=>{
  target=e(doc,'g',{'data-layout-block':id,'data-zone':zone,...extra});root.append(target);
 };
 const text=(x,y,value,size,anchor='middle',klass='')=>target.append(e(doc,'text',{x,y,'font-size':size,'font-family':klass==='tile-title'?STYLE.titleFont:STYLE.textFont,'font-weight':'bold','text-anchor':anchor,fill:ink,style:'fill:'+ink+';stroke:none;text-anchor:'+anchor+';font-weight:bold',class:klass},value));
 const icon=(id,x,y,size,value)=>target.append(renderTileIcon(doc,id,{x,y,size,ink,surface,value}));
 const arrow=(x,y,w)=>target.append(e(doc,'path',{d:'M'+x+' '+y+'h'+w+'m-.75 -.75l.75 .75-.75 .75',stroke:ink,'stroke-width':.3,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'}));
 const slots=reviewedTileSlots(view,d),front=view.side==='front';
 const title=!front&&layout.backTitle?layout.backTitle:layout.title;
 const dense=front&&layout.denseMaterials,compactFive=front&&layout.compactFiveMaterials&&d<50,compactFour=front&&layout.compactFourMaterials&&d<44,compactFront=compactFour||compactFive;
 const font=d*(title.length===3?.044:!front&&layout.backTitle?.063:layout.wideShop?.059:.056);
 title.forEach((line,i)=>{block('title-'+i,'title');text(d/2,d*(compactFive?.182+i*.055:title.length===3?.166+i*.053:dense?.185+i*.067:!front&&layout.backTitle?.186+i*.076:title.length===1?(compactFour?.215:layout.art==='standard-warehouse'?.255:.235):.20+i*.074),line,compactFive?d*(i===0?.045:.043):compactFour?d*.05:(layout.medicalIncome||layout.art==='foundry'||layout.housingPremium)&&i===1?d*.049:font,'middle','tile-title');});
 if(front){
  const hasLandMin=view.catalog.landMin!==null&&view.catalog.landMin!==undefined;
  const hasLandMax=view.catalog.landMax!==null&&view.catalog.landMax!==undefined;
  const hasLandRequirement=hasLandMin||hasLandMax;
  const freeLand=view.catalog.freeLandDistrict||view.catalog.freeLandDistricts?.length;
  const services=(view.catalog.accessAll??[]).filter(s=>['fire','clinic','police'].includes(s));
  if(!view.standard&&(layout.centerRequirements||hasLandRequirement||freeLand||layout.port)){
   const count=1+Number(hasLandRequirement)+Number(Boolean(freeLand))+Number(Boolean(layout.port))+Number(Boolean(layout.warehouseRequirement))+Number(Boolean(layout.westernDistricts))+services.length,step=freeLand?.36:count>=4?.18:.22,cy=d*(compactFive?.293:compactFront?.282:dense?.316:.345),first=.5-(count-1)*step/2;
   const row={'data-align-row':'construction-requirements','data-row-x':d/2,'data-row-y':cy,'data-row-step':d*step};
   const landRow={...row,'data-row-offset-y':STYLE.landRequirementOffsetMm};
   let slot=0;
   block('price','price',row);text(d*first,d*(dense?.353:.375),'$'+view.catalog.open,d*(compactFive?.07:compactFront?.075:.09));slot++;
   if(hasLandRequirement){block('land-requirement','requirement',landRow);icon('land',d*(first+slot*step-.06),cy-d*.06+STYLE.landRequirementOffsetMm,d*.12,hasLandMin?'≥'+view.catalog.landMin:'≤'+view.catalog.landMax);slot++;}
   if(freeLand){block('free-land','requirement',landRow);const x=d*(first+slot*step);icon('land',x-d*.16,cy-d*.06+STYLE.landRequirementOffsetMm,d*.12,'0$');
    const names=view.catalog.freeLandDistricts?.map(id=>({marina:'Marina',northbeach:'North Beach'})[id]||id);
    if(names?.length)names.forEach((name,i)=>text(x+d*.07,cy+(i-(names.length-1)/2)*d*.045+d*.012+STYLE.landRequirementOffsetMm,name,d*.037));
    else text(x+d*.07,cy+d*.02+STYLE.landRequirementOffsetMm,freeLand==='chinatown'?'Chinatown':freeLand,d*.038);slot++;}
   if(layout.westernDistricts){const x=d*(first+slot*step),lines=layout.districtRequirementLines??['Richmond /','Sunset'];block('west-requirement','requirement',row);lines.forEach((line,i)=>text(x,lines.length===1?cy+d*.015:cy-d*.017+i*d*.046,line,d*(lines.length===1?.049:.041)));slot++;}
   if(layout.port){block('port-requirement','requirement',row);icon('port',d*(first+slot*step-.047),cy-d*.047,d*.094);slot++;}
   if(layout.warehouseRequirement){block('warehouse-requirement','requirement',row);icon('warehouse',d*(first+slot*step-.055),cy-d*.055,d*.11);slot++;}
   for(const service of services){const id={fire:'firehouse',clinic:'medical',police:'police'}[service];block('access-'+service,'requirement',row);icon(id,d*(first+slot*step-.06),cy-d*.06,d*.12);slot++;}
  }else if(!view.standard){
   block('price','price');text(d*.5,d*(dense?.353:.375),'$'+view.catalog.open,d*.09);
  }
  // The two thin rules are measured just like other content. On compact
  // sizes any insufficient space is reported, not hidden by shrinking parts.
  const separator=(id,y)=>{block(id,'divider');target.append(e(doc,'line',{x1:d*(compactFront&&id==='divider-materials-reward'?.29:.19),y1:y,x2:d*(compactFront&&id==='divider-materials-reward'?.71:.81),y2:y,stroke:STYLE.divider,'stroke-width':STYLE.dividerWidth,'stroke-linecap':'round','data-style-divider':id}));};
  separator('divider-price-materials',d*(compactFive?.35:compactFront?.345:dense?.388:.424));
  separator('divider-materials-reward',compactFront?Math.max(...slots.map(s=>s.y+s.h+.55)):(layout.westernDistricts||layout.resort||layout.freeLandBand)?Math.max(d*.644,...slots.map(s=>s.y+s.h+.65)):d*(dense?.76:.644));
  const reward=[];
  if(view.catalog.baseIncome&&!layout.medicalIncome)reward.push({type:'income',value:view.catalog.baseIncome});
  if(view.catalog.landChange)reward.push({type:'land',value:view.catalog.landChange});
  reward.forEach((r,i)=>{
   const x=d/2+(i-(reward.length-1)/2)*d*.28;
   // Create a semantic block only when it receives visible content.
   // Inline income values are part of the icon, not a second empty block.
   if(r.type==='land'){block('reward-land','reward');icon('land',x-d*.065,d*.665,d*.13,(r.value>0?'↑':'↓')+Math.abs(r.value));}
   else if(compactFront){block('reward-income-value','reward');icon('income',d*(compactFive?.397:.40),d*(compactFive?.815:.81),d*(compactFive?.087:.09),r.value);}
   else if(layout.sideIncome){const s=slots[layout.upperMaterials],size=7;block('reward-income-value','reward');icon('income',s.x-4.5-size,s.y+s.h/2-size/2,size,r.value);}
   else if(layout.tradeProducer||layout.residential||layout.inlineIncome){block('reward-income-value','reward');icon('income',layout.firstDistrictBonus?d*.21:dense?d*.36:x-d*.065,d*(dense?.78:.665),d*(dense?.114:.13),r.value);}
   else{block('reward-income','reward');icon('income',x-d*.115,d*.665,d*.105);block('reward-income-value','reward');text(x+d*.065,d*.742,formatTileGain(r.value,'money'),d*.065);}
  });
  if(layout.firstDistrictBonus&&view.catalog.firstDistrictBonus){block('reward-first-district','reward');text(d*.55,d*.716,'Первое в районе',d*.038);text(d*.55,d*.782,'→ $'+view.catalog.firstDistrictBonus,d*.054);}
  if(layout.medicalIncome){
   block('reward-medical-income','reward');icon('income',d*.185,d*.667,d*.103,view.catalog.baseIncome);text(d*.32,d*.744,'+',d*.058);icon('income',d*.355,d*.667,d*.103,1);text(d*.515,d*.738,'если',d*.04);
   const x=d*.578,y=d*.667,s=d*.103;
   target.append(e(doc,'path',{d:'M'+(x+s*.36)+' '+(y+s*.11)+'h'+s*.28+'l'+s*.27+' '+s*.155+'v'+s*.47+'l-'+s*.41+' '+s*.235+'l-'+s*.41+' -'+s*.235+'v-'+s*.47+'Z',fill:ink}));
   target.append(renderTileIcon(doc,'medical',{x:x+s*.22,y:y+s*.25,size:s*.56,ink:BUILDING_TYPE_COLORS['Общественное'],surface:ink,label:'Готовая клиника или амбулатория'}));icon('neighbor',d*.716,d*.667,d*.103);
  }
  const rule=view.catalog.completionIncomeByCategory;
  if(rule){
   block('reward-income-formula','reward');
   if(Number.isFinite(rule.cap)){icon('income-cap',d*.25,d*.655,d*.13,'≤'+rule.cap);text(d*.414,d*.743,'=',d*.065);text(d*.477,d*.743,'×',d*.06);}
   else{icon('income',d*.17,d*.655,d*.13,'1');text(d*.338,d*.743,'×',d*.06);if(rule.includeSelf===false)text(d*.452,d*.738,'другие',d*.042);}
   target.append(renderTileIcon(doc,'completion',{x:d*.52,y:d*.655,size:d*.115,ink:BUILDING_TYPE_COLORS[rule.category],surface:ink,label:'Завершённое здание: '+rule.category}));
   target.append(e(doc,'path',{d:'M'+d*.5614+' '+d*.66765+'h'+d*.0322+'l'+d*.03105+' '+d*.017825+'v'+d*.05405+'l-'+d*.04715+' '+d*.027025+'l-'+d*.04715+' -'+d*.027025+'v-'+d*.05405+'Z',fill:'none',stroke:ink,'stroke-width':.18,'stroke-linejoin':'round'}));
   if(rule.radius===1)icon('neighbor',d*.66,d*.655,d*.115);
  }
  // One shared bottom VP anchor: never compete with wide completion formulas.
  if(view.catalog.baseVP){block('reward-vp','reward');text(d*(compactFive?.56:compactFour?.565:dense&&!layout.sideIncome?.575:.5),d*(compactFive?.872:compactFour?.878:.865),view.catalog.baseVP===1?'VP':view.catalog.baseVP+' VP',d*(compactFive?.052:compactFour?.056:dense?.06:.075));}
 }else{
  block('illustration','art');if(layout.residential)drawHousing(doc,target,layout.art,d);else if(layout.tradeProducer||layout.transit||layout.publicSupply||layout.resort)drawProducer(doc,target,layout.art,d);else if(layout.wideShop)drawWideShop(doc,target,layout.art,d);else if(layout.artBand)drawArtBand(doc,target,d);else drawBuilding(doc,target,layout.art,d,view.catalog.materialPricing==='public'&&layout.materialProducer&&layout.stockCapacity===2?layout.functionalArtBottom-Math.max(0,41-d)*.5/d:layout.functionalArtBottom,layout.functionalArtTop);
  // Completion Income belongs exclusively to the construction face. Unique
  // ongoing effects and action payments remain on the completed face.
  if(layout.riskRow){
   const a=functionalRiskAnchors(slots,layout,d);
   if(view.catalog.fire){block('fire-risk','risk');icon('fire',a.left,a.y,a.size,view.catalog.fire===1?'':String(view.catalog.fire));}
   if(view.catalog.earthquake>0){block('earthquake-risk','risk');for(let i=0;i<view.catalog.earthquake;i++)icon('earthquake',a.right-(view.catalog.earthquake-1-i)*(a.size+.25),a.y,a.size);}
   else if(view.catalog.earthquake<0){block('earthquake-risk','risk');icon('earthquake',a.right,a.y,a.size);text(a.right+a.size/2,a.y+a.size+.9,String(view.catalog.earthquake),1.6);}
  }else if(view.catalog.fire&&layout.residential){block('fire-risk','risk');icon('fire',d*(view.catalog.earthquake?.37:.45),d*.766,d*.10,view.catalog.fire===1?'':String(view.catalog.fire));}
  else if(view.catalog.fire){block('fire-risk','risk');icon('fire',d*(layout.tradeProducer?(layout.bakery?.682:view.catalog.earthquake?.40:.455):layout.lowerRisk?.682:layout.artBand?.658:.75),d*(layout.tradeProducer?(layout.bakery?.712:.824):layout.lowerRisk?.735:layout.artBand?.182:.31),d*(layout.tradeProducer?.09:layout.lowerRisk?.08192:layout.artBand?.1024:.13),view.catalog.fire===1?'':String(view.catalog.fire));}
  if(!layout.riskRow&&view.catalog.earthquake>0){block('earthquake-risk','risk');const size=d*.09;for(let i=0;i<view.catalog.earthquake;i++){const x=layout.residential?d*(view.catalog.fire?.53:.5)+(i-(view.catalog.earthquake-1)/2)*(size+d*.025)-size/2:d*(layout.tradeProducer?.51:.72)-(view.catalog.earthquake-1-i)*(size+d*.015);icon('earthquake',x,d*(layout.residential?.766:layout.tradeProducer?.824:.69),size);}}else if(!layout.riskRow&&view.catalog.earthquake<0){block('earthquake-risk','risk');icon('earthquake',d*.72,d*.69,d*.09);text(d*.69,d*.75,String(view.catalog.earthquake),d*.045);}
  if(layout.materialProducer&&view.catalog.materialPricing!=='public'){
   const y=d*.62+.65,x=d/2;
   if(layout.stockCapacity===2){
    block('owner-price','passive');text(x,y+2.9,'Owner',2.4);text(x,y+6.8,'$'+layout.ownerPrice,3.5);
    block('owner-bundle','passive');target.append(e(doc,'path',{d:'M'+(x-9)+' '+(y+9)+'v1h18v-1 M'+x+' '+(y+10)+'v-1',fill:'none',stroke:ink,'stroke-width':.25,'stroke-linejoin':'round','stroke-linecap':'round'}));
   }else{block('owner-price','passive');text(x,d*.62+13,'Owner $'+layout.ownerPrice,2.65);}
  }
  if(layout.publicSupply&&view.catalog.supply){
   const supply=view.catalog.supply;
   const row={'data-align-row':'public-supply','data-row-x':d*.54,'data-row-y':d*.705,'data-row-gap':d*.024};
   if(supply.unlimited){block('supply-unlimited','passive',row);text(0,0,'∞',d*.084,'start');}
   block('supply-resource','passive',row);icon(materialIconId(supply.resource),0,0,d*.12);
   block('supply-equals','passive',row);text(0,0,'=',d*.067,'start');
   block('supply-price','passive',row);text(0,0,'$'+supply.unitPrice,d*.076,'start');
  }
  if(layout.transit){
   block('transit-delivery','passive');icon('district-transit-area',d*.30,d*.635,d*.12);
   block('transit-equals','passive');text(d*.49,d*.725,'=',d*.067);
   block('transit-price','passive');text(d*.625,d*.725,'$0',d*.077);
  }
  if(layout.housingPremium){
   block('housing-completion','passive');
   const x=d*.24,y=d*.674,s=d*.136;
   target.append(renderTileIcon(doc,'completion',{x,y,size:s,ink:BUILDING_TYPE_COLORS['Жилое'],surface:ink,label:'Завершённое Жилое здание'}));
   target.append(e(doc,'path',{d:'M'+(x+s*.36)+' '+(y+s*.11)+'h'+s*.28+'l'+s*.27+' '+s*.155+'v'+s*.47+'l-'+s*.41+' '+s*.235+'l-'+s*.41+' -'+s*.235+'v-'+s*.47+'Z',fill:'none',stroke:ink,'stroke-width':.18,'stroke-linejoin':'round'}));
   block('housing-radius','passive');icon('neighbor',d*.39,d*.674,d*.136);
   block('housing-arrow','passive');text(d*.57,d*.77,'→',d*.062);
   block('housing-premium','passive');text(d*.70,d*.772,'+$2',d*.072);
  }
  if(layout.pressChoice){
   // G4.2: shared trigger right, upper paid influence, lower free cash.
   block('press-newspaper','passive');icon('newspaper',d*.756,d*.64,d*.114);
   block('press-influence-choice','passive');text(d*.396,d*.736,'−$2',d*.065);text(d*.516,d*.734,'→',d*.052);text(d*.58,d*.734,'+',d*.05);icon('influence',d*.608,d*.668,d*.074);
   block('press-choice-divider','passive');text(d*.5,d*.79,'или',d*.037);target.append(e(doc,'path',{d:'M'+d*.32+' '+d*.776+'H'+d*.44+' M'+d*.56+' '+d*.776+'H'+d*.68,stroke:STYLE.divider,'stroke-width':.18,fill:'none'}));
   block('press-cash-choice','passive');text(d*.5,d*.87,'+$2',d*.07);
  }
  if(layout.bakery){
   const row={'data-align-row':'bakery','data-row-x':d/2,'data-row-y':d*.60,'data-row-gap':d*.016};
   block('bakery-quick','quick',row);icon('quick',0,0,d*.078);
   block('bakery-cost','quick',row);text(0,0,'−',d*.05,'start');
   block('bakery-wood','quick',row);icon('lumber',0,0,d*.078);
   block('bakery-arrow','quick',row);text(0,0,'→',d*.056,'start');
   block('bakery-reward','quick',row);text(0,0,'$7 / +VP',d*.05,'start');
   block('bakery-year','quick',row);icon('year',0,0,d*.078);
  }
  if(view.catalog.acceptsContraband){block('contraband-receive','passive');icon('contraband-receive',d*.43,d*(layout.wideShop?.66:.755),d*.14);}
  if(layout.action&&!layout.action.endsWith('-in-slot')){
   const worker=slots.find(x=>x.kind==='worker'),left=worker.x-1.2,right=worker.x+worker.w+1.2,top=d*.48,bottom=worker.y+worker.h+1;
   block('action-frame','action',{'data-frame-for':'main'});target.append(e(doc,'rect',{x:left,y:top,width:right-left,height:bottom-top,rx:1,stroke:ink,'stroke-width':.35,'stroke-linejoin':'round',fill:ink,'fill-opacity':.06,'data-action-frame':layout.action}));
   const cx=worker.x+worker.w/2,y=top+3.65;
   if(layout.action==='commission'){
    block('action-cost','action',{'data-action-group':'main'});icon('project',cx-6.5,y-2.8,3.5);block('action-arrow','action',{'data-action-group':'main'});arrow(cx-2.1,y-1,3.5);block('action-result','action',{'data-action-group':'main'});text(cx+4.7,y,'$4',2.8);
   }else{
    // Explicit upper limit; zero is the material price, not transport.
    block('action-cost','action',{'data-action-group':'main'});text(cx-6.1,y,'$1',2.15);block('action-arrow','action',{'data-action-group':'main'});arrow(cx-4.0,y-.9,1.9);
    block('action-limit','action',{'data-action-group':'main'});text(cx-.35,y,'≤2',2.05);
    block('action-material','action',{'data-action-group':'main'});icon('material',cx+1.35,y-2.7,2.8);
    block('action-result','action',{'data-action-group':'main'});text(cx+6.05,y,'$0',2.15);
   }
  }
  if(layout.passive==='new-type'){
   const row={'data-align-row':'new-type','data-row-x':d/2,'data-row-y':d*.58,'data-row-gap':d*.021};
   block('passive-condition','passive',row);target.setAttribute('transform','translate('+d*.16+' '+d*.594+')');text(0,0,'Новый тип',d*.043,'start');
   block('passive-completion','passive',row);target.setAttribute('transform','translate('+d*.40+' '+d*.542+')');icon('completion',0,0,d*.08);
   block('passive-location','passive',row);target.setAttribute('transform','translate('+d*.498+' '+d*.594+')');text(0,0,'в районе',d*.043,'start');
   block('passive-result','passive',row);target.setAttribute('transform','translate('+d*.71+' '+d*.598+')');text(0,0,'+3$',d*.061,'start');
  }
 }
 const delivered=[...view.delivered];
 slots.forEach((s,i)=>{
  const worker=s.kind==='worker',stock=s.kind==='stock',goods=s.kind==='goods'||stock,storage=s.kind==='storage',color=worker||storage?ink:RESOURCE_COLORS[s.resource];
  block('component-'+i,worker?'action':goods||storage?'storage':'materials',worker?{'data-action-group':'main'}:{});
  const used=filled||(!worker&&!goods&&delivered.includes(s.resource));
  if(!worker&&!goods&&delivered.includes(s.resource))delivered.splice(delivered.indexOf(s.resource),1);
  const neutral=!worker&&!goods;
  target.append(e(doc,'rect',{x:s.x+.175,y:s.y+.175,width:s.w-.35,height:s.h-.35,rx:.45,stroke:neutral?STYLE.cellEdge:stock&&!layout.bakery?ink:color,'stroke-width':.35,'stroke-linejoin':'round','stroke-dasharray':worker?'1.5 .9':'none',fill:neutral?(storage?STYLE.storageFill:STYLE.materialFill):goods?color:'none','fill-opacity':goods?.12:1,'data-component-slot':s.kind,'data-slot-index':i,'data-width-mm':s.w,'data-height-mm':s.h,...(s.resource?{'data-resource':s.resource}:{})}));
  if(stock){const size=layout.bakery?3.8:Math.min(4.5,s.w-2);if(layout.bakery)icon('lumber',s.x+(s.w-size)/2,s.y+(s.h-size)/2,size);else target.append(renderTileIcon(doc,'production',{x:s.x+(s.w-size)/2,y:s.y+(s.h-size)/2,size,ink,surface,resource:s.resource}));}
  if(neutral){const inset=STYLE.cellInsetMm;target.append(e(doc,'rect',{x:s.x+inset,y:s.y+inset,width:s.w-2*inset,height:s.h-2*inset,rx:.28,fill:'none',stroke:STYLE.cellInset,'stroke-width':.18,'stroke-linejoin':'round','data-cell-inset':'true'}));}
  if(worker){
   if(layout.action==='bank-in-slot'){
    const formula=e(doc,'g',{'data-worker-formula':'bank'});
    formula.append(e(doc,'text',{x:s.x+3.9,y:s.y+5.5,'font-size':2.9,'font-family':STYLE.textFont,'font-weight':'bold','text-anchor':'middle',fill:ink,style:'fill:'+ink+';stroke:none;text-anchor:middle;font-weight:bold'},'+$5'),renderTileIcon(doc,'income',{x:s.x+7.5,y:s.y+1.9,size:5.12,ink,surface,value:'−1'}));
    target.append(formula);if(used)target.append(e(doc,'rect',{x:s.x,y:s.y,width:s.w,height:s.h,rx:.5,fill:'#DF5B42','data-placed':'worker'}));
   }else if(layout.action==='land-contract-in-slot'||layout.action==='advertising-in-slot'){
    const formula=e(doc,'g',{'data-worker-formula':layout.action==='land-contract-in-slot'?'land-contract':'advertising'}),label=(x,y,v,size)=>e(doc,'text',{x:s.x+x,y:s.y+y,'font-size':size,'font-family':STYLE.textFont,'font-weight':'bold','text-anchor':'middle',fill:ink,style:'fill:'+ink+';stroke:none;text-anchor:middle;font-weight:bold'},v);
    if(layout.action==='land-contract-in-slot')formula.append(label(7,2.7,view.catalog.bureauFreeLand?'На выбор':'След. участок',1.65),renderTileIcon(doc,'land',{x:s.x+4,y:s.y+2.9,size:6,ink,surface,value:view.catalog.bureauFreeLand?'$0':'−$2'}));
    else formula.append(label(3.1,5.3,'$2',2.4),e(doc,'path',{d:'M'+(s.x+5.3)+' '+(s.y+4.5)+'h2.4m-.75-.75l.75.75-.75.75',stroke:ink,'stroke-width':.3,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'}),renderTileIcon(doc,'income',{x:s.x+8,y:s.y+2.1,size:4.8,ink,surface,value:'+2'}));
    target.append(formula);if(used)target.append(e(doc,'rect',{x:s.x,y:s.y,width:s.w,height:s.h,rx:.5,fill:'#DF5B42','data-placed':'worker'}));
   }else if(layout.action==='commission-in-slot'){
    const formula=e(doc,'g',{'data-worker-formula':'commission'}),cx=s.x+s.w/2,cy=s.y+s.h/2;
    formula.append(renderTileIcon(doc,'project',{x:cx-5.4,y:cy-1.75,size:3.5,ink,surface}),e(doc,'path',{d:'M'+(cx-1.1)+' '+cy+'h3m-.75 -.75l.75 .75-.75 .75',stroke:ink,'stroke-width':.3,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'}),e(doc,'text',{x:cx+4.3,y:cy+.9,'font-size':2.8,'font-family':STYLE.textFont,'font-weight':'bold','text-anchor':'middle',fill:ink,style:'fill:'+ink+';stroke:none;text-anchor:middle;font-weight:bold'},'$4'));
    target.append(formula);
    if(used)target.append(e(doc,'rect',{x:s.x,y:s.y,width:s.w,height:s.h,rx:.5,fill:'#DF5B42','data-placed':'worker'}));
   }else if(layout.action==='procurement-in-slot'){
    const formula=e(doc,'g',{'data-worker-formula':'procurement'});
    const label=(x,y,v,size)=>e(doc,'text',{x:s.x+x,y:s.y+y,'font-size':size,'font-family':STYLE.textFont,'font-weight':'bold','text-anchor':'middle',fill:ink,style:'fill:'+ink+';stroke:none;text-anchor:middle;font-weight:bold'},v);
    formula.append(label(5,3.5,'$1',2.5),e(doc,'path',{d:'M'+(s.x+7.5)+' '+(s.y+2.6)+'h3m-.75 -.75l.75 .75-.75 .75',stroke:ink,'stroke-width':.3,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'}),label(3.4,7.25,'до 2',2.3),renderTileIcon(doc,'material',{x:s.x+6.2,y:s.y+4.8,size:3.2,ink,surface}),label(11.55,7.25,'$0',2.3));
    target.append(formula);
    if(used)target.append(e(doc,'rect',{x:s.x,y:s.y,width:s.w,height:s.h,rx:.5,fill:'#DF5B42','data-placed':'worker'}));
   }else if(layout.action==='influence-in-slot'){
    const cx=s.x+s.w/2,cy=s.y+s.h/2;
    const formula=e(doc,'g',{'data-worker-formula':'influence'});formula.append(e(doc,'text',{x:cx-4.7,y:cy+.8,'font-size':2.2,'text-anchor':'middle',fill:ink,'font-weight':'bold'},'$1'),e(doc,'path',{d:'M'+(cx-2.1)+' '+cy+'h3m-.8 -.8l.8 .8-.8 .8',fill:'none',stroke:ink,'stroke-width':.3,'stroke-linejoin':'round'}),e(doc,'text',{x:cx+2.1,y:cy+.8,'font-size':2.3,'text-anchor':'middle',fill:ink},'+'),renderTileIcon(doc,'influence',{x:cx+3.3,y:cy-1.6,size:3.2,ink,surface}));target.append(formula);
    if(used)target.append(e(doc,'rect',{x:s.x,y:s.y,width:s.w,height:s.h,rx:.5,fill:'#DF5B42','data-placed':'worker'}));
   }else if(used)target.append(e(doc,'rect',{x:s.x,y:s.y,width:s.w,height:s.h,rx:.5,fill:'#DF5B42','data-placed':'worker'}));
   else{target.append(e(doc,'circle',{cx:s.x+s.w/2,cy:s.y+3,r:1.1,fill:ink,opacity:.55}));target.append(e(doc,'path',{d:'M'+(s.x+s.w/2-1.3)+' '+(s.y+4.5)+'h2.6l1 2.5h-4.6Z',fill:ink,opacity:.55}));}
  }else if(used){
   target.append(e(doc,'rect',{x:s.x+(s.w-REVIEW_DIMENSIONS.cube)/2+.125,y:s.y+(s.h-REVIEW_DIMENSIONS.cube)/2+.125,width:REVIEW_DIMENSIONS.cube-.25,height:REVIEW_DIMENSIONS.cube-.25,rx:.3,fill:storage?RESOURCE_COLORS[['Lumber','Masonry','Steel'][i%3]]:color,stroke:'#20282C','stroke-width':.25,'stroke-linejoin':'round','data-placed':'cube'}));
  }else if(!goods&&!storage)icon(materialIconId(s.resource),s.x+(s.w-6)/2,s.y+(s.h-6)/2,6);
 });
 g.append(root);return true;
}
