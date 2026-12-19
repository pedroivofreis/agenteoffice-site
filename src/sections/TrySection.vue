<script setup>
import TripBox from '../components/TripBox.vue'
import Maria from '../components/Maria.vue'
</script>

<template>
  <section id="testar" class="try">
    <div class="page grid">
      <div class="copy">
        <h2>Conte uma viagem. A Mariá monta na hora.</h2>
        <p>
          Escreva do jeito que você falaria com um colega, ou solte o PDF da operadora. A viagem nasce dentro do sistema, com a proposta pronta para enviar. Você vê tudo antes de criar a conta.
        </p>
        <TripBox />
      </div>
      <div class="guide">
        <div class="bubble">Me conta a viagem que você está cotando. Eu cuido do resto.</div>
        <div class="figure"><Maria wave /></div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.try {
  padding: 96px 0;
  background: #ffffff;
}

.grid {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr);
  gap: 56px;
  align-items: center;
}

.copy h2 {
  font-size: clamp(1.9rem, 3.4vw, 2.7rem);
}

.copy p {
  margin: 16px 0 28px;
  max-width: 600px;
  font-size: 17.5px;
  line-height: 1.55;
  color: var(--ink-soft);
}

.guide {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.bubble {
  position: relative;
  max-width: 260px;
  margin-bottom: 18px;
  padding: 14px 18px;
  border-radius: 16px;
  background: #ffffff;
  border: 1px solid var(--green-line);
  box-shadow: 0 18px 40px -28px rgba(17, 69, 82, 0.45);
  font-size: 15px;
  line-height: 1.45;
  color: var(--ink);
}

.bubble::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: -8px;
  width: 14px;
  height: 14px;
  translate: -50% 0;
  rotate: 45deg;
  background: #ffffff;
  border-right: 1px solid var(--green-line);
  border-bottom: 1px solid var(--green-line);
}

.figure {
  width: 220px;
}

@media (max-width: 960px) {
  .try {
    padding: 64px 0;
  }

  .grid {
    grid-template-columns: 1fr;
    gap: 24px;
  }

  .guide {
    order: -1;
    flex-direction: row;
    align-items: flex-end;
    justify-content: flex-start;
    gap: 12px;
  }

  .figure {
    order: -1;
    width: 92px;
    flex: none;
  }

  .bubble {
    margin-bottom: 40px;
    font-size: 14px;
  }

  .bubble::after {
    left: -8px;
    bottom: 18px;
    translate: 0 0;
    rotate: 135deg;
  }
}
</style>
