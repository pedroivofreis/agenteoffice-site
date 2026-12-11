<script setup>
defineProps({
  modelValue: { type: String, required: true },
})

const emit = defineEmits(['update:modelValue'])

const OPTIONS = [
  { value: 'mensal', label: 'Mensal' },
  { value: 'anual', label: 'Anual' },
]
</script>

<template>
  <div class="toggle" role="radiogroup" aria-label="Periodicidade">
    <button
      v-for="o in OPTIONS"
      :key="o.value"
      type="button"
      role="radio"
      :aria-checked="modelValue === o.value"
      :class="{ on: modelValue === o.value }"
      @click="emit('update:modelValue', o.value)"
    >
      {{ o.label }}
    </button>
  </div>
</template>

<style scoped>
.toggle {
  display: inline-flex;
  padding: 4px;
  border: 1px solid var(--green-line);
  border-radius: 999px;
  background: #ffffff;
}

button {
  min-width: 92px;
  height: 38px;
  padding: 0 18px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  font: 600 14px/1 var(--body);
  color: var(--ink-soft);
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}

button:hover {
  color: var(--ink);
}

button.on {
  background: var(--green-deep);
  color: #ffffff;
}

button:focus-visible {
  outline: 2px solid var(--green);
  outline-offset: 2px;
}
</style>
