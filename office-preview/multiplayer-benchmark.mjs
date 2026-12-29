// Isolation-only headless benchmark; no browser, API or extra game components.
// Example: node office-preview/multiplayer-benchmark.mjs --players 5 --games 20 --seed 201 --capital 20 --income 2 --output /tmp/sf1906-five.json
import {simulate} from './bot.mjs?v=transit24';
import {WORKERS_PER_PLAYER,MAX_ROUNDS,CITY_GOALS,validateResearchState} from './game-core.js?v=research23';
import {writeFileSync} from 'node:fs';
import {benchmarkInfluenceErrors} from './multiplayer-benchmark-checks.mjs';
import {simulateCatastropheScenario,catastropheProfile,preparedSeatsFor} from './bot-catastrophe.mjs';
import {recoveryResults,orphanageSurvivalResults,medicalResearchSurvivalResults} from './catastrophe-core.js';
const options={players:3,games:1,seed:201,capital:20,income:2,prepared:'none',profile:'current',output:null};
for(let i=2;i<process.argv.length;i++){
 const key=process.argv[i].replace(/^--/,'');
 if(!Object.hasOwn(options,key)||i+1>=process.argv.length)throw Error('Unknown or incomplete option: '+process.argv[i]);
 const value=process.argv[++i];options[key]=['output','prepared','profile'].includes(key)?value:key==='capital'&&value==='default'?null:Number(value);
}
if(!Number.isInteger(options.players)||options.players<2||options.players>5||!Number.isInteger(options.games)||options.games<1||!Number.isSafeInteger(options.seed)||!Number.isSafeInteger(options.income)||options.capital!==null&&(!Number.isSafeInteger(options.capital)||options.capital<0)||!['none','last','all','rotate'].includes(options.prepared))throw Error('Invalid benchmark parameters');
const selectedProfile=catastropheProfile(options.profile);
const styles=Object.fromEntries(Array.from({length:options.players},(_,i)=>[i,i===2||i===4||(options.players===2&&i===1)?'builder':'economist']));

const rows=[];
for(let i=0;i<options.games;i++){
 const seed=options.seed+i;
 // Seat is tied to seed, not batch index, so parallel batches rotate identically.
 const preparedSeats=preparedSeatsFor(seed,options.players,options.prepared);
 const catastropheAware=preparedSeats;
 // Track market availability at the first ordinary City Hall declaration of each year.
 const goalRows=[],seenRounds=new Set(),goalErrors=new Set();
 const observe=(s,step)=>{
  const all=[...(s.goalMarket??[]).filter(Boolean),...(s.goalDeck??[]),...(s.goalDiscard??[]),...s.players.flatMap(p=>p.goals??[])];
  if(all.length!==CITY_GOALS.length||new Set(all.map(c=>c.id)).size!==CITY_GOALS.length||new Set(all.map(c=>c.uid)).size!==CITY_GOALS.length)goalErrors.add('goal-inventory');
  if(s.phase==='declare'&&!seenRounds.has(s.round)){
   seenRounds.add(s.round);goalRows.push({round:s.round,step,open:s.goalMarket.filter(Boolean).length,deck:s.goalDeck.length,discard:s.goalDiscard.length,held:s.players.reduce((n,p)=>n+p.goals.length,0),ids:s.goalMarket.filter(Boolean).map(g=>g.id)});
  }
 };
 const r=simulate(options.seed+i,{playerCount:options.players,capital:options.capital,incomeAdjustment:options.income,styles,catastropheAware,catastropheProfile:selectedProfile.id,maxSteps:1500,observe});
 const s=r.state;
 const errors=[];
 if(!r.ok||!s.finished)errors.push('not-finished');
 if(s.players.length!==options.players)errors.push('seat-count');
 if(r.actions.endActivation!==options.players*WORKERS_PER_PLAYER*MAX_ROUNDS)errors.push('activation-count');
 if(s.developmentSlotsUsed?.some(n=>n!==WORKERS_PER_PLAYER))errors.push('final-activation-count');
 errors.push(...benchmarkInfluenceErrors(s.players));
 errors.push(...validateResearchState(s),...goalErrors);
 const simulation=simulateCatastropheScenario(s,selectedProfile.id);
 const completed=s.constructions.filter(c=>c.status==='complete');
 if(selectedProfile.guaranteed&&completed.length&&!completed.some(c=>simulation.nodes[c.districtId]?.burning))errors.push('guaranteed-source');
 if(selectedProfile.minimum&&simulation.naturalOccupiedStarts?.length&&simulation.guaranteedSource!==null)errors.push('extra-source');
 const recovery=recoveryResults(s,simulation);
 if(!recovery.ok)errors.push('recovery-'+recovery.reason);
 const survivors=(recovery.players||[]).map(p=>({...p,baseTotal:p.currentVP+p.pendingVp,halfStockTotal:p.currentVP+p.buildingVp+p.deedVp+Math.floor(p.survivingStock/2)}));
 const special=[...orphanageSurvivalResults(s,simulation).entries,...medicalResearchSurvivalResults(s,simulation).entries??[]];
 const summary={players:options.players,seed:r.seed,profile:selectedProfile.id,preparedSeats,zeroInfluenceTie:s.players.filter(p=>p.influence===0).length>1,ok:r.ok&&errors.length===0,errors,steps:r.steps,finalVP:s.players.map(p=>p.prestige),built:s.constructions.filter(c=>c.status==='complete').length,activations:r.actions.endActivation,researchFunded:Object.values(s.research).filter(e=>e.status==='funded').length,finalCash:s.players.map(p=>p.capital),result:r.result??null};
 rows.push({summary,goalRows,recovery:{config:simulation.config,profile:selectedProfile.id,guaranteedSource:simulation.guaranteedSource??null,naturalOccupiedStarts:simulation.naturalOccupiedStarts??[],players:survivors,entries:recovery.entries,special,districts:simulation.nodes},...r});console.log(JSON.stringify(summary));
}
if(options.output)writeFileSync(options.output,JSON.stringify({options,styles,rows},null,2));
if(rows.some(r=>!r.summary.ok))process.exitCode=1;
