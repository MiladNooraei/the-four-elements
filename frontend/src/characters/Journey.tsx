import { useState } from 'react'
import type { Analysis } from '../data/analysis'
import { episodes, words, type Person } from './model'

const num = (n:number)=>n.toLocaleString('en-US')
const pct = (share:number)=>Number(share.toFixed(2))+'%'

export function Journey({person,data}:{person:Person,data:Analysis}) {
  const counts = words[person.id]
  const [selected,select] = useState('')
  const [chapter,inspect] = useState('')
  if (!counts) return <div className="quiet-profile">
    <h3>Beyond dialogue</h3>
    <p>{person.kind==='Companion'?'Animal companions have no comparable speaking profile.':'There is no qualifying series-level speaking profile in the dataset.'} Missing attribution does not establish silence.</p>
  </div>
  const trail = data.episodes.filter(e=>Object.hasOwn(counts,e.episode)).map(e=>({
    ...episodes.get(e.episode)!, total:e.words, amount:counts[e.episode], share:counts[e.episode]*100/e.words,
  }))
  const books = data.books.filter(b=>b.scope.includes('-B')).map(b=>{
    const rows = trail.filter(e=>e.id.startsWith(b.scope))
    const amount = rows.reduce((sum,e)=>sum+e.amount,0)
    return {...b, rows, amount, share:amount*100/b.words}
  }).filter(b=>b.rows.length)
  const highest = trail.reduce((a,b)=>a.share>=b.share?a:b)
  const current = books.find(b=>b.scope===selected) ?? books.find(b=>highest.id.startsWith(b.scope))!
  const previous = books[books.indexOf(current)-1]
  const delta = previous ? current.share-previous.share : 0
  const peak = current.rows.reduce((a,b)=>a.share>=b.share?a:b)
  const active = current.rows.find(e=>e.id===chapter) ?? peak
  const step = current.rows.indexOf(active)
  const total = books.reduce((sum,b)=>sum+b.amount,0)
  const series = person.series.filter(s=>trail.some(e=>e.id.startsWith(s)))
  const max = Math.max(...trail.map(e=>e.share))
  return <div className="journey">
    <h3>{num(total)} attributed words</h3>
    <small>{series.map(s=>s==='ATLA'?'Aang':'Korra').join(' + ')} · {trail.length} episodes analyzed</small>
    <div className="journey-books" aria-label="Book word shares">
      {books.map(b=><button key={b.scope} aria-pressed={b===current} onClick={()=>{select(b.scope);inspect('')}}>
        <i style={{height:b.share/Math.max(...books.map(row=>row.share))*100+'%'}}/>
        <span>{b.rows[0].book}</span><b>{pct(b.share)}</b>
      </button>)}
    </div>
    <div className="book-delta">{num(current.amount)} words in {current.rows[0].book}
      {previous && previous.scope.split('-')[0]===current.scope.split('-')[0] &&
        <> · {delta>0?'+':''}{Number(delta.toFixed(2))} percentage points vs {previous.rows[0].book}</>}
    </div>
    <div className="journey-episodes"  key={current.scope}>
      {current.rows.map((e,i)=><button key={e.id} title={e.title+' · '+pct(e.share)}
        aria-label={'Episode '+(i+1)+' · '+e.title+' · '+pct(e.share)} aria-pressed={active===e}
        onClick={()=>inspect(e.id)}>
        <i style={{height:100*e.share/max+'%',animationDelay:i*.018+'s'}}/>
      </button>)}
    </div>
    <div className="episode-controls">
      <button aria-label="Previous episode" disabled={step===0} onClick={()=>inspect(current.rows[step-1].id)}>‹</button>
      <div aria-live="polite" className="episode-readout">
      <b>{active.book} · Ep. {Number(active.id.slice(-2))} · {active.title}</b>
      <span>{num(active.amount)} of {num(active.total)} words · {pct(active.share)}</span>
      </div>
      <button aria-label="Next episode" disabled={step===current.rows.length-1} onClick={()=>inspect(current.rows[step+1].id)}>›</button>
    </div>
    <button className="peak-link" onClick={()=>{select(highest.id.split('-E')[0]);inspect(highest.id)}}>
      Peak share · {highest.book} {Number(highest.id.slice(-2))} · {pct(highest.share)}
    </button>
    <p className="journey-note">Share of recorded words, not screen time, popularity or story importance. Speaker matches can be incomplete.</p>
  </div>
}
