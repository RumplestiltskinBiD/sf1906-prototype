// Run: node office-preview/bot-catastrophe-benchmark.mjs [number of seeds]
// Default 12 paired six-year tests, $20 starting cash and base income +$2
// debug adjustment (total $5 before buildings). No game/save writes.
import {simulate} from './bot.mjs?v=departments20';
import {catastropheForecast} from './bot-catastrophe.mjs?v=departments20';
const n=Math.max(1,Math.min(100,Number(process.argv[2])||12));
const rows=[];
for(let seed=1;seed<=n;seed++)for(const mode of [false,true]){
 const r=simulate(seed,{capital:20,incomeAdjustment:2,catastropheAware:mode});
 const f=catastropheForecast(r.state);
 rows.push({seed,mode,ok:r.ok,forecast:f,VP:r.state.players.map(p=>p.prestige)});
}
for(const mode of [false,true]){
 const a=rows.filter(r=>r.mode===mode&&r.ok);
 console.log(JSON.stringify({catastropheAware:mode,games:a.length,
  built:a.reduce((sum,r)=>sum+r.forecast.built,0),lost:a.reduce((sum,r)=>sum+r.forecast.lost,0),
  burningDistricts:a.reduce((sum,r)=>sum+r.forecast.burning,0),
  withoutFire:a.filter(r=>r.forecast.burning===0).length,
  stations:a.reduce((sum,r)=>sum+r.forecast.stations,0),reinforced:a.reduce((sum,r)=>sum+r.forecast.reinforced,0),
  modernized:a.reduce((sum,r)=>sum+r.forecast.modernized,0),
  VP:a.reduce((sum,r)=>sum+r.VP.reduce((a,b)=>a+b,0),0)}));
}
