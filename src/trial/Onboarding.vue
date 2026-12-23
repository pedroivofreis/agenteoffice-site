<script setup>
import { nextTick, onMounted, ref } from 'vue'
import Maria from '../components/Maria.vue'
import TrialScreen from './TrialScreen.vue'
import { criarContaTrial, urlDoApp } from './api.js'
import { maskPhoneBR } from '../lib/masks.js'
import { phoneError } from '../lib/validation.js'

const APP_URL = import.meta.env.VITE_APP_URL || 'https://app.agenteoffice.com.br'

const props = defineProps({
  email: { type: String, required: true },
  viagem: { type: Object, required: true },
})

const emit = defineEmits(['pronto', 'falhou', 'voltar'])

const agencia = ref('')
const whats = ref('')
const erro = ref('')
const whatsInvalid = ref(false)
const enviando = ref(false)
const conta = ref(null)
const agenciaInput = ref(null)

function whatsError(v) {
  return String(v || '').trim() ? phoneError(v) : 'Informe o WhatsApp com DDD'
}

function onWhats(event) {
  whats.value = maskPhoneBR(event.target.value)
  event.target.value = whats.value
  if (whatsInvalid.value) {
    erro.value = whatsError(whats.value)
    whatsInvalid.value = !!erro.value
  } else {
    erro.value = ''
  }
}

function checkWhats() {
  if (!whats.value.trim()) return
  erro.value = whatsError(whats.value)
  whatsInvalid.value = !!erro.value
}

async function criar() {
  if (enviando.value) return
  const nome = agencia.value.trim()
  if (nome.length < 2) {
    erro.value = 'Digite o nome da sua agência'
    return
  }
  const invalid = whatsError(whats.value)
  if (invalid) {
    erro.value = invalid
    whatsInvalid.value = true
    return
  }
  erro.value = ''
  enviando.value = true
  try {
    const res = await criarContaTrial({ email: props.email, agencia: nome, whatsapp: whats.value.trim(), viagem: props.viagem })
    conta.value = res
    emit('pronto', { agencia: nome, whats: whats.value.trim(), conta: res })
  } catch (e) {
    if (e.status === 409) {
      erro.value = 'Você já tem conta com esse e-mail. É só entrar.'
      conta.value = { jaExiste: true }
    } else {
      erro.value = ''
      emit('falhou', { agencia: nome, whats: whats.value.trim() })
    }
  } finally {
    enviando.value = false
  }
}

onMounted(() => nextTick(() => agenciaInput.value?.focus({ preventScroll: true })))
</script>

<template>
  <TrialScreen v-if="conta?.jaExiste" back-label="Voltar" @back="emit('voltar')">
    <div class="box center">
      <div class="figure">
        <Maria expression="thinking" :bob="false" />
      </div>
      <h1>Você já tem uma conta aqui</h1>
      <p class="lead">
        O e-mail <strong>{{ email }}</strong> já tem AgenteOffice. Entre com ele e sua viagem continua de onde parou.
      </p>
      <a :href="`${APP_URL}/app/login`" class="btn btn-primary big">
        Entrar no AgenteOffice
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M12 5l7 7-7 7" /></svg>
      </a>
    </div>
  </TrialScreen>

  <TrialScreen v-else-if="conta">
    <div class="box center">
      <div class="figure">
        <Maria expression="yay" wave />
      </div>
      <h1>Sua conta está pronta.</h1>
      <p class="lead">
        Criamos a agência <strong>{{ conta.user?.agencia_nome }}</strong> no AgenteOffice, e a viagem que você montou já está no seu pipeline, em <strong>Em orçamento</strong>.
      </p>

      <div class="access">
        <h2>Seus dados de acesso</h2>
        <dl>
          <div><dt>Usuário</dt><dd>{{ conta.username }}</dd></div>
          <div><dt>Senha</dt><dd>{{ conta.senha_temporaria }}</dd></div>
        </dl>
        <p v-if="conta.email_enviado" class="access-note">
          Também enviamos para <strong>{{ email }}</strong>. Você pode trocar a senha em Configurações.
        </p>
        <p v-else class="access-note warn">
          <strong>Anote agora:</strong> não conseguimos enviar o e-mail. Você pode trocar a senha em Configurações.
        </p>
      </div>

      <p class="credits">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>
        <span>Restam <strong>{{ conta.creditos }} {{ conta.creditos === 1 ? 'viagem' : 'viagens' }}</strong> grátis neste mês.</span>
      </p>

      <a :href="urlDoApp(conta)" class="btn btn-primary big">
        Abrir minha viagem no AgenteOffice
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M12 5l7 7-7 7" /></svg>
      </a>
    </div>
  </TrialScreen>

  <TrialScreen v-else back-label="Voltar" @back="emit('voltar')">
    <div class="box">
      <div class="hello">
        <div class="figure small">
          <Maria expression="happy" :bob="false" :shadow="false" />
        </div>
        <p class="said">Falta pouco. Com o nome da agência eu já crio sua conta.</p>
      </div>
      <h1>Falta só o nome da sua agência</h1>
      <p class="lead">
        É com ela que sua conta nasce, e a proposta que o cliente abre sai com a <strong>sua marca</strong>.
      </p>

      <form novalidate @submit.prevent="criar">
        <label class="field">
          <span class="label">Nome da agência</span>
          <input
            ref="agenciaInput"
            v-model="agencia"
            autocomplete="organization"
            placeholder="Ex.: Sonhos Viagens"
            :aria-invalid="erro === 'Digite o nome da sua agência'"
            @input="erro = ''"
          />
        </label>

        <label class="field">
          <span class="label">WhatsApp <span class="hint">para receber a proposta pronta</span></span>
          <input
            :value="whats"
            type="tel"
            inputmode="numeric"
            autocomplete="tel-national"
            placeholder="(11) 98765-4321"
            :aria-invalid="whatsInvalid"
            @input="onWhats"
            @blur="checkWhats"
          />
        </label>

        <p v-if="erro" class="erro" role="alert">{{ erro }}</p>

        <button type="submit" class="btn btn-primary big full" :disabled="enviando" :aria-busy="enviando">
          <template v-if="enviando">
            <span class="spinner" aria-hidden="true" />
            Criando sua conta…
          </template>
          <template v-else>
            Criar minha conta grátis
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M12 5l7 7-7 7" /></svg>
          </template>
        </button>
        <p class="fine">Sem cartão. Sua viagem já vai criada junto.</p>
      </form>
    </div>
  </TrialScreen>
</template>

<style scoped>
.box {
  width: 100%;
  max-width: 460px;
}

.box.center {
  text-align: center;
}

.figure {
  width: 170px;
  margin: 0 auto 18px;
}

.figure.small {
  width: 84px;
  margin: 0;
  flex-shrink: 0;
}

.hello {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  margin-bottom: 18px;
}

.said {
  margin-bottom: 12px;
  padding: 10px 14px;
  border: 1px solid var(--green-line);
  border-radius: 16px 16px 16px 4px;
  background: var(--bg-tint);
  font-size: 14.5px;
  line-height: 1.4;
  color: var(--ink);
}

h1 {
  font-size: clamp(1.6rem, 3.2vw, 2.15rem);
  font-weight: 800;
  color: var(--ink);
}

.lead {
  margin: 14px 0 26px;
  font-size: 16px;
  line-height: 1.55;
  color: var(--ink-soft);
}

.lead strong {
  color: var(--ink);
}

.field {
  display: block;
  margin-bottom: 16px;
}

.label {
  display: block;
  margin-bottom: 6px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--ink);
}

.hint {
  font-weight: 400;
  color: var(--muted);
}

.field input {
  width: 100%;
  height: 50px;
  padding: 0 16px;
  border: 1.5px solid var(--green-line);
  border-radius: 12px;
  font: 400 16px var(--body);
  color: var(--ink);
  background: #ffffff;
  outline: none;
}

.field input:focus {
  border-color: var(--green-deep);
}

.field input[aria-invalid='true'] {
  border-color: #c2410c;
}

.erro {
  margin: -4px 0 14px;
  font-size: 13.5px;
  color: #c2410c;
}

.big {
  height: 52px;
  padding: 0 26px;
  font-size: 16px;
}

.full {
  width: 100%;
  justify-content: center;
}

.btn:disabled {
  opacity: 0.7;
  cursor: progress;
  transform: none;
}

.btn:focus-visible {
  outline: 2px solid var(--green-deep);
  outline-offset: 2px;
}

.fine {
  margin-top: 12px;
  font-size: 13.5px;
  color: var(--muted);
  text-align: center;
}

.spinner {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-top-color: #ffffff;
  animation: spin 0.8s linear infinite;
}

.access {
  margin-bottom: 18px;
  padding: 18px 20px;
  border: 1px solid var(--green-line);
  border-radius: var(--radius);
  background: var(--bg-tint);
  text-align: left;
}

.access h2 {
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--ink);
  margin-bottom: 10px;
}

.access dl div {
  display: flex;
  gap: 8px;
  font-size: 15px;
  line-height: 1.7;
}

.access dt {
  color: var(--ink-soft);
}

.access dd {
  font-weight: 700;
  color: var(--ink);
  overflow-wrap: anywhere;
  user-select: all;
}

.access-note {
  margin-top: 10px;
  font-size: 13.5px;
  line-height: 1.5;
  color: var(--ink-soft);
}

.access-note.warn strong {
  color: #b45309;
}

.credits {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 24px;
  font-size: 14.5px;
  color: var(--ink-soft);
}

.credits svg {
  color: var(--green-deep);
  flex-shrink: 0;
}

.credits strong {
  color: var(--ink);
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 480px) {
  .figure {
    width: 130px;
  }

  .box.center .big {
    width: 100%;
    justify-content: center;
    height: auto;
    min-height: 52px;
    padding: 12px 20px;
    line-height: 1.3;
  }
}
</style>
