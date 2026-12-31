import { useEffect, useRef } from 'react'

export function Atmosphere() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = canvas.current!
    const ctx = el.getContext('2d')
    const parent = el.parentElement!
    if (!ctx) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const pointer = matchMedia('(pointer: fine)')
    const motes = Array.from({ length: 176 }, () => ({
      x: Math.random(), y: Math.random(), speed: .04 + Math.random() * .12,
      size: .5 + Math.random() * 1.6,
    }))
    let w = 0, h = 0, frame = 0, tx = 0, ty = 0, x = 0, y = 0
    let last = 0
    let parallaxX = 0, parallaxY = 0
    function resize() {
      const scale = Math.min(devicePixelRatio, 1.6)
      w = el.clientWidth
      h = el.clientHeight
      el.width = Math.round(w * scale)
      el.height = Math.round(h * scale)
      ctx!.setTransform(scale, 0, 0, scale, 0, 0)
    }
    function move(e: PointerEvent) {
      if (!pointer.matches || reduced.matches) return
      tx = 1 - 2 * e.clientX / w
      ty = 1 - 2 * e.clientY / h
    }
    function reset() { tx = ty = 0 }
    function draw(now: number) {
      frame = requestAnimationFrame(draw)
      if (now - last < 31) return
      last = now
      x += (tx - x) * .075
      y += (ty - y) * .075
      const nextX = Math.round(x * 1000), nextY = Math.round(y * 1000)
      if (nextX !== parallaxX) {
        parallaxX = nextX
        parent.style.setProperty('--px', String(nextX / 1000))
      }
      if (nextY !== parallaxY) {
        parallaxY = nextY
        parent.style.setProperty('--py', String(nextY / 1000))
      }
      const t = now / 1000
      const tall = w / h <= .65
      const c = ctx!
      c.clearRect(0, 0, w, h)
      c.save()
      c.translate(14*x, 10*y)
      for (const [i,m] of motes.entries()) {
        const phase = (m.y + t*m.speed) % 1
        const sin = Math.sin(t + i)
        c.globalAlpha = Math.sin(phase*Math.PI) * (.66 + .23*sin)
        if (i < 54) {
          // Long, wind-blown embers above the warm shore.
          const u = w*(1 - .26*m.x - phase*.09) + 18*sin
          const v = h*(1 - phase*(.24+.28*(1-m.x)))
          c.fillStyle = i%3 ? '#ffa236' : '#fff0a8'
          c.beginPath()
          c.ellipse(u,v,m.size*.72,m.size*(1.7+sin*.65),-.45+sin,0,2*Math.PI)
          c.fill()
        } else if (i < 94) {
          c.fillStyle = '#bdefff'
          const u = w*(.03+m.x*.28+phase*.065)
          const v = h*(.94-.24*Math.sin(phase*Math.PI)*m.size/2-.08*m.x)
          c.beginPath()
          c.arc(u,v,m.size*.72,0,2*Math.PI)
          c.fill()
        } else if (i < 138) {
          // Broken bands of moonlight expand and fade across the lake.
          const u = w*(.31 + m.x*.32) + sin*8
          const v = h*((tall ? .8 : .77)+m.y*.14)+phase*3
          c.fillStyle = '#ffedc4'
          c.globalAlpha *= .58
          c.fillRect(u,v,Math.sin(phase*Math.PI)*m.size*13,1)
        } else {
          // Stars in the negative space above the inscription
          c.fillStyle='#ffefbb'
          c.fillRect(m.x*w,(m.y*.35+.01)*h,m.size,m.size)
        }
      }
      // Thin, moving foam trails at the foot of the wave.
      for (let i=0; i<6; i++) {
        const phase = (t*.095+i/6)%1
        const u = w*(.06+phase*.21)
        const v = h*(.88+.09*motes[i].y)+Math.sin(i+t)*4
        c.globalAlpha = Math.sin(phase*Math.PI)*.45
        c.strokeStyle='#baf7ff'
        c.beginPath()
        c.moveTo(u,v)
        c.bezierCurveTo(u+w*.06,v-13,u+w*.08,v+16,u+w*.16,v+6)
        c.stroke()
      }
      // Basalt chips lifting in the updraft by the left cliff.
      for (let i=0;i<7;i++) {
        const a=motes[i]
        c.save()
        c.translate(w*(.065+.11*a.x), h*((tall ? .58 : .39)+a.y*.16)+Math.sin(t*.6+i)*8)
        c.rotate(i+Math.sin(t*.35+i)*.35)
        c.globalAlpha=.78
        const r=1+i*.32
        c.scale(r,r)
        c.fillStyle='#122b35'
        c.beginPath(); c.moveTo(-2,0); c.lineTo(-1,-1.8); c.lineTo(1,-1)
        c.lineTo(1.5,.8); c.lineTo(-.6,1.4); c.fill()
        c.fillStyle='#95ad8b'
        c.beginPath(); c.moveTo(-2,0); c.lineTo(-1,-1.8); c.lineTo(1,-1); c.fill()
        c.restore()
      }
      c.restore()
    }
    function sync() {
      cancelAnimationFrame(frame)
      if (!reduced.matches && !document.hidden) frame=requestAnimationFrame(draw)
      else {
        ctx!.clearRect(0,0,w,h)
        parent.style.removeProperty('--px')
        parent.style.removeProperty('--py')
        x = y = parallaxX = parallaxY = 0
        reset()
      }
    }
    const observer = new ResizeObserver(resize)
    observer.observe(el)
    window.addEventListener('pointermove',move)
    document.documentElement.addEventListener('pointerleave',reset)
    document.addEventListener('visibilitychange',sync)
    reduced.addEventListener('change',sync)
    sync()
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove',move)
      document.documentElement.removeEventListener('pointerleave',reset)
      document.removeEventListener('visibilitychange',sync)
      reduced.removeEventListener('change',sync)
    }
  },[])
  return <canvas ref={canvas} aria-hidden="true"/>
}
