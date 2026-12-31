import { useRef, useState } from 'react'
import type { Analysis } from '../data/analysis'
import type { Volume } from './Library'
import chapters from './chapters.json'

const sections = ['The Story','The Voices','The Themes']
// Interpret the published terms and examples, never assign a topic to an episode.
const notes: Record<string,string> = {
  zaofu: 'All four leading examples come from Balance, where the struggle over Zaofu reaches Republic City.',
  spirits: 'The portal vocabulary brings Wan’s origin story and Korra’s confrontation with darkness together.',
  lord: 'Titles of power link the Earth King’s court to the Fire Nation invasion across Aang’s three books.',
  water: 'All four examples come from Water. Broad words like “fun” make this a loose grouping.',
  equalists: 'This cluster pairs the language of the arena with the Equalists’ challenge to bending.',
}
const guide = [
  'Chapter summaries are original. Titles and first air dates come from TVmaze. Word counts include retained introductions and unmapped speakers. Five Korra chapters use recovered transcripts. Coverage does not guarantee every line is present.',
  'Ranked by share of all recorded words in this book. A profile needs 30 dialogue rows, 200 words and three episodes. Each trail shows a speaker’s percentage of the words in each episode, scaled to their own peak. Zero means no words attributed in the data. Speaker matching is imperfect.',
  'Distinctive words occur more often here than in the other books of the same series. We filter common words and require at least 10 uses here and 5 elsewhere. The five clusters come from a topic model (NMF) of all 113 episodes. They group words that tend to appear together. Of the three models tested, the five-cluster fit was most stable across repeat runs and episode samples. These clues do not establish plot categories. Each book opens on a cluster with a leading example from it when available.',
]
const fmt = (n:number)=>n.toLocaleString('en-US')
const percent = (n:number)=>Number(n.toFixed(2))+'%'
const date = new Intl.DateTimeFormat('en-AU',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})

export function Reader({volume:v,data}:{volume:Volume,data:Analysis}) {
  const [tab,section] = useState(0)
  const [index,select] = useState(0)
  const [rank,track] = useState(0)
  const [page,turn] = useState(0)
  const [term,pick] = useState(0)
  const [topic,cluster] = useState(()=>Math.max(0,data.topics.findIndex(t=>t.examples.some(e=>e.startsWith(v.scope)))))
  const info = useRef<HTMLDialogElement>(null)
  const sectionNav = useRef<HTMLElement>(null)
  const book = data.books.find(b=>b.scope===v.scope)!
  const series = data.books.find(b=>b.scope===v.series)!
  const cast = data.characters.filter(c=>c.scope===v.scope).sort((a,b)=>b.words-a.words)
  const episodes = v.episodes.map(c=>({...c,...data.episodes.find(e=>e.episode===c.id)!}))
  const current = episodes[index]
  const speaker = cast[rank]
  const words = (v.speakers as Record<string,number[]>)[speaker.id]
  const shares = words.map((n,i)=>100*n/episodes[i].words)
  const high = Math.max(...shares)
  const peak = shares.indexOf(high)
  const token = v.terms[term]
  const group = data.topics[topic]
  function jumpToSection(next: number) {
    section(next)
    sectionNav.current?.querySelectorAll('button')[next]?.focus({preventScroll:true})
  }
  const paging = (i:number,n:number,change:(i:number)=>void,label:string)=>
    <div className="page-turn">
      <button disabled={i===0} aria-label={'Previous '+label} onClick={()=>change(i-1)}>←</button>
      <span>{i+1} / {n}</span>
      <button disabled={i===n-1} aria-label={'Next '+label} onClick={()=>change(i+1)}>→</button>
    </div>
  return <article className="reader" style={v.style}>
    <h1 id="volume-title" tabIndex={-1}>{v.hero} · Book {v.number} — {v.name}</h1>
    <button className="book-info" onClick={()=>info.current?.showModal()} title="About the data" aria-label="About the data">i</button>
    <dialog aria-label="About the data" ref={info} onKeyDown={e=>e.stopPropagation()}>
      <h2>{sections[tab]}</h2>
      <p>{guide[tab]}</p>
      <p>Dialogue sources include Appa via TidyTuesday, projectATLA and Avatar Wiki contributors. Analyses use aggregate counts.</p>
      <a href={current.source} target="_blank" rel="noreferrer">Episode metadata · TVmaze ↗</a>
      <button onClick={()=>info.current?.close()}>Close</button>
    </dialog>
    <nav ref={sectionNav} aria-label="Book sections">
      {sections.map((name,i)=><button key={name} aria-pressed={tab===i} onClick={()=>section(i)}>{name}</button>)}
    </nav>
    <div className="spread">
      {tab===0 && <>
        <section className="leaf">
          <h2>Chapters</h2>
          <p>{episodes.length} episodes · {fmt(book.words)} words</p>
          <div className="timeline">
            {episodes.map((e,i)=><button key={e.id} aria-label={'Episode '+(i+1)+' · '+e.title}
              title={e.title} aria-pressed={index===i} onClick={()=>select(i)}>{i+1}</button>)}
          </div>
          {paging(index,episodes.length,select,'episode')}
        </section>
        <section className="leaf" aria-live="polite">
          <div className="chapter-paint" aria-hidden="true"/>
          <div className="reading" key={current.id}>
            <small>Episode {index+1} · {date.format(new Date(current.airdate))}</small>
            <h2>{current.title}</h2>
            <p>{current.summary}</p>
            <p className="annotation">{fmt(current.words)} words · {v.hero}’s share {percent(current.lead_pct)}
              {current.recovered && ' · Recovered text'}</p>
          </div>
          <button className="ink" onClick={()=>jumpToSection(1)}>Explore the voices →</button>
        </section>
      </>}
      {tab===1 && <>
        <section className="leaf">
          <h2>Share of dialogue</h2>
          <p className="annotation">Word share measures dialogue, not screen time or popularity.</p>
          <div className="ranks">
            {cast.slice(page*6,page*6+6).map((c,i)=><button key={c.id} aria-pressed={c.id===speaker.id}
              onClick={()=>track(page*6+i)}>
              <i style={{width:100*c.words/cast[0].words+'%',animationDelay:i*.045+'s'}}/>
              <span>{page*6+i+1}. {c.name}</span><b>{percent(c.pct)}</b>
            </button>)}
          </div>
          {paging(page,Math.ceil(cast.length/6),i=>{turn(i);track(i*6)},'ranks')}
        </section>
        <section className="leaf">
          <h2>{speaker.name}</h2>
          <p>{fmt(speaker.words)} words · {percent(speaker.pct)} of {v.name}</p>
          <div className="voice-trail" key={speaker.id} role="group" aria-label="Episode word shares">
            {shares.map((share,i)=><button key={i} aria-pressed={i===index}
              aria-label={'Episode '+(i+1)+' · '+percent(share)} title={episodes[i].title+' · '+percent(share)}
              onClick={()=>select(i)}>
              <i style={{height:share/high*100+'%',animationDelay:i*.02+'s'}}/>
            </button>)}
          </div>
          <div className="trail-ends"><span>1</span><span>Episode</span><span>{episodes.length}</span></div>
          <div aria-live="polite">
            <button className="ink" onClick={()=>jumpToSection(0)}>{index+1}. {current.title} ↗</button>
            <p>{fmt(words[index])} of {fmt(current.words)} words · {percent(shares[index])}</p>
          </div>
          <button className="ink" onClick={()=>select(peak)}>Highest share · Ep. {peak+1} · {percent(shares[peak])}</button>
        </section>
      </>}
      {tab===2 && <>
        <section className="leaf">
          <h2>Distinctive words</h2>
          <p className="annotation">Which words stand out in {v.name}?</p>
          <div className="word-wheel">
            {v.terms.map((t,i)=><button key={t.word} aria-pressed={term===i} onClick={()=>pick(i)}>{t.word}</button>)}
          </div>
          <p aria-live="polite">“{token.word}” appears {token.hits} times here. Per 1,000 words, that’s <b>{(1000*token.hits/book.words).toFixed(2)}</b> here and <b>{(1000*token.elsewhere/(series.words-book.words)).toFixed(2)}</b> across {v.hero}’s other books.</p>
        </section>
        <section className="leaf">
          <h2>Across seven books</h2>
          <p className="annotation">Exploratory word clusters · These words often travel together.</p>
          <div className="cluster" key={topic} aria-live="polite">
            <strong>{group.terms.join(' · ')}</strong>
            <p>{notes[group.terms[0]]}</p>
            <small>Strong examples</small>
            {group.examples.map(id=>{
              const c=chapters.find(e=>e.id===id)!
              return <span key={id}>{c.book} · {c.title}</span>
            })}
          </div>
          {paging(topic,data.topics.length,cluster,'cluster')}
        </section>
      </>}
    </div>
  </article>
}
