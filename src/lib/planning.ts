// Planning du salon. Dans la maquette, il est gardé dans le navigateur
// (localStorage). En production, il ira dans la base Supabase du salon.

import { services } from '../content'
import { getLang, locale } from './i18n'

export type Statut = 'demande' | 'confirmé' | 'annulé'

export type Reservation = {
  id: string
  creeLe: string // ISO
  date: string // AAAA-MM-JJ
  heure: string // HH:MM
  dureeMin: number
  prestation: string
  espece: string
  race?: string
  gabarit?: string
  nom: string
  telephone: string
  email?: string
  remarque?: string
  /** photo de l'animal (JPEG réduit, sans métadonnées) */
  photo?: string
  /** état du pelage déclaré par le client */
  pelage?: string
  /** fourchette de prix estimée */
  estimation?: string
  source: 'formulaire' | 'assistant'
  statut: Statut
}

const KEY = 'pv-planning-v1'
const listeners = new Set<() => void>()

// Plages d'ouverture par jour de la semaine (0 = dimanche), pause de midi comprise
export const OUVERTURE: Record<number, [string, string][] | null> = {
  0: null,
  1: null,
  2: [['09:00', '12:30'], ['13:30', '19:00']],
  3: [['09:00', '12:30'], ['13:30', '19:00']],
  4: [['09:00', '12:30'], ['13:30', '19:00']],
  5: [['09:00', '12:30'], ['13:30', '19:00']],
  6: [['09:00', '12:30'], ['13:30', '17:00']],
}
/** Les créneaux proposés démarrent toutes les demi-heures… */
const PAS_MIN = 30
/** Temps de nettoyage et d'accueil entre deux animaux */
export const MARGE_MIN = 15

// Durée de chaque soin : reprise telle quelle des cartes (« 45 min », « 1 h 30 »…)
export function enMinutes(duree: string) {
  const h = duree.match(/(\d+)\s*h(?:\s*(\d+))?/)
  if (h) return Number(h[1]) * 60 + Number(h[2] ?? 0)
  const m = duree.match(/(\d+)\s*min/)
  return m ? Number(m[1]) : 60
}
export const DUREES: Record<string, number> = Object.fromEntries(services.map((x) => [x.titre, enMinutes(x.duree)]))
export const dureeDe = (prestation: string) => DUREES[prestation] ?? 60

function lire(): Reservation[] {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Reservation[]) : []
  } catch {
    return memoire
  }
}
let memoire: Reservation[] = []
function ecrire(list: Reservation[]) {
  memoire = list
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    /* stockage indisponible : on garde en mémoire */
  }
  listeners.forEach((l) => l())
}

export function reservations() {
  return lire().sort((a, b) => (a.date + a.heure).localeCompare(b.date + b.heure))
}
export function abonner(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

export function ajouter(r: Omit<Reservation, 'id' | 'creeLe' | 'statut'>): Reservation {
  const res: Reservation = { ...r, id: crypto.randomUUID(), creeLe: new Date().toISOString(), statut: 'demande' }
  ecrire([...lire(), res])
  return res
}
export function changerStatut(id: string, statut: Statut) {
  ecrire(lire().map((r) => (r.id === id ? { ...r, statut } : r)))
}
export function supprimer(id: string) {
  ecrire(lire().filter((r) => r.id !== id))
}
// RGPD : suppression automatique des réservations passées depuis plus de N jours
export function purger(joursApres = 365) {
  const limite = new Date()
  limite.setDate(limite.getDate() - joursApres)
  const iso = toISO(limite)
  const avant = lire()
  const apres = avant.filter((r) => r.date >= iso)
  if (apres.length !== avant.length) ecrire(apres)
}

export const toISO = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const toMin = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5))
const toH = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

export const heureFin = (h: string, dureeMin: number) => toH(toMin(h) + dureeMin)
// 9h00 en français, 09:00 en anglais et en espagnol
export const joli = (h: string) => (getLang() === 'fr' ? h.replace(':', 'h') : h)

export function estOuvert(dateISO: string) {
  return OUVERTURE[new Date(dateISO + 'T12:00:00').getDay()] !== null
}
export function plages(dateISO: string) {
  return OUVERTURE[new Date(dateISO + 'T12:00:00').getDay()] ?? []
}

/** Rendez-vous déjà posés ce jour-là (pour la frise de la journée) */
export function occupation(dateISO: string) {
  return lire()
    .filter((r) => r.date === dateISO && r.statut !== 'annulé')
    .map((r) => ({ debut: r.heure, fin: heureFin(r.heure, r.dureeMin) }))
}

// Créneaux libres d'un jour pour un soin d'une durée donnée.
// Un seul animal à la fois : le soin doit tenir entier dans une plage d'ouverture
// (pas à cheval sur la pause de midi), avec une marge avant et après chaque rendez-vous.
export function creneauxLibres(dateISO: string, dureeMin: number, maintenant = new Date()): string[] {
  const pris = lire()
    .filter((r) => r.date === dateISO && r.statut !== 'annulé')
    .map((r) => [toMin(r.heure) - MARGE_MIN, toMin(r.heure) + r.dureeMin + MARGE_MIN] as const)
  const estAujourdhui = dateISO === toISO(maintenant)
  const minMaintenant = maintenant.getHours() * 60 + maintenant.getMinutes() + 60
  const out = new Set<string>()
  for (const [o, f] of plages(dateISO)) {
    const debut = toMin(o)
    const fin = toMin(f)
    // …et aussi juste après chaque rendez-vous, pour remplir la journée sans trous
    const departs = new Set<number>()
    for (let m = debut; m < fin; m += PAS_MIN) departs.add(m)
    pris.forEach(([, b]) => b > debut && b < fin && departs.add(b))
    for (const m of [...departs].sort((a, b) => a - b)) {
      if (m + dureeMin > fin) continue
      if (estAujourdhui && m < minMaintenant) continue
      if (pris.every(([a, b]) => m + dureeMin <= a || m >= b)) out.add(toH(m))
    }
  }
  return [...out].sort()
}

export function prochainsJoursOuverts(n: number, depuis = new Date()): string[] {
  const out: string[] = []
  const d = new Date(depuis)
  while (out.length < n) {
    const iso = toISO(d)
    if (estOuvert(iso)) out.push(iso)
    d.setDate(d.getDate() + 1)
  }
  return out
}

export function dateLongue(iso: string) {
  return new Date(iso + 'T12:00:00').toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' })
}
