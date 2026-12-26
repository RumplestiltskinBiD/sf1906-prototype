// Stable plot identity for the experimental map; rules still use district.sites.
// Geometry never determines capacity, access, cost or adjacency.
import {physicalOrdinals} from './physical-playtest-e614-state.js';
function live(c){return !['abandoned','redeveloped'].includes(c.status);}
export function plotAssignments(state,districtId){
  const count=state.districts?.[districtId]?.sites;
  if(!Number.isInteger(count)||count<0)throw Error('Invalid plot capacity: '+districtId);
  const ordinals=physicalOrdinals(state,districtId)||Array.from({length:count},(_,i)=>i+1);
  const sites=(state.constructions||[]).filter(c=>c.districtId===districtId&&live(c));
  const result=new Map(),used=new Set();
  for(const c of sites){
    if(c.plotSlot==null)continue;
    if(!ordinals.includes(c.plotSlot)||used.has(c.plotSlot))
      throw Error('Invalid/duplicate plot: '+districtId+'/'+c.plotSlot);
    if(result.has(c.id))throw Error('Duplicate construction id: '+c.id);
    result.set(c.id,c.plotSlot);used.add(c.plotSlot);
  }
  for(const c of sites){
    if(c.plotSlot!=null)continue;
    if(result.has(c.id))throw Error('Duplicate construction id: '+c.id);
    const slot=ordinals.find(i=>!used.has(i));
    if(slot==null)throw Error('Too many constructions: '+districtId);
    result.set(c.id,slot);used.add(slot);
  }
  return result;
}
export function ensurePlotAssignments(state){
  if(state.districtRiskModel!=='bounded-v1')return false;
  const liveSites=(state.constructions||[]).filter(live),byDistrict=new Map();
  for(const c of liveSites)if(!Object.hasOwn(state.districts||{},c.districtId))throw Error('Unknown construction district: '+c.districtId);
  // Validate all districts before making any change.
  for(const id of Object.keys(state.districts))byDistrict.set(id,plotAssignments(state,id));
  let changed=false;
  for(const c of liveSites)if(c.plotSlot==null){
    c.plotSlot=byDistrict.get(c.districtId).get(c.id);changed=true;
  }
  return changed;
}
export function choosePlot(state,districtId,{requested=null,redevelopId=null}={}){
  const count=state.districts?.[districtId]?.sites;
  if(!Number.isInteger(count)||count<=0)return null;
  const ordinals=physicalOrdinals(state,districtId)||Array.from({length:count},(_,i)=>i+1);
  const assignments=plotAssignments(state,districtId);
  if(redevelopId!=null){
    const same=assignments.get(redevelopId);
    return same!=null&&(requested==null||requested===same)?same:null;
  }
  const used=new Set(assignments.values());
  if(requested!=null)return ordinals.includes(requested)&&!used.has(requested)?requested:null;
  for(const i of ordinals)if(!used.has(i))return i;
  return null;
}
