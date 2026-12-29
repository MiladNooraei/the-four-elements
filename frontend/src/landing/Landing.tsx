import { useState } from 'react'
import { Elements } from './Elements'
import { Atmosphere } from './Atmosphere'
import square from '../assets/square.webp'
import valley from '../assets/valley.webp'
import portrait from '../assets/portrait.webp'

function Landscape({ onReady }: { onReady?: () => void }) {
  return <picture>
    <source media="(max-aspect-ratio: 13/20)" srcSet={portrait}/>
    <source media="(max-aspect-ratio: 5/4)" srcSet={square}/>
    <img src={valley} alt="" fetchPriority="high" onLoad={onReady} onError={onReady}/>
  </picture>
}

export function Landing({ onEnter, busy }: { onEnter: () => void; busy: boolean }) {
  const [ready, setReady] = useState(false)

  return <main className={'landing' + (ready ? ' ready' : '')}>
    <div className="scene" aria-hidden="true">
      <Landscape onReady={() => setReady(true)}/>
      <div className="clouds"><Landscape/></div>
      <div className="glow" />
    </div>
    <Atmosphere/>
    <div className="shade" />
    <section className="invitation" aria-labelledby="title">
      <Elements/>
      <h1 id="title"><span className="prefix">THE FOUR</span>{' '}<span className="title">ELEMENTS</span></h1>
      <p>Two Avatars. Seven Books. One World.</p>
      <button type="button" onClick={onEnter} aria-disabled={busy}>
        <span>Begin your journey</span>
      </button>
    </section>
  </main>
}
