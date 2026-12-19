<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { CHANNELS } from '../lib/content.js'
import BrowserFrame from '../components/BrowserFrame.vue'
import PhoneFrame from '../components/PhoneFrame.vue'
import chatgpt from '../assets/brands/chatgpt.svg?raw'
import claude from '../assets/brands/claude.svg?raw'
import muse from '../assets/brands/muse.svg?raw'

const active = ref('sistema')
const paused = ref(false)
let timer = 0

const DESCRIPTIONS = {
  sistema: 'Monte a viagem, feche a venda e acompanhe cada etapa no computador.',
  app: 'Confirmou a viagem, ela chega no celular do seu cliente: roteiro, reservas, vouchers e parcelas.',
  whatsapp: 'Mande texto, foto ou áudio para a Mariá. Ela responde e já faz no sistema.',
  ia: 'Pergunte para o ChatGPT ou o Claude. Eles leem as suas viagens com a sua chave.',
  muse: 'O assistente da Meta também conversa com o AgenteOffice.',
}

function next() {
  if (paused.value || document.hidden) return
  const i = CHANNELS.findIndex((c) => c.id === active.value)
  active.value = CHANNELS[(i + 1) % CHANNELS.length].id
}

function start() {
  clearInterval(timer)
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  timer = setInterval(next, 6000)
}

function pick(id) {
  active.value = id
  start()
}

onMounted(start)

onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <section id="canais" class="section channels-section">
    <div class="page">
      <div class="section-head">
        <h2>Uma viagem. Todos os lugares onde você trabalha.</h2>
        <p>
          A viagem da Helena é uma só. Você monta no sistema, ela chega no Rumbios da cliente, e você pergunta dela pelo WhatsApp ou para a sua IA. Muda num lugar, está mudado em todos.
        </p>
      </div>

      <div class="board" @mouseenter="paused = true" @mouseleave="paused = false">
        <div class="tabs" role="tablist" aria-label="Canais">
          <button
            v-for="c in CHANNELS"
            :key="c.id"
            type="button"
            role="tab"
            :aria-selected="active === c.id"
            :class="{ on: active === c.id }"
            @click="pick(c.id)"
          >
            <span class="tab-top">
              <strong>{{ c.label }}</strong>
              <span class="hint">{{ c.hint }}</span>
            </span>
            <span class="desc">{{ DESCRIPTIONS[c.id] }}</span>
            <span class="progress" />
          </button>
        </div>
        <p class="mobile-desc">{{ DESCRIPTIONS[active] }}</p>

        <div class="viewport">
          <transition name="swap" mode="out-in">
            <div v-if="active === 'sistema'" key="sistema" class="stage-desk">
              <BrowserFrame src="/telas/card-viagem.webp" alt="Ficha da viagem no AgenteOffice" url="app.agenteoffice.com.br/viagens/VLZ-1913" />
            </div>

            <div v-else-if="active === 'app'" key="app" class="stage-phones">
              <div class="rumbios-tag">
                <img src="/rumbios/rumbios-horizontal.svg" alt="Rumbios" />
                <span>integrado ao AgenteOffice</span>
              </div>
              <div class="phones">
                <div class="ph back"><PhoneFrame src="/rumbios/pt-trips.webp" alt="Minhas viagens no Rumbios" /></div>
                <div class="ph front"><PhoneFrame src="/rumbios/pt-itinerary.webp" alt="Roteiro da viagem no Rumbios" /></div>
              </div>
            </div>

            <div v-else-if="active === 'whatsapp'" key="whatsapp" class="stage-phones">
              <figure class="wa">
                <div class="wa-notch" />
                <header class="wa-head">
                  <svg viewBox="0 0 24 24" class="wa-back"><path d="M15 5l-7 7 7 7" /></svg>
                  <img src="/maria3d/avatar.webp" alt="" />
                  <div>
                    <strong>Mariá</strong>
                    <small>online</small>
                  </div>
                </header>
                <div class="wa-body">
                  <span class="wa-day">Hoje</span>
                  <div class="wa-msg out audio">
                    <svg viewBox="0 0 24 24" class="play"><path d="M8 5v14l11-7z" /></svg>
                    <span class="bars"><i v-for="n in 22" :key="n" :style="{ height: `${6 + ((n * 7) % 13)}px` }" /></span>
                    <span class="meta">0:12 <b>9:41</b><svg viewBox="0 0 18 11" class="ticks"><path d="M1 6l3 3 6-7M7 9l1 1 6-8" /></svg></span>
                  </div>
                  <div class="wa-msg in">
                    <span class="txt">Falta R$ 8.400 da Itália em família da Helena. A próxima parcela vence dia 20.</span>
                    <span class="meta">9:41</span>
                  </div>
                  <div class="wa-msg in">
                    <span class="txt">Quer que eu mande o lembrete para ela com o link de pagamento?</span>
                    <span class="meta">9:41</span>
                  </div>
                  <div class="wa-msg out">
                    <span class="txt">manda sim</span>
                    <span class="meta">9:42<svg viewBox="0 0 18 11" class="ticks"><path d="M1 6l3 3 6-7M7 9l1 1 6-8" /></svg></span>
                  </div>
                  <div class="wa-msg in">
                    <span class="txt">Mandei. Também deixei anotado na viagem VLZ-1913.</span>
                    <span class="meta">9:42</span>
                  </div>
                </div>
                <footer class="wa-input">
                  <span>Mensagem</span>
                  <i><svg viewBox="0 0 24 24"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-2.1A7 7 0 0 0 19 12z" /></svg></i>
                </footer>
              </figure>
            </div>

            <div v-else :key="active" class="stage-chat">
              <figure class="chat">
                <header class="chat-head">
                  <span class="chat-brand">
                    <span class="mark" v-html="active === 'muse' ? muse : claude" />
                    <strong>{{ active === 'muse' ? 'Muse' : 'Claude' }}</strong>
                    <span v-if="active === 'ia'" class="alt"><span class="mark sm" v-html="chatgpt" />ou ChatGPT</span>
                  </span>
                  <span class="conn"><i />AgenteOffice conectado</span>
                </header>
                <div class="chat-body">
                  <template v-if="active === 'ia'">
                    <div class="ask">Quais viagens embarcam em outubro e o que falta receber?</div>
                    <div class="tool"><span class="dot" />Usou AgenteOffice<em>listar viagens · outubro</em></div>
                    <div class="answer">
                      <p>Três viagens embarcam em outubro:</p>
                      <ul>
                        <li><strong>Itália em família</strong>, Helena (04/10): falta R$ 8.400, parcela dia 20.</li>
                        <li><strong>Lisboa e Porto</strong>, Souza (12/10): tudo pago.</li>
                        <li><strong>Gramado</strong>, Ana R. (21/10): proposta enviada, ainda sem aceite.</li>
                      </ul>
                      <p>Quer que eu mande a proposta de Gramado de novo para a Ana?</p>
                    </div>
                  </template>
                  <template v-else>
                    <div class="ask">Cria uma tarefa: emitir o seguro viagem da Helena amanhã.</div>
                    <div class="tool"><span class="dot" />Usou AgenteOffice<em>criar tarefa · VLZ-1913</em></div>
                    <div class="answer">
                      <p>Pronto. Criei a tarefa na viagem <strong>Itália em família</strong> para amanhã: emitir o seguro viagem dos 4 passageiros.</p>
                      <p>Ela já aparece na sua agenda do AgenteOffice.</p>
                    </div>
                  </template>
                </div>
                <footer class="chat-input">
                  <span>Responder...</span>
                  <i><svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7" /></svg></i>
                </footer>
              </figure>
            </div>
          </transition>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.channels-section {
  background: var(--bg-tint);
}

.board {
  display: grid;
  grid-template-columns: 340px 1fr;
  gap: 40px;
  align-items: center;
}

.tabs {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tabs button {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px 18px;
  text-align: left;
  border: 1px solid transparent;
  border-radius: var(--radius);
  background: transparent;
  cursor: pointer;
  overflow: hidden;
  transition: background 0.2s, border-color 0.2s;
}

.tabs button:hover {
  background: rgba(255, 255, 255, 0.6);
}

.tabs button.on {
  background: #ffffff;
  border-color: var(--green-line);
  box-shadow: 0 18px 40px -28px rgba(17, 69, 82, 0.4);
}

.tab-top {
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.tab-top strong {
  font-family: var(--display);
  font-size: 17px;
  color: var(--ink);
}

.hint {
  font-size: 13.5px;
  color: var(--muted);
}

.desc {
  display: none;
  font-size: 14.5px;
  line-height: 1.5;
  color: var(--ink-soft);
}

.on .desc {
  display: block;
}

.progress {
  position: absolute;
  left: 0;
  bottom: 0;
  height: 2px;
  width: 0;
  background: var(--green);
}

.on .progress {
  animation: fill 6s linear forwards;
}

.board:hover .on .progress {
  animation-play-state: paused;
}

@keyframes fill {
  to {
    width: 100%;
  }
}

.mobile-desc {
  display: none;
}

.viewport {
  position: relative;
  min-height: 600px;
  display: grid;
  place-items: center;
}

.stage-desk {
  width: 100%;
}

.stage-phones {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
}

.rumbios-tag {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 16px 8px 12px;
  border-radius: 999px;
  background: #ffffff;
  border: 1px solid var(--green-line);
}

.rumbios-tag img {
  height: 22px;
}

.rumbios-tag span {
  font-size: 13px;
  color: var(--ink-soft);
}

.phones {
  position: relative;
  width: 520px;
  height: 540px;
}

.ph {
  position: absolute;
  width: 250px;
}

.ph.back {
  left: 40px;
  top: 30px;
  rotate: -5deg;
  opacity: 0.95;
}

.ph.front {
  right: 40px;
  top: 0;
  rotate: 3deg;
}

.wa {
  position: relative;
  margin: 0;
  width: 300px;
  height: 600px;
  display: flex;
  flex-direction: column;
  border: 9px solid #1f2a30;
  border-radius: 42px;
  overflow: hidden;
  background: #efeae2;
  box-shadow: 0 40px 80px -36px rgba(17, 69, 82, 0.55);
}

.wa-notch {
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

.wa-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 40px 14px 10px 8px;
  background: #ffffff;
  border-bottom: 1px solid #e9edef;
}

.wa-back {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: #111b21;
  stroke-width: 2;
}

.wa-head img {
  width: 36px;
  height: 36px;
  border-radius: 50%;
}

.wa-head strong {
  display: block;
  font-size: 15px;
  color: #111b21;
}

.wa-head small {
  font-size: 12px;
  color: #667781;
}

.wa-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 10px;
  background-color: #efeae2;
  background-image: radial-gradient(rgba(0, 0, 0, 0.035) 1px, transparent 1px);
  background-size: 14px 14px;
}

.wa-day {
  align-self: center;
  margin-bottom: 4px;
  padding: 3px 10px;
  border-radius: 8px;
  background: #ffffff;
  font-size: 11.5px;
  color: #54656f;
}

.wa-msg {
  position: relative;
  max-width: 82%;
  padding: 6px 8px 6px 10px;
  border-radius: 8px;
  font-size: 13.5px;
  line-height: 1.4;
  color: #111b21;
  box-shadow: 0 1px 0.5px rgba(11, 20, 26, 0.13);
  animation: pop 0.35s ease both;
}

.wa-msg:nth-child(2) { animation-delay: 0.1s; }
.wa-msg:nth-child(3) { animation-delay: 0.6s; }
.wa-msg:nth-child(4) { animation-delay: 1.1s; }
.wa-msg:nth-child(5) { animation-delay: 1.6s; }
.wa-msg:nth-child(6) { animation-delay: 2.1s; }

@keyframes pop {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
}

.wa-msg.in {
  align-self: flex-start;
  background: #ffffff;
  border-top-left-radius: 0;
}

.wa-msg.out {
  align-self: flex-end;
  background: #d9fdd3;
  border-top-right-radius: 0;
}

.wa-msg .meta {
  float: right;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  margin: 6px 0 -4px 10px;
  font-size: 10.5px;
  color: #667781;
}

.wa-msg .meta b {
  font-weight: 400;
  margin-left: 6px;
}

.ticks {
  width: 16px;
  height: 10px;
  fill: none;
  stroke: #53bdeb;
  stroke-width: 1.5;
}

.wa-msg.audio {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 82%;
}

.play {
  width: 22px;
  height: 22px;
  fill: #54656f;
  flex: none;
}

.bars {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 2px;
}

.bars i {
  width: 2.5px;
  border-radius: 2px;
  background: #8696a0;
}

.wa-msg.audio .meta {
  position: absolute;
  right: 8px;
  bottom: 4px;
  margin: 0;
}

.wa-msg.audio {
  padding-bottom: 18px;
}

.wa-input {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 8px 18px;
  background: #efeae2;
}

.wa-input span {
  flex: 1;
  padding: 10px 14px;
  border-radius: 999px;
  background: #ffffff;
  font-size: 14px;
  color: #8696a0;
}

.wa-input i {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #00a884;
}

.wa-input svg {
  width: 20px;
  height: 20px;
  fill: #ffffff;
}

.stage-chat {
  width: 100%;
  max-width: 640px;
}

.chat {
  margin: 0;
  display: flex;
  flex-direction: column;
  border-radius: 16px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  box-shadow: 0 40px 80px -40px rgba(17, 69, 82, 0.45);
  overflow: hidden;
}

.chat-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 20px;
  border-bottom: 1px solid #f0f0f0;
}

.chat-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.chat-brand strong {
  font-size: 15px;
  color: #1f1f1f;
}

.mark {
  display: inline-flex;
  width: 22px;
  height: 22px;
}

.mark.sm {
  width: 15px;
  height: 15px;
}

.mark :deep(svg) {
  width: 100%;
  height: 100%;
}

.alt {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-left: 6px;
  font-size: 13px;
  color: #8a8a8a;
}

.conn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 12.5px;
  color: #5f6b6d;
}

.conn i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #22a06b;
}

.chat-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 26px 28px 20px;
  min-height: 340px;
}

.ask {
  align-self: flex-end;
  max-width: 78%;
  padding: 10px 16px;
  border-radius: 18px;
  background: #f1f1ef;
  font-size: 15px;
  line-height: 1.45;
  color: #1f1f1f;
}

.tool {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 12px;
  border-radius: 10px;
  border: 1px solid #ececec;
  font-size: 13px;
  color: #5f5f5f;
  animation: pop 0.35s 0.5s ease both;
}

.tool .dot {
  width: 8px;
  height: 8px;
  border-radius: 2px;
  background: var(--green);
}

.tool em {
  font-style: normal;
  color: #9a9a9a;
}

.answer {
  font-size: 15px;
  line-height: 1.6;
  color: #1f1f1f;
  animation: pop 0.45s 1s ease both;
}

.answer p + p,
.answer ul + p {
  margin-top: 10px;
}

.answer ul {
  margin: 8px 0 0 18px;
}

.answer li + li {
  margin-top: 4px;
}

.chat-input {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0 20px 20px;
  padding: 12px 12px 12px 18px;
  border-radius: 16px;
  border: 1px solid #e5e7eb;
  font-size: 14.5px;
  color: #9a9a9a;
}

.chat-input i {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: #1f1f1f;
}

.chat-input svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: #ffffff;
  stroke-width: 2.2;
}

.swap-enter-active,
.swap-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.swap-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.swap-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (max-width: 960px) {
  .board {
    grid-template-columns: 1fr;
  }

  .tabs {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 8px;
  }

  .tabs button {
    padding: 9px 16px;
    border-radius: 999px;
    border-color: var(--green-line);
    background: #ffffff;
  }

  .tabs button.on {
    background: var(--ink);
    border-color: var(--ink);
    box-shadow: none;
  }

  .tabs button.on strong {
    color: #ffffff;
  }

  .tab-top strong {
    font-size: 15px;
  }

  .hint,
  .on .desc,
  .progress {
    display: none;
  }

  .mobile-desc {
    display: block;
    margin: -12px 0 0;
    font-size: 15.5px;
    line-height: 1.5;
    color: var(--ink-soft);
  }

  .viewport {
    min-height: 0;
  }

  .phones {
    width: 100%;
    max-width: 360px;
    height: 460px;
  }

  .ph {
    width: 200px;
  }

  .ph.back {
    left: 0;
  }

  .ph.front {
    right: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .wa-msg,
  .tool,
  .answer {
    animation: none;
  }

  .on .progress {
    animation: none;
    width: 100%;
  }
}
</style>
