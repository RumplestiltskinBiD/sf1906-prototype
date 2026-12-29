import test from 'node:test';
import assert from 'node:assert/strict';
import {createInitialState,LOGISTICS_NODES,DISTRICTS} from './game-core.js';
import {ensurePartnershipMarket,openPartnerIds,PARTNER_ROUTES} from './partnership-market.mjs';
import {partnershipCardById} from './partnership-cards.js';
test('four public offers: two distinct cards per route, stable when re-rendered or reloaded',()=>{
 const state=createInitialState({rng:()=>.42});
 const m=ensurePartnershipMarket(state),copy=structuredClone(m);
 assert.equal(m.round,1);
 for(const route of Object.keys(PARTNER_ROUTES)){
  const ids=openPartnerIds(state,route);assert.equal(ids.length,2);
  assert.equal(new Set(ids).size,2);assert.ok(ids.every(id=>partnershipCardById(id).route===route));
 }
 assert.deepEqual(ensurePartnershipMarket(state),copy);
 const loaded=JSON.parse(JSON.stringify(state));assert.deepEqual(ensurePartnershipMarket(loaded),copy);
});
test('new year refreshes without filling during the year; active cards are excluded',()=>{
 const s={round:1};const m=ensurePartnershipMarket(s,{rng:()=>.1});
 const prior=[...m.rows.ferry];m.permanentByPlayer[0]=prior[0];m.rows.ferry.shift();
 assert.equal(openPartnerIds(s,'ferry').length,1);assert.equal(ensurePartnershipMarket(s).rows.ferry.length,1);
 // Two hired partners leave only one free card in the whole route.
 m.permanentByPlayer[1]=prior[1];m.usedTerminals.ferry=0;
 s.round=2;ensurePartnershipMarket(s);
 assert.equal(openPartnerIds(s,'ferry').length,1);
 assert.ok(!openPartnerIds(s,'ferry').some(id=>prior.includes(id)));
 assert.equal(openPartnerIds(s,'rail').length,2);
 assert.deepEqual(m.usedTerminals,{});
});
test('old saves initialise deterministically; ferry not added as a logistics node or port prerequisite',()=>{
 const x={round:4,newsDeck:['E01','H04']},y=structuredClone(x);
 assert.deepEqual(ensurePartnershipMarket(x),ensurePartnershipMarket(y));
 assert.equal(LOGISTICS_NODES.some(n=>n.id==='ferry'),false);
 assert.equal(LOGISTICS_NODES.filter(n=>n.id==='southernpacific').length,1);
 assert.equal(PARTNER_ROUTES.ferry.districtId,'financial');assert.equal(PARTNER_ROUTES.rail.districtId,'soma');
});
