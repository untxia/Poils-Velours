import Lenis from 'lenis'

// Défilement doux (Lenis) + navigation par ancres « #section »
let lenis: Lenis | null = null
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function initScroll() {
  if (lenis || reduced()) return
  lenis = new Lenis({ duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 4), anchors: false })
  const raf = (time: number) => {
    lenis?.raf(time)
    requestAnimationFrame(raf)
  }
  requestAnimationFrame(raf)
}

export function scrollToId(id: string, immediate = false) {
  const el = id === 'accueil' ? 0 : document.getElementById(id)
  if (el === null) return
  if (lenis) {
    lenis.resize()
    lenis.scrollTo(el, { duration: immediate ? 0 : 1.6, immediate })
  } else {
    const top = el === 0 ? 0 : el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top, behavior: immediate || reduced() ? 'auto' : 'smooth' })
  }
}

export function scrollTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true })
  else window.scrollTo(0, 0)
}
