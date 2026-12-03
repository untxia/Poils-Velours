import { useEffect, useMemo, useState } from 'react'
import { prixPour, salon, tarifs } from '../content'
import { MARGE_MIN, abonner, ajouter, creneauxLibres, dateLongue, dureeDe, heureFin, joli, prochainsJoursOuverts } from '../lib/planning'
import FriseJour from './FriseJour'
import { DERNIER, NOEUDS, afficheEstimation, estimer, texteEstimation, textePelage, type Dernier, type Noeuds } from '../lib/estimation'
import { preparerPhoto } from '../lib/photo'
import { Container, Eyebrow, Title } from './Section'
import { locale, t, t as tr, useLang } from '../lib/i18n'

type Form = {
  nom: string
  telephone: string
  email: string
  espece: string
  race: string
  gabarit: string
  prestation: string
  date: string
  heure: string
  remarque: string
  noeuds: Noeuds | ''
  dernier: Dernier | ''
  photo: string
  consentement: boolean
  site: string // champ piège anti-spam, invisible
}
const VIDE: Form = { nom: '', telephone: '', email: '', espece: 'Chien', race: '', gabarit: 'Petit', prestation: '', date: '', heure: '', remarque: '', noeuds: '', dernier: '', photo: '', consentement: false, site: '' }

const Label = ({ htmlFor, children, optionnel }: { htmlFor: string; children: string; optionnel?: boolean }) => (
  <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-ink/80">
    {t(children)} {optionnel && <span className="font-normal text-ink/45">({t('facultatif')})</span>}
  </label>
)

// Encart RGPD : à gauche sur ordinateur, sous le formulaire sur téléphone
function Rgpd({ className = '' }: { className?: string }) {
  return (
    <div className={`rounded-[28px] bg-white p-6 text-sm leading-relaxed text-ink/70 ${className}`}>
      <p className="m-0 font-serif text-xl italic text-ink">{t('Vos données, simplement')}</p>
      <p className="mt-2 mb-0">
        {t('{rs} utilise ces informations uniquement pour gérer votre rendez-vous. Elles ne sont ni vendues ni partagées, et sont supprimées {duree}. Vous pouvez y accéder, les corriger ou les faire effacer en écrivant à {email}.', { rs: salon.raisonSociale, duree: t(salon.dureeConservation), email: salon.email })}{' '}
        <a href="#confidentialite" className="text-sky-4 underline">
          {t('En savoir plus')}
        </a>
      </p>
    </div>
  )
}

export default function Booking() {
  useLang()
  const [f, setF] = useState<Form>(VIDE)
  const [erreurs, setErreurs] = useState<Partial<Record<keyof Form, string>>>({})
  const [envoye, setEnvoye] = useState(false)
  const jours = useMemo(() => prochainsJoursOuverts(12), [])
  const [, rafraichir] = useState(0)
  useEffect(() => abonner(() => rafraichir((n) => n + 1)), [])
  const duree = f.prestation ? dureeDe(f.prestation) : 0
  const creneaux = f.date && f.prestation ? creneauxLibres(f.date, duree) : []
  const est = f.prestation ? estimer(f.prestation, f.espece, f.gabarit, f.noeuds || undefined, f.dernier || undefined) : null
  const [photoErreur, setPhotoErreur] = useState('')
  const choisirPhoto = async (file?: File) => {
    setPhotoErreur('')
    if (!file) return
    try {
      const url = await preparerPhoto(file)
      setF((x) => ({ ...x, photo: url }))
    } catch (e) {
      setPhotoErreur(t((e as Error).message || 'Photo illisible.'))
    }
  }
  const matin = creneaux.filter((h) => h < '13:00')
  const apresMidi = creneaux.filter((h) => h >= '13:00')

  useEffect(() => {
    const onChoix = (e: Event) => {
      const { formule, gabarit } = (e as CustomEvent<{ formule: string; gabarit: string }>).detail
      setF((x) => ({ ...x, prestation: formule, espece: gabarit === 'Chat' ? 'Chat' : 'Chien', gabarit: gabarit === 'Chat' ? x.gabarit : gabarit, heure: '' }))
      setErreurs((er) => ({ ...er, prestation: undefined }))
    }
    window.addEventListener('choisir-formule', onChoix)
    return () => window.removeEventListener('choisir-formule', onChoix)
  }, [])

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setF((x) => {
      const n = { ...x, [k]: v, ...(k === 'date' || k === 'prestation' ? { heure: '' } : {}) }
      if ((k === 'espece' || k === 'gabarit') && n.prestation && prixPour(n.prestation, n.espece, n.gabarit) === null) n.prestation = ''
      return n
    })
    setErreurs((e) => ({ ...e, [k]: undefined }))
  }

  const valider = () => {
    const e: typeof erreurs = {}
    if (f.nom.trim().length < 2) e.nom = t('Indiquez votre nom.')
    if (f.telephone.replace(/[^\d]/g, '').length < 10) e.telephone = t('Numéro de téléphone incomplet.')
    if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = t('Adresse e-mail invalide.')
    if (!f.prestation) e.prestation = t('Choisissez une prestation.')
    if (!f.date) e.date = t('Choisissez un jour.')
    if (!f.heure) e.heure = t('Choisissez un créneau.')
    if (!f.consentement) e.consentement = t('Merci de cocher cette case pour envoyer la demande.')
    setErreurs(e)
    return Object.keys(e).length === 0
  }

  const envoyer = (ev: React.FormEvent) => {
    ev.preventDefault()
    if (f.site) return // robot
    if (!valider()) return
    ajouter({
      date: f.date,
      heure: f.heure,
      dureeMin: dureeDe(f.prestation),
      prestation: f.prestation,
      espece: f.espece,
      race: f.race.trim() || undefined,
      gabarit: f.gabarit,
      nom: f.nom.trim(),
      telephone: f.telephone.trim(),
      email: f.email.trim() || undefined,
      remarque: f.remarque.trim() || undefined,
      photo: f.photo || undefined,
      pelage: textePelage(f.noeuds || undefined, f.dernier || undefined) || undefined,
      estimation: est ? texteEstimation(est) : undefined,
      source: 'formulaire',
    })
    setEnvoye(true)
  }

  const err = (k: keyof Form) =>
    erreurs[k] ? (
      <p id={`${k}-err`} className="mt-1.5 text-sm text-[#c2410c]">
        {erreurs[k]}
      </p>
    ) : null
  const aria = (k: keyof Form) => ({ 'aria-invalid': erreurs[k] ? ('true' as const) : undefined, 'aria-describedby': erreurs[k] ? `${k}-err` : undefined })

  return (
    <section id="rendez-vous" className="bg-mist py-24 lg:py-36">
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-20 [&>*]:min-w-0">
        <div>
          <Eyebrow>Rendez-vous</Eyebrow>
          <Title serif="Réservez" sans="son moment." />
          <p className="mt-6 max-w-[420px] text-lg font-medium leading-snug tracking-[-0.02em] text-ink/70">
            {t('Choisissez un créneau libre. On vous rappelle pour confirmer avant le rendez-vous.')}
          </p>
          <Rgpd className="mt-10 max-lg:hidden" />
        </div>

        <div className="panel3d rise rounded-[32px] bg-white p-6 sm:p-9">
          {envoye ? (
            <div className="py-16 text-center" role="status">
              <span className="mx-auto grid size-16 place-items-center rounded-full bg-lime text-3xl" aria-hidden="true">✓</span>
              <h3 className="mt-6 font-serif text-4xl italic font-normal">{t('Demande envoyée')}</h3>
              <p className="mx-auto mt-3 max-w-[360px] text-ink/65">
                {t('{soin}, {jour} de {debut} à {fin}. Le salon vous rappelle au {tel} pour confirmer.', { soin: t(f.prestation), jour: dateLongue(f.date), debut: joli(f.heure), fin: joli(heureFin(f.heure, duree)), tel: f.telephone })}
              </p>
              <button type="button" onClick={() => (setF(VIDE), setEnvoye(false))} className="mt-8 rounded-full bg-ink px-5 py-3 text-white">
                {t('Nouvelle demande')}
              </button>
            </div>
          ) : (
            <form noValidate onSubmit={envoyer} className="relative grid gap-5 sm:grid-cols-2 [&>*]:min-w-0">
              <fieldset className="contents">
                <legend className="sr-only">{t('Votre animal')}</legend>
                <div>
                  <Label htmlFor="espece">Animal</Label>
                  <select id="espece" className="field" value={f.espece} onChange={(e) => set('espece', e.target.value)}>
                    <option value="Chien">{t('Chien')}</option>
                    <option value="Chat">{t('Chat')}</option>
                    <option value="Autre">{t('Autre')}</option>
                  </select>
                </div>
                <div className={f.espece === 'Chat' ? 'invisible' : ''}>
                  <Label htmlFor="gabarit">Gabarit</Label>
                  <select id="gabarit" className="field" value={f.gabarit} onChange={(e) => set('gabarit', e.target.value)}>
                    <option value="Petit">{t('Petit (moins de 10 kg)')}</option>
                    <option value="Moyen">{t('Moyen (10 à 25 kg)')}</option>
                    <option value="Grand">{t('Grand (plus de 25 kg)')}</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="race" optionnel>
                    Race
                  </Label>
                  <input id="race" className="field" value={f.race} maxLength={60} onChange={(e) => set('race', e.target.value)} placeholder={t('Bichon, caniche, européen…')} />
                </div>
              </fieldset>

              <div className="sm:col-span-2">
                <Label htmlFor="prestation">Formule</Label>
                <select id="prestation" className="field" value={f.prestation} onChange={(e) => set('prestation', e.target.value)} {...aria('prestation')}>
                  <option value="">{t('Choisir une formule…')}</option>
                  {tarifs.map((t) => {
                    const p = prixPour(t.formule, f.espece, f.gabarit)
                    return (
                      <option key={t.formule} value={t.formule} disabled={p === null}>
                        {tr(t.formule)} · {p === null ? tr('non proposé') : `${p} €`}
                      </option>
                    )
                  })}
                </select>
                {err('prestation')}
                {f.prestation && prixPour(f.prestation, f.espece, f.gabarit) !== null && (
                  <p className="mt-2 mb-0 text-sm text-ink/55">
                    {t(tarifs.find((x) => x.formule === f.prestation)?.detail ?? '')} ·{' '}
                    <strong className="font-medium text-ink">{prixPour(f.prestation, f.espece, f.gabarit)} €</strong>{' '}
                    <a href="#tarifs" className="text-sky-4 underline">{t('voir la grille')}</a>
                  </p>
                )}
              </div>

              <fieldset className="m-0 min-w-0 rounded-[22px] border-0 bg-mist/70 p-4 sm:col-span-2 sm:p-5">
                <legend className="float-left mb-3 w-full p-0 text-sm font-medium text-ink/80">
                  {t('Son pelage en ce moment')} <span className="font-normal text-ink/45">({t('facultatif, pour un prix plus juste')})</span>
                </legend>
                <div className="clear-both space-y-3">
                  {[
                    { k: 'noeuds' as const, titre: 'Nœuds', opts: NOEUDS },
                    { k: 'dernier' as const, titre: 'Dernier toilettage', opts: DERNIER },
                  ].map((q) => (
                    <div key={q.k} role="radiogroup" aria-label={t(q.titre)} className="flex flex-wrap items-center gap-2">
                      <span className="w-full text-xs text-ink/50 sm:w-36">{t(q.titre)}</span>
                      {q.opts.map((o) => (
                        <button
                          key={o.id}
                          type="button"
                          role="radio"
                          aria-checked={f[q.k] === o.id}
                          onClick={() => set(q.k, (f[q.k] === o.id ? '' : o.id) as never)}
                          className="key3d rounded-full px-3 py-1.5 text-sm"
                        >
                          {t(o.label)}
                        </button>
                      ))}
                    </div>
                  ))}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {f.photo ? (
                      <div className="flex items-center gap-3">
                        <img src={f.photo} alt={t('Photo de votre animal')} className="size-16 rounded-2xl object-cover shadow-[0_8px_18px_-8px_rgb(23_36_43/0.5)]" />
                        <button type="button" onClick={() => set('photo', '')} className="text-sm text-[#c2410c] underline">
                          {t('Retirer la photo')}
                        </button>
                      </div>
                    ) : (
                      <label className="key3d inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-sky-4">
                        📷 {t('Ajouter une photo de votre animal')}
                        <input type="file" accept="image/*" className="sr-only" onChange={(e) => choisirPhoto(e.target.files?.[0])} />
                      </label>
                    )}
                    <span className="text-xs text-ink/45">{t('La toiletteuse voit l’état du pelage avant le rendez-vous.')}</span>
                  </div>
                  {photoErreur && <p className="m-0 text-sm text-[#c2410c]">{photoErreur}</p>}

                  {est && (
                    <p className="m-0 flex flex-wrap items-baseline gap-x-2 rounded-2xl bg-white px-4 py-3 text-sm shadow-[0_1px_0_#fff_inset,0_6px_14px_-10px_rgb(48_133_210/0.6)]">
                      <span className="text-ink/60">{t('Estimation :')}</span>
                      <strong className="text-xl font-medium tracking-[-0.03em]">{afficheEstimation(est)}</strong>
                      <span className="text-xs text-ink/45">{t(f.photo ? 'confirmée par le salon grâce à votre photo' : 'confirmée par le salon')}</span>
                    </p>
                  )}
                </div>
              </fieldset>

              <div className="sm:col-span-2">
                <span className="mb-1.5 block text-sm font-medium text-ink/80" id="jour-label">
                  {t('Jour')}
                </span>
                <div className="flex gap-2 overflow-x-auto px-0.5 pt-1 pb-3" role="radiogroup" aria-labelledby="jour-label">
                  {jours.map((j) => {
                    const d = new Date(j + 'T12:00:00')
                    const actif = f.date === j
                    const n = f.prestation ? creneauxLibres(j, duree).length : null
                    const complet = n === 0
                    return (
                      <button
                        key={j}
                        type="button"
                        role="radio"
                        aria-checked={actif}
                        disabled={complet}
                        onClick={() => set('date', j)}
                        className="key3d flex min-w-[68px] flex-col items-center rounded-2xl px-3 py-2 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <span className="text-xs capitalize opacity-70">{d.toLocaleDateString(locale(), { weekday: 'short' })}</span>
                        <span className="text-xl leading-tight tracking-[-0.04em]">{d.getDate()}</span>
                        <span className="text-xs opacity-70">{d.toLocaleDateString(locale(), { month: 'short' })}</span>
                        {n !== null && (
                          <span className={`mt-1 whitespace-nowrap rounded-full px-1.5 text-[10px] font-medium ${actif ? 'bg-white/25' : complet ? 'bg-ink/10' : 'bg-lime/60 text-ink'}`}>
                            {complet ? t('complet') : t('{n} dispo', { n })}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
                {err('date')}
              </div>

              <div className="sm:col-span-2">
                <span className="mb-1.5 block text-sm font-medium text-ink/80" id="heure-label">
                  {t('Créneau')}
                </span>
                {!f.date || !f.prestation ? (
                  <p className="m-0 rounded-2xl bg-mist px-4 py-3 text-sm text-ink/55">{t('Choisissez une formule et un jour : les créneaux sont calculés selon la durée du soin.')}</p>
                ) : (
                  <>
                    <p className="m-0 mb-3 text-sm text-ink/55">
                      {t('« {soin} » dure {duree} min. Le salon garde {marge} min entre deux animaux et ferme de 12h30 à 13h30.', { soin: t(f.prestation), duree, marge: MARGE_MIN })}
                    </p>
                    <FriseJour date={f.date} duree={duree} choix={f.heure} onChoisir={(h) => set('heure', h)} />
                    {creneaux.length === 0 ? (
                      <p className="m-0 mt-3 rounded-2xl bg-mist px-4 py-3 text-sm text-ink/55">{t('Plus de créneau ce jour-là pour ce soin. Essayez un autre jour.')}</p>
                    ) : (
                      <div className="mt-4 space-y-3" role="radiogroup" aria-labelledby="heure-label">
                        {[
                          ['Matin', matin],
                          ['Après-midi', apresMidi],
                        ].map(([titre, liste]) =>
                          (liste as string[]).length ? (
                            <div key={titre as string}>
                              <p className="m-0 mb-1.5 text-xs font-medium uppercase tracking-[0.08em] text-ink/45">{t(titre as string)}</p>
                              <div className="flex flex-wrap gap-2">
                                {(liste as string[]).map((h) => (
                                  <button
                                    key={h}
                                    type="button"
                                    role="radio"
                                    aria-checked={f.heure === h}
                                    onClick={() => set('heure', h)}
                                    className="key3d rounded-full px-3.5 py-2 text-sm tabular-nums"
                                  >
                                    {joli(h)} <span className="opacity-55">– {joli(heureFin(h, duree))}</span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          ) : null,
                        )}
                      </div>
                    )}
                  </>
                )}
                {err('heure')}
              </div>

              <div>
                <Label htmlFor="nom">Nom</Label>
                <input id="nom" className="field" autoComplete="name" maxLength={80} value={f.nom} onChange={(e) => set('nom', e.target.value)} {...aria('nom')} />
                {err('nom')}
              </div>
              <div>
                <Label htmlFor="telephone">Téléphone</Label>
                <input id="telephone" type="tel" className="field" autoComplete="tel" maxLength={20} value={f.telephone} onChange={(e) => set('telephone', e.target.value)} {...aria('telephone')} />
                {err('telephone')}
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="email" optionnel>
                  E-mail
                </Label>
                <input id="email" type="email" className="field" autoComplete="email" maxLength={120} value={f.email} onChange={(e) => set('email', e.target.value)} {...aria('email')} />
                {err('email')}
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="remarque" optionnel>
                  Un mot sur votre animal
                </Label>
                <textarea id="remarque" rows={3} className="field resize-none" maxLength={500} value={f.remarque} onChange={(e) => set('remarque', e.target.value)} placeholder={t('Caractère, allergies, nœuds…')} />
              </div>

              {/* Champ piège : invisible pour les humains, rempli par les robots */}
              <div aria-hidden="true" className="absolute -left-[9999px]">
                <label htmlFor="site">Ne pas remplir</label>
                <input id="site" tabIndex={-1} autoComplete="off" value={f.site} onChange={(e) => set('site', e.target.value)} />
              </div>

              <div className="sm:col-span-2">
                <label className="flex items-start gap-3 text-sm leading-snug text-ink/75">
                  <input
                    type="checkbox"
                    checked={f.consentement}
                    onChange={(e) => set('consentement', e.target.checked)}
                    className="mt-0.5 size-5 shrink-0 accent-[#3085D2]"
                    {...aria('consentement')}
                  />
                  <span>
                    {t('J’accepte que mes informations soient utilisées pour traiter ma demande de rendez-vous, comme expliqué dans la')}{' '}
                    <a href="#confidentialite" className="text-sky-4 underline">
                      {t('politique de confidentialité')}
                    </a>
                    .
                  </span>
                </label>
                {err('consentement')}
              </div>

              <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                <button type="submit" className="cta btn3d !h-[56px] !text-[17px]">
                  {t('Envoyer la demande')}
                </button>
                <p className="m-0 text-xs text-ink/45">{t('Maquette : la demande est gardée dans ce navigateur seulement.')}</p>
              </div>
            </form>
          )}
        </div>
        <Rgpd className="-mt-6 lg:hidden" />
      </Container>
    </section>
  )
}
