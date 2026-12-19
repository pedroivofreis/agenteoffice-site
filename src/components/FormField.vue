<script setup>
defineProps({
  label: { type: String, required: true },
  hint: { type: String, default: '' },
  error: { type: String, default: '' },
})
</script>

<template>
  <label class="field" :class="{ invalid: error }">
    <span class="label">{{ label }}</span>
    <slot />
    <span v-if="error" class="field-error" role="alert">{{ error }}</span>
    <span v-else-if="hint" class="hint">{{ hint }}</span>
  </label>
</template>

<style scoped>
.field {
  display: block;
}

.label {
  display: block;
  margin-bottom: 6px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--ink);
}

.hint {
  display: block;
  margin-top: 5px;
  font-size: 12.5px;
  color: var(--muted);
}

.field :slotted(input),
.field :slotted(textarea) {
  display: block;
  width: 100%;
  padding: 12px 14px;
  border: 1px solid var(--green-line);
  border-radius: 10px;
  background: #ffffff;
  font: 400 15px/1.4 var(--body);
  color: var(--ink);
  transition: border-color 0.15s, box-shadow 0.15s;
}

.field :slotted(textarea) {
  resize: none;
}

.field-error {
  display: block;
  margin-top: 5px;
  font-size: 12.5px;
  font-weight: 600;
  color: #b42318;
}

.invalid :slotted(input),
.invalid :slotted(input:focus) {
  border-color: #b42318;
  box-shadow: 0 0 0 3px rgba(180, 35, 24, 0.15);
}

.field :slotted(input::placeholder),
.field :slotted(textarea::placeholder) {
  color: #a3b5b8;
}

.field :slotted(input:focus),
.field :slotted(textarea:focus) {
  outline: none;
  border-color: var(--green);
  box-shadow: 0 0 0 3px rgba(79, 163, 165, 0.18);
}
</style>
