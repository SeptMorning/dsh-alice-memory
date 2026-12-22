import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, readdir, rm, stat, utimes, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { createMemoryStore, MEMORY_INSTRUCT_FILE } from '../lib/memory-store.js'

test('a fresh scope uses MEMORY.md as the overview and seeds MEMORY_INSTRUCT.md', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'alice-store-fresh-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const store = createMemoryStore({ root })
  await store.ensure()

  assert.equal((await store.read('MEMORY.md')).kind, 'summary')
  assert.equal((await store.read(MEMORY_INSTRUCT_FILE)).kind, 'instructions')
  assert.match((await store.read(MEMORY_INSTRUCT_FILE)).content, /injected into the system prompt/)
  await assert.rejects(store.read('memory_summary.md'), /path must be/)
  const kinds = (await store.list()).map(file => file.kind).sort()
  assert.deepEqual(kinds, ['instructions', 'summary'])
})

test('the old MEMORY.md becomes a dated handbook slice and memory_summary.md becomes MEMORY.md', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'alice-store-migrate-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  await mkdir(join(root, 'handbook'), { recursive: true })
  await writeFile(join(root, 'memory_summary.md'), 'v1\n## Current\nNew overview.\n', 'utf8')
  await writeFile(join(root, 'MEMORY.md'), '# Old handbook\n\nOld knowledge.\n', 'utf8')
  const oldTime = new Date('2026-12-19T03:04:05Z')
  await utimes(join(root, 'MEMORY.md'), oldTime, oldTime)

  const store = createMemoryStore({ root })
  await store.ensure()
  await store.ensure()

  assert.equal((await store.read('MEMORY.md')).content, 'v1\n## Current\nNew overview.\n')
  await assert.rejects(store.read('memory_summary.md'), /path must be/)
  assert.match((await store.read(MEMORY_INSTRUCT_FILE)).content, /Alice memory instructions/)
  const slices = (await readdir(join(root, 'handbook'))).filter(name => name.endsWith('.md'))
  assert.equal(slices.length, 1)
  assert.match(slices[0], /^2026-12-19T\d{2}-\d{2}-\d{2}-[a-f0-9]{8}\.md$/)
  assert.equal(await readFile(join(root, 'handbook', slices[0]), 'utf8'), '# Old handbook\n\nOld knowledge.\n')
  assert.equal((await stat(join(root, 'handbook', slices[0]))).mtimeMs, oldTime.getTime())
  assert.equal((await store.list()).filter(file => file.kind === 'handbook').length, 1)
})
