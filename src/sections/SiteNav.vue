<script setup>
import { APP_URL } from '../lib/data.js'
import { openSignup } from '../lib/funnel.js'
</script>

<template>
  <header class="nav">
    <div class="page nav-inner">
      <a href="#top" class="logo"><img src="/logo_hor_col.png" alt="AgenteOffice" /></a>
      <nav class="links">
        <a href="#bussola">Funcionalidades</a>
        <a href="#maria">Mariá</a>
        <a href="#financeiro">Financeiro</a>
        <a href="#proposta">Proposta</a>
        <a href="#planos">Planos</a>
        <a href="/blog">Blog</a>
      </nav>
      <div class="actions">
        <a :href="APP_URL" class="enter" data-track="entrar_nav">Entrar</a>
        <button type="button" class="btn btn-primary small" data-track="comecar_gratis_nav" @click="openSignup">Começar grátis</button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.nav {
  position: sticky;
  top: 0;
  z-index: 50;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(214, 232, 232, 0.7);
}

.nav-inner {
  height: 68px;
  display: flex;
  align-items: center;
  gap: 32px;
}

.logo img {
  height: 30px;
  display: block;
}

.links {
  display: flex;
  gap: 28px;
  margin-left: auto;
  font-size: 14.5px;
  color: var(--ink-soft);
}

.links a:hover {
  color: var(--ink);
}

.actions {
  display: flex;
  align-items: center;
  gap: 18px;
}

.enter {
  font-size: 14.5px;
  font-weight: 500;
}

.small {
  height: 40px;
  padding: 0 18px;
  font-size: 14px;
}

@media (max-width: 860px) {
  .links {
    display: none;
  }

  .actions {
    margin-left: auto;
    gap: 14px;
  }
}

@media (max-width: 420px) {
  .nav-inner {
    gap: 12px;
  }

  .logo img {
    height: 26px;
  }

  .small {
    padding: 0 14px;
  }
}
</style>
