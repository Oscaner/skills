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
- **本相位新增两道门，各有一名一职**：冻结门（`plan-freeze`，Task 9）—— 它判块级字节（任务块的行区间 × 波的历史读数），是**结构判**、不判散文（D101 的语义：机械只判结构）；路线门（`route`，Task 13）—— 所派命令或目标与路线头不一致即拒付，无偏离通道。其余「零新门、零新文档字段」不变：不给 spec / plan 加字段，判据只落在渲染与既有断言上。
- **引擎输出英文**：`--detail` 的三个值、列名、`done` / `missing` / `unregistered` / `stuck` 全部英文；spec 与 plan 中文；README 双语三处同批。
- **既有断言按新形状重锚，不删除**：`render.test.ts` · `words.test.ts` · `commands.test.ts` 里被形状改动撞到的断言改形状后保留；删断言要能在答复里说出它测的那件事已不存在。
- **不引入机器格式**：不加 `--output json`，board 的读者仍是人（本相位不引入机器解析面）。

### Task 1: 引擎 · 列的词汇与深度轴

#### Objective
board 的显示面从「两个布尔」变成一个深度轴，并把六列的名字、`findings` 的名字、`died` 建议的封闭表与缺字段的 `?` 全部落在 words 层 —— 渲染器此后只引用名字，不自持任何字节。同时给轮次这个值补上 `blockers` 一格（四态判别）：`findings` 读的是全部 graded findings，阻断级条目数是另一个数，两处各数一遍就会给出两个读数；判定符号也读这一格，`passed` 不参与。

#### Files
packages/cdd-engine/src/surface/render/board.ts · packages/cdd-engine/src/surface/render/graph.ts · packages/cdd-engine/src/surface/render/route.ts · packages/cdd-engine/src/surface/words/words.ts · packages/cdd-engine/src/surface/commands/declare.ts · packages/cdd-engine/src/surface/commands/board.ts · packages/cdd-engine/src/run/index.ts · packages/cdd-engine/src/run/ledger/ledger.ts · packages/cdd-engine/src/surface/render/__tests__/render.test.ts · packages/cdd-engine/src/surface/words/__tests__/words.test.ts · packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts · packages/cdd-engine/src/run/ledger/__tests__/ledger.test.ts

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §1.3 — `--detail <brief|standard|full>`，默认 `standard`，一个轴一个名字
- 规格 §1.3 — `brief` 的行集按行族表、次序照规格 §1.1 的全序：板头 · 结论段 ·（程序板）`done` 尾行 ·（程序板）章程不可读说明（仅章程不可读时）· 三行契约面；不印相位表与表头、不印 `stuck:` 段、不印事实块与图例
- 规格 §1.3 — 行族表的三族在 `brief` 上不印、`standard` 与 `full` 两档都印：事实块（`orphan` · `died:` · `blocked:` · refusal）· artifact 观察行 · 图例
- 规格 §1.3 — `--notes` 与 `--artifacts` 退役并并入 `full`；`--plan` / `--spec` 选目标不选深度
- 规格 §1.3 — artifact 面按深度取值：`standard` 只印异常块，`full` 印全部观察行
- 规格 §2.2 — 一套列的名字：行标签 · 状态 · 版本/任务集/波 · 轮次 · findings · blockers
- 规格 §3.1 — `died` 的建议是 words 层一张封闭表，五个词各一句；`blocked` 零建议
- 规格 §3.3 — `+N` 不再是轮次 token 的后缀；`findings` 这个名字只住 words 层，只在第五列出现一次
- 规格 §3.3 — 完成用进度符号、判定用判定符号，图例逐符号说明
- 规格 §4.2 — 缺字段四处各有自己的字节（载体不可读 · 章程不可读 · 登记行缺失 · 一格两名）；读不出来的印 `?`，这一行不存在的留空
- 规格 §2.5 — `blockers` 一格的字节域五支互斥（`<n>` · `0` · `held by rulings` · `?` · `—`），取该行的**最后一轮**；空段与无值的格印 `—`，`?` 只属读不到的载体
- 规格 §2.5 — `blockers` 读该行最后一轮：带阻断级 findings 的 review 轮给条数 · 结束词落在 `blocked:` 那一族的轮（`round-blocked` · `contract-violation`，判别键是结束词、不看 op）给 `held by rulings` · 那一轮载体读不到给 `?` · 别的轮给 `0` · 一个轮次都没有给 `—`；这一格先在轮次这个值上有一个字段（四态判别），渲染只读它
- 规格 §2.5 — 列名 `blockers`（一个数卡点）与树级 `blocked:`（判决不推进的轮次）是两个词，一块板上各有各的位置
- 规格 验收「渲染 · 深度轴」— 三档代替两个布尔，`brief` 不含相位表
- 规格 验收「渲染 · died 带建议」— 五个 died 词各有一句、`blocked` 两词零建议
- 规格 验收「渲染 · 计数」— `findings N` 具名且只住一处
- 规格 验收「边界 · 零机器格式」— 不新增任何机器面

**树上符号（不进入 `U`）**

- `surface/render/board.ts#BoardDisplay` · `#FOLDED_BOARD` —— 三档的声明处
- `run/index.ts#BoardRound` · `#CarrierContent` · `Run.#roundOf` · `run/index.ts#BoardCarriers.#freshOf` —— `blockers` 与 `blockerRows` 两格的家与它们唯一的填充处（`findings` 是该轮载体的 graded findings 总数；`blockers` 数 `severity` 并分出四态，`blockerRows` 读载体自己的 `section` / `line` / `summary`，三者来源不同）；`BoardCarriers.#freshOf` 是 `CarrierContent` 的产者之一（主人在 `BoardCarriers`，`Run.#roundOf` 是它的读者 —— 两个主人各在自己的类上），「读到而两列表皆空」与它自己那四个不可读信号的分叉在那一处；判别式的第五个入口（摘要不符）在载体读取那一处，由 Task 2 接进来
- `run/ledger/ledger.ts#Ledger.crashedOf` · `#stopWordCauseOf` —— 结束词分族的唯一之家；`#stopWordCauseOf` 是私有的，所以本任务在这一处落一个公开的 `familyOf(cause)`（`died` / `blocked`），`Run.#roundOf` 只调它、不在 `run/index.ts` 内联两个词面，`CrashedRound.family` 由 Task 5 在同一个访问器之上加
- `surface/render/board.ts#BoardView.#roundsCell` · `#segmentsOf` · `#segmentOf` —— 轮次段的拼装处，`+N` 后缀计数在此退场
- `surface/render/board.ts#BoardView.#failureMark` · `surface/words/words.ts#BoardTokenWords.judgement` —— `✗→✓` 与 `recovered` 两个词在「一个 cycle 一段」之后无处出现，本任务同批退役（图例只列两个判定符号）
- `surface/render/__tests__/render.test.ts` 里 `FOLDED_BOARD` 的 `toEqual` · `surface/commands/__tests__/commands.test.ts` 里 `outcome.display` 的 `toEqual` —— 本任务亲手重锚的两条既有断言
- `surface/render/board.ts#BoardView.#artifactRows` —— artifact 面的深度判断（两处 `display.detail` 读处）
- `surface/words/words.ts#boardWords` —— 新名字与封闭表的唯一家，`program.cells` 的旧列词在此从列序退役
- `surface/words/words.ts#Words.legendTail` 的两个读处 —— `surface/render/board.ts#BoardView.render` / `#renderProgram`，以及 `surface/render/graph.ts#GraphView`（wave board，经 `surface/render/route.ts#RouteRenderer.refusalDetails` 印进 split 拒付）
- `surface/commands/declare.ts#ARGV_CHANNEL` —— `detail` 行新增、`notes` 与 `artifacts` 行删除；board 的 `keys` 同批换成三键
- `surface/commands/board.ts#BoardCommand.displayOf` —— 旗标到 `BoardDisplay` 的 ONE 投影

#### Produces
`BoardDisplay` 是一档深度（`brief` / `standard` / `full`）而不是两个布尔；`ARGV_CHANNEL` 里 `detail` 是 `enum` 行、`notes` 与 `artifacts` 两行不再存在（board 的 `keys` 换成 `plan` / `spec` / `detail` 三键），`BoardCommand.displayOf` 是它们唯一的读处；`#roundsCell` 上 findings 的后缀计数退役（`notes +M` 的计数保留），`findings` 只以第五列出现一次，它的名字只住 words 层；`CarrierContent` 是判别式（`{ kind: "unreadable" }` / `{ kind: "content", findings, notes }`），判别式收**两个入口**、两处都交「读不到」的状态位与说明：`run/index.ts#BoardCarriers.#freshOf` 这一处交路径空（`#pathOf` 返空）· 不归主（`#owned` 判假）· 载体不在树上（`run/ledger/carrier-line.ts#CarrierLine.read` 因 `text === null` 返 `null`）· 解析失败（`JSON.parse` 抛）四个信号，读到而两列表皆空给 `content` 与两个空数组；第五个信号是摘要不符（`run/ledger/carrier-line.ts#CarrierMismatchError`），它的入口在载体读取那一处，由 Task 2 接进同一个判别式，`BoardCarriers.#freshOf` 只分派、不另立第二个状态位；`regradeOf` 与 `#priorOf` 在 `unreadable` 上取空 findings（条件：不可读的载体不产出 findings），`BoardRound.blockers` 是判别式（`{ kind: "count", n }` / `{ kind: "held" }` / `{ kind: "unreadable" }` / `{ kind: "clear" }`）—— 四态与 `blockers` 格的五个字节一一对应（`<n>` / `held by rulings` / `?` / `0`，行级的 `—` 另算；`count` 只在有阻断级条目时成立，`n` 因而不小于一），判定符号也读这一格（`clear` 才是 `✓`，`count` / `held` / `unreadable` 一律 `✗`），`BoardRound.blockerRows` 是阻断级条目按载体顺序的投影（`readonly { section?, line?, summary? }[]`，至多三条）—— 形态与填充都住本任务，阻断数与摘要行只在 `Run.#roundOf` 一处产出，分族的判据落在 `run/ledger/ledger.ts#Ledger.familyOf(cause)`（本任务落这个公开访问器，`Run.#roundOf` 只调它），`BoardRound.findings` 也改成判别式（`{ kind: "count", n }` / `{ kind: "unreadable" }`），与 `blockers` 同源同判别、由同一个 `Run.#roundOf` 一处产出 —— 这一轮载体落在「读不到」那一支时它印 `?`、读到而合计为零时印 `0`（行级的零轮次 `—` 由渲染层按「这一行有没有轮次」给出，不在这一格上表示），`notes` 的计数读 `CarrierContent` 的同一个判别式；两条被形状撞到的既有 `toEqual`（`FOLDED_BOARD` 的三档形状与 `outcome.display`）由本任务在同一波内重锚；words 层持有六列显示名（`program.cells` 换到这一份、旧列词 `spec` / `plan` / `wave` / `branch` 从列序里退役；`BoardPhaseCell.key` 与渲染侧 `#subRowsOf` 读的 `phase.cells` 键**不换** —— 它们说的是「哪一子行」而不是「哪一显示列」，两套词汇分开声明，`#subRowsOf` 不按显示列索引 `phase.cells`，`wave` 这一列的原料是 `BoardPhase.waveDone` / `waveTotal` 那一对（读处 `#waveCell`）而不是子行键）、`findings` 的名字、结论段两个格子的词（当前相位、卡点条数）、`died` 五词的封闭建议表、`?` 与 `—` 两个缺位符号，以及逐符号的图例句；图例按 scope 取词（board 得进度 + 判定 + fix 说明，wave board 只得进度）；artifact 面有一个深度判断（`standard` 只印异常块、`full` 印全部观察行），不再是一个布尔；行族表的另外两族（事实块与图例）的 `brief` 判定已交付（`1c598e61` 落地），它按**行族**判、不按方法判 —— 契约行（`in-flight:` · `next:` · `reason:`）三档都在场，事实块的观察行、artifact 观察行与图例三族零行；活着的字节臂归 Task 4 的复核步骤，渲染器不在别处再问一次 `detail`。

#### Steps
- 把 `BoardDisplay` 改成 `{ readonly detail: BoardDetail }`，`BoardDetail` 是三值联合 — checkable: `render.test.ts` 里 `FOLDED_BOARD` 的 `toEqual` 与 `commands.test.ts` 里 `outcome.display` 的 `toEqual` 都改成 `{ detail }` 后在同一波内绿，且全仓不再有 display 的 `notes:` / `artifacts:` 字段
- `#segmentTailOf` 的 notes 正文读处按深度读（`display.detail === "full"`），只到编译与闭包绿为止，notes 段的语义面仍归 Task 4 — checkable: `pnpm exec tsc --noEmit -p packages/cdd-engine` 零错，且全仓 `display.notes` 零命中
- board 的 `keys` 换成 `[{ key: "plan" }, { key: "spec" }, { key: "detail" }]`，`artifacts` 与 `notes` 两条删掉 — checkable: `channel-closure.guard.test.ts` 的两条腿（无孤儿行 / 无未声明键）各一条断言，都在新集合上绿
- 在 `ARGV_CHANNEL` 增 `detail`（`type: "enum"`, `values: ["brief","standard","full"]`），删 `notes` 与 `artifacts` 两行 — checkable: `channel-closure.guard.test.ts` 的闭包断言在新集合上仍为绿（无孤儿行、无未声明键）
- `BoardCommand.displayOf` 只读 `parsed.args.detail`，缺省落 `standard` — checkable: `commands.test.ts` 里 board 的 display 断言给出 `{ detail: "standard" }` 与 `{ detail: "full" }` 两态
- `CarrierContent` 改成判别式（`{ kind: "unreadable" }` / `{ kind: "content", findings, notes }`），`BoardRound.blockers` 改成四态判别（`{ kind: "count", n }` / `{ kind: "held" }` / `{ kind: "unreadable" }` / `{ kind: "clear" }`）：阻断数只在 `Run.#roundOf` 一处数出（读 `RoundFinding.severity`），结束词落在 `blocked:` 那一族（`round-blocked` · `contract-violation`）的轮判 `held`（判别键是结束词、不看 op；分族调 `run/ledger/ledger.ts#Ledger.familyOf(cause)` —— 本任务在 ledger 落这个公开访问器，`#roundOf` 不内联两个词面）、载体不可读判 `unreadable`、别的轮判 `clear`；`BoardRound.findings` 与它同源同判别（`{ kind: "count", n }` / `{ kind: "unreadable" }`）；产者 `run/index.ts#BoardCarriers.#freshOf` 的零内容分支跟着改判 `content`（两个空数组），`BoardCarriers.#freshOf` 这一处的四个信号落在 `unreadable`（路径空 · 不归主 · 载体不在树上 · 解析失败），第五个信号（摘要不符）的入口在载体读取那一处、由 Task 2 接进同一形，`regradeOf` 与 `#priorOf` 在 `unreadable` 上的默认是空 findings（写进那一处）；同一处把阻断级条目按载体里的顺序投影成 `BoardRound.blockerRows`（`section` / `line` / `summary` 各字段缺则略去，至多三条）— checkable: 同一份台账里四态各有一条记录的事实层断言 —— 真「读不到」那一支给出 `unreadable`（由 `BoardCarriers.#freshOf` 的四条不可读信号之一产生，臂从「载体文件不在树上」造：记录仍在、路径归主而 `CarrierLine.read` 返 `null`，不由渲染层手写字面量构造）、结束词落在 `blocked:` 那一族的记录给出 `held`（`round-blocked` 与 `contract-violation` 各一臂，op 各一）、有阻断级条目的 review 轮给出 `count` 与条数、零阻断的通过 review 轮给出 `clear`；分族的断言住 `ledger.test.ts`（`familyOf` 对七个结束词给出两族：五个 died 词落 `died`、`round-blocked` 与 `contract-violation` 落 `blocked`），`ledger.ts` 之外没有第二处词面分法；同一份台账里阻断级条目超过三条时 `blockerRows` 只交出三条且顺序与载体一致；邻臂 = 一份可读、`findings` 为空、无 notes 的载体让 `blockers` 与 `findings` 两格同印 `0` 而不是 `?`（同一份台账里再放一条不可读的作对照，两格的 `?` 与 `0` 逐字不同）；且 `#roundOf` 是唯一把 `severity` 数成阻断数、唯一产出摘要行的地方
- 判定符号改读 `BoardRound.blockers`：一条 token 的判定读它覆盖的**最后一轮**的 `blockers`（succeeded 组取组内末轮、每个失败尝试各读自己那一轮），`clear` 才印 `✓`，`count` / `held` / `unreadable` 一律 `✗`；`passed` 此后只决定 token 的分组与 `{s}` / `{s}/{t}` 主体，不进判定（`#failedMark` 这个只转发失败字形的访问器同批退场，判定只有一个读处）— checkable: `render.test.ts` 一条 `op: "review"`、`passed: true`、`blockers: { kind: "count", n: 2 }` 的轮逐字印 `review 1 ✗`，与同一夹具上 `blockers: { kind: "clear" }` 的 `review 1 ✓` 成对，`held` / `unreadable` 两态同印 `✗`；`advance.test.ts` 的 c1 一条记录上 `passed` 为 true 而 `blockers` 为 `{ kind: "count", n: 2 }`（两个读数互不推演）；既有失败尝试臂的夹具补 `blockers: { kind: "held" }`，断言字节 `implement 2 ✗` 不变
- 在 words 层加六列名、`findings` 名、结论段两个格子的词（当前相位、卡点条数）、`diedAdvice` 五词封闭表（`child-exit` · `spawn-failure` · `over-budget` · `stalled` · `signal`）、`?` 与 `—`，并把 `program.cells` 换成同一份六列名、旧列词 `spec` / `plan` / `wave` / `branch` 从列序退役（子行键 `spec` / `plan` / `branch` 不退役 —— 两套词汇各自一套） — checkable: `words.test.ts` 逐名断言存在（含结论段的两格词），五个 died 词每个都有非空建议、`round-blocked` 与 `contract-violation` 不在该表里，且 words 层只有一套列词（`program.cells` 与六列名是同一份，旧键集零命中）
- 列词与子行键分成两套声明：`program.cells` 换到六列显示名（列序与表头用），`BoardPhaseCell.key`、`run/index.ts` 里产这一格的那一处与 `surface/render/board.ts#BoardView.#subRowsOf` 读的 `phase.cells` 键**保持子行键**（`spec` / `plan` / `branch`），`#subRowsOf` 不按显示列索引 `phase.cells`；写面与两个索引点仍同乘一个类型、不靠 `as` 逃逸，编译绿为止 — checkable: `pnpm exec tsc --noEmit -p packages/cdd-engine` 零错，旧列词从 `program.cells` 退役（`spec` / `plan` / `wave` / `branch` 在列序里零出现），子行键不退役（`BoardPhaseCell.key` 与 `#subRowsOf` 读的 `phase.cells` 仍是那三个词），两个索引点上没有 `as`；本波的相位行仍只印 `phase <slug>` · 状态字与标题，`render.test.ts` 里含 `phase p9` 的既有字节断言全部重锚到这一读法，落点是那两条用例今天的真标题 —— `lays the program board out as one six-column table with its two tail lines`（它由 charter 行那一版在 `7ea2e9e9` 改写而来）与 ``prints a phase row's six cells: the `#` label, the two readings side by side, and four reads``；`phase <slug>` 前缀此后由 Task 3 的相位行退成短名 —— 那里判它零出现，`wave W1…` 与每一段轮次在这一波零出现
- 后缀计数收窄到 findings：`#roundsCell` 不再把 `count(...)` 用在 findings 上（第五列由 Task 3 的六格表给出，本波只保证 token 上不再有它），`notes +M` 的计数保留、`tokens.count` 这个模板不退役，`full` 下 notes 仍印它的计数 — checkable: 轮次 token 的断言里 `+N` 零出现，且 `--detail full` 下 notes 仍带计数（既有 `notes +2` 那条断言按新锚保留、`standard` 下该计数零出现）
- 图例改成逐符号说明、按 scope 取词：board 得进度 + 判定 + fix 说明，wave board 只得进度；判定只列仍会出现的两个符号（`✓` · `✗`），`✗→✓` 随「一个 cycle 一段」退役 —— `tokens.judgement.recovered` 与 `board.ts#BoardView.#failureMark` 同批删除、不留读处 — checkable: `render.test.ts` 的图例断言包含进度三符号、判定两符号与那句 fix 说明，`✗→✓` 零出现；wave board 的图例只有进度三符号（`graph.ts` 侧一条臂，判定符号零出现）；全仓 `#failureMark` 与 `judgement.recovered` 零命中
- 行族表的三族 `brief` 判定已交付（`1c598e61` 落地），判据按**行族**、不按方法：`surface/render/board.ts#BoardView.#factRows` 先印契约行的 `#inFlightRow`（`in-flight:` 三档都在场），再按观察行族判 `brief`（`orphan` · `died:` · `blocked:` · refusal 四族零行）；`#nodeRows` 尾部的 `route.boardRows`（`next:` / `reason:`）同属契约行、三档都在场；`#artifactRows` 的两处深度读与 `Words.legendTail("board")` 的两个读处同批（`brief` 零观察行、零图例，`standard` 只印异常块、`full` 印全部观察行）— checkable: 一棵带 `orphan` 观察行与 `died:` 一行的树在 `--detail brief` 上事实块与图例各零出现、在 `--detail standard` 上两族都在场，同一次 `brief` 调用里 `in-flight:` 与 `reason:` 各一行；`#factRows`、`#artifactRows` 与 `legendTail` 的读处之外没有第二个 `detail === "brief"` 判断 —— 这个零声明的判域只到这三族：表族（表头与相位表）的档位判定住 `#tableBlock`，它是另一族、不在本声明之内

#### Acceptance
`--detail` 是 board 唯一的显示旗标；`--notes` / `--artifacts` 从声明面消失且无残留读处；words 层是六列显示名、`findings` 名、died 建议表、`?`/`—` 的唯一家，显示列词只有一套（子行键 `spec` / `plan` / `branch` 是另一套、不随列序改）；artifact 面在 `standard` 与 `full` 下各有确定读数；`BoardRound` 上 `blockers`（四态判别，`clear` 是 `✓` 的充要条件）、`blockerRows`（至多三条摘要）与 `findings` 各有来源，阻断数与摘要行只由 `#roundOf` 产出，分族的判据只住 `Ledger.familyOf`；`#roundsCell` 上退场的只有 findings 的后缀计数，`notes +M` 的模板保全；图例按 scope 取词、只列仍会出现的两个判定符号、wave board 不带判定符号；行族表的三族（事实块 · artifact 观察行 · 图例）的 `brief` 判定已交付、按行族算（契约行 `in-flight:` · `next:` · `reason:` 三档都在场，三族的观察行与图例在 `brief` 上零行、`standard` 与 `full` 上在场），活着的字节臂归 Task 4 的复核步骤；本任务亲手重锚的两条既有断言在同一波内绿；引擎侧无任何机器格式新增。

#### DependsOn
none

### Task 2: 引擎 · 相位行的两个来源收成一个

#### Objective
相位行的**状态**与**短名**都改从章程的登记行读，相位 spec 自己的 `status:` 不再被读；两集合（文档索引 vs 章程登记行）的**并**是相位枚举的唯一来源，缺在读数按规格分三支（`planned` · `unregistered` · `missing`）并共用一个索引先决条件；`版本 / 任务集 / 波` 那一格的两个数在本任务一次数出。

#### Files
packages/cdd-engine/src/run/index.ts · packages/cdd-engine/src/bin.ts · packages/cdd-engine/src/run/ledger/carrier-line.ts · packages/cdd-engine/src/run/ledger/artifact-reads.ts（载体读取的第二个生产调用 —— `#judgeSidecar` 按同一形状改）· packages/cdd-engine/src/surface/index.ts · packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts（载体读取那一处的第五个「读不到」信号与它的命令级臂）· packages/cdd-engine/src/run/ledger/__tests__/ledger.test.ts · packages/cdd-engine/src/run/advance/__tests__/advance.test.ts（被形状撞红的两条既有臂，同波重锚、断言不删）· packages/cdd-engine/src/__tests__/phase-order.test.ts（本任务新建，行序臂的落点）

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §2.2 — 短名读章程登记行的 `#` 格，不派生；无登记行 → 首格印那份文档自己的 `rel`（`?` 在这一格零出现）
- 规格 §2.4 — 状态读章程 `Design spec` 与 `Implementation plan` 两格，spec 自己的 `status:` 不再被读
- 规格 §2.4 — 一格两枚 `✔`/`○` 按章程列序并排，不做合成；任一格不可读 → `?`；`unregistered` → 两枚都不印
- 规格 §2.3 — 行集是章程登记行与相位文档索引的并集，只印未 Done；有登记行而树上没有文档的相位印一行 `planned`（短名取 `#` 格、状态两枚、其余四格 `—`）
- 规格 §2.4 — 序数（`#` 格的数字 ↔ slug 的 `-p<n>` 尾，容 `-design` 后缀）是唯一允许的配对键，格里的文件名不参与配对
- 规格 §2.4 — `missing` 按 `docs/judging/closure.ts#ClosedDocument.#namesDoc` 那三个合取项的**结果**判、不按命中数判：格里有文件名，而该裸名在 `docs/judging/closure.ts#DocumentIndex.documents()` 里唯一命中、且命中的那份 `rel` 归一后就是本行按序数配对到的那份文档 —— 三个全成立才健康，任一不成立（零命中 · 多命中 · 唯一命中却指向另一份）同落 `missing`，表尾印 `missing: P<n> (<file>)`
- 规格 §2.4 — `unregistered` 只在登记表读得出来、而该文档没有对应行时成立；`[Pending]` 行与 hotfix 行不进差集
- 规格 §2.4 — 一格写了两个文件名 → 一行一项、逐项判，不取第一个
- 规格 §2.4 — 三种缺在读数共用 `docs/judging/closure.ts#DocumentIndex.complete()` 这一个先决条件：索引不完整时三支都不产生
- 规格 §2.5 — `blockers` 一格取该相位行按 `spec → plan → branch` 第一个**卡住**的子行，读该子行的最后一轮：review 轮给条数 · 结束词落在 `blocked:` 那一族的轮（`round-blocked` · `contract-violation`，不看 op）给 `held by rulings` · 载体读不到 `?` · 都不卡而有轮次 `0` · 全无轮次 `—`
- 规格 §4.2 — 登记行缺失时首格印那份文档自己的 `rel`（不是 `?`、也不是 `—`）、状态两枚都不印，文档仍在枚举里
- 规格 验收「事实 · 状态来源」— 两格各有 `✔` / `○` / `?` 三种读数，四格各有一臂
- 规格 验收「渲染 · 相位行」— 相位行就是节点板那套列里的一行，不另立一套格；短名 · `轮次` · `findings` · `blockers` 各格按本节读数
- 规格 验收「事实 · 两集合差」— 三种形状各有呈现；臂 ①–⑭ 与多命中臂，其中 ⑭ 与 ⑤ 成对（同一个裸名，命中本行那份时健康、唯一命中却指向另一份时判缺席），多命中与 ⑭ 同落一支

**树上符号（不进入 `U`）**

- `run/index.ts#Run.phaseOf` · `Run.#charterOf` · `BoardPhase` —— 相位行的唯一装配处（`#charterOf` 装配行集、`phaseOf` 产一格）
- `run/index.ts#BoardReads` —— 现有成员是 `docFacts` · `phases` · `charterSeat`；章程登记行的读面是本任务要新增的那一格（名字与本任务同批定）
- `bin.ts#Boot.phaseOrdinalOf` —— 相位 slug 的序数派生（正则容许可选的 `-design` 尾）
- `bin.ts#Boot.phaseCompare` —— 序数到行序的排序（同号落到 `rel`）
- `run/ledger/artifact-reads.ts#ArtifactReads.#judgeSidecar` —— 载体读取的**第二个生产调用**：它今天把这一处的抛出折成 `{ kind: "invalid" }`，形状改动后改读同一份判别式结果且 `reason` 仍是那一句说明；`run/ledger/__tests__/ledger.test.ts` 与 `run/advance/__tests__/advance.test.ts` 里按抛出写的两条既有臂同批重锚
- `run/index.ts#Run.#roundOf` · `BoardRound.blockers` —— 只读不产：四态判别的形态与填充都住 Task 1（`#roundOf`），本任务与渲染层都只读这一格
- `run/index.ts#BoardRow` 的 wave 形（`tasks` · `closed` · `rounds`）—— 相位行第三格两个数的原料，投影与计数都在本任务
- `docs/identity/doc-parse.ts#ChainPhase` —— 章程登记行的解析面（`id` · `designCell` · `planCell`）

#### Produces
`BoardPhase` 的状态由章程两格派生（每列一个读数数组 + 一个短名），相位 spec 的 `status:` 从读面上消失；两集合的并是枚举的唯一来源，三种形状各有各自的名字（`planned` · `unregistered` · `missing`）。配对键是章程登记行的 `#` 格（`P53`）与相位 slug 的序数，序数派生只住 `Boot.phaseOrdinalOf` 一处且容许可选的 `-design` 尾；**序数是唯一键**——没有 `-p<n>` 尾的 slug 序数派生是 `null`，它的文档对不上任何登记行、落 `unregistered`（排已登记行之后、按 rel 序），格里的文件名只喂 `missing` 的读数、不参与配对。

`BoardReads` 新增一格章程登记行的读面（交付名 `charterPhases`，返回 `BoardCharterReads` —— `rows` · `readable` · `complete` · `hitsOf` 四个已判的承载值，不是解析结果的 `ChainPhase[]`）：它由 `bin.ts#Boot.charterReadsOf` 实现、由 `Run.#charterOf` 读 —— 这一格今天的树上已有（本段按交付实况对齐）。序数正则容许可选的 `-design` 尾之后，带 `-p<n>` 尾的相位 slug 各自拿到序数（只有无该尾的 slug 才落 `rel`），**程序的顺序因而是相位号的数值序（同号时 `rel` 兜底）**；这是本次派生的意图、不是副作用，所以需要一条臂钉住它。

三支的判据各一处：`planned` 只在两格都不写文件名（`[Pending]` / 空）时成立；`missing` 只在格里有文件名、而三个合取项任一不成立时成立（零命中 · 多命中 · 唯一命中却指向另一份同落这一支 —— 判据读合取项的结果，所以这一处读的是命中**集**与 `rel` 的比对，不是一个计数）；`unregistered` 只在登记表读得出来、而该文档没有对应行时成立。三者共用 `docs/judging/closure.ts#DocumentIndex.complete()` 这一个先决条件：索引不完整时 `missing` 与 `unregistered` 都不产生、`planned` 也不成立，有登记行的相位照两格读数印正常相位行。

`BoardPhase` 的第三格数据也在本任务一次数出：`waves` 是该相位各 wave 行任务集与「已有通过轮的成员」的投影（成员集与通过标记同出一个波行），`waveDone` 与 `waveTotal` 由 `Run.phaseOf` 从它数出——`<总>` 是这些任务集的成员总数、`<完成>` 是成员里已有通过轮的那一部分。渲染层只读这两个数，不重推波行。

状态格的形状是 `{ design: readonly PhaseReading[], plan: readonly PhaseReading[] }`（`PhaseReading` 是 `run/index.ts#PhaseReading` 的三个词 `"done"` / `"pending"` / `"unread"` —— run 层不拼字节，`✔` / `○` / `?` 三种字形只在渲染面 `surface/render/board.ts#BoardView.#reading` 映出）：每列一个读数数组，按格内文件名顺序（§2.4 的一对多只在那里定义，一格两名不丢第二项）；渲染按列序并排两列、**两列之间固定一个 `/`**（`✔/○`）、列内按项序并置。这个新形状由**同一波的 Task 4** 在 `surface/render/board.ts#BoardView.#statusCell` 接上 —— 两处各写一句，不靠默契。

程序板的行与尾行各有承载值，都由 `BoardReads.charterPhases` 交出的 `BoardCharterReads` 交出：`planned`（`run/index.ts#BoardPlannedRow`）= `{ id, status: run/index.ts#BoardPhaseStatus }`（每个 `planned` 相位一条；`id` 是 `#` 格字面；排位次的 `ordinal` 由 W4 的 Task 3 补进这一格，本任务交出的形状里没有它）、`unregistered`（`BoardUnregisteredRow`）= `{ rel }`（每份无登记行的文档一条）、`missing`（`BoardMissingLine`）= `{ id, file }`（一条零命中一个值；§2.3 的破例行要的两列读数由 W4 的 Task 3 补进这一格）、`done`（`BoardDoneLine`）是判别式，两枚 `kind`、`latest` 可选：`{ kind: "count", n, latest? }`（Done 集合非空时带 `latest`；空集上 `latest` 没有指称，渲染只印 `done 0`）/ `{ kind: "unreadable" }`（登记表读不出，印 `done —`）。渲染层只读这四个值：不碰章程、不数波行、不从相位行现数 `done` —— 这四个承载值的产者住在 `run/index.ts`，Task 3 的 `Files` 因此加进这一处（`planned` 行的排序键与 `missing` 行的状态读数在那里补），渲染面仍不碰章程。

**Done 的判据与结论段的取值各交一格，都在本任务派生一次**：`BoardPhase` 增一格 `done: boolean`，由 `Run.#isDone` 转发（两格读数**每一枚**都落 `done` 才算 Done —— 一格 `✔ Done（…）` 配一格 `[Pending]` 不是 Done），`done` 的计数与渲染层相位表的筛行都读这一格，渲染层不第二次实现 Done 判据；没有配对登记行的相位 `done` 为 false（它没有两格可判、因而不算 Done，仍进相位表）。同一格装配里 `BoardPhase` 只再带本任务交付的那几格，配对键那一格**不在**其中：`#` 格的数值序由 `bin.ts#Boot.phaseOrdinalOf` 在事实层解析一次，读数落在 `run/index.ts#BoardCharterRow.ordinal`（章程一侧）与 `run/index.ts#BoardPhaseEntry.ordinal`（文档一侧，与相位 slug 的 `-p<n>` 尾同一个读法，多段数字数组，类型与 `run/index.ts#BoardPlannedRow.ordinal` 同形）这一对上，没有配对行时为 `null`，`Run.#rowOf` 只用这一对键配对。相位行与 `planned` 行共用的唯一排位键落在 `BoardPhase.ordinal`，它由消费它的开放任务（W4 的 Task 3）从配对到的 `BoardPhaseEntry.ordinal` 转发进那一格 —— 本任务不在 `phaseOf` 的返回上补它，渲染面因此仍不按 `#` 字面派生序数。`boardOf` 这一处交出的是 `registration`（`#charterOf` 已在产出它的值，**声明已在 `surface/render/board.ts#BoardValue` 上** —— W2 的波落地，本任务只读它）；结论段要的**当前行标签** `current` 不在本任务的交付里，由 W4 的 Task 3 在 `boardOf` 上追加：节点板是被读文档那一行的**行词**（`scene.type` 那一个词 —— `phase-spec` / `single-spec` / `plan` / `overall`，渲染按它自己已有的行标签读法 `#labelOf` 印成 `spec` / `plan` / `overall`），程序板是**合并行序上第一个未 Done 的行**的短名 —— 那一份行集是相位表印出的**相位行**（已登记相位行 · `planned` 行：两种都有 `#` 格、都有状态可判），序也跟着相位表（两族按同一个 `ordinal` 合并）；`unregistered` 行**不参与**这一格 —— 它没有状态可判（§4.2 第 3 项因此把它移出报告行候选集）、按 §2.3 排在表末，它的 `rel` 不落进 `current:`；这一格的字节与表上同一行首格逐字相同（取 `#` 格），行集里没有未 Done 的行时为 `null`（渲染印 `—`）。**不按 `phases` 取**：`phases` 只含树上有文档的相位、`planned` 行不在其中 —— 单按它取会跳过表上那一行、把后一个相位当成当前行，同一屏因此对「当前行」给出两个名字。Task 6 的结论段因此只读那一格，不从 `rows` 里认「被读的是哪一行」（`#docLinesOf` 无论 `scene.type` 都返回三行，渲染面拿 `rows` 判不出目标）。

`CarrierContent` 的第五个「读不到」信号也在本任务接进同一个判别式（形态与另外四个信号同住 Task 1，本任务只补入口）：`run/ledger/carrier-line.ts#CarrierLine.read` 在字节可解析、而它的摘要与记录里的 `carrierDigest` 不等时不再把 `run/ledger/carrier-line.ts#CarrierMismatchError` 一路抛到命令行边界，而是交出一个判别式结果 —— 「读到」的字节，或「读不到」的状态位连同那条说明（说明的拼法仍只住 `CarrierMismatchError`，本任务不另写一句）；`run/index.ts#BoardCarriers.#freshOf` 只把这一位分派进 `CarrierContent` 的 `unreadable` 那一支，不另立第二个状态位，判别式因此收两个入口（它自己那四个信号 + 载体读取那一处）。`run/ledger/carrier-line.ts#CarrierMismatchError` 此后只被造出来持有那一句说明、不再被抛出 —— 它唯一的构造点就是载体读取那一处，别的命令面因此没有第二个抛出源，`surface/index.ts#Cli.#normalizeExit` 的这一支成为死支、同批删除；一份被改过的载体上板照印、取到那一轮的那一格印 `?`、整条命令退 `0`。形状改动跟着到**全部生产调用**：第二个调用 `run/ledger/artifact-reads.ts#ArtifactReads.#judgeSidecar` 同步改读判别式结果，摘要不等仍交 `{ kind: "invalid", path, reason }`（说明的拼法不在本任务另写一份），两列表因此对一份被改过的 rulings 载体照旧拒付。

#### Steps
- `#charterOf` 在枚举之后经 `BoardReads.charterPhases` 补一次章程读取，把登记行的 `#` 格（`P53`）与相位 slug 的序数配对；序数派生只住 `Boot.phaseOrdinalOf`，其正则容许可选的 `-design` 尾；序数为 `null` 的 slug 不参与配对、它的文档落 `unregistered` — checkable: 夹具里带 `-design` 尾的相位 slug 与章程登记行配上对（`✔` 与 `○` 两枚读数都在）；另一张带 `program:`、无 `-p<n>` 尾、章程有对应登记行而同名文件名也在格里的夹具里该文档落 `unregistered`、`planned` 零行；且 `Run.phaseOf` 的返回里没有一处来自相位 spec 自身 `status:` 的读数
- 收窄 `rel` 兜底的覆盖面：容 `-design` 尾之后只有不带 `-p<n>` 尾的 slug 落到 `rel`，程序行序因而是相位号的数值序，`unregistered` 的行按 rel 序排在已登记行之后 — checkable: `phase-order.test.ts` 用三个以 `-design` 收尾的相位 slug（形如 `…-p2-design` / `…-p10-design` / `…-p1-design`，本仓相位的真实形状）断言行序为 `p1` → `p2` → `p10`，再加一条不带 `-p<n>` 尾的 slug 落在已登记行之后（正则不放宽时行序臂必红）
- `Run.phaseOf` 的返回改成 `{ shortName, status: { design: readonly PhaseReading[], plan: readonly PhaseReading[] }, … }`（每列一个读数数组，`PhaseReading` 是 `run/index.ts#PhaseReading` 的三个词 `"done"` / `"pending"` / `"unread"`），`shortName` 取登记行 `#` 格；`#` 格的数值序不随相位行返回 —— 它是配对键，住 `run/index.ts#BoardCharterRow.ordinal` 与 `run/index.ts#BoardPhaseEntry.ordinal` 这一对（多段数字数组，与 `BoardPlannedRow.ordinal` 同类型），`BoardPhase.ordinal` 由 W4 的 Task 3 从配对到的入口转发 — checkable: 无登记行的相位返回 `shortName: null`（渲染层拿到的不是空串、也不是 `0`），且 `Run.phaseOf` 的返回类型上没有 `ordinal` 这一格（它的读处要等转发那一波）；`P2.9` 的 `[2, 9]` 与 `P2.10` 的 `[2, 10]` 在 `BoardCharterRow.ordinal` 上按段比较、不塌成同一个键；单名一格也交数组（不交标量），列序固定为 `design` 在前
- 三支缺在读数各产生一条可渲染的值 —— `planned` = `{ id, ordinal, status: … }`（登记行两格都没有文件名、树上没有这份文档；`ordinal` 是它排位次的数值序）、`unregistered` = `{ rel }`（文档在树上、登记表读得出而该文档没有对应行）、`missing` = `{ id, ordinal, file, status }`（格里有文件名而三个合取项任一不成立；一格一名一条值；`status` 是它所判两列的读数），表尾计数另交 `done` 的判别式；索引不完整只取消三支缺在读数，不取消一个已有登记行的相位行 —— 那一行照它那两格的读数印正常相位行，`版本 / 任务集 / 波` · `轮次` · `findings` · `blockers` 四格照常读、不落 `—`（它不因文档落在索引丢弃的一侧而丢掉自己的轮次） — checkable: 三张夹具各得到自己那一支、没有一条混进另一支；`DocumentIndex.complete()` 为 false 的夹具里三支全零；同一夹具里一条两格 `[Pending]` 的登记行 + 该相位文档在盘上但被索引丢弃 → 一行正常相位行、四格有读数、`planned` 零出现（与 ① 成对：同一个 `[Pending]` 登记行，索引完整而文档缺席时印 `planned`）；一格两名而其一零命中时只出 `missing` 那一支；⑭ 的臂 = 一格点了 `b.md` 而它唯一命中另一份文档（不是本行按序数配对到的那份）→ `missing` 那一支照出、`a.md` 那一项健康；多命中臂 = 同一个裸名在树上命中两份（本行那份在其中）→ 那一项仍判缺席、`missing:` 那行照出；⑥ 的臂住步骤 1、⑧ 的臂住步骤 7、⑫ 的臂住步骤 4（索引不完整的那一条），T8 不为这四条另立臂
- 删掉 `Run.phaseOf` 里 `status: spec?.doc?.status ?? null` 这一格（含注释里对它的引用） — checkable: 相位 spec 的 `status:` 与章程两格矛盾时，`Run.phaseOf` 的读数跟着章程走（一条夹具）
- 一格写了两个文件名时逐项配对、逐项判，不取第一个；两项读数落在同一列的数组里，按格内文件名顺序 — checkable: 一张 `Design spec` 格写两个文件名的夹具让 `status.design` 交出两项读数，第二项不借用第一项的读数，且渲染按列序并排、列内按项序并置
- 逐格读数写成四形（每列一个读数数组的三个词与一个特例）：`✔ Done（<文件名> · <日期>）` → `"done"`；`✔ Done（hotfix …）` → `"done"`（它的「文件槽」是交付标识、不是文件名 —— 这一形既不外抛、也不进 `missing`）；`[Pending]` → `"pending"`；空 → `"unread"`（三个字形只在渲染面 `surface/render/board.ts#BoardView.#reading` 映出） — checkable: 一条 `✔ Done（hotfix …）` 的登记行让那一列的读数为 `run/index.ts#PhaseReading` 的 `done`、`missing` 行零行、整次读不抛；邻臂 = 同一位置换成 `[Pending]` 得 `pending`、换成空格子得 `unread`
- 接上第五个「读不到」的入口：载体读取那一处交出的判别式结果在 `run/index.ts#BoardCarriers.#freshOf` 只做一次分派（读到 → 解析 → `content` 或 `unreadable`；读不到 → `unreadable` 连同说明），判别式之外没有第二个状态位 — checkable: 一份字节可解析、而记录里的 `carrierDigest` 与它不等的 review 载体让该轮的 `CarrierContent` 落 `unreadable`、`BoardRound.findings` 与 `BoardRound.blockers` 两格印 `?`；同一次 `board` 调用里板照印、stderr 零 `blocked carrier-mismatch`、命令退 `0`；同一份被改过的 rulings 载体上 `ArtifactReads.read` 仍交 `{ kind: "invalid" }`（`reason` 是那一句说明、`artifact` 拒付行在场），`ledger.test.ts` 的 tampered-carrier 臂与 `advance.test.ts` 的 tampered-requesting-carrier 臂按新形状重锚、断言不删，全仓不再有 `instanceof CarrierMismatchError` 的 catch 分支与 `#normalizeExit` 的那一支；邻臂 = 一份可读、`findings` 为空、无 notes 的载体让两格同印 `0` 而不是 `?`
- `Run.phaseOf` 从该相位各 wave 行投影出成员集与通过条数，并给出 `waveDone` 与 `waveTotal` 两个数（`<总>` 为成员总数、`<完成>` 为其中**判定通过**的那一部分）；交付态里 `Run.#waveCountsOf` 数的是 `wave.rounds.some((round) => round.passed)`（即 `targetAction`），而规格 §2.2 的通过判据是该波行 `review` 族最后一轮的判定符号（阻断级 findings 为零）—— 判据的改口落在 Task 3（那一波唯一开着 `run/index.ts` 的任务），本任务只把这一格的两个数产出、不立第二个读法，`<完成>` 从 `BoardRound.blockers` 的读数来，没有 `review` 轮的波行一个都不计 — checkable: 一份相位 plan 两个波、W1 的 `{1,2}` 那一波 `review` 族末轮零阻断、W2 的 `{3}` 未开时两个数分别是 `2` 与 `3`；邻臂 = 同一形状换成一波只跑过一轮 `implement` → `<完成>` 是 `0` 而不是 `2`；一条 `planned` 相位（树上无文档）两个数都不给、渲染落 `—`；且本任务之外没有第二处从波行数这两个数
- `BoardPhase` 增一格 `done: boolean`（由 `Run.#isDone` 转发，`done` 的计数读同一个判据）；`current` 这一格不在本任务的交付里，由 W4 的 Task 3 在 `boardOf` 上追加（节点板是被读文档那一行的行词，程序板是合并行序上第一个未 Done 的**相位行**的短名 —— 行集只含已登记相位行与 `planned` 行，`unregistered` 行不参与（它没有状态可判），与表上同一行首格同字，没有这一行时 `null`） — checkable: 一条 `Design spec` 格写 `✔ Done（a · 2026-12-01）· [Pending]` 而 `Implementation plan` 格写 `✔ Done（b · 2026-12-02）` 的登记行 `done` 为 false（`#isDone` 要求两格的每一枚读数都是 `done`），邻臂 = 同一行两格各一枚 `✔` 时 `done` 为 true；本任务的读面交出的相位行上没有 `current`（它的读处要等追加那一波），`cdd board --spec <相位 spec>` 与 `cdd board --plan <同一相位的 plan>` 两次调用在那个波之后才分别得到 `phase-spec` 与 `plan`（同一 slug 上两个不同的值 —— 渲染面因此拿得到「被读的是哪一行」）

#### Acceptance
相位行的状态与短名只有一个来源（章程登记行）；两集合的并在正常、缺文档、缺登记、索引不完整四种输入下各有确定读数，三支共用一个先决条件，而索引不完整不取消一个有登记行的相位的四格读数；配对键只有序数，格里的文件名不参与配对；逐格读数有四种格形、其中 `✔ Done（hotfix …）` 读 `✔`；`CarrierContent` 的第五个「读不到」信号由载体读取那一处进同一个判别式、`#freshOf` 只分派，两个生产调用（`run/index.ts#BoardCarriers.#freshOf` 与 `#judgeSidecar`）同批改形状、被撞红的两条既有臂重锚而不删除；相位 spec 自身的 `status:` 不再参与相位行；一格两名与 `blockers` 的四个读数各有臂（一格两名落在同一列的数组里）；`BoardReads` 的章程登记行读面是本任务新增的一格；程序行序是相位号的数值序且有一条钉在 `-design` 尾上的臂；`版本 / 任务集 / 波` 那一格的两个数只由 `Run.phaseOf` 数出（`<完成>` 的判据是那一波 `review` 族末轮的判定符号，改口落在 Task 3 那一处，本任务仍不立第二个读法）；状态格的形状由同一波的 Task 4 接上；程序板的四个承载值（`planned` · `unregistered` · `missing` · `done`）由本任务的读面交出、渲染只读，其中 `planned` 是 `{ id, status }`、`missing` 是 `{ id, file }`，排位次的 `ordinal` 与破例行的两列读数由 W4 的 Task 3 补；`BoardPhase.done` 由 `#isDone` 一处转发、`done` 的计数与相位表的筛行同读它；`#` 格在事实层只被读一次、读数落在 `BoardCharterRow.ordinal` 与 `BoardPhaseEntry.ordinal` 这一对上（多段数字数组，与 `planned` 行的 `ordinal` 同形），`BoardPhase.ordinal` 由消费它的开放任务从配对到的入口转发、本任务不在 `phaseOf` 的返回上补它，相位行与 `planned` 行靠这一格排位、渲染面不解析 `#` 字面；`current` 一格由 W4 的 Task 3 在 `boardOf` 上追加（节点板是行词、程序板是合并行序上第一个未 Done 的行的短名，与表上同一行首格同字），本任务的读面不产它，渲染也不从 `rows` 里认「被读文档是哪一行」。

#### DependsOn
1

### Task 3: 引擎 · 程序板的表

#### Objective
程序板只印未 Done 的相位（§2.3 的 `missing` 破例除外）与三支缺在读数，每行六列、列宽固定、顶上一条六格对齐的表头；表尾先 `missing:` 再 `done N · latest Pk`；行序用 Task 2 的数值序（同号 `rel` 兜底），**筛行读 `BoardPhase.done` 一格**（这一格由 Task 2 的 `Run.phaseOf` 从 `Run.#isDone` 转发、已交付，本波只读；本板不第二次实现 Done 判据），`brief` 不印相位表与表头、尾部只余 `done` 一行。

#### Files
packages/cdd-engine/src/run/index.ts · packages/cdd-engine/src/bin.ts（`Boot.charterReadsOf` 那一处读数：`missing` 的判据读命中集与 `rel` 的比对，不只读一个计数）· packages/cdd-engine/src/surface/render/board.ts · packages/cdd-engine/src/surface/words/words.ts（六列显示名的唯一家 —— `BoardColumn` 的六个成员与 `boardWords().program.columns` / `program.cells` 的首项在本任务这一波改名，列名字面只在这一处出道）· packages/cdd-engine/src/surface/words/__tests__/words.test.ts（列名逐名断言的读面就是 words 层那一份声明，首格改名在本波同批重锚）· packages/cdd-engine/src/surface/render/__tests__/render.test.ts

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §2.1 — 每个未 Done 的相位一行，列宽固定，常数进表头，行间可纵向比对；表头是一整行六个英文列名（`row` · `status` · `version/tasks/wave` · `rounds` · `findings` · `blockers`；首格的**键与值同为 `row`** —— 它下面印的是行标签：`P<n>` · `overall` · `spec` · `plan` · `wave W<n>` · `branch`，只有相位行那一种真的是相位），`standard` 与 `full` 印、`brief` 不印
- 规格 §1.3 行族表 — `brief` 上相位表与表头都不出现，同档的事实块与图例也不出现；两条尾行的档位不同 —— `done N · latest Pk` 三档都印、`missing:` 只在 `standard` 与 `full` 印
- 规格 §2.2 — 六列；`轮次` 按子行分段（`spec review 1 ✓ · plan review 3 ✗`，每个子行一段、每段带子行前缀），`findings` 与 `轮次` 同集同序（`31/31`，有 branch 轮时 `31/31/14`），`blockers` 一格
- 规格 §2.2 — 行标签读章程登记行的 `#` 格、不派生；无登记行 → 首格印那份文档自己的 `rel`（§4.2 第 3 项）
- 规格 §2.4 — 状态格两格按章程列序并排、中间一个 `/`（`✔/○`），不做合成；任一格不可读 → 那一枚 `?`；`unregistered` → 两枚都不印
- 规格 §2.2 — 不进表的四样：notes 计数 · 截断标题 · `wave W1…` · `title:` 这个词
- 规格 §2.2 — `版本 / 任务集 / 波` 这一格按任务口径印 `wave <完成>/<总>`，两个数由 Task 2 在 `Run.phaseOf` 数出、渲染只读；`<完成>` 的判据是该波行 `review` 族最后一轮的判定符号（阻断级 findings 为零，不是 `verdict.targetAction`），没有 `review` 轮的波行一个任务都不计；空段与无值印 `—`
- 规格 §2.3 — 只印未 Done 的相位（注册序），表尾计数行 `done N · latest Pk`（不印区间）；Done 集合为空只印 `done 0`，登记表读不出印 `done —`；注册序的取值指 Task 2 的序数派生
- 规格 §1.2 — 未 Done 的相位要么在表里、要么在自己的 `planned` 行里；Done 的相位不进表，只被表尾那一行的 `done N` 计数覆盖（§2.3 只引用这一句）
- 规格 §2.4 — 三支缺在读数各有落点：`planned` 是相位表里的一行、`unregistered` 行内呈现、`missing:` 表尾呈现；索引不完整时三支都不产生
- 规格 §1.1 — 表区两条尾行相邻时缺陷行先、计数行后（`missing:` 在 `done` 之前）
- 规格 §2.5 — 两板共用一套列，差的是行的来处与 `notes` 段
- 规格 验收「渲染 · 表」— 一行一个、注册序、列宽固定；Done 只在表尾那行里；两板都印表头、`brief` 不印
- 规格 验收「渲染 · 相位行」— 表里不出现 notes 计数、`title:`、`wave W…` 字面
- 规格 验收「渲染 · 深度轴」— 程序板首行是 `overall` 的 charter 行，与 doc 行同一套六列

**树上符号（不进入 `U`）**

- `surface/render/board.ts#BoardView.renderProgram` · `#programSections` · `#registeredCells` · `#phaseCells` · `#tableBlock` —— 相位行由 `#phaseCells` 交出六格、由 `#tableBlock` 拼进块、由 `#registeredCells` 与 `planned` 行按 `ordinal` 合并；六格表已由 `implement 1` 交付，本波在它上面只改行序（步骤 5）与 `current`（步骤 8）
- `surface/render/board.ts#BoardView.#lastRoundOf` · `#lastCycleOf` —— Task 4 交的两个选轮读处（`blockers` 与 `stuck:` 用前者、轮次段的判定与括注用后者；本任务只调用，不自立第二份推导）
- `surface/render/board.ts#BoardView.#firstStuckSubRow` —— 本波新建：按 `spec → plan → branch` 交出该行第一个卡住的子行与它那一轮（那一轮读不到也算卡住），没有卡住子行时交 `holdsRound`（这一行有没有任何子行带轮次），`blockers` 格与 W5 的 `stuck:` 都只调它、不各写一份判据
- `surface/words/words.ts#boardWords().program` —— 表头词汇与格序（`program.cells`，Task 1 落的那份六列名）；`done` 与 `missing` 两行的模板是本任务新建、与列词同住 `program`；表头那一行由 Task 4 新建，本任务只复用并断言同一份词表与列序
- `run/index.ts#BoardPhase.done` · `surface/render/board.ts#BoardValue.registration` —— **只读不产**：两格都已由闭合的 `{2,4}` 波交出（`done` 由 `run/index.ts#Run.phaseOf` 从 `Run.#isDone` 转发，`registration` 已在 `surface/render/board.ts#BoardValue` 上声明并由 `run/index.ts#boardOf` 交出），本波不产第二个值、也不重立判据 · `surface/render/board.ts#BoardValue.current` —— **本波唯一新增的那一格**：节点板是被读文档那一行的行词，程序板是合并行序上第一个未 Done 的行的短名（与表上同一行首格同字）、没有这一行时 `null`；声明是本波的写面（`board.ts` 的接口 + `run/index.ts` 的出值），W5 的 Task 6 只读这一格

#### Produces
程序板是一张六列对齐的表，顶上一条六格对齐的表头：行集是章程登记行与文档索引的并集、只印未 Done（§2.3 的破例另计），五种行各有落点 —— `overall` 的 charter 行在首位（与 doc 行同一套六列，第三格印章程登记的版本，轮次与 findings 照读，状态格印 `—`，不带 notes）、已登记相位行、`planned` 行（短名取 `#` 格、状态两枚、其余四格 `—`；它自带 `ordinal`，与相位行同一个比较键）、`unregistered` 行、以及格里有文件名而该文件缺席的 Done 行（§2.3 的破例：「只印未 Done」在它上面让位，照印一行相位行、状态格读该行 `missing` 值自带的两列读数 —— 按格里的字面，⑦ 印 `✔/○`、⑬ 印 `✔/✔`；同屏表尾另有它自己的 `missing:` 一行、`done N` 也把它计入）；表尾先 `missing:` 再 `done N · latest Pk`。六列的格序取自 `program.cells` 那一份列词；`轮次` 一格按 `spec → plan → branch` 分段（`spec` 与 `plan` 两段恒在、缺席的子行印 `—`，`branch` 段只在它那一格有轮次时出段；每段 `<子行> <op> <cycle 数> [判定] [(a<n>)]`）、`findings` 同集同序（`31/31` / `31/31/14`，逐段读 `BoardRound.findings` 的判别式：读不到印 `?`、读到而合计为零印 `0`）、`blockers` 一格取四态映射后的 `N` / `held by rulings` / `?` / `0`，空段与无值印 `—`；`版本 / 任务集 / 波` 印 Task 2 数出的 `wave <完成>/<总>`；`done` 与 `missing:` 两块模板是本任务新建的 `program` 成员，表头一行由 Task 4 新建、本任务只复用（同一份字节）；`brief` 深度下相位表与表头都不出现、`missing:` 不印，而尾部只余 `done N · latest Pk` 一行（行族表：`done` 三档都印，`missing:` 不属 `brief`）；`notes` / `title:` / `wave W…` 三个字面在程序板零出现。

本波新增的只有 `current` 一格承载值与 `planned` 行的 `ordinal`、`missing` 行的 `status` 两个字段；被指给它之前闭合波的那两格本波只读不产 —— `BoardPhase.done` 由 Task 2 的 `Run.phaseOf` 从 `Run.#isDone` 转发（筛行只读它），`registration`（章程四读）已由 W2 的波交出。`boardOf` 交出 `current`（节点板是被读文档那一行的行词，程序板是合并行序上第一个未 Done 的**相位行**的短名 —— `unregistered` 行不参与这一格、它的 `rel` 只出现在表里；没有这一行时 `null`）并在 `surface/render/board.ts#BoardValue` 上声明 —— `run/index.ts` 出值、`board.ts` 的接口是本波写面。`BoardPhase` 那一格排位键在本波补：`run/index.ts#Run.phaseOf` 把配对到的 `run/index.ts#BoardPhaseEntry.ordinal`（`#` 格在事实层的一次读数，多段数字数组）转发进 `BoardPhase.ordinal`，没有配对行时为 `null`，相位行与 `planned` 行此后共用一个比较键，`surface/render/board.ts#BoardView.#ordinalOf` 随之退场。`run/index.ts#Run.#plannedRowsOf` 在产出 `planned` 行时一并交出 `ordinal`（`#` 格的数值序，行序的比较键），`run/index.ts#Run.#missingOf` 在产出 `missing` 行时一并交出 `status`（它所判两列的读数，按格里的字面）。两个字段都不由渲染面补齐，W5 的 Task 6 也不重产 `current` 这一格。

#### Steps
- 相位行的六格表已由 `implement 1` 交付（`surface/render/board.ts#BoardView.#phaseCells` 交出六格、`#tableBlock` 把行拼进块）；本波不重写这张表，只在它上面改行序、`current` 与 `unregistered` 行的首格（行序在步骤 5、`current` 在步骤 8，首格就是这一步与它的臂）。交付态就是本波要守的那一份读法：第一格印短名（Task 2 的 `shortName`），而 `unregistered` 行的首格印那份文档自己的 `rel` —— 来源是 Task 2 交的 `run/index.ts#BoardUnregisteredRow.rel`，这一格因此不印 `?`（树上今天的这一格读的是缺位字，本波改这一处；`run/index.ts` 的两处接口注释同批改口到同一读法 —— `BoardUnregisteredRow` 那一处写成「`rel` 是这一行的标签、它唯一的指认字节」，`BoardPhase.shortName` 那一处删掉「渲染面印 `?`」那半句、改成「为 `null` 的相位不产相位行，它的行落在 `unregistered` 家族里按 `rel` 印」）、状态格按列序并排章程两枚读数（不合成，**两列之间一个 `/`**；`unregistered` 行两枚都不印、该格留空）、`轮次` 按 `spec → plan → branch` 逐个子行印一段、**缺席的子行印 `—`**（`spec` 与 `plan` 两段恒在、`branch` 段只在它那一格有轮次时才出段；段形 `<子行> <op> <cycle 数> [判定] [(a<n>)] [<降级记号>]`（末位是降级记号，字面只从 `docs/judging/criteria.ts#regradeNote` 取、由 `#segmentTailOf` 接上；没被降级的段在那一位置零字节；「同一记号只印一遍」是既有断言 `hands the regrade note through untouched — no composition at a render site` 守的那件事，本任务不另起第二条臂），判定与括注只说该 op 的最后一个 cycle；三段由 `phase.cells` 的子行键合成 —— 子行键是 `spec` / `plan` / `branch`，六列名只作列序与表头；六列显示名的唯一家是 `packages/cdd-engine/src/surface/words/words.ts` 的 `boardWords().program`（`columns` 与 `cells` 同源），本步的六格与表头都从那一处取值、渲染面不写第二份字面）、`findings` 按同一列序与同一段数印、`版本 / 任务集 / 波` 印 Task 2 的 `wave <完成>/<总>` — checkable: 相位行夹具对六格各一条字节断言，列数与前缀空格与相邻行相等；同一行里 `findings` 的数值只出现一次（`轮次` 格逐字不含 `+<数字>`，第五列印它的裸值）；三条轮次字节臂 —— `spec review 1 ✓ · plan review 3 ✗`、有 branch 轮时 `spec review 1 ✓ · plan review 3 ✗ · branch review 1 ✓` 且 `findings` 印 `31/31/14`、同一子行两个 op 时整格逐字为 `spec review 14 ✗ · spec fix 14 · plan review 5 ✗ · plan fix 4`；状态格两臂 —— 两格 `✔` / `○` 的夹具印 `✔/○`、两格 `[Pending]` 的夹具印 `○/○`（列间是 `/` 而不是空格）；首格两臂 —— 有登记行的相位首格逐字为 `P<n>`、无登记行的行首格逐字为它自己那份 `rel` 且状态格空（`?` 与 `—` 在这一格都零出现）；本波留下的增量只由步骤 1 的首格臂、步骤 5 与步骤 8 的 checkable 判（`ordinal` 从承载值来、`current` 在合并行序上）
- 首格改名：`packages/cdd-engine/src/surface/words/words.ts#BoardColumn` 的首支与同一文件的 `boardWords().program.columns` 首个值同批从 `phase` 改成 `row`（**键与值同为 `row`**），`program.cells` 首项随之；渲染侧按列名取值的地方随类型同批改到编译绿 — checkable: `pnpm exec tsc --noEmit -p packages/cdd-engine` 零错；字节臂以 `packages/cdd-engine/src/surface/words/words.ts` 为读面 —— 那一份列名词表里 `phase` 零出现、`program.cells` 首项逐字 `row`，表头首格因而印 `row`（列名字面出道于 words 层，与「六列名只在一处写」同侧）；`packages/cdd-engine/src/surface/words/__tests__/words.test.ts` 的列名逐名断言在同一波按新首格重锚（它断的就是 words 层这一份声明 —— 改的是同一条断言的字面，不是新增第二条臂）；**这一格名的每一处读者各在自己的臂上判一次**，验证不止于 words 层 —— `surface/render/board.ts#BoardView.#headerCells` 印的是 `program.columns[column]`，它的臂是表头首格逐字 `row`；`packages/cdd-engine/src/surface/render/__tests__/render.test.ts` 里读这一格的两处同批重锚（`HEADER_CELLS` 的首项改成 `row`，按 `cellsOf(line)[0] === "phase"` 找表头的那一处查找式改到新首格），它们的两条既有断言按新形状绿、不删断言；`pnpm -C packages/cdd-engine exec vitest run src/surface/words/__tests__/words.test.ts` 与 `pnpm -C packages/cdd-engine exec vitest run src/surface/render/__tests__/render.test.ts` 同波全绿，本波不留一条红着的列名断言给后面的波
- 复用 Task 4 建的表头一行：从 `program.cells` 印六个列名、一个名字占它那一列（格宽与列同、宽度按本块自己的行集补齐，行文里的 ` · ` 不进字节），本板不再造第二份表头 — checkable: 本板与节点板的名字与列序**逐格相等**（同一份词表、同一列序），六格为 `row` / `status` / `version/tasks/wave` / `rounds` / `findings` / `blockers`（首格 `row`、第六格不是 `blocked`），`brief` 上表头零出现；宽度不计 —— 两板行集不同，`surface/render/board.ts#BoardView.#tableBlock` 的 `#widthsOf` 按块内最宽值补齐，断两行逐字相等在任何满足本步其余臂的夹具上都红
- `blockers` 格取 `surface/render/board.ts#BoardView.#firstStuckSubRow(row)` 交出的子行 —— 该访问器按 `spec → plan → branch` 判第一个卡住的子行（「卡住」含那一轮读不到，§4.1 的第三支 —— 读不到算卡住，所以列序更前的子行读不到、更后的子行带阻断级 findings 时，这一格印 `?` 而不是后一个子行的条数；这是 §2.2 已定的结果，不是第二种读法），本步把这一判据落成一处，且它**一次交全两半**：返回值是判别式 —— 卡住的一支 `{ kind: "stuck", subRow, round }`（`round` 是该子行的最后一轮，选轮调 Task 4 的 `#lastRoundOf`，比较键 `(cycle, attempt, op)`），没有卡住子行的一支 `{ kind: "none", holdsRound }`（`holdsRound` 说的是这一行有没有任何子行带轮次）；`blockers` 格的 `0` 与 `—` 由 `none` 那一支的 `holdsRound` 判，子行集因此只被这一个访问器读一遍，调用方不回头再遍历一次 — checkable: 字节臂五条 —— 带阻断级 findings 的 review 轮印 `N`、结束词落在 `blocked:` 那一族的轮（`round-blocked` · `contract-violation`，不看 op）印 `held by rulings`、载体读不到印 `?`、两个子行都有轮次而末轮都通过（`none` 且 `holdsRound` 为真）印 `0`、两个子行都零轮次（`none` 且 `holdsRound` 为假）印 `—`；子行集只被它读一遍、渲染器不在访问器之外再遍历一次；⑨ 与 ⑩ 的臂住本任务的 `done` 尾行那一步（T8 只为差集那一族立臂、不重写这两条），⑫ 的臂也住本任务（索引不完整那一侧）；同一夹具里相位行的 `blockers` 与该行 `#lastRoundOf` 取到同一条 `(cycle, attempt, op)`（跨面那一条 —— 相位行的 `blockers` 与 `stuck:` 同取一轮 —— 住在 W5 的 Task 6，`stuck:` 在那里才存在）；一条两子行互斥的臂 —— `spec` 子行最后一轮载体读不到而 `plan` 子行带两条阻断级 findings → 这一格印 `?` 且 `2` 零出现（列序更前的子行先卡住），邻臂 = 卡住的是列序更前的 `spec` 子行而读不到的是更后的 `plan` 子行 → 印 `spec` 的条数而 `?` 零出现（验收 `渲染 · 缺字段印 ?` 的互斥臂：取到的是卡住的那一轮）
- 空段与无值印 `—`，`?` 只留给读不到的载体：一个相位只有 `spec` 子行时 `轮次` 印 `spec review 1 ✓ · plan —`、`findings` 印 `31/—`，而 plan 的载体损坏时同一段印 `31/?`（两段的判别只读 `BoardRound.findings`：形态与填充都在 Task 1 的 `Run.#roundOf`，本任务不新立第二处读数）— checkable: 同一夹具两行逐字不同（`—` 与 `?` 各一格），六格里空串零出现
- `renderProgram` 的行集改成章程登记行与文档索引的并集：`overall` 的 charter 行在首位，其后是未 Done 的已登记相位行与 `planned` 行**同按注册序（Task 2 的数值序）**排（`planned` 行本身是已登记行 —— 它有 `#` 格、只是文档不在树上，所以它落回自己的位次，不被统一推到表末），再后是 `unregistered` 行（排已登记行之后按 rel 序；这几族只读 `BoardPlannedRow` / `BoardUnregisteredRow` / `BoardMissingLine` 与 `BoardPhase.done`，行装配不碰章程、不数波行 —— 两个字段的补法在本波最后一步的产者里）；**两族的位次都读承载值交出的 `ordinal`** —— 相位行读 `BoardPhase.ordinal`（Task 2 从它配对到的登记行取的那一格），`planned` 行读 `BoardPlannedRow.ordinal`，两格同类型、同一个比较键（多段数字数组按段比）；规则与序数同源 —— `bin.ts#Boot.phaseOrdinalOf` 是唯一的派生，渲染面不引用 `bin.ts#Boot.phaseCompare`（它是组合根的成员、签名还要 `rel` 兜底，而两族的承载值都不带 `rel`），**比较的执行就在这一处合并** `surface/render/board.ts#BoardView.#registeredCells`：它只读承载值交出的 `ordinal`，没有一处解析 `#` 字面 —— 今日那一处字面解析（`surface/render/board.ts#BoardView.#ordinalOf`）随本步退场 — checkable: 两格 `[Pending]` 的登记行加一棵没有该相位文档的树只得到一行 `planned` 与零行 `missing:`；同一行改成 `✔ Done（<file> · <date>）` 而文件缺席时得到 `missing: P<n> (<file>)` 一行、不叫 `planned`；两格皆 `✔ Done（<file> · <date>）` 而文件都缺席时表里照印一行相位行、状态格 `✔/✔`、同屏 `missing:` 在 `done` 之前且 `done N` 把它计入（⑬）；邻臂 = `Design spec` 格写 `✔ Done（a · 2026-12-01）` 而 `Implementation plan` 格写 `[Pending]`、两个文件都不在树上时相位行同样在场、状态格按两格的字面读 `✔/○`（⑦：破例行的状态格读该行 `missing` 值自带的两列读数，不按 `missing` 反推）；身份对不上任何登记行的文档得到一行 `unregistered`；`DocumentIndex.complete()` 为 false 的夹具里 `planned` / `unregistered` / `missing:` 三族全零；混合夹具的表行与未 Done 的相位数一一对应；行序臂 = 一份 P1 两格 `[Pending]`（树上无文档）、P2 与 P3 有文档的章程印成 P1 · P2 · P3（`planned` 行在自己的位次上，不被推到表末；它的位次读 `ordinal`）、邻臂 = 同一行集里 `P2` 与 `P10` 印成 P2 → P10（按 `id` 字面排会给反序）；多段序数臂 = 一份 `P2.9` 两格 `[Pending]`、`P2.10` 有文档的章程印成 `P2.9` → `P2.10`（两者交出的 `ordinal` 是 `[2, 9]` 与 `[2, 10]`，按 `#` 字面取第一个数字段会把两行读成同一个键、把相位行排到前面）；`board.ts` 里 `#ordinalOf` 零命中（序数只从承载值来）；一格两名臂 = `Design spec` 格写 `✔ Done（a · 2026-12-01）· [Pending]` 而 `Implementation plan` 格写 `✔ Done（b · 2026-12-02）` 的登记行仍在表里（`done` 为 false），邻臂 = 两格各一枚 `✔` 的相位不在表里、只进 `done` 的计数
- 表尾两行：先 `missing:`（每一条零命中的文件名一行，只读 `BoardMissingLine`）再 `done N · latest Pk`（只读 `BoardDoneLine` 的判别式）— checkable: Done 集合有洞时逐字为 `done 2 · latest P3`（无区间）；Done 集合为空时逐字为 `done 0`（`·` 与 `latest Pk` 整段不出现）；登记表读不出时逐字为 `done —`（同屏相位表零行、没有任何状态列可印，与 §4.2 第 2 项同一支）；三张夹具里 `missing:` 都在 `done` 之前；`--detail brief` 上同一棵树 —— 相位表与表头各零行、`missing:` 零出现而 `done N · latest Pk` 在场（两族的档位在行族表里就不同）
- 相位行（`surface/render/board.ts#BoardView.#phaseCells`）不印 `notes` 计数、`title:`、`wave W…`，第一格是短名而不是 `phase <slug>` 前缀（表头那一格 `row` 是列名，不属本步）—— 这三件事在交付态已成立，本步是它们的活字节臂 — checkable: 这三串在程序板的渲染输出里计数为 0，相位行首格是 `P<n>` 或那份文档自己的 `rel`，`phase <slug>` 前缀零出现
- `Run.#waveCountsOf` 的通过判据换到判定：一个波行的通过读数取该波行 `review` 族最后一轮的 `BoardRound.blockers`（`kind === "clear"` 才计通过），`round.passed` 不再参与；没有 `review` 轮的波行一个任务都不计，`<总>` 照收它的成员集 — checkable: 一份相位 plan 两个波、W1 `{1,2}` 只跑过一轮 `implement`（该轮 `passed` 为真）、W2 `{3}` 未开 → 相位行那一格逐字 `wave 0/3`（按 `passed` 读会印 `wave 2/3`，两种读法在这一臂上分开）；邻臂 = 同一形状把 W1 的末轮换成 `review` 族 `blockers` 为 `clear` → `wave 2/3`；一条 `passed` 为真而 `blockers` 为 `count` 的 `review` 轮仍不计（`passed` 与判定相反时以后者为准），`advance.test.ts` 里按 `passed` 写的既有臂按这一读法重锚、断言不删
- `Run.#plannedRowsOf` 与 `Run.#missingOf` 同批交出 `ordinal` 与 `status` 两个字段，且 `#missingOf` 的判据从 `charter.hitsOf(file) === 0` 那个计数换成那对合取项的结果（唯一命中、且命中那份 `rel` 归一后就是本行按序数配对到的那份文档；`bin.ts#Boot.charterReadsOf` 交命中集而不只交一个计数）；`Run.phaseOf` 同批把配对到的 `BoardPhaseEntry.ordinal` 转发进 `BoardPhase.ordinal`，`boardOf` 同批交出新增的 `current` 一格并在 `surface/render/board.ts#BoardValue` 上声明它（`BoardPhase.done` 与 `registration` 两格本波只读） — checkable: `pnpm exec tsc --noEmit -p packages/cdd-engine` 零错；一张 P1 两格 `[Pending]` 的登记行让 `planned` 行带 `ordinal`，一条配对到的登记行让它的相位行带 `BoardPhase.ordinal`（`P2.9` 的 `[2, 9]` 与 `P2.10` 的 `[2, 10]` 是两格不同的键；渲染面没有一处解析 `#` 字面 —— `#ordinalOf` 零命中，两个 `ordinal` 都只从承载值来），一个没有配对行的相位让这一格为 `null` 而不是 `0`；⑩ 的臂 = 同一夹具里 P2 被重开回 `[Pending]`、P1 与 P3 仍两格 `✔` → 表尾逐字 `done 2 · latest P3`（无区间）；⑨ 的臂 = 一份每行两格 `[Pending]` 的章程 → 表尾逐字 `done 0`（`·` 与 `latest Pk` 整段不出现）；⑭ 与多命中两臂 —— 一格点了 `b.md` 而它唯一命中另一份文档 → 那一项判缺席、`missing:` 那行照出而 `a.md` 那一项健康；同一个裸名命中两份（本行那份在其中）→ 仍判缺席、`missing:` 照出；一条 `Design spec` 格 `✔ Done（<file> · <date>）` 而文件缺席的登记行让 `missing` 行带 `status`，它与本板按格里字面印出的 `✔/○` 同源；`surface/render/board.ts` 里读 `value.current` / `value.registration` 的两处不回头翻 `rows` 找那一行；一份全部登记行都 Done 的章程让 `current` 为 `null`（`done N` 照印）；对照臂 = 同一份章程再加一份 `unregistered` 文档（`program:` 指向它、slug 无 `-p<n>` 尾）→ `current` 仍为 `null`、结论段逐字 `current: — · blockers: —`、那份文档的 `rel` 只出现在相位表里（`current:` 那一行零出现）；同一份夹具上两个消费者同序 —— P1 两格 `[Pending]` 而树上无文档（`planned` 行）、P2 两格 `[Pending]` 且有文档：相位表首行是 `P1`、`current` 也是 `P1`（不是 `P2`），而该行的 `blockers` 格是 `—`（零轮次）；邻臂 = 同一夹具里 P1 两格各一枚 `✔` 时 `current` 落到 `P2`

#### Acceptance
程序板在 `standard` 下是一张可纵向比对的表，顶上一条六格对齐的表头（由 Task 4 新建、本板复用同一份模板：`program.columns` 的名字与 `program.cells` 的列序，宽度按各板自己的块算；`standard` 与 `full` 印、`brief` 不印），六格的格序取自 `program.cells` 那一份列词（首格是 `row`，键与值同为 `row`；列名字面只住 `packages/cdd-engine/src/surface/words/words.ts` 的 `boardWords().program`，首格改名与它自己那份逐名断言在本波同批落）；首行是 `overall` 的 charter 行（与 doc 行同一套六列、状态格印 `—`、不带 notes）；`轮次` / `findings` / `blockers` / `版本 / 任务集 / 波` 四格各有字节断言，`blockers` 的五个字节与 `stuck:` 同取一轮（列序更前的子行读不到、更后的子行卡住 → 印 `?`，读不到也算卡住），子行的选择只经 `#firstStuckSubRow` 一处（Task 6 只调不产），它一次交全两半（卡住的一支带子行与那一轮，没有卡住子行的一支带 `holdsRound`），`0` 与 `—` 由 `none` 那一支判、子行集只被它读一遍；状态格是两枚读数以 `/` 并排（`✔/○` · `○/○` 各一臂），首格是短名（`P<n>` 与 `rel` 各一臂，`?` 零出现）；空段印 `—`、`?` 只属读不到的载体；同一行里 `findings` 的数值只出现一次；`brief` 下不印相位表与表头、`missing:` 不印而 `done N · latest Pk` 仍在（尾部只余这一行）；三个退役字面零出现；未缺席的 Done 相位只出现在表尾那一行（§2.3 对 `missing` 行的破例除外：两格皆 Done 而文件缺席的行照印相位行、状态格读该行 `missing` 值自带的两列读数，⑦ 的 `✔/○` 与 ⑬ 的 `✔/✔` 各一臂），`missing:` 在 `done` 之前；未 Done 的相位要么在表里、要么在自己的 `planned` 行里（§1.2），而筛行只读 `BoardPhase.done`（判据仍是 `Run.#isDone` 一处；一格 Done 一格 `[Pending]` 的登记行算未 Done、仍在表里）；已登记的相位行与 `planned` 行同按注册序排（两族的位次都读承载值交出的 `ordinal`：相位行读 `BoardPhase.ordinal`、`planned` 行读 `BoardPlannedRow.ordinal`；渲染面不解析 `#` 字面，`#ordinalOf` 退场，多段序数不塌）、`unregistered` 排其后；四族行与两条尾行只读承载值 —— `planned` · `unregistered` · `missing` · `done` 由 `run/index.ts` 的读面交出，本波新增的是 `current`（声明在 `surface/render/board.ts#BoardValue` 上）与 `BoardPhase.ordinal`（声明在 `run/index.ts#BoardPhase` 上），`BoardPhase.done` 与 `BoardValue.registration` 已由闭合的 `{2,4}` 波交出、本波只读；`#missingOf` 的判据读那对合取项（零命中 · 多命中 · 唯一命中却指向另一份同落 `missing`），`hitsOf` 那个计数不再作判据；`<完成>` 按该波行 `review` 族末轮的判定数出、没有 `review` 轮的波行一个任务不计，`passed` 不参与。

#### DependsOn
2, 5

### Task 4: 引擎 · 节点板的表

#### Objective
节点板的每一行改用与程序板同一套六列（版本 / 任务集 / 波按行种类取值），顶上同一条六格表头，轮次一格按 cycle 分段，`notes` 的计数只在本板展开、正文住表后的观察块（程序板与 charter 行都不印）。

#### Files
packages/cdd-engine/src/surface/render/board.ts · packages/cdd-engine/src/surface/words/words.ts · packages/cdd-engine/src/surface/render/__tests__/render.test.ts

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §2.5 — 一套列；doc 行印登记的版本（只印 `doc.version`，相位 spec 自己的 `status:` 不再被读）、wave 行印任务集、相位行印 `wave n/m`；`state` 格按行种类取值，两族各一半 —— 本树的 **wave 行**印进度符号（`✔` / `▶` / `○`），**branch 行**印整格字节 `<marker> <word>`（符号在前、词在后：`✔ closed` · `▶ open` · `○ open`），那两个词住 `surface/words/words.ts#BoardWords.states` 且**留下、不随本相位退役**；doc 行与 charter 行印 `—`；没有值的格印 `—`，这一格永远不省略
- 规格 §2.5 — doc 行与 charter 行的 `state` 格不派生（印 `—`）：「这一行跑到哪了」由 wave 行的进度符号与 branch 行的闭合态回答，doc 行回答的是「它被评审了几轮」；`BoardRound.passed` 不参与任何进度符号的判定、也不参与判定符号；版本位只印 `doc.version`
- 规格 §2.1 — 表头是一行六格对齐的列名，两块板都印：本板与程序板同吃那一行，`findings` 与 `blockers` 两格因此各有列名
- 规格 §2.5 — 轮次按声明的动词序、单位是 cycle，一个 op 一段：`<op> <cycle 数> [判定] [(a<n>)]`，段间 ` · `，判定与括注只说该 op 的最后一个 cycle；失败不另开段
- 规格 §2.5 — 判定符号只对 `review` 一个 op 适用，由该 op 最后一个 cycle 的阻断级 findings 派生（零才是 `✓`）；`implement` 与 `fix` 的段不带判定
- 规格 §1.3 — artifact 面按深度取值：`standard` 只印异常行与它的两条续行，`full` 印全部观察行；`brief` 上行族表的三族（事实块 · artifact 观察行 · 图例）都不出现
- 规格 §2.5 — `findings` 按 `轮次` 的同集分段，逐段是该子行全部轮载体里 graded findings 的合计；该段任一载体读不到印 `?`、零轮次印 `—`、读到而合计为零才印 `0`；`notes` 的计数只在**本板**的 `full` 印（程序板不印，charter 行也不印）
- 规格 §1.1 全序 — notes 观察块紧接表区（节点板独有 · 程序板不适用），仅在 `full` 且该板印得出 notes 时在场；一行一条、按行标签分组，**它不占任何一格**，所以表区的宽度与档位无关
- 规格 §3.3 — notes 的正文是表后的 notes 观察块，格形只在那里写一次：`notes: <row> · <op> <cycle>·a<attempt> — <正文>`；行序是行标签的显示序、行内 `(cycle, attempt, op)`；`轮次` 格只装 `notes +M` 这个计数，正文一个字都不进表
- 规格 §3.3 — notes 的计数三支：读到而非零印 `notes +M`、读到而零条整段零字节（`notes +0` 零出现）、读不到印 `notes ?`
- 规格 §3.3 — 完成与通过分两个符号
- 规格 验收「渲染 · 节点板列集」— 六列同一套读法；wave 行的版本位印任务集；`blockers` 与 `stuck:` 读同一轮、只有一个数值，渲染只读 `BoardRound.blockers`；选轮分成两处 —— `#lastRoundOf` 管 `blockers` 与 `stuck:`，`#lastCycleOf` 管轮次段的判定与括注
- 规格 验收「渲染 · 计数」— `notes` 不在 `standard` 出现

**树上符号（不进入 `U`）**

- `surface/render/board.ts#BoardView.#tableOrderOf` · `#tableCellsOf` · `#docCellsOf` · `#waveCellsOf` · `#branchCells` · `#roundsCell` · `#programSections` · `#charterRowOf` —— 行装配处；`#tableCellsOf` 把四种子行分派给 `#docCellsOf` / `#waveCellsOf` / `#branchCells` / `#waveAbsenceCells`，`#programSections` 的 charter 行（由 `#charterRowOf` 找出）与 `#docCellsOf` 共用 `#roundsCell` 那段拼装，所以板作用域要从 `#programSections` 一路传进 token 拼装
- `surface/render/board.ts#BoardView.#lastRoundOf` · `#lastCycleOf` —— 选轮的两个读处，本任务新建：前者取该行的**最后一轮**（比较键 `(cycle, attempt, op)`，同键按声明序 `implement → review → fix` 取最后；行内坐标、`line` 不参与比较），服务 `blockers` 格与 `stuck:`；后者按 op 分组、组内取 cycle 最大，服务轮次段的判定与括注（同一个 `BoardRound.blockers` 的另一维取轮，不是第二个选择器）；本任务是选轮访问器的唯一产者，Task 3 的 `#phaseCells` / `#statusCell` 与 Task 6 的 `stuck:` 都只调不产
- `surface/words/words.ts#boardWords().lines` —— 行标签词
- `run/index.ts#BoardPhase.status` —— Task 2 在同一波把它改成每列一个读数数组；本任务的 `#statusCell` 是它的第一个读者（形状由 Task 2 定，本任务只接）
- `surface/render/board.ts#BoardValue` —— `registration` 一格由本波声明并读：`#charterOf` 已在产出它的值、接口的声明上缺着，本波把这一格声明上（`run/index.ts` 出值、`board.ts` 的接口是写面）；`current`（当前行标签）由 W4 的 Task 3 在 `boardOf` 上追加，本波只读、不产也不声明它 —— 本任务读的是行与格的字节，不从 `rows` 里认「被读的是哪一行」

#### Produces
节点板的四种行（doc / wave / branch / 未来相位行）读同一套六列与同一行表头（表头由本任务新建，Task 3 复用）；`{1,2,3}` 印在版本位；doc 行的版本位只印 `doc.version`，`doc.status` 不再被读；doc 行与 charter 行的 `state` 格印 `—`（不派生、不读 `BoardRound.passed`），进度读数只由 wave 行与 branch 行的闭合态给出（wave 行印进度符号，branch 行印整格 `<marker> <word>`，`surface/words/words.ts#BoardWords.states` 的两个词留下不退役）；`notes` 段只在**本板**的 `full` 出现，程序板（含 charter 行）与相位行走同一个 token 拼装也不带它（板作用域一路传进 `#docCellsOf` / `#roundsCell`）；notes 的**正文**不在任何一格里 —— 它印在表后的 notes 观察块，格形与行序照规格 §3.3，块的前置词住 words 层，`#segmentTailOf` 只留降级记号与 `notes +M` 两个追加（`${bodies}` 退场），于是同一块板在 `standard` 与 `full` 上表区逐行同宽；轮次一格按 cycle 分段（`review 5 ✓ · fix 4 (a3)`，本板的行只有一个子行、段不带子行前缀），失败不另开段；`blockers` 一格读 `BoardRound.blockers` 的四态，选轮由 `#lastRoundOf(row)` 给出（行内坐标，比较键 `(cycle, attempt, op)`、同键按声明序 `implement → review → fix` 取最后）；判定符号与括注读 `#lastCycleOf(row, op)`（该 op 最后一个 cycle 那一轮的 `blockers`），判定由它是不是 `clear` 派生（`clear` 才是 `✓`，`count` / `held` / `unreadable` 一律 `✗`），`passed` 只喂进度符号；两个选轮器各管一张选择面，都不是第二个来源；`findings` 与 `blockers` 不同来源，且同一行里 `findings` 的数值只出现一次；branch 行的第三格印 `—`（不是留空）；artifact 面 `standard` 只印异常块、`full` 印全部观察行，`brief` 上 artifact 观察行与它同档位的事实块、图例三族零行 —— 判定已由 Task 1 交付（`1c598e61`），本任务的复核步骤是它的活字节臂；`BoardPhase.status` 的新形状（每列一个读数数组）由本任务在本波读上：`#statusCell` 按列序并排、两列之间一个 `/`、列内按项序并置，不做合成。

#### Steps
- 四种子行的行格统一走一个列装配函数（交付态：`#tableCellsOf` 分派到 `#docCellsOf` · `#waveCellsOf` · `#branchCells` · `#waveAbsenceCells`），按行种类取第三格与 `state`，并把板作用域一并传下去 — checkable: `render.test.ts` 的四类行在六格（行标签 · 状态 · 版本/任务集/波 · 轮次 · findings · blockers）上逐一对应，列数与前缀空格一致，`findings` 与 `blockers` 各读各的来源，且同一行里 `findings` 的数值只出现一次（轮次格里不含计数）；doc 行与 charter 行的 `state` 格为 `—`，wave 行的 `state` 格只有一个进度符号、branch 行的 `state` 格是整格 `<marker> <word>`（`○ open` 那一条既有臂按词表读、不删）
- 合成表头那一行：从 `program.cells` 印六个列名、一个名字占它那一列（格宽与列同，行文里的 ` · ` 不进字节），模板住 `program` 并成为两块板共用的那一份；本板 `standard` 与 `full` 各一行 — checkable: 本板 `standard` 的表头六格逐格等于 `program.columns` 在那六个键上的值（次序读 `program.cells`，**不写死字面**，也不引用另一张板；首格是 `row`、第六格是 `blockers` 不是 `blocked`），六格格宽与列同，`brief` 上零出现
- 复核判定符号的来源：T1 已在 `#roundsCell` / `#segmentsOf` 落地「判定只读 `BoardRound.blockers`、`passed` 不参与」，本任务不再实现它，只复核这一读法并把 `implement` / `fix` 的段收到零判定 —— checkable: 一条 `blockers` 为 `count` 而 `passed` 为 true 的 review 轮仍印 `✗`、零阻断的 review 轮印 `✓`、`held` 与 `unreadable` 两态同印 `✗`（T1 的四条臂在本任务后全绿）；本任务新增的一半 = 同一行的 `implement` 与 `fix` 段在同一次调用里零判定字节
- 轮次一格按 cycle 分段、失败不另开段 — checkable: 一个 op 跑过两个 cycle、末个 cycle 三次尝试时整格只有一段 `fix 2 (a3)`；邻臂 = 末个 cycle 两次尝试印 `fix 2 (a2)`、一次尝试印 `fix 2`；两个 op 时 `review 5 ✓ · fix 4 (a3)` 两段，段间 ` · `；段形是四个刻位 `<op> <cycle 数> [判定] [(a<n>)] [<降级记号>]` —— 被降级过的段在末位印 `docs/judging/criteria.ts#regradeNote` 的字节（字面只从那一处取，渲染器不另写一份），没被降级的段在那一位置零字节；「同一记号只印一遍」是既有断言 `hands the regrade note through untouched — no composition at a render site` 守的那件事，本任务不给它另起第二条臂
- 选轮分成两个读处，各管一张选择面：`#lastRoundOf(row)` 取该行的最后一轮（比较键 `(cycle, attempt, op)`，同键按声明序 `implement → review → fix` 取最后），只服务 `blockers` 格与 `stuck:`；`#lastCycleOf(row, op)` 按 op 分组、组内取 cycle 最大，只服务轮次段的判定与括注 —— `#roundsCell` 只调后者，`blockers` 只调前者；两个读处的 TSDoc 写明这一维与声明序的用处（只用来认「是哪一轮」，不在两个候选之间挑）— checkable: 同一夹具下节点板的 `blockers` 与 `stuck:` 段取到同一条 `(cycle, attempt, op)`；两个不同行上同 `(cycle, attempt)` 的记录各自取本行的轮；一行 `review 5 ✗` 之后又有 `fix 4` 时行级选轮取 `fix` 那一轮、而 `review` 段的判定仍读该 op 的最后一个 cycle（印 `review 5 ✗ · fix 4`，邻臂 review 末轮零阻断时 `review 5 ✓ · fix 4`）；同一行上 `review 1·a1` 与 `fix 1·a1` 并存时取 `fix`（声明序更晚），删掉 fix 那一轮则取 review 并印它的条数
- doc 行的 `state` 格印 `—`，不派生；版本位只印 `doc.version`，`doc.status` 不再被读 — checkable: 两张 doc 行夹具（一张末轮 `targetAction` 为真但行仍未闭合、一张一轮都没通过）都给出 `—`，且一份 `status:` 与版本矛盾的前置数据只印版本（`status` 的取值在版本次位零出现）
- `#statusCell` 在本波读上 Task 2 的状态形状：`status.design` 与 `status.plan` 各是一个读数数组，按列序并排（两列之间一个 `/`）、列内按项序并置，两条既有 `BoardPhase` 字面量（`render.test.ts`）与 `#statusCell` 的印出同批改到编译与断言绿，表语义仍归 Task 3 — checkable: `pnpm exec tsc --noEmit -p packages/cdd-engine` 零错，一条两列各一项的夹具印出 `✔/○`（列间是 `/`，不是空格也不是 ` · `），一条单列两项的夹具印出的字节可分辨，且没有一处印出 `[object Object]`
- `registration` 一格在本波声明：`#charterOf` 已在产出它的值、`surface/render/board.ts#BoardValue` 上缺着声明，本步把这一格声明上；`current`（结论段的当前行标签，由 W4 的 Task 3 在 `boardOf` 上追加）本波只读、不产也不声明它 —— `run/index.ts` 只产已交付的值，本任务也不从 `rows` 里认一行 — checkable: `pnpm exec tsc --noEmit -p packages/cdd-engine` 零错，且本波新增的读处（`BoardPhase.status` 的两列）不回头翻 `rows` 找那一行
- wave 行的第三格印任务集，branch 行的第三格印 `—`（不是留空：`—` 是「这里没有值」的共用字节） — checkable: wave 行夹具断言该格为任务集，branch 行夹具断言该格为 `—`，同一断言文件里另有 fix 轮的 `blockers` 格取 `held by rulings` 作对照
- `notes` 段加板判定：只在节点板的 `full` 印，程序板（含 charter 行）零出现 — checkable: 同一棵树两板各一次 `--detail full`，节点板的 `轮次` 格里 `notes +M` 的计数一条而正文零出现、程序板 `notes` 零出现；`standard` 与 `brief` 下两板都零出现；三支成对 —— 可读而 notes 非零印 `notes +M`，同一位置载体读不到印 `notes ?`（数值与它的 `+` 都不出现），可读而 notes 为零条时段尾零字节（`notes` 与 `notes +0` 都零出现）
- 正文出格：`#segmentTailOf` 只留降级记号与 `notes +M`（它的 `${bodies}` 一段退场），notes 的正文按规格 §3.3 的格形一行一条印进表后的 notes 观察块（位次紧接表区、行序是行标签的显示序加行内 `(cycle, attempt, op)`，块的前置词住 `surface/words/words.ts#boardWords().program` 那一份词表）— checkable: 一份 notes 正文远长于任何格内容的夹具上，同一棵树、同一块板的 `--detail full` 与 `--detail standard` 表区逐行同宽（跨板不比）；同一份正文在表区零出现、在块内逐行各出现一次，块紧接表区
- artifact 行按深度取值：`brief` 零观察行、`standard` 只印异常块、`full` 印全部观察行；本板另两族（事实块与图例）在 `brief` 上同样零出现 —— 三族的判定已由 Task 1 交付（`1c598e61`），本步是它的活字节臂：在本板的两条装配路径上复核被挡住，判定本身不在这里重写 — checkable: 一条同时含健康观察与异常观察的夹具在 `standard` 下只印异常行、`full` 下两行都在、`brief` 下零行；一棵带 `orphan` 与 `died:` 一行的树在 `--detail brief` 上事实块（`died:` · `blocked:` · orphan · refusal 四种观察行）与图例各零出现、artifact 观察行零行，同一棵树 `--detail standard` 上三族都在场；同一次 `brief` 调用里 `in-flight:` 与 `reason:` 各一行（契约行不随观察行族折叠）

#### Acceptance
节点板与程序板共用一套列语法与同一行表头（六格列名，`standard` 与 `full` 印、`brief` 不印）；第三格与 `state` 格按行种类取值且都有臂（doc 行与 charter 行的 `state` 格印 `—`，进度读数由 wave 行与分支闭合态回答），没有值的格印 `—` 而不是留空；版本位只印 `doc.version`（`doc.status` 退场）；轮次一格按 cycle 分段、判定只对 `review` op 由 `blockers` 派生（`clear` 才是 `✓`，`passed` 不参与），段的第四位是降级记号（字面只从 `docs/judging/criteria.ts#regradeNote` 取）、没被降级的段在那一位置零字节，`notes` 的**计数**只在节点板的 `full` 出现（三支：非零 · 零条零字节 · 读不到 `notes ?`）、程序板零出现，而 notes 的**正文**住表后的 notes 观察块（`#segmentTailOf` 只剩降级记号与 `notes +M`，同一块板在 `standard` 与 `full` 上表区逐行同宽）；artifact 行的显示档位与规格一致（`brief` 零观察行、`standard` 只印异常行、`full` 全部观察行，同一档位的事实块与图例在 `brief` 上也零出现）；`blockers` 一格只读 `BoardRound.blockers`，选轮由 `#lastRoundOf`（`blockers` 与 `stuck:`）与 `#lastCycleOf`（轮次段的判定与括注）两个读处各管一张选择面；表头由本任务新建、Task 3 复用；同一行里 `findings` 的数值只出现一次；`BoardValue` 的 `registration` 一格在本波声明、由 `boardOf` 交出，`current` 一格由 W4 的 Task 3 追加（渲染只读、不从 `rows` 里认一行）。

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
- 规格 §3.2 — 行表上已不存在的那一行（计划丢弃了它的任务组，而账本的冻结历史仍留着它的轮次）印 `<wave 词> ?`：序号读不到所以照 §4.2 的缺位字印，成员集一格都不出现，位次在同族末尾（排在所有印得出来的 `wave W<n>` 之后）
- 规格 §2.5 — 列名 `blockers`（一个数卡点）与树级 `blocked:`（判决不推进的轮次）是两个词，本任务只产出后者
- 规格 验收「事实 · died 与 blocked」— 分法只住一处，两族各一词，`crashed` 字不再出现
- 规格 验收「渲染 · died 带建议」— 五个 died 词各一句、blocked 两词零建议
- 规格 验收「渲染 · 每格点名」— 同一 op 与 cycle 在两个不同行上各有一条时两格可分辨

**树上符号（不进入 `U`）**

- `run/ledger/ledger.ts#Ledger.crashedOf` · `#stopWordCauseOf` · `Ledger.familyOf`（Task 1 落下的公开访问器，本任务只读它、不重建分法） · `Ledger.nodeRecordsOf`（公开方法，不是私有）· `CrashedRound`
- `run/advance/lifecycle.ts#LifecycleLedger.crashedOf` —— 收对的 seam；它的生产调用处是 `LifecycleLedger#stopOf`（`#faceOf` 的下游），那一处只取 `.cause`
- `run/index.ts#boardOf` 的装配行 `crashedOf(this.#ledger.nodeRecordsOf(...))` —— 两个生产调用之一（另一个是 `LifecycleLedger#stopOf`），改对形状后两处都得跟着传一对（`Run.#rowsOf` 只装 `BoardRow`，不在这条链上）；`#stopOf` 手里没有行词（`frame.key` 在它的调用方 `#faceOf` 上），那一处传 `line: ""` 且只读 `.cause` —— 空标签不上任何板面（板面的行标签只由 `boardOf` 那条调用产出）
- `run/ledger/__tests__/ledger.test.ts` · `run/advance/__tests__/advance.test.ts` —— 两族字段与 `#faceOf` 路径的既有夹具
- `surface/render/__tests__/render.test.ts` —— `died:` / `blocked:` 两行与每格行标签的断言面
- `surface/render/board.ts#BoardView.#factRows` —— 树级那两行的渲染处
- `surface/words/words.ts#boardWords().facts` —— `crashed` 行的词与 join

#### Produces
两族各一词且分法只有一个判据处（`Ledger.familyOf`，Task 1 落）；树级每格带它所属的行标签；行表上已不存在的那一行印 `<wave 词> ?`（成员集一格都不出现、位次在同族末尾）；`died:` 的建议来自 words 封闭表、`blocked:` 无建议；`crashed` 这个词在 board 输出里零出现，账本写面字节不变；行标签从登记行来、不从记录来（`RoundRecord` 不加字段）。

#### Steps
- `CrashedRound` 增 `line`（所属行的标签）与 `family`（`died` / `blocked`）两个非持久字段，`family` 读 Task 1 落下的 `Ledger.familyOf(cause)`，本任务不写第二份词面分法；行标签的来源是登记的**行**而不是记录 —— `nodeRecordsOf` 交出的由裸记录改成 `{ line, record }` 对，`crashedOf` 收对；去重键与 `run/ledger/identity.ts#RoundIdentity` 同形、带上行标签（`(row, op, cycle, attempt)`），两行同坐标因此出两格；**两个次序各住各处**：账本自己的次序按 `(cycle, attempt, row, op)`（`row` 与 `op` 按账本的行词比较，`cycle` 与 `attempt` 由账本的顺序给出），board 印出的次序是另一个序、取与上方行表同一个 —— 先按行标签的**显示序**（`overall → spec → plan → wave W<n> → branch`），同一行内按 `(cycle, attempt, op 序)`（账本行词 `tasks-10` 在 `tasks-2` 之前，而它印出的 `wave W2` 排在 `wave W1` 之后，按行词排会让事实块与自己的行表相反）；`RoundRecord` 不加字段，账本字节不动 — checkable: `ledger.test.ts` 的既有夹具在新字段上给出两族各一条，且 `stopWordCauseOf` 与 `familyOf` 仍只在一处；同坐标两行（两行同 `op` · 同 `cycle` · 同 `attempt`）只出一格是红、各出一格是绿；格序臂按 board 的显示序定序（行标签序，行内 `(cycle, attempt, op 序)`；两次渲染得到同一串次序）；`boardOf` 的装配行、`LifecycleLedger#stopOf`（`line: ""`，只读 `.cause`）与两个既有测试的调用处都按对改写后编译通过
- `#factRows` 把一行拆成两行渲染，词由 words 层给 — checkable: 两族混合的夹具输出里 `died:` 与 `blocked:` 各一行、`crashed:` 计数为 0
- `died:` 行接 words 的封闭建议表，`blocked:` 行不接 — checkable: 五词各断言一句建议；`round-blocked` 那条断言输出里不含建议字面
- 每格前缀行标签：标签复用节点板那两处既有读法，不另写一张局部映射 —— doc 行走 `surface/render/board.ts#BoardView.#labelOf`（`phase-spec` 与 `single-spec` 都映到 `spec`、`plan` → `plan`、`overall` → `overall`），wave 行走派生波序的 `W<n>`（行词 `tasks-<ids>` 只喂成员集），`branch` 行走原词；`<row>` 的字节按 §3.2 / §4.1 取值：节点板是子行本身、程序板的相位行是 `<短名>/<子行>`、程序板的 charter 行是 `overall`（它没有相位子行，行标签就是这个词） — checkable: 一条 wave 行上的 fix 轮印 `wave W2 · fix 2`（字节断言），一条 `single-spec` 行上的中断轮印 `died: spec · …`（不印 `single-spec`），一条 `overall` 行上的轮印 `overall · …`，且两个不同行上同 `op` 同 `cycle` 的夹具两格可区分 —— 臂取 W1 与 W2 两行上 `fix 1·a1`（`attempt` 同）都以 `round-blocked` 收尾，`blocked:` 行出两格、每格带自己的行标签，整行在这一处的格数为两格（按三格去重会把它们并成一格）；缺行臂 = 一条记录所属的任务组已不在行表上时它的格逐字为 `wave ? · fix 2·a1 round-blocked`、成员集 `{<ids>}` 零出现，且这一格排在同族所有印得出来的 `wave W<n>` 格之后（同族末尾）

#### Acceptance
七个词分成两族且分法只有一处；`died:` 建议来自封闭表、`blocked:` 零建议；树级每格点名所属行，去重键带上行标签、板面格序按行标签的显示序（行内 `(cycle, attempt, op 序)`，两行同坐标出两格）；`crashed` 一词从输出消失；账本文件字节不变；行标签来自登记行而不是记录；行表上已不存在的那一行按 `<wave 词> ?` 印、成员集不出现、位次在同族末尾。

#### DependsOn
4

### Task 6: 引擎 · `stuck:` 段与缺字段的四处

#### Objective
board 新增 `stuck:` 段：读该行的**最后一轮**，按四支各印自己的字节（`blockers <n>` 与至多三条续行 · `held by rulings` · `carriers unreadable` · 段不印），行由报告行选；结论段的两格各有来源；四个缺字段位各印 `?` 或 `—`，不印 0。

#### Files
packages/cdd-engine/src/surface/render/board.ts · packages/cdd-engine/src/surface/words/words.ts · packages/cdd-engine/src/surface/render/__tests__/render.test.ts（`run/index.ts` 不在本任务的写面：本任务只读 `BoardRound.blockers` · `BoardRound.blockerRows` 与 `BoardRound.findings`（三格的形态与填充都在 Task 1 的 `Run.#roundOf` 里落定），结论段的 `current:` 另读 W4 的 Task 3 交的 `BoardValue.current` 一格（`current` 的产者是那个任务；`done` 与 `registration` 已由闭合的 `{2,4}` 波交出，本波只读）—— 本任务不新立一个值、也不判「被读的是哪一行」）

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §4.1 — 取该行的**最后一轮**，四支各一个字节：带阻断级 findings 的 review 轮 → `stuck: <row> · <op> <cycle> · blockers <n>`，下接至多三条续行 `  - <位置段> <摘要段>`；结束词落在 `blocked:` 那一族的轮（`round-blocked` · `contract-violation`，判别键是结束词、不看 op）→ 整行逐字为 `stuck: <row> · <op> <cycle> · held by rulings`，条数不出现；那一轮载体读不到 → `stuck: <row> · <op> <cycle> · carriers unreadable`，不接续行；别的轮 → 段不印，`blockers` 同批回 `0`
- 规格 §4.1 — 续行分两段拼：位置段是 `section`、`line` 有值时紧随 `:<n>`，摘要段是 `summary`；缺位置只印摘要、缺摘要只印位置、两者都缺则续行不出
- 规格 §4.1 — `<row>` 按板与行族取值，三格写全：程序板的 charter 行是 `overall`（它就是行标签，没有相位子行），程序板的相位行是 `<短名>/<子行>`（`P55/plan`），节点板是子行本身（`overall` / `spec` / `plan` / `wave W1` / `branch`）
- 规格 §4.1 — **报告行**是唯一的选择器，只在这里定义一次：有卡住的行时就是那一行，一个卡住的行都没有时回退到 `current:` 那一行；候选集按板取 —— 节点板是显示序上全部带轮次的行 `overall → spec → plan → wave W1… → branch` 里第一个卡住的行，程序板是 `overall` 在首位、其后注册序的相位行（`unregistered` 的行**不进**这个候选集 —— 它四格全 `—`，这是 §4.2 第 3 项写下的决定，不由「它有没有轮次」推），行内再按 `spec → plan → branch` 取第一个卡住的子行
- 规格 §1.2 — 三问按「有没有段」分两类：跑到哪了与下一步恒有段，卡在哪由事实决定；`0` 只对有轮次的行成立（那一条通则只在 §2.5 写一次）
- 规格 §1.1 — 位次按那一条全序读，本处不重述、也不另立第二份次序：`stuck:` 段之前是全序里紧邻它的那一族（表区连同 `missing:` 与 `done` 两条尾行，章程不可读时是说明行），之后是 notes 观察块（节点板独有、`full` 那一档，由 Task 14 交付）与 artifact 观察行，再后才是三行契约面与图例
- 规格 验收「渲染 · 三问」— 结论段位次臂：`--detail brief` 上板头之后的第一个非空行就是结论段，`standard` 与 `full` 上它在表区与 `stuck:` 段之前（§1.1 只写一次）
- 规格 §1.3 — 结论段两格：`current:` 按板取值（程序板是合并行序上第一个未 Done 的行的短名、与表上同一行首格同字，没有这一行时 `—` —— 行集只含已登记相位行与 `planned` 行，`unregistered` 行不参与这一格；节点板是被读文档那一行的行标签），`blockers:` 逐字复用 §2.5 的读数并读报告行，报告行不是 `current:` 那一行时读数后附行标签；三支一次写完、**第 ① 支先于第 ③ 支** —— ① 显示序上第一个有卡住那一轮的行就是报告行（`stuck:` 印它）；② 一个卡住的行都没有时报告行是 `current:` 那一行、`stuck:` 段不印；③ `current:` 也不存在时报告行不存在 —— `blockers:` 印 `—`、`stuck:` 段不印；`overall` 行卡住时命中第 ① 支，即使程序板全部相位 Done、`current:` 已经是 `—`
- 规格 §1.1 — 三行契约面在两块板上都印、三档全印；程序板的 `next:` 是 `done`、`reason:` 是 `(none)`
- 规格 §4.2 第 1 项 / 第 2 项 — 载体不可读印 `?` 不印 0；章程不可读 / 登记表解析不出时**没有相位行可读**（登记表那一侧与文档那一侧都不产生行，相位表零行），所以同屏没有状态列、也没有一行带状态格（「状态列全印 `?`」是反例），`stuck:` 位次上印一行说明、`current:` 与 `blockers:` 同印 `—`、尾行印 `done —`、`unregistered` 零出现；登记行缺失时首格印那份文档自己的 `rel`（不是 `?`）、状态两枚都不印
- 规格 §2.5 — `blockers` 的五个字节互斥，`?` 只从取到的那一轮来
- 规格 验收「渲染 · 三问」— `standard` 及以上三问各有一段，`brief` 是显式降级（含三行契约面）；图例是规格 §1.1 全序的末项 —— `standard` 与 `full` 上 `progress:` 那一行是板尾最后一个非空行，`brief` 上该行零出现
- 规格 验收「渲染 · stuck」— 四支各有臂、清除与读不到各一臂、两布局各取哪一行各有一臂
- 规格 验收「渲染 · 缺字段印 ?」— 可读 / 不可读两臂

**树上符号（不进入 `U`）**

- `run/index.ts#Run.#roundOf` · `CarrierContent` —— `findings` 的 severity 来源；四态判别由 Task 1 填出，本任务只读
- `run/index.ts#BoardRound.blockers` · `BoardRound.blockerRows` · `surface/render/board.ts#BoardView.#lastRoundOf` —— 本任务只读不产（`stuck:` 的条数与 `blockers` 同源、摘要三行是 `blockerRows` 的投影，两者都由 Task 1 的 `Run.#roundOf` 填出，不另立第二份推导）
- `surface/render/board.ts#BoardView.render` 的段顺序 —— 三问各段的位置
- `surface/render/board.ts#BoardValue.current` · `run/index.ts#BoardPhase.done` · `surface/render/board.ts#BoardValue.registration` —— **只读不产**：`current` 由 W4 的 Task 3 在 `boardOf` 上追加并在 `BoardValue` 上声明，`done` 与 `registration` 已由闭合的 `{2,4}` 波交出（`done` 由 `run/index.ts#Run.phaseOf` 转发，`registration` 已在 `BoardValue` 上声明并由 `boardOf` 交出），本波只读、不在这里产第二个值；节点板是 `scene.type` 那一行的行词、程序板是合并行序上第一个未 Done 的行的短名（与表上同一行首格同字），节点板的行词本任务过一次 `surface/render/board.ts#BoardView.#labelOf` 印成 `spec` / `plan` / `overall`，渲染不再判「被读文档是哪一行」
- `surface/render/board.ts#BoardView.#firstStuckSubRow` —— 只读不产：由 Task 3 在 W4 落成，「该行第一个卡住的子行」的判据只住那一处，它交的是判别式（卡住的一支带子行与那一轮、没有卡住子行的一支带 `holdsRound`），`stuck:` 选行与相位行的 `blockers` 格同读它

#### Produces
`stuck:` 段回答「卡在哪」：四支各印自己的字节 —— review 轮印 `blockers <n>` 与至多三条续行（续行读 `BoardRound.blockerRows`，本任务只决定印哪几条与缺哪一段）、结束词落在 `blocked:` 那一族的轮（`round-blocked` · `contract-violation`，不看 op）印 `held by rulings`、载体读不到印 `carriers unreadable`、别的轮不印段；这些字节都由 words 层持有（与 `?` / `—` / `findings` 同处），渲染器不自持这些句子；行由报告行选，`blockers` 与 `stuck:` 读同一轮、只有一个数值；`<row>` 的字节按板与行族取三格之一 —— 程序板的 charter 行 `overall`、程序板的相位行 `<短名>/<子行>`、节点板子行本身 —— 三格由同一个读处给出（`overall` 这个词住 words 层，渲染器不自持第二张映射）。

结论段回答「跑到哪了」的那半屏，两格各有来源：`current:` 读 W4 的 Task 3 交的 `BoardValue.current` 一格 —— 程序板是合并行序上第一个未 Done 的行的短名（行集只含已登记相位行与 `planned` 行，`unregistered` 行不参与这一格；没有这一行时 `null` 印 `—`），节点板是 `scene.type` 那一行的行词、本任务过一次 `#labelOf` 印成行标签（`spec` / `plan` / `overall`），两板都不在本任务里判「被读文档是哪一行」；`blockers:` 逐字复用 §2.5 的 `blockers` 读数并读报告行，报告行不是 `current:` 那一行时读数后附行标签（`blockers: 2 (overall)`）；报告行一个轮次都没有时印 `—`、载体读不到印 `?`、有轮次零条印 `0`；报告行按 §4.1 那条判定链取，三支的次序不动 —— ① 第一个有卡住那一轮的行就是报告行（全部相位 Done、`current` 为 `null` 时也是它，`stuck:` 照印那一行）；② 一个卡住的行都没有 ⇒ 回退到 `current:` 那一行、`stuck:` 段不印；③ `current:` 也不存在 ⇒ 报告行不存在，`blockers:` 印 `—` 且 `stuck:` 段不印 —— `—` 覆盖「没有行可读」与「那一行零轮次」两支，`0` 只属有轮次而零条阻断的那一支。

四个缺字段位各有确定读数（`?` / `—` / 不印）；章程不可读时相位表零行、同屏没有一条状态列可印、`current:` 与 `blockers:` 同印 `—`，`stuck:` 位次上另有一行说明（句子住 words 层）、尾行同批印 `done —`、`unregistered` 零出现；三行契约面在两块板上都印、三档全印，程序板的 `reason:` 印 `(none)`。

#### Steps
- 接上已存在的选轮读处：`stuck:` 与 `blockers` 都读 Task 4 的 `#lastRoundOf(row)`（比较键 `(cycle, attempt, op)`，同键按声明序 `implement → review → fix` 取最后），拿的是该行的**最后一轮**，摘要三行只读 `BoardRound.blockerRows`（本任务不新立一个值，也不在事实层再产一份）— checkable: 夹具给出该轮的 `(cycle, attempt, op)` 与条数；一个轮次都没有的行该处交出空；条数与 `BoardRound.blockers`、摘要与 `BoardRound.blockerRows` 各自同一处读，且全篇 `blockers` 与 `stuck:` 只经 `#lastRoundOf` 一处选轮（`#lastCycleOf` 只服务轮次段）、子行的选择只经 `#firstStuckSubRow` 一处；同一夹具里相位行的 `blockers` 与 `stuck:` 段取到同一条 `(cycle, attempt, op)`，互斥臂 = `spec` 子行最后一轮载体读不到而 `plan` 子行带两条阻断级 findings → 两处同印 `?` 且 `2` 零出现（同一判据，两个面）
- 四个字节各一支：review 轮印 `blockers <n>` 与至多三条续行；结束词落在 `blocked:` 那一族的轮（`round-blocked` · `contract-violation`）印 `held by rulings` —— 这里的判别键是**结束词**、不看 op，`implement` 与 `fix` 都可能是它的载体，以 `contract-violation` 结束的 `review` 轮同样取这一支；那一轮载体读不到印 `carriers unreadable` 且不接续行；别的轮（结束词不落在那一族的轮）不印段 — checkable: 四支各一夹具；清除臂（一条 `round-blocked` 的 fix 轮之后又有一次通过的 review 轮）让 `stuck:` 零出现且 `blockers` 回 `0`；读不到臂让段印 `carriers unreadable` 而 `blockers` 印 `?`；`contract-violation` 整行臂（一条 `implement` 轮被完成判据拒收、或一轮 `review` 的 judge 载体没写回）逐字为 `stuck: <row> · <op> <cycle> · held by rulings` 且 `blockers` 格同值；`round-blocked` 的一条 `review` 轮臂同支
- 续行的三支字节：缺位置只印摘要、缺摘要只印位置、两者都缺则续行不出；位置段是 `section`（`line` 有值时紧随 `:<n>`），摘要段是 `summary` — checkable: 三支各一夹具，且阻断级条目超过三条时只印三条（顺序与载体一致）
- 报告行按板取候选集：节点板在显示序上 `overall → spec → plan → wave W1… → branch` 取第一个卡住的行（`wave` 行与 `overall` 行都在候选集里），程序板先取 `overall`、再按注册序取第一个卡住的相位行（`unregistered` 的行不在候选集里）、行内取 `#firstStuckSubRow(row)` 交出的那一个子行；一行都没有时回退到 `current:` 那一行并让段不印 — checkable: 逐条臂 —— 节点板只有 `wave W3` 卡住时印 `stuck: wave W3 · …` 且该 wave 行的 `blockers` 格同值；程序板 P54 健康、P55/plan 卡住时印 `stuck: P55/plan · …`（不落回 `current:`）；`overall` 卡住而被读文档健康时两板各一条臂 —— 程序板印 `stuck: overall · review <n> · blockers 2`、`overall` 行自己的 `blockers` 格同印 `2`、结论段为 `blockers: 2 (overall)`、而 `current:` 仍是合并行序上第一个未 Done 的那一行（`P<n>`），节点板同形（`overall` 行卡住、被读文档健康）；行标签的三格各有一条臂 —— 程序板的 charter 行（`overall` 卡住那一条：`stuck: overall · review <n> · blockers 2`）、程序板的相位行（`stuck: P55/plan · …`）、节点板的子行（`stuck: plan · …`）；`unregistered` 那一臂 = 一份无登记行、而其 `plan` 子行末轮 review 交回 2 条阻断级 findings 的相位文档 → 该行 `blockers` 格仍 `—`、`stuck:` 零出现、结论段 `blockers:` 读回退的 `current:` 那一行（`2` 在这个板上零出现）
- 段的位次按 §1.1 的全序读（本处不重述那个序）：`stuck:` 在表区（含两条尾行）与章程不可读说明之后，notes 观察块（`full` 的节点板，Task 14 交付）与 artifact 观察行在它之后，三行契约面在两者之后 — checkable: 表 + 一条卡点 + 一条异常 observation 的同屏夹具断言 `stuck:` 之前是表尾行、之后是 artifact 行、`next:` 在两者之后；`brief` 上该段零出现
- 结论段是**一行**、两格以 ` · ` 连接：`current: <短名 | 行标签 | —> · blockers: <读数[(行标签)]>`（拼法照规格 §1.3 那一行，不拆成两行、不另加第三格），`current:` 读 W4 的 Task 3 交的 `current` 一格（节点板的行词过 `#labelOf`、程序板是合并行序上第一个未 Done 的行的短名 —— `unregistered` 行不参与这一格，本步不自行判一行）、`blockers:` 逐字复用 `blockers` 读数并读报告行，报告行不是 `current:` 时读数后附行标签；报告行按 §4.1 的三支链取，第 ① 支先于第 ③ 支：有卡住的行时报告行是它（全部相位 Done、`current` 为 `null` 时仍是它 —— `blockers:` 印那一行的条数并附 `(overall)`、`stuck:` 段照印），一个卡住的行都没有时回退 `current:`，`current` 也为 `null` 时才是第三支（`blockers:` 印 `—` 且 `stuck:` 段不印）—— `0` 只在「有轮次、零条阻断」时出现；本步改的是 `surface/render/board.ts#BoardView.render` 与 `#renderProgram` 的**段序**（把结论段插进这两个方法已有的段列、就 §1.1 那一位），不是新起一段 — checkable: 两板各一条 `brief` 臂（程序板 `current: P<n>`、节点板 `current: spec`）；同一 slug 上的两条臂 —— `--spec <相位 spec>` 与 `--plan <同一相位的 plan>` 的 `current:` 逐字为 `spec` 与 `plan`（同一份 `BoardValue` 上两个不同的行词：`current:` 读 §2.3 的行序算出来，渲染不从 `rows` 猜）；一条报告行不是 `current:` 那一行的臂得到 `blockers: 2 (overall)`；两格同处一行（逐字 `current: … · blockers: …` 一条，两格之间是 ` · `，`blockers:` 不另起行、也不多出第三格）；零轮次的报告行印 `—`、读到而零条印 `0`、读不到印 `?`、三支各一条臂 —— 全部相位 Done 而 `overall` 卡住时 `current: —` 与 `blockers: 2 (overall)` 同屏、`stuck: overall · review <n> · blockers 2` 在场（第 ① 支压过第 ③ 支），全部相位 Done 而 `overall` 健康时逐字为 `current: — · blockers: —` 且 `stuck:` 零出现（第 ③ 支），`blockers: —` 在前一臂上零出现、`blockers: 0` 两臂都零出现；`unregistered` 对照臂 = 全部相位 Done 之后再放一份 `unregistered` 文档 → 逐字 `current: — · blockers: —`，那份文档的 `rel` 在 `current:` 那一行零出现（它只出现在相位表里）；位次臂 —— `--detail brief` 上板头之后的第一个非空行逐字以 `current:` 开头（两板各一条），`--detail standard` 上结论段在表区之前、节点板上在事实块之后（同屏夹具断言：它前一行是事实块末行、后一行是表头或表首行）；图例位次臂 —— `standard` 与 `full` 上板尾最后一个非空行以 `progress` 起头（两板各一条），`--detail brief` 上这一行零出现
- 章程不可读 / 登记表解析不出时，程序板没有相位行可读：相位表零行、同屏没有任何状态列（一格不印，不印一列 `?`），只有说明行一行（位次在表区之后、artifact 之前），`current:` 与 `blockers:` 同印 `—`、尾行印 `done —`、`unregistered` 零出现；三行契约面仍在、三档都印 — checkable: 一张表头缺 `phase` 列的章程在 `stuck:` 位次上得到该说明行、`done —` 出现而 `done 0` 零出现、相位行零行、`?` 不构成一条状态列、`current: —` 与 `blockers: —` 各一处、`unregistered` 零出现
- 补齐程序板的三行契约面：在程序板 `next:` 那一处印 `in-flight:` · `next:` · `reason:` 三行（次序如此，`next:` 仍是 `done`、`reason:` 印 `(none)`），并把它并进 `brief` 的行集 — checkable: 两板 × `brief` 各断言 `in-flight:` 与 `reason:` 各一行；程序板 `standard` 断言 `reason:` 的字节是 `(none)`；`brief` 的行集按 §1.3 行族表逐族判一次 —— 程序板是 板头 · 结论段 · `done` 尾行 · 三行契约面（章程不可读时说明行在场），节点板是 板头 · 结论段 · 三行契约面，两板上 表头 · 相位表 · 事实块 · 图例 · `stuck:` 段 · artifact 观察行 · `missing:` 各零出现

#### Acceptance
「卡在哪」有段可读，四支各有自己的字节（`blockers <n>` · `held by rulings` · `carriers unreadable` · 不印），行由报告行选，「held」这一支的判别键是结束词而不是 op（`round-blocked` · `contract-violation`）；三问按 §1.2 分两类 —— 「跑到哪了」与「下一步是什么」恒有段，第三段由事实决定；两个布局各自的候选集与行内次序有定义且各有臂（程序板的候选集不含 `unregistered` 的行 —— 有轮次的 `unregistered` 行 `blockers` 格仍 `—`、`stuck:` 零出现、结论段读回退行；行内的子行由 `#firstStuckSubRow` 交出、与相位行的 `blockers` 格同读一处；`<row>` 的取值域三格各有臂 —— 程序板的 charter 行 `overall`、程序板的相位行 `<短名>/<子行>`、节点板子行本身；含 `overall` 卡住而被读文档健康的一条：`stuck: overall · review <n> · blockers 2`、`overall` 行的 `blockers` 格同值、结论段附行标签）；续行三支字节各有臂，超过三条时只印三条；`blockers` 与 `stuck:` 同读一轮、只有一个数值，`?` 只从取到的那一轮来；结论段是**一行**、两格各有来源（`current:` 读 W4 的 Task 3 交的 `current` 一格 —— 节点板的行词过 `#labelOf`、程序板是合并行序上第一个未 Done 的行的短名，`blockers:` 读报告行并在不是 `current:` 时附行标签，两格以 ` · ` 连接、不拆行），`brief` 与 `standard` 两档都印，位次按 §1.1（`brief` 上是板头之后的第一个非空行，`standard` 与 `full` 上在表区与 `stuck:` 之前、节点板上在事实块之后），`brief` 只含板头 · 结论段 · 三行契约面 ·（程序板）`done` 尾行 · 章程不可读说明（仅章程不可读时印，三档都印，`missing:` 不在这一档）；`stuck:` 的位次按 §1.1 的全序排在表区与说明行之后，紧随其后是 notes 观察块与 artifact 观察行、再后才是契约面（本处不重述那个序），`brief` 上零出现；四个缺字段位印 `?` 或 `—`，没有一处把「读不到」印成 0（报告行按 §4.1 的三支链取、第 ① 支先于第 ③ 支：全部相位 Done 而 `overall` 卡住时报告行仍是 `overall`、`blockers:` 印 `2 (overall)`；只有 `current:` 也不存在那一支才印 `—`、`stuck:` 段不印）；`overall` 卡住的那条路径一处不漏 —— `stuck: overall · …`、`overall` 行的 `blockers` 格与结论段 `blockers: 2 (overall)` 同值，`current:` 仍是合并行序上第一个未 Done 的那一行，全部相位 Done 时 `current:` 为 `—` 而报告行仍是 `overall`；程序板的三行契约面补齐、`reason:` 印 `(none)`；章程不可读时 `stuck:` 位次有一行说明且尾行印 `done —`（相位表零行、没有状态列可印），不退回 spec 的 `status:`。

#### DependsOn
3

### Task 7: 重锚既有断言与消费面

#### Objective
被形状改动撞到的既有断言收尾：第 1–6 波各自重锚了撞到自己的那几条，这里只把仍红的断言按新形状收尾（不删测那件事），两份 cdd-engine README 的 board usage 行与 `--detail` 同批落地，`presentation-surface` 的两处正则随行更新，两个包各一份 minor changeset 同批进仓。`render.test.ts` 不在本任务的写面：那一份文件在本波归 Task 14（notes 臂的字节与它的重锚都住那里），一份测试文件一波只有一个写者。

#### Files
packages/cdd-engine/src/surface/words/__tests__/words.test.ts · packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts · packages/cdd-engine/src/surface/commands/declare.ts（`ARGV_CHANNEL` 里 `detail.help` 的 `brief` 括注）· packages/kairos/tests/presentation-surface.test.ts · packages/cdd-engine/README.md · packages/cdd-engine/README.zh-CN.md · .changeset/p54-board-reads.md

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 验收「文档 · 消费面同步」— 两份 cdd-engine README 的 board usage 行与 `presentation-surface` 两处同步，`--detail` 在三处（declare · README · 测试断言）同批；`--notes` / `--artifacts` 的退役只落在声明面与测试断言面（仓库里没有任何一处 README 文档过这两个旗标）
- 规格 验收「文档 · 消费面同步」③ —— branch 行的 `state` 格 `<marker> <word>` 已由 `surface/words/words.ts#BoardWords.states` 派生（既有臂是 `render.test.ts` 的 `prints a document row's six cells, with the version alone in the third and no state`），`○ open` 那一格是词表派生的结果：本相位**无需再改**这一处，重锚而不删断言的规矩照旧适用，另起一条逐字断言就是同一行为的两条断言
- 规格 §1.3 — artifact 面 `standard` 只印异常块、`full` 印全部观察行（那四条观察行臂已按新三档在位，规格验收 `文档 · 消费面同步` ③ 逐条点名；本任务只读它们、不重锚 —— 它们住 `render.test.ts`，那一份在本波归 Task 14）
- 规格 验收「文档 · 消费面同步」④ · `--detail` 的帮助字 —— `declare.ts#ARGV_CHANNEL` 的 `detail.help` 里 `brief` 的括注所点名的族名与 §1.3 行族表在 `brief` 一列标「印」的族逐个对上（标「不印」的族一个不出现）；同一份字面在 `surface/render/board.ts#BoardDisplay` 的 `detail` docstring 也有第二处 —— 今天它把 `brief` 写成只保板头与契约行（结论段 · 程序板 `done` 尾行 · 章程不可读说明三族缺席），两处同批改口（那一处的字节由同波的 Task 14 写，本任务只按同一判据读它），臂扫两处
- 规格 验收「渲染 · 深度轴」— `--detail brief` 不含相位表
- 规格 Constraints — 既有断言按新形状重锚，不删除

**树上符号（不进入 `U`）**

- `surface/commands/__tests__/commands.test.ts` 的 board display 断言与 `ARGV_CHANNEL` 闭包读处
- `packages/kairos/tests/presentation-surface.test.ts` 的 `board` usage 正则
- `packages/cdd-engine/README.md` / `README.zh-CN.md` 的命令表 `board` 行
- `.changeset/README.md` 与 `scripts/__tests__/changeset-levels.test.ts` —— 声明面与它的级别判据（D74：级别随方法论契约，`major` 被机械禁掉），本相位的声明走 minor

#### Produces
两份引擎测试（`words.test.ts` · `commands.test.ts`）在新形状上全绿且没有一处是为了「让它绿」而删掉断言；两份 cdd-engine README 的 board 行与 `--detail` 一致；`presentation-surface` 的正则与 README 同批；`.changeset/` 里两条 minor 声明覆盖本次的消费面字节变更 —— `@oscaner-skills/cdd-engine` 一条、`@oscaner-skills/kairos` 一条：T10 与 T12 改的 `packages/kairos/skills/**` 在该包 `files` 的发布面内（`skills/` 是发布面的一格），两包因此配对升级 —— 技能侧的判据与校准不成对时，消费者会收到互相矛盾的两半，发布说明写明这一点。

#### Steps
- 逐个把仍红的断言改成新形状下同一件事的断言（撞到第 1–6 波的那几条已由它自己的任务重锚；`render.test.ts` 不在这份清单里 —— 那一份的 notes 臂与它的重锚归本波的 Task 14；那四条 `--notes` / `--artifacts` 观察行臂已由 Task 1 的交付落在位上（规格验收 `文档 · 消费面同步` ③ 点名），本任务只读、不重锚 —— 它们住 `render.test.ts`，那一份的写者在本波是 Task 14） — checkable: `pnpm -C packages/cdd-engine exec vitest run` 全绿；本任务重锚的是 `commands.test.ts` 里 display 那四条（`words.test.ts` 的列名逐名断言的首格改名已由 W4 的 Task 3 在同一波重锚、本任务不再改第二遍；那一份里若仍有别的红，按同一件事重锚），`git diff` 里没有整条 `it(` 被删
- 两份 cdd-engine README 的 board 行各补 `--detail <brief|standard|full>`；两个退役旗标在任何 README 里都没有文档，退役只落在声明面与测试断言面 — checkable: 两份文件的 board 行 **usage 格**逐字相等（`cdd board --plan <path> / --spec <path>` 那一格；描述格一中一英，整行从不逐字相等），`--detail <brief|standard|full>` 两份各出现一次，`--notes` / `--artifacts` 在仓库 README 里仍是零命中
- `declare.ts#ARGV_CHANNEL` 的 `detail.help` 里 `brief` 的括注按 §1.3 的行族表重写（本任务写的是帮助字这一处；`brief` 族集的第二处 —— `surface/render/board.ts#BoardDisplay` 的 `detail` docstring —— 由同波的 Task 14 写（它在 W6 里也动 `board.ts`，一份文件一波一个写者），两处取同一份字面）：点名的族是板头 · 结论段 · 契约行 ·（程序板）`done` 尾行 ·（程序板）章程不可读说明，标「不印」的族（表头 · 相位表 · 事实块 · notes 观察块 · `stuck:` 段 · artifact 观察行 · `missing:` · 图例）一个都不点 — checkable: `cdd board --help` 的 `--detail` 那一行里 `brief` 括注的族名与 §1.3 行族表在 `brief` 一列标「印」的族同集（缺一族红、多一族红），不是「结论段那一族在」；第二条臂扫第二处 —— `surface/render/board.ts#BoardDisplay` 的 `detail` docstring 的字节按同一个同集判据判（那一处的字节由 Task 14 在同一波写，本任务只读它、按同一判据判；任一处漂移即红、任一处漏一族即红）
- `presentation-surface.test.ts` 的 `BOARD_USAGE_PINS` 随行重锚：两条正则在 usage 格上按同一份新字节写（`cdd board --plan <path> / --spec <path> --detail <brief|standard|full>`），只锚 usage 格、不锚整行 — checkable: `pnpm -C packages/kairos exec vitest run tests/presentation-surface.test.ts` 绿，同一条正则在两份 README 上各命中 usage 格一次
- 写 `.changeset/p54-board-reads.md`：正文枚举本次消费面变更（`--detail` 一个轴三档 · `--notes` / `--artifacts` 退役 · 六格列与 `died:` / `blocked:` 分家 · `?` / `—` 的缺位读数），不写条数；同一份声明覆盖两个包 —— `@oscaner-skills/cdd-engine` 与 `@oscaner-skills/kairos` 各一条 minor（后者的字节随 W8 的 Task 10 / Task 12 落 `packages/kairos/skills/**` 时补齐，发布说明写明两包配对升级）— checkable: `pnpm exec changeset status` 列出 `@oscaner-skills/cdd-engine` 与 `@oscaner-skills/kairos` 两项、两项级别都不是 `major`

#### Acceptance
引擎测试在新形状上全绿且无断言删除；两份 cdd-engine README 的 board usage 格与 `presentation-surface` 的 `BOARD_USAGE_PINS` 同字节（描述格不参与判据）、与声明面一致；`--detail` 在声明面 · README · 测试断言三处同名同值，`brief` 的族集两处同批改口（本任务写的 `cdd board --help` 括注，与同波 Task 14 写进 `surface/render/board.ts#BoardDisplay` 的 `detail` docstring）且与行族表同集，两条臂扫两处（同一份判据，任一处漂移即红）；`.changeset/` 里覆盖两个包各一条 minor 声明，`changeset status` 列出 `@oscaner-skills/cdd-engine` 与 `@oscaner-skills/kairos` 两项且没有 `major`。

#### DependsOn
6

### Task 8: 夹具对

#### Objective
给 #593 的五条各造一对夹具（违反臂 + 邻臂），并给本相位新增的读数各造一条臂 —— 差集那一族（规格验收 ①–⑭ 与多命中臂）里属于渲染面的成员在本文件里各得一条臂，事实层的成员（⑥ ⑧ ⑫）与 `done` 的两支（⑨ ⑩）住在它们的产者那一波；全部落在引擎自有夹具里，不度量本仓文档（D101）。

#### Files
packages/cdd-engine/src/surface/render/__tests__/board-facts.test.ts

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 验收「测试 · fixture 对」— #593 的五条各有违反臂与邻臂（第 6 条「未提交的工作树版本标记」不在本相位范围）；本仓的树不能当断言面
- 规格 §3.1 — 两族各一条臂
- 规格 §4.2 — 四个缺字段位各一条臂，另加五个「读不到」信号各一条臂（第五个是摘要不符：格印 `?`、板照印、整条命令退 `0`）
- 规格 验收「事实 · 两集合差」— 三支缺在读数各一条臂（`planned` / `unregistered` / `missing:`），另加索引先决条件、`[Pending]` 与 hotfix 不进差集、`missing:` 先于 `done` 的臂，以及 ⑭（唯一命中却指向另一份）与多命中两条（与 ⑤ 的零命中臂成对）

**树上符号（不进入 `U`）**

- `surface/render/board.ts#BoardView` —— 夹具的注入面
- `surface/render/board.ts#BoardValue` —— 夹具的构造类型
- `run/index.ts#BoardRow` · `#BoardFacts` —— 夹具的构造类型

#### Produces
一份新测试文件：五对 `#593` 夹具（crashed 两族拆开 · 两处成员集 · `✓` 双义 · 数字不可解 · 重试拆条）+ 两族建议臂 + 四个缺字段臂 + 五个「读不到」信号的臂（含摘要不符那一臂与它干净可读的邻臂）+ 差集那一族的臂（三支缺在读数各一条，另加索引不完整、`[Pending]` 与 hotfix 不进差集、`missing:` 先于 `done`、两格皆 Done 而文件缺席的破例（`✔/✔`）与一格 Done 一格 `[Pending]` 的破例（`✔/○`），再加 ⑭（唯一命中却指向另一份）与多命中两条 —— 与 ⑤ 的零命中臂成对；其余成员的臂住它们的产者那一波：⑥ · ⑧ · ⑫ 在 Task 2，⑨ 与 ⑩ 在 Task 3，本文件不为它们另立臂）；每条臂的 violated 与 neighbour 两态都在同一文件里。#593 的第 6 条（未提交的工作树版本标记）不在本相位范围 —— 三问里没有一问需要它，且它要引入一次 git 读；该条在 issue 收口时留档，不由本相位交付。

#### Steps
- 造五对 `#593` 夹具，每对的 violated 态断言当时那个缺陷的字节、neighbour 态断言修好后的字节 — checkable: 文件里五组 `describe` 各含两个 `it`，且改回旧渲染时每组的 violated 断言会红（在答复里给出至少一组的实测）
- 造两族建议臂、四个缺字段臂与五个「读不到」信号的臂 — checkable: 五词建议各一条、`round-blocked` 零建议一条、`?` 与 `—` 各一条、`stuck:` 缺字段一条；摘要不匹配那一形（第五个「读不到」信号，它的记录由 Task 2 的读级臂造）在版面这一侧断言板照印、取到那一轮的那一格印 `?`、整条命令退 `0`（读级与退 0 那一半由 Task 2 判，本文件判版面字节），邻臂 = 一份可读、`findings` 为空、无 notes 的 review 载体 → 那一格 `0`
- 造差集那一族的臂：`planned`（两格 `[Pending]` 的登记行 + 树上无文档 → 一行 `planned`、`missing:` 零行）、`unregistered`（文档在树上而登记表无对应行）、`missing:`（`✔ Done（<file> · <date>）` 而文件缺席）各一条，再加索引不完整（三支全零）、`[Pending]` 与 hotfix 不进差集、`missing:` 在 `done` 之前三条；再加 ⑭（一格点了 `b.md` 而它唯一命中另一份文档 → 那一项判缺席、`missing:` 照出、`a.md` 那一项健康）与多命中（同一个裸名命中两份、本行那份在其中 → 仍判缺席）两条；再加一条两格皆 `✔ Done（<file> · <date>）`、而两个文件都缺席的登记行 → 一行相位行、状态格 `✔/✔`、`missing:` 在 `done` 之前且 `done N` 把它计入（⑬：与 `missing:` 那条臂同一形状，只在两格都 Done 这一点上不同）；再加一条 `Design spec` 格写 `✔ Done（<file> · <date>）`、`Implementation plan` 格写 `[Pending]`、两个文件都不在树上的登记行 → 相位行在场、状态格 `✔/○`、`missing:` 在 `done` 之前（⑦：破例行的状态格读该行 `missing` 值自带的两列读数，不按 `missing` 反推） — checkable: 每条臂一条断言，相邻臂（同一行改状态、或同一裸名改索引完整性）让读数从一支翻到另一支
- 全文件不读 `docs/kairos/**` 的路径 — checkable: 文件里对 `docs/` 的引用计数为 0

#### Acceptance
新文件在 `pnpm -C packages/cdd-engine exec vitest run` 下全绿；五组夹具各有两态；本文件拥有的成员各一条臂：① `planned` · ② `unregistered` · ⑤ `missing:` 零命中 · ⑭ 唯一命中却指向另一份 · 多命中 · ⑦ `✔/○` 破例 · ⑬ `✔/✔` 破例 · ⑪ 索引不完整的三支全零 · ③ ④（`[Pending]` 与 hotfix 不进差集）· `missing:` 先于 `done` 的次序；其余成员的持有者是 Task 2（⑥ · ⑧ · ⑫）与 Task 3（⑨ · ⑩），本文件不重写那几条；文件对 `docs/` 零引用（D101）。

#### DependsOn
6

### Task 9: 引擎 · 冻结的任务块（差记在记录里，摘要一字不动）

#### Objective
一个 `### Task` 块在它的任务集**首次闭合**之后，既有字节不得被删改 —— 由引擎按结构判（任务块的行区间 × 波的历史读数），无偏离旗标。这道门有两个面，各站在能看到自己那一件事的位置：派发前那一面只**声明**（哪几个块冻结、这一轮的可改面因此收窄、`checked:` 点名块号），判**本轮自己那些字节**的那一面在轮的产出校验处（轮次写完之后、记账之前，`touchedDoc` 量的正是这一段），拒付走既有的轮次失败面。差记在**相位记录**里（`records/` 不在文档世界），因此计划的摘要一字不动、不需要任何投影 —— 摘要入口因此不在这道门的写面上。

#### Files
既有：packages/cdd-engine/src/docs/grammar/task-blocks.ts · packages/cdd-engine/src/docs/index.ts（`FrozenFace` 的桶导出 —— 冻结面的类型入口与 `task-blocks.ts` 同源，是这一刀的一部分；`FrozenSection` 已在早前那一刀随面改成整块的连续原字节而退役、全仓零命中）· packages/cdd-engine/src/env/vcs/git.ts · packages/cdd-engine/src/run/advance/reads.ts · packages/cdd-engine/src/run/advance/lifecycle.ts
因声明面而必须动：packages/cdd-engine/src/run/gate/preflight.ts · packages/cdd-engine/src/run/dispatch/values.ts · packages/cdd-engine/src/run/dispatch/frame-assembly.ts · packages/cdd-engine/src/surface/render/templates.ts · packages/cdd-engine/src/surface/render/route.ts · packages/cdd-engine/src/surface/words/words.ts · packages/cdd-engine/src/surface/index.ts（`CDD_BLOCKED_GATES` 的派生式 —— 随包名单那一族就在这一处派生，不动它则名单与那一集不等）
既有测试（本任务**不新建**测试文件 —— 两个模块的既有断言各住自己那一份）：packages/cdd-engine/src/docs/grammar/__tests__/grammar.test.ts · packages/cdd-engine/src/env/vcs/__tests__/git.test.ts · packages/cdd-engine/src/run/advance/__tests__/reads.test.ts · packages/cdd-engine/src/run/advance/__tests__/advance.test.ts · packages/cdd-engine/src/run/gate/__tests__/gate.test.ts · packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts · packages/cdd-engine/src/surface/words/__tests__/words.test.ts · packages/cdd-engine/src/surface/render/__tests__/render.test.ts · packages/cdd-engine/src/surface/__tests__/blocked-gates.test.ts（`CDD_BLOCKED_GATES` 的等式臂住这一份：它的期望集在同一处从 `PRE_FLIGHT_GATE_NAMES` 减排除行重算，本任务的第三族排除也写在那里）
消费者可见的那份名单**不在本任务的写面**：`plan-freeze` 落 `packages/cdd-engine/src/surface/index.ts` 的 `DECLARE_ONLY_ROWS`（只声明、不拒付），而 `CDD_BLOCKED_GATES` 是 `PRE_FLIGHT_GATE_NAMES` 减去 own-face 行与这一族的派生集，因此 `plan-freeze` 一进 `STRUCTURE_ROWS`，这个集合仍与今天同集 —— 随包那份逐行名单（`packages/kairos/skills/cdd-dev/SKILL.md` 的 `CDD_BLOCKED_GATES` 锚句）与它的集合相等臂（`packages/kairos/tests/skill-surface-consistency.test.ts` 的 ⑲）都一字不动，两份文件因此都不在 `Files` 的写面上。把一枚新门行加进那份名单的是 Task 13 的 `route`：它不进 `DECLARE_ONLY_ROWS`，进 `STRUCTURE_ROWS` 即进派生集，那两条路径与那一步住 Task 13 的 `Files` 与它的步骤 4。

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §5.1 — 冻结面是**从块标题行到块末的一次连续取字节**（`docs/grammar/task-blocks.ts#TaskBlocks.frozenFaceOf` 的实现面：不按保留节过滤、也不另列第二份名单）—— 这一句与计划这一侧同字（规格 v0.64 已按交付回填）；`TaskBlockGrammar.RESERVED` 与冻结面不相干，它唯一的读者是解析期的重复键断言 `#assertReservedUnique`；冻结是结构判，无偏离旗标；冻结住进能力声明，声明的域是**块**
- 规格 §5.1 — 未派发的任务块仍可被后来的知识修正
- 规格 §5.1 — `checked:` 那一行的身份与字节：`plan-freeze: {<块号, …>}`，与 `capability:` 句同一组块号
- 规格 §5.2 — 冻结块不接受任何编辑（含追加）；差记在相位记录里一行，`records/` 不在文档世界 ⇒ 不移动任何摘要；第三种处置是声明的改写 —— 用户裁定重划已闭合任务时，**编排者自己**直接改那个块的保留节（一次独立提交），它**不经轮次**，冻结门只判轮次写过的字节，因此看不到也不需要看到裁定
- 规格 §5.3 — 已冻结的块只判自洽（「它冻结那一刻的树」不成立）
- 规格 验收「事实 · 冻结」·「事实 · 差记在记录里」

**树上符号（不进入 `U`）**

- `docs/grammar/task-blocks.ts#TaskBlockGrammar` · `#TaskBlocks` —— `#TaskBlocks.frozenFaceOf` 给出一个块的两件事：行区间（`range`，只报坐标、不参与比较）与**整块原字节**（块标题行到块末，`range.start..range.end` 一次连续取，不按节切片段、也不按 `RESERVED` 过滤）；`TaskBlockGrammar.RESERVED` 只被 `#assertReservedUnique` 那一处重复节断言（同一块里两个同名保留节即抛）读，与冻结面无关
- `env/vcs/git.ts#GitClient` —— 一个修订上的文件字节：本轮之前那一份从这里读
- `run/advance/reads.ts#AdvanceReads#touchedDoc` —— 本轮自己提交区段（`base..HEAD`）的那一个读，两个面的路径口径都走它
- `run/advance/lifecycle.ts` —— 轮的产出校验与记账：本轮的违规落在完成判据上
- `run/gate/preflight.ts#STRUCTURE_ROWS` · `FACE_ROWS` · `CheckedReading` —— 声明面的行名、它挂在哪些派发上、以及它那一行的读数（三者都是**模块级**名字、不带 `#`：`FACE_ROWS` 非导出、`CheckedReading` 导出；本仓的 `#` 只读类的私有成员）
- `surface/index.ts#CDD_BLOCKED_GATES` · `OWN_FACE_ROWS` —— 随包那句名单的派生集（`PRE_FLIGHT_GATE_NAMES` 减排除行；`OWN_FACE_ROWS` 是模块级常量、不带 `#`）；本任务在那一处新增 `DECLARE_ONLY_ROWS` 一族（只声明、不拒付，`plan-freeze` 落在其间），`OWN_FACE_ROWS` 两行一字不动；等式臂住 `packages/cdd-engine/src/surface/__tests__/blocked-gates.test.ts`，随包名单那一侧住 `packages/kairos/tests/skill-surface-consistency.test.ts` 的 ⑲
- `surface/render/templates.ts#CLAUSES` · `run/dispatch/values.ts` · `run/dispatch/frame-assembly.ts` —— `cl:plan-freeze` 那一条 clause、它的块号槽与展开处
- `surface/render/route.ts#RouteRenderer.checkedBlock` · `surface/words/words.ts#Words.checkedWords` —— `checked:` 行的值字面

#### Produces
一条新门 `plan-freeze`，两个面，各站在能看到自己要判的那件事的位置。

- **派发前（声明）**：目标文档上已冻结的块集合被读出（波的历史读数 × 块的行区间，只在一处派生 —— 两个问题、两条读数，谁都不许替换谁：**闭没闭合**读的是 `run/ledger/ledger.ts#WaveLine.planTasks`（`null` = 尚未闭合，非 `null` 即曾闭合），唯一写点是 `#Ledger.closeWave`；**闭掉的是哪几个块**读的是该波行**自己的任务号** `WaveLine#taskIds`，快照的**内容**是「闭合那一刻计划的全部任务号」，只回答前一个问题，绝不当冻结集读 —— 取它的内容则第一波一闭合，计划里所有已存在的块（包括从未派发的）全判冻结，与 §5.1「未派发的仍可被修正」相反。`run/advance/line-phase.ts#LinePhase.waveClosedAt` 是第三条读数（波层今天的当前态），波层一被重算它就会翻回去 —— 三条读数分开、不共用一格），`checked:` 印 `plan-freeze: {<块号>}`（它的读数是历史读数，与这一轮到底改不改得无关），`capability:` 句按同一组块号收窄成 `may.amend = content except blocks {<块号>}`。这一面**不看 diff、也不拒付**：`tree-clean` 先行，派发走到它时树是干净的，本轮的字还不存在。
- **裁定不经轮次，因此不在这一面**：用户裁定重划一个已闭合任务的范围时，改法是 §5.2 的声明改写 —— **编排者自己的编辑**、一次独立提交，不派发、不产生轮。冻结门只判**轮次**写过的字节，所以它看不到也不需要看到裁定：派发一条文档线的轮时 `capability:` 恒按上面那组块号收窄，没有例外。判定面只对**声明里点了名的块**判；点不到任何块时（目标文档没有已冻结块）它不拒付。声明因此只有一处推导：`capability:` 句是唯一输入，两个面都读它，不另立一枚第二信号。
- **轮的产出校验处（判定）**：文档线那一轮的目标文档里，`capability:` 句点名过的每一块，在**轮末那份文档里按任务号重新定位**之后，其**整块原字节**（从块标题行到块末的连续片段 —— 标题下那一段空白与每个节都在这片里）与 `base` 上那一块逐字相同（行号不参与比较 —— 块外的插入会让整块的坐标平移，那不是改动）；删除 · 改写 · **区间内插入**都算改动（按节切片段的面会在标题与第一个 `####` 之间的那一段上判零违规，§5.2 的「含追加」也会漏掉）⇒ 一条 hard 违规，结束词沿用既有的 `contract-violation`（不新增结束词、不新增原因词），消息点名块号，该轮不按成功收场。

摘要侧**不动**：差记在记录里，计划字节不变 ⇒ 没有任何投影、没有 basis 更替，摘要入口不在本任务的写面上。**规格侧的三处**（逐处记，三处均已同字）：

- **判点与词面 —— 已同字，不记差**：规格 §5.1 与验收 `事实 · 冻结` 都已回填到**轮的产出校验处**（派发前只声明、拒付住轮末、结束词沿用既有的 `contract-violation`），`run/gate/preflight.ts#PreFlightReason` 在这一族上只加 `not-your-turn`（`route` 门）、`frozen-block` 整条撤回，`refused:` 在那一轮上零出现 —— 计划这一侧与规格同一句。
- **冻结集的派生 —— 已同字，不记差**（规格 v0.65 已按交付回填）：验收 `事实 · 冻结` 与计划这一侧同一读法 —— 闭没闭合读 `run/ledger/ledger.ts#WaveLine.planTasks`（`null` 即尚未闭合），闭掉的是哪几个块读该波行自己的任务号 `run/ledger/ledger.ts#WaveLine.taskIds`；`run/advance/reads.ts#AdvanceReads.#frozenOf` 按这条读法装配（它的 docstring 写明：the snapshot's CONTENT is the plan's whole task set at closure time, never the blocks the closure covered），快照只回答前一个问题 —— 取它的内容会让第一波一闭合就把计划里所有已存在的块判成冻结，与 §5.1「未派发的仍可被修正」相反。
- **冻结面的宽度 —— 已同字，不记差**（规格 v0.64 已按交付回填）：规格 §5.1 与验收 `事实 · 冻结` 都写**从块标题行到块末的一次连续取字节**（不按保留节过滤），与计划这一侧的面同一件事 —— 块标题行 · 标题下那一段空白 · 每一节连同它的空行 · 块末追加都在面内；§5.2 的「含追加」因此成立，按节切片段的版本会在块标题行与第一个 `####` 之间那一段上判零违规。

规格侧那三处已同字（判点与词面照早前的回填 · 冻结集的派生 = 规格 v0.65 · 冻结面的宽度 = 规格 v0.64），计划这一侧与规格同一句，不两边各说一套。

#### Steps
- 在 `TaskBlocks` 上加一个具名读数：给定任务号，交出该块的行区间与**冻结面**（从块标题行到块末的**连续原字节** —— 不 trim、不丢空行，也**不按节切片段**：切成片段会漏掉标题行与第一个 `####` 之间那一段，那里插一行或删一行就不被判），块号不在树上时交判别式而不是空串 — checkable: 一条夹具给出一个带扩展节的块的行区间与整块原字节（标题行、标题下那个空行与每一节连同它的空行、缩进逐字在场；扩展节**在**面内 —— §5.2 冻结块不接受任何编辑、含追加）；一条邻臂：不存在的块号 → 判别式那一支，调用方不必自己判空
- `env/vcs/git.ts#GitClient.fileAt(rev, target)` 已在树上（第三个参数 `cwd` 带默认值），并已经交出三种答案（`RevisionFile` 的 `text` · `absent` · `unreadable`），不抛 —— 本步只确认它被用于两个修订上的同一路径，签名不改 — checkable: 两条夹具（同一路径在两个修订上各一份字节 · 一个该修订没有的路径）各一条；一条邻臂：不可读的仓库 → 「读不出来」那一支，与「该修订没有这个文件」不混
- `AdvanceReads` 把两个面一次交出：`base` 上的目标文档与轮末的同一文档（同一条 `relativize` 口径，与 `touchedDoc` 同源） — checkable: 一条夹具判两次读的路径逐字相同；一条邻臂：区段读不出来 → 那一支（不是「没改」）
- 记账面加判定：`base` 上已冻结、且本轮的 `capability:` 句点名过的每一块，其**整块原字节**在轮末必须逐字相同 —— 轮末那一侧按**任务号在轮末那份文档里重新定位该块**，比较的是整块原字节（不 trim、不丢空行、不按节切片段），不按 `base` 的行号取坐标（删除 · 改写 · 在区间内插入都算改动）⇒ 一条 hard 违规，结束词沿用 `contract-violation`，消息点名块号，该轮不按成功收场；句子里一个块都没点名时（目标文档没有已冻结块）判定面一个块都不判；两个修订中任意一个读不出来时，判不出就不放行 —— 一条 hard 违规写明 `plan-freeze` 本轮未测量（不折成零违规） — checkable: 五条夹具（删一行 · 改一行 · 区间内插入一行各一条违规臂；块一字未动 · 只改块外字节各一条邻臂）；原字节臂 = 只改 `### Task 1:` 那一行标题、只删 `#### Files` 内的一个空行、只加一层缩进，各判一条 hard（比较面归一或丢掉块标题行的版本在这三臂上会放行）；间隙臂 = 在块标题行与第一个 `####` 之间插一行、删掉标题下那个空行，各判一条 hard（按节切片面的版本在这两臂上判零违规）；追加臂 = 在块末追加一节附录 → 一条 hard（§5.2 的「含追加」；把扩展节留在面外的版本在这一臂上放行）；零声明臂 = 同一份已改写字节而声明不点名任何块 → 逐字放行、零违规（声明是唯一输入）；读不出来臂 = `docRevisionsOf → unreadable` → 一条 hard（不是 `[]`）；移动臂 = 在 `## Constraints` 里插入一行、冻结块内一字不动（该块在轮末文档里的行号整体下移而字节不变）→ 放行、零违规（按 `base` 行号取坐标的版本在这一臂上会读到错位的字节并拒付一个合法轮）；重算臂 = 一个已闭合的波 `{1}` 按其 appending-work 追加一条任务（波层成为 `{1,11}`、账本里没有 `{1,11}` 的波行）→ 块仍判冻结、改写被拒；它的邻臂 = 同一形状而该波从未闭合 → 块仍判未冻结、改写放行（按当前闭合态实现的门会在前一条上翻成未冻结，两条读数因此在这一对上分开）；邻块臂（与重算臂成对）= 一份计划 W1 `{1}`、W2 `{2}`，`### Task 1` 与 `### Task 2` 在 W1 闭合**之前**已同在计划里，W1 末轮 review 通过而 W2 一轮未跑 → 冻结集恰为 `{1}`、对 `### Task 2` 的改写放行，红面是冻结集里出现 `{2}`（把快照内容并进冻结面的那一版在这一臂上红 —— 两种派生在这一对上才分开）
- `plan-freeze` 加入 `run/gate/preflight.ts#STRUCTURE_ROWS`（`PRE_FLIGHT_GATE_NAMES` 从它派生、不另列；`CDD_BLOCKED_GATES` 是其中「会打印派发前锚」的那一族，派生时再减去 own-face 行与只声明不拒付的行 —— `plan-freeze` 落后者，下一步写名单时据此处理），并由 `FACE_ROWS` 那一处只在文档线的派发上跑；它不看 diff、不拒付，只交 `checked:` 的那一行；目标文档没有冻结块时按门的既有读法印（行名一行、不带值），声明面不另判一次；声明是**无条件**的收窄 —— 裁定不经轮次，所以这一面没有例外可表达 — checkable: 一条臂判 `checked:` 行逐字 `plan-freeze: {3, 7}`；一条邻臂：无冻结块 → 行名一行、花括号零出现；一条零出现臂：派发前的 refusal 里没有一条出自这一行
- 随包发布的那份逐行名单只列**会打印派发前锚**的那几道门：`plan-freeze` 不看 diff、也不拒付（它的拒付在轮末，走既有的 `contract-violation`），因此**不入名单** —— 名单里那几行一字不动，`graph` / `plan-ledger` 两个 own-face 行仍不进名单，`plan-freeze` 与它们不同族：它连裸锚都不打印。`CDD_BLOCKED_GATES` 仍是「会打印派发前锚的行」那一族的派生集，而它的派生式**住在 `packages/cdd-engine/src/surface/index.ts`**：`PRE_FLIGHT_GATE_NAMES` 减去 own-face 行（`OWN_FACE_ROWS` 一字不动）再减去本任务新增的「只声明、不拒付」那一族（`DECLARE_ONLY_ROWS`，`plan-freeze` 落在其间）。本步与名单同批改这一处 —— 不改它，`plan-freeze` 一进 `STRUCTURE_ROWS` 就自动进这个集合、而上一步要求随包名单不列它；随包那句「名单里的每一行都带锚」因此对它不为假。等式臂住 `packages/cdd-engine/src/surface/__tests__/blocked-gates.test.ts`（它的期望集在同一份里从 `PRE_FLIGHT_GATE_NAMES` 减排除行重算，第三族排除也写在那里），随包名单那一侧住本条下面那条臂 — checkable: `pnpm -C packages/kairos exec vitest run tests/skill-surface-consistency.test.ts` 退出 0（⑲ 是那条集合相等臂：名单与 `CDD_BLOCKED_GATES` 同集 —— `plan-freeze` 两侧都不在、两个排除行也不在）；`pnpm -C packages/cdd-engine exec vitest run src/surface/__tests__/blocked-gates.test.ts` 退出 0（派生式与那一份的期望集同集）；一条零出现臂：随包名单里 `plan-freeze` 零命中
- `surface/render/route.ts#RouteRenderer.checkedBlock` 与 `surface/words/words.ts#Words.checkedWords` 补那一支的字面：块号的拼法只住 words 层，`#rowLine` / `#valueOf` 的穷举同批接上 — checkable: 一条渲染臂判逐字字节；一条 words 臂判同一份模板只在一处
- `cl:plan-freeze` 那一条 clause 与能力值无关（`capability: may.amend` 后面不带取值），块号槽只留在 `capability:` 那一句上：这条 clause 在四个壳里都印（含没有任何写面的 `review` 的 tail），写死一个取值就会在实施线改成 `code` 之后与能力行相抵，带上块号则同一组块号印两遍；`run/dispatch/values.ts` 的 `FROZEN_BLOCKS` 与 `run/dispatch/frame-assembly.ts` 的展开只服务于 `capability:` 那一句 — checkable: 一条臂判 clause 里 `content` · `except blocks` · `{{` 零出现，而派发提示里 `may.amend = content except blocks {3, 7}` 仍逐字在场；一条邻臂：无冻结块 → `capability:` 句一字不动（花括号零出现）

#### Acceptance
一条门（声明一行 + 记账面一次判定）、无旗标；**没有任何投影、没有 basis 更替**（差记在记录里，摘要入口不在写面）；三条违规臂（删除 · 改写 · 区间内插入）与三条邻臂（块一字未动 · 只改块外字节 · 块外插入一行致块位移而块内字节不变）全绿，另有三条原字节臂（标题行改写 · 节内删空行 · 加缩进）与两条间隙臂（标题下插一行 · 删掉标题下那个空行，按节切片的面在这两臂上判零违规）、一条追加臂（块末追加一节附录，把扩展节留在面外的版本放行）与一条零声明臂（同一份字节而声明不点名任何块 → 逐字放行；裁定不经轮次，这一面因此没有裁定臂）；读不出来臂全绿（两个修订中任一不可读 → 一条 hard、零违规不出现）；重算臂与它的邻臂全绿（已闭合的波被追加任务后块仍冻结 · 同一形状而该波从未闭合时块仍不冻结，两条读数不共用一格），邻块臂与它成对（W1 `{1}` 闭合、W2 `{2}` 一轮未跑而两条块在闭合之前已在计划里 → 冻结集恰为 `{1}`、对 `### Task 2` 的改写放行；红面是冻结集里出现 `{2}` —— 把快照内容并进冻结面的那一版在这里红）；`checked:` 那一行的 `plan-freeze: {<块号>}` 与 `may.amend = content except blocks {<块号>}` 逐字，目标文档没有已冻结块时 `checked:` 行不带块集、判定面零判定；`cl:plan-freeze` 那一条 clause 不写能力值也不写块号（四个壳都印它）；随包发布的那份门行名单与 `CDD_BLOCKED_GATES` 同集、且不列 `plan-freeze`（那一道门不打印派发前锚，拒付在轮末走 `contract-violation`）；派生式在 `packages/cdd-engine/src/surface/index.ts` 同批减去只声明那一族，两处既有臂各一条 —— `packages/kairos/tests/skill-surface-consistency.test.ts` 的 ⑲ 判名单与集合同集（名单与它一字不动，本任务只核对），`packages/cdd-engine/src/surface/__tests__/blocked-gates.test.ts` 判派生式与期望集同集（第三族排除写在那份里），引擎与 kairos 两套件全绿。

#### DependsOn
8

### Task 10: skill 三处 · 冻结、差的落点与差归谁判

#### Objective
把规格 §5 的判据落到三个 skill 上，并把**实施线的写面**落进派发模板：`cdd-docs-review` 的 `plan` 支按冻结切两刀（未派发按今天的树判、已冻结只判自洽），`cdd-plan` 写明冻结点与「差记在记录里」的形态，`cdd-dev` 写明「现在的差归波次评审」；并且**三处壳的 `capability: may.amend` 按模式与目标取值、值与正文一起改** —— 文档线的轮 = `content`（正文只指它自己那一份目标文档），实施线的轮 = `code`（正文只说代码与本波就地写的测试，文档面只读、无例外），需要改文档的发现以 `needs-document-edit` 交出（§5.4）。

#### Files
packages/kairos/skills/cdd-docs-review/branches/plan.md · packages/kairos/skills/cdd-plan/SKILL.md · packages/kairos/skills/cdd-dev/SKILL.md · packages/kairos/skills/cdd-spec-writer/SKILL.md · packages/cdd-engine/src/docs/judging/criteria.ts · packages/cdd-engine/src/surface/render/templates.ts · packages/cdd-engine/src/surface/render/__tests__/render.test.ts · packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §5.2 — 冻结块不接受任何编辑（含追加）；差记在相位记录里**一条差一节、围栏块里三行** —— `delivered-as: <任务号>` · `planned: …` · `built: …` 各占一行，追加、不改写，`records/` 不在文档世界 ⇒ 不移动任何摘要；落在冻结块上的 finding 只有两种处置，外加用户裁定重划的例外
- 规格 §5.3 — 未派发的任务块按今天的树判；已冻结的任务块只判自洽（「它冻结那一刻的树」这个概念不成立，因此不判）；现在的差归波次评审，而那一句只落在 `cdd-dev`（它在交付那一刻判「交付是否满足冻结块」）—— `plan` 支不承接它
- 规格 §5.4 — 实施线的写面：代码与就地测试；文档面只读、无例外；`needs-document-edit` 的去向；`may.amend` 按模式与目标取值
- 规格 §5.1 — 冻结点（波闭合那一刻）与「未派发仍可修正」；冻结面是**从块标题行到块末的一次连续取字节**（不按保留节过滤、不另列名单），`TaskBlockGrammar.RESERVED` 只被解析期的重复键断言读 —— 规格 v0.64 已按交付回填，这一侧与它同字
- 规格 验收「事实 · 实施线写面」·「事实 · 文档面的校准」③ — 实施轮交回的 findings 载体里 `fix` 那一格逐字为 `needs-document-edit`（不新增字段），而那一轮文档面零改动；引擎侧 `surface/render/templates.ts#DOCUMENT_CRITERIA` 的指针句在场、`carries the shared severity calibration` 零出现

**树上符号（不进入 `U`）**

- `packages/kairos/skills/cdd-docs-review/branches/plan.md` —— `plan` 支的节点链与判据家族
- `packages/kairos/skills/cdd-plan/SKILL.md` —— 计划的 appending-work 与 write authority 段
- `packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts` —— 钉住 `capability:` 那一句的两条既有臂（默认的 implement 帧上判 `may.amend = content` 与块集收窄那一半；实施帧改成 `code` 之后，这两条臂按新形状重锚、断言不删）
- `packages/cdd-engine/src/docs/judging/criteria.ts#REVIEW_BODY_TEXT` · `#reviewGuideOf` · `#SEVERITY_RUBRIC` —— 每种 review kind 一枚槽行、那句「文档面单独印它」的 docstring，与被折进代码面 body 的那块 rubric · `surface/render/templates.ts#reviewShell` 上方那段 band docstring，是同一句「文档面单独印它」在渲染侧的副本

#### Produces
`plan` 支有一条按冻结切的判据（两类判据各自的问句），并点名「差记在记录里、冻结块不接受任何编辑」，以及**落在冻结块上的 finding 只有两种去处**（相位记录里追加一节差 · 新任务承载 —— 原地改写不在其中，那是规格 §5.2 明确排除的第三条）；`cdd-plan` 写明冻结时点与「差记在记录里」的形态，且它的 write authority 句收成**保留节全集**（成员的定义只住本任务的 `Consumes` 那一句：保留节全集、不另列名单；写进随包字节的是那七个节名，不点名引擎符号）；`cdd-dev` 写明波次评审判「交付是否满足冻结块」而计划线的修复轮不吸收差，并写明 `needs-document-edit` 这个载体取值与编排者按它攒批的一句；`branches/plan.md` 里把刻度指向 prompt 或引擎的那两句同批改指 procedure（本波该文件只有本任务一个写者，Task 12 因此只写其余三份）；文档面 shell 的 `**Criteria — <type>:**` 那一行在本任务里改成指针（同波的 Task 12 只改 procedure 一侧，两个文件因此各只有一个写者）。

#### Steps
- `branches/plan.md` 的判据家族加一条 `Frozen blocks — the difference is the yardstick`，并按冻结切两刀：未派发的那一刀问「这一句今天能执行吗」，已冻结的那一刀只问「这一块自己前后一致吗、有没有与它自己的 `Acceptance` 相抵的句子」，两刀的锚点是 §5.3；两问之后再加一问「**冻结块上的 finding 走哪一条**」—— 落在已冻结块上的 finding 只有两种去处（相位记录里追加一节差 · 新任务承载），原地改写不在其中；「交付是否满足冻结块」不在这份文件里判（那一句只住 `cdd-dev`） — checkable: 文件里三类判据各自的问句可逐句读出（前两问是冻结面、第三问是一条 finding 的处置），且没有一条要求把已冻结块改成交付的样子，也没有一句把「交付那一刻」写成 `plan` 支的判据；第三问的两种去处各在文件里出现、而「就地改写这一块」作为一种处置零出现
- `branches/plan.md` 里把刻度指向 prompt 或引擎的那几句（`lives where the prompt sends it` · `Severity is the engine's` · `the prompt's shared calibration carries it`）改指 procedure，并按 Task 12 那一族为本文件写一句 `outside the type criteria this file owns, the calibration block arrives with the procedure's entry` —— 本波这份文件只有本任务一个写者，Task 12 只写其余三份 — checkable: 这三个片段在 `branches/plan.md` 零出现（探针取片段本身、不取整句 —— 文件里的实句是 `…the shared severity calibration, which lives where the prompt sends it…`，按整句建臂会恒绿），而入口那一句与这一份的指向句在场（整目录的零出现扫描与其余三份的在场判据住 Task 12，判的是同一份片段集）
- `cdd-plan/SKILL.md` 的 appending-work 段补冻结点与差的落点，按规格 §5.2 的**四个域格各写一句、格名照那一处**（不另起一套名字）：**空的（无差）** —— 一个波闭合而计划与交付一致，记录里不出现该任务的 `delivered-as:` 那一节；**未变的（差已记过）** —— 那一节已经写下、此后没有新偏差 ⇒ 那一节一字不动（追加，不改写）；**一对多的（一个任务多次偏差）** —— 每条偏差一节，按发生顺序追加，不合并、不改写前一节（有差只是它的一元情形）；**缺字段的（块没有寿命终点）** —— 从未派发的任务块没有冻结点，记录里没有它那一节，那一块仍可被修正。差的形状是一条差一节、围栏块里三行 —— `delivered-as: <任务号>` · `planned: …` · `built: …` 各占一行，追加、不改写 — checkable: 该段出现「波闭合那一刻冻结」与「差记在相位记录」两处；四个格名逐字与规格 §5.2 同名，差那一支写成一节、按发生顺序追加、不改写前一节；成对臂 —— 同一波闭合而计划与交付一致时该任务的 `delivered-as:` 节零出现（有差的那一支是一节、无差的那一支是零节）；一个任务多次偏差的臂 —— 每条偏差各一节、按发生顺序排、首节与单次偏差时逐字同（不合并成一节）；一条差 = 三行一组那一条臂 —— 每一节的围栏块里恰为 `delivered-as: <任务号>` · `planned:` · `built:` 这三行（少一行即红，合并成一行即红）；一条从未派发的任务块在记录里零节
- `cdd-dev/SKILL.md` 的 `NEXT-LOOP` 补一句「差归波次评审」 — checkable: 该节出现一句点名波次评审判差的句子
- 三处壳的 `capability` 行按模式取值，且**值与正文一起改**（只换 token 的那一版会在实施帧上一边写 `code`、一边授权改计划，与本步的零出现臂相抵）：implement 与 fix 的壳写 `may.amend = code` 与**只指代码**的正文（代码与本波就地写的测试可改；文档面只读、无例外，需要改文档的发现以 `needs-document-edit` 交出），这两个壳此后不带块槽 —— `{{FROZEN_BLOCKS}}` 只留在 `docs-fix` 的壳里；`docs-fix` 的壳保留 `content` 与块槽，正文收成**只指它自己那一份文档**（这一轮判的那一份：`INPUT_PLAN` · `INPUT_SPEC` · `INPUT_OVERALL` 三者之一），不再枚举文档族；目标文档带已冻结块时按 T9 交出的块号收窄成 `content except blocks {<块号>}`；钉住这一句的两条既有臂跟着改形状、不删 —— `packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts` 的 `narrows the capability sentence over the frozen block set, and leaves it whole when none is frozen` 仍判同一对状态，但实施帧上那一条断言 `may.amend = code` 且块槽给满时 `except blocks` 零出现，收窄那一半按 `docs-fix` 的帧另判一条 — checkable: 三条字节臂住在 `frame-assembly.test.ts` 的派发帧上、按模式各一条（implement `code` · fix `code` · `docs-fix` `content`），`docs-fix` 那一处另有一条带冻结块的臂判 `content except blocks {<块号>}` 逐字，实施帧上块槽给满也判 `except blocks` 零出现；**两条零出现臂，字面取树上原句的片段**（按整句建臂会恒绿）：实施帧（implement 与 fix 各判一次）的 `**Capability —**` 行里 `may.amend = content` 零出现；`MODE_SHELLS` 的每一壳里 `the phase-spec, single-spec, overall charter and plan families` 零出现（那句四族枚举随 `docs-fix` 正文收窄一起退场）
- `cdd-spec-writer` 与 `cdd-plan` 的 I2 补「一轮修复的终态」（文档按申报的裁定数改了 · 树干净 · 有提交；`doc: +0/−0` 与 `fixed N>0` 同现是落差指纹） — checkable: 两处各出现那一句
- `cdd-plan/SKILL.md` 的 write authority 句（全文件唯一一处枚举）从三节改成**保留节全集**，`I3` 那一行不另列名单（它只写授权主体，同一段已禁止第二份名单）：写进随包字节的是它自己那七个节名 —— `#### Objective` / `#### Files` / `#### Consumes` / `#### Produces` / `#### Steps` / `#### Acceptance` / `#### DependsOn`（今天只点名 `#### Objective` / `#### Steps` / `#### Acceptance` 三节的写法是那份纪律的旧版本，逐字替换）。成员从哪来只在本任务 `Consumes` 那一句定义一次（保留节全集、不另列名单），引擎侧的来源注记不住随包散文：随包字节不点名引擎符号，因此 `grep-sweep-regression` 的引擎内部名一条仍为零 — checkable: 该句点名七个节名而不再只点名三节（`#### Files` / `#### Consumes` / `#### Produces` / `#### DependsOn` 同在枚举之内，旧的三节枚举零出现），且 `pnpm -C packages/kairos exec vitest run tests/grep-sweep-regression.test.ts` 退出 0（引擎内部名一条零命中）
- `cdd-dev/SKILL.md` 的 findings 载体说明里列出 `fix` 那一格的取值 `needs-document-edit`（不新增字段），`NEXT-LOOP` 一句写明编排者按这个值攒批、交给该文档自己的线重新记账一次 — checkable: 载体里某一条的 `fix` 逐字为 `needs-document-edit`，且那一轮文档面零改动（`touchedDoc` 交空）
- 文档面 shell 的那一行改成指针：`surface/render/templates.ts#reviewShell` 里 `**Criteria — <type>:** ${reviewGuideOf(kind)}` 那一行的正文换成指针句 `CALIBRATE_POINTER`（「这一类型的判据与校准住 procedure 为该类型的那一份」，与 Task 12 同名的常量），那一行**不删**、行仍在；`surface/render/templates.ts#DOCUMENT_CRITERIA` 那条 band 句换成同一句指针；谁改、改成什么一次写清，两处归属此后各只有一句话 —— **本任务**动 `packages/cdd-engine/src/docs/judging/criteria.ts` 的两个声明：`REVIEW_BODY_TEXT` 的键集收成代码面的两枚（`wave` · `branch`，三行文档面的槽随 `reviewGuideOf` 的读面一起退场，不留无人可读的行 —— 那三行各自的取值（`spec` / `downstream author` · `plan` / `implementer` · `charter` / `phase author`）不搬进引擎：文档面那一块的两个槽由同波的 Task 12 在 procedure 入口定死一对通用名词，本任务只引用那一处、不另写第二份名词），`reviewGuideOf` 的 docstring 改成代码面一份（它只折进代码面的 criteria body，没有文档面再单独印它）；同一个函数上方的 band docstring 同批改口 —— `surface/render/templates.ts#reviewShell` 上头那一段今天写「a DOCUMENT face prints the shared cross-type severity calibration alone」，改口之后文档面印的是指针、校准块住 procedure 的入口，那几行与 `reviewGuideOf` 的 docstring 取同一份措辞，这份文件里不留第二个说旧家的句子；`#SEVERITY_RUBRIC` 的字节一字不动，它此后只经 `#CRITERIA_BODIES` 的 `wave` / `branch` 两条折进，亦即只出现在代码面的两个 shell；`render.test.ts` 里经 `reviewGuideOf` 拼出文档面那一行的臂 `leaves the document faces the shared calibration alone, under the target's own word` 同批重锚成指针句（断言改形状、不删），Task 12 那一侧只判 procedure 与引擎行在场、不另说一遍归属 — checkable: 四个文档面 shell 各判两件 —— `**Criteria — <type>:**` 那一行**在场**且正文逐字为 `CALIBRATE_POINTER`（缺席即红：删掉这一行比改口 diff 更小，而读者此后既读不到判据的去处、也读不到校准存在，其余几条零出现臂在删掉的那一版上仍全绿），同一 shell 里 `Calibrate findings by real severity` 零出现、代码面两个 shell 仍在；`templates.ts` 的 `DOCUMENT_CRITERIA` 是指针、`carries the shared severity calibration` 零出现；`criteria.ts` 这一侧两条臂 —— `REVIEW_BODY_TEXT` 的键集恰为 `wave` · `branch`（`spec` / `plan` / `overall` 零命中），`reviewGuideOf` 的 docstring 只说代码面（`a document face prints it alone` 零出现）、`templates.ts#reviewShell` 的 band docstring 里 `a DOCUMENT face prints the shared cross-type severity calibration alone` 零出现（文档面印指针、校准块住 procedure 的入口，与 `reviewGuideOf` 的 docstring 同一份措辞），而 `SEVERITY_RUBRIC` 的字节与今日逐字相同（这一行与 Task 12 属同一波，`templates.ts` 与 `render.test.ts` 两个文件在本波只有一个写者）
- 三处都不引入程序史、相位号与引擎内部符号 — checkable: 既有 `grep-sweep-regression` 与 `skill-anatomy` 全绿

#### Acceptance
三个 skill 各自带一条可读的判据；`plan` 支的两类判据不重复陈述同一件事；`cdd-plan` 的 write authority 句按保留节全集枚举（成员的定义只住本任务的 `Consumes` 那一句；随包散文只点那七个节名、不点名引擎符号，引擎内部名一条零命中），三处的旧枚举零出现；`cdd-dev` 的载体说明含 `needs-document-edit` 这个取值、`NEXT-LOOP` 写明攒批；文档面的 `**Criteria —**` 那一行在四个 shell 里都在场、正文是同波交付的指针（`templates.ts` 与 `render.test.ts` 在本波只有一个写者，Task 12 只改 procedure 一侧）；`branches/plan.md` 里指向 prompt 或引擎的校准句零出现（该文件在本波只有一个写者）；`cdd-plan` 的四个域格各有落点、格名照规格 §5.2（空的零节 · 未变的逐字不动 · 一对多的一条差一节按发生顺序 · 缺字段的零节），差的形状是一节围栏块里三行（`delivered-as:` · `planned:` · `built:` 各占一行，追加不改写）；三处壳的 `may.amend` 按模式取值且实施帧零出现「可改计划」的授权句（字面取树上原句的片段：实施帧上 `may.amend = content` 零命中，`MODE_SHELLS` 的每一壳里 `the phase-spec, single-spec, overall charter and plan families` 零命中），钉住这三处字节的既有臂按新形状重锚而不删（`frame-assembly.test.ts` 上收窄那一半移到 `docs-fix` 帧）；`reviewGuideOf` 与 `REVIEW_BODY_TEXT` 同批收窄到代码面、`SEVERITY_RUBRIC` 字节不动（三行文档面的取值随那三行退役，procedure 那一对通用名词由同波的 Task 12 一处定义、本任务只引用），`templates.ts#reviewShell` 上方那条 band docstring 与它同批改口（文档面印指针、校准块住 procedure 的入口），`render.test.ts` 那条经 `reviewGuideOf` 拼文档面判据行的臂重锚成指针。

#### DependsOn
9

### Task 11: 引擎 · committed-without-report 的识别

#### Objective
引擎自己判出「一轮结束了、本轮日志的 tail 读到了而没有一行非空（输出为空）、而本轮基准之后树上有提交」与「文档线一轮的 `doc: +0/−0` 与 `fixed N > 0` 同现」这两种形态（同一行的两个触发形态，按线分开判；「读不到」的两处 —— 日志 tail 不可读、基准为 `null` 或仓库读不到 —— 都不算触发），并在**轮次自己的报告面**上多印一行 `round: committed without a report`（路由行之前那一行，与 `doc:` 行同一个来处），不把它当成成功；`checked:` 那一面一位不变。

#### Files
packages/cdd-engine/src/run/advance/lifecycle.ts（结算那一处判两个触发形态：「输出为空」读 `run/ledger/ledger.ts#RoundEnd.logTail`、提交数读既有的 `LifecycleReads.commits` 与 `#groupBase` —— 两处都只读，`ledger.ts` 与 `reads.ts` 因而不进本任务的写面）· packages/cdd-engine/src/surface/render/capsule.ts（`Capsule.emit` 里那一行的位次与字面）· packages/cdd-engine/src/surface/index.ts（`#reportCapsule` 把那一格的事实搬进来）· packages/cdd-engine/src/run/advance/__tests__/advance.test.ts · packages/cdd-engine/src/surface/render/__tests__/board-round-face.test.ts（本任务新建 —— 胶囊那一行的字节断言住这里；`render.test.ts` 在本波只有 Task 10 一个写者，因此不进本任务的写面）

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §5.5 — `doc: +0/−0` 与 `fixed N > 0` 同现是**文档线**那一轮的**指纹**，而它在实施线上是常态、不构成落差、也不触发这一行 —— 两个触发形态的适用面因此按线分开，不得合并成一个；引擎在结算那一层判出来，而这一行的家是轮次自己的报告面（路由行之前最后一行、与 `doc:` 行同一个来处），不是派发前的 `checked:`
- 规格 §5.5 — 「输出为空而树上有该轮的提交」同此一格：`round: committed without a report`，不进 `surface/words/words.ts#CapsuleWords.keys` 那一对 emit-key，正常轮不印这一行（缺一行，不留空值）；这一格的两个操作数各有一处树上的读 —— 「输出为空」读本轮日志的 tail（**读到了**、里面没有一行非空），「树上有该轮的提交」读本轮基准之后的提交数；两个「读不到」态（tail 是 `{ kind: "unreadable" }`、基准为 `null` 或仓库读不到 ⇒ 提交数为零）都**不算触发**，而载体坐标与 handoff 草稿的 `findings` 都不是这一格的读处（前者在工作平面上是按身份派生的声明、后者一次空评审也成立）
- 规格 验收「事实 · 一轮的终态」— 三臂（正常轮不印这一行 / committed-without-report 印它且 `checked:` 零出现 / 一笔 `fix --type branch` 轮印指纹而这一行零出现）

**树上符号（不进入 `U`）**

- `run/advance/lifecycle.ts` —— 轮次结算（ `dispatchBase` 与提交数）
- `run/ledger/ledger.ts#RoundEnd.logTail` —— 「输出为空」的唯一读处：`{ kind: "tail" }` 且 `lines` 为空即空输出（那一处的 docstring 把「读到了、没有一行非空」与「读不到」写成两个事实，本任务按它分）；`{ kind: "unreadable" }` 是「读不到」、不算触发
- `run/advance/lifecycle.ts#LifecycleReads.commits` · `#LifecycleReads.groupBase` · `env/vcs/git.ts#GitClient.commitsSince` —— 「本轮基准之后树上有提交」的两个操作数：基准取本组最早的轮记录自己的 `dispatchBase`（`#groupBase`，没有记录带它时为空），提交数读 `commits(base)` 的长度；`commitsSince` 在基准为 `null` 或仓库读不到时答空列表（fail-open）⇒ 零提交、也不算触发
- `run/advance/lifecycle.ts#DispatchFace.handoff` —— **不是**这一格的读处（写下来是为了让实现者不去读它）：工作平面上它由本轮身份派生（「文件本来就不存在」的声明），review 平面上它为空是未接线的读（`surface/index.ts#reportCapsule` 的 `CAPSULE_READS_ABSENT` 先拒它）
- `surface/render/capsule.ts#Capsule.emit` · `surface/index.ts#reportCapsule` —— 该行的位次与字面：路由行之前最后一行，增长行与摘要行都在它之前，`checked:` 面不接它

#### Produces
结算时一次判定、**两个触发形态**，命中任一形态都同印那一行、同不按成功收场：**本轮日志的 tail 读到了而没有一行非空（输出为空）∧ 本轮基准之后树上有提交**（目标是一份文档的轮与实施线的轮都成立；「读不到」的两处都不算触发 —— 日志 tail 不可读、基准为 `null` 或仓库读不到），或**文档线轮 ∧ `doc: +0/−0` ∧ `fixed N > 0`**（落差指纹，只在目标是一份文档的轮上成立 —— 实施线的同一组字节是常态，这一行零出现）。命中 ⇒ 轮次的报告面在路由行之前多印一行 `round: committed without a report`，且该轮**不**按成功收场；`checked:` 逐行零变化（那个面只承载派发前跑过的门与声明的规则）；正常轮不印这一行（缺一行，不留空值）。

#### Steps
- 结算那一层记住本轮的 `dispatchBase` 与提交数，并记住本轮的目标是一份文档还是实施线（这一格读 `run/advance/target-faces.ts#TargetFaces.isDocShape(frame.type)` —— 与 `run/dispatch/values.ts#DispatchValues.#roleOf` 把 `fix` 分成 `docs-fix` / `fix` 的那一处同源；`doc:` 增长格与 `fixed N` 那一格是同一条报告面上的两个操作数，只喂指纹、不参与判线，不另立第二个来源）；第一个触发形态的两个操作数各自落到一处树上的读 —— 「输出为空」读 `run/ledger/ledger.ts#RoundEnd.logTail` 的判别（`{ kind: "tail" }` 且 `lines` 为空），「树上有该轮的提交」读 `run/advance/lifecycle.ts#LifecycleReads.commits(groupBase(frame))` 的长度（基准取 `#groupBase` 交的本组最早记录自己的 `dispatchBase`；`env/vcs/git.ts#GitClient.commitsSince` 在基准为 `null` 或仓库读不到时答空列表，两处「读不到」因此都为零提交、不算触发）；载体坐标 `#DispatchFace.handoff` 与 handoff 草稿的 `findings` 都不读 —— 前者在工作平面上是按身份派生的声明、后者一次空评审也成立 — checkable: 一条夹具给出「日志 tail 读到且为空 / 读到且非空 / 读不到」三态与「有提交 / 无提交」两态，以及「文档线 / 实施线」两态
- 判定与报告面那一行，按**两个触发形态**各判一次（不合并成一个判定）— checkable: 正常轮无该行；第一个形态两条**必要性臂**成对 —— 日志 tail 读到且为空 ∧ 有提交 ⇒ 该行在场且该轮不成成功，同一条夹具把 tail 换成读到且非空（有报告、有提交）⇒ 该行零出现、该轮按成功收场，再换成读到且为空而基准之后无提交（报告为空、无提交）⇒ 该行零出现（只有「正常轮无该行」那一条时，把任一操作数读成恒真的版本全绿）；「读不到」两臂 —— 日志 tail 为 `{ kind: "unreadable" }`、基准为 `null`（或仓库读不到）⇒ 该行零出现、该轮按成功收场；第二个形态两臂 —— 文档线的 `fix` 轮报 `fixed 3` 而增长格是 `doc: +0/−0` ⇒ 该行在场且该轮不成成功，实施线同一组字节（一笔 `fix --type branch` 轮印 `doc: +0/−0` 与 `fixed N > 0`）⇒ 该行零出现、该轮按成功收场 —— 这一臂判的就是目标形状那一格：同一组字节、只把 `--type` 换成 `plan` 即翻到上一臂，按指纹那两个操作数本身判线的版本在这一对臂上零分化）；`advance.test.ts` 只判「该轮不成成功」与「报告面上有这一行」，胶囊的字节断言住本任务新建的 `board-round-face.test.ts`（同波的两份板面测试因此各有一个写者）
- 既有 `checked:` 行序与行集不变 — checkable: 既有断言全绿，且自建轮的报告上该行在路由行之前、`checked:` 里零出现

#### Acceptance
该行在「日志 tail 读到且为空 ∧ 本轮基准之后有提交」与「文档线轮 ∧ `doc: +0/−0` ∧ `fixed N > 0`」两个形态上出现、在实施线的同一组字节上零出现（两个形态各有一条正向臂、一条成对的邻臂），两个操作数各有一条必要性臂（tail 读到且非空 ⇒ 零出现 · tail 读到且为空而基准之后无提交 ⇒ 零出现），「读不到」两处（日志 tail 不可读 · 基准为 `null` 或仓库读不到）各一条零出现臂，位次是路由行之前那一行；`checked:` 在两种轮上都零变化；正常轮零变化；既有断言不删。

#### DependsOn
9

### Task 12: 文档面的严重度校准（引擎那一行改成指针，procedure 带两档）

#### Objective
文档面不再继承代码面的严重度校准：**四个**文档面的 shell 里 `**Criteria — <type>:**` 那一行不删、改成**指针**（「这一类型的判据与校准住 procedure 为该类型的那一份」），同时 `cdd-docs-review` 的入口带上文档面自己的**整块**（开场 · 两档 · tail）与它的判据（「会不会改变下一个人的决定」）；随包目录里把刻度指向 prompt 或引擎的句子改指 procedure。

#### Files
packages/kairos/skills/cdd-docs-review/SKILL.md · packages/kairos/skills/cdd-docs-review/branches/phase-spec.md · packages/kairos/skills/cdd-docs-review/branches/single-spec.md · packages/kairos/skills/cdd-docs-review/branches/overall.md · packages/kairos/tests/self-review-obligations.test.ts

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §6 — 文档面不继承代码面的校准；判据是「拿出一个可复现场景要不要花代价」
- 规格 §6 — 两档：blocker = 实施者会造错东西且能说清造出什么；warn = 他自己能正确解掉
- 规格 §6 — 不继承 · 两档判据（「会不会改变下一个人的决定」）· 一个家（procedure 入口，**校准那一块**不进 `branches/<type>.md`、不进引擎）—— §6 只陈述这三句决策，它的末条把机制交给实现面（「槽怎么按文档面填、引擎那一行改成什么形态」归本任务，机制的落点因此挂在下面那条验收上，不挂在 §6 名下）
- 规格 验收「事实 · 文档面的校准」① · ② — ① procedure 带文档面那一块与它的判据，**四个** shell（`phase-spec` · `overall` · `plan` · `single-spec`）的 `**Criteria — <type>:**` 行是**指针**、四个逐个判、`single-spec` 不被漏掉；② 零出现扫描的判域是**整个随包目录** `packages/kairos/skills/cdd-docs-review/`：把刻度指向 prompt 或引擎的句子零出现、入口那一句在场、四份类型文件各自那句指向 procedure 的句子在场（写一句指针不是第二个家）；一轮里两份校准并存 = D87 那类互斥 —— 本任务把这一条落成「按整目录扫、逐片段报」的臂：扫的域是那个目录，探针是三个片段，三片段之外的同义句在散文面改、不在臂上（步骤 1）
- 规格 验收「事实 · 文档面的校准」③ — 引擎侧 `surface/render/templates.ts#DOCUMENT_CRITERIA` 的指针句在场、`carries the shared severity calibration` 零出现（那一行由同波的 Task 10 交付）

**树上符号（不进入 `U`）**

- `docs/judging/criteria.ts#SEVERITY_RUBRIC` —— 被搬的那一块（并列 `#CriteriaTiers` / `#CALIBRATION_TAIL` / `#RUBRIC_SLOTS`；它不住 `surface/render/templates.ts`）；`#RUBRIC_SLOTS` 的两个槽今天由 `#REVIEW_BODY_TEXT` 按 kind 各填一对（`spec` → `spec` / `downstream author` · `plan` → `plan` / `implementer` · `overall` → `charter` / `phase author`），而 `reviewKindOf` 把 `phase-spec` 与 `single-spec` 并进 `spec` —— 四份 shell 共用同一块，一块只能填一对名词
- `surface/render/templates.ts#reviewShell` · `#DOCUMENT_CRITERIA` —— 文档面那条 shell 与它那一行的 band（本波只读：那一行由 Task 10 交付，两文件在本波只有一个写者）
- `packages/kairos/skills/cdd-docs-review/SKILL.md` —— 与类型无关的那一层

#### Produces
文档面的**四个** shell 里那一行是**指针**（`CALIBRATE_POINTER`，那一行由同波的 Task 10 在 `templates.ts` 交付），`docs/judging/criteria.ts#SEVERITY_RUBRIC` 只出现在代码面的两个 shell；procedure 的入口带文档面那一块（开场 · 两档 · tail）与它的判据，**那一块只有一个家、两个槽填一对通用名词** —— `{artifact}` → `document`、`{audience}` → `reader`，对 `spec` · `plan` · `overall` 三份文档面都成立，六枚 kind 专属名词（`spec` · `plan` · `charter` · `downstream author` · `implementer` · `phase author`）在块里一个都不出现；`REVIEW_BODY_TEXT` 里三行 kind 专属的取值因此随那三行一起退役（同波的 Task 10 删那三行时只引用这一处、不另写第二份名词）；随包目录 `packages/kairos/skills/cdd-docs-review/` 里那三个片段（`lives where the prompt sends it` · `Severity is the engine's` · `the prompt's shared calibration carries it`）零命中 —— 判域是这三个片段，三片段之外的同义句归散文面的改口，不由这条臂守 —— 入口那一句与四份类型文件各自的指向句在场（`plan` 那一份的改口由同波的 Task 10 交付，本任务只判在场）；臂按三个落点各一条。

#### Steps
- 本文件写的三份 `branches/*.md`（`phase-spec` · `single-spec` · `overall`）与 `SKILL.md` 同批改口：把「刻度住 prompt / 引擎」那一族句子（`lives where the prompt sends it` · `Severity is the engine's` · `the prompt's shared calibration carries it` 与它们在这三份各自的写法）改指 procedure —— `plan.md` 那一份的同一族句子由同波的 Task 10 改（同一份文件只有一个写者）；入口写上 `this procedure carries the document face's calibration block — its opening line, its two tiers and its tail`，本文件写的三份类型文件各写一句 `outside the type criteria this file owns, the calibration block arrives with the procedure's entry`（`plan.md` 的同一句由 Task 10 写） — checkable: 那条零出现臂按**整目录** `packages/kairos/skills/cdd-docs-review/` 扫、**逐片段报**（入口与四份类型文件逐个判）：探针是与 Task 10 同一份片段集 `lives where the prompt sends it` · `Severity is the engine's` · `the prompt's shared calibration carries it`（不取整句 —— 整句在树上本就不存在，按它建臂会恒绿），三个片段各自零命中、命中时报出所在文件与那一个片段；**这条臂的判域是这三个片段，不是「一切指向 prompt 的句子」** —— 三片段之外的同义句不在它的判域内，那是散文面的事（本步把那一族句子逐句改指 procedure），臂不替它担保；散文面按名点出两处同义写法各改一次 —— `branches/single-spec.md` 的 `Severity belongs to the prompt's shared calibration`，以及 `SKILL.md` 的两处（见下一步）；入口那一句在场、四份类型文件各自的指向句在场（`plan` · `phase-spec` · `single-spec` · `overall` 逐个点名，`single-spec` 不被漏掉）；仍为真的「not repeated here」两处不算违规
- `SKILL.md` 的两处严重度声明同批改口 —— 今天两处都写「the severity the prompt's shared calibration assigns」，一处在 `Dispatch round` 那一段、一处在 `carry` 节点的 `Do` 那一句：各自改指 procedure 的校准块 `this procedure carries the document face's calibration block — its opening line, its two tiers and its tail`，此后两处都不再点名 prompt；**搬家跟随到钉住它的那一对** —— 随包那一侧是 `packages/kairos/skills/cdd-docs-review/SKILL.md` 的这两个读点（`Dispatch round` 段与 `carry` 节点），测试那一侧是 `packages/kairos/tests/self-review-obligations.test.ts`，该文件里同一件事有四处陈述、四处都在这一次搬家之内：读这两段的那个读点与它的令牌 `CALIBRATION_TOKEN`（从 `shared calibration` 换成 procedure 一侧的字面）、⑧ `THE SEVERITY / LENS SPLIT` 那一条 roster 句（此刻写的是 severity 跨类型、`stays on the prompt's shared calibration`）与 `SeveritySplit` 的类注释（此刻写的是 `severity → the prompt's shared calibration (cross-type, one home, engine-side)`，而那一块已不在引擎里）；roster 句与类注释各自改指那个新的家（文档面走 procedure 的入口，代码面走 `docs/judging/criteria.ts`），那条臂的标题同批改成它此后断言的那件事，断言不删 — checkable: `SKILL.md` 的 `Dispatch round` 段与 `carry` 节点各判一次（`calibration block` 在场、`shared calibration` 零出现）；同一份测试文件里四处陈述各判一次 —— ⑧ roster 句与 `SeveritySplit` 类注释里 `the prompt's shared calibration` 零出现、类注释不再说 `engine-side`，臂标题改后与它断言的字节一致；`pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` 退出 0（重锚那一条与它的邻条 `neither severity source points at a branch` 同绿）
- procedure 入口带**整块**与它的判据，块里每一部分各自点名来处 —— 开场那一句（取 `docs/judging/criteria.ts#RUBRIC_PREAMBLE` 那一句立场句、按文档面读）、两档（blocker = 实施者会因此造错东西且这一轮能说清他会造出什么；warn = 实施者自己能正确解掉，公共判据句是「会不会改变下一个人的决定」）与 tail（骨架读 `docs/judging/criteria.ts#CALIBRATION_TAIL`，两个槽按**一处定死的通用名词**填：`{artifact}` → `document`、`{audience}` → `reader` —— 一块只有一份字面、四份 shell 共用，kind 专属的取值在这里没有位置）；那一块不进 `branches/<type>.md`、不进引擎 — checkable: 入口那一块逐部分各判一次 —— 开场那一句在场 · 两档各带可逐句读出的判据（「会不会改变下一个人的决定」那条准则也在）· tail 在场，只有两档而没有开场与 tail 的那一版在每一条上都红；**名词臂**（判的是这一组名词由一处决定）—— 同一块在四份 shell（`phase-spec` · `single-spec` · `plan` · `overall`）上逐字相同，且六枚 kind 专属名词（`spec` · `plan` · `charter` · `downstream author` · `implementer` · `phase author`）在这一块里零出现：填回被删的那一对（`spec` / `downstream author`）的一版会让 `--type plan` 与 `--type overall` 印出「一份 spec 是愿景、由 downstream author 期待」，而整目录零出现扫描与「与引擎那份不同集」两条都判不到它；断言落在那两块的不同集上 —— 入口那一块与引擎那份副本 `docs/judging/criteria.ts#SEVERITY_RUBRIC` 不同集（两档判的是文档面的事，与代码面 rubric 的行不逐字相同），不判「入口携带」这个动作本身；且不重复 `branches/` 的类型专属内容
- 臂：一侧一条，引擎那一侧住同波 — checkable: `self-review-obligations.test.ts` 按整目录扫描判零出现、并按两处字面判在场（那一臂的判域是整个 `packages/kairos/skills/cdd-docs-review/`，不是入口一份）；引擎那一侧的 band 断言（四个文档面 shell 里 `Calibrate findings by real severity` 零出现、代码面两个 shell 仍在）住 `render.test.ts`，与它判的那一行同在 Task 10
- 复核引擎那一行（只读，不写）：`templates.ts#DOCUMENT_CRITERIA` 是指针、`carries the shared severity calibration` 零出现 — checkable: 该句逐字读一次即得，本任务不在 `templates.ts` 或 `render.test.ts` 里写任何字节（一波一个写者）

#### Acceptance
四个文档面的 shell 里那一行是指针（同波由 Task 10 交付）、代码面两个 shell 仍带 `docs/judging/criteria.ts#SEVERITY_RUBRIC`；procedure 带文档面**那一整块**（开场 · 两档 · tail）与它的判据，两个槽填的是那一对通用名词（`document` · `reader`）、六枚 kind 专属名词在块里零出现、同一块在四份 shell 上逐字相同，且那一块与引擎那份副本不同集；随包目录 `packages/kairos/skills/cdd-docs-review/` 里按整目录扫、逐片段报的那三个片段零命中（判域是这三个片段，三片段之外的同义句在散文面改），入口一句与四份类型文件各自的指向句在场，本文件写的三份类型文件与入口各有自己的字节（`plan.md` 的字节归同波的 Task 10 —— 一份文件一个写者），既有断言按新字节重锚而不删。

#### DependsOn
9

### Task 13: 引擎 · 路线是唯一的指令（#614）

#### Objective
派发时命令与目标不等于路线头（`next:` 点名的那一条）⇒ 拒付，无旗标、无通道；这条判据是**派发前那一个封闭集合里的一行** —— `route` 落进 `run/gate/preflight.ts#STRUCTURE_ROWS`，于是名字面、判序、`CDD_BLOCKED_GATES` 与随包那份逐行名单里各有一份，且**同批得到一条自己的腿**（只把名字写进类型与数组、不写腿，`PreFlight.#judge` 会在派发前抛 `has no leg`，那一版不做）；判据只有**一处判断**：命令或目标不是头点名的那一步 —— 含「头正是那条未修 review 欠下的 fix」这一形态 —— ⇒ 拒付，词取 `not-your-turn`（头没有点名任何一步时这一行不判，见 `Produces`）；`pending-fix` 与 `split` 仍各住自己的面（前者是 `reason:` 那一行的路由词、后者是波门那一枚），这一行答在它们之前，既不接管也不改写它们。并补上「一轮改了自己的目标文档却未完成」那一支漏掉的重新记账（`run/advance/lifecycle.ts#Lifecycle.#bindReviewed` 已覆盖完成那一半），让 §7 那个环在这一支上也消掉。

#### Files
packages/cdd-engine/src/run/gate/preflight.ts（`route` 那一行的腿 · `PreFlightContext.route` 那一格 · `PreFlightReason` 的 `not-your-turn` · `STRUCTURE_ROWS` 加入这一枚） · packages/cdd-engine/src/run/advance/reads.ts（`PreFlightContext` 的唯一装配处：路线头那一格在这里交出） · packages/cdd-engine/src/run/advance/lifecycle.ts（`#bindReviewed` 的早退收窄到「改了目标文档却未完成」那一支；今天已覆盖的那两类不动） · packages/cdd-engine/src/surface/words/words.ts · packages/cdd-engine/src/run/gate/__tests__/gate.test.ts · packages/cdd-engine/src/run/advance/__tests__/advance.test.ts · packages/cdd-engine/src/surface/words/__tests__/words.test.ts · packages/kairos/skills/cdd-dev/SKILL.md · packages/kairos/tests/skill-surface-consistency.test.ts

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §7 — 命令与目标不等于路线头即拒付，无偏离通道
- 规格 §7 — 「你现在不在那一步」是一个判据，不是几个补丁（§7「覆盖不完整」那一条的收句）：这一句只说覆盖已经收成一条规则、不重列今天分散的那些判据（那张清单规格已删）；三个答案此后各住自己的面 —— `route` 在本任务新增的这一行、`split` 在波门、`pending-fix` 是 `reason:` 那一行的路由词（`run/advance/next.ts#DISPATCH_REASON`），字面与印面都不换
- 规格 §7 — 这一支拒付的词域是派发前那一个封闭集，印在既有那条拒绝面上、不新开一个面，而 `reason:` 那一行只印路由的词
- 规格 §7 — 一条执行不了的路线头是流程缺陷的证据，不是绕过的理由
- 规格 §7 — 一轮改了自己的目标文档时，终态包含「重新记账」这一动作本身
- 规格 验收「事实 · 路线」— 三臂（波不符 / 未修 review 独占 / 命令与头不符）+ 一臂（fix 之后再派发不被 doc-drift 拒）+ 同屏臂（`refused:` 与 `reason:` 各取自己的词域，互换即红）—— 本任务读那句「`split` 与 `pending-fix` 的两条判据收进同一条规则」作「派发边界上一个判据」：它说的是判据的覆盖面收成一条，不是把两个答案搬进 `route`，两个答案仍各住自己的面（上一条）；两条都要点明 `pending-fix` 是**路由词**、不是拒付词（`refused:` 上零出现）

**树上符号（不进入 `U`）**

- `run/gate/preflight.ts#PreFlightContext` · `run/advance/reads.ts#AdvanceReads.preflight` · `run/advance/pipeline.ts#Pipeline.hopOf` —— 路线头的那一格、它唯一的装配处与读处（`PreFlightContext` 今天没有这一格，格是 `type` / `slug` / `op` / `cycle` / `attempt` / `cutover` / `inflight` / `graph` / `planLedger` / `doc` / `frozen` / `rows`）
- `run/gate/preflight.ts#PreFlightGateName` · `PRE_FLIGHT_GATE_NAMES` · `STRUCTURE_ROWS` —— 派发前那道封闭集合：名字面与判序是同一份（`PRE_FLIGHT_GATE_NAMES` 由 `STRUCTURE_ROWS` 与 `ROW_STATIONS` 拼出，`PreFlight.rowsOf` 再按面筛，`PreFlight.applies` 对新行兜底 `return true`）；`route` 落进 `STRUCTURE_ROWS`、判序排在 `plan-freeze` 之前（树的既有各行走完再判请求与头的匹配），名字因此在名字面、判序、`CDD_BLOCKED_GATES` 与随包那份逐行名单里各有一份 —— `PreFlight.#judge` 末行对没有腿的行抛 `has no leg`，所以这一行**必须**同批落一条腿（只加类型与数组的那一版在每一次派发上都崩）
- `run/gate/preflight.ts#PreFlightReason` · `PRE_FLIGHT_REASONS` —— 派发前拒付的理由词域与它的运行期配对（两侧逐项同序），这一支取其中的 `not-your-turn` 一枚（规格 §7 写死这个字面）；`surface/words/words.ts#refusalWords().reasons` 是那个封闭集的句子表（键集与 `PRE_FLIGHT_REASONS` 逐项同序），新词在那里得到它唯一的一句
- `run/advance/lifecycle.ts#Lifecycle.lineRefusalOf` · `run/advance/line-rows.ts#LineRows.elsewhereOf` · `run/advance/drift-station.ts#DriftStation.elsewhereOf` —— 线腿那一个既有拒付点（只读，不在本任务的写面上）：它的入口正是「请求的命令与头不一致」，而路线那一行答在派发之先，因此命令或目标与头不符的请求此后走不到这一处（头没有点名任何一步时路线那一行不判，这类请求照旧走到这一处 —— 两支不相抵）；`pending-fix` 在这一处印不出来的后果写在本条上 —— 它此后是 `reason:` 那一行的路由词（`DISPATCH_REASON` 与 `next:` 的渲染一字不动），漂移两行（`doc-drift` / `brief-drift`）与闭合行不受影响
- `run/advance/next.ts#DISPATCH_REASON` —— `reason:` 那一行的封闭词域（路由的词）；`pending-fix` 与 `split` 是它声明的两枚，字面与印面都不动
- `run/gate/preflight.ts#PreFlight.settle` —— 拒绝记录的唯一写点（`surface/render/board.ts#BoardView.#refusalRows` 读的就是它），路线判据的记账同批走这一处
- `packages/kairos/tests/skill-surface-consistency.test.ts` ⑲ —— 随包发布的名单臂：它把 `packages/kairos/skills/cdd-dev/SKILL.md` 里 `CDD_BLOCKED_GATES` 那一句的逐行名单钉成集合相等，而那个集合由 `PRE_FLIGHT_GATE_NAMES` 派生 —— 新名字一进封闭集合，这一处必须同批改
- `run/advance/lifecycle.ts` —— 一轮 write 之后记账的那一处

#### Produces
路线判据是**派发前那一个封闭集合里的一行**：`run/gate/preflight.ts#STRUCTURE_ROWS` 的 `route`，判序在 `plan-freeze` 之前，腿是同批新增的那一条（腿、类型、数组与名单是一次改动 —— 只加名字不写腿的那一版让 `PreFlight.#judge` 抛 `has no leg`）。**一处判断，比较面是一个二元组 `(op, 目标类型)`**：头那一侧先折成这对 —— 折叠只住一个点：`run/advance/reads.ts#AdvanceReads.#routeHeadOf` 调 `run/advance/lifecycle.ts#Lifecycle.opOf` 把 hop 折成 `op`，目标类型取 `run/advance/next.ts#NextHop.target` 的 `RouteTarget.type`；请求那一侧是 `run/gate/preflight.ts#PreFlightContext` 的 `(op, type)`。两半**任一不等** ⇒ 拒付 —— 含「头正是那条未修 review 欠下的 fix」这一形态 —— 词取 `run/gate/preflight.ts#PreFlightReason` 的 `not-your-turn`（新一枚），印在既有那条拒绝面的尾格（`refused: <op> <cycle>·a<attempt> route · not-your-turn`），记账走唯一写点 `run/gate/preflight.ts#PreFlight.settle`。另外两处词面各归各家、本任务不改写：`pending-fix` 是 `run/advance/next.ts#DISPATCH_REASON` 声明的路由词（`reason:` 那一行照旧），`split` 是波门那一枚（波板面照旧）；两半都与头一致时这一行放行，波门照旧判 `split`。只比 `op` 的版本在两个**镜像**上放行：头点名波 `{1,2}` 上的 `review` 而请求是 `review --type branch`（折后 op 同为 `review`），或头是 `branch-review` 而请求是波上的 review —— 两次都是命令相同、目标不同，目标那一半因此必须比。目标那一半只比**类型**、不比 `RouteTarget.id`：波的身份（`{1,2}` 与 `{3}` 之分）仍归波门 `split`，这一行不接它。路线头**有了自己的一格**：`run/gate/preflight.ts#PreFlightContext` 新增 `route: RouteHead | null`（即 `{ op: RoundOp, type: TargetType }` 的折后投影），由 `run/advance/reads.ts#AdvanceReads.preflight` 从 `run/advance/pipeline.ts#Pipeline.hopOf(frame.pipeline)` 一次读出、在唯一装配处 `run/advance/reads.ts#AdvanceReads.#routeHeadOf` 折好并装进那一格，`route` 那一行的腿只读折好的那一对值、不另立第二个读处（它也不自己折 —— `run/gate` 不 import `run/advance`）。**比较之前先把两个词域折一次**：头那一侧是 `run/advance/next.ts#Hop`（`implement` · `review` · `branch-review` · `fix`），请求那一侧是 `run/ledger/identity.ts#RoundOp`（`implement` · `review` · `fix`），两边只差 `branch-review` 一个词 —— 折算只住 `run/advance/lifecycle.ts#Lifecycle.opOf` 这一处（`branch-review → review`，树上既有那一次折算），路线那一行的腿调它再比，不新增第二张映射表；折完之后，`next:` 点名分支评审（头 `branch-review`）与 `review --type branch` 的请求即对上、这一行放行（两半都比：op 同折为 `review`，目标同为 `branch`）。**头没有点名任何一步时这一行不判**（折后那一格为 `null`，即 `route === null`）：终态（头是 `done`，线已闭合）· 面到面的交接站（`handoff`）· 软上限那一行（`soft-cap`，用户裁定）· 失败面（那条头的 `hop.target` 为 `null`，折不出那一对值）都没有可比的一步 —— 这一行判的是「两个具名步之间的不匹配」，没有第二个具名步时它没有可判的东西。`run/advance/reads.ts#AdvanceReads.#routeHeadOf` 在 `hop.hop === null` 或 `hop.target === null` 时交 `null`，因此 `route === null` 就是「头没有点名任何一步」这一件事，不是装配读不到的第二义；折前那两支只在步骤 1 的夹具里读（那里读的是进入折叠前的事实），腿读到的是折好的一对值或空。这一支不开偏离通道：那些请求照旧走到线腿与波门的既有答案上（`run/advance/next.ts#DISPATCH_REASON` 的 `face-closed` 一族与波门的 `split`），今天被拒的请求一条都不会因此变得可派发；`target` 为 `null`（面从未进入，或一条裸终态）同理不比对。`route` 也进 `CDD_BLOCKED_GATES`：它打印派发前锚，那一集由 `PRE_FLIGHT_GATE_NAMES` 减去 `OWN_FACE_ROWS`（`graph` / `plan-ledger`）与 `DECLARE_ONLY_ROWS`（`plan-freeze`）派生，派生式与它的等式臂都不改字。`refused:` 那一面与 `plan-freeze` 不是一个面：`plan-freeze` 在 `refused:` 里零出现、派发前唯一的可见面是 `checked:` 那一行（§5.1）；拒付的词住 `refused:` 的尾格、路由的词住 `reason:`，两处不共用一格。改了自己目标文档的一轮在结算时**重新记账**：绑定点只有一个（`run/advance/lifecycle.ts#Lifecycle.#bindReviewed`），它今天已为「`fix` 轮改了自己那份判定文档且完成」绑定它产出的摘要，本任务只把「改了却未完成」那一支补上（`!completed` 的早退收窄成「完成，或本轮提交动过它判定的那份文档」），`implement` 轮与没动过那份文档的 `fix` 轮仍不绑；因此其后一次派发不再答 `doc-drift`。随包发布的那份门行名单同批加入 `route` 一枚（`CDD_BLOCKED_GATES` 由 `PRE_FLIGHT_GATE_NAMES` 派生，那份名单逐行钉住它）。

#### Steps
- 路线头成格、`route` 接上一条腿：`run/gate/preflight.ts#PreFlightContext` 新增 `route: RouteHead | null`（即 `{ op: RoundOp, type: TargetType }` 的折后投影），由 `run/advance/reads.ts#AdvanceReads.preflight` 从 `run/advance/pipeline.ts#Pipeline.hopOf(frame.pipeline)` 一次读出、在唯一装配处 `#routeHeadOf` 折好，并在那一处的对象字面量里装配；`STRUCTURE_ROWS` 加入 `route` 一枚（判序在 `plan-freeze` 之前），`PreFlight.#judge` 的分派表同批出现 `route` 那一支 — checkable: 一条夹具给出头域的真实四种（implement / review / branch-review / fix）**加**「没有点名任何一步」一支（`hop === null`、不是空串）；`pnpm exec tsc --noEmit -p packages/cdd-engine` 零错（装配处漏一格即红）；一条遍历臂：`PreFlight.rowsOf(type, { graph })` 的每一枚成员都能被 `vet` 走到、不抛 `has no leg` —— 只把名字写进数组、不写腿的那一版在这一条上红；**折算只在一处**的检查：`branch-review` 折成 `review` 这件事全树只住 `run/advance/lifecycle.ts#Lifecycle.opOf`（`run/advance/next.ts#NextRoutes.hopOf` 只产 `branch-review` 这个名字、不折），路线那一行的腿调它、不内联第二个词面 —— 另起一张 `branch-review → review` 映射表即红
- `route` 那一条腿与它的答案：头折成 `(op, 目标类型)` 之后与请求的 `(op, type)` **两半任一不等** ⇒ 拒付 `not-your-turn`（只比 `op` 的版本放过两个镜像 —— 波上的 `review` 而请求 `review --type branch`、头 `branch-review` 而请求是波上的 review，折叠后 op 相同、目标不同；目标那一半只比类型，`RouteTarget.id` 不参与，波的身份归波门 `split`）。词与印面：`PRE_FLIGHT_REASONS` 与 `surface/words/words.ts#refusalWords().reasons` 同批各加这一枚，两侧键集逐项同序、句子只住一处；`route` 是 `STRUCTURE_ROWS` 的行，`surface/words/words.ts#Words.refusalRow` 对它交回行名本身（结构腿的词就是它的名字），`refusalWords().stations` 不为它加句）；两半都与头一致 ⇒ 这一行放行，波门照旧判 `split`；一个请求压在一条未修 review 欠下的 fix 上而它要的不是那一步 ⇒ 同样落 `route · not-your-turn`（`pending-fix` 此后只作 `reason:` 那一行的路由词，`run/advance/next.ts#DISPATCH_REASON` 一字不动）。拒付的记账落在唯一写点 `run/gate/preflight.ts#PreFlight.settle`，`refused:` 行照旧由 `surface/render/board.ts#BoardView.#refusalRows` 读出 — checkable: 三臂各一条（命令与头不符 → `refused:` 行的 `station` 格 `route`、尾格 `not-your-turn` / 波不符 → 波门判 `split`、`refused:` 上零出现 / 未修 review 欠下的 fix 而请求不是那一步 → `route · not-your-turn`，与 `reason:` 那一面的 `pending-fix` 不同面）；**词域对齐臂**（同一条折算的两端各判一次）：头为 `{ hop: "branch-review", target: { type: "branch" } }`、请求 `{ op: "review", type: "branch" }` ⇒ 这一行放行、`refused:` 上零出现；同一夹具把头换成 `{ hop: "review", target: { type: "wave", id: "1,2" } }`、请求换成波实现 ⇒ 拒付 `not-your-turn`；**目标臂**（比较面那两半各判一次，与词域对齐臂成对）：头 `{ hop: "review", target: { type: "wave", id: "1,2" } }` + 请求 `{ op: "review", type: "branch" }` ⇒ 拒付、`refused:` 尾格 `route · not-your-turn`（只比 `op` 的版本在这一臂上放行）；它的邻臂 = 头 `{ hop: "branch-review", target: { type: "branch" } }` + 同一请求 ⇒ 放行、`refused:` 零出现；**无头臂**：折后 `route === null` 的三支（终态 `done` · 交接站 `handoff` · 失败面（头自己的 `hop.target` 为 `null`，折不出那一对值））各一个请求 ⇒ 这一行放行、`refused:` 上零出现，同一请求在线腿与波门上的既有答案不变（不因这一行不判而变得可派发）；**同屏臂**：同一棵树上 `refused: <op> <cycle>·a<attempt> route · not-your-turn` 与 `reason: <路由词 | (none)>` 同时在场、两格字不同、各自取自自己的词域，把两处的词互换即红 —— `PRE_FLIGHT_REASONS` 的集合相等臂与 `refusalWords().reasons` 的键集臂只判词域同集、判不到这一件；`pnpm exec tsc --noEmit -p packages/cdd-engine` 零错（`PreFlightVerdict.reason` 上只可能是 `PreFlightReason` 的成员，`DispatchReason` 不在这一处），`surface/words/__tests__/words.test.ts` 的键集臂在新集合上绿，且 `run/gate/__tests__/gate.test.ts` 里那条「观察到的理由词集等于 `PRE_FLIGHT_REASONS`」的既有臂按新集合重锚 —— `route` 的拒付臂入列、断言不删
- 两条次序臂：一个既与头不符、所在波也不对的请求 → 答案 `not-your-turn`（路线那一行在派发之先答完），把同一条请求改成与头一致 → 由波门判 `split`；一个请求压在一条未修 review 欠下的 fix 上 → `route · not-your-turn`，把它换成那条 `fix` → 放行 — checkable: 两条各一条夹具，`not-your-turn` · `split` · `pending-fix` 三个词两两不同字，且 `pending-fix` 只出现在 `reason:` 那一面
- 名字一进 `STRUCTURE_ROWS`，同批改随包发布的那份逐行名单：`packages/kairos/skills/cdd-dev/SKILL.md` 里 `CDD_BLOCKED_GATES` 的锚句之后、收句之前加上 `route` 一枚（次序照 `PRE_FLIGHT_GATE_NAMES` 的顺序），排除行 `graph` / `plan-ledger` 仍不进名单；`packages/cdd-engine/src/surface/index.ts` 的派生式只读、不在本任务的写面上（`Files` 不列它）—— `route` 是会打印派发前锚的行，进 `STRUCTURE_ROWS` 就自动进 `CDD_BLOCKED_GATES`，那一处与它的等式臂（`packages/cdd-engine/src/surface/__tests__/blocked-gates.test.ts`）都不改字，本步只确认新集合成立 — checkable: `pnpm -C packages/kairos exec vitest run tests/skill-surface-consistency.test.ts` 退出 0（⑲ 是那条集合相等臂），名单含 `route`、不含两个排除行；`pnpm -C packages/cdd-engine exec vitest run src/surface/__tests__/blocked-gates.test.ts` 退出 0
- 重新记账：先读现状，再只补缺口 —— 既有 `run/advance/lifecycle.ts#Lifecycle.#bindReviewed` 已为「`op` 是 `review` 或 `fix`、本轮完成（`targetAction` 为真）」的轮绑定它产出的摘要（文档线绑正文投影 `doc_hash`、波线绑 brief 投影），其中 `fix` 轮另要求本轮自己的提交动过它判定的那份文档（`touched !== false`）—— `review` 轮不读 `touched`，没有动过那份输入的 `review` 照旧绑定；`implement` 轮不绑定。所以「改了自己判定文档且完成」那一类今天就被接上；**不覆盖**的其余轮次分三类，缺的只是第三类，本步只补它 —— ① `implement` 轮：它不判任何输入，`#touchedOf` 连测量都不做，绑定无从谈起 · ② `fix` 轮自己的提交没动过那份文档（`touched === false`：绑当前字节会把轮外移动记成已读、关掉一条没人读过的线）· ③ 改了自己判定文档却**没完成**的 `fix` 轮：`!completed` 的早退让本轮之前的摘要留在记录里，其后一次派发仍答 `doc-drift` —— §7 那个环只在这一支上还剩。第三类的补法是把那次早退收窄成「完成，或（`op` 为 `fix` 且本轮提交动过它判定的那份文档）」，①② 两类一字不动，**绑定点仍只有这一处、本相位不新增第二个**；`#bindReviewed` 的 docstring 里「withheld its target action … binds nothing」那一句同批改口成它此后判的两态 — checkable: **覆盖态**一条夹具（文档线的 `fix` 轮改了目标文档且完成 → 其后一次派发不被 `doc-drift` 拒）：这一条今天即绿，钉的是既有那一半不回退；**不覆盖态**一条夹具（同一形状的 `fix` 轮改了目标文档而 `targetAction` 为 false → 其后一次派发不被 `doc-drift` 拒）：这一条在改动前红、改动后绿
- 线腿其余各支一字不动：漂移站的那两行（`doc-drift` / `brief-drift`）与闭合行、`split` 的词与印面都不换；`reason:` 与 `run/advance/next.ts#DISPATCH_REASON` 也不换（`pending-fix` 仍是那里的路由词，只是线腿那一处不再印它）— checkable: 既有断言全绿，本任务不新建测试文件
- 一条臂钉住「无偏离通道」：没有任何旗标能让上一条拒付变成放行 — checkable: 对路线判据逐一试既有旗标（`--cutover` 只接管记录，不放行路线）

#### Acceptance
路线与头不一致（命令或目标类型任一不等）一律拒付且无通道 —— 比较面是 `(op, 目标类型)` 一对值，只比 op 的版本会在两个镜像上放行；拒付的词取 `run/gate/preflight.ts#PreFlightReason` 的 `not-your-turn` 一枚（`reason:` 那一行仍只印路由的词、`DISPATCH_REASON` 不动）；这条判据是 `run/gate/preflight.ts#STRUCTURE_ROWS` 的 `route` 一行 —— 一条腿、一个拒付词，`CDD_BLOCKED_GATES` 与随包名单里各有它一份；`split` 仍由波门作答、`pending-fix` 仍是 `reason:` 的路由词，两条的字面与印面不变；路线头是 `run/gate/preflight.ts#PreFlightContext` 的一格、由 `run/advance/reads.ts#AdvanceReads.preflight` 装配，两个词域先经 `run/advance/lifecycle.ts#Lifecycle.opOf` 折一次再比（折算只住那一处），目标那一半读 `RouteTarget.type`、只比类型（波身份归波门 `split`）；`refused:` 与 `reason:` 同屏时各取自己的词域（互换即红）；改过目标文档的一轮能被下一次派发接上 —— 既有那一半（`fix` 轮改了且完成）与本次补的那一支（改了而未完成）各有一条臂，后者在改动前红；绑定点仍只有 `run/advance/lifecycle.ts#Lifecycle.#bindReviewed` 一处；随包发布的那份门行名单同批加入 `route`（`packages/kairos/tests/skill-surface-consistency.test.ts` 的 ⑲ 是它的臂），引擎与 kairos 两套件全绿；头域夹具与两条次序臂全绿（含目标臂一对、词域对齐臂一对与无头臂 —— 折后 `route === null` 的三支各自放行、`refused:` 零出现） —— 封闭集与 `refused:` / `checked:` 面住 `run/gate/__tests__/gate.test.ts`，重新记账的 `doc-drift` 臂住 `run/advance/__tests__/advance.test.ts`（两处都是既有文件，不新建测试文件）。

#### DependsOn
10

### Task 14: 引擎 · notes 的正文出格（表后的观察块）

#### Objective
`notes` 的**正文**不再留在 `轮次` 那一格里：它成为表后的一个观察块（一行一条、按行标签分组），于是同一块板在 `standard` 与 `full` 下逐行同宽 —— 原先把这一步写在 T4 里，而 T4 的波已闭合，后续工作按纪律进新任务。

#### Files
packages/cdd-engine/src/surface/render/board.ts · packages/cdd-engine/src/surface/words/words.ts · packages/cdd-engine/src/surface/render/__tests__/render.test.ts

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §3.3 — `notes` 的计数与正文：计数在 `full` 印（`notes +M`，零条零字节，读不到 `notes ?`），正文是表后的观察块、不是格内字节
- 规格 §3.3 — 观察块的格形带 `·a<attempt>`（与 `stuck:` 同形）
- 规格 §3.3 — 观察块的行序：行标签的显示序，行内按 `(cycle, attempt, op)`（与事实块同一个序，§3.2）—— 排序键必须是格首读得到的那一串，缺 `attempt` 那一格时同一 `(row, op, cycle)` 上的两条笔记会印成两行同字节
- 规格 §1.1 — 全序：表区 → 章程不可读说明 → `stuck:` → **notes / artifact 观察块** → 契约行 → 图例
- 规格 验收「渲染 · 计数」·「渲染 · 节点板列集」— 两档行宽相等、`notes` 不在 `standard` 出现

**树上符号（不进入 `U`）**

- `surface/render/board.ts#BoardView.#roundsCell` · `#segmentTailOf` —— 正文当前拼在 token 里的那一处
- `surface/words/words.ts#boardWords().tokens` —— `notes` 与 `count` 两个模板

#### Produces
`轮次` 格不再含正文（`${bodies}` 退场，留降级记号与 `notes +M`）；表后多一族观察块（有正文才印，按行标签分组、组内按 `(cycle, attempt, op)` —— 与事实块同一个序，格形带 `·a<attempt>`）；同一块板 `standard` 与 `full` 逐行同宽；`surface/render/board.ts#BoardDisplay` 的 `detail` docstring 里 `brief` 的族集同批改口（`brief` 族集的第二处，与 Task 7 同波 —— 那一处写帮助字，本任务写这一处，两处取同一份字面）。

#### Steps
- 把正文从 token 里摘出，改由表后的观察块印 — checkable: `standard` 与 `full` 的同一块板逐行等宽（两臂）
- 观察块的格形与位次按 §1.1 / §3.3（位次这一处只指向那一条全序，本处不重述）— checkable: 一份 notes 正文与卡点同屏的 `--detail full` 节点板上，`stuck:` 段的最后一行之后紧跟以 `notes:` 开头的块、块之后是 artifact 观察行与三行契约面（与 Task 4 的「表区两档逐行同宽」那一条成对；只判无 notes 的树那样的臂恒绿，不得作为这一族的落法）；行内序臂 = 同一 `(row, op, cycle)` 上两次尝试的两条笔记按 `attempt` 先后印成两行、字节不同（缺这一位会印成两行同字节的格）
- `surface/render/board.ts#BoardDisplay` 的 `detail` docstring 的 `brief` 括注按 §1.3 的行族表改口：点名的族是板头 · 结论段 · 契约行 ·（程序板）`done` 尾行 ·（程序板）章程不可读说明，标「不印」的族（表头 · 相位表 · 事实块 · notes 观察块 · `stuck:` 段 · artifact 观察行 · `missing:` · 图例）一个都不点，字面与 Task 7 写的 `detail.help` 同一份 — checkable: 该 docstring 的字节按同集判据判（缺一族红、多一族红），与 `cdd board --help` 那一行取同一份字面（两处任一处漂移即红；扫两处的那条臂住 Task 7，本任务负责这一处的字节）
- `notes` 计数三支（非零 / 零条零字节 / 读不到 `?`）— checkable: 三臂
- 既有 `render.test.ts` 的 notes 臂按新字节重锚，不删断言 — checkable: 既有断言全绿

#### Acceptance
正文不在任何格里；两档同宽；观察块的位次与格形按 §1.1 / §3.3；行内序按 `(cycle, attempt, op)`（与事实块同一个序，同一 `(row, op, cycle)` 的两次尝试两行不同字节）；`notes` 计数三支各一臂；`BoardDisplay` 的 `detail` docstring 与 `cdd board --help` 的 `brief` 括注同字、且与行族表同集。

#### DependsOn
6

### Task 15: 引擎 · 路径的基一通到底

#### Objective
凡带着路径跨过引擎边界的地方，给的都必须是**仓库相对坐标**：`## Round context` 的输入格与输出格、`WORKSPACE_DIR`、载体里的路径字段、台账坐标、引擎自产的 report / evidence / log / handoff、提示正文里点名的相对地点，以及命令行上收路径的每一个旗标（树上是 `--plan` · `--spec` · `--reviews`；`--tasks` 收的是任务号、`--overall` 是 `--spec` 的目标值、rulings 是 round context 的格，三者都不是路径旗标）。今天这一页是「输入格是路径、两个输出格是裸文件名」，而裸名不是更短的写法、是另一个基 —— 子轮按 cwd 解析它，载体落在仓库根，引擎却读 `<WORKSPACE_DIR>/<name>`，于是同一个机制在一夜里出三次形态不同的错（`UNREAD` 一次、脏树两次）。这一格不是孤例而是**一整类**，所以本任务交付的是「一条基 + 一张清单 + 一组从真面走的臂」，不是两行补丁。

#### Files
packages/cdd-engine/src/run/advance/reads.ts（`AdvanceReads.#sceneOf` 的两个输出格） · packages/cdd-engine/src/run/dispatch/values.ts（路径格的折叠面） · packages/cdd-engine/src/surface/commands/declare.ts（收路径的旗标声明面，只读审计） · packages/cdd-engine/src/run/advance/__tests__/reads.test.ts · packages/cdd-engine/src/run/dispatch/__tests__/dispatch.test.ts

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §7「路径的基只有一个（仓库根）」—— 跨边界带路径的每一处都折到这条基；三件同时成立（渲染前折 · 读写同一串字节 · 臂落在真面）；命令行那一面的臂是同一棵树两次派发、提示逐字节相同

**树上符号（不进入 `U`）**

- `run/advance/reads.ts#AdvanceReads.#sceneOf` —— `reportPath` 与 `handoffPath` 给的是 `ArtifactIdentity.nameOf(...)` 的裸名，而同一对象里 `evidencePath` 已是 `workspace.relOf(...)`
- `run/dispatch/values.ts#DispatchValues.compose` —— 每个路径格都经 `#rel` 折到仓库基；`#rel` 对相对值原样通过（于是裸名照裸名发出去 —— 折叠函数是纯的，不负责发现第二个基）
- `run/advance/__tests__/reads.test.ts#wire` —— 已有从真装配取提示的路（`dispatchFrame` 的 `args`）
- `run/dispatch/__tests__/dispatch.test.ts` 的 `scene()` —— 手搓 scene 的夹具：它给的是绝对路径，所以「生产给裸名」这一格从来没被真钉过

#### Produces
`#sceneOf` 的两个输出格与 `evidencePath` 同一条产法（`workspace.relOf(nameOf(...))`）；**一张清单**：`compose` 的每个路径格点名它的生产者与它给的基，`compose` 之外的每一处跨边界路径（载体路径字段 · 台账坐标 · 引擎自产路径 · 旗标收路径 · 提示里的相对地点）各占一行，写明「生产者 → 基 → 臂住哪」；本任务之后清单里**没有一行是裸名**。臂分三层：真装配的提示逐格断言前缀 · 同一棵树以绝对与相对路径各派发一次的提示逐字节相同 · 手搓 scene 的旧夹具改成与生产同形（否则它继续证明一件不成立的事）。

#### Steps
- 两个输出格改成 `workspace.relOf(nameOf(...))`，与 `evidencePath` 同形 — checkable: 一份真装配的提示里 `OUTPUT_HANDOFF` 以 `WORKSPACE_DIR + "/"` 起首
- 从真装配取的臂：解出 `## Round context` 的格值，对**每一个路径格**（输入与输出各格）断言「以 `WORKSPACE_DIR` 或 `docs/` 一类仓库相对坐标为前」 — checkable: 回退生产代码时这条臂必红（回退后它读到裸名）
- 命令行那一面的臂：同一棵树，`--plan` 以绝对路径与相对路径各派发一次，两份提示逐字节相同 — checkable: 两次的提示 `toBe` 相等；把某一条旗标的归一化拆掉 ⇒ 两串不同
- 清单审计：把 `compose` 的路径格与 `compose` 之外每一处跨边界路径写成一张表（格名 · 生产者 · 基 · 臂），逐行对上源代码里的真实读数 — checkable: 表的行集与源代码里出现的路径格**集合相等**（多一行少一行都红），且没有一行的「基」是「调用方的 cwd」
- 清单的**成员判据**是「这一格的值被装配面折到仓库基」—— 判据落在一处声明（`values.ts` 里那张路径格名单，或等价的单一来源），**不得**用 layout 的 `path: true` 位：那一位的意思只是「这个值点名的文件必须存在」（`target-absent` 唯一读它），而四个输出格里 `OUTPUT_REPORT` · `OUTPUT_EVIDENCE` · `OUTPUT_HANDOFF` 与 `WORKSPACE_DIR` 都不带那一位（引擎写它们，派发时它们还不存在）—— 用它当判据会恰好漏掉本次事故的那四格，让一条臂在它点名的违规上变绿 — checkable: 名单取自那一处声明；把某一格从名单里删掉 ⇒ 臂红；把 `path: true` 当判据的那一版 ⇒ 名单缺这四格，臂必须红
- 手搓 scene 的夹具与生产同形（`reportPath` / `handoffPath` 给绝对路径 —— 与 `#sceneOf` 的产出同形），并在报告里写明它原先掩住了什么 — checkable: 把生产代码回退成裸名时，这一处夹具**不再**是唯一能拦住的东西（真装配那条臂先红）
- 事故族按事实记进 `docs/kairos/records/p54.md`（三次：`UNREAD` 一次、脏树两次；根因一格 = 两个输出格给了第二个基），不改既有三条 `delivered-as` — checkable: 记录那一处点名根因与三次形态

#### Acceptance
真装配产出的提示里每个路径格都以仓库相对坐标为前；回退生产代码时那条臂变红；同一棵树绝对/相对两次派发的提示逐字节相同；清单表的行集与源代码里的路径格集合相等、无一行以 cwd 为基；手搓夹具与生产同形并说明它原先掩住了什么；记录里写的是根因不是现象；本轮不动任何 `docs/kairos/specs/**`

#### DependsOn
13

### Task 16: 消费面 · 冻结面是连续区间，不是保留节集合

#### Objective
两个消费面句子把冻结面写成「整块的保留节集合」（`Objective` 与 `DependsOn` 在内），而规格 §5.1 与交付的 `TaskBlocks.frozenFaceOf` 都是**从块标题行到块末的一次连续取字节** —— 读作身份时，那两句只冻结七节的字节，于是标题行或节间的编辑在读面上「未被动过」，而同一轮自己的产出校验会拒。这是一处**消费者会照它做错事**的句子，不是措辞偏好。

#### Files
packages/kairos/skills/cdd-docs-review/branches/plan.md · packages/kairos/skills/cdd-plan/SKILL.md

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §5.1 · 验收 `事实 · 冻结` —— 冻结面是从块标题行到块末的一次连续取字节；`TaskBlockGrammar.RESERVED` 与它不相干（那一份只被解析期的重复键断言读）

**树上符号（不进入 `U`）**

- `docs/grammar/task-blocks.ts#TaskBlocks.frozenFaceOf` —— 返回那一段连续区间
- `packages/kairos/skills/cdd-docs-review/branches/plan.md` 与 `packages/kairos/skills/cdd-plan/SKILL.md` —— 写明「whole reserved-section set」的那两句

#### Produces
两处句子按**连续区间**写（点明它从块标题到块末、不按保留节过滤），并保持它们对读者的作用：告诉人「这块不能改」与「差记在哪」；`grep-sweep-regression` 的形状扫描仍为零（不引入引擎内部名、不相位数）。

#### Steps
- 两处句子按连续区间改口，保留各自的上下文与语气 — checkable: 两份文件里 `reserved-section` 不再作为冻结面的身份出现（`whole reserved-section set` 一形零出现）
- 复核第三处消费面（`cdd-dev`）是否也有同句；有则同批 — checkable: 三个 skill 目录对「冻结面」的表述同一句、不各说一半
- 形状扫描 — checkable: `packages/kairos/tests/grep-sweep-regression.test.ts` 绿（技能面零引擎内部名、零相位数）

#### Acceptance
两份（必要时三份）skill 文件对冻结面只有一个说法（连续区间）；`whole reserved-section set` 零出现；形状扫描绿；不改任何 `docs/kairos/**` 与本相位之外的文件

#### DependsOn
13

### Task 17: 消费面 · 四个文档分支各写一句「行动者是谁」

#### Objective
文档面的两档校准是**一把尺**（照它做事的人会不会造出错的东西 / 他自己能不能正确解掉），四个文档 type 之间的差别只在**那个人是谁**。于是：入口只写一次两档定义（不动一个字），四个分支各写一句实例 —— 阈值不分叉，行动者按 type 落地。这与代码面 `REVIEW_BODY_TEXT` 按 kind 填 `{artifact}` / `{audience}` 两个槽是同一个形状：一处声明、按 type 填槽。

#### Files
packages/kairos/skills/cdd-docs-review/branches/overall.md · packages/kairos/skills/cdd-docs-review/branches/phase-spec.md · packages/kairos/skills/cdd-docs-review/branches/plan.md（**同一波的唯一实现轮**写本块与 T18 `Files` 里的这一份，两处**区域不相交**：本块只写四份分支的「行动者」那一句，T18 只写 append 阈值那一段） · packages/kairos/skills/cdd-docs-review/branches/single-spec.md

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §6 —— 文档面自己的两档（blocker = 照这份文档做事的人会造出错的东西，且本轮说得出他会造错什么；warn = 他自己能正确解掉）；家是 procedure 入口，与类型无关

**树上符号（不进入 `U`）**

- `packages/kairos/skills/cdd-docs-review/SKILL.md` 的 calibration 块 —— 两档定义的唯一家
- `packages/cdd-engine/src/docs/judging/criteria.ts#REVIEW_BODY_TEXT` —— 代码面按 kind 填槽的对照形状
- `packages/cdd-engine/src/surface/render/templates.ts#reviewShell` —— 文档面只印指针（`CALIBRATE_POINTER`）

#### Produces
四个分支各一句：**照这份文档做事的人是谁**，以及**他会造错什么**（phase-spec / single-spec = 实施者会建错一块代码；plan = 派发者会派错一波或把差记错地方；overall = 人会登记错相位、划错范围）。四句互不重复，且都不复述两档定义（只指回入口一句话）。

#### Steps
- 每个 branch 在**既有节内**加一句，不新增任何标题 — checkable: `packages/kairos/tests/skill-anatomy.test.ts` 绿（注册表外的节标题会让它失败）
- 四句各写「谁 · 会造错什么」，不复述两档定义（定义只在入口出现一次） — checkable: 随包散文是英文，探针取字节里真实存在的那一串 —— `the person acting on this document` 在四份 `branches/<type>.md` 里各恰一处、在 `SKILL.md` 的校准块里恰一处（入口那一处是本轮的读面，不写它）；两档的措辞 `blocker` 与 `warn` 在四份分支里零出现（两档的句子只在入口那一块）；任一处探不到或超出即红
- 形状扫描 — checkable: `packages/kairos/tests/grep-sweep-regression.test.ts` 绿（零引擎内部名 · 零相位数 · 零程序史）

#### Acceptance
四个分支各一句、互不重复；两档定义只在入口一处；`skill-anatomy` 与 `grep-sweep-regression` 绿；不改任何 `packages/cdd-engine/**`，不改任何 `docs/kairos/**`

#### DependsOn
15

---

### Task 18: 消费面 · append 的层纪律收紧到「已派发」

#### Objective
append 的层纪律今天写的是「严格晚于**最后一个已记下的**波的层」。它放过了今晚这一类：一个波刚被派发、还没被评审记下，于是新任务按这条规矩可以并进**同一个波**——而那一轮的 implement 记录已经写下了「这一波实现了哪几个任务」，同一个波于是有了两个任务集读数。规则收紧成「严格晚于**最后一个已派发的**波的层」，并写明理由。同一条规则在那一节里有两处陈述 —— 层的起点（`last recorded wave's layer`）与链的起点（`the layer after the last recorded wave`）—— 只改第一处，第二处仍以「最后记下的波」为起点，同一节里就留着两种规矩，因此两处同改。

#### Files
packages/kairos/skills/cdd-plan/SKILL.md · packages/kairos/skills/cdd-docs-review/branches/plan.md（同一个阈值的第三个家 —— 那一句住在 `plan` 分支的差处置段里，本任务同批改口；**同一波的唯一实现轮**写本块与 T17 `Files` 里的这一份，两处**区域不相交**：本块只写差处置段里那一句阈值，T17 只写它自己的「行动者」那一句；`cdd-docs-review` 其余三份分支不在本任务的写面）

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §5.5 的一轮终态（一次派发写下一轮的记录）与 §5.1 的冻结（已闭合的块不接受编辑）—— 两条合起来要求「波的身份在派发那一刻定下来」

**树上符号（不进入 `U`）**

- `packages/kairos/skills/cdd-plan/SKILL.md` 的 `**Appending work**` 那一节 —— 同一条规则的**两处**陈述：层的起点「last recorded wave's layer」与链的起点「the layer after the last recorded wave」
- `packages/kairos/skills/cdd-docs-review/branches/plan.md` 的差处置段 —— 同一条规则的**第三处**陈述，随包面那一份（`whose layer lands strictly later than the last recorded wave`）；改口只落在这一句上，该段的两种处置与其字节不动

#### Produces
三个家的阈值一并改成以「已派发」为准 —— `cdd-plan` 那一节的层的起点写成「严格晚于最后一个**已派发的**波的层」，链的起点写成「从最后一个已派发的波之后那一层往前长」；只改一处，另一处会把同一条链并回刚派发、未记下的那一波。理由仍在层起点那一句里给出（派发的记录已写下那一波的任务集；再并进去 ⇒ 同一个波两个读数）；同时写一句**append 的第一动作**：先落树外的一份草稿（`/tmp` 或 `scratch/`），树干净后一次性写进计划 —— 因为 append 的对象正是一轮正在读的输入，直接改会让那一轮收轮判 `doc-drift`。随包面那一份只改阈值、不改写那一节其余字节：它复述的是同一条纪律，留着旧值就等于随包散文里有两个阈值，而旧值放过的正是本任务要拦的那一态。

#### Steps
- 改 `cdd-plan` 这一节里的两处陈述 —— 层的起点与链的起点，词与理由同句 — checkable: 判域是 `**Appending work**` 那一条本身，不含它的嵌套子条 `The freeze point`（那一条里的 `recorded in the phase record` 与阈值无关、改后仍在，不进这一条的判域）：改后那一节里 `recorded wave` 零出现（层起点与链起点两位各由 `dispatched wave` 承担）、`last dispatched wave` 在该节恰两处（层起点与链起点各一处），且理由句仍与层起点同句；只改第一处时第二处的 `last recorded wave` 仍在，这一条红
- 把随包面那一份改到同一个阈值 — checkable: `packages/kairos/skills/cdd-docs-review/branches/plan.md` 里 `recorded wave` 零出现、`last dispatched wave` 恰一处；两份文件对同一条纪律给出同一个值（随包散文里第二个阈值在场时这一条红）
- 补 append 的第一动作（草稿先落树外） — checkable: 该节里有两处英文片段 —— `off the tree`（先落树外的那一步，要写出来的就是这一串）与 `write the plan`（写进计划的那一步）—— 各恰一处，且 `off the tree` 在字节序上先出现；中文形「先落树外」与「写进计划」在该节零出现（随包散文是英文，探不到即红）
- 形状扫描 — checkable: `grep-sweep-regression.test.ts` 绿

#### Acceptance
三个家的阈值都是「已派发」：`cdd-plan` 那一节的两处陈述同改（层的起点 · 链的起点），`cdd-docs-review` 的 `plan` 分支那一句同批；理由同句；append 的第一步是树外草稿；形状扫描绿；不改任何引擎源码

#### DependsOn
15

---

### Task 19: 引擎 · 路径基的三条缺臂（读回 · 载体格 · 台账坐标）

#### Objective
规格验收 `路径 · 一条基` 列了六条臂，而 T15 的步骤只承接了其中三条；另外三条（④ 读写同一串字节 · ⑤ 载体 `artifacts` 三格逐字段判形 · ⑥ 台账身份坐标与 `log` 坐标）既没有写进 T15 的块，也没有落到树上。T15 的块在 W10 闭合那一刻已冻结（冻结是单调的），因此这三条臂由本任务承载 —— 不是把 T15 的话再写一遍，而是把这三条臂**真的写出来**。同一份裁定把另两条同源的判据也挂在这里：清单的**成员判据**按规格 ③ 写成两个合取项同时成立（值表示一个文件系统位置 · 它落在仓库基上）；而手搓 scene 夹具的三格在 T15 交付之后已是仓库相对坐标，⑧ 锁的是「夹具与 `run/advance/reads.ts#AdvanceReads.#sceneOf` 的产出逐格相同」这一件事 —— 它不是补一个今天仍然存在的缺陷，缺口只有那三条臂。

#### Files
packages/cdd-engine/src/run/advance/__tests__/reads.test.ts · packages/cdd-engine/src/run/dispatch/__tests__/dispatch.test.ts · packages/cdd-engine/src/run/ledger/__tests__/ledger.test.ts · packages/cdd-engine/src/run/advance/__tests__/advance.test.ts（⑥ 身份那一半的落点 —— 唯一的写者是 `run/advance/lifecycle.ts#Lifecycle.#bindReviewed`）

#### Consumes
**规格锚点（`U` 的成员）**

- 规格验收 `路径 · 一条基` 的 ④⑤⑥ —— 读回本轮载体 · 载体 `artifacts` 三格判形 · 台账与 log 的坐标
- 规格 §7「路径的基只有一个（仓库根）」—— 三件同时成立里的第二件（引擎读写用同一串字节）
- 规格验收 `路径 · 一条基` 的 ③ —— 成员判据的两个合取项与它们各自的否定面（`INPUT_RULINGS` 走条件 ② 的第二支；`BASE_BRANCH` 与 `WORKSPACE_ID` 由条件 ① 判否）
- 规格 §7 的第一件事（渲染前一律折到仓库根：跨边界的路径只有一个基）

**树上符号（不进入 `U`）**

- `run/dispatch/values.ts#PATH_CELLS` —— 那次交付的**一处声明**：每格记 `producer` / `basis` / `anchor`
- `run/advance/reads.ts#AdvanceReads.#sceneOf` —— 已把 `reportPath` / `handoffPath` 折成 `workspace.relOf(...)`
- `run/ledger/artifacts.ts#ArtifactIdentity.nameOf` —— 载体名；`run/ledger/ledger.ts#Ledger.recordReviewed*` 的坐标是文档路径
- `run/dispatch/values.ts#PATH_CELLS` 的 `INPUT_RULINGS` 一行 —— `basis` 是仓库基、`producer` 是载体读取自己交出的坐标，这一格不经过 `#rel` 的那一次折叠
- `run/dispatch/handoff.ts#Handoff.read` 读的那一份载体声明 —— `artifacts` 只声明 `type: "object"`，内层键一个都不声明，`#checkMap` 只判「是个对象」；三格的取值都在 `run/dispatch/values.ts#DispatchValues.compose` 的交出里，`surface/render/templates.ts` 的 docs-fix 句是唯一点名 `artifacts.doc` 那一格的生产写点
- `run/advance/lifecycle.ts#Lifecycle.#bindReviewed` —— 身份那一半的写法：文档轮的坐标是 `frame.doc`（交进 `run/ledger/ledger.ts#Ledger.recordReviewedDoc`）、批量轮是 `frame.planPath`；坐标层在那一处定
- `run/dispatch/child.ts#DispatchLog.path` —— 同一个文件的仓库相对坐标（`file` 是绝对开点）
- `run/dispatch/__tests__/dispatch.test.ts` 的手搓 `scene()` 夹具 —— 三格 `reportPath` / `evidencePath` / `handoffPath` 今天已是 `.kairos/cdd/p9/…` 这一形（无前导 `/`），`workspaceDir` 是那一份里唯一由生产交出的绝对格；同一文件里既有的三条 roster 臂（键集与 `PATH_CELLS` 同集 · 每行 `basis` 是仓库基 · 四个引擎写格在名单里）是本任务新增两条臂的邻居

#### Produces
三条臂：④ 把一份真提示里 `OUTPUT_HANDOFF` 印出的那串值当输入，按它读回本轮载体（读不到即红；把生产改成裸名则红）· ⑤ 按生产的声明造一份载体（不依赖树上任何真载体），它的 `artifacts.doc` / `artifacts.evidence` / `artifacts.rulings` 逐字段是仓库相对坐标（各自的红面：那一格的**折基**被撤掉，见步骤 ⑤ 的 checkable —— `run/ledger/artifacts.ts#ArtifactIdentity.nameOf` 交裸名是它的契约、今天即如此，不是红面）· ⑥ `ReviewedIdentity` 的坐标是文档路径（臂住 `run/advance/__tests__/advance.test.ts`，红面：`#bindReviewed` 把坐标层换成行标签）、`frame.log.path` 在 `WORKSPACE_DIR` 之下（臂住 `run/dispatch/__tests__/dispatch.test.ts`，红面：把 log 写成裸名）。另有两条同源臂：⑦ 成员判据的两个合取项各带一条否定面（`INPUT_RULINGS` 掉出名单即红 · `BASE_BRANCH` 或 `WORKSPACE_ID` 进名单即红）· ⑧ 手搓夹具的三格与 `#sceneOf` 的产出逐格相同（红面：任意一格写成 `/repo` 下的绝对形，或写成裸名）。

#### Steps
- ④ 读回臂：从真装配产出的提示取 `OUTPUT_HANDOFF` 的值，用它读本轮载体 — checkable: 生产者回到裸名时该臂红（报告里点名回退后的读数）
- ⑤ 载体格臂：按生产的声明与生产的写点造一份载体再逐字段判形 —— 载体形状读 `run/dispatch/handoff.ts#Handoff.read` 那一份（`artifacts` 只是 `type: "object"`，内层键不声明），三格的值从生产的产出读：`run/dispatch/values.ts#DispatchValues.compose` 交出的 `INPUT_PLAN`（`surface/render/templates.ts` 的 docs-fix 句点名它进 `artifacts.doc`）· `OUTPUT_EVIDENCE` · `INPUT_RULINGS`；臂把这三格写进载体草稿、过 `Handoff.read` 的读回，再逐字段判形（各自是仓库相对坐标） — checkable: 任一格的生产来源退回裸名即红 —— 变异落在产者的**折基**处，不是名字那一侧：`run/dispatch/values.ts#DispatchValues.#rel` 是幂等折叠，撤掉它不改任何字节（相对值原样通过）；`run/ledger/artifacts.ts#ArtifactIdentity.nameOf` 交出裸名是它的**契约**（它只拼那一族载体名，如 `<stem>-report.md`），今天就是这个返回，改它一个字节都不动，因此不是红面 —— 可红的变异是这一条：`run/advance/reads.ts#AdvanceReads.#sceneOf` 丢掉 `workspace.relOf(...)`（那一格不再折基），或 `run/dispatch/values.ts#DispatchValues.compose` 对该格不再走 `#rel`，两种改动都让载体里那一格落成裸名，与 `Produces` 的红面取同一处；`.kairos` 被忽略、树上没有真载体，臂也照跑（载体由夹具按生产声明造，值不手写）
- ⑥ 台账 / log 臂：两半各住自己的生产半边 —— 身份一半住 `run/advance/__tests__/advance.test.ts`：`run/advance/lifecycle.ts#Lifecycle.#bindReviewed` 交进 `run/ledger/ledger.ts#Ledger.recordReviewedDoc` 的坐标是文档路径（`frame.doc`，不是行标签）；log 一半住 `run/dispatch/__tests__/dispatch.test.ts`：`run/dispatch/child.ts#DispatchLog.path` 以 `WORKSPACE_DIR` 起首（`file` 才是绝对的那一格） — checkable: 把 `#bindReviewed` 的坐标层换成行标签，`advance.test.ts` 那一条红；把 log 的坐标写成裸名，`dispatch.test.ts` 那一条红
- ⑦ 清单判据臂：成员按规格 ③ 的两个合取项判 —— ① 这一格的值表示一个文件系统位置、② 它落在仓库基上；`INPUT_RULINGS` 由条件 ② 的第二支成立（值由载体读取交出、`#rel` 对它幂等，不经过那一次折叠却仍在同一个基上），`BASE_BRANCH` 与 `WORKSPACE_ID` 由条件 ① 判否 — checkable: 两条成对臂各判一维 —— 只拿「值已是仓库相对坐标」当判据时那两格收得进名单，臂红；`INPUT_RULINGS` 掉出名单，臂红
- ⑧ 夹具形臂：手搓 scene 的三格 `reportPath` / `evidencePath` / `handoffPath` 与 `#sceneOf` 的产出逐格相同，皆是 `workspace.relOf(...)` 折出来的那一形 — checkable: 把任意一格改回 `/repo` 下的绝对形即红，改成裸名同样红；那一形在夹具注释里只作历史、不作目标，臂义不因它变
- 复述检查：五条臂都不许重抄生产路径的拼接（值必须从生产的产出读），否则它们又变成「手搓等价物」— checkable: 臂内不出现 `path.join` 一类的第二次拼接；⑤ 的载体由夹具按生产声明造、三格取值从 `compose` 读，正是这一条在它身上的落实

#### Acceptance
五条臂在树上（④⑤⑥ 与 ⑦⑧）；每条都能在它对应的生产半边被改坏时变红；都不自己拼路径；⑤ 不依赖树上任何真载体（载体由夹具按生产声明造、取值从 `compose` 读）；⑥ 两半各住 `advance.test.ts` 与 `dispatch.test.ts`；夹具的三格与 `#sceneOf` 的产出同形（不手写第二份路径拼接）；不改任何 `docs/kairos/**`，不改 T15 已冻结的块

#### DependsOn
15

### Task 20: 引擎 · `missing` 与 `stuck:` 续行的缺臂（分辨臂 · 一格 Done 的零行臂 · `line` 缺的续行臂）

#### Objective
`missing` 有两个成员，而树上只有第一个：一格点了 `b.md` 而它唯一命中的是另一相位的文档 ⇒ 判缺席。第二个是**分辨臂** —— 一格点了本相位的**另一份**文档：`Design spec` 格写 `…-p<n>.md`，本行配对的是同一相位的 `…-p<n>-design.md`，索引里两份都在（`Boot.phaseOrdinalOf` 同键、不同文件），格里的名字按 `path.posix.basename` 精确命中恰好一份 ⇒ 判**健康**、`missing:` 零行。这一臂判的是 ordinal key 那一侧 —— 判据退回「命中的是不是本行自己那份的 `rel`」时，同键的另一份被读成缺席；而索引里没有格点那个名字是另一支（命中集为空 ⇒ 判缺席），不是这一臂。同一个验收里还有第三个成员无家：⑮ 的登记行一格读到 `✔ Done（hotfix …）`、另一格仍是 `[Pending]`，文档缺席且无配对文档 ⇒ 板面零行（不进相位表，也不叫 `planned`）。验收 `渲染 · stuck` 的续行那一格同样没有承接者：一格只有 `section` 与 `summary` 而 `line` 缺时，续行逐字为 `  - <section> <summary>`（缺的只是冒号与它的数，位置段照印；`surface/render/board.ts#BoardView.#continuationBody` 已实现该形，而树上的续行断言落在「三段都在」·「`section` 缺」·「`line` 与 `summary` 同缺」几形上，这一形没有一条臂）。前两个成员住的 T2/T3 两块在它们的波闭合时已冻结，⑮ 所在的差集夹具也早就跟着一块冻结，因此这几个成员由本任务承载（写出来，不是把旧块的话再说一遍）。

#### Files
packages/cdd-engine/src/__tests__/phase-order.test.ts（产者那一半 —— `Run` 的登记读数 `planned` · `unregistered` · `missing` · `done` 都在这一份里；本任务**新建分辨臂**，并重锚已有的缺席对照臂与健康邻臂，另为 ⑮ 补产者半边） · packages/cdd-engine/src/surface/render/__tests__/board-facts.test.ts（板面字节那一半 —— 那一份文件头已写明它只钉「板从登记值印出什么」，⑮ 的「相位表零行」与 `missing:` 零行就住这里） · packages/cdd-engine/src/surface/render/__tests__/render.test.ts（续行那一臂 —— 续行的字节由 `surface/render/board.ts#BoardView.#continuationBody` 交出，这一臂补在既有的续行臂旁，不新建文件）

#### Consumes
**规格锚点（`U` 的成员）**

- 规格验收 `事实 · 两集合差` 的 ⑭ 两个成员 —— 缺席判据 + 分辨臂，分辨臂按规格原句写：一格点了本相位的另一份文档 —— `Design spec` 格写 `…-p<n>.md` 而索引里是该相位的 `…-p<n>-design.md`（两份 slug 只差 `-design` 后缀，`packages/cdd-engine/src/bin.ts#Boot.phaseOrdinalOf` 让它们同键）→ 判健康（状态格 `✔`、`missing:` 零行）；这一臂在树上的条件写在两处可读的事实上：`packages/cdd-engine/src/bin.ts#Boot.charterReadsOf` 的 `hitsOf` 按 `path.posix.basename` **精确匹配**格里的名字（索引里没有这个名字就交出空集），因此健康的读法要求索引里同时载有格点的那个名字与本行配对的那一份，判据落在 `run/index.ts#Run.#isMissing` 的 ordinal key 那一侧；索引里只有 `…-p<n>-design.md` 时格点的名字命中集为空、`#isMissing` 的命中数判据返真 ⇒ 那一形判**缺席**，它与规格原句「索引里是该相位的 `…-p<n>-design.md`」的差记进相位记录、交编排者 backfill（规格不在本块的写面）
- 规格验收 `事实 · 两集合差` 的 ⑮ —— 一格 `✔ Done（hotfix …）` + 一格 `[Pending]`、文档缺席且无配对文档的登记行 ⇒ 该相位在板面上零行，也不叫 `planned`（与 ① 成对：同一个 `[Pending]` 的 plan 格，design 格不读到 `done` 时印 `planned`、读到 `done` 时不印）
- 规格验收 `渲染 · stuck` 的续行那一格 —— `line` 缺而位置段仍在时印 `  - <section> <summary>`（§4.1 的一般规则那一格：缺的只是冒号与它的数、位置段照印；`section` 缺与 `summary` 缺两支是它的例外）

**树上符号（不进入 `U`）**

- `run/index.ts#Run.#isMissing` —— 板上那一处判据，两个合取项各判一维：命中数（命中集长度不是一个即缺席）与 ordinal key（命中那份的 key 与本行同键才健康）；比对的两侧都取 ordinal key，多段序数不塌到首段，`rel` 归一在板侧没有读者
- `packages/cdd-engine/src/bin.ts#Boot.charterReadsOf` 的 `hitsOf` —— 命中集（`rel` 与 `ordinal` 一对）的产出处：按 `path.posix.basename` **精确匹配**格里的名字，索引里没有这个名字就交出空集，与 `docs/judging/closure.ts#DocumentIndex.documents()` 同一个世界
- `run/index.ts#Run.#anyDone` —— ⑮ 的判据点：两格任一枚读到 `done` 的行不叫 `planned`（hotfix 交付是已闭合的一步、没有文档，把它报成未写就是把已交付的工作报成未写）
- `Boot.phaseOrdinalOf` —— 让 `…-p<n>.md` 与 `…-p<n>-design.md` 同键的序数折叠
- `run/index.ts#Run.#missingOf` —— 相位行 `missing:` 的合成处
- `surface/render/board.ts#BoardView.#continuationBody` —— 续行那一处渲染：位置段是 `section`、`line` 有值才紧随 `:<n>`、摘要段是 `summary`，缺哪一段就整段消失

#### Produces
四条臂，各带红面。**分辨臂**：`Design spec` 格写 `…-p<n>.md`、本行配对的是同一相位的 `…-p<n>-design.md`，索引里两份都在（同键、不同文件）⇒ 该相位判健康、`missing:` 零行；红面 = 把 `run/index.ts#Run.#isMissing` 的 ordinal key 比对换成命中那份的 `rel` / basename 比对（两份的 `rel` 不同，健康那一项翻成缺席），这一改下对照臂仍绿。**缺席对照臂**：同一形状而唯一命中的是另一相位的文档 ⇒ 缺席、`missing:` 照出；红面 = 把 `#isMissing` 的命中数判据放宽成「有一条命中即不缺席」（`hits.length > 0` 即返回不缺席），那一改让唯一命中另一相位的那一条翻成健康、这一臂红，而分辨臂在同一改动下仍绿 —— 两臂因此各判 `#isMissing` 的一侧，红面都可红。**⑮ 零行臂**：一格 `✔ Done（hotfix delivery 2 · 2026-11-02）` + 一格 `[Pending]`、文档缺席且无配对文档的登记行 ⇒ 板面零行（相位表零行 · `planned` 零行 · `missing:` 零行），邻臂是同一夹具把 design 格改回 `[Pending]` 时印一行 `planned`（与 ① 成对）。**续行臂**：一格只有 `section` 与 `summary`（`line` 缺）⇒ 续行逐字为 `  - §2.5 the count is derived twice`；邻臂 = 同一夹具补上 `line` 后逐字为 `  - §2.5:12 the count is derived twice`（缺的只是冒号与它的数）。层与臂一一对应：⑭ 的两条住产者层 —— `phase-order.test.ts` 读 `run/index.ts#Run.registrationOf` 交出的三个差集读数，那一份不渲染板；⑮ 的产者半边住同一份、板面半边住 `board-facts.test.ts`（表里没有这一行、`missing:` 段零行）；续行那一臂住 `render.test.ts`，判的是渲染出来的行。

#### Steps
- 分辨臂：格写 `…-p<n>.md`、本行配对 `…-p<n>-design.md`、索引里两份都在（同键、不同文件）⇒ 健康、`missing:` 零行 — checkable: 把 `run/index.ts#Run.#isMissing` 的 ordinal key 比对换成命中那份的 basename / `rel` 比对 ⇒ 该臂红（两份不是同一条 `rel`，健康那一项翻成缺席）；把命中数判据放宽成「有一条命中即不缺席」时该臂仍绿（它只判 key 那一侧）
- 缺席对照臂：唯一命中另一相位的文档 ⇒ 缺席 — checkable: 把 `run/index.ts#Run.#isMissing` 的命中数判据放宽成「有一条命中即不缺席」（`hits.length > 0` 即返回不缺席）⇒ 对照臂红（唯一命中另一相位的那一条翻成健康）；key 比对换成 `rel` 比对时该臂仍绿。「把序数折叠拆掉」不再是这一臂的红面 —— 折叠被拆掉时两侧的 key 都不匹配、答案仍是缺席，那一改动下这一臂恒绿
- ⑮ 零行臂：一格 hotfix Done + 一格 `[Pending]`、文档缺席且无配对文档 ⇒ 相位表零行、`planned` 零行、`missing:` 零行 — checkable: 把 `run/index.ts#Run.#anyDone` 那一枚守卫撤掉 ⇒ `planned` 那一支印出这一行、`packages/cdd-engine/src/__tests__/phase-order.test.ts` 里 ⑮ 的产者半边（读 `run/index.ts#Run.registrationOf` 交出的 `planned`）红；`board-facts.test.ts` 那一臂是**字节半边** —— 它的登记值由文件里自造的 `registrationOf` 夹具交出、不经 `Run.registrationOf`，判的是板从一份错登记值印出的行，撤守卫不翻它，翻它的是把一份已经带上 `planned` 的登记值喂给视图；邻臂 = 同一夹具把 design 格改回 `[Pending]` 时 `planned` 在场（两条臂只差一格）
- 续行臂：`line` 缺而 `section` 与 `summary` 在 ⇒ 逐字为 `  - §2.5 the count is derived twice`，邻臂补上 `line` 后逐字为 `  - §2.5:12 the count is derived twice` — checkable: 把 `surface/render/board.ts#BoardView.#continuationBody` 里「`line` 有值才接 `:<n>`」写成无条件接 `:<n>`，或缺 `line` 时把位置段一起吞掉，两种改动都让这一臂红；同一夹具上「三段都在」·「`section` 缺」·「两者都缺」三条既有臂判的是别的形，这一臂不与它们重叠
- 每条臂点名自己住哪一层，期望值不来自被测函数 — checkable: ⑭ 的两条住产者层（`phase-order.test.ts` 读 `run/index.ts#Run.registrationOf` 交出的三个差集读数，那一份不渲染板）· ⑮ 的产者半边住同一份、板面半边住 `board-facts.test.ts` · 续行那一臂住 `render.test.ts`（判渲染行）；把 ⑭ 的两条搬进渲染层（手搓一条 `missing` 值喂给视图）时改坏 `#isMissing` 也不翻支，这一条因此红

#### Acceptance
四条臂在树上（分辨 · 缺席对照 · ⑮ 零行 · `line` 缺的续行）；各自在对应的生产半边被改坏时变红（`#isMissing` 的 key 比对 · `#isMissing` 的命中数判据 · `#anyDone` 守卫 · `#continuationBody` 的冒号）；两臂各判 `#isMissing` 的一侧（key 与命中数），没有一条臂被写进看不见那片改了的那一层（⑭ 住产者层 · ⑮ 两半各住自己那一份 · 续行住渲染层）；不改任何已冻结的块，不改任何 `docs/kairos/**`

#### DependsOn
19

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-05 | 初稿：八个任务（`{1} {2,4} {5} {3} {6} {7,8}`），覆盖规格 16 条验收；词汇与深度轴先行，事实层两来源合一，两板各一张表，两族分家，`stuck:` 与缺字段，重锚与夹具对收尾 | [human] · Claude Opus 5（kairos:cdd-plan · 2026-12-05） |
| v0.2 | 2026-12-05 | 评审 1 的十二条（3 blocker · 9 warn）全采纳，按裁定落笔：Task 2 的配对键改成章程登记行的 `#` 格与相位 slug 的序数（`BoardReads.charterPhases` seam 落 `bin.ts`，序数派生容许可选的 `-design` 尾）· Task 2 的两条 checkable 改成可红形态（点名 `Run.phaseOf` 里 `status: spec?.doc?.status ?? null` 这一格，相位 spec 与章程矛盾时读数跟章程走）· §2.4 一格两名与 `blocked` 的四个读数各有臂 · artifact 面按深度取值（`standard` 只印异常块、`full` 印全部观察行）· `CrashedRound.line` 改从登记行来（`nodeRecordsOf` 交 `{ line, record }` 对，Files 补 `run/advance/lifecycle.ts`）· `stuck:` 位次的章程不可读说明行 · branch 行第三格留空 · Task 7 的 README 落点改到 `packages/cdd-engine` 两份 · Task 8 的 `BoardValue` 家改正 · `—` 的章节归属改 §2.5。Task 4 与 Task 5 的同波拆分（评审 W2）由编排者单独提交 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 1 · 2026-12-05） |
| v0.3 | 2026-12-05 | 编排者的结构面提交（评审 1 的 W2，修复轮按裁定不动 `DependsOn`）：把 Task 5 的边改成 `4`，Task 3 → `2, 5`、Task 6 → `3`、Task 7 与 Task 8 → `6` —— 波从 `{1} {2,4,5} {3} {6} {7,8}` 变成 `{1} {2,4} {5} {3} {6} {7,8}`，使**每一波最多一个任务写 `surface/render/board.ts`**（一波一次 implement 派发，波评审才分得出是谁坏的）；任务 id 集与六节顺序不动 | [human] · Claude Opus 5（kairos:cdd-plan · 结构面 · 2026-12-05） |
| v0.4 | 2026-12-05 | 评审 2 的九条（1 blocker · 8 warn）全采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：Task 6 补上 fix 轮的 `held by rulings`（Consumes 锚点 · Produces 两种轮各印什么 · Steps 一条 fix 轮夹具与 `brief` 段集 · Acceptance）· 每个任务声明自己断言在哪个测试文件（Task 1 补 `render.test.ts` / `words.test.ts` / `commands.test.ts` 并亲手重锚 `FOLDED_BOARD` 与 `outcome.display` 两条 `toEqual`，Task 3 / 4 / 6 补 `render.test.ts`，Task 5 补两个既有测试与 `render.test.ts`，Task 7 的 Objective 收窄成收尾仍红的断言）· Task 5 的 `Files` 补 `run/index.ts` 与两个既有测试（`#rowsOf` 是唯一的生产调用）· `blocked` 这一格补进 Task 1（`BoardRound.blocked: number \| null`，`null` 覆盖载体不可读与 fix 轮），Task 2 数、Task 4 与 Task 6 只读 · `brief` 的段集与 §1.3 同形（结论段含 done 计数行 + `next:`）· 节点板的验收锚点从「五列」改成「六列同一套读法」，checkable 断言六格 · doc 行的 `state` 派生写明三态并加一条臂 · `charterPhases` 从「树上符号」移到 Produces（`BoardReads` 新增一格，名字与本任务同批定）· 序数正则放宽后的行序写成意图并加一条臂（`p1` → `p2` → `p10`，同号 `rel` 兜底），Task 3 的「注册序」指向 Task 2 那一条 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 2 · 2026-12-05） |
| v0.5 | 2026-12-05 | 评审 3 的十条（1 blocker · 9 warn）全采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：`CarrierContent` 改判别式、`BoardRound.blocked` 改三态判别（`count` / `fix-round` / `unreadable`），形态与填充都收进 Task 1 的 `#roundOf`，三态臂钉在事实层夹具上 · Task 1 补 `#token` 的深度读与 board `keys` 两条编译步（W2）· `program.cells` 换成同一份六列名、旧键集退役 · Task 3 补 `轮次` / `findings` / `blocked` 三格的步骤与「空 → `?`」臂 · 选轮收进 Task 4 的 `#lastUnpassedOf`，Task 3 与 Task 6 只调不产 · Task 5 的 `#nodeRecordsOf` 改回公开的 `nodeRecordsOf`、`Run.#rowsOf` 改为 `boardOf` 的装配行，行标签的派生与 `wave W2 · fix 2` 臂写进步骤 · Task 4 的版本位只印 `doc.version`（`doc.status` 退场）· 轮次 token 的后缀计数退役，`findings` 只作第五列 · 图例按 scope 取词，`graph.ts` / `route.ts` 进 Task 1 的 `Files` 并加 wave board 臂 · Task 7 补一份 minor changeset（`.changeset/p54-board-reads.md`） | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 3 · 2026-12-05） |
| v0.6 | 2026-12-05 | 计划评审 4 的十条（2 blocker · 8 warn）全采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：`BoardRound` 增 `blockerRows`（至多三条 `{ section, line, summary }`，按载体顺序），形态与填充都住 Task 1 的 `#roundOf`，Task 6 只读它并只决定印哪三条与缺哪一段 · doc 行的 `state` 格改为印 `—`（不派生，`BoardRound.passed` 不参与任何进度符号的判定），Task 4 的锚点、Produces、步骤 1 与步骤 3 同批改 · 后缀计数收窄到 findings（`notes +M` 的计数与 `tokens.count` 模板保留，`full` 下仍印）· 状态格改成每列一个读数数组（`{ design: readonly Reading[]; plan: readonly Reading[] }`），Task 2 的步骤 3 与步骤 6 共用这一条，同一波的 Task 4 在 `#phaseRow` 接上 · Task 1 补一条 `#phaseRow` 按新键集改到编译绿的步骤（表语义仍归 Task 3）· Task 1 的 words 层补结论段两个格子的词，Task 6 的步骤 4 补印结论段与一条两档都含该段的 checkable · Task 8 的第六对删除，夹具对改成五对（#593 第 6 条在 issue 收口时留档，不由本相位交付）· 行序臂改成以 `-design` 收尾的 slug，另留一条落 `rel` 兜底 · `GraphRenderer` 改成 `GraphView` · Task 7 的 changeset 只挂 `@oscaner-skills/cdd-engine`（kairos 侧无发布面改动） | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 4 · 2026-12-05） |
| v0.7 | 2026-12-05 | 计划评审 5 的七条（1 blocker · 6 warn）全采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：`CarrierContent` 的产者 `Run.#freshOf` 跟着分 —— 「读到而两列表皆空」给 `content` 与两个空数组，只有路径空 · 不归主 · 摘要不匹配 · 解析失败四条给 `unreadable`，`regradeOf` 与 `#priorOf` 在 `unreadable` 上取空 findings（今天的行为写明保持），并补一条「可读零条印 `0` 不是 `?`」的邻臂 · Task 1 摘掉第五列的 checkable（第五列要 Task 3 的六格表才有落点），Step 8 写明本波相位行重锚成 `phase <slug>` · 状态字 · 标题三样、Task 3 的波再改回六格 · Task 2 的 `Files` 标 `phase-order.test.ts` 为本任务新建 · Task 2 补 basename 兜底：没有 `-p<n>` 尾的 slug 按登记行 `Design spec` 格里的文件名配对，配不上才落 `unregistered`（`unregistered` 仍只指「有文档无登记行」）· Task 5 的 `crashedOf` 生产调用改成两处（`boardOf` 装配行与 `LifecycleLedger#stopOf`），`#stopOf` 传 `line: ""` 且只读 `.cause` · 评审 5 的 F2 与 F4 两条记 rejected：规格 v0.7 已回填 §2.5 的 doc 行 `—` 与 §3.3 的 `+N` 退役，两条锚点与规格同字 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 5 · 2026-12-05） |
| v0.8 | 2026-12-05 | 计划评审 6 的十六条（12 blocker · 4 warn）全采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：两集合的并成为相位枚举的唯一来源，`planned` / `unregistered` / `missing` 三支与索引先决条件按规格重写（Task 2 / 3 / 8），Task 3 的表尾改成 `done N · latest Pk` 三支且 `missing:` 先于 `done` · 表头一行成为一步（两板 `standard` 与 `full` 印、`brief` 不印），程序板首行 `overall` 的 charter 行被点名 · `版本 / 任务集 / 波` 的两个数由 Task 2 在 `Run.phaseOf` 从波行数出、Task 3 只读 · 轮次一格改成按 cycle 分段（`spec review 1 ✓ · plan review 3 ✗`、`fix 2 (a3)`），判定符号由 `blockers` 派生、`passed` 只喂进度符号 · `blockers` 一格改成四态与五个字节，列名与树级 `blocked:` 分家 · `notes` 段加板判定（只在节点板的 `full` 印）· 空段一律 `—`、`?` 只属读不到的载体 · `stuck:` 改成最后一轮的四支（`blockers <n>` / `held by rulings` / `carriers unreadable` / 不印）、行由报告行选、位次按 §1.1 全序 · 结论段两格写出按板取值与回退标签 · 三行契约面在两块板都印、`brief` 含它们（程序板 `reason:` 印 `(none)`）· 删掉 basename 配对与 Task 2 / Task 6 两处声明了写面而没有步骤的路径 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 6 · 2026-12-05） |
| v0.9 | 2026-12-05 | 计划评审 7 的十一条（4 blocker · 7 warn）全采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：`BoardRound.findings` 改成判别式（`count` / `unreadable`）与 `blockers` 同源同判别、由同一个 `Run.#roundOf` 一处产出，`notes` 的计数读 `CarrierContent` 的同一个判别式 · `CarrierContent` 的四个不可读出口写准为路径空 · 不归主 · 载体不在树上 · 解析失败（摘要不符在 `CarrierLine.read` 里抛 `CarrierMismatchError`，是上游的硬停、不是本投影的出口） · `held by rulings` 的判别键改成结束词的族（`round-blocked` · `contract-violation`，不看 op），Task 1 与 Task 6 同批改口并补 `contract-violation` 整行臂与 `round-blocked` 的 `review` 轮臂 · 选轮拆成两处 —— `#lastRoundOf(row)` 取该行的最后一轮（比较键 `(cycle, attempt, op)`，同键按声明序 `implement → review → fix` 取最后），服务 `blockers` 与 `stuck:`；`#lastCycleOf(row, op)` 按 op 分组取 cycle 最大，服务轮次段的判定与括注（不是第二个选择器） · 表头一行改由 Task 4 新建（它是先到的 W2），Task 3 只复用并断言同一份字节 · Task 2 的读面点名程序板四个承载值（`plannedRow` · `unregisteredRow` · `missingLine` · `doneLine` 与它们的字段），Task 3 的 Steps 各写一句只读这一格 · Task 1 的格键步骤改成 `BoardPhaseCell.key` 与 `bodies` 的键类型同批换到六列键集、写面与读面同乘一个类型、不留 `as` 逃逸 · `died:` / `blocked:` 的行标签复用节点板既有读法（`single-spec` 映到 `spec`、`plan` 与 `overall` 各有自己的词），补两条臂 · 六处现在时的树描述改成工作项或条件句 · §1.2 锚到 Task 3 与 Task 6 各一条（`Consumes` 与验收同批） | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 7 · 2026-12-05） |
| v0.10 | 2026-12-05 | 计划评审 8 的十条（3 blocker · 7 warn）全采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：判定符号改成当且仅当 `BoardRound.blockers` 为 `clear` 才印 `✓`（`count` / `held` / `unreadable` 一律 `✗`），四态定名 `count(n>0)` · `clear` · `held` · `unreadable`（Task 1 与 Task 4 同批）· 结束词的分族留在 ledger：Task 1 的 `Files` 补 `run/ledger/ledger.ts` 与它的测试，`Ledger.familyOf(cause)` 在那一处落成公开访问器、`Run.#roundOf` 只调它而不内联两个词面，Task 5 在同一访问器之上加 `CrashedRound.family`，分法仍只有一处 · 列词与子行键分成两套声明：`program.cells` 换到六列显示名，`BoardPhaseCell.key` 与 `bodies` 保持 `spec` / `plan` / `branch`，`#phaseRow` 不再按显示列索引 `bodies`，Task 3 把三子行合成 `轮次` 那一列 · Task 3 的第一格补成短名（登记行缺失时 `?`）、W1 的 `phase <slug>` 前缀由 Task 3 退役 · 状态格两列之间定死 `/`（`✔/○` · `○/○` 两臂）、结论段定死一行两格以 ` · ` 连接（同处一行一臂）· 图例只列两个判定符号（`✓` · `✗`），`tokens.judgement.recovered` 与 `#failureMark` 同批退役 · `doneLine` 的三形判别（`{count, n, latest}` / `{count, n}` / `{unreadable}`）· 「两条既有相位行断言」改正为 `render.test.ts` 里三个用例中的三处字节断言，并点名 `prints a phase row's cells in the table's declared order and with its declared join` 的那一条与它在 W1 的字节 · Task 6 补 `overall` 卡住的两板臂（`stuck: overall · review <n> · blockers 2`、`overall` 行 `blockers` 格同值、`current:` 仍是第一个未 Done 相位的短名）· Task 6 验收的 `brief` 行集补上章程不可读说明 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 8 · 2026-12-05） |
| v0.11 | 2026-12-05 | 波 1 评审 1 的 1 条 blocker（判定符号仍读 `passed`）按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：判定符号改读 `BoardRound.blockers` 的四态 —— `clear` 才是 `✓`，`count` / `held` / `unreadable` 一律 `✗`，`passed` 此后只决定 token 的分组与 `{s}` / `{s}/{t}` 主体。Task 1 的 `Steps` 补这一步（含 `#failedMark` 退场、四条判定臂与失败尝试夹具的 `blockers: { kind: "held" }` 补位），Task 4 的步骤 3 从「实现判定」改成「复核判定符号的来源，并补上 `implement` / `fix` 零判定这一半」 | [human] · Claude Opus 5（kairos:cdd-dev [P54] tasks-1 fix 1 · 2026-12-05） |
| v0.12 | 2026-12-05 | 计划评审 9 的六条（3 blocker · 3 warn）全采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：`CarrierContent` 的判别式收**两个入口** —— 第五个「读不到」信号（`run/ledger/carrier-line.ts#CarrierLine.read` 的 `CarrierMismatchError`）在载体读取那一处交状态位与说明，`Run.#freshOf` 只分派、不另立第二个状态位；Task 2 的 `Files` 补 `run/ledger/carrier-line.ts` · `surface/index.ts` 与命令级臂的落点，Task 8 补第五臂（板照印 · 取到那一轮的格印 `?` · 整条命令退 `0`）与干净可读载体的邻臂 · 章程不可读改成「没有相位行可读」：相位表零行、同屏没有状态列、`current:` 与 `blockers:` 同印 `—`、尾行 `done —`、`unregistered` 零出现（Task 6 的 Consumes 与步骤 7、Task 3 的 `done`「读不出」一支同批）· `missing` 的破例落进计划：格里有文件名而文件缺席的 Done 行照印相位行（Task 3 的 Produces · 步骤 5 · 验收），臂 ⑬ 补进 Task 2 的锚点与 Task 8 的臂表 · `Ledger.crashedOf` 的去重键与 `run/ledger/identity.ts#RoundIdentity` 同形、带上行标签，格序按 `(cycle, attempt, row, op)`，Task 5 的步骤 1 与 4 同批补臂 · 索引不完整只取消三支缺在读数：有登记行的相位照常印四格（Task 2 步骤 4 与臂 ⑫）· 逐格读数的第四形 `✔ Done（hotfix …）` → `✔` 落成 Task 2 的一步 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 9 · 2026-12-05） |
| v0.13 | 2026-12-05 | 计划评审 10 的四条（2 blocker · 2 warn）全采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：`CarrierLine.read` 的形状改动跟着到全部生产调用 —— Task 2 的 `Files` 补 `run/ledger/artifact-reads.ts`（`#judgeSidecar` 改读判别式结果，摘要不等仍交 `invalid` 与那一句说明）与被撞红的两条既有臂（`ledger.test.ts` · `advance.test.ts`，同波重锚、断言不删），`#normalizeExit` 的 `CarrierMismatchError` 分支成为死支并同批删除 · 行族表的 `brief` 列落进各任务：Task 1 补一步「事实块与图例两个读处加档位判定、artifact 面 `brief` 归零」，Task 3 补「`missing:` 只在 `standard` 与 `full` 印、`done` 三档都印」与其字节臂，Task 4 补「`brief` 上事实块 · artifact 观察行 · 图例三族零行」的臂，Task 6 补 `brief` 的行集臂 · 相位行 `blockers` 的选行优先级写明（列序更前的子行读不到也算卡住 → 印 `?`），Task 3 补互斥臂与它的邻臂 · 结论段落进 `#render` 与 `#renderProgram` 的段序并补位次臂（`brief` 上板头之后的第一个非空行即结论段） | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 10 · 2026-12-05） |
| v0.14 | 2026-12-05 | 波 5 评审 2 的五条（0 blocker · 5 warn）全采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：Task 5 的步骤 1 与验收里那条旧格序（`(cycle, attempt, row, op)`，`row` 与 `op` 按格内印出的字节比较）改成交付的次序 —— 账本自己的次序仍是 `(cycle, attempt, row, op)`（`row` 与 `op` 按账本行词比较），board 印出的次序是行标签的显示序加行内 `(cycle, attempt, op 序)`，与规格 §3.2 v0.29 同一条；其余四条落在代码面：缺席行那一臂改断整行字节（`wave ?` 在同族末尾、`{<ids>}` 零出现），表的行序收成一处（`#tableOrderOf` 一张有序槽表，行表与事实块的格序同读它），两族格的连接符读 `capsuleSeparator()`（words 层不再各写一个 ` · ` 字面），结构门的 roster 把 `crashed` 拆成 `died` / `blocked` 两项并加「项数等于印出的族行数」一臂 | [human] · Claude Opus 5（kairos:cdd-dev [P54] tasks-5 fix 2 · 2026-12-05） |
| v0.15 | 2026-12-05 | 计划评审 11 的五条（2 blocker · 3 warn）全采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：`brief` 的三族判定改成**已交付**的陈述（`1c598e61` 落地），活着的字节臂收进 Task 4 的复核步骤，两处不再都说「落这一刀」· 判定改成按**行族**而不是按方法 —— 契约行（`in-flight:` · `next:` · `reason:`）从事实块与六列行集里分出来、三档都在场，事实块的观察行 · artifact 观察行 · 图例三族在 `brief` 上零行（一条 checkable 与 Task 6 的两条臂因此同绿）· Task 1 步骤 9 点名的用例改成交付后的真标题（`render.test.ts` 里含 `phase p9` 的那一条）· Task 6 的段序步骤补一条图例位次臂（`progress:` 是 `standard` 与 `full` 的板尾最后一个非空行、`brief` 零出现），Consumes 的复述补上这一族 · Task 1 的 `brief` 行集锚点按规格 §1.1 的全序重排（`done` 尾行与章程不可读说明在契约面之前） | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 11 · 2026-12-05） |
| v0.16 | 2026-12-05 | 计划评审 12 的六条（3 blocker · 3 warn）全采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：`BoardPhase` 增 `done: boolean` 一格（`#isDone` 一处转发，`doneLine` 的计数与相位表筛行同读它），`boardOf` 另交 `current` 一格（节点板是 `scene.type` 那一行的行词、程序板是第一个 `done` 为 false 的相位的短名），两格与 `registration` 同批由 Task 4 在 `BoardValue` 上声明 · Task 3 的筛行只读 `done`，表头判据从「两板逐字相等」改成「同一份词表与同一列序」（宽度按各板自己的块算，`#widthsOf` 不在判据里）· `planned` 行与已登记相位行同按数值序排，补行序臂与一格两名臂 · Task 6 的 `current:` 只读 Task 2 交的那一格（补同 slug 两旗标取值不同的臂）· Task 7 的 README 判据收窄到 usage 格并点名 `BOARD_USAGE_PINS` 的重锚 · 变更历史 v0.1 行删去波数（数与它列的那串不同） | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 12 · 2026-12-05） |
| v0.17 | 2026-12-05 | 计划评审 13 的七条（3 blocker · 4 warn）全采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：三个被指给闭合波的读数改由消费它的开放任务自产 —— `BoardPhase.done` · `BoardValue.current` · `BoardValue.registration` 三格由 W4 的 Task 3 在 `boardOf` 产出、在 `surface/render/board.ts#BoardValue` 上声明（Task 3 的 `Files` 加进 `run/index.ts`，Objective · Produces · Steps · Acceptance 同批改口），W5 的 Task 6 只读、两处 `Consumes` 各写一句谁产谁读 · `planned` 行的承载值补排序键（`BoardPlannedRow` 的 `id` 与 `ordinal`，`#plannedRowsOf` 同批），四个承载值的名字与树上的交付名对齐（`planned` · `unregistered` · `missing` · `done`），行序臂加一条 `P2` / `P10` 的数值序邻臂 · `missing` 破例行的状态格改读它自己的两列读数（`missing` 值带 `status`），⑦ 与 ⑬ 各一臂（`✔/○` · `✔/✔`） · `轮次` 的段集改成「逐个子行印一段、缺席的子行印 `—`」 · 子行的选择点一个共用读处 `#firstStuckSubRow`，Task 3 交、Task 6 只调，互斥臂挂在该访问器上 · 报告行不存在（`current` 为 `null`）时 `blockers:` 印 `—`、`stuck:` 不印，补一条全 Done 章程的臂 · Task 3 那条要读三波之后才有的 `stuck:` 的断言移进 Task 6 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 13 · 2026-12-05） |
| v0.18 | 2026-12-05 | 计划评审 14 的三条（1 blocker · 2 warn）全采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：相位行的排位键补上承载值 —— `BoardPhase` 增 `ordinal`（配对到的登记行 `#` 格由 `bin.ts#Boot.phaseOrdinalOf` 在事实层解析一次，多段数字数组，与 `BoardPlannedRow.ordinal` 同形），两族合并的排序键从此同源，`board.ts#BoardView.#ordinalOf` 退场，补一条多段序数臂（`P2.9` 的 `[2, 9]` 排在 `P2.10` 的 `[2, 10]` 之前）与一条零命中臂 · 子行的选择收进一个访问器并一次交全两半 —— `#firstStuckSubRow` 交判别式 `{ kind: "stuck", subRow, round }` / `{ kind: "none", holdsRound }`，`blockers` 格的 `0` 与 `—` 由 `none` 那一支的调用方判、子行集只被读一遍，补两条臂 · `<row>` 的取值域三格写全 —— 程序板的 charter 行 `overall`、程序板的相位行 `<短名>/<子行>`、节点板的子行本身，Task 5 与 Task 6 两处同批，三格各有一条臂 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 14 · 2026-12-05） |
| v0.19 | 2026-12-05 | 计划评审 15 的三条（1 blocker · 2 warn）全采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：以**交付状态**为准重记几个承载格的产者 —— `BoardPhase.ordinal` 由 Task 3 从配对到的 `BoardPhaseEntry.ordinal` 转发进那一格（T2 的 `Produces` / 步骤 / 验收改成已交付的实况：`#` 格的读数只落 `BoardCharterRow.ordinal` 与 `BoardPhaseEntry.ordinal` 这一对，`phaseOf` 的返回不带这一格；T3 那两句「排位键不在本波补」与「两波已 ✔、不再接收工作」删掉） · T3 的 `Consumes` / `Produces` / 验收收窄成「本波新增 `current` 一格与 `planned.ordinal` / `missing.status` 两个字段，`BoardPhase.done` 与 `BoardValue.registration` 已由闭合的 `{2,4}` 波交出、本波只读」，T2 / T4 / T6 里对同一批格子的归属同批改口 · T1 的 `Produces` 把波那一列的原料改成 `BoardPhase.waveDone` / `waveTotal` 那一对（那一格名在树上零命中） | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 15 · 2026-12-05） |
| v0.20 | 2026-12-05 | 计划评审 16 的四条（1 blocker · 3 warn）全采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：`current` 的定义域改成**合并行序上的行集**（已登记相位行 ∪ `planned` 行 ∪ `unregistered` 行），取其中第一个未 Done 的行的短名、字节与相位表上同一行首格逐字相同，没有这一行时为 `null`；单按 `phases` 取会跳过表上那一行，Task 2 与 Task 3 的四处定义与 Task 6 的四处读法同批改口，Task 3 步骤 8 补「两个消费者同序」臂与它的邻臂 · 相位行的 pin 从树上零命中的 `#phaseRow` 换成交付的三处（`#registeredCells` · `#phaseCells` · `#tableBlock`），六格表写成 `implement 1` 已交付的实况，本波留下的增量只按行序与 `current` 描述 · branch 行的 `state` 格是整格字节 `<marker> <word>`（`✔ closed` · `▶ open` · `○ open`）、`BoardWords.states` 的两个词留下不退役 —— 写进 Task 4 的锚点、Produces 与步骤 1 的臂，Task 7 的 Consumes 补验收 ③ 那一条（既有臂按词表读、改锚不删） · 合并序的比较键改成实况：规则与序数同源（`bin.ts#Boot.phaseOrdinalOf` 是唯一派生），比较的执行在渲染面的合并处 `surface/render/board.ts#BoardView.#registeredCells`，渲染面不引用 `bin.ts#Boot.phaseCompare`、也不解析 `#` 字面 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 16 · 2026-12-05） |
| v0.21 | 2026-12-05 | 并入第二面（#615）的两个任务：T9 引擎的冻结门与不含差的指纹（`DependsOn: 8`）· T10 skill 三处（`DependsOn: 9`）—— 依 appending-work 纪律落在已记录波之后 | [human] · Claude Opus 5（kairos:cdd-plan · 并入 · 2026-12-05） |
| v0.22 | 2026-12-05 | T10 扩第三面（#613）：三处壳的 `may.amend` 按模式与目标取值（实施线 = `code`，文档线 = `content` 且只对自己的文档）+ `needs-document-edit` 的交出去向；Files 补 `templates.ts` 与它的测试 | [human] · Claude Opus 5（并入 · 2026-12-05） |
| v0.23 | 2026-12-05 | 差改记在相位记录（用户裁定）后，T9 收窄成**只有门**：删掉投影与 basis 更替三条步骤与「Delivered 零出现」一条臂，`TaskBlockGrammar` 只暴露「块边界 + 保留节清单」；T10 去掉「块末追加」这唯一例外 | [human] · Claude Opus 5（并入 · 2026-12-05） |
| v0.24 | 2026-12-05 | T10 与 §5 的新形状对齐：差的落点改成相位记录、冻结块不接受任何编辑、实施线无例外 | [human] · Claude Opus 5（并入 · 2026-12-05） |
| v0.25 | 2026-12-05 | 并入三件残余的落地任务：T11（版本的未提交记号 · `DependsOn: 6`）· T12（committed-without-report 的识别 · `DependsOn: 9`）；T10 的 Files 补 `cdd-spec-writer/SKILL.md`，Steps 补「I2 的一轮终态」一句 | [human] · Claude Opus 5（并入 · 2026-12-05） |
| v0.26 | 2026-12-05 | 删掉 T11（版本的未提交记号）：该条被**考虑后否决**，理由与规格 `## Rejected approaches` 同（board 陈述文件、不陈述提交；「能不能派发」归 `tree-clean`）。T12 保留；波次回到 `W5{6} · W6{7,8} · W7{9} · W8{10,12}` | [human] · Claude Opus 5（并入 · 2026-12-05） |
| v0.27 | 2026-12-05 | 并入第四面（#616）的落地任务：T13 —— 文档面 shell 的 `**Criteria —**` 行改成指针（代码面不动），procedure 入口带文档面两档与判据；`DependsOn: 9` ⇒ 与 T10 同波 `W8{10,12,13}` | [human] · Claude Opus 5（并入 · 2026-12-05） |
| v0.28 | 2026-12-05 | 任务编号回归连续（删掉原 T11 之后 `continuity` 判红）：committed-without-report 改成 **T11**、文档面校准改成 **T12**；两者的 `DependsOn: 9` 不变，波次仍 `W8{10,11,12}`。历史行里的旧编号作为历史保留 | [human] · Claude Opus 5（结构面 · 2026-12-05） |
| v0.29 | 2026-12-05 | §6 的机制三处搬进 T12 的 Steps（被搬的是 `SEVERITY_RUBRIC` 整块 · tail 两个槽按文档面填 · **四个**文档面 shell 而不是三个）—— 规格只留决策 | [human] · Claude Opus 5（2026-12-05） |
| v0.30 | 2026-12-06 | 计划评审 17 的六条（3 blocker · 3 warn）按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：`## Constraints` 第 5 条从「零新门」改成「新增的机械门只有一条，且仅此一条」—— 冻结门，并写明理由（它判块级字节，是结构判、不判散文）· T9 的冻结门按「它站在能看到自己要判的那件事的位置」拆成两个面：派发前那一面只声明（`checked: plan-freeze: {<块号>}` 与 `capability:` 收窄成 `content except blocks {<块号>}`，不看 diff、不拒付），判本轮自己那些字节的那一面移到轮的产出校验处（轮次写完之后、记账之前，走 `base..HEAD`），拒付沿用既有的 `contract-violation` 结束词、`PreFlightReason` 不新增词；规格侧那两句（§5.1 的「派发前判」与验收里的 `refused:` 面）由编排者按 backfill 改口，计划这一侧不再写第二个答案 · T9 的 `Files` 按三类重写（既有 · 因声明面而必须动 · 既有测试），删掉两个不存在的测试文件与摘要入口（`reviewed.ts` 不在写面：没有投影、没有 basis 更替），补上 `preflight.ts` · `env/vcs/git.ts` · `run/advance/reads.ts` · `run/dispatch/values.ts` · `frame-assembly.ts` · `route.ts` · `words.ts` 与它们各自的既有测试，本任务不新建测试文件 · T9 的步骤 1 从「暴露块边界 + 保留节清单」改成一条具名读数（已交付的 `range` 与 `sections` 之上加冻结面的字节读法，扩展节不在面内），不再是一条今天即绿的 checkable · 冻结面的成员只读 `TaskBlockGrammar.RESERVED` 那一份，「七节」那个计数删掉 · 判定把「区间内插入」写成违规的一种（删除 · 改写 · 插入同面），T10 的 `cdd-plan` checkable 同批写明差是一行一条、追加不改写；第 3 条与第 6 条的前提（投影挂在 `ReviewedIdentity` 上 · 冻结块允许块末追加）已由 `v0.23` / `v0.24` 的用户裁定删掉，本轮只把它们的残余判据补准，不重新引入投影与追加 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 17 · 2026-12-06） |
| v0.31 | 2026-12-06 | 计划评审 18（handoff `plan-review-18`）的 18 条（7 blocker · 11 warn）按裁定全部采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：notes 的正文出格 —— T4 补一步（`#segmentTailOf` 只留降级记号与 `notes +M`，正文按 §3.3 的格形印进表后的 notes 观察块），Consumes 补 §1.1 全序里 notes 观察块那一项与 §3.3 的三支计数，臂 = 同板同树两档的表区逐行同宽 + 正文在表区零出现、在块内逐行出现 · `missing` 的判据按 `#namesDoc` 三个合取项的结果判（T2 的锚点与 Produces 改口，T3 的 `#missingOf` 读数从命中计数换成命中集与 `rel` 的比对，⑭ 与多命中两臂与 ⑤ 成对）· 表头首格 `phase` 改 `row`（T3 补一条改名步骤，T4 的逐字断言改读 `program.columns` 与 `program.cells` 的名义）· `round: committed without a report` 回到轮次自己的报告面（T11 的 Objective · Consumes · Produces · Steps · Acceptance 全批改口，`Files` 补 `capsule.ts` 与 `surface/index.ts`，`checked:` 零变化成一条臂）· T12 把四份 `branches/<type>.md` 一并改（指向 prompt 或引擎的那族句子零出现 + 每份一句指向 procedure 的句子在场），`Files` 补齐，臂改成整目录扫描，并写明「三」是 review kind 的数、shell 是四个 · 冻结门的裁定轮例外写进 T9（声明面读 `capability:` 句，裁定轮不收窄，判定面只判点名的块），补一条裁定轮逐字放行的臂 · `<完成>` 的通过判据落进 T3（`BoardRound.blockers.kind` 为 `clear` 才计），T2 的同句按交付实况对齐，臂 = 一波只跑 `implement` 时逐字 `wave 0/3` · T7 补一步重写 `detail.help` 的 `brief` 括注（臂 = 括注族名与行族表同集），`Files` 补 `declare.ts` · T10 补三步：`cdd-plan` 的 write authority 枚举改成保留节全集（成员读 `TaskBlockGrammar.RESERVED`）· findings 载体说明列出 `needs-document-edit` 并让 `NEXT-LOOP` 写明攒批 · 文档面 `**Criteria —**` 那一行前移进本任务（与 T12 同波，`templates.ts` 与 `render.test.ts` 因此只有一个写者，波次不动）· T10 的 `§5.6` 改成 `§5.4`，v0.24 行里那处自相矛盾的引用说明删除 · `#SEVERITY_RUBRIC` 的 pin 改到 `docs/judging/criteria.ts`（`templates.ts` 那一格只留 `#reviewShell` 与 `#DOCUMENT_CRITERIA`）· T8 的「①–⑬ 补齐」改成一对一的归属（本文件拥有的成员逐条点名，其余成员写明住 T2 与 T3），并补 ⑭ 与多命中 · T1 的零声明按树收回三族（表族归 `#tableBlock`） | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 18 · 2026-12-06） |
| v0.32 | 2026-12-05 | 追加 T13（路线是唯一的指令 · #614 · `DependsOn: 9`）—— 评审 23 的 B1：§7 无任务承接。它与 T10/T11/T12 同波 `W8{10,11,12,13}`（若写面与现有三任务冲突，见本轮 W5 的裁定：把 T10 的模板改动前移或拆波，由修复轮回报） | [human] · Claude Opus 5（结构面 · 2026-12-05） |
| v0.33 | 2026-12-05 | T13 的 `DependsOn` 由 9 改成 **10** —— W8 已是 3 个任务（{10,11,12}），波宽上限 3 ⇒ T13 落 **W9 {13}** | [human] · Claude Opus 5（结构面 · 2026-12-05） |
| v0.34 | 2026-12-06 | 计划评审 19（handoff `plan-review-19`）的 8 条（2 blocker · 6 warn）按裁定处理：B1（§7 无任务承接）已由编排者在结构面追加 T13 解决（v0.32 / v0.33），本轮不动它；其余七条落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：T10 的 `plan` 支改口为「未派发按今天的树判 · 已冻结只判自洽」，锚点从 §5.4 改回 §5.3，「交付是否满足冻结块」只住 `cdd-dev` · T10 的差值段补四个域格（一致时该任务的 `delivered-as` 行不出现 · 从未派发的块在记录里零行）与成对臂 · T3 步骤 1 的段形补第四位（降级记号），并把「同一记号只印一遍」指到既有断言 `hands the regrade note through untouched — no composition at a render site` · 闭合波里的树上符号按交付实况重记（`#token` 改 `#roundsCell` / `#segmentsOf` / `#segmentOf`、`display.artifacts` 改 `display.detail`、`#phasesOf` 改 `Run.#charterOf`、章程读面返回 `BoardCharterReads`、`#docRow` / `#waveRows` / `#branchRow` / `#tokensOf` 改 `#tableOrderOf` / `#tableCellsOf` / `#docCellsOf` / `#waveCellsOf` / `#branchCells` / `#roundsCell`、`#phaseRow` 改 `#statusCell`、`#BoardRound.blockerRows` 的多余井号删除）· W8 的两处双写者拆开：T11 的胶囊字节断言落自己的新文件 `board-round-face.test.ts`，`branches/plan.md` 的校准句改指 procedure 由 T10 交付、T12 只写其余三份 · T5 补 `wave ?` 缺行形的锚点、Produces、整行字节臂与位次（同族末尾）· T9 补冻结的重算臂与邻臂，并把历史读数与 `run/advance/line-phase.ts#LinePhase.waveClosedAt` 分开 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 19 · 2026-12-06） |
| v0.35 | 2026-12-06 | 计划评审 20（handoff `plan-review-20`）的 9 条（2 blocker · 7 warn）全采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：B1 按裁定改 `## Constraints` —— 本相位新增两道门，各有一名一职（`plan-freeze` 由 Task 9 · `route` 由 Task 13），T13 的 `route` 结构行与三步不动 · B2 的 changeset 覆盖两个包（`@oscaner-skills/cdd-engine` 与 `@oscaner-skills/kairos` 各一条 minor），T7 的「本相位不碰 `skills/`」与「只列 cdd-engine」两处按树上事实删掉 · T2 的 `planned` / `missing` 按交付写成 `{ id, status }` / `{ id, file }`，`ordinal` 与破例行的两列读数由 W4 的 Task 3 补 · T2 的 `Reading` 改成 `run/index.ts#PhaseReading` 的三个词、字形归 `surface/render/board.ts#BoardView.#reading`，`BoardDoneLine` 改成两枚 `kind` 加可选的 `latest` · T6 的括注改成「两侧都不产行、相位表零行」 · T13 的测试落点改成既有的 `run/gate/__tests__/gate.test.ts` 与 `run/advance/__tests__/advance.test.ts` · T4 的 `#phaseRow` 指称改成 `#phaseCells` / `#statusCell` 并写明唯一的产者 · T10 的写入枚举只一处，`I3` 不另列名单 · T9 把历史读数 pin 到 `run/ledger/ledger.ts#WaveLine.planTasks` 与 `#Ledger.planTasksOf`（`#closeWave` 是唯一写点，`waveClosedAt` 是另一条读数） | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 20 · 2026-12-06） |
| v0.36 | 2026-12-05 | 追加 T14（notes 正文出格 · `DependsOn: 6` ⇒ `W6{7,8,14}`）—— 评审 25 的 B1：那一步原写在 T4 里，而 T4 的波已闭合，按纪律后续工作进新任务 | [human] · Claude Opus 5（结构面 · 2026-12-05） |
| v0.37 | 2026-12-06 | 计划评审 25（handoff `plan-review-21`）的 6 条（3 blocker · 3 warn）按裁定处理，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：B1 已由编排者在结构面追加 T14 解决，本轮按裁定不动 T4 的内容面 · B2 把随包发布的门行名单写进 T9 与 T13 —— 两处 `Files` 各加 `packages/kairos/skills/cdd-dev/SKILL.md` 与 `packages/kairos/tests/skill-surface-consistency.test.ts`，各补一步「新门行一进 `STRUCTURE_ROWS` 就同批改那份逐行名单」与一条集合相等臂，T9 的验收从「既有引擎测试原样通过」改成两套件全绿 · B3 把 `route` 的拒付词改回派发前那一族：取 `run/gate/preflight.ts#PreFlightReason` 的 `not-your-turn`（规格 §7 写死的字面），`PRE_FLIGHT_REASONS` 与 words 层的句子表同批各加一枚（gate 侧那条两集合相等的既有臂同批重锚），`DISPATCH_REASON` 与 `reason:` 那一行不动 · W4 已由规格 v0.53 的回填解决（`## Constraints` 两道门 · §7「它为此新增一门」），计划侧不再另加规格侧差 · W5 删掉 T6 的两处全序副本（Consumes 的锚点与段位次那一步，验收里那一句同批），改成指向 §1.1 的指针并把 notes 观察块那一族算进去，T14 的位次臂补成「notes 正文与卡点同屏」的必要条件臂（与 T4 的同宽臂成对） · W6 把 T1 那条步骤点的两个用例改成今天的真标题（`lays the program board out as one six-column table with its two tail lines` · ``prints a phase row's six cells: the `#` label, the two readings side by side, and four reads``），并把 `phase <slug>` 前缀的退场指到 Task 3 那一步 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 21 · 2026-12-06） |
| v0.38 | 2026-12-06 | 计划评审 26（handoff `plan-review-22`）的 9 条（3 blocker · 6 warn）按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：B1 `unregistered` 行的首格改印那份文档自己的 `rel`（T3 的步骤、两条字节臂与 T6 的 §4.2 锚点同批改口，`?` 在这一格退场，`BoardUnregisteredRow.rel` 因此有唯一读处）· B2 报告行的判定链在 T6 的三处写成三支并写明第 ① 支先于第 ③ 支，全 Done 那一臂拆成「`overall` 卡住」与「`overall` 健康」两态 · B3 `unregistered` 的行移出程序板的报告行候选集，另补一条「有轮次的 `unregistered` 行」的臂 · W4 `brief` 族集的第二处落进 T7（`Files` 补 `surface/render/board.ts`，臂扫两处）· W5 `render.test.ts` 在本波归 T14，T7 的收尾断言落 `commands.test.ts` 那一族 · W6 按 §5.2 由编排者记进相位记录，T4 的内容面一字不动 · W7 T14 补行内序（`(cycle, attempt, op)`）与同一坐标两次尝试的次序臂 · W8 随包名单只列会打印派发前锚的行，`plan-freeze` 不入名单（它的拒付在轮末）· W9 `#freshOf` 的五处 pin 改到 `run/index.ts#BoardCarriers.#freshOf`，`Run.#roundOf` 是它的读者 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 22 · 2026-12-06） |
| v0.39 | 2026-12-06 | 计划评审 27（handoff `plan-review-23`）的 6 条（2 blocker · 4 warn）按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：B1 `plan-freeze` 那道门的名单派生住在 `surface/index.ts` —— T9 的 `Files` 补 `packages/cdd-engine/src/surface/index.ts` 与 `packages/cdd-engine/src/surface/__tests__/blocked-gates.test.ts`，步骤 6 写明派生式再减「只声明、不拒付」那一族（`OWN_FACE_ROWS` 不动），等式臂落 `blocked-gates.test.ts`；T13 的 `Files` 同批补 `surface/index.ts`（`route` 一进 `STRUCTURE_ROWS` 就自动进派生集，那一处只核对、不改字）· B2 `current` 的定义域去掉 `unregistered` 行（两种行：已登记相位行 · `planned` 行），T2 的 `Produces` 与步骤 10、T3 的 `Produces`、T6 的 §1.3 锚点与步骤 6 同批；T3 的臂换成对照臂（全 Done 再加一份 `unregistered` 文档 → `current: —`、`blockers: —`，那份 `rel` 只出现在表里）· W3 W6 里同写 `board.ts` 的两个任务拆开 —— `BoardDisplay` 的 `detail` docstring 交给 T14（`Produces` · 步骤 · 验收同批），T7 的 `Files` 去掉那一处、臂改成读它（同波）· W4 T7 步骤 1 删掉「重锚 `render.test.ts` 四条观察行臂」这半句（它们已由 Task 1 交付、规格验收 ③ 点名；本任务只重锚 `commands.test.ts` 里 display 那四条与 `words.test.ts` 的列名断言）· W5 T3 步骤 1 同批改 `run/index.ts` 的两处接口注释（`BoardUnregisteredRow` 的 `rel` 是这一行的标签、`BoardPhase.shortName` 为 `null` 的相位不产相位行）· W6 T9 步骤 4 的冻结判定写成「按任务号在轮末那份文档里重新定位该块、比较保留节字节、行号不参与」，并补一条移动臂（块外插入一行致位移而块内一字不动 → 放行） | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 23 · 2026-12-06） |
| v0.40 | 2026-12-06 | 计划评审 28（handoff `plan-review-24`）的 2 条（1 blocker · 1 warn）按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：B1 把列名字面的归属写实 —— T3 的 `Files` 点名 `packages/cdd-engine/src/surface/words/words.ts` 为六列显示名的唯一家、并补上 `words.test.ts`（它的逐名断言读的就是 words 层这一份声明），步骤 1 的六格与表头指到 `boardWords().program`，首格改名那一步与其字节臂以那一份声明为读面，逐名断言在本波同批重锚（W4 不再留一条红着的断言，T7 不重锚那一条）；T3 的验收补同一句 · W1 T6 步骤 7 的 `current:` 值改口为「读 §2.3 的行序算出来」，与 T6 的 `Files` / `Consumes`、T3 的 `Produces` 同侧 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 24 · 2026-12-06） |
| v0.41 | 2026-12-06 | 计划评审 29（handoff `plan-review-25`）的 3 条（0 blocker · 3 warn）按裁定处理（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：W1 T3 步骤 2 的验证按裁定扩成「`tsc` + `words.test.ts` + 该列名的每一处读者各自的臂」—— `surface/render/board.ts#BoardView.#headerCells` 的表头首格臂，加 `render.test.ts` 里 `HEADER_CELLS` 首项与按首格找表头那一处查找式的同批重锚（两条既有断言改形状、不删），两个测试文件同波全绿 · W2 T10 的四个域格按规格 §5.2 的格名重写（空的 · 未变的 · 一对多的 · 缺字段的，各有落点与臂），验收同批点名这四格 · W3 按裁定不动 T4（该块已冻结），差由编排者记进相位记录 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 25 · 2026-12-06） |
| v0.42 | 2026-12-06 | 波 9 评审 1 的 6 条（2 blocker · 4 warn）按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：B1 冻结集合改由**已闭合各波自己的任务号**（`WaveLine#taskIds`）派生，快照（`WaveLine#planTasks`）只回答闭没闭合 —— 读它的内容会在第一波闭合时冻结计划里所有已存在的块（含从未派发的）；T9 的 Produces 与步骤 4 的重算臂、邻臂同批改写 · B2 实现按裁定保持无条件收窄（规格 v0.58 已回填「裁定不经轮次」）：删掉 T9 的「裁定轮不收窄」那一臂，改成「声明不点名任何块时判定面零判定」，T9 的 Consumes 与步骤 6、验收同批改口 · W3 冻结面补**块标题行**并保留**未归一化的原字节**（不 trim、不丢空行），T9 步骤 1 · 步骤 4 与验收补三条原字节臂（标题改写 · 删空行 · 加缩进）· W4 `cl:plan-freeze` 退回与能力值无关的写法、块号槽只留 `capability:` 那一句（四个壳都印它，含没有写面的 `review` tail）· W5 T9 的 `Files` 补 `packages/cdd-engine/src/docs/index.ts`（冻结面类型的桶导出是这一刀的一部分）· W6 两个修订读不出来时判不出就不放行（一条 hard，不折成零违规），T9 步骤 4 与验收补读不出来臂 | [human] · Claude Opus 5（kairos:cdd-dev [P54] tasks-9 fix 1 · 2026-12-06） |
| v0.43 | 2026-12-06 | 计划评审 30（handoff `plan-review-26`）的 3 条（0 blocker · 3 warn）按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：W1 把 T12 改的那两处点名到段与节点 —— `cdd-docs-review/SKILL.md` 的 `Dispatch round` 段与 `carry` 节点的严重度句（今天都写「the severity the prompt's shared calibration assigns」），并补一步重锚 `packages/kairos/tests/self-review-obligations.test.ts` 的 `CALIBRATION_TOKEN` 与其 `both severity sources name the prompt's shared calibration` 一条 —— 重锚后两个严重度段各点名 procedure 的校准块、且都不点名 prompt，断言按新字节保留 · W2 T10 步骤 7 的臂改判 `**Criteria — <type>:**` 那一行**在场且正文为指针**（`surface/render/templates.ts#reviewShell` 那行的正文是常量 `CALIBRATE_POINTER`，与 T12 同名），缺席即红，另几条零出现臂不再能替它放行 · W3 T9 的「规格侧的差」补上冻结集的派生 —— 规格验收 `事实 · 冻结` 的邻块臂读已闭合快照的全量内容（`run/advance/reads.ts#AdvanceReads.#frozenOf`），而计划读 `run/ledger/ledger.ts#WaveLine.planTasks`（闭没闭合）与 `WaveLine#taskIds`（闭掉的是哪几个块）两条分开的读数，交编排者 backfill | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 26 · 2026-12-06） |
| v0.44 | 2026-12-06 | 波 9 评审 2 的 1 条（1 blocker）按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：冻结面改成**从块标题行到块末的连续原字节** —— 按节切片段会在「标题行与第一个 `####` 之间」那一段上判零违规（那里插一行或删一行都不被判），而 §5.2 的冻结含追加，扩展节因此也进面；`FrozenSection` 随面退役（桶导出同批），T9 的 `Steps` 步骤 1 与 4 改口、补两条间隙臂（标题下插一行 · 删标题下那个空行）与一条追加臂（块末追加附录），`Produces` 与验收同批 | [human] · Claude Opus 5（kairos:cdd-dev [P54] tasks-9 fix 2 · 2026-12-06） |
| v0.45 | 2026-12-06 | 计划评审 31（handoff `plan-review-27`）的 3 条（1 blocker · 2 warn）按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：B1 把 T10 的差从「一行」改成规格 §5.2 的**一条差一节、围栏块里三行** —— `Consumes` 的 §5.2 锚点、步骤 3 的四个域格（空的 = 不出现该任务的 `delivered-as:` 那一节 · 未变 = 那一节一字不动 · 一对多 = 每条偏差一节、不改写前一节 · 缺字段 = 没有它那一节）与差的形状（`delivered-as: <任务号>` · `planned: …` · `built: …` 各占一行，追加不改写）、以及 `Acceptance` 同批改口，并补一条臂判每一节围栏块里恰为那三行 · W1 把 T12 步骤 3 从「入口加两档」扩成**整块**（开场那一句 · 两档与判据 · tail）并点名每一部分的来处，臂逐部分各判一次，且断言落在那两块的不同集上（入口那一块与引擎那份 `SEVERITY_RUBRIC`），不落在「入口携带」这个动作上 · W2 把 T12 步骤 2 的搬家跟随到钉住它的那一对文件：`self-review-obligations.test.ts` 的 ⑧ roster 句、`SeveritySplit` 的类注释与那条臂的标题同批重锚 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 27 · 2026-12-06） |
| v0.46 | 2026-12-06 | 计划评审 32（handoff `plan-review-28`）的 3 条（0 blocker · 3 warn）全采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：board 的树上符号按交付实况重记 —— T3 的 Consumes 里 `#programRows` 改 `#programSections`、T4 的同一处改 `#programSections`（charter 行由 `#charterRowOf` 找出、与 `#docCellsOf` 共用 `#roundsCell` 那段拼装）、T14 的 `#tokensOf` 改 `#roundsCell` / `#segmentTailOf`、T1 验收里的 `#token` 改 `#roundsCell`（与它自己的步骤 9 同字）· T13 的 `Files` 去掉 `run/advance/next.ts`：那一份只被读（`DISPATCH_REASON` 与 `reason:` 一字不动、路线头走 `next:` 的既有渲染），写面与步骤自此一致 · T9 的「规格侧的差」第一条改口：规格 §5.1 与验收 `事实 · 冻结` 已回填到轮的产出校验处、`PreFlightReason` 只加 `not-your-turn`、`refused:` 在那一轮上零出现，这一处不再记差 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 28 · 2026-12-06） |
| v0.47 | 2026-12-06 | 计划评审 29（handoff `plan-review-29`）的 2 条（1 blocker · 1 warn）按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：B1 把 T10 的 `capability:` 形状改动跟随到钉住它的那两条既有臂 —— `Files` 补 `packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts`，`Consumes` 点名那一对臂，步骤 5 写明实施与 fix 两个壳此后不带块槽（`{{FROZEN_BLOCKS}}` 只留在 `docs-fix` 的壳里）、收窄那一半按 `docs-fix` 帧另判一条，三条字节臂的落点写实，验收同批 · W1 把 T10 与 T12 各说一半的归属合成一句 —— `Files` 补 `packages/cdd-engine/src/docs/judging/criteria.ts`，步骤 10 写明 `REVIEW_BODY_TEXT` 收成代码面两枚、`reviewGuideOf` 的 docstring 改成代码面一份、`SEVERITY_RUBRIC` 字节不动且只经 `#CRITERIA_BODIES` 的 `wave` / `branch` 折进，并把 `render.test.ts` 那条经 `reviewGuideOf` 拼文档面判据行的臂同批重锚 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 29 · 2026-12-06） |
| v0.48 | 2026-12-06 | 计划评审 30（handoff `plan-review-30`）的七条（1 blocker · 6 warn）按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：B1 把 T13 写成**三道判据、一个顺序** —— `route`（命令或目标与路线头不一致）是结构行、派发时先于线腿，`split`（波不符）与 `pending-fix`（未修 review 独占）仍是线腿的两条、词与印的那一面都不换，`route` 不吞掉它们；T13 的 Objective / Produces / 步骤 2 与 5 / 验收同批改口并补两条次序臂 · W2 T9「规格侧的差」按树的实况写 `#frozenOf`（它按已闭合波行自己的 `WaveLine#taskIds` 收集，快照内容不并进冻结面），并记下规格那一句括注待 backfill · W3 T9 的差清单补第三处 —— 规格 §5.1 与验收 `事实 · 冻结` 的「冻结面是全部保留节」窄于整块连续原字节（§5.2 的「含追加」要求整块），交编排者 backfill，`Consumes` 两处锚点改成引规格原句 · W4 四个 `#` 前缀的模块级名字按树的真名写（`FACE_ROWS` · `CheckedReading` · `OWN_FACE_ROWS` · `PRE_FLIGHT_GATE_NAMES`）· W5 T10 与 T12 的零出现臂改用树上的真片段（`lives where the prompt sends it` · `Severity is the engine's` · `the prompt's shared calibration carries it`），按整句建臂会恒绿 · W6 T12 的 Objective 改成「整块（开场 · 两档 · tail）与它的判据」，与步骤 3 与验收同字 · W7 `not-your-turn` 与 `plan-freeze` 两个面各自写清 —— 后者派发前唯一的可见面是 `checked:` 那一行、`refused:` 里零出现 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan-fix 30 · 2026-12-06） |
| v0.49 | 2026-12-06 | 计划评审 35（handoff `plan-review-31`）的 6 条（2 blocker · 4 warn）按裁定处理（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：B1 按裁定改形 —— 路线判据不再是一道先于线腿的结构行，它落在今天那一个既有拒付点上，写成「一处判断、三个答案」（`not-your-turn` / `pending-fix` / `split`，词与可见面各归各家），T13 的 Objective / Consumes / Produces / Steps / Acceptance 同批改口并补两条次序臂 · B2 补上路线头的落点 —— `Files` 加 `run/advance/reads.ts`，`PreFlightContext` 那一格写进 `Produces`，判点因此落在已持有头的那一侧 · W3 `#PRE_FLIGHT_REASONS` 改成树上的裸名 `PRE_FLIGHT_REASONS` · W4 补同屏臂（`refused:` 与 `reason:` 各取自己的词域，互换即红）· W5 T12 的两行 §6 锚点还原成三句决策，机制句挂到验收「事实 · 文档面的校准」名下 · W6 三块已闭合任务（T2 / T3 / T7）的现在时树断言按裁定不改，差由编排者记进记录 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan docs-fix 35 · 2026-12-06） |
| v0.50 | 2026-12-06 | 计划评审 36（handoff `plan-review-32`）的三条（2 blocker · 1 warn）按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：B1 以「`route` 打印派发前锚」为准 —— 它是 `run/gate/preflight.ts#STRUCTURE_ROWS` 的一行（判序在 `plan-freeze` 之前），同批得一条自己的腿与 `not-your-turn`，`CDD_BLOCKED_GATES` 与随包那份逐行名单里因此各有它一份；「进名字面、不进结构判序」那半句删掉，T13 的 Objective · Files（`line-rows.ts` 与 `drift-station.ts` 退出写面）· Consumes · Produces · 步骤 1 至 4 与 6 · Acceptance 同批改口，`pending-fix` 此后只作 `reason:` 那一行的路由词、`split` 仍由波门作答 · B2 T10 步骤 5 的 `capability` 行改成**值与正文一起改**：实施壳 = `code` 且正文只说代码与本波就地写的测试（文档面只读，需要改文档的发现以 `needs-document-edit` 交出），`docs-fix` 壳 = `content` 且正文只指它自己那一份文档；两条零出现臂的字面取树上原句的片段（实施帧上 `may.amend = content` 零命中 · `MODE_SHELLS` 每一壳里 `the phase-spec, single-spec, overall charter and plan families` 零命中）· W3 T10 步骤 10 同批改 `surface/render/templates.ts#reviewShell` 上方那条 band docstring（文档面印指针、校准块住 procedure 的入口，与 `reviewGuideOf` 的 docstring 同一份措辞），零出现臂的字面取该注释的原句片段 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan docs-fix 36 · 2026-12-06） |
| v0.51 | 2026-12-06 | 计划评审 37（handoff `plan-review-33`）的四条（1 blocker · 3 warn）全采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：B1 T13 的步骤 6 改成先读现状再补缺口 —— `run/advance/lifecycle.ts#Lifecycle.#bindReviewed` 今天已为「`fix` 轮改了自己那份判定文档且完成」绑定它产出的摘要，本任务只把「改了却未完成」那一支补上（`!completed` 的早退收窄成「完成，或本轮提交动过它判定的那份文档」），`implement` 轮与没动过文档的 `fix` 轮仍不绑、绑定点不增，Objective · Files · Produces · Acceptance 同批改口，臂按覆盖态与不覆盖态各一条（后者改动前红）· W2 T13 的 §7 锚点改指规格的现行句（「你现在不在那一步」是一个判据，不是几个补丁），`事实 · 路线` 那一处补一句读法 —— 「收进同一条规则」说的是判据的覆盖面，三个答案仍各住自己的面，`pending-fix` 是路由词、不是拒付词 · W3 T13 的 `Files` 去掉 `packages/cdd-engine/src/surface/index.ts`（`route` 进 `STRUCTURE_ROWS` 后由派生式自动纳入，该文件一行都不用改，步骤 4 明写只读、不在写面上）· W4 T12 的零出现臂与判域对齐 —— 按整目录扫、逐片段报，并写明三片段之外的同义句不在这一臂的判域内（它们归散文面的改口，`branches/single-spec.md` 那一句按名点出），Consumes · Produces 与 Acceptance 同批收窄 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan docs-fix 37 · 2026-12-06） |
| v0.52 | 2026-12-06 | 计划评审 38（handoff `plan-review-34`）的四条（2 blocker · 2 warn）全采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：B1 路线判据的比较键跨两个词域 —— 头那一侧是 `Hop`（含 `branch-review`）、请求那一侧是 `RoundOp`，T13 的比较之前先把头折成 op（折算只住 `run/advance/lifecycle.ts#Lifecycle.opOf` 这一处，不新增第二张映射表），步骤 1 的夹具从头域的真实四种加「没有点名任何一步」一支、步骤 2 补一对词域对齐臂与一条「折算只在一处」的检查，`Produces` 与验收同批 · B2 §5.5 给那一行两个触发形态，T11 按两态写（输出为空且有提交 · 文档线轮的 `doc: +0/−0` 与 `fixed N > 0` 同现），实施线的同一组字节零出现，`Objective` · `Consumes` · `Produces` · `Steps` · `Acceptance` 同批 · W3 T10 的 `Produces` 与步骤 1 补第三问「冻结块上的 finding 走哪一条」（只有两种去处：相位记录里追加一节差 · 新任务承载，原地改写不在其中）· W4 T13 把 `route.hop === null` 的答案写出来（终态 · 交接站 · 软上限 · 失败面各是什么：这一行不判，请求照旧走到线腿与波门的既有答案上，不开偏离通道），并补一条无头臂 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan docs-fix 38 · 2026-12-06） |
| v0.53 | 2026-12-06 | 计划评审 39（handoff `plan-review-35`）的四条（1 blocker · 3 warn）全采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：B1 路线判据的比较面写成**二元组** —— 头折成 `(op, 目标类型)`（`run/advance/lifecycle.ts#Lifecycle.opOf` 折 op、`run/advance/next.ts#NextHop.target` 的 `RouteTarget.type` 给目标类型），与请求的 `(op, type)` 两半任一不等即 `not-your-turn`；两个镜像各一臂（波上的 `review` 而请求 `review --type branch` → 拒付 · 头 `branch-review` 而同一请求 → 放行），目标那一半只比类型、波的身份仍归波门 `split`，T13 的 Produces · 步骤 2 · Acceptance 同批 · W2 T9 补**邻块臂**并写进步骤 4 与 Acceptance —— W1 `{1}` 闭合、W2 `{2}` 一轮未跑而两条块在闭合之前已在计划里 → 冻结集恰为 `{1}`，红面是 `{2}` 出现（把快照内容并进冻结面的那一版在这一臂上红），与重算臂成对，规格侧那条差保留 · W3 T9 的两处树上事实按交付实况写：`FrozenSection` 已在早前那一刀退役、全仓零命中（冻结面今天由 `TaskBlocks.frozenFaceOf` 交出行区间与逐字字节），`GitClient.fileAt(rev, target)` 已在树上并交出三态、本步只确认它被用于两个修订上的同一路径 · W4 T11 的判线来源点名 `run/advance/target-faces.ts#TargetFaces.isDocShape`（与 `run/dispatch/values.ts#DispatchValues.#roleOf` 同源），`doc:` 增长格与 `fixed N` 那一格只作指纹的两个操作数、不参与判线，步骤 2 的第四条臂写明它判的就是这一格 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan docs-fix 39 · 2026-12-06） |
| v0.54 | 2026-12-06 | 计划评审 40（handoff `plan-review-36`）的三条（0 blocker · 3 warn）按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：W1 T9 的 `Files` 第 4 段按实况改写 —— `plan-freeze` 落 `DECLARE_ONLY_ROWS`、不进 `CDD_BLOCKED_GATES`，随包那份逐行名单与 ⑲ 都一字不动，那两条消费者路径因此不在 T9 的写面（把 `route` 一枚加进名单的是 T13，它的 `Files` 与步骤 4 已列），T9 的验收同批注明 ⑲ 只核对不改字 · W2 T10 步骤 7 只让随包字节点名七个保留节名、成员的定义只住该任务 `Consumes` 那一句（引擎符号留在计划侧，`grep-sweep-regression` 的引擎内部名一条仍为零），`Produces` 与 `Acceptance` 同批引用那一处 · W3 T13 步骤 6 的开场句按树收窄 —— `touched` 只门 `fix` 轮，`review` 轮不读它、`implement` 轮不绑定，紧接的那份「不覆盖三类」清单不动 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan docs-fix 36 · 2026-12-06） |
| v0.55 | 2026-12-06 | 波 9 评审 3 的 1 条（1 warn）按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：T9 的 `Consumes` 树上符号行按交付实况改口 —— 冻结面是 `#TaskBlocks.frozenFaceOf` 交出的 `range`（只报坐标、不参与比较）与整块原字节（`range.start..range.end` 一次连续取，不按节切片段、也不按 `RESERVED` 过滤），`TaskBlockGrammar.RESERVED` 只被 `#assertReservedUnique` 那一处重复节断言读、与冻结面无关；原文把冻结面的成员挂在 `TaskBlockGrammar.RESERVED` 上、与 T9 `Produces` 的第三处相抵，是一处失效引用 | [human] · Claude Opus 5（kairos:cdd-dev [P54] tasks-9 fix 3 · 2026-12-06） |
| v0.56 | 2026-12-06 | 计划评审 41（handoff `plan-review-37`）的 2 条（0 blocker · 2 warn）按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：W1 文档面校准那一块的**两个槽**由一处定死 —— T12 的 `Consumes` · `Produces` · 步骤 3 与验收写明那块是四份 shell 共用的同一份字面、`{artifact}` → `document` 与 `{audience}` → `reader` 这一对通用名词对 `spec` · `plan` · `overall` 都成立（`reviewKindOf` 把 `phase-spec` 与 `single-spec` 并进 `spec`，一块只能填一对名词），六枚 kind 专属名词在块里零出现、同一块在四份 shell 上逐字相同（填回 `spec` / `downstream author` 的那一版会让 `--type plan` 与 `--type overall` 印错文档面，而整目录扫描与「与引擎那份不同集」两条都判不到它），T10 删 `REVIEW_BODY_TEXT` 那三行时只引用这一处、不另写第二份名词 · W2 T11 的第一个触发形态落到树上的读 —— 「输出为空」读 `run/ledger/ledger.ts#RoundEnd.logTail`（读到了、里面没有一行非空），「树上有该轮的提交」读 `run/advance/lifecycle.ts#LifecycleReads.commits(groupBase(frame))` 的长度，两个「读不到」态（tail 不可读 · 基准为 `null` 或仓库读不到 ⇒ 零提交）都不算触发，`Consumes` 的树上符号补上这三处读并写明载体坐标与 handoff 草稿的 `findings` 都不是这一格，步骤 1 · 步骤 2 与验收补两条成对必要性臂与两条「读不到」零出现臂 | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan docs-fix 37 · 2026-12-06） |
| v0.57 | 2026-12-06 | 编排者 backfill 两处（W9 的 fix 1 按 `may.amend = code` 交回，非轮次）：`PreFlightContext.route` 的类型按树改成 `RouteHead \| null`（`{ op: RoundOp, type: TargetType }` 的折后投影），折叠点写明只住 `AdvanceReads.#routeHeadOf` 一处（腿只比折好的一对值，`run/gate` 不 import `run/advance`） | Claude Opus 5（编排者 · 2026-12-06） |
| v0.58 | 2026-12-06 | 计划评审 42（handoff `plan-review-38`）的 2 条（0 blocker · 2 warn）按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：W1 T9 的规格侧两处差从「待改口」改成「已同字，不记差」并各附生效版本（冻结面的宽度 = 规格 v0.64、冻结集的派生 = 规格 v0.65），`Consumes` 的两条规格锚点（T9 · T10）改写成规格现行的句子（整块的连续原字节，`RESERVED` 只被解析期的重复键断言 `#assertReservedUnique` 读），收句改成「规格侧三处已同字」 · W2 T13 的 `PreFlightContext.route` 整段统一成 `RouteHead \| null` 的折后投影，`Consumes` · 步骤 2 与验收里 `route.hop` / `route.route.kind` 一类残留读法改成 `route === null`（折前两支只留在步骤 1 的输入夹具里） | Claude Opus 5（kairos:cdd-dev [P54] docs-fix 38 · 2026-12-06） |
| v0.59 | 2026-12-06 | 并入 **T15**（W10 {15} · `DependsOn: 13` —— 与 T13 同文件同函数 `#sceneOf`，后落以免冲突）：交付期发现派发的两个输出格给裸名，而同页其余路径格都是仓库相对坐标，一夜三次事故（`UNREAD` 一次、脏树两次）。规格侧的同批 backfill 见规格 v0.67 §7「派发的路径基只有一个」 | Claude Opus 5（编排者 · 2026-12-06） |
| v0.60 | 2026-12-06 | 编排者把 T15 加宽成「一条基」（非轮次）：从「两个输出格」扩到**所有跨边界带路径的面**（输入格 · 输出格 · `WORKSPACE_DIR` · 载体路径字段 · 台账坐标 · 引擎自产路径 · 旗标收路径 · 提示里的相对地点），臂升成三层（真装配逐格 · 绝对/相对两次派发逐字节 · 手搓夹具改成与生产同形并说明它原先掩住了什么），并交付一张「格名 · 生产者 · 基 · 臂」的清单表 | Claude Opus 5（编排者 · 2026-12-06） |
| v0.61 | 2026-12-06 | 规格评审 52 的两条 blocker 的落点（非轮次）：① 清单的成员判据不得用 layout 的 `path: true`（那一位只表示「点名文件必须存在」，四个输出格都不带它 ⇒ 会恰好漏掉事故那四格）—— T15 的 steps/checkable 按此改；② 两个消费面把冻结面写成「保留节集合」与交付的「连续区间」相反 —— 并入 **T16**（W10 {15,16}，同一波） | Claude Opus 5（编排者 · 2026-12-06） |
| v0.62 | 2026-12-06 | 计划评审 42（handoff `plan-review-38`）的第 2 次尝试（docs-fix 38 · a2）：两条 warn 的字节已在 v0.58 落地，本轮只逐条复核、不再碰冻结块 —— 第 1 次尝试把 W1 的 T9 与 T10 两处、W2 的 T13 一处写在块内，被轮末的冻结判据各记一条 hard（`task 9` · `task 10` · `task 13` is frozen）；冻结块上的差按 §5.2 归相位记录、不重复落进计划，因此本轮的落点只有本表这一行 | Claude Opus 5（kairos:cdd-dev [P54] plan docs-fix 38 · a2 · 2026-12-06） |
| v0.63 | 2026-12-06 | append 两个任务（编排者 · 非轮次）：**T17** 四个文档分支各写一句「行动者是谁」（阈值与两档定义不动，按 type 填槽）· **T18** append 的层纪律由「最后**已记下**的波」收紧到「最后**已派发的**波」，并把「先落树外草稿」写成 append 的第一动作。两者 `DependsOn: 15` ⇒ 层 11 ⇒ **W11 {17,18}**；已闭合的块（T1–T16）一字不动 | Claude Opus 5（编排者 · 2026-12-06） |
| v0.64 | 2026-12-06 | 计划评审 39（handoff `plan-review-39`）的四条（1 blocker · 3 warn）按本轮写面处理：W4 落地 —— T17 步骤 2 与 T18 步骤 2 的探针从中文串换成随包字节里真实存在的那一串（T17 = `the person acting on this document` 在四份分支各恰一处、入口恰一处，`blocker` 与 `warn` 在分支里零出现；T18 = `off the tree` 与 `write the plan` 各恰一处且前者先出现），探不到即红 · B1 · W2 · W3 的落点住在块 15，而派发声明把块 1 … 16 判为冻结（`content except blocks {1 … 16}`），轮末按块级字节判 hard、块内改写一律 `contract-violation`（finding 自己给的两条处置也是相位记录一节差加结构面挂新任务）⇒ 本轮一条块内字节未动，三条 finding 的实质缺口保留，差交编排者记进 `docs/kairos/records/p54.md`，承载那三条臂的工作由结构面新任务接 | Claude Opus 5（kairos:cdd-dev [P54] plan docs-fix 39 · 2026-12-06） |
| v0.65 | 2026-12-06 | append **T19**（`DependsOn: 15` ⇒ 层 11 ⇒ **W11 {17,18,19}**）：规格验收 `路径 · 一条基` 的 ④⑤⑥ 三条臂既不在 T15 的步骤里、也不在树上，而 T15 的块在 W10 闭合时已冻结 ⇒ 按「冻结块不接受编辑」由新任务承载那三条臂（写出来，不是复述） | Claude Opus 5（编排者 · 2026-12-06） |
| v0.66 | 2026-12-06 | 计划评审 39（handoff `plan-review-39`）的第二次派发按裁定落笔（内容面；任务 id 集、每个任务的 `DependsOn` 与波一字不动）：W2 与 W3 落进 **T19**（块 19 在 W11、未冻结；块 1 … 16 一字未动）：T19 的 `Consumes` 补规格验收 `路径 · 一条基` ③ 与 §7 的第一件事、树上符号补 `PATH_CELLS` 的 `INPUT_RULINGS` 一行与手搓 `scene()` 夹具的现形，`Produces` · `Steps` · `Acceptance` 各补两条臂 —— ⑦ 成员判据的两个合取项各带否定面（`INPUT_RULINGS` 由条件 ② 的第二支成立、`BASE_BRANCH` 与 `WORKSPACE_ID` 由条件 ① 判否，只拿「值已是仓库相对坐标」当判据时那两格收得进名单）· ⑧ 手搓夹具的三格与 `#sceneOf` 的产出逐格同形（仓库相对坐标，`/repo` 下的绝对那一形只作历史）；B1 的三条臂已由 v0.65 的 T19 承载，本轮逐条复核在位、不再改字节；W4 已在 v0.64 落地 | Claude Opus 5（kairos:cdd-dev [P54] plan docs-fix 39 · a2 · 2026-12-06） |
| v0.67 | 2026-12-06 | append **T20**（`DependsOn: 19` ⇒ 层 12 ⇒ **W12 {20}** —— W11 已是三个任务，波宽上限 3）：`missing` 的分辨臂（同键的另一份文档 ⇒ 健康）住在 T2/T3 的冻结块之外，由新任务承载 | Claude Opus 5（编排者 · 2026-12-06） |
| v0.68 | 2026-12-06 | 计划评审 40（handoff `plan-review-40`）的 4 条（1 blocker · 3 warn）按裁定落笔（内容面；任务 id 集、每个任务的 `DependsOn` 与波一字不动）：B1 与 W2 按裁定不在本轮写面 —— B1 的分辨臂由已 append 的 T20 承载（v0.67 · `W12 {20}`），W2 的差按 §5.2 记进相位记录（`docs/kairos/records/p54.md` 的那一节），T2/T3 两块已冻结、字节一字不动 · W3 落 T19：⑤ 从「一份真载体的三个格」改成按生产的声明与生产的写点造一份载体再判形（`run/dispatch/handoff.ts#Handoff.read` 那一份声明里 `artifacts` 只声明对象、内层键不声明；三格取值从 `run/dispatch/values.ts#DispatchValues.compose` 的 `INPUT_PLAN` · `OUTPUT_EVIDENCE` · `INPUT_RULINGS` 读），红面写成「某格的生产来源退回裸名」，`.kairos` 被忽略也不影响它跑，与复述检查不再相抵 · ⑥ 的身份一半改住 `run/advance/__tests__/advance.test.ts`（`Files` 同批补上），红面落在 `run/advance/lifecycle.ts#Lifecycle.#bindReviewed` 选错坐标层，log 一半仍住 `dispatch.test.ts` · W4 落 T18：改口的判域从「该句」扩到这一节，两处陈述（层的起点 · 链的起点）同改，checkable 改成「该节里 `recorded` 零出现」，第二处仍是 `last recorded wave` 时这一条红 | Claude Opus 5（kairos:cdd-dev [P54] plan docs-fix 40 · 2026-12-06） |
| v0.69 | 2026-12-06 | 计划评审 41（handoff `plan-review-41`）的 6 条（2 blocker · 4 warn）全采纳，按裁定落笔（内容面；任务 id 集、`DependsOn`、波与六节顺序一字不动）：B1 把 T20 的域从「⑭ 的第二成员」扩到「`事实 · 两集合差` 里没有承接者的成员」—— ⑮ 一并写进去（一格 `✔ Done（hotfix …）` + 一格 `[Pending]`、文档缺席且无配对文档 ⇒ 板面零行，邻臂是同一夹具把 design 格改回 `[Pending]` 时印出一行 `planned`），T20 的 Objective · Consumes · Produces · Steps · Acceptance 同批 · B2 T20 的 `Files` 换到树上真实的两个文件并按臂写明住哪一层 —— 产者半边住 `packages/cdd-engine/src/__tests__/phase-order.test.ts`（`Run` 的登记读数与 ⑭ 既有的四条臂就在那一份）、板面字节半边住 `packages/cdd-engine/src/surface/render/__tests__/board-facts.test.ts`（它只钉「板从登记值印出什么」），`run/play/` 那一层不建 · W3 T20 的联合点改成板上那一处（`run/index.ts#Run.#isMissing` 的 ordinal key 比对 + `packages/cdd-engine/src/bin.ts#Boot.charterReadsOf` 的 `hitsOf` 命中集），`docs/judging/closure.ts#ClosedDocument.#namesDoc` 退出这一块（它只被 `closed()` 调），红面按键比对写 · W4 落 T18：append 阈值的第三个家 `packages/kairos/skills/cdd-docs-review/branches/plan.md` 进 `Files`，`Consumes` · `Produces` · `Steps` · `Acceptance` 改成三个家同改（`cdd-plan` 两处 + 这一处）· W5 落 T19：Objective 按今天的树写，手搓 scene 夹具的三格在 T15 交付后已是仓库相对坐标，⑧ 锁的是「夹具与 `#sceneOf` 的产出逐格相同」，缺口只有那三条臂 · W6 落 T19：⑤ 的红面改到真的会变字节的产者一侧（`#sceneOf` 交回裸名 · `ArtifactIdentity.nameOf` 交出裸名），`DispatchValues.#rel` 是幂等折叠、撤掉不改字节 | Claude Opus 5（kairos:cdd-dev [P54] plan docs-fix 41 · 2026-12-06） |
| v0.70 | 2026-12-06 | 计划评审 42（handoff `plan-review-42`）的 7 条（1 blocker · 6 warn）按裁定落笔（内容面；任务 id 集、每个任务的 `DependsOn`、波与六节顺序一字不动）：B1 把规格 v0.73 那条续行臂落进 **T20** —— 一格只有 `section` 与 `summary` 而 `line` 缺时续行印 `  - <section> <summary>`，邻臂是同一夹具补上 `line` 后印 `  - <section>:<n> <summary>`，`Files` 补 `render.test.ts`（续行字节由 `BoardView.#continuationBody` 交出），`Objective` · `Consumes` · `Produces` · `Steps` · `Acceptance` 与标题同批 · W2 T17 与 T18 同写 `branches/plan.md` 的两块各写明「同一波的唯一实现轮写这两处、区域不相交」（T17 写四份分支的「行动者」句，T18 只写 append 阈值那一段），两块的 `Files` 括注此后与写面同侧 · W3 T20 的分辨臂按树改写 —— 命中集按 basename 精确匹配，格点一个索引里没有的名字只会产出空集并判缺席，因此分辨臂的夹具是「索引里两份同键文档、格点了本行配对的另一份」，`Files` 那句「已住在其中」改成「新建分辨臂、重锚已有的缺席对照臂与健康邻臂」 · W4 缺席对照臂的红面换成真的会翻的那一处（命中数判据放宽成「有一条命中即不缺席」），与分辨臂的红面（key 比对换成 `rel` 比对）各判 `#isMissing` 的一侧，「拆序数折叠」退场 · W5 T20 步骤 4 的读面一次定死：⑭ 两条住产者层（`Run.registrationOf` 交出的三个差集读数，不渲染板）、⑮ 两半各住自己那一份、续行那一臂住渲染层 · W6 T18 步骤 1 的探针从 `recorded` 收到 `recorded wave`，并点明判域是 `**Appending work**` 那一条本身（嵌套子条 `The freeze point` 里的 `recorded in the phase record` 与阈值无关、不进判域） · W7 变更历史 v0.57 行的裸竖线转义成 `\|` 并补上作者格；这一格是内容判 —— 行形状的臂只数格数，数不出「这一格本来是作者」，裸竖线因此只能靠人核 | Claude Opus 5（kairos:cdd-dev [P54] plan docs-fix 42 · 2026-12-06） |
| v0.71 | 2026-12-06 | 计划评审 43（handoff `plan-review-43`）的 3 条（0 blocker · 3 warn）按裁定落笔（内容面；任务 id 集、每个任务的 `DependsOn`、波与六节顺序一字不动）：W1 T20 的 ⑭ 分辨臂锚点改按规格原句写（格写 `…-p<n>.md`、本行配对 `…-p<n>-design.md` ⇒ 判健康），并写明树上那两处事实 —— `packages/cdd-engine/src/bin.ts#Boot.charterReadsOf` 的 `hitsOf` 按 `path.posix.basename` 精确匹配格里的名字，索引里只有 `…-p<n>-design.md` 时命中集为空、`run/index.ts#Run.#isMissing` 的命中数判据返真 ⇒ 那一形判缺席，健康的读法要求索引里两份都在，与规格原句的差记进相位记录交编排者 backfill；`Objective` · `Consumes` · `Produces` 与步骤同批 · W2 T19 步骤 ⑤ 的红面从 `run/ledger/artifacts.ts#ArtifactIdentity.nameOf` 交裸名换成真的折基处（`run/advance/reads.ts#AdvanceReads.#sceneOf` 丢掉 `workspace.relOf(...)`、或 `run/dispatch/values.ts#DispatchValues.compose` 对该格不再走 `#rel`），并写明 `nameOf` 交裸名是它的契约、今天即此返回 ⇒ 不是红面，`Produces` 的红面同批取同一处 · W3 T20 的 ⑮ 零行臂红面改指 `packages/cdd-engine/src/__tests__/phase-order.test.ts`（`run/index.ts#Run.registrationOf` 交出的 `planned` 那一侧），`board-facts.test.ts` 那一臂写明是字节半边（登记值由文件里自造的夹具交出，撤守卫不翻它） | [human] · Claude Opus 5（kairos:cdd-dev [P54] plan docs-fix 43 · 2026-12-06） |
