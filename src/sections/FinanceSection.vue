<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import BrowserFrame from '../components/BrowserFrame.vue'
import { LEDGER } from '../lib/content.js'

const matched = ref(0)
let timer = 0
let rest = 0

function step() {
  if (document.hidden) return
  if (matched.value < LEDGER.length) {
    matched.value += 1
    return
  }
  rest += 1
  if (rest < 4) return
  rest = 0
  matched.value = 0
}

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    matched.value = LEDGER.length
    return
  }
  timer = setInterval(step, 900)
})

onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <section id="financeiro" class="section finance">
    <div class="page grid">
      <div class="copy">
        <span class="eyebrow">Gestão financeira</span>
        <h2>O financeiro que fecha a conta de cada viagem.</h2>
        <p>
          O que o cliente pagou, o que foi para o fornecedor e a comissão ficam amarrados na viagem. Você sabe o que entrou, o que falta e quanto a agência ganhou, sem planilha.
        </p>
        <ul class="list">
          <li><strong>Recebimentos</strong> com parcelas, vencimento e forma de pagamento</li>
          <li><strong>Fornecedores</strong> em aberto e pagos, viagem por viagem</li>
          <li><strong>Comissões</strong> para não esquecer nenhuma</li>
          <li><strong>Lucro estimado</strong> da viagem e do mês</li>
          <li><strong>Conciliação com o extrato do banco</strong> <span class="soon">em breve</span></li>
        </ul>
      </div>

      <div class="visual">
        <BrowserFrame src="/telas/financeiro.webp" alt="Tela do financeiro do AgenteOffice" url="app.agenteoffice.com.br/financeiro" />
        <div class="ledger">
          <div class="ledger-head">
            <strong>Conciliação por viagem</strong>
            <span>{{ matched }} de {{ LEDGER.length }} conferidos</span>
          </div>
          <ul>
            <li v-for="(row, i) in LEDGER" :key="row.trip + row.what" :class="[row.kind, { ok: i < matched, now: i === matched }]">
              <div class="info">
                <small>{{ row.trip }}</small>
                <span>{{ row.what }}</span>
              </div>
              <b>{{ row.value }}</b>
              <i class="tick" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
              </i>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.finance {
  background: var(--bg-tint);
  overflow: hidden;
}

.grid {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
  gap: 56px;
  align-items: center;
}

.copy h2 {
  margin-top: 12px;
  font-size: clamp(2rem, 3.8vw, 2.9rem);
}

.copy p {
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
  font-size: 15.5px;
  color: var(--ink-soft);
}

.list li {
  position: relative;
  padding-left: 22px;
}

.list li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 7px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--green);
}

.list strong {
  color: var(--ink);
}

.soon {
  white-space: nowrap;
  margin-left: 6px;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  color: #b4661c;
  background: #fdf0e1;
}

.visual {
  position: relative;
  padding-bottom: 150px;
}

.ledger {
  position: absolute;
  left: -40px;
  bottom: 0;
  width: 380px;
  padding: 16px;
  border-radius: 14px;
  background: #ffffff;
  border: 1px solid var(--green-line);
  box-shadow: 0 30px 60px -24px rgba(17, 69, 82, 0.45);
}

.ledger-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 10px;
  font-size: 14px;
}

.ledger-head span {
  font-size: 12px;
  color: var(--muted);
}

.ledger ul {
  list-style: none;
  display: grid;
  gap: 6px;

}

.ledger li {
  display: grid;
  grid-template-columns: 1fr auto 26px;
  align-items: center;
  gap: 10px;
  padding: 9px 10px;
  border-radius: 10px;
  border: 1px solid #eef4f4;
  transition: background 0.3s, border-color 0.3s;
}

.ledger li.now {
  border-color: var(--green);
}

.ledger li.ok {
  background: #f1faf8;
  border-color: #d4ecea;
}

.info {
  display: grid;
  min-width: 0;
}

.info small {
  font-size: 11.5px;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.info span {
  font-size: 13px;
}

.ledger b {
  font-size: 13.5px;
  font-variant-numeric: tabular-nums;
}

.in b,
.fee b {
  color: #1f8a5b;
}

.out b {
  color: #c0504a;
}

.tick {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 1.5px dashed #c9dcdc;
  color: transparent;
  transition: all 0.3s;
}

.tick svg {
  width: 14px;
  height: 14px;
}

.ok .tick {
  border: 0;
  background: var(--green-deep);
  color: #ffffff;
  scale: 1.05;
}

@media (max-width: 960px) {
  .grid {
    grid-template-columns: 1fr;
  }

  .ledger {
    position: relative;
    left: 0;
    width: 100%;
    margin-top: -40px;
  }

  .visual {
    padding-bottom: 0;
  }
}
</style>
