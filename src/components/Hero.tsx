import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import HeroCanvas, { type Intro } from './HeroCanvas'
import Nav from './Nav'
import { loadHeroImage } from '../lib/heroImage'
import { t, useLang } from '../lib/i18n'

const ZOOM_FROM = 2.6
const PIXEL_FROM = 6 // log2(64 px)



function Chars({ text }: { text: string }) {
  return (
    <>
      {[...text].map((c, i) => (
        <span key={i} className="char">
          {c}
        </span>
      ))}
    </>
  )
}

export default function Hero() {
  useLang()
  const LINE_1 = t('Chaque poil')
  const LINE_2 = t('est choyé.')
  const root = useRef<HTMLElement>(null)
  const counterRef = useRef<HTMLParagraphElement>(null)
  const numRef = useRef<HTMLSpanElement>(null)
  const intro = useRef<Intro>({ zoom: ZOOM_FROM, pixel: PIXEL_FROM })
  const [image, setImage] = useState<ImageBitmap | null>(null)

  useEffect(() => {
    let stale = false
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const progress = { v: 0 }
    const show = () => {
      if (numRef.current) numRef.current.textContent = String(Math.round(progress.v * 100)).padStart(2, '0')
    }
    const ctx = gsap.context(() => {
      if (reduced) {
        intro.current = { zoom: 1, pixel: 0 }
        gsap.set(counterRef.current, { display: 'none' })
      } else {
        // Progression simulée jusqu'à 90 % pendant la préparation
        gsap.to(progress, { v: 0.9, duration: 1.2, ease: 'power1.out', onUpdate: show })
      }
    }, root)

    const fonts = Promise.all([
      document.fonts.load('italic 400 1em "Instrument Serif"'),
      document.fonts.load('400 1em "Instrument Sans"'),
      document.fonts.load('500 1em "Instrument Sans"'),
    ]).catch(() => undefined)

    Promise.all([loadHeroImage().catch((e) => (console.error(e), null)), fonts]).then(([img]) => {
      if (stale) return
      if (img) setImage(img)
      ctx.add(() => {
        const tl = gsap.timeline()
        const q = gsap.utils.selector(root)
        if (reduced) {
          tl.to(q('.reveal'), { opacity: 1, duration: 0.4, ease: 'power1.out' })
          return
        }
        gsap.killTweensOf(progress)
        tl.to(progress, { v: 1, duration: 0.8, ease: 'power1.out', onUpdate: show }, 0)
          .to(intro.current, { zoom: 1, duration: 0.9, ease: 'expo.out' }, 0)
          .to(intro.current, { pixel: 0, duration: 1, ease: 'none' }, 0)
          .to(counterRef.current, { opacity: 0, duration: 0.4, ease: 'power1.in' }, 0.85)
          .fromTo(q('.r-nav'), { opacity: 0, filter: 'blur(8px)' }, { opacity: 1, filter: 'blur(0px)', duration: 0.5, ease: 'power2.out', clearProps: 'filter' }, 1)
          .set(q('.r-title'), { opacity: 1 }, 1.3)
        q('.r-title .line').forEach((line) => {
          tl.fromTo(
            line.querySelectorAll('.char'),
            { opacity: 0, filter: 'blur(18px)', xPercent: -30 },
            { opacity: 1, filter: 'blur(0px)', xPercent: 0, duration: 0.8, ease: 'power2.out', stagger: 0.035, clearProps: 'filter,transform' },
            1.3,
          )
        })
        const blurIn = { opacity: 1, filter: 'blur(0px)', duration: 0.6, ease: 'power2.out', clearProps: 'filter' }
        tl.fromTo(q('.r-lead'), { opacity: 0, filter: 'blur(10px)' }, blurIn, 2.1)
          .fromTo(q('.r-bottom'), { opacity: 0, filter: 'blur(10px)' }, blurIn, 2.5)
          .fromTo(q('.r-para'), { opacity: 0, filter: 'blur(10px)' }, blurIn, 2.7)
          .fromTo(q('.r-cta'), { opacity: 0, filter: 'blur(10px)' }, blurIn, 2.85)
      })
    })

    return () => {
      stale = true
      ctx.revert()
      intro.current = { zoom: ZOOM_FROM, pixel: PIXEL_FROM }
    }
  }, [])

  return (
    <section id="accueil" ref={root} className="hero">
      <HeroCanvas image={image} intro={intro} />
      <Nav className="reveal r-nav" />

      <h1 className="hero-title reveal r-title" aria-label={`${LINE_1} ${LINE_2}`}>
        <span className="line line-serif" aria-hidden="true">
          <Chars text={LINE_1} />
        </span>
        <span className="line line-sans" aria-hidden="true">
          <Chars text={LINE_2} />
        </span>
      </h1>

      <p className="hero-lead body-text reveal r-lead">
        {t('Bain, coupe, démêlage et soins doux pour chiens et chats, dans un salon calme et sans cage.')}
      </p>

      <div className="hero-action">
        <p className="body-text reveal r-para">
          {t('Un seul animal à la fois, des produits doux adaptés à chaque pelage, et des retrouvailles tout en douceur.')}
        </p>
        <div className="reveal r-cta flex w-full flex-wrap gap-[calc(10*var(--u))]">
          <a href="#rendez-vous" className="cta btn3d !min-w-0 max-lg:flex-1">
            {t('Prendre rendez-vous')}
          </a>
          <a href="#tarifs" className="cta btn3d btn3d-white !min-w-0 !bg-white/90 max-lg:flex-1">
            {t('Voir les tarifs')}
          </a>
        </div>
      </div>

      <div className="hero-bottom small-text reveal r-bottom">
        <a href="#tarifs" className="flex items-center gap-[calc(12*var(--u))] text-white no-underline">
          <span className="arrow-dot" aria-hidden="true">
            ↓
          </span>
          <span>{t('Découvrir le salon')}</span>
        </a>
      </div>

      <p ref={counterRef} className="hero-counter" aria-hidden="true">
        <span ref={numRef} style={{ fontSize: 'inherit', margin: 0, letterSpacing: 'inherit' }}>
          00
        </span>
        <span>%</span>
      </p>

    </section>
  )
}
