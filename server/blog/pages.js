import { SITE_URL, absoluteUrl, escapeHtml as e, formatDate, localMedia, prepareContent } from './html.js'

export const BLOG_NAME = 'Blog do AgenteOffice'
export const BLOG_DESCRIPTION =
  'Gestão de agência de viagem na prática: vendas, propostas, financeiro, atendimento e IA para agentes de viagem.'
export const PAGE_SIZE = 12

const APP_URL = 'https://app.agenteoffice.com.br'
const WHATSAPP_URL = 'https://wa.me/5512936182479'
const SIGNUP_URL = '/?comecar=1'
const LOGO_URL = `${SITE_URL}/logo_hor_col.png`
const DEFAULT_IMAGE = `${SITE_URL}/telas/dashboard.webp`

const ANALYTICS = `
    <script defer src="https://cloud.umami.is/script.js" data-website-id="1e9333cd-743f-4320-9825-7d9c847ce71b"></script>
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-0X0DW80FZ9"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-0X0DW80FZ9');
    </script>
    <script>
      (function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
      })(window, document, "clarity", "script", "w0dl1rwfph");
    </script>
    <script type="module" src="/telemetry.js"></script>`

function jsonLd(data) {
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`
}

function header() {
  return `
  <header class="nav">
    <div class="page nav-inner">
      <a href="/" class="logo"><img src="/logo_hor_col.png" alt="AgenteOffice" width="150" height="30" /></a>
      <nav class="links" aria-label="Principal">
        <a href="/#bussola">Funcionalidades</a>
        <a href="/#maria">Mariá</a>
        <a href="/#planos">Planos</a>
        <a href="/blog" class="current">Blog</a>
      </nav>
      <div class="actions">
        <a href="${APP_URL}" class="enter" data-track="entrar_blog_nav">Entrar</a>
        <a href="${SIGNUP_URL}" class="btn btn-primary small" data-track="comecar_gratis_blog_nav">Começar grátis</a>
      </div>
    </div>
  </header>`
}

function footer() {
  const year = new Date().getFullYear()
  return `
  <footer class="footer">
    <div class="page">
      <div class="footer-top">
        <div class="brand">
          <img src="/logo_hor_col.png" alt="AgenteOffice" class="footer-logo" width="150" height="30" loading="lazy" />
          <p>CRM e sistema para agência de viagens, com a Mariá, a copilota da sua agência.</p>
        </div>
        <nav class="cols" aria-label="Rodapé">
          <div>
            <strong>Produto</strong>
            <a href="/#bussola">Funcionalidades</a>
            <a href="/#financeiro">Financeiro</a>
            <a href="/#planos">Planos</a>
            <a href="/blog">Blog</a>
          </div>
          <div>
            <strong>Comece</strong>
            <a href="${SIGNUP_URL}">Criar conta grátis</a>
            <a href="${APP_URL}">Já sou cliente</a>
            <a href="${WHATSAPP_URL}" target="_blank" rel="noopener">Falar com a gente</a>
          </div>
          <div>
            <strong>Legal</strong>
            <a href="/termos/">Termos de uso</a>
            <a href="/privacidade/">Privacidade</a>
            <a href="/seguranca/">Segurança</a>
            <a href="/exclusao-de-dados/">Exclusão de dados</a>
          </div>
        </nav>
      </div>
      <div class="bottom">
        <span>© ${year} AgenteOffice. Um produto da <a href="https://somosmetra.com.br" target="_blank" rel="noopener">Metra</a>.</span>
        <span>Metra Tecnologia Desenvolvimento de Software Customizável Ltda. · CNPJ 69.285.469/0001-10</span>
      </div>
    </div>
  </footer>`
}

function layout({ title, description, canonical, image, type = 'website', robots, extraHead = '', body }) {
  const img = image || DEFAULT_IMAGE
  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${e(title)}</title>
    <meta name="description" content="${e(description)}" />
    ${canonical ? `<link rel="canonical" href="${e(canonical)}" />` : ''}
    ${robots ? `<meta name="robots" content="${e(robots)}" />` : ''}
    <meta property="og:site_name" content="AgenteOffice" />
    <meta property="og:locale" content="pt_BR" />
    <meta property="og:type" content="${type}" />
    <meta property="og:title" content="${e(title)}" />
    <meta property="og:description" content="${e(description)}" />
    ${canonical ? `<meta property="og:url" content="${e(canonical)}" />` : ''}
    <meta property="og:image" content="${e(img)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${e(title)}" />
    <meta name="twitter:description" content="${e(description)}" />
    <meta name="twitter:image" content="${e(img)}" />
    <link rel="alternate" type="application/rss+xml" title="${BLOG_NAME}" href="${SITE_URL}/blog/feed.xml" />
    <link rel="icon" type="image/png" sizes="64x64" href="/favicon.png" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="/blog-assets/blog.css" />
    ${extraHead}
    ${ANALYTICS}
  </head>
  <body>
    ${header()}
    ${body}
    ${footer()}
  </body>
</html>`
}

function tagLinks(tags, className = 'tags') {
  if (!tags?.length) return ''
  return `<div class="${className}">${tags
    .map((t) => `<a href="/blog/tag/${e(t.slug)}">${e(t.label)}</a>`)
    .join('')}</div>`
}

function meta(post) {
  const parts = []
  if (post.author_name) parts.push(`<span>${e(post.author_name)}</span>`)
  if (post.published_at) parts.push(`<time datetime="${e(post.published_at)}">${e(formatDate(post.published_at))}</time>`)
  parts.push(`<span>${post.reading_minutes || 1} min de leitura</span>`)
  return parts.join('<span class="dot" aria-hidden="true">·</span>')
}

function card(post, { featured = false, eager = false } = {}) {
  const cover = localMedia(post.cover_url)
  const image = cover
    ? `<div class="card-img"><img src="${e(cover)}" alt="${e(post.cover_alt || post.title)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" /></div>`
    : `<div class="card-img card-img-empty" aria-hidden="true"><img src="/maria3d/feliz.webp" alt="" loading="lazy" /></div>`
  return `
    <article class="card${featured ? ' card-featured' : ''}">
      <a href="/blog/${e(post.slug)}" class="card-link">
        ${image}
        <div class="card-body">
          ${post.tags?.length ? `<span class="card-tag">${e(post.tags[0].label)}</span>` : ''}
          <h${featured ? 2 : 3} class="card-title">${e(post.title)}</h${featured ? 2 : 3}>
          <p class="card-desc">${e(post.description)}</p>
          <p class="meta">${meta(post)}</p>
        </div>
      </a>
    </article>`
}

function pager(page, pages, base) {
  if (pages <= 1) return ''
  const href = (n) => (n === 1 ? base : `${base}/pagina/${n}`)
  const prev = page > 1 ? `<a href="${href(page - 1)}" rel="prev" class="btn btn-ghost">Anteriores</a>` : '<span></span>'
  const next = page < pages ? `<a href="${href(page + 1)}" rel="next" class="btn btn-ghost">Mais posts</a>` : '<span></span>'
  return `<nav class="pager" aria-label="Páginas">${prev}<span class="pager-info">Página ${page} de ${pages}</span>${next}</nav>`
}

export function renderIndex({ posts, tags, page = 1, tag = null }) {
  const pages = Math.max(1, Math.ceil(posts.length / PAGE_SIZE))
  const slice = posts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const base = tag ? `/blog/tag/${tag.slug}` : '/blog'
  const canonical = `${SITE_URL}${page === 1 ? base : `${base}/pagina/${page}`}`
  const heading = tag ? tag.label : BLOG_NAME
  const title = tag
    ? `${tag.label} · ${BLOG_NAME}${page > 1 ? ` · página ${page}` : ''}`
    : `${BLOG_NAME}: gestão de agência de viagem${page > 1 ? ` · página ${page}` : ''}`
  const description = tag ? `Posts sobre ${tag.label} no ${BLOG_NAME}. ${BLOG_DESCRIPTION}` : BLOG_DESCRIPTION
  const featureFirst = page === 1 && !tag && slice.length > 2

  const list = slice.length
    ? `<div class="grid">${slice.map((p, i) => card(p, { featured: featureFirst && i === 0, eager: i === 0 })).join('')}</div>`
    : `<div class="empty"><img src="/maria3d/pensando.webp" alt="" width="120" height="120" /><p>Os primeiros textos chegam em breve.</p></div>`

  const chips = tags?.length
    ? `<nav class="chips" aria-label="Assuntos"><a href="/blog"${tag ? '' : ' class="on"'}>Todos</a>${tags
        .map((t) => `<a href="/blog/tag/${e(t.slug)}"${tag?.slug === t.slug ? ' class="on"' : ''}>${e(t.label)}</a>`)
        .join('')}</nav>`
    : ''

  const crumbs = [
    { name: 'Início', url: `${SITE_URL}/` },
    { name: 'Blog', url: `${SITE_URL}/blog` },
    ...(tag ? [{ name: tag.label, url: `${SITE_URL}/blog/tag/${tag.slug}` }] : []),
  ]
  const structured = jsonLd([
    {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: BLOG_NAME,
      description: BLOG_DESCRIPTION,
      url: `${SITE_URL}/blog`,
      inLanguage: 'pt-BR',
      publisher: { '@type': 'Organization', name: 'AgenteOffice', logo: { '@type': 'ImageObject', url: LOGO_URL } },
      blogPost: slice.map((p) => ({
        '@type': 'BlogPosting',
        headline: p.title,
        url: `${SITE_URL}/blog/${p.slug}`,
        datePublished: p.published_at,
        dateModified: p.updated_at,
      })),
    },
    breadcrumbLd(crumbs),
  ])

  const body = `
  <main class="blog-index">
    <section class="page blog-hero">
      ${tag ? '<a href="/blog" class="back">Blog</a>' : '<span class="eyebrow">Blog</span>'}
      <h1>${e(heading)}</h1>
      <p>${tag ? `Tudo o que escrevemos sobre ${e(tag.label)}.` : e(BLOG_DESCRIPTION)}</p>
      ${chips}
    </section>
    <section class="page">
      ${list}
      ${pager(page, pages, base)}
    </section>
  </main>`

  return {
    pages,
    html: layout({
      title,
      description,
      canonical,
      image: absoluteUrl(slice[0]?.cover_url),
      extraHead: structured,
      body,
    }),
  }
}

function breadcrumbLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: item.url })),
  }
}

function shareLinks(url, title) {
  const u = encodeURIComponent(url)
  const t = encodeURIComponent(title)
  return `
    <div class="share">
      <span>Compartilhar</span>
      <a href="https://wa.me/?text=${t}%20${u}" target="_blank" rel="noopener">WhatsApp</a>
      <a href="https://www.linkedin.com/sharing/share-offsite/?url=${u}" target="_blank" rel="noopener">LinkedIn</a>
      <a href="https://x.com/intent/post?url=${u}&amp;text=${t}" target="_blank" rel="noopener">X</a>
      <button type="button" data-copy="${e(url)}">Copiar link</button>
    </div>`
}

const COPY_SCRIPT = `<script>
document.addEventListener('click', function (ev) {
  var b = ev.target.closest('[data-copy]');
  if (!b || !navigator.clipboard) return;
  navigator.clipboard.writeText(b.getAttribute('data-copy')).then(function () {
    var t = b.textContent; b.textContent = 'Link copiado'; setTimeout(function () { b.textContent = t; }, 1800);
  });
});
</script>`

function ctaBox() {
  return `
    <aside class="cta-box">
      <img src="/maria3d/feliz.webp" alt="Mariá, a copilota da agência" width="132" height="132" loading="lazy" />
      <div>
        <h2>Sua agência num lugar só, com a Mariá</h2>
        <p>Viagens, clientes, propostas e financeiro no mesmo sistema, e uma copilota de IA que faz o trabalho chato por você.</p>
        <div class="cta-actions">
          <a href="${SIGNUP_URL}" class="btn btn-primary" data-track="comecar_gratis_blog_post">Começar grátis</a>
          <a href="${WHATSAPP_URL}" target="_blank" rel="noopener" class="btn btn-ghost" data-track="whatsapp_blog_post">Falar com a gente</a>
        </div>
      </div>
    </aside>`
}

export function renderPost(post, { preview = false } = {}) {
  const canonical = `${SITE_URL}/blog/${post.slug}`
  const { html, toc } = prepareContent(post.content_html)
  const cover = localMedia(post.cover_url)
  const image = absoluteUrl(post.cover_url)
  const title = `${post.seo_title || post.title} | ${BLOG_NAME}`
  const firstTag = post.tags?.[0]

  const crumbs = [
    { name: 'Início', url: `${SITE_URL}/` },
    { name: 'Blog', url: `${SITE_URL}/blog` },
    ...(firstTag ? [{ name: firstTag.label, url: `${SITE_URL}/blog/tag/${firstTag.slug}` }] : []),
    { name: post.title, url: canonical },
  ]
  const structured = jsonLd([
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.description,
      image: image ? [image] : [DEFAULT_IMAGE],
      datePublished: post.published_at,
      dateModified: post.updated_at || post.published_at,
      author: post.author_name
        ? { '@type': 'Person', name: post.author_name }
        : { '@type': 'Organization', name: 'AgenteOffice', url: SITE_URL },
      publisher: { '@type': 'Organization', name: 'AgenteOffice', logo: { '@type': 'ImageObject', url: LOGO_URL } },
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
      keywords: (post.tags || []).map((t) => t.label).join(', ') || undefined,
      inLanguage: 'pt-BR',
    },
    breadcrumbLd(crumbs),
  ])
  const articleMeta = [
    post.published_at ? `<meta property="article:published_time" content="${e(post.published_at)}" />` : '',
    post.updated_at ? `<meta property="article:modified_time" content="${e(post.updated_at)}" />` : '',
    ...(post.tags || []).map((t) => `<meta property="article:tag" content="${e(t.label)}" />`),
    cover ? `<link rel="preload" as="image" href="${e(cover)}" fetchpriority="high" />` : '',
  ].join('\n    ')

  const tocHtml =
    toc.length >= 3
      ? `<nav class="toc" aria-label="Neste post"><strong>Neste post</strong><ol>${toc
          .map((h) => `<li><a href="#${e(h.id)}">${e(h.text)}</a></li>`)
          .join('')}</ol></nav>`
      : ''

  const related = post.related?.length
    ? `<section class="related page"><h2>Leia também</h2><div class="grid grid-3">${post.related
        .map((p) => card(p))
        .join('')}</div></section>`
    : ''

  const body = `
  ${preview ? '<div class="preview-bar">Prévia: este post ainda não está publicado. Só quem tem este link vê.</div>' : ''}
  <main class="post">
    <div class="post-wrap">
      <nav class="crumbs" aria-label="Você está em">
        <a href="/blog">Blog</a>${firstTag ? `<span aria-hidden="true">/</span><a href="/blog/tag/${e(firstTag.slug)}">${e(firstTag.label)}</a>` : ''}
      </nav>
      <header class="post-head">
        <h1>${e(post.title)}</h1>
        ${post.description ? `<p class="lede">${e(post.description)}</p>` : ''}
        <p class="meta">${meta(post)}</p>
      </header>
    </div>
    ${cover ? `<figure class="post-cover"><img src="${e(cover)}" alt="${e(post.cover_alt || post.title)}" fetchpriority="high" decoding="async" /></figure>` : ''}
    <div class="post-wrap">
      ${tocHtml}
      <article class="prose">${html}</article>
      ${tagLinks(post.tags, 'tags post-tags')}
      ${shareLinks(canonical, post.title)}
      ${ctaBox()}
    </div>
    ${related}
  </main>
  ${COPY_SCRIPT}`

  return layout({
    title,
    description: post.description || BLOG_DESCRIPTION,
    canonical,
    image,
    type: 'article',
    robots: preview ? 'noindex, nofollow' : '',
    extraHead: `${articleMeta}\n    ${structured}`,
    body,
  })
}

export function renderNotFound() {
  return layout({
    title: `Página não encontrada | ${BLOG_NAME}`,
    description: BLOG_DESCRIPTION,
    robots: 'noindex',
    body: `
  <main class="blog-index">
    <section class="page blog-hero not-found">
      <img src="/maria3d/pensando.webp" alt="" width="140" height="140" />
      <h1>Esse post não está aqui</h1>
      <p>Ele pode ter mudado de endereço ou saído do ar.</p>
      <a href="/blog" class="btn btn-primary">Ver todos os posts</a>
    </section>
  </main>`,
  })
}

export function renderUnavailable() {
  return layout({
    title: BLOG_NAME,
    description: BLOG_DESCRIPTION,
    robots: 'noindex',
    body: `
  <main class="blog-index">
    <section class="page blog-hero not-found">
      <img src="/maria3d/pensando.webp" alt="" width="140" height="140" />
      <h1>O blog não carregou agora</h1>
      <p>Tente de novo em alguns instantes.</p>
      <a href="/" class="btn btn-ghost">Ir para o início</a>
    </section>
  </main>`,
  })
}

const STATIC_PAGES = ['/', '/blog', '/termos/', '/privacidade/', '/seguranca/', '/exclusao-de-dados/']

function xml(value) {
  return e(value)
}

export function renderSitemap({ posts, tags }) {
  const lastPost = posts[0]?.updated_at || posts[0]?.published_at
  const urls = [
    ...STATIC_PAGES.map((path) => ({ loc: `${SITE_URL}${path}`, lastmod: path === '/blog' ? lastPost : null })),
    ...posts.map((p) => ({ loc: `${SITE_URL}/blog/${p.slug}`, lastmod: p.updated_at || p.published_at })),
    ...(tags || []).map((t) => ({ loc: `${SITE_URL}/blog/tag/${t.slug}`, lastmod: null })),
  ]
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map((u) => `  <url><loc>${xml(u.loc)}</loc>${u.lastmod ? `<lastmod>${xml(u.lastmod)}</lastmod>` : ''}</url>`)
  .join('\n')}
</urlset>
`
}

export function renderRss({ posts }) {
  const items = posts.slice(0, 30)
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(BLOG_NAME)}</title>
    <link>${SITE_URL}/blog</link>
    <description>${xml(BLOG_DESCRIPTION)}</description>
    <language>pt-BR</language>
    <atom:link href="${SITE_URL}/blog/feed.xml" rel="self" type="application/rss+xml" />
${items
  .map(
    (p) => `    <item>
      <title>${xml(p.title)}</title>
      <link>${SITE_URL}/blog/${xml(p.slug)}</link>
      <guid isPermaLink="true">${SITE_URL}/blog/${xml(p.slug)}</guid>
      <pubDate>${new Date(p.published_at).toUTCString()}</pubDate>
      <description>${xml(p.description)}</description>
${(p.tags || []).map((t) => `      <category>${xml(t.label)}</category>`).join('\n')}
    </item>`,
  )
  .join('\n')}
  </channel>
</rss>
`
}
