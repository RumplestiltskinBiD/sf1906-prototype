// Experimental profiles only; default retains the previous laboratory.
// The same exact resolver is used by planning and final benchmark scoring.
import {begin,run,eastToWest,DISTRICT_IDS} from '../catastrophe-core.js';
export const BOT_CATASTROPHE_RULES=Object.freeze({damage:3,collapse:4,ignition:4,spread:1,damageFire:1});
const profile=(id,config,guaranteed,minimum=false)=>Object.freeze({id,config:Object.freeze(config),guaranteed,minimum});
export const CATASTROPHE_PROFILES=Object.freeze({
 current:profile('current',BOT_CATASTROPHE_RULES,false),
 A:profile('A',{...BOT_CATASTROPHE_RULES,damage:2,collapse:4,ignition:5},true),
 B:profile('B',{...BOT_CATASTROPHE_RULES,damage:2,collapse:3,ignition:5},true),
 'B-min':profile('B-min',{...BOT_CATASTROPHE_RULES,damage:2,collapse:3,ignition:5},true,true)
});
export function catastropheProfile(id='current'){
 const selected=CATASTROPHE_PROFILES[typeof id==='string'?id:id?.id];
 if(!selected)throw Error('Unknown catastrophe profile: '+id);
 return selected;
}
export const OFFICE_CATASTROPHE_PROFILE='B-min';
export function beginCatastropheProfile(input,occupied,profileId='current',{configOverride={}}={}){
 const chosen=catastropheProfile(profileId),sim=begin(input,{...chosen.config,...configOverride});
 if(!chosen.guaranteed)return sim;
 const sites=[...new Set(occupied)].filter(id=>DISTRICT_IDS.includes(id));
 sim.naturalOccupiedStarts=sim.starts.filter(id=>sites.includes(id));
 // A documented minimum: if any developed district already ignites from
 // the natural quake/fire conditions, the guaranteed event is fulfilled.
 if(chosen.minimum&&sim.naturalOccupiedStarts.length){sim.guaranteedSource=null;return sim;}
 sites.sort((a,b)=>sim.nodes[b].z-sim.nodes[a].z||sim.nodes[b].initialAfterQuakeP-sim.nodes[a].initialAfterQuakeP||eastToWest(a,b));
 const target=sites[0]??null;
 sim.guaranteedSource=target;
 if(target&&!sim.nodes[target].burning){
  const n=sim.nodes[target];n.burning=true;n.origin='external-ignition';n.firehouseDestroyed=n.firehouseBuilt;n.firehouseActive=false;
  sim.starts.push(target);sim.queue.push(target);sim.starts.sort(eastToWest);sim.queue.sort(eastToWest);sim.done=false;
 }
 return sim;
}
export function runCatastropheProfile(input,occupied,profileId='current',{trackNatural=false}={}){
 const sim=beginCatastropheProfile(input,occupied,profileId);
 const natural=trackNatural&&sim.guaranteedSource&&sim.nodes[sim.guaranteedSource]?.origin==='external-ignition'?run(begin(input,sim.config)):null;
 const result=run(sim);
 // Planning only: distinguish losses that exist even without forced source
 // from the changing relative maximum early in development. Never affect
 // actual scoring or the public deterministic simulation.
 if(natural)for(const id of DISTRICT_IDS){
  const n=result.nodes[id],before=natural.nodes[id];
  n.externalOnly=n.burning&&!before.burning&&before.quake!=='destroyed';
  n.naturalP=before.p;
 }
 return result;
}
