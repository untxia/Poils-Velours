// Toutes les infos du salon au même endroit.
// Valeurs d'exemple : à remplacer par les vraies infos du client.

export const salon = {
  nom: 'Poil & Velours',
  slogan: 'Salon de toilettage pour chiens et chats',
  adresse: '12 rue des Lilas, 69000 Lyon',
  telephone: '04 00 00 00 00',
  email: 'contact@exemple.fr',
  horairesCourts: 'Mar–Sam · 9h–19h',
  horaires: [
    { jours: 'Lundi', heures: 'Fermé' },
    { jours: 'Mardi – Vendredi', heures: '9h – 12h30 · 13h30 – 19h' },
    { jours: 'Samedi', heures: '9h – 12h30 · 13h30 – 17h' },
    { jours: 'Dimanche', heures: 'Fermé' },
  ],
  // Mentions légales (LCEN)
  raisonSociale: '[Raison sociale]',
  formeJuridique: '[EI / SARL / SAS…]',
  siret: '[N° SIRET]',
  responsablePublication: '[Nom du responsable]',
  hebergeur: 'Netlify, Inc. — 512 2nd Street, Suite 200, San Francisco, CA 94107, États-Unis',
  // RGPD
  dureeConservation: '12 mois après la date du rendez-vous',
}

// Prénom de l'assistant du site (choisi par chris le 2026-11-26)
export const assistantNom = 'Lou'

export type Service = {
  titre: string
  texte: string
  prix: string
  duree: string
  /** ce qu'on fait, dans l'ordre */
  etapes: string[]
  /** pour qui */
  pour: string
}

export const services: Service[] = [
  { titre: 'Bain & séchage', texte: 'Shampoing adapté au pelage, rinçage tiède et séchage doux au souffleur.', prix: 'dès 30 €', duree: '45 min' , pour: "Pour tous les pelages, à faire toutes les 4 à 8 semaines.", etapes: ["Brossage pour retirer le poil mort", "Double shampoing adapté (peau sensible, poil blanc, anti-démangeaisons…)", "Après-shampoing démêlant et rinçage à l'eau tiède", "Séchage doux au souffleur, sans cage chauffante", "Brossage final et parfum léger (en option)"] },
  { titre: 'Coupe & tonte', texte: 'Coupe aux ciseaux ou tonte selon la race, les envies et la saison.', prix: 'dès 40 €', duree: '1 h' , pour: "Chiens à poil long ou qui pousse en continu : caniche, bichon, shih tzu, yorkshire…", etapes: ["Échange sur la coupe voulue (standard de race, courte, « nounours »…)", "Bain et séchage pour une coupe nette", "Tonte du corps à la longueur choisie", "Finitions aux ciseaux : tête, oreilles, pattes et queue", "Coupe des poils sous les coussinets"] },
  { titre: 'Toilettage complet', texte: 'Bain, coupe, démêlage, griffes, oreilles : le grand soin de la tête aux pattes.', prix: 'dès 55 €', duree: '1 h 30' , pour: "Le soin le plus demandé, idéal tous les 2 mois.", etapes: ["Démêlage et brossage complet", "Bain, après-shampoing et séchage doux", "Coupe ou tonte selon la race", "Coupe des griffes et nettoyage des oreilles", "Nettoyage du contour des yeux, finitions et petit nœud"] },
  { titre: 'Démêlage', texte: 'Nœuds et bourres retirés un à un, sans tirer, pour un pelage qui respire.', prix: 'dès 15 €', duree: '30 min' , pour: "Pelages emmêlés ou qui ont des bourres, avant ou à la place d'une tonte.", etapes: ["Bilan du pelage avec vous", "Spray démêlant pour assouplir les nœuds", "Démêlage à la main et au peigne, nœud par nœud, avec des pauses", "Si un nœud est trop serré : on coupe plutôt que de tirer, avec votre accord", "Brossage final pour un pelage aéré"] },
  { titre: 'Griffes & oreilles', texte: 'Coupe des griffes, nettoyage des oreilles et des yeux. Sans rendez-vous long.', prix: 'dès 12 €', duree: '15 min' , pour: "Petit soin rapide, entre deux toilettages ou pour les animaux qui n'aiment pas l'eau.", etapes: ["Coupe des griffes et limage des bords", "Vérification des coussinets", "Nettoyage des oreilles avec une lotion douce", "Nettoyage du contour des yeux", "Conseils si on remarque une rougeur ou une odeur"] },
  { titre: 'Spécial chats', texte: 'Un créneau au calme, sans chien au salon, pour les chats les plus sensibles.', prix: 'dès 45 €', duree: '1 h' , pour: "Chats à poil court ou long, même les plus craintifs.", etapes: ["Créneau réservé : aucun chien au salon pendant le soin", "Accueil au calme, on le laisse découvrir la pièce", "Brossage, démêlage et retrait du sous-poil", "Bain seulement si le chat le supporte, sinon soin à sec", "Coupe des griffes et nettoyage des oreilles et des yeux"] },
]

export const etapes = [
  { titre: 'Vous réservez', texte: 'Une demande en ligne en deux minutes. On vous rappelle pour confirmer le créneau.' },
  { titre: 'On fait connaissance', texte: 'À l’arrivée, on parle de son caractère, de son pelage et de vos envies.' },
  { titre: 'Le soin', texte: 'Un seul animal à la fois, sans cage, avec des produits doux et des pauses.' },
  { titre: 'Les retrouvailles', texte: 'On vous prévient par SMS dès qu’il est prêt, tout propre et tout doux.' },
]

export const navLinks = [
  { label: 'Soins & tarifs', href: '#tarifs' },
  { label: 'Le salon', href: '#salon' },
  { label: 'Rendez-vous', href: '#rendez-vous' },
]

// Grille de tarifs (exemples) : prix par gabarit. null = non proposé.
export const gabarits = [
  { id: 'Petit', label: 'Petit chien', detail: 'moins de 10 kg' },
  { id: 'Moyen', label: 'Chien moyen', detail: '10 à 25 kg' },
  { id: 'Grand', label: 'Grand chien', detail: 'plus de 25 kg' },
  { id: 'Chat', label: 'Chat', detail: 'toutes tailles' },
] as const
export type GabaritId = (typeof gabarits)[number]['id']

export const tarifs: { formule: string; detail: string; prix: Record<GabaritId, number | null>; populaire?: boolean }[] = [
  { formule: 'Bain & séchage', detail: 'Shampoing, rinçage, séchage, brossage', prix: { Petit: 30, Moyen: 40, Grand: 55, Chat: null } },
  { formule: 'Coupe & tonte', detail: 'Bain inclus, coupe ciseaux ou tonte', prix: { Petit: 40, Moyen: 55, Grand: 75, Chat: null } },
  { formule: 'Toilettage complet', detail: 'Bain, coupe, démêlage, griffes, oreilles', prix: { Petit: 55, Moyen: 70, Grand: 95, Chat: null }, populaire: true },
  { formule: 'Spécial chats', detail: 'Bain ou tonte au calme, sans chien au salon', prix: { Petit: null, Moyen: null, Grand: null, Chat: 45 } },
  { formule: 'Démêlage', detail: 'Par tranche de 15 minutes, en supplément', prix: { Petit: 15, Moyen: 15, Grand: 20, Chat: 15 } },
  { formule: 'Griffes & oreilles', detail: 'Coupe des griffes, nettoyage oreilles et yeux', prix: { Petit: 12, Moyen: 12, Grand: 15, Chat: 12 } },
]

export function prixPour(formule: string, espece: string, gabarit: string): number | null {
  const t = tarifs.find((x) => x.formule === formule)
  if (!t) return null
  const g = (espece === 'Chat' ? 'Chat' : gabarit) as GabaritId
  return t.prix[g] ?? null
}

export type Reseau = { id: 'instagram' | 'facebook' | 'tiktok' | 'youtube'; nom: string; url: string }

// Adresses d'exemple, à remplacer par les vrais comptes du salon.
// Plusieurs réseaux pour l'instant : on gardera ceux que le salon utilise vraiment
export const reseaux: Reseau[] = [
  { id: 'instagram', nom: 'Instagram', url: 'https://www.instagram.com/' },
  { id: 'facebook', nom: 'Facebook', url: 'https://www.facebook.com/' },
  { id: 'tiktok', nom: 'TikTok', url: 'https://www.tiktok.com/' },
  { id: 'youtube', nom: 'YouTube', url: 'https://www.youtube.com/' },
]
