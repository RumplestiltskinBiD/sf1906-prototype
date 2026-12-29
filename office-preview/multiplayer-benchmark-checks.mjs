// The approved C1.2 arrest fallback forces Influence to zero even if a
// rival is already at zero. Positive positions remain unique. This is a
// validation rule for the benchmark, not an engine/game rule change.
export function benchmarkInfluenceErrors(players){
 const positions=players.map(p=>p.influence);
 if(positions.some(x=>!Number.isSafeInteger(x)||x<0))return ['invalid-influence'];
 const positive=positions.filter(x=>x>0);
 return new Set(positive).size!==positive.length?['duplicate-influence']:[];
}
