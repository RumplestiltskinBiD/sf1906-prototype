// Optional opponent policy only. The actual catastrophe laboratory owns the
// cascade algorithm; the adapter reads today's bounded physical risk counters.
import {begin,run,stats,DISTRICT_IDS} from '../catastrophe-core.js';
import * as G from './game-core.js?v=office-market5';
export const BOT_CATASTROPHE_RULES=Object.freeze({damage:3,collapse:4,ignition:4,spread:1,damageFire:1});
const playable=new Set(DISTRICT_IDS);
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const completed=s=>(s.constructions||[]).filter(c=>c.status==='complete'&&playable.has(c.districtId));
export function catastropheInput(s){
 const sites=completed(s);
 return Object.fromEntries(DISTRICT_IDS.map(id=>{
  const risk=G.districtRisk(s,id);
  const fireProtection=sites.filter(c=>c.districtId===id).reduce((n,c)=>n+G.fireServiceProtection(s,c.projectId),0);
  return [id,{z:risk.earthquake.raw,p:risk.fire.raw+fireProtection,firehouse:fireProtection>0,fireProtection}];
 }));
}
export function catastropheForecast(s,config=BOT_CATASTROPHE_RULES){
 const simulation=run(begin(catastropheInput(s),config)),sites=completed(s);
 const lost=sites.filter(c=>simulation.nodes[c.districtId].burning||simulation.nodes[c.districtId].quake==='destroyed');
 return {...stats(simulation),built:sites.length,lost:lost.length,
  own:s.players.map(p=>({playerId:p.id,built:sites.filter(c=>c.playerId===p.id).length,lost:lost.filter(c=>c.playerId===p.id).length})),
  stations:sites.filter(c=>G.fireServiceProtection(s,c.projectId)>0).length,
  reinforced:sites.filter(c=>c.earthquakeReinforcement>0).length,
  modernized:sites.filter(c=>c.fireSafetyModernized).length};
}
const damage=n=>n.burning||n.quake==='destroyed';
// Continuous risk prevents the policy from caring only about the exact final
// thresholds while four or five years of other players' moves remain.
// All inputs are public; no future cards, private bids or hidden RNG are read.
function exposure(n){
 return Number(damage(n))+(n.quake==='damaged'?.15:0)+.045*Math.min(n.z,8)+.065*Math.min(n.p,7);
}
function weight(c,p){
 const own=c.playerId===p;
 return (own?7:1.75)+(own&&c.projectId==='orphanage'?2:0);
}
function weightedExposure(s,sim,p){return completed(s).reduce((v,c)=>v+weight(c,p)*exposure(sim.nodes[c.districtId]),0);}
function simulateInput(input){return run(begin(input,BOT_CATASTROPHE_RULES));}
export function createCatastrophePlanner(s,p){
 const input=catastropheInput(s),baseline=simulateInput(input),original=weightedExposure(s,baseline,p),cache=new Map();
 function project(id,d,reinforce=false){
  const key=id+':'+d+':'+reinforce;if(cache.has(key))return cache.get(key);
  if(!playable.has(d))return {score:-20,safe:false};
  const preview=G.districtRiskPreview(s,d,id,{reinforce});if(!preview)return {score:-20,safe:false};
  const protection=input[d].fireProtection+G.fireServiceProtection(s,id);
  const projected={...input,[d]:{z:preview.after.earthquake.raw,p:preview.after.fire.raw+protection,fireProtection:protection,firehouse:protection>0}};
  const sim=simulateInput(projected),n=sim.nodes[d];
  const saved=original-weightedExposure(s,sim,p);
  // Add real existing-building benefits, not just the value of the proposed
  // new building. Global benefits are lower than benefits to this company.
  const neighbors=G.districtNeighbors(d).filter(x=>playable.has(x));
  const localPressure=preview.after.earthquake.raw+preview.after.fire.raw;
  const nearby=neighbors.length?neighbors.reduce((sum,id)=>sum+Math.max(0,baseline.nodes[id].initialAfterQuakeP-1)+Math.max(0,baseline.nodes[id].z-2),0)/neighbors.length:0;
  let score=(damage(n)?-13:7)-(n.quake==='damaged'?2:0)-.85*localPressure-.7*nearby+clamp(saved,-25,25);
  if(G.fireServiceProtection(s,id)>0){
   const affected=completed(s).filter(c=>c.districtId===d);
   // Protect an existing developed district even if the single intervention is
   // not enough to prevent today's chain; don't spam posts in empty safe land.
   const ownLocal=affected.filter(c=>c.playerId===p).length;
   if(preview.before.fire.raw>0&&preview.after.fire.raw<preview.before.fire.raw)
    score+=Math.min(10,2+1.6*ownLocal+affected.length*.6);
  }
  const value={score:clamp(score,-35,35),safe:!damage(n),saved,quake:n.quake,fire:n.burning,after:preview.after};
  cache.set(key,value);return value;
 }
 function stateBenefit(next){
  const sim=simulateInput(catastropheInput(next));return original-weightedExposure(next,sim,p);
 }
 function movement(d){
  const n=baseline.nodes[d];if(!n)return -4;
  return (damage(n)?-2:2)-.35*(n.z+n.initialAfterQuakeP);
 }
 return {project,stateBenefit,movement};
}
export function shouldReinforce(s,p,c){
 const option=G.constructionReinforcementOption(s,c.id);if(!option.ok||!option.affordable)return false;
 const planner=createCatastrophePlanner(s,p),normal=planner.project(c.projectId,c.districtId),strong=planner.project(c.projectId,c.districtId,true);
 const benefit=strong.score-normal.score;
 const cash=s.players[p].capital;
 return benefit>=7||cash>=option.cost+3&&(benefit>=2||normal.after?.earthquake.raw>=3&&strong.after?.earthquake.raw<normal.after?.earthquake.raw);
}
