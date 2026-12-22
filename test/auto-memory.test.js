import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, utimes, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import {
  attachAutoMemory,
  buildCuratorRequest,
  buildTurnDigest,
  defaultAutoState,
  IDLE_MINUTES_DEFAULT,
  isOffPeakPricingTime,
  loadAutoState,
  parseIdleUpdate,
  parseMemoryUpdate,
  pruneRolloutSummaries,
  redactSecrets,
  ROLLOUT_RETENTION_LIMIT,
  runCuratorUpdate,
  runConsolidation,
  OVERVIEW_TARGET_CHARS,
} from '../lib/auto-memory.js'
import { createMemoryStore } from '../lib/memory-store.js'
import { ensureMemoryInstructions } from '../lib/memory-instructions.js'
import { mergeSearchResults, renderMemoryInstructions } from '../index.js'

function streamOf(chunks) {
  return {
    async *stream(options) {
      for (const chunk of chunks(options)) yield chunk
    },
  }
}

function textStream(json) {
  return streamOf(() => [
    { type: 'text-delta', index: 0, text: json.slice(0, 7) },
    { type: 'text-delta', index: 0, text: json.slice(7) },
    { type: 'finish', index: 0, reason: { kind: 'stop' } },
  ])
}

async function makeScopes(t) {
  const root = await mkdtemp(join(tmpdir(), 'alice-memory-test-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const globalRoot = join(root, 'global')
  const projectRoot = join(root, 'project')
  const globalStore = createMemoryStore({ root: globalRoot })
  const projectStore = createMemoryStore({ root: projectRoot })
  await globalStore.ensure()
  await projectStore.ensure()
  const globalState = defaultAutoState()
  const projectState = defaultAutoState()
  const globalStatePath = join(globalRoot, '.alice-memory-state.json')
  const projectStatePath = join(projectRoot, '.alice-memory-state.json')
  const globalScope = { kind: 'global', key: 'global', root: globalRoot, store: globalStore, state: globalState, statePath: globalStatePath }
  const projectScope = { kind: 'project', key: projectRoot, root: projectRoot, store: projectStore, state: projectState, statePath: projectStatePath }
  const vault = {
    globalScope,
    projects: new Map([[projectRoot, projectScope]]),
    async getProject() { return projectScope },
  }
  return {
    root, globalRoot, projectRoot, globalStatePath, projectStatePath,
    globalStore, projectStore, globalState, projectState, globalScope, projectScope, vault,
  }
}

function curatorFields(overrides = {}) {
  return JSON.stringify({
    global_rollout_summary: null,
    project_rollout_summary: null,
    ...overrides,
  })
}

test('a state file from the summary era moves its backup to overviewBackup and drops the old fields', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'alice-memory-state-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const filePath = join(root, '.alice-memory-state.json')
  const backup = { content: 'old overview', savedAt: '2026-12-20T00:00:00.000Z', replacedRevision: 'rev' }
  await writeFile(filePath, JSON.stringify({
    version: 1,
    sessions: {},
    summaryBackup: backup,
    handbookBackup: backup,
  }), 'utf8')

  const state = await loadAutoState(filePath)

  assert.deepEqual(state.overviewBackup, backup)
  assert.equal('summaryBackup' in state, false)
  assert.equal('handbookBackup' in state, false)
})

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

test('idle consolidation defaults to 60 minutes and waits for off-peak Beijing time', () => {
  assert.equal(IDLE_MINUTES_DEFAULT, 60)
  assert.equal(isOffPeakPricingTime(Date.parse('2026-12-18T00:59:00Z')), true)
  assert.equal(isOffPeakPricingTime(Date.parse('2026-12-18T01:00:00Z')), false)
  assert.equal(isOffPeakPricingTime(Date.parse('2026-12-18T03:59:00Z')), false)
  assert.equal(isOffPeakPricingTime(Date.parse('2026-12-18T04:00:00Z')), true)
  assert.equal(isOffPeakPricingTime(Date.parse('2026-12-18T06:00:00Z')), false)
  assert.equal(isOffPeakPricingTime(Date.parse('2026-12-18T10:00:00Z')), true)
  assert.equal(isOffPeakPricingTime(Date.parse('2026-12-19T02:00:00Z')), true)
})

test('idle time resumes from the persisted session clock after a plugin reload', async (t) => {
  const env = await makeScopes(t)
  await env.globalStore.create('rollout_summaries/old.md', '# Old record\n\nDurable global knowledge.\n')
  env.globalState.sessions['before-reload'] = {
    lastTurnSeq: 5,
    updatedAt: Date.now() - 61 * 60_000,
  }
  env.globalState.lastRoute = { provider: 'p', model: 'm' }
  env.globalState.dirty = true
  const cleanups = []
  const ctx = {
    effect(effect) { const cleanup = effect(); if (typeof cleanup === 'function') cleanups.push(cleanup); return cleanup },
    on() { return () => {} },
  }
  const originalSetInterval = globalThis.setInterval
  const ticks = []
  globalThis.setInterval = (callback) => { ticks.push(callback); return { unref() {} } }
  t.after(() => { globalThis.setInterval = originalSetInterval; for (const cleanup of cleanups) cleanup() })
  let calls = 0
  const llm = streamOf(() => {
    calls++
    return [
      { type: 'text-delta', index: 0, text: JSON.stringify({ overview: null, handbook: null }) },
      { type: 'finish', index: 0, reason: { kind: 'stop' } },
    ]
  })
  const auto = attachAutoMemory({
    ctx,
    llm,
    vault: env.vault,
    maxOverviewChars: 8000,
    idleMinutes: 60,
    idleOffPeakOnly: false,
    enabled: true,
  })
  ticks[0]()
  await auto.flush()
  assert.equal(calls, 1)
  assert.equal(env.globalState.dirty, false)
  assert.equal(env.globalState.lastRun.kind, 'idle')
  assert.equal(env.globalState.lastConsolidatedAt, (await env.globalStore.read('rollout_summaries/old.md')).updatedAt)
})

test('curator JSON accepts only the two scoped rollout records', () => {
  const parsed = parseMemoryUpdate(
    '```json\n' + curatorFields({
      global_rollout_summary: '# Global record\n\nCross-project lesson.',
      project_rollout_summary: '# Project record\n\nWorkspace detail.',
      global_handbook_entry: 'ignored',
      rollout_summary: 'ignored',
    }) + '\n```',
  )
  assert.deepEqual(parsed, {
    globalRolloutSummary: '# Global record\n\nCross-project lesson.',
    projectRolloutSummary: '# Project record\n\nWorkspace detail.',
  })
  assert.equal(parseMemoryUpdate(curatorFields()).globalRolloutSummary, null)
  assert.throws(() => parseMemoryUpdate(curatorFields({ global_rollout_summary: 'x'.repeat(60001) })), /too large/)
  assert.throws(() => parseMemoryUpdate('not json'), /no JSON object/)
  assert.equal(parseIdleUpdate('{"overview":null,"handbook":null}', 100).overview, null)
  assert.throws(() => parseIdleUpdate(`{"handbook":"${'x'.repeat(101)}"}`, 100, 100), /handbook exceeds/)
})

test('a curator pass writes global and project session records but leaves overview and handbook alone', async (t) => {
  const env = await makeScopes(t)
  const globalOverviewBefore = await env.globalStore.read('MEMORY.md')
  const projectOverviewBefore = await env.projectStore.read('MEMORY.md')
  let captured
  const llm = streamOf(options => {
    captured = options
    return [
      { type: 'text-delta', index: 0, text: curatorFields({
        global_rollout_summary: '# Global record\n\n- Keep reviews small.',
        project_rollout_summary: '# Project record\n\n- The login race is in login.ts.',
      }) },
      { type: 'finish', index: 0, reason: { kind: 'stop' } },
    ]
  })

  const result = await runCuratorUpdate({
    globalStore: env.globalStore,
    projectStore: env.projectStore,
    llm,
    provider: 'deepseek-official',
    model: 'deepseek-flash',
    sessionId: 'session-abc123',
    turn: 2,
    digest: 'Workspace: D:\\work\\app\nUser solved a login race.',
    signal: new AbortController().signal,
    now: new Date('2026-12-18T14:00:00Z'),
  })

  assert.equal(result.outcome, 'updated')
  assert.match(result.globalRolloutPath, /^rollout_summaries\/.+-auto-[a-z0-9]+-t2-[a-f0-9]+\.md$/)
  assert.equal(result.globalRolloutPath, result.projectRolloutPath)
  assert.equal((await env.globalStore.read('MEMORY.md')).content, globalOverviewBefore.content)
  assert.equal((await env.projectStore.read('MEMORY.md')).content, projectOverviewBefore.content)
  assert.equal((await env.globalStore.list()).some(file => file.kind === 'handbook'), false)
  assert.equal((await env.projectStore.list()).some(file => file.kind === 'handbook'), false)
  const globalRecord = await env.globalStore.read(result.globalRolloutPath)
  const projectRecord = await env.projectStore.read(result.projectRolloutPath)
  assert.match(globalRecord.content, /Keep reviews small/)
  assert.match(projectRecord.content, /The login race is in login\.ts/)
  assert.equal(captured.provider, 'deepseek-official')
  assert.equal(captured.model, 'deepseek-flash')
  assert.match(captured.system, /session-memory recorder/i)
  assert.match(captured.system, /AGENTS\.md/)
  assert.match(captured.messages[0].content[0].text, /<global_memory_overview>/)
  assert.match(captured.messages[0].content[0].text, /<project_memory_handbook_excerpt>/)
  assert.match(buildCuratorRequest({
    globalOverview: '', globalHandbook: '', projectOverview: '', projectHandbook: '',
    digest: '', rolloutPath: 'rollout_summaries/a.md',
  }).user, /rollout_summaries\/a\.md/)
})

test('a no-op curator result leaves both stores untouched', async (t) => {
  const env = await makeScopes(t)
  const beforeGlobal = await env.globalStore.read('MEMORY.md')
  const beforeProject = await env.projectStore.read('MEMORY.md')
  const result = await runCuratorUpdate({
    globalStore: env.globalStore,
    projectStore: env.projectStore,
    llm: textStream(curatorFields()),
    provider: 'p',
    model: 'm',
    sessionId: 'session-noop',
    turn: 1,
    digest: 'Routine turn.',
    signal: new AbortController().signal,
  })
  assert.equal(result.outcome, 'empty')
  assert.equal((await env.globalStore.read('MEMORY.md')).content, beforeGlobal.content)
  assert.equal((await env.projectStore.read('MEMORY.md')).content, beforeProject.content)
})

test('completed turns trigger one curator pass, persist both scopes, and never replay the same event', async (t) => {
  const env = await makeScopes(t)
  const cleanups = []
  const listeners = new Map()
  const ctx = {
    effect(effect) { const cleanup = effect(); if (typeof cleanup === 'function') cleanups.push(cleanup); return cleanup },
    on(name, listener) { listeners.set(name, listener); return () => {} },
  }
  let calls = 0
  const llm = {
    async *stream() {
      calls++
      yield { type: 'text-delta', index: 0, text: curatorFields({
        project_rollout_summary: '# Project record\n\n- Uses pnpm.',
        global_rollout_summary: '# Global record\n\n- Workspace convention: use pnpm.',
      }) }
      yield { type: 'finish', index: 0, reason: { kind: 'stop' } }
    },
  }
  const auto = attachAutoMemory({
    ctx,
    llm,
    vault: env.vault,
    maxOverviewChars: 8000,
    idleMinutes: 0,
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

  assert.equal(calls, 1)
  assert.equal(env.globalState.lastRun.outcome, 'updated')
  assert.equal(env.projectState.lastRun.outcome, 'updated')
  assert.equal(env.globalState.sessions['session-live'].lastTurnSeq, 5)
  assert.equal(env.globalState.projects['D:\\work\\app'].title, 'app')
  assert.equal(env.globalState.dirty, true)
  assert.equal(env.projectState.dirty, true)
  const projectPaths = (await env.projectStore.list()).map(file => file.path)
  assert.equal(projectPaths.filter(path => path.startsWith('rollout_summaries/')).length, 1)
  assert.match((await env.projectStore.read(projectPaths.find(path => path.startsWith('rollout_summaries/')))).content, /Uses pnpm/)
  const persisted = JSON.parse(await readFile(env.globalStatePath, 'utf8'))
  assert.equal(persisted.sessions['session-live'].lastTurnSeq, 5)
  for (const cleanup of cleanups) cleanup()
})

test('a failed turn is carried into the next curator pass instead of being skipped', async (t) => {
  const env = await makeScopes(t)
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
        yield { type: 'text-delta', index: 0, text: curatorFields() }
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
    vault: env.vault,
    maxOverviewChars: 8000,
    idleMinutes: 0,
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
  assert.equal(env.globalState.lastRun.outcome, 'error')
  assert.match(env.globalState.sessions['session-retry'].retryDigest, /FIRST TURN: remember the cache quirk/)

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
  assert.equal(env.globalState.sessions['session-retry'].retryDigest, undefined)
  assert.equal(env.globalState.lastRun.outcome, 'empty')
})

test('common secrets are redacted before curation input and again before memory writes', async (t) => {
  const env = await makeScopes(t)
  const apiKey = 'sk-abcdefghijklmnopqrstuvwxyz123456'
  const password = 'correct-horse-battery-staple'
  let prompt = ''
  const llm = streamOf(options => {
    prompt = options.messages[0].content[0].text
    return [
      { type: 'text-delta', index: 0, text: curatorFields({
        global_rollout_summary: `# Global record\n\nDo not store ${apiKey} or password=${password}.`,
        project_rollout_summary: `# Project record\n\npassword=${password}`,
      }) },
      { type: 'finish', index: 0, reason: { kind: 'stop' } },
    ]
  })
  const result = await runCuratorUpdate({
    globalStore: env.globalStore,
    projectStore: env.projectStore,
    llm,
    provider: 'p',
    model: 'm',
    sessionId: 'session-redact',
    turn: 1,
    digest: `User pasted ${apiKey} and password=${password}.`,
    signal: new AbortController().signal,
  })

  assert.equal(result.outcome, 'updated')
  assert.doesNotMatch(prompt, new RegExp(apiKey))
  assert.doesNotMatch(prompt, new RegExp(password))
  assert.match(prompt, /\[REDACTED\]/)
  assert.doesNotMatch((await env.globalStore.read(result.globalRolloutPath)).content, new RegExp(apiKey))
  assert.doesNotMatch((await env.globalStore.read(result.globalRolloutPath)).content, new RegExp(password))
  assert.doesNotMatch((await env.projectStore.read(result.projectRolloutPath)).content, new RegExp(apiKey))
  assert.doesNotMatch(await readFile(join(env.projectRoot, ...result.projectRolloutPath.split('/')), 'utf8'), new RegExp(password))
  assert.equal(redactSecrets('Authorization: Bearer abcdefghijklmnopqrstuvwxyz'), 'Authorization: Bearer [REDACTED]')
})

test('consolidation turns new session records into a handbook time slice and a overview update', async (t) => {
  const env = await makeScopes(t)
  const originalOverview = await env.projectStore.read('MEMORY.md')
  const record = await env.projectStore.create('rollout_summaries/r1.md', '# Record one\n\nUser solved a cache issue.\n')
  let captured
  let overviewBackup
  const llm = streamOf(options => {
    captured = options
    return [
      { type: 'text-delta', index: 0, text: JSON.stringify({
        overview: 'v1\n## Project\nCompact overview.',
        handbook: '# Cache fix\n\n- The cache is keyed by workspace.',
      }) },
      { type: 'finish', index: 0, reason: { kind: 'stop' } },
    ]
  })
  const result = await runConsolidation({
    store: env.projectStore,
    scopeKind: 'project',
    llm,
    provider: 'p',
    model: 'm',
    maxOverviewChars: 8000,
    signal: new AbortController().signal,
    onOverviewUpdated: backup => { overviewBackup = backup },
    now: new Date('2026-12-20T02:00:00Z'),
  })

  assert.equal(result.outcome, 'updated')
  assert.equal(result.overviewUpdated, true)
  assert.match(result.handbookShardPath, /^handbook\/\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-[a-f0-9]+\.md$/)
  assert.equal(result.consumedThrough, record.updatedAt)
  assert.equal(captured.purpose, 'alice-memory-idle')
  assert.match(captured.system, /memory consolidator/i)
  assert.equal(OVERVIEW_TARGET_CHARS, 1200)
  assert.match(captured.system, /about 1200 characters/)
  assert.match(captured.messages[0].content[0].text, /<new_session_records>/)
  assert.match(captured.messages[0].content[0].text, /Record one/)
  assert.equal(overviewBackup.content, originalOverview.content)
  assert.equal((await env.projectStore.read('MEMORY.md')).content, 'v1\n## Project\nCompact overview.\n')
  assert.match(await readFile(join(env.projectRoot, ...result.handbookShardPath.split('/')), 'utf8'), /Cache fix/)
  const listed = (await env.projectStore.list()).find(file => file.path === result.handbookShardPath)
  assert.equal(listed.kind, 'handbook')
  assert.ok((await env.projectStore.list()).some(file => file.path === 'rollout_summaries/r1.md'))
})

test('consolidation consumes only records newer than the watermark and skips the model when none are new', async (t) => {
  const env = await makeScopes(t)
  await env.projectStore.create('rollout_summaries/r1.md', '# Record one\n\nFirst lesson.\n')
  let calls = 0
  let prompt = ''
  const llm = streamOf(options => {
    calls++
    prompt = options.messages[0].content[0].text
    return [
      { type: 'text-delta', index: 0, text: JSON.stringify({ overview: null, handbook: '# Slice one\n\nFirst lesson.' }) },
      { type: 'finish', index: 0, reason: { kind: 'stop' } },
    ]
  })
  const first = await runConsolidation({
    store: env.projectStore,
    scopeKind: 'project',
    llm,
    provider: 'p',
    model: 'm',
    maxOverviewChars: 8000,
    signal: new AbortController().signal,
    purpose: 'alice-memory-manual',
  })
  assert.equal(first.outcome, 'updated')
  assert.equal(calls, 1)
  assert.match(first.handbookShardPath, /^handbook\//)

  const second = await runConsolidation({
    store: env.projectStore,
    scopeKind: 'project',
    llm,
    provider: 'p',
    model: 'm',
    maxOverviewChars: 8000,
    signal: new AbortController().signal,
    lastConsolidatedAt: first.consumedThrough,
  })
  assert.equal(second.outcome, 'empty')
  assert.equal(calls, 1)
  assert.equal(second.handbookShardPath, undefined)

  await new Promise(resolve => setTimeout(resolve, 5))
  const record = await env.projectStore.create('rollout_summaries/r2.md', '# Record two\n\nSecond lesson.\n')
  const third = await runConsolidation({
    store: env.projectStore,
    scopeKind: 'project',
    llm,
    provider: 'p',
    model: 'm',
    maxOverviewChars: 8000,
    signal: new AbortController().signal,
    lastConsolidatedAt: first.consumedThrough,
  })
  assert.equal(third.outcome, 'updated')
  assert.equal(calls, 2)
  assert.match(prompt, /Record two/)
  assert.doesNotMatch(prompt, /Record one/)
  assert.equal(third.consumedThrough, record.updatedAt)
})

test('manual consolidation runs immediately for one scope with auto updates disabled', async (t) => {
  const env = await makeScopes(t)
  await env.projectStore.create('rollout_summaries/r1.md', '# Record one\n\nManual consolidation input.\n')
  const cleanups = []
  const listeners = new Map()
  const ctx = {
    effect(effect) { const cleanup = effect(); if (typeof cleanup === 'function') cleanups.push(cleanup); return cleanup },
    on(name, listener) { listeners.set(name, listener); return () => {} },
  }
  let calls = 0
  let captured
  const llm = streamOf(options => {
    calls++
    captured = options
    return [
      { type: 'text-delta', index: 0, text: JSON.stringify({ overview: null, handbook: '# Manual slice\n\nManual lesson.' }) },
      { type: 'finish', index: 0, reason: { kind: 'stop' } },
    ]
  })
  const auto = attachAutoMemory({
    ctx,
    llm,
    vault: env.vault,
    maxOverviewChars: 8000,
    idleMinutes: 60,
    enabled: false,
  })
  env.projectState.dirty = true
  env.globalState.dirty = true
  const emit = listeners.get('session/event')
  emit(
    { id: 'session-ui', header: { origin: undefined } },
    { type: 'request/header', data: { header: { config: { provider: 'deepseek-official', model: 'deepseek-flash' } } } },
  )
  assert.deepEqual(env.globalState.lastRoute, { provider: 'deepseek-official', model: 'deepseek-flash' })
  await auto.flush()
  const persisted = JSON.parse(await readFile(env.globalStatePath, 'utf8'))
  assert.deepEqual(persisted.lastRoute, { provider: 'deepseek-official', model: 'deepseek-flash' })

  const result = await auto.consolidate(env.projectScope)

  assert.equal(calls, 1)
  assert.equal(captured.provider, 'deepseek-official')
  assert.equal(captured.model, 'deepseek-flash')
  assert.equal(captured.purpose, 'alice-memory-manual')
  assert.equal(result.outcome, 'updated')
  assert.equal(result.overviewUpdated, undefined)
  assert.match(result.handbookShardPath, /^handbook\//)
  assert.equal(env.projectState.dirty, false)
  assert.equal(env.globalState.dirty, true)
  assert.equal(env.projectState.lastRun.kind, 'manual')
  assert.equal(env.projectState.lastRun.outcome, 'updated')
  assert.equal(env.projectState.lastConsolidatedAt, result.consumedThrough)
  const saved = JSON.parse(await readFile(env.projectStatePath, 'utf8'))
  assert.equal(saved.dirty, false)
  assert.equal(saved.lastConsolidatedAt, result.consumedThrough)
  for (const cleanup of cleanups) cleanup()
})

test('manual consolidation needs a model route and rejects a duplicate request for the same scope', async (t) => {
  const env = await makeScopes(t)
  await env.projectStore.create('rollout_summaries/r1.md', '# Record one\n\nManual consolidation input.\n')
  const cleanups = []
  const ctx = {
    effect(effect) { const cleanup = effect(); if (typeof cleanup === 'function') cleanups.push(cleanup); return cleanup },
    on() { return () => {} },
  }
  let startedResolve
  const started = new Promise(resolve => { startedResolve = resolve })
  let release
  const gate = new Promise(resolve => { release = resolve })
  const llm = {
    async *stream() {
      startedResolve()
      await gate
      yield { type: 'text-delta', index: 0, text: JSON.stringify({ overview: null, handbook: '# Manual slice' }) }
      yield { type: 'finish', index: 0, reason: { kind: 'stop' } }
    },
  }
  const auto = attachAutoMemory({ ctx, llm, vault: env.vault, maxOverviewChars: 8000, idleMinutes: 0, enabled: false })

  await assert.rejects(auto.consolidate(env.projectScope), error => error.code === 'NO_ROUTE')
  env.globalState.lastRoute = { provider: 'p', model: 'm' }
  env.projectState.dirty = true
  const first = auto.consolidate(env.projectScope)
  await started
  await assert.rejects(auto.consolidate(env.projectScope), error => error.code === 'CONSOLIDATION_IN_PROGRESS')
  let flushed = false
  const flush = auto.flush().then(() => { flushed = true })
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(flushed, false)
  release()
  assert.equal((await first).outcome, 'updated')
  await flush
  assert.equal(flushed, true)
  assert.equal(env.projectState.dirty, false)
  const second = await auto.consolidate(env.projectScope)
  assert.equal(second.outcome, 'empty')
  for (const cleanup of cleanups) cleanup()
})

test('a overview conflict leaves the scope dirty and does not advance the consolidation watermark', async (t) => {
  const env = await makeScopes(t)
  await env.projectStore.create('rollout_summaries/r1.md', '# Record one\n\nConflict input.\n')
  const cleanups = []
  const ctx = {
    effect(effect) { const cleanup = effect(); if (typeof cleanup === 'function') cleanups.push(cleanup); return cleanup },
    on() { return () => {} },
  }
  const llm = {
    async *stream() {
      const current = await env.projectStore.read('MEMORY.md')
      await env.projectStore.update('MEMORY.md', 'v1\n## Project\nUser edit while Alice was consolidating.\n', current.revision)
      yield { type: 'text-delta', index: 0, text: JSON.stringify({ overview: 'v1\n## Project\nAlice overview update.', handbook: null }) }
      yield { type: 'finish', index: 0, reason: { kind: 'stop' } }
    },
  }
  const auto = attachAutoMemory({ ctx, llm, vault: env.vault, maxOverviewChars: 8000, idleMinutes: 0, enabled: false })
  env.globalState.lastRoute = { provider: 'p', model: 'm' }
  env.projectState.dirty = true

  const result = await auto.consolidate(env.projectScope)

  assert.equal(result.outcome, 'error')
  assert.match(result.warning, /overview changed/)
  assert.equal(env.projectState.dirty, true)
  assert.equal(env.projectState.lastConsolidatedAt, null)
  assert.equal((await env.projectStore.read('MEMORY.md')).content, 'v1\n## Project\nUser edit while Alice was consolidating.\n')
  for (const cleanup of cleanups) cleanup()
})

test('rollout retention keeps the newest files and deletes only the overflow', async (t) => {
  const env = await makeScopes(t)
  assert.equal(ROLLOUT_RETENTION_LIMIT, 1000)
  for (let index = 1; index <= 5; index++) {
    await env.projectStore.create(`rollout_summaries/2026-12-19T10-00-0${index}-auto.md`, `# ${index}\n\nDetail ${index}.\n`)
  }
  await env.projectStore.create('skills/login/SKILL.md', '# Login\n\nKeep this skill.\n')

  assert.equal(await pruneRolloutSummaries(env.projectStore, 3), 2)
  const paths = (await env.projectStore.list()).map(file => file.path)
  assert.deepEqual(paths.filter(path => path.startsWith('rollout_summaries/')).sort(), [
    'rollout_summaries/2026-12-19T10-00-03-auto.md',
    'rollout_summaries/2026-12-19T10-00-04-auto.md',
    'rollout_summaries/2026-12-19T10-00-05-auto.md',
  ])
  assert.ok(paths.includes('skills/login/SKILL.md'))
  assert.equal(await pruneRolloutSummaries(env.projectStore, 3), 0)
})

test('keyword search ranks handbook slices newest first and merges global with project by time', async (t) => {
  const env = await makeScopes(t)
  const oldPath = join(env.projectRoot, 'handbook', 'old.md')
  const newPath = join(env.projectRoot, 'handbook', 'new.md')
  await env.projectStore.create('handbook/old.md', '# Old\n\nneedle appears in an older slice.\n')
  await utimes(oldPath, new Date('2026-12-18T00:00:00Z'), new Date('2026-12-18T00:00:00Z'))
  await env.projectStore.create('handbook/new.md', '# New\n\nneedle appears in a newer slice.\n')
  await utimes(newPath, new Date('2026-12-19T00:00:00Z'), new Date('2026-12-19T00:00:00Z'))
  await env.globalStore.create('rollout_summaries/global.md', '# Global\n\nneedle across projects.\n')
  await utimes(join(env.globalRoot, 'rollout_summaries', 'global.md'), new Date('2026-12-20T00:00:00Z'), new Date('2026-12-20T00:00:00Z'))

  const projectResult = await env.projectStore.search('needle')
  assert.equal(projectResult.matches[0].path, 'handbook/new.md')
  assert.equal(projectResult.matches[0].updatedAt, new Date('2026-12-19T00:00:00Z').toISOString())
  assert.equal(projectResult.matches[1].path, 'handbook/old.md')

  const globalResult = await env.globalStore.search('needle')
  const merged = mergeSearchResults(globalResult, projectResult, 2)
  assert.deepEqual(merged.matches.map(match => `${match.scope}:${match.path}`), [
    'global:rollout_summaries/global.md',
    'project:handbook/new.md',
  ])
  assert.equal(merged.truncated, true)
})

test('the system prompt receives the full text of the one global MEMORY_INSTRUCT.md', async (t) => {
  const env = await makeScopes(t)
  await ensureMemoryInstructions(env.globalRoot)

  assert.equal(
    renderMemoryInstructions(env.globalRoot),
    (await env.globalStore.read('MEMORY_INSTRUCT.md')).content.trim(),
  )
  assert.match(renderMemoryInstructions(env.globalRoot), /Alice Memory is an optional, local, editable long-term memory system/)
  await assert.rejects(env.projectStore.read('MEMORY_INSTRUCT.md'), error => error.code === 'NOT_FOUND')
})
