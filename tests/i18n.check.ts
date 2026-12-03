// Vérifie que chaque texte à traduire existe en anglais et en espagnol
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { en } from '../src/i18n/en'
import { es } from '../src/i18n/es'
import { services, tarifs, gabarits, etapes, navLinks, salon } from '../src/content'
import { NOEUDS, DERNIER } from '../src/lib/estimation'
import { titres } from '../src/lib/assistant'

const cles = new Set<string>()
const walk = (d: string): string[] => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]))
for (const f of walk('src').filter((f) => /\.tsx?$/.test(f) && !f.includes('i18n/'))) {
  const s = readFileSync(f, 'utf8')
  for (const m of s.matchAll(/\b(?:t|tr)\('((?:[^'\\]|\\.)*)'/g)) cles.add(m[1].replace(/\\'/g, "'"))
  for (const m of s.matchAll(/<(?:Label[^>]*|Eyebrow)>\s*([^<{]+?)\s*</g)) cles.add(m[1].trim())
  for (const m of s.matchAll(/<Title serif="([^"]+)" sans="([^"]+)"/g)) (cles.add(m[1]), cles.add(m[2]))
  for (const m of s.matchAll(/\['(Matin|Après-midi)'/g)) cles.add(m[1])
}
for (const x of services) [x.titre, x.texte, x.prix, x.duree, x.pour, ...x.etapes].forEach((v) => cles.add(v))
for (const x of tarifs) [x.formule, x.detail].forEach((v) => cles.add(v))
for (const g of gabarits) [g.label, g.detail].forEach((v) => cles.add(v))
for (const e of etapes) [e.titre, e.texte].forEach((v) => cles.add(v))
navLinks.forEach((l) => cles.add(l.label))
salon.horaires.forEach((h) => (cles.add(h.jours), cles.add(h.heures)))
;[salon.dureeConservation, salon.hebergeur, 'Mentions légales', 'Politique de confidentialité', 'Planning du salon', 'Ce fichier n’est pas une image.', 'Photo trop lourde (15 Mo max).', 'Nœuds', 'Dernier toilettage', 'animal à la fois', 'cage', 'produits doux',
  'Pas d’attente en cage ni de bruit d’autres chiens : il a toute notre attention.', 'Il patiente librement dans un coin calme, avec de l’eau et un panier.', 'Shampoings sans parabène, adaptés aux peaux sensibles et aux chiots.', 'Voir la grille de tarifs', 'Formulaire de contact'].forEach((v) => cles.add(v))
NOEUDS.forEach((n) => cles.add(n.label))
DERNIER.forEach((n) => cles.add(n.label))
Object.values(titres).forEach((v) => cles.add(v))

let manque = 0
for (const [nom, d] of [['en', en], ['es', es]] as const) {
  for (const k of cles) if (!(k in d)) (manque++, console.log(`✗ ${nom} : ${k}`))
  // les {variables} doivent être les mêmes
  for (const [k, v] of Object.entries(d)) {
    const a = (k.match(/\{\w+\}/g) ?? []).sort().join()
    const b = (v.match(/\{\w+\}/g) ?? []).sort().join()
    if (a !== b) (manque++, console.log(`✗ ${nom} variables : ${k}`))
  }
}
console.log(`${cles.size} textes, ${manque ? manque + ' problème(s)' : 'tout est traduit'}`)
if (manque) process.exit(1)
