import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { loadAnalysis, type Analysis } from '../data/analysis'
import chapters from './chapters.json'
import counts from './counts.json'
import { Reader } from './Reader'
import './library.css'

const colors = ['#70d5ff','#9cffa2','#ff793f','#ffdc77','#e29aff','#50f0fb','#ff89bc']
const symbols = [
  'M16 3Q6 16 6 21a10 10 0 0 0 20 0Q26 16 16 3ZM11 21q0 5 5 5',
  'M2 26 14 6 26 26ZM18 13l4-5 9 18h-5M9 15l4 3 4-5',
  'M17 2C19 14 2 15 8 26Q11 31 16 30C35 27 22 12 17 2ZM16 30Q10 26 17 18Q24 26 16 30',
  'M3 12H20a4 4 0 1 0-4-4M1 17h25a4 4 0 1 1-4 4M4 22h8a4 4 0 1 1-4 4',
  'M16 30Q0 29 2 12Q13 13 16 30Q19 13 30 12Q32 29 16 30ZM11 16Q10 9 16 2Q22 9 21 16',
  'M19 2 6 18h9l-3 12 14-17h-9Z',
  'M16 2a14 14 0 1 0 0 28 14 14 0 0 0 0-28M16 2a7 7 0 0 1 0 14 7 7 0 0 0 0 14M16 8v2M16 22v2',
]
export const volumes = Object.entries(counts).map(([scope,record],index)=>{
  const episodes = record.ids.map(id=>chapters.find(c=>c.id===id)!)
  const series = scope.split('-')[0]
  return {
    ...record, episodes, scope, series, hero:series==='ATLA'?'Aang':'Korra',
    name:episodes[0].book, number:Number(scope.slice(-2)), index,
    style:{'--hue':colors[index],'--col':(index<3?index:index-3)*100/3+'%','--row':index<3?'0%':'100%'} as CSSProperties,
  }
})
export type Volume = typeof volumes[number]

function Cover({volume:v}:{volume:Volume}) {
  return <>
    <span className="jacket" aria-hidden="true"/>
    <svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
      <path d={symbols[v.index]}/>
    </svg>
    <small>Book {v.number}</small>
    <strong>{v.name}</strong>
  </>
}

type Flight = { rect: DOMRect, volume: Volume }

function Opening({flight, finish}:{flight:Flight, finish:()=>void}) {
  const book = useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{
    const el = book.current!
    const {rect} = flight
    // Start at the rendered jacket, including any in-progress hover transform.
    const library = el.closest<HTMLElement>('.library')!
    const spread = library.querySelector<HTMLElement>('.spread')!.getBoundingClientRect()
    const width = Math.min(spread.height*2/3, spread.width/2, window.innerHeight*.47)
    // Align the inner boards with the spread before revealing the wider reading area.
    const centerY = Math.min(spread.top+spread.height/2, window.innerHeight-width*.75-12)
    const offsetY = centerY-window.innerHeight/2
    const style = library.style
    style.setProperty('--board-width', width+'px')
    style.setProperty('--book-y', offsetY+'px')
    style.setProperty('--edge-x', (spread.width/2-width)+'px')
    style.setProperty('--edge-top', Math.max(0,centerY-width*.75-spread.top)+'px')
    style.setProperty('--edge-bottom', Math.max(0,spread.bottom-centerY-width*.75)+'px')
    el.style.setProperty('--dx', rect.left+rect.width/2-window.innerWidth/2+'px')
    el.style.setProperty('--dy', rect.top+rect.height/2-window.innerHeight/2+'px')
    el.style.setProperty('--start-x', String(rect.width/width))
    el.style.setProperty('--start-y', String(rect.height/(1.5*width)))
    return ()=>{
      for (const key of ['board-width','book-y','edge-x','edge-top','edge-bottom']) {
        style.removeProperty('--'+key)
      }
    }
  },[flight])
  return <div className="opening-stage" aria-hidden="true" style={flight.volume.style}
    onAnimationEnd={e=>{if(e.animationName==='book-flight') finish()}}>
    <div className="flying-book" ref={book}>
      <div className="book-block"/>
      <div className="hinge">
        <div className="binding"><Cover volume={flight.volume}/></div>
        <div className="inside-board"/>
      </div>
    </div>
    <div className="spine-light"/>
  </div>
}

export default function Library({back}:{back:()=>void}) {
  const [active,open] = useState<Volume|null>(null)
  const [flight,animate] = useState<Flight|null>(null)
  const [data,ready] = useState<Analysis>()
  const [failure,fail] = useState(false)
  const last = useRef<number|null>(null)
  function load(){
    fail(false)
    void loadAnalysis().then(ready).catch(()=>fail(true))
  }
  useEffect(load,[])
  useEffect(()=>{
    if (flight) {
      const motion = matchMedia('(prefers-reduced-motion: reduce)')
      const finish = () => animate(null)
      motion.addEventListener('change', finish)
      const fallback = window.setTimeout(finish, 1250)
      return () => { motion.removeEventListener('change', finish); clearTimeout(fallback) }
    }
    const id = active ? 'volume-title' : last.current===null ? 'library-title' : 'cover-'+last.current
    document.getElementById(id)?.focus({preventScroll:true})
  },[active,flight])
  return <main className="library" inert={!!flight} data-opening={!!flight}
    onClickCapture={e=>{if(flight) e.stopPropagation()}} aria-labelledby={active?'volume-title':'library-title'}
    onKeyDown={e=>{if(e.key==='Escape' && !e.defaultPrevented) active?open(null):back()}}>
    <div className="sparks" aria-hidden="true">
      {Array.from({length:38},(_,i)=><i key={i} style={{left:i*37%100+'%',top:i*71%100+'%',animationDelay:-i*.68+'s'}}/>)}
    </div>
    <button className="lib-back" onClick={()=>active?open(null):back()} aria-label={active?'Back to library':'Back to paths'}>
      ← <span>{active?'Library':'Paths'}</span>
    </button>
    {active && data && <Reader volume={active} data={data}/>}
    {(!active || flight) &&
      <div className="stacks">
        <h1 id="library-title" tabIndex={-1}>Journey Through the Books</h1>
        {failure && <button onClick={load}>Book data unavailable · Retry</button>}
        {['Aang','Korra'].map(hero=><section className="shelf" key={hero} aria-label={hero}>
          <h2>{hero}</h2>
          <div className="bindings">
            {volumes.filter(v=>v.hero===hero).map(v=>
              <button key={v.scope} id={'cover-'+v.index} className="binding" data-lifted={v===active} disabled={!data} style={v.style}
                onClick={event=>{
                  if (active || flight) return
                  last.current=v.index
                  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
                    animate({rect:event.currentTarget.getBoundingClientRect(),volume:v})
                  }
                  open(v)
                }}>
                <Cover volume={v}/>
              </button>)}
          </div>
        </section>)}
      </div>}
    {flight && <Opening flight={flight} finish={()=>animate(null)}/>}
  </main>
}
