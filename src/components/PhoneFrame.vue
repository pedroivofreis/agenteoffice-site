<script setup>
defineProps({
  src: { type: String, required: true },
  alt: { type: String, default: '' },
})
</script>

<template>
  <figure class="phone">
    <div class="notch" />
    <div class="screen"><img :src="src" :alt="alt" loading="lazy" /></div>
  </figure>
</template>

<style scoped>
.phone {
  position: relative;
  margin: 0;
  width: 100%;
  aspect-ratio: 9 / 19;
  border: 9px solid #1f2a30;
  border-radius: 40px;
  overflow: hidden;
  background: #ffffff;
  box-shadow: 0 40px 80px -36px rgba(17, 69, 82, 0.55);
}

.notch {
  position: absolute;
  top: 6px;
  left: 50%;
  width: 34%;
  height: 22px;
  translate: -50% 0;
  border-radius: 999px;
  background: #1f2a30;
  z-index: 2;
}

.screen {
  position: absolute;
  inset: 0;
  padding-top: 34px;
  overflow: hidden;
  background: #ffffff;
}

img {
  display: block;
  width: 100%;
  height: auto;
  animation: scroll 14s ease-in-out infinite;
}

@keyframes scroll {
  0%, 18% { transform: translateY(0); }
  55%, 70% { transform: translateY(-38%); }
  100% { transform: translateY(0); }
}

@media (prefers-reduced-motion: reduce) {
  img {
    animation: none;
  }
}
</style>
