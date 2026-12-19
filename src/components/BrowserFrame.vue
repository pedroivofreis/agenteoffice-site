<script setup>
defineProps({
  src: { type: String, required: true },
  alt: { type: String, default: '' },
  url: { type: String, default: 'app.agenteoffice.com.br' },
})
</script>

<template>
  <figure class="browser">
    <div class="bar"><i /><i /><i /><span>{{ url }}</span></div>
    <img :src="src" :alt="alt" loading="lazy" />
  </figure>
</template>

<style scoped>
.browser {
  margin: 0;
  border-radius: 12px;
  overflow: hidden;
  background: #ffffff;
  border: 1px solid #d6e8e8;
  box-shadow: 0 40px 80px -40px rgba(17, 69, 82, 0.45), 0 2px 6px rgba(17, 69, 82, 0.05);
}

.bar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 14px;
  background: #f6fbfa;
  border-bottom: 1px solid #d6e8e8;
}

.bar i {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #d9e6e6;
}

.bar span {
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  margin-left: 10px;
  font-family: var(--mono);
  font-size: 11px;
  color: var(--muted);
}

img {
  display: block;
  width: 100%;
  height: auto;
}
</style>
