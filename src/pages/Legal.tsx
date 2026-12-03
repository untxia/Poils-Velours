import type { ReactNode } from 'react'
import { salon } from '../content'
import Logo from '../components/Logo'
import { t, useLang } from '../lib/i18n'

function Page({ titre, children }: { titre: string; children: ReactNode }) {
  useLang()
  return (
    <div className="min-h-svh bg-cream">
      <header className="px-5 py-6 lg:px-8" style={{ background: 'radial-gradient(ellipse 100% 180% at 50% 140%, #A3CAE6, #3085D2)' }}>
        <div className="mx-auto flex max-w-[860px] items-center justify-between">
          <a href="#accueil" className="no-underline" aria-label={t('Retour à l’accueil')}>
            <Logo />
          </a>
          <a href="#accueil" className="glass px-5 py-2.5 text-sm text-white no-underline">← {t('Retour au site')}</a>
        </div>
        <h1 className="mx-auto mt-16 mb-6 max-w-[860px] font-serif text-[clamp(44px,7vw,88px)] italic font-normal leading-none tracking-[-0.04em] text-white">{t(titre)}</h1>
      </header>
      <article className="mx-auto max-w-[860px] px-5 py-14 leading-relaxed text-ink/80 lg:px-8 [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:font-serif [&_h2]:text-3xl [&_h2]:italic [&_h2]:font-normal [&_h2]:text-ink [&_li]:mb-1">
        <p className="rounded-2xl bg-lime/40 px-4 py-3 text-sm text-ink">
          {t('Modèle à compléter : les éléments entre crochets sont à remplacer par les vraies informations du salon, et le texte est à faire relire avant la mise en ligne.')}
        </p>
        {children}
      </article>
    </div>
  )
}

export function MentionsLegales() {
  useLang()
  return (
    <Page titre="Mentions légales">
      <h2>{t('Éditeur du site')}</h2>
      <p>
        {salon.nom}, {salon.raisonSociale} ({salon.formeJuridique})<br />
        {salon.adresse}<br />
        SIRET : {salon.siret}<br />
        {t('Téléphone')} : {salon.telephone} · E-mail : {salon.email}<br />
        {t('Responsable de la publication')} : {salon.responsablePublication}
      </p>
      <h2>{t('Hébergement')}</h2>
      <p>{t(salon.hebergeur)}</p>
      <h2>{t('Propriété intellectuelle')}</h2>
      <p>{t('Les textes, photos et éléments graphiques du site appartiennent à {nom} ou sont utilisés avec autorisation. Toute reproduction sans accord écrit est interdite.', { nom: salon.nom })}</p>
      <h2>{t('Données personnelles')}</h2>
      <p>
        {t('Voir la')} <a href="#confidentialite" className="text-sky-4 underline">{t('politique de confidentialité')}</a>.
      </p>
      <h2>{t('Cookies')}</h2>
      <p>{t('Ce site n’utilise aucun cookie publicitaire ni de mesure d’audience nécessitant votre consentement.')}</p>
    </Page>
  )
}

export function Confidentialite() {
  useLang()
  return (
    <Page titre="Politique de confidentialité">
      <h2>{t('Qui est responsable de vos données ?')}</h2>
      <p>
        {t('{rs}, {adresse}, joignable à {email}.', { rs: salon.raisonSociale, adresse: salon.adresse, email: salon.email })}
      </p>
      <h2>{t('Quelles données, et pourquoi ?')}</h2>
      <ul>
        <li>{t('Pour une demande de rendez-vous (formulaire ou assistant) : nom, téléphone, e-mail (facultatif), informations sur l’animal et photo (facultative), prestation et créneau souhaités, remarque éventuelle.')}</li>
        <li>{t('Finalité : traiter votre demande, vous rappeler pour confirmer et réaliser la prestation.')}</li>
        <li>{t('Base légale : mesures précontractuelles prises à votre demande (article 6.1.b du RGPD).')}</li>
        <li>{t('Les questions posées à l’assistant automatique ne sont pas conservées avec votre identité.')}</li>
      </ul>
      <h2>{t('Combien de temps ?')}</h2>
      <p>{t('Vos données de rendez-vous sont supprimées automatiquement {duree}.', { duree: t(salon.dureeConservation) })}</p>
      <h2>{t('Qui y a accès ?')}</h2>
      <p>
        {t('Uniquement l’équipe du salon. Elles ne sont ni vendues ni cédées. Elles sont hébergées dans l’Union européenne par nos prestataires techniques : [hébergeur de la base de données, ex. Supabase, région UE].')}
      </p>
      <h2>{t('Vos droits')}</h2>
      <p>
        {t('Vous pouvez accéder à vos données, les corriger, les faire effacer, vous opposer à leur traitement ou en demander la limitation, en écrivant à {email}. Réponse sous un mois. Vous pouvez aussi saisir la CNIL (www.cnil.fr).', { email: salon.email })}
      </p>
      <h2>{t('Cookies')}</h2>
      <p>{t('Aucun cookie de suivi. Seul un stockage technique local (dont la langue choisie) peut être utilisé pour le bon fonctionnement du site.')}</p>
    </Page>
  )
}
