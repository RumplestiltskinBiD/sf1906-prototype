// Stage 2A: bounded district counters for the physical playtest.
// The current value is authoritative. Never recompute it from building totals.
// Activation and gameplay hooks are deliberately deferred to stage 2B.
export const DISTRICT_RISK_MODEL = 'bounded-v1';
export const DISTRICT_RISK_MAX = 10;
const axes = ['fire','earthquake'];
const field = axis => axis + 'Risk';

function integer(value, label) {
  if (!Number.isSafeInteger(value)) throw new TypeError(label + ' must be a safe integer');
  return value;
}
export function clampDistrictRisk(value) {
  return Math.max(0, Math.min(DISTRICT_RISK_MAX, integer(value,'risk')));
}
function checkedValue(value) {
  if (integer(value,'stored risk') !== clampDistrictRisk(value))
    throw new RangeError('Stored risk outside 0..10');
  return value;
}
function districtRecord(state,id) {
  if (typeof id !== 'string' || !Object.hasOwn(state?.districts || {},id))
    throw new Error('Unknown district: ' + id);
  return state.districts[id];
}
function readRecord(record) {
  return Object.fromEntries(axes.map(axis => [axis,checkedValue(record[field(axis)])]));
}
export function readDistrictRiskCounters(state,id) {
  if (state?.districtRiskModel !== DISTRICT_RISK_MODEL)
    throw new Error('Bounded district risk not initialized');
  return readRecord(districtRecord(state,id));
}
// Supply every canonical district exactly once. New games use district bases;
// migration supplies legacy visible raw risks. No mutation before validation.
// An already initialized save is validated, never initialized a second time.
export function initializeDistrictRiskCounters(state,initialByDistrict) {
  const ids = Object.keys(state?.districts || {});
  if (!ids.length) throw new Error('Missing districts');
  if (state.districtRiskModel === DISTRICT_RISK_MODEL) {
    for (const id of ids) readDistrictRiskCounters(state,id);
    return false;
  }
  if (state.districtRiskModel != null) throw new Error('Unsupported district risk model');
  if (!initialByDistrict || Object.keys(initialByDistrict).length !== ids.length)
    throw new Error('Incomplete district risk initialization');
  const prepared = ids.map(id => {
    if (!Object.hasOwn(initialByDistrict,id)) throw new Error('Missing district: ' + id);
    const input = initialByDistrict[id];
    return [districtRecord(state,id),Object.fromEntries(axes.map(axis =>
      [field(axis),clampDistrictRisk(input?.[axis])]))];
  });
  for (const [record,values] of prepared) Object.assign(record,values);
  state.districtRiskModel = DISTRICT_RISK_MODEL;
  return true;
}
// Shared pure transition for both real mutations and UI previews.
// A delta represents ONE rule effect; its overflow is discarded immediately.
export function previewDistrictRiskChange(state,id,delta) {
  const before = readDistrictRiskCounters(state,id);
  if (!delta || typeof delta !== 'object' || Object.keys(delta).some(key => !axes.includes(key)))
    throw new TypeError('Invalid risk delta');
  const requested = Object.fromEntries(axes.map(axis => [axis,
    integer(Object.hasOwn(delta,axis) ? delta[axis] : 0,axis + ' delta')]));
  // Limit the delta before addition to avoid unsafe integer overflow.
  const after = Object.fromEntries(axes.map(axis => [axis,
    clampDistrictRisk(before[axis] + Math.max(-DISTRICT_RISK_MAX,
      Math.min(DISTRICT_RISK_MAX,requested[axis])))]));
  const applied = Object.fromEntries(axes.map(axis => [axis,after[axis]-before[axis]]));
  return {districtId:id,before,requested,after,applied};
}
export function changeDistrictRiskCounters(state,id,delta) {
  const result = previewDistrictRiskChange(state,id,delta);
  const record = districtRecord(state,id);
  for (const axis of axes) record[field(axis)] = result.after[axis];
  return result;
}
