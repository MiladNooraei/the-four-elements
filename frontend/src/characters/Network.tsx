import {memo,useLayoutEffect,useMemo,useRef,useState} from 'react'
import {connections,roster,type Person} from './model'
import {space,edges,anchor,radius,type Vec} from './space'
import {Portrait} from './Portrait'

type Camera=Vec & {yaw:number,pitch:number,d:number,shift:number}
const home=():Camera=>({x:0,y:0,z:0,yaw:0,pitch:0,d:1190,shift:0})
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n))
const index=new Map(roster.map((p,i)=>[p.id,i]))
const neighbours=roster.map(p=>new Set(connections.get(p.id)!.map(b=>index.get(b.person.id)!)))
type Point={x:number,y:number}
type Props={detail?:Person, destination?:{person:Person}, visit:(p:Person)=>void}
export const Network=memo(function Network({detail,destination,visit}:Props){
 const stage=useRef<HTMLDivElement>(null)
 const [panMode,mode]=useState(false)
 const engine=useRef<ReturnType<typeof createScene>|null>(null)
 useLayoutEffect(()=>{
   const scene=createScene(stage.current!)
   engine.current=scene
   return ()=>scene.dispose()
 },[])
 useLayoutEffect(()=>{if(destination)engine.current?.locate(destination.person)},[destination])
 useLayoutEffect(()=>engine.current?.profile(detail),[detail])
 // The camera reveals visible portraits after their first projection. Keeping
 // the unpositioned buttons hidden prevents their images loading at the origin.
 const portraits=useMemo(()=>roster.map((p,i)=><button key={p.id} id={'face-'+p.id} className={'orb'+(anchor(i)?' sun':'')}
   aria-label={p.name} tabIndex={-1} hidden onClick={()=>visit(p)}>
     <Portrait p={p}/><b>{p.name}</b>
 </button>),[visit])
 return <div ref={stage} className="sky" role="region" tabIndex={0}
   aria-label="Character constellation. Arrows rotate, Shift and arrows pan, plus and minus zoom, Home resets."
   onContextMenu={e=>e.preventDefault()}>
   <canvas aria-hidden="true"/>
   {portraits}
   <div className="sky-tools">
    <button aria-label="Zoom out" onClick={()=>engine.current?.zoom(1.25)}>−</button>
    <button aria-pressed={panMode} title="Toggle drag to pan" onClick={()=>mode(!panMode)}>Pan</button>
    <button onClick={()=>engine.current?.reset()}>Reset</button>
    <button aria-label="Zoom in" onClick={()=>engine.current?.zoom(.8)}>+</button>
   </div>
 </div>
})

function createScene(el:HTMLDivElement){
 const canvas=el.querySelector('canvas')!
 const ctx=canvas.getContext('2d')!
 const buttons=Array.from(el.querySelectorAll<HTMLButtonElement>('.orb'))
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let width=0,height=0,frame=0,last=0
 let camera=home(),goal=home(),saved:Camera|undefined
 let hot=-1,selected=-1,found=-1
 const dots=space.map((_,i)=>({i,x:0,y:0,r:0,depth:0,alpha:0,priority:0,level:-1,opacity:''}))
 const control=new AbortController()
 const signal=control.signal
 const lens=()=>Math.min(width*1.18,height*1.15,1250)
 const queue=()=>{if(!frame)frame=requestAnimationFrame(draw)}
 function draw(now:number){
   frame=0
   if(!width||!height)return
   const ease=motion.matches?1:1-Math.exp(-Math.min(now-last||16,38)/105)
   last=now
   for(const key of Object.keys(goal) as (keyof Camera)[]){
     const delta=goal[key]-camera[key]
     if(Math.abs(delta)<(key==='yaw'||key==='pitch' ? .0001 : .025))camera[key]=goal[key]
     else {camera[key]+=delta*ease;if(ease<1)queue()}
   }
   const {yaw,pitch,d,shift}=camera,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch)
   const active=selected>=0?selected:hot>=0?hot:found
   const linked=neighbours[active]
   const focalLength=lens(), centerX=width*(.5-shift), centerY=height*.465
   // Translate into camera coordinates, rotate about the orbit target,
   // then perspective-divide each billboard by its own camera depth.
   for(const q of dots){
     const i=q.i,p=space[i],x=p.x-camera.x,y=p.y-camera.y,z=p.z-camera.z
     const forward=z*cy-x*sy
     q.depth=d-(forward*cp+y*sp)
     const scale=focalLength/Math.max(1,q.depth)
     q.x=centerX+(x*cy+z*sy)*scale
     q.y=centerY+(y*cp-forward*sp)*scale
     q.r=clamp(radius[i]*scale,3,anchor(i)?98:81)
     q.priority=(i===active?10000:anchor(i)?400:linked?.has(i)?180:0)+q.r+Math.min(24,neighbours[i].size*3)
     q.alpha=0
   }
   const visible:typeof dots=[]
   const labels:{x:number,y:number,w:number}[]=[]
   const sorted=dots.slice().sort((a,b)=>b.priority-a.priority)
   for(const q of sorted){
     const {i,x,y,r,depth}=q,b=buttons[i]
     if(depth<65||x< -r||y< -r||x>width+r||y>height+r){
       if(!b.hidden)b.hidden=true;continue
     }
     const direct=linked?.has(i),primary=active===i
     const crowded=visible.some(v=>{
       const gap=anchor(v.i)?20:8
       return (v.x-x)**2+(v.y-y)**2<(r+v.r+gap)**2
     })
     const star=crowded||(r<13&&!primary)
     q.alpha=primary||direct?1:clamp(r/38,.4,1)*(active<0?1:.36)
     if(b.hidden!==star)b.hidden=star
     if(star)continue
     visible.push(q)
     b.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+r/50+')'
     const opacity=q.alpha.toFixed(2)
     if(q.opacity!==opacity){q.opacity=opacity;b.style.opacity=opacity}
     const level=primary?4:direct?3:2
     if(q.level!==level){
       q.level=level
       b.style.zIndex=String(level)
       b.classList.toggle('bright',level>2)
     }
   }
   ctx.clearRect(0,0,width,height)
   ctx.strokeStyle='#ffd68b'
   // Three paint passes, independent of the number of edges.
   const paths=[new Path2D(),new Path2D(),new Path2D()]
   for(const [i,j] of edges){
     const a=dots[i],b=dots[j]
     if(!a.alpha||!b.alpha)continue
     const layer=active===i||active===j?2:!buttons[i].hidden&&!buttons[j].hidden?1:0
     paths[layer].moveTo(a.x,a.y)
     paths[layer].lineTo(b.x,b.y)
   }
   ctx.globalAlpha=active>=0 ? .05 : .14
   ctx.lineWidth=.8
   ctx.stroke(paths[0])
   ctx.globalAlpha=active>=0 ? .06 : .47
   ctx.lineWidth=1.15
   ctx.stroke(paths[1])
   if(active>=0){
     ctx.globalAlpha=.8
     ctx.lineWidth=1.6
     ctx.shadowColor='#ffad3e'
     ctx.shadowBlur=6
     ctx.stroke(paths[2])
     ctx.shadowBlur=0
   }
   for(const q of dots){
     if(!q.alpha||!buttons[q.i].hidden)continue
     ctx.globalAlpha=q.alpha
     ctx.fillStyle='#ffe6ad'
     ctx.beginPath();ctx.arc(q.x,q.y,2,0,2*Math.PI);ctx.fill()
   }
   for(const {i,x,y,r} of visible){
     const label=buttons[i].lastElementChild as HTMLElement
     const w=Math.min(168,roster[i].name.length*8+24)/2,ly=y+r+14
     const show=i===active||anchor(i)&&r>24||((r>27||linked?.has(i))&&x>w&&x<width-w&&ly<height-12
       &&!labels.some(l=>Math.abs(l.x-x)<l.w+w&&Math.abs(l.y-ly)<30)
       &&!visible.some(v=>v.i!==i&&Math.abs(v.x-x)<v.r+w&&Math.abs(v.y-ly)<v.r+10))
     if(label.hidden===Boolean(show))label.hidden=!show
     if(show){
       label.style.transform='scale('+(50/r).toFixed(2)+')'
       labels.push({x,y:ly,w})
     }
   }
 }
 const observer=new ResizeObserver(()=>{
   width=el.clientWidth;height=el.clientHeight
   const ratio=Math.min(devicePixelRatio,2)
   canvas.width=width*ratio;canvas.height=height*ratio;ctx.scale(ratio,ratio)
   if(saved)goal.shift=width>=1100 ? .31 : 0
   queue()
 })
 observer.observe(el)
 function focus(i:number,shift=0){
   goal={...goal,...space[i],shift,d:Math.max(240,lens()*.62)}
   hot=-1;queue()
 }
 const clear=()=>{found=-1;hot=-1}
 function zoom(factor:number){goal.d=clamp(goal.d*factor,105,3200);queue()}
 function move(dx:number,dy:number,pan:boolean){
   clear()
   if(pan){
     const scale=goal.d/lens(),a=goal.yaw,b=goal.pitch
     goal.x-=scale*(dx*Math.cos(a)+dy*Math.sin(a)*Math.sin(b))
     goal.y-=scale*dy*Math.cos(b)
     goal.z-=scale*(dx*Math.sin(a)-dy*Math.cos(a)*Math.sin(b))
   }else{
     goal.yaw+=dx*.006;goal.pitch=clamp(goal.pitch-dy*.006,-1.56,1.56)
   }
   queue()
 }
 const reset=()=>{clear();goal=home();queue()}
 el.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-180,180)*.002))},{passive:false,signal})
 el.addEventListener('keydown',e=>{
   if(e.key.startsWith('Arrow')){
     e.preventDefault()
     move(e.key==='ArrowLeft'?-40:e.key==='ArrowRight'?40:0,e.key==='ArrowUp'?-40:e.key==='ArrowDown'?40:0,e.shiftKey)
   }
   if(e.key==='+'||e.key==='=')zoom(.8)
   if(e.key==='-')zoom(1.25)
   if(e.key==='Home')reset()
   if(e.key==='Enter'&&e.target===el&&found>=0)buttons[found].click()
 },{signal})
 const pointers=new Map<number,Point>()
 let dragging=false,pan=false
 el.addEventListener('pointerdown',e=>{
   if((e.target as Element).closest('.sky-tools'))return
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
   dragging=pointers.size>1
   pan=e.shiftKey||e.button!==0||!!el.querySelector('.sky-tools [aria-pressed=true]')
 },{signal})
 el.addEventListener('pointermove',e=>{
   const old=pointers.get(e.pointerId)
   if(!old){
     if(e.pointerType!=='mouse')return
     const button=(e.target as Element).closest('button')
     const i=button?buttons.indexOf(button):-1
     if(i!==hot){hot=i;queue()}
     return
   }
   const x=e.clientX,y=e.clientY,dx=x-old.x,dy=y-old.y
   if(!dragging&&Math.hypot(dx,dy)<5)return
   dragging=true
   el.setPointerCapture(e.pointerId)
   const other=[...pointers.values()].find(v=>v!==old)
   if(other){
     zoom(Math.hypot(other.x-old.x,other.y-old.y)/Math.max(1,Math.hypot(other.x-x,other.y-y)))
     move(dx/2,dy/2,true)
   }else move(dx,dy,pan)
   pointers.set(e.pointerId,{x,y})
 },{signal})
 for(const type of ['pointerup','pointercancel','lostpointercapture','pointerleave'] as const)
   el.addEventListener(type,e=>{pointers.delete(e.pointerId);if(type==='pointerleave'){hot=-1;queue()}},{signal})
 el.addEventListener('click',e=>{
   if(dragging&&e.detail&&!(e.target as Element).closest('.sky-tools'))e.stopPropagation()
 },{capture:true,signal})
 return {zoom,reset,
   locate(p:Person){found=index.get(p.id)!;focus(found);el.focus({preventScroll:true})},
   profile(p?:Person){
     if(p){saved??={...goal};selected=index.get(p.id)!;focus(selected,width>=1100 ? .31 : 0)}
     else if(saved){goal=saved;saved=undefined;selected=-1;queue()}
   },
   dispose(){observer.disconnect();control.abort();cancelAnimationFrame(frame)}
 }
}
