// Estimation du prix selon l'état du pelage, sans IA : quelques questions simples.
// Les suppléments sont des exemples à régler avec le salon.
import { prixPour } from '../content'
import { t } from './i18n'

export type Noeuds = 'aucun' | 'quelques' | 'beaucoup'
export type Dernier = 'recent' | 'moyen' | 'longtemps'

export const NOEUDS: { id: Noeuds; label: string; plus: [number, number] }[] = [
  { id: 'aucun', label: 'Pas de nœuds', plus: [0, 0] },
  { id: 'quelques', label: 'Quelques nœuds', plus: [15, 15] },
  { id: 'beaucoup', label: 'Très emmêlé', plus: [30, 45] },
]
export const DERNIER: { id: Dernier; label: string; plus: [number, number] }[] = [
  { id: 'recent', label: 'Moins de 2 mois', plus: [0, 0] },
  { id: 'moyen', label: '2 à 6 mois', plus: [0, 10] },
  { id: 'longtemps', label: 'Plus de 6 mois', plus: [10, 20] },
]

export function estimer(formule: string, espece: string, gabarit: string, noeuds?: Noeuds, dernier?: Dernier) {
  const base = prixPour(formule, espece, gabarit)
  if (base === null) return null
  const n = NOEUDS.find((x) => x.id === noeuds)?.plus ?? [0, 0]
  const d = DERNIER.find((x) => x.id === dernier)?.plus ?? [0, 0]
  // le démêlage seul ne prend pas de supplément « nœuds » : c'est déjà le soin
  const nn = formule === 'Démêlage' ? [0, 0] : n
  return { min: base + nn[0] + d[0], max: base + nn[1] + d[1] }
}
export const texteEstimation = (e: { min: number; max: number }) => (e.min === e.max ? `${e.min} €` : `${e.min} à ${e.max} €`)
export const textePelage = (noeuds?: Noeuds, dernier?: Dernier) =>
  [NOEUDS.find((x) => x.id === noeuds)?.label, dernier ? `dernier toilettage : ${DERNIER.find((x) => x.id === dernier)?.label.toLowerCase()}` : undefined].filter(Boolean).join(' · ')

// Version affichée, dans la langue du visiteur (le planning du salon garde le français)
export const afficheEstimation = (e: { min: number; max: number }) =>
  e.min === e.max ? `${e.min} €` : t('{min} à {max} €', { min: e.min, max: e.max })
