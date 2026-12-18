# 项目维护约定

`README.md` 和 `docs/ARCHITECTURE.md` 描述当前实现；改变行为、配置、文件结构或接口时立即同步它们。

## 结构

- `index.js`：Host 插件入口。注册系统提示片段、`memory` 工具，以及可选的本地 HTTP 面板 API。
- `lib/memory-store.js`：记忆文件存储层；路径规则、版本号、原子写入和搜索都在这里。
- `lib/auto-memory.js`：每个完成回合后的自动记忆维护；会话游标、状态文件、回合摘要、模型 JSON 解析、摘要/手册/会话记录的更新都在这里。
- `client.js`：浏览器半边；侧栏图标和记忆面板。只依赖模块加载器提供的 `react` 与 `react-dom`。
- `locale/*.json`：插件管理器里的标题与说明；`client.js` 内的 `EN`/`ZH` 是面板界面文案。
- `test/auto-memory.test.js`：只验证自动维护中值得设计验证的部分：回合摘要、JSON 解析、并发保护、回合触发与不重放、失败重试的合并、摘要备份回调、输入/输出凭据脱敏和一次完整的写入结果。不要给简单 CRUD 加一排测试。
- `icon.svg`：插件管理器图标，同时被 README 引用；面板内另有同主题的内联轮廓图标。

## 约束

- 目标 DSH 版本为 `0.3.0-rc.4`；`engines.dsh` 为 `^0.3.0-rc.4`。没有构建步骤，不添加打包器或前端框架。Host 包不能从本地链接目录解析 DSH 安装里的私有包，所以不导出依赖 `@deepseek-ai/schemastery` 的 Config；`config` 字段在 `apply` 中手工校验。
- `memory_summary.md`、`MEMORY.md`、`rollout_summaries/`、`skills/`、`extensions/ad_hoc/notes/` 是唯一记忆结构。不要另建隐藏数据库作为第二份真实来源。
- 所有写入都经过 `lib/memory-store.js`；`update` 和 `deleteFile` 必须校验 `expectedRevision`，核心文件不能删除。写文件上限 256 KiB。
- 自动维护默认开启（`autoUpdate: true`）。它在 `session/event` 的已完成 `turn/end` 上读取新事件，用该回合最后的 `request/header` 中的 provider/model 调一次 `ctx.llm.stream`；只处理非子代理会话，失败和中止的回合只推进游标。
- 自动维护的模型输出只能是 JSON：`summary`（完整新摘要）、`handbook_entry`（追加到 `MEMORY.md`）、`rollout_summary`（新文件）。没有新内容时三者都为 `null`；错误解析、超长摘要和占位字段不能写入。摘要使用 `expectedRevision`，手册用 `store.append` 串行追加，会话记录用 `store.create` 写入新文件。
- `AGENTS.md`（尤其是 `~/.dsh/AGENTS.md`）、其他指令文件和 DSH 配置归用户所有：助手可以建议，但未经用户明确授权不能修改，记忆系统本身没有写入它们的路径。不要把 `AGENTS.md` 或 `agent-instructions` 注入当成可学习的记忆输入；系统提示和自动维护提示都要保留这条边界。必须始终遵守的规则留在指令文件或版本控制文档中。
- 自动维护提示要求区分全局用户级偏好与项目级事实：项目事实写入带 `scope`/`applies_to` 的手册块或会话记录，不能把单个项目细节升格为全局画像；一次性/临时指令、模糊偏好和敏感信息不应保存。发送给维护器的回合摘要和模型输出的三个字段都要经过 `redactSecrets`；不要为了少写代码而绕过这层脱敏。
- 摘要被自动替换前必须把旧内容和替换后的 revision 写入 `summaryBackup`；列表 API 返回备份元数据，`restoreSummary` 只有在当前摘要仍等于 `replacedRevision` 时才能恢复，成功后清空备份。不要把备份写成可见的记忆 `.md` 文件。
- 会话游标、最近一次维护结果、`summaryBackup` 与失败重试文本 `retryDigest` 都在 `.dsh-memory-state.json`；不要把它放进可检索的 `.md` 列表，也不要让助手读取它。重载不能重放已经处理过的回合；维护失败时该回合必须保留到下一次维护合并重试，不能被静默跳过。
- 自动任务使用串行队列和 AbortController；卸载时中止在途请求。避免用定时轮询或 `agent.followup()` 触发维护，也不要让后台维护进入对话记录。`agent/pre-step` 必须等待自动维护队列清空后再调用 `next()`，这样下一轮提示拿到最新摘要；队列空闲时无额外延迟。
- `memory_summary.md` 每次提示组装时同步读取；只在有正文时注入，并受 `maxSummaryChars` 限制。修改后下一次模型步骤生效。
- 面板 API 固定为 `POST /dsh-memory/api`，`auth: 'required'`，处理器检查 `peer.principal.kind === 'owner'`；只接受 `application/json`。
- 面板颜色只使用 Host 的 `--dsw-alias-*`、`--dsw-specific-*` 主题 token（可以配合 `color-mix`），不要写死十六进制或 `rgba` 颜色；图标是例外。
- 面向用户的文案同时更新 `EN` 与 `ZH`。不要引用其他插件的 DOM 或组件，也不要导入 DSH 的 Client 包。
- 自动更新开启时，面板必须显著说明每回合会额外调用当前模型一次；关闭时不要显示会触发模型的说明。面板打开期间允许为刷新自动维护状态做轻量轮询（3.5 秒），但不得覆盖用户的未保存编辑。状态文字要区分警告、失败和部分更新，并提供摘要备份的一键恢复入口。
- 除本次自动维护的模型请求外，不发起外部网络请求。不要再加入自动从 Codex 目录导入或跨设备同步。
- 不以测试驱动开发：简单 CRUD 不需要成组测试，靠结构约束和实际使用验证。改动自动维护逻辑时运行 `node --check` 和 `node --test` 中与自动维护有关的用例；界面改动只需实际走一次主流程。
