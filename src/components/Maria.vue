<script setup>
import { computed } from 'vue'

const props = defineProps({
  expression: { type: String, default: 'happy' },
  wave: { type: Boolean, default: false },
  talking: { type: Boolean, default: false },
  bob: { type: Boolean, default: true },
  shadow: { type: Boolean, default: true },
})

const FILES = { happy: 'feliz', thinking: 'pensando', yay: 'deu-certo', back: 'costas' }
const src = computed(() => `/maria3d/${FILES[props.expression] || 'feliz'}.webp`)
</script>

<template>
  <div class="maria3d" role="img" aria-label="Mariá, a copilota de IA do AgenteOffice">
    <span v-if="shadow" class="shadow" />
    <img :src="src" alt="" :class="{ bob, wave, talking }" draggable="false" />
  </div>
</template>

<style scoped>
.maria3d {
  position: relative;
  width: 100%;
  aspect-ratio: 6 / 7;
}

img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: 50% 100%;
  transform-origin: 50% 100%;
  user-select: none;
}

img.bob {
  animation: bob 2.6s ease-in-out infinite;
}

img.wave {
  animation: wiggle 1.6s ease-in-out infinite;
}

img.talking {
  animation: talk 0.36s ease-in-out infinite alternate;
}

.shadow {
  position: absolute;
  left: 22%;
  right: 22%;
  bottom: -1.5%;
  height: 4.5%;
  border-radius: 50%;
  background: #e2ecec;
  animation: shadow 2.6s ease-in-out infinite;
}

@keyframes bob {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-2.2%); }
}

@keyframes wiggle {
  0%, 100% { transform: rotate(0) translateY(0); }
  25% { transform: rotate(-3deg) translateY(-1.5%); }
  75% { transform: rotate(3deg) translateY(-1.5%); }
}

@keyframes talk {
  from { transform: scale(1, 1); }
  to { transform: scale(1.015, 0.985); }
}

@keyframes shadow {
  0%, 100% { transform: scaleX(1); }
  50% { transform: scaleX(0.9); }
}

@media (prefers-reduced-motion: reduce) {
  img,
  .shadow {
    animation: none !important;
  }
}
</style>
