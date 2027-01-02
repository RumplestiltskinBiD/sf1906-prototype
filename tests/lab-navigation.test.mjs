import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LAB_PAGES} from '../lab-navigation.js';

test('each published laboratory has one shared navigation and a valid unique destination', () => {
  assert.equal(new Set(LAB_PAGES.map(page=>page.id)).size, LAB_PAGES.length);
  for (const page of LAB_PAGES) {
    const path = page.href.split('?')[0];
    const html = readFileSync(new URL('../'+path,import.meta.url),'utf8');
    assert.equal((html.match(/data-lab-navigation data-current=/g)||[]).length,1,path);
    assert.ok(html.includes('data-current="'+page.id+'"'),path);
    assert.ok(html.includes('src="./lab-navigation.js?v=14"'),path);
    assert.ok(html.includes('href="./lab-navigation.css?v=1"'),path);
  }
});
