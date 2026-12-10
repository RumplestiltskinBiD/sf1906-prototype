import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../game-core.js';
import {gameTileView,renderGameTile,tileLayoutKind,tileDetailText,NOMINAL_TILE_MM} from '../physical-playtest-tile-adapter.js';
import {reviewedLivePieces,provisionalComponentSlots} from '../physical-tile-playtest-artwork.js';
import {REVIEWED_TILE_LAYOUTS} from '../physical-tile-layouts.js';
import {DIGITAL_TILE_DIAMETER} from '../physical-playtest-map.js';

function docStub(){const doc={createElementNS(ns,tag){return {tag,attrs:{},children:[],ownerDocument:doc,textContent:'',setAttribute(k,v){this.attrs[k]=String(v)},append(...nodes){this.children.push(...nodes)}}}};return doc;}
const flat=n=>[n,...n.children.flatMap(flat)];
function game(){return G.createInitialState({rng:()=>.1,boundedDistrictRisks:true});}
function construction(projectId,{id='C1',status='complete',owner=0,plotSlot=1,districtId='civic',...facts}={}){
 const p=G.projectById(projectId);
 return {id,projectId,playerId:owner,plotSlot,districtId,status,startedRound:1,completedRound:status==='complete'?1:null,
  materialsDelivered:status==='complete'?[...p.materials]:p.materials.slice(0,2),warehouseInventory:[],...facts};
}
test('all 47 real project types, both faces, use shared nominal rendering without altering state or catalog',()=>{
 const catalog=[...G.PROJECTS,...G.STANDARD_PROJECTS],doc=docStub(),kinds={reviewed:0,provisional:0};
 assert.equal(catalog.length,47);assert.equal(new Set(catalog.map(p=>p.id)).size,47);
 for(const p of catalog){
  const kind=tileLayoutKind(p.id);kinds[kind]++;
  for(const status of ['under-construction','complete']){
   const s=game(),c=construction(p.id,{status,owner:2});s.constructions=[c];
   const before=JSON.stringify(s),catalogBefore=JSON.stringify(p);
   const v=gameTileView(s,c),node=renderGameTile(doc,v),nodes=flat(node);
   assert.equal(v.owner,2,p.id);assert.equal(v.name,p.name);
   assert.equal(v.side,status==='complete'?'back':'front');
   assert.deepEqual(v.categories,p.types);assert.deepEqual(v.required,p.materials);
   assert.equal(v.catalog.baseVP,p.prestige);assert.equal(v.catalog.baseIncome,p.income);
   assert.equal(v.catalog.landChange,G.LAND_VALUE_COMPLETION_CHANGE[p.id]??0);
   assert.equal(node.attrs['data-game-tile-layout'],kind);
   assert.equal(node.attrs.transform,'scale('+(DIGITAL_TILE_DIAMETER/NOMINAL_TILE_MM)+') translate(-25 -25)');
   assert.ok(nodes.some(n=>n.attrs['data-tile-renderer']==='shared'));
   assert.ok(nodes.some(n=>n.attrs['data-face']===v.side&&n.attrs['data-notch-owner']==='2'));
   assert.ok(nodes.some(n=>n.attrs[kind==='reviewed'?'data-reviewed-layout':'data-provisional-layout']===p.id&&n.attrs['data-diameter-mm']==='50'));
   if(kind==='provisional')assert.ok(!nodes.some(n=>n.attrs['data-building-art']||n.attrs['data-art-band']),p.id);
   if(status==='under-construction'){
    const cells=nodes.filter(n=>n.attrs['data-component-slot']==='material');
    assert.deepEqual(cells.map(n=>n.attrs['data-resource']),p.materials,p.id);
    assert.equal(nodes.filter(n=>kind==='reviewed'?n.attrs['data-placed']==='cube':n.attrs['data-live-piece']==='cube').length,c.materialsDelivered.length,p.id);
   }
   assert.equal(JSON.stringify(s),before,p.id);assert.equal(JSON.stringify(p),catalogBefore,p.id);
  }
 }
 assert.deepEqual(kinds,{reviewed:27,provisional:20});
 assert.equal(Object.keys(REVIEWED_TILE_LAYOUTS).length,27);
});
test('real warehouse stock, bread and production are distinct from empty cells and read-only',()=>{
 const s=game(),doc=docStub();
 for(const [id,extra,stock,capacity] of [
  ['warehouse',{warehouseInventory:['Masonry','Steel','Lumber']},['Masonry','Steel','Lumber'],5],
  ['std_warehouse',{warehouseInventory:['Steel']},['Steel'],3],
  ['brickworks',{industrialInventory:['Masonry','Masonry']},['Masonry','Masonry'],2],
  ['foundry',{industrialInventory:['Steel']},['Steel'],1],
  ['bakery',{bakeryInventory:['Lumber']},['Lumber'],1],
  ['brewery',{beerStock:1},['Beer'],2],
  ['customs_warehouse',{contrabandStock:1},['Contraband'],2],
  ['steam_bakery',{breadStock:3,breadProductionQuantity:4},['Bread','Bread','Bread'],4]
 ]){
  const c=construction(id,extra);s.constructions=[c];
  const before=JSON.stringify(s),v=gameTileView(s,c);
  assert.deepEqual(v.live.stock,stock,id);assert.equal(v.live.capacity,capacity,id);
  const nodes=flat(renderGameTile(doc,v));
  assert.deepEqual(nodes.filter(n=>n.attrs['data-live-resource']).map(n=>n.attrs['data-live-resource']),stock,id);
  assert.equal(JSON.stringify(s),before);
 }
});
test('night shift preserves original printed cells and exposes all real stock in the view',()=>{
 const s=game(),c=construction('brickworks',{industrialInventory:Array(4).fill('Masonry')});
 s.constructions=[c,construction('workers_complex',{id:'C2',plotSlot:2,linkedIndustryId:c.id})];
 const v=gameTileView(s,c);assert.equal(v.live.capacity,4);assert.equal(v.live.stock.length,4);
 assert.equal(reviewedLivePieces(v,50).length,2);
 const nodes=flat(renderGameTile(docStub(),v));
 assert.ok(nodes.some(n=>n.attrs['data-live-overflow']==='true'));
 assert.ok(nodes.some(n=>n.textContent==='4/4'));assert.match(tileDetailText(v),/4\/4/);
});
test('action markers show the actual visiting player; goods use is not inferred as a worker or Beer type',()=>{
 const s=game(),c=construction('club',{owner:2,goodsIntakeRound:s.round,goodsIntakeCount:1});
 s.constructions=[c];s.actionSpaceOccupancy[c.id]=0;
 const v=gameTileView(s,c);assert.equal(v.owner,2);assert.equal(v.live.occupantId,0);assert.equal(v.live.goodsUsed,1);
 const n=flat(renderGameTile(docStub(),v));
 assert.equal(n.filter(x=>x.attrs['data-live-piece']==='action-marker').length,1);
 assert.equal(n.find(x=>x.attrs['data-action-occupant']!=null).attrs['data-action-occupant'],'0');
 assert.equal(n.filter(x=>x.attrs['data-live-piece']==='goods').length,1);
 assert.ok(!n.some(x=>x.attrs['data-live-resource']==='Beer'));
 s.round++;s.actionSpaceOccupancy={};
 const next=gameTileView(s,c);assert.equal(next.live.goodsUsed,0);assert.equal(next.live.occupantId,null);
 assert.equal(reviewedLivePieces(next,50).length,0);
});
test('temporary faces use main-action cells only for real occupancy handlers, not passive or deferred abilities',()=>{
 const s=game();
 for(const [id,hasAction] of [['polytechnic_campus',true],['hall_of_justice',true],['firehouse',true],['insurance',false],['steam_bakery',false],['wagonboarding',false],['fireworkshop',false],['orphanage',false],['workers_complex',false],['std_fire',false]]){
  const c=construction(id);s.constructions=[c];
  const v=gameTileView(s,c);assert.equal(v.live.hasAction,hasAction,id);
  assert.equal(provisionalComponentSlots(v).filter(x=>x.kind==='worker').length,hasAction?1:0,id);
 }
});
test('legacy laboratory contract is unchanged and clip IDs are unique between map and inspection',()=>{
 const s=game(),c=construction('bank');s.constructions=[c];const v=gameTileView(s,c),doc=docStub();
 const a=renderGameTile(doc,v,{namespace:'map'}),b=renderGameTile(doc,v,{namespace:'inspect',diameter:50});
 const ids=n=>flat(n).filter(x=>x.attrs.id).map(x=>x.attrs.id);
 assert.ok(ids(a).length>0);assert.ok(ids(a).every(x=>!ids(b).includes(x)));
 assert.throws(()=>gameTileView(s,{...c,plotSlot:99}),/Missing assigned/);
 assert.throws(()=>gameTileView(s,{...c,projectId:'unknown'}),/Unknown\/live/);
});
