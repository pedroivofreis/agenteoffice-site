import { ref } from 'vue'
import { unlockAudio } from './voice.js'

export const signupOpen = ref(false)
export const checkout = ref(null)
export const trial = ref(null)

export function openSignup() {
  unlockAudio()
  signupOpen.value = true
}

export function openCheckout(slug, periodicidade = 'mensal') {
  checkout.value = { slug, periodicidade }
}

export function openTrial(inicio) {
  trial.value = inicio
}

export function closeAll() {
  signupOpen.value = false
  checkout.value = null
  trial.value = null
}
