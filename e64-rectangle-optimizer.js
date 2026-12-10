
// Deterministic rectangle-first experiment. Coordinates and all sizes are mm.
const GAP=6,MARGIN=3,LABEL=10;
const PANELS=[{x:25,y:25,w:269,h:269},{x:306,y:25,w:288,h:269},{x:606,y:25,w:269,h:269},{x:25,y:306,w:269,h:269},{x:306,y:306,w:288,h:269},{x:606,y:306,w:269,h:269}];
const defs=BASE.districts,byId=Object.fromEntries(defs.map(d=>[d.id,d]));
const links=defs.flatMap(d=>d.adjacent.filter(n=>d.id<n).map(n=>[d.id,n]));
const overlaps=(a,b)=>a.x<b.x+b.w-1e-7&&a.x+a.w>b.x+1e-7&&a.y<b.y+b.h-1e-7&&a.y+a.h>b.y+1e-7;
const encloses=(a,b)=>a.x<=b.x+1e-7&&a.y<=b.y+1e-7&&a.x+a.w>=b.x+b.w-1e-7&&a.y+a.h>=b.y+b.h-1e-7;
const rnd=(seed)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
function options(d,dia){
 if(!d.slots){let sizes=d.id==='park'?[[135,32],[160,28],[110,42]]:d.id==='presidio'?[[75,62],[100,45],[55,80]]:[[55,45],[70,36],[42,60]];return sizes.map(([w,h])=>({w,h,items:[]}))}
 const raw=BASE.objects.filter(o=>o.district===d.id),hexD=dia+1/Math.cos(Math.PI/6),tiles=raw.filter(o=>o.type===0),others=raw.filter(o=>o.type!==0);
 const variants=[];
 for(const vertical of [false,true]){
  const items=[...tiles.map(o=>({...o,w:hexD*Math.cos(Math.PI/6),h:hexD})),...others.map(o=>o.type===2?({...o,w:vertical?24:72,h:vertical?72:24,layout:0}):({...o}))];
  // Enumerate all row partitions; same-size tiles need not be permuted.
  const seen=new Set(),rows=[];
  function rec(i){
   if(i===items.length){
    const R=rows.map(row=>({row:[...row],w:row.reduce((a,o)=>a+o.w,0)+GAP*(row.length-1),h:Math.max(...row.map(o=>o.h))}));
    const w=Math.max(...R.map(r=>r.w))+2*MARGIN,h=R.reduce((a,r)=>a+r.h,0)+GAP*(R.length-1)+2*MARGIN+LABEL;
    if(w>288||h>269)return;
    const k=w.toFixed(5)+'/'+h.toFixed(5);
    if(seen.has(k))return;seen.add(k);
    let y=MARGIN+LABEL,placed=[];
    // Put tile-rich rows first; keep labels and fixed cutout dimensions.
    R.sort((a,b)=>b.row.filter(o=>o.type===0).length-a.row.filter(o=>o.type===0).length);
    for(const r of R){let x=(w-r.w)/2;for(const o of r.row){placed.push({...o,x:x+o.w/2,y:y+r.h/2});x+=o.w+GAP}y+=r.h+GAP}
    variants.push({w,h,items:placed});return;
   }
   for(let j=0;j<rows.length;j++){rows[j].push(items[i]);rec(i+1);rows[j].pop()}
   rows.push([items[i]]);rec(i+1);rows.pop();
  }rec(0);
 }
 // Pareto frontier; ties prefer the more compact arrangement.
 return variants.filter((a,i)=>!variants.some((b,j)=>j!==i&&b.w<=a.w+1e-7&&b.h<=a.h+1e-7&&(b.w<a.w-1e-7||b.h<a.h-1e-7))).sort((a,b)=>a.w*a.h-b.w*b.h);
}
function splitFree(free,r){
 let out=[];for(const f of free){if(!overlaps(f,r)){out.push(f);continue}
 if(r.x>f.x+1e-7)out.push({x:f.x,y:f.y,w:r.x-f.x,h:f.h});
 if(r.x+r.w<f.x+f.w-1e-7)out.push({x:r.x+r.w,y:f.y,w:f.x+f.w-r.x-r.w,h:f.h});
 if(r.y>f.y+1e-7)out.push({x:f.x,y:f.y,w:f.w,h:r.y-f.y});
 if(r.y+r.h<f.y+f.h-1e-7)out.push({x:f.x,y:r.y+r.h,w:f.w,h:f.y+f.h-r.y-r.h});
 }return out.filter((a,i)=>a.w>1&&a.h>1&&!out.some((b,j)=>i!==j&&encloses(b,a)&&(!encloses(a,b)||j<i)));
}
const center=r=>[r.x+r.w/2,r.y+r.h/2];
function dist(a,b){return Math.hypot(Math.max(0,a.x-b.x-b.w,b.x-a.x-a.w),Math.max(0,a.y-b.y-b.h,b.y-a.y-a.h))}
function target(d){return [55+(d.label[0]-178)/566*760,65+(d.label[1]-118)/389*460]}
function quality(blocks){
 const map=Object.fromEntries(blocks.map(r=>[r.id,r]));
 let geo=0,adj=0,dir=0,near=0;
 for(const d of defs){const r=map[d.id];if(!r)continue;let c=center(r),t=target(d);geo+=Math.hypot(c[0]-t[0],c[1]-t[1]);}
 for(const [a,b] of links){if(!map[a]||!map[b])continue;adj+=dist(map[a],map[b]);if(dist(map[a],map[b])<15)near++;let c=center(map[a]),e=center(map[b]),t=target(byId[a]),u=target(byId[b]),x=e[0]-c[0],y=e[1]-c[1],xx=u[0]-t[0],yy=u[1]-t[1];dir+=1-(x*xx+y*yy)/(Math.hypot(x,y)*Math.hypot(xx,yy)||1);}
 let minx=Math.min(...blocks.map(r=>r.x)),maxx=Math.max(...blocks.map(r=>r.x+r.w)),miny=Math.min(...blocks.map(r=>r.y)),maxy=Math.max(...blocks.map(r=>r.y+r.h));
 return {geo:geo/defs.length,adj:adj/links.length,direction:dir/links.length,near,area:blocks.reduce((a,b)=>a+b.w*b.h,0),bounds:[minx,miny,maxx,maxy]};
}
function solve(dia,profile,iterations,seed){
 const random=rnd(seed),opts=Object.fromEntries(defs.map(d=>[d.id,options(d,dia)]));
 let best=null,success=0,bestPartial=null;
 for(let attempt=0;attempt<iterations;attempt++){
  const free=PANELS.map(f=>({...f}));let placed=[],f=free;
  const order=defs.map(d=>({d,key:Math.sqrt(opts[d.id][0].w*opts[d.id][0].h)*(0.55+random()*.9)+(profile==='geography'?30:10)*random()})).sort((a,b)=>b.key-a.key).map(x=>x.d);
  for(const d of order){
   const t=target(d),choices=[];
   for(const v of opts[d.id])for(const box of f){
    if(v.w>box.w+1e-7||v.h>box.h+1e-7)continue;
    const xx=[box.x,box.x+box.w-v.w,Math.max(box.x,Math.min(box.x+box.w-v.w,t[0]-v.w/2))];
    const yy=[box.y,box.y+box.h-v.h,Math.max(box.y,Math.min(box.y+box.h-v.h,t[1]-v.h/2))];
    for(const x of xx)for(const y of yy){const r={id:d.id,x,y,w:v.w,h:v.h,items:v.items};let c=center(r);
     let geo=Math.hypot(c[0]-t[0],c[1]-t[1]),adj=0,dir=0,non=0;
     for(const p of placed){
      let gap=dist(r,p);
      if(d.adjacent.includes(p.id)){adj+=gap;let pc=center(p),pt=target(byId[p.id]);dir+=1-((pc[0]-c[0])*(pt[0]-t[0])+(pc[1]-c[1])*(pt[1]-t[1]))/(Math.hypot(pc[0]-c[0],pc[1]-c[1])*Math.hypot(pt[0]-t[0],pt[1]-t[1])||1);}
      else if(gap<8)non+=8-gap;
     }
     let fragmentation=Math.min(box.w-v.w,box.h-v.h)*.7+Math.max(box.w-v.w,box.h-v.h)*.09;
     const score=geo*(profile==='geography'?1.35:.65)+adj*(profile==='geography'?.65:.38)+dir*22+non*.4+fragmentation+v.w*v.h*.001+random()*(attempt%3===0?38:14);
     choices.push({r,score});
    }
   }
   if(!choices.length)break;
   choices.sort((a,b)=>a.score-b.score);
   const r=choices[0].r;placed.push(r);f=splitFree(f,r);
  }
  if(!bestPartial||placed.length>bestPartial.length)bestPartial=placed;
  if(placed.length!==defs.length)continue;
  success++;
  const q=quality(placed),score=(profile==='geography'?q.geo*1.3+q.adj*1.4+q.direction*100:q.geo*.6+q.adj+q.direction*65+q.area*.0004);
  if(!best||score<best.score)best={dia,profile,score,blocks:placed,quality:q};
 }
 return {dia,profile,iterations,success,best,partial:bestPartial?.length||0,options:Object.fromEntries(defs.map(d=>[d.id,opts[d.id].length]))};
}
function verify(layout){
 const bs=layout.blocks,errors=[];
 if(bs.length!==21||new Set(bs.map(b=>b.id)).size!==21)errors.push('district count');
 let ids=[],counts=[0,0,0];
 for(const r of bs){if(!PANELS.some(p=>encloses(p,r)))errors.push('panel '+r.id);for(const q of bs)if(r.id<q.id&&overlaps(r,q))errors.push('overlap '+r.id+'/'+q.id);
  for(const o of r.items){ids.push(o.id);counts[o.type]++;const ob={x:r.x+o.x-o.w/2,y:r.y+o.y-o.h/2,w:o.w,h:o.h};if(!encloses(r,ob))errors.push('outside '+o.id);
   for(const z of r.items)if(o.id<z.id){const zb={x:r.x+z.x-z.w/2,y:r.y+z.y-z.h/2,w:z.w,h:z.h};if(dist(ob,zb)<GAP-1e-6)errors.push('gap '+o.id+'/'+z.id)}
  }
 }
 if(ids.length!==96||new Set(ids).size!==96||counts.join(',')!=='70,8,18')errors.push('component count');
 if(links.length!==47)errors.push('graph');
 return {errors,counts,links:links.length};
}

function foldOK(r){
 for(const o of r.items){let x=r.x+o.x-o.w/2,y=r.y+o.y-o.h/2;
 if([300,600].some(f=>x<f+6-1e-7&&x+o.w>f-6+1e-7)||y<306-1e-7&&y+o.h>294+1e-7)return false;
 }return true
}
function solveGeo(dia,iterations,seed){
 const random=rnd(seed),opts=Object.fromEntries(defs.map(d=>[d.id,options(d,dia).filter(v=>!d.slots||Math.max(v.w/v.h,v.h/v.w)<2.8)]));
 const bounds={x:25,y:25,w:850,h:550};
 let best=null,success=0,partial=0;
 for(let attempt=0;attempt<iterations;attempt++){
  let free=[bounds],placed=[];
  const order=defs.map(d=>({d,key:(d.slots?Math.sqrt(opts[d.id][0].w*opts[d.id][0].h):115)*(0.65+random()*.7)+(d.id==='presidio'||d.id==='park'?35:0)})).sort((a,b)=>b.key-a.key).map(x=>x.d);
  for(const d of order){
   const t=target(d);let pick=null;
   for(const v of opts[d.id])for(const box of free){
    if(v.w>box.w+1e-7||v.h>box.h+1e-7)continue;
    const clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
    const xx=[box.x,box.x+box.w-v.w,clamp(t[0]-v.w/2,box.x,box.x+box.w-v.w)];
    const yy=[box.y,box.y+box.h-v.h,clamp(t[1]-v.h/2,box.y,box.y+box.h-v.h)];
    // Include fold-compatible positions at component edges, not district edges.
    for(const o of v.items){
      for(const f of [300,600]){xx.push(f-6-o.x-o.w/2,f+6-o.x+o.w/2)}
      yy.push(294-o.y-o.h/2,306-o.y+o.h/2)
    }
    const xs=[...new Set(xx.map(x=>+x.toFixed(5)))].filter(x=>x>=box.x-1e-5&&x+v.w<=box.x+box.w+1e-5),ys=[...new Set(yy.map(y=>+y.toFixed(5)))].filter(y=>y>=box.y-1e-5&&y+v.h<=box.y+box.h+1e-5);
    // Keep exact values where rounding would cross a fold.
    const candidatesX=[...new Set(xx)].filter(x=>x>=box.x-1e-7&&x+v.w<=box.x+box.w+1e-7),candidatesY=[...new Set(yy)].filter(y=>y>=box.y-1e-7&&y+v.h<=box.y+box.h+1e-7);
    for(const x of candidatesX)for(const y of candidatesY){let r={id:d.id,x,y,w:v.w,h:v.h,items:v.items};if(!foldOK(r))continue;
      let c=center(r),geo=Math.hypot(c[0]-t[0],c[1]-t[1]),adj=0,dir=0,non=0;
      for(const p of placed){let gap=dist(r,p);if(d.adjacent.includes(p.id)){adj+=gap;let pc=center(p),pt=target(byId[p.id]);dir+=1-((pc[0]-c[0])*(pt[0]-t[0])+(pc[1]-c[1])*(pt[1]-t[1]))/(Math.hypot(pc[0]-c[0],pc[1]-c[1])*Math.hypot(pt[0]-t[0],pt[1]-t[1])||1);}else if(gap<8)non+=8-gap}
      let score=geo*1.6+adj*.95+dir*36+non*.5+Math.min(box.w-v.w,box.h-v.h)*.28+v.w*v.h*.001+random()*(attempt%3===0?36:14);
      if(!pick||score<pick.score)pick={r,score};
    }
   }
   if(!pick)break;placed.push(pick.r);free=splitFree(free,pick.r);
  }
  partial=Math.max(partial,placed.length);if(placed.length!==defs.length)continue;
  success++;let q=quality(placed),score=q.geo*1.8+q.adj*1.5+q.direction*110;
  if(!best||score<best.score)best={dia,profile:'geography-crossfold',score,blocks:placed,quality:q};
 }
 return {dia,profile:'geography-crossfold',iterations,success,partial,best}
}
function verifyGeo(l){
 let b=l.blocks,err=[],counts=[0,0,0],ids=[];
 const bound={x:25,y:25,w:850,h:550};
 for(const r of b){if(!encloses(bound,r)||!foldOK(r))err.push('board/fold '+r.id);for(const q of b)if(r.id<q.id&&overlaps(r,q))err.push('overlap '+r.id+'/'+q.id);
 for(const o of r.items){counts[o.type]++;ids.push(o.id);let ob={x:r.x+o.x-o.w/2,y:r.y+o.y-o.h/2,w:o.w,h:o.h};if(!encloses(r,ob))err.push('outside '+o.id);
 for(const z of r.items)if(o.id<z.id){let zb={x:r.x+z.x-z.w/2,y:r.y+z.y-z.h/2,w:z.w,h:z.h};if(dist(ob,zb)<GAP-1e-6)err.push('gap '+o.id+'/'+z.id)}
 }}
 if(b.length!==21||new Set(b.map(r=>r.id)).size!==21||ids.length!==96||new Set(ids).size!==96||counts.join(',')!=='70,8,18')err.push('counts');
 return {errors:err,counts,links:links.length}
}

function grouped50(iterations,seed){
 const random=rnd(seed),dia=50,opts=Object.fromEntries(defs.map(d=>[d.id,options(d,dia)]));
 // Keep large-scale geography: no northern district can drift to the south,
 // and western/eastern districts stay in their natural columns.
 const allowed={presidio:[0],marina:[1],northbeach:[2],chinatown:[2,1],pacific:[1,0],financial:[2],soma:[2,5],civic:[1,4],western:[0,1],innerrichmond:[0],outerrichmond:[0],haight:[1,3,4],innersunset:[3,4],sunset:[3],mission:[4,5],missionbay:[5,2],potrero:[5],noe:[4,3],bernal:[4,5],park:[0,3],twinpeaks:[3,4]};
 const desired={presidio:[200,85],marina:[425,75],northbeach:[690,75],chinatown:[690,170],pacific:[460,160],financial:[800,205],soma:[740,300],civic:[510,270],western:[370,245],innerrichmond:[200,200],outerrichmond:[85,200],haight:[365,340],innersunset:[225,390],sunset:[90,455],mission:[550,390],missionbay:[780,365],potrero:[790,500],noe:[405,495],bernal:[580,520],park:[150,275],twinpeaks:[265,525]};
 let best=null,success=0,partial=0;
 for(let attempt=0;attempt<iterations;attempt++){
  let free=PANELS.map((f,i)=>({...f,panel:i})),placed=[];
  const order=defs.map(d=>({d,k:(Math.sqrt(opts[d.id][0].w*opts[d.id][0].h)*(.65+random()*.7))+ (allowed[d.id].length===1?35:0)+(d.slots===0?45:0)})).sort((a,b)=>b.k-a.k).map(x=>x.d);
  for(const d of order){
   const t=desired[d.id];let pick=null;
   for(const v of opts[d.id])for(const box of free){
    if(!allowed[d.id].includes(box.panel)||v.w>box.w+1e-7||v.h>box.h+1e-7)continue;
    const clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
    const xx=[box.x,box.x+box.w-v.w,clamp(t[0]-v.w/2,box.x,box.x+box.w-v.w)];
    const yy=[box.y,box.y+box.h-v.h,clamp(t[1]-v.h/2,box.y,box.y+box.h-v.h)];
    for(const x of xx)for(const y of yy){let r={id:d.id,x,y,w:v.w,h:v.h,items:v.items};let c=center(r),geo=Math.hypot(c[0]-t[0],c[1]-t[1]),adj=0,dir=0;
      for(const p of placed)if(d.adjacent.includes(p.id)){adj+=dist(r,p);let pc=center(p),pt=desired[p.id];dir+=1-((pc[0]-c[0])*(pt[0]-t[0])+(pc[1]-c[1])*(pt[1]-t[1]))/(Math.hypot(pc[0]-c[0],pc[1]-c[1])*Math.hypot(pt[0]-t[0],pt[1]-t[1])||1);}
      let ratio=Math.max(v.w/v.h,v.h/v.w);
      let score=geo*(.65+random()*.35)+adj*.65+dir*24+Math.min(box.w-v.w,box.h-v.h)*.9+Math.max(0,ratio-2)*18+v.w*v.h*.001+random()*30;
      if(!pick||score<pick.score)pick={r,score};
    }
   }
   if(!pick)break;placed.push(pick.r);
   free=splitFree(free,pick.r).map(f=>({...f,panel:PANELS.findIndex(p=>encloses(p,f))}));
  }
  partial=Math.max(partial,placed.length);if(placed.length!==defs.length)continue;
  success++;let q=quality(placed),score=q.geo*1.6+q.adj*1.4+q.direction*120;
  if(!best||score<best.score)best={dia,profile:'geography-regional',score,blocks:placed,quality:q};
 }
 return {dia,profile:'geography-regional',iterations,success,partial,best}
}

function regionalSections(dia,seed){
 const random=rnd(seed),opts=Object.fromEntries(defs.map(d=>[d.id,options(d,dia)]));
 const allowed={presidio:[0],marina:[1],northbeach:[2],chinatown:[2,1],pacific:[1,0],financial:[2],soma:[2,5],civic:[1,4],western:[0,1],innerrichmond:[0],outerrichmond:[0],haight:[1,3,4],innersunset:[3,4],sunset:[3],mission:[4,5],missionbay:[5,2],potrero:[5],noe:[4,3],bernal:[4,5],park:[0,3],twinpeaks:[3,4]};
 const desired={presidio:[200,85],marina:[425,75],northbeach:[690,75],chinatown:[690,170],pacific:[460,160],financial:[800,205],soma:[740,300],civic:[510,270],western:[370,245],innerrichmond:[200,200],outerrichmond:[85,200],haight:[365,340],innersunset:[225,390],sunset:[90,455],mission:[550,390],missionbay:[780,365],potrero:[790,500],noe:[405,495],bernal:[580,520],park:[150,275],twinpeaks:[265,525]};
 const bits=Object.fromEntries(defs.map((d,i)=>[d.id,1<<i]));
 const lists=[],full=(1<<defs.length)-1;let trials=0,localSuccess=0;
 for(let pi=0;pi<6;pi++){
  const mandatory=defs.filter(d=>allowed[d.id].length===1&&allowed[d.id][0]===pi),optional=defs.filter(d=>allowed[d.id].length>1&&allowed[d.id].includes(pi)),p=PANELS[pi],valid=[];
  for(let m=0;m<(1<<optional.length);m++){
   const ds=[...mandatory,...optional.filter((_,i)=>m&(1<<i))];
   if(ds.length>6||!ds.length||ds.reduce((a,d)=>a+opts[d.id][0].w*opts[d.id][0].h,0)>p.w*p.h+1e-6)continue;
   const mask=ds.reduce((a,d)=>a|bits[d.id],0),candidates=[];
   for(let it=0;it<160;it++){
    trials++;let free=[p],placed=[];
    const order=ds.map(d=>({d,k:Math.sqrt(opts[d.id][0].w*opts[d.id][0].h)*(.55+random()*.9)})).sort((a,b)=>b.k-a.k).map(x=>x.d);
    for(const d of order){let pick=null,t=desired[d.id];for(const v of opts[d.id])for(const box of free){if(v.w>box.w+1e-7||v.h>box.h+1e-7)continue;
      let xs=[box.x,box.x+box.w-v.w,Math.max(box.x,Math.min(box.x+box.w-v.w,t[0]-v.w/2))],ys=[box.y,box.y+box.h-v.h,Math.max(box.y,Math.min(box.y+box.h-v.h,t[1]-v.h/2))];
      for(const x of xs)for(const y of ys){let r={id:d.id,x,y,w:v.w,h:v.h,items:v.items},c=center(r),geo=Math.hypot(c[0]-t[0],c[1]-t[1]),adj=0,dir=0;
       for(const q of placed)if(d.adjacent.includes(q.id)){adj+=dist(r,q);let z=center(q),u=desired[q.id];dir+=1-((z[0]-c[0])*(u[0]-t[0])+(z[1]-c[1])*(u[1]-t[1]))/(Math.hypot(z[0]-c[0],z[1]-c[1])*Math.hypot(u[0]-t[0],u[1]-t[1])||1);}
       let score=geo*(it%4===0?.1:.7)+adj*.6+dir*25+Math.min(box.w-v.w,box.h-v.h)*(it%4===0?2:.6)+Math.max(box.w-v.w,box.h-v.h)*.07+Math.max(0,Math.max(v.w/v.h,v.h/v.w)-2)*10+v.w*v.h*.001+random()*30;
       if(!pick||score<pick.score)pick={r,score};
      }
    }if(!pick)break;placed.push(pick.r);free=splitFree(free,pick.r)}
    if(placed.length!==ds.length)continue;
    localSuccess++;
    let score=placed.reduce((a,r)=>a+Math.hypot(center(r)[0]-desired[r.id][0],center(r)[1]-desired[r.id][1]),0);
    for(let i=0;i<placed.length;i++)for(let j=0;j<i;j++)if(byId[placed[i].id].adjacent.includes(placed[j].id))score+=dist(placed[i],placed[j])*.7;
    candidates.push({blocks:placed,score});
   }
   if(candidates.length){candidates.sort((a,b)=>a.score-b.score);valid.push({mask,candidates:candidates.slice(0,3)})}
  }
  lists.push(valid);
 }
 let best=null,success=0,partial=0,assignments=0;
 function combine(i,mask,groups){
  if(i===6){partial=Math.max(partial,groups.reduce((a,g)=>a+g.candidates[0].blocks.length,0));if(mask!==full)return;assignments++;
   for(let t=0;t<25;t++){let blocks=groups.flatMap(g=>g.candidates[t===0?0:Math.floor(random()*g.candidates.length)].blocks),q=quality(blocks);
    let score=q.geo*1.6+q.adj*1.4+q.direction*120;
    success++;if(!best||score<best.score)best={dia,profile:'geography-sections',score,blocks,quality:q};
   }return
  }
  for(const g of lists[i])if(!(g.mask&mask))combine(i+1,mask|g.mask,[...groups,g]);
 }
 combine(0,0,[]);
 return {dia,profile:'geography-sections',iterations:trials,success,partial,best,localSuccess,assignments,feasibleGroups:lists.map(l=>l.length)}
}

export {solve,verify,options,quality,solveGeo,verifyGeo,grouped50,regionalSections};
