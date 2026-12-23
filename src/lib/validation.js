const AREA_CODES = new Set([
  '11', '12', '13', '14', '15', '16', '17', '18', '19',
  '21', '22', '24', '27', '28',
  '31', '32', '33', '34', '35', '37', '38',
  '41', '42', '43', '44', '45', '46', '47', '48', '49',
  '51', '53', '54', '55',
  '61', '62', '63', '64', '65', '66', '67', '68', '69',
  '71', '73', '74', '75', '77', '79',
  '81', '82', '83', '84', '85', '86', '87', '88', '89',
  '91', '92', '93', '94', '95', '96', '97', '98', '99',
])

const EMAIL_RE = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/

export const digitsOnly = (v) => String(v ?? '').replace(/\D/g, '')
const isBlank = (v) => !String(v ?? '').trim()
export const normalizedDocument = (v) => String(v ?? '').replace(/[^0-9A-Za-z]/g, '').toUpperCase()

function validCpf(v) {
  const d = digitsOnly(v)
  if (d.length !== 11 || d === d[0].repeat(11)) return false
  for (const size of [9, 10]) {
    let sum = 0
    for (let i = 0; i < size; i++) sum += Number(d[i]) * (size + 1 - i)
    if (((sum * 10) % 11) % 10 !== Number(d[size])) return false
  }
  return true
}

function cnpjCheckDigit(base, weights) {
  let sum = 0
  for (let i = 0; i < weights.length; i++) sum += (base.charCodeAt(i) - 48) * weights[i]
  const rest = sum % 11
  return rest < 2 ? 0 : 11 - rest
}

function validCnpj(v) {
  const c = normalizedDocument(v)
  if (!/^[0-9A-Z]{12}[0-9]{2}$/.test(c) || c === c[0].repeat(14)) return false
  const d1 = cnpjCheckDigit(c.slice(0, 12), [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2])
  const d2 = cnpjCheckDigit(c.slice(0, 12) + d1, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2])
  return c.slice(12) === `${d1}${d2}`
}

export function phoneError(v) {
  if (isBlank(v)) return ''
  const text = String(v).trim()
  if (text.startsWith('+') && !digitsOnly(text).startsWith('55')) {
    const n = digitsOnly(text).length
    return n >= 8 && n <= 15 ? '' : 'Número internacional: use + e de 8 a 15 dígitos.'
  }
  let d = digitsOnly(text)
  if (d.startsWith('55') && (d.length === 12 || d.length === 13)) d = d.slice(2)
  if (d.length !== 10 && d.length !== 11) return 'Informe DDD + número, com 10 ou 11 dígitos.'
  if (!AREA_CODES.has(d.slice(0, 2))) return 'DDD inválido.'
  if (d.length === 11 && d[2] !== '9') return 'Celular com 11 dígitos começa com 9 depois do DDD.'
  if (d.length === 10 && (d[2] === '0' || d[2] === '1')) return 'Número inválido: confira os dígitos.'
  return ''
}

export function emailError(v) {
  if (isBlank(v)) return ''
  return EMAIL_RE.test(String(v).trim()) ? '' : 'E-mail inválido: use o formato nome@dominio.com.'
}

export function cpfCnpjError(v) {
  if (isBlank(v)) return ''
  const c = normalizedDocument(v)
  if (/^\d{11}$/.test(c)) return validCpf(c) ? '' : 'CPF inválido: confira os dígitos.'
  if (c.length === 14) return validCnpj(c) ? '' : 'CNPJ inválido: confira os números.'
  return 'Informe um CPF (11 dígitos) ou um CNPJ (14 dígitos).'
}

export function focusFirstInvalid(form, errors, order) {
  const first = order.find((k) => errors[k])
  if (!first || !form) return
  requestAnimationFrame(() => {
    const el = form.querySelector(`[name="${first}"]`)
    el?.scrollIntoView?.({ block: 'center', behavior: 'smooth' })
    el?.focus({ preventScroll: true })
  })
}
