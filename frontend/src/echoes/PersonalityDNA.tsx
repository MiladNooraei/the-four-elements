import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { episodes } from '../characters/model'
import type { Candidate, QuizData } from '../../../scripts/adaptive/model.mjs'
import { loadQuiz } from './personalityData'
import { Face, prettyAxis } from './SpiritParts'
import './personalityDNA.css'

const valueThemes: Record<string,string> = {
  'protect others':'Protection','protect family':'Family care',family:'Family care',
  fairness:'Fair treatment',justice:'Accountability','preserve life':'Preserving life',
  'preserve balance':'Balance',duty:'Obligation','public service':'Public service',
  freedom:'Individual freedom',liberation:'Liberation',loyalty:'Loyalty',
}
type Pair = [Candidate,Candidate]
const shades=['gold','cyan'] as const

function CharacterSelector({data,id,choose,side}:{data:QuizData;id:string;choose:(id:string)=>void;side:0|1}){
  const [open,setOpen]=useState(false)
  const [query,search]=useState('')
  const trigger=useRef<HTMLButtonElement>(null)
  const field=useRef<HTMLInputElement>(null)
  const list=useRef<HTMLDivElement>(null)
  const label=side===0?'First character':'Second character'
  const name=data.people[id]
  const options=Object.entries(data.people).filter(([,name])=>name.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a,b)=>a[1].localeCompare(b[1]))
  const datasetId='dna-search-'+side
  const close=()=>{setOpen(false);trigger.current?.focus()}
  const select=(key:string)=>{choose(key);close()}
  useEffect(()=>{if(open)field.current?.focus()},[open])
  return <div className="dna-selector" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false)}}
    onKeyDown={e=>{
      if(e.key==='Escape'&&open){e.stopPropagation();close()}
      if(e.key==='ArrowDown'&&e.target===field.current){
        e.preventDefault();list.current?.querySelector('button')?.focus()
      }
    }}>
    <button className="dna-trigger" ref={trigger} aria-expanded={open}
      aria-controls={open?datasetId:undefined} aria-label={label+' · '+name}
      onClick={()=>{search('');setOpen(!open)}}>
      <Face id={id}/><span>Change character</span><i aria-hidden="true">⌄</i>
    </button>
    {open&&<div className="dna-search" id={datasetId}>
      <input ref={field} type="search" value={query} onChange={e=>search(e.target.value)}
        aria-label={'Search '+label.toLowerCase()} placeholder="Find a character…"
        onKeyDown={e=>{if(e.key==='Enter'&&options.length===1){e.preventDefault();select(options[0][0])}}}/>
      <div className="dna-options" ref={list}>
        {options.map(([key,caption])=><button key={key} type="button" aria-pressed={key===id}
          onClick={()=>select(key)}><Face id={key}/>{caption}</button>)}
        {!options.length&&<p role="status">No characters match that search.</p>}
      </div>
    </div>}
  </div>
}

function traitFindings(data:QuizData,pair:Pair){
  const observations=Object.keys(data.dimensions).flatMap(key=>{
    const a=pair[0].axes[key],b=pair[1].axes[key]
    if(!a||!b)return []
    return [{key,a,b,repeated:Math.min(a.episodes,b.episodes)>=2,delta:Math.abs(a.value-b.value),support:Math.sqrt(Math.min(a.episodes,b.episodes))}]
  })
  const repeated=observations.filter(row=>row.repeated)
  return {
    observations,repeated,
    shared:repeated.filter(row=>row.a.value*row.b.value>=.13&&row.delta<.65)
      .sort((x,y)=>y.support*Math.min(Math.abs(y.a.value),Math.abs(y.b.value))-x.support*Math.min(Math.abs(x.a.value),Math.abs(x.b.value))),
    contrasts:repeated.filter(row=>row.delta>=.65)
      .sort((x,y)=>y.delta*y.support-x.delta*x.support),
  }
}
type Finding = ReturnType<typeof traitFindings>['shared'][number]

function tendency(data:QuizData,axis:string,value:number){
  return Math.abs(value)<.18?'Mixed in the observed scenes':data.dimensions[axis][value>0?1:0]
}
const actionPhrases:Record<string,[string,string]>={
  care:['treat others as a means to an end','act to protect others'], risk:['favor safety','accept personal risk'],
  regulation:['react in the moment','respond with deliberation'], agency:['defer to others','act on their own judgment'],
  loyalty:['set aside a prior commitment','keep a commitment at a cost'],
  ambition:['limit their own advancement','seek greater influence'], lead:['take direction','organize and guide others'],
  strategy:['act before checking','plan and test before acting'], flex:['stick with an approach','revise their approach'],
  play:['set levity aside','bring humor or play to the situation'], ideal:['make a practical compromise','hold to a principle at a cost'],
  forgive:['maintain a boundary after harm','reopen a relationship after harm'],
  duty:['set an obligation aside','accept responsibility at a cost'],
  recognition:['step away from attention','seek recognition'],
  resolution:['escalate conflict','look for a way to defuse conflict'],
  perspective:['start from their own account','seek another perspective'],
}
const action=(axis:string,value:number)=>actionPhrases[axis][value>=0?1:0]
const list = new Intl.ListFormat('en',{style:'long',type:'conjunction'})
const distinct = (items:string[]) => [...new Set(items)]

function sharedSentence(row:Finding){
  return 'Both tend to '+action(row.key,row.a.value)+' in the scenes we reviewed.'
}
function contrastSentence(data:QuizData,pair:Pair,row:Finding){
  const [a,b]=pair.map(p=>data.people[p.id])
  if(Math.abs(row.a.value)<.18)return a+' responds in different ways across the scenes we reviewed. '+b+' more often tends to '+action(row.key,row.b.value)+'.'
  if(Math.abs(row.b.value)<.18)return a+' more often tends to '+action(row.key,row.a.value)+'. '+b+' responds in different ways.'
  if(row.a.value*row.b.value<0)return a+' tends to '+action(row.key,row.a.value)+', while '+b+' tends to '+action(row.key,row.b.value)+'.'
  const name=Math.abs(row.a.value)>Math.abs(row.b.value)?a:b
  return 'Both lean the same way, with '+name+' showing a clearer tendency to '+action(row.key,row.a.value)+'.'
}

function TraitMap({data,pair,findings}:{data:QuizData;pair:Pair;findings:ReturnType<typeof traitFindings>}){
  const pool=findings.repeated.length?findings.repeated:findings.observations
  const selected=distinct([...findings.shared.slice(0,2),...findings.contrasts.slice(0,2),...pool].map(r=>r.key)).slice(0,5)
  return <figure className="dna-trait-map dna-spectrum-map" aria-labelledby="dna-map-title">
    <div className="dna-map-heading"><h3 id="dna-map-title">How they act</h3>
      <div className="dna-legend">{pair.map((p,i)=><span key={i} data-side={shades[i]}><i aria-hidden="true"/>{data.people[p.id]}</span>)}</div>
    </div>
    {selected.length?<ul>{selected.map(key=><li className="dna-spectrum-row" key={key}>
      <strong>{prettyAxis(key)}</strong>
      <span className="dna-pole dna-pole-left">{data.dimensions[key][0]}</span>
      <div className="dna-dual-track">
        {pair.map((p,i)=><span className="dna-marker" data-side={shades[i]} key={i}
          style={{'--point':(p.axes[key].value+1)*50+'%'} as CSSProperties}>
          <span className="spirit-sr">{data.people[p.id]} · {tendency(data,key,p.axes[key].value)} · {p.axes[key].episodes} scenes by episode</span>
        </span>)}
      </div>
      <span className="dna-pole dna-pole-right">{data.dimensions[key][1]}</span>
    </li>)}</ul>:<p>There are no traits documented for both characters.</p>}
    <figcaption>{findings.repeated.length?
      'This view highlights traits seen in more than one episode for both characters. Unknown traits are left out.':
      'The available overlap is based on limited scenes. Unknown traits are left out.'}</figcaption>
  </figure>
}

function SplitStory({data,pair,findings}:{data:QuizData;pair:Pair;findings:ReturnType<typeof traitFindings>}){
  return <div className="dna-split" aria-live="polite">
    <section className="dna-share"><h3>What They Share</h3>
      {findings.shared.length?findings.shared.slice(0,1).map(row=><p key={row.key}>{sharedSentence(row)}</p>):
        <p>The scenes we reviewed do not show a clear shared tendency.</p>}
    </section>
    <section className="dna-differ"><h3>Where They Differ</h3>
      {pair[0].id===pair[1].id?<p>Both portraits use the same profile.</p>:
        findings.contrasts.length?findings.contrasts.slice(0,1).map(row=><p key={row.key}>
          <b>{prettyAxis(row.key)}.</b> {contrastSentence(data,pair,row)}
        </p>):<p>There is too little recurring evidence for a clear contrast.</p>}
    </section>
  </div>
}

function MotivationNotes({data,pair}:{data:QuizData;pair:Pair}){
  const [a,b]=pair.map(p=>Object.keys(p.motives).sort((x,y)=>p.motives[y].length-p.motives[x].length))
  const shared=a.filter(k=>b.includes(k)).slice(0,4)
  const values=[a,b].map(motives=>distinct(motives.flatMap(m=>valueThemes[m]?[valueThemes[m]]:[])))
  const commonValues=values[0].filter(v=>values[1].includes(v)).slice(0,4)
  return <section className="dna-motivation">
    <h3>What drives them</h3>
    <p><b>Shared motives</b> {shared.length?list.format(shared):'No shared motive labels in the coded scenes.'}</p>
    {commonValues.length>0&&<p><b>Shared inferred values</b> {list.format(commonValues)}</p>}
    <div className="dna-motive-columns">{pair.map((p,i)=>{
      const others=i===0?b:a, only=(i===0?a:b).filter(k=>!others.includes(k)).slice(0,4)
      return <div key={i} data-side={shades[i]}>
        <b>{data.people[p.id]}</b>
        <p>{only.length?list.format(only):'No distinct motive labels documented here.'}</p>
        <small>Inferred values documented here · {list.format(values[i].filter(v=>!commonValues.includes(v)).slice(0,4))||'No additional labels'}</small>
      </div>
    })}</div>
  </section>
}

function Evidence({data,pair,findings}:{data:QuizData;pair:Pair;findings:ReturnType<typeof traitFindings>}){
  const lenses=[findings.shared[0]?.key,findings.contrasts[0]?.key,...['strategy','duty'].filter(k=>
    findings.observations.some(p=>p.key===k&&!p.repeated))].filter((k):k is string=>!!k)
  const cards=distinct(lenses)
  if(!cards.length)cards.push('')
  return <details className="dna-evidence">
    <summary>See the story moments behind this comparison</summary>
    {cards.map(key=>{
      const observation=findings.observations.find(o=>o.key===key)
      return <div className="dna-story" key={key}>
        <h4>{key?prettyAxis(key):'A scene from each story'}</h4>
        {observation&&!observation.repeated&&<p>Limited evidence · {data.people[pair[0].id]} has {observation.a.episodes} and {data.people[pair[1].id]} has {observation.b.episodes} coded {Math.max(observation.a.episodes,observation.b.episodes)===1?'episode':'episodes'} here. These moments support a scene-level reading only.</p>}
        <div className="dna-story-grid">{pair.map((p,i)=>{
          const axis=p.axes[key]
          const cited=axis?[...new Set(axis.evidence)].slice(0,2):p.observations.slice(0,1)
          return <section key={i} data-side={shades[i]}><strong>{data.people[p.id]}</strong>
            {cited.map(index=>{
              const e=data.evidence[index]
              return <article key={index}><a href={e.episodeSource} target="_blank" rel="noreferrer">{episodes.get(e.episode)?.title??e.episode} ↗</a><p>{e.action}</p></article>
            })}
          </section>
        })}</div>
      </div>
    })}
  </details>
}

export default function PersonalityDNA(){
  const [data,ready]=useState<QuizData>()
  const [failed,fail]=useState(false)
  const [left,chooseLeft]=useState('Q1640011')
  const [right,chooseRight]=useState('Q2536755')
  function load(){fail(false);void loadQuiz().then(ready).catch(()=>fail(true))}
  useEffect(load,[])
  if(failed)return <button onClick={load}>Comparison unavailable · Retry</button>
  if(!data)return <p role="status">Opening the character archive…</p>
  const pair:Pair=[data.candidates.find(p=>p.id===left)!,data.candidates.find(p=>p.id===right)!]
  const findings=traitFindings(data,pair)
  return <div className="dna-comparison">
    <div className="dna-portraits">
      <div className="dna-energy" aria-hidden="true"><i/><i/></div>
      {pair.map((p,i)=><section className="dna-portrait" data-side={shades[i]} key={i}>
        <div className="dna-hero-face" key={p.id}><Face id={p.id}/></div>
        <h2>{data.people[p.id]}</h2>
        <CharacterSelector data={data} id={p.id} choose={i===0?chooseLeft:chooseRight} side={i===0?0:1}/>
      </section>)}
    </div>
    <TraitMap data={data} pair={pair} findings={findings}/>
    <SplitStory data={data} pair={pair} findings={findings}/>
    <MotivationNotes data={data} pair={pair}/>
    <Evidence data={data} pair={pair} findings={findings}/>
  </div>
}
