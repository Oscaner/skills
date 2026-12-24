# oscaner-skills

> 🔗 **Mirror 同步声明**：本文件（`README.zh-CN.md`）是英文源 [README.md](README.md) 的同步中文 **mirror**——顶层章节集合逐条一致（8 段，节点按位置一一对应）；语义以英文源为准。**同步时间戳**：2026-11-03。

[English](README.md) | [中文](README.zh-CN.md)

[![PR Validate](https://github.com/Oscaner/skills/actions/workflows/pr-validate.yml/badge.svg)](https://github.com/Oscaner/skills/actions/workflows/pr-validate.yml)
[![npm](https://img.shields.io/npm/v/@oscaner-skills/kairos?label=kairos)](https://www.npmjs.com/package/@oscaner-skills/kairos)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**A cdd-first methodology: continuously-discovered development as the core discipline, AI coding skills as the distribution vehicle.**

（cdd-first 方法论：以持续发现式开发为核心理念，以 AI 编程技能为分发载体。）

本仓库既是该方法论的家园，也是它的分发载体。核心理念被编码为技能、以可安装插件形式发布、可供多种 AI 编程 harness 消费（已在 **Claude Code** 与 **Pi** 上验证），并由 `cdd` 引擎驱动。

## cdd 理念导览

**cdd（continuously-discovered development，持续发现式开发）** 将规划视为持续发现的过程，而非一次性前置文档。需求通过小步、可验证的增量来发现：每个任务都对照计划规划、由宿主 harness 执行，并对照共享的收敛规则评审——因此下一个增量总是基于前一个增量实际学到的东西来规划。

### 为什么这样设计

- **发现而非预测。** 评审发现成为下一轮的输入；不凭信任接纳任何需求。
- **小步、可验证的增量。** 每个任务都有计划、简报与显式状态。
- **单一来源，派生产物。** 事实只存一处，对外发布的东西都由它派生，纸面与实践不会漂移。
- **确定性执行。** 同样的计划、同样的简报、同样的命令、同样的结果。

### 三种模式链

核心循环是一条链：`implement` 执行简报，`review` 对照固定标准评审结果，`fix` 应用发现。被阻断的评审经 `fix` 回到重新评审；收敛的评审推进到下一组。最终的分支评审关闭本次变更。

### 收敛纪律

每条发现都带有严重级别——**blocker** 或 **warn**——以及一个 lens。**Review Convergence** 是唯一的收口规则：blocker 进入 `fix` 并重新评审；仅 warn 时以 `REVIEW_FIX` 收敛；零发现直接关闭。同一条规则关闭 wave、branch、phase-spec、charter、plan 与 single-spec 评审，因此没有任何一个面可以自造停止条件。

## 这是什么

一个将 AI 编程技能打包为可安装插件的市场，并附带这些技能所运行的引擎。三样东西一起交付：

- **`cdd-*` 技能**——`cdd-design` · `cdd-spec-writer` · `cdd-plan` · `cdd-dev` · `cdd-close` 把变更从设计带到收口；`cdd-docs-review` 评审这些阶段所写的文档，`cdd-docs-fix` 修复派发轮次发现的问题，`cdd-prune` 经一次确认门退役过期的文档、账本与 harness 会话。
- **`cdd` CLI**——`implement` · `review` · `fix` · `check` · `base` · `schema` · `board` · `prune` · `init`。它掌管前置门禁、计划账本、轮次记录与进度看板。
- **市场打包**——第一方插件在本仓库构建并由我们发布；上游插件从各自的发布方安装，编排器以 `/plugin:skill` 引用它们（例如 `/mattpocock-skills:grilling`）。

## 流程

一次变更经过五个阶段。每个阶段都是一个编排器，派发引擎轮次，并且只有当它的产物收敛后才交给下一阶段：

| 阶段 | 编排器 | 交付给你什么 |
|---|---|---|
| 设计 | `cdd-design` | 设计对话，并落到一种 spec 形态——single-spec、phase-spec 或程序章程 |
| 规格 | `cdd-spec-writer` | 评审至收敛并已提交的 spec |
| 计划 | `cdd-plan` | 任务波次——每波至多三个任务，这是引擎强制执行而非绕开的限制 |
| 开发 | `cdd-dev` | 每波的 implement / review / fix 轮次，以及关闭本次变更的分支评审 |
| 收口 | `cdd-close` | 收尾决策，随后关闭相关 issue |

`cdd-docs-review` 与 `cdd-docs-fix` 各自有一套程序，都不在链条上。前者判：每一种文档面——phase-spec、single-spec、plan、charter——都按引擎的 `TargetType` 派发行解析到它，于是一套程序评审链条产出的 spec、计划与 charter。后者修，同样被派发出去：引擎为文档目标安排的 `fix` 行指向它，于是一轮文档修复启动的是这套程序本身，而不是带在身上的一枚指针。`cdd-dev` 的 next-loop 枢纽也点名它，因为替文档贴字节的那只手有时是派发轮、有时是编排者，而两只手必须读到同一套程序。

### 一轮如何被判定

下一步由引擎而非编排器决定，且只依据证据决定：

- **每次派发都以判定收尾。** 即便被阻断或超时，轮次也会登记记录，所以“这一轮什么都没做”永远是显式记录，而非沉默的缺席。
- **完成与否按动词各自的判据裁定，绝不看子进程退出码。** `implement` 必须留下提交，`review` 必须留下能通过校验的 findings 载体，`fix` 必须回应请求里的每一条发现。
- **下一个去向是推演出来的，并连同其原因一起打印。** 每次运行以 `next:` 行收尾，紧接着是它的原因行，而 `cdd inspect board --plan <path>` 会把同一个判定渲染成进度看板——这一行与看板不可能互相矛盾。
- **你就是停点。** 每个编排器都会在专属的 `waiting-approval` 停点把文档提交给你，并在首轮派发前停下来等待你的明确批准；不经该节点的 hop 默认视为已获批准，直接派发。批准只属于你，你批准的对象是编排者在本次会话中撰写的文档内容与方向；一次批准授权引擎的 `next:` 面沿该文档线的 review 与 fix 轮走到闭合——它仍不授权文档终态本身，也不授权该文档线以外的轮次。只有当编排者自己改写文档并经由 `backfill-document` 回到 `waiting-approval` 时，这份批准才失效。自查通过不授权任何事：它只是编排器对文档自身的通读，从来不是派发所等待的那份批准。

## 快速上手

需要 Node ≥ 24——引擎的下限，它通过原生类型擦除直接运行 TypeScript 入口——并需要 harness CLI 在 `PATH` 上。

### 会装什么

`cdd init` **按序**安装这套插件，并且走该 harness 自己的命令渠道（`claude plugin *` / `pi *`），所以安装过程不会绕过它所要装入的 harness：

| 插件 | 来源 |
|------|------|
| **kairos** | 第一方——[`packages/kairos/`](packages/kairos/)，以 [`@oscaner-skills/kairos`](https://www.npmjs.com/package/@oscaner-skills/kairos) 发布。`cdd-*` 技能及 CDD 引擎 |
| **mattpocock-skills** | 上游——[mattpocock/skills](https://github.com/mattpocock/skills)。精准工具：`grilling`、`tdd` |

kairos 与 cdd-engine 同属一次发布；lexis 与 skill-anatomy 各自走独立版本线——见 [kairos 安装一节](packages/kairos/README.md#installation) 与 [lexis README](packages/lexis/README.md)。

上游版本遵循各自的发布节奏——`cdd init` 安装各发布方当前发布的版本。

### 独立安装的第一方插件

`lexis` 是独立安装的第一方插件，**不由 `cdd init` 安装**。请单独安装：

| 插件 | 安装 |
|------|------|
| **lexis** | Claude Code：先 `claude plugin marketplace add oscaner/skills`，再 `claude plugin install lexis@oscaner-skills` · Pi：`pi install npm:@oscaner-skills/lexis` |

技能与安装契约见 [lexis README](packages/lexis/README.md)。

### 首次运行

```bash
npx -y @oscaner-skills/cdd-engine@latest init --harness=claude
npx -y @oscaner-skills/cdd-engine@latest init --harness=pi
```

对已有安装加 `--update` 刷新，加 `--include-recommends` 则在核心集合之外装上六个 pi 能力包，或全局安装 `cdd`（`npm i -g @oscaner-skills/cdd-engine`）以省去前缀。逐 harness 的手工安装命令见 [`packages/kairos/README.md`](packages/kairos/README.md) 的安装表。

然后调用第一个编排器——`/kairos:cdd-design`——并跟着引擎的 `next:` 行走下去。其余无需配置：技能按需通过 `npx -y @oscaner-skills/cdd-engine@latest <子命令>` 获取引擎，引擎把运行态保存在 `.kairos/cdd/` 下，并在首次派发时自发布 `.kairos/.gitignore`（内容 `*`）。

## 架构与实现

```
.
├── packages/
│   ├── kairos/        # 插件：cdd-* 技能
│   │   ├── skills/    # 每个技能一份 SKILL.md——对外的交付面
│   │   └── tests/     # 结构解剖、词面与行为树探针
│   ├── lexis/         # 插件：lexis-* 写作技能
│   │   ├── skills/    # 每个技能一份 SKILL.md——对外的交付面
│   │   └── tests/     # 结构解剖、包表面与安装烟雾探针
│   ├── cdd-engine/    # @oscaner-skills/cdd-engine——cdd CLI
│   │   └── src/       # 四个切片：docs · env · run · surface
│   └── skill-anatomy/ # @oscaner-skills/skill-anatomy——共享技能解剖测试工具包
│       └── src/       # SkillAnatomyContract · SkillProfile · SkillAnatomyCheck
└── templates/         # 本仓 issue 表单背后的 issue-body 模板
```

`packages/skill-anatomy/` 是共享的技能解剖测试工具包（解析与判据机制及契约/档案类型），发布为 `@oscaner-skills/skill-anatomy`；仓库级 `SKILL_ANATOMY` 契约位于 `scripts/lib/skill-anatomy-contract.ts`。

市场采用**包即源**模式。元数据位于各第一方 `package.json#oscaner`；一个 emit 步骤派生全部产物，因此清单不可能与它所描述的包不一致：

```
package.json#oscaner → pnpm run emit → marketplace/source.json
                                    → .claude-plugin/ 清单
                                    → .github/ISSUE_TEMPLATE/
```


架构与开发者/引擎旅程以双语、经校验的图表维护——打开[图表入口](docs/diagrams/index.html)，在页头切换语言：

- [Architecture (EN)](docs/diagrams/architecture.en.html) · [架构（中文）](docs/diagrams/architecture.zh-CN.html)
- [Developer & engine journey (EN)](docs/diagrams/journey.en.html) · [开发者与引擎旅程（中文）](docs/diagrams/journey.zh-CN.html)
- [NEXT-loop & round judgment (EN)](docs/diagrams/next-loop.en.html) · [NEXT 循环与轮次判定（中文）](docs/diagrams/next-loop.zh-CN.html)

### 方法论从哪来

代码面不写在本仓。`packages/cdd-engine/src/env/process/host.ts#DISPATCH` 把它们交给 **mattpocock-skills**，由各宿主自己的包管理器安装 —— `claude plugin marketplace add mattpocock/skills`，再 `plugin install mattpocock-skills@mattpocock`；或 `pi install git:github.com/mattpocock/skills` —— **从不 vendor 进本仓**。

| 面 | 交给 |
|---|---|
| `implement` | `mattpocock-skills:implement` |
| `review --type wave` · `--type branch` | `mattpocock-skills:code-review` |
| `fix --type wave` · `--type branch` | `mattpocock-skills:diagnosing-bugs` |

文档面不外派给第三方插件。它们的评审解析到 `kairos:cdd-docs-review`，**`fix` 解析到 `kairos:cdd-docs-fix`**——与代码面那张逐目标行同一张表，于是一轮文档修复像代码修复启动自己的调试纪律那样，启动自己的修复程序。不同的地方是信号：那是一道结构门印出的一行，不是一个失败的测试，所以文档修复是一套自己的程序，而不是调试纪律的另一份。

两个编排器直接引用它，而不走派发行 —— `cdd-design` 在设计前沿之前打开 `/mattpocock-skills:grilling`，`cdd-close` 用 `/mattpocock-skills:pr` 写 PR 描述。这些名字全部在 `REF_KEYS` 里，那是派发前置 `skill-ref` 站解析的门：表里没有的键，既派不出去，也点不了名。

## 文档

- [`packages/kairos/README.md`](packages/kairos/README.md)——技能、安装、快速开始、harness 对照表
- [`packages/lexis/README.md`](packages/lexis/README.md)——写作技能、安装与安装契约
- [`packages/cdd-engine/README.md`](packages/cdd-engine/README.md)——`cdd` CLI 参考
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

`pnpm run validate` 覆盖整个断言面：emit 新鲜度 · 根、kairos、lexis、skill-anatomy 与引擎测试套件 · 每个包的类型检查 · 构建后的 `dist` 导入并实跑一条命令 · 包版本同步 · 零模块级裸函数。改动任一个第一方包的行为还需附带 changeset——版本跟随方法论契约，所以即便对外可见的字节变更也只是 minor，`major` 由机器禁止。新增第一方插件：创建带 `oscaner` 字段的 `packages/<name>/package.json`，运行 `pnpm run emit`，并添加 changeset。

引擎开发调用本地源码而非已发布版本：`node packages/cdd-engine/src/bin.ts <子命令>`。聚焦命令、生成文件清单与提交约定见 [`AGENTS.md`](AGENTS.md)。

`develop` 是集成分支；生产发布经 `develop → main`。版本 PR、tag 与 GitHub Release 仅在 `main` 上运行。

## 许可

第一方代码（`kairos`、marketplace 工具链）：[MIT](LICENSE)。
