// Final 1906 test contract. No changes to Phase I economic actions, risk
// counters or physical pieces. Freeze the result once after all 1905 choices.
import {catastropheInput} from './bot-catastrophe.mjs?v=production50';
import {OFFICE_CATASTROPHE_PROFILE,runCatastropheProfile} from './bot-catastrophe-profiles.mjs?v=production50';
import {recoveryResults,awardRecoveryVp,awardOrphanageSurvivalVp,awardMedicalResearchSurvivalVp} from './catastrophe-core.js?v=production50';
import {MAX_ROUNDS} from './game-core.js?v=production50';

export function settleCatastropheFinale(game){
 if(!game.finished||game.phase!=='finished'||game.round!==MAX_ROUNDS)return null;
 if(game.catastropheFinale)return game.catastropheFinale;
 // The approved B-min input is the exact experimental adapter used by
 // the 60-party benchmark. Recompute never mutates the incoming city counters.
 const input=catastropheInput(game);
 const occupied=game.constructions.filter(c=>c.status==='complete').map(c=>c.districtId);
 const simulation=runCatastropheProfile(input,occupied,OFFICE_CATASTROPHE_PROFILE);
 const phaseOne=game.players.map(p=>p.prestige??0);
 const preview=recoveryResults(game,simulation);
 if(!preview.ok)throw Error('Invalid 1906 recovery: '+preview.reason);
 const base=awardRecoveryVp(game,simulation);
 if(!base.ok)throw Error('1906 recovery failed: '+base.reason);
 const orphanage=awardOrphanageSurvivalVp(game,simulation);
 const medical=awardMedicalResearchSurvivalVp(game,simulation);
 const players=preview.players.map((p,i)=>{
  const orphanageVp=(orphanage.awards??[]).filter(a=>a.playerId===i).reduce((n,a)=>n+a.bonus,0);
  const medicalVp=(medical.awards??[]).filter(a=>a.playerId===i).reduce((n,a)=>n+a.bonus,0);
  return {...p,phaseOneVP:phaseOne[i],orphanageVp,medicalVp,finalVP:game.players[i].prestige??0};
 });
 const highest=Math.max(...players.map(p=>p.finalVP));
 const winners=players.filter(p=>p.finalVP===highest).map(p=>p.playerId);
 const result={version:1,profile:OFFICE_CATASTROPHE_PROFILE,input,simulation,entries:preview.entries,players,winners};
 game.catastropheFinale=result;
 game.log?.push({cls:'accent',msg:'1906 · Катастрофа завершена. Итоговые VP: '+players.map(p=>p.name+' '+p.finalVP).join(' · ')+'; '+(winners.length>1?'ничья: ':'побеждает ')+winners.map(i=>players[i].name).join(', ')+'.'});
 return result;
}
