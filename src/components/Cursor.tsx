import { useEffect, useRef } from 'react'

// Curseur « chiot » : un petit coussinet suit la souris au pixel près,
// la tête du chiot le suit en trottinant et laisse des traces de pattes.
// Seulement avec une souris ; les écrans tactiles gardent le comportement normal.

const PRINT_EVERY = 95 // px parcourus entre deux empreintes
const PRINT_LIFE = 1600 // ms

export default function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const pupRef = useRef<HTMLDivElement>(null)
  const layerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine.matches) return
    document.documentElement.classList.add('pup-cursor')
    const dot = dotRef.current!
    const pup = pupRef.current!
    const layer = layerRef.current!
    let tx = -100
    let ty = -100
    let x = -100
    let y = -100
    let seen = false
    let travel = 0
    let side = 1
    let lastX = 0
    let lastY = 0
    let last = performance.now()
    let raf = 0

    const onMove = (e: MouseEvent) => {
      tx = e.clientX
      ty = e.clientY
      if (!seen) {
        x = tx
        y = ty
        lastX = tx
        lastY = ty
        seen = true
      }
      const t = e.target as Element | null
      const field = !!t?.closest('input, textarea, select')
      const hot = !field && !!t?.closest('a, button, [role="radio"], [role="tab"], label')
      document.documentElement.classList.toggle('pup-field', field)
      pup.classList.toggle('is-hot', hot)
      dot.classList.toggle('is-hot', hot)
      dot.style.opacity = field ? '0' : '1'
      pup.style.opacity = field ? '0' : '1'
      dot.style.transform = `translate3d(${tx}px, ${ty}px, 0)`

      // empreintes de pattes
      if (!reduced && !field) {
        const dx = tx - lastX
        const dy = ty - lastY
        travel += Math.hypot(dx, dy)
        if (travel > PRINT_EVERY) {
          travel = 0
          const a = Math.atan2(dy, dx) * (180 / Math.PI) + 90
          const off = 13 * side
          side *= -1
          const rad = (a * Math.PI) / 180
          const p = document.createElement('span')
          p.className = 'paw-print'
          p.style.transform = `translate3d(${tx + Math.cos(rad) * off}px, ${ty + Math.sin(rad) * off}px, 0) rotate(${a}deg)`
          layer.appendChild(p)
          window.setTimeout(() => p.remove(), PRINT_LIFE)
        }
      }
      lastX = tx
      lastY = ty
    }
    const onDown = () => dot.classList.add('is-down')
    const onUp = () => dot.classList.remove('is-down')
    const onLeave = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        dot.style.opacity = '0'
        pup.style.opacity = '0'
      }
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mousedown', onDown)
    window.addEventListener('mouseup', onUp)
    window.addEventListener('mouseout', onLeave)

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const k = 1 - Math.pow(0.82, (now - last) / 16.67)
      last = now
      const px = x
      x += (tx - x) * k
      y += (ty - y) * k
      const tilt = Math.max(-18, Math.min(18, (x - px) * 1.6))
      pup.style.transform = `translate3d(${x + 14}px, ${y + 16}px, 0) rotate(${tilt}deg)`
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      document.documentElement.classList.remove('pup-cursor', 'pup-field')
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('mouseup', onUp)
      window.removeEventListener('mouseout', onLeave)
    }
  }, [])

  return (
    <div aria-hidden="true" className="pup-root">
      <div ref={layerRef} />
      <div ref={dotRef} className="pup-dot">
        <svg viewBox="0 0 24 24" width="24" height="24">
          <ellipse cx="12" cy="15.5" rx="5.2" ry="4.4" fill="#17242B" />
          <ellipse cx="5.6" cy="9.6" rx="2.2" ry="2.8" fill="#17242B" transform="rotate(-18 5.6 9.6)" />
          <ellipse cx="9.8" cy="6.2" rx="2.2" ry="2.9" fill="#17242B" />
          <ellipse cx="14.2" cy="6.2" rx="2.2" ry="2.9" fill="#17242B" />
          <ellipse cx="18.4" cy="9.6" rx="2.2" ry="2.8" fill="#17242B" transform="rotate(18 18.4 9.6)" />
        </svg>
      </div>
      <div ref={pupRef} className="pup" hidden>
        <svg viewBox="0 0 64 64" width="52" height="52">
          <g className="pup-ear-l">
            <path d="M14 16 C4 18 2 34 8 42 C12 46 18 42 19 34 Z" fill="#8A5A3B" />
          </g>
          <g className="pup-ear-r">
            <path d="M50 16 C60 18 62 34 56 42 C52 46 46 42 45 34 Z" fill="#8A5A3B" />
          </g>
          <ellipse cx="32" cy="32" rx="19" ry="18" fill="#F4D9B8" />
          <path d="M32 14 C24 14 20 20 21 26 C25 22 29 21 32 24 C35 21 39 22 43 26 C44 20 40 14 32 14 Z" fill="#C88B5E" />
          <ellipse cx="32" cy="41" rx="10" ry="8" fill="#FFF6EA" />
          <ellipse cx="25" cy="32" rx="2.6" ry="3.1" fill="#17242B" />
          <ellipse cx="39" cy="32" rx="2.6" ry="3.1" fill="#17242B" />
          <circle cx="24.2" cy="30.8" r="0.9" fill="#fff" />
          <circle cx="38.2" cy="30.8" r="0.9" fill="#fff" />
          <ellipse cx="32" cy="38" rx="3.6" ry="2.6" fill="#17242B" />
          <path className="pup-tongue" d="M29.5 43 Q32 50 34.5 43 Z" fill="#F28CA0" />
          <path d="M32 40.5 V42.5 M32 42.5 Q29.5 44.8 27.5 43 M32 42.5 Q34.5 44.8 36.5 43" stroke="#17242B" strokeWidth="1.3" fill="none" strokeLinecap="round" />
          <ellipse cx="22" cy="38" rx="2.6" ry="1.6" fill="#F28CA0" opacity=".35" />
          <ellipse cx="42" cy="38" rx="2.6" ry="1.6" fill="#F28CA0" opacity=".35" />
        </svg>
      </div>
    </div>
  )
}
