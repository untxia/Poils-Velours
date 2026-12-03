import type { GabaritId } from '../content'
import { scrollToId } from './scroll'

// Préremplit le formulaire puis y descend
export function choisirFormule(formule: string, gabarit: GabaritId) {
  window.dispatchEvent(new CustomEvent('choisir-formule', { detail: { formule, gabarit } }))
  scrollToId('rendez-vous')
}
