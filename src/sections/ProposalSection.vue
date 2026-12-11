<script setup>
import Maria from '../components/Maria.vue'
import BrowserFrame from '../components/BrowserFrame.vue'
import PhoneFrame from '../components/PhoneFrame.vue'
</script>

<template>
  <section id="proposta" class="section proposal">
    <div class="page grid">
      <div class="copy">
        <span class="eyebrow">Proposta comercial</span>
        <h2>Proposta rápida, bonita e com a sua marca.</h2>
        <p>Cola o texto da operadora ou pede para a Mariá. A proposta sai com foto do destino, roteiro e valores, e o cliente aceita pelo celular.</p>
        <ol class="flow">
          <li><span>1</span>Cola o orçamento ou manda um áudio</li>
          <li><span>2</span>A Mariá organiza voo, hotel e valores</li>
          <li><span>3</span>O cliente abre o link e aceita</li>
        </ol>
        <div class="maria">
          <Maria expression="yay" />
        </div>
      </div>

      <div class="visual">
        <div class="desk">
          <BrowserFrame src="/telas/proposta-publica.webp" alt="Proposta do AgenteOffice aberta no computador" url="vialuz.agenteoffice.com.br/p/2913" />
        </div>
        <div class="mobile">
          <PhoneFrame src="/telas/proposta-mobile.webp" alt="Proposta do AgenteOffice aberta no celular" />
        </div>
        <div class="stamp">Pronta em 30 segundos</div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.proposal {
  overflow: hidden;
}

.grid {
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
  gap: 56px;
  align-items: center;
}

.copy h2 {
  margin-top: 12px;
  font-size: clamp(2rem, 4vw, 3rem);
}

.copy p {
  margin-top: 18px;
  font-size: 18px;
  line-height: 1.55;
  color: var(--ink-soft);
}

.flow {
  list-style: none;
  display: grid;
  gap: 12px;
  margin-top: 28px;
  font-size: 16px;
}

.flow li {
  display: flex;
  align-items: center;
  gap: 14px;
}

.flow span {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 1px solid var(--green-line);
  background: #ffffff;
  font-size: 13px;
  font-weight: 600;
  color: var(--green-deep);
}

.maria {
  width: 140px;
  margin-top: 28px;
}

.visual {
  position: relative;
  padding: 20px 0 40px;
}

.desk {
  width: 88%;
  transform: perspective(1400px) rotateY(-8deg) rotateX(3deg);
  transform-origin: 0 50%;
}

.mobile {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 34%;
  max-width: 230px;
}

.stamp {
  position: absolute;
  left: -4%;
  bottom: 12%;
  padding: 10px 14px;
  border-radius: 10px;
  background: #ffffff;
  border: 1px solid var(--green-line);
  font-weight: 600;
  font-size: 14px;
  color: var(--green-deep);
  transform: rotate(-4deg);
  box-shadow: 0 14px 30px -18px rgba(17, 69, 82, 0.4);
}

@media (max-width: 960px) {
  .grid {
    grid-template-columns: 1fr;
  }

  .desk {
    width: 100%;
    transform: none;
  }

  .mobile {
    width: 38%;
    bottom: -20px;
  }
}
</style>
