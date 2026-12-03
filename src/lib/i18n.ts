// Traductions du site : le texte français sert de clé.
// t('Prendre rendez-vous') renvoie la version de la langue choisie.
// Un texte absent des dictionnaires reste en français.
import { useEffect, useReducer } from 'react'
import { en } from '../i18n/en'
import { es } from '../i18n/es'

export type Lang = 'fr' | 'en' | 'es'
export const LANGUES: { id: Lang; court: string; nom: string }[] = [
  { id: 'fr', court: 'FR', nom: 'Français' },
  { id: 'es', court: 'ES', nom: 'Español' },
  { id: 'en', court: 'EN', nom: 'English' },
]
const DICT: Record<Exclude<Lang, 'fr'>, Record<string, string>> = { en, es }
const LOCALES: Record<Lang, string> = { fr: 'fr-FR', en: 'en-GB', es: 'es-ES' }

function depart(): Lang {
  try {
    const l = localStorage.getItem('langue')
    if (l === 'fr' || l === 'en' || l === 'es') return l
  } catch {
    /* stockage indisponible */
  }
  const nav = (typeof navigator !== 'undefined' ? navigator.language : 'fr').slice(0, 2)
  return nav === 'en' || nav === 'es' ? nav : 'fr'
}

let langue: Lang = depart()
const abonnes = new Set<() => void>()
if (typeof document !== 'undefined') document.documentElement.lang = langue

export const getLang = () => langue
export const locale = () => LOCALES[langue]

export function setLang(l: Lang) {
  if (l === langue) return
  langue = l
  try {
    localStorage.setItem('langue', l)
  } catch {
    /* rien */
  }
  if (typeof document !== 'undefined') document.documentElement.lang = l
  abonnes.forEach((f) => f())
}

/** Re-rend le composant quand la langue change */
export function useLang() {
  const [, maj] = useReducer((x: number) => x + 1, 0)
  useEffect(() => {
    abonnes.add(maj)
    return () => void abonnes.delete(maj)
  }, [])
  return langue
}

/** Traduit un texte français ; {cle} est remplacé par vars.cle */
export function t(fr: string, vars?: Record<string, string | number>): string {
  let s = langue === 'fr' ? fr : (DICT[langue][fr] ?? fr)
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v))
  return s
}

/** Ramène un bouton de réponse traduit à son texte français (Lou raisonne en français) */
export function versFrancais(texte: string): string {
  if (langue === 'fr') return texte
  const d = DICT[langue]
  const bas = texte.trim().toLowerCase()
  for (const [fr, tr] of Object.entries(d)) if (tr.toLowerCase() === bas) return fr
  return texte
}
