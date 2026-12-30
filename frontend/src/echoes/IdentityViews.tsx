import { useEffect, useRef, useState } from 'react'
import { byId, bonds } from '../characters/model'
import { Portrait } from '../characters/Portrait'
import { loadIdentity, scopeNames, type IdentityData, type Profile } from './identity'
import './identity.css'

const language = {
  first_person: 'First person', second_person: 'Second person', collective: 'Collective', contrast: 'Contrast',
}
const themes = {
  family: 'Family', spirits: 'Spirits', conflict: 'Conflict', learning: 'Learning', power: 'Power', trust: 'Trust',
}

function Picker({ data, index, select, label }: {
  data: IdentityData; index: number; select: (index: number) => void; label: string
}) {
  const profile = data.profiles[index]
  const person = byId.get(profile.character)!
  const [open, toggle] = useState(false)
  const [query, search] = useState('')
  const root = useRef<HTMLDivElement>(null)
  const results = [...data.byCharacter.keys()].map(id => byId.get(id)!)
    .filter(p => p.name.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a,b) => a.name.localeCompare(b.name))
  useEffect(() => {
    if (open) root.current?.querySelector('input')?.focus()
  }, [open])
  return <div className="identity-picker" ref={root} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) toggle(false)
  }} onKeyDown={event => {
    if (event.key === 'Escape' && open) {
      event.stopPropagation()
      root.current?.querySelector('button')?.focus()
      toggle(false)
    }
  }}>
    <button className="identity-trigger" aria-expanded={open}
      aria-label={label + ' character · ' + person.name} onClick={() => { search(''); toggle(!open) }}>
      <Portrait p={person}/><span>{person.name} ⌄</span>
    </button>
    {open && <div className="identity-results">
      <input type="search" value={query} onChange={e => search(e.target.value)}
        aria-label={'Search ' + label.toLowerCase() + ' characters'} placeholder="Search characters…"/>
      <div>
        {results.map(p => <button key={p.id} onClick={() => {
          const entries = data.byCharacter.get(p.id)!
          select(entries.find(i => data.profiles[i].scope === profile.scope) ?? data.preferred(entries))
          root.current?.querySelector('button')?.focus()
          toggle(false)
        }}><Portrait p={p}/>{p.name}</button>)}
        {!results.length && <p>No eligible matches.</p>}
      </div>
    </div>}
    <label>Dialogue profile <select aria-label={label + ' dialogue profile'} value={index} onChange={e => select(Number(e.target.value))}>
      {data.byCharacter.get(person.id)!.map(i => <option key={i} value={i}>{scopeNames[data.profiles[i].scope]}</option>)}
    </select></label>
    <small>{profile.words.toLocaleString()} words · {profile.episodes} episodes</small>
  </div>
}

function Face({ profile }: { profile: Profile }) {
  return <span className="identity-face"><Portrait p={byId.get(profile.character)!}/></span>
}

function Energy() {
  return <div className="identity-energy" aria-hidden="true"><i/><i/></div>
}

function featureSummary(a: Profile, b: Profile) {
  const rows = (Object.keys(themes) as (keyof typeof themes)[]).map(key => ({
    key, a: a.mentions[key], b: b.mentions[key],
  }))
  const shared = [...rows].filter(row => row.a > 0 && row.b > 0)
    .sort((x,y) => Math.min(y.a,y.b) - Math.min(x.a,x.b))[0]
  const different = [...rows].sort((x,y) => Math.abs(y.a-y.b) - Math.abs(x.a-x.b))[0]
  return { shared, different }
}

function Discovery({ data }: { data: IdentityData }) {
  const [anchor, choose] = useState(() => data.preferred(data.byCharacter.get('Q1997841')!))
  const [scope, setScope] = useState('all')
  const [match, inspect] = useState<number>()
  const [more, showMore] = useState(false)
  const detail = useRef<HTMLDialogElement>(null)
  const current = data.profiles[anchor]
  const { groups, pool } = data.nearest(anchor, scope)
  const selected = match === undefined ? undefined : data.profiles[match]
  const evidence = match === undefined ? undefined : data.pair(anchor, match)
  const summary = selected && featureSummary(current, selected)
  const name = byId.get(current.character)!.name
  return <div className="identity-discovery">
    <div className="identity-controls">
      <Picker data={data} index={anchor} label="Selected" select={index => { choose(index); showMore(false) }}/>
      <label>Look for echoes in
        <select aria-label="Candidate scope" value={scope} onChange={e => { setScope(e.target.value); showMore(false) }}>
          <option value="all">All eligible characters</option>
          <option value="opposite">Opposite generation · Complete series</option>
          {Object.entries(scopeNames).map(([id,label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
    </div>
    <div className="identity-constellation">
      <Energy/>
      <figure className="identity-anchor" key={anchor}><Face profile={current}/><figcaption>{name}</figcaption></figure>
      <div className="identity-paths" key={anchor + ':' + scope}>
        {(more ? groups : groups.slice(0, 3)).map(group => <div className="identity-group" key={group[0].index}>
          {group.length > 1 && <span className="identity-near">Close scores</span>}
          {group.map(({ index, evidence: score }) => {
            const profile = data.profiles[index]
            return <button className="identity-match" key={index} onClick={() => { inspect(index); detail.current?.showModal() }}>
              <Face profile={profile}/><span><b>{byId.get(profile.character)!.name}</b><small>{scopeNames[profile.scope]}</small></span>
              <strong>{score.cosine.toFixed(3)}</strong>
            </button>
          })}
        </div>)}
      </div>
    </div>
    <div className="identity-foot">
      <p aria-live="polite">{pool === 0 ? 'No other eligible profiles in this scope.' :
        !groups.length ? 'No measurable vocabulary overlap in this scope.' :
        pool < 3 ? 'Too few eligible candidates to test ranking stability.' :
        pool + ' eligible candidates · Vocabulary overlap · Select a portrait for evidence'}</p>
      {groups.length > 3 && <button aria-expanded={more} onClick={() => showMore(!more)}>{more ? 'Show closest groups' : 'See all candidate groups'}</button>}
    </div>
    <dialog ref={detail} className="echo-method identity-detail" aria-labelledby="identity-evidence-title" onKeyDown={e => { if (e.key === 'Escape') e.stopPropagation() }}>
      {selected && evidence && summary && <>
        <h2 id="identity-evidence-title">{name} and {byId.get(selected.character)!.name}</h2>
        <p>{scopeNames[current.scope]} ↔ {scopeNames[selected.scope]}</p>
        <p><strong>{evidence.cosine.toFixed(3)}</strong> vocabulary overlap on a 0–1 scale. {selected.words.toLocaleString()} words from {selected.episodes} episodes in the match profile.</p>
        {summary.shared && <p>Both use {themes[summary.shared.key].toLowerCase()} vocabulary, at {summary.shared.a.toFixed(1)} and {summary.shared.b.toFixed(1)} mentions per 1,000 words.</p>}
        {summary.different && <p>Largest dictionary-rate gap · {themes[summary.different.key]} ({summary.different.a.toFixed(1)} vs. {summary.different.b.toFixed(1)} per 1,000).</p>}
        <p>{scope === 'all' ? 'Stability was measured by destination scope and is unavailable for this combined ranking.' :
          pool < 3 ? 'Too few eligible candidates to test top-three stability.' :
          'This match placed in the top three in ' + Math.round(evidence.forward * 24) + ' of 24 equal-volume resamples. The order can change with the episodes sampled.'}</p>
        <details><summary>Similarity checks</summary>
          <p>Stricter name filtering · {evidence.strict.toFixed(3)}. Without rarity weighting · {evidence.unweighted.toFixed(3)}.</p>
          <p>Middle 80% of equal-volume sample scores · {evidence.low.toFixed(3)}–{evidence.high.toFixed(3)}.</p>
        </details>
      </>}
      <form method="dialog"><button>Close</button></form>
    </dialog>
  </div>
}

function Rates({ values, labels }: { values: [number,number]; labels: string[] }) {
  const scale = Math.max(...values, 1)
  return <div className="identity-rates">
    {values.map((value,i) => <span key={i} aria-label={labels[i] + ': ' + value.toFixed(1) + ' per 1,000 words'}>
      <i aria-hidden="true" style={{ width: 100 * value / scale + '%' }}/><b>{value.toFixed(1)}</b>
    </span>)}
  </div>
}

const tabs = ['Vocabulary', 'Communication', 'Canon', 'Relationships'] as const

function Compare({ data, follow }: { data: IdentityData; follow: (id: string) => void }) {
  const [left, setLeft] = useState(() => data.preferred(data.byCharacter.get('Q1640011')!))
  const [right, setRight] = useState(() => data.preferred(data.byCharacter.get('Q2536755')!))
  const [section, show] = useState<typeof tabs[number]>('Vocabulary')
  const a = data.profiles[left], b = data.profiles[right]
  const people = [byId.get(a.character)!, byId.get(b.character)!]
  const labels = [people[0].name + ' · ' + scopeNames[a.scope], people[1].name + ' · ' + scopeNames[b.scope]]
  const evidence = data.pair(left, right)
  const summary = featureSummary(a, b)
  const sharedAbilities = people[0].bending.filter(ability => !['Unknown','Non-bender','Spirit','Companion'].includes(ability) && people[1].bending.includes(ability))
  return <div className="identity-compare">
    <div className="identity-duet">
      <Energy/>
      {[a,b].map((profile,i) => <section key={i}>
        <Face profile={profile}/>
        <Picker data={data} index={i === 0 ? left : right} select={i === 0 ? setLeft : setRight} label={i === 0 ? 'Left' : 'Right'}/>
        <button className="identity-link" onClick={() => follow(profile.character)}>Character Chronicles ↗</button>
      </section>)}
    </div>
    <nav className="identity-tabs" aria-label="Comparison evidence">
      {tabs.map(item => <button key={item} aria-pressed={section === item} onClick={() => show(item)}>{item}</button>)}
    </nav>
    <section className="identity-evidence" key={section}>
      {section === 'Vocabulary' && <>
        <p>{evidence ? <><strong>{evidence.cosine.toFixed(3)}</strong> vocabulary overlap on a 0–1 scale.</> :
          'Choose two distinct dialogue profiles to measure overlap.'}
          {a.character === b.character && a.scope !== b.scope && (!a.scope.includes('-') || !b.scope.includes('-')) &&
            ' The complete series includes dialogue from the selected book.'}</p>
        {summary.shared && <p>Both use {themes[summary.shared.key].toLowerCase()} vocabulary. {summary.different &&
          ' Their largest dictionary-rate gap is in ' + themes[summary.different.key].toLowerCase() + ' vocabulary.'}</p>}
        <div className="identity-evidence-grid">{(Object.keys(themes) as (keyof typeof themes)[]).map(key =>
          <div key={key}><span>{themes[key]}</span><Rates labels={labels} values={[a.mentions[key], b.mentions[key]]}/></div>)}</div>
        <small>Dictionary mentions per 1,000 words · gold for left, cyan for right</small>
      </>}
      {section === 'Communication' && <>
        <div className="identity-evidence-grid">{(Object.keys(language) as (keyof typeof language)[]).map(key =>
          <div key={key}><span>{language[key]}</span><Rates labels={labels} values={[a.language[key], b.language[key]]}/></div>)}</div>
        <small>Selected words per 1,000 · gold for left, cyan for right</small>
      </>}
      {section === 'Canon' && <>{sharedAbilities.length > 0 && <p>Shared bending · {sharedAbilities.join(' and ')}</p>}<div className="identity-evidence-pair">{people.map((person,i) => <div key={i}>
        <h2>{person.name}</h2>
        <p>{person.nation === 'Unknown' ? 'Nation undocumented' : person.nation}</p>
        <p>{person.bending.filter(value => value !== 'Unknown').join(' · ') || 'Bending undocumented'}{person.special && ' · ' + person.special}</p>
        <p>{person.affiliation || 'Affiliation undocumented'}</p>
      </div>)}</div></>}
      {section === 'Relationships' && <>
        <div className="identity-evidence-pair">{[a,b].map((profile,i) => {
          const ties = bonds(profile.character)
          const counts = new Map<string,number>()
          for (const tie of ties) counts.set(tie.kind, (counts.get(tie.kind) ?? 0) + 1)
          return <div key={i}><h2>{people[i].name}</h2><p>{ties.length} documented ties</p>
            <p>{[...counts].map(([kind,n]) => kind + ' ' + n).join(' · ') || 'No ties recorded in the archive.'}</p></div>
        })}</div>
        <small>Canon and relationships use whole-character records across periods.</small>
      </>}
    </section>
  </div>
}

export function IdentityViews({ comparison, follow }: { comparison: boolean; follow: (id: string) => void }) {
  const [data, ready] = useState<IdentityData>()
  const [failed, fail] = useState(false)
  function load() {
    fail(false)
    void loadIdentity().then(ready).catch(() => fail(true))
  }
  useEffect(load, [])
  if (failed) return <button onClick={load}>Profiles unavailable · Retry</button>
  if (!data) return <p role="status">Loading character profiles…</p>
  return comparison ? <Compare data={data} follow={follow}/> : <Discovery data={data}/>
}
