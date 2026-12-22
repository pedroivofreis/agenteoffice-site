const ROUTE = '/api/telemetria/site'
const VISITOR_KEY = 'ao_visitante'
const SESSION_KEY = 'ao_sessao'
const SECTIONS_KEY = 'ao_secoes'
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign']
const TYPES = new Set(['pagina', 'secao', 'funil', 'clique', 'presenca'])
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

export const FUNNEL_STEPS = new Set([
  'cadastro_aberto',
  'cadastro_enviado',
  'cadastro_concluido',
  'teste_iniciado',
  'teste_concluido',
  'checkout_aberto',
  'checkout_concluido',
])
export const MAX_EVENTS = 50
export const MAX_BYTES = 15000
export const FLUSH_MS = 15000
export const PRESENCE_MS = 20000
export const MAX_FAILURES = 3
export const MIN_VISIBLE = 0.4

const PAGES = [
  [/^\/(index\.html)?$/, 'home'],
  [/^\/blog\/?$/, 'blog'],
  [/^\/blog\/(pagina|tag)\//, 'blog'],
  [/^\/blog\/[^/]+\/?$/, 'blog_post'],
  [/^\/privacidade\/?$/, 'privacidade'],
  [/^\/termos\/?$/, 'termos'],
  [/^\/exclusao-de-dados\/?$/, 'exclusao_de_dados'],
]

export function clip(value, max) {
  return String(value ?? '').trim().slice(0, max)
}

export function pageName(path) {
  const match = PAGES.find(([pattern]) => pattern.test(path || '/'))
  return match ? match[1] : 'outra'
}

export function referrerHost(referrer, currentHost) {
  if (!referrer) return null
  let host
  try {
    host = new URL(referrer).hostname.toLowerCase()
  } catch {
    return null
  }
  const bare = (h) => h.replace(/^www\./, '')
  if (!host || bare(host) === bare(String(currentHost || '').toLowerCase())) return null
  return clip(bare(host), 100)
}

export function readUtm(search) {
  const params = new URLSearchParams(search || '')
  const utm = {}
  for (const key of UTM_KEYS) {
    const value = clip(params.get(key), 80).toLowerCase()
    if (value) utm[key] = value
  }
  return utm
}

export function normalizeTarget(value) {
  return clip(value, 60)
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '')
}

export function pageData({ referrer, host, search, width }) {
  const data = { ...readUtm(search) }
  const ref = referrerHost(referrer, host)
  if (ref) data.ref = ref
  if (Number.isFinite(width) && width > 0) data.largura = Math.round(width)
  return data
}

export function buildEvent(type, name, path, data) {
  const event = { tipo: type, nome: clip(name, 60), caminho: clip(path, 200) }
  if (data && Object.keys(data).length) event.dados = data
  return event
}

const byteLength = (text) => new TextEncoder().encode(text).length

export function buildBatches(visitorId, sessionId, events) {
  const body = (list) => JSON.stringify({ visitante_id: visitorId, sessao_id: sessionId, eventos: list })
  const batches = []
  let current = []
  for (const event of events) {
    const next = [...current, event]
    if (current.length && (next.length > MAX_EVENTS || byteLength(body(next)) > MAX_BYTES)) {
      batches.push(body(current))
      current = [event]
    } else {
      current = next
    }
  }
  if (current.length) batches.push(body(current))
  return batches
}

export function sectionTracker(storage) {
  let seen
  try {
    const saved = JSON.parse(storage?.getItem(SECTIONS_KEY) || '[]')
    seen = new Set(Array.isArray(saved) ? saved : [])
  } catch {
    seen = new Set()
  }
  return function firstTime(id) {
    if (!id || seen.has(id)) return false
    seen.add(id)
    try {
      storage?.setItem(SECTIONS_KEY, JSON.stringify([...seen]))
    } catch {}
    return true
  }
}

export function isSectionSeen({ visibleHeight, sectionHeight, viewportHeight }) {
  if (!visibleHeight || !sectionHeight) return false
  return visibleHeight >= MIN_VISIBLE * Math.min(sectionHeight, viewportHeight || sectionHeight)
}

export function randomId(cryptoApi = globalThis.crypto) {
  if (typeof cryptoApi?.randomUUID === 'function') return cryptoApi.randomUUID()
  const b = cryptoApi.getRandomValues(new Uint8Array(16))
  b[6] = (b[6] & 0x0f) | 0x40
  b[8] = (b[8] & 0x3f) | 0x80
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('')
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

export function storedId(storage, key, generate = randomId) {
  try {
    const saved = storage.getItem(key)
    if (saved && UUID.test(saved)) return saved
    const id = generate()
    storage.setItem(key, id)
    return id
  } catch {
    return generate()
  }
}

export function doNotTrack(win) {
  return win?.navigator?.doNotTrack === '1' || win?.doNotTrack === '1'
}

let state = null

function isVisible() {
  return state.win.document.visibilityState === 'visible'
}

function succeeded() {
  if (state) state.failures = 0
}

function failed() {
  if (!state) return
  state.failures += 1
  if (state.failures >= MAX_FAILURES) stopTelemetry()
}

function transmit(body) {
  const { win, url } = state
  try {
    if (win.navigator.sendBeacon && win.navigator.sendBeacon(url, new Blob([body], { type: 'application/json' }))) {
      succeeded()
      return
    }
  } catch {}
  try {
    win
      .fetch(url, {
        method: 'POST',
        body,
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        credentials: 'omit',
      })
      .then((res) => (res.ok ? succeeded() : failed()), failed)
  } catch {
    failed()
  }
}

export function flush() {
  if (!state || state.stopped || !state.queue.length) return
  const events = state.queue.splice(0)
  for (const body of buildBatches(state.visitor, state.session, events)) {
    if (!state || state.stopped) return
    transmit(body)
  }
}

export function track(type, name, data) {
  if (!state || state.stopped || !TYPES.has(type)) return
  try {
    if (type === 'presenca' && state.queue.some((e) => e.tipo === 'presenca')) return
    state.queue.push(buildEvent(type, name, state.win.location.pathname, data))
  } catch {}
}

export function trackFunnel(step) {
  if (!FUNNEL_STEPS.has(step)) return
  track('funil', step)
  flush()
}

export function observeSections(elements) {
  if (!state || state.stopped || typeof state.win.IntersectionObserver !== 'function') return
  try {
    const thresholds = Array.from({ length: 21 }, (_, i) => i / 20)
    const observer = new state.win.IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const seen = isSectionSeen({
            visibleHeight: entry.intersectionRect.height,
            sectionHeight: entry.boundingClientRect.height,
            viewportHeight: entry.rootBounds?.height || state?.win.innerHeight,
          })
          if (!seen) continue
          observer.unobserve(entry.target)
          if (state?.firstSection(entry.target.id)) track('secao', entry.target.id)
        }
      },
      { threshold: thresholds },
    )
    for (const el of elements) if (el.id) observer.observe(el)
    state.observers.push(observer)
  } catch {}
}

function onClick(event) {
  try {
    const el = event.target?.closest?.('[data-track]')
    const target = el && normalizeTarget(el.getAttribute('data-track'))
    if (target) track('clique', 'cta', { alvo: target })
  } catch {}
}

function onVisibilityChange() {
  if (isVisible()) track('presenca', '')
  else flush()
}

export function stopTelemetry() {
  if (!state) return
  const { win, timers, observers } = state
  state.stopped = true
  state.queue = []
  for (const t of timers) win.clearInterval(t)
  for (const o of observers) o.disconnect()
  win.document.removeEventListener('click', onClick, true)
  win.document.removeEventListener('visibilitychange', onVisibilityChange)
  win.removeEventListener('pagehide', flush)
}

export function startTelemetry({ apiUrl, win = globalThis.window } = {}) {
  if ((state && !state.stopped) || !win || !apiUrl || doNotTrack(win)) return false
  try {
    const { location, document } = win
    state = {
      win,
      url: `${String(apiUrl).replace(/\/+$/, '')}${ROUTE}`,
      visitor: storedId(win.localStorage, VISITOR_KEY),
      session: storedId(win.sessionStorage, SESSION_KEY),
      firstSection: sectionTracker(win.sessionStorage),
      queue: [],
      failures: 0,
      stopped: false,
      timers: [],
      observers: [],
    }
    track(
      'pagina',
      pageName(location.pathname),
      pageData({ referrer: document.referrer, host: location.hostname, search: location.search, width: win.innerWidth }),
    )
    state.timers.push(win.setInterval(flush, FLUSH_MS))
    state.timers.push(
      win.setInterval(() => {
        if (isVisible()) track('presenca', '')
      }, PRESENCE_MS),
    )
    document.addEventListener('click', onClick, true)
    document.addEventListener('visibilitychange', onVisibilityChange)
    win.addEventListener('pagehide', flush)
    return true
  } catch {
    state = null
    return false
  }
}
