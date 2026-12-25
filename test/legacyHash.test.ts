import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { sections, cameraModels, sonyBodies, legacyHashRoutes, LEGACY_MENU_ARTICLE, SET_ARTICLE } from '../app/content.ts'

const articles = new Set((JSON.parse(readFileSync('data/articles.json', 'utf8')) as { id: string }[]).map((a) => `/blog/${a.id}`))

test('old one-page hashes land on an article', () => {
  for (const h of [...sections.map((s) => s.id), 'tom-tat', 'huong-dan', 'tao-preset']) {
    assert.ok(articles.has(legacyHashRoutes[h].split('?')[0]), `#${h} → ${legacyHashRoutes[h]}`)
  }
  assert.equal(legacyHashRoutes['phoi-sang'], LEGACY_MENU_ARTICLE)
  assert.equal(legacyHashRoutes['tao-preset'], SET_ARTICLE)
  assert.equal(legacyHashRoutes['may-cua-ban'], undefined, '#may-cua-ban stays on /')
})

test('every guided camera has a Product Wiki page to link from (/?model=<id>)', () => {
  const codes = new Set((JSON.parse(readFileSync('data/products.json', 'utf8')) as { code: string }[]).map((p) => p.code))
  for (const m of cameraModels) {
    const body = sonyBodies.find((b) => b.id === m.id)
    assert.ok(body && codes.has(body.code), `${m.id} → ${body?.code}`)
  }
})
