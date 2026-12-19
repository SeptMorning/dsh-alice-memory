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
  IDLE_MINUTES_DEFAULT,
  isOffPeakPricingTime,
  parseIdleUpdate,
  parseMemoryUpdate,
  pruneRolloutSummaries,
  redactSecrets,
  ROLLOUT_RETENTION_LIMIT,
  runCuratorUpdate,
  runConsolidation,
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

function fiveFields(overrides = {}) {
  return JSON.stringify({
    global_summary: null,
    global_handbook_entry: null,
    project_summary: null,
    project_handbook_entry: null,
    rollout_summary: null,
    ...overrides,
  })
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
      { type: 'text-delta', index: 0, text: JSON.stringify({ summary: null, handbook: null }) },
      { type: 'finish', index: 0, reason: { kind: 'stop' } },
    ]
  })
  const auto = attachAutoMemory({
    ctx,
    llm,
    vault: env.vault,
    maxSummaryChars: 8000,
    idleMinutes: 60,
    idleOffPeakOnly: false,
    enabled: true,
  })
  ticks[0]()
  await auto.flush()
  assert.equal(calls, 1)
  assert.equal(env.globalState.dirty, false)
  assert.equal(env.globalState.lastRun.kind, 'idle')
})

test('curator JSON accepts the five scoped fields and rejects an overlong summary', () => {
  const parsed = parseMemoryUpdate(
    '```json\n' + fiveFields({
      global_summary: 'v1\n## User Profile\nLikes small diffs.',
      project_summary: 'v1\n## Project\nUses pnpm.',
      project_handbook_entry: '# Task Group: Login\napplies_to: cwd=D:\\work\\app',
      rollout_summary: '# Fix login',
    }) + '\n```',
    100,
  )
  assert.equal(parsed.globalSummary, 'v1\n## User Profile\nLikes small diffs.')
  assert.equal(parsed.projectSummary, 'v1\n## Project\nUses pnpm.')
  assert.equal(parsed.projectHandbookEntry, '# Task Group: Login\napplies_to: cwd=D:\\work\\app')
  assert.equal(parsed.rolloutSummary, '# Fix login')
  assert.throws(
    () => parseMemoryUpdate(fiveFields({ global_summary: 'x'.repeat(101) }), 100),
    /exceeds/,
  )
  assert.throws(() => parseMemoryUpdate('not json', 100), /no JSON object/)
  assert.equal(parseIdleUpdate('{"summary":null,"handbook":null}', 100).summary, null)
  assert.throws(() => parseIdleUpdate(`{"handbook":"${'x'.repeat(101)}"}`, 100, 100), /handbook exceeds/)
})

test('a curator pass updates both global and project memory and explains their scopes', async (t) => {
  const env = await makeScopes(t)
  const beforeGlobal = await env.globalStore.read('memory_summary.md')
  let captured
  let backups = {}
  const replacement = {
    global_summary: 'v1\n## User Profile\nPrefers small, reviewable changes.\n',
    global_handbook_entry: '# Task Group: Global\nscope: Cross-project\napplies_to: workflow=all\n## Reusable knowledge\n- Keep reviews small.',
    project_summary: 'v1\n## Project\nThis repo uses pnpm.\n',
    project_handbook_entry: '# Task Group: Login\nscope: Authentication work\napplies_to: cwd=D:\\work\\app\n## Reusable knowledge\n- The login race is in login.ts.',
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
    globalStore: env.globalStore,
    projectStore: env.projectStore,
    llm,
    provider: 'deepseek-official',
    model: 'deepseek-flash',
    sessionId: 'session-abc123',
    turn: 2,
    digest: 'Workspace: D:\\work\\app\nUser solved a login race.',
    maxSummaryChars: 8000,
    signal: new AbortController().signal,
    onSummaryUpdated: (scope, backup) => { backups[scope] = backup },
    now: new Date('2026-12-18T14:00:00Z'),
  })

  assert.equal(result.outcome, 'updated')
  assert.equal(result.globalSummaryUpdated, true)
  assert.equal(result.projectSummaryUpdated, true)
  assert.equal(result.globalHandbookUpdated, true)
  assert.equal(result.projectHandbookUpdated, true)
  assert.match(result.rolloutSummaryPath, /^rollout_summaries\/.+-auto-[a-z0-9]+-t2-[a-f0-9]+\.md$/)
  assert.equal((await env.globalStore.read('memory_summary.md')).content, replacement.global_summary)
  assert.equal((await env.projectStore.read('memory_summary.md')).content, replacement.project_summary)
  assert.match((await env.globalStore.read('MEMORY.md')).content, /Review\(s\) are small|Keep reviews small/)
  assert.match((await env.projectStore.read('MEMORY.md')).content, /## Reusable knowledge/)
  assert.match(await readFile(join(env.projectRoot, ...result.rolloutSummaryPath.split('/')), 'utf8'), /Fix login race/)
  assert.equal(backups.global.content, beforeGlobal.content)
  assert.equal(backups.global.replacedRevision, (await env.globalStore.read('memory_summary.md')).revision)
  assert.equal(backups.project.content, 'v1\n## User Profile\n\n## User preferences\n\n## General Tips\n\n## What\'s in Memory\n')
  assert.equal(captured.provider, 'deepseek-official')
  assert.equal(captured.model, 'deepseek-flash')
  assert.match(captured.system, /memory curator/i)
  assert.match(captured.system, /AGENTS\.md/)
  assert.match(captured.messages[0].content[0].text, /<global_memory_summary>/)
  assert.match(captured.messages[0].content[0].text, /<project_memory_handbook_excerpt>/)
  assert.match(buildCuratorRequest({
    globalSummary: '', globalHandbook: '', projectSummary: '', projectHandbook: '',
    digest: '', maxSummaryChars: 8000, rolloutPath: 'rollout_summaries/a.md',
  }).user, /rollout_summaries\/a\.md/)
})

test('a concurrent user summary edit is preserved instead of overwritten', async (t) => {
  const env = await makeScopes(t)
  const original = await env.globalStore.read('memory_summary.md')
  const userEdit = 'v1\n## User Profile\nEdited in the panel during the curator call.\n'
  const base = streamOf(() => [
    { type: 'text-delta', index: 0, text: fiveFields({ global_summary: 'v1\n## User Profile\nCurator draft.' }) },
    { type: 'finish', index: 0, reason: { kind: 'stop' } },
  ])
  const llm = {
    async *stream(options) {
      await env.globalStore.update('memory_summary.md', userEdit, original.revision)
      yield* base.stream(options)
    },
  }

  const result = await runCuratorUpdate({
    globalStore: env.globalStore,
    projectStore: env.projectStore,
    llm,
    provider: 'p',
    model: 'm',
    sessionId: 'session-race',
    turn: 1,
    digest: 'User made a change.',
    maxSummaryChars: 8000,
    signal: new AbortController().signal,
  })
  assert.equal(result.globalSummaryUpdated, undefined)
  assert.match(result.warning, /global summary changed while Alice was curating/)
  assert.equal(result.outcome, 'error')
  assert.equal((await env.globalStore.read('memory_summary.md')).content, userEdit)
})

test('a no-op curator result leaves both stores untouched', async (t) => {
  const env = await makeScopes(t)
  const beforeGlobal = await env.globalStore.read('memory_summary.md')
  const beforeProject = await env.projectStore.read('MEMORY.md')
  const result = await runCuratorUpdate({
    globalStore: env.globalStore,
    projectStore: env.projectStore,
    llm: textStream(fiveFields()),
    provider: 'p',
    model: 'm',
    sessionId: 'session-noop',
    turn: 1,
    digest: 'Routine turn.',
    maxSummaryChars: 8000,
    signal: new AbortController().signal,
  })
  assert.equal(result.outcome, 'empty')
  assert.equal((await env.globalStore.read('memory_summary.md')).content, beforeGlobal.content)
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
      yield { type: 'text-delta', index: 0, text: fiveFields({
        global_summary: 'v1\n## User Profile\nRemember Alice uses local memory.',
        project_summary: 'v1\n## Project\nUses pnpm.',
      }) }
      yield { type: 'finish', index: 0, reason: { kind: 'stop' } }
    },
  }
  const auto = attachAutoMemory({
    ctx,
    llm,
    vault: env.vault,
    maxSummaryChars: 8000,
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
  assert.equal((await env.globalStore.read('memory_summary.md')).content, 'v1\n## User Profile\nRemember Alice uses local memory.\n')
  assert.equal((await env.projectStore.read('memory_summary.md')).content, 'v1\n## Project\nUses pnpm.\n')
  assert.equal(env.globalState.projects['D:\\work\\app'].title, 'app')
  assert.equal(env.globalState.dirty, true)
  assert.equal(env.projectState.dirty, true)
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
        yield { type: 'text-delta', index: 0, text: fiveFields() }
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
    maxSummaryChars: 8000,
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
      { type: 'text-delta', index: 0, text: fiveFields({
        global_summary: `v1\n## User Profile\nDo not store ${apiKey} or password=${password}.\n`,
        project_handbook_entry: `# Task Group: Redaction\nscope: test\napplies_to: cwd=D:\\work\n## User preferences\n- Never keep token=${apiKey}.`,
        rollout_summary: `# Redaction check\n\npassword=${password}`,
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
    maxSummaryChars: 8000,
    signal: new AbortController().signal,
  })

  assert.equal(result.outcome, 'updated')
  assert.doesNotMatch(prompt, new RegExp(apiKey))
  assert.doesNotMatch(prompt, new RegExp(password))
  assert.match(prompt, /\[REDACTED\]/)
  assert.doesNotMatch((await env.globalStore.read('memory_summary.md')).content, new RegExp(apiKey))
  assert.doesNotMatch((await env.globalStore.read('memory_summary.md')).content, new RegExp(password))
  assert.doesNotMatch((await env.projectStore.read('MEMORY.md')).content, new RegExp(apiKey))
  assert.doesNotMatch(await readFile(join(env.projectRoot, ...result.rolloutSummaryPath.split('/')), 'utf8'), new RegExp(password))
  assert.equal(redactSecrets('Authorization: Bearer abcdefghijklmnopqrstuvwxyz'), 'Authorization: Bearer [REDACTED]')
})

test('idle consolidation can compact the existing summary and handbook with backups', async (t) => {
  const env = await makeScopes(t)
  const originalSummary = await env.projectStore.read('memory_summary.md')
  const originalHandbook = await env.projectStore.read('MEMORY.md')
  let captured
  let summaryBackup
  let handbookBackup
  const llm = streamOf(options => {
    captured = options
    return [
      { type: 'text-delta', index: 0, text: JSON.stringify({
        summary: 'v1\n## Project\nCompact overview.',
        handbook: '# Task Group: Login\nscope: Auth\napplies_to: cwd=D:\\work\\app\n## Reusable knowledge\n- One merged fact.',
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
    maxSummaryChars: 8000,
    signal: new AbortController().signal,
    onSummaryUpdated: backup => { summaryBackup = backup },
    onHandbookUpdated: backup => { handbookBackup = backup },
  })

  assert.equal(result.outcome, 'updated')
  assert.equal(result.summaryUpdated, true)
  assert.equal(result.handbookUpdated, true)
  assert.equal(captured.purpose, 'alice-memory-idle')
  assert.match(captured.system, /memory consolidator/i)
  assert.equal(summaryBackup.content, originalSummary.content)
  assert.equal(handbookBackup.content, originalHandbook.content)
  assert.equal(handbookBackup.replacedRevision, (await env.projectStore.read('MEMORY.md')).revision)
  assert.match((await env.projectStore.read('memory_summary.md')).content, /Compact overview/)
  assert.match((await env.projectStore.read('MEMORY.md')).content, /One merged fact/)
})

test('manual consolidation runs immediately for one scope with auto updates disabled', async (t) => {
  const env = await makeScopes(t)
  const cleanups = []
  const listeners = new Map()
  const ctx = {
    effect(effect) { const cleanup = effect(); if (typeof cleanup === 'function') cleanups.push(cleanup); return cleanup },
    on(name, listener) { listeners.set(name, listener); return () => {} },
  }
  let calls = 0
  let captured
  let summaryBackup
  const llm = streamOf(options => {
    calls++
    captured = options
    return [
      { type: 'text-delta', index: 0, text: JSON.stringify({
        summary: 'v1\n## Project\nTidied overview.',
        handbook: '# Task Group: Login\nscope: Auth\napplies_to: cwd=D:\\work\\app\n## Reusable knowledge\n- Tidied fact.',
      }) },
      { type: 'finish', index: 0, reason: { kind: 'stop' } },
    ]
  })
  const auto = attachAutoMemory({
    ctx,
    llm,
    vault: env.vault,
    maxSummaryChars: 8000,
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

  const summaryBefore = await env.projectStore.read('memory_summary.md')
  const result = await auto.consolidate(env.projectScope)

  assert.equal(calls, 1)
  assert.equal(captured.provider, 'deepseek-official')
  assert.equal(captured.model, 'deepseek-flash')
  assert.equal(captured.purpose, 'alice-memory-manual')
  assert.equal(result.outcome, 'updated')
  assert.equal(result.summaryUpdated, true)
  assert.equal(result.handbookUpdated, true)
  assert.equal(env.projectState.dirty, false)
  assert.equal(env.globalState.dirty, true)
  assert.equal(env.projectState.lastRun.kind, 'manual')
  assert.equal(env.projectState.lastRun.outcome, 'updated')
  assert.match((await env.projectStore.read('memory_summary.md')).content, /Tidied overview/)
  summaryBackup = env.projectState.summaryBackup
  assert.equal(summaryBackup.content, summaryBefore.content)
  assert.equal(summaryBackup.replacedRevision, (await env.projectStore.read('memory_summary.md')).revision)
  const saved = JSON.parse(await readFile(env.projectStatePath, 'utf8'))
  assert.equal(saved.dirty, false)
  assert.equal(saved.summaryBackup.replacedRevision, summaryBackup.replacedRevision)
  for (const cleanup of cleanups) cleanup()
})

test('manual consolidation needs a model route and rejects a duplicate request for the same scope', async (t) => {
  const env = await makeScopes(t)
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
      yield { type: 'text-delta', index: 0, text: JSON.stringify({ summary: 'v1\n## Project\nCompacted.', handbook: null }) }
      yield { type: 'finish', index: 0, reason: { kind: 'stop' } }
    },
  }
  const auto = attachAutoMemory({ ctx, llm, vault: env.vault, maxSummaryChars: 8000, idleMinutes: 0, enabled: false })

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

test('a completed consolidation keeps recent rollout summaries instead of clearing them', async (t) => {
  const env = await makeScopes(t)
  await env.projectStore.create('rollout_summaries/old-a.md', '# A\n\nA detail.\n')
  await env.projectStore.create('rollout_summaries/old-b.md', '# B\n\nB detail.\n')
  const summaryBefore = await env.projectStore.read('memory_summary.md')
  const noChange = textStream(JSON.stringify({ summary: null, handbook: null }))
  const result = await runConsolidation({
    store: env.projectStore,
    scopeKind: 'project',
    llm: noChange,
    provider: 'p',
    model: 'm',
    maxSummaryChars: 8000,
    signal: new AbortController().signal,
  })

  assert.equal(result.outcome, 'empty')
  assert.equal(result.rolloutSummariesPruned, undefined)
  const paths = (await env.projectStore.list()).map(file => file.path)
  assert.ok(paths.includes('rollout_summaries/old-a.md'))
  assert.ok(paths.includes('rollout_summaries/old-b.md'))
  assert.equal((await env.projectStore.read('memory_summary.md')).revision, summaryBefore.revision)
})

test('a curator summary that only reorders existing lines is not written again', async (t) => {
  const env = await makeScopes(t)
  const seed = await env.projectStore.read('memory_summary.md')
  const summary = 'v1\n## Notes\n- First fact.\n- Second fact.\n'
  await env.projectStore.update('memory_summary.md', summary, seed.revision)
  const before = await env.projectStore.read('memory_summary.md')
  const llm = textStream(JSON.stringify({
    global_summary: null,
    global_handbook_entry: null,
    project_summary: 'v1\n## Notes\n- Second fact.\n- First fact.\n',
    project_handbook_entry: null,
    rollout_summary: null,
  }))
  const result = await runCuratorUpdate({
    globalStore: env.globalStore,
    projectStore: env.projectStore,
    llm,
    provider: 'p',
    model: 'm',
    sessionId: 'session-reorder',
    turn: 1,
    digest: 'Routine turn that taught nothing new.',
    maxSummaryChars: 8000,
    signal: new AbortController().signal,
  })

  assert.equal(result.outcome, 'empty')
  assert.equal(result.projectSummaryUpdated, undefined)
  assert.equal((await env.projectStore.read('memory_summary.md')).content, before.content)
})
