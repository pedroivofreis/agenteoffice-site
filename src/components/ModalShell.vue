<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

defineProps({
  labelledby: { type: String, default: '' },
  wide: { type: Boolean, default: false },
})

const emit = defineEmits(['fechar'])
const panel = ref(null)
let previousOverflow = ''
let previousFocus = null

function onKey(e) {
  if (e.key === 'Escape') emit('fechar')
}

onMounted(async () => {
  previousFocus = document.activeElement
  previousOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'
  window.addEventListener('keydown', onKey)
  await nextTick()
  panel.value?.querySelector('input, select, textarea')?.focus()
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  document.body.style.overflow = previousOverflow
  if (previousFocus && document.contains(previousFocus)) previousFocus.focus?.()
})
</script>

<template>
  <Teleport to="body">
    <div class="modal" role="dialog" aria-modal="true" :aria-labelledby="labelledby || undefined">
      <div class="overlay" @click="emit('fechar')" />
      <div ref="panel" class="panel" :class="{ wide }">
        <button type="button" class="close" aria-label="Fechar" @click="emit('fechar')">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
          </svg>
        </button>
        <div class="scroll">
          <slot />
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.modal {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  font-family: var(--body);
  color: var(--ink);
}

.overlay {
  position: absolute;
  inset: 0;
  background: rgba(17, 69, 82, 0.55);
  animation: fade 0.18s ease-out;
}

.panel {
  position: relative;
  display: flex;
  width: 100%;
  max-width: 460px;
  max-height: calc(100dvh - 32px);
  border-radius: var(--radius);
  background: #ffffff;
  box-shadow: 0 40px 80px -30px rgba(17, 69, 82, 0.55);
  overflow: hidden;
  animation: rise 0.22s ease-out;
}

.panel.wide {
  max-width: 940px;
}

.scroll {
  flex: 1;
  min-width: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.close {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 2;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--ink-soft);
  cursor: pointer;
}

.close:hover {
  background: var(--green-soft);
  color: var(--ink);
}

.close:focus-visible {
  outline: 2px solid var(--green);
  outline-offset: 2px;
}

@keyframes fade {
  from {
    opacity: 0;
  }
}

@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
}

@media (max-width: 560px) {
  .modal {
    padding: 10px;
  }

  .panel {
    max-height: calc(100dvh - 20px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .overlay,
  .panel {
    animation: none;
  }
}
</style>
