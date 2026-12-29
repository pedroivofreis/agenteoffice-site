import test from 'node:test'
import assert from 'node:assert/strict'
import { FAQ, faqJsonLd } from './faq.js'

test('preços da FAQ mostram mensal e anual de cada plano pago', () => {
  const { a } = FAQ.find(({ q }) => q.startsWith('Quanto custa'))
  assert.match(a, /R\$\s129 por mês no mensal, ou R\$\s99 por mês no anual \(R\$\s1\.188 por ano\)/)
  assert.match(a, /R\$\s249 por mês no mensal, ou R\$\s199 por mês no anual \(R\$\s2\.388 por ano\)/)
})

test('dados estruturados trazem todas as perguntas da página', () => {
  const data = JSON.parse(faqJsonLd())
  assert.equal(data['@type'], 'FAQPage')
  assert.deepEqual(
    data.mainEntity.map((e) => [e.name, e.acceptedAnswer.text]),
    FAQ.map(({ q, a }) => [q, a]),
  )
})
