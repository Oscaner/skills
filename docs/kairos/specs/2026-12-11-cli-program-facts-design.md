---
title: 'CLI 的两个 program 事实（--version 与帮助）：任何目录可答，声明单源'
doc-type: single-spec
date: 2026-12-11
slug: '2026-12-11-cli-program-facts-design'
author: '[human] · Claude Opus 5（cdd-design 设计会话 → 独立单规格）'
issues: 'none（用户直述请求，无 issue）'
---

## Background & root cause

**本段是改动前的读数。** 下面的条件、读数与根因描述的是 v0.1 时的树 —— 这份规格存在的证据，不是当前的实现状态；实现落地后它们不再成立，当前树以 `## Acceptance` 与变更史为准。

**条件：** 引擎有两个"问 CLI 自己"的事实 —— 版本与帮助 —— 它们必须**在任何目录可答**，不依赖 git 工作树。改动前这条条件不成立。

**根因一 · 结构顺序。** `packages/cdd-engine/src/bin.ts#Boot#main` 在把 argv 交给 `packages/cdd-engine/src/surface/index.ts#Cli#run` 之前就构造了 `Env`，而 `Env` 的第一步是 `RepoRoot.of(cwd)`。于是两个事实都被绑在环境上，而不是 CLI 上。三条读数（同一命令，仓内与仓外对照，改动前）：

- 非 git 目录 `cdd --help` → exit 1，`cdd: RepoRoot.of: … is not inside a git working tree`
- 非 git 目录 `cdd`（无参数）→ exit 1；仓内同一输入是 exit 2 且 usage 走 stderr
- `cdd --version` → `error: unknown option '--version'`，落到 usage 面

**根因二 · 声明面缺格与退出码表缺支。** `packages/cdd-engine/src/surface/commands/declare.ts#ARGV_CHANNEL` 没有 `version` 行（`help` 行在册但投影跳过，交给 commander 内建）；`packages/cdd-engine/src/surface/index.ts#Cli#normalizeExit` 的退出码表没有 `commander.version` 这一支 —— commander 原生的版本回答会落到"其余 `CommanderError` 一律 2"，把一个正确答案报成用法错误。

**根因三 · 同一个文件禁过的第二种拼写。** program 帮助的 `afterAll` 段落手写了一句 `program flags (accepted at any position): --dry-run (implement/review/fix/init)`。这是 `--dry-run` 行的第二种拼写 —— `declare.ts` 的不变量（一个 flag 只声明一次）禁的正是它 —— 而它同时占住了 `--version` 该出现的位置。

## Design decisions

**D1 · 事实面与其判据。** 版本与帮助是 CLI 自己的事实，判据是"这条 argv 问的是不是 CLI 自己"，与工作树无关。形态：版本（`--version`/`-V`）出现在 argv 的**任意位置**即答，`--` 与它之后的词不在此列（扫描边界见判序）；首位 `--help`/`-h`（无论尾随）即答 program 帮助；裸 `help` 即答 program 帮助。`cdd help <cmd>` 与 `cdd <cmd> --help` 问的是**节点**，一律交回正常 parse —— 这条不对称是判据的一部分，写在这里而不是留给读者从行为里猜。

**D2 · 版本源。** `packages/cdd-engine/package.json#version`，运行时读一次。落点是 `packages/cdd-engine/src/surface/commands/version-source.ts#VersionSource` 一个类的成员，其默认 URL 从该类的 home 上溯三层到包根；`tsconfig.build.json` 让 `dist/` 镜像 `src/` 的深度，同一条相对解析在两棵树上各答其包根 —— 入口文件的深度不解释任何东西，`bin.ts` 里没有版本读。源码零版本字面量。读失败走 entry 既有 catch：`cdd: <msg>` 到 stderr、exit 1，消息点名读不到的路径 —— **版本测不出来时不许猜**。

**D3 · 拼写源。** `ARGV_CHANNEL` 增 `version` 行：`--version` 拼写、`-V` 别名、`type: "bool"`、`scope: "program"`、help 行单一源。与既有 `help` 行同款（commander 自带，投影的 program-scope 绑定跳过它们）；两行的存在意义是声明面完整 —— 一个 flag 只在这一处存在。

**D4 · 短路面。** 落在 `Boot#main` 的**第一句**（构造 clock/env 之前），不是 entry 块里 —— 这样测试经导出的 `main` 就能命中它，组合根仍是三行。它不是 parser：只判 D1 的三个前缀问题，判中则答完即退（版本 → 裸版本号 + exit 0；帮助 → D6 的组装 + exit 0）。拼写、别名全部从 `ARGV_CHANNEL` 读，`bin.ts` 不新增字面量。

**扫描边界先于判序：** 短路面扫描在 `--` 处停止 —— `--` 与它之后的任何词都不参与判序，整条 argv 交回 parse。`--` 之后的词按 CLI 惯例与 parse 面同读作位置参数，两个面读法一致，这条输入因此没有第二语义。

**判序是判据的一部分，不留歧义：** ① 首位帮助 → ② 版本任意位置 → ③ 裸 `help` → ④ 无参数 → ⑤ 交回 parse。一个输入命中多个人物时取判序靠前者：`cdd --help --version` 答帮助（帮助在首位），`cdd --version --help` 答版本（帮助不在首位），`cdd -V check` 答版本（版本任意位置），`cdd help review` 交回 parse（`help` 不裸、帮助不在首位、无版本）。

**D5 · 无参数。** 同走短路面：同一条 usage 打到 stderr、exit 2。仓内不变的是**路由面**——流（stderr）、退出码（2）、派生来源（parse 面所走的那一次组装，D6）三者与今天一致；帮助块的**内容随 D7/D8 变化**（Options 区自 D7 起有 `-V, --version` 行，afterAll 成员表自 D8 起改为派生），本决策不冻结它的字节。仓外从 1 变 2，全树一致 —— 裸跑是"没说清要做什么"，与仓库位置无关。

**D6 · 帮助字节的来源。** 短路里只造纯声明的 `packages/cdd-engine/src/surface/commands/projection.ts#CommandTreeBuilder`（零 `Env` 依赖）。本决策有两半，分开读。

**可核的一半。** 短路面打印的是**parse 面对帮助请求所走的那同一次组装** —— `outputHelp()` 的整块输出，含 `Examples:` 与 program-flags 行 —— 而不是 `helpInformation()` 的裸返回值：后者少 423 字节，两面一旦分叉，短路面就与 parse 面答出不同的帮助块。两个面的判据因此是字节相等，不是"看起来一样"。

**要求成立的一半。** 那一次组装在树上的唯一所有者是 `CommandTreeBuilder#programHelpText()`：短路面与所有测试都读它，不再各自捕获。这是本次改动**必须满足的条件**，不是已在树上 —— 落地前 `Boot` 与两个测试套件各自捕获一次，所以本决策不写"已在树上"；改动落地后仍以本句为判据。

**D7 · 执行路径：两条，共享两个源。** 短路管**时机**（无 `Env`），commander 原生 `.version()` 管 **parse 面**（测试与未来的直接调用者）；两者读同一个声明行与同一次 package.json 读。两条面**对单旗标 argv 逐字节相同**（`--help` · `-h` · `--version` · `-V` · 裸 `help` · 无参数）；**多旗标冲突的优先级由短路面按 D4 决定**（`--help --version` 先答帮助），而 parse 面里 commander 在选项解析时就处理 `--version`，顺序只在短路面之外的直接调用者处可观察 —— 这不是第二个语义，是一条**声明过的差异**，臂把它钉住，防止后人反向「修复」。退出码表补 `commander.version → 0` 一行，这是两条路径成立的代价。

**D8 · afterAll 行从声明派生。** 那行的前缀 `program flags (accepted at any position): ` 逐字节不变，只有成员从手写的 `--dry-run (implement/review/fix/init)` 换成从 `ARGV_CHANNEL` 的 `scope: "program"` 行集读出的**拼写全集**（拼写与 help 行同源）；手写成员表删除，`--version` 自动就位。

**D9 · 输出字节。** 裸版本号加一个换行（`4.35.0` + `\n`），零装饰。脚本读的是版本号本身；`cdd <version>` 式前缀不发明；人眼能看到的版本痕迹是 program 帮助 Options 区里 `.version()` 注册（D7）的 `-V, --version` 行，不是帮助首行的一句版本文案 —— 本设计不发明那样的首行文案。

**D10 · 断言。** 行为臂与门禁臂的 seam 在 `## Acceptance` 逐条给出，不在此复述。

**D11 · 文档与发布面。** `packages/cdd-engine/README.md` 的 `cdd <command> --help` 一句旁补 `cdd --version`；changeset 判 `@oscaner-skills/cdd-engine: minor`（D74：消费者可见字节新增，方法论契约不变）。kairos 无改动。

**D12 · 非目标。** 节点帮助字节不动 · `CLI_COMMANDS` 零新增（不新增命令行） · `schema` 面不动 · 技能散文不扫（flag 不是命令） · `SCOPE_ROWS` 语义不动（program 标志行与 `pure` 命令集是两件事） · 门禁与派发面不动（本变更不新增拒收、不占 in-flight）。

## Acceptance

**测试 seam 先定名：** 主 seam 是 boot 级 —— `packages/cdd-engine/src/__tests__/` 里经 `bin.ts` 导出的 `main(argv)` 调用、以既有 capture helper 读字节（先例：`writers.test.ts` 的 `main(["board", "--help"])`）；声明面的臂落在 `packages/cdd-engine/src/surface/commands/__tests__/`（先例：`channel-closure.guard.test.ts`）。不再往下找单元 seam：短路的判据只有经 `main` 才完整。

| # | 验收 | seam |
|---|---|---|
| A1 | `cdd --version` 的输出字节 == 该包 `package.json#version`（测试时读源、不手打）；exit 0、stdout、单行 | boot 级 `main` |
| A2 | 非 git 临时目录（fixture 自持）里：`--version` · 首位 `--help` · 裸 `help` 三者都 exit 0 且字节正确；同一目录里无参数 exit 2 且 usage 走 stderr | boot 级 `main`（`cwd` 指到 fixture） |
| A3 | `packages/cdd-engine/src` 下版本字面量读数为零 | 声明面 suite |
| A4 | `ARGV_CHANNEL.version` 行在册，且短路与投影都从它读拼写/别名（`bin.ts` 零新增字面量） | 声明面 suite（`channel-closure` 的邻居臂） |
| A5 | 位置不对称成立：`cdd check --version` 答版本字节（不跑 `check`）；`cdd review --help` 仍答 review 节点帮助首行 | boot 级 `main` + 既有节点帮助臂 |
| A6 | 门禁不动：`cdd check` 与派发面的既有臂全绿；`pnpm run validate` 退出 0 | 仓库既有门禁链 |
| A7 | parse 面版本路径：以直接调用者身份驱动 `Cli#run(["--version"])`（不经 `Boot#main` 的短路面），断言 exit 0、stdout 为 D9 的版本字节 —— 钉住 D7 的 `commander.version → 0` 表行 | 声明面 suite（`Cli` 的既有直接调用者先例：`commands.test.ts` 的 `Harness`） |
| A8 | program 帮助 afterAll 行的成员恰为 `ARGV_CHANNEL` 中 `scope: "program"` 行集的拼写全集（成员读自声明，测试不手打清单）—— 钉住 D8 的派生，任何手写成员表复活即红 | 声明面 suite（`packages/cdd-engine/src/surface/commands/__tests__/program-facts-declaration.test.ts`，两侧都从 `ARGV_CHANNEL` 与帮助块所有者派生） |
| A9 | `--` 分隔符：`cdd -- --version` 交回 parse —— exit 2、stderr 载 parse 面的 usage 错误、stdout 零字节；同一 argv 上版本字节不出现 | boot 级 `main` |
| A10 | D7 的两条跨面臂：(a) 对单旗标 argv（`--help` · `-h` · `--version` · `-V` · 裸 `help` · 无参数）分别经 `main` 与 `new Cli().run` 驱动，断言 stdout/stderr 字节与退出码相等 —— D7「对单旗标 argv 逐字节相同」的臂；(b) `main(["--help","--version"])` 答帮助块而 `new Cli().run(["--help","--version"])` 答版本字节，两条并存且各带一行注释点明这是 D7 的声明差异，任一面被后人反向「统一」即红 | `packages/cdd-engine/src/__tests__/program-facts.test.ts` |

## Rejected approaches

| # | 做法 | 为什么死 |
|---|---|---|
| R1 | 只在投影里调 `.version()`（不加短路面） | `Env` 先于 parse，仓外 `--help`/`--version` 继续 exit 1 —— 修不到根因 |
| R2 | 在 `Cli#run` 里 parse 之前先看 argv | 死在同一处：`Env` 早已构造完，短路来得太晚 |
| R3 | 短路里手写一份帮助文本 | 帮助的第二种拼写（与 D6 直接冲突） |
| R4 | 版本字面量，或构建期把版本戳进产物 | 第二个权威 —— `version-sync` 规定 package.json 是单一源 |
| R5 | `version` 行只做展示、parse 面无人处理 | 注册一个答不出话的选项，是给下一个读者埋的陷阱（D7 的代价恒小于它） |
| R6 | 严格单条形状：只有 `["--help"]` 单条才走短路 | 留下可判定的不对称残余 —— `cdd --help review` 与 `cdd --help` 同一语义，却一仓内一仓外 |
| R7 | 装饰输出 `cdd 4.35.0` | 脚本读的是版本号本身（D9） |
| R8 | 把无参数留在短路面之外 | 同一个"没说清要做什么"在仓内 exit 2、仓外 exit 1（D5） |

## Constraints

- **版本单一源**是 `package.json#version`；`pnpm run version-sync` 已审计收敛，本变更不新增版本落点，也不把版本写进任何生成产物。
- **声明驱动**：短路与投影的拼写、别名、成员表都读 `ARGV_CHANNEL`；`bin.ts` 不新增字面量（零第二拼写是本次改动的起因，不能自己再犯）。
- **零模块级裸函数**（`pnpm run check:no-bare-functions`）：短路、版本读各自落在一个有状态的类或既有类的成员上，不写成模块级函数。
- **消费者面纯度**：`packages/cdd-engine/README.md` 只加一句读者能观察到的事实，零引擎内部名。
- **不新增加载面**：`CommandTreeBuilder` 本就在组合根构造路径上，短路复用它，不新建第二棵树。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-11 | 设计会话收敛：CLI 的版本与帮助成为任何目录可答的 program 事实，短路落在 `Boot#main` 第一句，版本读到 `package.json#version` 一个源，声明面补 `version` 行并把 afterAll 的手写成员表收回派生 | [human] · Claude Opus 5 |
| v0.2 | 2026-12-11 | 评审轮 1 修复：D5 的不变量改写到路由面（流 · 退出码 · 派生来源），帮助块内容明示随 D7/D8 变化；D1 与判序补 `--` 扫描边界并加 A9；D9 的版本痕迹指向 Options 区的 `-V, --version` 行而非帮助首行；Acceptance 补 A7（parse 面版本退出码）与 A8（afterAll 成员派生） | [human] · Claude Opus 5 |
| v0.3 | 2026-12-11 | **D6 回填**（波 2 review 的文档面发现）：帮助块是 `outputHelp()` 的整块捕获，由 `CommandTreeBuilder#programHelpText()` 一个所有者交出 —— `helpInformation()` 的裸返回值少 423 字节（`Examples:` 与 program-flags 行），短路面的帮助块会与 parse 面分叉。D4/D5 的 `helpInformation()` 提法同批改指 D6 的组装；实现波 2 的代码是对的，错的只是文字 | [human] · Claude Opus 5 |
| v0.4 | 2026-12-11 | 评审轮 2 修复（5 条 warn 全部采纳）：D6 拆成可核的一半（两面字节相等，`helpInformation()` 裸值少 423 字节）与要求成立的一半（组装的所有者 `CommandTreeBuilder#programHelpText()` 是本次改动必须满足的条件，落地前三份捕获各自为政）；D2 的根据改到实际载体 `VersionSource`，删去 `src/bin.ts` / `dist/bin.js` 那半句；D8 删去未定义的「措辞改为条件句」，只保留成员派生且前缀逐字节不变；A8 的 seam 单元格改为声明面套件；背景段加时间锚、改为改动前的读数 | [human] · Claude Opus 5 |
| v0.5 | 2026-12-11 | **D7 回填**（波 2 重评的发现）：两条路径的等价性限定在单旗标 argv；多旗标冲突的优先级归短路面（D4），parse 面的顺序是声明过的差异而非 bug。代码不动，两条臂的判据落在 `## Acceptance` 的 A10（臂本身由实现波落） | [human] · Claude Opus 5 |
| v0.6 | 2026-12-11 | 评审轮 3 修复（2 条 warn 全部采纳）：`## Acceptance` 补 A10 承载 D7 的两条跨面臂（单旗标逐字节等价 · 多旗标声明差异，seam 为 `packages/cdd-engine/src/__tests__/program-facts.test.ts`），v0.5 行的「补两条臂」改为指向 A10 而不再断言臂已在树上；文件末尾补回恰好一个换行 | [human] · Claude Opus 5 |
| v0.7 | 2026-12-11 | **交付**：分支 `feat/cli-program-facts` 上三波全数落地 —— `--version`（裸版本号，读 `package.json#version` 一个源）· 任何目录可答的帮助（`Boot#main` 第一句的判序短路面，`--` 处停止）· 无参数在仓内外一律 exit 2 · 帮助块收成一个所有者 `CommandTreeBuilder#programHelpText()` · 声明面 `version` 行与 `commander.version → 0` 退出码行 · afterAll 成员派生 · README 一句 + `minor` changeset；评审共十轮（含两次 doc-drift 重评与一轮分支终审）后 APPROVED，收口 `pnpm run validate` 退出 0，读数与差异登记在 `docs/kairos/records/2026-12-11-cli-program-facts-design.md` | [human] · Claude Opus 5 |
