# 项目维护约定

`README.md` 和 `docs/ARCHITECTURE.md` 描述当前实现；改变行为、配置、文件结构或接口时立即同步它们。

## 结构

- `index.js`：Host 插件入口。解析两个作用域、注册系统提示、`alice_memory` 工具、面板 API，并挂接自动维护。
- `lib/memory-store.js`：单个作用域的记忆文件存储层；路径规则、版本号、原子写入、追加和搜索。
- `lib/memory-instructions.js`：唯一全局 `MEMORY_INSTRUCT.md` 的默认模板，以及仅当它不存在时创建文件。
- `lib/auto-memory.js`：双作用域回合提炼、闲时整理、状态文件、脱敏、回合记录、JSON 解析、备份和重试。
- `lib/project-root.js`：会话 cwd 到项目根的共享解析规则。
- `client.js`：浏览器半边；设置里的 Alice Memory 页面、导航图标和记忆星图。只依赖模块加载器提供的 `react`。
- `locale/*.json`：插件管理器中的标题与说明；`client.js` 内的 `EN`/`ZH` 是面板界面文案。
- `test/auto-memory.test.js`、`test/memory-store.test.js`、`test/star-map.test.js`：只验证需要设计验证的行为和结构约束；不要给简单 CRUD 加测试。
- `icon.svg`：插件管理器图标；面板内另有同主题的内联轮廓图标。

## 约束

- 产品名、包名、bundle 行 id、客户端模块 id 和 locale 命名空间是 `dsh-alice-memory`；工具名是 `alice_memory`。面向用户的标题是“爱丽丝记忆”/`Alice Memory`。DSH 社区插件遵循 `dsh-*` 命名约定，DSH 自身标识必须带这个前缀；数据目录名仍按约定使用 `alice-memory-v2`。
- 不声明 `engines.dsh` 安装版本门槛；插件会随 DSH 持续更新。没有构建步骤，不添加打包器或前端框架。Host 不能从本地链接目录解析 DSH 安装的私有包，所以不导出依赖 `@deepseek-ai/schemastery` 的 Config；`config` 在 `apply` 中手工校验。
- 默认全局记忆根目录是 `$DSH_HOME/alice-memory-v2`；项目记忆根目录是 `<项目根>/.deepseek-harness/alice-memory-v2`。项目根由会话 cwd 向上查找最近的 `.git` 或 `.deepseek-harness`，否则使用 cwd。启动时只 `ensure()` 全局 store；项目 store 按需加载。
- 两个作用域使用同一套记忆结构：`MEMORY.md`（当前概览）、`handbook/`（时间片）、`rollout_summaries/`、`skills/`、`extensions/ad_hoc/notes/`。`MEMORY_INSTRUCT.md` 只在全局记忆根目录有一份，由 `index.js` 的 systemPrompt section 在每次请求时读取全文并直接注入；不要复制到项目，也不要按作用域注入。每个作用域的状态在 `.alice-memory-state.json`；不要另建隐藏数据库作为记忆副本。全局状态额外保存 `projects` 注册表和最近模型路由。
- 所有记忆写入都经过 `lib/memory-store.js`；`update`/`deleteFile` 必须校验 `expectedRevision`，核心文件不能删除；单文件上限 256 KiB。项目目录建议由使用方加入 `.gitignore`，不要自动改别人的 `.gitignore`。
- `AGENTS.md`（尤其 `~/.dsh/AGENTS.md`）、其他指令文件和 DSH 配置归用户所有：助手可以建议，但未经用户明确授权不能修改，记忆系统没有写入它们的路径。不要把 `AGENTS.md` 或 `agent-instructions` 注入当作可学习输入；系统提示和自动维护提示都要保留这条边界。必须始终遵守的规则留在指令文件或版本控制文档中。
- 自动回合维护默认开启（`autoUpdate: true`）。在非子代理会话的已完成 `turn/end` 上，用该回合最后的 `request/header` 的 provider/model 调用一次 `ctx.llm.stream`（`purpose: 'alice-memory'`）；只读取 `source.kind === 'user'` 的用户消息、最后助手正文和截短的工具调用。模型只返回 `global_rollout_summary`、`project_rollout_summary` 两个字段；提示要求两边使用相同规则，只按作用域区分全局与项目，排除临时进度、猜测、原始日志、敏感信息和完全重复的内容。
- 发送给模型的回合摘录和模型输出都必须经过 `redactSecrets`。不要未经审查就放宽到不脱敏。回合记录用 `store.create` 写入对应作用域的 `rollout_summaries/`；失败时把合并后的摘录放回会话记录的 `retryDigest`，下一次维护合并重试。回合维护不写 `MEMORY.md` 或手册。
- 整理（闲时与手动共用 `runConsolidation`）：读取该作用域的 `MEMORY.md`、近期 `handbook/` 时间片摘录和 `lastConsolidatedAt` 之后的新增 `rollout_summaries/`；模型返回 `overview`（完整替换 `MEMORY.md`，可空）和 `handbook`（一个**新的**时间片，可空）。`overview` 以 revision 条件替换，替换前把旧内容和最新 revision 写入 `overviewBackup`；`handbook` 只用 `create` 新建，不覆盖旧片。没有新记录时不调用模型。只有 `outcome !== 'error'` 才推进 `lastConsolidatedAt`、清 `dirty`；只有概览更新遇到 revision 冲突时返回带 `warning` 的 `outcome: 'error'`，保留待重试状态。
- 闲时整理：用 `setInterval` 每分钟检查；通过 `session/event` 的 `turn/start`、`turn/end` 跟踪活动回合，并用最近会话事件时间判断空闲；启动时从状态文件里 `sessions[*].updatedAt` 的最大值恢复基线，不能从 0 重新等。只有 `autoUpdate` 开启、无活动回合、空闲达到 `idleMinutes`（默认 60，范围 0..1440，`0` 关闭）并且在“梁文谷”时段时（`idleOffPeakOnly` 默认 true；北京时间工作日 09:00–12:00、14:00–18:00 为峰，其余和周末为谷；峰时只等待，不能标记已处理），才为 `dirty` 作用域调用模型。失败保留待整理但同一安静周期不反复调用。`autoUpdate: false` 时不启动定时器。
- 项目根解析使用 `lib/project-root.js` 的 `resolveProjectRoot`；自动维护直接调用共享实现，不要经可漏接的回调或 `vault` 属性转交。
- 自动任务用串行队列和每个任务的 `AbortController`，卸载时中止并清除定时器。不要用 `agent.followup()` 触发维护，也不要让后台维护进入对话记录。`agent/pre-step` 必须等待自动维护队列清空后再调用 `next()`，保证下一轮提示拿到最新概览；队列空闲时无额外延迟。
- 浏览器入口向 `settings.section` 注册 Alice Memory 设置页（id `alice-memory`），并向相同 id 的 `settings.section.icon` 注册脑形图标；星图另有 `main` 面板与 `sidebar.panellist` 入口。设置页要遵守设置内容栏宽度，不创建全屏遮罩或自带关闭按钮。编辑停止约 1.2 秒后自动保存；改用设置页关闭时仍须保证未保存内容有合理保护。
- 面板 API 固定为 `POST /dsh-alice-memory/api`，`auth: 'required'`，检查 `peer.principal.kind === 'owner'`，只接受 `application/json`。`catalog` 不需要 scope；其他操作必须传入 `"global"` 或已经注册的项目路径；不得接受未注册路径以阻止任意写入。变更成功后把该作用域 `dirty` 置真并保存状态。API 使用 `overviewBackup`、`restoreOverview`、`overviewUpdated` 等概览命名。
- 面板颜色只使用 Host 的 `--dsw-alias-*`、`--dsw-specific-*` 主题 token（可搭配 `color-mix`），不要写死十六进制或 `rgba`；图标例外。文案同时更新 `EN` 和 `ZH`。不要导入 DSH Client 包或读取其他插件 DOM。
- 除 `ctx.llm.stream` 的自动维护请求外，不发起外部网络请求。不要自动导入外部产品记忆或做跨设备同步。
- 非测试驱动：简单 CRUD 靠结构约束和实际使用验证，不加成组测试。改动自动维护、双库作用域或闲时整理时运行 `node --check` 和相关 `node --test`；界面改动实际走一次主流程即可。
