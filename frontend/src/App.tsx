import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Landing } from './landing/Landing'
import { loadEraCounts, type EraCounts } from './data/eras'
import type { EchoLink } from './echoes/Echoes'
import { Hub } from './hub/Hub'
import gateways from './assets/gateways.webp'
import panorama from './assets/eras.webp'

const World = lazy(() => import('./world/World'))
const Library = lazy(() => import('./books/Library'))
const Hall = lazy(() => import('./characters/Hall'))
const Sanctuary = lazy(() => import('./elements/Sanctuary'))
const Legacy = lazy(() => import('./legacy/Legacy'))
const Echoes = lazy(() => import('./echoes/Echoes'))
type Screen = 'echoes' | 'landing' | 'hub' | 'world' | 'books' | 'characters' | 'elements' | 'legacy'

export function App() {
  const [screen, setScreen] = useState<Screen>('landing')
  const [destination, setDestination] = useState<Screen | null>(null)
  const [counts, setCounts] = useState<EraCounts | null>(null)
  const [failed, setFailed] = useState(false)
  const [echoLink, setEchoLink] = useState<EchoLink>()
  const previous = useRef(screen)

  function returnToEchoes() {
    setEchoLink(undefined)
    requestAnimationFrame(() => document.getElementById('echo-title')?.focus({ preventScroll: true }))
  }

  function go(next: Screen) {
    if (destination) return
    if (next === 'legacy') void import('./legacy/Legacy')
    if (next === 'echoes') void import('./echoes/Echoes')
    if (next === 'elements') void import('./elements/Sanctuary')
    if (next === 'characters') void import('./characters/Hall')
    if (next === 'books') void import('./books/Library')
    if (next === 'world') void import('./world/World')
    if (next === 'hub') {
      new Image().src = gateways
      const image = new Image()
      image.src = panorama
      setFailed(false)
      void loadEraCounts().then(setCounts).catch(() => setFailed(true))
    }
    setDestination(next)
  }

  useEffect(() => {
    if (!destination) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const reveal = window.setTimeout(() => setScreen(destination), reduced ? 0 : 950)
    const finish = window.setTimeout(() => setDestination(null), reduced ? 10 : 2000)
    return () => { clearTimeout(reveal); clearTimeout(finish) }
  }, [destination])

  useEffect(() => {
    const from = previous.current
    if (screen === from) return
    previous.current = screen
    if (screen === 'hub') {
      const returnTarget = document.getElementById('path-'+from) ?? document.getElementById('hub-title')
      returnTarget?.focus({preventScroll:true})
    }
    if (screen === 'landing' || screen === 'world') {
      document.querySelector<HTMLElement>(screen === 'world' ? '#atlas-title' : '.invitation button')?.focus({preventScroll:true})
    }
  }, [screen])

  return <>
    {screen === 'landing'
      ? <Landing onEnter={() => go('hub')} busy={!!destination}/>
      : screen === 'echoes'
      ? <Suspense fallback={<p role="status">Loading Echoes…</p>}>
          <div hidden={!!echoLink}><Echoes back={() => go('hub')} follow={setEchoLink}/></div>
          {echoLink?.kind === 'character' && <Hall initialPerson={echoLink.id} back={returnToEchoes}/>}
        </Suspense>
      : screen !== 'hub'
      ? <Suspense fallback={<button onClick={() => go('hub')}>Return to paths</button>}>
          {screen === 'world'
            ? <World back={() => go('hub')}/>
            : screen === 'books'
            ? <Library back={() => go('hub')}/>
            : screen === 'elements' ? <Sanctuary back={() => go('hub')}/>
            : screen === 'legacy' ? <Legacy back={() => go('hub')}/>
            : <Hall back={() => go('hub')}/>}
        </Suspense>
      : <Hub explore={go} counts={counts} failed={failed} back={() => go('landing')}/>}
    {destination && <div className="entering" aria-hidden="true">
      <div className="passage"><i/><i/><i/><i/></div>
    </div>}
  </>
}
