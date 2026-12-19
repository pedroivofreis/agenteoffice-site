<script setup>
import { nextTick, onMounted, ref } from 'vue'
import Maria from '../components/Maria.vue'
import TrialScreen from './TrialScreen.vue'
import { analisar } from './mock.js'
import { conversar, iaDisponivel } from './ia.js'

const PERGUNTAS = {
  destino: { p: 'Adorei! Pra onde é a viagem?', chips: ['Porto de Galinhas', 'Orlando', 'Gramado'] },
  quando: { p: 'E quando eles querem ir? Pode ser o mês, e por quantas noites.', chips: ['7 noites em setembro', 'Férias de julho, 10 dias', 'Réveillon'] },
  pax: { p: 'Quantas pessoas vão?', chips: ['Casal', '2 adultos e 2 crianças', '4 pessoas'] },
  venda: { p: 'Qual o valor de venda pro cliente? Pode ser aproximado.', chips: ['R$ 5 mil', 'R$ 9 mil', 'R$ 15 mil'] },
  custo: { p: 'Última: tem o custo na operadora? Se não tiver, eu estimo sua comissão.', chips: ['Pular — pode estimar'] },
}

const props = defineProps({
  textoInicial: { type: String, required: true },
})

const emit = defineEmits(['completo', 'voltar'])

const msgs = ref([])
const chips = ref([])
const input = ref('')
const pensando = ref(false)
const scroller = ref(null)
const campo = ref(null)
const estado = { usandoIA: iaDisponivel, acumulado: props.textoInicial, custoPerguntado: false, msgs: [] }
let iniciado = false

function rolar() {
  nextTick(() => {
    requestAnimationFrame(() => {
      scroller.value?.scrollTo({ top: scroller.value.scrollHeight, behavior: 'smooth' })
    })
  })
}

function pushMsg(m) {
  estado.msgs = [...estado.msgs, m]
  msgs.value = estado.msgs
  rolar()
}

function perguntar(p, c) {
  pushMsg({ de: 'maria', texto: p })
  chips.value = c || []
  pensando.value = false
  nextTick(() => campo.value?.focus({ preventScroll: true }))
}

function proximaLocal() {
  const a = analisar(estado.acumulado)
  if (a.faltantes.length === 0 && a.custoFalta && !estado.custoPerguntado) {
    estado.custoPerguntado = true
    perguntar(PERGUNTAS.custo.p, PERGUNTAS.custo.chips)
    return
  }
  if (a.faltantes.length === 0) {
    emit('completo', estado.acumulado)
    return
  }
  const q = PERGUNTAS[a.faltantes[0]]
  perguntar(q.p, q.chips)
}

async function avancar() {
  pensando.value = true
  chips.value = []
  rolar()
  if (estado.usandoIA) {
    const resp = await conversar(estado.msgs)
    if (resp === null) {
      estado.usandoIA = false
      proximaLocal()
      return
    }
    if (resp.completo) {
      pushMsg({ de: 'maria', texto: 'Perfeito! Já estou montando tudo aqui.' })
      setTimeout(() => emit('completo', resp.frase || estado.acumulado), 700)
      return
    }
    perguntar(resp.pergunta, resp.sugestoes)
  } else {
    proximaLocal()
  }
}

function responder(texto) {
  const t = (texto ?? input.value).trim()
  if (!t || pensando.value) return
  input.value = ''
  pushMsg({ de: 'usuario', texto: t })
  if (!/^pular/i.test(t)) estado.acumulado += ', ' + t
  avancar()
}

onMounted(() => {
  if (iniciado) return
  iniciado = true
  pushMsg({ de: 'usuario', texto: props.textoInicial })
  avancar()
})
</script>

<template>
  <TrialScreen back-label="Voltar pro site" @back="emit('voltar')">
    <div class="wrap">
      <div class="side">
        <div class="figure">
          <Maria :expression="pensando ? 'thinking' : 'happy'" :talking="pensando" />
        </div>
        <p class="side-note">Faltam só alguns detalhes pra sua proposta ficar pronta.</p>
      </div>

      <section class="chat" aria-label="Conversa com a Mariá">
        <header class="chat-head">
          <img src="/maria3d/avatar.webp" alt="" class="avatar" />
          <div class="who">
            <strong>Mariá</strong>
            <span>{{ pensando ? 'digitando…' : 'online' }}</span>
          </div>
        </header>

        <div ref="scroller" class="msgs" role="log" aria-live="polite">
          <div v-for="(m, i) in msgs" :key="i" class="row" :class="m.de">
            <img v-if="m.de === 'maria'" src="/maria3d/avatar.webp" alt="" class="bubble-avatar" />
            <div class="bubble"><span class="sr-only">{{ m.de === 'maria' ? 'Mariá: ' : 'Você: ' }}</span>{{ m.texto }}</div>
          </div>
          <div v-if="pensando" class="row maria">
            <img src="/maria3d/avatar.webp" alt="" class="bubble-avatar" />
            <div class="bubble typing" aria-label="Mariá está digitando">
              <span /><span /><span />
            </div>
          </div>
        </div>

        <div v-if="chips.length" class="chips">
          <button v-for="c in chips" :key="c" type="button" class="chip" @click="responder(c)">{{ c }}</button>
        </div>

        <form class="composer" @submit.prevent="responder()">
          <label for="trial-chat-input" class="sr-only">Sua resposta para a Mariá</label>
          <input
            id="trial-chat-input"
            ref="campo"
            v-model="input"
            enterkeyhint="send"
            autocomplete="off"
            :disabled="pensando"
            placeholder="Responda aqui…"
          />
          <button type="submit" class="send" aria-label="Enviar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M3 20v-6l8-2-8-2V4l19 8z" />
            </svg>
          </button>
        </form>
      </section>

      <p class="mobile-note">Faltam só alguns detalhes pra sua proposta ficar pronta.</p>
    </div>
  </TrialScreen>
</template>

<style scoped>
.wrap {
  display: flex;
  align-items: center;
  gap: clamp(24px, 4vw, 48px);
  width: 100%;
  max-width: 900px;
}

.side {
  width: 250px;
  flex-shrink: 0;
  text-align: center;
}

.figure {
  width: 100%;
}

.side-note {
  margin-top: 18px;
  font-size: 15px;
  line-height: 1.5;
  color: var(--ink-soft);
}

.chat {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  height: min(620px, calc(100dvh - 150px));
  border: 1px solid var(--green-line);
  border-radius: var(--radius);
  background: #ffffff;
  overflow: hidden;
}

.chat-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--green-line);
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  background: var(--green-soft);
}

.who {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
}

.who strong {
  font-family: var(--display);
  font-size: 15px;
  color: var(--ink);
}

.who span {
  font-size: 12.5px;
  color: var(--muted);
}

.msgs {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: var(--bg-tint);
}

.row {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  max-width: 86%;
}

.row.usuario {
  align-self: flex-end;
}

.row.maria {
  align-self: flex-start;
}

.bubble-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  object-fit: cover;
  background: var(--green-soft);
  flex-shrink: 0;
}

.bubble {
  padding: 10px 14px;
  font-size: 15px;
  line-height: 1.45;
  border-radius: 16px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.usuario .bubble {
  background: var(--green-deep);
  color: #ffffff;
  border-bottom-right-radius: 4px;
}

.maria .bubble {
  background: #ffffff;
  color: var(--ink);
  border: 1px solid var(--green-line);
  border-bottom-left-radius: 4px;
}

.typing {
  display: flex;
  gap: 4px;
  padding: 14px 16px;
}

.typing span {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--green);
  opacity: 0.35;
  animation: dot 1s ease-in-out infinite;
}

.typing span:nth-child(2) {
  animation-delay: 0.15s;
}

.typing span:nth-child(3) {
  animation-delay: 0.3s;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 10px 16px 4px;
  background: var(--bg-tint);
}

.chip {
  font: 500 13.5px/1.2 var(--body);
  color: var(--green-deep);
  background: #ffffff;
  border: 1px solid var(--green-line);
  border-radius: 999px;
  padding: 8px 14px;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s;
}

.chip:hover {
  border-color: var(--green);
  background: var(--green-soft);
}

.composer {
  display: flex;
  gap: 8px;
  padding: 12px 14px 14px;
  background: var(--bg-tint);
}

.composer input {
  flex: 1;
  min-width: 0;
  height: 46px;
  padding: 0 16px;
  border: 1.5px solid var(--green-line);
  border-radius: 999px;
  font: 400 15px var(--body);
  color: var(--ink);
  background: #ffffff;
  outline: none;
}

.composer input:focus {
  border-color: var(--green-deep);
}

.composer input:disabled {
  background: #f3f6f6;
}

.send {
  width: 46px;
  height: 46px;
  flex-shrink: 0;
  border: none;
  border-radius: 50%;
  background: var(--green-deep);
  color: #ffffff;
  display: grid;
  place-content: center;
  cursor: pointer;
  transition: background 0.2s;
}

.send:hover {
  background: #246c70;
}

.chip:focus-visible,
.send:focus-visible {
  outline: 2px solid var(--green-deep);
  outline-offset: 2px;
}

.mobile-note {
  display: none;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

@keyframes dot {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 1; }
}

@media (max-width: 760px) {
  .wrap {
    flex-direction: column;
    gap: 12px;
  }

  .side {
    display: none;
  }

  .chat {
    flex: none;
    width: 100%;
    height: calc(100dvh - 150px);
    min-height: 420px;
  }

  .mobile-note {
    display: block;
    font-size: 13.5px;
    color: var(--ink-soft);
    text-align: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  .typing span {
    animation: none;
    opacity: 0.6;
  }
}
</style>
