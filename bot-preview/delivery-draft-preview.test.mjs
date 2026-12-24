import test from 'node:test';
import assert from 'node:assert/strict';
import {projectedDeliveryTarget} from './delivery-draft-preview.mjs';
test('planned construction is displayed but still under construction, with no mutation',()=>{
 const state={round:1};const c={id:'a',status:'under-construction',materialsDelivered:['Lumber']};
 const v=projectedDeliveryTarget(state,c,[{id:'a',kind:'construction',materials:['Lumber','Masonry']}]);
 assert.deepEqual(v.construction.materialsDelivered,['Lumber','Lumber','Masonry']);
 assert.equal(v.construction.status,'under-construction');assert.deepEqual(c.materialsDelivered,['Lumber']);
});
test('planned warehouse, bakery fuel and pink goods use copies of inventories',()=>{
 const state={round:2};
 const wh={id:'w',status:'complete',warehouseInventory:['Masonry']};
 const baker={id:'b',status:'complete',bakeryInventory:[]};
 const pub={id:'p',projectId:'pub',status:'complete',goodsIntakeRound:2,goodsIntakeCount:1};
 assert.deepEqual(projectedDeliveryTarget(state,wh,[{id:'w',kind:'warehouse',materials:['Steel']}]).construction.warehouseInventory,['Masonry','Steel']);
 assert.deepEqual(projectedDeliveryTarget(state,baker,[{id:'b',kind:'bakery',materials:['Lumber']}]).construction.bakeryInventory,['Lumber']);
 assert.equal(projectedDeliveryTarget(state,pub,[{id:'p',kind:'goods-sale',materials:['Beer']}]).construction.goodsIntakeCount,2);
 assert.deepEqual(wh.warehouseInventory,['Masonry']);assert.deepEqual(baker.bakeryInventory,[]);assert.equal(pub.goodsIntakeCount,1);
});
test('new warehouse storage and contraband are visual only extra markers',()=>{
 const c={id:'w',status:'under-construction',materialsDelivered:[]};
 const v=projectedDeliveryTarget({round:1},c,[{id:'w',kind:'warehouse',materials:['Steel']}]);
 assert.deepEqual(v.extra,['Steel']);assert.equal(v.count,1);assert.equal(c.warehouseInventory,undefined);
 const shop={id:'s',status:'complete'};
 assert.deepEqual(projectedDeliveryTarget({round:1},shop,[{id:'s',kind:'contraband-sale',materials:['Contraband']}]).extra,['Contraband']);
});
