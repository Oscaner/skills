---
title: '循环纪律的归属：接管接上 · 派发段的代价与账本（P52 实施计划）'
doc-type: plan
date: 2026-12-04
slug: 2026-12-04-engine-doc-tooling-p52-design
base: develop
---

## Constraints

- **接管不新建机制。** 树上已有 `InFlight.acquire` → `#takeOverStale()` → `Lock.discardCarrier()` → `acquire()` 这条链，缺的是 `Lifecycle.#dispatch` 把它接上。任何「在 `Lock` 上加一个 recovery 输入」或「在 gate 里清 carrier」的写法都超出本相位：前者绕不过 `discardCarrier()` 的两条规矩（本实例持锁时拒清 · 失败放行），后者把 gate 变成 carrier 的所有者。
- **授权送腿①，不送裸 flag。** `OccupyOptions.recover` 的注释写的是「the explicit takeover, threaded from the gate's authorization」—— 送 `Authority.takeover` 算出的 `aborted`，不送 `frame.recover`：`#takeOverStale()` 不判记录指向哪一轮，裸 flag 会清掉一条指别轮的陈旧记录。
- **全称必带触发点。** 一句写成「总是 / 一定」的话，先问它的触发点是什么：入账的触发点是 occupancy 返回 `ran`（被 harness abort 杀掉的轮什么都不返回）；「代价」的主语是 `CommandScope` 为 `dispatch` 的那三行（读命令与预览不取锁）。规格 v0.4 的五条评审意见里三条栽在这一条上。
- **一处承诺只许有一个家。** 「折进账本」这句作废的承诺在四处注释与一条测试注释里（`inflight.ts` 头 · `authority.ts` 头 leg① · `Takeover#aborted` doc · `abortAllowed` doc · `dispatch.test.ts:332`），删一处比不删更坏。
- **消费者面纯度。** 六份 SKILL.md 不出现相位号、程序史、被否方案的叙述；理由写成通用原则。不新增小节（`skill-anatomy` 的标题注册表会拒）。
- **两份 changeset 各写枚举，不写数。**

### Task 1: 引擎 · 把已有的接管接上 · 杀掉的轮不入账 · 作废承诺的五处

#### Objective
让 `--recover` 走到 `Lock.discardCarrier()`：`Lifecycle.#dispatch` 把 `Authority.takeover` 的腿①（`aborted`）送进 `occupy` 的 options；被杀的尝试**不入轮**（触发点是 occupancy 返回 `ran`，被杀的那次什么都不返回），其次数由 `harnessAbortCount` 记 —— 它今天有类型、有零值、有解析而**没有写入者**；同时删掉「收编被杀的那一轮」这条承诺的**全部五处**（它承诺的东西不存在：`Ledger#recordRound` 的唯一调用者是 `#book`）。

#### Files
packages/cdd-engine/src/run/advance/lifecycle.ts · packages/cdd-engine/src/run/dispatch/inflight.ts · packages/cdd-engine/src/run/gate/authority.ts · packages/cdd-engine/src/run/ledger/ledger.ts · packages/cdd-engine/src/run/dispatch/__tests__/dispatch.test.ts · packages/cdd-engine/src/run/advance/__tests__/advance.test.ts

#### Consumes
规格 §1.1–§1.4 · `OccupyOptions.recover` 的注释 · `Authority.takeover` 的三条腿 · `Ledger#recordRound` 的唯一调用者 `#book`

#### Produces
`--recover` 带死记录 + carrier 时派发进行且 carrier 被清 · 被杀的那次不进账本（`waves` 不多一行）· `harnessAbortCount` 有写入点 · 五处作废承诺删净

#### Steps
- `Lifecycle.#dispatch` 组 options 时带上腿①的授权：`occupy(record, body, { ending, ...(authorization.aborted ? { recover: true } : {}) })` —— 授权来自 `Lifecycle.advance` 已经算出的 `authorization`（它今天只用了 `kind === "blocked"`），把它传递到 `#dispatch` 的入参上，不在 `#dispatch` 里重算 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/advance` 绿
- 对「没有返回 `ran` 的轮」记账：`harnessAbortCount` 的写入点在账本的那一次写上（`Ledger` 的单一写点），由腿①的接管触发；被杀的尝试**不写 wave 行** —— checkable: 新增臂「a killed attempt leaves no wave row and bumps the abort counter」，并保持既有臂「books `child-exit` for a non-zero exit and `completed` for a clean one」绿
- 删五处作废承诺，逐处点名：`run/dispatch/inflight.ts` 头注释 · `run/gate/authority.ts` 文件头 leg① · 同文件 `Takeover#aborted` doc · 同文件 `abortAllowed` doc · `run/dispatch/__tests__/dispatch.test.ts:332` 注释 —— checkable: `grep -rn "fold" packages/cdd-engine/src/run/ | grep -v __tests__ | wc -l` 为 0，且 `grep -rn "folded into the ledger" packages/cdd-engine/src | wc -l` 为 0
- 成对臂：活持有者 + `--recover` 仍拒（既有臂「never crosses a live holder, whatever the flag says」不动）；死持有者 + carrier + 无 flag 仍拒且印 `--recover` 那句 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/gate src/run/dispatch`

#### Acceptance
`--recover` 在「死记录 + carrier」上放行，且**没有第二份 `rmSync`** —— carrier 只由 `Lock.discardCarrier()` 清，`Lock` 一个字节不动 · 被杀的尝试在 `waves` 里零行，`harnessAbortCount` 增一 · 五处作废承诺零命中 · 活持有者照旧拒绝

#### DependsOn
none

### Task 2: 引擎 · 一个事实的答案必须一致（真派发拒面 + 预览）

#### Objective
同一个 `InFlight.inspect` 的状态被读不止一次（门一次 · 占位在 `held` 后一次 · 取锁失败再一次），而两个面今天把「记录已死」印成持有者身份句。把选字点改成按记录的活性选：`held` 只在记录读成活着时印；记录读成死时印那一行本来就有的 stale 形态（目标事实缺失走第四态）。不并成一次读 —— 并了之后拒面会印出门那一刻的记录，而另一个派发可能在两次读之间赢得锁。

#### Files
packages/cdd-engine/src/surface/render/preview.ts · packages/cdd-engine/src/surface/index.ts · packages/cdd-engine/src/surface/__tests__/（或既有 render 测试）· packages/cdd-engine/src/run/gate/__tests__/gate.test.ts（若拒面文案的臂住在那里）

#### Consumes
规格 §1.5 · `IN_FLIGHT.lockHeld` / `IN_FLIGHT.held` / `IN_FLIGHT.stealable` / `IN_FLIGHT.targetGone` 的词表 · `Cli#heldReportOf` 的入参类型 `Extract<InFlightReading, {kind:"held"}>`

#### Produces
预览与真派发拒面对同一个状态给出同一句话 · 状态词表零改动

#### Steps
- `Preview.#lockValueOf` 不再无条件调 `inFlightLock(record)`：记录读成死时选 stale 那一族（`targetGone` 非空走第四态，否则 stale）—— checkable: 新臂「the preview says one thing about a dead record」（同一份输出里不再同时出现 `held by pid` 与 `the holding process is gone`）
- `Cli#reportHeld` 与 `Cli#heldReportOf` 的 `inFlightHeld` 填充按同一判据收窄（`#writeStructureBlocked` 自己一个字段也不填）；不带新词、不加字段 —— checkable: 新臂「a stale holder's refusal names the state, not a holder」
- 既有臂全绿（`pnpm -C packages/cdd-engine exec vitest run src/surface src/run/gate`）

#### Acceptance
记录读成死时，预览与真派发各自只印一句、且两句同义 · 词表零新增 · 活持有者仍印身份句

#### DependsOn
none

### Task 3: kairos · 六份派发段与三个环

#### Objective
六份 SKILL.md 的派发段各写三件事：**代价**（主语是 `CommandScope` 为 `dispatch` 的那三行，读命令与预览不在内）· **读法**（整份读一次、在任何别的命令碰它之前；查询不许是首次读）· 删掉旧的三串禁令（它们列举的是代理）。三个真正派发引擎轮的流程（`cdd-dev` · `cdd-plan` · `cdd-spec-writer`）另写两件：**账本按线**（wave / document / branch，读 `end.cause` 不读退出码；被杀的那次不入账）与**环的闭线条件**；写权的理由各写一句、只点引擎的答复 `doc-drift`，机制解释留在 `cdd-design` I2。

#### Files
packages/kairos/skills/cdd-dev/SKILL.md · packages/kairos/skills/cdd-plan/SKILL.md · packages/kairos/skills/cdd-spec-writer/SKILL.md · packages/kairos/skills/cdd-design/SKILL.md · packages/kairos/skills/cdd-close/SKILL.md · packages/kairos/skills/cdd-docs-review/SKILL.md

#### Consumes
规格 §2.1–§2.3 · §3.1–§3.2 · `CLI_COMMANDS` 的 `CommandScope` · 三份环退出句的既有字节

#### Produces
六份派发段各带代价与读法 · 三份带账本按线与闭线条件 · 三处写权只点 `doc-drift`

#### Steps
- 六份：把「Output filtering is forbidden — no piping to …」那串换成顺序规则；把「同步跑的后果」写进派发义务那句（主语 = 派发级命令）—— checkable: `grep -c "no piping to" packages/kairos/skills/*/SKILL.md` 全为 0，且每份都含「读一次」与「dispatch」两个事实（`grep -l "dispatch" packages/kairos/skills/*/SKILL.md` 六份齐全）
- 三份环（`cdd-dev` · `cdd-plan` · `cdd-spec-writer`）：环退出加闭线条件（无 blocker 的评审 + 修复落地 ⇒ 闭；返回过 blocker ⇒ 修复后一次确认性评审；由 `next:` 指路）—— checkable: `pnpm -C packages/kairos exec vitest run` 绿（`skill-anatomy` 的标题注册表拒新标题）
- 三份的账本句各按自己那条线写；`cdd-dev` 写两条（wave + branch），另两份写 document —— checkable: `grep -c "end.cause" packages/kairos/skills/*/SKILL.md` 为 3
- 三处写权只点 `doc-drift`，不复述机制（机制在 `cdd-design` I2）—— checkable: `grep -c "hands the same face back" packages/kairos/skills/*/SKILL.md` 为 1（只在 `cdd-design`）

#### Acceptance
六份各写自己那句、无整段复制 · 三份带闭线与按线账本 · `doc-drift` 的机制解释仍只有一个家 · `skill-anatomy` 与 kairos 全套绿

#### DependsOn
1, 2

### Task 4: 变更集与收口证据

#### Objective
两包各一条 changeset（`cdd-engine` minor · `kairos` minor），枚举而不写数；`docs/kairos/records/p52.md` 追加 `## 结果与证据`。

#### Files
.changeset/p52-recover-path.md · .changeset/p52-loop-disciplines.md · docs/kairos/records/p52.md

#### Consumes
Task 1–3 的交付 · 规格的 Acceptance criteria

#### Produces
两条 changeset · 记录的第二节

#### Steps
- 两条 changeset：引擎那条写 `--recover` 的接管接上、被杀不入账与计数、两处报告一致；kairos 那条写六份派发段与三项环纪律 —— checkable: `pnpm run changeset status` 两个包各在其中，`pnpm exec vitest run scripts/__tests__/changeset-levels.test.ts` 绿
- `p52.md` 追加 `## 结果与证据`，逐条对上规格的八条验收 —— checkable: 文件含该节且八项各有对应句
- 全量闸 —— checkable: `pnpm run validate` exit 0

#### Acceptance
两条 changeset 均为 minor 且枚举不写数 · 记录第二节落地 · `pnpm run validate` exit 0

#### DependsOn
3

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-04 | 首版：四个任务（接管接上 · 一个事实一个答案 · 六份派发段与三个环 · 变更集），波次 {1,2} → {3} → {4} | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-04） |
