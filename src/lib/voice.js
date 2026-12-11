import { ref, watch } from 'vue'

const KEY = 'ao-maria-som'
const PREFERRED = /luciana|francisca|thalita|vit[oó]ria|fernanda|maria|google portugu[eê]s do brasil|female|feminina/i
const MALE = /daniel|felipe|ricardo|reed|eddy|rocko|grandpa|antonio|ant[oô]nio/i

export const supported = typeof window !== 'undefined' && 'speechSynthesis' in window
export const soundOn = ref(typeof localStorage === 'undefined' ? true : localStorage.getItem(KEY) !== 'off')

watch(soundOn, (on) => {
  localStorage.setItem(KEY, on ? 'on' : 'off')
  if (!on) stopSpeaking()
})

let chosen = null
let audio = null

function pickVoice() {
  if (!supported) return null
  const voices = window.speechSynthesis.getVoices().filter((v) => /^pt(-|_)?BR/i.test(v.lang))
  const female = voices.filter((v) => !MALE.test(v.name))
  return female.find((v) => PREFERRED.test(v.name)) || female[0] || voices[0] || null
}

if (supported) {
  chosen = pickVoice()
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    chosen = pickVoice()
  })
}

const SPOKEN = [
  [/whats\s?app/gi, 'uótsap'],
  [/agente\s?office/gi, 'Agente Ófice'],
  [/copilota/gi, 'co-pilota'],
]

export function spoken(text) {
  return SPOKEN.reduce((t, [re, say]) => t.replace(re, say), text)
}

export function estimateMs(text) {
  return Math.max(1400, text.length * 62)
}

export function speak(text) {
  if (!supported || !soundOn.value) return Promise.resolve()
  window.speechSynthesis.cancel()
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(spoken(text))
    u.lang = 'pt-BR'
    if (chosen) u.voice = chosen
    u.rate = 1.04
    u.pitch = 1.18
    const fallback = setTimeout(resolve, estimateMs(text) + 900)
    const done = () => {
      clearTimeout(fallback)
      resolve()
    }
    u.onend = done
    u.onerror = done
    window.speechSynthesis.speak(u)
  })
}

export function stopSpeaking() {
  if (supported) window.speechSynthesis.cancel()
}

function context() {
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null
  if (!audio) audio = new Ctx()
  if (audio.state === 'suspended') audio.resume()
  return audio
}

function bell(ctx, freq, start, length) {
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(0.22, start + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
  gain.connect(ctx.destination)
  for (const [mult, level] of [[1, 1], [2, 0.28], [3.01, 0.1]]) {
    const osc = ctx.createOscillator()
    const partial = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = freq * mult
    partial.gain.value = level
    osc.connect(partial)
    partial.connect(gain)
    osc.start(start)
    osc.stop(start + length)
  }
}

export function chime() {
  if (!soundOn.value) return
  const ctx = context()
  if (!ctx) return
  const t = ctx.currentTime + 0.05
  bell(ctx, 1318.5, t, 1.1)
  bell(ctx, 1046.5, t + 0.42, 1.6)
}
