<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import Maria from '../components/Maria.vue'

const root = ref(null)
const seen = ref(false)
let observer = null

onMounted(() => {
  observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      seen.value = true
      observer.disconnect()
    },
    { threshold: 0.4 },
  )
  observer.observe(root.value)
})

onBeforeUnmount(() => observer && observer.disconnect())
</script>

<template>
  <section id="silencio" ref="root" class="silence" :class="{ seen }">
    <div class="page text">
      <p class="line l1">Você manda o <span>orçamento</span>.</p>
      <p class="line l2">O cliente manda</p>
      <p class="big">SILÊNCIO.</p>
      <p class="line l3">Proposta bonita, no tempo certo e com alguém lembrando de cobrar a resposta muda isso.</p>
    </div>
    <div class="horizon" aria-hidden="true">
      <div class="peek">
        <Maria :shadow="false" :bob="false" />
      </div>
      <div class="clouds" />
    </div>
  </section>
</template>

<style scoped>
.silence {
  position: relative;
  padding: 120px 0 0;
  background: linear-gradient(180deg, #ffffff 0%, #eef7f6 100%);
  overflow: hidden;
  text-align: center;
}

.line {
  font-family: var(--display);
  font-weight: 700;
  font-size: clamp(1.7rem, 3.6vw, 2.8rem);
  letter-spacing: -0.03em;
  color: var(--ink);
  opacity: 0;
  transform: translateY(14px);
  transition: opacity 0.6s ease, transform 0.6s ease;
}

.line span {
  color: var(--green-deep);
  text-decoration: underline;
  text-decoration-thickness: 3px;
  text-underline-offset: 8px;
  text-decoration-color: var(--green);
}

.l2 {
  margin-top: 6px;
  transition-delay: 0.25s;
}

.big {
  margin-top: 0.22em;
  font-family: var(--display);
  font-weight: 800;
  font-size: clamp(4.5rem, 15vw, 12rem);
  letter-spacing: -0.06em;
  line-height: 1;
  color: var(--green-deep);
  opacity: 0;
  filter: blur(14px);
  transform: scale(1.06);
  transition: opacity 0.9s ease 0.55s, filter 0.9s ease 0.55s, transform 0.9s ease 0.55s;
}

.l3 {
  max-width: 640px;
  margin: 26px auto 0;
  font-family: var(--body);
  font-weight: 400;
  font-size: 18px;
  letter-spacing: 0;
  line-height: 1.55;
  color: var(--ink-soft);
  transition-delay: 1.1s;
}

.seen .line,
.seen .big {
  opacity: 1;
  transform: none;
  filter: none;
}

.horizon {
  position: relative;
  height: 210px;
  margin-top: 40px;
}

.peek {
  position: absolute;
  left: 50%;
  bottom: 30px;
  width: 210px;
  translate: -50% 62%;
  transition: translate 1s cubic-bezier(0.3, 1.3, 0.5, 1) 1.4s;
}

.seen .peek {
  translate: -50% 10%;
}

.clouds {
  position: absolute;
  left: -5%;
  right: -5%;
  bottom: 0;
  height: 110px;
  background:
    radial-gradient(circle at 6% 100%, #ffffff 0 70px, transparent 71px),
    radial-gradient(circle at 16% 80%, #ffffff 0 62px, transparent 63px),
    radial-gradient(circle at 27% 95%, #ffffff 0 74px, transparent 75px),
    radial-gradient(circle at 38% 78%, #ffffff 0 58px, transparent 59px),
    radial-gradient(circle at 50% 70%, #ffffff 0 80px, transparent 81px),
    radial-gradient(circle at 62% 82%, #ffffff 0 62px, transparent 63px),
    radial-gradient(circle at 73% 92%, #ffffff 0 72px, transparent 73px),
    radial-gradient(circle at 85% 80%, #ffffff 0 60px, transparent 61px),
    radial-gradient(circle at 96% 98%, #ffffff 0 76px, transparent 77px),
    linear-gradient(#ffffff, #ffffff) bottom / 100% 50px no-repeat;
}

@media (prefers-reduced-motion: reduce) {
  .line,
  .big,
  .peek {
    transition: none;
  }
}
</style>
