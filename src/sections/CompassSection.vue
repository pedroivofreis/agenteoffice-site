<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import Maria from '../components/Maria.vue'
import BrowserFrame from '../components/BrowserFrame.vue'
import { COMPASS } from '../lib/content.js'

const SIZE = 560
const C = SIZE / 2
const R = 228
const STEP = Math.PI / 4

const root = ref(null)
const canvas = ref(null)
const active = ref(0)
const turns = ref(0)
const paused = ref(false)
const formed = ref(false)

const current = computed(() => COMPASS[active.value])
const needleAngle = computed(() => turns.value * 45)

function seeded(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function starPolygon(points, tip, inner, offset) {
  const list = []
  for (let i = 0; i < points * 2; i += 1) {
    const a = offset + (i * Math.PI) / points
    const r = i % 2 === 0 ? tip : inner
    list.push([C + r * Math.sin(a), C - r * Math.cos(a)])
  }
  return list
}

function inside(poly, x, y) {
  let hit = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit
  }
  return hit
}

function armOf(x, y) {
  const a = Math.atan2(x - C, -(y - C))
  return ((Math.round(a / STEP) % 8) + 8) % 8
}

function sideOf(x, y, arm) {
  const a = arm * STEP
  return Math.sin(a) * (y - C) + Math.cos(a) * (x - C) > 0
}

function buildParticles() {
  const rand = seeded(20261211)
  const main = starPolygon(4, R, R * 0.17, 0)
  const diag = starPolygon(4, R * 0.64, R * 0.12, Math.PI / 4)
  const list = []
  const add = (x, y, layer) => {
    const arm = armOf(x, y)
    const dark = sideOf(x, y, arm)
    const palette = {
      main: dark ? '#1b4a57' : '#2f7f83',
      diag: dark ? '#4fa3a5' : '#86c7c8',
      ring: '#a9d6d6',
      fine: '#cfe7e7',
    }
    const a = rand() * Math.PI * 2
    const r = R * (0.9 + rand() * 0.9)
    list.push({
      tx: x,
      ty: y,
      sx: C + Math.cos(a) * r,
      sy: C + Math.sin(a) * r,
      color: palette[layer],
      size: layer === 'main' ? 1.9 : layer === 'diag' ? 1.7 : 1.4,
      arm: layer === 'main' || layer === 'diag' ? arm : -1,
      far: Math.hypot(x - C, y - C) > R * 0.2,
      delay: rand() * 0.45,
      phase: rand() * Math.PI * 2,
      glow: 0,
    })
  }
  const fill = (count, test, layer) => {
    let made = 0
    let guard = 0
    while (made < count && guard < count * 80) {
      guard += 1
      const x = C - R - 10 + rand() * (2 * R + 20)
      const y = C - R - 10 + rand() * (2 * R + 20)
      if (!test(x, y)) continue
      add(x, y, layer)
      made += 1
    }
  }
  fill(1100, (x, y) => inside(main, x, y), 'main')
  fill(520, (x, y) => inside(diag, x, y) && !inside(main, x, y), 'diag')
  fill(700, (x, y) => {
    const d = Math.hypot(x - C, y - C)
    return d > R * 0.76 && d < R * 0.84 && !inside(main, x, y)
  }, 'ring')
  fill(220, (x, y) => {
    const d = Math.hypot(x - C, y - C)
    return d > R * 0.6 && d < R * 0.625 && !inside(main, x, y) && !inside(diag, x, y)
  }, 'fine')
  return list
}

const particles = buildParticles()
let ctx = null
let frame = 0
let startAt = 0
let timer = 0
let observer = null
const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function draw(now) {
  const t = startAt ? Math.min(1, (now - startAt) / 2200) : 0
  ctx.clearRect(0, 0, SIZE, SIZE)
  for (const p of particles) {
    const local = Math.max(0, Math.min(1, (t * 1.45 - p.delay) / 1))
    const e = 1 - Math.pow(1 - local, 3)
    const wobble = local >= 1 ? Math.sin(now / 900 + p.phase) * 0.7 : 0
    const x = p.sx + (p.tx - p.sx) * e + wobble
    const y = p.sy + (p.ty - p.sy) * e + wobble * 0.6
    const target = formed.value && p.arm === active.value && p.far ? 1 : 0
    p.glow += (target - p.glow) * 0.08
    ctx.globalAlpha = (0.25 + 0.75 * e) * (0.62 + 0.38 * p.glow)
    ctx.fillStyle = p.color
    ctx.beginPath()
    ctx.arc(x, y, p.size + p.glow * 0.5, 0, Math.PI * 2)
    ctx.fill()
    if (p.glow > 0.04) {
      ctx.globalAlpha = p.glow * 0.85
      ctx.fillStyle = '#f39b45'
      ctx.beginPath()
      ctx.arc(x, y, p.size + 0.4, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.globalAlpha = 1
  if (t >= 1 && !formed.value) formed.value = true
  frame = requestAnimationFrame(draw)
}

function go(index) {
  let delta = (index - active.value + 8) % 8
  if (delta > 4) delta -= 8
  turns.value += delta
  active.value = index
}

function tick() {
  if (paused.value || document.hidden || !formed.value) return
  go((active.value + 1) % 8)
}

function labelStyle(i) {
  const a = i * STEP
  const r = R * 1.13
  return {
    left: `${((C + r * Math.sin(a)) / SIZE) * 100}%`,
    top: `${((C - r * Math.cos(a)) / SIZE) * 100}%`,
  }
}

onMounted(() => {
  const el = canvas.value
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  el.width = SIZE * dpr
  el.height = SIZE * dpr
  ctx = el.getContext('2d')
  ctx.scale(dpr, dpr)
  if (reduced) {
    startAt = performance.now() - 5000
    formed.value = true
    draw(performance.now())
    cancelAnimationFrame(frame)
    return
  }
  frame = requestAnimationFrame(draw)
  observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting || startAt) return
      startAt = performance.now()
      observer.disconnect()
      observer = null
    },
    { threshold: 0.35 },
  )
  observer.observe(root.value)
  timer = setInterval(tick, 4200)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  clearInterval(timer)
  if (observer) observer.disconnect()
})
</script>

<template>
  <section id="bussola" ref="root" class="section compass-section">
    <div class="page">
      <div class="section-head">
        <span class="eyebrow">A bússola da sua agência</span>
        <h2>Tudo aponta para a viagem. E a Mariá aponta o caminho.</h2>
        <p>A Mariá é a copilota da agência. Ela fica no centro de tudo e aponta para o que você precisa agora. Toque numa direção.</p>
      </div>

      <div class="layout" @mouseenter="paused = true" @mouseleave="paused = false">
        <div class="rose">
          <canvas ref="canvas" class="dots" aria-hidden="true" />
          <svg class="needle" viewBox="0 0 560 560" aria-hidden="true" :class="{ on: formed }">
            <g :style="{ transform: `rotate(${needleAngle}deg)` }">
              <path d="M280 104 L292 280 L280 296 L268 280 Z" fill="#f39b45" />
              <path d="M280 104 L280 296 L268 280 Z" fill="#e0822b" />
            </g>
          </svg>
          <div class="hub" :class="{ on: formed }">
            <Maria :shadow="false" :bob="false" />
          </div>
          <button
            v-for="(point, i) in COMPASS"
            :key="point.id"
            type="button"
            class="point"
            :class="{ active: active === i, main: i % 2 === 0, on: formed }"
            :style="labelStyle(i)"
            @click="go(i)"
          >
            {{ point.label }}
          </button>
        </div>

        <div class="detail">
          <transition name="fade" mode="out-in">
            <div :key="current.id" class="detail-inner">
              <span class="eyebrow">{{ current.label }}</span>
              <h3>{{ current.title }}</h3>
              <p>{{ current.text }}</p>
              <BrowserFrame :src="current.image" :alt="`Tela de ${current.label} do AgenteOffice`" />
            </div>
          </transition>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.compass-section {
  overflow: hidden;
}

.layout {
  display: grid;
  grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
  gap: 56px;
  align-items: center;
}

.rose {
  position: relative;
  width: 100%;
  max-width: 560px;
  aspect-ratio: 1;
  margin: 0 auto;
}

.dots,
.needle {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.needle {
  opacity: 0;
  transition: opacity 0.6s ease 0.2s;
}

.needle.on {
  opacity: 1;
}

.needle g {
  transform-origin: 280px 280px;
  transition: transform 0.9s cubic-bezier(0.34, 1.4, 0.5, 1);
}

.hub {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 21%;
  aspect-ratio: 1;
  translate: -50% -50%;
  display: grid;
  place-items: center;
  padding: 2.2% 3%;
  border-radius: 50%;
  background: #ffffff;
  border: 1px solid #d6e8e8;
  box-shadow: 0 16px 34px -14px rgba(17, 69, 82, 0.4);
  scale: 0.4;
  opacity: 0;
  transition: scale 0.6s cubic-bezier(0.3, 1.5, 0.5, 1), opacity 0.4s ease;
}

.hub.on {
  scale: 1;
  opacity: 1;
}

.point {
  position: absolute;
  translate: -50% -50%;
  padding: 6px 12px;
  border: 1px solid #d6e8e8;
  border-radius: 999px;
  background: #ffffff;
  font: 600 12.5px/1 var(--body);
  color: var(--ink-soft);
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.5s ease, background 0.25s, color 0.25s, border-color 0.25s, scale 0.25s;
}

.point.on {
  opacity: 1;
}

.point.main {
  font-size: 13.5px;
  color: var(--ink);
}

.point:hover {
  border-color: var(--green);
}

.point.active {
  background: var(--ink);
  border-color: var(--ink);
  color: #ffffff;
  scale: 1.08;
}

.detail h3 {
  margin-top: 12px;
  font-size: clamp(1.6rem, 2.6vw, 2.1rem);
}

.detail p {
  margin: 12px 0 24px;
  font-size: 17px;
  line-height: 1.55;
  color: var(--ink-soft);
  max-width: 520px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease, transform 0.35s ease;
}

.fade-enter-from {
  opacity: 0;
  transform: translateX(16px);
}

.fade-leave-to {
  opacity: 0;
  transform: translateX(-10px);
}

@media (max-width: 960px) {
  .layout {
    grid-template-columns: 1fr;
    gap: 32px;
  }

  .rose {
    max-width: 420px;
  }

  .point {
    font-size: 11px;
    padding: 5px 9px;
  }

  .point.main {
    font-size: 12px;
  }
}
</style>
