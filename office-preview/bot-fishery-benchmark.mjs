// Reproducible OFFICE benchmark: current ordinary bot policy, unchanged engine.
// OFFICE 18 control result is reproducible at commit 77718a625b908b82df0284696d214998bc05be46.
// Run: node office-preview/bot-fishery-benchmark.mjs [output-json]
// Comparison seeds 201–210, base $3 + $2 debug income, $20 starting cash.
import {simulate} from './bot.mjs?v=departments20';
import * as G from './game-core.js?v=departments20';
import {writeFileSync} from 'node:fs';
const rows=[];
for(let seed=201;seed<=210;seed++){
 const r=simulate(seed,{capital:20,incomeAdjustment:2,catastropheAware:false});
 const {state:s}=r;
 rows.push(r);
 console.log(JSON.stringify({seed,ok:r.ok,steps:r.steps,vp:s.players.map(p=>p.prestige),built:s.constructions.filter(c=>c.status==='complete').length,fish:s.constructions.filter(c=>c.status==='complete'&&c.projectId===G.FISHERY_PROJECT_ID).map(c=>c.districtId),coastal:s.players.flatMap(p=>(p.goals||[]).filter(g=>g.id===G.COASTAL_GOAL_ID).map(g=>g.status))}));
}
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(rows,null,2));
if(rows.some(r=>!r.ok))process.exitCode=1;
