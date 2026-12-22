import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { buildMemoryAtlas } from '../index.js'
import { createMemoryStore } from '../lib/memory-store.js'

test('the star-map atlas keeps bodies on the host and labels each memory kind', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'alice-atlas-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const store = createMemoryStore({ root })
  await store.ensure()
  const originalSummary = await store.read('MEMORY.md')
  await store.update('MEMORY.md', 'v1\n## Current\nA clear short summary.\n', originalSummary.revision)
  await store.create('handbook/2026-12-21T12-00-00-a.md', '# A first constellation\n\n- Remember the **white rabbit**.\n')
  await store.create('rollout_summaries/2026-12-21T12-01-00-t1.md', '# A conversation\n\nWe followed the thread.\n')
  await store.create('skills/tea-party/SKILL.md', '# Make room for tea\n\nA reusable procedure.\n')
  await store.create('extensions/ad_hoc/notes/2026-12-21T12-02-00-n.md', '# A note\n\nSmall reminder.\n')

  const atlas = await buildMemoryAtlas({ kind: 'project', title: 'Wonderland', store })

  assert.equal(atlas.scope, 'project')
  assert.equal(atlas.scopeTitle, 'Wonderland')
  assert.equal(atlas.root, root)
  assert.deepEqual(atlas.counts, { summary: 1, handbook: 1, rollout: 1, skill: 1, note: 1 })

  const handbook = atlas.files.find(file => file.path === 'handbook/2026-12-21T12-00-00-a.md')
  assert.equal(handbook.kind, 'handbook')
  assert.equal(handbook.title, 'A first constellation')
  assert.match(handbook.excerpt, /Remember the white rabbit/)
  assert.doesNotMatch(handbook.excerpt, /^#/)
  assert.equal('content' in handbook, false)
  assert.equal(atlas.files.find(file => file.path === 'MEMORY.md').kind, 'summary')
  assert.equal(atlas.files.find(file => file.path === 'MEMORY.md').excerpt, 'A clear short summary.')
  assert.equal(atlas.files.find(file => file.path === 'skills/tea-party/SKILL.md').kind, 'skill')
  assert.equal(atlas.files.find(file => file.path === 'extensions/ad_hoc/notes/2026-12-21T12-02-00-n.md').kind, 'note')
  assert.equal(atlas.files.some(file => file.path === 'MEMORY_INSTRUCT.md'), false)
  assert.ok(atlas.files.every(file => file.excerpt.length <= 240))
})
