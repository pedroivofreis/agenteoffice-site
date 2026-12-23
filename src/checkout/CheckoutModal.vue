<script setup>
import { computed, reactive, ref } from 'vue'
import ModalShell from '../components/ModalShell.vue'
import FormField from '../components/FormField.vue'
import PeriodToggle from '../components/PeriodToggle.vue'
import { PLANS, NOTA_MIGRACAO, LINHA_CREDIBILIDADE } from '../lib/data.js'
import { precoDoPlano } from '../lib/precos.js'
import { maskCpfCnpj, maskPhoneBR, usernameFromEmail } from '../lib/masks.js'
import { assinarPlano, urlEntrarNoApp } from './api.js'
import { cpfCnpjError, emailError, focusFirstInvalid, phoneError } from '../lib/validation.js'
import { trackMeta } from '../lib/metaPixel.js'
import { trackFunnel } from '../lib/telemetry.js'

const props = defineProps({
  slug: { type: String, required: true },
  periodicidade: { type: String, default: 'anual' },
})

const emit = defineEmits(['fechar'])

const plan = computed(() => PLANS.find((p) => p.slug === props.slug))
const period = ref(props.periodicidade === 'mensal' ? 'mensal' : 'anual')
const price = computed(() => (plan.value ? precoDoPlano(plan.value.slug, period.value) : null))
const credibility = LINHA_CREDIBILIDADE.join(' · ')

const form = reactive({
  agencia_nome: '',
  admin_nome: '',
  agencia_email: '',
  agencia_telefone: '',
  agencia_cnpj: '',
  admin_username: '',
  admin_senha: '',
  coupon: '',
})
const usernameTouched = ref(false)
const showCoupon = ref(false)
const sending = ref(false)
const error = ref('')
const done = ref(null)
const fieldErrors = reactive({})
const formEl = ref(null)

const FIELD_RULES = {
  agencia_email: emailError,
  agencia_telefone: phoneError,
  agencia_cnpj: (v) => (String(v || '').trim() ? cpfCnpjError(v) : 'Informe um CPF ou CNPJ — vai na nota fiscal.'),
}

function checkField(key) {
  if (String(form[key] || '').trim()) fieldErrors[key] = FIELD_RULES[key](form[key])
}

const chargeNote = computed(() => {
  if (!price.value) return ''
  const first = period.value === 'anual' ? `${price.value.detalhe.split(' · ')[0]}, cobrado uma vez.` : 'Cobrado todo mês. Cancele quando quiser.'
  return `${first} A fatura abre numa aba nova.`
})

function setField(key, e) {
  let v = e.target.value
  if (key === 'agencia_telefone') v = maskPhoneBR(v)
  if (key === 'agencia_cnpj') v = maskCpfCnpj(v)
  if (key === 'admin_username') {
    v = v.toLowerCase().replace(/\s/g, '')
    usernameTouched.value = true
  }
  if (key === 'coupon') v = v.toUpperCase()
  form[key] = v
  e.target.value = v
  if (fieldErrors[key]) fieldErrors[key] = FIELD_RULES[key](v)
  if (key === 'agencia_email' && !usernameTouched.value) form.admin_username = usernameFromEmail(v)
}

async function submit() {
  error.value = ''
  for (const [key, rule] of Object.entries(FIELD_RULES)) fieldErrors[key] = rule(form[key])
  if (Object.values(fieldErrors).some(Boolean)) {
    focusFirstInvalid(formEl.value, fieldErrors, Object.keys(FIELD_RULES))
    return
  }
  if (form.admin_senha.length < 6) {
    error.value = 'A senha precisa ter pelo menos 6 caracteres.'
    return
  }

  let tab = null
  try {
    tab = window.open('', '_blank')
  } catch {
    tab = null
  }
  sending.value = true
  try {
    const coupon = form.coupon.trim()
    const r = await assinarPlano({
      plano_slug: plan.value.slug,
      periodicidade: period.value,
      agencia_nome: form.agencia_nome.trim(),
      agencia_email: form.agencia_email.trim(),
      agencia_telefone: form.agencia_telefone.trim(),
      agencia_cnpj: form.agencia_cnpj.trim(),
      admin_nome: form.admin_nome.trim(),
      admin_username: form.admin_username.trim(),
      admin_senha: form.admin_senha,
      ...(coupon && { coupon }),
    })
    trackMeta('InitiateCheckout', { content_name: plan.value.slug, currency: 'BRL', value: price.value?.cobrado })
    trackFunnel('checkout_concluido')
    const invoice = r.invoice_url || r.checkout_url || ''
    const app = r.access_token ? urlEntrarNoApp(r) : ''
    if (invoice && tab && !tab.closed) tab.location.href = invoice
    else tab?.close?.()
    if (app && invoice && tab && !tab.closed) {
      window.location.href = app
      return
    }
    done.value = { invoice, app }
  } catch (err) {
    tab?.close?.()
    error.value = err.message
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <ModalShell v-if="plan" wide labelledby="checkout-title" @fechar="emit('fechar')">
    <div class="checkout">
      <aside class="summary">
        <span class="plan-name">Plano {{ plan.name }}</span>
        <div class="price">
          <strong>{{ price.valor }}</strong>
          <span>{{ price.sufixo }}</span>
        </div>
        <div class="detail">{{ price.detalhe }}</div>
        <div v-if="!done" class="toggle-wrap">
          <PeriodToggle v-model="period" />
        </div>
        <div v-if="plan.destaqueLinha" class="highlight">{{ plan.destaqueLinha }}</div>
        <ul class="features">
          <li v-for="f in plan.features" :key="f">
            <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
              <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <span>{{ f }}</span>
          </li>
        </ul>
        <p class="cred">{{ credibility }}</p>
        <p class="footnote">{{ NOTA_MIGRACAO }}</p>
      </aside>

      <div class="body">
        <div v-if="done" class="done">
          <h2 id="checkout-title">Sua conta está pronta.</h2>
          <p>
            Você já pode usar o AgenteOffice. Pague a fatura por Pix, boleto ou cartão: quando o pagamento confirmar, o plano {{ plan.name }} entra sozinho.
          </p>
          <a v-if="done.invoice" :href="done.invoice" target="_blank" rel="noopener" class="btn btn-ghost wide-btn" data-testid="abrir-fatura">
            Abrir a fatura
            <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
              <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </a>
          <a v-if="done.app" :href="done.app" class="btn btn-primary wide-btn" data-testid="entrar-no-app">
            Entrar no AgenteOffice
            <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </a>
        </div>

        <form v-else ref="formEl" class="form" @submit.prevent="submit">
          <div class="head">
            <h2 id="checkout-title">Assinar o {{ plan.name }}</h2>
            <p>Você entra no sistema assim que confirmar. Sem esperar o pagamento.</p>
          </div>
          <div class="two">
            <FormField label="Nome da agência">
              <input :value="form.agencia_nome" required autocomplete="organization" placeholder="Ex.: Sonhos Viagens" @input="setField('agencia_nome', $event)" />
            </FormField>
            <FormField label="Seu nome">
              <input :value="form.admin_nome" required autocomplete="name" placeholder="Ex.: Rafaela Moura" @input="setField('admin_nome', $event)" />
            </FormField>
            <FormField label="E-mail" :error="fieldErrors.agencia_email">
              <input :value="form.agencia_email" required type="email" name="agencia_email" :aria-invalid="fieldErrors.agencia_email ? 'true' : undefined" autocomplete="email" placeholder="voce@suaagencia.com.br" @input="setField('agencia_email', $event)" @blur="checkField('agencia_email')" />
            </FormField>
            <FormField label="WhatsApp" :error="fieldErrors.agencia_telefone">
              <input :value="form.agencia_telefone" required inputmode="tel" name="agencia_telefone" :aria-invalid="fieldErrors.agencia_telefone ? 'true' : undefined" autocomplete="tel" placeholder="(11) 98765-4321" @input="setField('agencia_telefone', $event)" @blur="checkField('agencia_telefone')" />
            </FormField>
          </div>
          <FormField label="CPF ou CNPJ" hint="Para a nota fiscal e a cobrança no Asaas." :error="fieldErrors.agencia_cnpj">
            <input :value="form.agencia_cnpj" required inputmode="numeric" name="agencia_cnpj" :aria-invalid="fieldErrors.agencia_cnpj ? 'true' : undefined" placeholder="000.000.000-00 ou 00.000.000/0001-00" @input="setField('agencia_cnpj', $event)" @blur="checkField('agencia_cnpj')" />
          </FormField>
          <div class="two">
            <FormField label="Usuário para entrar">
              <input :value="form.admin_username" required autocomplete="username" placeholder="rafaela" @input="setField('admin_username', $event)" />
            </FormField>
            <FormField label="Senha">
              <input :value="form.admin_senha" required type="password" autocomplete="new-password" placeholder="Mínimo 6 caracteres" @input="setField('admin_senha', $event)" />
            </FormField>
          </div>
          <FormField v-if="showCoupon" label="Cupom de desconto">
            <input :value="form.coupon" class="coupon" placeholder="CODIGO" @input="setField('coupon', $event)" />
          </FormField>
          <button v-else type="button" class="link" @click="showCoupon = true">Tenho um cupom</button>

          <p v-if="error" class="error" role="alert">{{ error }}</p>

          <button type="submit" class="btn btn-primary submit" :disabled="sending">
            <template v-if="sending">
              <svg class="spin" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="M12 3a9 9 0 1 0 9 9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
              </svg>
              Criando sua conta…
            </template>
            <template v-else>Criar conta e abrir a fatura</template>
          </button>
          <p class="note">{{ chargeNote }}</p>
        </form>
      </div>
    </div>
  </ModalShell>
</template>

<style scoped>
.checkout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
  min-height: 100%;
}

.summary {
  padding: 32px 30px;
  background: var(--bg-tint);
  border-right: 1px solid var(--green-line);
}

.plan-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--green-deep);
}

.price {
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin-top: 10px;
}

.price strong {
  font-family: var(--display);
  font-size: 38px;
  font-weight: 800;
  letter-spacing: -0.03em;
}

.price span {
  font-size: 14px;
  color: var(--ink-soft);
}

.detail {
  margin-top: 4px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--green-deep);
}

.toggle-wrap {
  margin-top: 18px;
}

.highlight {
  margin-top: 22px;
  padding-left: 12px;
  border-left: 3px solid var(--orange);
  font-size: 14px;
  font-weight: 600;
}

.features {
  list-style: none;
  display: grid;
  gap: 10px;
  margin-top: 20px;
}

.features li {
  display: flex;
  gap: 10px;
  font-size: 14px;
  line-height: 1.45;
  color: var(--ink-soft);
}

.features svg {
  flex: none;
  margin-top: 1px;
  color: var(--green-deep);
}

.cred {
  margin-top: 22px;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--ink-soft);
}

.footnote {
  margin-top: 4px;
  font-size: 12px;
  color: var(--muted);
}

.body {
  padding: 32px 30px 28px;
}

.form {
  display: grid;
  gap: 16px;
}

.head {
  padding-right: 36px;
}

.head h2,
.done h2 {
  font-size: 24px;
  font-weight: 800;
}

.head p,
.done p {
  margin-top: 6px;
  font-size: 14.5px;
  line-height: 1.5;
  color: var(--ink-soft);
}

.two {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.coupon {
  font-family: var(--mono) !important;
  letter-spacing: 0.12em;
}

.link {
  justify-self: start;
  padding: 0;
  border: 0;
  background: none;
  font: 600 13.5px/1.4 var(--body);
  color: var(--green-deep);
  cursor: pointer;
}

.link:hover {
  color: var(--ink);
}

.error {
  padding: 10px 12px;
  border-radius: 10px;
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.45;
  color: #b42318;
  background: #fef1f0;
}

.submit,
.wide-btn {
  justify-content: center;
  width: 100%;
  height: 52px;
}

.submit:disabled {
  opacity: 0.7;
  cursor: progress;
  transform: none;
}

.spin {
  animation: spin 0.8s linear infinite;
}

.note {
  text-align: center;
  font-size: 12.5px;
  color: var(--muted);
}

.done {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 12px;
  height: 100%;
  padding-right: 24px;
}

.done p {
  margin-bottom: 10px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 760px) {
  .checkout {
    grid-template-columns: 1fr;
  }

  .summary {
    padding: 24px 20px;
    border-right: 0;
    border-bottom: 1px solid var(--green-line);
  }

  .price strong {
    font-size: 32px;
  }

  .body {
    padding: 24px 20px 22px;
  }

  .done {
    padding-right: 0;
  }
}

@media (max-width: 480px) {
  .two {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .form {
    gap: 14px;
  }
}
</style>
