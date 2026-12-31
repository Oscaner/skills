# @oscaner-skills/kairos

> 🔗 **Mirror 同步声明**：本文件（`README.zh-CN.md`）是英文源 [README.md](README.md) 的同步中文 **mirror**——顶层章节集合逐条一致（8 段，节点按位置一一对应）；语义以英文源为准。**同步时间戳**：2026-12-31。

[English](README.md) | [中文](README.zh-CN.md)

`cdd-*` 家族承载整条链路——把一次变更走完 design → spec → plan → dev → close 的编排器、评审这些阶段所写文档的评审程序、清扫一次派发轮次所陈发现的修复程序——外加为它们所派发的每一轮做出判定的引擎。以可安装插件形式发布，供 AI 编程 harness 使用（已在 **Claude Code** 与 **Pi** 上验证）。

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

每条发现都带有严重级别——**blocker** 或 **warn**——以及一个 lens。**Review Convergence** 是唯一的收口规则：blocker 进入 `fix` 并重新评审；仅 warn 时以 `REVIEW_FIX` 收敛；零发现直接关闭。同一条规则关闭 wave、branch、spec 与 plan 评审，因此没有任何一个面可以自造停止条件。

### kairos 作为分发载体

kairos 把该方法论打包成可安装技能，并在整个流程背后放上确定性的 `cdd` 引擎：

- **cdd 是核心纪律。** 工作沿三模式链运行，每个阶段都由同一条收敛规则收口，而不是由截止日期收口。
- **编排是流程层。** 技能承载对话与文档：澄清性提问、在结构化评审下写出的规格与计划、分支收尾。一个阶段以评审结束，而不是以假设结束。
- **引擎是执行层。** `cdd` CLI 让链条确定化——同样的计划、同样的简报、同样的命令、同样的结果。它派发每一轮、裁定终态判定、推演下一个去向，因此没有任何技能重新实现它的机制。

## 流程

一次变更经过五个阶段。每个阶段都是一个编排器，派发引擎轮次，并且只有当它的产物收敛后才交给下一阶段：

| 阶段 | 编排器 | 交付给你什么 |
|---|---|---|
| 设计 | `cdd-design` | 设计对话，落定决策记录，并在需要时交出 spec |
| 规格 | `cdd-writing-docs` | 评审至收敛并已提交的 spec；决策记录则自查后经 `cdd decision land` 落账 |
| 计划 | `cdd-plan` | 任务波次——每波至多三个任务，由引擎强制执行 |
| 开发 | `cdd-dev` | 每波的 implement / review / fix 轮次，以及关闭本次变更的分支评审 |
| 收口 | `cdd-close` | 收尾决策，随后关闭相关 issue |

`cdd-docs-review` 判每一种文档面（spec、plan）；`cdd-docs-fix` 修复其发现；`cdd-code-review` 判代码面（wave、branch）以及 implement 或 fix 轮对自己提交所跑的作者侧自查；`cdd-prune` 退役过期的文档与会话。`cdd-writing-docs` 停在它的 `intent-window` 节点，这是家族里唯一的人工批准停点，问的是有没有要补或要改。每轮如何判定、下一个去向如何依据证据推演，见 [cdd-engine README](../cdd-engine/README.zh-CN.md)。

## 技能

`cdd-*` 家族——`cdd-design` · `cdd-writing-docs` · `cdd-plan` · `cdd-dev` · `cdd-close` · `cdd-code-review` · `cdd-docs-review` · `cdd-docs-fix` · `cdd-prune`。

| 技能 | 类型 | 说明 |
|------|------|------|
| `cdd-design` | 编排器 | 头脑风暴路由（explore → grilling → decision → spec?）；交给参数化文档 writer |
| `cdd-writing-docs` | Writer | 参数化文档 writer（spec / decision）：spec 评审至收敛并提交，决策记录则自查后经 `cdd decision land` 落账 |
| `cdd-plan` | 编排器 | 计划撰写（回填设计门禁 · 计划写入权）；计划评审-修复节奏；交接给 `cdd-dev` |
| `cdd-dev` | 编排器 + 引擎 | 计划执行器（仅走 CLI）；派发 implement / review / fix 链与 `plan base` 产物；最终分支评审 |
| `cdd-close` | 编排器 | 分支收尾 / PR；停在收尾门禁与终态；不用 worktree；conventional commits |
| `cdd-code-review` | 工具 | 代码评审程序：clean-code-as-document 概念、wave 与 branch 两个面的 type file，以及 implement 或 fix 轮对自己提交所跑的作者侧自查 |
| `cdd-docs-review` | 工具 | 文档评审程序：三面判据（世界面 · 自洽面 · 契约符合面）+ 失败形态目录 + 自检义务 id |
| `cdd-docs-fix` | 工具 | 文档修复程序：验证一次派发轮次的发现与裁定，按它指名的类落地，普查每处改动的引用者，并为每条发现记一条处置 |
| `cdd-prune` | 工具 | 退役程序：读取引擎的只读 prune 扫描，列出孤儿文档与阶段工作区，只执行已确认的删除 |

走到评审循环的每条流程共用一个人工停点：`cdd-writing-docs` 的 `intent-window` 节点。窗口处，编排器在对话中复述合约的关键要点，并问有没有要补或要改；作者是这个流程里唯一的答复者，不经该节点的 hop 直接派发。答继续授权引擎的 `next:` 面沿整条相位线——合约评审、计划评审、派发与波次评审——走到闭合，不授权该线以外的轮次。窗口不是内容批准，也不留下「文档已批准」的事实。每答一次更改，重写后窗口重问一次；编排者自己的文档改写不经过窗口、不重开，直接回到评审循环。自查通过不授权任何事：它只是编排器对文档自身的通读，从来不是派发的来源。

## 安装

```bash
npx -y @oscaner-skills/cdd-engine@latest init --harness=claude
npx -y @oscaner-skills/cdd-engine@latest init --harness=pi
```

`cdd init` 按序安装 `kairos` 及其上游包（mattpocock-skills），经该 harness 自己的命令渠道——下表前两行即这份安装契约。其后六行是推荐档：这些能力 Claude Code 原生具备，pi 需要相应包，且只在你传入 `--include-recommends` 时才安装。加 `--update` 即刷新已安装集合而不是新装；`cdd` 已全局安装后可省去 `npx -y @oscaner-skills/cdd-engine@latest` 前缀。

`@oscaner-skills/cdd-engine` 与 `@oscaner-skills/kairos` 是一次发布：请在同一个批次内把它们升级到同一版本。引擎写出的轮次上下文正是插件读取的那一份，因此新引擎配旧插件时，交给那一轮的是一个其程序并未命名的格——它会凭上下文猜，而不是报错。

不经引擎、手工安装时，请逐条执行单元格中的命令——`；` 只是并列分隔，不是 shell 分隔符；`—` 表示该 harness 不需要这个包：

| Package | Claude Code | Pi |
|---------|-------------|-----|
| mattpocock-skills | `claude plugin marketplace add mattpocock/skills；claude plugin install mattpocock-skills@mattpocock` | `pi install git:github.com/mattpocock/skills` |
| kairos | `claude plugin marketplace add oscaner/skills；claude plugin install kairos@oscaner-skills` | `pi install npm:@oscaner-skills/kairos` |
| pi-fff | — | `pi install npm:@ff-labs/pi-fff` |
| rpiv-todo | — | `pi install npm:@juicesharp/rpiv-todo` |
| rpiv-ask-user-question | — | `pi install npm:@juicesharp/rpiv-ask-user-question` |
| pi-web-access | — | `pi install npm:pi-web-access` |
| pi-background-tasks | — | `pi install npm:pi-background-tasks` |
| pi-agentsmd | — | `pi install npm:pi-agentsmd` |

### 推荐档

Claude Code 原生具备六类能力，pi 则需要为每一类装一个包——文件搜索、todo 跟踪、结构化提问、网页取用、后台任务与 `AGENTS.md` 注入：

- `pi-fff` — 文件搜索
- `rpiv-todo` — todo 跟踪
- `rpiv-ask-user-question` — 结构化提问
- `pi-web-access` — 网页取用
- `pi-background-tasks` — 后台任务
- `pi-agentsmd` — 工作流所依赖的 `AGENTS.md` 项目指令注入

它们是可选档：`cdd init --harness=pi --include-recommends` 会把它们连同核心两行一起装上，`cdd init --harness=pi --update --include-recommends` 刷新已装集合。Claude Code 既不需要这个旗标，也不需要这些包。

## 快速开始

1. 用 `cdd init --harness=<claude|pi>` 安装插件集——见[安装](#安装)。
2. 调用第一个编排器。它会依次交接给 `cdd-writing-docs`、`cdd-plan`、`cdd-dev`、`cdd-close`，每一步都跟随引擎的 `next:` 行。
3. 需要看板时，`cdd plan board <path>` 会把同一个判定渲染成进度板。

在 Claude Code 中按限定名调用技能；pi 使用裸形式：

```bash
# Claude Code
/kairos:cdd-design    # 开始一个阶段：设计对话
/kairos:cdd-plan      # 或直接从计划重新进入

# pi
/skill:cdd-design
```

其余无需配置。每个技能都按需获取引擎，运行态保存在 `.kairos/cdd/` 下——工作区会在首次派发时自发布 `.kairos/.gitignore`（内容 `*`），因此运行产物既不进你的提交，也不会被引擎读取的干净树门禁看见。文档根 `docs/kairos/` 与 `.kairos/` 都不进 git，所以落定决策的冻结是同工作副本内的防误改，不是防篡改；在 tracked arm 上，git 自身就是背书。

## CDD 引擎 CLI

引擎以独立 `@oscaner-skills/cdd-engine` 包发布；其唯一 CLI 运行器是 `cdd`（spec / plan / decision / wave / branch / prune / init）。它通过引擎内嵌的 harness 注册表（逐 harness 的调用与输出契约）把每个阶段派发给宿主 harness CLI：

| 标识符 | CLI 二进制 | 宿主 marker | 交付状态 |
|--------|------------|-------------|----------|
| claude | `claude` | `CLAUDE_CODE_SESSION_ID` | full |
| pi | `pi` | `AI_AGENT=pi` | full |

`cdd spec schema` · `cdd plan schema` · `cdd decision schema` 直出该组的 canonical 文档结构 schema（发现型、与原 schema 文件同字节）。完整参考见 [cdd-engine README](../cdd-engine/README.zh-CN.md)。

## 与上游插件共存

kairos 把每个技能都放在 `cdd-*` 家族名下，所以共存是构造性的而非约定性的：唯一的裸名让每个 kairos 技能在任意上游插件旁都无可歧义，而那个裸技能名就是 shipped 引用唯一写下的身份。调用手势归 harness 所有——Claude Code 用 Skill 工具按名加载技能，pi 按名读取技能的 `SKILL.md`，或用 `/skill:<name>` 触发它——因此新增一个 harness 带来它自己的手势，技能散文零改。


### 上游面

代码面不全写在本仓。`implement` 与 `fix` 交给 **mattpocock-skills**，由各宿主自己的包管理器安装，**从不 vendor 进本仓**；代码评审则解析到 `kairos:cdd-code-review`：

| 面 | 交给 |
|---|---|
| `implement` | `mattpocock-skills:implement` |
| `wave review` · `branch review` | `kairos:cdd-code-review`（内部按名调 `mattpocock-skills:code-review`） |
| `wave fix` · `branch fix` | `mattpocock-skills:diagnosing-bugs` |

文档面不外派给第三方插件。它们的评审解析到 `kairos:cdd-docs-review`，修复解析到 `kairos:cdd-docs-fix`；`cdd-design` 在设计前沿之前打开 `/mattpocock-skills:grilling`，`cdd-close` 用 `/mattpocock-skills:pr` 写 PR 描述。技能散文中点名的每个跨技能引用都解析到一个已安装的插件；引用到的插件没有安装行时，派发在子进程启动之前就被拒绝。

仓库架构与开发者/引擎旅程见双语[图表集](../../docs/diagrams/index.html)。

## 许可

MIT
