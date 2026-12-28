import test from 'node:test';
import assert from 'node:assert/strict';
import {initialBotGame,seeded} from './bot.mjs';
import {grantOfficeCard,assignOfficeCard} from './office-state.mjs?v=departments20';
import {officeTabletDepartments} from './office-tablet.mjs?v=departments20';
test('tablet overview reads real levels, missing slots and current pending choice without mutation',()=>{
 const s=initialBotGame(seeded(5));s.phase='development';s.developmentPlayer=0;s.developmentComplete=false;s.developmentSlotsUsed=[0,0,0];
 for(const [type,tier,slot] of [['Жилое',0,0],['research',1,1]]){
  const c={id:type,name:type,types:[type]};grantOfficeCard(s,0,c);
  assert.ok(assignOfficeCard(s,0,'architecture',tier,slot,c.id).ok);
 }
 s.players[0].office.projectChoice={key:s.round+':0:0',source:'deck',uids:['test']};
 const before=JSON.stringify(s),depts=officeTabletDepartments(s,0),a=depts.find(d=>d.id==='architecture');
 assert.equal(a.level,1);assert.deepEqual(a.need,['Бизнес']);assert.equal(a.pending,true);
 assert.equal(depts.find(d=>d.id==='commerce').enabled,false);
 assert.equal(officeTabletDepartments(s,1).find(d=>d.id==='architecture').level,0);
 assert.equal(JSON.stringify(s),before);
 s.developmentPlayer=1;assert.equal(officeTabletDepartments(s,0).find(d=>d.id==='architecture').pending,false);
});
