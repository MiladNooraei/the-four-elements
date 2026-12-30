import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { describeMatch, nextQuestion, policy, revealCounterparts, type AnswerMap, type RevealMatch, type QuizData } from '../../../scripts/adaptive/model.mjs'
import { loadQuiz } from './personalityData'
import { Face, prettyAxis } from './SpiritParts'
import { episodes } from '../characters/model'

import './spiritReveal.css'
type Turn={ question:string; answer:string|null }
const answersFrom=(trail:Turn[]):AnswerMap=>Object.fromEntries(trail.map(t=>[t.question,t.answer]))

function EpisodeNotes({match,data}:{match:RevealMatch;data:QuizData}){
  const detail=describeMatch(match,data)
  const entries=[...detail.shared,...detail.differences].filter(item=>item.example)
  return <details className="reveal-evidence">
    <summary>Story moments and answer evidence</summary>
    {entries.map((item,i)=>{
      const example=item.example!, ep=episodes.get(example.episode)
      return <section className="spirit-moment" key={i}>
        <b>{prettyAxis(item.axis)}</b><p>{item.explanation}</p>
        <p>{example.action}</p>
        <a href={ep?.source} target="_blank" rel="noreferrer">{ep?.title??example.episode} ↗</a>
      </section>
    })}
    {detail.motivations.map(m=><p key={m.motive}>{m.explanation} {m.example}</p>)}
    <small>{match.coverage} shared traits · {match.episodeCount} coded episodes. {match.rankSensitivity&&'The result can move when an individual trait is removed.'}</small>
  </details>
}
function Reveal({data,answers,follow,retake,back}:{data:QuizData;answers:AnswerMap;follow:(id:string)=>void;retake:()=>void;back:()=>void}){
  const outcome=useMemo(()=>revealCounterparts(data,answers),[data,answers])
  const [current,choose]=useState(0)
  const match=outcome.matches[current]
  const name=match&&data.people[match.character]
  const title=useRef<HTMLHeadingElement>(null)
  useEffect(()=>{title.current?.focus({preventScroll:true})},[])
  const labels=(axis:string,value:number)=>data.dimensions[axis][value<0?0:1].toLowerCase()
  const shared=match?.shared[0]
  const choice=shared&&[...shared.questions].filter(q=>q.value*shared.value>0).sort((a,b)=>Math.abs(b.value)-Math.abs(a.value))[0]
  const opposite=match?.differences.find(t=>t.value*t.candidateValue<0&&Math.abs(t.candidateValue)>=.18)
    ??match?.differences[0]
  const tied=outcome.matches.some((m,i)=>i>0&&m.tier===outcome.matches[0].tier)
  return <div className="quiz-reveal spirit-reveal" data-result={outcome.status}>
    <div className="reveal-halo" aria-hidden="true"><i/><i/><i/></div>
    <h2 ref={title} tabIndex={-1}>{match?'Your Spirit Echoes':'The mist has not cleared'}</h2>
    {match?<>
      <div className="echo-orbit" aria-label="Your character counterparts">
        <span className="echo-orbit-ring" aria-hidden="true"/>
        {outcome.matches.map((item,i)=><button key={item.character} className={i===0?'echo-focus':'echo-satellite echo-satellite-'+i}
          aria-pressed={i===current} style={{'--delay':i*85+'ms'} as CSSProperties} onClick={()=>choose(i)}>
          <Face id={item.character}/><strong>{data.people[item.character]}</strong>
        </button>)}
      </div>
      <div className="echo-reading" key={match.character} aria-live="polite">
        <div className="echo-reading-name"><h3>{name}</h3>
          <span>{match.support==='supported'?'Supported match':'Exploratory counterpart'}{current===0&&tied?' · Other portraits are close':''}</span>
        </div>
        {!!match.shared.length&&<ul className="echo-traits" aria-label="Shared traits">
          {match.shared.map(s=><li key={s.axis}>{prettyAxis(s.axis)}</li>)}
        </ul>}
        {shared&&choice?<p>You chose “{choice.label}” That answer and {name}’s scenes both lean toward “{labels(shared.axis,shared.value)}.”</p>:
          <p>The documented choices give {name} the closest available overlap, but few clear shared tendencies stand out.</p>}
        {opposite&&<p className="echo-contrast"><b>Where you differ</b> · {opposite.value*opposite.candidateValue<0&&Math.abs(opposite.candidateValue)>=.18?
          <>In {prettyAxis(opposite.axis).toLowerCase()}, your choices lean toward “{labels(opposite.axis,opposite.value)}.” {name}’s scenes lean toward “{labels(opposite.axis,opposite.candidateValue)}.”</>:
          <>{name}’s coded choices show a {Math.abs(opposite.candidateValue)>Math.abs(opposite.value)?'stronger':'less consistent'} lean on {prettyAxis(opposite.axis).toLowerCase()}.</>}
        </p>}
        {outcome.deferred>0&&<p><small>{outcome.deferred} other close counterparts are left together beyond this display.</small></p>}
        <div className="echo-reading-links"><EpisodeNotes match={match} data={data}/>
          <button className="spirit-link" onClick={()=>follow(match.character)}>Character Chronicles ↗</button>
        </div>
      </div>
    </>:<p className="spirit-caption">{outcome.status==='insufficient_responses'?
      'Your answers cover too few traits to suggest a counterpart. You can review a skipped question or retake the journey.':
      outcome.status==='ambiguous'?'The closest profiles are too similar to choose a short group fairly.':
      'The available scenes do not give enough clear overlap for a result.'}</p>}
    <div className="quiz-controls"><button onClick={back}>← Review last answer</button><button onClick={retake}>Retake quiz</button></div>
  </div>
}

export default function SpiritQuiz({follow}:{follow:(id:string)=>void}){
  const [data,ready]=useState<QuizData>()
  const [failed,fail]=useState(false)
  const [started,start]=useState(false)
  const [trail,setTrail]=useState<Turn[]>([])
  const [position,move]=useState(0)
  const [draft,select]=useState<string|null>(null)
  const [revealed,reveal]=useState(false)
  const prompt=useRef<HTMLHeadingElement>(null)
  function load(){fail(false);void loadQuiz().then(ready).catch(()=>fail(true))}
  useEffect(load,[])
  const prefix=useMemo(()=>trail.slice(0,position),[trail,position])
  const answers=useMemo(()=>answersFrom(prefix),[prefix])
  const next=data&&started?nextQuestion(data.questions,answers,data.candidates,prefix.map(t=>t.question)):undefined
  const question=data?.questions.find(q=>q.id===next?.question)
  useEffect(()=>{if(question)prompt.current?.focus({preventScroll:true})},[question?.id])
  function advance(answer:string|null){
    if(!question)return
    setTrail([...prefix,{question:question.id,answer}]);move(position+1);select(null)
  }
  function back(){
    if(position<=0){start(false);return}
    reveal(false);move(position-1);select(trail[position-1]?.answer??null)
  }
  function retake(){setTrail([]);move(0);select(null);reveal(false);start(true)}
  if(failed)return <button onClick={load}>Quiz unavailable · Retry</button>
  if(!data)return <p role="status">Opening the spirit path…</p>
  if(!started)return <div className="quiz-intro">
    <div className="quiz-sigil" aria-hidden="true">✧</div>
    <h2>Listen for your echoes</h2>
    <p>Choose what you would do. Follow 20 short situations, then up to five follow-ups if they can clarify a close result.</p>
    <button className="quiz-primary" onClick={()=>start(true)}>Begin the journey</button>
    <small>An entertainment experience based on interpretive character research. Answers stay in this page.</small>
  </div>
  if(!question){
    if(revealed)return <Reveal data={data} answers={answers} follow={follow} retake={retake} back={back}/>
    return <div className="quiz-intro quiz-threshold">
      <div className="quiz-sigil" aria-hidden="true">✦</div><h2>The clearing awaits</h2>
      <p>{prefix.filter(t=>t.answer!==null).length} choices recorded · {Math.max(0,position-policy.core)} follow-up prompts</p>
      <button className="quiz-primary" onClick={()=>reveal(true)}>Reveal my echoes</button>
      <button onClick={back}>← Review last answer</button>
    </div>
  }
  return <div className="quiz-trail" style={{'--progress':position/(policy.core+policy.extra)} as CSSProperties}>
    <div className="quiz-atmosphere" aria-hidden="true"/>
    <div className="quiz-progress">
      <span>{position<policy.core?`Question ${position+1} of ${policy.core}`:`Follow-up ${position-policy.core+1} of up to ${policy.extra}`}</span>
      <progress max={policy.core+policy.extra} value={position} aria-label="Quiz progress"/>
    </div>
    <div className="quiz-question" key={question.id}>
      <h2 ref={prompt} tabIndex={-1}>{question.prompt}</h2>
      <fieldset><legend className="spirit-sr">Choose one answer</legend>
        {question.options.map(option=><label key={option.id} className="quiz-answer">
          <input type="radio" name="spirit-answer" checked={draft===option.id} onChange={()=>select(option.id)} value={option.id}/>
          <span>{option.label}</span>
        </label>)}
      </fieldset>
    </div>
    <div className="quiz-controls">
      <button onClick={back}>← Back</button>
      <button className="spirit-link" onClick={()=>advance(null)}>Skip</button>
      <button className="quiz-primary" disabled={draft===null} onClick={()=>advance(draft)}>Continue →</button>
    </div>
  </div>
}
