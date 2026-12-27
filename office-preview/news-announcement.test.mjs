import test from 'node:test';
import assert from 'node:assert/strict';
import {initializeNewsAnnouncement,annualNewsDue} from './news-announcement.mjs?v=1';
test('annual news is due only at City Hall after draft or a new year, not repeatedly or without an issue',()=>{
 const s=initializeNewsAnnouncement({phase:'draft',round:1});
 assert.equal(s.uiNewsAnnouncementRound,0);assert.equal(annualNewsDue(s,{id:'E01'}),false);
 s.phase='declare';assert.equal(annualNewsDue(s,{id:'E01'}),true);
 s.uiNewsAnnouncementRound=1;assert.equal(annualNewsDue(s,{id:'E01'}),false);
 const restored=initializeNewsAnnouncement(JSON.parse(JSON.stringify(s)));
 assert.equal(annualNewsDue(restored,{id:'E01'}),false);
 restored.round=2;restored.phase='upkeep';assert.equal(annualNewsDue(restored,{id:'C03'}),false);
 restored.phase='declare';assert.equal(annualNewsDue(restored,{id:'C03'}),true);assert.equal(annualNewsDue(restored,null),false);
});
test('newly upgraded midyear save is not interrupted; next year is still eligible',()=>{
 const s=initializeNewsAnnouncement({phase:'development',round:4,players:[{capital:10}]});
 assert.equal(s.uiNewsAnnouncementRound,4);assert.deepEqual(s.players,[{capital:10}]);
 s.phase='declare';assert.equal(annualNewsDue(s,{id:'E01'}),false);
 s.round=5;assert.equal(annualNewsDue(s,{id:'E02'}),true);
});
