import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { allBlocks } from '../lib/blog.ts'

const DIR = new URL('../scripts/illustrations/figures/', import.meta.url)
const names = readdirSync(DIR).filter((f) => f.endsWith('.mjs')).map((f) => f.replace(/\.mjs$/, ''))
const articles = JSON.parse(readFileSync(new URL('../data/articles.json', import.meta.url), 'utf8'))
const figures = articles.flatMap(allBlocks).filter((b: { t: string }) => b.t === 'figure')
const lf = (s: string) => s.replace(/\r\n/g, '\n')

test('lớp tranh mô phỏng: khớp lần dựng lại, không chữ, không gradient', async () => {
  const layers = (await import(new URL('../sim.mjs', DIR).href)).default as Record<string, () => string>
  assert.deepEqual(readdirSync(new URL('../public/sim/', import.meta.url)).sort(), Object.keys(layers).map((n) => `${n}.svg`).sort())
  for (const [name, make] of Object.entries(layers)) {
    const svg = lf(make())
    assert.ok(lf(readFileSync(new URL(`../public/sim/${name}.svg`, import.meta.url), 'utf8')) === svg, `${name}: npm run illustrations`)
    assert.doesNotMatch(svg, /NaN|undefined|Gradient|<text|<script/)
  }
})

test('hình minh họa: SVG khớp lần dựng lại và đúng luật vẽ', async (t) => {
  assert.ok(names.length > 0)
  for (const name of names) {
    await t.test(name, async () => {
      const file = new URL(`../public/blog/${name}.svg`, import.meta.url)
      assert.ok(existsSync(file), 'chưa dựng: npm run illustrations')
      const uses = figures.filter((b: { src: string }) => b.src === `/blog/${name}.svg`)
      assert.ok(uses.length > 0, 'không bài nào dùng hình này')
      for (const b of uses) {
        assert.deepEqual([b.width, b.height], [1200, 800], 'figure phải ghi 1200×800')
        assert.ok(b.alt, 'thiếu alt')
      }

      const mod = await import(new URL(`${name}.mjs`, DIR).href)
      const svg: string = lf(mod.default())
      assert.ok(lf(readFileSync(file, 'utf8')) === svg, 'SVG lệch với file nguồn: npm run illustrations')

      assert.match(svg, /<title>[^<]{20,}<\/title>/)
      assert.doesNotMatch(svg, /NaN|undefined/)
      assert.doesNotMatch(svg, /Gradient|feDropShadow|<script|https?:\/\/(?!www\.w3\.org)/)
      if (svg.includes('animation:')) assert.match(svg, /prefers-reduced-motion/)

      const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])
      assert.equal(new Set(ids).size, ids.length, 'id trùng')
      for (const m of svg.matchAll(/(?:href="#|url\(#)([^")]+)/g)) assert.ok(ids.includes(m[1]), `thiếu id ${m[1]}`)
    })
  }
})
