import { useRef, useState } from 'react'
import { byId } from '../characters/model'
import { eraArt, historicalArt, Medallion } from './Art'
import type { Evidence } from './ArchiveDetails'
import type { Era, LegacyData } from './data'

const precisionLabels = {relative: 'In sequence', approximate: 'Approximate period', uncertain: 'Chronology uncertain'}
const portalThread: Record<string, {id: string; action: string}> = {
  'portals-sealed': {id: 'harmonic-convergence', action: 'Follow the portals to Korra'},
  'harmonic-convergence': {id: 'city-portal', action: 'See the third portal open'},
  'city-portal': {id: 'portals-sealed', action: 'Return to Wan’s decision'},
}

export function Ages({data, onEvidence}: {data: LegacyData; onEvidence: (evidence: Evidence) => void}) {
  const [index, setIndex] = useState(0)
  const [previousArt, setPreviousArt] = useState<string>()
  const [readyArt, setReadyArt] = useState(() => historicalArt(data.events[0]))
  const title = useRef<HTMLHeadingElement>(null)
  const event = data.events[index]
  const era = event.era as Era
  const eraKeys = Object.keys(data.eraLabels) as Era[]
  const eventsInEra = data.events.filter(item => item.era === era)
  const connection = portalThread[event.id]

  function visit(destination: number) {
    const destinationArt = historicalArt(data.events[destination])
    if (destinationArt !== historicalArt(event)) setPreviousArt(readyArt)
    setIndex(destination)
  }
  const art = historicalArt(event)

  function jump(id: string, focus = false) {
    const destination = data.events.findIndex(item => item.id === id)
    if (destination < 0) return
    visit(destination)
    if (focus) requestAnimationFrame(() => title.current?.focus({preventScroll: true}))
  }

  return <div className="legacy-ages">
    <div className="ages-landscapes" aria-hidden="true">
      {previousArt && previousArt !== art && <img key={previousArt} src={previousArt} alt="" className="ages-previous"/>}
      <img key={art} src={art} alt="" decoding="async" className={art === readyArt ? 'ages-current' : undefined}
        onLoad={() => setReadyArt(art)}/>
    </div>
    <div className="ages-content">
      <section className="ages-story" aria-label="Historical event">
        <div className="ages-story-copy" key={event.id}>
          <p className="legacy-kicker">{data.eraLabels[era]}</p>
          <h2 ref={title} tabIndex={-1}>{event.title}</h2>
          <p className="ages-period">{event.when}{event.precision !== 'relative' && ` · ${precisionLabels[event.precision as keyof typeof precisionLabels]}`}</p>
          <p>{event.event}</p>
          <p className="ages-impact"><strong>What changed</strong>{event.consequence}</p>
          {event.characterIds.length > 0 && <ul className="ages-people" aria-label="Connected characters">
            {event.characterIds.map(id => {
              const person = byId.get(id)
              return person && <li key={id} title={person.name}><Medallion characterId={id}/><span>{person.name}</span></li>
            })}
          </ul>}
        </div>
        <div className="ages-links">
          {connection && <button className="legacy-text-button portal-thread" onClick={() => jump(connection.id, true)}>{connection.action} →</button>}
          {!connection && <button className="legacy-text-button portal-thread" onClick={() => jump('portals-sealed', true)}>Trace the spirit portals →</button>}
          <button className="legacy-text-button" onClick={() => onEvidence({
            title: `${event.title} · Sources`, refs: event.sourceRefs,
            note: `${event.when}. ${event.after.length ? 'Follows ' + event.after.map(id => data.events.find(item => item.id === id)?.title).join(', ') + '.' : ''}`,
          })}>Sources ↗</button>
        </div>
        <div className="ages-event-nav" role="group" aria-label="Browse historical events">
          <button className="legacy-round" aria-label="Previous historical event" disabled={index === 0} onClick={() => visit(index - 1)}>←</button>
          <div role="group" aria-label="Events in this era">{eventsInEra.map(item => <button key={item.id} className="ages-tick"
            title={item.title} aria-label={item.title} aria-pressed={event.id === item.id} onClick={() => jump(item.id)}/>)}</div>
          <button className="legacy-round" aria-label="Next historical event" disabled={index === data.events.length - 1} onClick={() => visit(index + 1)}>→</button>
          <span className="legacy-visually-hidden" aria-live="polite">{event.title}</span>
        </div>
      </section>
      <nav className="ages-eras" aria-label="Historical eras">{eraKeys.map(item => <button key={item} aria-pressed={item === era} onClick={() => {
        const first = data.events.findIndex(record => record.era === item)
        if (first >= 0) visit(first)
      }}>
        <img src={eraArt[item]} alt="" loading="lazy"/><span>{data.eraLabels[item]}</span>
      </button>)}</nav>
    </div>
  </div>
}
