import { useState } from 'react'
import { gabarits, services, tarifs, type GabaritId } from '../content'
import { choisirFormule } from '../lib/reservation'
import { t } from '../lib/i18n'

const icons = ['🛁', '✂️', '✨', '🪮', '🐾', '🐈']

// Cartes des soins : recto = l'essentiel, verso (au survol ou au toucher) = le détail complet
export function ServiceCards() {
  const [retournee, setRetournee] = useState<string | null>(null)

  return (
    <>
      <ul className="stage mt-10 -mx-[var(--edge)] flex snap-x snap-mandatory list-none gap-3 overflow-x-auto px-[var(--edge)] pt-4 pb-6 [scrollbar-width:none] sm:mx-0 sm:mt-14 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-3">
        {services.map((s, i) => {
          const tf = tarifs.find((x) => x.formule === s.titre)
          const prix = tf ? gabarits.filter((g) => tf.prix[g.id] !== null).map((g) => ({ id: g.id, label: g.label, prix: tf.prix[g.id]! })) : []
          const ouverte = retournee === s.titre
          return (
            <li
              key={s.titre}
              className={`flip-card hud rise w-[82%] shrink-0 snap-start scroll-ml-[var(--edge)] sm:w-auto ${ouverte ? 'is-flipped' : ''}`}
              style={{ ['--i' as string]: i % 3 }}
            >
              <div className="flip-inner">
                {/* Recto */}
                <div className="face face-front flex flex-col rounded-[28px] bg-mist p-6 sm:p-7" aria-hidden={ouverte}>
                  <div className="flex items-center justify-between">
                    <span className="grid size-12 place-items-center rounded-full bg-white text-2xl shadow-[0_8px_16px_-8px_rgb(48_133_210/0.5)]" aria-hidden="true">
                      {icons[i]}
                    </span>
                    <span className="rounded-full bg-white px-3 py-1 text-sm font-medium text-ink/60">⏱ {t(s.duree)}</span>
                  </div>
                  <h3 className="mt-6 font-serif text-[34px] italic font-normal leading-none tracking-[-0.03em] sm:mt-8">{t(s.titre)}</h3>
                  <p className="mt-3 flex-1 leading-snug text-ink/65">{t(s.texte)}</p>
                  <div className="mt-6 flex items-end justify-between gap-3">
                    <p className="m-0 text-xl font-medium tracking-[-0.03em]">{t(s.prix)}</p>
                    <button
                      type="button"
                      onClick={() => setRetournee(s.titre)}
                      className="rounded-full bg-white px-3.5 py-2 text-sm font-medium text-sky-4 shadow-[0_6px_14px_-8px_rgb(48_133_210/0.6)]"
                    >
                      <span className="sm-hover:hidden">{t('Voir le détail')} ↻</span>
                      <span className="hidden sm-hover:inline">{t('Survolez pour le détail')} ↻</span>
                    </button>
                  </div>
                </div>

                {/* Verso */}
                <div className="face face-back flex flex-col rounded-[28px] p-6 text-white sm:p-7" aria-hidden={!ouverte}>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="m-0 font-serif text-[30px] italic font-normal leading-none tracking-[-0.03em]">{t(s.titre)}</h3>
                    <span className="shrink-0 rounded-full bg-white/15 px-3 py-1 text-sm font-medium">⏱ {t(s.duree)}</span>
                  </div>
                  <p className="m-0 mt-2 text-sm leading-snug text-white/75">{t(s.pour)}</p>
                  <ol className="m-0 mt-4 flex-1 list-none space-y-1.5 p-0 text-[15px] leading-snug">
                    {s.etapes.map((e, k) => (
                      <li key={e} className="flex gap-2.5">
                        <span className="mt-px grid size-5 shrink-0 place-items-center rounded-full bg-lime text-[11px] font-semibold text-ink">{k + 1}</span>
                        <span>{t(e)}</span>
                      </li>
                    ))}
                  </ol>
                  {prix.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {prix.map((p) => (
                        <span key={p.id} className="rounded-full bg-white/15 px-2.5 py-1 text-xs">
                          {t(p.label)} · <strong className="font-semibold">{p.prix} €</strong>
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => choisirFormule(s.titre, (prix[0]?.id ?? 'Petit') as GabaritId)}
                      className="btn3d flex-1 rounded-full bg-lime px-4 py-2.5 text-[15px] font-medium text-ink"
                    >
                      {t('Réserver ce soin')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRetournee(null)}
                      aria-label={t('Revenir au recto')}
                      className="grid size-10 place-items-center rounded-full bg-white/15 sm-hover:hidden"
                    >
                      ↺
                    </button>
                  </div>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      <p className="m-0 text-sm text-ink/45 sm:hidden">{t('← Faites glisser, touchez « Voir le détail » →')}</p>
    </>
  )
}
