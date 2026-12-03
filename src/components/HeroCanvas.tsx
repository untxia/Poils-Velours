import { useEffect, useRef } from 'react'

// Bulles de savon : la souris en souffle en bougeant, elles montent en
// ondulant puis éclatent. Sur écran tactile, elles montent toutes seules.
const BUBBLE_SPACING = 46 // px de déplacement entre deux bulles
const MAX_BUBBLES = 90
const AMBIENT_EVERY = 0.45 // s entre deux bulles « ambiantes »

export type Intro = { zoom: number; pixel: number }
type Bubble = { x: number; y: number; r: number; vx: number; vy: number; born: number; life: number; phase: number; hue: number; pop: number }

type Props = {
  image: ImageBitmap | null
  intro: React.RefObject<Intro>
}

export default function HeroCanvas({ image, intro }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const clipRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLDivElement>(null)
  const probeRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current!
    const hero = canvas.parentElement!
    const ctx = canvas.getContext('2d')!
    const pix = document.createElement('canvas')
    const pixCtx = pix.getContext('2d')!
    const touch = window.matchMedia('(hover: none)')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let dpr = 1
    let heroW = 0
    let heroH = 0
    let unit = 1
    let clip = { x: 0, y: 0, w: 0, h: 0 }
    let box = { x: 0, y: 0, w: 0, h: 0 }
    let bubbles: Bubble[] = []
    let last: { x: number; y: number } | null = null
    let travel = 0
    let lastAmbient = 0
    let raf = 0

    const measure = () => {
      const hr = hero.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      heroW = hr.width
      heroH = hr.height
      unit = probeRef.current!.getBoundingClientRect().width / 100
      const c = clipRef.current!.getBoundingClientRect()
      const b = imgRef.current!.getBoundingClientRect()
      clip = { x: c.left - hr.left, y: c.top - hr.top, w: c.width, h: c.height }
      box = { x: b.left - hr.left, y: b.top - hr.top, w: b.width, h: b.height }
      canvas.width = Math.round(heroW * dpr)
      canvas.height = Math.round(heroH * dpr)
    }
    const ro = new ResizeObserver(measure)
    ro.observe(hero)
    measure()

    const spawn = (x: number, y: number, now: number, strong = 1) => {
      if (bubbles.length >= MAX_BUBBLES) bubbles.shift()
      const r = (10 + Math.random() * 26) * unit * strong
      bubbles.push({
        x,
        y,
        r,
        vx: (Math.random() - 0.5) * 30 * unit,
        vy: -(40 + Math.random() * 60) * unit,
        born: now,
        life: 1.8 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
        hue: Math.random() * 360,
        pop: 0,
      })
    }

    const onMove = (e: MouseEvent) => {
      if (touch.matches || reduced) return
      const hr = hero.getBoundingClientRect()
      const p = { x: e.clientX - hr.left, y: e.clientY - hr.top }
      if (p.y < 0 || p.y > hr.height) {
        last = null
        return
      }
      if (last) {
        travel += Math.hypot(p.x - last.x, p.y - last.y)
        if (travel > BUBBLE_SPACING * unit) {
          travel = 0
          spawn(p.x, p.y, performance.now() / 1000)
        }
      }
      last = p
    }
    const onClick = (e: MouseEvent) => {
      if (reduced) return
      const hr = hero.getBoundingClientRect()
      const now = performance.now() / 1000
      for (let i = 0; i < 9; i++) spawn(e.clientX - hr.left + (Math.random() - 0.5) * 60, e.clientY - hr.top + (Math.random() - 0.5) * 40, now, 1.15)
    }
    window.addEventListener('mousemove', onMove)
    hero.addEventListener('click', onClick)

    const drawBubble = (c: CanvasRenderingContext2D, b: Bubble, alpha: number) => {
      const r = b.r * (1 + b.pop * 0.5)
      c.save()
      c.globalAlpha = alpha * (1 - b.pop)
      // corps transparent irisé
      const g = c.createRadialGradient(b.x - r * 0.3, b.y - r * 0.35, r * 0.1, b.x, b.y, r)
      g.addColorStop(0, 'rgba(255,255,255,0.05)')
      g.addColorStop(0.7, `hsla(${b.hue},90%,85%,0.10)`)
      g.addColorStop(0.92, `hsla(${(b.hue + 60) % 360},95%,80%,0.45)`)
      g.addColorStop(1, 'rgba(255,255,255,0.75)')
      c.fillStyle = g
      c.beginPath()
      c.arc(b.x, b.y, r, 0, Math.PI * 2)
      c.fill()
      // reflet
      c.fillStyle = 'rgba(255,255,255,0.85)'
      c.beginPath()
      c.ellipse(b.x - r * 0.38, b.y - r * 0.42, r * 0.22, r * 0.12, -0.7, 0, Math.PI * 2)
      c.fill()
      c.restore()
    }

    let prev = performance.now() / 1000
    const frame = () => {
      raf = requestAnimationFrame(frame)
      if (!canvas.width || !canvas.height) return
      const now = performance.now() / 1000
      const dt = Math.min(0.05, now - prev)
      prev = now

      // bulles ambiantes autour du chien (tactile, ou souris immobile)
      if (!reduced && image && now - lastAmbient > AMBIENT_EVERY * (touch.matches ? 0.7 : 2.2)) {
        lastAmbient = now
        spawn(box.x + box.w * (0.36 + Math.random() * 0.28), box.y + box.h * (0.55 + Math.random() * 0.3), now, 0.8)
      }

      bubbles = bubbles.filter((b) => {
        const age = now - b.born
        if (age > b.life) b.pop += dt * 6
        if (b.pop >= 1) return false
        b.x += (b.vx + Math.sin(age * 2.4 + b.phase) * 18 * unit) * dt
        b.y += b.vy * dt
        b.vy *= 1 - 0.15 * dt
        return b.y + b.r > -40
      })

      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      if (!image) return

      const { zoom, pixel } = intro.current
      const w = box.w * zoom
      const h = box.h * zoom
      const x0 = box.x + box.w / 2 - w / 2
      const y0 = box.y + box.h / 2 - h / 2

      const block = Math.pow(2, pixel)
      const pixelated = block > 1.01
      const target = pixelated ? pixCtx : ctx
      if (pixelated) {
        pix.width = Math.max(1, Math.ceil(heroW / block))
        pix.height = Math.max(1, Math.ceil(heroH / block))
        pixCtx.setTransform(1 / block, 0, 0, 1 / block, 0, 0)
      } else {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      }
      target.save()
      target.beginPath()
      target.rect(clip.x, clip.y, clip.w, clip.h)
      target.clip()
      target.drawImage(image, x0, y0, w, h)
      target.restore()
      if (pixelated) {
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.imageSmoothingEnabled = false
        ctx.drawImage(pix, 0, 0, pix.width, pix.height, 0, 0, Math.ceil(heroW / block) * block * dpr, Math.ceil(heroH / block) * block * dpr)
        ctx.imageSmoothingEnabled = true
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      }
      for (const b of bubbles) drawBubble(ctx, b, Math.min(1, (now - b.born) * 5))
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('mousemove', onMove)
      hero.removeEventListener('click', onClick)
    }
  }, [image, intro])

  return (
    <>
      <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />
      <div ref={clipRef} className="hero-clip" aria-hidden="true">
        <div ref={imgRef} className="hero-img" />
      </div>
      <div ref={probeRef} className="hero-probe" aria-hidden="true" />
    </>
  )
}
