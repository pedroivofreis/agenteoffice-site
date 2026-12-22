<script setup>
import chatgpt from '../assets/brands/chatgpt.svg?raw'
import claude from '../assets/brands/claude.svg?raw'
import muse from '../assets/brands/muse.svg?raw'
import whatsapp from '../assets/brands/whatsapp.svg?raw'
import android from '../assets/brands/android.svg?raw'
import apple from '../assets/brands/apple.svg?raw'
import Maria from '../components/Maria.vue'

const MCP_URL = 'https://mcp.agenteoffice.com.br/'

const BRANDS = [
  { name: 'ChatGPT', svg: chatgpt },
  { name: 'Claude', svg: claude },
  { name: 'Muse', svg: muse, badge: 'Novidade' },
  { name: 'WhatsApp', svg: whatsapp },
  { name: 'Android', svg: android, badge: 'Novo' },
  { name: 'iOS', svg: apple, badge: 'Em breve', soon: true },
]
</script>

<template>
  <section id="assistentes" class="assistants">
    <div class="page box">
      <div class="copy">
        <h2>A Mariá trabalha onde você está.</h2>
        <p>
          Conecte o AgenteOffice ao assistente que você já usa e peça do seu jeito: criar a viagem, ver o que falta receber, mandar a proposta de novo. Sem abrir o sistema. E no app do AgenteOffice, já no Google Play e em breve no iPhone.
        </p>
        <a :href="MCP_URL" class="btn btn-primary" data-track="assistentes_saber_mais" target="_blank" rel="noopener">Quero saber mais</a>
      </div>
      <div class="where">
        <span class="label">Estamos no</span>
        <ul>
          <li v-for="b in BRANDS" :key="b.name">
            <span class="logo" v-html="b.svg" />
            <span class="name">{{ b.name }}</span>
            <span v-if="b.badge" class="badge" :class="{ soon: b.soon }">{{ b.badge }}</span>
          </li>
        </ul>
        <div class="maria">
          <Maria wave :shadow="false" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.assistants {
  padding: 40px 0 112px;
}

.box {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 48px;
  align-items: center;
  padding: 56px;
  border-radius: 24px;
  background: linear-gradient(135deg, #f3faf9 0%, #ffffff 60%);
  border: 1px solid var(--green-line);
}

.copy h2 {
  font-size: clamp(1.9rem, 3.4vw, 2.6rem);
}

.copy p {
  margin: 16px 0 28px;
  font-size: 17.5px;
  line-height: 1.55;
  color: var(--ink-soft);
}

.where {
  position: relative;
}

.label {
  font-size: 15px;
  font-weight: 600;
  color: var(--ink-soft);
}

ul {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-top: 14px;
  max-width: 400px;
}

li {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 18px;
  border-radius: 14px;
  background: #ffffff;
  border: 1px solid var(--green-line);
  transition: transform 0.2s, box-shadow 0.2s;
}

li:hover {
  transform: translateY(-2px);
  box-shadow: 0 16px 30px -20px rgba(17, 69, 82, 0.5);
}

.logo {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  color: #000000;
}

.logo :deep(svg) {
  width: 100%;
  height: 100%;
}

.name {
  font-family: var(--display);
  font-weight: 700;
  font-size: 17px;
}

.badge {
  position: absolute;
  top: -9px;
  right: 10px;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  color: #ffffff;
  background: var(--orange);
}

.badge.soon {
  color: var(--green-deep);
  background: var(--green-soft);
  border: 1px solid var(--green-line);
}

.maria {
  position: absolute;
  right: -8px;
  bottom: -30px;
  width: 120px;
}

@media (max-width: 960px) {
  .box {
    grid-template-columns: 1fr;
    padding: 32px 24px;
  }

  .maria {
    display: none;
  }

  ul {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    max-width: none;
    gap: 10px;
  }

  li {
    padding: 14px 12px;
    gap: 10px;
  }

  .logo {
    width: 24px;
    height: 24px;
  }

  .name {
    font-size: 15px;
  }
}
</style>
