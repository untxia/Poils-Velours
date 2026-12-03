import { reseaux, salon, type Reseau } from '../content'
import { t } from '../lib/i18n'

// Pictos simplifiés, dessinés en traits (aucun fichier externe)
function Icone({ id }: { id: Reseau['id'] }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (id) {
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" {...p} />
          <circle cx="12" cy="12" r="4" {...p} />
          <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
        </svg>
      )
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M14.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H8.9v3h2.6V21" {...p} />
        </svg>
      )
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M14 3.5v11.2a3.8 3.8 0 1 1-3.8-3.8M14 3.5c.4 2.6 2.2 4.4 5 4.6" {...p} />
        </svg>
      )
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2.5" y="5.5" width="19" height="13" rx="4" {...p} />
          <path d="M10.2 9.3v5.4l4.6-2.7z" fill="currentColor" />
        </svg>
      )
  }
}

/** Liens vers les réseaux du salon. taille : 'hero' (gros, bien visible) ou 'mini' */
export default function Reseaux({ taille = 'hero', className = '', tabIndex }: { taille?: 'hero' | 'mini'; className?: string; tabIndex?: number }) {
  return (
    <ul className={`reseaux reseaux-${taille} ${className}`} aria-label={t('{nom} sur les réseaux sociaux', { nom: salon.nom })}>
      {reseaux.map((r) => (
        <li key={r.id}>
          <a
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={tabIndex}
            className={`reseau reseau-${r.id}`}
            aria-label={t('{nom} (nouvel onglet)', { nom: r.nom })}
            title={r.nom}
          >
            <Icone id={r.id} />
          </a>
        </li>
      ))}
    </ul>
  )
}
