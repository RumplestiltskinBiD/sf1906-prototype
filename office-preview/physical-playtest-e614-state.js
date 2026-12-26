// The 70-site physical layout is a distinct game/save contract, not a
// destructive migration of the 90-site digital prototype.
import {E614} from './physical-playtest-e614-data.js';
export const E614_LAYOUT_ID=E614.version;
export const E614_ORDINALS=Object.freeze(Object.fromEntries(E614.districts.map(d=>[d.id,Object.freeze(E614.items.filter(i=>i.type===0&&i.district===d.id).map(i=>Number(i.id.split('-').at(-1))).sort((a,b)=>a-b))])));
export function usesE614(state){return state.physicalLayout===E614_LAYOUT_ID;}
export function physicalOrdinals(state,id){
 return usesE614(state)?E614_ORDINALS[id]:null;
}
export function initializeE614Layout(state){
 if(state.districtRiskModel!=='bounded-v1'||state.constructions.length)throw Error('E6.14 requires a new bounded-risk game');
 state.physicalLayout=E614_LAYOUT_ID;
 for(const [id,ordinals] of Object.entries(E614_ORDINALS))state.districts[id].sites=ordinals.length;
 return state;
}
export function validateE614Layout(state){
 if(!usesE614(state))throw Error('Сохранение не относится к E6.14-test.1');
 for(const [id,ordinals] of Object.entries(E614_ORDINALS)){
  if(state.districts?.[id]?.sites!==ordinals.length)throw Error('Неверная вместимость района '+id);
 }
}
