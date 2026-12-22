import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { basename, dirname } from 'node:path'
import { MemoryStoreError } from './memory-store.js'
import { resolveProjectRoot } from './project-root.js'

export const AUTO_STATE_FILE = '.alice-memory-state.json'

const DIGEST_LIMIT = 18000
const HANDBOOK_EXCERPT_LIMIT = 8000
const HANDBOOK_LIMIT = 48000
const ERROR_MESSAGE_LIMIT = 400
const IDLE_CHECK_INTERVAL_MS = 60_000
export const IDLE_MINUTES_DEFAULT = 60
export const ROLLOUT_RETENTION_LIMIT = 1000
export const OVERVIEW_TARGET_CHARS = 1200
const BEIJING_OFFSET_MS = 8 * 60 * 60 * 1000

/**
 * 梁文谷（DeepSeek 谷价）时间：北京时间工作日 09:00–12:00 与 14:00–18:00 为峰时，
 * 其余时间和周末为谷时。插件不读第三方客户端状态，因此这里只使用官方时段规则。
 */
export function isOffPeakPricingTime(value = Date.now()) {
  const timestamp = value instanceof Date ? value.getTime() : Number(value)
  const beijing = new Date(timestamp + BEIJING_OFFSET_MS)
  const day = beijing.getUTCDay()
  if (day === 0 || day === 6) return true
  const minutes = beijing.getUTCHours() * 60 + beijing.getUTCMinutes()
  const inPeakWindow = (minutes >= 9 * 60 && minutes < 12 * 60)
    || (minutes >= 14 * 60 && minutes < 18 * 60)
  return !inPeakWindow
}

const SECRET_PATTERNS = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g, '[REDACTED PRIVATE KEY]'],
  [/\b(?:sk|rk|pk)-(?:proj-)?[A-Za-z0-9_-]{16,}\b/g, '[REDACTED]'],
  [/\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b/g, '[REDACTED]'],
  [/\bgithub_pat_[A-Za-z0-9_]{20,}\b/g, '[REDACTED]'],
  [/\bAKIA[0-9A-Z]{16}\b/g, '[REDACTED]'],
  [/\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g, '[REDACTED]'],
  [/\b(Bearer)\s+[A-Za-z0-9._~+\/=-]{16,}/gi, '$1 [REDACTED]'],
  [/\b((?:[A-Za-z][A-Za-z0-9_-]*)?(?:token|secret|password|passwd)|api[_-]?key)\b(\s*[:=]\s*)["']?[^\s"',;]{6,}/gi, '$1$2[REDACTED]'],
]

/** Redact common credential shapes before a transcript is sent to the curator or written to memory. */
export function redactSecrets(text) {
  let result = String(text)
  for (const [pattern, replacement] of SECRET_PATTERNS) {
    result = result.replace(pattern, replacement)
  }
  return result
}

export function defaultAutoState() {
  return {
    version: 1,
    sessions: {},
    projects: {},
    lastRun: null,
    lastRoute: null,
    overviewBackup: null,
    lastIdleAt: null,
    lastConsolidatedAt: null,
    dirty: false,
  }
}

export async function loadAutoState(filePath) {
  let raw
  try {
    raw = await readFile(filePath, 'utf8')
  } catch (error) {
    if (error.code === 'ENOENT') return defaultAutoState()
    throw error
  }
  const state = JSON.parse(raw)
  if (state === null || typeof state !== 'object' || state.version !== 1
    || state.sessions === null || typeof state.sessions !== 'object') {
    throw new Error(`Unsupported automatic memory state in ${filePath}`)
  }
  if (state.lastRun === undefined) state.lastRun = null
  if (state.overviewBackup === undefined) state.overviewBackup = state.summaryBackup ?? null
  delete state.summaryBackup
  delete state.handbookBackup
  if (state.projects === undefined || state.projects === null) state.projects = {}
  if (state.lastRoute === undefined) state.lastRoute = null
  if (state.lastIdleAt === undefined) state.lastIdleAt = null
  if (state.lastConsolidatedAt === undefined) state.lastConsolidatedAt = null
  if (state.dirty === undefined) state.dirty = false
  return state
}

function latestSessionActivity(state) {
  let latest = 0
  for (const session of Object.values(state.sessions)) {
    if (Number.isFinite(session?.updatedAt)) latest = Math.max(latest, session.updatedAt)
  }
  return latest
}

export async function saveAutoState(filePath, state) {
  await mkdir(dirname(filePath), { recursive: true })
  const temporary = `${filePath}.${process.pid}.${randomUUID()}.tmp`
  try {
    await writeFile(temporary, `${JSON.stringify(state, null, 2)}\n`, 'utf8')
    await rename(temporary, filePath)
  } catch (error) {
    await rm(temporary, { force: true })
    throw error
  }
}

function clip(value, limit) {
  return value.length <= limit ? value : `${value.slice(0, limit)}…[truncated]`
}

function textOf(content) {
  if (typeof content === 'string') return content
  if (!Array.isArray(content)) return ''
  return content
    .filter(block => block !== null && typeof block === 'object' && block.type === 'text' && typeof block.text === 'string')
    .map(block => block.text)
    .join('\n')
}

function findTurnStart(events, endSeq) {
  for (let index = events.length - 1; index >= 0; index--) {
    const event = events[index]
    if (event.seq > endSeq) continue
    if (event.type === 'turn/start') return event.seq
    if (event.type === 'turn/end' && event.seq < endSeq) break
  }
  return 0
}

/** Turn one newly completed turn into a bounded, model-readable transcript digest. */
export function buildTurnDigest({ events, cwd, turn }) {
  let lastRequestConfig
  let finalAssistantText = ''
  const userTexts = []
  const toolLines = []

  for (const event of events) {
    if (event.type === 'request/header') {
      const config = event.data?.header?.config
      if (config !== undefined) lastRequestConfig = config
      continue
    }
    if (event.type === 'user/message') {
      if (event.data?.source?.kind !== 'user') continue
      const text = textOf(event.data.content).trim()
      if (text !== '') userTexts.push(clip(text, 4000))
      continue
    }
    if (event.type === 'assistant/message') {
      const text = textOf(event.data?.message?.content).trim()
      if (text !== '') finalAssistantText = clip(text, 5000)
      continue
    }
    if (event.type === 'tool/call') {
      const name = String(event.data?.name ?? 'tool')
      const args = String(event.data?.arguments ?? '').replace(/\s+/g, ' ').trim()
      toolLines.push(`- ${name}: ${clip(args, 280)}`)
    }
  }

  const activity = toolLines.slice(-40)
  const text = [
    `Workspace: ${cwd ?? '(not recorded)'}`,
    `Turn: ${turn}`,
    '',
    'User message(s) in this turn:',
    userTexts.length === 0 ? '(none)' : userTexts.join('\n\n---\n\n'),
    '',
    "Assistant's final message:",
    finalAssistantText === '' ? '(none)' : finalAssistantText,
    '',
    'Tool calls in this turn:',
    activity.length === 0 ? '(none)' : activity.join('\n'),
  ].join('\n')

  return {
    text: text.length <= DIGEST_LIMIT ? text : `${text.slice(0, DIGEST_LIMIT)}\n…[turn digest truncated]`,
    hasContent: userTexts.length > 0 || finalAssistantText !== '',
    requestConfig: lastRequestConfig,
  }
}

function readJsonObject(rawText, label) {
  let text = String(rawText ?? '').trim()
  if (text.startsWith('```')) {
    text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim()
  }
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start < 0 || end <= start) {
    throw new Error(`${label} response contains no JSON object`)
  }
  let value
  try {
    value = JSON.parse(text.slice(start, end + 1))
  } catch (error) {
    throw new Error(`${label} response is not valid JSON: ${error.message}`)
  }
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${label} response must be a JSON object`)
  }
  return value
}

function readOptionalText(value, key, label) {
  const item = value[key]
  if (item === undefined || item === null) return null
  if (typeof item !== 'string') throw new Error(`${label} field "${key}" must be a string or null`)
  const trimmed = item.trim()
  return trimmed === '' ? null : trimmed
}

export function parseMemoryUpdate(rawText) {
  const value = readJsonObject(rawText, 'memory curator')
  const update = {
    globalRolloutSummary: readOptionalText(value, 'global_rollout_summary', 'memory curator'),
    projectRolloutSummary: readOptionalText(value, 'project_rollout_summary', 'memory curator'),
  }
  for (const key of ['globalRolloutSummary', 'projectRolloutSummary']) {
    if (update[key] !== null && update[key].length > 60000) {
      throw new Error('memory curator rollout summary is too large')
    }
  }
  return update
}

export function parseIdleUpdate(rawText, maxOverviewChars, maxHandbookChars = HANDBOOK_LIMIT) {
  const value = readJsonObject(rawText, 'idle consolidator')
  const update = {
    overview: readOptionalText(value, 'overview', 'idle consolidator'),
    handbook: readOptionalText(value, 'handbook', 'idle consolidator'),
  }
  if (update.overview !== null && update.overview.length > maxOverviewChars) {
    throw new Error(`idle consolidator overview exceeds the ${maxOverviewChars}-character limit`)
  }
  if (update.handbook !== null && update.handbook.length > maxHandbookChars) {
    throw new Error(`idle consolidator handbook exceeds the ${maxHandbookChars}-character limit`)
  }
  return update
}

function curatorSystemPrompt() {
  return [
    'You are Alice, the session-memory recorder for a coding agent. After a completed turn, write concise session records that a later consolidation pass turns into durable, reusable long-term memory.',
    '',
    'Record anything that would help a future session: user preferences and profile facts, working conventions, decisions and their reasons, constraints, verified commands, paths, pitfalls, fixes, and reusable procedures. Prefer concrete, evidence-based notes with the relevant file, command, error, or reason. Small incremental facts and confirmed decisions are worth a brief record too.',
    '',
    'Do not require every memory to be permanent or dramatic. A useful clarification, confirmed detail, or refined constraint can be recorded. Skip transient progress, guesses presented as fact, raw tool output, and secrets. Check the supplied overview and handbook excerpts: do not repeat an item that is already fully covered, but do record new details, corrections, or a new angle. If there is genuinely nothing useful for a field, return null for that field; otherwise prefer a concise record.',
    '',
    'You write session records, not the long-term handbook and not MEMORY.md. Both are produced later by consolidation from these session records.',
    '',
    'Both scopes use the same structure and the same rules; the only difference is scope. Use the global store for knowledge useful across projects and the project store for knowledge tied to this workspace. Write both fields when both apply; do not force knowledge into only one scope.',
    '',
    'AGENTS.md and other instruction files are owned by the user and live outside both memory stores. Never write them, and do not copy standing rules already present in AGENTS.md into memory; memory should add what the assistant learned from the work, not repeat instructions.',
    '',
    'Return only a JSON object with exactly these two keys:',
    '- "global_rollout_summary": string or null. If this turn contains useful cross-project knowledge for the GLOBAL memory archive, return Markdown starting with "# <title>" that records it without secrets. Otherwise null.',
    '- "project_rollout_summary": string or null. If a concise detailed record of this turn would help future retrieval for this PROJECT (decisions, files, errors, fixes) without secrets, return Markdown starting with "# <title>". Otherwise null.',
    '',
    'If nothing useful was learned, return both fields as null. Do not use code fences or add prose outside the JSON object.',
  ].join('\n')
}

async function recentHandbookExcerpt(store) {
  const slices = (await store.list())
    .filter(file => file.kind === 'handbook')
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt) || left.path.localeCompare(right.path))
  const blocks = []
  let remaining = HANDBOOK_EXCERPT_LIMIT
  for (const slice of slices) {
    if (remaining <= 0) break
    const content = (await store.read(slice.path)).content.trim()
    const block = `<handbook_slice path="${slice.path}" updatedAt="${slice.updatedAt}">\n${content}\n</handbook_slice>`
    if (block.length > remaining) {
      blocks.push(`${block.slice(0, Math.max(0, remaining - 1))}…`)
      break
    }
    blocks.push(block)
    remaining -= block.length
  }
  return blocks.join('\n')
}

export function buildCuratorRequest({
  globalOverview,
  globalHandbook,
  projectOverview,
  projectHandbook,
  digest,
  rolloutPath,
}) {
  const user = [
    `Rollout summary target path: ${rolloutPath}`,
    '',
    '<global_memory_overview>',
    globalOverview,
    '</global_memory_overview>',
    '',
    '<global_memory_handbook_excerpt>',
    globalHandbook,
    '</global_memory_handbook_excerpt>',
    '',
    '<project_memory_overview>',
    projectOverview,
    '</project_memory_overview>',
    '',
    '<project_memory_handbook_excerpt>',
    projectHandbook,
    '</project_memory_handbook_excerpt>',
    '',
    '<development_turn>',
    digest,
    '</development_turn>',
  ].join('\n')
  return { system: curatorSystemPrompt(), user }
}

function consolidationSystemPrompt(maxOverviewChars) {
  const overviewTarget = Math.min(maxOverviewChars, OVERVIEW_TARGET_CHARS)
  return [
    'You are Alice, the memory consolidator for a coding agent. You receive the current memory overview, recent handbook excerpts, and only the NEW session records added since the last consolidation. Turn them into at most one new time slice of the long-term handbook, and optionally update the current memory overview (MEMORY.md). Use only the content provided; do not invent facts.',
    '',
    'From the new session records extract durable, reusable knowledge: decisions, conventions, verified commands, paths, pitfalls, fixes, and useful procedures. Leave out transient progress, secrets, guesses, and conversation mechanics. Write a standalone handbook slice; do not refer to "this turn". Both scopes use the same rules and structure; they differ only in scope. Global is knowledge useful across projects; project is knowledge tied to this workspace. Never write AGENTS.md or other instruction files.',
    '',
    `MEMORY.md is the short current overview, at most about ${overviewTarget} characters. Update it only when the new records change what a future session should know first; otherwise return null. Keep it a compact overview, not a handbook. It is fine to add useful details, nuance, or corrections in the new handbook slice even when related knowledge exists in older slices.`,
    '',
    'Do not rewrite the overview merely to restate it or lightly reword it. Older handbook slices are never rewritten; each consolidation may add only one new slice.',
    '',
    'Return only a JSON object with exactly these two keys:',
    `- "overview": string or null. Complete replacement for MEMORY.md, starting with v1 and at most ${overviewTarget} characters, or null if the current memory is still accurate.`,
    `- "handbook": string or null. Markdown for ONE new handbook time slice summarizing the durable knowledge from these new records (at most ${HANDBOOK_LIMIT} characters), or null if there is nothing durable. Do not include a date header.`,
    '',
    'No prose, no code fences.',
  ].join('\n')
}

export function buildIdleRequest({ scopeKind, overview, handbook = '', records, maxOverviewChars }) {
  const user = [
    `<memory_scope>${scopeKind}</memory_scope>`,
    '',
    '<memory_overview>',
    overview,
    '</memory_overview>',
    '',
    '<memory_handbook_excerpt>',
    handbook,
    '</memory_handbook_excerpt>',
    '',
    '<new_session_records>',
    ...records.map(record => [
      `<session_record path="${record.path}" updatedAt="${record.updatedAt}">`,
      record.content,
      '</session_record>',
    ].join('\n')),
    '</new_session_records>',
  ].join('\n')
  return { system: consolidationSystemPrompt(maxOverviewChars), user }
}

export function makeAutoRolloutPath(now, sessionId, turn) {
  const date = new Date(now)
  const pad = value => String(value).padStart(2, '0')
  const stamp = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`
  const shortSession = String(sessionId).replace(/[^a-zA-Z0-9]/g, '').slice(-8).toLowerCase() || 'session'
  return `rollout_summaries/${stamp}-auto-${shortSession}-t${turn}-${randomUUID().slice(0, 4)}.md`
}

export function makeHandbookShardPath(now) {
  const date = new Date(now)
  const pad = value => String(value).padStart(2, '0')
  const stamp = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`
  return `handbook/${stamp}-${randomUUID().slice(0, 8)}.md`
}

/** Delete the oldest rollout summaries so a scope keeps at most `limit` files. */
export async function pruneRolloutSummaries(store, limit = ROLLOUT_RETENTION_LIMIT) {
  if (!Number.isSafeInteger(limit) || limit < 1) throw new TypeError('rollout retention limit must be a positive integer')
  const rollouts = (await store.list()).filter(file => file.kind === 'rollout')
  if (rollouts.length <= limit) return 0
  const ordered = rollouts.sort((left, right) => (
    right.updatedAt.localeCompare(left.updatedAt) || right.path.localeCompare(left.path)
  ))
  let removed = 0
  for (const file of ordered.slice(limit)) {
    try {
      await store.deleteFile(file.path, file.revision)
      removed++
    } catch (error) {
      if (error instanceof MemoryStoreError && (error.code === 'REVISION_CONFLICT' || error.code === 'NOT_FOUND')) continue
      throw error
    }
  }
  return removed
}

async function collectStreamText(stream) {
  let text = ''
  let finish
  let finished = false
  for await (const chunk of stream) {
    if (chunk?.type === 'text-delta' && typeof chunk.text === 'string') {
      text += chunk.text
    } else if (chunk?.type === 'finish') {
      if (finished) throw new Error('memory curator stream emitted more than one terminal finish')
      finished = true
      finish = chunk.reason
    }
  }
  if (!finished) throw new Error('memory curator stream emitted no terminal finish')
  if (finish?.kind === 'error' || finish?.kind === 'aborted') {
    throw new Error(`memory curator request ${finish.kind}: ${finish.failure?.message ?? 'unknown failure'}`)
  }
  if (finish?.kind !== 'stop') {
    throw new Error(`memory curator request ended with ${finish?.kind ?? 'an unknown reason'}`)
  }
  return text
}

function clean(value) {
  return value === null ? null : redactSecrets(value)
}

/** Run one model curation pass for both scopes and apply only complete, valid results. */
export async function runCuratorUpdate({
  globalStore,
  projectStore,
  llm,
  provider,
  model,
  sessionId,
  turn,
  digest,
  signal,
  now = new Date(),
}) {
  const globalOverviewFile = await globalStore.read('MEMORY.md')
  const projectOverviewFile = await projectStore.read('MEMORY.md')
  const rolloutPath = makeAutoRolloutPath(now, sessionId, turn)
  const request = buildCuratorRequest({
    globalOverview: globalOverviewFile.content,
    globalHandbook: await recentHandbookExcerpt(globalStore),
    projectOverview: projectOverviewFile.content,
    projectHandbook: await recentHandbookExcerpt(projectStore),
    digest: redactSecrets(digest),
    rolloutPath,
  })
  const raw = await collectStreamText(llm.stream({
    provider,
    model,
    system: request.system,
    messages: [{ role: 'user', content: [{ type: 'text', text: request.user }] }],
    sessionId,
    temperature: 0,
    purpose: 'alice-memory',
    signal,
  }))
  const parsed = parseMemoryUpdate(raw)
  const update = {
    globalRolloutSummary: clean(parsed.globalRolloutSummary),
    projectRolloutSummary: clean(parsed.projectRolloutSummary),
  }
  let globalRolloutPath = null
  let projectRolloutPath = null
  if (update.globalRolloutSummary !== null) {
    await globalStore.create(rolloutPath, `${update.globalRolloutSummary.trim()}\n`)
    globalRolloutPath = rolloutPath
  }
  if (update.projectRolloutSummary !== null) {
    await projectStore.create(rolloutPath, `${update.projectRolloutSummary.trim()}\n`)
    projectRolloutPath = rolloutPath
  }
  const rolloutsPruned = (await pruneRolloutSummaries(globalStore)) + (await pruneRolloutSummaries(projectStore))

  const changed = globalRolloutPath !== null || projectRolloutPath !== null
  return {
    outcome: changed ? 'updated' : 'empty',
    ...(globalRolloutPath === null ? {} : { globalRolloutPath }),
    ...(projectRolloutPath === null ? {} : { projectRolloutPath }),
    ...(rolloutsPruned === 0 ? {} : { rolloutSummariesPruned: rolloutsPruned }),
  }
}

/** Turn the new rollout records of one scope into one new handbook time slice and an overview update. */
export async function runConsolidation({
  store,
  scopeKind,
  llm,
  provider,
  model,
  maxOverviewChars,
  signal,
  lastConsolidatedAt = null,
  onOverviewUpdated,
  purpose = 'alice-memory-idle',
  now = new Date(),
}) {
  const fresh = (await store.list())
    .filter(file => file.kind === 'rollout' && (lastConsolidatedAt === null || file.updatedAt > lastConsolidatedAt))
    .sort((left, right) => left.updatedAt.localeCompare(right.updatedAt) || left.path.localeCompare(right.path))
  if (fresh.length === 0) {
    return { outcome: 'empty', consumedThrough: lastConsolidatedAt }
  }
  const records = []
  for (const file of fresh) records.push(await store.read(file.path))
  const consumedThrough = fresh[fresh.length - 1].updatedAt
  const overviewFile = await store.read('MEMORY.md')
  const request = buildIdleRequest({
    scopeKind,
    overview: overviewFile.content,
    handbook: await recentHandbookExcerpt(store),
    records,
    maxOverviewChars,
  })
  const raw = await collectStreamText(llm.stream({
    provider,
    model,
    system: request.system,
    messages: [{ role: 'user', content: [{ type: 'text', text: request.user }] }],
    temperature: 0,
    purpose,
    signal,
  }))
  const parsed = parseIdleUpdate(raw, maxOverviewChars)
  const update = { overview: clean(parsed.overview), handbook: clean(parsed.handbook) }
  const warnings = []
  let overviewUpdated = false

  if (update.overview !== null) {
    const next = update.overview.endsWith('\n') ? update.overview : `${update.overview}\n`
    if (next !== overviewFile.content) {
      try {
        const updated = await store.update('MEMORY.md', next, overviewFile.revision)
        overviewUpdated = true
        onOverviewUpdated?.({
          content: overviewFile.content,
          replacedRevision: updated.revision,
          savedAt: new Date().toISOString(),
        })
      } catch (error) {
        if (error instanceof MemoryStoreError && error.code === 'REVISION_CONFLICT') {
          warnings.push('overview changed while Alice was consolidating; its overview update was skipped')
        } else {
          throw error
        }
      }
    }
  }
  let handbookShardPath = null
  if (update.handbook !== null) {
    const path = makeHandbookShardPath(now)
    await store.create(path, `${update.handbook.trimEnd()}\n`)
    handbookShardPath = path
  }

  const rolloutsPruned = await pruneRolloutSummaries(store)
  const changed = overviewUpdated || handbookShardPath !== null || rolloutsPruned > 0
  return {
    outcome: changed ? 'updated' : warnings.length > 0 ? 'error' : 'empty',
    ...(overviewUpdated ? { overviewUpdated: true } : {}),
    ...(handbookShardPath === null ? {} : { handbookShardPath }),
    consumedThrough,
    ...(rolloutsPruned === 0 ? {} : { rolloutSummariesPruned: rolloutsPruned }),
    ...(warnings.length === 0 ? {} : { warning: warnings.join('; ') }),
  }
}

function errorText(error) {
  return clip(error instanceof Error ? error.message : String(error), ERROR_MESSAGE_LIMIT)
}

function consolidationError(code, message) {
  const error = new Error(message)
  error.code = code
  return error
}

/**
 * Observe completed turns and idle periods, curating both the global and project stores.
 * The cursor is persisted so a reload never replays old turns.
 */
export function attachAutoMemory({
  ctx,
  llm,
  vault,
  maxOverviewChars,
  idleMinutes = IDLE_MINUTES_DEFAULT,
  idleOffPeakOnly = true,
  enabled,
}) {
  let disposed = false
  let queue = Promise.resolve()
  const controllers = new Set()
  const globalScope = vault.globalScope
  const globalState = globalScope.state
  let activityVersion = 0
  let lastActivityAt = latestSessionActivity(globalState)
  let lastIdleHandledVersion = -1
  let idleTimer = null
  const activeTurns = new Set()
  const pendingManual = new Set()

  ctx.effect(() => () => {
    disposed = true
    for (const controller of controllers) controller.abort()
    if (idleTimer !== null) {
      clearInterval(idleTimer)
      idleTimer = null
    }
  }, 'alice-memory: automatic memory cleanup')

  async function saveScope(scope) {
    await saveAutoState(scope.statePath, scope.state)
  }

  function enqueueSave() {
    queue = queue.then(async () => {
      if (!disposed) await saveScope(globalScope)
    }).catch(error => {
      console.warn('[alice-memory] failed to save automatic memory state:', error)
    })
  }

  function enqueueTurnUpdate({ sessionId, turn, provider, model, digest, projectPath }) {
    queue = queue.then(async () => {
      if (disposed) return
      let projectScope
      const controller = new AbortController()
      controllers.add(controller)
      const sessionState = globalState.sessions[sessionId]
      const priorRetry = typeof sessionState?.retryDigest === 'string' ? sessionState.retryDigest : ''
      let combinedDigest = digest
      if (priorRetry !== '') {
        const room = Math.max(2000, 24000 - digest.length)
        const earlier = priorRetry.length > room ? `${priorRetry.slice(0, room)}…` : priorRetry
        combinedDigest = `${earlier}\n\n---\n\n${digest}`
      }
      try {
        projectScope = await vault.getProject(projectPath)
        globalState.lastRoute = { provider, model }
        const result = await runCuratorUpdate({
          globalStore: globalScope.store,
          projectStore: projectScope.store,
          llm,
          provider,
          model,
          sessionId,
          turn,
          digest: combinedDigest,
          signal: controller.signal,
        })
        if (sessionState !== undefined) delete sessionState.retryDigest
        const run = { at: new Date().toISOString(), kind: 'turn', sessionId, turn, provider, model, ...result }
        globalState.lastRun = run
        projectScope.state.lastRun = run
        if (result.globalRolloutPath !== undefined) globalState.dirty = true
        if (result.projectRolloutPath !== undefined) projectScope.state.dirty = true
      } catch (error) {
        if (!disposed && !controller.signal.aborted) {
          if (sessionState !== undefined) sessionState.retryDigest = combinedDigest
          const run = {
            at: new Date().toISOString(),
            kind: 'turn',
            sessionId,
            turn,
            provider,
            model,
            outcome: 'error',
            message: errorText(error),
          }
          globalState.lastRun = run
          if (projectScope !== undefined) projectScope.state.lastRun = run
          console.warn('[alice-memory] automatic memory update failed:', error)
        }
      } finally {
        controllers.delete(controller)
        if (!disposed) {
          try {
            await saveScope(globalScope)
            if (projectScope !== undefined) await saveScope(projectScope)
          } catch (error) {
            console.warn('[alice-memory] failed to persist automatic memory state:', error)
          }
        }
      }
    }).catch(error => {
      console.warn('[alice-memory] failed to run automatic memory queue:', error)
    })
  }

  function idleTick() {
    if (disposed || activeTurns.size > 0 || lastActivityAt === 0) return
    const now = Date.now()
    if (now - lastActivityAt < idleMinutes * 60_000) return
    if (lastIdleHandledVersion === activityVersion) return
    if (idleOffPeakOnly && !isOffPeakPricingTime(now)) return
    lastIdleHandledVersion = activityVersion
    enqueueIdleUpdate()
  }

  function enqueueIdleUpdate() {
    queue = queue.then(async () => {
      if (disposed) return
      const loaded = [globalScope]
      for (const path of Object.keys(globalState.projects)) loaded.push(await vault.getProject(path))
      const dirtyScopes = loaded.filter(scope => scope.state.dirty === true)
      const route = globalState.lastRoute
      if (dirtyScopes.length === 0 || route === null || route === undefined) return
      const controller = new AbortController()
      controllers.add(controller)
      try {
        for (const scope of dirtyScopes) {
          if (disposed || controller.signal.aborted) break
          try {
            const result = await runConsolidation({
              store: scope.store,
              scopeKind: scope.kind,
              llm,
              provider: route.provider,
              model: route.model,
              maxOverviewChars,
              signal: controller.signal,
              lastConsolidatedAt: scope.state.lastConsolidatedAt ?? null,
              onOverviewUpdated(backup) { scope.state.overviewBackup = backup },
            })
            if (result.outcome !== 'error' && typeof result.consumedThrough === 'string') {
              scope.state.lastConsolidatedAt = result.consumedThrough
            }
            scope.state.lastRun = {
              at: new Date().toISOString(),
              kind: 'idle',
              provider: route.provider,
              model: route.model,
              ...result,
            }
            if (result.outcome !== 'error') scope.state.dirty = false
            scope.state.lastIdleAt = Date.now()
          } catch (error) {
            if (!disposed && !controller.signal.aborted) {
              scope.state.lastRun = {
                at: new Date().toISOString(),
                kind: 'idle',
                provider: route.provider,
                model: route.model,
                outcome: 'error',
                message: errorText(error),
              }
              scope.state.lastIdleAt = Date.now()
              console.warn('[alice-memory] idle memory consolidation failed:', error)
            }
          }
        }
      } finally {
        controllers.delete(controller)
        if (!disposed) {
          for (const scope of loaded) {
            try { await saveScope(scope) } catch (error) {
              console.warn('[alice-memory] failed to persist idle memory state:', error)
            }
          }
        }
      }
    }).catch(error => {
      console.warn('[alice-memory] failed to run idle memory consolidation:', error)
    })
  }

  function noteRoute(session, event) {
    if (session.header.origin === 'subagent' || event.type !== 'request/header') return
    const config = event.data?.header?.config
    if (typeof config?.provider !== 'string' || typeof config?.model !== 'string') return
    const previous = globalState.lastRoute
    if (previous?.provider === config.provider && previous?.model === config.model) return
    globalState.lastRoute = { provider: config.provider, model: config.model }
    enqueueSave()
  }

  /**
   * Consolidate one scope at the user's request. The task shares the automatic queue so a
   * manual pass never races a turn digest or an idle pass; only the automatic triggers are
   * gated by `enabled`.
   */
  function enqueueConsolidation(scope) {
    if (disposed) {
      return Promise.reject(consolidationError('CONSOLIDATION_UNAVAILABLE', 'Alice memory maintenance is no longer available'))
    }
    if (pendingManual.has(scope.key)) {
      return Promise.reject(consolidationError('CONSOLIDATION_IN_PROGRESS', 'Alice is already consolidating this memory scope'))
    }
    pendingManual.add(scope.key)
    const task = queue.then(async () => {
      if (disposed) throw consolidationError('CONSOLIDATION_UNAVAILABLE', 'Alice memory maintenance is no longer available')
      const route = globalState.lastRoute
      if (route === null || route === undefined) {
        throw consolidationError('NO_ROUTE', 'no session model route is available yet; complete a conversation turn first')
      }
      const controller = new AbortController()
      controllers.add(controller)
      try {
        const result = await runConsolidation({
          store: scope.store,
          scopeKind: scope.kind,
          llm,
          provider: route.provider,
          model: route.model,
          maxOverviewChars,
          signal: controller.signal,
          purpose: 'alice-memory-manual',
          lastConsolidatedAt: scope.state.lastConsolidatedAt ?? null,
          onOverviewUpdated(backup) { scope.state.overviewBackup = backup },
        })
        if (result.outcome !== 'error' && typeof result.consumedThrough === 'string') {
          scope.state.lastConsolidatedAt = result.consumedThrough
        }
        scope.state.lastRun = {
          at: new Date().toISOString(),
          kind: 'manual',
          provider: route.provider,
          model: route.model,
          ...result,
        }
        if (result.outcome !== 'error') scope.state.dirty = false
        try {
          await saveScope(scope)
        } catch (error) {
          console.warn('[alice-memory] failed to persist manual memory state:', error)
        }
        return result
      } catch (error) {
        if (!disposed && !controller.signal.aborted) {
          scope.state.lastRun = {
            at: new Date().toISOString(),
            kind: 'manual',
            provider: route.provider,
            model: route.model,
            outcome: 'error',
            message: errorText(error),
          }
          try {
            await saveScope(scope)
          } catch (saveError) {
            console.warn('[alice-memory] failed to persist manual memory state:', saveError)
          }
          console.warn('[alice-memory] manual memory consolidation failed:', error)
        }
        throw error
      } finally {
        controllers.delete(controller)
      }
    })
    queue = task.then(() => undefined, error => {
      if (error?.code !== 'NO_ROUTE' && error?.code !== 'CONSOLIDATION_IN_PROGRESS' && error?.code !== 'CONSOLIDATION_UNAVAILABLE') {
        console.warn('[alice-memory] manual memory consolidation did not complete:', error)
      }
    })
    return task.finally(() => {
      pendingManual.delete(scope.key)
    })
  }

  function onTurnEnd(session, event) {
    if (session.header.origin === 'subagent') return
    const sessionId = session.id
    const existing = globalState.sessions[sessionId]
    const previousSeq = existing?.lastTurnSeq
    if (previousSeq !== undefined && event.seq <= previousSeq) return

    const cursor = existing ?? (globalState.sessions[sessionId] = {})
    cursor.lastTurnSeq = event.seq
    cursor.updatedAt = Date.now()
    const projectPath = typeof session.header.cwd === 'string' && session.header.cwd !== ''
      ? resolveProjectRoot(session.header.cwd)
      : undefined
    if (projectPath === undefined) {
      cursor.lastSkipReason = 'missing-project-directory'
      enqueueSave()
      return
    }
    globalState.projects[projectPath] = {
      ...(globalState.projects[projectPath] ?? {}),
      title: basename(projectPath),
      lastUsedAt: Date.now(),
    }
    if (event.data?.reason?.kind !== 'completed') {
      enqueueSave()
      return
    }

    let events
    if (previousSeq === undefined) {
      const all = session.snapshotEvents()
      const fromSeq = findTurnStart(all, event.seq)
      events = all.filter(item => item.seq >= fromSeq && item.seq <= event.seq)
    } else {
      events = session.snapshotEvents(previousSeq + 1, event.seq + 1)
    }
    const digest = buildTurnDigest({ events, cwd: session.header.cwd, turn: event.data.turn })
    const config = digest.requestConfig
      ?? (typeof session.requestHeader === 'function' ? session.requestHeader()?.config : undefined)

    if (!digest.hasContent) {
      cursor.lastSkipReason = 'empty-turn'
      enqueueSave()
      return
    }
    if (config?.provider === undefined || config?.model === undefined) {
      cursor.lastSkipReason = 'missing-request-routing'
      enqueueSave()
      return
    }
    delete cursor.lastSkipReason
    enqueueTurnUpdate({
      sessionId,
      turn: event.data.turn,
      provider: config.provider,
      model: config.model,
      digest: digest.text,
      projectPath,
    })
  }

  ctx.on('session/event', (session, event) => {
    noteRoute(session, event)
    if (!enabled) return
    lastActivityAt = Date.now()
    activityVersion += 1
    if (event.type === 'turn/start') activeTurns.add(session.id)
    if (event.type === 'turn/end') {
      activeTurns.delete(session.id)
      onTurnEnd(session, event)
    }
  })

  if (enabled && idleMinutes > 0) {
    idleTimer = setInterval(idleTick, IDLE_CHECK_INTERVAL_MS)
    idleTimer.unref?.()
  }

  return {
    getStatus: () => ({ enabled, lastRun: globalState.lastRun ?? null }),
    flush: () => queue,
    consolidate: enqueueConsolidation,
  }
}
