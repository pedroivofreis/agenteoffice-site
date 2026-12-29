<script setup>
import HeroScene from '../components/HeroScene.vue'
import StoreBadges from '../components/StoreBadges.vue'
import { openSignup } from '../lib/funnel.js'
</script>

<template>
  <section id="top" class="hero">
    <div class="page hero-grid">
      <div class="copy">
        <h1>Sua viagem inteira num lugar só. <span class="accent">E uma copilota que trabalha de verdade.</span></h1>
        <p class="lead">
          O CRM e o sistema da sua agência de viagens: propostas, clientes e financeiro no mesmo lugar. A Mariá é a copilota: cuida de tudo no sistema, no app, no WhatsApp, na sua IA e no Muse.
        </p>
        <div class="ctas">
          <button type="button" class="btn btn-primary" data-track="comecar_gratis_hero" @click="openSignup">Começar grátis</button>
          <a href="#testar" class="btn btn-ghost" data-track="testar_maria_hero">Testar a Mariá agora</a>
        </div>
        <p class="fine">Grátis para sempre: 3 viagens por mês, sem cartão de crédito.</p>
        <div class="apps">
          <span class="apps-label">A agência no celular</span>
          <StoreBadges />
        </div>
      </div>
      <div class="scene">
        <HeroScene />
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  padding: 56px 0 40px;
  background: linear-gradient(180deg, #ffffff 0%, #ffffff 60%, var(--bg-tint) 100%);
  overflow: hidden;
}

.hero-grid {
  display: grid;
  grid-template-columns: 1.08fr 0.92fr;
  gap: 40px;
  align-items: center;
}

h1 {
  font-size: clamp(2.3rem, 4.1vw, 3.55rem);
  font-weight: 800;
}

.accent {
  color: var(--green-deep);
}

.lead {
  margin-top: 22px;
  max-width: 520px;
  font-size: 19px;
  line-height: 1.55;
  color: var(--ink-soft);
}

.ctas {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 30px;
}

.fine {
  margin-top: 16px;
  font-size: 13.5px;
  color: var(--muted);
}

.apps {
  margin-top: 26px;
}

.apps-label {
  display: block;
  margin-bottom: 10px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--ink-soft);
}

@media (max-width: 960px) {
  .hero-grid {
    grid-template-columns: 1fr;
  }

  .scene {
    width: 100%;
    max-width: 360px;
    margin: 8px auto 0;
  }
}

@media (max-width: 560px) {
  .hero {
    padding-top: 32px;
  }

  h1 {
    font-size: 2.05rem;
  }

  .lead {
    font-size: 16.5px;
  }

  .ctas .btn {
    width: 100%;
    justify-content: center;
  }
}
</style>
