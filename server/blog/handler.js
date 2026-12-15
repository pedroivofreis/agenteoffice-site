import { PAGE_SIZE, renderIndex, renderNotFound, renderPost, renderRss, renderSitemap, renderUnavailable } from './pages.js'

const API_URL = (process.env.BLOG_API_URL || 'https://web-production-32a87.up.railway.app').replace(/\/+$/, '')
const TIMEOUT_MS = 8000

const CACHE_PAGE = 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400'
const CACHE_FEED = 'public, max-age=0, s-maxage=900, stale-while-revalidate=86400'
const CACHE_MISSING = 'public, max-age=0, s-maxage=60'
const NO_STORE = 'private, no-store'

export class ApiError extends Error {
  constructor(status) {
    super(`blog api ${status}`)
    this.status = status
  }
}

export async function fetchJson(path, fetcher = fetch) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const res = await fetcher(`${API_URL}/api/blog/public${path}`, {
      headers: { accept: 'application/json' },
      signal: controller.signal,
    })
    if (!res.ok) throw new ApiError(res.status)
    return await res.json()
  } finally {
    clearTimeout(timer)
  }
}

function send(res, status, body, { type = 'text/html; charset=utf-8', cache = CACHE_PAGE, headers = {} } = {}) {
  res.statusCode = status
  res.setHeader('Content-Type', type)
  res.setHeader('Cache-Control', cache)
  res.setHeader('X-Content-Type-Options', 'nosniff')
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v)
  res.end(body)
}

function redirect(res, location, status = 301) {
  res.statusCode = status
  res.setHeader('Location', location)
  res.setHeader('Cache-Control', CACHE_PAGE)
  res.end()
}

function positiveInt(value) {
  const n = Number.parseInt(value, 10)
  return Number.isFinite(n) && n >= 1 && String(n) === String(value) ? n : null
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export async function handleBlog(query, res, fetcher = fetch) {
  const view = query.view || 'index'

  if (view === 'sitemap' || view === 'rss') {
    const index = await fetchJson('/index', fetcher)
    if (view === 'sitemap') return send(res, 200, renderSitemap(index), { type: 'application/xml; charset=utf-8', cache: CACHE_FEED })
    return send(res, 200, renderRss(index), { type: 'application/rss+xml; charset=utf-8', cache: CACHE_FEED })
  }

  if (view === 'index' || view === 'tag') {
    const page = query.page === undefined ? 1 : positiveInt(query.page)
    const tagSlug = view === 'tag' ? String(query.tag || '') : null
    if (!page || (tagSlug !== null && !SLUG.test(tagSlug))) return send(res, 404, renderNotFound(), { cache: CACHE_MISSING })
    const index = await fetchJson('/index', fetcher)
    let posts = index.posts
    let tag = null
    if (tagSlug) {
      tag = index.tags.find((t) => t.slug === tagSlug)
      if (!tag) return send(res, 404, renderNotFound(), { cache: CACHE_MISSING })
      posts = posts.filter((p) => p.tags.some((t) => t.slug === tagSlug))
    }
    const pages = Math.max(1, Math.ceil(posts.length / PAGE_SIZE))
    if (page > pages) return send(res, 404, renderNotFound(), { cache: CACHE_MISSING })
    return send(res, 200, renderIndex({ posts, tags: index.tags, page, tag }).html)
  }

  if (view === 'post') {
    const slug = String(query.slug || '').toLowerCase()
    if (!SLUG.test(slug)) return send(res, 404, renderNotFound(), { cache: CACHE_MISSING })
    const preview = typeof query.preview === 'string' && /^[a-f0-9]{16,64}$/.test(query.preview) ? query.preview : null
    let post
    try {
      post = await fetchJson(`/posts/${slug}${preview ? `?preview=${preview}` : ''}`, fetcher)
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return send(res, 404, renderNotFound(), { cache: CACHE_MISSING })
      throw err
    }
    if (post.redirect) return redirect(res, `/blog/${post.redirect}`)
    if (post.preview) {
      return send(res, 200, renderPost(post, { preview: true }), { cache: NO_STORE, headers: { 'X-Robots-Tag': 'noindex' } })
    }
    return send(res, 200, renderPost(post), { cache: preview ? NO_STORE : CACHE_PAGE })
  }

  return send(res, 404, renderNotFound(), { cache: CACHE_MISSING })
}

export default async function handler(req, res) {
  const query = req.query || Object.fromEntries(new URL(req.url, 'http://localhost').searchParams)
  try {
    await handleBlog(query, res)
  } catch (err) {
    console.error('blog render failed', err?.message || err)
    send(res, 503, renderUnavailable(), { cache: 'public, max-age=0, s-maxage=5', headers: { 'Retry-After': '30' } })
  }
}
