<script setup>
import { computed, ref } from 'vue'
import PeriodToggle from '../components/PeriodToggle.vue'
import { PLANS, PRECOS, COMPARATIVO, LINHA_CREDIBILIDADE, NOTA_MIGRACAO, NOTA_CONTRATO } from '../lib/data.js'
import { brl, precoDoPlano } from '../lib/precos.js'
import { openCheckout, openSignup } from '../lib/funnel.js'

const period = ref('anual')
const tableOpen = ref(false)
const mobilePlan = ref(2)

const NAMES = PLANS.map((p) => p.name)
const credibility = LINHA_CREDIBILIDADE.join(' · ')
const fromYearly = (slug) => brl(Math.round((PRECOS[slug].anual / 12) * 100) / 100)
const subtitle = `Embarque a partir de ${fromYearly('embarque')}/mês e Escala a partir de ${fromYearly('escala')}/mês, no plano anual.`

const cards = computed(() =>
  PLANS.map((p) => ({ ...p, price: precoDoPlano(p.slug, period.value) })),
)

function choose(plan) {
  if (plan.slug === 'gratis') openSignup()
  else openCheckout(plan.slug, period.value)
}

function ctaClass(plan) {
  if (plan.slug === 'gratis') return 'btn-primary'
  if (plan.highlight) return 'btn-dark'
  return 'btn-ghost'
}
</script>

<template>
  <section id="planos" class="section plans">
    <div class="page">
      <div class="section-head centered">
        <span class="eyebrow">Planos</span>
        <h2>Comece grátis. Assine quando a agência pedir.</h2>
        <p>{{ subtitle }}</p>
        <div class="toggle">
          <PeriodToggle v-model="period" />
        </div>
      </div>

      <div class="cards">
        <article v-for="p in cards" :key="p.slug" class="card" :class="{ hl: p.highlight }" :data-plan="p.slug">
          <span v-if="p.badge" class="badge">{{ p.badge }}</span>
          <h3>{{ p.name }}</h3>
          <p class="desc">{{ p.desc }}</p>
          <div class="price">
            <strong>{{ p.price ? p.price.valor : 'R$ 0' }}</strong>
            <span>{{ p.price ? p.price.sufixo : 'para sempre' }}</span>
          </div>
          <div class="detail">{{ p.price ? p.price.detalhe : 'Sem cartão de crédito' }}</div>
          <div v-if="p.destaqueLinha" class="highlight">{{ p.destaqueLinha }}</div>
          <ul class="features">
            <li v-for="f in p.features" :key="f">
              <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
                <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <span>{{ f }}</span>
            </li>
          </ul>
          <button type="button" class="btn cta" :class="ctaClass(p)" :data-track="`plano_${p.slug}`" @click="choose(p)">{{ p.cta }}</button>
        </article>
      </div>

      <p class="cred">{{ credibility }}</p>

      <div class="compare">
        <button
          type="button"
          class="compare-toggle"
          :aria-expanded="tableOpen"
          aria-controls="planos-comparativo"
          @click="tableOpen = !tableOpen"
        >
          {{ tableOpen ? 'Esconder a comparação' : 'Ver tudo o que vem em cada plano' }}
          <svg :class="{ up: tableOpen }" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>

        <div v-show="tableOpen" id="planos-comparativo" class="compare-body">
          <h3 class="compare-title">Tudo o que vem no AgenteOffice</h3>
          <p class="compare-sub">Plano por plano, sem letra miúda.</p>

          <div class="mobile">
            <div class="tabs" role="tablist" aria-label="Plano">
              <button
                v-for="(n, i) in NAMES"
                :key="n"
                type="button"
                role="tab"
                :aria-selected="mobilePlan === i"
                :class="{ on: mobilePlan === i }"
                @click="mobilePlan = i"
              >
                {{ n }}
              </button>
            </div>
            <div v-for="g in COMPARATIVO" :key="g.grupo" class="m-group">
              <div class="group-name">{{ g.grupo }}</div>
              <ul>
                <li v-for="[item, cols] in g.itens" :key="item" :class="{ off: cols[mobilePlan] === false }">
                  <span class="m-item">{{ item }}</span>
                  <span class="m-cell">
                    <svg v-if="cols[mobilePlan] === true" class="yes" viewBox="0 0 24 24" width="18" height="18" aria-label="Incluso" role="img">
                      <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    <svg v-else-if="cols[mobilePlan] === false" class="no" viewBox="0 0 24 24" width="16" height="16" aria-label="Não incluso" role="img">
                      <path d="M6 12h12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
                    </svg>
                    <span v-else class="txt">{{ cols[mobilePlan] }}</span>
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <table class="desktop">
            <thead>
              <tr>
                <th class="item-col"><span class="sr-only">Recurso</span></th>
                <th v-for="n in NAMES" :key="n" class="plan-col">{{ n }}</th>
              </tr>
            </thead>
            <tbody v-for="g in COMPARATIVO" :key="g.grupo">
              <tr class="group-row">
                <th colspan="4" class="group-name">{{ g.grupo }}</th>
              </tr>
              <tr v-for="[item, cols] in g.itens" :key="item" class="row">
                <td class="item">{{ item }}</td>
                <td v-for="(c, i) in cols" :key="i" class="cell">
                  <svg v-if="c === true" class="yes" viewBox="0 0 24 24" width="18" height="18" aria-label="Incluso" role="img">
                    <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                  <svg v-else-if="c === false" class="no" viewBox="0 0 24 24" width="16" height="16" aria-label="Não incluso" role="img">
                    <path d="M6 12h12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
                  </svg>
                  <span v-else class="txt">{{ c }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="notes">
          <p>{{ NOTA_MIGRACAO }}</p>
          <p>{{ NOTA_CONTRATO }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.centered {
  margin-left: auto;
  margin-right: auto;
  text-align: center;
}

.toggle {
  margin-top: 28px;
}

.cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  align-items: stretch;
}

.card {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 30px 28px 28px;
  border: 1px solid var(--green-line);
  border-radius: var(--radius);
  background: #ffffff;
}

.card.hl {
  border: 2px solid var(--green-deep);
  padding: 29px 27px 27px;
  box-shadow: 0 30px 60px -36px rgba(47, 127, 131, 0.55);
}

.badge {
  position: absolute;
  top: -13px;
  left: 26px;
  padding: 5px 12px;
  border-radius: 999px;
  background: var(--green-deep);
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 600;
}

.card h3 {
  font-size: 21px;
  font-weight: 800;
}

.desc {
  margin-top: 6px;
  min-height: 42px;
  font-size: 14.5px;
  line-height: 1.45;
  color: var(--ink-soft);
}

.price {
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin-top: 18px;
}

.price strong {
  font-family: var(--display);
  font-size: 40px;
  font-weight: 800;
  letter-spacing: -0.03em;
}

.price span {
  font-size: 14px;
  color: var(--ink-soft);
}

.detail {
  min-height: 20px;
  margin-top: 4px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--green-deep);
}

.highlight {
  margin-top: 16px;
  padding-left: 12px;
  border-left: 3px solid var(--orange);
  font-size: 14px;
  font-weight: 600;
}

.features {
  flex: 1;
  list-style: none;
  display: grid;
  align-content: start;
  gap: 10px;
  margin-top: 20px;
}

.features li {
  display: flex;
  gap: 10px;
  font-size: 14.5px;
  line-height: 1.45;
  color: var(--ink-soft);
}

.features svg {
  flex: none;
  margin-top: 2px;
  color: var(--green-deep);
}

.cta {
  justify-content: center;
  width: 100%;
  margin-top: 28px;
}

.btn-dark {
  background: var(--ink);
  color: #ffffff;
}

.btn-dark:hover {
  background: #0b3540;
}

.cred {
  margin-top: 30px;
  text-align: center;
  font-size: 14px;
  font-weight: 500;
  color: var(--ink-soft);
}

.compare {
  margin-top: 40px;
}

.compare-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 auto;
  padding: 12px 20px;
  border: 1px solid var(--green-line);
  border-radius: 999px;
  background: #ffffff;
  font: 600 15px/1 var(--body);
  color: var(--ink);
  cursor: pointer;
}

.compare-toggle:hover {
  border-color: var(--green);
}

.compare-toggle svg {
  color: var(--green-deep);
  transition: transform 0.2s;
}

.compare-toggle svg.up {
  transform: rotate(180deg);
}

.compare-body {
  margin-top: 48px;
}

.compare-title {
  text-align: center;
  font-size: clamp(1.6rem, 3vw, 2.1rem);
  font-weight: 800;
}

.compare-sub {
  margin-top: 8px;
  text-align: center;
  color: var(--ink-soft);
}

.group-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--green-deep);
  text-align: left;
}

.yes {
  color: var(--green-deep);
}

.no {
  color: #c3d2d4;
}

.txt {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--ink);
}

.desktop {
  width: 100%;
  margin-top: 36px;
  border-collapse: separate;
  border-spacing: 0;
}

.desktop thead th {
  position: sticky;
  top: 68px;
  z-index: 1;
  padding: 16px 8px;
  background: #ffffff;
  border-bottom: 2px solid var(--ink);
}

.item-col {
  width: 46%;
}

.plan-col {
  width: 18%;
  font-family: var(--display);
  font-size: 18px;
  font-weight: 800;
  text-align: center;
}

.group-row th {
  padding: 30px 0 8px;
  border-bottom: 1px solid var(--green-line);
}

.row:hover {
  background: var(--bg-tint);
}

.item {
  padding: 14px 24px 14px 0;
  font-size: 14.5px;
  line-height: 1.45;
  color: var(--ink-soft);
  border-bottom: 1px solid #eef4f4;
}

.cell {
  padding: 14px 8px;
  text-align: center;
  vertical-align: middle;
  border-bottom: 1px solid #eef4f4;
}

.cell svg {
  display: block;
  margin: 0 auto;
}

.mobile {
  display: none;
  margin-top: 28px;
}

.tabs {
  position: sticky;
  top: 76px;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  padding: 4px;
  border: 1px solid var(--green-line);
  border-radius: 999px;
  background: #ffffff;
}

.tabs button {
  height: 38px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  font: 600 14px/1 var(--body);
  color: var(--ink-soft);
  cursor: pointer;
}

.tabs button.on {
  background: var(--green-deep);
  color: #ffffff;
}

.m-group {
  margin-top: 24px;
}

.m-group ul {
  list-style: none;
  margin-top: 8px;
  border-top: 1px solid #eef4f4;
}

.m-group li {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 0;
  border-bottom: 1px solid #eef4f4;
}

.m-item {
  font-size: 14.5px;
  line-height: 1.45;
  color: var(--ink-soft);
}

.m-group li.off .m-item {
  color: #a3b5b8;
}

.m-cell {
  flex: none;
  min-width: 24px;
  text-align: right;
}

.m-cell svg {
  display: inline-block;
}

.notes {
  display: grid;
  gap: 4px;
  margin-top: 24px;
  font-size: 12.5px;
  color: var(--muted);
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

@media (max-width: 980px) {
  .cards {
    grid-template-columns: 1fr;
    max-width: 520px;
    margin: 0 auto;
    gap: 28px;
  }

  .desc {
    min-height: 0;
  }
}

@media (max-width: 760px) {
  .desktop {
    display: none;
  }

  .mobile {
    display: block;
  }
}

@media (max-width: 560px) {
  .card,
  .card.hl {
    padding: 26px 20px 22px;
  }

  .price strong {
    font-size: 36px;
  }

  .compare-toggle {
    width: 100%;
    justify-content: center;
  }
}
</style>
