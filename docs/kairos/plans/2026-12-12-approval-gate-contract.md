---
title: '审批门只授权引擎指名的那一轮（Plan）'
doc-type: plan
date: 2026-12-12
slug: '2026-12-12-approval-gate-contract-design'
base: develop
---

## Constraints

- **散文不键入被派发那一轮的命令。** 三份 `Approval gate` 段落只能点 `cdd board` 与它印出的 `next:` 值；被派发那一轮的命令字面量一律不写（规格 D2(c)，那是这条禁令的唯一声明处）。
- **一个产出点。** 那个 `next:` 值只由 `packages/cdd-engine/src/surface/render/route.ts#RouteRenderer#nextValue` 产出；`run/` 侧只携带 hop，不拼字节（规格 D3）。
- **范围只到 `route`。** 那一行 detail 挂在 `gate === "route"` 的拒绝上；其余结构腿与五个 station 的拒绝零新字节（规格 D3 的范围句 · A9）。
- **判据不动。** `route` 行仍只比 `{op, type}` 一对词；四处字节本期零变化：board 的 `next:` / `reason:` 两行、`route` 拒绝的正文句、`lineRefusalText` 的内联形、以及拒绝记录的 `detail` 格与 board 的 `refused:` 行（规格 D7 · D4 的字节面）。
- **散文面是三处。** 三份 `Approval gate` 段落；`packages/kairos/skills/cdd-dev/SKILL.md` 的 Output contract 里那一句把两个 `next:` 面分开的话（规格 D6：D3 证伪了它的前提，故本期收它）；以及 `packages/kairos/README.md` 与 `packages/kairos/README.zh-CN.md` 里那一句把自查说成已批准结论的话（规格 D1 证伪了它 —— 批准是作者的、授权的是 `cdd board` 印出的 `next:` 那一轮，自查不是 dispatch 的许可来源；双语同形改写）。
- **消费面纯度。** 五份 `SKILL.md` 的改动只点读者能敲的命令与可观察结果，零引擎内部名（不改它们在 `packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY` 下的标题结构）。

### Task 1: 引擎面 —— hop 从读取面走到 `route` 拒绝行

#### Objective
把「`route` 拒绝时它要求的是哪一轮」做成一条只有一个产出点的行：读取面的同一次装配把那个 hop 交给 gate（与 `route` 格取同一个值），gate 的同一个拒绝装配点在**只有 `route` 行拒绝时**把它带上 verdict，surface 的唯一渲染点把它拼成一行 detail（**经 `refusalDetails` 从 verdict 携带的 hop 追加，不经 `#details`** —— 那个数组的首条同时喂拒绝记录的 `detail` 格与 board 的 `refused:` 行）。其余结构腿与五个 station 的拒绝字节不变。

#### Files
- Modify: packages/cdd-engine/src/run/advance/reads.ts
- Modify: packages/cdd-engine/src/run/gate/preflight.ts
- Modify: packages/cdd-engine/src/surface/render/route.ts
- Test: packages/cdd-engine/src/run/advance/__tests__/reads.test.ts
- Test: packages/cdd-engine/src/run/advance/__tests__/advance.test.ts
- Test: packages/cdd-engine/src/run/dispatch/__tests__/dispatch.test.ts
- Test: packages/cdd-engine/src/run/gate/__tests__/gate.test.ts
- Test: packages/cdd-engine/src/surface/commands/__tests__/check.test.ts
- Test: packages/cdd-engine/src/surface/render/__tests__/render.test.ts

#### Consumes
- **规格锚**（`docs/kairos/specs/2026-12-12-approval-gate-contract-design.md`）
  - D3 —— 那一行、它的唯一产出点、以及「run 只携带 hop」的分层
  - D3 的范围句 —— 只到 `route`，其余结构腿与五个 station 不加
  - D4 —— 结构面走 detail row，任务腿内联形不动
  - D7 —— 判据仍只比 `{op, type}`，board 字节不变
  - A1（装配 seam）· A2 · A3 · A4 · A5 · A9
  - 验收前言 · 两个 seam 与「散文面不是 seam」—— 装配 seam 由 A1 的**装配格**承载（`reads.test.ts`：经 `AdvanceReads#preflight` 交出携带 hop 的 context，再由同一个格渲染成字节），渲染 seam 由 `render.test.ts` 承载（A3 · A4 · A9 各一格，A1 的字节臂在那里只作邻居）；散文面没有 seam，只有 B1 的读回
- **树上符号**（只读）：`packages/cdd-engine/src/run/advance/reads.ts#AdvanceReads#preflight`（`route` 格与 hop 的唯一装配点）· `packages/cdd-engine/src/run/gate/preflight.ts#PreFlight#vet` 与其 `#refuse`（拒绝的同一装配点）· `packages/cdd-engine/src/run/gate/preflight.ts#RouteHead`（保持一对词）· `packages/cdd-engine/src/surface/render/route.ts#RouteRenderer#nextValue` 与 `#refusalDetails` · `packages/cdd-engine/src/run/advance/next.ts#NextHop`
- **前序交付**：无（本计划的第一波）

#### Produces
`packages/cdd-engine/src/run/gate/preflight.ts#PreFlightContext` 的新格 `nextHop: unknown`（**不透明承载** —— gate 段不得命名 advance 段的类型，`run/gate/__tests__/gate.test.ts#foreignEdges` 那条 twin pin 把它判死在编译期；收窄只发生在 surface 的唯一读取点 `#refusalDetails`。装配上与 `route` 格同一次装配交出的同一个对象；`null` 不在这一格里 —— 它的域与 `AdvanceReads#hopOf` 的返回一致，那个装配面没有「不交出 hop」这一支）· `#PreFlightVerdict` 的新格 `next?: unknown`（同上，不透明承载；只由 `#refuse` 在拒绝行是 `route` 时填；「这条拒绝带不带一个 hop」的 `null` 由它的可选性表达）· `packages/cdd-engine/src/surface/render/route.ts#RouteRenderer#refusalDetails` 在既有 detail rows 之后追加的那一行 `  next: <值>`（输入是 verdict 携带的 hop，`PreFlightVerdict#details` 一格不动）

#### Steps
- `reads.ts`：`preflight()` 里对 `hopOf(frame)` 只取一次，同一结果同时喂 `route` 格与新增的 `nextHop` 格（两格同源，不由第二次 `hopOf` 产出） — checkable: `rg -n 'nextHop' packages/cdd-engine/src/run/advance/reads.ts` 命中一处赋值；`pnpm exec tsc --noEmit -p packages/cdd-engine` 退出 0
- `preflight.ts`：`PreFlightContext` 加 `readonly nextHop: unknown`（不透明承载：本段不命名 `NextHop`，收窄在 surface 的唯一读取点），注释写明它是**所携带的那个 hop 本身**、与 `route` 格同源，且 `null` 不在这格里（`AdvanceReads#hopOf` 的返回是 `NextHop`，装配面没有「不交出 hop」的分支）；「这条拒绝带不带 hop」由 `PreFlightVerdict#next` 的可选性表达。注释另写明 `route` 格为 `null` 的那四格（终态 · handoff · soft-cap 裁决 · `route` 为 `null` 的失败面，A3 的四格）是 **`route` 格为 `null` 而 hop 仍在**的格 —— 那里 `route` 行放行、不产生 `route` 拒绝 — checkable: `rg -c 'readonly nextHop' packages/cdd-engine/src/run/gate/preflight.ts` 为 1；tsc 退出 0
- **四处 `PreFlightContext` 字面量各补 `nextHop` 一格** —— 两个 `contextOf`（`surface/commands/__tests__/check.test.ts` · `run/gate/__tests__/gate.test.ts`）、`run/dispatch/__tests__/dispatch.test.ts` 的 `gate.vet({ … })` 内联字面量、`run/advance/__tests__/advance.test.ts` 的 `LifecycleReads#preflight` 桩返回（经 `run/advance/lifecycle.ts#LifecycleReads#preflight` 的 `(frame, holding) => PreFlightContext` 定型）。四处都不经 pipeline、没有帧，故都取同一个 **`reason` 取词表一枚 token、`face` · `target` · `hop` · `to` · `route` 五格一律 `null` 的 `NextHop`（`run/advance/next.ts#NextHop` 的六格全给）**；真路径上的那一格由 `reads.ts` 的装配交出该帧的 hop，A3 的臂那份按规格的四格各造、不取这一份固定值。四处字面量都在装配面之外 —— **装配面只有一处**：`reads.ts#AdvanceReads#preflight`，另外三处是喂 gate 与喂桩的读数，不是第二个装配点；新格保持必填，故漏装配在 `tsc` 上红（TS2741），而不是在运行期静默 — checkable: `rg -c 'nextHop' packages/cdd-engine/src/surface/commands/__tests__/check.test.ts packages/cdd-engine/src/run/gate/__tests__/gate.test.ts packages/cdd-engine/src/run/dispatch/__tests__/dispatch.test.ts packages/cdd-engine/src/run/advance/__tests__/advance.test.ts` 各**至少** 1（`run/gate/__tests__/gate.test.ts` 为 3 —— 它的两条新臂各需一个**特定** hop：`route` 那格要 `toBe` 同一对象、`tree-clean` 那格要证明「带了也不印」）；`pnpm exec tsc --noEmit -p packages/cdd-engine` 退出 0
- `preflight.ts`：`PreFlightVerdict` 加 `readonly next?: unknown`（不透明承载；`null` 不在这格里 —— 「带不带 hop」由可选性表达），并在 `#refuse` 里只对 `spec.gate === "route"` 填 `next: ctx.nextHop` —— **范围仍由 `#refuse` 决定一次**，渲染面读的是 verdict 带过来的那个决定（`verdict.gate` 与 `verdict.next`），不是重新判行名 — checkable: `rg -n 'next:' packages/cdd-engine/src/run/gate/preflight.ts` 在 `#refuse` 体内命中一处且带 `gate === "route"` 的条件；tsc 退出 0
- `route.ts`：`refusalDetails` 在 **`verdict.gate === "route" && verdict.next != null`** 时把那一行追加到既有 detail rows 之后（前缀取词表里 `next:` 行标签，与 capsule 同一标签；缩进随既有 detail rows），字节由 `nextValue(verdict.next)` 产出。**两个条件各钉一件事**：行名钉范围（只有 `route` 拒绝带这一行），`next != null` 钉「verdict 带没带 hop」—— 后者是 `#refuse` 的决定，不是 hop 的形状。渲染面读 `verdict.gate` 不是新门类：`refusalBody` 已经在读同一格（`#rowWord(verdict.gate, …)`）。**「退化词不可达」这句只对 gate 产出的 verdict 成立**：`#refuse` 只在拒绝行是 `route` 时填 `next`（其余五个会拒绝的结构行 `tree-clean` · `in-flight` · `graph` · `plan-ledger` · `doc-contract` 与五个 station 上它是 `undefined`；`plan-freeze` 只声明、不拒，故不入此数 —— A9 的另一侧），而 `route` 行只在 `RouteHead` 非 `null` 时拒绝 —— 那要求 `hop` 与 `target` 都非 `null`，故 `nextValue` 的退化词（`done` · `blocked <docType>` · soft-cap 的 message）在**装配面**到不了这条行上。**对渲染 seam 的输入不成立**：那条 seam 手工构造 verdict，A3 / A9 两格正是那样构造的，故 guard 读行名，不声称「被填的 hop 一定可派发」。**新行不写进 `PreFlightVerdict#details`** —— 那一格的首条仍是原因词，`#detailOf` 的输入与 board 的 `refused:` 行都不动 — checkable: `rg -n 'nextValue' packages/cdd-engine/src/surface/render/route.ts` 在 `refusalDetails` 体内命中；`rg -n 'details' packages/cdd-engine/src/run/gate/preflight.ts` 在 `#refuse` 体内不带 `next`；`pnpm -C packages/cdd-engine exec vitest run src/surface/render` 退出 0
- 臂：`reads.test.ts` 加 A1 的装配格 —— **装配与渲染同在一个格里，A1 的接受句因此有一个具名载体**：`const context = wired.reads.preflight(wired.frame, { kind: "absent", locked: false })`、`const verdict = await wired.gate.vet(context)`，再对**同一个 verdict** 调 `refusalBody` 与 `refusalDetails`，断 `refusalBody(verdict)` 仍是 `not-your-turn` 那一句、`refusalDetails(verdict)` 恰是一行 `  next: <route.nextValue(context.nextHop)>` 且与该 hop 的取值逐字节相等（渲染器由 `new RouteRenderer(new Words({ clock: wired.env.process.clock }))` 直接构造 —— 该文件已 import `Words`）；同时断 `nextHop` 与 `route` 同源：同一帧下 `route` 非 `null` 时 `nextHop` 是那个 hop。**代价写进本任务已列的 `Files`**：A1 的帧要求 pipeline 的前沿停在 plan 面（`#routeHeadOf` 才读出 `{ op: "review", type: "plan" }`），而 `wire()` 今天把 `phase-spec` 与 `plan` 两条线各记一次 review —— A1 的格只记 `phase-spec` 那一条（`plan` 线仍未审），故 `wire()` 多一个「记哪几条线」的参数、缺省仍是今天的两条；这个参数与这个格都在 `packages/cdd-engine/src/run/advance/__tests__/reads.test.ts` 里，不新增文件。`gate.test.ts` 加两格（`route` 行拒绝时 verdict 带 `next`；`tree-clean` 行拒绝时 `next` 为 `undefined` —— A9 的装配侧）；`render.test.ts` 加 A1 违规、A3 四格各一格、A4 的 wave / branch 两个 mirror、A9 的 `gate: "tree-clean"` 各一格的字节臂 —— **A2 不在新增清单里**：渲染面造不出「同轮放行」的输入（`refusalDetails` 只被拒绝路径调用，一个被放行的 verdict 无论 guard 怎么写都答 `[]`，那样的臂是恒真断言，正是「检查因为什么都不做而通过」），A2 由既有的两处事实承担 —— 同轮放行的臂 `reads.test.ts#admits the step it assembled, and refuses the request beside it — the production pair`（`expect((await wired.gate.vet(context)).ok).toBe(true)`），与「被放行时 stderr 上零新字节」这一侧的**生产面调用事实**：`refusalDetails` 只在拒绝路径上被调用（`packages/cdd-engine/src/surface/index.ts#Cli#writeStructureBlocked` 结构腿 · 同一个类的 `#reportBlocked` line 腿 · `#reportPreview` 的阻止分支），一个被放行的 verdict 到不了这三处；渲染面不为此再立一条臂。A3 四格喂的是 `gate` 不是 `route` 的 verdict（`route` 格为 `null` 时 `route` 行放行，那一格上不存在 `route` 拒绝可喂）携带一个 **`hop` 轴为 `null` 的 `NextHop`**（六格里 `hop` 一格为 `null`、`reason` 取词表一枚 token，其余四格按该格要走的终态 / handoff / soft-cap / 失败面填），断言 `refusalDetails` 零追加 —— 无空行、无 `(none)` 退化值；A4 两个 mirror 仍拒且印 wave 那一句；A9 的 verdict 携带一个**非 `null`** 的 hop，断言 `refusalDetails` 零追加、正文逐字节同本期之前。A3 与 A9 两格都喂一个非 `null` 的 `next`，故 presence-only 的 guard（`verdict.next !== undefined`）会在两格上多印一行而红 —— 臂不空转 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/advance/__tests__/reads.test.ts src/run/gate/__tests__/gate.test.ts src/surface/render/__tests__/render.test.ts` 退出 0

#### Acceptance
- `pnpm exec tsc --noEmit -p packages/cdd-engine` 退出 0；`pnpm -C packages/cdd-engine exec vitest run` 退出 0（规格 A6）。
- A1：一次 `review --type plan` 的 head 配一次 `implement --tasks 1` 的请求，`refusalBody` 之后恰一行 `  next: <那个 hop 的 nextValue>`，且该行与同一个 hop 单独经 `nextValue` 的取值逐字节相等；正文 `not-your-turn` 那一句零变化 —— **载体是 `reads.test.ts` 的 A1 装配格**，装配与渲染在同一条调用链上（`preflight` → `vet` → `refusalBody` / `refusalDetails`），故这句要求的输入就是它自己装配出来的那一次拒绝；`render.test.ts` 的 A1 字节臂只作邻居，不承担这句。
- A2 由既有的两处事实承担 —— `reads.test.ts` 的 `admits the step it assembled, and refuses the request beside it — the production pair`（同轮放行：`ok === true`），与生产面的调用事实（`refusalDetails` 只在拒绝路径上被调用 —— 结构腿 `packages/cdd-engine/src/surface/index.ts#Cli#writeStructureBlocked` · `#reportBlocked` 的 line 腿 · `#reportPreview` 的阻止分支，故一个被放行的 verdict 上 stderr 零新字节）；渲染面不再为它立臂（那样的臂恒真）。A3 · A4 · A9 各自的格见 `render.test.ts` 的新臂（A9 的装配侧另见 `gate.test.ts`）；A5（board 字节不变）由既有 board 臂全绿承担。
- 第四处冻结字节：一条 standing 的 `route` 拒绝写进记录后，它的 `detail` 格仍是原因词（board 的 `refused:` 行逐字不变）—— 臂断言加在 `gate.test.ts` 一侧（verdict 的 `details` 不被新行污染），字节读数取真正渲染 `refused:` 行的两个机主：`render.test.ts` 的 `prints one refusal row per state, and none for an absent record` 与 `gate.test.ts` 的 `keeps the refused tail and the routed reason in their own word domains` —— `pnpm -C packages/cdd-engine exec vitest run src/surface/render/__tests__/render.test.ts src/run/gate/__tests__/gate.test.ts` 退出 0（`src/surface/__tests__/` 只有 `blocked-gates.test.ts`，读的是 `CDD_BLOCKED` 行集合的等式，不渲染 board）。
- D4 的两侧：任务腿 `lineRefusalText` 的内联形零变化 —— 它落在本任务改的同一个文件里，所以这一条不由路径 diff 判，由 `render.test.ts` 里既有的 `lineRefusalText` 臂全绿承担；结构腿走的是新增的 detail row，不改任何既有行。
- 范围可由两处断言：`rg -c 'gate === "route"' packages/cdd-engine/src/run/gate/preflight.ts` 为 1（范围的决定点），`rg -c 'gate === "route"' packages/cdd-engine/src/surface/render/route.ts` 也为 1（读回那个决定的唯一一处 guard）—— 没有第三处。

#### DependsOn
none

### Task 2: 消费面 —— 三份 gate 段落与两份 front-matter

#### Objective
把三份 orchestrator 的 `Approval gate` 段落按规格 D2 的三段重写（归属 · 授权对象 · 由引擎 `next:` 提名），删掉把 author-side 自查说成批准的那一句；并给两个被引擎派发的 round skill 加上 `user-invocable: false`；同批改写 `cdd-dev` 的 Output contract 里那一句被 D3 证伪的话（两个 `next:` 面各自的行形），以及 `packages/kairos/README.md` 与 `README.zh-CN.md` 里那一句被 D1 证伪的话（自查不是批准，授权对象是 `cdd board` 印出的那一轮；双语同形）。触发面与停几次不动。

#### Files
- Modify: packages/kairos/skills/cdd-dev/SKILL.md
- Modify: packages/kairos/skills/cdd-plan/SKILL.md
- Modify: packages/kairos/skills/cdd-spec-writer/SKILL.md
- Modify: packages/kairos/skills/cdd-docs-review/SKILL.md
- Modify: packages/kairos/skills/cdd-docs-fix/SKILL.md
- Modify: packages/kairos/README.md
- Modify: packages/kairos/README.zh-CN.md

#### Consumes
- **规格锚**
  - D1 —— 审批权归作者、授权对象是那一轮；自查从不授权 dispatch
  - D2 —— 三段契约与「空值不是许可」
  - D5 —— `user-invocable: false` 落哪两份、为什么不立臂
  - D6 —— 散文面是三处：三份 gate 段落、`cdd-dev` Output contract 那一句与 README 双语那一句
  - D8 —— 触发面不变
  - B1 —— 三处散文的读回判据
  - Constraints · 消费面纯度 —— 三份 gate 段落、`cdd-dev` 的 Output contract 那一句与 README 双语那一句只点读者能敲的命令与可观察结果，零引擎内部名
  - Constraints · 自包含（D6 的第二句）—— 每份 gate 段落、`cdd-dev` 的 Output contract 那一句与 README 双语那一句各自单独读得通：不引本规格、不引另外两份技能
- **树上符号**（只读）：`packages/cdd-engine/src/env/process/host.ts#DISPATCH`（哪两个 skill 由引擎派发 —— 读它定名单，不把它写进散文）· `packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY`（五份文件的标题结构必须不变）· `packages/kairos/tests/self-review-obligations.test.ts`（既有臂：`clauseOf` 取 `**Approval gate**` 到下一个加粗子句之间的全部文字，再对三份 gate 子句断言三处字节必须存在 —— 改写保留它们即绿，换句式、删一句或把提交声明挪出子句即红）
- **前序交付**：无

#### Produces
三份 `Approval gate` 段落的新字节（`cdd-dev` 的归属句、`cdd-plan` 与 `cdd-spec-writer` 的同形句、三份都指向 `cdd board` 印出的 `next:` 值）· `packages/kairos/skills/cdd-docs-review/SKILL.md` 与 `packages/kairos/skills/cdd-docs-fix/SKILL.md` 的 front-matter 新键 `user-invocable: false` · `packages/kairos/README.md` 与 `packages/kairos/README.zh-CN.md` 名册表下面那一句的新字节（双语同形）

#### Steps
- `cdd-dev`：删掉 `that approved it`，改说这套东西是**作者的**批准、批准的是 `cdd board --plan <path>` 印成 `next:` 的那一轮，并写明 author-side 自查不是 dispatch 的许可来源；`before the first implement / review / fix dispatch of a slug` 的触发句保留。**三处既有字节留在 gate 子句内**（`**Approval gate**` 到下一个 `**X` 加粗子句之间）：`submit … to the author and stop` · `dispatch only after an explicit approval` · 提交声明 `this document was written by the orchestrator in this session` —— 读它们的是 `packages/kairos/tests/self-review-obligations.test.ts`，删掉三句之一、换掉句式，或把提交声明挪出子句，都会让 `each gate stops the dispatch until the author explicitly approves` 或 `each approval-gate sentence carries the submission declaration` 红。**散文面没有 grep**：那一步由引擎的 `next:` 行给出这件事、以及 `next:` 落在 gate 子句内，都由 B1 的读回判 — checkable: `rg 'that approved it' packages/kairos/skills/cdd-dev/SKILL.md` 无输出且退出 1
- `cdd-plan` 与 `cdd-spec-writer`：同一句形改到 D2 的三段（只差被写文档的名词），resume 由 `cdd board --spec` / `--plan` 印出的 `next:` 值提名，不键入那一轮的命令 — checkable: `rg -c 'dispatch only after an explicit approval' packages/kairos/skills/cdd-plan/SKILL.md packages/kairos/skills/cdd-spec-writer/SKILL.md` 各 1；`rg -n 'the self-check conclusion that approved it' packages/kairos --glob '!**/CHANGELOG.md'` 无输出且退出 1
- 三份 gate 段落都补「空值不是许可」的落法 —— 散文只写条件：`next:` 行不指名一个可派发的轮次时，没有要授权的轮次，那句话不得把批准说成授权一次 dispatch；可观察词只取读者在 board 的 `next:` 行上看得见的那些。四格的枚举留在规格 `A3`，不复制进 `SKILL.md`；本句是给实现者的口径，不是要抄进散文的枚举 —— `handoff` · `soft-cap` 这类引擎内部格名不进散文。**散文面不设读数**：读数只认一个短语，写对了而换了句式的落法会被证伪、把短语放进别的子句又空转，判据是 T2 Acceptance 的 B1 读回；也不设零命中 grep —— `handoff` 三份都有别的、合法的出现（`cdd-dev` 3 次 · `cdd-plan` 1 次 · `cdd-spec-writer` 2 次），`soft-cap` 只在 `cdd-dev` 有 1 次、另两份为 0，故这三份的理由是条件本身（散文只写读者在 board 的 `next:` 行上看得见的词），而不是「这些词已经出现过」
- `cdd-dev` 的 Output contract：把那句「refusal face 的 `next:` 是单行 stderr 里的后缀」改成两面各自的行形 —— 任务腿的 `next:` 是单行里的内联后缀（` — <cause> · next: <值>`），`route` 拒绝的 `next:` 是缩进两空格的 detail 行；紧随其后那句（扫行首 `next:` 问的是 capsule 的问题）原样保留 — checkable: `rg -n 'suffix inside a single stderr line' packages/kairos/skills/cdd-dev/SKILL.md` 无输出且退出 1（旧字节已走）；两个面各自的行形由 T2 Acceptance 的 B1 读回逐句判 —— 该段整条 `Invocation discipline` 在树上是一行，任何计行数的读数都答同一格，故这一侧不设读数
- `packages/kairos/README.md` 与 `packages/kairos/README.zh-CN.md`：把名册表下面那一句（呈上产物连同批准它的自检结论）改成 D1 · D2 的读法 —— 呈上的是产物，批准是作者的、授权的是 `cdd board` 印出的 `next:` 那一轮，自查不在批准链上；位置不动（仍在名册表与安装节之间，`packages/kairos/tests/presentation-surface.test.ts` 只判标题骨架、定位句与镜像标题序，不判这段），双语同形、不引本规格、不引任何技能；若判定「一个规则两个家」应当收掉而不改写，删句也算满足本条，但两语必须同形 — checkable: `rg -n 'the self-check conclusion that approved it|批准它的自检结论' packages/kairos --glob '!**/CHANGELOG.md'` 无输出且退出 1
- 两份 round skill 的 front-matter 加 `user-invocable: false`，标题结构一格不动 — checkable: `rg -c '^user-invocable: false$' packages/kairos/skills/cdd-docs-review/SKILL.md packages/kairos/skills/cdd-docs-fix/SKILL.md` 各 1

#### Acceptance
- `pnpm -C packages/kairos exec vitest run` 退出 0（规格 A7：front-matter 仍过真 YAML 解析，标题注册表与节点语法不变）。
- 消费面纯度：`rg -n 'RouteHead|refusalDetails|PreFlightContext|advance/reads|AdvanceOutcome' packages/kairos/skills packages/kairos/README.md packages/kairos/README.zh-CN.md` 无输出且退出 1。
- B1 读回：三处散文逐句读 —— 三份 gate 段落按规格 D2 的 (a)(b)(c) 与那条空值句；空值句另按「只点读者在 board 的 `next:` 行上看得见的词」读，用引擎内部格名点名 `next:` 的落点即算违反（`handoff` 三份文件里另有合法的出现 —— `cdd-dev` 3 次 · `cdd-plan` 1 次 · `cdd-spec-writer` 2 次；`soft-cap` 只在 `cdd-dev` 有 1 次、另两份为 0 —— 故逐句读，grep 不判）；`cdd-dev` 的 Output contract 那一句按「两个面各自的行形」读；`packages/kairos/README.md` 与 `README.zh-CN.md` 那一句按「呈上的是产物、批准是作者的、授权的是 `cdd board` 印出的 `next:` 那一轮、自查不在批准链上」读，且两份镜像说的是同一件事。另读自包含（规格 Constraints · 自包含）：三份 gate 段落、`cdd-dev` 的 Output contract 那一句与 README 双语那一句各自不引本规格、不引另外两份技能，单独读得通。逐条结论连同不适用项一并进 T4 的记录。
- 既有臂的字节面：三份 gate 子句仍含 `submit … to the author and stop` · `dispatch only after an explicit approval` · 提交声明 `this document was written by the orchestrator in this session`，且提交声明仍在 `**Approval gate**` 子句内（`clauseOf` 的边界是下一个 `**X` 加粗子句，新句要写在这两句之间，别另起加粗子句）—— `pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` 退出 0（`each gate stops the dispatch until the author explicitly approves` 与 `each approval-gate sentence carries the submission declaration` 两条）。
- D8 的读数：三份文件里 `before the first … dispatch` 的触发句仍在原处，未被改写。

#### DependsOn
none

### Task 3: 发布声明 —— 两包 minor changeset

#### Objective
给本期两处消费面变化各写一条 `minor` 的 changeset —— 消费面可见字节变化仍是 minor，`major` 机器禁（`.changeset/README.md` 的 D74 判据）。

#### Files
- Create: .changeset/approval-gate-contract.md

#### Consumes
- **规格锚**：D9（版本级）· D2（散文面）· D3（拒绝行）
- **权威**：`.changeset/README.md`（分级判据与文件形的声明处）
- **前序交付**：T1 的拒绝行、T2 的三份段落 · `cdd-dev` 的 Output contract 那一句 · README 双语那一句与两份 front-matter

#### Produces
`.changeset/approval-gate-contract.md` —— `@oscaner-skills/kairos` 与 `@oscaner-skills/cdd-engine` 各一条 `minor`

#### Steps
- 写 changeset：kairos 一条说「三份 orchestrator gate 的审批归属与提名方式改写，README 双语那句「呈上产物连同批准它的自检结论」同批改写，两份 round skill 不再出现在 `/` 菜单」；cdd-engine 一条说「`route` 拒绝行印出它要求的 `next:` 值」；两侧都判 `minor` — checkable: 两条读数都锚在 front matter 的整行上（级别字只住在 fence 里，`scripts/__tests__/changeset-levels.test.ts#levelsOf` 也只解析 fence —— 正文提到级别字既不证伪也不凑数）：`rg -c '^"@oscaner-skills/(kairos|cdd-engine)": minor$' .changeset/approval-gate-contract.md` 为 2；`rg -n '^"@oscaner-skills/(kairos|cdd-engine)": major$' .changeset/approval-gate-contract.md` 无输出且退出 1
- 跑分级门禁，确认没有被误判成 `major` 的条目 — checkable: `pnpm exec vitest run scripts/__tests__/changeset-levels.test.ts` 退出 0

#### Acceptance
- `pnpm exec vitest run scripts` 退出 0（根套件：changeset 分级 · emit 漂移 · 文档门禁）。
- `git ls-files --error-unmatch .changeset/approval-gate-contract.md` 会失败（这是 Create 的失败形），而 `git status --porcelain .changeset` 能看到它是未跟踪的新文件；提交后它必须出现在 `git ls-files` 里。

#### DependsOn
1, 2

### Task 4: 记录与全量门禁

#### Objective
把本期的交付读数、计划与实交付的差异、以及 B1 的读回名单登记成一份记录，并把仓库门禁跑绿收口。

#### Files
- Create: docs/kairos/records/2026-12-12-approval-gate-contract.md

#### Consumes
- **规格锚**：全部裁定（D1–D9）与验收（A1–A9 · B1）是这份记录的判据来源
- **规格锚**：Constraints · 零模块级裸函数 —— `pnpm run check:no-bare-functions`（`validate` 的一环），本期新增行为落在既有 `RouteRenderer` 的成员上
- **前序交付**：T1 的引擎面与臂读数、T2 的散文面与 B1 读回、T3 的两条 changeset

#### Produces
`docs/kairos/records/2026-12-12-approval-gate-contract.md` —— 交付读数 · 差异登记（计划与实交付的每一处，一条一节）· B1 的逐条结论

#### Steps
- 记交付读数：A1–A9 各自的臂名与所在文件、两个套件与 `validate` 的终态、B1 的三处散文结论（三份 gate 段落 · `cdd-dev` 的 Output contract 那一句 · README 双语那一句） — checkable: `rg -c '2026-12-12-approval-gate-contract' docs/kairos/records/2026-12-12-approval-gate-contract.md` ≥ 1 且 `git ls-files --error-unmatch docs/kairos/records/2026-12-12-approval-gate-contract.md` 在提交前失败
- 记差异：计划与实交付的每一处偏离一条，写成 `delivered-as` / `planned` / `built` 三行，只追加不改写 — checkable: 本期不是零偏离（Acceptance 点名的那两节 `delivered-as: T1` 即两处），故记录不写「零偏离」一行；`rg -c '^delivered-as: ' docs/kairos/records/2026-12-12-approval-gate-contract.md` 与记录里声明的条数一致
- 跑全量门禁 — checkable: `pnpm run validate` 退出 0（规格 A8）

#### Acceptance
- `pnpm run validate` 退出 0；`pnpm run emit:check` 报 fresh（本期无 emit 触发面，读数应仍是 fresh）。
- 两节 `delivered-as: T1` 的差异必须在记录里存在，其余各项即使零偏离也不得以「零偏离」一行交差 —— 这两处偏离由已闭合的 T1 承担（T1 字节不动，差异落在记录里）：① 承载格的机制叙述 —— `planned` 写「收窄在 `#refusalDetails` · twin pin 在编译期判 · `nextValue(verdict.next)` 逐字拼字节」，`built` 写「收窄在 `RouteRenderer#hopCarried`（`surface/render/route.ts`）· 边界由 `run/gate/__tests__/gate.test.ts` 的 `the segment boundary` 用例（`imports no later run segment …`）在测试期判 · 步 4 经 `#hopCarried` 收窄后调 `nextValue`」；② A4 的两个家 —— `planned` 写「A4 全由渲染 seam 的两个 mirror 承载，两 mirror 仍拒」，`built` 写「渲染格只断印出的值取自 hop（拒绝是 verdict 的输入，不是断言）· `type` 的比较照旧由既有 `gate.test.ts` 的 `compares the target's TYPE too — an op-only compare would admit the mirrors` 用例真判」。
- 记录不是 doc root 条目，按**身份**判、不按文件名判：`git ls-files docs/kairos/records/2026-12-12-approval-gate-contract.md` 命中；它落在 `docs/kairos/records/` 之下、front-matter 零 `doc-type`，因此不是 `charters` · `specs` · `plans` 三个 doc root 的任何一条目。（旧稿在这里写成「三处不出现该文件名」，是一条**文件名形状**规则 —— 本计划自己就合法地带着这个名字，故那一行永远无法变绿；这条禁令的活家是 `AGENTS.md` 的「A document's identity is what it declares, never what it is called」段。）

#### DependsOn
1, 2, 3

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-12 | 计划落 v0.1：四任务三波 —— T1 引擎面（hop 从读取面走到 `route` 拒绝行，一次装配、一处产出、范围由装配点定）· T2 消费面（三份 gate 段落按规格 D2 改写 + 两份 front-matter）；T3 changeset（两包 minor）挂在 T1 与 T2 之后；T4 记录与 `validate` 收口。`backfill-design` 阶段先回填了规格 D3 的范围句（那一行只属 `route` 行），plan 与 spec 同批一致 | [human] · pi · group/perch-orchestrator |
| v0.2 | 2026-12-12 | **设计回填的同步（规格 v0.5 的 F1 · F3）**：散文面从三处扩到四处（T2 增 `cdd-dev` 的 Output contract 那一句，B1 读回随之覆盖它）；T1 定死「新行经 `refusalDetails` 从 verdict 的 hop 追加、不经 `#details`」，并把拒绝记录的 `detail` 格与 board 的 `refused:` 行写成**第四处冻结字节**，附臂 | [human] · pi · group/perch-orchestrator |
| v0.3 | 2026-12-12 | **第 1 轮评审修复**：board 的 standing 拒绝行统一称 `refused:`（五处 —— 旧稿的行名与 `WORDS.refusal.token` 的值 `refused:` 不符，树上没有任何以旧名开头的 board 行）；`surface/commands/__tests__/check.test.ts` 的 `PreFlightContext` 字面量进 T1 的 `Files`，`nextHop` 保持必填（可选化会让「漏装配」通过类型检查，而那正是 A1 要钉的失败模式）；`route.ts` 的 guard 收成 `verdict.next !== undefined` 并写明退化词为何不可达；第四处冻结字节的读数换成真正渲染 `refused:` 行的两个机主（`render.test.ts` · `gate.test.ts`，`src/surface/__tests__/` 不渲染 board）；T1 · T2 · T4 的 `Consumes` 补齐三处无主锚（seam 声明 · 消费面纯度 · 零模块级裸函数）；空值句改成只写条件，四格枚举留在规格 `A3`，引擎内部格名不进散文 | [human] · pi · group/perch-orchestrator |
| v0.4 | 2026-12-12 | **第 2 轮评审修复**：`route.ts` 的 guard 改成 `verdict.gate === "route" && verdict.next != null`（行名钉范围 · `next != null` 钉 verdict 带没带 hop），「退化词不可达」收成「只对 gate 产出的 verdict 成立，对渲染 seam 的输入不成立」；`PreFlightContext` 的新格收成 `nextHop: NextHop`（与 `hopOf` 的返回一致，`null` 只由 `PreFlightVerdict#next` 的可选性表达），`contextOf` 的字面量取 `reason` 取词表一枚 token、其余五格一律 `null` 的 `NextHop`；A3 · A9 两格改喂真 hop 并按规格的 seam 输入重写，presence-only guard 会在两格上红；`soft-cap` 的出现次数按文件改成事实（`cdd-dev` 1 · 另两份 0），`cdd-plan` / `cdd-spec-writer` 的不设零命中理由换成条件本身；T2 的 `Consumes` 补「Constraints · 自包含」锚，B1 读回加自包含一句；范围的两处读数改成装配点一处 + `route.ts` 一处 | [human] · pi · group/perch-orchestrator |
| v0.5 | 2026-12-12 | **第 3 轮评审修复**：T1 的 `Files` 补两行（`run/dispatch/__tests__/dispatch.test.ts` · `run/advance/__tests__/advance.test.ts`）—— 必填的 `nextHop` 会让这两处不在写面里的 `PreFlightContext` 字面量在 `tsc` 上报 TS2741；补格那一步改成成员列举（四处字面量逐一点名，装配面仍只有 `reads.ts#AdvanceReads#preflight`），无帧 `NextHop` 的取法按 `next.ts#NextHop` 的六格写全（`reason` 一枚 token、其余五格 `null`）；A2 从 `render.test.ts` 的新臂清单移出（渲染面造不出「同轮放行」的输入，那样的臂恒真），改记由既有 `reads.test.ts` 放行臂与既有 render 臂承担，新臂清单改为 A1 · A3 · A4 · A9；v0.3 / v0.4 两行的字面量计数扫到同一份成员名单 | [human] · pi · group/perch-orchestrator |
| v0.6 | 2026-12-12 | **第 4 轮评审修复**：散文面按 Constraints 的计数单位从两处扩到三处 —— T2 的 `Files` 补 `packages/kairos/README.md` 与 `README.zh-CN.md` 两份手维护的消费面，新增改写那一句的一步（自查不是批准，授权对象是 `cdd board` 印出的那一轮，双语同形），Objective · `Produces` · `Consumes` 的三条锚与 B1 读回 · 消费面纯度 · 自包含同批覆盖，两个零命中读数的 scope 从 `packages/kairos/skills` 扩到 `packages/kairos`（`--glob '!**/CHANGELOG.md'`），T3 的 changeset 描述与 T4 的读回名单随之；删掉 `cdd-dev` 那一步的 `rg -n 'next:'` checkable（它今天在目标文件上就已命中，空转），该步的机制面交给 B1 的读回；`route.ts` 那一步的「其余四个结构行」改成五个（补 `plan-ledger`，`plan-freeze` 只声明不拒），与规格 D3 的范围句同口径；点名既有臂 `packages/kairos/tests/self-review-obligations.test.ts` 钉住的三处字节，并写明删哪一句会让哪一条红 | [human] · pi · group/perch-orchestrator |
| v0.7 | 2026-12-12 | **第 5 轮评审修复**：A1 的载体收成一处 —— `reads.test.ts` 的装配格从「只断 `nextHop` 与 `route` 同源」改成「一次真实装配走到字节」（`preflight` → `vet` → `refusalBody` / `refusalDetails`，渲染器在该格直接构造），`plan` 面前沿这一代价写进同一步（`wire()` 多一个「记哪几条线」的参数，文件不变），与 T1 `Consumes` 的 seam 声明对齐；A2 的第二侧从不存在的 render 臂改成生产面调用事实（`refusalDetails` 只在拒绝路径上被调用），`reads.test.ts` 既有臂的标题引全；删掉 T2 两步里的两条散文字形读数（`no round to authorise` · `detail row`），两处的散文面交给 B1 的读回 | [human] · pi · group/perch-orchestrator |
| v0.8 | 2026-12-12 | **波 1 评审的文档回填（reviewer 指定，不改代码）**：承载格的两个类型从 `NextHop` 改成 `unknown` —— `run/gate` 不得命名 advance 段的类型，收窄在 surface 的唯一读取点；四处字面量的读数从「各 1」改成「各至少 1」，并写明 `gate.test.ts` 为 3 的理由（两条新臂各需一个特定 hop） | [human] · pi · group/perch-orchestrator |
| v0.9 | 2026-12-12 | **第 6 轮评审修复**：T3 的两条整文件词数读数（`rg -c 'minor'` 为 2 · `rg -c 'major'` 为 0）换成只看 front matter fence 的整行形（包键行以 `: minor` / `: major` 结尾），正文提到级别字既不证伪也不凑数；T3 Objective 的 `case` 跨度删掉，只留 D74 的复述；F1 · F2 落在已冻结的 T1 上，按裁定取差异登记 —— T1 字节不动，T4 的 Acceptance 点名记录必须存在两节 `delivered-as: T1`（承载格的机制叙述 · A4 的两个家），T4 的记差异一步同批改成「本期不是零偏离」 | [human] · pi · group/perch-orchestrator |
| v0.10 | 2026-12-12 | **波 3 评审的文档回填（reviewer 指定，orchestrator 落）**：T4 的「记录不是 doc root 条目」一条从判文件名改成判身份 —— 旧稿要求三个 doc root 不出现该文件名，而本计划自己就带着它，那一行按构造永不成立，且是 `AGENTS.md` 明禁的文件名形状规则；改写为「落在 `records/` 下 · 零 `doc-type`」两条可判事实 | [human] · pi · group/perch-orchestrator |
| v0.11 | 2026-12-12 | **第 7 轮评审修复**：T4 的 Acceptance 与 v0.10 行用同一句话把「以名字承载身份」这条纪律指向两个家 —— `AGENTS.md` 与一个正文已随 `b9d480e8` 的 charter 重写退役的决策 id；现收成一个家：两处都只引 `AGENTS.md`（这条纪律在树上的活家；charter 的 `## Document scope` 也把纪律的活家点在 `AGENTS.md` 与 `.changeset/README.md`），退役的那个 id 不再作为家出现在本文件里。两处都不属于冻结块 1–3 的内容，故原地改、不登记差异 | [human] · pi · group/perch-orchestrator |
