import { LANGUES, setLang, t, useLang } from '../lib/i18n'

/** Sélecteur de langue FR / ES / EN */
export default function Langues({ className = '', sombre = false, tabIndex }: { className?: string; sombre?: boolean; tabIndex?: number }) {
  const actuelle = useLang()
  return (
    <div role="group" aria-label={t('Langue du site')} className={`langues ${sombre ? 'langues-sombre' : ''} ${className}`}>
      {LANGUES.map((l) => (
        <button
          key={l.id}
          type="button"
          lang={l.id}
          tabIndex={tabIndex}
          aria-pressed={actuelle === l.id}
          aria-label={l.nom}
          title={l.nom}
          onClick={() => setLang(l.id)}
        >
          {l.court}
        </button>
      ))}
    </div>
  )
}
