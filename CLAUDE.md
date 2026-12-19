# agenteoffice-site — contexto do projeto

Site público do AgenteOffice (`agenteoffice.com.br`) e o **funil "monte a viagem"**, que leva o
agente de viagem do site até dentro do sistema, com conta e card reais.
**Vue 3 + Vite**, CSS puro com tokens, deploy na Vercel.

> Leia também `docs/REGRAS-DE-TRABALHO.md` (como trabalhar aqui) e `ONBOARDING.md`.

---

## Estrutura

```
src/
  main.js, App.vue      App.vue compõe a página e monta os overlays (cadastro, checkout, funil)
  styles.css            tokens e classes globais (.page, .btn, .section, .eyebrow)
  lib/
    funnel.js           estado único dos overlays: openSignup, openCheckout, openTrial, closeAll
    data.js             PLANS, PRECOS, COMPARATIVO, APP_URL, WhatsApp — o que o site anuncia
    precos.js           preço do card conforme Mensal | Anual
    content.js          conteúdo das seções (bússola, canais, antes e depois, financeiro)
    copy.js, masks.js   textos de CTA e máscaras de telefone/CPF/CNPJ
  sections/             uma seção da home por arquivo (Hero, Try, Compass, Channels, Rumbios,
                        Assistants, Ai, Finance, Proposal, Plans, Contact, Footer…)
  components/           Maria (a mascote 3D), HeroScene (avião), TripBox (campo do funil),
                        BrowserFrame, PhoneFrame, ModalShell, FormField, PeriodToggle
  signup/SignupModal.vue    "Começar grátis": a Mariá conduz o cadastro conversando (nome, agência,
                        senha, contato) → POST /api/trial/start → app logado
  checkout/             CheckoutModal.vue + api.js → POST /api/billing/checkout: abre a fatura
                        do Asaas numa aba nova e entra no app já logado
  trial/                o funil completo (ver abaixo)
public/
  termos/, privacidade/, exclusao-de-dados/   páginas legais estáticas (exigidas pela Meta)
  maria3d/, telas/, rumbios/, agencias/, selos/   imagens do site
  voz/                  falas da Mariá (voz da Clau, autorizada); voz/nomes/ = "Muito prazer, {nome}!"
```

### O funil (`src/trial/`)

| Arquivo | Papel |
|---|---|
| `TrialFlow.vue` | overlay: chat → montando → prévia → onboarding → app real |
| `TrialScreen.vue` | casco comum das telas (logo + "Voltar") |
| `mock.js` | extração determinística da frase + catálogo de destinos e fotos |
| `ia.js` | Mariá via IA; devolve `null` em erro para o fluxo local assumir |
| `api.js` | fala com `POST /api/trial/start` e monta a URL de auto-login |
| `pdf.js` | extrai o texto do PDF da operadora no navegador |
| `Chat.vue` | conversa até ter destino, quando, pax e valor de venda |
| `Preview.vue` | card com custo e comissão borrados + pedido de e-mail |
| `Onboarding.vue` | agência e WhatsApp → cria conta real → entra no sistema |
| `KanbanCard.vue` | **réplica** do card do app (cores do sistema) |

Entradas do funil: `TripBox` (seção "Teste a Mariá", `#testar`) chama `openTrial`. Todo
"Começar grátis" chama `openSignup`; os planos pagos chamam `openCheckout`.

Princípio do funil: **a pessoa vê o valor antes de se cadastrar**. Só o e-mail destrava; o
resto é capturado depois, cada dado entregando algo em troca.

---

## Identidade visual

Tokens em `src/styles.css` — use os nomes, não hex solto:

```
--ink #114552 (títulos)   --green #4fa3a5   --green-deep #2f7f83 (CTA)
--green-soft / --green-line / --bg-tint (fundos e bordas claros)   --orange #f39b45 (selo)
fontes: Plus Jakarta Sans (--display) · Inter (--body)
```

- **Fundo branco**, verde como destaque. Flat, sombra contida.
- A mascote é a **Mariá**, "a copilota da sua agência", sempre na versão 3D
  (`components/Maria.vue`, imagens em `public/maria3d`).
- 🔴 Proibido rótulo em **mono caixa alta** e a pílula "● NOVO · TAL COISA". O `.eyebrow` é
  texto normal em verde.
- Sem emoji na interface, exceto ao replicar uma tela do sistema que já usa.
- ⚠️ O **sistema** (app-agenteoffice) usa outra paleta: teal `#0C6B63`. Ao replicar telas do
  sistema aqui (como o `KanbanCard`), use as cores **do sistema**.
- Telas do produto no site são prints reais (`public/telas`), com dados fictícios da agência
  demo "Vialuz Viagens". Nada de mock inventado quando existe a tela de verdade.

---

## Armadilhas medidas (não redescobrir)

1. **Toda `VITE_*` é pública.** Vai no bundle e qualquer um lê. `ia.js` lê
   `VITE_OPENAI_API_KEY`: não configure essa variável em produção; a chamada precisa passar
   por rota no backend.
2. **A API pode não responder.** O funil não pode morrer: erro na criação da conta leva para
   o app; erro da IA cai no fluxo local. Ao mexer no funil, preserve esses caminhos.
3. **Sem `VITE_API_URL`/`VITE_APP_URL`**, `api.js` usa produção por padrão. Em local, aponte
   no `.env.local`.
4. **A tela só promete o que aconteceu.** `POST /api/trial/start` devolve `email_enviado`; a
   tela final usa isso para não dizer "enviamos por e-mail" quando o envio foi pulado.
5. Preço aparece em **dois lugares**: `lib/data.js` (o que o site anuncia) e `PLANS` do
   `routes/billing.py` na API (o que o Asaas cobra). Divergir gera cobrança diferente do
   anunciado.
6. A fatura do checkout abre numa aba criada **antes** do `await`; abrir depois faz o
   navegador bloquear como popup.
7. Os overlays travam a rolagem da página. Ao criar um novo, devolva a rolagem ao fechar.
8. **Voz da Mariá são MP3 pré-gerados** (`public/voz`, Qwen3-TTS clonando a Clau, gerados fora
   do repo em `~/Projects/maria-voz`). Mudou o texto de uma fala em `SignupModal.vue`? Gere o MP3
   de novo, senão legenda e voz divergem. Sem o MP3, `voice.js` cai na voz do navegador.
   O áudio é destravado no clique de "Começar grátis" (`unlockAudio`), exigência do iOS.

---

## Convenções

- Componente Vue com `<script setup>`, um por arquivo; seção da home em `src/sections/`.
- CSS `scoped` com os tokens; nada de framework de CSS nem biblioteca de ícones (SVG inline).
- Texto e microcopy em **português**, direto, sem jargão de marketing.
- Dado de conteúdo (planos, preços, navegação) em `lib/`, não espalhado no template.
- Nada de dependência nova sem necessidade real — o site precisa carregar rápido.
- Antes de abrir PR: `npm run build` e o funil testado no celular (390 px) e no desktop.
