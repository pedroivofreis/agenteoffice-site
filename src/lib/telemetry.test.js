import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  MAX_BYTES,
  MAX_EVENTS,
  buildBatches,
  buildEvent,
  doNotTrack,
  isSectionSeen,
  normalizeTarget,
  pageData,
  pageName,
  randomId,
  readUtm,
  referrerHost,
  sectionTracker,
  startTelemetry,
  storedId,
} from './telemetry.js'

function memoryStorage(initial = {}) {
  const data = { ...initial }
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => {
      data[k] = String(v)
    },
  }
}

describe('pageName', () => {
  it('maps the site paths to the contract slugs', () => {
    assert.equal(pageName('/'), 'home')
    assert.equal(pageName('/blog'), 'blog')
    assert.equal(pageName('/blog/pagina/2'), 'blog')
    assert.equal(pageName('/blog/tag/portugal'), 'blog')
    assert.equal(pageName('/blog/roteiro-lisboa'), 'blog_post')
    assert.equal(pageName('/privacidade/'), 'privacidade')
    assert.equal(pageName('/termos'), 'termos')
    assert.equal(pageName('/exclusao-de-dados/'), 'exclusao_de_dados')
    assert.equal(pageName('/qualquer'), 'outra')
  })
})

describe('referrerHost', () => {
  it('keeps only the host of an external referrer', () => {
    assert.equal(referrerHost('https://www.google.com/search?q=agencia', 'www.agenteoffice.com.br'), 'google.com')
    assert.equal(referrerHost('https://l.instagram.com/?u=x', 'agenteoffice.com.br'), 'l.instagram.com')
  })

  it('ignores internal, empty and invalid referrers', () => {
    assert.equal(referrerHost('https://agenteoffice.com.br/blog', 'www.agenteoffice.com.br'), null)
    assert.equal(referrerHost('', 'www.agenteoffice.com.br'), null)
    assert.equal(referrerHost('not a url', 'www.agenteoffice.com.br'), null)
  })
})

describe('readUtm', () => {
  it('reads only the known utm keys, trimmed and lowercased', () => {
    assert.deepEqual(readUtm('?utm_source=Instagram&utm_medium=%20social%20&utm_campaign=dez&utm_term=x&email=a@b.c'), {
      utm_source: 'instagram',
      utm_medium: 'social',
      utm_campaign: 'dez',
    })
  })

  it('returns an empty object without utm and caps long values', () => {
    assert.deepEqual(readUtm(''), {})
    assert.equal(readUtm(`?utm_source=${'a'.repeat(300)}`).utm_source.length, 80)
  })
})

describe('pageData', () => {
  it('combines referrer, utm and width', () => {
    assert.deepEqual(
      pageData({ referrer: 'https://google.com/', host: 'agenteoffice.com.br', search: '?utm_source=meta', width: 390.4 }),
      { utm_source: 'meta', ref: 'google.com', largura: 390 },
    )
  })

  it('leaves out what is missing', () => {
    assert.deepEqual(pageData({ referrer: '', host: 'agenteoffice.com.br', search: '', width: 0 }), {})
  })
})

describe('normalizeTarget', () => {
  it('turns any label into a safe slug', () => {
    assert.equal(normalizeTarget('Google Play hero'), 'google_play_hero')
    assert.equal(normalizeTarget('  plano_escala  '), 'plano_escala')
    assert.equal(normalizeTarget('!!!'), '')
  })
})

describe('buildEvent', () => {
  it('omits empty data and caps the strings', () => {
    assert.deepEqual(buildEvent('presenca', '', '/'), { tipo: 'presenca', nome: '', caminho: '/' })
    assert.deepEqual(buildEvent('clique', 'cta', '/', { alvo: 'x' }), { tipo: 'clique', nome: 'cta', caminho: '/', dados: { alvo: 'x' } })
    assert.equal(buildEvent('secao', 'x'.repeat(100), '/').nome.length, 60)
  })
})

describe('buildBatches', () => {
  it('wraps the events in the contract body', () => {
    const [body] = buildBatches('v', 's', [buildEvent('pagina', 'home', '/')])
    assert.deepEqual(JSON.parse(body), { visitante_id: 'v', sessao_id: 's', eventos: [{ tipo: 'pagina', nome: 'home', caminho: '/' }] })
  })

  it('never puts more than 50 events in one body', () => {
    const events = Array.from({ length: 120 }, (_, i) => buildEvent('secao', `s${i}`, '/'))
    const batches = buildBatches('v', 's', events).map((b) => JSON.parse(b).eventos.length)
    assert.deepEqual(batches, [MAX_EVENTS, MAX_EVENTS, 20])
  })

  it('splits by size before the API limit', () => {
    const events = Array.from({ length: 40 }, () => buildEvent('pagina', 'home', `/${'é'.repeat(199)}`))
    const batches = buildBatches('v', 's', events)
    assert.ok(batches.length > 1)
    for (const b of batches) assert.ok(new TextEncoder().encode(b).length <= MAX_BYTES)
    assert.equal(batches.reduce((n, b) => n + JSON.parse(b).eventos.length, 0), 40)
  })

  it('returns nothing for an empty queue', () => {
    assert.deepEqual(buildBatches('v', 's', []), [])
  })
})

describe('sectionTracker', () => {
  it('reports each section once per session', () => {
    const storage = memoryStorage()
    const firstTime = sectionTracker(storage)
    assert.equal(firstTime('planos'), true)
    assert.equal(firstTime('planos'), false)
    assert.equal(firstTime(''), false)
    assert.equal(sectionTracker(storage)('planos'), false)
    assert.equal(sectionTracker(storage)('top'), true)
  })

  it('survives broken or unavailable storage', () => {
    assert.equal(sectionTracker(memoryStorage({ ao_secoes: '{oops' }))('top'), true)
    const throwing = { getItem: () => { throw new Error('denied') }, setItem: () => { throw new Error('denied') } }
    const firstTime = sectionTracker(throwing)
    assert.equal(firstTime('top'), true)
    assert.equal(firstTime('top'), false)
  })
})

describe('isSectionSeen', () => {
  it('needs 40% of a short section', () => {
    assert.equal(isSectionSeen({ visibleHeight: 200, sectionHeight: 500, viewportHeight: 800 }), true)
    assert.equal(isSectionSeen({ visibleHeight: 199, sectionHeight: 500, viewportHeight: 800 }), false)
  })

  it('needs 40% of the viewport for a section taller than it', () => {
    assert.equal(isSectionSeen({ visibleHeight: 320, sectionHeight: 3000, viewportHeight: 800 }), true)
    assert.equal(isSectionSeen({ visibleHeight: 300, sectionHeight: 3000, viewportHeight: 800 }), false)
  })

  it('is false for hidden sections', () => {
    assert.equal(isSectionSeen({ visibleHeight: 0, sectionHeight: 500, viewportHeight: 800 }), false)
  })
})

describe('ids', () => {
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

  it('builds a v4 uuid without randomUUID', () => {
    assert.match(randomId({ getRandomValues: (b) => globalThis.crypto.getRandomValues(b) }), UUID)
  })

  it('keeps the stored id and replaces an invalid one', () => {
    const storage = memoryStorage({ ao_visitante: 'x' })
    const id = storedId(storage, 'ao_visitante')
    assert.match(id, UUID)
    assert.equal(storedId(storage, 'ao_visitante'), id)
  })
})

describe('doNotTrack', () => {
  it('sends nothing when the browser asks not to be tracked', () => {
    const win = { navigator: { doNotTrack: '1' } }
    assert.equal(doNotTrack(win), true)
    assert.equal(startTelemetry({ apiUrl: 'https://api.test', win }), false)
    assert.equal(doNotTrack({ navigator: {}, doNotTrack: '1' }), true)
    assert.equal(doNotTrack({ navigator: { doNotTrack: '0' } }), false)
  })
})
