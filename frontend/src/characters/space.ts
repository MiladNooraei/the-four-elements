import { connections, links, roster } from './model'

export type Vec = {x:number,y:number,z:number}
export const edges = links.map(l=>[roster.findIndex(p=>p.id===l.a),roster.findIndex(p=>p.id===l.b)])
const degree = roster.map(p=>connections.get(p.id)!.length)
export const anchor = (i:number)=>[0,8].includes(roster[i].portrait)

// Deterministic spring layout in world units. Only recorded bonds attract.
// Local repulsion creates breathing room even for isolated vertices.
function settle(){
 let seed=63
 const random=()=> (seed=seed*16807%2147483647)/2147483647-.5
 const points=roster.map((p,i)=>{
   const side=p.series.length===2?0:p.series[0]==='ATLA'?-1:1
   if(anchor(i))return {x:p.portrait===0?-156:156,y:0,z:280}
   const span=degree[i]?680:1400
   return {x:side*300+random()*span,y:random()*span,z:random()*span-90}
 })
 const force=points.map(()=>({x:0,y:0,z:0}))
 function pull(i:number,j:number,k:number){
   const a=points[i],b=points[j],u=force[i],v=force[j]
   const x=(a.x-b.x)*k,y=(a.y-b.y)*k,z=(a.z-b.z)*k
   u.x-=x;u.y-=y;u.z-=z;v.x+=x;v.y+=y;v.z+=z
 }
 for(let pass=0;pass<130;pass++){
   points.forEach((p,i)=>{
     const f=force[i]
     f.x=-p.x*.006;f.y=-p.y*.017;f.z=-p.z*.011
   })
   for(const [i,j] of edges)pull(i,j,.059/Math.sqrt(Math.max(degree[i],degree[j])))
   points.forEach((a,i)=>{
     for(let j=0;j<i;j++){
       const b=points[j],dx=a.x-b.x,dy=a.y-b.y,dz=a.z-b.z
       const d=Math.sqrt(dx*dx+dy*dy+dz*dz)
       const min=anchor(i)||anchor(j)?235:150
       if(d<min*1.9)pull(i,j,-(.023*(min*1.9-d)+.35*Math.max(0,min-d))/Math.max(1,d))
     }
   })
   points.forEach((p,i)=>{
     if(anchor(i))return
     const f=force[i],step=Math.min(1,(132-pass)/22)
     p.x+=step*f.x;p.y+=step*f.y;p.z+=step*f.z
   })
 }
 return points
}
export const space=settle()
export const radius=degree.map((n,i)=>anchor(i)?76:30+Math.min(20,5*Math.sqrt(n)))
