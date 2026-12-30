import { useEffect, useRef } from 'react'
import type { LegacyData } from './data'

export type Evidence = {
  title: string
  refs: string[]
  note?: string
  community?: string[]
  reflection?: {character?: string; theme: string; meaning: string; scene: string; significance: string; prompt: string}
}

export function ArchiveDetails({evidence, close, sources}: {
  evidence: Evidence | undefined; close: () => void; sources: LegacyData['sources']
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (evidence && !dialog.current?.open) dialog.current?.showModal()
    if (!evidence && dialog.current?.open) dialog.current.close()
  }, [evidence])
  const sourceMap = new Map(sources.map(source => [source.id, source]))
  return <dialog ref={dialog} className="legacy-dialog" onClose={close} aria-labelledby="legacy-evidence-title"
    onKeyDown={event => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.currentTarget.close()
    }}>
    {evidence && <>
      <header><h2 id="legacy-evidence-title">{evidence.title}</h2>
        <form method="dialog"><button className="legacy-round" aria-label={evidence.reflection ? 'Return to All Wisdom' : 'Close sources'} autoFocus>×</button></form>
      </header>
      {evidence.reflection && <div className="wisdom-detail">
        <p className="wisdom-detail-byline">{evidence.reflection.character} · {evidence.reflection.theme}</p>
        <h3>Original reflection</h3>
        <p>{evidence.reflection.meaning}</p>
        <h3>In the scene</h3>
        <p>{evidence.reflection.scene}</p>
        <p>{evidence.reflection.significance}</p>
        <h3>For your own reflection</h3>
        <p>{evidence.reflection.prompt}</p>
        <h3>Episode & sources</h3>
      </div>}
      {evidence.note && <p>{evidence.note}</p>}
      <ul>{[...new Set(evidence.refs)].map(id => {
        const source = sourceMap.get(id)
        return source && <li key={id}><a href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a>
          {source.kind !== 'episode' && <small>{source.locator}</small>}</li>
      })}</ul>
      {!!evidence.community?.length && <details><summary>Fan discussions</summary>
        <p>These conversations show how some viewers read the scene.</p>
        <ul>{evidence.community.map(id => {
          const source = sourceMap.get(id)
          return source && <li key={id}><a href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a></li>
        })}</ul>
      </details>}
    </>}
  </dialog>
}
