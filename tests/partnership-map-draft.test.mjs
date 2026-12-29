import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {checkTerminalDraft,TERMINAL_DRAFT} from '../physical-partnership-map-draft.mjs';
import {E614} from '../office-preview/physical-playtest-e614-data.js';
test('printed partnership terminal draft fits canonical geometry and retains four SP stock cells',()=>{
 const g=checkTerminalDraft();assert.equal(g.ok,true);assert.equal(g.plots,70);
 assert.equal(g.stationSameFootprint,true);assert.equal(g.pierOnWater,true);
 assert.equal(g.supplyGap,8);assert.ok(g.approachNearest.gap>=6);
 assert.ok(g.foldClearance>=6);
 assert.equal(TERMINAL_DRAFT.rail.supply.length,4);
 assert.equal(TERMINAL_DRAFT.ferry.district,'financial');assert.equal(TERMINAL_DRAFT.rail.district,'soma');
 assert.deepEqual(E614.board,[900,600]);
 const a=readFileSync(new URL('../office-preview/maps/SF1906_E6_14_test1.svg',import.meta.url));
 assert.equal(createHash('sha256').update(a).digest('hex'),'1a06579a7228e543671882930ba074b76a82ac169bce645680d7d1430234b015','base map unmodified');
});
