<script setup>
import { reactive, ref } from 'vue'
import ModalShell from '../components/ModalShell.vue'
import FormField from '../components/FormField.vue'
import { APP_URL as DEFAULT_APP_URL } from '../lib/data.js'
import { NOTA_TESTE } from '../lib/copy.js'
import { maskPhoneBR } from '../lib/masks.js'
import { criarContaGratis, urlDoApp } from '../trial/api.js'

const emit = defineEmits(['fechar'])

const APP_URL = import.meta.env.VITE_APP_URL || DEFAULT_APP_URL
const LOGIN_URL = `${APP_URL}/app/login`
const DESTINATION_IN_APP = '/app/pipeline?novo=completo'
const NOTE = NOTA_TESTE.replace(/^\*/, '')

const form = reactive({ email: '', agencia: '', senha: '', whatsapp: '' })
const sending = ref(false)
const error = ref('')
const alreadyHasAccount = ref(false)

function onWhatsapp(e) {
  const masked = maskPhoneBR(e.target.value)
  form.whatsapp = masked
  e.target.value = masked
}

async function submit() {
  error.value = ''
  alreadyHasAccount.value = false
  if (form.senha.length < 6) {
    error.value = 'A senha precisa ter pelo menos 6 caracteres.'
    return
  }
  if (form.whatsapp.replace(/\D/g, '').length < 10) {
    error.value = 'Informe o WhatsApp com DDD.'
    return
  }
  sending.value = true
  try {
    const account = await criarContaGratis({
      email: form.email.trim(),
      agencia: form.agencia.trim(),
      senha: form.senha,
      whatsapp: form.whatsapp.trim(),
    })
    window.location.href = urlDoApp(account, DESTINATION_IN_APP)
  } catch (err) {
    if (err.status === 409) alreadyHasAccount.value = true
    else error.value = err.message
    sending.value = false
  }
}
</script>

<template>
  <ModalShell labelledby="signup-title" @fechar="emit('fechar')">
    <form class="signup" @submit.prevent="submit">
      <header class="head">
        <img class="avatar" src="/maria3d/avatar.webp" alt="" width="56" height="56" />
        <div>
          <h2 id="signup-title">Crie sua conta grátis</h2>
          <p>Leva meio minuto. Você já entra no AgenteOffice e monta a sua primeira viagem com a Mariá.</p>
        </div>
      </header>

      <FormField label="Seu e-mail">
        <input v-model="form.email" required type="email" autocomplete="email" placeholder="voce@suaagencia.com.br" />
      </FormField>
      <FormField label="Nome da agência">
        <input v-model="form.agencia" required autocomplete="organization" placeholder="Ex.: Sonhos Viagens" />
      </FormField>
      <FormField label="Crie uma senha" hint="Mínimo 6 caracteres. Você entra com o e-mail e esta senha.">
        <input v-model="form.senha" required type="password" autocomplete="new-password" minlength="6" placeholder="••••••" />
      </FormField>
      <FormField label="WhatsApp">
        <input
          :value="form.whatsapp"
          required
          inputmode="numeric"
          autocomplete="tel"
          placeholder="(11) 98765-4321"
          @input="onWhatsapp"
        />
      </FormField>

      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <p v-if="alreadyHasAccount" class="notice" role="alert" data-testid="ja-tem-conta">
        Já existe uma conta com esse e-mail.
        <a :href="LOGIN_URL">Entrar no AgenteOffice</a>
      </p>

      <button type="submit" class="btn btn-primary submit" :disabled="sending">
        <template v-if="sending">
          <svg class="spin" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M12 3a9 9 0 1 0 9 9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
          </svg>
          Criando sua conta…
        </template>
        <template v-else>
          Criar conta e entrar
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </template>
      </button>
      <p class="note">{{ NOTE }}</p>
      <p class="login">Já tem conta? <a :href="LOGIN_URL">Entrar</a></p>
    </form>
  </ModalShell>
</template>

<style scoped>
.signup {
  display: grid;
  gap: 16px;
  padding: 30px 30px 26px;
}

.head {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding-right: 32px;
  margin-bottom: 4px;
}

.avatar {
  flex: none;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--green-soft);
  object-fit: cover;
}

.head h2 {
  font-size: 24px;
  font-weight: 800;
}

.head p {
  margin-top: 6px;
  font-size: 14.5px;
  line-height: 1.5;
  color: var(--ink-soft);
}

.error,
.notice {
  padding: 10px 12px;
  border-radius: 10px;
  font-size: 13.5px;
  line-height: 1.45;
}

.error {
  font-weight: 600;
  color: #b42318;
  background: #fef1f0;
}

.notice {
  color: var(--ink);
  background: var(--green-soft);
}

.notice a,
.login a {
  font-weight: 600;
  color: var(--green-deep);
  text-decoration: underline;
  text-underline-offset: 2px;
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

.spin {
  animation: spin 0.8s linear infinite;
}

.note {
  text-align: center;
  font-size: 12.5px;
  color: var(--muted);
}

.login {
  text-align: center;
  font-size: 13.5px;
  color: var(--ink-soft);
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 560px) {
  .signup {
    padding: 24px 20px 22px;
    gap: 14px;
  }

  .avatar {
    width: 46px;
    height: 46px;
  }

  .head h2 {
    font-size: 21px;
  }
}
</style>
