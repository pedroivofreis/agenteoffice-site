<script setup>
import { APP_URL, WHATSAPP_ESPECIALISTA_HREF } from '../lib/data.js'
import { openSignup } from '../lib/funnel.js'

const year = new Date().getFullYear()
</script>

<template>
  <footer class="footer">
    <div class="page">
      <div class="top">
        <div class="brand">
          <img src="/logo_hor_col.png" alt="AgenteOffice" class="logo" />
          <p>CRM e sistema para agência de viagens, com a Mariá, a copilota da sua agência.</p>
        </div>
        <nav class="cols" aria-label="Rodapé">
          <div>
            <strong>Produto</strong>
            <a href="#bussola">Funcionalidades</a>
            <a href="#financeiro">Financeiro</a>
            <a href="#rumbios">Rumbios</a>
            <a href="#planos">Planos</a>
            <a href="#perguntas">Perguntas frequentes</a>
            <a href="/blog">Blog</a>
          </div>
          <div>
            <strong>Comece</strong>
            <button type="button" data-track="comecar_gratis_rodape" @click="openSignup">Criar conta grátis</button>
            <a :href="APP_URL" data-track="entrar_rodape">Já sou cliente</a>
            <a :href="WHATSAPP_ESPECIALISTA_HREF" target="_blank" rel="noopener" data-track="whatsapp_rodape">Falar com a gente</a>
          </div>
          <div>
            <strong>Metra</strong>
            <a href="https://agentepay.agenteoffice.com.br" target="_blank" rel="noopener">Agente Cash</a>
            <a href="https://somosmetra.com.br" target="_blank" rel="noopener">Sobre a Metra</a>
          </div>
          <div>
            <strong>Legal</strong>
            <a href="/termos/">Termos de uso</a>
            <a href="/privacidade/">Privacidade</a>
            <a href="/seguranca/">Segurança</a>
            <a href="/exclusao-de-dados/">Exclusão de dados</a>
          </div>
        </nav>
      </div>
      <a href="https://pitsjc.org.br" target="_blank" rel="noopener" class="park">
        <img src="/selos/nexus.png" alt="Nexus · Hub de Inovação do PIT São José dos Campos" />
        <span class="sep" />
        <img src="/selos/pit-sjc.png" alt="PIT · Parque de Inovação Tecnológica São José dos Campos" />
        <span class="txt">O AgenteOffice é acelerado pelo Nexus, o hub de inovação do Parque de Inovação Tecnológica São José dos Campos.</span>
      </a>
      <div class="inception">
        <img src="/selos/nvidia-inception.svg" alt="NVIDIA Inception Program" width="500" height="216" loading="lazy" />
        <p>O AgenteOffice é membro do <strong>NVIDIA Inception</strong>, o programa da NVIDIA para startups.</p>
      </div>
      <div class="bottom">
        <span>© {{ year }} AgenteOffice. Um produto da <a href="https://somosmetra.com.br" target="_blank" rel="noopener">Metra</a>.</span>
        <span>Metra Tecnologia Desenvolvimento de Software Customizável Ltda. · CNPJ 69.285.469/0001-10</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  padding: 64px 0 36px;
  border-top: 1px solid var(--green-line);
}

.top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 40px;
  flex-wrap: wrap;
}

.logo {
  height: 30px;
}

.cols {
  display: grid;
  grid-template-columns: repeat(4, minmax(120px, auto));
  gap: 40px;
}

.cols div {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
}

.cols strong {
  font-family: var(--display);
  font-size: 14px;
  color: var(--ink);
}

.cols a,
.cols button {
  padding: 0;
  border: 0;
  background: none;
  font: 400 14px/1.3 var(--body);
  color: var(--ink-soft);
  cursor: pointer;
  text-decoration: none;
}

.cols a:hover,
.cols button:hover {
  color: var(--green-deep);
}

.bottom a {
  color: inherit;
}

.top p {
  margin-top: 12px;
  font-size: 14.5px;
  color: var(--ink-soft);
  max-width: 340px;
}

.park {
  margin-top: 48px;
  display: flex;
  align-items: center;
  gap: 18px;
  max-width: 560px;
  padding: 16px 20px;
  border: 1px solid var(--green-line);
  border-radius: var(--radius);
}

.park img {
  height: 40px;
  width: auto;
}

.sep {
  width: 1px;
  height: 34px;
  background: var(--green-line);
}

.txt {
  font-size: 13.5px;
  line-height: 1.45;
  color: var(--ink-soft);
}

.inception {
  display: flex;
  align-items: center;
  gap: 14px;
  max-width: 560px;
  margin-top: 16px;
  font-size: 13.5px;
  line-height: 1.45;
  color: var(--ink-soft);
}

.inception img {
  flex: none;
  width: 170px;
  margin-left: -9px;
  height: auto;
}

.inception strong {
  font-weight: 600;
  color: var(--ink);
}

.bottom {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 40px;
  font-size: 13px;
  color: var(--muted);
}

@media (max-width: 700px) {
  .cols {
    grid-template-columns: repeat(2, 1fr);
    gap: 28px;
  }

  .park {
    flex-wrap: wrap;
  }

  .inception {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
}
</style>
