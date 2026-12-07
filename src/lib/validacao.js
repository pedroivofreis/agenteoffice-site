const DDDS = new Set([
  '11', '12', '13', '14', '15', '16', '17', '18', '19',
  '21', '22', '24', '27', '28',
  '31', '32', '33', '34', '35', '37', '38',
  '41', '42', '43', '44', '45', '46', '47', '48', '49',
  '51', '53', '54', '55',
  '61', '62', '63', '64', '65', '66', '67', '68', '69',
  '71', '73', '74', '75', '77', '79',
  '81', '82', '83', '84', '85', '86', '87', '88', '89',
  '91', '92', '93', '94', '95', '96', '97', '98', '99',
]);

const EMAIL_RE = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

const soDigitos = (v) => String(v ?? '').replace(/\D/g, '');
const vazio = (v) => !String(v ?? '').trim();
const documentoNormalizado = (v) => String(v ?? '').replace(/[^0-9A-Za-z]/g, '').toUpperCase();

export function maskTelefone(raw) {
  const texto = String(raw ?? '').trim();
  if (!texto) return '';
  let d = soDigitos(texto);
  if (texto.startsWith('+') && !'55'.startsWith(d.slice(0, 2))) return '+' + texto.slice(1).replace(/[^\d\s().-]/g, '');
  if (texto.startsWith('+') && d.length <= 2) return '+' + d;
  if (d.startsWith('55') && (texto.startsWith('+') || d.length > 11)) d = d.slice(2);
  d = d.slice(0, 11);
  if (!d) return '';
  if (d.length <= 2) return `(${d}`;
  const num = d.slice(2);
  if (num.length <= 4) return `(${d.slice(0, 2)}) ${num}`;
  const corte = num.length === 9 ? 5 : 4;
  return `(${d.slice(0, 2)}) ${num.slice(0, corte)}-${num.slice(corte)}`;
}

export function maskCpfCnpj(raw) {
  const c = documentoNormalizado(raw).slice(0, 14);
  if (/^\d{0,11}$/.test(c)) {
    let out = c.slice(0, 3);
    if (c.length > 3) out += '.' + c.slice(3, 6);
    if (c.length > 6) out += '.' + c.slice(6, 9);
    if (c.length > 9) out += '-' + c.slice(9, 11);
    return out;
  }
  let out = c.slice(0, 2) + '.' + c.slice(2, 5);
  if (c.length > 5) out += '.' + c.slice(5, 8);
  if (c.length > 8) out += '/' + c.slice(8, 12);
  if (c.length > 12) out += '-' + c.slice(12, 14);
  return out;
}

function cpfValido(v) {
  const d = soDigitos(v);
  if (d.length !== 11 || d === d[0].repeat(11)) return false;
  for (const tamanho of [9, 10]) {
    let soma = 0;
    for (let i = 0; i < tamanho; i++) soma += Number(d[i]) * (tamanho + 1 - i);
    if (((soma * 10) % 11) % 10 !== Number(d[tamanho])) return false;
  }
  return true;
}

function dvCnpj(base, pesos) {
  let soma = 0;
  for (let i = 0; i < pesos.length; i++) soma += (base.charCodeAt(i) - 48) * pesos[i];
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

function cnpjValido(v) {
  const c = documentoNormalizado(v);
  if (!/^[0-9A-Z]{12}[0-9]{2}$/.test(c) || c === c[0].repeat(14)) return false;
  const d1 = dvCnpj(c.slice(0, 12), [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const d2 = dvCnpj(c.slice(0, 12) + d1, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return c.slice(12) === `${d1}${d2}`;
}

export function erroTelefone(v) {
  if (vazio(v)) return '';
  const texto = String(v).trim();
  if (texto.startsWith('+') && !soDigitos(texto).startsWith('55')) {
    const n = soDigitos(texto).length;
    return n >= 8 && n <= 15 ? '' : 'Número internacional: use + e de 8 a 15 dígitos.';
  }
  let d = soDigitos(texto);
  if (d.startsWith('55') && (d.length === 12 || d.length === 13)) d = d.slice(2);
  if (d.length !== 10 && d.length !== 11) return 'Informe DDD + número, com 10 ou 11 dígitos.';
  if (!DDDS.has(d.slice(0, 2))) return 'DDD inválido.';
  if (d.length === 11 && d[2] !== '9') return 'Celular com 11 dígitos começa com 9 depois do DDD.';
  if (d.length === 10 && (d[2] === '0' || d[2] === '1')) return 'Número inválido: confira os dígitos.';
  return '';
}

export function erroEmail(v) {
  if (vazio(v)) return '';
  return EMAIL_RE.test(String(v).trim()) ? '' : 'E-mail inválido: use o formato nome@dominio.com.';
}

export function erroCpfOuCnpj(v) {
  if (vazio(v)) return '';
  const c = documentoNormalizado(v);
  if (/^\d{11}$/.test(c)) return cpfValido(c) ? '' : 'CPF inválido: confira os dígitos.';
  if (c.length === 14) return cnpjValido(c) ? '' : 'CNPJ inválido: confira os números.';
  return 'Informe um CPF (11 dígitos) ou um CNPJ (14 dígitos).';
}

export function focarPrimeiroInvalido(form, erros, ordem) {
  const primeiro = ordem.find((k) => erros[k]);
  if (!primeiro || !form) return;
  requestAnimationFrame(() => {
    const el = form.querySelector(`[name="${primeiro}"]`);
    el?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
    el?.focus({ preventScroll: true });
  });
}
