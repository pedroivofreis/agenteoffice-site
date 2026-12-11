<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import Maria from './Maria.vue'

const LINES = [
  'Oi! Eu sou a Mariá.',
  'Sou a copilota da sua agência.',
  'Cuido das suas viagens no sistema, no app, no WhatsApp, na sua IA e até no Muse.',
  'Me manda um áudio. Eu crio a viagem, lanço o pagamento e monto a proposta.',
]

const STAGE_W = 540
const STAGE_H = 560

const wrap = ref(null)
const scale = ref(1)
const phase = ref('idle')
const typed = ref('')
const talking = ref(false)
const waving = ref(false)
const run = ref(0)

let timers = []
let resizeObserver = null

function later(ms, fn) {
  timers.push(setTimeout(fn, ms))
}

function clearAll() {
  timers.forEach(clearTimeout)
  timers = []
}

function typeLine(index) {
  if (index >= LINES.length) {
    talking.value = false
    waving.value = true
    return
  }
  const text = LINES[index]
  typed.value = ''
  talking.value = true
  let i = 0
  const step = () => {
    i += 1
    typed.value = text.slice(0, i)
    if (i < text.length) {
      later(26, step)
      return
    }
    talking.value = false
    if (index === 0) waving.value = true
    later(index === LINES.length - 1 ? 0 : 1500, () => {
      if (index === 0) waving.value = false
      typeLine(index + 1)
    })
  }
  step()
}

function play() {
  clearAll()
  run.value += 1
  typed.value = ''
  talking.value = false
  waving.value = false
  phase.value = 'flying'
  later(2500, () => (phase.value = 'landed'))
  later(3000, () => (phase.value = 'hop'))
  later(3800, () => (phase.value = 'standing'))
  later(4200, () => typeLine(0))
}

function fit() {
  const el = wrap.value
  if (!el) return
  scale.value = Math.min(1, el.clientWidth / STAGE_W)
}

onMounted(() => {
  fit()
  resizeObserver = new ResizeObserver(fit)
  resizeObserver.observe(wrap.value)
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    phase.value = 'standing'
    typed.value = LINES[2]
    return
  }
  later(350, play)
})

onBeforeUnmount(() => {
  clearAll()
  if (resizeObserver) resizeObserver.disconnect()
})
</script>

<template>
  <div ref="wrap" class="scene-wrap" :style="{ height: `${STAGE_H * scale}px` }">
    <div class="stage" :style="{ width: `${STAGE_W}px`, height: `${STAGE_H}px`, transform: `translateX(-50%) scale(${scale})` }">
      <div class="cloud c1" />
      <div class="cloud c2" />
      <div class="cloud c3" />

      <div class="ground" />

      <div :key="run" class="rig" :class="phase">
        <svg class="plane plane-back" viewBox="0 0 480 200" aria-hidden="true">
          <path d="M44 74 L22 16 Q19 6 30 6 L62 6 Q72 6 78 14 L122 74 Z" fill="#2f7f83" />
          <path d="M30 6 L62 6 Q72 6 78 14 L84 22 L36 22 Z" fill="#f39b45" />
          <ellipse cx="318" cy="70" rx="64" ry="9" transform="rotate(-6 318 70)" fill="#2f7f83" />
        </svg>

        <div class="pilot">
          <Maria :wave="waving" :talking="talking" :bob="phase === 'standing'" :shadow="phase === 'standing'" />
        </div>

        <svg class="plane plane-front" viewBox="0 0 480 200" aria-hidden="true">
          <line x1="150" y1="150" x2="146" y2="176" stroke="#2a2e39" stroke-width="5" />
          <line x1="336" y1="150" x2="340" y2="176" stroke="#2a2e39" stroke-width="5" />
          <circle cx="146" cy="180" r="12" fill="#2a2e39" />
          <circle cx="340" cy="180" r="12" fill="#2a2e39" />
          <circle cx="146" cy="180" r="4" fill="#cfd6d6" />
          <circle cx="340" cy="180" r="4" fill="#cfd6d6" />
          <path d="M326 66 Q338 30 368 34 Q382 36 394 66 Z" fill="#dff3f3" stroke="#ffffff" stroke-width="3" opacity=".9" />
          <path d="M24 112 C24 80 50 66 90 66 L380 66 C430 66 468 88 468 113 C468 140 432 160 380 160 L90 160 C50 160 24 142 24 112 Z" fill="#4fa3a5" />
          <path d="M40 92 C52 74 70 70 92 70 L380 70 C410 70 440 80 456 96 C430 86 410 84 380 84 L92 84 C70 84 54 86 40 92 Z" fill="#7cc2c3" opacity=".7" />
          <path d="M26 120 L466 120 L464 130 L28 130 Z" fill="#ffffff" />
          <circle cx="392" cy="100" r="9" fill="#ffffff" />
          <circle cx="420" cy="100" r="9" fill="#ffffff" />
          <ellipse cx="236" cy="150" rx="104" ry="15" transform="rotate(3 236 150)" fill="#2f7f83" />
          <text x="120" y="111" class="plane-label">AgenteOffice</text>
          <circle cx="468" cy="113" r="10" fill="#f1c46b" />
          <ellipse class="prop" cx="476" cy="113" rx="5" ry="46" fill="#1f2027" opacity=".28" />
        </svg>
      </div>

      <transition name="bubble">
        <div v-if="typed" class="speech" :class="{ talking }">
          <span class="who">Mariá</span>
          <p>{{ typed }}<span v-if="talking" class="caret" /></p>
        </div>
      </transition>

      <button type="button" class="replay" @click="play">Ver de novo</button>
    </div>
  </div>
</template>

<style scoped>
.scene-wrap {
  position: relative;
  width: 100%;
}

.stage {
  position: absolute;
  left: 50%;
  top: 0;
  transform-origin: 50% 0;
}

.ground {
  position: absolute;
  left: 20px;
  right: 20px;
  bottom: 26px;
  height: 1px;
  background: linear-gradient(90deg, transparent, #cfe3e3 20%, #cfe3e3 80%, transparent);
}

.cloud {
  position: absolute;
  height: 26px;
  border-radius: 999px;
  background: #eef7f7;
  animation: drift 18s linear infinite;
}

.cloud::before,
.cloud::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  background: #eef7f7;
}

.cloud::before {
  width: 34px;
  height: 34px;
  left: 14px;
  top: -18px;
}

.cloud::after {
  width: 24px;
  height: 24px;
  left: 40px;
  top: -10px;
}

.c1 {
  width: 96px;
  top: 70px;
  left: 300px;
}

.c2 {
  width: 70px;
  top: 190px;
  left: 40px;
  animation-duration: 24s;
  opacity: 0.8;
}

.c3 {
  width: 120px;
  top: 300px;
  left: 420px;
  animation-duration: 30s;
  opacity: 0.7;
}

.rig {
  position: absolute;
  inset: 0;
}

.plane {
  position: absolute;
  left: 30px;
  top: 349px;
  width: 480px;
  height: 200px;
  overflow: visible;
}

.plane-label {
  font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
  font-weight: 800;
  font-size: 15px;
  fill: #ffffff;
  letter-spacing: -0.01em;
}

.prop {
  transform-box: fill-box;
  transform-origin: center;
  animation: spin 0.12s linear infinite;
}

.pilot {
  position: absolute;
  left: 140px;
  top: 230px;
  width: 260px;
  height: 303px;
  transform-origin: 50% 100%;
  transform: translate(0, -63px) scale(0.55);
}

.rig.flying {
  animation: fly-in 2.5s cubic-bezier(0.22, 0.8, 0.3, 1) both;
}

.rig.landed .plane,
.rig.landed .pilot {
  animation: settle 0.5s ease-out;
}

.rig.hop .pilot,
.rig.standing .pilot {
  z-index: 3;
}

.rig.hop .pilot {
  animation: hop 0.8s cubic-bezier(0.3, 0.7, 0.4, 1) forwards;
}

.rig.standing .pilot {
  transform: none;
}

.rig.hop .plane,
.rig.standing .plane {
  animation: take-off 1.8s cubic-bezier(0.55, 0, 0.8, 0.4) 0.25s forwards;
}

.speech {
  position: absolute;
  left: -10px;
  top: 128px;
  width: 290px;
  padding: 14px 18px 16px;
  background: #ffffff;
  border: 1px solid #d6e8e8;
  border-radius: 16px 16px 4px 16px;
  box-shadow: 0 18px 40px -18px rgba(17, 69, 82, 0.35);
  z-index: 4;
}

.speech::after {
  content: '';
  position: absolute;
  right: -9px;
  bottom: 12px;
  width: 16px;
  height: 16px;
  background: #ffffff;
  border-right: 1px solid #d6e8e8;
  border-bottom: 1px solid #d6e8e8;
  transform: rotate(-45deg);
}

.who {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: #2f7f83;
  margin-bottom: 4px;
}

.speech p {
  font-size: 17px;
  line-height: 1.45;
  color: #114552;
  min-height: 1.45em;
}

.caret {
  display: inline-block;
  width: 2px;
  height: 1em;
  margin-left: 2px;
  vertical-align: -2px;
  background: #4fa3a5;
  animation: caret 0.8s steps(1) infinite;
}

.bubble-enter-active {
  transition: opacity 0.3s ease, transform 0.35s cubic-bezier(0.3, 1.4, 0.5, 1);
}

.bubble-enter-from {
  opacity: 0;
  transform: translateY(10px) scale(0.92);
}

.replay {
  position: absolute;
  right: 10px;
  bottom: 0;
  font: 500 12px/1 'Inter', system-ui, sans-serif;
  color: #5b7f86;
  background: none;
  border: 0;
  padding: 6px 4px;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 3px;
}

@keyframes fly-in {
  0% { transform: translate(-820px, -330px) rotate(8deg); }
  65% { transform: translate(-70px, -26px) rotate(4deg); }
  86% { transform: translate(0, 0) rotate(-2.5deg); }
  100% { transform: translate(0, 0) rotate(0); }
}

@keyframes settle {
  0% { translate: 0 0; }
  40% { translate: 0 5px; }
  100% { translate: 0 0; }
}

@keyframes hop {
  0% { transform: translate(0, -63px) scale(0.55); }
  45% { transform: translate(-6px, -230px) scale(0.86); }
  80% { transform: translate(0, 6px) scale(1.05, 0.93); }
  100% { transform: translate(0, 0) scale(1); }
}

@keyframes take-off {
  0% { transform: translate(0, 0) rotate(0); }
  30% { transform: translate(140px, 0) rotate(0); }
  100% { transform: translate(980px, -420px) rotate(-14deg); opacity: 0.9; }
}

@keyframes spin {
  0%, 100% { transform: scaleY(1); }
  50% { transform: scaleY(0.15); }
}

@keyframes drift {
  0% { translate: 0 0; }
  50% { translate: -30px 0; }
  100% { translate: 0 0; }
}

@keyframes caret {
  50% { opacity: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .rig,
  .rig *,
  .cloud,
  .caret {
    animation: none !important;
  }

  .plane {
    display: none;
  }
}
</style>
