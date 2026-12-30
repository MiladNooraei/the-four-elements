import { useEffect, useRef, useState, type CSSProperties } from 'react'
import '@fontsource-variable/inter'
import { ArchiveDetails, type Evidence } from './ArchiveDetails'
import { eraArt, Sigil } from './Art'
import { Cycle } from './Cycle'
import { Ages } from './Ages'
import { Wisdom } from './Wisdom'
import { loadLegacy, type LegacyData } from './data'
import temple from './art/temple.webp'
import sanctuary from './art/sanctuary.webp'
import './legacy.css'

const portals = [
  {id: 'cycle', title: 'The Avatar Cycle', subtitle: 'Follow the lives that shaped the world', art: temple},
  {id: 'ages', title: 'Through the Ages', subtitle: 'Walk through the world’s history', art: eraArt.ancient},
  {id: 'wisdom', title: 'Words of Wisdom', subtitle: 'Carry a teaching into your day', art: sanctuary},
] as const
type View = typeof portals[number]['id']

export default function Legacy({back}: {back: () => void}) {
  const [page, setPage] = useState<View>()
  const [data, setData] = useState<LegacyData>()
  const [failed, setFailed] = useState(false)
  const [evidence, setEvidence] = useState<Evidence>()
  const heading = useRef<HTMLHeadingElement>(null)
  const lastPortal = useRef<View>(undefined)
  const entry = !page

  function load() {
    setFailed(false)
    void loadLegacy().then(setData).catch(() => setFailed(true))
  }
  useEffect(load, [])
  useEffect(() => {
    if (!page && lastPortal.current) document.getElementById('legacy-portal-' + lastPortal.current)?.focus({preventScroll: true})
    else heading.current?.focus({preventScroll: true})
  }, [page])

  const leave = () => page ? setPage(undefined) : back()
  const portal = portals.find(item => item.id === page)
  return <main className="legacy" data-room={page ?? 'entry'} aria-labelledby="legacy-title"
    onKeyDown={event => {
      if (event.key === 'Escape' && !evidence && !event.defaultPrevented) leave()
    }}>
    {page !== 'ages' && <div className="legacy-backdrop" style={{backgroundImage: `url("${page === 'wisdom' ? sanctuary : temple}")`}} aria-hidden="true"/>}
    <div className="legacy-motes" aria-hidden="true">
      {Array.from({length: 17}, (_, i) => <i key={i} style={{
        left: `${(i * 41 + 7) % 100}%`, top: `${(i * 27 + 21) % 100}%`,
        animationDelay: `${-(i * 1.23)}s`, animationDuration: `${6 + i % 6}s`,
      }}/>)}
    </div>
    <header className="legacy-header">
      <button className="legacy-back" onClick={leave}>← <span>{entry ? 'Paths' : 'Avatar Legacy'}</span></button>
      <div className="legacy-heading">
        <h1 id="legacy-title" ref={heading} tabIndex={-1}>{portal?.title ?? 'The Avatar Legacy'}</h1>
        <span className="legacy-flourish" aria-hidden="true"><i/></span>
      </div>
    </header>
    {entry ? <nav className="legacy-portals" aria-label="Avatar Legacy exhibits">
      {portals.map(item => <button key={item.id} id={`legacy-portal-${item.id}`} data-portal={item.id}
        onClick={() => {lastPortal.current = item.id; setPage(item.id)}}
        style={{'--portal-art': `url("${item.art}")`} as CSSProperties}>
        <span className="legacy-portal-sigil"><Sigil kind={item.id}/></span>
        <span className="legacy-portal-copy"><strong>{item.title}</strong><small>{item.subtitle}</small><span aria-hidden="true">↗</span></span>
      </button>)}
    </nav> : data ? <div className="legacy-room" key={page}>
      {page === 'cycle' && <Cycle data={data} onEvidence={setEvidence}/>}
      {page === 'ages' && <Ages data={data} onEvidence={setEvidence}/>}
      {page === 'wisdom' && <Wisdom data={data} onEvidence={setEvidence}/>}
    </div> : <div className="legacy-loading" role="status">{failed
      ? <><p>The archive could not open.</p><button onClick={load}>Try again</button></>
      : <p>Opening the archive…</p>}</div>}
    <ArchiveDetails evidence={evidence} close={() => setEvidence(undefined)} sources={data?.sources ?? []}/>
  </main>
}
