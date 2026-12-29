import { PRECOS, USUARIOS_EMBARQUE } from './data.js'
import { brl } from './precos.js'

const { embarque, escala } = PRECOS
const money = (value) => brl(value).replace(' ', '\u00a0')
const perMonth = (yearly) => money(Math.round((yearly / 12) * 100) / 100)
const users = `${USUARIOS_EMBARQUE} usuário${USUARIOS_EMBARQUE === 1 ? '' : 's'}`

export const FAQ = [
  {
    q: 'O que é o AgenteOffice?',
    a: 'É um CRM e sistema de gestão para agências e agentes de viagens: funil de vendas, propostas, clientes, agenda, financeiro, grupos e excursões no mesmo lugar. Junto vem a Mariá, uma copilota com inteligência artificial que monta viagens e faz tarefas dentro do sistema.',
  },
  {
    q: 'Quanto custa? Tem plano grátis?',
    a: `Tem, e é grátis para sempre: até 3 viagens novas por mês, sem cartão de crédito. O plano Embarque custa ${money(embarque.mensal)} por mês no mensal, ou ${perMonth(embarque.anual)} por mês no anual (${money(embarque.anual)} por ano). O Escala custa ${money(escala.mensal)} por mês no mensal, ou ${perMonth(escala.anual)} por mês no anual (${money(escala.anual)} por ano).`,
  },
  {
    q: 'Serve para agente de viagens autônomo?',
    a: `Serve. Quem trabalha sozinho pode começar no Grátis e passar para o Embarque quando vender mais: ele tem viagens e propostas ilimitadas, financeiro e agenda para ${users}. Para agência com equipe, o Escala tem usuários ilimitados.`,
  },
  {
    q: 'Como faço uma proposta de viagem no AgenteOffice?',
    a: 'Cole o texto da cotação ou solte o PDF da operadora. A Mariá organiza voos, hotéis e valores, e a proposta sai com a marca da sua agência. Você manda o link para o cliente, inclusive pelo WhatsApp, e ele aceita pelo celular.',
  },
  {
    q: 'O que a Mariá, a inteligência artificial, faz?',
    a: 'Ela monta a viagem a partir da cotação, cadastra clientes, lança pagamentos, cria tarefas e avisa sobre prazos. O que ela faz varia conforme o plano.',
  },
  {
    q: 'A Mariá funciona no WhatsApp?',
    a: 'Funciona, por texto, foto ou áudio. Você pede e ela registra no sistema. A ativação no WhatsApp é feita agência por agência: fale com a gente para ligar na sua.',
  },
  {
    q: 'Dá para usar o AgenteOffice dentro do ChatGPT ou do Claude?',
    a: 'Dá. O AgenteOffice tem um conector próprio, no padrão MCP, que liga o sistema ao seu assistente de IA. Você pede em português, por exemplo “cria uma viagem para Lisboa em maio” ou “quem está com parcela atrasada?”, e ele consulta e altera o seu AgenteOffice com as permissões do seu usuário. No Claude funciona até no plano gratuito; no ChatGPT, é preciso ter um plano pago compatível, como Plus, Pro, Business ou Enterprise.',
    link: { href: 'https://mcp.agenteoffice.com.br/', text: 'Ver como conectar' },
  },
  {
    q: 'Dá para controlar comissões e pagamentos de fornecedores?',
    a: 'Dá, nos planos Embarque e Escala. Cada viagem mostra o que o cliente pagou, o que falta receber, o que vai para o fornecedor, a comissão e o lucro estimado, sem planilha.',
  },
  {
    q: 'Funciona para grupos e excursões?',
    a: 'Funciona, no plano Escala: página pública da excursão, link para cada passageiro, check-in por QR Code, pontos de embarque e mapa de assentos.',
  },
  {
    q: 'Tem aplicativo para celular?',
    a: 'Tem, e é novidade: o app está no Google Play, para Android, e na App Store, para iPhone. Baixar é grátis e ele funciona em todos os planos, com o mesmo login do computador. O seu cliente também pode acompanhar a viagem pelo Rumbios, o app do viajante, com roteiro, reservas e vouchers.',
  },
  {
    q: 'Já uso outro sistema. Consigo trazer meus dados?',
    a: 'Consegue. Nos planos Embarque e Escala a migração é gratuita para os sistemas que já importamos. Fale com a gente para confirmar o seu.',
  },
  {
    q: 'Posso cancelar quando quiser?',
    a: 'No plano mensal, sim. Você usa até o fim do período já pago e depois a conta passa para o plano Grátis.',
  },
]

export const faqJsonLd = () =>
  JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  }).replace(/</g, '\\u003c')
