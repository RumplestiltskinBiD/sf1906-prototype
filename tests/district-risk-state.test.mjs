import test from 'node:test';
import assert from 'node:assert/strict';
import {DISTRICT_RISK_MODEL, initializeDistrictRiskCounters, readDistrictRiskCounters,
  previewDistrictRiskChange, changeDistrictRiskCounters} from '../district-risk-state.js';

const fresh = () => ({districts:{civic:{landValue:3,sites:5},marina:{landValue:3,sites:5}}});
const initial = {civic:{fire:1,earthquake:9},marina:{fire:0,earthquake:2}};
function setup() { const s=fresh(); initializeDistrictRiskCounters(s,initial); return s; }
test('initialize canonical counters without modifying land or sites',()=>{
  const s=setup();
  assert.equal(s.districtRiskModel,DISTRICT_RISK_MODEL);
  assert.deepEqual(s.districts.civic,{landValue:3,sites:5,fireRisk:1,earthquakeRisk:9});
  assert.deepEqual(readDistrictRiskCounters(s,'marina'),initial.marina);
});
test('lower bound discards protection: P1 -3 = P0; next +1 = P1',()=>{
  const s=setup();
  assert.deepEqual(changeDistrictRiskCounters(s,'civic',{fire:-3}).applied,{fire:-1,earthquake:0});
  assert.equal(readDistrictRiskCounters(s,'civic').fire,0);
  assert.equal(changeDistrictRiskCounters(s,'civic',{fire:1}).after.fire,1);
});
test('upper bound discards overflow on both axes',()=>{
  const s=setup();
  assert.equal(changeDistrictRiskCounters(s,'civic',{earthquake:3}).after.earthquake,10);
  assert.equal(changeDistrictRiskCounters(s,'civic',{earthquake:-1}).after.earthquake,9);
  changeDistrictRiskCounters(s,'civic',{fire:9});
  assert.equal(changeDistrictRiskCounters(s,'civic',{fire:2}).after.fire,10);
  assert.equal(changeDistrictRiskCounters(s,'civic',{fire:-1}).after.fire,9);
});
test('preview shares exact transition without mutating state',()=>{
  const s=setup(), snapshot=JSON.stringify(s);
  const preview=previewDistrictRiskChange(s,'civic',{fire:-3,earthquake:3});
  assert.equal(JSON.stringify(s),snapshot);
  assert.deepEqual(changeDistrictRiskCounters(s,'civic',{fire:-3,earthquake:3}),preview);
  assert.deepEqual(readDistrictRiskCounters(s,'marina'),initial.marina);
});
test('initialization clamps imported values and is idempotent after reload',()=>{
  const s=fresh();
  initializeDistrictRiskCounters(s,{civic:{fire:-4,earthquake:25},marina:initial.marina});
  assert.deepEqual(readDistrictRiskCounters(s,'civic'),{fire:0,earthquake:10});
  changeDistrictRiskCounters(s,'civic',{fire:3,earthquake:-1});
  const loaded=JSON.parse(JSON.stringify(s));
  assert.equal(initializeDistrictRiskCounters(loaded,initial),false);
  assert.deepEqual(readDistrictRiskCounters(loaded,'civic'),{fire:3,earthquake:9});
  assert.deepEqual(loaded,s);
});
test('invalid initialization is atomic and unknown districts are rejected',()=>{
  const s=fresh(), snapshot=JSON.stringify(s);
  assert.throws(()=>initializeDistrictRiskCounters(s,{civic:initial.civic,wrong:initial.marina}));
  assert.throws(()=>initializeDistrictRiskCounters(s,{civic:initial.civic,marina:{fire:NaN,earthquake:2}}));
  assert.equal(JSON.stringify(s),snapshot);
  assert.throws(()=>readDistrictRiskCounters(s,'civic'));
  initializeDistrictRiskCounters(s,initial);
  assert.throws(()=>changeDistrictRiskCounters(s,'toString',{fire:1}));
});
test('invalid delta or corrupted storage is never silently accepted',()=>{
  const s=setup(), snapshot=JSON.stringify(s);
  for(const delta of [{fire:1.2},{fire:NaN},{fire:undefined},{fire:'1'},{earthquake:Infinity},{land:1},null])
    assert.throws(()=>changeDistrictRiskCounters(s,'civic',delta));
  assert.equal(JSON.stringify(s),snapshot);
  s.districts.civic.fireRisk=11;
  assert.throws(()=>readDistrictRiskCounters(s,'civic'));
  assert.throws(()=>initializeDistrictRiskCounters(s,initial));
});
test('explicit extreme safe integer deltas saturate without unsafe arithmetic',()=>{
  const s=setup();
  assert.equal(changeDistrictRiskCounters(s,'civic',{fire:Number.MAX_SAFE_INTEGER}).after.fire,10);
  assert.equal(changeDistrictRiskCounters(s,'civic',{fire:Number.MIN_SAFE_INTEGER}).after.fire,0);
});
test('order matters with no hidden reserve; restoring snapshot restores exact counters',()=>{
  const s=setup();
  const prior=JSON.parse(JSON.stringify(s));
  changeDistrictRiskCounters(s,'marina',{fire:-1});
  changeDistrictRiskCounters(s,'marina',{fire:2});
  assert.equal(readDistrictRiskCounters(s,'marina').fire,2);
  changeDistrictRiskCounters(prior,'marina',{fire:2});
  changeDistrictRiskCounters(prior,'marina',{fire:-1});
  assert.equal(readDistrictRiskCounters(prior,'marina').fire,1);
});
