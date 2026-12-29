import { useEffect, useRef, useState, type ReactNode } from 'react'

type Point = { x: number, y: number }
const home = { x: 50, y: 50, zoom: 1 }
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

export function Camera({ target, children, reset }: {
  target: Point | null, children: ReactNode, reset: () => void
}) {
  const frame = useRef<HTMLDivElement>(null)
  const [size, resize] = useState({ w: 1, h: 1 })
  const [view, set] = useState(home)
  const [moving, move] = useState(false)
  const points = useRef(new Map<number, Point>())
  const dragged = useRef(false)

  useEffect(() => {
    const observer = new ResizeObserver(([{contentRect}]) =>
      resize({ w: contentRect.width, h: contentRect.height }))
    observer.observe(frame.current!)
    return () => observer.disconnect()
  }, [])
  const width = Math.max(size.w, size.h * 1.32) * view.zoom
  const height = size.h * view.zoom
  const left = clamp(size.w/2 - view.x * width/100, size.w-width, 0)
  const top = clamp(size.h/2 - view.y * height/100, size.h-height, 0)
  function shift(dx: number, dy: number, factor = 1, px = size.w/2, py = size.h/2) {
    const zoom = clamp(view.zoom * factor, 1, 3.5)
    const ratio = zoom / view.zoom
    set({
      zoom,
      x: ((px-left) + (size.w/2-px-dx)/ratio) * 100/width,
      y: ((py-top) + (size.h/2-py-dy)/ratio) * 100/height,
    })
  }
  useEffect(() => {
    if (!target) { set(home); return }
    const mobile = matchMedia('(max-width:720px) and (orientation:portrait)').matches
    const zoom = 2
    set({ zoom, x: target.x + (mobile ? 0 : target.x>70 ? -12 : 12), y: target.y + (mobile ? (target.y>68 ? -14 : 14) : 0) })
  }, [target])
  function release(id: number) {
    points.current.delete(id)
    if (!points.current.size) move(false)
  }
  function distance() {
    const [a,b] = points.current.values()
    return b ? Math.hypot(a.x-b.x,a.y-b.y) : 0
  }
  return <>
    <div className="atlas-frame" ref={frame} tabIndex={0} role="group"
      aria-label="Map. Arrow keys pan, plus and minus zoom, Home resets."
      onKeyDown={e => {
        switch(e.key) {
          case 'ArrowUp': shift(0,90); break
          case 'ArrowDown': shift(0,-90); break
          case 'ArrowLeft': shift(90,0); break
          case 'ArrowRight': shift(-90,0); break
          case '+': case '=': shift(0,0,1.3); break
          case '-': shift(0,0,1/1.3); break
          case 'Home': reset(); set(home); break
          default: return
        }
        e.preventDefault()
      }}
      onWheel={e => {
        const rect = e.currentTarget.getBoundingClientRect()
        shift(0,0,Math.exp(-e.deltaY*.002),e.clientX-rect.left,e.clientY-rect.top)
      }}
      onPointerDown={e => {
        if (e.button !== 0) return
        if (!points.current.size) dragged.current = false
        points.current.set(e.pointerId,{ x:e.clientX,y:e.clientY })
        ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
      }}
      onPointerMove={e => {
        const prev = points.current.get(e.pointerId)
        if (!prev) return
        const dx=e.clientX-prev.x, dy=e.clientY-prev.y
        if (!dragged.current && Math.hypot(dx,dy)<5) return
        dragged.current=true
        move(true)
        const before = distance()
        points.current.set(e.pointerId,{ x:e.clientX,y:e.clientY })
        if (before) shift(0,0,distance()/before)
        else shift(dx,dy)
      }}
      onPointerCancel={e => release(e.pointerId)} onPointerUp={e => release(e.pointerId)}
      onClickCapture={e => { if (e.detail && dragged.current) e.stopPropagation() }}>
      <div className={'atlas-plane' + (moving ? ' moving' : '')}
        style={{width,height,left,top}}
        onFocus={e => {
          if (!e.target.matches(':focus-visible')) return
          const marker = e.target
          set({zoom:view.zoom,x:parseFloat(marker.style.left),y:parseFloat(marker.style.top)})
        }}>
        {children}
      </div>
    </div>
    <div className="atlas-zoom">
      <button aria-label="Zoom in" onClick={() => shift(0,0,1.35)}>+</button>
      <button aria-label="Zoom out" onClick={() => shift(0,0,1/1.35)}>−</button>
      <button aria-label="Reset view" title="Reset view" onClick={() => { reset(); set(home) }}>◎</button>
    </div>
  </>
}
