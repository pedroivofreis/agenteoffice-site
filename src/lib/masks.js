import { digitsOnly, normalizedDocument } from './validation.js'

export function maskPhoneBR(raw) {
  const text = String(raw ?? '').trim()
  if (!text) return ''
  let d = digitsOnly(text)
  if (text.startsWith('+') && !'55'.startsWith(d.slice(0, 2))) return '+' + text.slice(1).replace(/[^\d\s().-]/g, '')
  if (text.startsWith('+') && d.length <= 2) return '+' + d
  if (d.startsWith('55') && (text.startsWith('+') || d.length > 11)) d = d.slice(2)
  d = d.slice(0, 11)
  if (!d) return ''
  if (d.length <= 2) return `(${d}`
  const rest = d.slice(2)
  if (rest.length <= 4) return `(${d.slice(0, 2)}) ${rest}`
  const cut = rest.length === 9 ? 5 : 4
  return `(${d.slice(0, 2)}) ${rest.slice(0, cut)}-${rest.slice(cut)}`
}

export function maskCpfCnpj(raw) {
  const c = normalizedDocument(raw).slice(0, 14)
  if (/^\d{0,11}$/.test(c)) {
    let out = c.slice(0, 3)
    if (c.length > 3) out += '.' + c.slice(3, 6)
    if (c.length > 6) out += '.' + c.slice(6, 9)
    if (c.length > 9) out += '-' + c.slice(9, 11)
    return out
  }
  let out = c.slice(0, 2) + '.' + c.slice(2, 5)
  if (c.length > 5) out += '.' + c.slice(5, 8)
  if (c.length > 8) out += '/' + c.slice(8, 12)
  if (c.length > 12) out += '-' + c.slice(12, 14)
  return out
}

export const usernameFromEmail = (email) =>
  String(email || '')
    .split('@')[0]
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9._-]/g, '')
    .slice(0, 24)
