const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const MESES_A_FRENTE = 4;
const DIA_DA_IDA = 14;
const NOITES_POR_HOTEL = 4;

export const EXEMPLO_PROPOSTA = {
  titulo: 'Lua de Mel — Toscana & Roma',
  viajantes: 2,
  total: 24048,
};

const reais = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });

export function emReais(valor) {
  return `R$ ${reais.format(valor)}`;
}

function somarDias(data, dias) {
  return new Date(data.getFullYear(), data.getMonth(), data.getDate() + dias);
}

function diaMes(data) {
  return `${String(data.getDate()).padStart(2, '0')}/${String(data.getMonth() + 1).padStart(2, '0')}`;
}

export function datasDoExemplo(hoje = new Date()) {
  const ida = new Date(hoje.getFullYear(), hoje.getMonth() + MESES_A_FRENTE, DIA_DA_IDA);
  const troca = somarDias(ida, NOITES_POR_HOTEL);
  const volta = somarDias(troca, NOITES_POR_HOTEL);
  return {
    periodo: `${ida.getDate()}–${volta.getDate()} ${MESES[ida.getMonth()]} ${ida.getFullYear()}`,
    ida: diaMes(ida),
    troca: diaMes(troca),
    volta: diaMes(volta),
    dias: NOITES_POR_HOTEL * 2 + 1,
  };
}
