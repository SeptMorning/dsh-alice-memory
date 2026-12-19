# Alice Memory

**为 DeepSeek Harness 设计的本地分层记忆 · `dsh-alice-memory`**

Alice Memory 让开发过程中的偏好、决策与经验留在本地，并在需要时回到上下文中。它采用渐进披露的信息结构：常驻摘要、可搜索手册、会话记录与可复用的技能，各自承担不同的回忆深度。每个完成的回合后，Alice 会用当前会话的模型提炼值得保留的内容；在一段安静的时间之后，她再把既有记忆合并、去重和压缩。

记忆由你拥有：普通 Markdown 文件，可以阅读、编辑、回滚，也可以随时关闭自动维护。

## 名字

在密码学与分布式系统中，Alice 与 Bob 是协议双方约定俗成的名字。1978 年 Rivest、Shamir 与 Adleman 的 RSA 论文用 [Alice 和 Bob](https://en.wikipedia.org/wiki/Alice_and_Bob) 来讲解公钥密码体制，此后这对名字成为技术文献中表示通信双方的惯例。Alice Memory 借用这个意象：Alice 是可信赖的对话参与方，负责把相关上下文带回来；记忆本身仍由用户拥有，不替代当前事实或指令。

## 设计原则

- **两个作用域**：用户级偏好与跨项目知识进入全局记忆；当前工作区的事实与决策进入项目记忆。两者分开保存，避免把单个项目的细节升格为普遍偏好。
- **渐进披露**：常驻摘要保持简洁；更细的证据、技能和笔记按需搜索读取。
- **开发中及时**：每个完成的回合都会触发一次自动提炼；下一条消息进入模型步骤前会等待这次维护。
- **闲时整理**：没有开发活动时，定时器会在阈值之后调用模型，合并重复内容并压缩过长的摘要与手册。
- **用户主权**：记忆是本地可编辑文件；版本号防止并发覆盖，自动替换保留备份，用户规则文件 `AGENTS.md` 永远不属于记忆。

## 安装

插件不设置 DSH 版本门槛。

```powershell
git clone https://github.com/SeptMorning/dsh-alice-memory.git
```

在 DeepSeek Harness 的插件页面添加本地插件目录，选择该仓库即可。启用后，在 **Settings → Alice Memory** 打开记忆设置页。

仓库：[GitHub](https://github.com/SeptMorning/dsh-alice-memory) · [Gitee 镜像](https://gitee.com/poetcoder/dsh-alice-memory)

## 存储结构

| 作用域 | 默认位置 |
|---|---|
| 全局 | `$DSH_HOME/alice-memory-v2`（未设置时为 `~/.dsh/alice-memory-v2`） |
| 项目 | `<项目根>/.deepseek-harness/alice-memory-v2` |

项目根由会话工作目录向上查找最近的 `.git` 或 `.deepseek-harness` 得到；没有找到时使用工作目录。项目记忆在首次进入对应项目时才创建。项目内的 `.deepseek-harness/` 建议加入 `.gitignore`。

两个作用域使用同一套结构：

```text
alice-memory-v2/
├─ memory_summary.md                   常驻摘要
├─ MEMORY.md                           可搜索的长期手册
├─ rollout_summaries/                  会话记录与证据（最多保留最近 1000 篇）
├─ skills/                             可复用的步骤与技能
├─ extensions/ad_hoc/notes/            补充、更正与删除说明
└─ .alice-memory-state.json            插件维护状态
```

系统提示按当前会话加载全局摘要和相关项目的摘要。摘要必须包含正文才会进入提示，空模板不占用上下文。`alice_memory` 工具可以读写记忆，`scope` 参数明确指定 `"global"` 或 `"project"`；它不提供任何写入 `AGENTS.md`、指令文件或 DSH 配置的路径。

## 自动记忆

### 回合提炼

当非子代理会话完成一个回合时，Alice 从该回合中提取：用户的消息、最后一条助手回复，以及最多四十条工具调用的名称与截短参数。模型路由沿用这个回合的 provider/model。

维护器收到全局与项目两份摘要、各自的手册尾部以及本回合的摘要，并只返回一个 JSON 对象：`global_summary`、`global_handbook_entry`、`project_summary`、`project_handbook_entry`、`rollout_summary`。没有值得保留的内容时，五个字段均为 `null`。

提示词要求区分全局用户偏好与项目级事实；一次性或临时指令、模糊偏好、敏感信息以及临时进度不写入。发送前和写回前都会经过凭据脱敏。摘要通过 revision 条件更新，替换前把旧内容保存在该作用域的备份中；手册以任务组形式追加；会话记录写入项目作用域的 `rollout_summaries/`。

维护器在写入前要判断这个回合是否真的值得记忆：大多数回合应让五个字段全为 `null`。提问、抱怨、讨论中的设计选择和临时策略不是持久记忆，`AGENTS.md` 已有的规则也不重复抄写。`memory_summary.md` 是常驻概览而非第二本手册：只有新的持久信息必须出现在每次提示中时才返回摘要；不会为了复述本回合或改写已有内容而重写摘要。只重排已有行的摘要候选会被视为没有变化。

如果写入失败，该回合的摘要会保存在待重试记录中，下个回合合并重试。如果摘要恰好在生成期间被手动修改，自动更新会让位给手动版本。下一条用户消息进入模型步骤前，`agent/pre-step` 会等待自动队列清空，因此下一轮提示能够看到刚更新的摘要。

### 闲时整理

闲时整理器每分钟检查一次。默认情况下，只有没有活动回合、距离最近一次会话事件超过 `idleMinutes`（60 分钟），且当前处于“梁文谷”时段，才会处理带有新变化的作用域。如果阈值已到但正处峰时，只等待，不发起请求；进入谷时后的第一个检查点再触发。

插件重新加载时会从状态文件恢复最近的会话活动时间，不会把已经等待的时间清零。

“梁文谷”对应 DeepSeek 谷价时段：按北京时间，工作日 09:00–12:00 与 14:00–18:00 为峰时，其余时间和周末为谷时。插件按固定北京时间窗口判断，不依赖其他插件。

- 每个变化的作用域各调用一次模型，使用最近一次会话的 provider/model；
- 输入只有该作用域的 `memory_summary.md` 与 `MEMORY.md`；
- 返回 `summary` 与 `handbook` 两个可选完整替换文本，没有改进则为 `null`；
- 应用前先校验长度和版本，并分别保存旧摘要、旧手册的备份；
- 成功后清除变化标记，等待下一段活动再次触发。

`rollout_summaries/` 是持续保留的细节证据层，不会因为整理成功而被清空。每个作用域最多保留最近 1000 篇；写入新的会话记录或完成整理后，按修改时间删除超出上限的最旧文件，被删除的文件没有备份。

默认 `idleMinutes: 60`、`idleOffPeakOnly: true`。`idleMinutes: 0` 可关闭闲时整理，`idleOffPeakOnly: false` 可取消谷时限制。`autoUpdate: false` 会关闭全部自动模型调用，保留设置页编辑、立即整理与助手显式读写。

### 立即整理

设置页的“立即整理”按钮可以随时整理当前作用域，不必等待 `idleMinutes`，也不受梁文谷时段限制。它使用与闲时整理相同的整理请求：只把该作用域的 `memory_summary.md` 与 `MEMORY.md` 交给模型，校验并脱敏后再写入。替换前同样保存摘要与手册备份，成功后清除该作用域的 `dirty` 标记，失败则保留。

立即整理沿用最近一次非子代理会话的 provider/model；还没有可用的模型路由时，会提示先完成一个对话回合。每次点击都会额外发起一次模型请求。它由用户主动触发，因此 `autoUpdate: false` 或 `idleMinutes: 0` 时仍然可用；手动整理与自动维护共用同一个串行队列，不会并发写入。

自动更新会增加模型请求：每个完成的回合一次；闲时整理通常至多再为全局和项目各发一次；每次点击“立即整理”再增加一次。设置页和插件说明中会显示这一成本。

## 设置页

在 DeepSeek Harness 的 **Settings → Alice Memory** 中打开：

- 顶部切换“全局 / 项目”作用域；有多个项目时，项目作用域下显示项目选择框。
- 文件选择器按类型列出常驻摘要、长期手册、补充笔记、会话记录与技能。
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
    maxSummaryChars: 8000
    autoUpdate: true
    idleMinutes: 60
    idleOffPeakOnly: true
```

`memoryDir` 只指定全局记忆目录；留空使用 `$DSH_HOME/alice-memory-v2`。项目记忆始终写到各项目的 `.deepseek-harness/alice-memory-v2`。`maxSummaryChars` 是每个作用域摘要的提示上限（500–50000，默认 8000）；`autoUpdate` 默认开启，只控制回合提炼与闲时整理等自动触发；`idleMinutes` 取 0–1440，默认 60；`idleOffPeakOnly` 默认开启。

## 安全与边界

- 记忆是本地明文 Markdown。摘要、工具读取内容和自动维护内容会发送给当前配置的模型提供方；不要写入密码或密钥。
- 自动发送的回合摘要与模型输出会按常见格式脱敏，但格式匹配不能替代人工检查。
- 自动整理只保留最近一次摘要与手册备份，不提供完整版本历史或跨设备同步；`rollout_summaries/` 最多保留最近 1000 篇，超出上限后删除最旧的记录且没有备份。
- 搜索按行、不区分大小写，不使用向量索引，也不搜索 `memory_summary.md`。
- 项目记忆是辅助回忆，不是当前事实或指令。必须始终遵守的规则属于 `AGENTS.md` 或其他用户所有的指令文件。

Alice Memory 的渐进披露结构受到公开的 agent memory 实践启发，包括 [OpenAI Codex Memories](https://learn.chatgpt.com/zh-Hans/docs/customization/memories?surface=app) 与 [Trae Memory](https://docs.trae.cn/ide_memories)；名称、实现与界面为独立设计。内部设计见[架构说明](docs/ARCHITECTURE.md)。

## 收录到 dsh-market

dsh-market 的目录来自社区维护的 awesome-dsh-plugin 索引。上架要求包括公开的 GitHub 仓库、`dsh.bundle` manifest、`dsh-plugin` topic，以及一条合入 `awesome-dsh-plugin` 的目录记录。具体步骤与可直接使用的条目见[上架说明](docs/MARKETPLACE.md)。

## 开发

无构建步骤、无 npm 运行时依赖。自动维护的关键行为有聚焦测试，简单 CRUD 由存储结构与实际使用验证。

```powershell
node --check index.js
node --check client.js
node --test
```

## 许可

[MIT](LICENSE)
