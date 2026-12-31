import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import type { QuizData } from '../../../scripts/adaptive/model.mjs'
import { stages } from '../../../scripts/identity-builder/options.mjs'
import { adaptiveQuestion, builderResult, profileFrom, type FollowUp, type Selection, type BuilderMatch } from '../../../scripts/identity-builder/model.mjs'
import { episodes } from '../characters/model'
import { Face, prettyAxis } from './SpiritParts'
import { loadQuiz } from './personalityData'
import './spiritReveal.css'
import './buildPersonality.css'

const andList = new Intl.ListFormat('en',{style:'long',type:'conjunction'})
const stageGlyphs=['✧','◈','✦']
function Words({match,data}:{match:BuilderMatch;data:QuizData}){
  const example=[...match.shared,...(match.different?[match.different]:[])].filter(row=>row.example!==undefined)
  return <details className="reveal-evidence">
    <summary>Story evidence</summary>
    {example.map(row=>{
      const action=data.evidence[row.example!],ep=episodes.get(action.episode)
      return <div className="spirit-moment" key={row.axis}>
        <b>{prettyAxis(row.axis)}</b><p>Your choice · {row.choice}</p><p>{action.action}</p>
        <a href={action.episodeSource} target="_blank" rel="noreferrer">{ep?.title??action.episode} ↗</a>
      </div>
    })}
    {match.values.map(value=>{
      const action=data.evidence[value.index],ep=episodes.get(action.episode)
      return <div className="spirit-moment" key={value.motive}>
        <b>{value.label}</b><p>{action.action}</p><small>Inferred motive · {value.motive}</small><br/>
        <a href={action.episodeSource} target="_blank" rel="noreferrer">{ep?.title??action.episode} ↗</a>
      </div>
    })}
    <small>{match.coverage} traits compared. A few scenes can support a parallel without describing the whole character.</small>
  </details>
}
function Reveal({data,selections,followUps,follow,back,retake}:{
  data:QuizData;selections:Selection;followUps:FollowUp[];follow:(id:string)=>void;back:()=>void;retake:()=>void
}){
  const result=useMemo(()=>builderResult(data,selections,followUps),[data,selections,followUps])
  const [active,choose]=useState(0)
  const match=result.matches[active]
  const heading=useRef<HTMLHeadingElement>(null)
  useEffect(()=>{heading.current?.focus({preventScroll:true})},[])
  const lead=result.matches[0]
  const traits=Object.values(result.profile.traits).flatMap(t=>t.value===null?[]:t.chosen.filter(x=>Math.sign(t.value!)===x.direction).slice(0,1).map(x=>x.label))
  const values=stages[2].options.filter(chip=>selections.values?.includes(chip.id)).map(chip=>chip.label)
  const first=match?.shared[0]
  const name=match&&data.people[match.id]
  const sameRank=(match:BuilderMatch)=>result.matches.filter(m=>m.tier===match.tier).length>1
  return <div className="quiz-reveal spirit-reveal personality-builder-reveal">
    <div className="reveal-halo" aria-hidden="true"><i/><i/><i/></div>
    <h2 tabIndex={-1} ref={heading}>{lead?'Your Spirit Echoes':'Your path is still taking shape'}</h2>
    {traits.length>0&&<p className="builder-summary">Your choices included {andList.format(traits.slice(0,3))}{values.length>0?'. You highlighted '+andList.format(values.slice(0,2))+' as important':''}.</p>}
    {match?<>
      <div className="echo-orbit builder-orbit" role="group" aria-label="Your character counterparts">
        <span className="echo-orbit-ring" aria-hidden="true"/>
        {result.matches.map((m,i)=><button key={m.id}
          className={i===0?'echo-focus':'echo-satellite echo-satellite-'+i}
          aria-pressed={i===active} onClick={()=>choose(i)}
          style={{'--delay':i*75+'ms'} as CSSProperties}>
          <Face id={m.id}/><strong>{data.people[m.id]}</strong>
          <small>{sameRank(m)?'Tied ':''}#{m.tier}</small>
        </button>)}
      </div>
      <div className="echo-reading" key={match.id} aria-live="polite">
        <div className="echo-reading-name"><h3>{name}</h3><span>{match.supported?'Supported match':'Exploratory counterpart'}</span></div>
        {match.shared.length>0&&<ul className="echo-traits" aria-label="Shared characteristics">
          {match.shared.map(s=><li key={s.axis}>{prettyAxis(s.axis)}</li>)}
          {match.shared.length<3&&match.values.slice(0,3-match.shared.length).map(v=><li key={v.motive}>{v.label}</li>)}
        </ul>}
        {first?<p>You picked “{first.choice}.” {name}’s scenes show a similar approach to {prettyAxis(first.axis).toLowerCase()}.</p>:
          match.values.length?<p>You marked {match.values[0].label.toLowerCase()} as important. A related motive appears in {name}’s documented decisions.</p>:
          <p>{name} is among the closest comparisons, though the overlap is difficult to sum up in a single trait.</p>}
        {match.different&&<p className="echo-contrast"><b>A difference</b> · You chose “{match.different.choice}.” {name}’s coded scenes lean the other way on {prettyAxis(match.different.axis).toLowerCase()}.</p>}
        {result.deferred>0&&<p><small>A group of {result.deferred} close profiles is left together beyond these portraits.</small></p>}
        <div className="echo-reading-links"><Words data={data} match={match}/>
          <button className="spirit-link" onClick={()=>follow(match.id)}>Character Chronicles ↗</button>
        </div>
      </div>
    </>:<p className="builder-summary">{result.status==='insufficient'?'Try a few more choices about how you act. Values help with context, but they do not supply enough behavioral evidence on their own.':
      result.status==='ambiguous'?'Several profiles are too close to choose a small group fairly.':
      'The documented choices do not give enough overlap for a supported counterpart.'}</p>}
    <div className="quiz-controls"><button onClick={back}>← Edit choices</button><button onClick={retake}>Start over</button></div>
  </div>
}

export default function BuildPersonality({follow}:{follow:(id:string)=>void}){
  const [data,ready]=useState<QuizData>()
  const [failed,fail]=useState(false)
  const [stage,step]=useState(0)
  const [selections,choose]=useState<Selection>({})
  const [supplement,add]=useState<FollowUp[]>([])
  const [showResult,reveal]=useState(false)
  const [skipFollow,skip]=useState(false)
  const heading=useRef<HTMLHeadingElement>(null)
  function load(){fail(false);void loadQuiz().then(ready).catch(()=>fail(true))}
  useEffect(load,[])
  const grouped=stages[stage]
  const profile=useMemo(()=>profileFrom(selections,supplement),[selections,supplement])
  const next=!grouped&&data&&!skipFollow?adaptiveQuestion(profile,supplement,data.questions,data.candidates):null
  useEffect(()=>{heading.current?.focus({preventScroll:true})},[stage,next?.id])
  function back(){
    if(!grouped&&supplement.length&&!showResult){add(supplement.slice(0,-1));skip(false);return}
    step(Math.max(0,Math.min(stage-1,2)));add([]);skip(false);reveal(false)
  }
  function retake(){step(0);choose({});add([]);skip(false);reveal(false)}
  if(failed)return <button onClick={load}>Personality archive unavailable · Retry</button>
  if(!data)return <p role="status">Opening the spirit path…</p>
  if(showResult)return <Reveal data={data} selections={selections} followUps={supplement} follow={follow} back={back} retake={retake}/>
  return <div className="personality-builder">
    <ol className="builder-progress" aria-label="Personality builder stages">
      {stages.map((item,i)=><li key={item.id} data-state={i===stage?'current':i<stage?'done':'ahead'} aria-current={i===stage?'step':undefined}>
        <span aria-hidden="true">{stageGlyphs[i]}</span>{item.name}
      </li>)}
    </ol>
    {grouped?<section key={grouped.id} className="builder-stage">
      <h2 ref={heading} tabIndex={-1}>{grouped.prompt}</h2>
      <p className="builder-guidance" aria-live="polite">Choose the {grouped.target} that fit best. · {profile.counts[grouped.id]} selected</p>
      <div className="builder-chips" role="group" aria-label={grouped.name}>
        {grouped.options.map(option=>{
          const selected=selections[grouped.id]?.includes(option.id)??false
          return <button key={option.id} aria-pressed={selected} onClick={()=>{
            const current=selections[grouped.id]??[]
            choose({...selections,[grouped.id]:selected?current.filter(id=>id!==option.id):[...current,option.id]})
          }}><span aria-hidden="true">{selected?'✦':'◇'}</span>{option.label}</button>
        })}
      </div>
      {Object.values(profile.traits).some(t=>t.mixed&&t.value===null)&&
        <small className="builder-mixed">Some choices point in different directions. That can depend on the situation, so we leave those traits open for now.</small>}
      <div className="quiz-controls">
        {stage>0&&<button onClick={back}>← Back</button>}
        <button className="quiz-primary" disabled={profile.counts[grouped.id]<grouped.min} onClick={()=>step(stage+1)}>
          {stage===2?'Continue toward the reveal':'Continue →'}
        </button>
      </div>
    </section>:next?<section key={next.id} className="builder-stage builder-refinement">
      <small>Optional follow-up {supplement.length+1} of up to 3</small>
      <h2 ref={heading} tabIndex={-1}>{next.prompt}</h2>
      <div className="builder-chips" role="group" aria-label="Choose a follow-up answer">
        {next.options.map(option=><button key={option.id} onClick={()=>add([...supplement,{axis:next.axis,value:option.traits[next.axis],label:option.label}])}>
          <span aria-hidden="true">◇</span>{option.label}</button>)}
      </div>
      <div className="quiz-controls"><button onClick={back}>← Back</button><button onClick={()=>skip(true)}>Skip to reveal</button></div>
    </section>:<section className="builder-stage builder-threshold">
      <div className="quiz-sigil" aria-hidden="true">✦</div><h2 ref={heading} tabIndex={-1}>The clearing awaits</h2>
      <p>See the characters whose choices echo yours.</p>
      <div className="quiz-controls"><button onClick={back}>← Edit choices</button>
        <button className="quiz-primary" onClick={()=>reveal(true)}>Reveal my echoes</button></div>
    </section>}
    <small className="builder-footnote">For entertainment · Your choices stay on this page.</small>
  </div>
}
