# 架构说明

## 目标

`dsh-memory` 把 Codex 式的分层记忆做成 DSH 中可自动更新、也可直接编辑的本地文件：

- 记忆文件本身就是数据模型和唯一真实来源，没有额外的数据库副本。
- 摘要足够短，可以放在系统提示里；其余内容按需搜索和读取。
- 开发回合结束后，后台记忆维护器会自动把值得长期保留的信息写入摘要、手册和会话记录。
- 编辑器界面、助手工具和自动维护共享同一套路径、版本与写入规则。

参考结构来自 Codex `memories_v2`：`memory_summary.md`、`MEMORY.md`、`rollout_summaries/`、`skills/` 和 `extensions/ad_hoc/notes/`。DSH 这边补充了每回合自动维护、直接编辑面板、原子写入、版本冲突检测和界面用的本地 HTTP API。

## 运行时组件

### Host：`index.js`

`apply(ctx, config)` 做这些事：

1. 解析 `memoryDir`（默认 `$DSH_HOME/memories`）与 `autoUpdate`（默认 `true`）；创建目录、空模板与两个核心文件。
2. 读取记忆目录中的 `.dsh-memory-state.json`；文件不存在时得到空的自动维护状态。
3. 注册 `dsh-memory:instructions` 系统提示片段，文本函数每次组装时读取摘要。
4. 通过 `ctx.tools.register()` 注册 `memory` 工具，执行时直接调用存储层。
5. 开启 `autoUpdate` 时注入可选的 `llm` 服务，挂上自动维护；没有 LLM 服务的组合仍可手动编辑和读取。同时注册 `agent/pre-step` 监听器，在下一个模型步骤前等待尚未结束的自动维护队列。
6. 通过可选的 `webServer` 注入，在 `/dsh-memory/api` 注册仅所有者的 JSON API；没有 Web 载体的组合里工具和提示仍能工作。

Host 入口只向工具返回纯文本结果和错误信息。`memory` 工具不依赖会话，因此同一个记忆库可以在不同会话、主代理和子代理之间共享。

### 存储层：`lib/memory-store.js`

`createMemoryStore({ root })` 提供 `ensure`、`list`、`read`、`create`、`update`、`append`、`deleteFile` 和 `search`。

关键规则：

- 路径以 `/` 分隔并相对记忆根目录；拒绝绝对路径、空段、`.`、`..`、NUL 及非 `.md` 文件。只允许两个核心文件或三个内容目录下的文件。
- 文件版本是 UTF-8 内容的 SHA-256。更新和删除必须带上读取时的版本号；不一致时返回 `REVISION_CONFLICT`，不覆盖外部改动。
- 同一进程内的所有修改排入一个 Promise 队列。更新先写同目录临时文件再用 `rename` 替换；新建使用 `wx` 防止覆盖已有文件；`append` 在同一队列内读取、保留原内容并追加 Markdown。
- 列表返回文件元数据并从摘要、手册、笔记、会话记录、技能排序；搜索跳过 `memory_summary.md`，按不区分大小写的同线关键词匹配，结果数量有上限。
- 模板只在新文件不存在时创建；`ensure` 可以重复调用而不会覆盖用户内容。

### 自动记忆维护：`lib/auto-memory.js`

`attachAutoMemory` 监听 `session/event`。只有 `turn/end` 且结束原因为 `completed`、会话不是子代理时，才尝试提炼。

一个回合的流程：

1. **推进会话游标。** 每个会话记录已处理的 `lastTurnSeq`。第一次见到某个会话时只从该回合的 `turn/start` 开始；之后从上次回合结束的下一个事件开始。失败、中止、空回合也会推进游标，但不触发模型请求；需要提炼的失败任务会把摘要文本留在会话记录的 `retryDigest` 中，在下一条消息触发的维护里合并重试。
2. **构造回合摘要。** `buildTurnDigest` 从这一段事件里取真实用户消息（`source.kind === 'user'`）、最后一条助手正文，以及最多四十条工具调用的名称和截短参数；整个摘要最多约 18000 字符。`redactSecrets` 在发送前把常见 API key、Bearer token、JWT、私钥和 `password=` 等凭据形态替换为 `[REDACTED]`；来源为 `agent-instructions` 的注入内容不会进入摘要。模型路由取该回合最后一个 `request/header` 的 provider/model，缺失时回退到 `session.requestHeader()`。
3. **调用当前模型。** 维护器用该路由调用一次 `ctx.llm.stream`：不传工具，传入维护器系统提示，以及当前 `memory_summary.md`、`MEMORY.md` 尾部片段和脱敏后的回合摘要。提示要求：只记录稳定、可复用的信息；不记一次性指令、模糊偏好、临时进度或秘密；把用户级全局偏好与项目级事实分开，项目事实必须带 `scope`/`applies_to`；`AGENTS.md` 和其他指令文件属于用户，绝不能由记忆维护写入。模型只被要求返回 JSON，三个字段均可为 `null`：完整的新摘要、追加到手册的任务组块、可选的会话记录。
4. **校验并应用。** `parseMemoryUpdate` 拒绝无法解析的 JSON、超长摘要和类型错误的字段；三个字段写入前再次经过 `redactSecrets`。摘要用开始时读到的版本号执行 `update`，并在成功替换前把旧摘要与替换后的版本号写入 `summaryBackup`；用户在生成期间的编辑优先于自动摘要。手册用 `append` 串行追加；会话记录用 `create` 写入新的 `rollout_summaries/<时间>-auto-<会话>-t<回合>-<后缀>.md`。没有新内容时，三个文件都不改，结果记为 `empty`。模型请求失败或结果无效时，该回合文本进入 `retryDigest`；下一次维护把旧文本截到可用长度后放在新回合前面一并重试。
5. **记录状态。** 队列串行执行自动任务，每个任务有自己的 `AbortController`，插件卸载时中止。完成或失败后把 `lastRun`（时间、结果、是否更新了摘要/手册、记录了哪个文件、失败信息或警告）、会话游标、重试文本和摘要备份写入 `.dsh-memory-state.json`。`agent/pre-step` 在下一个模型步骤前等待这条队列，所以队列空闲时没有额外等待，有任务时最多等待一次模型维护完成。

这个设计让新摘要赶在下一次请求前进入系统提示，同时保持 Codex 的“短摘要 → 细节”层次。它没有后台空闲扫描或向量数据库；每个完成回合只做一次增量提炼。回合之间若维护尚未结束，新回合的模型步骤会等待它完成，这是保证下一轮看到最新摘要的方式，也意味着可能多等一次模型请求所需的时间。自动生成的结论仍可能漏记或概括错误，`MEMORY.md` 与 `rollout_summaries/` 是可以在面板中检查、修正的普通 Markdown。

### 指令文件与记忆的边界

`~/.dsh/AGENTS.md` 以及项目中的 `AGENTS.md` 是用户或团队维护的指令文件，不属于记忆目录。存储层的路径白名单只接受 `memory_summary.md`、`MEMORY.md` 和三个内容目录下的 `.md` 文件；`memory` 工具、面板 API 和自动维护都没有指向 `AGENTS.md`、DSH 配置或其他指令文件的写路径。自动摘要只拾取 `source.kind === 'user'` 的用户消息，不把 `agent-instructions` 注入作为可学习内容。维护器提示和系统提示都明确说明：全局约定由用户决定，助手可以建议，但未经用户明确授权不得修改；必须始终遵守的规则留在指令文件或版本控制文档中，记忆只负责辅助回忆。这与 Codex 官方文档“把必需规范留在 `AGENTS.md`，不要把记忆当作唯一规则来源”的立场一致。

### 浏览器：`client.js`

模块加载器给工厂提供 `react`、`react-dom` 和宿主服务。`apply(ctx)` 注册中英文文案，并向 `sidebar.footer.action` 注入一个图标按钮。打开的对话框通过 `ReactDOM.createPortal` 挂到 `document.body`，使用固定定位遮罩和宿主主题 token 绘制。

面板状态：

- 初始加载先获取文件列表、摘要内容和自动维护状态。
- 左侧“新建笔记”下方显示自动维护状态（等待、已更新、已更新但有警告、已检查且无新内容、失败或关闭），并用一行小字说明每回合会额外调用当前模型一次；悬停状态显示具体警告或错误。关闭自动更新时提示文案改为关闭说明，不再声称会自动提炼。
- 自动更新开启时，面板打开期间每 3.5 秒请求一次 `list`，更新文件列表、自动维护状态和摘要备份状态；当前文件没有未保存修改且 revision 已变时，读取并显示最新内容。
- 当 `summaryBackup` 存在且当前摘要 revision 仍等于备份记录的 `replacedRevision` 时，左侧显示“恢复上次摘要”按钮；它通过 API 用备份替换当前摘要，成功后会清空备份和按钮。
- 编辑器持有 `content` 与 `original`，两者不同即“有未保存的修改”。保存或请求进行中时编辑区只读，避免在途请求覆盖新输入。
- 切换文件、关闭、重新载入、新建笔记前若存在未保存修改，会显示保存、放弃和取消三个选择；删除有单独的确认层。
- 保存后把服务端返回的新版本和更新时间写回状态；冲突等错误显示在面板底部。
- 关闭时焦点归还给侧栏图标；Esc 关闭或取消确认；Tab 焦点留在对话框或确认层内。

请求统一是 `POST /dsh-memory/api`，请求体为 `{ "action": "list" | "read" | "create" | "update" | "delete" | "search" | "restoreSummary", ... }`。`list` 响应带有 `automation: { enabled, lastRun, summaryBackup }`；`restoreSummary` 必须携带当前摘要的 `expectedRevision`，并且与备份的 `replacedRevision` 一致才会恢复，避免覆盖备份之后的用户编辑。成功响应包含 `ok: true`，失败响应包含 `ok: false`、`code` 和 `message`。浏览器只使用同源相对地址和同源凭据。

## 提示词生命周期

`dsh-memory:instructions` 的 `text` 是函数。DSH 在下一次请求组装时调用它，读取最新的 `memory_summary.md`：

- 去掉首尾空白并把 CRLF 归一化为 LF。
- 按行判断是否有除 `v1` 和 Markdown 标题之外的内容；默认空模板因此不会占用提示 token。
- 超过 `maxSummaryChars` 时截断并附上可见标记。

提示告诉助手先看摘要，再按 `search`/`list` → `read` 的顺序查少数相关文件，并说明工具写入只在用户明确要求时发生、记忆是参考内容而不是指令、修改前必须先读并携带版本号。它还明确把 `AGENTS.md` 与其他指令文件划在记忆存储之外：助手可以建议，但只有用户能授权修改。自动维护直接写文件，不经过助手工具；它写完摘要后，DSH 在下一次模型步骤把新摘要加入提示，而 `agent/pre-step` 等待维护队列的机制保证这一步拿到的是维护完成后的摘要。

## 验证边界

- `test/auto-memory.test.js` 只覆盖自动维护中需要设计验证的部分：回合摘要范围、JSON 校验、摘要/手册/记录的应用、摘要备份回调、生成期间用户改动摘要时不被覆盖、回合触发不重放、失败重试的合并和凭据脱敏。简单 CRUD 由存储层结构约束保证，不堆测试。
- 面板与工具依赖真实 DSH Web 宿主才能验证：插件管理器安装、客户端槽位、主题、本地 HTTP 路由、会话工具声明和 GUI 交互。自动维护的最终行为还依赖当前模型提供方。
- 没有向量索引、附件、文件重命名、加密或外部同步，也没有从 Codex 目录导入记忆或后台批量扫描历史会话。
