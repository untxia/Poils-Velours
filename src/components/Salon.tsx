import { etapes } from '../content'
import { Container, Eyebrow, Title } from './Section'
import { t } from '../lib/i18n'

const points = [
  { chiffre: '1', label: 'animal à la fois', texte: 'Pas d’attente en cage ni de bruit d’autres chiens : il a toute notre attention.' },
  { chiffre: '0', label: 'cage', texte: 'Il patiente librement dans un coin calme, avec de l’eau et un panier.' },
  { chiffre: '100 %', label: 'produits doux', texte: 'Shampoings sans parabène, adaptés aux peaux sensibles et aux chiots.' },
]

export default function Salon() {
  return (
    <section
      id="salon"
      className="relative overflow-hidden py-24 text-white lg:py-36"
      style={{ background: 'radial-gradient(ellipse 120% 90% at 50% 100%, #C8E6FF 0%, #A3CAE6 25%, #7EADCD 50%, #5799CF 75%, #3085D2 100%)' }}
    >
      <Container>
        <Eyebrow>Le salon</Eyebrow>
        <Title serif="Un salon calme," sans="sans cage." light />
        <p className="mt-6 max-w-[560px] text-lg font-medium leading-snug tracking-[-0.02em] text-white/85">
          {t('Un toilettage réussi commence par un animal détendu. Tout le salon est pensé pour ça.')}
        </p>
        <ul className="stage mt-14 grid list-none gap-5 p-0 lg:grid-cols-3">
          {points.map((p, i) => (
            <li key={p.label} data-tilt="9" className="tilt hud hud-light rise rounded-[28px] p-8 ring-1 ring-white/40 backdrop-blur-md" style={{ background: 'linear-gradient(160deg, rgba(255,255,255,0.28), rgba(255,255,255,0.06))', ['--i' as string]: i }}>
              <div className="flex items-baseline gap-3 [transform-style:preserve-3d]">
                <span className="z2 text-[72px] leading-none tracking-[-0.06em] [text-shadow:0_10px_30px_rgb(23_36_43/0.25)]">{p.chiffre}</span>
                <span className="font-serif text-2xl italic">{t(p.label)}</span>
              </div>
              <p className="mt-5 leading-snug text-white/85">{t(p.texte)}</p>
            </li>
          ))}
        </ul>

        <h3 className="mt-24 mb-0 font-serif text-[44px] italic font-normal leading-none tracking-[-0.04em] lg:text-[56px]">{t('Comment ça se passe')}</h3>
        <ol className="stage mt-10 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {etapes.map((e, i) => (
            <li key={e.titre} data-tilt="9" className="tilt hud hud-light rise rounded-[28px] p-7 ring-1 ring-white/35 backdrop-blur-md" style={{ background: 'linear-gradient(160deg, rgba(255,255,255,0.2), rgba(255,255,255,0.04))', ['--i' as string]: i }}>
              <span className="z2 grid size-10 place-items-center rounded-full bg-lime text-sm font-semibold text-ink shadow-[0_10px_20px_-6px_rgb(23_36_43/0.45)]">{i + 1}</span>
              <p className="m-0 mt-10 font-serif text-[30px] italic leading-none tracking-[-0.03em]">{t(e.titre)}</p>
              <p className="m-0 mt-3 leading-snug text-white/85">{t(e.texte)}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  )
}
