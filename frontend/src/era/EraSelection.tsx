import { useState, type FocusEvent } from 'react'
import type { Era, EraCounts, Series } from '../data/eras'
import { Bay } from './Bay'
import './era.css'

interface Props {
  selected: Era | null
  select: (era: Era) => void
  counts: EraCounts | null
  failed: boolean
  back: () => void
}

function Ornament() {
  return <svg viewBox="0 0 160 16" aria-hidden="true" className="filigree">
    <path d="M0 8 60 7.5 64 5 68 7.5H74V8.5H68L64 11 60 8.5ZM160 8 100 7.5 96 5 92 7.5H86V8.5H92L96 11 100 8.5ZM80 0 83 6 88 8 83 10 80 16 77 10 72 8 77 6Z"/>
  </svg>
}

function Seal() {
  return <svg className="seal" viewBox="0 0 32 32" aria-hidden="true">
    <path d="M16 1 31 16 16 31 1 16Z" fill="#0f2535" stroke="currentColor"/>
    <path d="m9 16 5 5 9-10" fill="none" stroke="currentColor" strokeWidth="2"/>
  </svg>
}

export function EraSelection({ selected, select, counts, failed, back }: Props) {
  const [preview, setPreview] = useState<Era | null>(null)
  const [focused, setFocused] = useState<Era | null>(null)
  const active = preview ?? focused ?? selected
  function controls(era: Era) {
    return {
      'aria-pressed': selected === era,
      onClick: () => select(era),
      onPointerEnter: (event: React.PointerEvent) => {
        if (event.pointerType === 'mouse') setPreview(era)
      },
      onPointerLeave: () => setPreview(null),
      onFocus: (event: FocusEvent) => {
        if (event.target.matches(':focus-visible')) setFocused(era)
      },
      onBlur: () => setFocused(null),
    }
  }

  function shore(era: Series, name: string, subtitle: string) {
    const totals = counts?.[era]
    return <button type="button" className={'shore ' + era} {...controls(era)}>
      <span className="era-label">
        <strong><Seal/>{name}</strong>
        <em>{subtitle}</em>
        {totals && <span className="counts">{totals.books} Books · {totals.episodes} Episodes</span>}
      </span>
    </button>
  }
  return <main className="eras" data-active={active} aria-labelledby="era-title"
    onKeyDown={event => { if (event.key === 'Escape') back() }}>
    <Bay/>
    <h1 id="era-title" tabIndex={-1}>Choose Your Era<Ornament/></h1>
    <button type="button" className="back" onClick={back} aria-label="Back to landing page">
      <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" aria-hidden="true">
        <circle cx="20" cy="20" r="19" opacity=".65"/>
        <path d="M29 20H11m7-7-7 7 7 7" strokeWidth="1.6"/>
      </svg>
    </button>
    {shore('ATLA','Aang','The Last Airbender')}
    {shore('LOK','Korra','The Legend of Korra')}
    <div className="axis" aria-hidden="true"><Ornament/></div>
    <button type="button" className="together" {...controls('both')}>
      <svg className="infinity" viewBox="0 0 54 30" fill="none" stroke="currentColor" aria-hidden="true">
        <path strokeWidth="2" d="M27 15C18 3 15 4 11 4a11 11 0 0 0 0 22C22 26 31 4 43 4a11 11 0 0 1 0 22C38 26 34 24 27 15Z"/>
        <path d="M4 15C7 4 14 5 21 13M50 15C47 26 40 25 33 17"/>
      </svg>
      <span><strong>Both Eras</strong><em>Explore Across Generations</em></span>
      <Seal/>
    </button>
    {failed && <p role="alert">Counts unavailable</p>}
  </main>
}
