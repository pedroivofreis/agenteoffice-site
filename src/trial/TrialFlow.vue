<script setup>
import { onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import Maria from '../components/Maria.vue'
import TrialScreen from './TrialScreen.vue'
import Chat from './Chat.vue'
import Generating from './Generating.vue'
import Preview from './Preview.vue'
import Onboarding from './Onboarding.vue'
import { analisar, gerarViagem, montarDeExtracao, CREDITOS_INICIAIS, CUSTO_VIAGEM } from './mock.js'
import { extrairArquivo, urlDoApp } from './api.js'
import { extrairTextoPdf } from './pdf.js'
import { trackMeta } from '../lib/metaPixel.js'
import { trackFunnel } from '../lib/telemetry.js'

const STORAGE = 'ao_trial'
const STORAGE_CONTA = 'ao_trial_conta'
const APP_URL = import.meta.env.VITE_APP_URL || 'https://app.agenteoffice.com.br'

const props = defineProps({
  inicio: { type: Object, required: true },
})

const emit = defineEmits(['fechar'])

const tela = ref(null)
const viagem = shallowRef(null)
const lead = ref({ email: '', agencia: '', whats: '' })
const creditos = ref(CREDITOS_INICIAIS)
const conta = ref(null)
const erroArquivo = ref('')
const root = ref(null)
const arquivo = props.inicio.tipo === 'arquivo'
let custoPendente = 0
let iniciado = false
let overflowAnterior = ''

function persistir(l, c) {
  try {
    localStorage.setItem(STORAGE, JSON.stringify({ lead: l, creditos: c }))
  } catch {}
}

function debitar(custo, l = lead.value) {
  if (l.email) {
    const novo = Math.max(0, creditos.value - custo)
    creditos.value = novo
    persistir(l, novo)
  } else {
    custoPendente = custo
  }
}

function lerImagem(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Não foi possível abrir esta imagem.'))
    reader.readAsDataURL(file)
  })
}

async function processarArquivo(l) {
  erroArquivo.value = ''
  tela.value = 'generating'
  const file = props.inicio.valor
  try {
    const isImagem = String(file.type || '').startsWith('image/')
    let payload
    if (isImagem) {
      payload = { tipo: 'imagem', conteudo: await lerImagem(file) }
    } else {
      const texto = await extrairTextoPdf(file)
      if (texto.trim().length < 40) {
        throw new Error('Quase nenhum texto neste PDF (costuma ser só imagem escaneada). Tente enviar um print ou foto da cotação.')
      }
      payload = { tipo: 'texto', conteudo: texto }
    }
    const extraido = await extrairArquivo({ ...payload, nomeArquivo: file.name })
    viagem.value = montarDeExtracao(extraido, file.name)
    debitar(CUSTO_VIAGEM, l)
  } catch (e) {
    erroArquivo.value = e.message || 'Não foi possível ler este documento.'
    tela.value = 'erro-arquivo'
  }
}

function iniciar() {
  if (iniciado) return
  iniciado = true
  trackMeta('ViewContent', { content_name: 'monte-a-viagem' })
  trackFunnel('teste_iniciado')
  let l = lead.value
  try {
    const salvo = JSON.parse(localStorage.getItem(STORAGE) || 'null')
    if (salvo) {
      l = salvo.lead
      lead.value = salvo.lead
      creditos.value = Math.min(salvo.creditos, CREDITOS_INICIAIS)
    }
  } catch {}
  try {
    const contaSalva = JSON.parse(localStorage.getItem(STORAGE_CONTA) || 'null')
    if (contaSalva?.access_token) conta.value = contaSalva
  } catch {}

  if (arquivo) {
    processarArquivo(l)
  } else if (analisar(props.inicio.valor).precisaChat) {
    tela.value = 'chat'
  } else {
    viagem.value = gerarViagem(props.inicio.valor)
    debitar(CUSTO_VIAGEM, l)
    tela.value = 'generating'
  }
}

function onChatCompleto(fraseFinal) {
  viagem.value = gerarViagem(fraseFinal)
  debitar(CUSTO_VIAGEM)
  tela.value = 'generating'
}

function onUnlockEmail(email) {
  trackMeta('Lead', { content_name: 'monte-a-viagem' })
  const novo = { ...lead.value, email }
  lead.value = novo
  const c = CREDITOS_INICIAIS - custoPendente
  custoPendente = 0
  creditos.value = c
  persistir(novo, c)
  tela.value = 'onboarding'
}

function onContaCriada({ agencia, whats, conta: contaNova }) {
  trackMeta('CompleteRegistration', { content_name: 'monte-a-viagem' })
  trackFunnel('teste_concluido')
  const novo = { ...lead.value, agencia, whats }
  lead.value = novo
  creditos.value = contaNova.creditos
  persistir(novo, contaNova.creditos)
  conta.value = contaNova
  try {
    localStorage.setItem(STORAGE_CONTA, JSON.stringify(contaNova))
  } catch {}
}

function onEntrarNoApp() {
  if (conta.value?.access_token) window.location.href = urlDoApp(conta.value)
  else tela.value = 'onboarding'
}

function onOnboardingFalhou({ agencia, whats }) {
  const novo = { ...lead.value, agencia, whats }
  lead.value = novo
  persistir(novo, creditos.value)
  window.location.href = `${APP_URL}/app/dashboard`
}

function fechar() {
  emit('fechar')
}

onMounted(() => {
  overflowAnterior = document.body.style.overflow
  document.body.style.overflow = 'hidden'
  iniciar()
  root.value?.focus({ preventScroll: true })
})

onBeforeUnmount(() => {
  document.body.style.overflow = overflowAnterior
})
</script>

<template>
  <div
    ref="root"
    class="trial-overlay"
    role="dialog"
    aria-modal="true"
    aria-label="Monte a viagem do seu cliente"
    tabindex="-1"
  >
    <Chat v-if="tela === 'chat'" :texto-inicial="inicio.valor" @completo="onChatCompleto" @voltar="fechar" />
    <Generating v-else-if="tela === 'generating'" :arquivo="arquivo" :pronto="!!viagem" @done="tela = 'preview'" />
    <TrialScreen v-else-if="tela === 'erro-arquivo'" back-label="Voltar pro site" @back="fechar">
      <div class="erro">
        <div class="figure">
          <Maria expression="thinking" :bob="false" />
        </div>
        <h1>Não consegui ler esse arquivo</h1>
        <p role="alert">{{ erroArquivo }}</p>
        <button type="button" class="btn btn-primary retry" @click="processarArquivo(lead)">Tentar de novo</button>
      </div>
    </TrialScreen>
    <Preview
      v-else-if="tela === 'preview'"
      :viagem="viagem"
      :lead="lead"
      @unlock-email="onUnlockEmail"
      @entrar="onEntrarNoApp"
      @voltar="fechar"
    />
    <Onboarding
      v-else-if="tela === 'onboarding'"
      :email="lead.email"
      :viagem="viagem"
      @pronto="onContaCriada"
      @falhou="onOnboardingFalhou"
      @voltar="tela = 'preview'"
    />
  </div>
</template>

<style scoped>
.trial-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  overflow-y: auto;
  overscroll-behavior: contain;
  background: #ffffff;
  color: var(--ink);
  font-family: var(--body);
}

.trial-overlay:focus {
  outline: none;
}

.erro {
  max-width: 440px;
  text-align: center;
}

.figure {
  width: 160px;
  margin: 0 auto 18px;
}

h1 {
  font-size: clamp(1.5rem, 3vw, 2rem);
  font-weight: 800;
  color: var(--ink);
  margin-bottom: 12px;
}

p {
  font-size: 16px;
  line-height: 1.55;
  color: var(--ink-soft);
  margin-bottom: 26px;
}

.retry {
  height: 52px;
  padding: 0 28px;
  font-size: 16px;
}
</style>
