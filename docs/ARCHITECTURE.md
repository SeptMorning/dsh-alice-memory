# Alice Memory 架构

## 目标

Alice Memory 是 DeepSeek Harness 的本地分层记忆插件。两个作用域使用同一套结构和维护规则，区别只有作用域：

- 全局记忆保存跨项目可复用的知识，默认在 `$DSH_HOME/alice-memory-v2`。
- 项目记忆保存当前工作区的知识，位于 `<项目根>/.deepseek-harness/alice-memory-v2`。
- 两个作用域各自是普通 Markdown 目录，面板、助手工具和后台维护操作同一批文件，没有第二份隐藏数据库。
- 每个完成的回合只写会话记录；空闲整理或“立即整理”把上次整理之后的新记录整理为一个长期手册时间片，并更新 `MEMORY.md`。
- 唯一的 `MEMORY_INSTRUCT.md` 位于全局记忆根目录。插件注册 `dsh-alice-memory:instructions` systemPrompt section，在每次请求时把它的**全文**直接带入系统提示；`MEMORY.md` 和其他记忆正文不会被自动注入，由 `alice_memory` 按需读取。
- 旧版布局会在 `ensure()` 时迁移：旧 `MEMORY.md` 转为带原时间的 `handbook/` 时间片，旧 `memory_summary.md` 成为新的 `MEMORY.md`。
- 记忆数据位于独立的全局 / 项目数据目录，不在插件安装目录。插件卸载时 `ctx.effect` 只清理定时器和 `AbortController`，不删除任何记忆、状态或备份；重装后继续读取原目录。

## 运行时组件

### Host：`index.js`

`apply(ctx, config)`：

1. 解析 `memoryDir`（默认全局根目录）、`maxOverviewChars`、`autoUpdate`、`idleMinutes` 和 `idleOffPeakOnly`。
2. 创建全局 store/state，并构造 vault。`lib/project-root.js` 的 `resolveProjectRoot(cwd)` 从会话 cwd 向上寻找最近的 `.git` 或 `.deepseek-harness`，找不到则使用 cwd；提示、工具和自动维护共用这一实现。启动时只 `ensure()` 全局 store；项目 store 按需创建，避免某个项目的坏状态阻断插件加载。
3. 调用 `lib/memory-instructions.js` 的 `ensureMemoryInstructions(globalRoot)`：只在全局根目录的 `MEMORY_INSTRUCT.md` 不存在时写一次默认模板，不覆盖用户编辑。注册 `dsh-alice-memory:instructions` systemPrompt section，`text()` 读取该文件全文并直接注入系统提示（不是让模型去读一个指针）。项目作用域不创建这个文件。
4. 注册 `alice_memory` 工具。`scope` 必填：`"global"` 指向全局库，`"project"` 用 `exec.agent.session.header.cwd` 解析项目库。所有文件写入仍受存储层的路径白名单约束。
5. 注入可选的 `llm` 服务并挂接维护队列 `attachAutoMemory`，`enabled: autoUpdate` 只控制回合提炼与闲时整理等自动触发；设置页的立即整理始终可用。自动维护直接使用共享的项目根解析。同时注册 `agent/pre-step` 监听器，在下一个模型步骤前等待 `auto.flush()`（包括排队中或运行中的立即整理）。没有 LLM 服务时仍可手动编辑与读取，立即整理返回 `LLM_UNAVAILABLE`。
6. 注入可选的 `webServer`，注册 `POST /dsh-alice-memory/api`（含供星图使用的只读 `atlas` 投影）。没有 Web 载体时工具和提示仍工作。

全局状态额外有 `projects` 注册表（绝对路径 → 标题、最近使用时间）和 `lastRoute`（最近一次非子代理会话的 provider/model，从 `request/header` 事件更新，供闲时整理与立即整理复用）。每个作用域自己的状态文件包含：`sessions` 会话游标、`lastRun`、`overviewBackup`（`MEMORY.md` 的上一次内容）、`dirty`、`lastIdleAt`、`lastConsolidatedAt`（整理水位）。旧字段 `handbookBackup` 不再读取或写入。

### 存储层：`lib/memory-store.js`

`createMemoryStore({ root })` 提供 `ensure`、`list`、`read`、`create`、`update`、`append`、`deleteFile` 和 `search`。

- 路径以 `/` 分隔并相对该作用域的根目录；拒绝绝对路径、空段、`.`、`..`、NUL 与非 `.md` 文件。只允许核心文件 `MEMORY.md`、`MEMORY_INSTRUCT.md`，以及 `handbook/`、`rollout_summaries/`、`skills/` 和 `extensions/ad_hoc/notes/` 下的 `.md` 文件。`AGENTS.md` 不属于任何允许路径。
- 文件版本是 UTF-8 内容的 SHA-256。更新和删除必须带最新版本号；冲突时返回 `REVISION_CONFLICT`，不覆盖外部编辑。
- 同一 store 的所有修改排入 Promise 队列。更新先写同目录临时文件再 `rename`；新建用 `wx`；`append` 在同一队列内保留原内容并追加。
- 搜索跳过 `MEMORY.md` 和 `MEMORY_INSTRUCT.md`，按不区分大小写的同线关键词匹配；所有命中按所在文件的 `updatedAt` 降序排序，再截到上限（每项带 `updatedAt`）。`index.js` 把全局与项目结果按时间混排后同样取前 N 条。
- `ensure()` 会检测旧的 `memory_summary.md`：把旧 `MEMORY.md` 写入 `handbook/<原 mtime>-<内容 hash>.md` 并保留 mtime，再把 `memory_summary.md` 放到 `MEMORY.md`、删除旧概览文件；已迁移的 store 不做任何事。

### 自动维护：`lib/auto-memory.js`

#### 回合提炼

只有非子代理会话的 `turn/end`、`reason.kind === 'completed'` 才触发提炼。第一次见到某个会话时从该回合的 `turn/start` 开始，之后从已处理的 `lastTurnSeq` 之后开始；失败、中止、空回合只推进游标。

1. `buildTurnDigest` 读取 `source.kind === 'user'` 的用户消息、最后一条助手正文、最多四十条工具调用名称与截短参数，最多约 18000 字符。`agent-instructions` 注入不进入摘录。模型路由取该回合最后一个 `request/header` 的 provider/model，缺失时回退到 `session.requestHeader()`。
2. `redactSecrets` 替换常见凭据形态，然后构造同时含全局与项目的 `MEMORY.md`、各自最近的 `handbook/` 时间片摘录和回合摘录的维护提示；维护器只能返回两个字段：`global_rollout_summary`、`project_rollout_summary`。
   两个作用域使用同一套放松后的口径：记录对未来有用的偏好、约定、决定、限制、命令、路径、坑和修复；小增量事实和确认过的决定也值得写，只有临时进度、猜测、原始日志、敏感信息或完全重复的内容才跳过。`AGENTS.md` 已有的规则不重复抄写。`MEMORY.md` 与长期手册都不在这里写：它们只在整理时产出。
3. 解析器验证字段类型和长度；所有输出字段再次脱敏。两条会话记录分别用 `create` 写入对应作用域的 `rollout_summaries/`，随后对两个作用域调用 `pruneRolloutSummaries` 按上限修剪。回合维护不替换 `MEMORY.md` 或手册。
4. 任一作用域有更新时把该作用域的 `dirty` 置真。失败时回合摘录存入该会话的 `retryDigest`，下一次维护把旧文本截短后与当前回合合并重试。
5. 任务在全局串行队列里执行，每个任务有 `AbortController`，卸载时中止。结果同时写到两个作用域的 `lastRun`，并把两个状态文件原子保存。

#### 闲时整理

- `session/event` 监听器记录 `activityVersion`、`lastActivityAt`，用 `turn/start`/`turn/end` 维护活动会话集合。启动时用 `sessions[*].updatedAt` 的最大值恢复 `lastActivityAt`，重载不会清零空闲等待。`setInterval` 每 60 秒检查一次；通过 `ctx.effect` 清理。
- 只有 `autoUpdate` 开启、没有活动回合、距最近事件至少 `idleMinutes` 分钟（默认 60）时才尝试；默认 `idleOffPeakOnly: true`，还会等待“梁文谷”时段：北京时间工作日 09:00–12:00、14:00–18:00 为峰，其余时间和周末为谷。已到阈值但正处峰时只等待，不标记为已处理，进入谷时后的检查再触发。每个活动版本只处理一次。
- 读取全局与所有已注册项目的状态，只对 `dirty === true` 的作用域发请求。每个作用域各一次独立的 `ctx.llm.stream`（`purpose: 'alice-memory-idle'`），使用 `lastRoute` 的 provider/model；输入是该作用域的 `MEMORY.md`、最近的 `handbook/` 时间片摘录与 `lastConsolidatedAt` 之后的新增 `rollout_summaries/` 记录（按时间升序）。没有新记录时直接返回，不调用模型。
- 模型返回 `overview`（完整替换，可空）与 `handbook`（一个**新的**时间片文本，可空）。提示要求从新增会话记录提取持久知识，写成一个独立的手册时间片，不改写旧片；`overview` 保持简短当前概览，目标不超过 `OVERVIEW_TARGET_CHARS`（1200，且不超过 `maxOverviewChars`）。
- 应用前校验并脱敏；`MEMORY.md` 以 revision 条件替换并保存到 `overviewBackup`；`handbook` 用 `makeHandbookShardPath(now)` 生成 `handbook/<时间>-<id>.md`，用 `create` 新建，不覆盖旧片。
- 成功（包括模型返回两个 null）后把 `lastConsolidatedAt` 设为本次处理的最新记录时间 `consumedThrough`，清 `dirty` 并记录 `lastIdleAt`；`lastRun` 附带 `handbookShardPath`、`consumedThrough`。只有 `outcome === 'error'`（例如只剩 `overview` 更新却遇到 revision 冲突）时保留 `dirty` 且不推进水位，等下一段活动重试；同一安静周期不重复调用。随后调用 `pruneRolloutSummaries` 只删除超过最近 1000 篇上限的最旧记录。

#### 立即整理

- 设置页的“立即整理”按钮调用面板 API 的 `consolidate` 动作，只整理当前作用域。请求经 `attachAutoMemory` 返回的 `consolidate(scope)` 进入与自动维护相同的串行队列和 `AbortController` 集合，因此会排在正在执行的回合提炼或闲时整理之后，并阻塞下一模型步骤。
- 不检查空闲时间、梁文谷时段或 `dirty`，`autoUpdate: false` 与 `idleMinutes: 0` 时也可用。使用 `lastRoute` 的 provider/model；没有路由时以 `NO_ROUTE` 拒绝并提示先完成一个对话回合。同一作用域已有一个立即整理在等待或运行时以 `CONSOLIDATION_IN_PROGRESS` 拒绝。
- 与闲时整理共用 `runConsolidation`，读取该作用域的 `MEMORY.md`、近期 `handbook/` 时间片摘录与上次整理之后的新会话记录，`purpose: 'alice-memory-manual'`（闲时为 `'alice-memory-idle'`）。成功后清 `dirty`，以 `kind: 'manual'` 写入 `lastRun` 并保存状态；模型/解析失败或只有 `overview` 更新冲突时保留 `dirty`，后者的结果带 `warning`，不会推进 `lastConsolidatedAt`。把 `kind: 'manual'`、`outcome: 'error'` 和错误消息写入 `lastRun`，并把错误交回页面。rollout 修剪、`overviewBackup` 和 `lastConsolidatedAt` 更新与闲时整理相同。

### 浏览器：`client.js`

模块加载器的工厂取得 `react`，工厂自注册的模块 id 与 npm 包名一致，为 `dsh-alice-memories`；`apply(ctx)` 注册中英文文案，向 `settings.section` 注册 id 为 `alice-memory` 的设置页，并以相同 id 向 `settings.section.icon` 注册设置导航图标。不再占用 `sidebar.footer.action`。

- 页面安装在设置面板的 options 区，不再使用侧栏图标和全局遮罩。初始打开先 `catalog`，取得全局根目录与已注册项目（按最近使用排序），默认进入最近项目；没有项目时进入全局。
- 顶部“全局/项目”页签；有多个项目时显示项目选择框。下面用分组的文件选择器加载当前记忆、记忆指引、手册、笔记、会话记录和技能。切换作用域与切换文件时，若存在未保存修改会先询问保存、放弃或取消。
- 页面显示维护状态（等待、已更新、有警告、无新内容、失败、关闭；`lastRun.kind === 'manual'` 时标签用“立即整理”而不是“自动更新”）、额外模型请求说明，以及符合条件的“恢复上次记忆”按钮（只针对 `MEMORY.md`）。
- “立即整理”按钮位于自动维护说明下方，点击后若编辑器有未保存修改会先保存；请求期间 `busy` 锁定编辑与切换，按钮显示“正在整理…”。完成后重新读取 `list` 与当前文件，并在编辑区底部显示整理结果或错误。
- 编辑器有 `content`/`original`、版本号和未保存保护；保存/请求期间只读。停止输入约 1.2 秒后自动保存；保存失败会显示错误并等待手动重试。当前打开的文件没有未保存修改且 revision 变化时，轮询会重新读取；有未保存修改时不会覆盖。
- 自动更新开启时每 3.5 秒轮询 `catalog` 与当前作用域的 `list`，刷新项目列表、文件、自动维护状态和备份状态。

星图是另一个 `main` 面板（key `alice-memory-map`），并在 `sidebar.panellist` 以同一 id、order 30 注册「爱丽丝的记忆星图」入口。它只读取 `atlas`、已有的 `search` 和 `read`，不写记忆。`atlas` 在 Host 读取文件并生成标题、短摘录、字节数和时间元数据，不把全文送到浏览器；`buildMemoryAtlas` 跳过 `MEMORY_INSTRUCT.md`，`MEMORY.md` 以 `overview` 类型进入星图。

画布布局是纯客户端展示：`MEMORY.md` 位于中心；长期手册按时间由新到旧沿金色螺旋向外，每条会话记录按**修改时间最近**归到某片手册周围成为星尘（连线只表示时间邻近，不表示引用来源）；技能、便笺组成外围小星座。画布支持拖拽、滚轮、按钮缩放、命中测试、选星后的只读详情卡和全文读取；搜索命中会点亮对应星星，图例可按类型隐藏。细节见 [README](../README.md#记忆星图)。

星图上的「记忆设置」「在记忆设置中编辑」从 `ctx.slots.entriesOfSlot('sidebar.settings')` 取现有设置 shell 的 store，调用其 `openSection('alice-memory')`；不修改或复制旧设置页。星图入口被卸载时，如果它是当前主面板，则用 `layout.selectPanel(null)` 退出。

所有 API 是 `POST /dsh-alice-memory/api`。`catalog` 无 scope；其他操作必须带 `scope`：`"global"` 或 `globalScope.state.projects` 中已注册的项目绝对路径。`list` 返回 `automation: { enabled, lastRun, overviewBackup }`。`restoreOverview` 要求 `expectedRevision` 等于备份记录的 `replacedRevision` 且仍是 `MEMORY.md` 的当前版本，成功恢复后清空备份并把作用域置为 `dirty`。新增、更新、删除和恢复都会标记 `dirty`。`consolidate` 立即整理该 scope，返回 `runConsolidation` 的 `outcome`（`updated` / `empty` / 有警告时的 `error`）及 `overviewUpdated`、`handbookShardPath`、`consumedThrough`、`rolloutSummariesPruned`、`warning` 等字段；无模型服务时返回 `LLM_UNAVAILABLE`。

`atlas` 只要求 `scope`，返回 `{ scope, scopeTitle, root, generatedAt, counts, files }`；每个 `file` 为 `{ path, kind, title, excerpt, updatedAt, bytes, lines }`，不包含 `content` 或 `revision`。星图的 `search` 命中可通过已有的 `read` 动作读取全文。

## 记忆指引的带入

- 只有全局记忆根目录有一份 `MEMORY_INSTRUCT.md`。`ensureMemoryInstructions(globalRoot)` 只在它不存在时写默认模板，不覆盖用户编辑；项目作用域没有也不创建 `MEMORY_INSTRUCT.md`。
- DSH 自带的 user-global `dsh-agent-instructions` 加载器只识别 `AGENTS.md` / `CLAUDE.md`，没有为额外全局文件名提供候选配置。因此插件使用 DSH 的 `systemPrompt.section` 扩展点，将 `MEMORY_INSTRUCT.md` 的全文作为 `dsh-alice-memory:instructions` 直接带入系统提示；内容与文件相同，不是指示模型去找文件的说明。这使指引和 `AGENTS.md` 一样成为每次请求都可见的强约束文本，而非按需读取。
- 这份指引让助手知道有 Alice 记忆系统可以使用，并说明结构、按需读取、写入边界与自动维护。`MEMORY.md`、手册、会话记录等记忆正文仍只由 `alice_memory` 按需读取；`alice_memory` 工具自己的 description 也说明读取顺序。
- `MEMORY.md`、手册、会话记录等记忆正文仍只由 `alice_memory` 按需读取；插件不会把它们注入提示。

`agent/pre-step` 仍等待自动队列清空后再 `next()`，保证回合维护完成后才开始下一步。

## 指令文件边界

`~/.dsh/AGENTS.md` 和项目 `AGENTS.md` 不属于记忆目录。工具、面板 API、回合维护和闲时整理没有指向它们的写路径；提示词明确说明全局约定由用户决定，助手可以建议但未经明确授权不能修改。记忆只是辅助回忆层，必须始终遵守的规则应留在指令文件或版本控制文档中。

## 验证边界

- `test/auto-memory.test.js` 只覆盖自动维护里需要设计验证的部分：回合摘录、两字段 JSON 解析、双作用域会话记录写入、`MEMORY.md`/手册只由整理更新、增量水位、时间片新建、回合触发不重放、失败重试合并、凭据脱敏、闲时整理、立即整理（路由、去重、状态）、rollout 保留上限、关键词检索的时间排序与全局/项目混排。简单 CRUD 由存储层结构约束保证，不堆测试。
- `test/memory-store.test.js` 覆盖新布局：新 store 的 `MEMORY.md`、全局根目录 `MEMORY_INSTRUCT.md` 只创建一次且不覆盖已有内容，以及旧 `MEMORY.md` 到 handbook 时间片、旧 `memory_summary.md` 到 `MEMORY.md` 的一次性迁移。
- `test/star-map.test.js` 覆盖 `atlas` 投影：标题与摘录提取、计数、正文不外发。
- 面板和工具依赖真实 DSH Web 宿主才能验证：插件管理器安装、客户端槽位、主题、本地 API、工具声明和 GUI 交互。自动维护的最终效果依赖当前模型提供方。
- 当前不包含用量排序、多代理整合流水线、外部记忆导入、向量索引、附件、文件重命名、加密、通用自动备份或跨设备同步。
