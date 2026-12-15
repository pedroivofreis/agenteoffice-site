export const SITE_URL = 'https://www.agenteoffice.com.br'
export const TIME_ZONE = 'America/Sao_Paulo'

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESCAPES[c])
}

export function slugify(text) {
  return String(text ?? '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '')
}

const dateFormat = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: TIME_ZONE })

export function formatDate(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? '' : dateFormat.format(date)
}

const MEDIA_PATH = /(?:https?:\/\/[^\s"'()<>]+)?\/api\/blog\/media\/(\d+)\/([A-Za-z0-9._-]+)/g

export function localMedia(url) {
  if (!url) return url
  return String(url).replace(MEDIA_PATH, '/blog/media/$1/$2')
}

export function absoluteUrl(url) {
  if (!url) return ''
  const local = localMedia(url)
  return local.startsWith('/') ? `${SITE_URL}${local}` : local
}

export function stripTags(html) {
  return String(html ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

export function prepareContent(html) {
  const used = new Set()
  const toc = []
  let out = localMedia(html || '')

  out = out.replace(/<(h[23])(\s[^>]*)?>([\s\S]*?)<\/\1>/gi, (match, tag, attrs = '', inner) => {
    const text = stripTags(inner)
    if (!text) return match
    const existing = /\sid="([^"]+)"/i.exec(attrs)
    let id = existing ? existing[1] : slugify(text) || 'secao'
    if (!existing) {
      const base = id
      let n = 2
      while (used.has(id)) id = `${base}-${n++}`
      attrs = `${attrs} id="${id}"`
    }
    used.add(id)
    if (tag.toLowerCase() === 'h2') toc.push({ id, text })
    return `<${tag}${attrs}>${inner}</${tag}>`
  })

  out = out.replace(/<img\b(?![^>]*\sloading=)([^>]*)>/gi, '<img loading="lazy" decoding="async"$1>')
  out = out.replace(/<a\b([^>]*\starget="_blank"[^>]*)>/gi, (match, attrs) =>
    /\srel=/i.test(attrs) ? match : `<a${attrs} rel="noopener">`,
  )
  out = out.replace(/<table\b/gi, '<div class="table-wrap"><table').replace(/<\/table>/gi, '</table></div>')

  return { html: out, toc }
}
