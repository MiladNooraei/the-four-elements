import {useEffect,useRef,useState,type CSSProperties} from 'react'
import {Profile} from '../characters/Hall'
import {byId,episodes,type Person} from '../characters/model'
import {Portrait} from '../characters/Portrait'
import {loadAnalysis,type Analysis} from '../data/analysis'
import catalog from './arts.json'
import {Seal} from './Seal'
import './sanctuary.css'
import {AvatarCircle,Beacon,StatePanel} from './AvatarState'

const elements=Object.values(catalog)
type Tree=typeof elements[number]
type Art=Tree['arts'][number]
const unique=(values:string[])=>[...new Set(values)]
const cast=(art:Art,prefix='')=>unique(art.scenes.filter(s=>s.episode.startsWith(prefix)).flatMap(s=>s.people))
const style=(props:Record<string,string|number>)=>props as CSSProperties

function People({ids,visit}:{ids:string[],visit:(person:Person)=>void}){
 return <div className="masters">{ids.map(id=>{
   const p=byId.get(id)!
   return <button key={id} onClick={()=>visit(p)}><Portrait p={p}/><span>{p.name}</span></button>
 })}</div>
}

function Comparison({art}:{art:Art}){
 const both=['ATLA','LOK'].map(s=>cast(art,s).length)
 return <div className="art-compare">{both.map((total,i)=>
   <div key={i}>{i?'Korra':'Aang'} <span>{total||'—'}</span>
   <div className="seeds">{Array.from({length:total},(_,j)=><i key={j} style={{animationDelay:j*.08+'s'}}/>)}</div>
 </div>)}</div>
}

// Count only people tied to a specific on-screen example, not the full
// series associations in their Hall biographies.
function Discovery({tree}:{tree:Tree}){
 const [a,b]=['ATLA','LOK'].map(prefix=>unique(tree.arts.flatMap(art=>cast(art,prefix))))
 const shared=a.filter(id=>b.includes(id))
 const both=tree.arts.filter(art=>cast(art,'ATLA').length&&cast(art,'LOK').length)
 return <div className="discovery">
   <span>{a.length} in Aang’s series　✦　{b.length} in Korra’s</span>
   <p>{both.length} of {tree.arts.length} entries have examples in both series. {shared.length
    ?'Featured in both series here — '+shared.map(id=>byId.get(id)!.name).join(', ')+'.'
    :'The two sets of featured practitioners do not overlap here.'}</p>
 </div>
}

function Branches({tree,show}:{tree:Tree,show:(index:number)=>void}){
 const points=tree.arts.map((_,i)=>{
   const side=i%2?1:-1
   const count=Math.ceil((tree.arts.length-i%2)/2)
   const t=Math.floor(i/2)/(count-1)
   return {x:50+side*(35-13*Math.abs(t*2-1)),y:10+80*t}
 })
 return <div className="art-tree">
   <svg className="threads" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
     {points.map(({x,y},i)=><path key={i} vectorEffect="non-scaling-stroke" d={`M50 50 C${x*.4+30} 50 ${50+(x-50)*.49} ${y} ${x} ${y}`}/>)}
   </svg>
   <button className="source-node" onClick={()=>show(-1)} aria-label={tree.name+' origins and practitioners'}>
     <Seal name={tree.name}/><strong>Origins</strong>
   </button>
   {tree.arts.map((a,i)=><button className="art-node" key={a.name} onClick={()=>show(i)}
     style={{left:points[i].x+'%',top:points[i].y+'%',animationDelay:.12+i*.045+'s'}}>
     <span><Seal name={a.symbol}/></span><strong>{a.name}</strong>
   </button>)}
 </div>
}

export default function Sanctuary({back}:{back:()=>void}){
 const [tree,enter]=useState<Tree>()
 const [state,setState]=useState(false)
 const [index,select]=useState<number>()
 const [stack,setStack]=useState<Person[]>([])
 const [data,setData]=useState<Analysis>()
 const [failed,fail]=useState(false)
 const sheet=useRef<HTMLDialogElement>(null)
 const profile=useRef<HTMLDialogElement>(null)
 const title=useRef<HTMLHeadingElement>(null)
 const gateway=useRef('')
 const detail=stack.at(-1)
 const art=index!==undefined&&tree?.arts[index]||undefined
 const closeProfile=()=>setStack(prev=>prev.slice(0,-1))
 const visit=(p:Person)=>setStack(prev=>[...prev,p])
 function leave(){if(state)setState(false);else if(tree)enter(undefined);else back()}
 useEffect(()=>{
   if(!tree&&!state&&gateway.current)document.getElementById(gateway.current)?.focus({preventScroll:true})
   else title.current?.focus({preventScroll:true})
 },[tree,state])
 useEffect(()=>{
   if(index===undefined){sheet.current?.close();return}
   sheet.current?.showModal()
   sheet.current?.scrollTo(0,0)
   sheet.current?.querySelector('h2')?.focus({preventScroll:true})
 },[index])
 useEffect(()=>{
   if(!detail){profile.current?.close();return}
   if(!data&&!failed)void loadAnalysis().then(setData).catch(()=>fail(true))
   profile.current?.showModal()
   profile.current?.scrollTo(0,0)
   profile.current?.querySelector('h1')?.focus({preventScroll:true})
 },[detail])
 const all=tree?unique(tree.arts.flatMap(a=>cast(a))):[]
 return <main className={'sanctuary '+(state?'ascended':tree?.name||'atrium')} onKeyDown={e=>{
   if(e.key==='Escape'&&index===undefined)leave()
 }}>
   <div className="shrine-scene" key={state?'state':tree?.name||'temple'} aria-hidden="true"/>
   <div className="shrine-motes" aria-hidden="true">{Array.from({length:48},(_,i)=>
     <i key={i} style={style({left:(i*37%101)+'%',top:(i*i*11%107)+'%',animationDelay:-i*.67+'s'})}/>)}</div>
   <button className="shrine-back" onClick={leave}>← <span>{tree||state?'Sanctuary':'Paths'}</span></button>
   <h1 tabIndex={-1} ref={title}>{state?'Avatar State':tree?tree.name==='Energy'?'Energy & Spirit':tree.name+'bending':'Master the Elements'}</h1>
   <div className="crest" aria-hidden="true">✦</div>
   {state?<AvatarCircle show={select}/>:!tree?<section className="sanctum" aria-label="Elemental gateways">
    {elements.map(t=><button key={t.name} id={'portal-'+t.name} className={'portal '+t.name} onClick={e=>{gateway.current=e.currentTarget.id;enter(t)}}>
      <span className="portal-view"><i/><em/></span>
      <span className="portal-seal"><Seal name={t.name}/></span>
      <strong>{t.name==='Energy'?'Energybending':t.name}</strong>
    </button>)}
    <button className="portal Ascension" id="portal-State" onClick={()=>{gateway.current='portal-State';setState(true)}}>
     <span className="portal-view"><i/><em/></span>
     <span className="portal-seal"><Beacon/></span><strong>Avatar State</strong>
    </button>
   </section>:<>
    <Branches tree={tree} show={select}/>
    <button className="generations" onClick={()=>select(-2)}>✧　Across generations　✧</button>
   </>}
   <dialog className="scroll-sheet" ref={sheet} aria-labelledby="art-name" onCancel={e=>{e.preventDefault();select(undefined)}}>
    {state&&index!==undefined&&<StatePanel index={index} visit={visit} close={()=>select(undefined)}/>}
    {tree&&index!==undefined&&<>
     <header><span>{art?.kind??(index===-2?'Evidence across eras':'Origins & practice')}</span>
       <button aria-label="Close details" onClick={()=>select(undefined)}>×</button></header>
     <h2 id="art-name" tabIndex={-1}>{art?.name??(index===-2?'Across generations':tree.name==='Energy'?'Energybending':tree.name+'bending')}</h2>
     {index===-2?<div className="compare-list">
       <Discovery tree={tree}/>
       <p>{all.length} distinct profiles overall. Each light represents one person per entry and series. A dash means no example here.</p>
       <small>Curated examples only. These counts cannot measure prevalence. Flashbacks count in the series that shows them.</small>
       {tree.arts.map((a,i)=><button key={a.name} onClick={()=>select(i)}><b>{a.name} ↗</b><Comparison art={a}/></button>)}
     </div>:<>
       <p>{art?.story??tree.story}</p>
       <p className="origin-note">{art?.history??tree.history}</p>
       {art&&<><Comparison art={art}/><small>Profiles in the examples below, by series. A dash means no example recorded.</small></>}
       <h3>{art?'Featured practitioners':tree.name==='Energy'?'Energybenders':'Known practitioners'}</h3>
       <People ids={art?cast(art):tree.roster} visit={visit}/>
       <h3>In the story</h3>
       {(art?.scenes??tree.episodes.map(episode=>({episode,moment:''}))).map(s=>{
         const e=episodes.get(s.episode)!
         return <div className="art-episode" key={e.id}><a href={e.source} target="_blank" rel="noreferrer">{e.book} · {+e.id.slice(-2)} · {e.title} ↗</a>
           {s.moment&&<p>{s.moment}</p>}</div>
       })}
       <button className="compare-link" onClick={()=>select(-2)}>Across generations →</button>
     </>}
    </>}
   </dialog>
   <div className="hall archive shrine-profile">
     <dialog className="archive-panel" ref={profile} aria-labelledby="person-name" onCancel={e=>{e.preventDefault();closeProfile()}}>
       <div className="panel-controls"><button onClick={closeProfile}>← Back</button><button aria-label="Close profile" onClick={()=>setStack([])}>×</button></div>
       {detail&&<Profile key={detail.id} person={detail} visit={visit} data={data} failed={failed}/>}
     </dialog>
   </div>
 </main>
}
