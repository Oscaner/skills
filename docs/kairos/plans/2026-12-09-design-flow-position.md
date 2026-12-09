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
**Spec anchors**

spec 的 D1：
- `explore-context` 的 `Exit` 报出的四项具名事实，`归属候选` 随种类收敛
- 种类是两成员的补集，第二格是补集而非一个反例
- 全相位只用这一个拒绝 token，`execution` 不作种类词
- `mode?` 的三条出边与 `Exit` 的三支，第三支的分支词即同一个 token

spec 的 D2：
- `I1` 改为产物式禁令，主语是这条 flow 的产物（「在 writer 接手之前」的限定词）

spec 的 D3：
- 位置纪律一行定义，落在前置段

spec 的 D4：
- `Failure Modes` 新增一行：行为（命名种类词 · 交回 · `stop`）与理由

spec 的 D5：
- `Round rhythm` 整簇四句退场，该段其余各项一字不动
- `## Invariants` 的 I2 与 I4 不随该前提退场
- 两份手写 loop 成员表改为同一个 roster 派生（同一个 `family === "loop"` 谓词）

**Tree symbols** — `packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ROSTER` 的 `family` 字段（派生的唯一来源）。

#### Produces
拒绝 token `not-a-design-request` 在 spec 写死的五处同名字节 —— `explore-context` 的 `Exit` 报出的种类词 · `mode?` 的出边标签 · `mode?` 的 `Exit` 第三支的分支词 · 阻断终态的标签 · `Failure Modes` 行为列（digraph 贡献其中两项：边标签与终态标签，不并成一处）；`packages/kairos/tests/review-loop-clean-tree.test.ts#CARRIERS` 与 `packages/kairos/tests/status-routing-convergence.test.ts#CARRIERS` 两个由 roster 派生的绑定；读这两处绑定源形的源形臂。

#### Steps
- 删掉前置段 `Round rhythm` 整簇四句与它的括号说明，在段末另起一项 `**Position discipline** — …`（D3 的正文逐字）；前置段不携带拒绝 token，它带的是位置纪律那一句 — checkable: `rg -c "one review pass per dispatch|a fix round re-enters the review while the route is not done|clean before entering review|writes no tree during dispatch" packages/kairos/skills/cdd-design/SKILL.md` 零命中（`rg` 以 1 退出），且 `rg -c "Position discipline" packages/kairos/skills/cdd-design/SKILL.md` 印出 1
- digraph 加第三条出边与新终态（`M -->|not-a-design-request| B` · `B((BLOCKED: not-a-design-request))`）—— 拒绝 token 的五处里有两处写在这里，分属两行，不并成一处 — checkable: spec `## Background` 那条 python 读数印出 `12 15`，且 digraph 代码块内该 token 的两处各在自己那一行（边标签一行、终态标签一行）
- `explore-context` 的 `Exit` 报四项具名事实（request kind · ledger source · ownership candidate · next node），`ownership candidate` 在种类非 `design` 时报 `none` — checkable: `explore-context` 节点段内 `request kind` · `ledger source` · `ownership candidate` · `next node` 四个标签各命中一次，且 `none` 在该段内命中 ≥1
- `mode?` 的 `Do` / `Read` / `Exit` 三条重写；`Exit` 三支逐条成句，第三支的分支词即拒绝 token — checkable: 该节点段内 `not-a-design-request` 命中 ≥1 且 `phase-registered?` 与 `run-grilling-session` 各在
- `execution` 不作种类词：`explore-context` 报出的种类词是拒绝 token，`execution` 只作自然语言指称那类请求 — checkable: 以 `explore-context` 的 `Exit` 里那段种类声明（含 `design` 与 `not-a-design-request` 两个成员的那一句及其取值句）为窗口，窗口内 `execution` 零命中；前置段的 *Foreground execution is a cost* 在窗口外，不参与该读数
- `I1` 换成产物句（带「在 writer 接手之前」的限定词与 `code`）— checkable: `rg -c "this flow's only artefact is a verdict"` 印出 1，且 `rg -c "no code, no document"` 印出 1
- `## Failure Modes` 补一行：behavior 含拒绝 token、恢复动作与 `stop` — checkable: `rg -c "hand the request back"` 印出 1
- 两份测试的 `CARRIERS` 改为 roster 派生（同一个 `family` 谓词），文件头与标题改口、不再出现成员计数 — checkable: `rg -c "cdd-design" packages/kairos/tests/review-loop-clean-tree.test.ts` 零命中（`rg` 以 1 退出），且 `rg -c "SKILL_ANATOMY" packages/kairos/tests/status-routing-convergence.test.ts` 印出 ≥1
- 在 `review-loop-clean-tree.test.ts` 内新增**源形臂**：读两个测试文件自己的源码，抽各自的 `CARRIERS` 初始化式 —— 抽取窗口是该语句的首字符到它的终止分号，不是一行（biome 的 `lineWidth: 100` 会把 roster 绑定折行，按行抽只截到半句）—— 断言它含 roster 读取与一个 `family === "loop"` 谓词，且不含任何成员名字符串字面量 — checkable: 把任一处绑定换成成员名字面量数组，该臂红而值臂仍绿；复原后绿
- A1 与 A4 的植入各跑一次并复原，读数留给 Task 4：删 `-->|not-a-design-request|` 的标签成 `-->` · 把 `review-loop-clean-tree.test.ts#CARRIERS` 换成字面量 `["cdd-spec-writer","cdd-plan","cdd-dev"]` · 把 `status-routing-convergence.test.ts#CARRIERS` 换成字面量 `["cdd-dev","cdd-spec-writer","cdd-plan"]` · 把 `cdd-design` 写回成员集 — checkable: 第一处让 `skill-anatomy.test.ts` 的未标注决策边臂红，第二、三处让本任务新增的源形臂各红一次，第四处让值臂红一次；复原后 `pnpm -C packages/kairos exec vitest run tests/review-loop-clean-tree.test.ts tests/status-routing-convergence.test.ts tests/skill-anatomy.test.ts` 以 0 退出

#### Acceptance
- `pnpm -C packages/kairos exec vitest run tests/review-loop-clean-tree.test.ts tests/status-routing-convergence.test.ts tests/skill-anatomy.test.ts` 退出 0。
- `rg -n "not-a-design-request" packages/kairos/skills/cdd-design/SKILL.md` 抽出的五处岗位（`explore-context` 的 `Exit` 报出的种类词 · `mode?` 的出边标签 · `mode?` 的 `Exit` 第三支的分支词 · 阻断终态的标签 · `Failure Modes` 行为列）逐字节相同；digraph 贡献其中两项，不并成一处；前置段不在五处之内。不数总数，判的是这五处各在且同形。
- `pnpm exec tsc --noEmit -p packages/kairos/tests` 退出 0。

#### DependsOn
none

### Task 2: 动作族缺席读数（D6 · A5）

#### Objective
把事件的动作族加进既有的 ban 表，并把头部的不变式改成覆盖整表的三支 —— 新增四行各写一条销毁理由，既有三行按各自的不变式原样保留。

#### Files
- Modify: packages/kairos/tests/recovery-wording.test.ts
- Other: packages/kairos/skills/cdd-close/SKILL.md — 探针落点：植入一行 `git push --force` 后即复原，从不交付

#### Consumes
**Spec anchors**

spec 的 D6：
- `RECOVERY_HOOK_BANS` 新增四行（`rm -rf` · `git reset --hard` · `git push --force`／`-f` · `git clean -f*`），每行一条销毁理由
- 既有三行按其真正的不变式保留、不改写（不是恢复步骤 · 第二真相 · 销毁）
- 测试标题改为成员中性的形态，文件头 ① 说明覆盖整张表的三支不变式

spec 的 A5：
- 破坏性动作族在 `packages/kairos/skills/**` 上零命中，反向对照证这条零读数来自「没有」而不是「没扫」

**Tree symbols** — `packages/kairos/tests/recovery-wording.test.ts#RECOVERY_HOOK_BANS` 的既有机制与其 `RecoveryHookBan` 类型。

#### Produces
四条新增 ban（`rm -rf` · `git reset --hard` · `git push --force`／`-f` · `git clean -f*`）与覆盖整表的三支头部不变式；A5 的一条红臂读数（探针行植入与复原各一次）与一条反向对照读数。

#### Steps
- `RECOVERY_HOOK_BANS` 追加四行，每行一条销毁理由；行形与既有 `git stash` / `checkout --` 两行同形（`pattern` 一行、`reason` 一行）— checkable: 每行按此口径读数，`rg -c "<该行的命令>" packages/kairos/tests/recovery-wording.test.ts` 印出 2 —— `rm -rf` · `reset --hard` · `push --force` · `clean -f` 各一次；2 = 模式一处 + 理由一处，与既有三行同形
- 测试标题改成成员中性的形态（不再逐项枚举既有三串）— checkable: `rg -c "pgrep / git stash / checkout --" packages/kairos/tests/recovery-wording.test.ts` 零命中（`rg` 以 1 退出）
- 文件头 ① 说明改为三支覆盖整表（不是恢复步骤 · 制造第二真相 · 毁掉工作树），`pgrep` 不再被列进销毁类 — checkable: 头部注释段内 `not a recovery step` 与 `second truth` 各在
- 既有三行的理由逐条不改写，三行各一条读数 — checkable: `rg -c "process hunting is not a recovery step"` · `rg -c "a stash is a second truth of the working tree"` · `rg -c "discards changes wholesale and has destroyed real work"` 在 `packages/kairos/tests/recovery-wording.test.ts` 内各印出 1
- A5 的探针行植入与复原各跑一次，读数留给 Task 4：往 `packages/kairos/skills/cdd-close/SKILL.md` 写一行 `git push --force`，跑 `pnpm -C packages/kairos exec vitest run tests/recovery-wording.test.ts` 应以 1 退出；删掉该行后回到 0 — checkable: 一次红、一次绿；反向对照 `rg -c "discard" packages/kairos/skills/` 印出 ≥1

#### Acceptance
- `pnpm -C packages/kairos exec vitest run tests/recovery-wording.test.ts` 退出 0。
- `pnpm exec tsc --noEmit -p packages/kairos/tests` 退出 0。
- 反向对照（控制读数，不是本任务的判据；它的命中不属于本任务的写面）：`rg -c "discard" packages/kairos/skills/` 印出 ≥1 —— 证明零读数来自「没有」，不是来自「没扇」。

#### DependsOn
none

### Task 3: 第 ⑳ 条臂 —— 拒绝的名字与两句纪律

#### Objective
在既有的外部比较门文件里加第 ⑳ 条，把 spec A2 与 A3 的三项判据一次钉住：拒绝 token 在五处逐字节一致 · 产物句与位置纪律句在各自位置在位 · 退场簇四个 token 在 `cdd-design/SKILL.md` 内各零命中。

#### Files
- Modify: packages/kairos/tests/skill-surface-consistency.test.ts
- Other: packages/kairos/skills/cdd-design/SKILL.md — 探针落点：三次植入各改一处字节后即复原，从不交付

#### Consumes
**Spec anchors**

spec 的 A2：
- 拒绝的同一个名字在五处逐字节一致（`explore-context` 的 `Exit` 报出的种类词 · `mode?` 的出边标签 · `mode?` 的 `Exit` 第三支的分支词 · 阻断终态的标签 · `Failure Modes` 行为列）
- 改五处任一 → 第 ⑳ 条臂红

spec 的 A3：
- `I1` 的产物句与前置段的位置纪律句在各自岗位在位
- 退场簇四个 token 在 `cdd-design/SKILL.md` 内各零命中

**Prior task's delivery** — Task 1 落地的消费面字节。

**Tree symbols** — `packages/kairos/tests/skill-surface-consistency.test.ts#skillFiles` 与它既有的门编号约定。

#### Produces
第 ⑳ 条门（三项断言同住一处）与文件头门清单里的 ⑳ 一行；三个植入的红读数留给 Task 4 转录。

#### Steps
- 新增第 ⑳ 条测试：五处各按所在段抽出（`explore-context` 的 `Exit` 报出的种类词 · `mode?` 的出边标签 · `mode?` 的 `Exit` 第三支的分支词 · 阻断终态的标签 · `Failure Modes` 行为列；digraph 贡献其中两项）后断言逐字节一致 — checkable: `rg -c "⑳" packages/kairos/tests/skill-surface-consistency.test.ts` 印出 ≥2（头部清单一行 + 测试标题一行）
- 同一条测试内加两项断言：① 产物句与位置纪律句在各自岗位在位（针以字面量写在测试里，与 `review-loop-clean-tree.test.ts#CLEAN_TREE_PHRASE` 同形）；② 退场簇四个 token 在 `cdd-design/SKILL.md` 内各零命中 — checkable: `rg -c "this flow's only artefact is a verdict"` 与 `rg -c "the flow's position is the last node whose verdict was reported"` 在该测试文件内各印出 1
- 三个植入各跑一次并复原（改行为列 token · 删产物句 · 写回退场句），确认各红一次；植入只改 `packages/kairos/skills/cdd-design/SKILL.md` 的一处字节，同一步内复原，探针落点已在本任务 `Files` 的 `Other:` 行声明 — checkable: 三次 `pnpm -C packages/kairos exec vitest run tests/skill-surface-consistency.test.ts` 各以 1 退出，复原后以 0 退出，三次读数按同一顺序留给 Task 4

#### Acceptance
- `pnpm -C packages/kairos exec vitest run tests/skill-surface-consistency.test.ts` 退出 0。
- `pnpm exec tsc --noEmit -p packages/kairos/tests` 退出 0。
- 三个植入的红读数按同一顺序留在 Task 4 的记录里（三次红、一次复位绿）。

#### DependsOn
1

### Task 4: 事件重放记录与 changeset

#### Objective
把 A7 的重放转录落成记录文件，连同 A1–A6 的读数；并为这次消费面改动写一条 `minor` changeset。

#### Files
- Create: docs/kairos/records/2026-12-09-design-flow-position.md
- Create: .changeset/design-flow-position.md

#### Consumes
**Spec anchors**

spec 的 `## Acceptance`：
- A1 digraph 规模与三条出边（读数取自 Task 1）
- A2 五处逐字节一致（读数取自 Task 3）
- A3 产物句与位置纪律句在位、退场簇四 token 零命中（读数取自 Task 3）
- A4 值臂与源形臂（读数取自 Task 1）
- A5 破坏性动作族缺席与反向对照（读数取自 Task 2）
- A6 未替换骨架槽位的定点读数（树外取得）
- A7 事件重放转录：不存在一条通到树写入的路

**Prior tasks' delivery** — Task 1–3 落地的字节与红臂读数。

#### Produces
A7 的逐节点重放转录；A1–A6 的读数转录；一条 `minor` changeset（`@oscaner-skills/kairos`）。

#### Steps
- 记录：原请求逐字 · 改写后 flow 逐节点按 `Do` / `Exit` 走一遍的转录（含终点）· A1–A6 的读数 —— 植入不由本任务执行：A1 与 A4 的读数取自 Task 1、A5 取自 Task 2、A2 与 A3 取自 Task 3，本任务只转录。A6 的读数在树外取得：把本文件复制到 `/tmp`（`mktemp`），在副本正文单独一行插入 `:::fill constraints`，用 spec A6 那条 `perl` 读数应印出非零；反向对照用 `schema get single-spec --output skeleton <临时路径>` 生成的骨架，同一读数非零。两项都在 `/tmp` 下，树内零写入，故 `Files` 不列探针行。记录是记录面的文档，**无 front-matter**：首行 `# <slug> · <标题> — 记录`，其后按节写（与 `docs/kairos/records/p56.md` 同形）— checkable: `rg -c "not-a-design-request" docs/kairos/records/2026-12-09-design-flow-position.md` 印出 ≥1
- changeset：`@oscaner-skills/kairos` 的 `minor` — checkable: `rg -c '"@oscaner-skills/kairos": minor' .changeset/design-flow-position.md` 印出 1

#### Acceptance
- `pnpm -C packages/kairos exec vitest run` 退出 0。
- `pnpm exec tsc --noEmit -p packages/kairos/tests` 退出 0。
- `pnpm run emit:check` 报 fresh（本次无生成物触发，读数应不变）。
- 记录里不存在一条把重放请求引向树写入的节点（A7 的红臂条件）。

#### DependsOn
1, 2, 3

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-09 | 初稿：四个任务。Task 1 = 消费面改写与两份 `CARRIERS` 派生（A3/A4 同批）· Task 2 = 动作族缺席读数 · Task 3 = 第 ⑳ 条臂 · Task 4 = 重放记录与 changeset | [human] · Claude Opus 5 |
| v0.2 | 2026-12-09 | 计划评审轮 1 的六条 findings 全数采纳：拒绝 token 的五处站点按 spec D1 与轮 2 裁定恢复为成员逐项的五个（删 `前置段`，digraph 贡献两项），Task 1 `Produces` · `Acceptance` 与 Task 3 步 1 同批改口 · 每个任务的 `Consumes` 改为「节 + 成员逐行」，D1 的 `execution` 不作种类词与 D6 的既有三行不改写各得一读法 · 植入归文件主人（A1/A4 归 Task 1 · A5 归 Task 2 · A6 在树外取得 · ⑳ 的三个植入留在 Task 3），Task 4 只转录读数 · 源形臂改判 `CARRIERS` 初始化式与整语句窗口，`explore-context` 的 `Exit` 四个标签逐条断言 · `reset --hard` 的计数口径钉成 2 = 模式一处 + 理由一处 · Task 2/3/4 的 `Acceptance` 各补 `pnpm exec tsc --noEmit -p packages/kairos/tests` | cdd-docs-fix 轮 1 |
