<script setup>
import PhoneFrame from '../components/PhoneFrame.vue'

const RUMBIOS_URL = 'https://rumbios.app'

const POINTS = [
  { title: 'Roteiro dia a dia', text: 'Cada parada no mapa, com horário e o tempo até a próxima.' },
  { title: 'Reservas e vouchers', text: 'Voo, hotel e ingresso com localizador e cartão de embarque à mão, até offline.' },
  { title: 'Parcelas em dia', text: 'O cliente vê o que já pagou e o que vence. Custo, markup e fornecedor ficam só com você.' },
]
</script>

<template>
  <section id="rumbios" class="rumbios">
    <div class="page grid">
      <div class="copy">
        <span class="tag"><b>Novidade</b>Integrado ao Rumbios</span>
        <h2>Confirmou a viagem? Ela já está no celular do seu cliente.</h2>
        <p class="lead">
          O AgenteOffice agora conversa com o <strong>Rumbios</strong>, o app do viajante. Com um clique a viagem vai para o app do cliente, com a sua agência no card.
        </p>
        <ul>
          <li v-for="p in POINTS" :key="p.title">
            <strong>{{ p.title }}</strong>
            <span>{{ p.text }}</span>
          </li>
        </ul>
        <a :href="RUMBIOS_URL" class="btn btn-ghost" data-track="conhecer_rumbios" target="_blank" rel="noopener">Conhecer o Rumbios</a>
      </div>

      <div class="visual">
        <img class="logo" src="/rumbios/rumbios-horizontal.svg" alt="Rumbios" />
        <div class="ph left"><PhoneFrame src="/rumbios/pt-bookings.webp" alt="Reservas com localizador no Rumbios" /></div>
        <div class="ph mid"><PhoneFrame src="/rumbios/pt-itinerary.webp" alt="Roteiro dia a dia no Rumbios" /></div>
        <div class="ph right"><PhoneFrame src="/rumbios/pt-qr.webp" alt="Cartão de embarque no Rumbios" /></div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.rumbios {
  padding: 104px 0;
  overflow-x: clip;
  background: linear-gradient(180deg, #ffffff 0%, #f1fbf7 100%);
}

.grid {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  gap: 56px;
  align-items: center;
}

.tag {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 5px 14px 5px 5px;
  border-radius: 999px;
  background: #ffffff;
  border: 1px solid var(--green-line);
  font-size: 14px;
  font-weight: 600;
  color: var(--ink-soft);
}

.tag b {
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--orange);
  color: #ffffff;
  font-size: 12px;
}

.copy h2 {
  margin-top: 20px;
  font-size: clamp(2rem, 3.6vw, 2.8rem);
}

.lead {
  margin-top: 16px;
  font-size: 17.5px;
  line-height: 1.55;
  color: var(--ink-soft);
}

ul {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin: 28px 0 32px;
}

li {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-left: 18px;
  border-left: 2px solid #8adabe;
}

li strong {
  font-family: var(--display);
  font-size: 16.5px;
  color: var(--ink);
}

li span {
  font-size: 15px;
  line-height: 1.5;
  color: var(--ink-soft);
}

.visual {
  position: relative;
  height: 600px;
}

.logo {
  position: absolute;
  top: 0;
  left: 50%;
  height: 30px;
  translate: -50% 0;
}

.ph {
  position: absolute;
  width: 230px;
}

.ph.left {
  left: 0;
  top: 110px;
  rotate: -6deg;
}

.ph.mid {
  left: 50%;
  top: 60px;
  translate: -50% 0;
  z-index: 2;
}

.ph.right {
  right: 0;
  top: 110px;
  rotate: 6deg;
}

@media (max-width: 960px) {
  .grid {
    grid-template-columns: 1fr;
  }

  .visual {
    height: 480px;
  }

  .ph {
    width: 170px;
  }

  .ph.left,
  .ph.right {
    top: 90px;
  }
}
</style>
