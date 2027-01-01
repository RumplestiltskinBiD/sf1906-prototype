// Phase II recovery scoring only. Pure preview, explicit one-time settlement.
// The caller supplies its own catalog so legacy and OFFICE saves use the
// correct stock types without inventing supplies or copying project recipes.
export const RECOVERY_SCORE_RULES=Object.freeze({buildingVp:1,stockVp:1,contrabandVp:0});
const materialTypes=new Set(['Lumber','Masonry','Steel']);
const validMaterials=(arr,capacity)=>Array.isArray(arr)?arr.filter(x=>materialTypes.has(x)).slice(0,Math.max(0,capacity)):[];

export function ownedLegalRecoveryStock(game,construction,G){
 if(construction?.status!=='complete'||!G.projectById(construction.projectId))return [];
 const c=construction,items=[];
 if(G.isWarehouseConstruction(c))items.push(...(typeof G.coldStorageActive==='function'?(c.warehouseInventory||[]).filter(x=>materialTypes.has(x)||G.PINK_GOODS.includes(x)).slice(0,G.warehouseStorageCapacity(c)):validMaterials(c.warehouseInventory,G.warehouseStorageCapacity(c))));
 if(G.INDUSTRIAL_PRODUCTION?.[c.projectId]){
  const type=G.INDUSTRIAL_PRODUCTION[c.projectId].resource;
  items.push(...validMaterials(c.industrialInventory,G.industrialProductionCapacity(game,c)).filter(x=>x===type));
 }
 // Stored fuel is real; the once/year consumed wood displayed on a bakery
 // tile is a marker, and already-delivered construction cubes are not stock.
 if(c.projectId==='bakery')items.push(...validMaterials(c.bakeryInventory,1).filter(x=>x==='Lumber'));
 let pink=[];
 if(typeof G.pinkInventory==='function')pink=G.pinkInventory(c);
 else if(c.projectId==='brewery')pink=G.beerInventory(c);
 else if(c.projectId==='steam_bakery')pink=G.breadInventory(c);
 items.push(...pink.filter(x=>G.PINK_GOODS.includes(x)));
 return items;
}
export function recoveryScoringResults(game,simulation,G,districtIds){
 if(!simulation?.done||simulation.queue?.length)return {ok:false,reason:'simulation-incomplete',entries:[],players:[]};
 if(!simulation.nodes||districtIds.some(id=>!simulation.nodes[id]||
  !['intact','damaged','destroyed'].includes(simulation.nodes[id].quake)||typeof simulation.nodes[id].burning!=='boolean'))return {ok:false,reason:'invalid-simulation',entries:[],players:[]};
 if(!Array.isArray(game?.players)||!Array.isArray(game?.constructions))return {ok:false,reason:'invalid-game',entries:[],players:[]};
 const seen=new Set(),paid=!!game.catastropheRecoveryScored;
 const entries=game.constructions.filter(c=>{
  if(c.id==null||seen.has(c.id)||c.status!=='complete'||!G.projectById(c.projectId)||!game.players[c.playerId]||!districtIds.includes(c.districtId))return false;
  seen.add(c.id);return true;
 }).map(c=>{
  const d=simulation.nodes[c.districtId],survived=d.quake!=='destroyed'&&!d.burning;
  const stock=ownedLegalRecoveryStock(game,c,G);
  const buildingVp=survived?RECOVERY_SCORE_RULES.buildingVp:0;
  // Registered property guarantees this same base point if destroyed.
  // A prior deed award or our own combined award must never award it twice.
  const deedVp=!survived&&c.propertyTitleRegistered?RECOVERY_SCORE_RULES.buildingVp:0;
  const stockVp=survived?stock.length*RECOVERY_SCORE_RULES.stockVp:0;
  const buildingPayable=paid||c.propertyTitleVpAwarded?0:buildingVp+deedVp;
  const stockPayable=paid?0:stockVp;
  return {constructionId:c.id,projectId:c.projectId,playerId:c.playerId,districtId:c.districtId,
   survived,quake:d.quake,burned:d.burning,stock,stockLost:survived?0:stock.length,buildingVp,deedVp,stockVp,
   buildingPayable,stockPayable,payable:buildingPayable+stockPayable};
 });
 const players=game.players.map((p,i)=>{
  const items=entries.filter(e=>e.playerId===i),buildingVp=items.reduce((n,e)=>n+e.buildingVp,0),deedVp=items.reduce((n,e)=>n+e.deedVp,0),stockVp=items.reduce((n,e)=>n+e.stockVp,0);
  return {playerId:i,name:p.name,survivingBuildings:items.filter(x=>x.survived).length,lostBuildings:items.filter(x=>!x.survived).length,
   survivingStock:items.reduce((n,e)=>n+(e.survived?e.stock.length:0),0),lostStock:items.reduce((n,e)=>n+e.stockLost,0),
   buildingVp,deedVp,stockVp,totalVp:buildingVp+deedVp+stockVp,pendingVp:items.reduce((n,e)=>n+e.payable,0),currentVP:p.prestige??0};
 });
 return {ok:true,entries,players,alreadyScored:paid,totalVp:players.reduce((n,p)=>n+p.totalVp,0),pendingVp:players.reduce((n,p)=>n+p.pendingVp,0)};
}
export function awardRecoveryScoring(game,simulation,G,districtIds){
 const preview=recoveryScoringResults(game,simulation,G,districtIds);
 if(!preview.ok)return preview;
 if(preview.alreadyScored)return {...preview,awards:[],prestige:0};
 for(const entry of preview.entries){
  const c=game.constructions.find(x=>x.id===entry.constructionId);
  if(c.propertyTitleRegistered&&(entry.buildingVp||entry.deedVp))c.propertyTitleVpAwarded=true;
 }
 for(const p of preview.players){
  if(!p.pendingVp)continue;
  game.players[p.playerId].prestige=(game.players[p.playerId].prestige||0)+p.pendingVp;
  if(Array.isArray(game.log))game.log.push({cls:'good',msg:game.players[p.playerId].name+': помощь восстановлению города — +'+p.pendingVp+' VP за выжившие здания, сохранившиеся запасы и гарантии прав собственности.'});
 }
 game.catastropheRecoveryScored=true;
 return {...preview,awards:preview.entries.filter(e=>e.payable>0),prestige:preview.pendingVp};
}
