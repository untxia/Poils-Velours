import { salon } from '../content'
import Logo from './Logo'
import { Container } from './Section'
import { t } from '../lib/i18n'

export default function Footer() {
  return (
    <footer id="contact" className="relative overflow-hidden bg-ink pt-24 pb-10 text-white max-lg:pb-28">
      <Container>
        <div className="grid gap-12 lg:grid-cols-3">
          <div>
            <p className="m-0 font-serif text-[clamp(40px,4.5vw,64px)] italic leading-none tracking-[-0.04em]">{t('Passez nous voir.')}</p>
            <a href="#rendez-vous" className="cta btn3d mt-8 !h-[56px] !text-[17px]">
              {t('Prendre rendez-vous')}
            </a>
          </div>
          <div className="space-y-2 text-white/80">
            <p className="m-0 text-sm uppercase tracking-[0.12em] text-white/45">{t('Contact')}</p>
            <p className="m-0">{salon.adresse}</p>
            <p className="m-0">
              <a href={`tel:${salon.telephone.replace(/\s/g, '')}`} className="text-white no-underline hover:underline">
                {salon.telephone}
              </a>
            </p>
            <p className="m-0">
              <a href={`mailto:${salon.email}`} className="text-white no-underline hover:underline">
                {salon.email}
              </a>
            </p>
          </div>
          <div className="text-white/80">
            <p className="m-0 mb-2 text-sm uppercase tracking-[0.12em] text-white/45">{t('Horaires')}</p>
            <dl className="m-0 grid grid-cols-[1fr_auto] gap-x-6 gap-y-1.5">
              {salon.horaires.map((h) => (
                <div key={h.jours} className="contents">
                  <dt>{t(h.jours)}</dt>
                  <dd className="m-0 text-right">{t(h.heures)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <p
          aria-hidden="true"
          className="mt-24 mb-0 select-none whitespace-nowrap text-center font-serif italic leading-[0.8] tracking-[-0.06em] text-white/[0.07]"
          style={{ fontSize: 'clamp(80px, 17vw, 260px)' }}
        >
          {salon.nom}
        </p>

        <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-6 text-sm text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <span className="inline-flex items-center gap-3">
            <Logo />
            <span>© {new Date().getFullYear()}</span>
          </span>
          <nav aria-label={t('Liens légaux')} className="flex flex-wrap gap-5">
            <a href="#mentions-legales" className="text-white/60 no-underline hover:text-white">{t('Mentions légales')}</a>
            <a href="#confidentialite" className="text-white/60 no-underline hover:text-white">{t('Confidentialité')}</a>
            <a href="#planning" className="text-white/60 no-underline hover:text-white">{t('Espace salon')}</a>
          </nav>
        </div>
      </Container>
    </footer>
  )
}
