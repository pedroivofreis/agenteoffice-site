<script setup>
import apple from '../assets/brands/apple.svg?raw'
import { GOOGLE_PLAY_URL, APP_STORE_URL } from '../lib/lojas.js'
</script>

<template>
  <div class="stores">
    <a class="play" :href="GOOGLE_PLAY_URL" data-track="google_play_hero" target="_blank" rel="noopener" aria-label="Baixar o AgenteOffice no Google Play">
      <img src="/lojas/google-play.png" alt="Disponível no Google Play" width="646" height="250" />
    </a>
    <a v-if="APP_STORE_URL" class="ios" :href="APP_STORE_URL" data-track="app_store_hero" target="_blank" rel="noopener">
      <span class="logo" v-html="apple" />
      <span class="text"><small>Baixar na</small>App Store</span>
    </a>
    <span v-else class="ios soon">
      <span class="logo" v-html="apple" />
      <span class="text"><small>Em breve na</small>App Store</span>
    </span>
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
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 46px;
  padding: 0 14px 0 12px;
  border-radius: 8px;
  background: #000000;
  color: #ffffff;
  text-decoration: none;
}

.ios.soon {
  background: #ffffff;
  color: var(--ink-soft);
  border: 1px dashed var(--green-line);
}

.logo {
  display: grid;
  width: 20px;
  height: 20px;
}

.logo :deep(svg) {
  width: 100%;
  height: 100%;
  fill: currentColor;
}

.text {
  display: flex;
  flex-direction: column;
  font-family: var(--display);
  font-weight: 700;
  font-size: 16px;
  line-height: 1.05;
}

.text small {
  font-family: var(--body);
  font-weight: 500;
  font-size: 10.5px;
}
</style>
