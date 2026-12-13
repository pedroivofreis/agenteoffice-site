import { ref, watch } from 'vue'
import { NAME_CLIPS } from './voiceNames.js'

const KEY = 'ao-maria-som'
const CLIP_BASE = '/voz/'
const PREFERRED = /luciana|francisca|thalita|vit[oó]ria|fernanda|maria|google portugu[eê]s do brasil|female|feminina/i
const MALE = /daniel|felipe|ricardo|reed|eddy|rocko|grandpa|antonio|ant[oô]nio/i

const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window
const audioSupported = typeof window !== 'undefined' && !!(window.AudioContext || window.webkitAudioContext)

export const supported = speechSupported || audioSupported
export const soundOn = ref(typeof localStorage === 'undefined' ? true : localStorage.getItem(KEY) !== 'off')

watch(soundOn, (on) => {
  localStorage.setItem(KEY, on ? 'on' : 'off')
  if (!on) stopSpeaking()
})

let chosen = null
let audio = null
let generation = 0
const playing = new Set()
const buffers = new Map()

function pickVoice() {
  if (!speechSupported) return null
  const voices = window.speechSynthesis.getVoices().filter((v) => /^pt(-|_)?BR/i.test(v.lang))
  const female = voices.filter((v) => !MALE.test(v.name))
  return female.find((v) => PREFERRED.test(v.name)) || female[0] || voices[0] || null
}

if (speechSupported) {
  chosen = pickVoice()
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    chosen = pickVoice()
  })
}

const SPOKEN = [
  [/whats\s?app/gi, 'uótsap'],
  [/agente\s?office/gi, 'Agente Ófice'],
  [/copilota/gi, 'copilôta'],
]

export function spoken(text) {
  return SPOKEN.reduce((t, [re, say]) => t.replace(re, say), text)
}

export function estimateMs(text) {
  return Math.max(1400, text.length * 62)
}

function slug(name) {
  return name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z]/g, '')
}

export function nameClip(name) {
  const key = slug(name || '')
  return NAME_CLIPS.has(key) ? `nomes/${key}` : 'muito-prazer'
}

function context() {
  if (!audioSupported) return null
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!audio) audio = new Ctx()
  if (audio.state === 'suspended') audio.resume()
  return audio
}

export function unlockAudio() {
  const ctx = context()
  if (!ctx) return
  const silent = ctx.createBuffer(1, 1, 22050)
  const node = ctx.createBufferSource()
  node.buffer = silent
  node.connect(ctx.destination)
  node.start(0)
}

function loadClip(id) {
  if (!buffers.has(id)) {
    const ctx = context()
    const pending = fetch(`${CLIP_BASE}${id}.mp3`)
      .then((r) => {
        if (!r.ok) throw new Error(`clip ${id}`)
        return r.arrayBuffer()
      })
      .then((data) => ctx.decodeAudioData(data))
    pending.catch(() => buffers.delete(id))
    buffers.set(id, pending)
  }
  return buffers.get(id)
}

export function preloadClips(ids) {
  if (!audioSupported) return
  ids.forEach((id) => loadClip(id).catch(() => {}))
}

function playBuffer(buffer) {
  const ctx = context()
  return new Promise((resolve) => {
    const node = ctx.createBufferSource()
    node.buffer = buffer
    node.connect(ctx.destination)
    const clip = {
      node,
      finish() {
        playing.delete(clip)
        resolve()
      },
    }
    node.onended = clip.finish
    playing.add(clip)
    node.start(0)
  })
}

async function playClips(ids) {
  const id = generation
  const loaded = await Promise.all(ids.map(loadClip))
  for (const buffer of loaded) {
    if (id !== generation || !soundOn.value) return
    await playBuffer(buffer)
  }
}

function speakSynth(text) {
  if (!speechSupported) return Promise.resolve()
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

export function speak(text, clips = null) {
  if (!soundOn.value) return Promise.resolve()
  stopSpeaking()
  const id = generation
  if (clips?.length && audioSupported) return playClips(clips).catch(() => (id === generation ? speakSynth(text) : undefined))
  return speakSynth(text)
}

export function stopSpeaking() {
  generation += 1
  if (speechSupported) window.speechSynthesis.cancel()
  for (const clip of [...playing]) {
    try {
      clip.node.stop()
    } catch {
      clip.node.disconnect()
    }
    clip.finish()
  }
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
