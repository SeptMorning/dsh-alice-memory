import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import {
  attachAutoMemory,
  buildCuratorRequest,
  buildTurnDigest,
  defaultAutoState,
  parseMemoryUpdate,
  redactSecrets,
  runCuratorUpdate,
} from '../lib/auto-memory.js'
import { createMemoryStore } from '../lib/memory-store.js'

function streamOf(chunks) {
  return {
    async *stream(options) {
      for (const chunk of chunks(options)) yield chunk
    },
  }
}

function textStream(json) {
  return streamOf(options => [
    { type: 'text-delta', index: 0, text: json.slice(0, 7) },
    { type: 'text-delta', index: 0, text: json.slice(7) },
    { type: 'finish', index: 0, reason: { kind: 'stop' } },
  ])
}

test('turn digest carries the real user request, final answer, tool activity, and model route', () => {
  const events = [
    { seq: 1, type: 'turn/start', data: { turn: 1 } },
    {
      seq: 2,
      type: 'user/message',
      data: { source: { kind: 'agent-instructions' }, content: [{ type: 'text', text: 'system instructions' }] },
    },
    {
      seq: 3,
      type: 'user/message',
      data: { source: { kind: 'user' }, content: [{ type: 'text', text: 'Fix the login bug' }] },
    },
    {
      seq: 4,
      type: 'request/header',
      data: { header: { config: { provider: 'deepseek-official', model: 'deepseek-flash' } } },
    },
    {
      seq: 5,
      type: 'tool/call',
      data: { name: 'apply_patch', arguments: '{"input":"*** Begin Patch"}' },
    },
    {
      seq: 6,
      type: 'assistant/message',
      data: { message: { content: [{ type: 'text', text: 'Earlier note' }] } },
    },
    {
      seq: 7,
      type: 'assistant/message',
      data: { message: { content: [{ type: 'text', text: 'Fixed the race in login.ts.' }] } },
    },
  ]

  const digest = buildTurnDigest({ events, cwd: 'D:\\work\\app', turn: 1 })
  assert.equal(digest.hasContent, true)
  assert.deepEqual(digest.requestConfig, { provider: 'deepseek-official', model: 'deepseek-flash' })
  assert.match(digest.text, /Fix the login bug/)
  assert.match(digest.text, /Fixed the race in login\.ts\./)
  assert.match(digest.text, /apply_patch/)
  assert.doesNotMatch(digest.text, /system instructions/)
  assert.doesNotMatch(digest.text, /Earlier note/)
})

test('curator JSON accepts a fenced object and rejects an overlong summary', () => {
  const parsed = parseMemoryUpdate(
    '```json\n{"summary":"v1\\n## User Profile\\nLikes small diffs.","handbook_entry":null,"rollout_summary":"# Fix login"}\n```',
    100,
  )
  assert.equal(parsed.summary, 'v1\n## User Profile\nLikes small diffs.')
  assert.equal(parsed.handbookEntry, null)
  assert.equal(parsed.rolloutSummary, '# Fix login')
  assert.throws(
    () => parseMemoryUpdate('{"summary":"' + 'x'.repeat(101) + '","handbook_entry":null,"rollout_summary":null}', 100),
    /exceeds/,
  )
  assert.throws(() => parseMemoryUpdate('not json', 100), /no JSON object/)
})

test('a curator pass updates summary, appends handbook detail, and writes a rollout summary', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'dsh-memory-auto-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const store = createMemoryStore({ root })
  await store.ensure()
  const beforeSummary = await store.read('memory_summary.md')
  let captured
  let backedUp
  const replacement = {
    summary: 'v1\n## User Profile\nPrefers small, reviewable changes.\n',
    handbook_entry: '# Task Group: Login\nscope: Authentication work\napplies_to: cwd=D:\\work\\app\n## Reusable knowledge\n- The login race is in login.ts.',
    rollout_summary: '# Fix login race\n\n- Found a stale session read in login.ts.',
  }
  const llm = streamOf(options => {
    captured = options
    return [
      { type: 'text-delta', index: 0, text: JSON.stringify(replacement) },
      { type: 'finish', index: 0, reason: { kind: 'stop' } },
    ]
  })

  const result = await runCuratorUpdate({
    store,
    llm,
    provider: 'deepseek-official',
    model: 'deepseek-flash',
    sessionId: 'session-abc123',
    turn: 2,
    digest: 'Workspace: D:\\work\\app\nUser solved a login race.',
    maxSummaryChars: 8000,
    signal: new AbortController().signal,
    onSummaryUpdated: backup => { backedUp = backup },
    now: new Date('2026-12-18T14:00:00Z'),
  })

  assert.equal(result.outcome, 'updated')
  assert.equal(result.summaryUpdated, true)
  assert.equal(result.handbookUpdated, true)
  assert.match(result.rolloutSummaryPath, /^rollout_summaries\/.+-auto-[a-z0-9]+-t2-[a-f0-9]+\.md$/)
  assert.equal((await store.read('memory_summary.md')).content, replacement.summary)
  assert.equal(backedUp.content, beforeSummary.content)
  assert.equal(backedUp.replacedRevision, (await store.read('memory_summary.md')).revision)
  assert.match((await store.read('MEMORY.md')).content, /## Reusable knowledge/)
  assert.match((await readFile(join(root, ...result.rolloutSummaryPath.split('/')), 'utf8')), /Fix login race/)
  assert.equal(captured.provider, 'deepseek-official')
  assert.equal(captured.model, 'deepseek-flash')
  assert.match(captured.system, /memory curator/i)
  assert.match(captured.messages[0].content[0].text, /memory_handbook_excerpt/)
  assert.match(buildCuratorRequest({ summary: '', handbook: '', digest: '', maxSummaryChars: 8000, rolloutPath: 'rollout_summaries/a.md' }).user, /rollout_summaries\/a\.md/)
})

test('a concurrent user summary edit is preserved instead of overwritten', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'dsh-memory-race-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const store = createMemoryStore({ root })
  await store.ensure()
  const original = await store.read('memory_summary.md')
  const userEdit = 'v1\n## User Profile\nEdited in the panel during the curator call.\n'
  const llm = streamOf(() => [
    { type: 'text-delta', index: 0, text: JSON.stringify({ summary: 'v1\n## User Profile\nCurator draft.', handbook_entry: null, rollout_summary: null }) },
    { type: 'finish', index: 0, reason: { kind: 'stop' } },
  ])
  const originalStream = llm.stream.bind(llm)
  llm.stream = async function* (options) {
    await store.update('memory_summary.md', userEdit, original.revision)
    yield* originalStream(options)
  }

  const result = await runCuratorUpdate({
    store,
    llm,
    provider: 'p',
    model: 'm',
    sessionId: 'session-race',
    turn: 1,
    digest: 'User made a change.',
    maxSummaryChars: 8000,
    signal: new AbortController().signal,
  })
  assert.equal(result.summaryUpdated, undefined)
  assert.match(result.warning, /changed while the memory curator was running/)
  assert.equal((await store.read('memory_summary.md')).content, userEdit)
})

test('a no-op curator result leaves memory untouched', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'dsh-memory-noop-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const store = createMemoryStore({ root })
  await store.ensure()
  const before = await store.read('memory_summary.md')
  const result = await runCuratorUpdate({
    store,
    llm: textStream('{"summary":null,"handbook_entry":null,"rollout_summary":null}'),
    provider: 'p',
    model: 'm',
    sessionId: 'session-noop',
    turn: 1,
    digest: 'Routine turn.',
    maxSummaryChars: 8000,
    signal: new AbortController().signal,
  })
  assert.equal(result.outcome, 'empty')
  assert.equal((await store.read('memory_summary.md')).content, before.content)
})

test('completed turns trigger one curator pass and duplicate events never replay it', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'dsh-memory-attach-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const store = createMemoryStore({ root })
  await store.ensure()
  const statePath = join(root, '.dsh-memory-state.json')
  const state = defaultAutoState()
  const cleanups = []
  const listeners = new Map()
  const ctx = {
    effect(effect) { const cleanup = effect(); if (typeof cleanup === 'function') cleanups.push(cleanup); return cleanup },
    on(name, listener) { listeners.set(name, listener); return () => {} },
  }
  const calls = []
  const llm = {
    stream(options) {
      calls.push(options)
      return (async function* () {
        yield { type: 'text-delta', index: 0, text: JSON.stringify({
          summary: 'v1\n## User Profile\nRemember this project uses pnpm.',
          handbook_entry: null,
          rollout_summary: null,
        }) }
        yield { type: 'finish', index: 0, reason: { kind: 'stop' } }
      })()
    },
  }
  const auto = attachAutoMemory({
    ctx,
    llm,
    store,
    maxSummaryChars: 8000,
    state,
    statePath,
    enabled: true,
  })
  const events = [
    { seq: 1, type: 'turn/start', data: { turn: 1 } },
    { seq: 2, type: 'user/message', data: { source: { kind: 'user' }, content: [{ type: 'text', text: 'Use pnpm for this repo.' }] } },
    { seq: 3, type: 'request/header', data: { header: { config: { provider: 'p', model: 'm' } } } },
    { seq: 4, type: 'assistant/message', data: { message: { content: [{ type: 'text', text: 'Noted.' }] } } },
    { seq: 5, type: 'turn/end', data: { turn: 1, reason: { kind: 'completed' } } },
  ]
  const session = {
    id: 'session-live',
    header: { origin: undefined, cwd: 'D:\\work\\app' },
    snapshotEvents: () => events,
    requestHeader: () => undefined,
  }
  const emit = listeners.get('session/event')
  emit(session, events.at(-1))
  emit(session, events.at(-1))
  await auto.flush()

  assert.equal(calls.length, 1)
  assert.equal(state.lastRun.outcome, 'updated')
  assert.equal(state.sessions['session-live'].lastTurnSeq, 5)
  assert.equal((await store.read('memory_summary.md')).content, 'v1\n## User Profile\nRemember this project uses pnpm.\n')
  const persisted = JSON.parse(await readFile(statePath, 'utf8'))
  assert.equal(persisted.sessions['session-live'].lastTurnSeq, 5)
  for (const cleanup of cleanups) cleanup()
})

test('a failed turn is carried into the next curator pass instead of being skipped', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'dsh-memory-retry-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const store = createMemoryStore({ root })
  await store.ensure()
  const state = defaultAutoState()
  const listeners = new Map()
  let attempt = 0
  let secondPrompt = ''
  const llm = {
    stream(options) {
      attempt++
      if (attempt === 1) {
        return (async function* () {
          yield { type: 'finish', index: 0, reason: { kind: 'error', failure: { message: 'temporary outage', code: 'TEST' } } }
        })()
      }
      secondPrompt = options.messages[0].content[0].text
      return (async function* () {
        yield { type: 'text-delta', index: 0, text: '{"summary":null,"handbook_entry":null,"rollout_summary":null}' }
        yield { type: 'finish', index: 0, reason: { kind: 'stop' } }
      })()
    },
  }
  const ctx = {
    effect(effect) { effect(); return () => {} },
    on(name, listener) { listeners.set(name, listener); return () => {} },
  }
  const auto = attachAutoMemory({
    ctx,
    llm,
    store,
    maxSummaryChars: 8000,
    state,
    statePath: join(root, '.state.json'),
    enabled: true,
  })
  const events = [
    { seq: 1, type: 'turn/start', data: { turn: 1 } },
    { seq: 2, type: 'user/message', data: { source: { kind: 'user' }, content: [{ type: 'text', text: 'FIRST TURN: remember the cache quirk.' }] } },
    { seq: 3, type: 'request/header', data: { header: { config: { provider: 'p', model: 'm' } } } },
    { seq: 4, type: 'assistant/message', data: { message: { content: [{ type: 'text', text: 'Checked the cache.' }] } } },
    { seq: 5, type: 'turn/end', data: { turn: 1, reason: { kind: 'completed' } } },
  ]
  const session = {
    id: 'session-retry',
    header: { origin: undefined, cwd: 'D:\\work' },
    snapshotEvents: (from = 0, to = Number.MAX_SAFE_INTEGER) => events.filter(event => event.seq >= from && event.seq < to),
    requestHeader: () => undefined,
  }
  const emit = listeners.get('session/event')
  emit(session, events.at(-1))
  await auto.flush()
  assert.equal(state.lastRun.outcome, 'error')
  assert.match(state.sessions['session-retry'].retryDigest, /FIRST TURN: remember the cache quirk/)

  events.push(
    { seq: 6, type: 'turn/start', data: { turn: 2 } },
    { seq: 7, type: 'user/message', data: { source: { kind: 'user' }, content: [{ type: 'text', text: 'SECOND TURN: ship the fix.' }] } },
    { seq: 8, type: 'request/header', data: { header: { config: { provider: 'p', model: 'm' } } } },
    { seq: 9, type: 'assistant/message', data: { message: { content: [{ type: 'text', text: 'Fix shipped.' }] } } },
    { seq: 10, type: 'turn/end', data: { turn: 2, reason: { kind: 'completed' } } },
  )
  emit(session, events.at(-1))
  await auto.flush()
  assert.equal(attempt, 2)
  assert.match(secondPrompt, /FIRST TURN: remember the cache quirk/)
  assert.match(secondPrompt, /SECOND TURN: ship the fix/)
  assert.equal(state.sessions['session-retry'].retryDigest, undefined)
  assert.equal(state.lastRun.outcome, 'empty')
})

test('common secrets are redacted before curation input and again before memory writes', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'dsh-memory-redact-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const store = createMemoryStore({ root })
  await store.ensure()
  const apiKey = 'sk-abcdefghijklmnopqrstuvwxyz123456'
  const password = 'correct-horse-battery-staple'
  let prompt = ''
  const llm = streamOf(options => {
    prompt = options.messages[0].content[0].text
    return [
      { type: 'text-delta', index: 0, text: JSON.stringify({
        summary: `v1\n## User Profile\nDo not store ${apiKey} or password=${password}.\n`,
        handbook_entry: `# Task Group: Redaction\nscope: test\napplies_to: cwd=D:\\work\n## User preferences\n- Never keep token=${apiKey}.`,
        rollout_summary: `# Redaction check\n\npassword=${password}`,
      }) },
      { type: 'finish', index: 0, reason: { kind: 'stop' } },
    ]
  })
  const result = await runCuratorUpdate({
    store,
    llm,
    provider: 'p',
    model: 'm',
    sessionId: 'session-redact',
    turn: 1,
    digest: `User pasted ${apiKey} and password=${password}.`,
    maxSummaryChars: 8000,
    signal: new AbortController().signal,
  })

  assert.equal(result.outcome, 'updated')
  assert.doesNotMatch(prompt, new RegExp(apiKey))
  assert.doesNotMatch(prompt, new RegExp(password))
  assert.match(prompt, /\[REDACTED\]/)
  assert.doesNotMatch((await store.read('memory_summary.md')).content, new RegExp(apiKey))
  assert.doesNotMatch((await store.read('memory_summary.md')).content, new RegExp(password))
  assert.doesNotMatch((await store.read('MEMORY.md')).content, new RegExp(apiKey))
  assert.doesNotMatch(await readFile(join(root, ...result.rolloutSummaryPath.split('/')), 'utf8'), new RegExp(password))
  assert.equal(redactSecrets('Authorization: Bearer abcdefghijklmnopqrstuvwxyz'), 'Authorization: Bearer [REDACTED]')
})
