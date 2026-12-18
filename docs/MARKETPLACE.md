# 让 dsh-market 搜到 Alice Memory

目标是在 DSH 的 **dsh-market 插件里搜索到并安装** `dsh-alice-memory`，而不是让用户另外去逛某个列表网站。

dsh-market 自己的 README 说明：它是市场应用，不是目录数据源；市场里搜索、浏览的目录来自社区维护的 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) 注册表。dsh-market 会自动读取这份注册表，因此插件只需按贡献流程进入这个目录，用户在 DSH 里正常搜 `alice` 或 `memory` 即可看到卡片和安装入口，不需要访问上游仓库。

## 收录要求

- 一个公开的 **GitHub** 仓库：条目 `url` 必须是 `https://github.com/<owner>/<repo>`。Gitee 仓库即使公开也不能作为目录条目的 URL。
- 仓库根 `package.json` 声明 `dsh.bundle`（本仓库指向 `./cordis.patch.yml`），并带有真实可用的代码。
- 仓库至少存在一天，处于维护状态；添加 `dsh-plugin` topic。
- 分类用 `memory`；描述只陈述功能，准确、单行、不加营销词，英文描述以句号结尾。

## 目录条目

在 awesome-dsh-plugin 仓库新建 `data/plugins/SeptMorning__dsh-alice-memory.yml`：

```yaml
url: https://github.com/SeptMorning/dsh-alice-memory
name: SeptMorning/dsh-alice-memory
category: memory
description:
  en: Local, layered memory for DeepSeek Harness with global and project scopes, automatic turn curation, and idle consolidation.
  zh: DeepSeek Harness 的本地分层记忆插件，支持全局与项目作用域、每回合自动提炼与闲时整理。
```

文件名必须和 URL 推导出的 slug 一致。`icon`、`tarball` 可选：`icon` 必须是 GitHub 托管的 PNG/JPG/WebP 位图 URL；没有图标时市场回退到作者头像。不要在 YAML 里写注释，也不需要改生成的 README。向 awesome-dsh-plugin 提交 PR 后，CI 会校验格式、仓库年龄和 manifest；维护者阅读仓库后合并，dsh-market 随后自动刷新目录。

## 当前状态

- 本仓库的 `dsh.bundle` manifest、代码、命名与开源许可证已经满足格式要求；可用的目录条目就是上面这段 YAML。
- 公开 GitHub 仓库已建立：[SeptMorning/dsh-alice-memory](https://github.com/SeptMorning/dsh-alice-memory)，并已添加 `dsh-plugin` topic。Gitee 镜像为 [poetcoder/dsh-alice-memory](https://gitee.com/poetcoder/dsh-alice-memory)。
- 新仓库创建于 2026-12-19 00:09（北京时间）。贡献要求仓库至少创建满一天，因此最早到 **2026-12-20 00:09（北京时间）** 才能提交目录 PR。
- 满一天后，把上面的条目文件提交到 awesome-dsh-plugin 的 `data/plugins/` 并发起 PR。目录合并后，dsh-market 里的搜索即可检索到它。
