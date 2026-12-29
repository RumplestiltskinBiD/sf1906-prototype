import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PARTNERSHIP_CARDS as root} from '../partnership-cards.js';
import {PARTNERSHIP_CARDS as office} from '../office-preview/partnership-cards.js';
import {ROUTES} from '../physical-partnership-lab.mjs';
import {tileIcon} from '../physical-tile-icons.js';
test('all six partnership drafts match across registries and use approved route icons',()=>{
 assert.deepEqual(root,office);
 assert.deepEqual(root.filter(c=>c.route==='ferry').map(c=>c.id),['T01','T02','T04']);
 assert.deepEqual(root.filter(c=>c.route==='rail').map(c=>c.id),['T03','T05','T06']);
 assert.match(root.find(c=>c.id==='T04').name,/Oakland Gas Light & Heat/);
 for(const c of root){assert.ok(c.oneOff.text);assert.ok(c.permanent.text);assert.equal(tileIcon(ROUTES[c.route].icon).designStatus,'approved');}
});

test('annual partner text is concise while the once-per-year limit stays explicit',()=>{
 for(const c of root.filter(c=>c.permanent.effect.frequency==='once-per-game-year'))assert.ok(c.permanent.text.startsWith('Раз в год '));
});
