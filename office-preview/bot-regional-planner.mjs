// Lookahead uses only public state and one's own cards. All candidate placements
// are quotes on a detached state; the real engine still validates every action.
import * as G from './game-core.js?v=production50';
export const REGIONAL_GOAL_IDS=Object.freeze(['C01','C05',G.COASTAL_GOAL_ID,G.CAPITAL_GOAL_ID,...G.DISTRICT_GOAL_SPECS.map(g=>g.id)]);
const zones={C01:G.FARM_DISTRICTS,C05:['missionbay'],[G.COASTAL_GOAL_ID]:G.COASTAL_GOAL_DISTRICTS,[G.CAPITAL_GOAL_ID]:G.DISTRICTS.filter(d=>d.buildable).map(d=>d.id),...Object.fromEntries(G.DISTRICT_GOAL_SPECS.map(g=>[g.id,G.districtGoalEligibleDistricts(g)]))};
const standards=['std_fire','std_clinic','std_police'];
const distanceCache=new Map();
export function workerDistance(from,to){
 const key=from+'|'+to;if(distanceCache.has(key))return distanceCache.get(key);
 const seen=new Set([from]),queue=[[from,0]];
 while(queue.length){const [id,n]=queue.shift();if(id===to){distanceCache.set(key,n);return n;}
  for(const next of G.districtNeighbors(id))if(!seen.has(next)&&G.districtById(next)?.passable!==false){seen.add(next);queue.push([next,n+1]);}
 }
 return 99;
}
function freightDistance(s,from,to,yards){
 const seen=new Set(),queue=[[from,0]];
 while(queue.length){queue.sort((a,b)=>a[1]-b[1]);const [d,cost]=queue.shift();if(seen.has(d))continue;seen.add(d);if(d===to)return cost;
  for(const n of G.deliveryNeighbors(d))if(!seen.has(n))queue.push([n,cost+G.freightRoadEdgeCost(s,d,n,yards)]);
 }
 return 99;
}
const isTarget=(goal,d,id)=>zones[goal]?.includes(d)&&(goal!=='C01'||G.projectTypes(id).includes('Жилое'))&&(goal!==G.CAPITAL_GOAL_ID||G.isCapitalGoalProject(id))&&(!G.districtGoalSpec(goal)||G.districtGoalMatchesProject(G.districtGoalSpec(goal),d,id));
function remainder(project,c){const a=[...project.materials];for(const m of c.materialsDelivered??[]){const i=a.indexOf(m);if(i>=0)a.splice(i,1);}return a}
const family=id=>['std_fire','firehouse'].includes(id)?'fire':['std_police','police'].includes(id)?'police':['std_clinic','clinic'].includes(id)?'clinic':null;
const nearest=(workers,d)=>workers.map((w,index)=>{const distance=workerDistance(w.districtId,d);return {index,distance,finish:(w.availableRound??0)+Math.max(0,distance-1)};}).sort((a,b)=>a.finish-b.finish||a.distance-b.distance||a.index-b.index)[0];
function makeQuotes(s,p){
 const workers=G.playerWorkers(s,p).filter(w=>!w.jailed).map(w=>({...w,availableRound:s.round+Number(s.phase==='development'&&w.used)}));if(!workers.length)return null;
 const probe=structuredClone(s);
 probe.phase='development';probe.developmentPlayer=p;probe.developmentComplete=false;probe.activationMainActionUsed=false;probe.players[p].workersLeft=3;
 const worker=probe.players[p].workers.find(w=>w.id===workers[0].id);worker.used=false;
 probe.activeWorkerId=worker.id;probe.players[p].capital=9999;
 const yards=G.completedLiveryDistricts(s),costs=new Map();
 function delivery(d,materials){
  if(!materials.length)return 0;
  if(!costs.has(d))costs.set(d,Math.min(...G.LOGISTICS_NODES.map(n=>freightDistance(s,n.districtId,d,yards))));
  // Ordinary list prices plus hire, nearest legal source road cost and a
  // conservative extra loading allowance. A forecast, not free stock.
  return materials.reduce((sum,m)=>sum+(G.RESOURCE_PRICES[m]??2),0)+Math.ceil(materials.length/3)*(1+costs.get(d))+1;
 }
 function quote(id,d,purchase=0){
  const card=G.projectById(id);if(!card||card.retired||card.id==='workers_complex')return null;
  worker.districtId=d;
  if(!G.isStandardProject(id)&&!probe.players[p].portfolio.includes(id))probe.players[p].portfolio.push(id);
  const c=G.constructionEligibility(probe,p,id,d,{useBureauContract:false});if(!c.ok)return null;
  const carrier=delivery(d,card.materials),cash=c.cost+carrier+purchase;
  return {id,district:d,buildCost:c.cost,deliveryCost:carrier,cost:cash,purchase,materials:card.materials.length,annual:card.income??0,vp:card.prestige??0,family:family(id)};
 }
 return {workers,quote,delivery};
}
// A legal plan across up to three candidate buildings, with distinct card
// copies, real land restrictions, free slots and representative movement.
// One public-market card can be included at a cautious price; it is not
// reserved, and all plans are recomputed after the actual tender.
export function regionalGoalPlan(s,p,goalId,{allowMarket=false}={}){
 if(!REGIONAL_GOAL_IDS.includes(goalId))return null;
 const goal=G.cityGoalById(goalId),initial=G.cityGoalEvaluation(s,p,goalId);
 if(initial.complete)return {goalId,steps:[],actions:0,cost:0,expectedRound:s.round,score:20+goal.reward.prestige+goal.reward.capital*.3};
 const spec=G.districtGoalSpec(goalId);
 const covered=new Set(spec?.distinctDistricts?s.constructions.filter(c=>c.playerId===p&&c.status==='complete'&&G.districtGoalMatchesProject(spec,c.districtId,c.projectId)).map(c=>c.districtId):[]);
 const ctx=makeQuotes(s,p);if(!ctx)return null;
 const player=s.players[p],remainingYears=G.MAX_ROUNDS-s.round;
 const slots=s.phase==='development'?Math.max(0,3-((s.developmentSlotsUsed||[])[p]??0)):ctx.workers.length;
 const maxActions=Math.max(0,slots+remainingYears*ctx.workers.length);
 // Confirmed income only; no assumed future sales, prizes, loans or wins in tenders.
 const income=G.roundIncome(s,p),cashBudget=player.capital+remainingYears*income;
 let sites=[];
 const choices=player.portfolio.map((id,i)=>({id,key:'hand:'+i,kind:'hand',purchase:0}));
 if(goalId!=='C01')for(const id of standards)choices.push({id,key:'standard:'+id,kind:'standard',purchase:0});
 if(allowMarket)for(const m of s.market??[])if(m&&!m.sold){
  const price=G.openingPrice(m)+1;
  if(player.capital>=price+5)choices.push({id:m.id,key:'market:'+m.uid,kind:'market',purchase:price});
 }
 for(const option of choices)for(const d of zones[goalId]){
  if(covered.has(d)||!isTarget(goalId,d,option.id))continue;
  const q=ctx.quote(option.id,d,option.purchase);if(!q)continue;
  sites.push({...q,...option});
 }
 for(const c of s.constructions.filter(c=>c.playerId===p&&c.status==='under-construction'&&!covered.has(c.districtId)&&isTarget(goalId,c.districtId,c.projectId))){
  const q=G.projectById(c.projectId),materials=remainder(q,c);
  sites.push({id:c.projectId,district:c.districtId,key:'pending:'+c.id,kind:'pending',pendingId:c.id,cost:ctx.delivery(c.districtId,materials),deliveryCost:ctx.delivery(c.districtId,materials),materials:materials.length,annual:q.income??0,vp:q.prestige??0,purchase:0,family:family(c.projectId)});
 }
 if(!sites.length)return null;
 const evaluation=steps=>{
  const replacements=new Map(steps.filter(x=>x.kind==='pending').map(x=>[x.pendingId,x]));
  const constructions=s.constructions.map(c=>replacements.has(c.id)?{...c,status:'complete'}:c);
  for(const [i,t] of steps.entries())if(t.kind!=='pending')constructions.push({id:'regional-plan-'+i,projectId:t.id,districtId:t.district,playerId:p,status:'complete'});
  return G.cityGoalEvaluation({...s,constructions},p,goalId);
 };
 const rank=x=>2*(x.expectedRound-s.round)+x.actions*2+x.cost*.3-x.steps.reduce((sum,t)=>sum+t.vp*.40+t.annual*Math.max(0,remainingYears-1)*.22,0)+(x.marketUsed?1.5:0);
 let beam=[{steps:[],workers:ctx.workers.map(w=>({...w})),actions:0,cost:0,marketUsed:false,expectedRound:s.round}],best=null;
 const maxDepth=Math.min(3,maxActions);
 for(let depth=1;depth<=maxDepth;depth++){
  const next=[];
  for(const a of beam)for(const site of sites){
   if(site.kind==='market'&&a.marketUsed)continue;
   if(site.kind!=='standard'&&a.steps.some(x=>x.key===site.key))continue;
   const built=a.steps.filter(x=>x.kind!=='pending'&&x.district===site.district);
   if(site.kind!=='pending'&&(built.length+G.districtConstructionCount(s,site.district)>=(s.districts[site.district]?.sites??0)||site.family&&built.some(x=>x.family===site.family)))continue;
   if((['C01',G.COASTAL_GOAL_ID].includes(goalId)||G.districtGoalSpec(goalId)?.distinctDistricts)&&a.steps.some(x=>x.district===site.district))continue;
   const workers=a.workers.map(w=>({...w}));let moves=0,workerId=null,workerIndex=null,buildRound=s.round;
   if(site.kind!=='pending'){
    const n=nearest(workers,site.district);if(!n||n.distance===99)continue;
    moves=Math.max(0,n.distance-1);workerId=workers[n.index].id;workerIndex=n.index;buildRound=n.finish;workers[n.index].districtId=site.district;
   }
   const actions=a.actions+moves+Math.max(1,Math.ceil(site.materials/3)),cost=a.cost+site.cost;
   if(actions>maxActions||cost+2>cashBudget)continue;
   const budgetRound=s.round+(income>0?Math.ceil(Math.max(0,cost+2-player.capital)/income):0);
   const expectedRound=Math.max(a.expectedRound,buildRound+(site.materials>3?1:0),budgetRound,s.round+Math.max(0,Math.ceil((actions-slots)/ctx.workers.length)));
   if(expectedRound>G.MAX_ROUNDS)continue;
   if(workerIndex!==null)workers[workerIndex].availableRound=Math.max(buildRound,budgetRound)+1;
   const b={steps:[...a.steps,{...site,moves,workerId,buildRound:Math.max(buildRound,budgetRound)}],workers,actions,cost,marketUsed:a.marketUsed||site.kind==='market',expectedRound};
   const e=evaluation(b.steps);b.progress=e.progress;
   if(e.complete){if(!best||rank(b)<rank(best))best=b;}else next.push(b);
  }
  // Deterministic bounded beam: prefer actual progress and low estimated
  // time / cost, while retaining alternatives across distinct combinations.
  next.sort((a,b)=>b.progress-a.progress||rank(a)-rank(b));
  const distinct=new Set();beam=next.filter(x=>{const key=x.steps.map(t=>t.key+':'+t.district).sort().join('|');if(distinct.has(key))return false;distinct.add(key);return true;}).slice(0,32);
  if(!beam.length)break;
 }
 if(!best)return null;
 const {steps,actions,cost,expectedRound,marketUsed}=best;
 // Earned reward discounted by actual number of activations and waiting
 // years. Building residual value matters; a promise is not a free prize.
 const score=11+goal.reward.prestige+goal.reward.capital*.30-1.25*actions-.13*cost-1.1*(expectedRound-s.round)
   +steps.reduce((sum,t)=>sum+t.vp*.35+t.annual*.25*remainingYears,0)-(marketUsed?1.5:0);
 return {goalId,steps,actions,cost,expectedRound,score,marketUsed};
}
// For geographically restricted or concession projects in hand, look beyond
// the current worker neighbourhood and compare ordinary cash/road costs and
// time. No special "build in the west" multiplier.
export function regionalInvestmentPlans(s,p){
 if(s.round>=G.MAX_ROUNDS||s.players[p].capital<8||!s.players[p].portfolio.some(id=>G.projectById(id)?.allowedDistricts||G.projectById(id)?.freeLandDistricts?.length))return [];
 const ctx=makeQuotes(s,p);if(!ctx)return [];
 const out=[];
 for(const id of new Set(s.players[p].portfolio)){
  const card=G.projectById(id);
  if(!card?.allowedDistricts&&!card?.freeLandDistricts?.length)continue;
  const targets=card.allowedDistricts??G.DISTRICTS.filter(d=>d.buildable).map(d=>d.id);
  const options=targets.flatMap(d=>{const q=ctx.quote(id,d);if(!q)return [];
   const n=nearest(ctx.workers,d);if(!n||n.distance===99)return [];
   const moves=Math.max(0,n.distance-1),value=6+q.vp*2.2+q.annual*(G.MAX_ROUNDS-s.round)-q.cost-moves*2;
   return [{...q,moves,workerId:ctx.workers[n.index].id,value}];
  }).sort((a,b)=>b.value-a.value||a.moves-b.moves||a.cost-b.cost);
  if(options[0]?.moves>0&&options[0].value>=0)out.push(options[0]);
 }
 return out;
}
