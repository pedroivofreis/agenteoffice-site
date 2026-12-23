<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import ModalShell from '../components/ModalShell.vue'
import FormField from '../components/FormField.vue'
import Maria from '../components/Maria.vue'
import { APP_URL as DEFAULT_APP_URL } from '../lib/data.js'
import { maskPhoneBR } from '../lib/masks.js'
import { emailError, focusFirstInvalid, phoneError } from '../lib/validation.js'
import { chime, estimateMs, nameClip, preloadClips, soundOn, speak, stopSpeaking, supported } from '../lib/voice.js'
import { criarContaGratis, googleClientId, urlDoApp } from '../trial/api.js'
import GoogleButton from './GoogleButton.vue'
import { trackMeta } from '../lib/metaPixel.js'
import { trackFunnel } from '../lib/telemetry.js'
import { googleProfile } from './google.js'

const emit = defineEmits(['fechar'])

const APP_URL = import.meta.env.VITE_APP_URL || DEFAULT_APP_URL
const LOGIN_URL = `${APP_URL}/app/login`
const DESTINATION_IN_APP = '/app/pipeline?novo=completo'
const STEPS = ['nome', 'agencia', 'senha', 'contato']
const GOOGLE_STEPS = ['nome', 'agencia', 'contato']

const form = reactive({ nome: '', agencia: '', senha: '', whatsapp: '', email: '' })
const step = ref('nome')
const stage = ref('arriving')
const pose = ref('happy')
const waving = ref(false)
const talking = ref(false)
const line = ref('')
const typed = ref('')
const error = ref('')
const fieldErrors = reactive({ whatsapp: '', email: '' })
const showPassword = ref(false)
const hiding = ref(false)
const fields = ref(null)
const googleId = ref(null)
const googleOff = ref(false)
const googleAccount = ref(null)
const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

let run = 0
let typer = 0
let redirectTimer = 0
let account = null
let lineClip = null

const firstName = computed(() => form.nome.trim().split(/\s+/)[0] || '')
const steps = computed(() => (googleAccount.value ? GOOGLE_STEPS : STEPS))
const stepIndex = computed(() => steps.value.indexOf(step.value))
const asking = computed(() => steps.value.includes(step.value))
const shownPose = computed(() => (step.value === 'senha' && hiding.value ? 'back' : pose.value))

function script(name) {
  const nome = firstName.value
  const agencia = form.agencia.trim()
  const lines = {
    intro: [
      { text: 'Olá! Eu sou a Mariá, a copilota do AgenteOffice. Boas-vindas a bordo!', wave: true, clip: ['intro-1'] },
      { text: 'Este vai ser o minutinho mais importante da sua semana. E relaxa, é grátis para sempre, sem cartão de crédito.', clip: ['intro-2'] },
      { text: 'Se quiser aproveitar mais, a gente conversa depois, tá?', clip: ['intro-2b'] },
      { text: 'Pra começar, qual é o seu nome?', clip: ['intro-3'] },
    ],
    agencia: [
      { text: `Muito prazer, ${nome}! A partir de hoje eu sou sua copilota oficial, combinado?`, pose: 'yay', clip: [nameClip(nome), 'agencia-1b'] },
      { text: 'Agora me conta: qual é o nome da sua agência?', clip: ['agencia-2'] },
    ],
    senha: [
      { text: `${agencia}? Que nome incrível! Vamos contar muitas histórias por lá.`, pose: 'yay', clip: ['senha-1'] },
      { text: 'Pra sua segurança, crie uma senha com pelo menos 6 caracteres.', clip: ['senha-2'] },
      { text: 'Pode digitar, prometo que não estou olhando.', pose: 'back', clip: ['senha-3'] },
    ],
    contato: googleAccount.value
      ? [
          { text: `${agencia}? Que nome incrível! Vamos contar muitas histórias por lá.`, pose: 'yay', clip: ['senha-1'] },
          { text: 'Agora que a amizade está selada, me passa seu WhatsApp? Prometo que não passo pra ninguém.', wave: true, clip: ['contato-2-google'] },
        ]
      : [
          { text: 'Pronto, já me virei.', clip: ['contato-1'] },
          { text: 'Agora que a amizade está selada, me passa seu WhatsApp e seu e-mail? Prometo que não passo pra ninguém.', wave: true, clip: ['contato-2'] },
        ],
    sending: [{ text: 'Só um instante, estou preparando a sua cabine…', pose: 'thinking', clip: ['sending'] }],
    done: [{ text: `Tudo pronto, ${nome}! Apertem os cintos: estou te levando para dentro do AgenteOffice.`, pose: 'yay', clip: ['done'] }],
    exists: [{ text: 'Opa, esse e-mail já tem conta por aqui. Quer entrar com ele ou usar outro?', pose: 'thinking', clip: ['exists'] }],
  }
  return lines[name]
}

const delay = (ms) => new Promise((r) => setTimeout(r, ms))

function typeLine(text) {
  clearInterval(typer)
  line.value = text
  typed.value = ''
  if (reducedMotion) {
    typed.value = text
    return Promise.resolve()
  }
  return new Promise((resolve) => {
    let i = 0
    typer = setInterval(() => {
      i += 1
      typed.value = text.slice(0, i)
      if (i >= text.length) {
        clearInterval(typer)
        resolve()
      }
    }, 34)
  })
}

async function play(name, extra = null) {
  const id = ++run
  stopSpeaking()
  const lines = extra ? [extra] : script(name) || []
  for (const l of lines) {
    if (id !== run) return
    pose.value = l.pose || 'happy'
    if (l.pose === 'back') hiding.value = true
    waving.value = !!l.wave
    talking.value = true
    lineClip = l.clip || null
    const voice = soundOn.value && supported ? speak(l.text, lineClip) : delay(estimateMs(l.text))
    await Promise.all([typeLine(l.text), voice])
    if (id !== run) return
    talking.value = false
    waving.value = false
    await delay(260)
  }
}

function skipTyping() {
  clearInterval(typer)
  typed.value = line.value
}

async function focusField() {
  await nextTick()
  fields.value?.querySelector('input')?.focus()
}

function goTo(name) {
  if (name === 'agencia') {
    const next = googleAccount.value ? ['senha-1', 'contato-2-google'] : ['senha-1', 'senha-2', 'senha-3', 'contato-1', 'contato-2']
    preloadClips([nameClip(firstName.value), ...next, 'sending', 'done', 'exists'])
  }
  error.value = ''
  hiding.value = false
  step.value = name
  focusField()
  play(name)
}

const CONTACT_RULES = {
  whatsapp: (v) => (String(v || '').trim() ? phoneError(v) : 'Informe o WhatsApp com DDD.'),
  email: (v) => (String(v || '').trim() ? emailError(v) : 'Informe o e-mail: é com ele que você entra.'),
}

function checkContact(key) {
  if (String(form[key] || '').trim()) fieldErrors[key] = CONTACT_RULES[key](form[key])
}

function validate() {
  if (step.value === 'nome' && form.nome.trim().length < 2) return 'Me conta seu nome para eu saber com quem estou falando.'
  if (step.value === 'agencia' && form.agencia.trim().length < 2) return 'Qual é o nome da sua agência?'
  if (step.value === 'senha' && form.senha.length < 6) return 'A senha precisa ter pelo menos 6 caracteres.'
  return ''
}

function next() {
  error.value = validate()
  if (error.value) return
  if (step.value === 'contato') {
    fieldErrors.whatsapp = CONTACT_RULES.whatsapp(form.whatsapp)
    fieldErrors.email = googleAccount.value ? '' : CONTACT_RULES.email(form.email)
    if (fieldErrors.whatsapp || fieldErrors.email) {
      focusFirstInvalid(fields.value, fieldErrors, ['whatsapp', 'email'])
      return
    }
  }
  const i = stepIndex.value
  if (i < steps.value.length - 1) {
    goTo(steps.value[i + 1])
    return
  }
  submit()
}

function back() {
  const i = stepIndex.value
  if (i > 0) goTo(steps.value[i - 1])
}

function onGoogleCredential(credential) {
  const profile = googleProfile(credential)
  googleAccount.value = { credential, name: profile.name, email: profile.email }
  form.email = profile.email
  form.senha = ''
  if (profile.name) form.nome = profile.name
  if (form.nome.trim().length < 2) {
    focusField()
    return
  }
  goTo('agencia')
}

function leaveGoogle() {
  googleAccount.value = null
  form.email = ''
}

function onWhatsapp(e) {
  const masked = maskPhoneBR(e.target.value)
  form.whatsapp = masked
  e.target.value = masked
  if (fieldErrors.whatsapp) fieldErrors.whatsapp = CONTACT_RULES.whatsapp(masked)
}

function onEmail(e) {
  form.email = e.target.value
  if (fieldErrors.email) fieldErrors.email = CONTACT_RULES.email(form.email)
}

async function submit() {
  step.value = 'sending'
  play('sending')
  trackFunnel('cadastro_enviado')
  const google = googleAccount.value
  try {
    account = await criarContaGratis({
      email: form.email.trim(),
      agencia: form.agencia.trim(),
      senha: form.senha,
      whatsapp: form.whatsapp.trim(),
      nome: google && form.nome.trim() === google.name ? null : form.nome.trim(),
      googleCredential: google?.credential,
    })
  } catch (err) {
    if (err.status === 409) {
      step.value = 'exists'
      play('exists')
      return
    }
    const googleSpent = google && (err.status !== 400 || /Google/.test(err.message))
    if (googleSpent) leaveGoogle()
    step.value = googleSpent ? 'nome' : 'contato'
    error.value = err.message
    play(null, { text: 'Não consegui criar sua conta agora. Confere os dados e tenta de novo?', pose: 'thinking' })
    focusField()
    return
  }
  step.value = 'done'
  trackMeta('CompleteRegistration', { content_name: google ? 'cadastro-google' : 'cadastro' })
  trackFunnel('cadastro_concluido')
  chime()
  const started = Date.now()
  await play('done')
  const wait = Math.max(0, 2600 - (Date.now() - started))
  redirectTimer = setTimeout(enterApp, wait)
}

function enterApp() {
  clearTimeout(redirectTimer)
  if (account) window.location.href = urlDoApp(account, DESTINATION_IN_APP)
}

function useAnotherEmail() {
  if (googleAccount.value) {
    leaveGoogle()
    goTo('senha')
    return
  }
  form.email = ''
  goTo('contato')
}

function toggleSound() {
  soundOn.value = !soundOn.value
  if (soundOn.value && talking.value) speak(line.value, lineClip)
}

onMounted(async () => {
  preloadClips(['intro-1', 'intro-2', 'intro-2b', 'intro-3', 'muito-prazer', 'agencia-1b', 'agencia-2'])
  googleClientId().then((id) => {
    googleId.value = id
  })
  chime()
  await delay(reducedMotion ? 0 : 1500)
  stage.value = 'landed'
  play('intro')
})

onBeforeUnmount(() => {
  run += 1
  clearInterval(typer)
  clearTimeout(redirectTimer)
  stopSpeaking()
})
</script>

<template>
  <ModalShell labelledby="signup-title" @fechar="emit('fechar')">
    <div class="signup">
      <h2 id="signup-title" class="sr-only">Crie sua conta grátis com a Mariá</h2>

      <div class="sky" :class="stage">
        <button v-if="supported" type="button" class="sound" :aria-pressed="soundOn" @click="toggleSound">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
            <path v-if="soundOn" d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
            <path v-else d="M16.5 9.5l5 5M21.5 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
          </svg>
          {{ soundOn ? 'Som ligado' : 'Som desligado' }}
        </button>
        <span class="cloud c1" />
        <span class="cloud c2" />

        <svg class="plane" viewBox="0 0 480 200" aria-hidden="true">
          <path d="M44 74 L22 16 Q19 6 30 6 L62 6 Q72 6 78 14 L122 74 Z" fill="#2f7f83" />
          <path d="M30 6 L62 6 Q72 6 78 14 L84 22 L36 22 Z" fill="#f39b45" />
          <path d="M24 112 C24 80 50 66 90 66 L380 66 C430 66 468 88 468 113 C468 140 432 160 380 160 L90 160 C50 160 24 142 24 112 Z" fill="#4fa3a5" />
          <path d="M26 120 L466 120 L464 130 L28 130 Z" fill="#ffffff" />
          <circle cx="392" cy="100" r="9" fill="#ffffff" />
          <circle cx="420" cy="100" r="9" fill="#ffffff" />
          <ellipse cx="236" cy="150" rx="104" ry="15" transform="rotate(3 236 150)" fill="#2f7f83" />
          <circle cx="468" cy="113" r="10" fill="#f1c46b" />
        </svg>

        <div class="crew">
          <div class="figure">
            <transition name="turn" mode="out-in">
              <Maria :key="shownPose" :expression="shownPose" :wave="waving" :talking="talking" :shadow="stage === 'landed'" />
            </transition>
          </div>
          <div v-show="stage === 'landed'" class="bubble" :class="{ talking }" @click="skipTyping">
            <span class="who">Mariá</span>
            <span class="text" aria-hidden="true">{{ typed }}<i v-if="typed.length < line.length" class="caret" /></span>
            <span class="sr-only" aria-live="polite">{{ line }}</span>
          </div>
        </div>
      </div>

      <form v-if="asking" class="ask" novalidate @submit.prevent="next">
        <div class="progress" :aria-label="`Passo ${stepIndex + 1} de ${steps.length}`">
          <span v-for="(s, i) in steps" :key="s" :class="{ on: i <= stepIndex }" />
          <small>Passo {{ stepIndex + 1 }} de {{ steps.length }}</small>
        </div>

        <div ref="fields" class="fields">
          <FormField v-if="step === 'nome'" label="Seu nome">
            <input v-model="form.nome" autocomplete="given-name" placeholder="Ex.: Rebeca" maxlength="60" />
          </FormField>
          <FormField v-else-if="step === 'agencia'" label="Nome da agência">
            <input v-model="form.agencia" autocomplete="organization" placeholder="Ex.: Sonhos Viagens" maxlength="80" />
          </FormField>
          <FormField v-else-if="step === 'senha'" label="Crie uma senha" hint="Mínimo 6 caracteres. Você entra com o e-mail e esta senha.">
            <div class="password">
              <input v-model="form.senha" :type="showPassword ? 'text' : 'password'" @input="hiding = true" autocomplete="new-password" minlength="6" placeholder="••••••" />
              <button type="button" class="peek" @click="showPassword = !showPassword">{{ showPassword ? 'Ocultar' : 'Mostrar' }}</button>
            </div>
          </FormField>
          <template v-else>
            <FormField label="WhatsApp" :error="fieldErrors.whatsapp">
              <input :value="form.whatsapp" name="whatsapp" inputmode="tel" autocomplete="tel" placeholder="(11) 98765-4321" :aria-invalid="fieldErrors.whatsapp ? 'true' : undefined" @input="onWhatsapp" @blur="checkContact('whatsapp')" />
            </FormField>
            <FormField v-if="googleAccount" label="E-mail" hint="Você entra no AgenteOffice com esta conta Google.">
              <input :value="googleAccount.email" type="email" readonly />
            </FormField>
            <FormField v-else label="E-mail" hint="É com ele e a senha que você entra no AgenteOffice." :error="fieldErrors.email">
              <input :value="form.email" name="email" type="email" autocomplete="email" placeholder="voce@suaagencia.com.br" :aria-invalid="fieldErrors.email ? 'true' : undefined" @input="onEmail" @blur="checkContact('email')" />
            </FormField>
          </template>
        </div>

        <p v-if="error" class="error" role="alert">{{ error }}</p>

        <div class="actions">
          <button v-if="stepIndex > 0" type="button" class="link" @click="back">Voltar</button>
          <button type="submit" class="btn btn-primary go">
            {{ step === 'contato' ? 'Criar minha conta grátis' : 'Continuar' }}
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>

        <GoogleButton
          v-if="step === 'nome' && googleId && !googleOff && !googleAccount"
          :client-id="googleId"
          @credential="onGoogleCredential"
          @unavailable="googleOff = true"
        />
        <p v-else-if="step === 'nome' && googleAccount" class="google-on">
          Conta Google: <strong>{{ googleAccount.email }}</strong>
          <button type="button" class="link" @click="leaveGoogle">Usar e-mail e senha</button>
        </p>
      </form>

      <div v-else-if="step === 'sending'" class="status">
        <svg class="spin" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M12 3a9 9 0 1 0 9 9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
        </svg>
        Criando sua conta…
      </div>

      <div v-else-if="step === 'done'" class="status done">
        <button type="button" class="btn btn-primary go" @click="enterApp">Entrar no AgenteOffice agora</button>
      </div>

      <div v-else-if="step === 'exists'" class="status exists" data-testid="ja-tem-conta">
        <a :href="LOGIN_URL" class="btn btn-primary go">Entrar com {{ form.email.trim() }}</a>
        <small v-if="googleAccount" class="google-hint">Na tela de login, entre com o Google ou com a sua senha.</small>
        <button type="button" class="link" @click="useAnotherEmail">Usar outro e-mail</button>
      </div>

      <footer class="foot">
        <span>Grátis para sempre · sem cartão de crédito</span>
        <span>Já tem conta? <a :href="LOGIN_URL">Entrar</a></span>
      </footer>
    </div>
  </ModalShell>
</template>

<style scoped>
.signup {
  display: flex;
  flex-direction: column;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

.sky {
  position: relative;
  min-height: 236px;
  padding: 52px 22px 14px;
  overflow: hidden;
  background: linear-gradient(180deg, #eaf6f5 0%, #f6fbfa 55%, #ffffff 100%);
  border-bottom: 1px solid var(--green-line);
}

.sound {
  position: absolute;
  top: 14px;
  left: 16px;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border: 1px solid var(--green-line);
  border-radius: 999px;
  background: #ffffff;
  font: 600 12px/1 var(--body);
  color: var(--ink-soft);
  cursor: pointer;
}

.sound[aria-pressed='true'] {
  color: var(--green-deep);
}

.cloud {
  position: absolute;
  height: 22px;
  border-radius: 999px;
  background: #ffffff;
  opacity: 0.9;
}

.cloud::before {
  content: '';
  position: absolute;
  left: 22%;
  top: -12px;
  width: 44%;
  height: 26px;
  border-radius: 50%;
  background: inherit;
}

.c1 {
  top: 34px;
  right: 60px;
  width: 78px;
  animation: drift 9s ease-in-out infinite alternate;
}

.c2 {
  top: 96px;
  left: -10px;
  width: 64px;
  opacity: 0.7;
  animation: drift 11s ease-in-out infinite alternate-reverse;
}

@keyframes drift {
  to {
    translate: 18px 0;
  }
}

.plane {
  position: absolute;
  top: 46px;
  left: 0;
  width: 150px;
  z-index: 2;
  translate: -180px 0;
  animation: fly 1.7s cubic-bezier(0.45, 0, 0.3, 1) forwards;
}

@keyframes fly {
  0% {
    translate: -180px 30px;
    rotate: -4deg;
  }
  45% {
    translate: -6px 0;
    rotate: 0deg;
  }
  100% {
    translate: 560px -50px;
    rotate: -8deg;
  }
}

.crew {
  position: relative;
  display: grid;
  grid-template-columns: 116px 1fr;
  gap: 14px;
  align-items: end;
}

.figure {
  width: 116px;
  opacity: 0;
  animation: drop 0.9s 0.75s cubic-bezier(0.3, 1.6, 0.5, 1) forwards;
}

@keyframes drop {
  0% {
    opacity: 0;
    transform: translateY(-120px) scale(0.55);
  }
  30% {
    opacity: 1;
  }
  100% {
    opacity: 1;
    transform: none;
  }
}

.bubble {
  position: relative;
  align-self: center;
  margin-bottom: 26px;
  padding: 12px 15px;
  border-radius: 16px;
  background: #ffffff;
  border: 1px solid var(--green-line);
  box-shadow: 0 16px 34px -24px rgba(17, 69, 82, 0.5);
  cursor: default;
  animation: pop 0.3s ease both;
}

.bubble::before {
  content: '';
  position: absolute;
  left: -7px;
  bottom: 20px;
  width: 12px;
  height: 12px;
  rotate: 45deg;
  background: #ffffff;
  border-left: 1px solid var(--green-line);
  border-bottom: 1px solid var(--green-line);
}

.who {
  display: block;
  margin-bottom: 3px;
  font-size: 12px;
  font-weight: 600;
  color: var(--green-deep);
}

.text {
  display: block;
  min-height: 3.9em;
  font-size: 15px;
  line-height: 1.45;
  color: var(--ink);
}

.caret {
  display: inline-block;
  width: 2px;
  height: 1em;
  margin-left: 2px;
  vertical-align: -2px;
  background: var(--green);
  animation: blink 0.8s steps(2) infinite;
}

@keyframes blink {
  to {
    opacity: 0;
  }
}

@keyframes pop {
  from {
    opacity: 0;
    transform: translateY(6px) scale(0.98);
  }
}

.turn-enter-active,
.turn-leave-active {
  transition: transform 0.22s ease, opacity 0.22s ease;
}

.turn-enter-from,
.turn-leave-to {
  transform: scaleX(0.2);
  opacity: 0.4;
}

.ask {
  display: grid;
  gap: 16px;
  padding: 20px 26px 8px;
}

.progress {
  display: flex;
  align-items: center;
  gap: 6px;
}

.progress span {
  flex: 1;
  height: 4px;
  border-radius: 999px;
  background: var(--green-line);
  transition: background 0.3s;
}

.progress span.on {
  background: var(--green);
}

.progress small {
  flex: none;
  margin-left: 8px;
  font-size: 12.5px;
  color: var(--muted);
}

.fields {
  display: grid;
  gap: 14px;
  animation: pop 0.3s ease both;
}

.fields input {
  width: 100%;
  height: 48px;
  padding: 0 14px;
  border: 1px solid var(--green-line);
  border-radius: 12px;
  background: #ffffff;
  font: 400 16px var(--body);
  color: var(--ink);
}

.fields input:focus {
  outline: none;
  border-color: var(--green);
  box-shadow: 0 0 0 3px rgba(79, 163, 165, 0.18);
}

.fields input[readonly] {
  background: var(--bg-tint);
  color: var(--ink-soft);
}

.google-on {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 12px;
  margin: 0;
  font-size: 14px;
  color: var(--ink-soft);
}

.google-hint {
  text-align: center;
  font-size: 13px;
  font-weight: 500;
  color: var(--muted);
}

.password {
  position: relative;
}

.password input {
  padding-right: 84px;
}

.peek {
  position: absolute;
  top: 50%;
  right: 8px;
  translate: 0 -50%;
  padding: 6px 10px;
  border: 0;
  border-radius: 8px;
  background: var(--green-soft);
  font: 600 12.5px var(--body);
  color: var(--green-deep);
  cursor: pointer;
}

.error {
  margin: -4px 0 0;
  font-size: 14px;
  color: #b4432f;
}

.actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
}

.go {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.link {
  padding: 0;
  border: 0;
  background: none;
  font: 600 14px var(--body);
  color: var(--ink-soft);
  cursor: pointer;
}

.link:hover {
  color: var(--green-deep);
}

.status {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 26px;
  font-weight: 600;
  color: var(--green-deep);
}

.status.exists {
  flex-direction: column;
}

.spin {
  animation: spin 0.9s linear infinite;
}

@keyframes spin {
  to {
    rotate: 360deg;
  }
}

.foot {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 14px 26px 20px;
  font-size: 13px;
  color: var(--muted);
}

.foot a {
  color: var(--green-deep);
  font-weight: 600;
}

@media (max-width: 560px) {
  .sky {
    padding: 50px 14px 10px;
  }

  .crew {
    grid-template-columns: 92px 1fr;
    gap: 10px;
  }

  .figure {
    width: 92px;
  }

  .text {
    font-size: 14px;
  }

  .ask {
    padding: 18px 18px 6px;
  }

  .actions .go {
    flex: 1;
  }

  .foot {
    padding: 12px 18px 16px;
    justify-content: center;
    text-align: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  .plane {
    display: none;
  }

  .figure {
    opacity: 1;
    animation: none;
  }

  .cloud,
  .caret {
    animation: none;
  }
}
</style>
