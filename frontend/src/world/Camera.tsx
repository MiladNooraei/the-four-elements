import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

type Point = { x: number, y: number }
const home = { x: 50, y: 50, zoom: 1 }
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

export function Camera({ target, children, markers, reset }: {
  target: Point | null, children: ReactNode, reset: () => void
  markers: (project: (point: Point) => string) => ReactNode
}) {
  const frame = useRef<HTMLDivElement>(null)
  const plane = useRef<HTMLDivElement>(null)
  const [size, resize] = useState({ w: 0, h: 0 })
  const [view, set] = useState(home)
  const [moving, move] = useState(false)
  const points = useRef(new Map<number, Point>())
  const dragged = useRef(false)

  useLayoutEffect(() => {
    const {clientWidth:w, clientHeight:h} = frame.current!
    resize({w,h})
    const observer = new ResizeObserver(([{contentRect}]) =>
      resize(prev => prev.w === contentRect.width && prev.h === contentRect.height ? prev : { w: contentRect.width, h: contentRect.height }))
    observer.observe(frame.current!)
    return () => observer.disconnect()
  }, [])
  const baseWidth = Math.max(size.w, size.h * 1.32)
  const width = baseWidth * view.zoom
  const height = size.h * view.zoom
  const left = clamp(size.w/2 - view.x * width/100, size.w-width, 0)
  const top = clamp(size.h/2 - view.y * height/100, size.h-height, 0)
  // Project fixed-size markers independently with the same easing as the scenery.
  // Retargeting a CSS transition starts at its current interpolated transform.
  function project({x,y}: Point) {
    return `translate3d(${left+x*width/100}px,${top+y*height/100}px,0)`
  }
  function shift(dx: number, dy: number, factor = 1, px = size.w/2, py = size.h/2, drag = false) {
    let originX = left, originY = top, startZoom = view.zoom
    // Switching off easing for a drag must not snap to an unfinished destination.
    if (drag && !moving && plane.current) {
      const current = new DOMMatrixReadOnly(getComputedStyle(plane.current).transform)
      originX = current.e
      originY = current.f
      startZoom = current.a
    }
    const zoom = clamp(startZoom * factor, 1, 3.5)
    set({
      zoom,
      x: ((px-originX)/startZoom + (size.w/2-px-dx)/zoom) * 100/baseWidth,
      y: ((py-originY)/startZoom + (size.h/2-py-dy)/zoom) * 100/size.h,
    })
  }
  useLayoutEffect(() => {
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
    <div className={moving ? "atlas-frame moving" : "atlas-frame"} ref={frame} tabIndex={0} role="group"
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
        shift(before ? 0 : dx, before ? 0 : dy, before ? distance()/before : 1, size.w/2, size.h/2, true)
      }}
      onPointerCancel={e => release(e.pointerId)} onPointerUp={e => release(e.pointerId)}
      onClickCapture={e => { if (e.detail && dragged.current) e.stopPropagation() }}>
      {size.w > 0 && <>
        <div className="atlas-plane" ref={plane} style={{
          width: baseWidth, height: size.h,
          transform: `translate3d(${left}px,${top}px,0) scale(${view.zoom})`,
        }}>
          {children}
        </div>
        <div className="atlas-pins" onFocus={e => {
          // Returning focus from a closing panel must not start a second pan.
          if (!e.target.matches(':focus-visible') || e.target.getAttribute('aria-pressed') === 'true') return
          const {x,y} = e.target.dataset
          set({zoom:view.zoom,x:Number(x),y:Number(y)})
        }}>
          {markers(project)}
        </div>
      </>}
    </div>
    <div className="atlas-zoom">
      <button aria-label="Zoom in" onClick={() => shift(0,0,1.35)}>+</button>
      <button aria-label="Zoom out" onClick={() => shift(0,0,1/1.35)}>−</button>
      <button aria-label="Reset view" title="Reset view" onClick={() => { reset(); set(home) }}>◎</button>
    </div>
  </>
}
