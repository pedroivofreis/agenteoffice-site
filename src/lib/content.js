export const CHANNELS = [
  { id: 'sistema', label: 'Sistema', hint: 'no computador' },
  { id: 'app', label: 'Rumbios', hint: 'o app do seu viajante' },
  { id: 'whatsapp', label: 'WhatsApp', hint: 'por texto, foto ou áudio' },
  { id: 'ia', label: 'Sua IA', hint: 'ChatGPT ou Claude' },
  { id: 'muse', label: 'Muse', hint: 'o assistente da Meta' },
]

export const SKILLS = [
  {
    title: 'Fala com ela como fala com gente',
    text: 'Manda texto, foto do voucher ou um áudio no caminho. Ela entende e faz.',
    demo: ['[áudio 0:14] cria a viagem dos Souza pra Lisboa, 12 a 20 de março, 4 pessoas', 'Viagem criada. Quer que eu já monte a proposta?'],
  },
  {
    title: 'Mexe no sistema de verdade',
    text: 'Cria viagem, cliente, pagamento, tarefa e contrato. Não é um robô de perguntas e respostas.',
    demo: ['lança 6.200 de entrada dos Souza no pix', 'Lancei. Falta R$ 6.200, vence dia 20.'],
  },
  {
    title: 'Te avisa antes de você esquecer',
    text: 'Resumo do dia na hora que você escolher e lembrete na hora exata.',
    demo: ['me lembra amanhã 9h de cobrar o seguro da Ana', 'Combinado. Amanhã às 9h eu te chamo.'],
  },
  {
    title: 'Lembra de você',
    text: 'Guarda o jeito da sua agência e o que vocês conversaram, sem você repetir.',
    demo: ['manda o resumo de sempre', 'Bom dia. Hoje embarcam 2 viagens e vencem 3 pagamentos.'],
  },
]

export const AGENCIES = [
  { src: '/agencias/clau.png', alt: 'Clau a Viajante' },
  { src: '/agencias/citytours.png', alt: 'City Tours Brazil' },
  { src: '/agencias/flavia.png', alt: 'Flávia Prado Turismo' },
  { src: '/rumbios/rumbios-horizontal.svg', alt: 'Rumbios', small: true },
]

export const COMPASS = [
  { id: 'viagens', label: 'Viagens', title: 'Cada viagem no seu funil', text: 'Do primeiro contato ao embarque, com a foto do destino em cada card. Você vê na hora o que está parado.', image: '/telas/pipeline.webp' },
  { id: 'agenda', label: 'Agenda', title: 'Nada passa da data', text: 'Vencimentos, check-ins, emissões e tarefas no calendário, com alerta antes de virar problema.', image: '/telas/agenda.webp' },
  { id: 'proposta', label: 'Proposta', title: 'Proposta que o cliente quer abrir', text: 'Link com a sua marca, foto do destino, roteiro e aceite online. O PDF sai junto.', image: '/telas/proposta-publica.webp' },
  { id: 'clientes', label: 'Clientes', title: 'Seus clientes, com histórico', text: 'Contato, documentos, viagens passadas e preferências de cada um. Para vender de novo.', image: '/telas/clientes.webp' },
  { id: 'financeiro', label: 'Financeiro', title: 'Cada viagem fecha a conta', text: 'O que o cliente pagou, o que falta, o que vai para o fornecedor e quanto sobra de comissão.', image: '/telas/financeiro.webp' },
  { id: 'grupos', label: 'Grupos', title: 'Grupos e excursões', text: 'Página pública da excursão, lista de passageiros, pagamentos e embarque organizado.', image: '/telas/grupos.webp' },
  { id: 'ficha', label: 'Ficha', title: 'A viagem inteira numa ficha', text: 'Voos, hotéis, passageiros, documentos e pagamentos da viagem, tudo na mesma tela.', image: '/telas/card-viagem.webp' },
  { id: 'painel', label: 'Painel', title: 'O dia da agência num olhar', text: 'Próximos embarques, o que está em negociação, o que entrou e o que falta receber.', image: '/telas/dashboard.webp' },
]

export const BEFORE_AFTER = [
  {
    old: 'Orçamento no Word',
    oldText: 'Copiar da operadora, colar, arrumar a fonte, exportar PDF e torcer.',
    neu: 'Proposta com link e aceite',
    neuText: 'Foto, roteiro e valores com a sua marca. O cliente aceita pelo celular.',
    tag: 'Proposta',
  },
  {
    old: 'Planilha do financeiro',
    oldText: 'Uma aba por mês, fórmula quebrada e comissão que ninguém lembra de cobrar.',
    neu: 'Cada viagem fecha a conta',
    neuText: 'Recebido, a receber, fornecedor e comissão por viagem, sem planilha.',
    tag: 'Financeiro',
  },
  {
    old: 'WhatsApp pessoal e caderninho',
    oldText: 'Cliente perguntando, você procurando a conversa, a tarefa anotada no papel.',
    neu: 'A Mariá anota, lembra e avisa',
    neuText: 'Pede por áudio no WhatsApp. Ela registra no sistema e te chama na hora certa.',
    tag: 'Mariá',
  },
  {
    old: 'Cinco sistemas abertos',
    oldText: 'Um para proposta, outro para cliente, outro para financeiro, outro para lembrar.',
    neu: 'Tudo num lugar só',
    neuText: 'Sistema, app, WhatsApp e a sua IA olhando para a mesma viagem.',
    tag: 'AgenteOffice',
  },
]

export const LEDGER = [
  { trip: 'Lisboa e Porto · Souza', what: 'Entrada no Pix', value: '+ R$ 6.200', kind: 'in' },
  { trip: 'Itália em família · Bittencourt', what: 'Parcela 3 de 10 no cartão', value: '+ R$ 6.840', kind: 'in' },
  { trip: 'Lisboa e Porto · Souza', what: 'TAP · bilhetes emitidos', value: '− R$ 9.870', kind: 'out' },
  { trip: 'Grécia · Salgueiro', what: 'Comissão do hotel · 12%', value: '+ R$ 1.140', kind: 'fee' },
  { trip: 'Disney e Universal · Kobayashi', what: 'Ingressos dos parques', value: '− R$ 4.300', kind: 'out' },
]
