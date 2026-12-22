# Alice Memory

**为 Agent 提供持久的分层记忆 · Make Harness Persistent Again · `dsh-alice-memory`**

Alice Memory 为 Agent 提供持久的分层记忆：会话记录滚动存档，整理后生成按时间分片的长期手册并更新 `MEMORY.md` 概览；记忆不会每轮灌入提示，Agent 需要时再按关键词检索、按时间从新到旧读取。它支持全局与项目作用域，所有记忆都是本地可读、可改的 Markdown 文件。

记忆由你拥有：普通 Markdown 文件，可以阅读、编辑、回滚，也可以随时关闭自动维护。

## 安装

插件通过 DeepSeek Harness 内置的插件页安装，不需要命令行。

1. 打开 DeepSeek Harness 左侧的「插件」，点右上角「添加插件」，选择「安装第三方插件」。

   ![插件页：添加插件 → 安装第三方插件](docs/images/install-step-1.png)

2. 在「添加插件」的输入框里粘贴下面的仓库地址，按需选择「安装源」，然后点「安装」。

   ![添加插件：粘贴仓库地址](docs/images/install-step-2.png)

- Gitee（国内访问更稳）：`https://gitee.com/poetcoder/dsh-alice-memory.git`
- GitHub：`https://github.com/SeptMorning/dsh-alice-memory.git`

如果 GitHub 访问慢，可以在「安装源」里选择「中国大陆镜像源」。装好后启用插件，再到 **设置 → 爱丽丝记忆** 打开记忆设置页。插件不设置 DSH 版本门槛。

仓库与插件 id 仍为 `dsh-alice-memory`；npm 包名是 `dsh-alice-memories`，避免与已有的 npm 包 `dsh-alice-memory` 冲突。浏览器端 `__ModuleLoader__.load` 的模块 id 跟随 npm 包名使用 `dsh-alice-memories`；插件 id、locale 命名空间与 API 路由仍为 `dsh-alice-memory`。

记忆保存在数据目录，不在插件安装目录；卸载或重装插件不会删除已有记忆（见[卸载与重装](#卸载与重装)）。

## 记忆星图

安装并启用后，左侧栏会出现「爱丽丝的记忆星图」。它把当前作用域的记忆画成一张可以漫游的夜色星图：

![爱丽丝的记忆星图](docs/images/starmap.png)

- **此刻**是中心的 `MEMORY.md` 概览；金色的**长期手册**时间片沿螺旋向外展开，越远越早。
- **会话记录**按时间聚在最近的手册旁边，成为很淡的星尘；**技能**和**便笺**在更外层的星座里。
- 拖拽漫游、滚轮缩放，点一颗星看标题、摘录和全文。右上角搜索会在主机上的记忆正文里找关键词，命中的星星会亮起来。
- 底部图例可以按类型显示或隐藏。星图只读，不改变任何记忆。
- 星图右上角的「记忆设置」直接打开现有设置页的「爱丽丝记忆」分区；旧设置页和编辑数据完全不变。

星图每次打开只读取当前作用域。切到全局或其他项目，就是另一片记忆星空。

## 名字

在密码学与分布式系统中，Alice 与 Bob 是协议双方约定俗成的名字。1978 年 Rivest、Shamir 与 Adleman 的 RSA 论文用 [Alice 和 Bob](https://en.wikipedia.org/wiki/Alice_and_Bob) 来讲解公钥密码体制，此后这对名字成为技术文献中表示通信双方的惯例。Alice Memory 借用这个意象：Alice 是可信赖的对话参与方，负责把相关上下文带回来；记忆本身仍由用户拥有，不替代当前事实或指令。

## 设计原则

- **两个作用域**：全局与项目记忆结构和维护规则完全相同，只是作用域不同；全局适合跨项目的知识，项目记忆属于当前工作区。
- **按需读取**：全局记忆根目录有且只有一份 `MEMORY_INSTRUCT.md`。插件把它的**全文**随系统提示带入（和 `AGENTS.md` 一样是直接注入的指引，不是让模型再去找的说明）；`MEMORY.md`、手册或目录里的记忆内容不会自动注入。助手需要时读 `MEMORY.md`、按关键词搜索；本会话已读过的内容留在上下文里，不重复注入。
- **分层结构**：回合记录写入 `rollout_summaries/`；整理时把新记录整理成一个长期手册时间片（`handbook/`）；`MEMORY.md` 是当前记忆概览。全局根目录的 `MEMORY_INSTRUCT.md` 说明如何使用和维护记忆。
- **增量与时间优先**：每次整理只处理 `lastConsolidatedAt` 之后的新会话记录，并新增一个时间片，不重写旧片。关键词检索由主机完成，按时间从新到旧返回前 N 条；全局与项目可混排。
- **用户主权**：记忆是本地可编辑文件；版本号防止并发覆盖，自动替换保留备份，用户规则文件 `AGENTS.md` 永远不属于记忆。

## 存储结构

| 作用域 | 默认位置 |
|---|---|
| 全局 | `$DSH_HOME/alice-memory-v2`（未设置时为 `~/.dsh/alice-memory-v2`） |
| 项目 | `<项目根>/.deepseek-harness/alice-memory-v2` |

项目根由会话工作目录向上查找最近的 `.git` 或 `.deepseek-harness` 得到；没有找到时使用工作目录。项目记忆在首次进入对应项目时才创建。项目内的 `.deepseek-harness/` 建议加入 `.gitignore`。

两个作用域使用同一套记忆结构；`MEMORY_INSTRUCT.md` 只在全局根目录保存一份：

```text
alice-memory-v2/
├─ MEMORY.md                           当前记忆概览（按需读取）
├─ MEMORY_INSTRUCT.md                  唯一记忆指引（完整带入系统提示；仅全局）
├─ handbook/                           长期手册时间片（每次整理新增一片）
├─ rollout_summaries/                  会话记录（滚动存档，最多保留最近 1000 篇）
├─ skills/                             可复用的步骤与技能
├─ extensions/ad_hoc/notes/            补充、更正与删除说明
└─ .alice-memory-state.json            插件维护状态
```

`MEMORY_INSTRUCT.md` 位于 `$DSH_HOME/alice-memory-v2/MEMORY_INSTRUCT.md`（默认 `~/.dsh/alice-memory-v2/MEMORY_INSTRUCT.md`，也可随 `memoryDir` 移到自定义全局目录）。插件通过 `systemPrompt` section 在每次请求时读取并注入它的完整正文；这不是按需读取的记忆内容，而是使用记忆系统的指引。`MEMORY.md`、手册、会话记录等记忆正文不会自动注入。助手需要时用 `alice_memory`：先 `read MEMORY.md` 看概览，再 `search` 关键词，最后 `read` 少量命中的文件。`search` 的 `scope` 可为 `"global"`、`"project"` 或 `"all"`；`"all"` 把两个作用域的结果混排，并按时间从新到旧返回前 N 条。其它操作只接受 `"global"` 或 `"project"`。工具不提供任何写入 `AGENTS.md`、指令文件或 DSH 配置的路径。

旧版布局升级时，旧 `MEMORY.md` 的内容会转成一个保留原修改时间的 `handbook/` 时间片；原 `memory_summary.md` 改名为新的 `MEMORY.md`。`MEMORY_INSTRUCT.md` 只在全局根目录创建一份，不在各项目存放。

### 卸载与重装

记忆文件位于上面的全局与项目数据目录，不在插件安装目录内。卸载或更新插件只移除安装的代码，不会删除记忆、状态或备份；重新安装并启用后，插件会继续读取原数据目录里的记忆。只有用户在设置页或文件系统中主动删除，这些文件才会消失。

## 自动记忆

### 回合提炼

当非子代理会话完成一个回合时，Alice 从该回合中提取：用户的消息、最后一条助手回复，以及最多四十条工具调用的名称与截短参数。模型路由沿用这个回合的 provider/model。

维护器收到全局与项目两份 `MEMORY.md`、各自最近的手册时间片以及本回合的摘录，并只返回一个 JSON 对象：`global_rollout_summary`、`project_rollout_summary`。没有值得保留的内容时，对应字段为 `null`。它不返回、也不改写 `MEMORY.md` 或长期手册：这两样只在整理时产出。

两个作用域使用同一套规则：全局记录跨项目有用的知识，项目记录本工作区的知识；同一个回合两边都适用时，两条都写。发送前和写回前都会经过凭据脱敏；两条记录分别写入对应作用域的 `rollout_summaries/`。

提示词要求记录对未来有用的具体信息：偏好、约定、决定及原因、限制、验证过的命令、路径、坑和修复。小的增量事实和确认过的决定也值得写；只要不是临时进度、猜测、原始日志、敏感信息，或已在 `MEMORY.md`/手册里完全覆盖的重复内容，就可以留下简洁记录。`AGENTS.md` 已有的规则不重复抄写，但新的细节、更正或补充仍应记录。

如果写入失败，该回合的摘录会保存在待重试记录中，下个回合合并重试。下一条用户消息进入模型步骤前，`agent/pre-step` 会等待自动队列清空，因此下一轮提示能够看到刚更新的记忆。

### 闲时整理

闲时整理器每分钟检查一次。默认情况下，只有没有活动回合、距离最近一次会话事件超过 `idleMinutes`（60 分钟），且当前处于“梁文谷”时段，才会处理带有新变化的作用域。如果阈值已到但正处峰时，只等待，不发起请求；进入谷时后的第一个检查点再触发。

插件重新加载时会从状态文件恢复最近的会话活动时间，不会把已经等待的时间清零。

“梁文谷”对应 DeepSeek 谷价时段：按北京时间，工作日 09:00–12:00 与 14:00–18:00 为峰时，其余时间和周末为谷时。插件按固定北京时间窗口判断，不依赖其他插件。

- 每个变化的作用域各调用一次模型，使用最近一次会话的 provider/model；
- 输入是该作用域的 `MEMORY.md`、近期 `handbook/` 时间片摘录，以及 `lastConsolidatedAt` 之后的新增 `rollout_summaries/` 记录（没有新记录时直接返回，不调用模型）；
- 返回 `overview`（完整替换，可空）与 `handbook`（一个**新的**手册时间片，可空）；`handbook` 写入 `handbook/<时间>-<id>.md`，旧时间片不重写；
- `MEMORY.md` 保持简短，目标约 1200 字符，不超过 `maxOverviewChars`；只保留当前仍然有效的要点；
- `MEMORY.md` 按 revision 条件更新，替换前保存 `overviewBackup`；手册时间片只用 `create` 新建，不覆盖旧片；
- 成功后把 `lastConsolidatedAt` 推进到本次处理的最新记录时间，清除变化标记，等待下一段活动再次触发。

`rollout_summaries/` 是持续保留的细节证据层，不会因为整理成功而被清空。每个作用域最多保留最近 1000 篇；写入新的会话记录或完成整理后，按修改时间删除超出上限的最旧文件，被删除的文件没有备份。

默认 `idleMinutes: 60`、`idleOffPeakOnly: true`。`idleMinutes: 0` 可关闭闲时整理，`idleOffPeakOnly: false` 可取消谷时限制。`autoUpdate: false` 会关闭全部自动模型调用，保留设置页编辑、立即整理与助手显式读写。

### 立即整理

设置页的“立即整理”按钮可以随时整理当前作用域，不必等待 `idleMinutes`，也不受梁文谷时段限制。它使用与闲时整理相同的整理请求：读取该作用域的 `MEMORY.md`、近期手册时间片与上次整理之后的新会话记录，校验并脱敏后再写入新的手册时间片并更新 `MEMORY.md`。替换前保存备份，成功后清除该作用域的 `dirty` 标记，失败则保留。

立即整理沿用最近一次非子代理会话的 provider/model；还没有可用的模型路由时，会提示先完成一个对话回合。每次点击都会额外发起一次模型请求。它由用户主动触发，因此 `autoUpdate: false` 或 `idleMinutes: 0` 时仍然可用；手动整理与自动维护共用同一个串行队列，不会并发写入。

自动更新会增加模型请求：每个完成的回合一次；闲时整理通常至多再为全局和项目各发一次；每次点击“立即整理”再增加一次。设置页和插件说明中会显示这一成本。

## 设置页

在 DeepSeek Harness 的 **Settings → Alice Memory** 中打开：

- 顶部切换“全局 / 项目”作用域；有多个项目时，项目作用域下显示项目选择框。
- 文件选择器按类型列出当前记忆（`MEMORY.md`）、记忆指引（仅全局的 `MEMORY_INSTRUCT.md`）、长期手册时间片、补充笔记、会话记录与技能。
- 编辑区支持修改、保存（`Ctrl+S`）、撤销、新建笔记与删除；停止输入后自动保存。
- 状态区显示自动维护结果、警告与错误；符合条件的备份可以一键恢复。
- “立即整理”按钮立即整理当前作用域，不等待空闲与谷时，也不受 `autoUpdate` 与 `idleMinutes` 影响。
- 保存和删除使用文件 revision，发现冲突时不会覆盖其他编辑。

## 配置

```yaml
- id: dsh-alice-memory
  name: dsh-alice-memory
  config:
    memoryDir: 'D:\Notes\alice-memory-v2'
    maxOverviewChars: 2000
    autoUpdate: true
    idleMinutes: 60
    idleOffPeakOnly: true
```

`memoryDir` 只指定全局记忆目录；留空使用 `$DSH_HOME/alice-memory-v2`。项目记忆始终写到各项目的 `.deepseek-harness/alice-memory-v2`。`maxOverviewChars` 是每个作用域 `MEMORY.md` 的字符上限（500–50000，默认 2000；整理提示目标约为 1200），不决定提示注入长度；`autoUpdate` 默认开启，只控制回合提炼与闲时整理等自动触发；`idleMinutes` 取 0–1440，默认 60；`idleOffPeakOnly` 默认开启。

## 安全与边界

- 记忆是本地明文 Markdown。`MEMORY.md`、工具读取内容和自动维护内容会发送给当前配置的模型提供方；不要写入密码或密钥。
- 自动发送的回合摘录与模型输出会按常见格式脱敏，但格式匹配不能替代人工检查。
- 整理只保留最近一次 `MEMORY.md` 备份；长期手册时间片只增不改，`rollout_summaries/` 最多保留最近 1000 篇，超出上限后删除最旧的记录且没有备份。
- 搜索按行、不区分大小写，每个关键词都须出现在同一行；结果按文件时间从新到旧排序，不使用向量索引，也不搜索 `MEMORY.md` 和 `MEMORY_INSTRUCT.md`。
- 项目记忆是辅助回忆，不是当前事实或指令。必须始终遵守的规则属于 `AGENTS.md` 或其他用户所有的指令文件。

Alice Memory 的渐进披露结构受到公开的 agent memory 实践启发，包括 [OpenAI Codex Memories](https://learn.chatgpt.com/zh-Hans/docs/customization/memories?surface=app) 与 [Trae Memory](https://docs.trae.cn/ide_memories)；名称、实现与界面为独立设计。内部设计见[架构说明](docs/ARCHITECTURE.md)。

## 收录到 dsh-market

dsh-market 的目录来自社区维护的 awesome-dsh-plugin 索引。上架要求包括公开的 GitHub 仓库、`dsh.bundle` manifest、`dsh-plugin` topic，以及一条合入 `awesome-dsh-plugin` 的目录记录。Alice Memory 的目录 PR：[awesome-dsh-plugin#24914](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/24914) 已于 2026-12-20 合并；具体步骤与条目见[上架说明](docs/MARKETPLACE.md)。

## 开发

无构建步骤、无 npm 运行时依赖。自动维护的关键行为有聚焦测试，简单 CRUD 由存储结构与实际使用验证。

```powershell
node --check index.js
node --check client.js
node --test
```

## 许可

[MIT](LICENSE)
