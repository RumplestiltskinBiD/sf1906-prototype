import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PARTNERSHIP_CARDS as root} from '../partnership-cards.js';
import {PARTNERSHIP_CARDS as office} from '../office-preview/partnership-cards.js';
import {ROUTES} from '../physical-partnership-lab.mjs';
import {tileIcon} from '../physical-tile-icons.js';
test('all thirteen partnership drafts match across registries and use approved route icons',()=>{
 assert.deepEqual(root,office);
 assert.deepEqual(root.filter(c=>c.route==='ferry').map(c=>c.id),['T01','T02','T04','T07','T08','T11']);
 assert.deepEqual(root.filter(c=>c.route==='rail').map(c=>c.id),['T03','T05','T06','T09','T10','T12','T13']);
 assert.match(root.find(c=>c.id==='T04').name,/Oakland Gas Light & Heat/);
 for(const c of root){assert.ok(c.oneOff.text);assert.ok(c.permanent.text);assert.equal(tileIcon(ROUTES[c.route].icon).designStatus,'approved');}
});

test('annual partner text is concise while the once-per-year limit stays explicit',()=>{
 for(const c of root.filter(c=>c.permanent.effect.frequency==='once-per-game-year'))assert.match(c.permanent.text,/(?:^|\. )Раз в год /u);
});

test('T02 separates one-off Marina delivery from permanent export pier',()=>{
 const t=root.find(c=>c.id==='T02');assert.equal(t.exportPoint.districtId,'marina');assert.equal(t.exportPoint.tokenPlacedOnPermanentAgreement,true);assert.equal(t.exportPoint.tokenPersistsAfterReplacement,true);assert.equal(t.exportPoint.oneOffRequiresToken,false);assert.equal(t.exportPoint.tokenGrantsExportRights,false);assert.equal(t.oneOff.effect.moneyPerSteel,8);assert.equal(t.permanent.effect.moneyPerSteel,7);assert.equal(t.oneOff.effect.maxSteel,2);assert.equal(t.permanent.effect.maxSteel,2);
});

test('T01 supplies free public maritime port slots; money requires all three units',()=>{
 const t=root.find(c=>c.id==='T01');for(const mode of [t.oneOff,t.permanent]){assert.equal(mode.effect.destination,'any-city-port-node');assert.equal(mode.effect.maxUnits,3);assert.equal(mode.effect.rewardRequiresUnits,3);assert.equal(mode.effect.onlyFreeSupplySlots,true);assert.match(mode.text,/Если добавили 3 кубика/);}
 assert.equal(t.oneOff.effect.playerReceivesMoney,4);assert.equal(t.permanent.effect.playerReceivesMoney,1);assert.equal(t.permanent.effect.requiresWorkerAction,false);
});

test('T03 fixed credit and long-term investor are distinct draft effects',()=>{const t=root.find(c=>c.id==='T03');assert.equal(t.oneOff.effect.amount,8);assert.equal(t.oneOff.effect.annualIncomeDeduction,1);assert.equal(t.oneOff.effect.persistsAfterPartnershipReplacement,true);assert.equal(t.oneOff.effect.amountInYear,undefined);assert.equal(t.permanent.effect.annualIncomeBonus,3);assert.equal(t.permanent.effect.activeWhilePartner,true);assert.equal(t.permanent.effect.persistsAfterPartnershipReplacement,false);assert.equal(t.permanent.requirement.completedOwnedBuildingsAtLeast,2);assert.equal(t.oneFinancialAgreementPerPlayerPerGame,true);assert.equal(tileIcon('credit').designStatus,'approved');assert.equal(tileIcon('income').designStatus,'approved');});

test('T05 scales by recipe steel only, with distinct one-off and permanent reward tiers',()=>{const t=root.find(c=>c.id==='T05');assert.deepEqual(t.oneOff.effect.rewardsBySteel.map(x=>[x.steel,x.money,x.vp]),[[1,2,0],[2,3,1],[3,4,2]]);assert.deepEqual(t.permanent.effect.rewardsBySteel.map(x=>[x.steel,x.money,x.vp]),[[1,1,0],[2,2,1],[3,3,2]]);assert.equal(t.permanent.effect.eligibleProjectMinMaterialsTotal,undefined);assert.equal(t.permanent.requirement.completedOwnedBuildingsWithSteelAtLeast,1);assert.equal(t.permanent.effect.frequency,'once-per-game-year');assert.equal(t.oneOff.effect.persistsUntilCompleted,true);});
