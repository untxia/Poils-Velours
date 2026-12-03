// Effets de profondeur façon affichage tête haute :
// - [data-tilt] : la carte s'incline vers le pointeur (ou le doigt), un reflet la suit
//   et des repères de visée apparaissent devant elle ;
// - .rise : la carte se redresse en 3D quand elle entre à l'écran.
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

let tiltReady = false
export function initTilt() {
  if (tiltReady || reduced()) return
  tiltReady = true
  let cur: HTMLElement | null = null
  let frame = 0
  let pos = { x: 0, y: 0 }

  const reset = (el: HTMLElement) => {
    el.removeAttribute('data-tilting')
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
  }
  const apply = () => {
    frame = 0
    if (!cur) return
    const r = cur.getBoundingClientRect()
    const x = Math.min(1, Math.max(0, (pos.x - r.left) / r.width))
    const y = Math.min(1, Math.max(0, (pos.y - r.top) / r.height))
    const max = Number(cur.dataset.tilt) || 10
    cur.style.setProperty('--rx', `${((0.5 - y) * max * 2).toFixed(2)}deg`)
    cur.style.setProperty('--ry', `${((x - 0.5) * max * 2).toFixed(2)}deg`)
    cur.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`)
    cur.style.setProperty('--my', `${(y * 100).toFixed(1)}%`)
  }
  const track = (e: PointerEvent) => {
    const el = (e.target as Element | null)?.closest?.('[data-tilt]') as HTMLElement | null
    if (el !== cur) {
      if (cur) reset(cur)
      cur = el
      cur?.setAttribute('data-tilting', '')
    }
    if (!cur) return
    pos = { x: e.clientX, y: e.clientY }
    if (!frame) frame = requestAnimationFrame(apply)
  }
  const release = () => {
    if (cur) reset(cur)
    cur = null
  }

  document.addEventListener('pointermove', (e) => e.pointerType === 'mouse' && track(e), { passive: true })
  // Au doigt : la carte bascule sous le doigt tant qu'on appuie
  document.addEventListener('pointerdown', (e) => e.pointerType !== 'mouse' && track(e), { passive: true })
  document.addEventListener('pointerup', (e) => e.pointerType !== 'mouse' && release())
  document.addEventListener('pointercancel', release)
  document.documentElement.addEventListener('mouseleave', release)
}

let io: IntersectionObserver | null = null
export function observeRise() {
  const els = document.querySelectorAll<HTMLElement>('.rise:not([data-in])')
  if (reduced() || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.setAttribute('data-in', ''))
    return
  }
  io ??= new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.setAttribute('data-in', '')
          io?.unobserve(e.target)
        }
      }),
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  )
  els.forEach((el) => io!.observe(el))
}
