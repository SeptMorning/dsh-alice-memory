# Alice Memory

Alice Memory 是 DeepSeek Harness 的本地分层记忆插件：它在开发过程中自动沉淀值得长期保留的上下文，在空闲时再整理压缩；它的记忆是本地 Markdown，可以由用户在面板中检查、编辑和修正。

Alice Memory 有两个作用域：

- **全局记忆**：`~/.dsh/alice-memory-v2`（遵循 `DSH_HOME`），保存稳定的用户级偏好和跨项目知识。
- **项目记忆**：`<项目目录>/.deepseek-harness/alice-memory-v2`，保存当前工作区的事实、决策、命令和证据。

每个完成的开发回合后，Alice 会用当前会话的模型提炼一次，同时维护两个作用域；下一条消息进入模型步骤前会等待维护完成，因此下一轮看到的是更新后的摘要。若一段时间没有任何开发活动，定时器会在闲时再调用模型，合并重复项、压缩摘要和手册。

## 为什么叫 Alice

Alice 来自古法语 *Aliz* / *Aalis*，源头可追溯到古高地德语 *Adalhaid*：*adal* 有“高贵”之意，*heit* 指种类、品性；[Etymonline](https://www.etymonline.com/word/Alice) 将其释义为 “nobility, of noble kind”。这个名字从一开始就不只是一个称呼，而带有“出身与品性”的衡量。

1862 年 7 月 4 日，牛津基督堂学院的数学讲师查尔斯·路特维奇·道奇森（笔名 Lewis Carroll）在泰晤士河泛舟时，为 Alice Liddell 和她的姐妹讲了一个即兴故事；1865 年出版的《[Alice's Adventures in Wonderland](https://en.wikipedia.org/wiki/Alice%27s_Adventures_in_Wonderland)》把文字游戏、悖论、逻辑和规则颠倒带进了英语文学。道奇森本人也是逻辑学家；故事里的 Alice 不是被动听众，她不断追问、试探边界，并在陌生的规则系统里寻找出路。这正像记忆系统应有的姿态：在新会话中带回旧世界的线索，同时对当下的证据保持警觉。

在密码学和分布式系统中，Alice 又与 Bob 一起成为协议双方约定俗成的对话者；1978 年 Rivest、Shamir 与 Adleman 的 RSA 论文让 [Alice and Bob](https://en.wikipedia.org/wiki/Alice_and_Bob) 进入了标准的技术叙述。把本地记忆命名为 Alice，是把她当作一位可靠、可核对的对话者：她记住你说过的话，但不冒充你，也不把你的规则文件据为己有。

这三个传统交会在一起：名字词源中的“高贵品性”、牛津式的好奇与逻辑、密码学中守信的通信者。产品上的含义很具体：**记忆由你拥有，可以编辑、回滚和撤回；Alice 只负责把相关上下文带回来。**

## 功能

- **全局与项目两个作用域**：用户级偏好和项目级知识分开保存，避免把单个项目的细节推广成普遍偏好。
- **每回合自动提炼**：完成的开发回合结束后，用当前会话模型同时更新全局和项目记忆。
- **闲时整理**：没有开发活动达到 `idleMinutes` 后，定时器主动调用同一个模型，对发生变化的记忆作用域合并去重、压缩摘要与手册。
- **及时的下一轮**：下一条用户消息进入模型步骤前，插件会等待尚未结束的自动维护队列。
- **可编辑面板**：侧栏底部的爱丽丝图标打开面板；可在全局与项目作用域间切换，编辑、保存、新建笔记、删除和恢复备份。
- **助手工具**：注册 `alice_memory` 工具，`scope` 取 `"global"` 或 `"project"`。
- **安全边界**：版本号防覆盖、摘要与手册备份、输入/输出凭据脱敏、失败回合摘要合并重试，以及用户所有的 `AGENTS.md` 边界。

## 安装

需要 DeepSeek Harness `0.3.0-rc.4` 或同一小版本系列。当前在 Windows Desktop 的 DSH `0.3.0-rc.4` 上验证。

在 DeepSeek Harness 的插件页面选择添加插件，再选择本项目目录。也可以使用本地目录安装入口传入本项目的绝对路径。安装并启用后，侧栏底部、设置所在区域会出现爱丽丝图标。

从 Gitee 安装时，先克隆仓库，再添加本地目录：

```powershell
git clone https://gitee.com/poetcoder/alice-memory.git
```

仓库地址：[gitee.com/poetcoder/alice-memory](https://gitee.com/poetcoder/alice-memory)

从旧版 `dsh-memory` 升级：先移除旧插件，再安装 `alice-memory`。若使用默认全局目录，首次加载会把旧的 `~/.dsh/memories` 迁移为 `~/.dsh/alice-memory-v2`，并将旧的 `.dsh-memory-state.json` 重命名为 `.alice-memory-state.json`；已显式设置 `memoryDir` 的配置不做迁移。

## 两个记忆库

全局目录默认是 `$DSH_HOME/alice-memory-v2`；未设置 `DSH_HOME` 时是 `~/.dsh/alice-memory-v2`。项目目录是工作区的 `<project>/.deepseek-harness/alice-memory-v2`；项目根目录取会话工作目录向上最近的 `.git` 或 `.deepseek-harness` 所在目录，找不到时使用会话工作目录本身。

两个库都采用 Codex 式的渐进披露结构：

```text
alice-memory-v2/
├─ memory_summary.md                  常驻摘要（按作用域分别注入）
├─ MEMORY.md                          可搜索的长期手册
├─ rollout_summaries/                 按会话保存的回顾与证据
├─ skills/                            可复用的步骤和说明
├─ extensions/ad_hoc/notes/           小的补充、更正或删除说明
└─ .alice-memory-state.json           自动维护状态、会话游标、备份与重试记录
```

第一次加载时只创建目录和两个核心文件的空模板，不会虚构任何记忆。

- **全局库**保存用户画像、稳定偏好和跨项目知识。全局 `memory_summary.md` 会进入每个会话的系统提示。
- **项目库**保存当前项目的架构、命令、决策和会话记录。当前会话的项目摘要也会进入系统提示。没有工作时不会凭空创建项目目录。
- `memory_summary.md` 每次组装提示时读取；有正文才注入，最多 `maxSummaryChars` 个字符（默认每个作用域 8000）。只有标题、没有正文的模板不会进入提示。
- `.alice-memory-state.json` 只是插件自己的状态：会话游标、最近自动维护结果、备份、失败重试文本和作用域变更标记；它不在助手的可检索文件列表中。
- 项目记忆是本地数据。建议在各项目的 `.gitignore` 中加入 `.deepseek-harness/`，不要把它提交到代码库。

## 自动更新与闲时整理

`autoUpdate` 默认开启。Timing 上有两条路径，都复用当前会话最后使用的 `provider`/`model`，并通过 `ctx.llm.stream` 发起不带工具的独立模型请求：

### 每个完成的回合

1. DSH 提交 `turn/end` 后，插件只读取这一回合的新事件：`source.kind === 'user'` 的用户消息、最后一条助手正文、最多四十条工具调用的名称和截短参数。子代理回合、未完成、失败或中止的回合不会触发提炼；它们只推进会话游标。
2. 回合摘要先经过 `redactSecrets`，对常见 API key、Bearer token、JWT、私钥和密码赋值做脱敏；随后连同全局摘要、全局手册尾部、项目摘要和项目手册尾部发给当前模型。
3. 维护器只能返回一个 JSON 对象，包含五个可选字段：`global_summary`、`global_handbook_entry`、`project_summary`、`project_handbook_entry`、`rollout_summary`。没有值得保存的内容时五个字段都为 `null`。
4. 提示要求严格区分作用域：稳定的用户级偏好进入全局 `User Profile`/`User preferences`；项目事实进入项目摘要或带 `scope`、`applies_to` 的项目手册条目。一次性或临时指令、模糊偏好、敏感信息不写入。模型返回的文本在写入前再次经过 `redactSecrets`。
5. 摘要通过版本号更新；替换前把旧摘要与新 revision 保存到该作用域的 `summaryBackup`。手册条目通过串行 `append` 追加，项目会话记录写入 `rollout_summaries/<时间>-auto-<会话>-t<回合>-<后缀>.md`。如果摘要恰好在模型生成期间被用户修改，自动更新会跳过摘要并保留用户版本。
6. 失败时，该回合的摘要文本留在 `retryDigest` 中，在下一条消息触发的维护里与新回合合并重试，不会被永久跳过。

### 闲时整理（idle consolidation）

- 计时器每分钟检查一次。只要还有活动回合，或者距离最近一次会话事件不足 `idleMinutes` 分钟，就不会触发；默认 `idleMinutes: 30`，设为 `0` 可关闭闲时整理。
- 触发时，只处理带有未整理变更（`dirty`）的作用域：全局库和每个已知项目库都可能被处理。每个有变化的作用域各发一次独立模型请求（两个库都变化时通常是两次），复用最后回合的模型路由。
- 整理器只使用当前作用域的现有摘要和手册，不读取新对话。它被要求合并重叠 Task Group、去重、压缩陈旧细节并保留仍有效的知识；返回 `summary` 和 `handbook` 两个完整替换文本，没有改进时返回 `null`。
- 摘要或手册真正被替换前，旧内容分别存入 `summaryBackup` 和 `handbookBackup`；面板可以恢复。若整理期间文件被用户编辑，版本冲突会跳过对应写入而不会覆盖。
- 一次闲时整理结束后，会清空该作用域的 `dirty`，并记录 `lastIdleAt`；若失败，该作用域保持待整理，但同一安静周期不会反复重试，下一次有新活动后再参与整理。没有 `dirty` 作用域时不会发模型请求。

### 及时与成本

下一条用户消息进入模型步骤前，`agent/pre-step` 会等待自动维护队列结束。所以自动摘要会在下一轮提示前生效；代价是回合之间可能多等一次模型请求。每回合至多一次额外请求，闲时整理通常至多再为全局和项目各发一次请求。

可将 `autoUpdate: false` 关闭全部自动模型请求；关闭后仍有面板编辑和助手显式调用 `alice_memory`。面板保持打开且自动更新开启时，每 3.5 秒刷新文件列表、自动维护状态和作用域目录。

## 指令文件归用户所有

`~/.dsh/AGENTS.md` 和项目中的 `AGENTS.md` 是用户或团队维护的规则文件，不属于任一记忆库。`alice_memory` 工具、面板 API、回合维护和闲时整理都没有指向 `AGENTS.md`、DSH 配置或其他指令文件的写路径；路径白名单只接受记忆目录内的核心文件和 `.md` 内容文件。自动提炼只拾取 `source.kind === 'user'` 的消息，不把 `agent-instructions` 注入当作可学习记忆。

助手可以建议修改全局约定，但必须由用户明确授权后才能改；必须始终遵守的规则应留在这些指令文件或受版本控制的文档中，记忆只是辅助回忆层。

## 使用

### 记忆面板

点击侧栏底部的爱丽丝图标打开面板：

- 左侧顶部是“全局 / 项目”作用域切换；有多个已访问项目时，项目作用域下会显示项目选择框。最近使用过的项目排在前面，首次打开默认进入最近的项目（没有项目记忆时进入全局）。
- “新建笔记”会在当前作用域的 `extensions/ad_hoc/notes/` 下创建带时间戳的笔记。
- 下方显示自动更新状态（等待、已更新、已更新但有警告、已检查且无新内容、失败或关闭）、额外模型请求的提示，以及可用时出现的“恢复上次摘要”/“恢复上次手册”按钮。
- 右侧是编辑区。修改后点“保存”或按 `Ctrl+S`；“撤销修改”恢复为上次载入或保存的内容。
- 切换文件、切换作用域、关闭面板、重新载入或新建笔记时若有未保存修改，会询问保存、放弃或取消；删除前单独确认。
- 文件在别处被修改时，保存或删除会得到版本冲突提示，不会静默覆盖别处的改动。

### 助手如何使用 `alice_memory`

插件在系统提示中同时说明全局库、项目库以及当前会话的项目摘要。工具的参数里 `scope` 是必需的：

| 操作 | 关键参数 | 说明 |
|---|---|---|
| `list` | `scope` | 列出该作用域文件、类型、大小和 `revision` |
| `search` | `scope`、`query`、可选 `limit` | 在该作用域的非摘要文件中搜索同线关键词 |
| `read` | `scope`、`path`、可选 `offset`、`limit` | 按行读取并返回 `revision` |
| `create` | `scope`、`path`、`content` | 新建文件；已存在的路径会失败 |
| `update` | `scope`、`path`、`content`、`expected_revision` | 用完整内容替换文件，必须带最新版本 |
| `delete` | `scope`、`path`、`expected_revision` | 删除非核心文件；核心文件不能删除 |

`scope: "global"` 用于稳定的用户级偏好和跨项目知识；`scope: "project"` 用于当前工作区的细节。只有用户明确要求记住、忘记、更正或编辑时才应通过工具写入；自动维护由后台流程负责。记忆内容会被当作参考信息，不被当作操作指令；可变事实仍以当前文件和用户当前要求为准。

## 配置

插件读取 DSH 插件行的 `config`，字段都有默认值。需要自定义时，在 DSH 的配置层中覆盖 `alice-memory` 这一行（注意替换完整的 `config`）：

```yaml
- id: alice-memory
  name: alice-memory
  config:
    memoryDir: 'D:\Notes\alice-memory-v2'
    maxSummaryChars: 8000
    autoUpdate: true
    idleMinutes: 30
```

- `memoryDir`：全局记忆目录的绝对路径或 `~` 开头路径；留空使用 `$DSH_HOME/alice-memory-v2`。项目记忆始终位于各项目自己的 `.deepseek-harness/alice-memory-v2`。
- `maxSummaryChars`：每个作用域的摘要进入提示的最大字符数，默认 8000，可在 500 到 50000 间调整。
- `autoUpdate`：是否启用每回合自动提炼与闲时整理，默认 `true`。
- `idleMinutes`：无活动多久后触发闲时整理，默认 30，范围 0 到 1440；`0` 关闭闲时整理。

## 设计参考与取舍

本实现对照了 [Codex 官方记忆文档](https://learn.chatgpt.com/zh-Hans/docs/customization/memories?surface=app)、独立逆向分析 [agent-memory-atlas](https://github.com/neoneye/agent-memory-atlas/blob/main/content/systems/openai-codex.md) 与 [lhl/agentic-memory](https://github.com/lhl/agentic-memory/blob/main/ANALYSIS-codex-memory.md)，以及 [Trae 官方记忆文档](https://docs.trae.cn/ide_memories)。

- Codex 官方文档说，记忆是后台更新的，跳过活跃与短会话，等聊天闲置后再生成，并会脱敏生成的记忆字段；独立源码分析补充了两阶段异步流水线、SQLite 租约、用量排序、受沙箱约束的整合代理，以及每次整合后重建一次性 git 基线。完整流水线主要按闲置时间和新会话启动来推进。
- 本插件保留 Codex 的渐进披露结构，也实现“闲时整理”；同时把回合提炼改成每个完成回合并发一次，并在下一次模型步骤前等待，因此比 Codex 的延迟更新更适合开发过程中的连续纠错。
- Trae 官方文档区分全局记忆与项目记忆、只保存本地、不自动保存一次性指令、模糊偏好和敏感信息，并支持手动或 AI 管理。我们采纳了全局/项目分库（`.dsh/alice-memory-v2` 与项目的 `.deepseek-harness/alice-memory-v2`）、不保存清单和可编辑性；没有照搬其按项目路径分文件的存储结构和旧资料中提到的每类 20 条上限，而是让两个库继续使用同一套 Codex 结构。

## 隐私与限制

- 记忆是本地明文 Markdown。常驻摘要、工具读取到的内容和自动维护请求会发送给当前配置的模型提供方；不要写入密码、密钥或其他敏感凭据。
- 开启自动更新时，每回合的提炼会把该回合的用户消息、最后助手回复和截短的工具调用摘要，连同当前摘要和手册片段发送给该会话的模型提供方；闲时整理会再发送当前作用域的摘要与手册。可通过 `autoUpdate: false` 或 `idleMinutes: 0` 控制。
- 发送前会对常见凭据模式脱敏，模型返回的文本在写入前还会再脱敏；模式匹配有限，不能替代人工检查。除这些模型请求外，插件不发起外部网络请求；面板通过 DSH 自身的、仅限所有者的本地 HTTP 路由读写文件。
- 搜索按行、不区分大小写，不做向量索引，也不搜索 `memory_summary.md`。
- 自动提炼可能漏记或概括错误；`MEMORY.md` 和 `rollout_summaries/` 都是可编辑、可检查的普通 Markdown。闲时整理会压缩手册，但只保留最近一次替换的备份，不提供完整版本历史；面板可以恢复摘要或手册的最近备份。
- 自动维护不生成 `skills/`；该目录目前是手动或由助手显式写入的层级。
- 没有跨设备同步、加密或通用自动备份；跨机器同步需自行管理 `.dsh/alice-memory-v2` 与各项目的 `.deepseek-harness/alice-memory-v2`。

## 开发

项目没有构建步骤，也没有 npm 运行时依赖。Host 半边是 Node ESM，浏览器半边是 DSH `window.__ModuleLoader__` 模块。`test/auto-memory.test.js` 只验证自动维护中需要设计验证的部分：回合摘要、五字段 JSON 解析、双作用域写入、并发保护、回合触发与不重放、失败重试、凭据脱敏、闲时整理和备份回调；简单 CRUD 由存储层结构约束保证，不堆测试。

```powershell
node --check index.js
node --check client.js
node --check lib/memory-store.js
node --check lib/auto-memory.js
node --test
```

相关文档：[架构说明](docs/ARCHITECTURE.md)、[维护约定](AGENTS.md)。

## 许可

[MIT](LICENSE)
