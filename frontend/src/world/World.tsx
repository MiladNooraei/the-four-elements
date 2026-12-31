import { memo, useEffect, useRef, useState } from 'react'
import { loadAnalysis, type Analysis } from '../data/analysis'
import type { Series } from '../data/eras'
import locations from './places.json'
import { Camera } from './Camera'
import './world.css'

type Place = typeof locations[number]
const scenes = { world:'Explore the World', city:'Republic City', spirit:'Spirit World' }
type Scene = keyof typeof scenes
const eras = { ATLA:'Aang', LOK:'Korra' }
const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g,'')

const Atmosphere = memo(function Atmosphere({ scene }: {scene: Scene}) {
  return <div className="weather" aria-hidden="true">
    <i className="mist"/><i className="tide"/>
    {scene === 'city' && <>
      <i className="windows"/>
      <i className="portal-light"/>
      <svg className="memorial-isle" viewBox="0 0 160 100">
        <ellipse cx="80" cy="89" rx="79" ry="8" fill="#1d2549" opacity=".8"/>
        <path d="M3 83 20 71 45 68 68 59 113 66 130 66 156 82 103 88 52 86Z" fill="#27243e" stroke="#efac7a"/>
        <path d="M53 75V67H61V60H68L73 23H88L93 60H100V67H108V75Z" fill="#856177" stroke="#fbc282"/>
        <path d="M80 23H88L93 60H100V67H108V75H80Z" fill="#342843"/>
        <circle cx="80" cy="16" r="12" fill="#362a48" stroke="#ffcf83" strokeWidth="3"/>
        <path d="M14 90H115M47 96H100" stroke="#ffd692"/>
      </svg>
      {[0,1].map(i => <svg key={i} className="airship" viewBox="0 0 100 42">
        <path d="M22 19 2 3 7 20 2 32Z M38 28 44 39 64 39 71 28" fill="#301f2f"/>
        <ellipse cx="53" cy="18" rx="44" ry="15" fill="#ba7142" stroke="#281c32" strokeWidth="2"/>
        <path d="M10 18Q52 29 96 18Q58 49 10 18" fill="#452638"/>
        <path d="M29 6Q23 19 29 29M74 5Q81 18 74 30M45 36H60" stroke="#ffd490" fill="none"/>
      </svg>)}
    </>}
    {scene === 'spirit' && <i className="spirit-fog"/>}
    {scene === 'spirit' && Array.from({length:55},(_,i)=>
      <i className="wisp" key={i} style={{left:i*37%99+'%',top:i*53%98+'%',animationDelay:-i*.53+'s'}}/>)}
  </div>
})

export default function World({back}:{back:()=>void}) {
  const [era, changeEra] = useState<Series>('ATLA')
  const [scene, setScene] = useState<Scene>('world')
  const [place, choose] = useState<Place|null>(null)
  const [query, search] = useState('')
  const [open, show] = useState(false)
  const [data, loaded] = useState<Analysis>()
  const [failed, fail] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  useEffect(() => { void loadAnalysis().then(loaded).catch(()=>fail(true)) },[])
  useEffect(() => { heading.current?.focus({preventScroll:true}) },[scene])
  useEffect(() => { if(place) close.current?.focus({preventScroll:true}) },[place])

  const sites = locations.filter(p => p.scene===scene && (scene==='spirit' || p.stories[era] || (era==='LOK' && p.stories.ATLA)))
  const results = sites.filter(p=>normalize(p.name+p.region).includes(normalize(query)))
  const chapter = place?.stories[era] ?? place?.stories.ATLA ?? place?.stories.LOK
  function dismiss() { show(false); search('') }
  function select(p:Place|null) {
    dismiss()
    choose(p)
    if (!p && place) document.getElementById('pin-'+place.id)?.focus({preventScroll:true})
  }
  function visit(next:Scene) { dismiss(); choose(null); setScene(next) }
  function leave() { if(scene==='world') back(); else visit('world') }

  return <main className="atlas" data-scene={scene} data-era={era}
    onKeyDown={e=>{ if(e.key==='Escape') {
      e.preventDefault()
      if(open) { dismiss(); heading.current?.focus() }
      else if(place) select(null)
      else leave()
    }}}>
    <header>
      <button className="atlas-back" onClick={leave} aria-label={scene==='world'?'Back to paths':'Return to world map'}>
        ← <span>{scene==='world'?'Paths':'World map'}</span>
      </button>
      <h1 tabIndex={-1} id="atlas-title" ref={heading}>{scenes[scene]}</h1>
      <div className="finder" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)) dismiss()}}>
        <input type="search" aria-label="Find location" placeholder="Search" value={query}
          onFocus={()=>show(true)} onClick={()=>show(true)}
          onChange={e=>{search(e.target.value);show(true)}}
          onKeyDown={e=>{if(e.key==='Enter' && results.length) { e.preventDefault(); select(results[0]) }}}/>
        {open && <div className="matches">
          {results.map(p=><button key={p.id} onClick={()=>select(p)}>{p.name}</button>)}
          {!results.length && <span>No matches</span>}
        </div>}
      </div>
    </header>
    <section className="atlas-stage" aria-label={scenes[scene]}>
      <Camera key={scene+era} target={place} reset={()=>select(null)}
        markers={project=><>
          {scene==='world' && <>
            <div style={{transform:project({x:22,y:62})}}><span className="nation fire-label">Fire Nation</span></div>
            <div style={{transform:project({x:70,y:45})}}><span className="nation earth-label">Earth Kingdom</span></div>
            {era==='LOK' && <div style={{transform:project({x:42,y:26})}}><span className="nation republic-label">United Republic</span></div>}
          </>}
          {sites.map(p=><button className="pin" aria-label={p.name} key={p.id} id={'pin-'+p.id}
            data-x={p.x} data-y={p.y} style={{transform:project(p)}} aria-pressed={place===p}
            onClick={()=>select(p)}>
            <i/><span>{p.name}</span>
          </button>)}
        </>}>
        <div className="painting-atlas"/>
        <Atmosphere scene={scene}/>
        {scene==='world' && era==='LOK' && <div className="republic-zone"/>}
      </Camera>
      {place && chapter && <section key={place.id} className="atlas-story" data-side={place.x>70?'left':'right'} data-edge={place.y>68?'top':'bottom'} aria-labelledby="place-title">
        <button className="story-close" ref={close} aria-label="Close location" onClick={()=>select(null)}>×</button>
        <small>{place.region}</small>
        {scene==='world' && !place.stories[era] && <small>Earlier history · Aang</small>}
        <h2 id="place-title">{place.name}</h2>
        <p>{place.description}</p>
        <p>{chapter.event}</p>
        <small>Connected characters</small>
        <p>{failed?'Unavailable':chapter.characters.map(id=>data?.characters.find(c=>c.id===id)?.name).filter(Boolean).join(' · ')}</p>
        <small>{chapter===place.stories.ATLA?'Aang':'Korra'} · Episodes</small>
        {chapter.episodes.map(e=>{
          const row=data?.episodes.find(r=>r.episode===e.id)
          return <a key={e.id} href={e.source} target="_blank" rel="noreferrer"
            title={row ? row.words.toLocaleString()+' analyzed words · TVmaze' : 'TVmaze'}>
            {e.id.slice(-7).replace('-',' ')} · {e.title} ↗</a>
        })}
        {place.id==='republic' && <button className="enter-city" onClick={()=>visit('city')}>Enter Republic City →</button>}
        {place.id==='portal' && <button className="enter-city" onClick={()=>visit('spirit')}>Enter Spirit World →</button>}
      </section>}
    </section>
    <footer>
      {scene==='world' ? <>
        <div role="group" aria-label="Map era">
          {(['ATLA','LOK'] as const).map(key=><button key={key} aria-pressed={era===key}
            onClick={()=>{if(key!==era){choose(null);changeEra(key)}}}>{eras[key]}</button>)}
        </div>
        <span>Stylized map · Not to scale</span>
        <button onClick={()=>visit('spirit')}>✧ Spirit World</button>
      </> : <>
        <button onClick={()=>visit('world')}>← World map</button>
        <span>{scene==='spirit'?'Across eras · Symbolic paths':'Korra · Illustrated landmarks'}</span>
      </>}
    </footer>
  </main>
}
