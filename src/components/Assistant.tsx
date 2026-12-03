import { useEffect, useRef, useState } from 'react'
import { nouvelleSession, recevoirPhoto, repondre, type Reply } from '../lib/assistant'
import { preparerPhoto } from '../lib/photo'
import { assistantNom, salon } from '../content'
import { t, useLang } from '../lib/i18n'

type Msg = { de: 'bot' | 'moi'; texte: string; quick?: string[]; link?: Reply['link']; id?: string; avis?: 'oui' | 'non'; image?: string }

const accueil = (): Msg => ({
  de: 'bot',
  texte: t('Bonjour, moi c’est {lou} ! Je réponds à vos questions sur {salon} et je peux noter votre rendez-vous.', { lou: assistantNom, salon: salon.nom }),
  quick: ['Prendre rendez-vous', 'Tarifs', 'Horaires', 'Vous prenez les chats ?'].map((q) => t(q)),
})

export default function Assistant() {
  const [ouvert, setOuvert] = useState(false)
  const lang = useLang()
  const [msgs, setMsgs] = useState<Msg[]>(() => [accueil()])
  // Nouvelle langue : Lou repart de zéro dans cette langue
  useEffect(() => {
    setMsgs([accueil()])
    session.current = nouvelleSession()
  }, [lang])
  const [saisie, setSaisie] = useState('')
  const [ecrit, setEcrit] = useState(false)
  const session = useRef(nouvelleSession())
  const fil = useRef<HTMLDivElement>(null)
  const champ = useRef<HTMLInputElement>(null)
  const fichier = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fil.current?.scrollTo({ top: fil.current.scrollHeight, behavior: 'smooth' })
  }, [msgs, ecrit])
  useEffect(() => {
    if (ouvert) champ.current?.focus()
  }, [ouvert])

  const envoyer = (texte: string) => {
    const t = texte.trim().slice(0, 300)
    if (!t || ecrit) return
    setSaisie('')
    setMsgs((m) => [...m.map((x) => ({ ...x, quick: undefined })), { de: 'moi', texte: t }])
    setEcrit(true)
    window.setTimeout(() => {
      const r = repondre(t, session.current)
      setMsgs((m) => [...m, { de: 'bot', texte: r.text, quick: r.quick, link: r.link, id: r.entryId }])
      setEcrit(false)
    }, 450)
  }

  const envoyerPhoto = async (f: File | undefined) => {
    if (!f || ecrit) return
    let url: string
    try {
      url = await preparerPhoto(f)
    } catch (e) {
      setMsgs((m) => [...m, { de: 'bot', texte: t(e instanceof Error ? e.message : 'Cette photo n’a pas pu être lue.') }])
      return
    }
    setMsgs((m) => [...m.map((x) => ({ ...x, quick: undefined })), { de: 'moi', texte: t('Photo de mon animal'), image: url }])
    setEcrit(true)
    window.setTimeout(() => {
      const r = recevoirPhoto(url, session.current)
      setMsgs((m) => [...m, { de: 'bot', texte: r.text, quick: r.quick, link: r.link, id: r.entryId }])
      setEcrit(false)
    }, 450)
  }

  // La barre du bas (téléphone) ouvre et ferme l'assistant
  useEffect(() => {
    const basculer = () => setOuvert((o) => !o)
    window.addEventListener('basculer-assistant', basculer)
    return () => window.removeEventListener('basculer-assistant', basculer)
  }, [])

  const noter = (i: number, avis: 'oui' | 'non') => setMsgs((m) => m.map((x, j) => (j === i ? { ...x, avis } : x)))

  return (
    <>
      <button
        type="button"
        onClick={() => setOuvert((o) => !o)}
        aria-expanded={ouvert}
        aria-controls="assistant"
        className="fixed bottom-5 right-5 z-[80] flex h-14 max-lg:hidden items-center gap-2 rounded-full bg-ink pl-4 pr-5 text-white shadow-[0_20px_40px_-15px_rgb(23_36_43/0.6)] transition-transform duration-200 ease-[var(--ease-soft)] hover:scale-[1.03]"
        style={{ cursor: 'pointer' }}
      >
        <span className="grid size-8 place-items-center rounded-full bg-lime text-lg" aria-hidden="true">🐾</span>
        <span className="text-[15px] font-medium tracking-[-0.02em]">{ouvert ? t('Fermer') : t('Demander à {lou}', { lou: assistantNom })}</span>
      </button>

      {ouvert && (
        <section
          id="assistant"
          aria-label={t('{lou}, assistante du salon', { lou: assistantNom })}
          className="fixed bottom-24 right-5 z-[80] max-lg:right-3 max-lg:bottom-[88px] flex h-[min(600px,calc(100svh-120px))] w-[min(390px,calc(100vw-40px))] flex-col overflow-hidden rounded-[28px] bg-cream text-ink shadow-[0_30px_80px_-20px_rgb(23_36_43/0.45)] ring-1 ring-ink/10"
          style={{ cursor: 'auto' }}
        >
          <header className="flex items-center gap-3 px-5 py-4 text-white" style={{ background: 'radial-gradient(ellipse 140% 160% at 50% 120%, #A3CAE6, #3085D2)' }}>
            <span className="grid size-10 place-items-center rounded-full bg-white/20 text-xl" aria-hidden="true">🐩</span>
            <div className="leading-tight">
              <p className="m-0 font-serif text-xl italic">{assistantNom}</p>
              <p className="m-0 text-xs text-white/80">{t('Assistante de {salon} · réponses automatiques, sans IA externe', { salon: salon.nom })}</p>
            </div>
          </header>

          <div ref={fil} data-lenis-prevent className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={m.de === 'moi' ? 'flex justify-end' : ''}>
                <div
                  className={`max-w-[85%] whitespace-pre-line rounded-[20px] px-4 py-2.5 text-[15px] leading-snug ${
                    m.de === 'moi' ? 'rounded-br-md bg-sky-4 text-white' : 'rounded-bl-md bg-white ring-1 ring-ink/5'
                  }`}
                >
                  {m.image && (
                    <img src={m.image} alt={t('Photo envoyée')} className="mb-2 block max-h-48 w-full rounded-[14px] object-cover" />
                  )}
                  {m.image ? <span className="text-sm text-white/85">{m.texte}</span> : m.texte}
                  {m.link && (
                    <a href={m.link.href} className="mt-2 block text-sm font-medium text-sky-4 underline" style={{ cursor: 'pointer' }}>
                      {m.link.label}
                    </a>
                  )}
                </div>
                {m.de === 'bot' && m.id && (
                  <div className="mt-1 flex items-center gap-1 pl-2 text-xs text-ink/45">
                    {m.avis ? (
                      <span>{t('Merci pour votre retour')}</span>
                    ) : (
                      <>
                        <span>{t('Utile ?')}</span>
                        <button type="button" onClick={() => noter(i, 'oui')} className="rounded-full px-1.5 hover:bg-ink/5" aria-label={t('Réponse utile')} style={{ cursor: 'pointer' }}>👍</button>
                        <button type="button" onClick={() => noter(i, 'non')} className="rounded-full px-1.5 hover:bg-ink/5" aria-label={t('Réponse pas utile')} style={{ cursor: 'pointer' }}>👎</button>
                      </>
                    )}
                  </div>
                )}
                {m.quick && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.quick.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => envoyer(q)}
                        className="rounded-full border border-sky-4/30 bg-white px-3 py-1.5 text-sm text-sky-4 transition-colors hover:bg-sky-4 hover:text-white"
                        style={{ cursor: 'pointer' }}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {ecrit && (
              <div className="inline-flex gap-1 rounded-[20px] bg-white px-4 py-3 ring-1 ring-ink/5" aria-label={t('Lou écrit')}>
                {[0, 1, 2].map((d) => (
                  <span key={d} className="size-1.5 animate-bounce rounded-full bg-ink/40" style={{ animationDelay: `${d * 120}ms` }} />
                ))}
              </div>
            )}
          </div>

          <form
            className="flex items-center gap-2 border-t border-ink/10 bg-white p-3"
            onSubmit={(e) => {
              e.preventDefault()
              envoyer(saisie)
            }}
          >
            <input
              ref={fichier}
              type="file"
              accept="image/*"
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              onChange={(e) => {
                envoyerPhoto(e.target.files?.[0])
                e.target.value = ''
              }}
            />
            <button
              type="button"
              onClick={() => fichier.current?.click()}
              className="grid size-10 shrink-0 place-items-center rounded-full bg-mist text-lg transition-colors hover:bg-sky-1"
              aria-label={t('Envoyer une photo de votre animal')}
              title={t('Envoyer une photo de votre animal')}
              style={{ cursor: 'pointer' }}
            >
              📷
            </button>
            <label htmlFor="assistant-saisie" className="sr-only">{t('Votre message')}</label>
            <input
              id="assistant-saisie"
              ref={champ}
              value={saisie}
              onChange={(e) => setSaisie(e.target.value)}
              maxLength={300}
              autoComplete="off"
              placeholder={t('Écrivez votre question…')}
              className="min-w-0 flex-1 rounded-full bg-mist px-4 py-2.5 text-[15px] outline-none focus:ring-2 focus:ring-sky-4/40"
            />
            <button type="submit" className="grid size-10 place-items-center rounded-full bg-lime text-ink" aria-label={t('Envoyer')} style={{ cursor: 'pointer' }}>
              ↑
            </button>
          </form>
        </section>
      )}
    </>
  )
}
