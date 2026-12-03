import { useState } from 'react'
import { gabarits, tarifs, type GabaritId } from '../content'
import { Container, Eyebrow, Title } from './Section'
import { ServiceCards } from './Services'
import { choisirFormule } from '../lib/reservation'
import { t as tr } from '../lib/i18n'


const euros = (n: number | null) => (n === null ? '—' : `${n} €`)

export default function Tarifs() {
  const [g, setG] = useState<GabaritId>('Petit')

  return (
    <section id="tarifs" className="bg-white py-24 lg:py-36">
      <Container>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Eyebrow>Soins & tarifs</Eyebrow>
            <Title serif="Des soins" sans="sur mesure." />
          </div>
          <p className="max-w-[380px] text-lg font-medium leading-snug tracking-[-0.02em] text-ink/70">
            {tr('Chaque pelage est différent : on adapte les produits, la coupe et le rythme à votre compagnon.')}
          </p>
        </div>

        <ServiceCards />

        <div className="mt-20 flex flex-col gap-3 lg:mt-28 lg:flex-row lg:items-end lg:justify-between">
          <h3 className="m-0 font-serif text-[44px] italic font-normal leading-none tracking-[-0.04em] lg:text-[56px]">{tr('La grille de prix')}</h3>
          <p className="m-0 max-w-[380px] text-ink/60">{tr('Choisissez la taille, puis cliquez sur un prix : le formulaire se remplit tout seul.')}</p>
        </div>

        {/* Sélecteur de gabarit (mobile et tablette) */}
        <div className="mt-8 flex gap-2 overflow-x-auto pb-1 lg:hidden" role="tablist" aria-label={tr('Taille de l’animal')}>
          {gabarits.map((x) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              aria-selected={g === x.id}
              onClick={() => setG(x.id)}
              className="key3d shrink-0 rounded-full px-4 py-2 text-sm text-ink/75"
            >
              {tr(x.label)}
            </button>
          ))}
        </div>
        <ul className="stage mt-5 list-none space-y-3 p-0 lg:hidden">
          {tarifs
            .filter((t) => t.prix[g] !== null)
            .map((t) => (
              <li key={t.formule} data-tilt="5" className="tilt hud rise flex items-center gap-4 rounded-[24px] bg-mist p-5">
                <div className="min-w-0 flex-1">
                  <p className="m-0 font-serif text-2xl italic leading-tight">{tr(t.formule)}</p>
                  <p className="m-0 mt-1 text-sm text-ink/55">{tr(t.detail)}</p>
                </div>
                <div className="text-right">
                  <p className="m-0 text-2xl tracking-[-0.04em]">{euros(t.prix[g])}</p>
                  <button type="button" onClick={() => choisirFormule(t.formule, g)} className="chip3d mt-1.5 rounded-full px-3 py-1 text-sm font-medium text-sky-4">
                    {tr('Choisir')}
                  </button>
                </div>
              </li>
            ))}
        </ul>

        {/* Grille complète (ordinateur) */}
        <div className="stage mt-8 hidden lg:block">
        <div data-tilt="2.5" className="tilt panel3d rise overflow-hidden rounded-[32px] bg-white ring-1 ring-ink/10">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">{tr('Grille de tarifs par formule et par taille d’animal')}</caption>
            <thead>
              <tr className="bg-mist">
                <th scope="col" className="px-7 py-5 text-sm font-medium text-ink/55">{tr('Formule')}</th>
                {gabarits.map((x) => (
                  <th key={x.id} scope="col" className="px-5 py-5 text-center">
                    <span className="block font-serif text-2xl italic font-normal">{tr(x.label)}</span>
                    <span className="block text-xs font-normal text-ink/45">{tr(x.detail)}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tarifs.map((t) => (
                <tr key={t.formule} className={`border-t border-ink/10 transition-colors hover:bg-sky-0/30 ${t.populaire ? 'bg-lime/15 shadow-[inset_4px_0_0_var(--color-lime)]' : ''}`}>
                  <th scope="row" className="px-7 py-5 font-normal">
                    <span className="flex items-center gap-2 text-lg font-medium tracking-[-0.02em]">
                      {tr(t.formule)}
                      {t.populaire && <span className="rounded-full bg-lime px-2.5 py-0.5 text-xs font-medium">{tr('La plus demandée')}</span>}
                    </span>
                    <span className="block text-sm text-ink/55">{tr(t.detail)}</span>
                  </th>
                  {gabarits.map((x) => (
                    <td key={x.id} className="px-5 py-5 text-center">
                      {t.prix[x.id] === null ? (
                        <span className="text-ink/25">—</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => choisirFormule(t.formule, x.id)}
                          className="chip3d rounded-full px-4 py-2 text-xl tracking-[-0.04em]"
                          title={tr('Réserver : {soin}, {taille}', { soin: tr(t.formule), taille: tr(x.label).toLowerCase() })}
                        >
                          {euros(t.prix[x.id])}
                        </button>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </div>
        <p className="mt-6 text-sm text-ink/50">{tr('Le prix final est confirmé au téléphone selon l’état du pelage. Tarifs TTC, donnés à titre d’exemple.')}</p>
      </Container>
    </section>
  )
}
