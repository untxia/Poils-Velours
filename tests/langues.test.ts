// Lou en anglais et en espagnol : questions courantes + réservation complète
import { setLang, t } from '../src/lib/i18n'
import { chercher, nouvelleSession, repondre } from '../src/lib/assistant'
import { reservations } from '../src/lib/planning'

let echecs = 0
const ok = (cond: boolean, nom: string, detail = '') => { if (!cond) { echecs++; console.log(`✗ ${nom} ${detail}`) } }
const mardi = new Date('2026-12-01T08:00:00')

const cas: Record<'en' | 'es', [string, string][]> = {
  en: [['What are your opening hours?', 'horaires'], ['How much does it cost?', 'tarifs'], ['Where are you located?', 'adresse'], ['Can I pay by card?', 'paiement'], ['My dog is anxious', 'cage'], ['I need to cancel', 'annulation'], ['How long does it take?', 'duree'], ['puppy first groom', 'chiot']],
  es: [['¿Cuál es vuestro horario?', 'horaires'], ['¿Cuánto cuesta?', 'tarifs'], ['¿Cuál es la dirección?', 'adresse'], ['¿Puedo pagar con tarjeta?', 'paiement'], ['Mi perro tiene miedo', 'cage'], ['Quiero cancelar la cita', 'annulation'], ['¿Cuánto tiempo dura?', 'duree'], ['primera vez de mi cachorro', 'chiot']],
}

for (const lang of ['en', 'es'] as const) {
  setLang(lang)
  let bons = 0
  for (const [q, id] of cas[lang]) {
    const r = repondre(q, nouvelleSession(), mardi)
    if (r.entryId === id) bons++
    else console.log(`  ${lang} « ${q} » → ${r.entryId ?? JSON.stringify(chercher(q).slice(0, 2))} (attendu ${id}) : ${r.text.slice(0, 60)}`)
  }
  ok(bons >= cas[lang].length - 1, `${lang} questions`, `${bons}/${cas[lang].length}`)
  console.log(`${lang} : questions ${bons}/${cas[lang].length}`)

  // Question sur les chats : réponse traduite à partir des fiches
  const chats = repondre(lang === 'en' ? 'What grooming can you do for a cat?' : '¿Qué peluquería hacéis a un gato?', nouvelleSession(), mardi)
  ok(chats.text.includes(t('Spécial chats')) && !/[àé]\b|Pour les chats/.test(chats.text.split('\n')[0]), `${lang} chats`, chats.text.slice(0, 80))

  // Réservation complète en cliquant les boutons traduits
  const s = nouvelleSession()
  let r = repondre(t('Prendre rendez-vous'), s, mardi)
  const clic = (i = 0) => (r = repondre(r.quick![i], s, mardi))
  clic(0) // chien
  ok(s.rdv.espece === 'Chien', `${lang} espèce`, r.text)
  r = repondre(r.quick!.find((q) => q === t('Bain & séchage'))!, s, mardi)
  ok(s.rdv.prestation === 'Bain & séchage', `${lang} prestation`, r.text)
  clic(1) // chien moyen
  ok(s.rdv.gabarit === 'Moyen', `${lang} taille`, r.text)
  clic(2) // très emmêlé
  ok(s.rdv.noeuds === 'beaucoup', `${lang} nœuds`, r.text)
  clic(0) // moins de 2 mois
  ok(s.rdv.dernier === 'recent' && s.etape === 'photo' && r.text.includes('€'), `${lang} estimation`, r.text)
  console.log(`${lang} : ${r.text.split('\n')[0]}`)
  clic(0) // continuer sans photo
  ok(s.etape === 'jour', `${lang} photo`, r.text)
  const jour = r.quick!.find((q) => { const rr = repondre(q, { ...s, rdv: { ...s.rdv } }, mardi); return /\d\d?[h:]\d\d/.test(rr.text) })!
  r = repondre(jour, s, mardi)
  ok(s.etape === 'heure', `${lang} jour`, `${jour} → ${r.text}`)
  clic(0)
  ok(s.etape === 'nom', `${lang} heure`, r.text)
  repondre('Alex Martin', s, mardi)
  r = repondre('06 12 34 56 78', s, mardi)
  ok(r.text.startsWith(lang === 'en' ? 'Summary' : 'Resumen'), `${lang} récap`, r.text)
  console.log(`${lang} : ${r.text.split('\n')[0]}`)
  r = repondre(r.quick![0], s, mardi)
  ok(s.etape === null && reservations().some((x) => x.nom === 'Alex Martin' && x.prestation === 'Bain & séchage'), `${lang} envoi`, r.text)
  console.log(`${lang} : ${r.text}`)
}
console.log(echecs ? `${echecs} échec(s)` : 'Lou en anglais et en espagnol : OK')
if (echecs) process.exit(1)
