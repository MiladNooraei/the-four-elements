import { memo, useCallback, useEffect, useRef, useState, useMemo, type CSSProperties } from 'react'
import { loadAnalysis, type Analysis } from '../data/analysis'
import { bonds, episodes, roster, type Person } from './model'
import { Journey } from './Journey'
import './hall.css'

const paths = ['Profile','Connections','Journey']
// Interleave the two casts on the first shelves.
const displayOrder = [0,8,1,9,2,10,3,11,4,5,6,7,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31]
const seasons = (p:Person)=>p.series.map(s=>s==='ATLA'?'Aang':'Korra').join(' · ')
const accents:Record<string,string>={Water:'#86dafa',Earth:'#a9d48a',Fire:'#ff9872',Air:'#ffce79',Spirit:'#d6adff'}

import {Portrait} from './Portrait'
import {Network} from './Network'
const PortraitWall=memo(function PortraitWall({list,visit,hidden}:{list:Person[];visit:(person:Person)=>void;hidden:boolean}){
  return <div hidden={hidden} className="portrait-wall">
    {list.map(p=><button key={p.id} id={'wall-'+p.id} className="tile" onClick={()=>visit(p)}><Portrait p={p}/><b>{p.name}</b></button>)}
  </div>
})
function Connections({person,visit}:{person:Person,visit:(p:Person)=>void}){
 const all=bonds(person.id)
 return all.length?<div className="bond-list">{all.map(b=><button key={b.person.id} onClick={()=>visit(b.person)} title={episodes.get(b.source)?.title??'Lineage'}>
  <Portrait p={b.person}/><span>{b.person.name}<small>{b.kind}{b.relation!==b.kind?' · '+b.relation:''}</small></span>
 </button>)}</div>:<p>No documented connections yet.</p>
}

export function Profile({person:p,visit,data,failed}:{person:Person,visit:(p:Person)=>void,data?:Analysis,failed:boolean}){
  const [tab,setTab]=useState(0)
  const relations=bonds(p.id)
  const abilities=p.bending.filter(a=>!['Companion','Spirit','Unknown'].includes(a)).map(a=>a==='Non-bender'?a:a.toLowerCase()+'bending')
  return <article className="chronicle" style={{'--aura':accents[p.bending[0]]??'#ffde9d'} as CSSProperties}>
    <div className="hero-portrait"><Portrait p={p}/></div>
    <div className="folio">
      <small>{seasons(p)} · {p.kind}</small>
      <h1 id="person-name" tabIndex={-1}>{p.name}</h1>
      <nav aria-label="Character sections">
        {paths.map((name,i)=><button key={name} aria-pressed={tab===i} onClick={()=>setTab(i)}>{name}</button>)}
      </nav>
      {tab===0 && <div className="life">
        {p.bio&&<p>{p.bio}</p>}
        <div className="hall-origin">{[p.nation==='Unknown'?'':p.nation,p.affiliation].filter(Boolean).join(' · ')}</div>
        <div className="hall-skill">{[...abilities,p.special].filter(Boolean).join(' · ') || (p.kind==='Human'?'Bending not established':'')}</div>
        <h2>{p.moments.some(m=>m.note)?'Story moments':'Episode references'}</h2>
        {p.moments.map(m=>{
          const e=episodes.get(m.episode)!
          return <div key={m.episode} className="moment">
            <a href={e.source} target="_blank" rel="noreferrer">{e.book} {Number(e.id.slice(-2))} · {e.title} ↗</a>
            <span>{m.note}</span>
          </div>
        })}
        <button className="bond-link" onClick={()=>setTab(1)}>Explore {relations.length} {relations.length===1?'connection':'connections'} →</button>
      </div>}
      {tab===1 && <Connections person={p} visit={visit}/>}
      {tab===2 && (data?<Journey person={p} data={data}/>:<p role="status">{failed?'Dialogue data unavailable':'Loading journey…'}</p>)}
    </div>
  </article>
}

export default function Hall({back,initialPerson}:{back:()=>void;initialPerson?:string}){
  const [query,search]=useState('')
  const [stack,setStack]=useState<Person[]>(() => initialPerson ? roster.filter(person => person.id === initialPerson) : [])
  const [data,ready]=useState<Analysis>()
  const [failed,fail]=useState(false)
  const detail=stack.at(-1)
  const focus=useRef('hall-title')
  const about=useRef<HTMLDialogElement>(null)
  useEffect(()=>{void loadAnalysis().then(ready).catch(()=>fail(true))},[])

  const [wall,toggle]=useState(false)
  const [wallOpened,setWallOpened]=useState(false)
  const panel=useRef<HTMLDialogElement>(null)
  const aliases:Record<string,string>={'Amon':'noatak','Bumi (Aang’s son)':'tenzin brother','Ming-Hua':'ming hua',"P'Li":'pli p-li','Zhu Li':'zhu li moon','Varrick':'iknik blackstone','Zuko':'blue spirit','Dock / Xu':'bushi','Toph Beifong':'blind bandit','Kanna':'gran gran','Bum-Ju':'bumi junior'}
  const list=useMemo(()=>[...roster]
    .sort((a,b)=>(a.portrait<32?displayOrder.indexOf(a.portrait):a.portrait)-(b.portrait<32?displayOrder.indexOf(b.portrait):b.portrait)),[])
  const [destination,locate]=useState<{person:Person}>()
  const [choice,choose]=useState(0)
  const term=query.trim().toLowerCase()
  const results=term?list.filter(p=>(p.name+' '+(aliases[p.name]||'')).toLowerCase().includes(term))
    .sort((a,b)=>Number(b.name.toLowerCase().startsWith(term))-Number(a.name.toLowerCase().startsWith(term))).slice(0,6):[]
  function find(person:Person){
    search('');choose(0)
    if(!wall){locate({person});return}
    const tile=document.getElementById('wall-'+person.id)!
    tile.focus({preventScroll:true})
    tile.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'center'})
    tile.classList.add('located')
    window.setTimeout(()=>tile.classList.remove('located'),2400)
  }
  useEffect(()=>{
    if(detail){
      panel.current?.showModal()
      panel.current?.scrollTo(0,0)
      document.getElementById('person-name')?.focus({preventScroll:true})
    }else{
      panel.current?.close()
      requestAnimationFrame(()=>document.getElementById(focus.current)?.focus({preventScroll:true}))
    }
  },[detail])
  const visit=useCallback((p:Person)=>{
    if(!detail)focus.current=(wall?'wall-':'face-')+p.id
    setStack(prev=>[...prev,p])
  },[detail,wall])
  function leave(){
    if(detail && (!initialPerson || stack.length > 1)) setStack(stack.slice(0,-1))
    else back()
  }
  return <main className="hall archive" aria-label="Hall of Characters" onKeyDown={e=>{
    if(e.key==='Escape'&&!about.current?.open){e.preventDefault();leave()}
  }}>
    <div className="hall-dust" aria-hidden="true">
      {Array.from({length:36},(_,i)=><i key={i} style={{left:i*37%99+'%',top:i*61%100+'%',animationDelay:-i*.51+'s'}}/>)}
    </div>
    <button className="hall-back" aria-label="Back to paths" onClick={back}>← <span>Paths</span></button>
    <button className="hall-info" aria-label="About Character Chronicles" onClick={()=>about.current?.showModal()}>i</button>
    <dialog ref={about} aria-labelledby="hall-about-title">
      <h2 id="hall-about-title">About the hall</h2>
      <p>Portraits are interpretive. Episode references include credits and historical accounts. Hover to trace direct connections. Drag to orbit. Shift-drag, enable Pan, or use two fingers to move. Scroll or pinch to zoom. Arrow keys rotate, Shift and arrows pan, and Home resets. Search and press Enter to locate a portrait, then Enter to open it. Series includes flashbacks. Nation groups characters by cultural or regional ties, including companions’ homes. Abilities and relationships are highlights, with spoilers.</p>
      <p>Journeys use only series with at least 30 attributed rows, 200 words and three episodes. Book bars scale to the highest book share. Episode bars use the highest episode share across qualifying series. A zero means no words matched.</p>
      <p>Dialogue from Appa via TidyTuesday, projectATLA and Avatar Wiki contributors. Episodes via TVmaze. Connections follow story evidence and <a href="https://en.wikipedia.org/wiki/List_of_Avatar%3A_The_Last_Airbender_characters" target="_blank" rel="noreferrer">character references ↗</a>.</p>
      <button onClick={()=>about.current?.close()}>Close</button>
    </dialog>
    <h1 id="hall-title" tabIndex={-1}>Hall of Characters</h1>
    <div className="hall-modes">
      <button aria-pressed={!wall} onClick={()=>toggle(false)}>Character Network</button>
      <button aria-pressed={wall} onClick={()=>{setWallOpened(true);toggle(true)}}>Character Wall</button>
    </div>
    <div className="star-search" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))search('')}}>
      <input type="text" value={query} onChange={e=>{search(e.target.value);choose(0)}}
        aria-label="Search characters" placeholder="Search characters…" autoComplete="off"
        role="combobox" aria-autocomplete="list" aria-expanded={results.length>0} aria-controls="matches" aria-activedescendant={results[choice]?'suggest-'+choice:undefined}
        onKeyDown={e=>{
          if(e.key==='Escape'&&query){e.preventDefault();e.stopPropagation();search('')}
          if(!results.length)return
          if(e.key==='ArrowDown'||e.key==='ArrowUp'){
            e.preventDefault();const next=(choice+(e.key==='ArrowDown'?1:-1)+results.length)%results.length;choose(next);document.getElementById("suggest-"+next)?.scrollIntoView({block:"nearest"})
          }
          if(e.key==='Enter'){e.preventDefault();find(results[choice])}
        }}/>
      <div id="matches" className="hall-suggestions" role="listbox" aria-label="Matching characters" hidden={!results.length}>
        {results.map((p,i)=><button role="option" aria-selected={choice===i} id={'suggest-'+i} key={p.id} tabIndex={-1}
          onMouseDown={e=>e.preventDefault()} onClick={()=>find(p)}><Portrait p={p}/>{p.name}</button>)}
      </div>
      <div className="hall-suggestions" role="status" hidden={!term||!!results.length}>No matches</div>
    </div>
    <section className="universe">
      <div hidden={wall} className="network-wrap">
        <Network destination={destination} detail={detail} visit={visit}/>
      </div>
      {wallOpened&&<PortraitWall list={list} visit={visit} hidden={!wall}/>}
    </section>
    <dialog ref={panel} className={'archive-panel'+(wall?'':' beside')} onCancel={e=>{e.preventDefault();leave()}} aria-labelledby="person-name">
      <div className="panel-controls"><button onClick={leave}>← Back</button><button aria-label="Close profile" onClick={()=>initialPerson ? back() : setStack([])}>×</button></div>
      {detail&&<Profile key={detail.id} person={detail} visit={visit} data={data} failed={failed}/>}
    </dialog>
  </main>
}
