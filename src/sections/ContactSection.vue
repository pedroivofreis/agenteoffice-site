<script setup>
import { reactive, ref } from 'vue'
import FormField from '../components/FormField.vue'
import { WHATSAPP_ESPECIALISTA_HREF } from '../lib/data.js'
import { CTA_TESTE, NOTA_TESTE } from '../lib/copy.js'
import { maskPhoneBR } from '../lib/masks.js'
import { openSignup } from '../lib/funnel.js'

const FORMSUBMIT_URL = 'https://formsubmit.co/ajax/contato@agenteoffice.com.br'

const BENEFITS = [
  'Proposta pronta em minutos, com a sua marca',
  'CRM completo: vendas, clientes, agenda e financeiro',
  'Grupos e excursões com embarque por QR',
  'Onboarding e suporte de verdade',
]

const form = reactive({ nome: '', agencia: '', whatsapp: '', msg: '' })
const sending = ref(false)
const sent = ref(false)

function onWhatsapp(e) {
  const masked = maskPhoneBR(e.target.value)
  form.whatsapp = masked
  e.target.value = masked
}

function whatsappMessage() {
  const lines = [
    'Olá! Quero um orçamento do AgenteOffice.',
    '',
    `*Nome:* ${form.nome}`,
    `*Agência:* ${form.agencia}`,
    `*WhatsApp:* ${form.whatsapp}`,
  ]
  if (form.msg) lines.push(`*Mensagem:* ${form.msg}`)
  return `${WHATSAPP_ESPECIALISTA_HREF}?text=${encodeURIComponent(`${lines.join('\n')}\n`)}`
}

async function submit() {
  sending.value = true
  window.open(whatsappMessage(), '_blank', 'noopener')
  await fetch(FORMSUBMIT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      _subject: `Novo orçamento — ${form.agencia || form.nome}`,
      Nome: form.nome,
      Agência: form.agencia,
      WhatsApp: form.whatsapp,
      Mensagem: form.msg || '—',
    }),
  }).catch(() => null)
  sending.value = false
  sent.value = true
}
</script>

<template>
  <section id="contato" class="section contact">
    <div class="page grid">
      <div class="copy">
        <span class="eyebrow">Comece hoje</span>
        <h2>Sua próxima proposta sai em minutos.</h2>
        <p>
          Descreva uma viagem ou solte a cotação da operadora: a proposta fica pronta e a venda já entra no seu CRM.
        </p>
        <ul class="list">
          <li v-for="b in BENEFITS" :key="b">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <span>{{ b }}</span>
          </li>
        </ul>
        <div class="cta">
          <button type="button" class="btn btn-primary" data-track="comecar_gratis_contato" @click="openSignup()">{{ CTA_TESTE }}</button>
          <p>{{ NOTA_TESTE }}</p>
        </div>
      </div>

      <div v-if="sent" class="box done" role="status">
        <span class="done-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="28" height="28">
            <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </span>
        <h3>Pedido recebido!</h3>
        <p>
          Enviamos seu contato para a nossa equipe e abrimos o WhatsApp pra você. Se ele não abriu, é só falar com a gente direto:
        </p>
        <a :href="WHATSAPP_ESPECIALISTA_HREF" target="_blank" rel="noopener" class="btn btn-primary">Abrir WhatsApp</a>
      </div>

      <form v-else class="box" @submit.prevent="submit">
        <div class="box-head">
          <h3>Prefere conversar antes?</h3>
          <p>Deixe seu contato e a gente te chama no WhatsApp.</p>
        </div>
        <FormField label="Seu nome">
          <input v-model="form.nome" required autocomplete="name" placeholder="Ex.: Maria Silva" />
        </FormField>
        <FormField label="Nome da agência">
          <input v-model="form.agencia" required autocomplete="organization" placeholder="Ex.: Silva Turismo" />
        </FormField>
        <FormField label="WhatsApp">
          <input
            :value="form.whatsapp"
            required
            inputmode="numeric"
            autocomplete="tel"
            placeholder="(00) 00000-0000"
            @input="onWhatsapp"
          />
        </FormField>
        <FormField label="Mensagem (opcional)">
          <textarea v-model="form.msg" rows="3" placeholder="Quantos agentes? O que mais te interessa?" />
        </FormField>
        <button type="submit" class="btn btn-primary submit" data-track="falar_com_a_gente_contato" :disabled="sending">Falar com a gente</button>
        <p class="note">Enviamos por e-mail e abrimos o WhatsApp com seus dados.</p>
      </form>
    </div>
  </section>
</template>

<style scoped>
.contact {
  background: var(--bg-tint);
}

.grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 64px;
  align-items: center;
}

.copy h2 {
  margin-top: 12px;
  font-size: clamp(2rem, 3.8vw, 2.9rem);
}

.copy > p {
  max-width: 460px;
  margin-top: 16px;
  font-size: 18px;
  line-height: 1.55;
  color: var(--ink-soft);
}

.list {
  list-style: none;
  display: grid;
  gap: 12px;
  margin-top: 26px;
}

.list li {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 15.5px;
  color: var(--ink);
}

.list svg {
  flex: none;
  color: var(--green-deep);
}

.cta {
  margin-top: 32px;
}

.cta p {
  margin-top: 12px;
  font-size: 13px;
  color: var(--muted);
}

.box {
  display: grid;
  gap: 16px;
  padding: 32px;
  border: 1px solid var(--green-line);
  border-radius: var(--radius);
  background: #ffffff;
}

.box-head h3,
.done h3 {
  font-size: 22px;
  font-weight: 800;
}

.box-head p,
.done p {
  margin-top: 6px;
  font-size: 14.5px;
  line-height: 1.5;
  color: var(--ink-soft);
}

.submit {
  justify-content: center;
  width: 100%;
  height: 52px;
  margin-top: 4px;
}

.submit:disabled {
  opacity: 0.7;
  cursor: progress;
  transform: none;
}

.note {
  text-align: center;
  font-size: 12.5px;
  color: var(--muted);
}

.done {
  justify-items: center;
  text-align: center;
}

.done-icon {
  display: grid;
  place-items: center;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: var(--green-soft);
  color: var(--green-deep);
}

.done p {
  max-width: 380px;
}

@media (max-width: 900px) {
  .grid {
    grid-template-columns: 1fr;
    gap: 40px;
  }
}

@media (max-width: 560px) {
  .box {
    padding: 24px 20px;
  }
}
</style>
