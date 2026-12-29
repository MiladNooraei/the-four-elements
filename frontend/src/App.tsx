import { useEffect, useRef, useState } from 'react'
import { Landing } from './landing/Landing'
import { EraSelection } from './era/EraSelection'
import { loadEraCounts, type Era, type EraCounts } from './data/eras'
import panorama from './assets/eras.webp'

type Screen = 'landing' | 'eras'

export function App() {
  const [screen, setScreen] = useState<Screen>('landing')
  const [selected, select] = useState<Era | null>(null)
  const [destination, setDestination] = useState<Screen | null>(null)
  const [counts, setCounts] = useState<EraCounts | null>(null)
  const [failed, setFailed] = useState(false)
  const previous = useRef(screen)

  function go(next: Screen) {
    if (destination) return
    if (next === 'eras') {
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
    if (screen === previous.current) return
    previous.current = screen
    document.querySelector<HTMLElement>(screen === 'eras' ? '#era-title' : '.invitation button')?.focus({preventScroll:true})
  }, [screen])

  return <>
    {screen === 'landing'
      ? <Landing onEnter={() => go('eras')} busy={!!destination}/>
      : <EraSelection selected={selected} select={select} counts={counts}
          back={() => go('landing')} failed={failed} />}
    {destination && <div className="entering" aria-hidden="true">
      <div className="passage"><i/><i/><i/><i/></div>
    </div>}
  </>
}
