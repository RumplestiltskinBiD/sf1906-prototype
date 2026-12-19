import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {readFileSync} from 'node:fs';
const checkGeometry = o => {
            const EPS=1e-6,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),edges=p=>p.map((a,i)=>[a,p[(i+1)%p.length]]);
            function pd(p,a,b){let dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return dist(p,[a[0]+t*dx,a[1]+t*dy]);}
            function sd(a,b,c,d){if(cross(a,b,c)*cross(a,b,d)<-EPS&&cross(c,d,a)*cross(c,d,b)<-EPS)return 0;return Math.min(pd(a,c,d),pd(b,c,d),pd(c,a,b),pd(d,a,b));}
            function inside(q,p,strict=false){if(edges(p).some(([a,b])=>pd(q,a,b)<EPS))return !strict;let v=false;for(const [a,b] of edges(p))if((a[1]>q[1])!==(b[1]>q[1])&&q[0]<(b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1])+a[0])v=!v;return v;}
            function poly(i){if(i.type===0){const r=i.h/2;return Array.from({length:6},(_,k)=>[i.x+r*Math.cos((-90+k*60)*Math.PI/180),i.y+r*Math.sin((-90+k*60)*Math.PI/180)]);}return [[i.x-i.w/2,i.y-i.h/2],[i.x+i.w/2,i.y-i.h/2],[i.x+i.w/2,i.y+i.h/2],[i.x-i.w/2,i.y+i.h/2]];}
            function edgegap(a,b){return Math.min(...edges(a).flatMap(([s,t])=>edges(b).map(([u,v])=>sd(s,t,u,v))));}
            function gap(a,b){if(inside(a[0],b)||inside(b[0],a))return 0;return edgegap(a,b);}
            function shared(a,b){for(const [s,t] of edges(a))for(const [u,v] of edges(b)){if(Math.abs(cross(s,t,u))>EPS||Math.abs(cross(s,t,v))>EPS)continue;let k=Math.abs(t[0]-s[0])>Math.abs(t[1]-s[1])?0:1;let ov=Math.min(Math.max(s[k],t[k]),Math.max(u[k],v[k]))-Math.max(Math.min(s[k],t[k]),Math.min(u[k],v[k]));if(ov>EPS)return true;}return false;}
            const box=b=>b.polygon||[[b.x,b.y],[b.x+b.w,b.y],[b.x+b.w,b.y+b.h],[b.x,b.y+b.h]];
            function overlap(a,b){return a.some(q=>inside(q,b,true))||b.some(q=>inside(q,a,true))||edges(a).some(([s,t])=>edges(b).some(([u,v])=>cross(s,t,u)*cross(s,t,v)<-EPS&&cross(u,v,s)*cross(u,v,t)<-EPS))||edges(a).some(([s,t])=>inside([(s[0]+t[0])/2,(s[1]+t[1])/2],b,true))||edges(b).some(([s,t])=>inside([(s[0]+t[0])/2,(s[1]+t[1])/2],a,true));}
            const blocks=o.layout.blocks, by=Object.fromEntries(blocks.map(b=>[b.id,b])), all=blocks.flatMap(b=>b.items.map(i=>({...i,x:i.x+b.x,y:i.y+b.y}))), active=new Set(o.districtIds), errors=[];let minGap=Infinity,minClear=Infinity;const changed=blocks.map(b=>b.id);for(let i=0;i<all.length;i++){const a=all[i],p=poly(a);for(let j=i+1;j<all.length;j++){const b=all[j];let g=gap(p,poly(b));minGap=Math.min(g,minGap);if(g<6-EPS)errors.push(['gap',a.id,b.id,g]);}if(active.has(a.district)){let bp=box(by[a.district]),c=edgegap(p,bp);minClear=Math.min(minClear,c);if(c<3-EPS||p.some(q=>!inside(q,bp)))errors.push(['clear',a.id,c]);}if(true&&([294,594].some(x=>a.x+a.w/2>x+EPS&&a.x-a.w/2<x+12-EPS)||a.y+a.h/2>294+EPS&&a.y-a.h/2<306-EPS))errors.push(['fold',a.id]);}
            for(const id of changed)for(const b of blocks.filter(x=>x.id!==id)){if(overlap(box(by[id]),box(b)))errors.push(['district overlap',id,b.id]);}
            const edgesAll=o.base.districts.flatMap(d=>d.adjacent.filter(n=>d.id<n).map(n=>[d.id,n])),internalLinks=edgesAll.filter(([a,b])=>active.has(a)&&active.has(b)),externalLinks=edgesAll.filter(([a,b])=>active.has(a)!==active.has(b));
            for(const [a,b] of edgesAll.filter(([a,b])=>active.has(a)&&active.has(b)))if(!shared(box(by[a]),box(by[b])))errors.push(['link',a,b]);
            const missingExternalLinks=externalLinks.filter(([a,b])=>!shared(box(by[a]),box(by[b])));
            for(const b of blocks){const es=edges(box(b));for(let i=0;i<es.length;i++)for(let j=i+1;j<es.length;j++){if(j===i+1||(i===0&&j===es.length-1))continue;if(sd(...es[i],...es[j])<EPS)errors.push(['self intersection',b.id,i,j]);}}
            const extra=[];for(const id of changed)for(const b of blocks.filter(x=>x.id!==id))if(shared(box(by[id]),box(b))&&!edgesAll.some(([a,c])=>a===id&&c===b.id||c===id&&a===b.id))extra.push([id,b.id]);return {errors,minGap,minClear,objects:all.length,localObjects:all.filter(i=>active.has(i.district)).length,internalLinks,externalLinks,missingExternalLinks,extra};
          };
          
const checkPorts = o => {
            const EPS=1e-6,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),edges=p=>p.map((a,i)=>[a,p[(i+1)%p.length]]);
            function pd(p,a,b){let dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return dist(p,[a[0]+t*dx,a[1]+t*dy]);}
            function sd(a,b,c,d){if(cross(a,b,c)*cross(a,b,d)<-EPS&&cross(c,d,a)*cross(c,d,b)<-EPS)return 0;return Math.min(pd(a,c,d),pd(b,c,d),pd(c,a,b),pd(d,a,b));}
            function inside(q,p,strict=false){if(edges(p).some(([a,b])=>pd(q,a,b)<EPS))return !strict;let v=false;for(const [a,b] of edges(p))if((a[1]>q[1])!==(b[1]>q[1])&&q[0]<(b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1])+a[0])v=!v;return v;}
            function poly(i){if(i.type===0){const r=i.h/2;return Array.from({length:6},(_,k)=>[i.x+r*Math.cos((-90+k*60)*Math.PI/180),i.y+r*Math.sin((-90+k*60)*Math.PI/180)]);}return [[i.x-i.w/2,i.y-i.h/2],[i.x+i.w/2,i.y-i.h/2],[i.x+i.w/2,i.y+i.h/2],[i.x-i.w/2,i.y+i.h/2]];}
            function edgegap(a,b){return Math.min(...edges(a).flatMap(([s,t])=>edges(b).map(([u,v])=>sd(s,t,u,v))));}
            function gap(a,b){if(inside(a[0],b)||inside(b[0],a))return 0;return edgegap(a,b);}
            function shared(a,b){for(const [s,t] of edges(a))for(const [u,v] of edges(b)){if(Math.abs(cross(s,t,u))>EPS||Math.abs(cross(s,t,v))>EPS)continue;let k=Math.abs(t[0]-s[0])>Math.abs(t[1]-s[1])?0:1;let ov=Math.min(Math.max(s[k],t[k]),Math.max(u[k],v[k]))-Math.max(Math.min(s[k],t[k]),Math.min(u[k],v[k]));if(ov>EPS)return true;}return false;}
            const box=b=>b.polygon||[[b.x,b.y],[b.x+b.w,b.y],[b.x+b.w,b.y+b.h],[b.x,b.y+b.h]];
            function overlap(a,b){return a.some(q=>inside(q,b,true))||b.some(q=>inside(q,a,true))||edges(a).some(([s,t])=>edges(b).some(([u,v])=>cross(s,t,u)*cross(s,t,v)<-EPS&&cross(u,v,s)*cross(u,v,t)<-EPS))||edges(a).some(([s,t])=>inside([(s[0]+t[0])/2,(s[1]+t[1])/2],b,true))||edges(b).some(([s,t])=>inside([(s[0]+t[0])/2,(s[1]+t[1])/2],a,true));}
            function coastSegments(b,all){const result=[];for(const [s,t] of edges(box(b))){const dx=t[0]-s[0],dy=t[1]-s[1],den=dx*dx+dy*dy;if(den<EPS)continue;const intervals=[];const param=q=>((q[0]-s[0])*dx+(q[1]-s[1])*dy)/den;for(const n of all.filter(x=>x.id!==b.id))for(const [u,v] of edges(box(n))){if(Math.abs(cross(s,t,u))>EPS||Math.abs(cross(s,t,v))>EPS)continue;const lo=Math.max(0,Math.min(param(u),param(v))),hi=Math.min(1,Math.max(param(u),param(v)));if(hi-lo>EPS)intervals.push([lo,hi]);}intervals.sort((a,b)=>a[0]-b[0]);let cursor=0;const at=k=>[s[0]+k*dx,s[1]+k*dy];for(const [lo,hi] of intervals){if(lo>cursor+EPS)result.push([at(cursor),at(lo)]);cursor=Math.max(cursor,hi);}if(cursor<1-EPS)result.push([at(cursor),at(1)]);}return result;}
            const portIds=['Broadway','Pacific Mail','China Basin','Union Iron'];const ports=portIds.map(id=>{const b=o.layout.blocks.find(b=>b.items.some(i=>i.id===id));const i=b.items.find(i=>i.id===id),p=poly({...i,x:b.x+i.x,y:b.y+i.y});const coast=coastSegments(b,o.layout.blocks);let min=Infinity,closest=null;for(const [s,t] of coast){let d=Math.min(...edges(p).map(([u,v])=>sd(s,t,u,v)));if(d<min){min=d;closest=[s,t];}}return {id,district:b.id,coastDistanceMm:min,closest};});return ports;
          };
          
          const graph=d=>{
            const eps=1e-6;const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);let nodes=[],P={};function node(p){let k=nodes.findIndex(q=>dist(p,q)<eps);if(k<0){k=nodes.length;nodes.push(p.slice())}return k}
            for(const b of d.layout.blocks)P[b.id]=b.polygon.map(node);
            function on(p,a,b){let dx=b[0]-a[0],dy=b[1]-a[1];let t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy);return t>eps&&t<1-eps&&dist(p,[a[0]+t*dx,a[1]+t*dy])<eps?t:null}
            for(const id in P){P[id]=P[id].flatMap((a,i,arr)=>{const b=arr[(i+1)%arr.length];return [a,...nodes.map((p,j)=>[j,on(p,nodes[a],nodes[b])]).filter(x=>x[1]!==null).sort((a,b)=>a[1]-b[1]).map(x=>x[0])]})}
            const E={};for(const id in P)P[id].forEach((a,i,arr)=>{const b=arr[(i+1)%arr.length];const k=[a,b].sort((a,b)=>a-b).join(":");(E[k]??=[]).push(id)});
            const fixed=new Set(Object.entries(E).filter(([k,v])=>v.length===1).flatMap(([k])=>k.split(":").map(Number)));const adj=nodes.map((p,i)=>Object.keys(E).filter(k=>k.split(":").map(Number).includes(i)).map(k=>Number(k.split(":").find(a=>Number(a)!==i))));
            return {nodes,P,E,fixed:[...fixed],adj};
          };
const old=JSON.parse(readFileSync('e610-global-geography.json')),d=JSON.parse(readFileSync('e611-southern-reserve.json'));
assert.equal(d.version,'E6.11');assert.deepEqual(d.base,old.base);assert.deepEqual(d.sourceReference,old.sourceReference);assert.deepEqual(d.originalLayout,old.originalLayout);assert.deepEqual(d.previousLayout,old.layout);assert.deepEqual(d.districtIds,old.districtIds);
assert.deepEqual(d.layout.profile,old.layout.profile);assert.equal(d.layout.dia,old.layout.dia);assert.equal(d.layout.blocks.length,21);
const changed=['haight','innersunset','twinpeaks','noe','mission','bernal'],moved=[],counts=[0,0,0];
const shift=id=>id.startsWith('noe-')||id==='Quarry'?28:id.startsWith('bernal-')?10:/^mission-[123]$/.test(id)?20:/^mission-[45]$/.test(id)?10:0;
const close=(a,b)=>Math.abs(a-b)<1e-6;
for(const b of old.layout.blocks){
 const n=d.layout.blocks.find(x=>x.id===b.id);assert.ok(n);
 if(!changed.includes(b.id))assert.deepEqual(n,b);
 assert.deepEqual(n.items.map(i=>i.id).sort(),b.items.map(i=>i.id).sort());
 for(const i of b.items){
  const j=n.items.find(x=>x.id===i.id);counts[j.type]++;
  assert.deepEqual({...i,x:0,y:0},{...j,x:0,y:0});
  assert.ok(close(n.x+j.x,b.x+i.x),i.id+' X');
  assert.ok(close(n.y+j.y,b.y+i.y+shift(i.id)),i.id+' Y');
  if(shift(i.id))moved.push(i.id);
 }
 assert.ok(n.polygon.every(([x,y])=>x>=25-1e-6&&x<=875+1e-6&&y>=25-1e-6&&y<=575+1e-6));
}
assert.deepEqual(counts,[70,8,18]);assert.equal(moved.length,17);assert.deepEqual(moved.sort(),d.validation.movedComponents.slice().sort());
assert.deepEqual(d.validation.changedDistrictBoundaries,changed);assert.deepEqual(d.validation.rotatedComponents,[]);
const r=checkGeometry(d),ports=checkPorts(d),priorPorts=checkPorts(old);
assert.deepEqual(r.errors,[]);assert.deepEqual(r.extra,[]);assert.deepEqual(r.missingExternalLinks,[]);
assert.equal(r.internalLinks.length,47);assert.equal(r.objects,96);assert.ok(r.minGap>=6-1e-6&&r.minClear>=3-1e-6);
assert.deepEqual(ports,priorPorts);for(const p of ports)assert.ok(close(p.coastDistanceMm,3));
const g=graph(d),adj=new Map();
for(const [k,v] of Object.entries(g.E)){
 assert.ok(v.length===1||v.length===2);
 if(v.length===1){const [a,b]=k.split(':').map(Number);if(!adj.has(a))adj.set(a,[]);if(!adj.has(b))adj.set(b,[]);adj.get(a).push(b);adj.get(b).push(a);}
}
assert.ok([...adj.values()].every(v=>v.length===2));
const seen=new Set(),pending=[adj.keys().next().value];while(pending.length){const a=pending.pop();if(seen.has(a))continue;seen.add(a);pending.push(...adj.get(a));}
assert.equal(seen.size,adj.size);
const checked={components:counts,links:r.internalLinks.length,minGapMm:r.minGap,minClearanceMm:r.minClear,ports:ports.map(p=>({id:p.id,coastDistanceMm:p.coastDistanceMm})),coastCycles:1,errors:[]};
if(process.env.RECORD_QA==='1'){d.validation.geometry=checked;writeFileSync('e611-southern-reserve.json',JSON.stringify(d));}else assert.deepEqual(d.validation.geometry,checked);
// Actual lower space is used by tiles, not just polygons.
const center=(l,id)=>{const b=l.blocks.find(b=>b.items.some(i=>i.id===id)),i=b.items.find(i=>i.id===id);return {x:b.x+i.x,y:b.y+i.y,h:i.h}};
for(const id of ['noe-4','noe-5']){const a=center(old.layout,id),b=center(d.layout,id);assert.ok(a.y+a.h/2<545);assert.ok(b.y+b.h/2>568&&b.y+b.h/2<572);}
const haight=d.layout.blocks.find(b=>b.id==='haight');
assert.ok(!haight.polygon.some(([x,y])=>x>480&&x<490&&y<345&&y>310),'old spike is absent');
console.log('PASS E6.11 targeted southern repack',JSON.stringify(checked));
