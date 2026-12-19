const PIXEL_ID = (import.meta.env.VITE_META_PIXEL_ID || '').trim()

export function initMetaPixel() {
  if (!PIXEL_ID || typeof window === 'undefined' || window.fbq) return
  const fbq = function (...args) {
    if (fbq.callMethod) fbq.callMethod(...args)
    else fbq.queue.push(args)
  }
  fbq.push = fbq
  fbq.loaded = true
  fbq.version = '2.0'
  fbq.queue = []
  window.fbq = fbq
  if (!window._fbq) window._fbq = fbq
  const script = document.createElement('script')
  script.async = true
  script.src = 'https://connect.facebook.net/en_US/fbevents.js'
  document.head.appendChild(script)
  fbq('set', 'autoConfig', false, PIXEL_ID)
  fbq('init', PIXEL_ID)
  fbq('track', 'PageView')
}

export function trackMeta(event, params) {
  if (!PIXEL_ID || typeof window === 'undefined' || !window.fbq) return
  try {
    if (params) window.fbq('track', event, params)
    else window.fbq('track', event)
  } catch {}
}
