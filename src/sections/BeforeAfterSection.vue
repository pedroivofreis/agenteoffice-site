<script setup>
import { BEFORE_AFTER } from '../lib/content.js'
</script>

<template>
  <section id="antes-e-depois" class="section before-after">
    <div class="page">
      <div class="section-head">
        <span class="eyebrow">O jeito antigo ficou para trás</span>
        <h2>Menos aba aberta. Mais viagem vendida.</h2>
      </div>
      <div class="pairs">
        <article v-for="(item, i) in BEFORE_AFTER" :key="item.old" class="pair">
          <div class="old">
            <span class="eyebrow muted">Do jeito antigo</span>
            <h3><s>{{ item.old }}</s></h3>
            <p>{{ item.oldText }}</p>
          </div>
          <div class="neu">
            <span class="eyebrow">{{ item.tag }}</span>
            <h3>{{ item.neu }}</h3>
            <p>{{ item.neuText }}</p>
            <span class="check" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
            </span>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.pairs {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.pair {
  display: grid;
  border: 1px solid var(--green-line);
  border-radius: 16px;
  overflow: hidden;
  background: #ffffff;
}

.old {
  padding: 24px 26px 20px;
}

.muted {
  color: var(--muted);
}

.old h3 {
  margin-top: 10px;
  font-size: 20px;
  color: #9a6a6a;
}

.old s {
  text-decoration-color: #e0574f;
  text-decoration-thickness: 2px;
}

.old p {
  margin-top: 8px;
  font-size: 14.5px;
  line-height: 1.5;
  color: var(--muted);
}

.neu {
  position: relative;
  padding: 22px 26px 24px;
  margin: 0 10px 10px;
  border-radius: 12px;
  background: linear-gradient(135deg, #eef8f7, #e3f3f2);
  border: 1px solid #cfe7e6;
}

.neu h3 {
  margin-top: 8px;
  font-size: 22px;
}

.neu p {
  margin-top: 8px;
  max-width: 88%;
  font-size: 15px;
  line-height: 1.5;
  color: var(--ink-soft);
}

.check {
  position: absolute;
  right: 18px;
  top: 18px;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--green-deep);
  box-shadow: 0 8px 18px -8px rgba(47, 127, 131, 0.8);
}

.check svg {
  width: 18px;
  height: 18px;
}

@media (max-width: 860px) {
  .pairs {
    grid-template-columns: 1fr;
  }
}
</style>
