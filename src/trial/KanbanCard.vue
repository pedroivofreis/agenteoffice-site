<script setup>
import { computed } from 'vue'
import { fmtBRL, fmtData } from './mock.js'

const props = defineProps({
  viagem: { type: Object, required: true },
  corEtapa: { type: String, default: '#42A5F5' },
  etiqueta: { type: String, default: '' },
  bloqueado: { type: Boolean, default: false },
})

defineEmits(['abrir'])

const destino = computed(() => props.viagem.destino)
const nomeCard = computed(() => (props.viagem.cliente ? `Viagem de ${props.viagem.cliente}` : `Viagem ${destino.value.nome}`))
const iniciais = computed(() => {
  const partes = (props.viagem.cliente || 'Sem Cliente').split(/\s+/)
  return ((partes[0]?.[0] || '') + (partes[1]?.[0] || partes[0]?.[1] || '')).toUpperCase()
})
const estimado = computed(() => props.viagem.financeiro.custoEstimado)
const totalPax = computed(() => props.viagem.pax.adultos + props.viagem.pax.criancas)

function hideImage(event) {
  event.currentTarget.style.display = 'none'
}
</script>

<template>
  <button type="button" class="kanban-card" :style="{ '--col-color': corEtapa }" @click="$emit('abrir')">
    <div class="kanban-card-cover" :style="{ background: `linear-gradient(135deg, ${destino.grad[0]}, ${destino.grad[1]})` }">
      <img :src="destino.foto" alt="" loading="lazy" @error="hideImage" />
      <div class="kanban-card-cover-shade" />
      <span class="kanban-card-cover-fallback-label">{{ destino.nome }}{{ destino.uf ? ` · ${destino.uf}` : '' }}</span>
    </div>
    <span
      v-if="etiqueta"
      class="stage-badge"
      :style="{ background: `${corEtapa}22`, color: corEtapa, borderColor: `${corEtapa}44` }"
    >{{ etiqueta }}</span>

    <div class="card-head">
      <div class="card-name">{{ nomeCard }}</div>
      <span class="card-codigo">#{{ viagem.codigo }}</span>
    </div>
    <div class="card-dest">✈️ {{ destino.nome }}{{ destino.uf ? ` — ${destino.uf}` : '' }}</div>

    <div class="card-client-row">
      <div class="card-avatar">{{ iniciais }}</div>
      <span class="card-client-name">{{ viagem.cliente || 'Sem cliente' }}</span>
      <span class="card-pax">{{ totalPax }} pax</span>
    </div>

    <div class="card-fin-grid">
      <div class="card-fin-cell">
        <span class="card-fin-label">Venda</span>
        <span class="card-fin-value">{{ fmtBRL(viagem.financeiro.total) }}</span>
      </div>
      <div class="card-fin-cell">
        <span class="card-fin-label">Custo{{ estimado ? ' est.' : '' }}</span>
        <span class="card-fin-value" :class="{ 'valor-borrado': bloqueado }">{{ fmtBRL(viagem.financeiro.custo) }}</span>
      </div>
      <div class="card-fin-cell">
        <span class="card-fin-label">Comissão{{ estimado ? ' est.' : '' }}</span>
        <span class="card-fin-value comissao" :class="{ 'valor-borrado': bloqueado }">{{ fmtBRL(viagem.financeiro.comissao) }}</span>
      </div>
    </div>

    <div class="card-dates-row">
      <span class="card-date">📅 {{ fmtData(viagem.ida) }} – {{ fmtData(viagem.volta) }}</span>
      <span class="card-chat">💬</span>
    </div>
  </button>
</template>

<style scoped>
.kanban-card {
  --primary: #0c6b63;
  --primary-50: #e8f2f0;
  --primary-100: #ccfbf1;
  --text: #111827;
  --text-2: #374151;
  --text-3: #6b7280;
  --border: #e8ecf2;
  --green: #15803d;
  --r: 12px;
  --sh1: 0 1px 3px rgba(16, 24, 40, 0.07);
  --sh2: 0 8px 24px rgba(16, 24, 40, 0.13);
  display: block;
  font-family: 'Roboto', 'Inter', system-ui, sans-serif;
  color: var(--text);
  background: #fff;
  border: 1px solid var(--border);
  border-left: 4px solid var(--col-color, var(--primary));
  border-radius: var(--r);
  padding: 12px 12px 10px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.18s;
  position: relative;
  box-shadow: var(--sh1);
  text-align: left;
  width: 100%;
}

.kanban-card:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}

.kanban-card-cover {
  margin: -12px -12px 10px;
  width: calc(100% + 24px);
  aspect-ratio: 16 / 7;
  min-height: 96px;
  overflow: hidden;
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.kanban-card-cover img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.kanban-card-cover-shade {
  position: absolute;
  inset: 42% 0 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.6), transparent);
  pointer-events: none;
  z-index: 1;
}

.kanban-card-cover-fallback-label {
  position: absolute;
  bottom: 5px;
  left: 6px;
  right: 6px;
  text-align: center;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: #fff;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.88);
  pointer-events: none;
  z-index: 2;
}

.kanban-card:hover .kanban-card-cover img {
  transform: scale(1.04);
}

.kanban-card:hover {
  box-shadow: var(--sh2);
  border-color: #d1d5db;
  border-left-color: var(--col-color, var(--primary));
  transform: translateY(-2px);
}

.card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 4px;
}

.card-name {
  flex: 1;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--text);
  line-height: 1.3;
  margin-bottom: 3px;
}

.card-codigo {
  font-family: ui-monospace, monospace;
  font-size: 10px;
  font-weight: 600;
  color: var(--primary);
  background: var(--primary-50);
  border: 1px solid var(--primary-100);
  border-radius: 4px;
  padding: 2px 6px;
  flex-shrink: 0;
  line-height: 1;
  margin-top: 2px;
}

.card-dest {
  font-size: 12px;
  font-weight: 500;
  color: var(--primary);
  margin-bottom: 8px;
  line-height: 1.3;
}

.card-client-row {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 7px;
}

.card-avatar {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--primary);
  color: #fff;
  font-size: 8.5px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border: 1.5px solid var(--primary-100);
}

.card-client-name {
  font-size: 11.5px;
  color: var(--text-2);
  font-weight: 500;
  flex: 1;
}

.card-pax {
  font-size: 11px;
  color: var(--primary);
  font-weight: 600;
  background: var(--primary-50);
  padding: 1px 7px;
  border-radius: 20px;
  border: 1px solid var(--primary-100);
}

.card-fin-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 0;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid #ccfbf1;
  border-radius: 8px;
  overflow: hidden;
  background: linear-gradient(135deg, #f0fdfa 0%, #e8fbf8 100%);
}

.card-fin-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 5px 4px;
  text-align: center;
}

.card-fin-cell + .card-fin-cell {
  border-left: 1px solid #ccfbf1;
}

.card-fin-label {
  font-size: 9px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-3);
  margin-bottom: 2px;
}

.card-fin-value {
  font-size: 12px;
  font-weight: 800;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.card-fin-value.comissao {
  color: var(--green);
}

.card-dates-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
  padding-top: 7px;
  border-top: 1px solid #ccfbf1;
}

.card-date {
  font-size: 11px;
  color: var(--text-3);
  font-weight: 500;
}

.card-chat {
  font-size: 13px;
  opacity: 0.55;
}

.stage-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  font-size: 10px;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: 99px;
  border: 1px solid rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(2px);
  z-index: 3;
}

.valor-borrado {
  filter: blur(5px);
  user-select: none;
}
</style>
