# oscaner-skills

> 🔗 **Mirror 同步声明**：本文件（`README.zh-CN.md`）是英文源 [README.md](README.md) 的同步中文 **mirror**——顶层章节集合逐条一致（6 段，节点按位置一一对应）；语义以英文源为准。**同步时间戳**：2026-12-24。

[English](README.md) | [中文](README.zh-CN.md)

[![PR Validate](https://github.com/Oscaner/skills/actions/workflows/pr-validate.yml/badge.svg)](https://github.com/Oscaner/skills/actions/workflows/pr-validate.yml)
[![npm](https://img.shields.io/npm/v/@oscaner-skills/kairos?label=kairos)](https://www.npmjs.com/package/@oscaner-skills/kairos)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**A cdd-first methodology: continuously-discovered development as the core discipline, AI coding skills as the distribution vehicle.**

（cdd-first 方法论：以持续发现式开发为核心理念，以 AI 编程技能为分发载体。）

本仓库既是该方法论的家园，也是它的分发载体。核心理念被编码为技能、以可安装插件形式发布、可供多种 AI 编程 harness 消费（已在 **Claude Code** 与 **Pi** 上验证），并由 `cdd` 引擎驱动。

## 这是什么

一个将 AI 编程技能打包为可安装插件的市场，并附带这些技能所运行的引擎。每个包的 README 是该包独有表面的入口：

- **[`packages/kairos/`](packages/kairos/README.zh-CN.md)**——`cdd-*` 技能家族：设计 → 规格 → 计划 → 开发 → 收口链条、`cdd-docs-review`、`cdd-docs-fix`、`cdd-prune`，以及可安装插件。CDD 理念与五阶段流程见该 README。
- **[`packages/lexis/`](packages/lexis/README.zh-CN.md)**——`lexis-*` 写作技能家族：共享散文规则书、打磨流程与体裁层。
- **[`packages/cdd-engine/`](packages/cdd-engine/README.zh-CN.md)**——独立 `cdd` CLI：轮次执行、文档与分支评审、harness 派发与进度检查。
- **[`packages/skill-anatomy/`](packages/skill-anatomy/README.md)**——供插件测试套件消费的技能解剖测试工具包。

第一方插件在本仓库构建并由我们发布；上游插件从各自的发布方安装，编排器以 `/plugin:skill` 引用它们（例如 `/mattpocock-skills:grilling`）。

## 快速上手

需要 Node ≥ 24——引擎通过原生类型擦除直接运行 TypeScript 入口——并需要 harness CLI 在 `PATH` 上。

### 1. 安装 kairos

CDD 插件集包含 `kairos` 及其上游依赖 `mattpocock-skills`：

```bash
npx -y @oscaner-skills/cdd-engine@latest init --harness=claude
npx -y @oscaner-skills/cdd-engine@latest init --harness=pi
```

对已有安装加 `--update` 刷新，或全局安装 `cdd`（`npm i -g @oscaner-skills/cdd-engine`）以省去前缀。逐 harness 手工命令、安装内容与版本管理见 [kairos README](packages/kairos/README.zh-CN.md#安装)。

### 2. 单独安装 lexis（可选）

`lexis` 是独立的第一方插件，**不由 `cdd init` 安装**。安装命令见 [lexis README](packages/lexis/README.zh-CN.md#安装)。

### 3. 开始一次变更

调用 `/kairos:cdd-design` 并跟随引擎的 `next:` 行。不同 harness 的调用形式见 [kairos 快速开始](packages/kairos/README.zh-CN.md#快速开始)。

## 架构与实现

```
packages/
├── kairos/         # 插件：cdd-* 技能
├── lexis/          # 插件：lexis-* 写作技能
├── cdd-engine/     # @oscaner-skills/cdd-engine——cdd CLI
└── skill-anatomy/  # @oscaner-skills/skill-anatomy——技能解剖测试工具包
templates/          # 本仓 issue 表单背后的 issue-body 模板
```

每个包的 README 负责其布局、安装与使用细节；包独有的 agent 纪律位于各包旁的 `AGENTS.md`。市场采用**包即源**模式：元数据位于各第一方 `package.json#oscaner`；一个 emit 步骤派生全部产物，因此清单不可能与它所描述的包不一致。

```
package.json#oscaner → pnpm run emit → marketplace/source.json
                                    → .claude-plugin/ 清单
                                    → .github/ISSUE_TEMPLATE/
```

架构与开发者/引擎旅程以双语、经校验的图表维护——打开[图表入口](docs/diagrams/index.html)，在页头切换语言：

- [Architecture (EN)](docs/diagrams/architecture.en.html) · [架构（中文）](docs/diagrams/architecture.zh-CN.html)
- [Developer & engine journey (EN)](docs/diagrams/journey.en.html) · [开发者与引擎旅程（中文）](docs/diagrams/journey.zh-CN.html)
- [NEXT-loop & round judgment (EN)](docs/diagrams/next-loop.en.html) · [NEXT 循环与轮次判定（中文）](docs/diagrams/next-loop.zh-CN.html)

## 文档

- [`packages/kairos/README.zh-CN.md`](packages/kairos/README.zh-CN.md)——技能、安装、快速开始、harness 对照表
- [`packages/lexis/README.zh-CN.md`](packages/lexis/README.zh-CN.md)——写作技能、安装与安装契约
- [`packages/cdd-engine/README.zh-CN.md`](packages/cdd-engine/README.zh-CN.md)——`cdd` CLI 参考与轮次判定
- [`packages/skill-anatomy/README.md`](packages/skill-anatomy/README.md)——技能解剖测试工具包及其仓库级契约
- [`.changeset/README.md`](.changeset/README.md)——版本与发布流程
- [`docs/diagrams/README.md`](docs/diagrams/README.md)——图表及其重新生成方式
- [`AGENTS.md`](AGENTS.md)——面向编码 agent 的仓库约定（`CLAUDE.md` 是指向它的符号链接）

## 参与贡献

Node 26（`.nvmrc`）与 pnpm 12.18.0（`packageManager`）——若使用 fnm，先执行 `fnm use`。

```bash
pnpm install
pnpm run emit       # 从 package.json#oscaner 重新生成派生产物
pnpm run validate   # 完整门禁
```

`pnpm run validate` 覆盖整个断言面：emit 新鲜度、各包测试套件、每个包的类型检查、构建后的 `dist` 烟雾检查、包版本同步，以及零模块级裸函数。改动任一个第一方包的行为还需附带 changeset；版本跟随方法论契约，所以即便对外可见的字节变更也只是 minor，`major` 由机器禁止。新增第一方插件：创建带 `oscaner` 字段的 `packages/<name>/package.json`，运行 `pnpm run emit`，并添加 changeset。

引擎开发调用本地源码而非已发布版本：`node packages/cdd-engine/src/bin.ts <子命令>`。聚焦命令、生成文件清单与提交约定见 [`AGENTS.md`](AGENTS.md)。`develop` 是集成分支；生产发布经 `develop → main`。

## 许可

第一方包与仓库工具链（`kairos`、`lexis`、`cdd-engine`、`skill-anatomy`）：[MIT](LICENSE)。上游插件（如 `mattpocock-skills`）仍遵循各自的许可。
