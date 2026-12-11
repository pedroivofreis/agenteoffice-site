<script setup>
defineProps({
  backLabel: { type: String, default: '' },
})

defineEmits(['back'])
</script>

<template>
  <div class="screen">
    <header class="bar">
      <img src="/logo_hor_col.png" alt="AgenteOffice" class="logo" />
      <button v-if="backLabel" type="button" class="back" @click="$emit('back')">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M19 12H5" />
          <path d="M12 19l-7-7 7-7" />
        </svg>
        {{ backLabel }}
      </button>
    </header>
    <div class="body">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.screen {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  background: #ffffff;
}

.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px clamp(16px, 4vw, 40px);
  border-bottom: 1px solid var(--green-line);
}

.logo {
  height: 26px;
  width: auto;
}

.back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 38px;
  padding: 0 14px;
  border: 1px solid var(--green-line);
  border-radius: 999px;
  background: #ffffff;
  color: var(--ink);
  font: 500 14px/1 var(--body);
  cursor: pointer;
  transition: border-color 0.2s;
}

.back:hover {
  border-color: var(--green);
}

.back:focus-visible {
  outline: 2px solid var(--green-deep);
  outline-offset: 2px;
}

.body {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: clamp(20px, 5vw, 56px) clamp(16px, 4vw, 40px);
}

@media (max-width: 480px) {
  .logo {
    height: 22px;
  }

  .back {
    height: 34px;
    padding: 0 12px;
    font-size: 13px;
  }
}
</style>
