<script setup>
import { GOOGLE_PLAY_URL, APP_STORE_URL } from '../lib/lojas.js'
</script>

<template>
  <div class="stores">
    <a class="play" :href="GOOGLE_PLAY_URL" data-track="google_play_hero" target="_blank" rel="noopener" aria-label="Baixar o AgenteOffice no Google Play">
      <img src="/lojas/google-play.png" alt="Disponível no Google Play" width="646" height="250" />
    </a>
    <a class="ios" :href="APP_STORE_URL" data-track="app_store_hero" target="_blank" rel="noopener" aria-label="Baixar o AgenteOffice na App Store">
      <img src="/lojas/app-store.svg" alt="Baixar na App Store" width="120" height="40" />
    </a>
  </div>
</template>

<style scoped>
.stores {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.play {
  display: block;
  margin: -7px 0;
}

.play img {
  display: block;
  width: auto;
  height: 60px;
}

.ios {
  display: block;
}

.ios img {
  display: block;
  width: auto;
  height: 46px;
}
</style>
