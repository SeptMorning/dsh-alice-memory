import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, readdir, rm, stat, utimes, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { ensureMemoryInstructions, MEMORY_INSTRUCT_FILE } from '../lib/memory-instructions.js'
import { createMemoryStore } from '../lib/memory-store.js'

test('a fresh scope uses MEMORY.md as the overview', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'alice-store-fresh-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const store = createMemoryStore({ root })
  await store.ensure()

  assert.equal((await store.read('MEMORY.md')).kind, 'overview')
  await assert.rejects(store.read('memory_summary.md'), /path must be/)
  assert.deepEqual((await store.list()).map(file => file.kind), ['overview'])
  await ensureMemoryInstructions(root)
  assert.deepEqual((await store.list()).map(file => file.kind), ['overview', 'instructions'])
})

test('the single shared MEMORY_INSTRUCT.md is created in the global memory root and never overwritten', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'alice-store-instructions-'))
  t.after(() => rm(root, { recursive: true, force: true }))

  const path = await ensureMemoryInstructions(root)
  assert.equal(path, join(root, MEMORY_INSTRUCT_FILE))
  assert.match(await readFile(path, 'utf8'), /Alice Memory is an optional, local, editable long-term memory system/)
  await writeFile(path, 'custom instructions\n', 'utf8')
  await ensureMemoryInstructions(root)
  assert.equal(await readFile(path, 'utf8'), 'custom instructions\n')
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
  const slices = (await readdir(join(root, 'handbook'))).filter(name => name.endsWith('.md'))
  assert.equal(slices.length, 1)
  assert.match(slices[0], /^2026-12-19T\d{2}-\d{2}-\d{2}-[a-f0-9]{8}\.md$/)
  assert.equal(await readFile(join(root, 'handbook', slices[0]), 'utf8'), '# Old handbook\n\nOld knowledge.\n')
  assert.equal((await stat(join(root, 'handbook', slices[0]))).mtimeMs, oldTime.getTime())
  assert.equal((await store.list()).filter(file => file.kind === 'handbook').length, 1)
})
