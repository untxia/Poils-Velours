// Assistant du salon, 100 % intégré : aucune API, aucun modèle de langage.
// Il retrouve la meilleure réponse connue (mots-clés + synonymes + tolérance
// aux fautes) et guide la prise de rendez-vous étape par étape.

import { assistantNom, gabarits, salon, services, tarifs, type Service } from '../content'
import { DERNIER, NOEUDS, afficheEstimation, estimer, texteEstimation, textePelage, type Dernier, type Noeuds } from './estimation'
import { t, t as tr, versFrancais } from './i18n'
import { DUREES, ajouter, creneauxLibres, dateLongue, heureFin, joli, prochainsJoursOuverts } from './planning'

export type Reply = { text: string; quick?: string[]; entryId?: string; score?: number; link?: { label: string; href: string } }

type Entry = { id: string; questions: string[]; answer: () => string; quick?: string[]; link?: Reply['link'] }

// ---------- Base de connaissances (exemples à remplacer par les vraies questions des clients) ----------
const liste = () => services.map((s) => `• ${t(s.titre)} : ${t(s.prix)} (${t(s.duree)})`).join('\n')
export const KB: Entry[] = [
  { id: 'horaires', questions: ['quels sont vos horaires', 'vous etes ouvert quand', 'heure ouverture fermeture', 'ouvert le samedi', 'ouvert le lundi', 'ouvert dimanche'], answer: () => `${t('Le salon est ouvert :')}\n${salon.horaires.map((h) => `• ${t(h.jours)} : ${t(h.heures)}`).join('\n')}`, quick: ['Prendre rendez-vous', 'Où êtes-vous ?'] },
  { id: 'adresse', questions: ['ou etes vous', 'adresse du salon', 'comment venir', 'ou se trouve le salon', 'parking'], answer: () => t('Nous sommes au {adresse}.', { adresse: salon.adresse }), quick: ['Horaires', 'Prendre rendez-vous'] },
  { id: 'tarifs', questions: ['combien ca coute', 'quels sont vos tarifs', 'prix toilettage', 'c est combien', 'tarif bain', 'prix coupe'], answer: () => `${t('Nos tarifs de départ :')}\n${liste()}\n${t('Le prix dépend de la taille de l’animal : tout est détaillé dans la grille.')}`, quick: ['Prendre rendez-vous', 'Combien de temps ça dure ?'], link: { label: 'Voir la grille de tarifs', href: '#tarifs' } },
  { id: 'prestations', questions: ['quelles prestations proposez vous', 'que faites vous', 'services', 'toilettage complet c est quoi', 'faites vous la tonte'], answer: () => `${t('Voici ce qu’on propose :')}\n${liste()}`, quick: ['Prendre rendez-vous', 'Vous prenez les chats ?'] },
  { id: 'duree', questions: ['combien de temps dure un toilettage', 'duree du rendez vous', 'ca prend combien de temps', 'quand je peux le recuperer'], answer: () => t('Compter de 15 min (griffes) à 1 h 30 (toilettage complet). On vous prévient par SMS dès qu’il est prêt.'), quick: ['Tarifs', 'Prendre rendez-vous'] },
  { id: 'chats', questions: ['vous prenez les chats', 'toilettage chat', 'mon chat a des noeuds', 'nac lapin', 'autres animaux'], answer: () => t('Oui ! On a un créneau « Spécial chats », au calme, sans chien au salon. Pour les lapins et autres NAC, appelez-nous au {tel}.', { tel: salon.telephone }), quick: ['Prendre rendez-vous', 'Tarifs'] },
  { id: 'cage', questions: ['est ce que vous mettez les chiens en cage', 'il va attendre en cage', 'mon chien est stresse', 'chien anxieux peureux', 'chien agressif mord'], answer: () => t('Pas de cage chez nous : un seul animal à la fois, des pauses, et un coin calme pour patienter. Prévenez-nous s’il est anxieux, on adapte le rythme.'), quick: ['Prendre rendez-vous'] },
  { id: 'chiot', questions: ['premier toilettage chiot', 'a partir de quel age', 'mon chiot', 'chiot vaccins'], answer: () => t('On accueille les chiots dès que leurs vaccins sont à jour, souvent vers 3-4 mois. La première séance est courte et douce pour l’habituer.'), quick: ['Prendre rendez-vous'] },
  { id: 'produits', questions: ['quels produits utilisez vous', 'shampoing bio', 'peau sensible allergie', 'produits naturels'], answer: () => t('Des shampoings doux, sans parabène, adaptés aux peaux sensibles. Signalez-nous toute allergie à la réservation.') },
  { id: 'paiement', questions: ['moyens de paiement', 'carte bancaire', 'payer en especes', 'cheque'], answer: () => t('Carte bancaire, espèces et chèques acceptés, au salon après le soin.') },
  { id: 'annulation', questions: ['annuler un rendez vous', 'deplacer mon rendez vous', 'je ne peux pas venir', 'retard'], answer: () => t('Pour annuler ou déplacer, appelez-nous au {tel}, si possible 24 h avant. Merci !', { tel: salon.telephone }) },
  { id: 'contact', questions: ['numero de telephone', 'vous appeler', 'email contact', 'parler a quelqu un', 'parler a un humain'], answer: () => t('Vous pouvez nous joindre au {tel} ou par e-mail à {email}.', { tel: salon.telephone, email: salon.email }), link: { label: 'Formulaire de contact', href: '#rendez-vous' } },
  { id: 'donnees', questions: ['que faites vous de mes donnees', 'rgpd', 'supprimer mes donnees', 'confidentialite'], answer: () => t('Vos infos servent uniquement à gérer votre rendez-vous et sont supprimées {duree}. Pour les faire effacer, écrivez à {email}.', { duree: t(salon.dureeConservation), email: salon.email }), link: { label: 'Politique de confidentialité', href: '#confidentialite' } },
]

// ---------- Normalisation ----------
const MOTS_VIDES = new Set(('le la les un une des de du d l et ou a au aux en dans pour par sur avec est ce ca c je j tu il elle on nous vous ils mon ma mes ton ta tes son sa ses votre vos notre nos que qui quoi quel quelle quels quelles qu y ne pas plus me te se s t n m bonjour salut svp merci stp etes suis faites fait faire font peux peut puis' +
  ' the an and or of to in on at for with is are do does did can could you your my i we our it this that what which when where how much many please hello hi thanks be have has' +
  ' el los las un una unos unas y o del al en con por para es son que como cuando donde mi mis tu tus su sus nosotros usted ustedes se lo hola gracias puedo puede hay tienen tiene hacen hace').split(' '))
const SYNONYMES: Record<string, string> = {
  prix: 'tarif', tarifs: 'tarif', cout: 'tarif', coute: 'tarif', combien: 'tarif', cher: 'tarif',
  heure: 'horaire', heures: 'horaire', horaires: 'horaire', ouvert: 'horaire', ouverture: 'horaire', fermeture: 'horaire', ferme: 'horaire', samedi: 'horaire', lundi: 'horaire', dimanche: 'horaire',
  adresse: 'adresse', situe: 'adresse', trouve: 'adresse', venir: 'adresse', parking: 'adresse',
  chat: 'chat', chats: 'chat', chaton: 'chat', minou: 'chat',
  chiot: 'chiot', chiots: 'chiot', bebe: 'chiot',
  cage: 'cage', stresse: 'cage', anxieux: 'cage', peureux: 'cage', peur: 'cage',
  shampoing: 'produit', shampooing: 'produit', produits: 'produit', bio: 'produit', allergie: 'produit',
  carte: 'paiement', especes: 'paiement', cheque: 'paiement', payer: 'paiement',
  annuler: 'annuler', annulation: 'annuler', deplacer: 'annuler', reporter: 'annuler',
  telephone: 'contact', appeler: 'contact', numero: 'contact', mail: 'contact', email: 'contact', humain: 'contact',
  temps: 'duree', longtemps: 'duree', duree: 'duree', recuperer: 'duree',
  donnees: 'donnees', rgpd: 'donnees', confidentialite: 'donnees',
  // anglais
  price: 'tarif', prices: 'tarif', cost: 'tarif', rates: 'tarif', fee: 'tarif', expensive: 'tarif',
  hours: 'horaire', hour: 'horaire', open: 'horaire', opening: 'horaire', closed: 'horaire', saturday: 'horaire', monday: 'horaire', sunday: 'horaire',
  address: 'adresse', located: 'adresse', find: 'adresse', directions: 'adresse',
  cat: 'chat', cats: 'chat', kitten: 'chat', puppy: 'chiot', puppies: 'chiot',
  crate: 'cage', stressed: 'cage', anxious: 'cage', scared: 'cage', nervous: 'cage', bite: 'cage',
  shampoo: 'produit', products: 'produit', product: 'produit', organic: 'produit', allergy: 'produit', sensitive: 'produit',
  pay: 'paiement', payment: 'paiement', card: 'paiement', cash: 'paiement',
  cancel: 'annuler', reschedule: 'annuler', late: 'annuler',
  phone: 'contact', call: 'contact', number: 'contact', human: 'contact',
  long: 'duree', time: 'duree', duration: 'duree', pick: 'duree',
  data: 'donnees', gdpr: 'donnees', privacy: 'donnees',
  services: 'service', grooming: 'service',
  // espagnol
  precio: 'tarif', precios: 'tarif', cuesta: 'tarif', cuanto: 'tarif', tarifa: 'tarif', caro: 'tarif',
  horario: 'horaire', horarios: 'horaire', abierto: 'horaire', abren: 'horaire', cierran: 'horaire', sabado: 'horaire', lunes: 'horaire', domingo: 'horaire',
  direccion: 'adresse', llegar: 'adresse', encuentra: 'adresse', aparcamiento: 'adresse',
  gato: 'chat', gatos: 'chat', gatito: 'chat', cachorro: 'chiot', cachorros: 'chiot',
  jaula: 'cage', estresado: 'cage', nervioso: 'cage', miedo: 'cage', muerde: 'cage',
  champu: 'produit', productos: 'produit', alergia: 'produit', sensible: 'produit',
  pagar: 'paiement', pago: 'paiement', tarjeta: 'paiement', efectivo: 'paiement',
  cancelar: 'annuler', anular: 'annuler', cambiar: 'annuler',
  telefono: 'contact', llamar: 'contact', numero_: 'contact', correo: 'contact', persona: 'contact',
  tiempo: 'duree', dura: 'duree', duracion: 'duree', recoger: 'duree',
  datos: 'donnees', privacidad: 'donnees',
  servicios: 'service', servicio: 'service', peluqueria: 'service',
}
export function norm(s: string): string[] {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter((w) => w && !MOTS_VIDES.has(w))
    .map((w) => SYNONYMES[w] ?? (w.length > 4 ? w.replace(/(s|x)$/, '') : w))
}

function lev(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 2) return 9
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}

// Index TF-IDF simple sur les formulations
const docs = KB.map((e) => ({ id: e.id, words: new Set(e.questions.flatMap(norm)) }))
const df = new Map<string, number>()
docs.forEach((d) => d.words.forEach((w) => df.set(w, (df.get(w) ?? 0) + 1)))
const vocab = [...df.keys()]
const idf = (w: string) => Math.log(1 + KB.length / (df.get(w) ?? KB.length))

function corriger(w: string) {
  if (df.has(w) || w.length < 4) return w
  let best = w
  let bestD = w.length > 6 ? 2 : 1
  for (const v of vocab) {
    const d = lev(w, v)
    if (d <= bestD) {
      best = v
      bestD = d
    }
  }
  return best
}

export function chercher(message: string) {
  const mots = norm(message).map(corriger)
  // « où » perd son accent à la normalisation : on le repère avant
  if (/(^|\s)où(\s|\?|$)|\bou (etes|est|se trouve)|\b(etes|est)[- ]vous ou\b|\bvous etes ou\b/i.test(message.toLowerCase())) mots.push('adresse')
  if (!mots.length) return []
  return docs
    .map((d) => {
      let s = 0
      let max = 0
      for (const w of d.words) max += idf(w)
      for (const w of new Set(mots)) if (d.words.has(w)) s += idf(w)
      // score combiné : couverture du message et de l'entrée
      const couverture = s / mots.reduce((a, w) => a + idf(w), 0)
      return { id: d.id, score: s ? 0.75 * couverture + 0.25 * (s / max) * 4 : 0 }
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
}

const HAUT = 0.55
const BAS = 0.25
export const titres: Record<string, string> = {
  horaires: 'Horaires', adresse: 'Où êtes-vous ?', tarifs: 'Tarifs', prestations: 'Prestations', duree: 'Combien de temps ça dure ?', chats: 'Vous prenez les chats ?',
  cage: 'Mon chien est stressé', chiot: 'Premier toilettage d’un chiot', produits: 'Les produits utilisés', paiement: 'Moyens de paiement', annulation: 'Annuler un rendez-vous', contact: 'Vous contacter', donnees: 'Mes données',
}

// ---------- Questions sur un soin précis : Lou répond à partir des fiches des soins ----------
const SOINS: [string, RegExp][] = [
  ['Bain & séchage', /\b(bain|baigner|laver|lavage|shampo\w*|sechage|secher|bath|wash|washing|dry|drying|bano|banar|lavar|lavado|secado|champu)\b/],
  ['Coupe & tonte', /\b(coupe|couper|tonte|tondre|ciseaux|raser|rasage|haircut|cut|trim|clip|clipping|shave|corte|cortar|esquilar|esquilado|rapar)\b/],
  ['Toilettage complet', /\b(complet|grand soin|tout compris|de la tete aux pattes|full groom\w*|complete|completo|integral)\b/],
  ['Démêlage', /\b(demel\w*|noeuds?|bourres?|emmel\w*|detangl\w*|knots?|mats?|matted|desenred\w*|nudos?|enredad\w*)\b/],
  ['Griffes & oreilles', /\b(griffes?|ongles?|oreilles?|yeux|nails?|claws?|ears?|eyes?|unas|garras?|orejas?|ojos)\b/],
]
const estChat = (m: string) => /\b(chats?|chatons?|minou|felin|cats?|kittens?|gatos?|gatitos?)\b/.test(m)
const veutPrix = (m: string) => /\b(prix|tarifs?|combien|coute|cout|cher|euros?|price|prices|cost|how much|precio|precios|cuanto|cuesta)\b|€/.test(m) && !veutDuree(m)
const veutDuree = (m: string) => /(combien de temps|\btemps\b|\bduree\b|\bdure\b|\blong\b|combien d heure|how long|\btime\b|duration|cuanto tiempo|\btiempo\b|\bdura\b|duracion)/.test(m)

export function soinsCites(m: string): Service[] {
  let ids = SOINS.filter(([, re]) => re.test(m)).map(([t]) => t)
  // « couper les griffes » parle des griffes, pas de la coupe du pelage
  if (ids.includes('Griffes & oreilles') && !/\b(tonte|tondre|ciseaux|poils?|pelage|coat|hair|fur|pelo|pelaje)\b/.test(m)) ids = ids.filter((t) => t !== 'Coupe & tonte')
  // « toilettage complet » englobe le reste
  if (ids.includes('Toilettage complet')) ids = ['Toilettage complet']
  return services.filter((x) => ids.includes(x.titre))
}

const prixDe = (titre: string, chat: boolean) => {
  const t = tarifs.find((x) => x.formule === titre)
  if (!t) return ''
  return gabarits
    .filter((g) => t.prix[g.id] !== null && (!chat || g.id === 'Chat'))
    .map((g) => `${tr(g.label)} : ${t.prix[g.id]} €`)
    .join(' · ')
}

function ficheSoin(x: Service, m: string): Reply {
  const chat = estChat(m)
  const t = tarifs.find((y) => y.formule === x.titre)
  if (chat && t && t.prix.Chat === null) {
    return {
      text: tr('Le soin « {soin} » n’est pas proposé aux chats. Pour eux, tout se fait dans le soin « Spécial chats » : {texte}', { soin: tr(x.titre), texte: tr(services.find((y) => y.titre === 'Spécial chats')?.texte ?? '') }),
      quick: [tr('Vous prenez les chats ?'), tr('Prendre rendez-vous')],
    }
  }
  const prix = prixDe(x.titre, chat)
  const quick = [tr('Réserver : {soin}', { soin: tr(x.titre) }), tr('Autres soins')]
  const link = { label: tr('Voir toutes les fiches'), href: '#tarifs' }
  if (veutPrix(m)) return { text: `${tr(x.titre)} (${tr(x.duree)}) :\n${prix}\n${tr('Le prix final est confirmé selon l’état du pelage.')}`, quick, link }
  if (veutDuree(m)) return { text: tr('{soin} dure environ {duree}. On vous prévient par SMS dès que c’est prêt.', { soin: tr(x.titre), duree: tr(x.duree) }), quick, link }
  return {
    text: `${tr(x.titre)} · ${tr(x.duree)} · ${tr(x.prix)}\n${tr(x.pour)}\n\n${tr('Ce qu’on fait :')}\n${x.etapes.map((e, i) => `${i + 1}. ${tr(e)}`).join('\n')}${prix ? `\n\n${tr('Prix :')} ${prix}` : ''}`,
    quick,
    link,
  }
}

function offreChats(): Reply {
  const special = services.find((x) => x.titre === 'Spécial chats')!
  const autres = tarifs.filter((t) => t.formule !== 'Spécial chats' && t.prix.Chat !== null)
  return {
    text:
      `${tr('Pour les chats, voici ce qu’on peut faire :')}\n\n` +
      `${tr(special.titre)} · ${tr(special.duree)} · ${prixDe(special.titre, true).replace(/^.*: /, '')}\n${special.etapes.map((e) => `• ${tr(e)}`).join('\n')}\n\n` +
      `${tr('À part ou en plus :')}\n${autres.map((t) => `• ${tr(t.formule)} : ${t.prix.Chat} € (${tr(t.detail).toLowerCase()})`).join('\n')}\n\n` +
      tr('La coupe et le bain « chien » ne sont pas faits aux chats : tout passe par le soin Spécial chats. Pour un lapin ou un autre petit animal, appelez le {tel}.', { tel: salon.telephone }),
    quick: [tr('Réserver : {soin}', { soin: tr('Spécial chats') }), tr('Tarifs')],
    link: { label: tr('Voir la fiche Spécial chats'), href: '#tarifs' },
  }
}

function questionSoin(m: string): Reply | null {
  const cites = soinsCites(m)
  if (cites.length === 1) return ficheSoin(cites[0], m)
  if (cites.length > 1) {
    return { text: `${t('Voici les soins dont vous parlez :')}\n\n${cites.map((x) => ficheSoin(x, m).text).join('\n\n')}`, quick: cites.map((x) => t('Réserver : {soin}', { soin: t(x.titre) })), link: { label: t('Voir toutes les fiches'), href: '#tarifs' } }
  }
  if (estChat(m) && !veutDuree(m)) {
    if (veutPrix(m)) return { text: `${tr('Pour les chats :')}\n${tarifs.filter((x) => x.prix.Chat !== null).map((x) => `• ${tr(x.formule)} : ${x.prix.Chat} €`).join('\n')}`, quick: [tr('Réserver : {soin}', { soin: tr('Spécial chats') }), tr('Vous prenez les chats ?')] }
    return offreChats()
  }
  return null
}

// ---------- Prise de rendez-vous guidée (machine à états) ----------
type Etape = 'espece' | 'prestation' | 'taille' | 'noeuds' | 'dernier' | 'photo' | 'jour' | 'heure' | 'nom' | 'telephone' | 'consentement'
export type Session = {
  etape: Etape | null
  rdv: { espece?: string; prestation?: string; gabarit?: string; noeuds?: Noeuds; dernier?: Dernier; photo?: string; date?: string; heure?: string; nom?: string; telephone?: string }
  sansReponse: string[]
}
export const nouvelleSession = (): Session => ({ etape: null, rdv: {}, sansReponse: [] })

const ANNULER = /^(annuler|stop|arreter|laisse tomber|cancel|cancelar|parar)$/
const veutRdv = (m: string) => /(rendez|rdv|reserv|prendre (un )?creneau|booker|\bdispo|appointment|\bbook|booking|\bslot|\bcita\b|turno|pedir hora)/.test(m)

const TAILLES = gabarits.filter((g) => g.id !== 'Chat')

// Après le choix du soin : taille (chiens), état du pelage, photo, puis le jour
function apresPrestation(s: Session, intro = ''): Reply {
  const r = s.rdv
  if (r.espece !== 'Chat' && !r.gabarit) {
    s.etape = 'taille'
    return { text: `${intro}${t('Quelle est la taille de votre chien ?')}`, quick: TAILLES.map((g) => t(g.label)) }
  }
  const pelage = r.prestation !== 'Griffes & oreilles'
  if (pelage && !r.noeuds) {
    s.etape = 'noeuds'
    return { text: `${intro}${t('Son pelage a-t-il des nœuds en ce moment ?')}`, quick: NOEUDS.map((n) => t(n.label)) }
  }
  if (pelage && !r.dernier) {
    s.etape = 'dernier'
    return { text: t('Son dernier toilettage date de quand ?'), quick: DERNIER.map((d) => t(d.label)) }
  }
  if (s.etape !== 'photo' && !r.photo) {
    s.etape = 'photo'
    const e = estimer(r.prestation!, r.espece!, r.gabarit ?? 'Petit', r.noeuds, r.dernier)
    return {
      text: `${e ? `${t('Estimation pour « {soin} » : {prix}.', { soin: t(r.prestation!), prix: afficheEstimation(e) })}\n` : ''}${t('Pour que la toiletteuse confirme le prix, vous pouvez m’envoyer une photo de votre animal avec le bouton 📷 en bas.')}`,
      quick: [t('Continuer sans photo')],
    }
  }
  s.etape = 'jour'
  return demanderJour()
}

/** Photo envoyée dans la conversation */
export function recevoirPhoto(dataUrl: string, s: Session): Reply {
  s.rdv.photo = dataUrl
  if (s.etape === 'photo') {
    s.etape = 'jour'
    return { ...demanderJour(), text: `${t('Merci, photo bien reçue ✓ La toiletteuse la verra avec votre demande.')}\n${t('Quel jour vous arrangerait ?')}` }
  }
  if (s.etape) return { text: t('Merci, photo bien reçue ✓ Je la joins à votre demande. On continue :') }
  return {
    text: t('Merci pour la photo ✓ Je ne peux pas juger le pelage moi-même, mais je la joins à votre demande de rendez-vous et la toiletteuse la regardera. On en prend un ?'),
    quick: [t('Prendre rendez-vous')],
  }
}

function demanderJour(): Reply {
  const jours = prochainsJoursOuverts(4)
  return { text: t('Quel jour vous arrangerait ?'), quick: jours.map(dateLongue) }
}

export function repondre(message: string, s: Session, maintenant = new Date()): Reply {
  // En anglais ou en espagnol, un bouton de réponse rapide est ramené à sa version française
  const brut = versFrancais(message.trim())
  const m = brut.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

  if (s.etape) {
    if (ANNULER.test(m)) {
      s.etape = null
      s.rdv = {}
      return { text: t('D’accord, j’annule la demande. Autre chose ?'), quick: [t('Tarifs'), t('Horaires')] }
    }
    switch (s.etape) {
      case 'espece': {
        const e = /chat|\bcats?\b|gat[oa]/.test(m) ? 'Chat' : /chien|\bdogs?\b|perr[oa]/.test(m) ? 'Chien' : /autre|lapin|nac|other|rabbit|otro|conejo/.test(m) ? 'Autre' : null
        if (!e) return { text: t('C’est pour un chien ou un chat ?'), quick: [t('Chien'), t('Chat'), t('Autre')] }
        s.rdv.espece = e
        const dejaChoisi = s.rdv.prestation
        const compatible = dejaChoisi && (e === 'Chat' ? tarifs.find((t) => t.formule === dejaChoisi)?.prix.Chat != null : dejaChoisi !== 'Spécial chats')
        if (compatible) return apresPrestation(s)
        s.rdv.prestation = undefined
        s.etape = 'prestation'
        const opts = services.filter((x) => (e === 'Chat' ? x.titre !== 'Coupe & tonte' : x.titre !== 'Spécial chats')).map((x) => t(x.titre))
        return { text: t('Quelle prestation ?'), quick: opts }
      }
      case 'prestation': {
        const p = services.find((x) => norm(x.titre).some((w) => norm(brut).includes(w))) ?? services.find((x) => norm(t(x.titre)).some((w) => norm(brut).includes(w))) ?? soinsCites(m)[0]
        if (!p) return { text: t('Je n’ai pas reconnu la prestation. Choisissez-en une :'), quick: services.map((x) => t(x.titre)) }
        s.rdv.prestation = p.titre
        return apresPrestation(s)
      }
      case 'taille': {
        const g = TAILLES.find((x) => m.includes(norm(x.label)[0] ?? '') || m.includes(x.id.toLowerCase())) ?? (/small|pequen|little/.test(m) ? TAILLES[0] : /medium|median/.test(m) ? TAILLES[1] : /large|big|grande/.test(m) ? TAILLES[2] : undefined)
        if (!g) return { text: t('Petit, moyen ou grand ?'), quick: TAILLES.map((x) => t(x.label)) }
        s.rdv.gabarit = g.id
        return apresPrestation(s)
      }
      case 'noeuds': {
        const n: Noeuds | null = /tres|beaucoup|emmel|feutr|very|lots|matted|tangled|muy|mucho|enredad/.test(m) ? 'beaucoup' : /quelques|un peu|peu|some|few|algun|poco/.test(m) ? 'quelques' : /pas|aucun|non|rien|\bno\b|none|ningun|sin/.test(m) ? 'aucun' : null
        if (!n) return { text: t('Plutôt pas de nœuds, quelques-uns, ou très emmêlé ?'), quick: NOEUDS.map((x) => t(x.label)) }
        s.rdv.noeuds = n
        return apresPrestation(s)
      }
      case 'dernier': {
        const d: Dernier | null = /moins|recent|1 mois|un mois|less|menos/.test(m) ? 'recent' : /plus de|longtemps|jamais|\ban\b|more than|never|years?|mas de|nunca|\banos?\b/.test(m) ? 'longtemps' : /2 a 6|mois|2 to 6|month|meses|\bmes\b/.test(m) ? 'moyen' : null
        if (!d) return { text: t('Moins de 2 mois, 2 à 6 mois, ou plus de 6 mois ?'), quick: DERNIER.map((x) => t(x.label)) }
        s.rdv.dernier = d
        return apresPrestation(s)
      }
      case 'photo': {
        s.etape = 'jour'
        return demanderJour()
      }
      case 'jour': {
        const jours = prochainsJoursOuverts(10, maintenant)
        const plat = (x: string) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()
        const j = jours.find((iso) => plat(dateLongue(iso)) === plat(brut)) ?? jours.find((iso) => plat(m).split(' ').includes(plat(dateLongue(iso)).split(' ')[0]))
        if (!j) return { ...demanderJour(), text: t('Je n’ai pas compris le jour. Choisissez parmi ces dates :') }
        const libres = creneauxLibres(j, DUREES[s.rdv.prestation!] ?? 60, maintenant)
        if (!libres.length) return { ...demanderJour(), text: t('Plus de place {jour}, désolée. Un autre jour ?', { jour: dateLongue(j) }) }
        s.rdv.date = j
        s.etape = 'heure'
        const d = DUREES[s.rdv.prestation!] ?? 60
        return { text: `${t('Le soin « {soin} » dure {duree} min. Voici les créneaux libres {jour} :', { soin: t(s.rdv.prestation!), duree: d, jour: dateLongue(j) })}\n${libres.slice(0, 8).map((h) => `• ${joli(h)} → ${joli(heureFin(h, d))}`).join('\n')}`, quick: libres.slice(0, 8).map(joli) }
      }
      case 'heure': {
        const h = brut.match(/(\d{1,2})\s*[h:]\s*(\d{2})?/)
        const heure = h ? `${h[1].padStart(2, '0')}:${h[2] ?? '00'}` : ''
        const libres = creneauxLibres(s.rdv.date!, DUREES[s.rdv.prestation!] ?? 60, maintenant)
        if (!libres.includes(heure)) return { text: t('Ce créneau n’est pas disponible. Choisissez-en un :'), quick: libres.slice(0, 8).map(joli) }
        s.rdv.heure = heure
        s.etape = 'nom'
        return { text: t('C’est noté. À quel nom ?') }
      }
      case 'nom': {
        if (brut.length < 2) return { text: t('À quel nom dois-je noter le rendez-vous ?') }
        s.rdv.nom = brut.slice(0, 80)
        s.etape = 'telephone'
        return { text: t('Un numéro de téléphone pour vous confirmer le rendez-vous ?') }
      }
      case 'telephone': {
        const tel = brut.replace(/[^\d+]/g, '')
        if (tel.length < 10) return { text: t('Ce numéro semble incomplet. Pouvez-vous le retaper ?') }
        s.rdv.telephone = tel
        s.etape = 'consentement'
        return {
          text: `${t('Récapitulatif : {soin} pour votre {animal}, {jour} à {heure}, au nom de {nom}.', { soin: t(s.rdv.prestation!), animal: t(s.rdv.espece ?? '').toLowerCase(), jour: dateLongue(s.rdv.date!), heure: joli(s.rdv.heure!), nom: s.rdv.nom! })}${(() => { const e = estimer(s.rdv.prestation!, s.rdv.espece!, s.rdv.gabarit ?? 'Petit', s.rdv.noeuds, s.rdv.dernier); return e ? ` ${t('Estimation :')} ${afficheEstimation(e)}.` : '' })()}${s.rdv.photo ? ` ${t('Photo jointe ✓')}` : ''}\n\n${t('Vos infos servent uniquement à gérer ce rendez-vous et sont supprimées {duree}. On envoie la demande ?', { duree: t(salon.dureeConservation) })}`,
          quick: [t('Oui, envoyer'), t('Annuler')],
          link: { label: t('Politique de confidentialité'), href: '#confidentialite' },
        }
      }
      case 'consentement': {
        if (!/^(oui|ok|d accord|envoyer|oui envoyer|valider|yes|send|sure|si|enviar|vale|claro)/.test(m.replace(/[^a-z ]/g, ' ').trim())) {
          s.etape = null
          s.rdv = {}
          return { text: t('Demande annulée, rien n’a été enregistré.'), quick: [t('Prendre rendez-vous')] }
        }
        const r = s.rdv
        const est = estimer(r.prestation!, r.espece!, r.gabarit ?? 'Petit', r.noeuds, r.dernier)
        ajouter({
          date: r.date!, heure: r.heure!, dureeMin: DUREES[r.prestation!] ?? 60, prestation: r.prestation!, espece: r.espece!,
          gabarit: r.espece === 'Chat' ? undefined : r.gabarit, nom: r.nom!, telephone: r.telephone!,
          photo: r.photo, pelage: textePelage(r.noeuds, r.dernier) || undefined, estimation: est ? texteEstimation(est) : undefined,
          source: 'assistant',
        })
        s.etape = null
        s.rdv = {}
        return { text: t('C’est envoyé ! Le salon vous rappelle pour confirmer. À bientôt 🐾'), quick: [t('Où êtes-vous ?'), t('Horaires')] }
      }
    }
  }

  if (/^(bonjour|salut|hello|coucou|bonsoir|hi|hey|good (morning|afternoon|evening)|hola|buenas|buenos dias)\b/.test(m) && m.split(' ').length <= 3) {
    return { text: t('Bonjour ! Moi c’est {lou}, l’assistante de {salon}. Je peux répondre à vos questions ou noter une demande de rendez-vous.', { lou: assistantNom, salon: salon.nom }), quick: [t('Prendre rendez-vous'), t('Tarifs'), t('Horaires'), t('Vous prenez les chats ?')] }
  }
  if (/^(merci|thanks|thank you|gracias)/.test(m)) return { text: t('Avec plaisir ! 🐾') }
  if (veutRdv(m) && !/annul|cancel|anular|deplacer|reporter|cambiar/.test(m)) {
    s.rdv = {}
    // « Réserver : Démêlage » ou « je veux réserver une tonte » : on garde le soin choisi
    const soin = services.find((x) => brut.includes(x.titre) || brut.toLowerCase().includes(t(x.titre).toLowerCase())) ?? (soinsCites(m).length === 1 ? soinsCites(m)[0] : undefined)
    if (soin) s.rdv.prestation = soin.titre
    if (soin?.titre === 'Spécial chats' || estChat(m)) {
      s.rdv.espece = 'Chat'
      s.rdv.prestation ??= 'Spécial chats'
      return apresPrestation(s, `${t('Avec plaisir, pour « {soin} ».', { soin: t(s.rdv.prestation) })} `)
    }
    s.etape = 'espece'
    return { text: soin ? `${t('Avec plaisir, pour « {soin} ».', { soin: t(soin.titre) })} ${t('C’est pour un chien ou un chat ?')}` : `${t('Avec plaisir.')} ${t('C’est pour un chien ou un chat ?')}`, quick: [t('Chien'), t('Chat'), t('Autre')] }
  }
  if (/^autres soins$/.test(m)) {
    const e = KB.find((x) => x.id === 'prestations')!
    return { text: e.answer(), quick: services.slice(0, 4).map((x) => t(x.titre)) }
  }
  const soin = questionSoin(m)
  if (soin) return soin

  // Réponses rapides qui reprennent un titre
  const parTitre = Object.entries(titres).find(([, x]) => x.toLowerCase() === brut.toLowerCase() || t(x).toLowerCase() === brut.toLowerCase())
  const res = parTitre ? [{ id: parTitre[0], score: 1 }] : chercher(brut)
  const top = res[0]
  if (top && top.score >= HAUT) {
    const e = KB.find((x) => x.id === top.id)!
    return { text: e.answer(), quick: e.quick?.map((q) => t(q)), link: e.link && { ...e.link, label: t(e.link.label) }, entryId: e.id, score: top.score }
  }
  if (top && top.score >= BAS) {
    return { text: t('Je ne suis pas sûre d’avoir compris. Vous vouliez dire :'), quick: res.slice(0, 3).map((r) => t(titres[r.id])), score: top.score }
  }
  s.sansReponse.push(brut)
  return {
    text: t('Je n’ai pas la réponse à ça, désolée. Je suis une assistante automatique : pour une question précise, appelez le salon au {tel}.', { tel: salon.telephone }),
    quick: [t('Prendre rendez-vous'), t('Tarifs'), t('Horaires')],
  }
}
