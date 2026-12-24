// A recipient can be visited repeatedly during a single route. A drop belongs
// to one specific visit; quotas/progress are aggregated across all visits.
export function targetAssignment(drops,kind,id){
  const found=(drops||[]).filter(d=>d.kind===kind&&d.id===id);
  if(found.length<=1)return found[0];
  return {kind,id,materials:found.flatMap(d=>d.materials||[]),
    goodsSourceIds:found.flatMap(d=>d.goodsSourceIds||[]),
    warehouseContributions:found.flatMap(d=>d.warehouseContributions||[])};
}
export function dropForVisit(drops,kind,id,routeIndex){
  let drop=drops.find(d=>d.kind===kind&&d.id===id&&d.routeIndex===routeIndex);
  if(!drop){drop={kind,id,routeIndex,materials:[]};drops.push(drop);}
  return drop;
}
