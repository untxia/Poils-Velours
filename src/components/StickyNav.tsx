import { useEffect, useState } from 'react'
import { navLinks } from '../content'
import Reseaux from './Reseaux'
import Logo from './Logo'
import { getLang, t, useLang } from '../lib/i18n'

// Menu qui reste accessible une fois l'accueil passé :
// pilule en haut sur ordinateur, barre en bas sur téléphone.
export default function StickyNav() {
  useLang()
  const [visible, setVisible] = useState(false)
  const [actif, setActif] = useState('')

  useEffect(() => {
    const hero = document.getElementById('accueil')
    if (!hero) return
    const io = new IntersectionObserver(([e]) => setVisible(e.intersectionRatio < 0.55), { threshold: [0, 0.55, 1] })
    io.observe(hero)
    // rubrique en cours de lecture
    const ids = navLinks.map((l) => l.href.slice(1))
    const io2 = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActif(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) io2.observe(el)
    })
    return () => {
      io.disconnect()
      io2.disconnect()
    }
  }, [])

  const anim = `transition-[opacity,translate] duration-500 ease-[var(--ease-soft)] ${visible ? 'opacity-100 translate-y-0' : 'pointer-events-none opacity-0'}`

  return (
    <>
      {/* Ordinateur : pilule en haut */}
      <nav
        aria-label={t('Navigation rapide')}
        aria-hidden={!visible}
        className={`fixed left-1/2 top-4 z-[70] -translate-x-1/2 max-lg:hidden ${anim} ${visible ? '' : '-translate-y-6'}`}
      >
        <div className="flex items-center gap-2 rounded-full bg-ink/85 p-1.5 pl-6 text-white shadow-[0_20px_40px_-20px_rgb(23_36_43/0.6)] backdrop-blur-xl">
          <a href="#accueil" className="mr-4 text-white no-underline" aria-label={t('Accueil')} tabIndex={visible ? 0 : -1}>
            <Logo />
          </a>
          {navLinks.slice(0, 2).map((l) => (
            <a
              key={l.href}
              href={l.href}
              tabIndex={visible ? 0 : -1}
              className={`rounded-full px-4 py-2.5 text-[15px] font-medium tracking-[-0.02em] no-underline transition-colors ${actif === l.href.slice(1) ? 'bg-white/15 text-white' : 'text-white/75 hover:text-white'}`}
            >
              {t(l.label)}
            </a>
          ))}
          <Reseaux taille="mini" className="mx-2" tabIndex={visible ? 0 : -1} />
          <a href="#rendez-vous" tabIndex={visible ? 0 : -1} className="rounded-full bg-lime px-5 py-2.5 text-[15px] font-medium tracking-[-0.02em] text-ink no-underline transition-transform hover:scale-[1.03]">
            {t('Rendez-vous')}
          </a>
        </div>
      </nav>

      {/* Téléphone : barre en bas, à portée de pouce */}
      <nav
        aria-label={t('Navigation rapide')}
        aria-hidden={!visible}
        className={`fixed inset-x-3 bottom-3 z-[70] lg:hidden ${anim} ${visible ? '' : 'translate-y-6'}`}
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="flex items-center gap-1 rounded-full bg-ink/90 p-1.5 text-white shadow-[0_20px_40px_-15px_rgb(23_36_43/0.6)] backdrop-blur-xl">
          {navLinks.slice(0, 2).map((l) => (
            <a
              key={l.href}
              href={l.href}
              tabIndex={visible ? 0 : -1}
              className={`flex h-12 flex-1 items-center justify-center rounded-full text-[14px] font-medium tracking-[-0.02em] no-underline ${actif === l.href.slice(1) ? 'bg-white/15 text-white' : 'text-white/80'}`}
            >
              {l.href === '#tarifs' && getLang() !== 'fr' ? t('Tarifs') : t(l.label)}
            </a>
          ))}
          <a href="#rendez-vous" tabIndex={visible ? 0 : -1} className="flex h-12 flex-[1.2] items-center justify-center rounded-full bg-lime text-[14px] font-medium tracking-[-0.02em] text-ink no-underline">
            {t('Rendez-vous')}
          </a>
          <button
            type="button"
            tabIndex={visible ? 0 : -1}
            onClick={() => window.dispatchEvent(new Event('basculer-assistant'))}
            aria-label={t('Poser une question à Lou')}
            className="grid size-12 shrink-0 place-items-center rounded-full bg-white/15 text-lg"
          >
            ?
          </button>
        </div>
      </nav>
    </>
  )
}
