import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { handleBlog } from './handler.js'
import { escapeHtml, formatDate, localMedia, prepareContent, slugify } from './html.js'
import { renderIndex, renderPost, renderRss, renderSitemap } from './pages.js'

const POST = {
  slug: 'roteiro-lisboa',
  title: 'Roteiro de 7 dias em Lisboa <para> clientes',
  description: 'Como montar o roteiro "perfeito".',
  seo_title: 'Roteiro Lisboa 7 dias',
  cover_url: 'https://app.agenteoffice.com.br/api/blog/media/12/lisboa.webp',
  cover_alt: 'Bonde 28',
  tags: [
    { label: 'Portugal', slug: 'portugal' },
    { label: 'Roteiros', slug: 'roteiros' },
  ],
  author_name: 'Pedro',
  published_at: '2026-12-14T13:00:00+00:00',
  updated_at: '2026-12-14T15:00:00+00:00',
  reading_minutes: 6,
  content_html:
    '<h2>Primeiro dia</h2><p>Alfama.</p><h2>Segundo dia</h2><p><img src="/api/blog/media/3/belem.gif" alt="Belém"></p>' +
    '<h2>Primeiro dia</h2><table><tr><td>a</td></tr></table><p><a href="https://x.com" target="_blank">x</a></p>',
  related: [],
}

function fakeRes() {
  return {
    statusCode: 200,
    headers: {},
    body: '',
    setHeader(k, v) {
      this.headers[k.toLowerCase()] = v
    },
    end(b = '') {
      this.body = b
    },
  }
}

function fakeFetch(routes) {
  return async (url) => {
    const path = url.replace(/^.*\/api\/blog\/public/, '')
    const hit = routes[path]
    if (!hit) return { ok: false, status: 404, json: async () => ({}) }
    return { ok: true, status: 200, json: async () => hit }
  }
}

describe('html helpers', () => {
  it('escapes', () => {
    assert.equal(escapeHtml('<a href="x">\'&'), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;')
  })

  it('slugifies portuguese text', () => {
    assert.equal(slugify('Réveillon em Cancún: o guia!'), 'reveillon-em-cancun-o-guia')
  })

  it('formats dates in Brasília', () => {
    assert.equal(formatDate('2026-12-15T01:30:00Z'), '14 de dezembro de 2026')
  })

  it('moves api media to the site domain', () => {
    assert.equal(localMedia('https://web-production-32a87.up.railway.app/api/blog/media/4/a.png'), '/blog/media/4/a.png')
    assert.equal(localMedia('/api/blog/media/4/a.png'), '/blog/media/4/a.png')
    assert.equal(localMedia('https://images.unsplash.com/x.jpg'), 'https://images.unsplash.com/x.jpg')
  })

  it('prepares content with heading ids, toc, lazy images and table wrapper', () => {
    const { html, toc } = prepareContent(POST.content_html)
    assert.deepEqual(
      toc.map((t) => t.id),
      ['primeiro-dia', 'segundo-dia', 'primeiro-dia-2'],
    )
    assert.match(html, /<h2 id="primeiro-dia">/)
    assert.match(html, /<img loading="lazy" decoding="async" src="\/blog\/media\/3\/belem.gif"/)
    assert.match(html, /<div class="table-wrap"><table>/)
    assert.match(html, /target="_blank" rel="noopener"/)
  })
})

describe('pages', () => {
  it('renders a post with seo tags and escaped text', () => {
    const html = renderPost(POST)
    assert.match(html, /<title>Roteiro Lisboa 7 dias \| Blog do AgenteOffice<\/title>/)
    assert.match(html, /<link rel="canonical" href="https:\/\/www.agenteoffice.com.br\/blog\/roteiro-lisboa" \/>/)
    assert.match(html, /<meta property="og:image" content="https:\/\/www.agenteoffice.com.br\/blog\/media\/12\/lisboa.webp" \/>/)
    assert.match(html, /<h1>Roteiro de 7 dias em Lisboa &lt;para&gt; clientes<\/h1>/)
    assert.match(html, /"@type":"BlogPosting"/)
    assert.match(html, /"@type":"BreadcrumbList"/)
    assert.match(html, /Neste post/)
    assert.doesNotMatch(html, /noindex/)
    assert.doesNotMatch(html, /<para>/)
  })

  it('marks previews as noindex', () => {
    const html = renderPost(POST, { preview: true })
    assert.match(html, /<meta name="robots" content="noindex, nofollow" \/>/)
    assert.match(html, /Prévia/)
  })

  it('keeps json-ld safe from closing script tags', () => {
    const html = renderPost({ ...POST, title: '</script><script>alert(1)</script>' })
    assert.doesNotMatch(html, /<\/script><script>alert/)
  })

  it('loads the first-party telemetry and tags the ctas', () => {
    const post = renderPost(POST)
    const index = renderIndex({ posts: [POST], tags: POST.tags, page: 1 }).html
    for (const html of [post, index]) {
      assert.match(html, /<script type="module" src="\/telemetry.js"><\/script>/)
      assert.match(html, /data-track="comecar_gratis_blog_nav"/)
    }
    assert.match(post, /data-track="comecar_gratis_blog_post"/)
  })

  it('paginates the index', () => {
    const posts = Array.from({ length: 14 }, (_, i) => ({ ...POST, slug: `post-${i}`, title: `Post ${i}` }))
    const first = renderIndex({ posts, tags: POST.tags, page: 1 })
    assert.equal(first.pages, 2)
    assert.match(first.html, /href="\/blog\/pagina\/2" rel="next"/)
    assert.match(first.html, /card-featured/)
    const second = renderIndex({ posts, tags: POST.tags, page: 2 })
    assert.match(second.html, /<link rel="canonical" href="https:\/\/www.agenteoffice.com.br\/blog\/pagina\/2" \/>/)
    assert.match(second.html, /href="\/blog" rel="prev"/)
  })

  it('shows an empty state without posts', () => {
    assert.match(renderIndex({ posts: [], tags: [], page: 1 }).html, /Os primeiros textos chegam em breve/)
  })

  it('builds sitemap and rss', () => {
    const sitemap = renderSitemap({ posts: [POST], tags: POST.tags })
    assert.match(sitemap, /<loc>https:\/\/www.agenteoffice.com.br\/blog\/roteiro-lisboa<\/loc><lastmod>2026-12-14T15:00:00\+00:00<\/lastmod>/)
    assert.match(sitemap, /<loc>https:\/\/www.agenteoffice.com.br\/blog\/tag\/portugal<\/loc>/)
    const rss = renderRss({ posts: [POST] })
    assert.match(rss, /<title>Roteiro de 7 dias em Lisboa &lt;para&gt; clientes<\/title>/)
    assert.match(rss, /<category>Portugal<\/category>/)
  })
})

describe('handler', () => {
  const index = { posts: [POST], tags: POST.tags }

  it('serves a post with cdn cache', async () => {
    const res = fakeRes()
    await handleBlog({ view: 'post', slug: 'roteiro-lisboa' }, res, fakeFetch({ '/posts/roteiro-lisboa': POST }))
    assert.equal(res.statusCode, 200)
    assert.match(res.headers['cache-control'], /s-maxage=300/)
    assert.match(res.body, /Alfama/)
  })

  it('returns 404 for unknown posts and bad slugs', async () => {
    const res = fakeRes()
    await handleBlog({ view: 'post', slug: 'nao-existe' }, res, fakeFetch({}))
    assert.equal(res.statusCode, 404)
    const bad = fakeRes()
    await handleBlog({ view: 'post', slug: '../../etc' }, bad, fakeFetch({}))
    assert.equal(bad.statusCode, 404)
  })

  it('redirects renamed posts', async () => {
    const res = fakeRes()
    await handleBlog({ view: 'post', slug: 'velho' }, res, fakeFetch({ '/posts/velho': { redirect: 'novo' } }))
    assert.equal(res.statusCode, 301)
    assert.equal(res.headers.location, '/blog/novo')
  })

  it('never caches previews', async () => {
    const token = 'a'.repeat(32)
    const res = fakeRes()
    await handleBlog(
      { view: 'post', slug: 'roteiro-lisboa', preview: token },
      res,
      fakeFetch({ [`/posts/roteiro-lisboa?preview=${token}`]: { ...POST, preview: true } }),
    )
    assert.equal(res.headers['cache-control'], 'private, no-store')
    assert.equal(res.headers['x-robots-tag'], 'noindex')
  })

  it('filters by tag and 404s unknown tags or pages', async () => {
    const res = fakeRes()
    await handleBlog({ view: 'tag', tag: 'portugal' }, res, fakeFetch({ '/index': index }))
    assert.equal(res.statusCode, 200)
    assert.match(res.body, /<h1>Portugal<\/h1>/)
    const missing = fakeRes()
    await handleBlog({ view: 'tag', tag: 'japao' }, missing, fakeFetch({ '/index': index }))
    assert.equal(missing.statusCode, 404)
    const far = fakeRes()
    await handleBlog({ view: 'index', page: '9' }, far, fakeFetch({ '/index': index }))
    assert.equal(far.statusCode, 404)
  })

  it('serves sitemap and feed as xml', async () => {
    const sitemap = fakeRes()
    await handleBlog({ view: 'sitemap' }, sitemap, fakeFetch({ '/index': index }))
    assert.match(sitemap.headers['content-type'], /application\/xml/)
    const rss = fakeRes()
    await handleBlog({ view: 'rss' }, rss, fakeFetch({ '/index': index }))
    assert.match(rss.headers['content-type'], /application\/rss\+xml/)
  })
})
