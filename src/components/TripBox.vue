<script setup>
import { ref } from 'vue'
import { openTrial } from '../lib/funnel.js'

const EXEMPLOS = [
  'Casal, Porto de Galinhas, 7 noites, saída GRU, uns R$ 9 mil',
  'Família, Orlando, 10 dias em janeiro, 2 adultos e 2 crianças',
  'Viagem para Mariana e João, Cancún em setembro, all inclusive',
]

const texto = ref('')
const arrastando = ref(false)
const guia = ref(false)
const campo = ref(null)
const fileInput = ref(null)
let dragDepth = 0

function enviar(t = texto.value) {
  if (!t.trim()) {
    guia.value = true
    campo.value?.focus({ preventScroll: true })
    return
  }
  guia.value = false
  openTrial({ tipo: 'texto', valor: t.trim() })
}

function usarExemplo(e) {
  texto.value = e
  enviar(e)
}

function onInput() {
  if (guia.value) guia.value = false
}

function abrirArquivo(file) {
  if (file) openTrial({ tipo: 'arquivo', valor: file })
}

function onDragEnter(ev) {
  if (!ev.dataTransfer?.types?.includes('Files')) return
  dragDepth += 1
  arrastando.value = true
}

function onDragLeave() {
  dragDepth = Math.max(0, dragDepth - 1)
  if (dragDepth === 0) arrastando.value = false
}

function onDrop(ev) {
  dragDepth = 0
  arrastando.value = false
  abrirArquivo(ev.dataTransfer?.files?.[0])
}

function onFileChange(ev) {
  abrirArquivo(ev.target.files?.[0])
  ev.target.value = ''
}
</script>

<template>
  <div class="tripbox">
    <div
      class="box"
      :class="{ dragging: arrastando, guided: guia }"
      @dragenter.prevent="onDragEnter"
      @dragover.prevent
      @dragleave.prevent="onDragLeave"
      @drop.prevent="onDrop"
    >
      <label for="campo-monte-viagem" class="title">Monte a viagem do seu cliente</label>
      <form class="field" @submit.prevent="enviar()">
        <svg class="lead-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <input
          id="campo-monte-viagem"
          ref="campo"
          v-model="texto"
          type="text"
          enterkeyhint="send"
          autocomplete="off"
          placeholder="Casal, Porto de Galinhas, 7 noites, saída GRU…"
          :aria-describedby="guia ? 'tripbox-guia' : undefined"
          @input="onInput"
        />
        <button type="submit" class="go" aria-label="Gerar a viagem">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M3 20v-6l8-2-8-2V4l19 8z" />
          </svg>
        </button>
      </form>

      <p v-if="guia" id="tripbox-guia" class="guide" role="status" data-testid="guia-campo">
        Comece por aqui: escreva a viagem que você está cotando (destino, quando, quantas pessoas e o valor) e toque na seta. Ou escolha um dos exemplos abaixo.
      </p>

      <button type="button" class="file" @click="fileInput?.click()">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <path d="M17 8l-5-5-5 5" />
          <path d="M12 3v12" />
        </svg>
        <span>{{ arrastando ? 'Solte o arquivo aqui' : 'ou envie o PDF ou o print da cotação da operadora' }}</span>
      </button>
      <input
        ref="fileInput"
        type="file"
        class="hidden-input"
        accept=".pdf,application/pdf,image/*"
        aria-label="Enviar o PDF ou o print da cotação"
        tabindex="-1"
        @change="onFileChange"
      />
    </div>

    <div class="examples" role="group" aria-label="Exemplos de viagem">
      <span class="examples-label">Ou teste com um exemplo:</span>
      <button v-for="e in EXEMPLOS" :key="e" type="button" class="example" @click="usarExemplo(e)">{{ e }}</button>
    </div>

    <p class="note">Você vê a proposta pronta antes de criar conta.</p>
  </div>
</template>

<style scoped>
.tripbox {
  width: 100%;
  max-width: 620px;
}

.box {
  padding: 16px 16px 8px;
  border: 1.5px solid var(--green-line);
  border-radius: var(--radius);
  background: #ffffff;
  box-shadow: 0 24px 50px -36px rgba(17, 69, 82, 0.45);
  transition: border-color 0.2s, background 0.2s;
}

.box.dragging {
  border-color: var(--green);
  border-style: dashed;
  background: var(--green-soft);
}

.box.guided {
  border-color: var(--orange);
}

.title {
  display: block;
  margin: 0 2px 10px;
  font: 700 15px/1.3 var(--display);
  color: var(--ink);
  cursor: text;
}

.field {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 4px 4px 14px;
  border: 1.5px solid var(--green-line);
  border-radius: 12px;
  background: #ffffff;
  transition: border-color 0.2s;
}

.field:focus-within {
  border-color: var(--green-deep);
}

.lead-icon {
  color: var(--muted);
  flex-shrink: 0;
}

.field input {
  flex: 1;
  min-width: 0;
  height: 48px;
  border: none;
  outline: none;
  background: transparent;
  font: 400 16px var(--body);
  color: var(--ink);
}

.field input::placeholder {
  color: var(--muted);
}

.go {
  width: 52px;
  height: 48px;
  flex-shrink: 0;
  border: none;
  border-radius: 10px;
  background: var(--green-deep);
  color: #ffffff;
  display: grid;
  place-content: center;
  cursor: pointer;
  transition: background 0.2s;
}

.go:hover {
  background: #246c70;
}

.guide {
  margin: 10px 2px 0;
  font-size: 14px;
  line-height: 1.45;
  font-weight: 600;
  color: var(--ink);
}

.file {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 12px 8px 8px;
  border: none;
  background: transparent;
  font: 400 14px/1.35 var(--body);
  color: var(--ink-soft);
  cursor: pointer;
}

.file span {
  text-decoration: underline;
  text-underline-offset: 3px;
  text-decoration-color: var(--green-line);
}

.file:hover {
  color: var(--green-deep);
}

.file:hover span {
  text-decoration-color: currentColor;
}

.hidden-input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}

.examples {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 16px;
}

.examples-label {
  width: 100%;
  font-size: 13.5px;
  color: var(--muted);
}

.example {
  padding: 8px 14px;
  border: 1px solid var(--green-line);
  border-radius: 999px;
  background: #ffffff;
  font: 400 13px/1.3 var(--body);
  color: var(--ink-soft);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s, background 0.2s;
}

.example:hover {
  border-color: var(--green);
  color: var(--ink);
  background: var(--green-soft);
}

.go:focus-visible,
.file:focus-visible,
.example:focus-visible {
  outline: 2px solid var(--green-deep);
  outline-offset: 2px;
}

.note {
  margin-top: 14px;
  font-size: 13.5px;
  color: var(--muted);
}
</style>
