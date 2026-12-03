import { useEffect, useMemo, useState } from 'react'
import Logo from '../components/Logo'
import {
  DUREES,
  heureFin,
  abonner,
  ajouter,
  changerStatut,
  creneauxLibres,
  dateLongue,
  prochainsJoursOuverts,
  purger,
  reservations,
  supprimer,
  toISO,
  type Reservation,
  type Statut,
} from '../lib/planning'

const couleurs: Record<Statut, string> = {
  demande: 'bg-lime/50 text-ink',
  confirmé: 'bg-sky-4 text-white',
  annulé: 'bg-ink/10 text-ink/50 line-through',
}

function ajouterExemples() {
  const jours = prochainsJoursOuverts(3)
  const ex: [string, string, string, string][] = [
    ['Bain & séchage', 'Chien', 'Exemple Martin', jours[0]],
    ['Toilettage complet', 'Chien', 'Exemple Bernard', jours[0]],
    ['Spécial chats', 'Chat', 'Exemple Petit', jours[1]],
    ['Démêlage', 'Chien', 'Exemple Robert', jours[2]],
  ]
  for (const [prestation, espece, nom, date] of ex) {
    const h = creneauxLibres(date, DUREES[prestation])[1]
    if (h) ajouter({ date, heure: h, dureeMin: DUREES[prestation], prestation, espece, nom, telephone: '06 00 00 00 00', source: 'formulaire' })
  }
}

export default function Planning() {
  const [liste, setListe] = useState<Reservation[]>(() => reservations())
  const [filtre, setFiltre] = useState<'tout' | Statut>('tout')
  const [zoom, setZoom] = useState<string | null>(null)
  useEffect(() => {
    purger()
    setListe(reservations())
    return abonner(() => setListe(reservations()))
  }, [])

  const aujourdHui = toISO(new Date())
  const parJour = useMemo(() => {
    const m = new Map<string, Reservation[]>()
    liste
      .filter((r) => r.date >= aujourdHui && (filtre === 'tout' || r.statut === filtre))
      .forEach((r) => m.set(r.date, [...(m.get(r.date) ?? []), r]))
    return [...m.entries()]
  }, [liste, filtre, aujourdHui])
  const nbDemandes = liste.filter((r) => r.statut === 'demande' && r.date >= aujourdHui).length

  return (
    <div className="min-h-svh bg-mist">
      <header className="px-5 py-6 lg:px-8" style={{ background: 'radial-gradient(ellipse 100% 180% at 50% 140%, #A3CAE6, #3085D2)' }}>
        <div className="mx-auto flex max-w-[1100px] items-center justify-between">
          <a href="#accueil" className="no-underline" aria-label="Retour à l’accueil">
            <Logo />
          </a>
          <a href="#accueil" className="glass px-5 py-2.5 text-sm text-white no-underline">← Retour au site</a>
        </div>
        <div className="mx-auto mt-14 mb-4 flex max-w-[1100px] flex-col gap-4 text-white sm:flex-row sm:items-end sm:justify-between">
          <h1 className="m-0 font-serif text-[clamp(44px,6vw,80px)] italic font-normal leading-none tracking-[-0.04em]">Planning du salon</h1>
          <p className="m-0 text-lg">
            <span className="text-4xl tracking-[-0.05em]">{nbDemandes}</span> demande{nbDemandes > 1 ? 's' : ''} à confirmer
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-[1100px] px-5 py-10 lg:px-8">
        <p className="m-0 rounded-2xl bg-white px-4 py-3 text-sm text-ink/70 ring-1 ring-ink/5">
          Espace réservé au salon. Dans la maquette il est ouvert et les données restent dans ce navigateur. En ligne, il sera protégé par un identifiant et
          les réservations iront dans la base de données du salon. Les rendez-vous passés depuis plus de 12 mois sont supprimés automatiquement.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-2">
          {(['tout', 'demande', 'confirmé', 'annulé'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFiltre(f)}
              className={`rounded-full px-4 py-2 text-sm capitalize ${filtre === f ? 'bg-ink text-white' : 'bg-white text-ink/70 ring-1 ring-ink/10'}`}
            >
              {f === 'tout' ? 'Tout' : f === 'demande' ? 'Demandes' : f === 'confirmé' ? 'Confirmés' : 'Annulés'}
            </button>
          ))}
          <button type="button" onClick={ajouterExemples} className="ml-auto rounded-full bg-white px-4 py-2 text-sm text-sky-4 ring-1 ring-sky-4/30">
            + Ajouter des exemples
          </button>
        </div>

        {parJour.length === 0 ? (
          <div className="mt-8 rounded-[28px] bg-white px-6 py-16 text-center text-ink/55">
            Aucun rendez-vous à venir. Faites une demande avec le formulaire ou l’assistant, elle apparaîtra ici.
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            {parJour.map(([jour, rs]) => (
              <section key={jour} className="rounded-[28px] bg-white p-5 sm:p-7">
                <h2 className="m-0 font-serif text-3xl italic font-normal first-letter:uppercase">{dateLongue(jour)}</h2>
                <ul className="mt-4 list-none space-y-2 p-0">
                  {rs.map((r) => (
                    <li key={r.id} className="flex flex-col gap-3 rounded-2xl border border-ink/10 p-4 sm:flex-row sm:items-center">
                      <div className="w-24 shrink-0">
                        <p className="m-0 text-2xl tracking-[-0.04em]">{r.heure.replace(':', 'h')}</p>
                        <p className="m-0 text-xs text-ink/45">→ {heureFin(r.heure, r.dureeMin).replace(':', 'h')} · {r.dureeMin} min</p>
                      </div>
                      {r.photo && (
                        <button type="button" onClick={() => setZoom(r.photo!)} className="size-16 shrink-0 overflow-hidden rounded-xl ring-1 ring-ink/10" aria-label={`Agrandir la photo de l’animal de ${r.nom}`}>
                          <img src={r.photo} alt="" className="size-full object-cover" />
                        </button>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="m-0 font-medium">
                          {r.prestation} · {r.espece}
                          {r.race ? ` (${r.race})` : ''}
                          {r.gabarit ? ` · ${r.gabarit}` : ''}
                        </p>
                        <p className="m-0 text-sm text-ink/60">
                          {r.nom} · <a href={`tel:${r.telephone.replace(/\s/g, '')}`} className="text-sky-4">{r.telephone}</a>
                          {r.email ? ` · ${r.email}` : ''}
                        </p>
                        {(r.pelage || r.estimation) && (
                          <p className="m-0 mt-1 flex flex-wrap gap-1.5 text-xs">
                            {r.pelage && <span className="rounded-full bg-mist px-2.5 py-1 text-ink/70">Pelage : {r.pelage}</span>}
                            {r.estimation && <span className="rounded-full bg-lime/40 px-2.5 py-1 text-ink">Estimation : {r.estimation}</span>}
                          </p>
                        )}
                        {r.remarque && <p className="m-0 mt-1 text-sm italic text-ink/55">« {r.remarque} »</p>}
                      </div>
                      <span className="shrink-0 text-xs text-ink/40">via {r.source}</span>
                      <span className={`shrink-0 self-start rounded-full px-3 py-1 text-xs font-medium ${couleurs[r.statut]}`}>{r.statut}</span>
                      <div className="flex shrink-0 gap-1.5">
                        {r.statut !== 'confirmé' && (
                          <button type="button" onClick={() => changerStatut(r.id, 'confirmé')} className="rounded-full bg-sky-4 px-3 py-1.5 text-xs text-white">
                            Confirmer
                          </button>
                        )}
                        {r.statut !== 'annulé' && (
                          <button type="button" onClick={() => changerStatut(r.id, 'annulé')} className="rounded-full bg-ink/5 px-3 py-1.5 text-xs">
                            Annuler
                          </button>
                        )}
                        <button type="button" onClick={() => supprimer(r.id)} className="rounded-full px-3 py-1.5 text-xs text-[#c2410c] hover:bg-[#c2410c]/10" aria-label={`Supprimer le rendez-vous de ${r.nom}`}>
                          Supprimer
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </main>

      {zoom && (
        <div role="dialog" aria-modal="true" aria-label="Photo de l’animal" onClick={() => setZoom(null)} className="fixed inset-0 z-[90] grid place-items-center bg-ink/70 p-5">
          <img src={zoom} alt="Photo de l’animal envoyée par le client" className="max-h-[85svh] max-w-full rounded-[20px] shadow-2xl" />
          <button type="button" onClick={() => setZoom(null)} className="absolute right-5 top-5 rounded-full bg-white px-4 py-2 text-sm">Fermer</button>
        </div>
      )}
    </div>
  )
}
