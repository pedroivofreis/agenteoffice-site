<script setup>
import { FAQ } from '../lib/faq.js'
import { WHATSAPP_ESPECIALISTA_HREF } from '../lib/data.js'
</script>

<template>
  <section id="perguntas" class="section faq">
    <div class="page grid">
      <div class="head">
        <span class="eyebrow">Perguntas frequentes</span>
        <h2>O que todo agente pergunta antes de começar.</h2>
        <p>Não achou a sua? Chama a gente no WhatsApp.</p>
        <a :href="WHATSAPP_ESPECIALISTA_HREF" class="btn btn-ghost" data-track="faq_whatsapp" target="_blank" rel="noopener">Falar com a gente</a>
      </div>

      <div class="list">
        <details v-for="(item, i) in FAQ" :key="item.q" :open="i === 0">
          <summary>
            <h3>{{ item.q }}</h3>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </summary>
          <p>
            {{ item.a }}
            <a v-if="item.link" :href="item.link.href" data-track="faq_conectar_ia" target="_blank" rel="noopener">{{ item.link.text }}</a>
          </p>
        </details>
      </div>
    </div>
  </section>
</template>

<style scoped>
.faq {
  scroll-margin-top: 68px;
}

.grid {
  display: grid;
  grid-template-columns: minmax(0, 0.75fr) minmax(0, 1.25fr);
  gap: 64px;
  align-items: start;
}

.head {
  position: sticky;
  top: 116px;
}

.head h2 {
  margin-top: 12px;
  font-size: clamp(2rem, 3.6vw, 2.8rem);
}

.head p {
  margin: 16px 0 24px;
  font-size: 17.5px;
  line-height: 1.55;
  color: var(--ink-soft);
}

.list {
  border-top: 1px solid var(--green-line);
}

details {
  border-bottom: 1px solid var(--green-line);
}

summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 22px 4px;
  list-style: none;
  cursor: pointer;
}

summary::-webkit-details-marker {
  display: none;
}

summary:focus-visible {
  outline: 2px solid var(--green-deep);
  outline-offset: 2px;
  border-radius: 6px;
}

summary h3 {
  font-size: 18px;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: -0.01em;
}

summary:hover h3 {
  color: var(--green-deep);
}

summary svg {
  flex: none;
  color: var(--green-deep);
  transition: transform 0.2s;
}

details[open] summary svg {
  transform: rotate(180deg);
}

details p {
  padding: 0 44px 24px 4px;
  font-size: 16px;
  line-height: 1.6;
  color: var(--ink-soft);
}

details a {
  font-weight: 600;
  color: var(--green-deep);
  text-decoration: underline;
  text-underline-offset: 3px;
}

@media (max-width: 960px) {
  .grid {
    grid-template-columns: 1fr;
    gap: 36px;
  }

  .head {
    position: static;
  }

  details p {
    padding-right: 4px;
  }
}

@media (prefers-reduced-motion: reduce) {
  summary svg {
    transition: none;
  }
}
</style>
