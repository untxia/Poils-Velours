// Jeu de phrases attendues -> entrée attendue. Lancer : npm test
import { chercher, repondre, nouvelleSession, recevoirPhoto } from '../src/lib/assistant'
import { reservations } from '../src/lib/planning'
import { setLang } from '../src/lib/i18n'
setLang('fr')

const cas: [string, string][] = [
  ['Vous êtes ouverts le samedi ?', 'horaires'],
  ['c quoi vos horaires', 'horaires'],
  ['Combien coûte un toilettage ?', 'tarifs'],
  ['quel est le prix pour une coupe', 'tarifs'],
  ['vous etes ou exactement', 'adresse'],
  ['Est-ce que vous faites les chats ?', 'chats'],
  ['mon chien a peur, il sera en cage ?', 'cage'],
  ['à partir de quel âge pour un chiot', 'chiot'],
  ['vous utilisez quel shampoing', 'produits'],
  ['je peux payer par carte ?', 'paiement'],
  ['je dois annuler mon rdv de demain', 'annulation'],
  ['votre numéro de téléphone svp', 'contact'],
  ['ça dure combien de temps', 'duree'],
  ['que faites-vous de mes données', 'donnees'],
  ['horaies douverture', 'horaires'], // fautes de frappe
]
let ok = 0
for (const [q, attendu] of cas) {
  const r = chercher(q)[0]
  const bon = r?.id === attendu && r.score >= 0.55
  if (bon) ok++
  else console.log(`✗ « ${q} » → ${r?.id ?? 'rien'} (${r?.score.toFixed(2) ?? '-'}), attendu ${attendu}`)
}
console.log(`Correspondances : ${ok}/${cas.length}`)

// Parcours de réservation complet
const s = nouvelleSession()
const lundi = new Date('2026-12-01T08:00:00') // un mardi
const etapes = ['je voudrais prendre rendez-vous', 'chien', 'Bain & séchage', 'Petit chien', 'Quelques nœuds', 'Plus de 6 mois']
let rEst = { text: '' } as ReturnType<typeof repondre>
for (const e of etapes) rEst = repondre(e, s, lundi)
const okEst = s.etape === 'photo' && /€/.test(rEst.text)
console.log(okEst ? `Estimation : OK (${rEst.text.split('\n')[0]})` : `✗ estimation → ${rEst.text}`)
const rPhoto = recevoirPhoto('data:image/jpeg;base64,AAAA', s)
const okPhoto = s.etape === 'jour' && s.rdv.photo?.startsWith('data:image') && /photo bien reçue/.test(rPhoto.text)
console.log(okPhoto ? 'Photo dans la conversation : OK' : `✗ photo → ${rPhoto.text}`)
const jour = repondre('', { ...s }, lundi) // relance pour récupérer les jours
void jour
const r1 = repondre('mardi', s, lundi)
const heure = r1.quick?.[0] ?? ''
repondre(heure, s, lundi)
repondre('Marie Dupont', s, lundi)
repondre('06 12 34 56 78', s, lundi)
const fin = repondre('Oui, envoyer', s, lundi)
const reussi = fin.text.startsWith('C’est envoyé')
console.log(`Parcours de réservation : ${reussi ? 'OK' : 'ÉCHEC → ' + fin.text}`)
const resa = reservations().at(-1)
const okResa = !!resa?.photo && !!resa?.pelage && !!resa?.estimation
console.log(okResa ? `Photo, pelage et estimation au planning : OK (${resa!.pelage} · ${resa!.estimation})` : `✗ planning → ${JSON.stringify({ ...resa, photo: !!resa?.photo })}`)
if (ok < cas.length || !reussi || !okEst || !okPhoto || !okResa) process.exit(1)

// Questions sur un soin : la réponse doit reprendre la fiche du soin
const soins: [string, string[]][] = [
  ['quel toilettage on peut faire à un chat', ['Spécial chats', 'sous-poil', 'Griffes & oreilles : 12 €']],
  ['Vous prenez les chats ?', ['Spécial chats', 'Créneau réservé']],
  ['c’est quoi le toilettage complet', ['Ce qu’on fait', 'Coupe des griffes', '1 h 30']],
  ['combien pour une tonte', ['Coupe & tonte', '75 €']],
  ['combien de temps dure le démêlage', ['30 min']],
  ['vous coupez les griffes ?', ['Griffes & oreilles', 'limage']],
  ['prix démêlage pour un chat', ['Chat : 15 €']],
  ['vous faites la tonte des chats ?', ['pas proposé aux chats']],
]
let okSoins = 0
for (const [q, attendus] of soins) {
  const t = repondre(q, nouvelleSession()).text
  const manque = attendus.filter((a) => !t.includes(a))
  if (manque.length) console.log(`✗ « ${q} » : manque ${manque.join(', ')}\n${t}\n`)
  else okSoins++
}
console.log(`Questions sur les soins : ${okSoins}/${soins.length}`)

// Réserver depuis une fiche : le soin est gardé
const s2 = nouvelleSession()
const a = repondre('Réserver : Démêlage', s2)
repondre('chien', s2)
repondre('Grand chien', s2)
repondre('Pas de nœuds', s2)
repondre('Moins de 2 mois', s2)
const b = repondre('Continuer sans photo', s2)
console.log(s2.rdv.prestation === 'Démêlage' && s2.etape === 'jour' ? 'Réservation depuis une fiche : OK' : `✗ fiche → ${a.text} / ${b.text} / ${JSON.stringify(s2)}`)

// Créneaux calés sur la durée des cartes
import { DUREES, creneauxLibres, ajouter as poser } from '../src/lib/planning'
const mardi = '2026-12-08'
const avant = new Date('2026-12-01T08:00:00')
const c90 = creneauxLibres(mardi, DUREES['Toilettage complet'], avant)
const okDurees = DUREES['Toilettage complet'] === 90 && DUREES['Bain & séchage'] === 45 && DUREES['Griffes & oreilles'] === 15
const okMidi = !c90.some((h) => h > '11:00' && h < '13:30') && c90.includes('11:00') && c90.at(-1) === '17:30'
poser({ date: mardi, heure: '10:00', dureeMin: 60, prestation: 'Coupe & tonte', espece: 'Chien', nom: 'Test', telephone: '0600000000', source: 'formulaire' })
const c45 = creneauxLibres(mardi, 45, avant)
const okMarge = c45.includes('09:00') && !c45.includes('09:30') && !c45.includes('10:30') && c45.includes('11:15')
console.log(okDurees && okMidi && okMarge ? 'Créneaux selon la durée : OK' : `✗ créneaux : durées ${okDurees}, midi ${okMidi} ${c90.join(' ')}, marge ${okMarge} ${c45.join(' ')}`)
