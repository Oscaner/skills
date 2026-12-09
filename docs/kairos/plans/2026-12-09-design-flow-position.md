---
title: 'Design-flow 路由 · 实现计划'
doc-type: plan
date: 2026-12-09
slug: '2026-12-09-design-flow-position-design'
base: develop
---

## Constraints

- **判据来源只有一个**：`docs/kairos/specs/2026-12-09-design-flow-position-design.md` 的 `## Acceptance` A1–A7。本计划不重述它们，只把每条拆成任务里的读数。
- **A3 与 A4 同批落地**：删退场簇与把两份 `CARRIERS` 改为派生互为前提，二者同属 Task 1 —— 中间不留一棵红着的树。
- **机械臂只判字节与结构**：第 ⑳ 条臂判「同一名字五处一致」「两句在位」「四 token 零命中」，不判散文含义（spec `## Constraints` 第 2 条）。
- **消费面纯度**：`packages/kairos/skills/**` 不出现引擎内部名（源路径 · 类名 · 私有成员），英文主源，无中文镜像。
- **不新增 `## ` 标题、不新增判定节点、不动 README 与 `description`**（spec `## Constraints` 第 3 条）。
- **版本级（D74）**：changeset 只发 `minor`，只发 `@oscaner-skills/kairos`；`packages/cdd-engine` 零改动，故 `emit:check` 无新触发。

### Task 1: `cdd-design` 路由契约改写 · 两份 `CARRIERS` 同日派生

#### Objective
把 spec D1–D5 落进 `packages/kairos/skills/cdd-design/SKILL.md` 的消费面字节：种类轴与三分支（D1）· 产物式 `I1`（D2）· 位置纪律（D3）· 拒绝行（D4）· `Round rhythm` 整簇退场（D5）。同一批把两份手写的 loop 成员表改为由 roster 派生 —— 前者删掉那簇借来的义务，后者是它不被同一根钉子重新钉住的前提。

#### Files
- Modify: packages/kairos/skills/cdd-design/SKILL.md
- Modify: packages/kairos/tests/review-loop-clean-tree.test.ts
- Modify: packages/kairos/tests/status-routing-convergence.test.ts

#### Consumes
spec 的 D1–D5；`packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ROSTER` 的 `family` 字段（派生的唯一来源）。

#### Produces
拒绝 token `not-a-design-request` 在五处的同名字节；`packages/kairos/tests/review-loop-clean-tree.test.ts#CARRIERS` 与 `packages/kairos/tests/status-routing-convergence.test.ts#CARRIERS` 两个由 roster 派生的绑定。

#### Steps
- 删掉前置段 `Round rhythm` 整簇四句与它的括号说明，在段末另起一项 `**Position discipline** — …`（D3 的正文逐字）— checkable: `rg -c "one review pass per dispatch|a fix round re-enters the review while the route is not done|clean before entering review|writes no tree during dispatch" packages/kairos/skills/cdd-design/SKILL.md` 零命中（`rg` 以 1 退出），且 `rg -c "Position discipline" packages/kairos/skills/cdd-design/SKILL.md` 印出 1
- digraph 加第三条出边与新终态（`M -->|not-a-design-request| B` · `B((BLOCKED: not-a-design-request))`）— checkable: spec `## Background` 那条 python 读数印出 `12 15`
- `explore-context` 的 `Exit` 报四项（request kind · ledger source · ownership candidate · next node），`ownership candidate` 在种类非 `design` 时报 `none` — checkable: 该节点段内三串各命中一次，且段内 `none` 命中 ≥1
- `mode?` 的 `Do` / `Read` / `Exit` 三条重写；`Exit` 三支逐条成句，第三支的分支词即拒绝 token — checkable: 该节点段内 `not-a-design-request` 命中 ≥1 且 `phase-registered?` 与 `run-grilling-session` 各在
- `I1` 换成产物句（带「在 writer 接手之前」的限定词与 `code`）— checkable: `rg -c "this flow's only artefact is a verdict"` 印出 1，且 `rg -c "no code, no document"` 印出 1
- `## Failure Modes` 补一行：behavior 含拒绝 token、恢复动作与 `stop` — checkable: `rg -c "hand the request back"` 印出 1
- 两份测试的 `CARRIERS` 改为 roster 派生（同一个 `family` 谓词），文件头与标题改口、不再出现成员计数 — checkable: `rg -c "cdd-design" packages/kairos/tests/review-loop-clean-tree.test.ts` 零命中（`rg` 以 1 退出），且 `rg -c "SKILL_ANATOMY" packages/kairos/tests/status-routing-convergence.test.ts` 印出 ≥1
- 在 `review-loop-clean-tree.test.ts` 内新增**源形臂**：读两个测试文件自己的源码，抽出各自的 `CARRIERS` 绑定行，断言它引用 roster 与一个 `family` 谓词、且不含成员名字面量数组 — checkable: `rg -c "readFileSync\(fileURLToPath\|import.meta.url" packages/kairos/tests/review-loop-clean-tree.test.ts` 印出 ≥1（该文件首次读自身路径）且新臂判的两行就是上一条改的那两个绑定

#### Acceptance
- `pnpm -C packages/kairos exec vitest run tests/review-loop-clean-tree.test.ts tests/status-routing-convergence.test.ts tests/skill-anatomy.test.ts` 退出 0。
- `rg -n "not-a-design-request" packages/kairos/skills/cdd-design/SKILL.md` 的五处岗位（前置段·`explore-context` 节点段·`mode?` 节点段·digraph 的边标签与终态标签·`Failure Modes` 表行）逐处抽出后逐字节相同；不数总数，判的是这五处各在且同形。
- `pnpm exec tsc --noEmit -p packages/kairos/tests` 退出 0。

#### DependsOn
none

### Task 2: 动作族缺席读数（D6 · A5）

#### Objective
把事件的动作族加进既有的 ban 表，并把头部的不变式改成覆盖整表的三支 —— 新增四行各写一条销毁理由，既有三行按各自的不变式原样保留。

#### Files
- Modify: packages/kairos/tests/recovery-wording.test.ts

#### Consumes
spec 的 D6；`packages/kairos/tests/recovery-wording.test.ts#RECOVERY_HOOK_BANS` 的既有机制与其 `RecoveryHookBan` 类型。

#### Produces
四条新增 ban（`rm -rf` · `git reset --hard` · `git push --force`／`-f` · `git clean -f*`）与覆盖整表的三支头部不变式。

#### Steps
- `RECOVERY_HOOK_BANS` 追加四行，每行一条销毁理由 — checkable: `rg -c "reset --hard" packages/kairos/tests/recovery-wording.test.ts` 印出 1
- 测试标题改成成员中性的形态（不再逐项枚举既有三串）— checkable: `rg -c "pgrep / git stash / checkout --" packages/kairos/tests/recovery-wording.test.ts` 零命中（`rg` 以 1 退出）
- 文件头 ① 说明改为三支覆盖整表（不是恢复步骤 · 制造第二真相 · 毁掉工作树），`pgrep` 不再被列进销毁类 — checkable: 头部注释段内 `not a recovery step` 与 `second truth` 各在，且 `rg -c "process hunting is not a recovery step" packages/kairos/tests/recovery-wording.test.ts` 印出 1（既有理由未被改写）

#### Acceptance
- `pnpm -C packages/kairos exec vitest run tests/recovery-wording.test.ts` 退出 0。
- 反向对照（控制读数，不是本任务的判据；它的命中不属于本任务的写面）：`rg -c "discard" packages/kairos/skills/` 印出 ≥1 —— 证明零读数来自「没有」，不是来自「没扇」。

#### DependsOn
none

### Task 3: 第 ⑳ 条臂 —— 拒绝的名字与两句纪律

#### Objective
在既有的外部比较门文件里加第 ⑳ 条，把 spec A2 与 A3 的三项判据一次钉住：拒绝 token 在五处逐字节一致 · 产物句与位置纪律句在各自位置在位 · 退场簇四个 token 在 `cdd-design/SKILL.md` 内各零命中。

#### Files
- Modify: packages/kairos/tests/skill-surface-consistency.test.ts

#### Consumes
Task 1 落地的消费面字节；spec 的 A2 与 A3；`packages/kairos/tests/skill-surface-consistency.test.ts#skillFiles` 与它既有的门编号约定。

#### Produces
第 ⑳ 条门（三项断言同住一处）与文件头门清单里的 ⑳ 一行。

#### Steps
- 新增第 ⑳ 条测试：五处各按所在段抽出（前置段、`explore-context` 节点段、`mode?` 节点段、digraph 的边标签与终态标签、`Failure Modes` 表行）后断言逐字节一致 — checkable: `rg -c "⑳" packages/kairos/tests/skill-surface-consistency.test.ts` 印出 ≥2（头部清单一行 + 测试标题一行）
- 同一条测试内加两项断言：① 产物句与位置纪律句在各自岗位在位（针以字面量写在测试里，与 `review-loop-clean-tree.test.ts#CLEAN_TREE_PHRASE` 同形）；② 退场簇四个 token 在 `cdd-design/SKILL.md` 内各零命中 — checkable: `rg -c "this flow's only artefact is a verdict"` 与 `rg -c "the flow's position is the last node whose verdict was reported"` 在该测试文件内各印出 1
- 三个植入各跑一次并复原（改行为列 token · 删产物句 · 写回退场句），确认各红一次 — checkable: 三次 `pnpm -C packages/kairos exec vitest run tests/skill-surface-consistency.test.ts` 各以 1 退出，复原后以 0 退出

#### Acceptance
- `pnpm -C packages/kairos exec vitest run tests/skill-surface-consistency.test.ts` 退出 0。
- 三个植入的红读数按同一顺序留在 Task 4 的记录里（三次红、一次复位绿）。

#### DependsOn
1

### Task 4: 事件重放记录与 changeset

#### Objective
把 A7 的重放转录落成记录文件，连同 A1–A6 的红臂植入读数；并为这次消费面改动写一条 `minor` changeset。

#### Files
- Create: docs/kairos/records/2026-12-09-design-flow-position.md
- Create: .changeset/design-flow-position.md

#### Consumes
Task 1–3 落地的字节与门读数；spec 的 `## Acceptance` A1–A7。

#### Produces
A7 的逐节点重放转录；一条 `minor` changeset（`@oscaner-skills/kairos`）。

#### Steps
- 记录：原请求逐字 · 改写后 flow 逐节点按 `Do` / `Exit` 走一遍的转录（含终点）· A1–A6 每条的红臂植入与复原读数。记录是记录面的文档，**无 front-matter**：首行 `# <slug> · <标题> — 记录`，其后按节写（与 `docs/kairos/records/p56.md` 同形）— checkable: `rg -c "not-a-design-request" docs/kairos/records/2026-12-09-design-flow-position.md` 印出 ≥1
- changeset：`@oscaner-skills/kairos` 的 `minor` — checkable: `rg -c '"@oscaner-skills/kairos": minor' .changeset/design-flow-position.md` 印出 1

#### Acceptance
- `pnpm -C packages/kairos exec vitest run` 退出 0。
- `pnpm run emit:check` 报 fresh（本次无生成物触发，读数应不变）。
- 记录里不存在一条把重放请求引向树写入的节点（A7 的红臂条件）。

#### DependsOn
1, 2, 3

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-09 | 初稿：四个任务。Task 1 = 消费面改写与两份 `CARRIERS` 派生（A3/A4 同批）· Task 2 = 动作族缺席读数 · Task 3 = 第 ⑳ 条臂 · Task 4 = 重放记录与 changeset | [human] · Claude Opus 5 |
