<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { loadGoogleIdentity } from './google.js'

const props = defineProps({
  clientId: { type: String, required: true },
})
const emit = defineEmits(['credential', 'unavailable'])

const MIN_WIDTH = 200
const MAX_WIDTH = 400

const slot = ref(null)
const ready = ref(false)
let alive = true

onMounted(async () => {
  try {
    const google = await loadGoogleIdentity()
    if (!alive || !slot.value) return
    google.accounts.id.initialize({
      client_id: props.clientId,
      callback: (response) => response?.credential && emit('credential', response.credential),
      ux_mode: 'popup',
      auto_select: false,
      itp_support: true,
      context: 'signup',
    })
    google.accounts.id.renderButton(slot.value, {
      type: 'standard',
      theme: 'outline',
      size: 'large',
      shape: 'rectangular',
      text: 'continue_with',
      locale: 'pt-BR',
      logo_alignment: 'left',
      width: Math.round(Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, slot.value.clientWidth))),
    })
    ready.value = true
  } catch {
    if (alive) emit('unavailable')
  }
})

onBeforeUnmount(() => {
  alive = false
})
</script>

<template>
  <div class="google" :class="{ ready }">
    <span class="or">ou</span>
    <div ref="slot" class="slot" />
  </div>
</template>

<style scoped>
.google {
  display: grid;
  gap: 12px;
  visibility: hidden;
}

.google.ready {
  visibility: visible;
}

.or {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
  color: var(--muted);
}

.or::before,
.or::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--green-line);
}

.slot {
  display: flex;
  justify-content: center;
  min-height: 44px;
}
</style>
