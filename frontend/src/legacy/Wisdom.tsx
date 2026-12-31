import { useLayoutEffect, useRef, useState } from 'react'
import { byId, episodes } from '../characters/model'
import { Medallion, Sigil } from './Art'
import type { Evidence } from './ArchiveDetails'
import type { LegacyData, Reflection, Theme } from './data'
import { dailyWisdomId, wisdomBrowse } from './model'

type WisdomTheme = Theme | 'all'
type View = 'sanctuary' | 'gallery'

export function Wisdom({data, onEvidence}: {data: LegacyData; onEvidence: (evidence: Evidence) => void}) {
  const [view, setView] = useState<View>('sanctuary')
  const [sanctuaryTheme, setSanctuaryTheme] = useState<WisdomTheme>('all')
  const [galleryTheme, setGalleryTheme] = useState<WisdomTheme>('all')
  const [currentId, select] = useState(data.wisdom[0].id)
  const [daily, setDaily] = useState(false)
  const [reveal, setReveal] = useState(0)
  const title = useRef<HTMLHeadingElement>(null)
  const shrine = useRef<HTMLDivElement>(null)
  const galleryScroll = useRef(0)
  const themes = Object.keys(data.themeLabels) as Theme[]
  const labelFor = (theme: WisdomTheme) => theme === 'all' ? 'All Themes' : data.themeLabels[theme]
  const {entries, index, current: entry, previous, next} = wisdomBrowse(data.wisdom, sanctuaryTheme, currentId)
  const galleryEntries = galleryTheme === 'all' ? data.wisdom : data.wisdom.filter(item => item.theme === galleryTheme)
  const person = byId.get(entry.characterId)

  useLayoutEffect(() => {
    const page = shrine.current?.closest('.legacy')
    if (page) page.scrollTop = view === 'gallery' ? galleryScroll.current : 0
  }, [view])

  function changeView(mode: View) {
    if (mode === view) return
    if (view === 'gallery') galleryScroll.current = shrine.current?.closest('.legacy')?.scrollTop ?? 0
    setView(mode)
  }

  function filterGallery(theme: WisdomTheme) {
    setGalleryTheme(theme)
    const page = shrine.current?.closest('.legacy')
    if (page) page.scrollTop = 0
  }

  function move(item: Reflection | undefined) {
    if (!item) return
    setDaily(false)
    select(item.id)
  }

  function filterSanctuary(theme: WisdomTheme) {
    setDaily(false)
    setSanctuaryTheme(theme)
    if (theme !== 'all' && entry.theme !== theme) {
      select(data.wisdom.find(item => item.theme === theme)?.id ?? currentId)
    }
  }

  function discover() {
    const id = dailyWisdomId(data.dailyWisdomOrder)
    const reflection = data.wisdom.find(item => item.id === id)
    if (!reflection) return
    if (sanctuaryTheme !== 'all' && reflection.theme !== sanctuaryTheme) setSanctuaryTheme('all')
    select(reflection.id)
    setDaily(true)
    setReveal(value => value + 1)
    requestAnimationFrame(() => title.current?.focus({preventScroll: true}))
  }

  function open(item: Reflection, complete: boolean) {
    const episode = episodes.get(item.episodeId)
    onEvidence({
      title: complete ? item.title : episode?.title ?? 'Episode and sources',
      note: complete ? undefined : `${item.scene.description} ${item.interpretation.emotionalSignificance}`,
      refs: item.scene.sourceRefs,
      community: item.communityRefs,
      reflection: complete ? {
        character: byId.get(item.characterId)?.name,
        theme: labelFor(item.theme as Theme),
        meaning: item.interpretation.meaning,
        scene: item.scene.description,
        significance: item.interpretation.emotionalSignificance,
        prompt: item.interpretation.reflection,
      } : undefined,
    })
  }

  return <div ref={shrine} className="legacy-wisdom" data-wisdom-view={view}>
    <div className="wisdom-toolbar">
      <nav className="wisdom-views" aria-label="Wisdom viewing modes">
        <button aria-pressed={view === 'sanctuary'} onClick={() => changeView('sanctuary')}>Sanctuary</button>
        <button aria-pressed={view === 'gallery'} onClick={() => changeView('gallery')}>All Wisdom</button>
      </nav>
      {view === 'gallery' && <label className="wisdom-gallery-filter">
        <span>Theme</span>
        <select value={galleryTheme} onChange={event => filterGallery(event.target.value as WisdomTheme)}>
          {(['all', ...themes] as const).map(theme => <option key={theme} value={theme}>{labelFor(theme)}</option>)}
        </select>
      </label>}
    </div>
    {view === 'sanctuary' ? <>
      <nav className="wisdom-themes" aria-label="Wisdom themes">
        {(['all', ...themes] as const).map(theme => <button key={theme} aria-pressed={sanctuaryTheme === theme}
          onClick={() => filterSanctuary(theme)}>
          <Sigil kind={theme === 'all' ? 'cycle' : 'wisdom'}/><span>{labelFor(theme)}</span>
        </button>)}
      </nav>
      <section className="wisdom-shrine" aria-label="Selected reflection">
        <div className="wisdom-copy" data-daily={daily || undefined} key={`${entry.id}-${reveal}`}>
          <div className="wisdom-light" aria-hidden="true"/>
          <Medallion characterId={entry.characterId}/>
          <p className="legacy-kicker">{daily ? 'Today’s wisdom' : labelFor(entry.theme as Theme)}</p>
          <h2 ref={title} tabIndex={-1}>{entry.title}</h2>
          <p className="wisdom-attribution">{person?.name} <span>◆</span> Original reflection</p>
          <p className="wisdom-meaning">{entry.interpretation.meaning}</p>
          <p className="wisdom-prompt">{entry.interpretation.reflection}</p>
        </div>
        <div className="wisdom-reading">
          <button className="legacy-round" aria-label="Previous reflection" onClick={() => move(previous)}>←</button>
          <div className="wisdom-reading-links">
            <span className="wisdom-counter" aria-live="polite">
              <span className="legacy-visually-hidden">Reflection {index + 1} of {entries.length}</span>
              <span aria-hidden="true">{index + 1}/{entries.length}</span>
            </span>
            <button className="legacy-text-button" onClick={() => open(entry, false)}>Episode & sources ↗</button>
          </div>
          <button className="legacy-round" aria-label="Next reflection" onClick={() => move(next)}>→</button>
        </div>
        <button className="wisdom-daily" onClick={discover}><Sigil kind="wisdom"/>Discover Your Daily Wisdom</button>
        <span className="legacy-visually-hidden" aria-live="polite">{entry.title}. Reflection {index + 1} of {entries.length}.</span>
      </section>
    </> : <section className="wisdom-gallery" aria-label="Wisdom collection">
      <div className="wisdom-gallery-caption">
        <span>Original reflections inspired by the series</span>
        <span role="status">{galleryEntries.length} reflections</span>
      </div>
      <ul className="wisdom-gallery-grid">
        {galleryEntries.map(item => <li key={item.id}>
          <button className="wisdom-gallery-card" onClick={() => open(item, true)} aria-labelledby={`wisdom-card-${item.id}`}>
            <span className="wisdom-gallery-portrait"><Medallion characterId={item.characterId}/>
              <span>{byId.get(item.characterId)?.name}</span></span>
            <span className="wisdom-gallery-story">
              <strong id={`wisdom-card-${item.id}`}>{item.title}</strong>
              <span>{item.interpretation.meaning}</span>
            </span>
            <span className="wisdom-gallery-card-theme">{labelFor(item.theme as Theme)} <span aria-hidden="true">↗</span></span>
          </button>
        </li>)}
      </ul>
    </section>}
  </div>
}
