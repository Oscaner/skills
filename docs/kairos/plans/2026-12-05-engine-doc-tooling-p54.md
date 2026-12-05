---
title: 'board 改版：读数面分层 · 一套列 · 两族与被杀分开 · 卡点成段（P54 实施计划）'
doc-type: plan
date: 2026-12-05
slug: 2026-12-05-engine-doc-tooling-p54-design
base: develop
---

## Constraints

- **不改 ledger 的持久化 schema**：`CrashedRound` 只许加非持久字段（所属行标签与族），账本文件的写面字节不动。
- **三行契约面的形状不动**：`in-flight:` · `next:` · `reason:` 各自保持「前缀一词 + 一行」；`next:` 与 `reason:` 的取值不换（它们是引擎的 route 词与理由词），`in-flight:` 是持有者句，句内单元可增删。
- **显示面只新增一个旗标**：`--detail`（`brief` / `standard` / `full`，默认 `standard`）；`--notes` 与 `--artifacts` 从其声明面退役并并入 `full`。`--plan` / `--spec` 不动。
- **一条事实一个来源**：相位状态读章程 `## Phase inventory` 的两格，相位短名读同一行的 `#` 格；`findings` 的名字只住 words 层；不保留任何第二份派生。
- **零新门、零新文档字段**：本相位不新增机械门，也不给 spec / plan 加字段；判据只落在渲染与既有断言上。
- **引擎输出英文**：`--detail` 的三个值、列名、`done` / `missing` / `unregistered` / `stuck` 全部英文；spec 与 plan 中文；README 双语三处同批。
- **既有断言按新形状重锚，不删除**：`render.test.ts` · `words.test.ts` · `commands.test.ts` 里被形状改动撞到的断言改形状后保留；删断言要能在答复里说出它测的那件事已不存在。
- **不引入机器格式**：不加 `--output json`，board 的读者仍是人（今天零 parser）。

### Task 1: 引擎 · 列的词汇与深度轴

#### Objective
board 的显示面从「两个布尔」变成一个深度轴，并把六列的名字、`findings` 的名字、`died` 建议的封闭表与缺字段的 `?` 全部落在 words 层 —— 渲染器此后只引用名字，不自持任何字节。同时给轮次这个值补上 `blocked` 一格：`findings` 读的是全部 graded findings，阻断级条目数是另一个数，两处各数一遍就会给出两个读数。

#### Files
packages/cdd-engine/src/surface/render/board.ts · packages/cdd-engine/src/surface/render/graph.ts · packages/cdd-engine/src/surface/render/route.ts · packages/cdd-engine/src/surface/words/words.ts · packages/cdd-engine/src/surface/commands/declare.ts · packages/cdd-engine/src/surface/commands/board.ts · packages/cdd-engine/src/run/index.ts · packages/cdd-engine/src/surface/render/__tests__/render.test.ts · packages/cdd-engine/src/surface/words/__tests__/words.test.ts · packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §1.3 — `--detail <brief|standard|full>`，默认 `standard`，一个轴一个名字
- 规格 §1.3 — `brief` 只印结论段与 done 行，不印相位表也不印 `stuck:` 段
- 规格 §1.3 — `--notes` 与 `--artifacts` 退役并并入 `full`；`--plan` / `--spec` 选目标不选深度
- 规格 §1.3 — artifact 面按深度取值：`standard` 只印异常块（今天的折叠行为），`full` 印全部观察行
- 规格 §2.2 — 一套列的名字：行标签 · 状态 · 版本/任务集/波 · 轮次 · findings · blocked
- 规格 §3.1 — `died` 的建议是 words 层一张封闭表，五个词各一句；`blocked` 零建议
- 规格 §3.3 — `+N` 不再是轮次 token 的后缀；`findings` 这个名字只住 words 层，只在第五列出现一次
- 规格 §3.3 — 完成用进度符号、判定用判定符号，图例逐符号说明
- 规格 §4.2 — 缺字段印 `?`（载体不可读 · 章程不可读 · 登记行缺失三处）
- 规格 §2.5 — fix 轮的 `blocked` 印 `—`；`—` 只属这一格
- 规格 §2.5 — `blocked` 读该行最后一次未通过轮：review 轮为其载体里阻断级条目数 · fix 轮 `—` · 无未通过轮 `0` · 载体不可读 `?`；这一格先在轮次这个值上有一个字段，渲染只读它
- 规格 验收「渲染 · 深度轴」— 三档代替两个布尔，`brief` 不含相位表
- 规格 验收「渲染 · died 带建议」— 五个 died 词各有一句、`blocked` 两词零建议
- 规格 验收「渲染 · 计数」— `findings N` 具名且只住一处
- 规格 验收「边界 · 零机器格式」— 不新增任何机器面

**树上符号（不进入 `U`）**

- `surface/render/board.ts#BoardDisplay` · `#FOLDED_BOARD` —— 三档的声明处
- `run/index.ts#BoardRound` · `#CarrierContent` · `Run.#roundOf` · `Run.#freshOf` —— `blocked` 与 `blockerRows` 两格的家与它们唯一的填充处（`findings` 是该轮载体的 graded findings 总数；`blocked` 数 `severity`，`blockerRows` 读载体自己的 `section` / `line` / `summary`，三者来源不同）；`#freshOf` 是 `CarrierContent` 的产者，「读到而两列表皆空」与四条不可读信号的分叉只在那一处
- `surface/render/board.ts#BoardView.#token` —— 轮次 token 的后缀计数在此退场
- `surface/render/__tests__/render.test.ts` 里 `FOLDED_BOARD` 的 `toEqual` · `surface/commands/__tests__/commands.test.ts` 里 `outcome.display` 的 `toEqual` —— 本任务亲手重锚的两条既有断言
- `surface/render/board.ts#BoardView.#artifactRows` —— artifact 面的深度判断（两处 `display.artifacts` 读处）
- `surface/words/words.ts#boardWords` —— 新名字与封闭表的唯一家，`program.cells` 的旧键集在此退役
- `surface/words/words.ts#Words.legendTail` 的两个读处 —— `surface/render/board.ts#BoardView.render` / `#renderProgram`，以及 `surface/render/graph.ts#GraphView`（wave board，经 `surface/render/route.ts#RouteRenderer.refusalDetails` 印进 split 拒付）
- `surface/commands/declare.ts#ARGV_CHANNEL` —— `detail` 行新增、`notes` 与 `artifacts` 行删除；board 的 `keys` 同批换成三键
- `surface/commands/board.ts#BoardCommand.displayOf` —— 旗标到 `BoardDisplay` 的 ONE 投影

#### Produces
`BoardDisplay` 是一档深度（`brief` / `standard` / `full`）而不是两个布尔；`ARGV_CHANNEL` 里 `detail` 是 `enum` 行、`notes` 与 `artifacts` 两行不再存在（board 的 `keys` 换成 `plan` / `spec` / `detail` 三键），`#displayOf` 是它们唯一的读处；`#token` 上 findings 的后缀计数退役（`notes +M` 的计数保留），`findings` 只以第五列出现一次，它的名字只住 words 层；`CarrierContent` 是判别式（`{ kind: "unreadable" }` / `{ kind: "content", findings, notes }`），产者 `Run.#freshOf` 跟着分 —— 路径空 · 不归主 · 摘要不匹配 · 解析失败四条给 `unreadable`，读到而两列表皆空给 `content` 与两个空数组；`regradeOf` 与 `#priorOf` 在 `unreadable` 上取空 findings（今天的行为，本任务写明并保持），`BoardRound.blocked` 是判别式（`{ kind: "count", n }` / `{ kind: "fix-round" }` / `{ kind: "unreadable" }`），`BoardRound.blockerRows` 是阻断级条目按载体顺序的投影（`readonly { section?, line?, summary? }[]`，至多三条）—— 形态与填充都住本任务，阻断数与摘要行只在 `Run.#roundOf` 一处产出，`findings` 仍是该轮载体的 graded findings 总数；两条被形状撞到的既有 `toEqual`（`FOLDED_BOARD` 的三档形状与 `outcome.display`）由本任务在同一波内重锚；words 层持有六列名（`program.cells` 就是这一份，旧键集 `spec` / `plan` / `wave` / `branch` 退役）、`findings` 的名字、结论段两个格子的词（当前相位、卡点条数）、`died` 五词的封闭建议表、`?` 与 `—` 两个缺位符号，以及逐符号的图例句；图例按 scope 取词（board 得进度 + 判定 + fix 说明，wave board 只得进度）；artifact 面有一个深度判断（`standard` 只印异常块、`full` 印全部观察行），不再是一个布尔。

#### Steps
- 把 `BoardDisplay` 改成 `{ readonly detail: BoardDetail }`，`BoardDetail` 是三值联合 — checkable: `render.test.ts` 里 `FOLDED_BOARD` 的 `toEqual` 与 `commands.test.ts` 里 `outcome.display` 的 `toEqual` 都改成 `{ detail }` 后在同一波内绿，且全仓不再有 display 的 `notes:` / `artifacts:` 字段
- `#token` 的 notes 正文读处按深度改写（`display.notes` → `display.detail === "full"`），只到编译与闭包绿为止，notes 段的语义面仍归 Task 4 — checkable: `pnpm exec tsc --noEmit -p packages/cdd-engine` 零错，且 `#token` 里没有 `display.notes` 读处
- board 的 `keys` 换成 `[{ key: "plan" }, { key: "spec" }, { key: "detail" }]`，`artifacts` 与 `notes` 两条删掉 — checkable: `channel-closure.guard.test.ts` 的两条腿（无孤儿行 / 无未声明键）各一条断言，都在新集合上绿
- 在 `ARGV_CHANNEL` 增 `detail`（`type: "enum"`, `values: ["brief","standard","full"]`），删 `notes` 与 `artifacts` 两行 — checkable: `channel-closure.guard.test.ts` 的闭包断言在新集合上仍为绿（无孤儿行、无未声明键）
- `BoardCommand.displayOf` 只读 `parsed.args.detail`，缺省落 `standard` — checkable: `commands.test.ts` 里 board 的 display 断言给出 `{ detail: "standard" }` 与 `{ detail: "full" }` 两态
- `CarrierContent` 改成判别式（`{ kind: "unreadable" }` / `{ kind: "content", findings, notes }`），`BoardRound.blocked` 改成三态判别（`{ kind: "count", n }` / `{ kind: "fix-round" }` / `{ kind: "unreadable" }`）：阻断数只在 `Run.#roundOf` 一处数出（读 `RoundFinding.severity`），fix 轮判 `fix-round`、载体不可读判 `unreadable`，`findings` 的语义不变；产者 `#freshOf` 的零内容分支跟着改判 `content`（两个空数组），只有四条不可读信号留在 `unreadable`，`regradeOf` 与 `#priorOf` 在 `unreadable` 上的默认是空 findings（写进那一处）；同一处把阻断级条目按载体里的顺序投影成 `BoardRound.blockerRows`（`section` / `line` / `summary` 各字段缺则略去，至多三条）— checkable: 同一份台账里三态各有一条记录的事实层断言 —— 真「读不到」那一支给出 `unreadable`（由 `#freshOf` 的四条不可读信号产生，不由渲染层手写字面量构造）、fix 轮记录给出 `fix-round`、有阻断级条目的 review 轮给出 `count` 与条数；同一份台账里阻断级条目超过三条时 `blockerRows` 只交出三条且顺序与载体一致；邻臂 = 一份可读、`findings` 为空、无 notes 的载体让 `blocked` 印 `0` 而不是 `?`（同一份台账里再放一条不可读的作对照，两格逐字不同）；且 `#roundOf` 是唯一把 `severity` 数成阻断数、唯一产出摘要行的地方
- 在 words 层加六列名、`findings` 名、结论段两个格子的词（当前相位、卡点条数）、`diedAdvice` 五词封闭表（`child-exit` · `spawn-failure` · `over-budget` · `stalled` · `signal`）、`?` 与 `—`，并把 `program.cells` 换成同一份六列名、旧键集 `spec` / `plan` / `wave` / `branch` 退役 — checkable: `words.test.ts` 逐名断言存在（含结论段的两格词），五个 died 词每个都有非空建议、`round-blocked` 与 `contract-violation` 不在该表里，且 words 层只有一套列词（`program.cells` 与六列名是同一份，旧键集零命中）
- 格键换名字，读者跟着改到编译绿：`surface/render/board.ts#BoardView.#phaseRow` 以 `program.cells` 为格序并索引 `bodies[key]`，键集一改那里即类型错，本波只把它的格序读处改到编译通过为止，相位行的表语义仍归 Task 3 — checkable: `pnpm exec tsc --noEmit -p packages/cdd-engine` 零错，`#phaseRow` 里旧键集的名字零出现；本波的相位行只印 `phase <slug>` · 状态字与标题（`bodies` 仍按退役的键集索引，一格也命不中），两条既有相位行断言重锚到这一读法 —— 逐字为 `  phase p9  Draft   title: P9 spec` 与 `  phase p9  Draft`，`wave W1…` 与每一段轮次在这一波零出现；Task 3 的波按表语义把它们改回六格（两条断言因此各重锚一次：本波为编译、Task 3 为表）
- 后缀计数收窄到 findings：`#token` 不再把 `count(...)` 用在 findings 上（第五列由 Task 3 的六格表给出，本波只保证 token 上不再有它），`notes +M` 的计数保留、`tokens.count` 这个模板不退役，`full` 下 notes 仍印它的计数 — checkable: 轮次 token 的断言里 `+N` 零出现，且 `--detail full` 下 notes 仍带计数（既有 `notes +2` 那条断言按新锚保留、`standard` 下该计数零出现）
- 图例改成逐符号说明、按 scope 取词：board 得进度 + 判定 + fix 说明，wave board 只得进度 — checkable: `render.test.ts` 的图例断言包含进度三符号、判定三符号与那句 fix 说明；wave board 的图例只有进度三符号（`graph.ts` 侧一条臂，判定符号零出现）
- `#artifactRows` 的两处 `display.artifacts` 读处改成深度判断：`standard` 只印异常块，`full` 印全部观察行 — checkable: 一条同时含健康观察与异常观察的夹具在 `standard` 下只印异常行、在 `full` 下两行都在

#### Acceptance
`--detail` 是 board 唯一的显示旗标；`--notes` / `--artifacts` 从声明面消失且无残留读处；words 层是六列名、`findings` 名、died 建议表、`?`/`—` 的唯一家，列词只有一套；artifact 面在 `standard` 与 `full` 下各有确定读数；`BoardRound` 上 `blocked`（三态判别）、`blockerRows`（至多三条摘要）与 `findings` 各有来源，阻断数与摘要行只由 `#roundOf` 产出；`#token` 上退场的只有 findings 的后缀计数，`notes +M` 的模板保全；图例按 scope 取词且 wave board 不带判定符号；本任务亲手重锚的两条既有断言在同一波内绿；引擎侧无任何机器格式新增。

#### DependsOn
none

### Task 2: 引擎 · 相位行的两个来源收成一个

#### Objective
相位行的**状态**与**短名**都改从章程的登记行读，相位 spec 自己的 `status:` 不再被读；两集合（文档索引 vs 章程登记行）的差各有自己的呈现。

#### Files
packages/cdd-engine/src/run/index.ts · packages/cdd-engine/src/docs/identity/doc-parse.ts · packages/cdd-engine/src/bin.ts · packages/cdd-engine/src/__tests__/phase-order.test.ts（本任务新建：`src/__tests__/` 里今天没有这个文件，行序臂没有别的落点）

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §2.2 — 短名读章程登记行的 `#` 格，不派生；无登记行 → 印 `?`
- 规格 §2.4 — 状态读章程 `Design spec` 与 `Implementation plan` 两格，spec 自己的 `status:` 不再被读
- 规格 §2.4 — 一格两枚 `✔`/`○` 按章程列序并排，不做合成；任一格不可读 → `?`；`unregistered` → 两枚都不印
- 规格 §2.4 — 有登记行无文档 → 表尾 `missing: P<n> (<file>)`
- 规格 §2.4 — 一格写了两个文件名 → 一行一项、逐项判，不取第一个
- 规格 §2.2 — `blocked` 一格取该相位行按 `spec → plan → branch` 第一个有未通过轮的子行：review 轮印其载体里阻断级条目数 · fix 轮印 `—` · 无未通过轮印 `0` · 载体不可读印 `?`
- 规格 §4.2 — 登记行缺失时短名印 `?`、状态两枚都不印，文档仍在枚举里
- 规格 验收「事实 · 状态来源」— 两格各有 `✔` / `○` / `?` 三种读数，四格各有一臂
- 规格 验收「渲染 · 相位行」— 相位行就是节点板那套列里的一行，不另立一套格；短名 · `轮次` · `findings` · `blocked` 各格按本节读数
- 规格 验收「事实 · 两集合差」— 两种差各有呈现且都能在夹具里造出来

**树上符号（不进入 `U`）**

- `run/index.ts#Run.phaseOf` · `#phasesOf` · `BoardPhase` —— 相位行的唯一装配处
- `run/index.ts#BoardReads` —— 现有成员是 `docFacts` · `phases` · `charterSeat`；章程登记行的读面是本任务要新增的那一格（名字与本任务同批定）
- `bin.ts#Boot.phaseOrdinalOf` —— 相位 slug 的序数派生（正则容许可选的 `-design` 尾）
- `bin.ts#Boot.phaseCompare` —— 序数到行序的排序（同号落到 `rel`）
- `run/index.ts#Run.#roundOf` · `BoardRound.blocked` —— 只读不产：三态判别的形态与填充都住 Task 1（`#roundOf`），本任务与渲染层都只读这一格
- `docs/identity/doc-parse.ts#ChainPhase` —— 章程登记行的解析面（`id` · `designCell` · `planCell`）

#### Produces
`BoardPhase` 的状态由章程两格派生（每列一个读数数组 + 一个短名），相位 spec 的 `status:` 从读面上消失；两种集合差各有自己的格子（行内 `unregistered` / 表尾 `missing:`），两者都不隐藏；配对键是章程登记行的 `#` 格（`P53`）与相位 slug 的序数，序数派生只住 `Boot.phaseOrdinalOf` 一处且容许可选的 `-design` 尾；没有 `-p<n>` 尾的 slug 序数派生是 `null`，这一支按登记行 `Design spec` 格里的文件名 basename 配对，两者都配不上才落 `unregistered` —— `unregistered` 因此仍只指「树上有文档、章程没有登记行」（§4.2 那一个定义），不指「slug 拼法与 `#` 格不同」。

`BoardReads` 新增一格章程登记行的读面（返回 `ChainPhase[]`，名字与本任务同批定）：它由 `bin.ts#Boot` 实现、由 `Run#phasesOf` 读 —— 这是本任务的交付物，不是树上已有的成员。序数正则容许可选的 `-design` 尾之后，今天一律落到 `rel` 兜底的相位 slug 各自拿到序数，**程序的顺序因而是相位号的数值序（同号时 `rel` 兜底）**；这是本次派生的意图、不是副作用，所以需要一条臂钉住它。`BoardRound.blocked` 是三态判别，由 Task 1 的 `Run.#roundOf` 填出（本任务只读这一格，不另立第二份推导），渲染按格映射：`count` → 条数、`fix-round` → `—`、`unreadable` → `?`。

状态格的形状是 `{ design: readonly Reading[], plan: readonly Reading[] }`（`Reading` 是 `✔` / `○` / `?`）：每列一个读数数组，按格内文件名顺序（§2.4 的一对多只在那里定义，一格两名不丢第二项）；渲染按列序并排两列、列内按项序并置。这个新形状由**同一波的 Task 4** 在 `surface/render/board.ts#BoardView.#phaseRow` 接上 —— 两处各写一句，不靠默契。

#### Steps
- `#phasesOf` 在枚举之后经 `BoardReads` 新增的那一格补一次章程读取，把登记行的 `#` 格（`P53`）与相位 slug 的序数配对；序数派生只住 `Boot.phaseOrdinalOf`，其正则容许可选的 `-design` 尾；序数为 `null` 的 slug 按登记行 `Design spec` 格里的文件名 basename 配对 — checkable: 夹具里带 `-design` 尾的相位 slug 与章程登记行配上对（`✔` 与 `○` 两枚读数都在）；另一张带 `program:`、无 `-p<n>` 尾、章程有对应登记行的夹具里短名取到 `#` 格、两枚状态读数都在（不是 `shortName: null` 加两枚都不印）；且 `Run.phaseOf` 的返回里没有一处来自相位 spec 自身 `status:` 的读数
- 收窄 `rel` 兜底的覆盖面：容 `-design` 尾之后只有不带 `-p<n>` 尾的 slug 落到 `rel`，程序行序因而是相位号的数值序 — checkable: `phase-order.test.ts` 用三个以 `-design` 收尾的相位 slug（形如 `…-p2-design` / `…-p10-design` / `…-p1-design`，本仓相位的真实形状）断言行序为 `p1` → `p2` → `p10`，再加一条不带 `-p<n>` 尾的 slug 落 `rel` 兜底（正则不放宽时行序臂必红）
- `Run.phaseOf` 的返回改成 `{ shortName, status: { design: readonly Reading[], plan: readonly Reading[] }, … }`（每列一个读数数组，`Reading` 是 `✔` / `○` / `?`），`shortName` 取登记行 `#` 格 — checkable: 无登记行的相位返回 `shortName: null`，渲染层拿到的不是空串；单名一格也交数组（不交标量），列序固定为 `design` 在前
- 未登记文档与缺文档登记行各产生一条可渲染的值 — checkable: 两张夹具（分别只有文档 / 只有登记行）各得到一条，且没有一条混进另一类
- 删掉 `Run.phaseOf` 里 `status: spec?.doc?.status ?? null` 这一格（含注释里对它的引用） — checkable: 相位 spec 的 `status:` 与章程两格矛盾时，`Run.phaseOf` 的读数跟着章程走（一条夹具）
- 一格写了两个文件名时逐项配对、逐项判，不取第一个；两项读数落在同一列的数组里，按格内文件名顺序 — checkable: 一张 `Design spec` 格写两个文件名的夹具让 `status.design` 交出两项读数，第二项不借用第一项的读数，且渲染按列序并排、列内按项序并置
- 阻断数只读 `BoardRound.blocked` 的三态判别：`count` 印条数、`fix-round` 印 `—`、`unreadable` 印 `?`（fix 轮这一支由本任务补上，四条读数另有「无未通过轮印 `0`」一支）— checkable: fix 轮夹具给出 `—` 而不是 `0`，且本任务没有一处再数 `RoundFinding.severity`；三态本身由事实层夹具判（`#freshOf` 的真「读不到」那一支），不由渲染层手写字面量造

#### Acceptance
相位行的状态与短名只有一个来源（章程登记行）；两集合差在正常、缺文档、缺登记三种输入下各有确定读数；相位 spec 自身的 `status:` 不再参与相位行；一格两名与 `blocked` 的四个读数各有臂（一格两名落在同一列的数组里）；`BoardReads` 的章程登记行读面是本任务新增的一格；程序行序是相位号的数值序且有一条钉在 `-design` 尾上的臂；状态格的形状由同一波的 Task 4 接上。

#### DependsOn
1

### Task 3: 引擎 · 程序板的表

#### Objective
程序板只印未 Done 的相位，每行六列、列宽固定，表尾一行 `done N · P1…Pk (latest Pk)`，差集行各自成行；行序用 Task 2 的数值序（同号 `rel` 兜底），`brief` 不印表。

#### Files
packages/cdd-engine/src/surface/render/board.ts · packages/cdd-engine/src/surface/words/words.ts · packages/cdd-engine/src/surface/render/__tests__/render.test.ts

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §2.1 — 每个未 Done 的相位一行，列宽固定，常数进表头，行间可纵向比对
- 规格 §2.2 — 六列；`轮次` 印 `spec 5 · plan 5`，`findings` 印 `31/31`（按 spec·plan 列序），`blocked` 一格
- 规格 §2.2 — 不进表的四样：notes 计数 · 截断标题 · `wave W1…` · `title:` 这个词
- 规格 §2.3 — 只印未 Done 的相位（注册序），表尾 `done N · P1…Pk (latest Pk)`；注册序的取值指 Task 2 的序数派生 —— 相位号的数值序，同号时 `rel` 兜底
- 规格 §2.4 — `unregistered` 行内呈现、`missing:` 表尾呈现
- 规格 §2.5 — 两板共用一套列，差的是行的来处
- 规格 验收「渲染 · 表」— 一行一个、注册序、列宽固定；Done 只在表尾那行里
- 规格 验收「渲染 · 相位行」— 表里不出现 notes 计数、`title:`、`wave W…` 字面

**树上符号（不进入 `U`）**

- `surface/render/board.ts#BoardView.renderProgram` · `#programRows` · `#phaseRow`
- `surface/render/board.ts#BoardView.#lastUnpassedOf` —— Task 4 交的选轮读处（本任务只调用，不自立第二份推导）
- `surface/words/words.ts#boardWords().program` —— 表头词汇与格序（`program.cells`，Task 1 落的那份六列名）；`done` / `missing` 两行的模板是本任务新建、与表头词汇同住 `program`

#### Produces
程序板是一张六列对齐的表：只含未 Done 的相位与前两类差集行，表尾一行给条数与最近身份；六列的格序取自 `program.cells` 那一份列词，`轮次` 一格两段（`spec 5 · plan 5`）、`findings` 一格两枚（`31/31`，按 spec → plan 列序）、`blocked` 一格取三态映射后的 `N` / `—` / `?`，无来源的一段印 `?`；`done` 与 `missing:` 两块模板是本任务新建的 `program` 成员；`brief` 深度下整张表不出现；`notes` / `title:` / `wave W…` 三个字面在程序板零出现。

#### Steps
- `#phaseRow` 改成六列定宽行：`轮次` 按 `spec → plan` 印 `spec 5 · plan 5`、`findings` 按同一列序印两枚合计、`版本 / 任务集 / 波` 印 `wave <完成>/<总>`、`state` 格印章程两枚读数（不合成）— checkable: 相位行夹具对四格各一条字节断言，列数与前缀空格与相邻行相等；同一行里 `findings` 的数值只出现一次（`轮次` 格逐字不含 `+<数字>`，第五列印它的裸值）
- `blocked` 格取该相位行按 `spec → plan → branch` 第一个有未通过轮的子行，选轮调 Task 4 的 `#lastUnpassedOf(row)` — checkable: 四条臂 —— 有阻断级条目印 `N`、无未通过轮印 `0`、fix 轮印 `—`、载体不可读印 `?`；同一夹具里相位行的 `blocked` 与 `stuck:` 段取到同一条 `(cycle, attempt)`
- 无来源的段印 `?` 而不是空串：一个相位只有 `spec` 子行时，`轮次` 的第二段与 `findings` 的第二枚印 `?`（§4.2 的缺字段读数延伸到这两格）— checkable: 该夹具给出 `轮次` = `spec 5 · ?`、`findings` = `31/?`，且六格里空串零出现
- `renderProgram` 过滤掉两格皆 Done 的相位，并补 `done N · P1…Pk (latest Pk)` 与 `missing:` 两类尾行（两块模板是本任务新建的 `program` 成员）— checkable: 全 Done 的夹具只得到尾行、无表；混合夹具的表行数等于未 Done 相位数；只有登记行的夹具里 `missing:` 尾行出现一次
- `#phaseRow` 不再印 `notes` 计数、`title:`、`wave W…` — checkable: 这三串在程序板的渲染输出里计数为 0

#### Acceptance
程序板在 `standard` 下是一张可纵向比对的表，六格的格序取自 `program.cells` 那一份列词；`轮次` / `findings` / `blocked` 三格各有字节断言，`blocked` 的三态与「空 → `?`」各有臂且与 `stuck:` 同取一轮；同一行里 `findings` 的数值只出现一次（`轮次` 格不含计数）；`brief` 下不印表；三个退役字面零出现；Done 相位只出现在表尾那一行。

#### DependsOn
2, 5

### Task 4: 引擎 · 节点板的表

#### Objective
节点板的每一行改用与程序板同一套六列（版本 / 任务集 / 波按行种类取值），失败的尝试在 `standard` 就各占一段。

#### Files
packages/cdd-engine/src/surface/render/board.ts · packages/cdd-engine/src/surface/words/words.ts · packages/cdd-engine/src/surface/render/__tests__/render.test.ts

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §2.5 — 一套列；doc 行印登记的版本（只印 `doc.version`，相位 spec 自己的 `status:` 不再被读）、wave 行印任务集、相位行印 `wave n/m`；`state` 格按行种类取值（本树的 wave / branch 行印进度符号，doc 行印 `—`）；没有来源的格（branch 行的第三格）留空，不印占位符
- 规格 §2.5 — doc 行的 `state` 格不派生（印 `—`）：「这一行跑到哪了」由 wave 行的进度符号与 branch 行的闭合态回答，doc 行回答的是「它被评审了几轮」；`BoardRound.passed`（一轮写完载体即为真）不参与任何进度符号的判定；版本位只印 `doc.version`
- 规格 §1.3 — artifact 面按深度取值：`standard` 只印异常块，`full` 印全部观察行
- 规格 §2.5 — 轮次按声明的动词序，失败的尝试各占一段，成功的轮次合并成一个数
- 规格 §2.5 — `findings` 是该行全部轮载体里 graded findings 的合计，一个数；`notes` 不在 `standard` 出现
- 规格 §3.3 — 完成与通过分两个符号
- 规格 验收「渲染 · 节点板列集」— 六列同一套读法；wave 行的版本位印任务集；`blocked` 与 `stuck:` 读同一轮、只有一个数值，渲染只读 `BoardRound.blocked`，选轮只有 `#lastUnpassedOf` 一处（`#tokensOf` 与 Task 3 的 `#phaseRow` 都调它，Task 6 的 `stuck:` 同）
- 规格 验收「渲染 · 计数」— `notes` 不在 `standard` 出现

**树上符号（不进入 `U`）**

- `surface/render/board.ts#BoardView.#docRow` · `#waveRows` · `#branchRow` · `#tokensOf`
- `surface/render/board.ts#BoardView.#lastUnpassedOf` —— 选轮的唯一读处，本任务新建；Task 3 的 `#phaseRow` 与 Task 6 的 `stuck:` 都只调它
- `surface/words/words.ts#boardWords().lines` —— 行标签词
- `run/index.ts#BoardPhase.status` —— Task 2 在同一波把它改成每列一个读数数组；本任务的 `#phaseRow` 是它的第一个读者（形状由 Task 2 定，本任务只接）

#### Produces
节点板的四种行（doc / wave / branch / 未来相位行）读同一套六列；`{1,2,3}` 印在版本位；doc 行的版本位只印 `doc.version`，`doc.status` 不再被读；doc 行的 `state` 格印 `—`（不派生、不读 `BoardRound.passed`），进度读数只由 wave 行与 branch 行的闭合态给出；`notes` 只在 `full` 出现；失败段（`✗` 与 `✗→✓`）在 `standard` 就印；branch 行的第三格留空，`—` 只属 fix 轮的 `blocked`；`blocked` 一格读 `BoardRound.blocked`，选轮由 `#lastUnpassedOf(row)` 一处给出（行内坐标，`(cycle, attempt)` 不跨行比较），同板的其它读处只调它；`findings` 与 `blocked` 不同来源，且同一行里 `findings` 的数值只出现一次；artifact 面 `standard` 只印异常块、`full` 印全部观察行；`BoardPhase.status` 的新形状（每列一个读数数组）由本任务在本波读上：`#phaseRow` 按列序并排、列内按项序并置，不做合成。

#### Steps
- `#docRow` / `#waveRows` / `#branchRow` 统一走一个列装配函数，按行种类取第三格与 `state` — checkable: `render.test.ts` 的四类行在六格（行标签 · 状态 · 版本/任务集/波 · 轮次 · findings · blocked）上逐一对应，列数与前缀空格一致，`findings` 与 `blocked` 各读各的来源，且同一行里 `findings` 的数值只出现一次（轮次格里不含计数）；doc 行的 `state` 格为 `—`，且 `pass` 值不出现在任何进度符号的判定里
- 选轮收进 `#lastUnpassedOf(row)`：行内坐标、`(cycle, attempt)` 不跨行比较，`#tokensOf` 与 `blocked` 格都只调它 — checkable: 同一夹具下节点板的 `blocked` 与 `stuck:` 段取到同一条 `(cycle, attempt)`；两个不同行上同 `(cycle, attempt)` 的记录各自取本行的轮
- doc 行的 `state` 格印 `—`，不派生（`BoardRound.passed` 是判定面的事实，一轮写完载体即为真）；版本位只印 `doc.version`，`doc.status` 不再被读 — checkable: 两张 doc 行夹具（一张末轮 `targetAction` 为真但行仍未闭合、一张一轮都没通过）都给出 `—`，且一份 `status:` 与版本矛盾的前置数据只印版本（`status` 的取值在版本次位零出现）
- `#phaseRow` 在本波读上 Task 2 的状态形状：`status.design` 与 `status.plan` 各是一个读数数组，按列序并排、列内按项序并置，两条既有 `BoardPhase` 字面量（`render.test.ts`）与 `#phaseRow` 的印出同批改到编译与断言绿，表语义仍归 Task 3 — checkable: `pnpm exec tsc --noEmit -p packages/cdd-engine` 零错，一条两列各一项与一条单列两项的夹具印出的字节可分辨，且没有一处印出 `[object Object]`
- wave 行的第三格印任务集，branch 行的第三格留空（对齐用空格补齐，不印占位符） — checkable: wave 行夹具断言该格为任务集，branch 行夹具断言该格为空白，且 fix 轮 `blocked` 的 `—` 仍在（同一断言文件里两处对照）
- `notes` 段由 `detail === "full"` 控制，`standard` 下零出现 — checkable: `render.test.ts` 的两档对照（`standard` 无 `notes`、`full` 有）
- 失败段在 `standard` 就出现，且 `✗` 与 `✗→✓` 由同一处判定 — checkable: 一条含 `a2` 与 `a3` 的夹具在 `standard` 印出三段
- artifact 行按深度取值：`standard` 只印异常块，`full` 印全部观察行 — checkable: 一条同时含健康观察与异常观察的夹具在 `standard` 下只印异常行、`full` 下两行都在

#### Acceptance
节点板与程序板共用一套列语法；第三格与 `state` 格按行种类取值且都有臂（doc 行的 `state` 格印 `—`，进度读数由 wave 行与分支闭合态回答），没有来源的格留空；版本位只印 `doc.version`（`doc.status` 退场）；`notes`、artifact 行与失败段的显示档位与规格一致，`—` 只属 fix 轮的 `blocked`，`blocked` 一格只读 `BoardRound.blocked` 且选轮只由 `#lastUnpassedOf` 一处给出；同一行里 `findings` 的数值只出现一次。

#### DependsOn
1

### Task 5: 引擎 · 两族、被杀的建议、每格点名

#### Objective
轮次结束的七个词分成两族并各得一词（`died:` / `blocked:`），树级每格点名它所属的行，`died:` 接 words 层的封闭建议表，`blocked:` 不带建议。

#### Files
packages/cdd-engine/src/run/ledger/ledger.ts · packages/cdd-engine/src/run/advance/lifecycle.ts · packages/cdd-engine/src/run/index.ts · packages/cdd-engine/src/surface/render/board.ts · packages/cdd-engine/src/surface/words/words.ts · packages/cdd-engine/src/run/ledger/__tests__/ledger.test.ts · packages/cdd-engine/src/run/advance/__tests__/advance.test.ts · packages/cdd-engine/src/surface/render/__tests__/render.test.ts

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §3.1 — 七个 stop word 分两族，一族一个词，分法只住一处
- 规格 §3.1 — `died:` 带恢复建议、`blocked:` 不带
- 规格 §3.1 — `blocked` 是轮次的判决，读者的反应是继续；`died` 是中断，反应是查
- 规格 §3.2 — 树级每格带行标签（`wave W2 · fix 2` · `spec · fix 2` · `branch · review 1`）
- 规格 §3.2 — 行内 `✗` 是本行的轮次，两套编号不共用投影
- 规格 验收「事实 · died 与 blocked」— 分法只住一处，两族各一词，`crashed` 字不再出现
- 规格 验收「渲染 · died 带建议」— 五个 died 词各一句、blocked 两词零建议
- 规格 验收「渲染 · 每格点名」— 同一 op 与 cycle 在两个不同行上各有一条时两格可分辨

**树上符号（不进入 `U`）**

- `run/ledger/ledger.ts#Ledger.crashedOf` · `#stopWordCauseOf` · `Ledger.nodeRecordsOf`（公开方法，不是私有）· `CrashedRound`
- `run/advance/lifecycle.ts#LifecycleLedger.crashedOf` —— 收对的 seam；它的生产调用处是 `LifecycleLedger#stopOf`（`#faceOf` 的下游），那一处只取 `.cause`
- `run/index.ts#boardOf` 的装配行 `crashedOf(this.#ledger.nodeRecordsOf(...))` —— 两个生产调用之一（另一个是 `LifecycleLedger#stopOf`），改对形状后两处都得跟着传一对（`Run.#rowsOf` 只装 `BoardRow`，不在这条链上）；`#stopOf` 手里没有行词（`frame.key` 在它的调用方 `#faceOf` 上），那一处传 `line: ""` 且只读 `.cause` —— 空标签不上任何板面（板面的行标签只由 `boardOf` 那条调用产出）
- `run/ledger/__tests__/ledger.test.ts` · `run/advance/__tests__/advance.test.ts` —— 两族字段与 `#faceOf` 路径的既有夹具
- `surface/render/__tests__/render.test.ts` —— `died:` / `blocked:` 两行与每格行标签的断言面
- `surface/render/board.ts#BoardView.#factRows` —— 树级那两行的渲染处
- `surface/words/words.ts#boardWords().facts` —— `crashed` 行的词与 join

#### Produces
两族各一词且分法只有一个判据处；树级每格带它所属的行标签；`died:` 的建议来自 words 封闭表、`blocked:` 无建议；`crashed` 这个词在 board 输出里零出现，账本写面字节不变；行标签从登记行来、不从记录来（`RoundRecord` 不加字段）。

#### Steps
- `CrashedRound` 增 `line`（所属行的标签）与 `family`（`died` / `blocked`）两个非持久字段；行标签的来源是登记的**行**而不是记录 —— `nodeRecordsOf` 交出的由裸记录改成 `{ line, record }` 对，`crashedOf` 收对，`RoundRecord` 不加字段，账本字节不动 — checkable: `ledger.test.ts` 的既有夹具在新字段上给出两族各一条，且 `stopWordCauseOf` 仍只在一处；`boardOf` 的装配行、`LifecycleLedger#stopOf`（`line: ""`，只读 `.cause`）与两个既有测试的调用处都按对改写后编译通过
- `#factRows` 把一行拆成两行渲染，词由 words 层给 — checkable: 两族混合的夹具输出里 `died:` 与 `blocked:` 各一行、`crashed:` 计数为 0
- `died:` 行接 words 的封闭建议表，`blocked:` 行不接 — checkable: 五词各断言一句建议；`round-blocked` 那条断言输出里不含建议字面
- 每格前缀行标签：标签由渲染层从台账的行词派生（`phase-spec` → `spec`、`tasks-<ids>` → `wave W<n>`，`branch` 原样），其中 `W<n>` 的序号取自派生波序而不是行词 — checkable: 一条 wave 行上的 fix 轮印 `wave W2 · fix 2`（字节断言），且两个不同行上同 `op` 同 `cycle` 的夹具两格可区分

#### Acceptance
七个词分成两族且分法只有一处；`died:` 建议来自封闭表、`blocked:` 零建议；树级每格点名所属行；`crashed` 一词从输出消失；账本文件字节不变；行标签来自登记行而不是记录。

#### DependsOn
4

### Task 6: 引擎 · `stuck:` 段与缺字段的四处

#### Objective
board 新增 `stuck:` 段：读该行最后一次未通过的轮，印条数与至多三条摘要；四个缺字段位各印 `?` 或 `—`，不印 0。

#### Files
packages/cdd-engine/src/surface/render/board.ts · packages/cdd-engine/src/run/index.ts · packages/cdd-engine/src/surface/words/words.ts · packages/cdd-engine/src/surface/render/__tests__/render.test.ts

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §4.1 — 取该行最后一次未通过的轮，印 `stuck: <行> · <op> <cycle> · <n> 条`，下接至多三条 `<section>:<line> <summary>`
- 规格 §4.1 — 最后一次未通过的是 fix 轮时印 `stuck: <行> · <op> <cycle> · held by rulings` 而不是 `0 条`（该轮载体不产 findings），摘要行跟着不印
- 规格 验收「渲染 · stuck」— fix 轮印 `held by rulings`；这条子句与条数同一处读、同住 words 层
- 规格 §4.1 — 「该行」在两个布局里各自有定义：节点板取最后一个未闭合的行；程序板取第一个未 Done 的相位，再按 `spec → plan → branch` 取第一个有未通过轮的行
- 规格 §4.1 — 没有未通过轮 → 段不印
- 规格 §4.2 — 载体不可读印 `?` 不印 0；章程不可读时状态列全印 `?` 并在 `stuck:` 位次上印一行说明；登记行缺失时短名印 `?`、状态两枚都不印
- 规格 §2.5 — fix 轮的 `blocked` 印 `—`；`—` 只属这一格
- 规格 验收「渲染 · 三问」— `standard` 及以上三问各有一段（进度、`stuck:`、`next:`），`brief` 是显式降级
- 规格 验收「渲染 · stuck」— 三态（有 / 无 / 缺 field）各有臂，两布局各取哪一行各有一臂
- 规格 验收「渲染 · 缺字段印 ?」— 可读 / 不可读两臂

**树上符号（不进入 `U`）**

- `run/index.ts#Run.#roundOf` · `CarrierContent` —— `findings` 的 severity 来源；三态判别由 Task 1 填出，本任务只读
- `run/index.ts#BoardRound.blocked` · `#BoardRound.blockerRows` · `surface/render/board.ts#BoardView.#lastUnpassedOf` —— 本任务只读不产（`stuck:` 的条数与 `blocked` 同源、摘要三行是 `blockerRows` 的投影，两者都由 Task 1 的 `Run.#roundOf` 填出，不另立第二份推导）
- `surface/render/board.ts#BoardView.render` 的段顺序 —— 三问各段的位置

#### Produces
`stuck:` 段回答「卡在哪」：条数 + 至多三条摘要（摘要三行读 `BoardRound.blockerRows`，本任务只决定印哪几条与缺哪一段），缺 `section` / `line` / `summary` 时少印那一段；四个缺字段位各有确定读数（`?` / `—` / 不印）；章程不可读时 `stuck:` 位次上有一行说明（句子住 words 层）；`blocked` 与 `stuck:` 读同一轮，只有一个数值。

结论段回答「跑到哪了」的那半屏：当前相位、卡点条数与接续位置，两个格子的词由 Task 1 的 words 层持有，卡点条数与 `stuck:` 同源。

`stuck:` 的条数按轮种类分两种字节：review 轮印 `<n> 条`（`n` 是该轮载体的阻断级条目数），fix 轮印 `held by rulings` —— 两种字节都由 words 层持有（与 `?` / `—` / `findings N` 同处），渲染器不自持这句话，也不会把一个 fix 轮印成 `0 条`。

#### Steps
- 接上已存在的选轮读处：`stuck:` 与 `blocked` 都读 Task 4 的 `#lastUnpassedOf(row)`，摘要三行只读 `BoardRound.blockerRows`（本任务不新立一个值，也不在事实层再产一份）— checkable: 夹具给出该轮的 `(cycle, attempt)` 与条数；无未通过轮时该处交出空；条数与 `BoardRound.blocked`、摘要与 `BoardRound.blockerRows` 各自同一处读，且全篇只有 `#lastUnpassedOf` 一处选轮
- 渲染 `stuck:` 段（在结论段之后、表之前） — checkable: 三态夹具分别得到该段、无该段、缺一段摘要的形态；载体里阻断级条目超过三条时只印三条（顺序与载体一致）；fix 轮夹具印 `held by rulings` 且同一段里不出现 `0 条`
- 两布局的「该行」各按规格取值 — checkable: 程序板夹具（第一个未 Done 的相位在第一行有未通过轮、第二行也有）取到第一行；节点板夹具取最后未闭合的行
- 段的次序定为「结论段 → `stuck:` → 表 → `next:`」：结论段印当前相位与卡点条数，`brief` 下只剩结论段（含 `done N · …` 那一行）与 `next:`，不印相位表、不印 `stuck:` — checkable: `brief` 与 `standard` 两档的夹具都含该段（当前相位与卡点条数两格各一条字节断言，卡点条数与 `stuck:` 同源），`brief` 那条另测 done 计数行在内，`standard` 另测表与 `stuck:` 在结论段之后
- 四个缺字段位落 `?` / `—` — checkable: 载体不可读的夹具印 `?`，fix 轮印 `—`，两者都不是 `0`
- 章程不可读 / 登记表解析不出时，状态列全印 `?`，`stuck:` 位次上印一行说明 — checkable: 一张章程解析不出的夹具在 `stuck:` 位次上得到该说明行，且状态格没有一处退回相位 spec 的 `status:`

#### Acceptance
「卡在哪」有段可读；两个布局各自的行选择有定义且各有臂；四个缺字段位印 `?` 或 `—`，没有一处把「读不到」印成 0；fix 轮印 `held by rulings`、review 轮印条数，两种字节都由 words 层持有；摘要三行只读 `BoardRound.blockerRows`，超过三条时只印三条；结论段含当前相位与卡点条数两格，`brief` 与 `standard` 两档都印，`brief` 只含结论段（含 done 计数行）与 `next:`，不印相位表与 `stuck:`；`stuck:` 的条数与 `blocked` 同读一格，本任务只读不产；章程不可读时 `stuck:` 位次有一行说明，不退回 spec 的 `status:`。

#### DependsOn
3

### Task 7: 重锚既有断言与消费面

#### Objective
被形状改动撞到的既有断言收尾：第 1–6 波各自重锚了撞到自己的那几条，这里只把仍红的断言按新形状收尾（不删测那件事），两份 cdd-engine README 的 board usage 行与 `--detail` 同批落地，`presentation-surface` 的两处正则随行更新，一份 minor changeset 同批进仓。

#### Files
packages/cdd-engine/src/surface/render/__tests__/render.test.ts · packages/cdd-engine/src/surface/words/__tests__/words.test.ts · packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts · packages/kairos/tests/presentation-surface.test.ts · packages/cdd-engine/README.md · packages/cdd-engine/README.zh-CN.md · .changeset/p54-board-reads.md

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 验收「文档 · 消费面同步」— 两份 cdd-engine README 的 board usage 行与 `presentation-surface` 两处同步，`--detail` 在三处（declare · README · 测试断言）同批；`--notes` / `--artifacts` 的退役只落在声明面与测试断言面（仓库里没有任何一处 README 文档过这两个旗标）
- 规格 §1.3 — artifact 面 `standard` 只印异常块、`full` 印全部观察行（四条既有 `--notes` / `--artifacts` 臂按这个答案改锚）
- 规格 验收「渲染 · 深度轴」— `--detail brief` 不含相位表
- 规格 Constraints — 既有断言按新形状重锚，不删除

**树上符号（不进入 `U`）**

- `surface/commands/__tests__/commands.test.ts` 的 board display 断言与 `ARGV_CHANNEL` 闭包读处
- `packages/kairos/tests/presentation-surface.test.ts` 的 `board` usage 正则
- `packages/cdd-engine/README.md` / `README.zh-CN.md` 的命令表 `board` 行
- `.changeset/README.md` 与 `scripts/__tests__/changeset-levels.test.ts` —— 声明面与它的级别判据（D74：级别随方法论契约，`major` 被机械禁掉），本相位的声明走 minor

#### Produces
三份引擎测试在新形状上全绿且没有一处是为了「让它绿」而删掉断言；两份 cdd-engine README 的 board 行与 `--detail` 一致；`presentation-surface` 的正则与 README 同批；`.changeset/` 里一份只挂 `@oscaner-skills/cdd-engine` 的 minor 声明覆盖本次的消费面字节变更（kairos 侧没有可发布的内容：该包 `files` 的发布面不含 `tests/`，而本相位不碰 `skills/`）。

#### Steps
- 逐个把仍红的断言改成新形状下同一件事的断言（撞到第 1–6 波的那几条已由它自己的任务重锚；`--notes` / `--artifacts` 四条臂的 artifact 面按 `standard` 只印异常块、`full` 印全部观察行的答案改锚） — checkable: `pnpm -C packages/cdd-engine exec vitest run` 全绿，且 `git diff` 里没有整条 `it(` 被删
- 两份 cdd-engine README 的 board 行各补 `--detail <brief|standard|full>`；两个退役旗标在任何 README 里都没有文档，退役只落在声明面与测试断言面 — checkable: 两份文件的 board 行逐字对齐，`--detail` 两份各出现一次，`--notes` / `--artifacts` 在仓库 README 里仍是零命中
- `presentation-surface.test.ts` 的正则随行更新 — checkable: `pnpm -C packages/kairos exec vitest run tests/presentation-surface.test.ts` 绿
- 写 `.changeset/p54-board-reads.md`：正文枚举本次消费面变更（`--detail` 一个轴三档 · `--notes` / `--artifacts` 退役 · 六格列与 `died:` / `blocked:` 分家 · `?` / `—` 的缺位读数），不写条数，级别 minor — checkable: `pnpm exec changeset status` 只列出 `@oscaner-skills/cdd-engine` 一项、级别 minor（不列 `@oscaner-skills/kairos`）

#### Acceptance
引擎测试在新形状上全绿且无断言删除；两份 cdd-engine README 与 `presentation-surface` 与声明面一致；`--detail` 在三处同名同值；`.changeset/` 里一份 minor 声明，`changeset status` 只列出 `@oscaner-skills/cdd-engine` 且没有 `major`。

#### DependsOn
6

### Task 8: 夹具对

#### Objective
给 #593 的五条各造一对夹具（违反臂 + 邻臂），并给本相位新增的四条读数各造一条臂；全部落在引擎自有夹具里，不度量本仓文档（D101）。

#### Files
packages/cdd-engine/src/surface/render/__tests__/board-facts.test.ts

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 验收「测试 · fixture 对」— #593 的五条各有违反臂与邻臂（第 6 条「未提交的工作树版本标记」不在本相位范围）；本仓的树不能当断言面
- 规格 §3.1 — 两族各一条臂
- 规格 §4.2 — 四个缺字段位各一条臂
- 规格 验收「事实 · 两集合差」— 两种差各一条臂

**树上符号（不进入 `U`）**

- `surface/render/board.ts#BoardView` —— 夹具的注入面
- `surface/render/board.ts#BoardValue` —— 夹具的构造类型
- `run/index.ts#BoardRow` · `#BoardFacts` —— 夹具的构造类型

#### Produces
一份新测试文件：五对 `#593` 夹具（crashed 两族拆开 · 两处成员集 · `✓` 双义 · 数字不可解 · 重试拆条）+ 两族建议臂 + 四个缺字段臂 + 两类差集臂；每条臂的 violated 与 neighbour 两态都在同一文件里。#593 的第 6 条（未提交的工作树版本标记）不在本相位范围 —— 三问里没有一问需要它，且它要引入一次 git 读；该条在 issue 收口时留档，不由本相位交付。

#### Steps
- 造五对 `#593` 夹具，每对的 violated 态断言当时那个缺陷的字节、neighbour 态断言修好后的字节 — checkable: 文件里五组 `describe` 各含两个 `it`，且改回旧渲染时每组的 violated 断言会红（在答复里给出至少一组的实测）
- 造两族建议臂与四个缺字段臂 — checkable: 五词建议各一条、`round-blocked` 零建议一条、`?` 与 `—` 各一条、`stuck:` 缺字段一条
- 造两类差集臂 — checkable: `unregistered` 与 `missing:` 各一条
- 全文件不读 `docs/kairos/**` 的路径 — checkable: 文件里对 `docs/` 的引用计数为 0

#### Acceptance
新文件在 `pnpm -C packages/cdd-engine exec vitest run` 下全绿；五组夹具各有两态；新增的四类读数各有臂；文件对 `docs/` 零引用（D101）。

#### DependsOn
6

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-05 | 初稿：八个任务、五波（`{1} {2,4} {5} {3} {6} {7,8}`），覆盖规格 16 条验收；词汇与深度轴先行，事实层两来源合一，两板各一张表，两族分家，`stuck:` 与缺字段，重锚与夹具对收尾 | [human] · Claude Opus 5（kairos:cdd-plan · 2026-12-05） |
| v0.2 | 2026-12-05 | 评审 1 的十二条（3 blocker · 9 warn）全采纳，按裁定落笔：Task 2 的配对键改成章程登记行的 `#` 格与相位 slug 的序数（`BoardReads.charterPhases` seam 落 `bin.ts`，序数派生容许可选的 `-design` 尾）· Task 2 的两条 checkable 改成可红形态（点名 `Run.phaseOf` 里 `status: spec?.doc?.status ?? null` 这一格，相位 spec 与章程矛盾时读数跟章程走）· §2.4 一格两名与 `blocked` 的四个读数各有臂 · artifact 面按深度取值（`standard` 只印异常块、`full` 印全部观察行）· `CrashedRound.line` 改从登记行来（`nodeRecordsOf` 交 `{ line, record }` 对，Files 补 `run/advance/lifecycle.ts`）· `stuck:` 位次的章程不可读说明行 · branch 行第三格留空 · Task 7 的 README 落点改到 `packages/cdd-engine` 两份 · Task 8 的 `BoardValue` 家改正 · `—` 的章节归属改 §2.5。Task 4 与 Task 5 的同波拆分（评审 W2）由编排者单独提交 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 1 · 2026-12-05） |
| v0.3 | 2026-12-05 | 编排者的结构面提交（评审 1 的 W2，修复轮按裁定不动 `DependsOn`）：把 Task 5 的边改成 `4`，Task 3 → `2, 5`、Task 6 → `3`、Task 7 与 Task 8 → `6` —— 波从 `{1} {2,4,5} {3} {6} {7,8}` 变成 `{1} {2,4} {5} {3} {6} {7,8}`，使**每一波最多一个任务写 `surface/render/board.ts`**（一波一次 implement 派发，波评审才分得出是谁坏的）；任务 id 集与六节顺序不动 | [human] · Claude Opus 5（kairos:cdd-plan · 结构面 · 2026-12-05） |
| v0.4 | 2026-12-05 | 评审 2 的九条（1 blocker · 8 warn）全采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：Task 6 补上 fix 轮的 `held by rulings`（Consumes 锚点 · Produces 两种轮各印什么 · Steps 一条 fix 轮夹具与 `brief` 段集 · Acceptance）· 每个任务声明自己断言在哪个测试文件（Task 1 补 `render.test.ts` / `words.test.ts` / `commands.test.ts` 并亲手重锚 `FOLDED_BOARD` 与 `outcome.display` 两条 `toEqual`，Task 3 / 4 / 6 补 `render.test.ts`，Task 5 补两个既有测试与 `render.test.ts`，Task 7 的 Objective 收窄成收尾仍红的断言）· Task 5 的 `Files` 补 `run/index.ts` 与两个既有测试（`#rowsOf` 是唯一的生产调用）· `blocked` 这一格补进 Task 1（`BoardRound.blocked: number \| null`，`null` 覆盖载体不可读与 fix 轮），Task 2 数、Task 4 与 Task 6 只读 · `brief` 的段集与 §1.3 同形（结论段含 done 计数行 + `next:`）· 节点板的验收锚点从「五列」改成「六列同一套读法」，checkable 断言六格 · doc 行的 `state` 派生写明三态并加一条臂 · `charterPhases` 从「树上符号」移到 Produces（`BoardReads` 新增一格，名字与本任务同批定）· 序数正则放宽后的行序写成意图并加一条臂（`p1` → `p2` → `p10`，同号 `rel` 兜底），Task 3 的「注册序」指向 Task 2 那一条 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 2 · 2026-12-05） |
| v0.5 | 2026-12-05 | 评审 3 的十条（1 blocker · 9 warn）全采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：`CarrierContent` 改判别式、`BoardRound.blocked` 改三态判别（`count` / `fix-round` / `unreadable`），形态与填充都收进 Task 1 的 `#roundOf`，三态臂钉在事实层夹具上 · Task 1 补 `#token` 的深度读与 board `keys` 两条编译步（W2）· `program.cells` 换成同一份六列名、旧键集退役 · Task 3 补 `轮次` / `findings` / `blocked` 三格的步骤与「空 → `?`」臂 · 选轮收进 Task 4 的 `#lastUnpassedOf`，Task 3 与 Task 6 只调不产 · Task 5 的 `#nodeRecordsOf` 改回公开的 `nodeRecordsOf`、`Run.#rowsOf` 改为 `boardOf` 的装配行，行标签的派生与 `wave W2 · fix 2` 臂写进步骤 · Task 4 的版本位只印 `doc.version`（`doc.status` 退场）· 轮次 token 的后缀计数退役，`findings` 只作第五列 · 图例按 scope 取词，`graph.ts` / `route.ts` 进 Task 1 的 `Files` 并加 wave board 臂 · Task 7 补一份 minor changeset（`.changeset/p54-board-reads.md`） | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 3 · 2026-12-05） |
| v0.6 | 2026-12-05 | 计划评审 4 的十条（2 blocker · 8 warn）全采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：`BoardRound` 增 `blockerRows`（至多三条 `{ section, line, summary }`，按载体顺序），形态与填充都住 Task 1 的 `#roundOf`，Task 6 只读它并只决定印哪三条与缺哪一段 · doc 行的 `state` 格改为印 `—`（不派生，`BoardRound.passed` 不参与任何进度符号的判定），Task 4 的锚点、Produces、步骤 1 与步骤 3 同批改 · 后缀计数收窄到 findings（`notes +M` 的计数与 `tokens.count` 模板保留，`full` 下仍印）· 状态格改成每列一个读数数组（`{ design: readonly Reading[]; plan: readonly Reading[] }`），Task 2 的步骤 3 与步骤 6 共用这一条，同一波的 Task 4 在 `#phaseRow` 接上 · Task 1 补一条 `#phaseRow` 按新键集改到编译绿的步骤（表语义仍归 Task 3）· Task 1 的 words 层补结论段两个格子的词，Task 6 的步骤 4 补印结论段与一条两档都含该段的 checkable · Task 8 的第六对删除，夹具对改成五对（#593 第 6 条在 issue 收口时留档，不由本相位交付）· 行序臂改成以 `-design` 收尾的 slug，另留一条落 `rel` 兜底 · `GraphRenderer` 改成 `GraphView` · Task 7 的 changeset 只挂 `@oscaner-skills/cdd-engine`（kairos 侧无发布面改动） | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 4 · 2026-12-05） |
| v0.7 | 2026-12-05 | 计划评审 5 的七条（1 blocker · 6 warn）全采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：`CarrierContent` 的产者 `Run.#freshOf` 跟着分 —— 「读到而两列表皆空」给 `content` 与两个空数组，只有路径空 · 不归主 · 摘要不匹配 · 解析失败四条给 `unreadable`，`regradeOf` 与 `#priorOf` 在 `unreadable` 上取空 findings（今天的行为写明保持），并补一条「可读零条印 `0` 不是 `?`」的邻臂 · Task 1 摘掉第五列的 checkable（第五列要 Task 3 的六格表才有落点），Step 8 写明本波相位行重锚成 `phase <slug>` · 状态字 · 标题三样、Task 3 的波再改回六格 · Task 2 的 `Files` 标 `phase-order.test.ts` 为本任务新建 · Task 2 补 basename 兜底：没有 `-p<n>` 尾的 slug 按登记行 `Design spec` 格里的文件名配对，配不上才落 `unregistered`（`unregistered` 仍只指「有文档无登记行」）· Task 5 的 `crashedOf` 生产调用改成两处（`boardOf` 装配行与 `LifecycleLedger#stopOf`），`#stopOf` 传 `line: ""` 且只读 `.cause` · 评审 5 的 F2 与 F4 两条记 rejected：规格 v0.7 已回填 §2.5 的 doc 行 `—` 与 §3.3 的 `+N` 退役，两条锚点与规格同字 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 5 · 2026-12-05） |
