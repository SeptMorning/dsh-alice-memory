# 收录到 dsh-market

dsh-market 是 DSH 的社区插件市场；它的目录数据来自 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin)。收录入口是该仓库的[贡献指南](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/blob/main/contributing.md)，而不是向 dsh-market 自己的仓库提交插件条目。

## 当前要求

- 一个公开的 **GitHub** 仓库，URL 必须是 `https://github.com/<owner>/<repo>` 的形式；Gitee 地址不能用于条目。
- 仓库根 `package.json` 声明 `dsh.bundle`（本仓库指向 `./cordis.patch.yml`），并带有真实的可用代码。
- 仓库已创建至少一天，处于活跃维护状态。
- 给仓库添加 `dsh-plugin` topic。
- 分类选 `memory`。
- 描述只陈述功能，准确、不分行、不加营销词；`description.en` 必填并以句号结尾。

## 收录条目

在 `awesome-dsh-plugin` 仓库新建一个文件：

`data/plugins/poetcoder__dsh-alice-memory.yml`

内容如下（`url` 必须与最终公开的 GitHub 仓库一致）：

```yaml
url: https://github.com/poetcoder/dsh-alice-memory
name: poetcoder/dsh-alice-memory
category: memory
description:
  en: Local, layered memory for DeepSeek Harness with global and project scopes, automatic turn curation, and idle consolidation.
  zh: DeepSeek Harness 的本地分层记忆插件，支持全局与项目作用域、每回合自动提炼与闲时整理。
```

可选字段：

- `icon`：GitHub 托管的 PNG/JPG/WebP 位图 URL（不收 SVG），建议尺寸 180×180。
- `tarball`：预构建的 `.tgz` Release 附件，仅在无法从源码安装时需要。

不要在条目里写注释；一个文件就是一条完整投稿，也不需要手工修改生成的 README。提交 PR 后由 CI 校验文件名、URL、分类和格式，再由维护者阅读仓库后合并。合并后 dsh-market 和站点会从目录数据自动刷新。

## 当前进度

- 本仓库的 `dsh.bundle` manifest、代码与命名已经满足格式要求；固定条目文案已写在上面。
- **还需先发布公开的 GitHub 仓库**：当前仓库托管在 Gitee（`poetcoder/dsh-alice-memory`），`awesome-dsh-plugin` 的 `url` 不接受 Gitee 地址。GitHub 上的 `poetcoder/dsh-alice-memory` 目前不存在，本机也没有可用的 GitHub 发布凭据，因此条目 PR 还不能提交。
- GitHub 仓库建立后：给仓库添加 `dsh-plugin` topic，等待满一天，再将上面的 YAML 文件提交到 `awesome-dsh-plugin` 的 `data/plugins/` 并发起 PR。
