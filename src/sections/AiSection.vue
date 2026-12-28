<script setup>
import Maria from '../components/Maria.vue'
import { SKILLS } from '../lib/content.js'
</script>

<template>
  <section id="maria" class="section ai">
    <div class="page ai-grid">
      <div class="intro">
        <span class="eyebrow">A copilota da agência</span>
        <h2>Uma copilota de verdade. Ela faz, não só responde.</h2>
        <p>
          A Mariá não é um robô de perguntas prontas. Ela tem acesso ao seu AgenteOffice e executa, do cadastro do cliente ao lançamento do pagamento.
        </p>
        <div class="inception">
          <img src="/selos/nvidia-inception.svg" alt="NVIDIA Inception Program" width="500" height="216" loading="lazy" />
          <p>O AgenteOffice, casa da Mariá, é membro do programa da NVIDIA para startups.</p>
        </div>
        <div class="figure">
          <Maria expression="thinking" />
        </div>
      </div>

      <ol class="skills">
        <li v-for="(s, i) in SKILLS" :key="s.title" class="skill">
          <span class="n">0{{ i + 1 }}</span>
          <div>
            <h3>{{ s.title }}</h3>
            <p>{{ s.text }}</p>
            <div class="demo">
              <span class="you">{{ s.demo[0] }}</span>
              <span class="her"><b>Mariá</b>{{ s.demo[1] }}</span>
            </div>
          </div>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
.ai-grid {
  display: grid;
  grid-template-columns: 0.9fr 1.1fr;
  gap: 64px;
  align-items: start;
}

.intro {
  position: sticky;
  top: 100px;
}

.intro h2 {
  margin-top: 14px;
  font-size: clamp(2rem, 4vw, 3rem);
}

.intro p {
  margin-top: 18px;
  font-size: 18px;
  line-height: 1.55;
  color: var(--ink-soft);
}

.inception {
  display: flex;
  align-items: center;
  gap: 14px;
  max-width: 480px;
  margin-top: 24px;
}

.inception img {
  flex: none;
  width: 210px;
  margin-left: -11px;
  height: auto;
}

.intro .inception p {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.45;
}

.figure {
  width: 230px;
  margin: 32px 0 0 20px;
}

.skills {
  list-style: none;
  display: grid;
  gap: 16px;
}

.skill {
  display: grid;
  grid-template-columns: 44px 1fr;
  gap: 16px;
  padding: 26px;
  border: 1px solid var(--green-line);
  border-radius: var(--radius);
  background: #ffffff;
  transition: border-color 0.2s, transform 0.2s;
}

.skill:hover {
  border-color: var(--green);
  transform: translateY(-2px);
}

.n {
  font-size: 14px;
  font-weight: 600;
  color: var(--green-deep);
  padding-top: 5px;
}

.skill h3 {
  font-size: 21px;
}

.skill p {
  margin-top: 8px;
  font-size: 15.5px;
  line-height: 1.55;
  color: var(--ink-soft);
}

.demo {
  display: grid;
  gap: 8px;
  margin-top: 16px;
  font-size: 13.5px;
  line-height: 1.45;
}

.you,
.her {
  max-width: 88%;
  padding: 9px 12px;
  border-radius: 12px;
}

.you {
  justify-self: end;
  background: #f1f4f5;
  color: var(--ink-soft);
}

.her {
  justify-self: start;
  background: var(--green-soft);
}

.her b {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: var(--green-deep);
  margin-bottom: 3px;
}

@media (max-width: 960px) {
  .ai-grid {
    grid-template-columns: 1fr;
    gap: 40px;
  }

  .intro {
    position: static;
  }
}

@media (max-width: 700px) {
  .inception {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
}
</style>
