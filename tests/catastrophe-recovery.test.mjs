import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../catastrophe-core.js';
import {createInitialState,projectById} from '../game-core.js';
test('legacy recovery scorer uses own actual warehouse and brewing stock, never the displayed construction recipe',()=>{
 const game=createInitialState({rng:()=>.5});game.players.forEach(p=>p.prestige=5);
 const site=(id,projectId,districtId,extras)=>({id,projectId,playerId:0,districtId,status:'complete',materialsDelivered:[...projectById(projectId).materials],...extras});
 game.constructions=[site('W','warehouse','soma',{warehouseInventory:['Steel','Lumber','Contraband']}),site('B','brewery','soma',{beerStock:2}),site('T','luxury','mission',{propertyTitleRegistered:true})];
 const v=Object.fromEntries(C.DISTRICT_IDS.map(id=>[id,{z:0,p:0}]));v.mission.z=3;
 const sim=C.run(C.begin(v,{ignition:4,spread:1})),before=JSON.stringify(game),p=C.recoveryResults(game,sim);
 assert.equal(JSON.stringify(game),before);assert.deepEqual([p.players[0].buildingVp,p.players[0].stockVp,p.players[0].deedVp],[2,4,1]);
 assert.equal(C.awardRecoveryVp(game,sim).prestige,7);assert.equal(game.players[0].prestige,12);assert.equal(C.awardRegisteredPropertyTitleVp(game,sim).prestige,0);assert.equal(C.awardRecoveryVp(game,sim).prestige,0);
});
