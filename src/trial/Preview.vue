<script setup>
import { nextTick, onBeforeUnmount, ref } from 'vue'
import Maria from '../components/Maria.vue'
import TrialScreen from './TrialScreen.vue'
import KanbanCard from './KanbanCard.vue'

const props = defineProps({
  viagem: { type: Object, required: true },
  lead: { type: Object, required: true },
})

const emit = defineEmits(['unlock-email', 'entrar', 'voltar'])

const modal = ref(false)
const campo = ref('')
const erro = ref('')
const emailInput = ref(null)
let lastFocus = null

function onKey(event) {
  if (event.key === 'Escape') fecharModal()
}

function abrirModal() {
  campo.value = ''
  erro.value = ''
  lastFocus = document.activeElement
  modal.value = true
  document.addEventListener('keydown', onKey)
  nextTick(() => emailInput.value?.focus())
}

function fecharModal() {
  modal.value = false
  document.removeEventListener('keydown', onKey)
  lastFocus?.focus?.()
}

function cta() {
  if (props.lead.email) emit('entrar')
  else abrirModal()
}

function confirmar() {
  const val = campo.value.trim()
  if (!/^\S+@\S+\.\S+$/.test(val)) {
    erro.value = 'Digite um e-mail válido'
    return
  }
  modal.value = false
  document.removeEventListener('keydown', onKey)
  emit('unlock-email', val)
}

onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <TrialScreen back-label="Voltar pro site" @back="emit('voltar')">
    <div class="wrap">
      <div class="copy">
        <div class="hello">
          <div class="figure">
            <Maria expression="yay" :bob="false" :shadow="false" />
          </div>
          <p class="said">Montei com o que você me passou.</p>
        </div>
        <h1>Pronto. Sua viagem já é um card no AgenteOffice.</h1>
        <ul class="points">
          <li>
            <span class="tick" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7" /></svg></span>
            Voos, hotel e transfer organizados no card
          </li>
          <li>
            <span class="tick" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7" /></svg></span>
            <span>Financeiro calculado: venda, custo e <strong>sua comissão</strong></span>
          </li>
          <li>
            <span class="tick" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7" /></svg></span>
            Proposta pronta para enviar ao cliente, com a sua marca
          </li>
        </ul>
        <button type="button" class="btn btn-primary cta" @click="cta">
          {{ lead.email ? 'Abrir no meu AgenteOffice' : 'Ver a proposta pronta' }}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M12 5l7 7-7 7" /></svg>
        </button>
        <p class="fine">Só o seu e-mail. Sem cartão, sem formulário.</p>
      </div>

      <div class="card-col">
        <div class="card-frame">
          <KanbanCard :viagem="viagem" cor-etapa="#42A5F5" etiqueta="Em orçamento" :bloqueado="!lead.email" @abrir="cta" />
        </div>
        <span class="caption">Seu card, como fica no sistema</span>
      </div>
    </div>

    <div v-if="modal" class="backdrop" @click.self="fecharModal">
      <form
        class="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="trial-email-title"
        aria-describedby="trial-email-desc"
        novalidate
        @submit.prevent="confirmar"
      >
        <button type="button" class="close" aria-label="Fechar" @click="fecharModal">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
        <div class="modal-head">
          <img src="/maria3d/avatar.webp" alt="" class="modal-avatar" />
          <h3 id="trial-email-title">Veja a proposta pronta</h3>
        </div>
        <p id="trial-email-desc">
          Seu card fica salvo e sua conta nasce no plano <strong>Grátis para sempre: 3 viagens por mês</strong>, e esta já é a primeira. Sem cartão.
        </p>
        <label for="trial-email" class="field-label">Seu e-mail</label>
        <input
          id="trial-email"
          ref="emailInput"
          v-model="campo"
          type="email"
          autocomplete="email"
          inputmode="email"
          placeholder="seu@email.com"
          :aria-invalid="!!erro"
          :aria-describedby="erro ? 'trial-email-erro' : undefined"
          @input="erro = ''"
        />
        <p v-if="erro" id="trial-email-erro" class="erro" role="alert">{{ erro }}</p>
        <button type="submit" class="btn btn-primary submit">Entrar no AgenteOffice</button>
      </form>
    </div>
  </TrialScreen>
</template>

<style scoped>
.wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(32px, 6vw, 80px);
  width: 100%;
  max-width: 980px;
}

.copy {
  max-width: 470px;
}

.hello {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  margin-bottom: 18px;
}

.figure {
  width: 92px;
  flex-shrink: 0;
}

.said {
  margin-bottom: 14px;
  padding: 10px 14px;
  border: 1px solid var(--green-line);
  border-radius: 16px 16px 16px 4px;
  background: var(--bg-tint);
  font-size: 14.5px;
  color: var(--ink);
}

h1 {
  font-size: clamp(1.7rem, 3.4vw, 2.4rem);
  font-weight: 800;
  color: var(--ink);
}

.points {
  list-style: none;
  margin: 22px 0 28px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.points li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 16px;
  line-height: 1.45;
  color: var(--ink-soft);
}

.points strong {
  color: var(--ink);
}

.tick {
  width: 20px;
  height: 20px;
  margin-top: 1px;
  border-radius: 50%;
  background: var(--green-soft);
  color: var(--green-deep);
  display: grid;
  place-content: center;
  flex-shrink: 0;
}

.cta {
  height: 52px;
  padding: 0 26px;
  font-size: 16px;
}

.fine {
  margin-top: 12px;
  font-size: 13.5px;
  color: var(--muted);
}

.card-col {
  width: 300px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.card-frame {
  width: 100%;
  padding: 12px 10px;
  border-radius: 14px;
  background: #f4f6f9;
  border: 1px solid #e8ecf2;
  border-top: 4px solid #42a5f5;
}

.caption {
  font-size: 13px;
  color: var(--muted);
}

.backdrop {
  position: fixed;
  inset: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(17, 69, 82, 0.45);
}

.modal {
  position: relative;
  width: 100%;
  max-width: 430px;
  padding: 28px;
  border-radius: var(--radius);
  background: #ffffff;
  box-shadow: 0 24px 60px -20px rgba(17, 69, 82, 0.45);
}

.close {
  position: absolute;
  top: 14px;
  right: 14px;
  width: 34px;
  height: 34px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--muted);
  display: grid;
  place-content: center;
  cursor: pointer;
}

.close:hover {
  background: var(--bg-tint);
  color: var(--ink);
}

.modal-head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}

.modal-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
  background: var(--green-soft);
}

.modal h3 {
  font-size: 21px;
  font-weight: 800;
  color: var(--ink);
}

.modal p {
  font-size: 14.5px;
  line-height: 1.55;
  color: var(--ink-soft);
  margin-bottom: 18px;
}

.modal strong {
  color: var(--ink);
}

.field-label {
  display: block;
  margin-bottom: 6px;
  font-size: 13px;
  font-weight: 600;
  color: var(--ink);
}

.modal input {
  width: 100%;
  height: 48px;
  padding: 0 14px;
  border: 1.5px solid var(--green-line);
  border-radius: 10px;
  font: 400 16px var(--body);
  color: var(--ink);
  outline: none;
  margin-bottom: 14px;
}

.modal input:focus {
  border-color: var(--green-deep);
}

.modal .erro {
  margin: -6px 0 12px;
  font-size: 13px;
  color: #c2410c;
}

.submit {
  width: 100%;
  justify-content: center;
}

.btn:focus-visible,
.close:focus-visible {
  outline: 2px solid var(--green-deep);
  outline-offset: 2px;
}

@media (max-width: 760px) {
  .wrap {
    flex-direction: column;
    gap: 28px;
  }

  .copy {
    max-width: none;
  }

  .figure {
    width: 72px;
  }

  .card-col {
    width: min(320px, 100%);
  }

  .cta {
    width: 100%;
    justify-content: center;
  }
}
</style>
