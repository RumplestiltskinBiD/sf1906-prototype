import {simulate} from './bot.mjs';
const n=Number(process.argv[2]??10);if(!Number.isSafeInteger(n)||n<1||n>500)throw Error('Use 1–500 games');
for(let seed=1;seed<=n;seed++){
 const r=simulate(seed);const s=r.state;
 console.log(JSON.stringify({seed,finished:r.ok,phase:s.phase,round:s.round,built:s.constructions.filter(c=>c.status==='complete').length,capital:s.players.map(p=>p.capital),vp:s.players.map(p=>p.prestige),actions:r.actions,problem:r.result}));
 if(!r.ok)process.exitCode=1;
}
