import { useEffect, useState } from 'react'
import { navLinks } from '../content'
import Logo from './Logo'
import Reseaux from './Reseaux'
import { t } from '../lib/i18n'
import Langues from './Langues'

export default function Nav({ className = '' }: { className?: string }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <nav
        aria-label={t('Navigation principale')}
        className={`absolute z-20 flex items-center justify-between left-[var(--edge)] right-[var(--edge)] top-[calc(28*var(--u))] max-lg:top-[calc(47*var(--u))] ${className}`}
      >
        <a href="#accueil" className="text-white no-underline" aria-label={t('Accueil')}>
          <Logo />
        </a>
        <ul className="glass flex items-center h-[calc(50*var(--u))] px-[calc(28*var(--u))] gap-[calc(31*var(--u))] m-0 list-none max-lg:hidden">
          {navLinks.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="text-white no-underline text-[length:var(--nav-size)] font-medium tracking-[-0.02em] transition-opacity duration-200 ease-[var(--ease-soft)] hover:opacity-60"
              >
                {t(l.label)}
              </a>
            </li>
          ))}
        </ul>
        <Reseaux className="lg:hidden !gap-1" />
        <div className="flex items-center gap-[calc(14*var(--u))]">
        <div className="glass flex items-center gap-[calc(14*var(--u))] h-[calc(50*var(--u))] pl-[calc(20*var(--u))] pr-[calc(6*var(--u))] max-lg:hidden">
          <span className="text-white text-[length:var(--nav-size)] font-medium tracking-[-0.02em] max-xl:hidden">{t('Suivez-nous')}</span>
          <Reseaux />
        </div>
        <Langues className="max-lg:hidden" />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls="menu-plein-ecran"
          className="glass text-white h-[calc(50*var(--u))] px-[calc(24*var(--u))] text-[length:var(--nav-size)] font-medium tracking-[-0.02em] transition-colors duration-200 ease-[var(--ease-soft)] hover:bg-white/15 max-lg:h-[calc(43*var(--u))] max-lg:px-[calc(20*var(--u))] max-lg:bg-white/15"
        >
          {t('menu')}
        </button>
        </div>
      </nav>

      {open && (
        <div
          id="menu-plein-ecran"
          role="dialog"
          aria-modal="true"
          aria-label={t('Menu')}
          className="fixed inset-0 z-[90] flex flex-col bg-sky-4/70 backdrop-blur-xl text-white"
          style={{ cursor: 'auto' }}
        >
          <div className="flex items-center justify-between px-[var(--edge)] pt-[calc(28*var(--u))] max-lg:pt-[calc(47*var(--u))]">
            <Logo />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="glass text-white h-[calc(50*var(--u))] px-[calc(24*var(--u))] text-[length:var(--nav-size)] font-medium max-lg:h-[calc(43*var(--u))]"
              style={{ cursor: 'pointer' }}
            >
              {t('fermer')}
            </button>
          </div>
          <ul className="list-none m-0 mt-auto mb-auto px-[var(--edge)] flex flex-col gap-2">
            {navLinks.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="font-serif italic text-white no-underline text-[clamp(44px,7vw,96px)] leading-[1.05] tracking-[-0.04em] hover:opacity-60 transition-opacity"
                  style={{ cursor: 'pointer' }}
                >
                  {t(l.label)}
                </a>
              </li>
            ))}
          </ul>
          <div className="mb-[calc(40*var(--u))] flex items-center gap-4 px-[var(--edge)]">
            <span className="text-lg">{t('Suivez-nous')}</span>
            <Reseaux />
          </div>
          <div className="mb-[calc(40*var(--u))] flex items-center gap-4 px-[var(--edge)]">
            <span className="text-lg">{t('Langue')}</span>
            <Langues />
          </div>
        </div>
      )}
    </>
  )
}
