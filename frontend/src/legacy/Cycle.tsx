import { useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Medallion, Sigil } from './Art'
import type { Evidence } from './ArchiveDetails'
import type { LegacyData } from './data'
import { gapId, nearestWheelStop, successionWheel, wrapIndex } from './model'

function point(index: number, count: number, radius: number) {
  const angle = (index / count * 360 - 90) * Math.PI / 180
  return [250 + radius * Math.cos(angle), 250 + radius * Math.sin(angle)]
}

function arc(start: number, end: number, count: number, radius: number) {
  return `M${point(start, count, radius).join(' ')} A${radius} ${radius} 0 0 1 ${point(end, count, radius).join(' ')}`
}

export function Cycle({data, onEvidence}: {data: LegacyData; onEvidence: (evidence: Evidence) => void}) {
  const wheel = useMemo(() => successionWheel(data.avatars, data.directSuccession), [data])
  const [turn, setTurn] = useState(0)
  const [elsewhere, setElsewhere] = useState<string>()
  const profileHeading = useRef<HTMLHeadingElement>(null)
  const pointer = useRef<{id: number; x: number} | undefined>(undefined)
  const active = wheel[wrapIndex(turn, wheel.length)]
  const avatar = elsewhere ? data.avatars.find(record => record.id === elsewhere) : active.profile
  const degrees = -turn * 360 / wheel.length
  const select = (index: number) => {
    setElsewhere(undefined)
    setTurn(value => nearestWheelStop(value, index, wheel.length))
  }
  function rotate(direction: number) {
    setElsewhere(undefined)
    setTurn(value => value + direction)
  }
  function startDrag(event: PointerEvent<SVGSVGElement>) {
    if (!event.isPrimary || event.button !== 0) return
    pointer.current = {id: event.pointerId, x: event.clientX}
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  function releaseDrag(event: PointerEvent<SVGSVGElement>) {
    if (pointer.current?.id !== event.pointerId) return
    const distance = event.clientX - pointer.current.x
    if (Math.abs(distance) > 22) rotate(distance > 0 ? 1 : -1)
    pointer.current = undefined
  }
  const stories = avatar ? data.pastLifeConnections.filter(
    record => record.rememberedAvatar === avatar.id || record.witnessAvatar === avatar.id,
  ) : []
  const perspective = avatar?.perspective
  const hasPerspective = perspective && (perspective.temperament || perspective.philosophy || perspective.struggle || avatar.editorialReading || stories.length)
  const wheelIds = new Set(wheel.map(stop => stop.id))
  const otherAvatars = data.avatars.filter(record => !wheelIds.has(record.id))

  function openOther(id: string) {
    setElsewhere(id)
    requestAnimationFrame(() => {
      const heading = profileHeading.current
      if (!heading || heading.getBoundingClientRect().top >= 0) return
      heading.focus({preventScroll: true})
      heading.scrollIntoView({block: 'center'})
    })
  }

  return <div className="legacy-cycle">
    <section className="cycle-wheel" aria-label="Reincarnation wheel" onKeyDown={event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        rotate(event.key === 'ArrowLeft' ? -1 : 1)
      }
    }}>
      <div className="cycle-disc">
        <svg className="cycle-compass" viewBox="0 0 500 500" aria-hidden="true">
          <circle cx="250" cy="250" r="242"/><circle cx="250" cy="250" r="231"/>
          {Array.from({length: 72}, (_, i) => <line key={i} x1="250" x2="250" y1="10" y2={i % 6 === 0 ? 22 : 15} transform={`rotate(${i * 5} 250 250)`}/>)}
          {[0, 90, 180, 270].map(angle => <path key={angle} d="M250 4 256 16 250 28 244 16Z" transform={`rotate(${angle} 250 250)`}/>)}
        </svg>
        <div className="cycle-tumbler" style={{'--turn': `${degrees}deg`} as CSSProperties}>
          <svg className="cycle-engraving" viewBox="0 0 500 500" aria-hidden="true"
            onPointerDown={startDrag} onPointerUp={releaseDrag} onPointerCancel={() => {pointer.current = undefined}}>
            <circle cx="250" cy="250" r="190"/><circle cx="250" cy="250" r="174"/>
            <circle cx="250" cy="250" r="105"/><circle cx="250" cy="250" r="112"/>
            {data.directSuccession.map(edge => <path className="cycle-linked" key={edge.from}
              d={arc(wheel.findIndex(item => item.id === edge.from) + .22,
                wheel.findIndex(item => item.id === edge.to) - .22, wheel.length, 174)}/>)}
            <path className="cycle-gap-line" d={arc(.21, 1.77, wheel.length, 174)}/>
            {wheel.map(({id}, i) => <path key={id} d={`M${point(i, wheel.length, 112).join(' ')}L${point(i, wheel.length, 145).join(' ')}`}/>)}
          </svg>
          {wheel.map(({id, profile}, index) => {
            const [x, y] = point(index, wheel.length, 174)
            const selected = !elsewhere && active.id === id
            return <button key={id} className="cycle-avatar" data-gap={id === gapId || undefined}
              aria-label={profile ? `Avatar ${profile.name}` : 'Unknown generations'}
              aria-pressed={selected} onClick={() => select(index)}
              style={{left: `${x / 5}%`, top: `${y / 5}%`} as CSSProperties}>
              <Medallion characterId={profile?.characterId} avatarId={id} element={profile?.element}/>
              <span className="cycle-name">{profile?.name ?? 'The Gap'}</span>
            </button>
          })}
        </div>
        <div className="cycle-core" aria-hidden="true"><Sigil/><span>Reincarnation</span></div>
      </div>
      <div className="cycle-controls">
        <button className="legacy-round" onClick={() => rotate(-1)} aria-label="Rotate wheel backward">←</button>
        <span><i/> Confirmed succession <i/> Unknown lives</span>
        <button className="legacy-round" onClick={() => rotate(1)} aria-label="Rotate wheel forward">→</button>
      </div>
    </section>
    <div className="cycle-sidebar">
      <section className="cycle-record" aria-label="Selected Avatar" key={avatar?.id ?? gapId}>
        <div className="cycle-record-heading">
          <Medallion characterId={avatar?.characterId} avatarId={avatar?.id} element={avatar?.element}/>
          <div>
            <p className="legacy-kicker">{avatar?.element ? `${avatar.element} Avatar` : avatar ? 'A fragment of the archive' : 'The unwritten cycle'}</p>
            <h2 ref={profileHeading} tabIndex={-1}>{avatar?.name ?? 'Unknown generations'}</h2>
            <p className="cycle-era">{avatar?.era ?? 'Between Wan and the documented line'}</p>
          </div>
        </div>
        {avatar ? <>
          {['szeto', 'sonam', 'xian'].includes(avatar.id) && <p className="cycle-art-note">Illustrator’s interpretation</p>}
          {['gun', 'salai', 'zalir', 'luyu'].includes(avatar.id) && <p className="cycle-art-note">Symbolic illustration</p>}
          <p>{avatar.known}</p>
          {avatar.origin && <p className="cycle-origin"><strong>Origins</strong> {avatar.origin}</p>}
          {avatar.decision && <p className="cycle-origin"><strong>Defining choice</strong> {avatar.decision}</p>}
          {avatar.legacy && <p className="cycle-origin"><strong>Legacy</strong> {avatar.legacy}</p>}
          {hasPerspective && <details className="legacy-disclosure">
            <summary>Personality, philosophy & struggles</summary>
            {avatar.perspective.temperament && <p>{avatar.perspective.temperament}</p>}
            {avatar.perspective.philosophy && <p>{avatar.perspective.philosophy}</p>}
            {avatar.perspective.struggle && <p>{avatar.perspective.struggle}</p>}
            {avatar.editorialReading && <p><strong>Interpretation</strong> {avatar.editorialReading}</p>}
            {stories.length > 0 && <><h3>Echoes of other lives</h3><ul>{stories.map(story => <li key={story.id}>{story.description}</li>)}</ul></>}
          </details>}
          <button className="legacy-text-button" onClick={() => onEvidence({
            title: `${avatar.name} · Sources`, refs: [...avatar.sourceRefs, ...avatar.perspective.sourceRefs, ...stories.flatMap(story => story.sourceRefs)], note: avatar.limits,
          })}>Sources & historical limits ↗</button>
        </> : <>
          <p>{data.anonymousEvidence.description}</p>
          <p>{data.anonymousEvidence.limits}</p>
          <button className="legacy-text-button" onClick={() => onEvidence({title: 'Unknown generations', refs: data.anonymousEvidence.sourceRefs})}>Sources ↗</button>
        </>}
      </section>
      <span className="legacy-visually-hidden" aria-live="polite">{avatar?.name ?? 'Unknown generations'}</span>
      <section className="cycle-other" aria-labelledby="cycle-other-title">
        <h3 id="cycle-other-title">Other Known Avatars</h3>
        <p>Sources identify these Avatars. Their exact places in the cycle remain uncertain.</p>
        <div className="cycle-other-cards">{otherAvatars.map(record => <button key={record.id} className="cycle-other-card"
          aria-label={`Avatar ${record.name}`} aria-pressed={elsewhere === record.id}
          onClick={() => openOther(record.id)}>
          <span className="cycle-other-art">
            <Medallion characterId={record.characterId} avatarId={record.id} element={record.element}/>
          </span>
          <strong>{record.name}</strong>
        </button>)}</div>
      </section>
    </div>
  </div>
}
