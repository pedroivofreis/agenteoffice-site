<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import BrowserFrame from '../components/BrowserFrame.vue'
import { AGENCIES } from '../lib/content.js'

const box = ref(null)
const tilt = ref(16)
let frame = 0

function measure() {
  frame = 0
  const el = box.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const progress = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / (window.innerHeight * 0.9)))
  tilt.value = 16 * (1 - progress)
}

function onScroll() {
  if (!frame) frame = requestAnimationFrame(measure)
}

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    tilt.value = 0
    return
  }
  measure()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  if (frame) cancelAnimationFrame(frame)
})
</script>

<template>
  <section id="produto" class="peek">
    <div ref="box" class="page stage">
      <div class="tilt" :style="{ transform: `perspective(1600px) rotateX(${tilt}deg) scale(${1 - tilt / 160})` }">
        <BrowserFrame src="/telas/pipeline.webp" alt="Funil de viagens do AgenteOffice com a foto de cada destino" url="app.agenteoffice.com.br/viagens" />
      </div>
    </div>
    <div class="page agencies">
      <span>Agências e parceiros que já embarcaram conosco</span>
      <ul>
        <li v-for="a in AGENCIES" :key="a.src"><img :src="a.src" :alt="a.alt" :class="{ small: a.small }" /></li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.peek {
  padding: 8px 0 72px;
  background: linear-gradient(180deg, var(--bg-tint) 0%, #ffffff 70%);
}

.stage {
  max-width: 1080px;
}

.tilt {
  transform-origin: 50% 100%;
  will-change: transform;
}

.agencies {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 28px;
  margin-top: 48px;
  flex-wrap: wrap;
}

.agencies span {
  font-size: 14px;
  color: var(--muted);
}

.agencies ul {
  list-style: none;
  display: flex;
  align-items: center;
  gap: 28px;
}

.agencies img {
  height: 46px;
  width: auto;
  filter: grayscale(1);
  opacity: 0.7;
  transition: filter 0.2s, opacity 0.2s;
}

.agencies img.small {
  height: 30px;
}

.agencies img:hover {
  filter: none;
  opacity: 1;
}
</style>
