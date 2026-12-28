import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as G from './game-core.js?v=activation33';
import {GUIDE_SECTIONS,GUIDE_CATALOGS,newspaperEffectShort,GUIDE_VERSION} from './rules-guide-content.mjs?v=rules34';
import {searchGuide} from './rules-guide-ui.mjs?v=rules34';
import {RESEARCH_CARDS} from './research-cards.js?v=activation33';
import {NEWS_CARDS} from './newspaper-cards.js?v=0590-research-state';
import {OFFICE_DEPARTMENTS} from './office-state.mjs?v=activation33';
import {TILE_ICONS} from './physical-tile-icons.js?v=activation33';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');

test('reference covers all live public data, never reads a hidden deck',()=>{
 assert.deepEqual(GUIDE_CATALOGS.goals,G.CITY_GOALS);
 assert.deepEqual(GUIDE_CATALOGS.buildings,[...G.PROJECTS,...G.STANDARD_PROJECTS]);
 assert.deepEqual(GUIDE_CATALOGS.science,RESEARCH_CARDS);
 assert.deepEqual(GUIDE_CATALOGS.office,OFFICE_DEPARTMENTS);
 assert.deepEqual(GUIDE_CATALOGS.news,NEWS_CARDS);
 assert.equal(new Set(GUIDE_SECTIONS.map(s=>s.id)).size,GUIDE_SECTIONS.length);
 for(const s of GUIDE_SECTIONS){
  const ids=[s.icon,...s.rows.map(r=>r.icon),...(s.examples||[]).flatMap(e=>e.steps.map(x=>x.icon))];
  for(const id of ids)assert.ok(TILE_ICONS.some(i=>i.id===id),s.id+': '+id);
 }
 for(const issue of NEWS_CARDS)assert.ok(newspaperEffectShort(issue).length>6);
});
test('search finds rules and exact catalog items, including Cyrillic and numbers',()=>{
 assert.ok(searchGuide('груз').some(x=>x.section==='delivery'));
 assert.ok(searchGuide('артель').some(x=>x.section==='trade'));
 assert.ok(searchGuide('ДВОРЕЦ ПРАВОСУДИЯ').some(x=>x.item==='hall_of_justice'));
 assert.ok(searchGuide('R09').some(x=>x.item==='R09'));
 assert.ok(searchGuide('C18').some(x=>x.item==='C18'));
 assert.deepEqual(searchGuide('zzzz12345'),[]);
});
test('current prototype explains the known tricky exceptions explicitly',()=>{
 const s=id=>JSON.stringify(GUIDE_SECTIONS.find(x=>x.id===id));
 for(const [id,pattern] of [
  ['delivery',/возвращаться в уже посещённый район/],
  ['delivery',/одной и той же|одна и та же/],
  ['delivery',/Диспетчерской III/],
  ['construction',/сразу заполняет весь рецепт/],
  ['construction',/бесплатный участок не расходует контракт/],
  ['trade',/повторная доставка/],
  ['goals',/построенные ДО получения цели/],
  ['goals',/два разных здания/],
  ['end',/не превращаются в VP/]
 ])assert.match(s(id),pattern);
 assert.equal(GUIDE_VERSION,JSON.parse(read('./RELEASE.json')).version);
 const html=read('./map-first-game.html');
 assert.match(html,/id="helpBtn"[^>]+aria-label="Правила игры"/);
 assert.match(html,/dialog id="rulesDialog"/);
 assert.doesNotMatch(html,/e614CommonRules/);
});
test('rules source review gate: update rules and record review when rule-bearing modules change',()=>{
 const snapshot=JSON.parse(read('./RULES_SOURCE_REVIEW.json'));
 assert.ok(snapshot.reviewed);
 for(const [path,reviewedHash] of Object.entries(snapshot.sources)){
  const source=read('./'+path).replace(/\?v=[a-zA-Z0-9._-]+(?=['"])/g,'');
  const hash=createHash('sha256').update(source).digest('hex');
  assert.equal(hash,reviewedHash,'Изменился '+path+': проверь правила, примеры и иконки; только после проверки обнови RULES_SOURCE_REVIEW.json и журнал.');
 }
});
