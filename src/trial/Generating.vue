<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Maria from '../components/Maria.vue'
import TrialScreen from './TrialScreen.vue'

const PASSOS_TEXTO = [
  'Lendo sua descrição…',
  'Montando voos, hotel e transfer…',
  'Calculando venda, custo e comissão…',
  'Criando a viagem dentro do seu sistema…',
]
const PASSOS_ARQUIVO = [
  'Abrindo a cotação da operadora…',
  'Extraindo voos, hotel e valores…',
  'Calculando venda, custo e comissão…',
  'Criando a viagem dentro do seu sistema…',
]

const props = defineProps({
  arquivo: { type: Boolean, default: false },
  pronto: { type: Boolean, default: true },
})

const emit = defineEmits(['done'])

const passos = computed(() => (props.arquivo ? PASSOS_ARQUIVO : PASSOS_TEXTO))
const atual = ref(0)
const animAcabou = computed(() => atual.value >= passos.value.length - 1)

let stepTimer = null
let doneTimer = null

function tick() {
  if (atual.value < passos.value.length - 1) {
    stepTimer = setTimeout(() => {
      atual.value += 1
      tick()
    }, 620)
  }
}

watch(
  [animAcabou, () => props.pronto],
  ([acabou, pronto]) => {
    clearTimeout(doneTimer)
    if (!acabou || !pronto) return
    doneTimer = setTimeout(() => emit('done'), 500)
  },
  { immediate: true },
)

onMounted(tick)

onBeforeUnmount(() => {
  clearTimeout(stepTimer)
  clearTimeout(doneTimer)
})
</script>

<template>
  <TrialScreen>
    <div class="gen">
      <div class="figure">
        <Maria expression="thinking" talking :bob="false" />
      </div>
      <div class="copy">
        <h1>{{ arquivo ? 'A Mariá está lendo a cotação' : 'A Mariá está montando sua viagem' }}</h1>
        <ol class="steps" aria-live="polite">
          <li
            v-for="(p, i) in passos"
            :key="p"
            :class="{ done: i < atual, current: i === atual }"
          >
            <span class="mark" aria-hidden="true">
              <svg v-if="i < atual" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                <path d="M5 12l5 5L20 7" />
              </svg>
            </span>
            <span class="label">{{ p }}</span>
            <span v-if="i < atual" class="sr-only">concluído</span>
          </li>
        </ol>
      </div>
    </div>
  </TrialScreen>
</template>

<style scoped>
.gen {
  display: flex;
  align-items: center;
  gap: clamp(24px, 5vw, 56px);
  max-width: 780px;
  width: 100%;
}

.figure {
  width: 220px;
  flex-shrink: 0;
}

h1 {
  font-size: clamp(1.5rem, 3vw, 2.1rem);
  font-weight: 800;
  color: var(--ink);
  margin-bottom: 26px;
}

.steps {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.steps li {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 16px;
  color: #b4c4c7;
  transition: color 0.25s;
}

.steps li.current {
  color: var(--ink);
  font-weight: 600;
}

.steps li.done {
  color: var(--ink-soft);
}

.mark {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 1.5px solid var(--green-line);
  display: grid;
  place-content: center;
  flex-shrink: 0;
  color: #ffffff;
  transition: background 0.25s, border-color 0.25s;
}

.done .mark {
  background: var(--green-deep);
  border-color: var(--green-deep);
}

.current .mark {
  border-color: var(--green);
  border-width: 2px;
  animation: pulse 1s ease-in-out infinite alternate;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

@keyframes pulse {
  from { box-shadow: 0 0 0 0 rgba(79, 163, 165, 0.35); }
  to { box-shadow: 0 0 0 6px rgba(79, 163, 165, 0); }
}

@media (max-width: 640px) {
  .gen {
    flex-direction: column;
    text-align: left;
    gap: 20px;
  }

  .figure {
    width: 150px;
  }

  h1 {
    text-align: center;
  }

  .steps li {
    font-size: 15px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .current .mark {
    animation: none;
  }
}
</style>
