import { useState, type CSSProperties } from 'react'
import type { EraCounts } from '../data/eras'
import './hub.css'

import { paths, type PathId } from './paths'

interface Props {
  counts: EraCounts | null
  failed: boolean
  explore: (path: 'world' | 'books' | 'characters' | 'elements') => void
  back: () => void
}

export function Hub({ counts, failed, explore, back }: Props) {
  const [preview, setPreview] = useState<PathId | null>(null)
  const totals = counts && {
    books: counts.ATLA.books + counts.LOK.books,
    episodes: counts.ATLA.episodes + counts.LOK.episodes,
  }

  return <main className="hub" aria-labelledby="hub-title"
    onKeyDown={event => {
      if (event.key === 'Escape') preview === null ? back() : setPreview(null)
    }}>
    <div className="horizon" aria-hidden="true"/>
    <div className="motes" aria-hidden="true">
      {Array.from({length: 42}, (_, i) => <i key={i} style={{
        left: (i * 37 % 101) + '%', top: (i * 63 % 103) + '%',
        animationDelay: -i * 1.37 + 's', animationDuration: 6 + i % 7 + 's',
      }}/>)}
    </div>
    <button className="back" aria-label="Back to landing page" onClick={back}>
      <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" aria-hidden="true">
        <circle cx="20" cy="20" r="19" opacity=".65"/>
        <path d="M29 20H11m7-7-7 7 7 7" strokeWidth="1.6"/>
      </svg>
    </button>
    <h1 id="hub-title" tabIndex={-1}>Choose Your Path</h1>
    <div className="hub-counts" role="status">
      {totals ? `${totals.books} Books · ${totals.episodes} Episodes` : failed ? 'Counts unavailable' : null}
    </div>
    <div className="gateways">
      {paths.map(({ id, title }, i) => <button key={id} className="gateway"
        style={{'--x': (i % 3) * 50 + '%', '--y': i < 3 ? '0%' : '100%'} as CSSProperties}
        aria-pressed={id === 'world' || id === 'books' || id === 'characters' || id === 'elements' ? undefined : preview === id}
        onClick={() => id === 'world' || id === 'books' || id === 'characters' || id === 'elements' ? explore(id) : setPreview(preview === id ? null : id)}>
        <span className="gate-face">
          <span className="gate-art" aria-hidden="true"><span className="gate-ink"/></span>
          <span className="gate-label">{title}</span>
          <span className="gate-detail" aria-live="polite">
            {preview === id ? 'Coming soon' :
              <svg viewBox="0 0 140 14" aria-hidden="true" fill="currentColor">
                <path d="M0 7 53 6 57 4 61 7 57 10 53 8ZM140 7 87 6 83 4 79 7 83 10 87 8ZM70 0 72 5 77 7 72 9 70 14 68 9 63 7 68 5Z"/>
              </svg>}
          </span>
        </span>
      </button>)}
    </div>
  </main>
}
