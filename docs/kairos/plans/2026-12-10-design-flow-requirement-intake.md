---
title: 'Design-flow 需求入口 · 实现计划'
doc-type: plan
date: 2026-12-10
slug: '2026-12-10-design-flow-requirement-intake-design'
base: develop
---

## Constraints

- **判据来源只有一个**：`docs/kairos/specs/2026-12-10-design-flow-requirement-intake-design.md` 的 `## Acceptance` A1–A7。本计划不重述它们，只把每条拆成任务里的读数。
- **A3 与 A4 同批落地**：`Write boundary` 句、`I1` 指针与第 ⑳ 条臂的对应断言互为前提 —— 先改 SKILL.md 则臂立刻红，先改臂则那几句成为无人读的孤儿。两者同属 Task 1，中间不留一棵红着的树。
- **机械臂只判字节与结构**：第 ⑳ 条臂判「几句话在各自位置在位」「退役 token 零命中」「`mode?` 出度为 2 且无 `BLOCKED` 目标」，不判散文含义（spec `## Constraints` 第 2 条）。
- **消费面纯度**：`packages/kairos/skills/**` 不出现引擎内部名（源路径 · 类名 · 私有成员），不写程序史（`#642` · `#649` · 「曾经有 request kind」），英文主源，无中文镜像。
- **不新增 `## ` 标题、不新增判定节点**：`mode?` 仍是那一个判定节点，只是少了一条出边（spec `## Constraints` 第 3 条）。
- **版本级（D74）**：changeset 只发 `minor`，只发 `@oscaner-skills/kairos`；`packages/cdd-engine` 零改动，故 `emit:check` 无新触发，README 两份只动 `cdd-design` 行。
- **`validate` 与脏树**：引擎套件的黑盒派发测试与脏工作树不兼容，故任务内的机械读数用 `pnpm run precommit` 与聚焦 vitest；`pnpm run validate` 只在 Task 3 提交后的干净树上跑一次。

### Task 1: `cdd-design` 消费面改写 · 第 ⑳ 条臂同批重写

#### Objective
把 spec D1–D5 落进 `packages/kairos/skills/cdd-design/SKILL.md` 的消费面字节：种类轴整根撤销（D1）· 前置段的 `Write boundary` 与 `I1` 收成产物句加指针（D2）· writer 身份统一（D3）· grilling 不可替代（D4）· verdict 报出格式（D5）。同一批重写 `packages/kairos/tests/skill-surface-consistency.test.ts` 的第 ⑳ 条臂 —— 它守的正是这几句话的在位与退役 token 的零残留。

#### Files
- Modify: packages/kairos/skills/cdd-design/SKILL.md
- Modify: packages/kairos/tests/skill-surface-consistency.test.ts

#### Consumes
**Spec anchors**

- D1 —— 种类轴整根撤销；`explore-context` 的 `Exit` 报三项事实；`mode?` 只判归属、两条出边；`Failure Modes` 的 `Request is execution-only` 行与两处限定语删除；`REFUSAL_TOKEN_SITES` 与第 ⑳ 条臂的第 ① 组整体退场；残留位点清单（开场段 · `explore-context` 的 `Do` / `Exit` / `Fail` · `mode?` 的 `Do` / `Read` / `Exit` · `Failure Modes` 那一行的限定语）。
- D2 —— `Write boundary` 句逐字（三项对象例外 · 「两个节点」的覆盖范围 · 破坏性项的去向 · 回答不是授权）；`I1` 改写后的字节逐字（产物句 + 指针 + `Zero implementation dispatch` 一句）。
- D3 —— `description` 的 `hands the request to the parameterized spec-writer`（README 两份的行归 Task 2）。
- D4 —— `run-grilling-session` 的不可替代句逐字。
- D5 —— 前置段的格式句 `[node] verdict: …`；原 `Position discipline` 句保留原字节。

**Tree symbols** — `packages/kairos/skills/cdd-design/SKILL.md` 的 `## Flow Digraph` / `## Node Definitions` / `## Invariants` / `## Failure Modes` 四段；`packages/kairos/tests/skill-surface-consistency.test.ts#REFUSAL_TOKEN_SITES`（整条删除）与第 ⑳ 条臂的四个既有组。

#### Produces
`cdd-design` 的消费面在撤销后的一套形状：`mode?` 两条带标签出边、无 `BLOCKED` 目标；前置段的 `Write boundary` 与格式句；`I1` 的产物句加指针；第 ⑳ 条臂的五个组（② 扩到四句 + 指针 · ③ 加三个退役 token · ④ 原样 · ⑤ 新增结构断言）与两条新增在位读数（grilling 不可替代句 · description 不再写 `dispatches`）。

#### Steps
- 前置段（`## Flow Digraph` 之前）在 `Position discipline` 之后新增 `Write boundary` 一项，正文逐字节取自 spec D2 的引用块；D2 的「两个节点」覆盖范围一段落在同一节点文档里紧邻处 — checkable: `rg -c "the agent itself writes no file outside" packages/kairos/skills/cdd-design/SKILL.md` 印出 1，`rg -c "never as a step this session performs" 同文件` 印出 1，`rg -c "nothing writes the tree outside the writer flow" 同文件` 印出 1（今天三处各印出 0）
- 前置段 `Position discipline` 句保留原字节，其后补格式句 — checkable: `rg -c "the flow's position is the last node whose verdict was reported" packages/kairos/skills/cdd-design/SKILL.md` 印出 1（今天已 1，判的是它没被改写），`rg -c "\[node\] verdict:" 同文件` 印出 1（今天印出 0）
- digraph 删 `M -->|not-a-design-request| B` 与 `B((BLOCKED: not-a-design-request))` 两行 —— 一处边标签、一处终态标签，各在自己那一行 — checkable: spec `## Background` 那条 python 读数印出 `11 14`（今天印出 `12 15`）；`rg -c "BLOCKED: not-a-design-request" packages/kairos/skills/cdd-design/SKILL.md` 印出 0
- `explore-context` 的 `Exit` 改报三项事实，`Do` / `Read` / `Fail` 里所有种类词与种类条件退场；`Fail` 的「需要归属裁决」限定语删除，台账阻断支保留 — checkable: 以该节点段为窗口 —— `ledger source` · `ownership candidate` · `next node` 三个标签各命中 1，窗口内 `request kind` 与 `not-a-design-request` 各零命中，`charter-ledger-unreadable` 命中 1
- `mode?` 的 `Do` / `Read` / `Exit` 三条重写为只判归属的两分支：`phase-within-program` ⇒ `phase-registered?`；`new-program` ⇒ `run-grilling-session` — checkable: 以该节点段为窗口 —— `request kind` 零命中，`one of three routes` 零命中（今天印出 1），`phase-within-program` 与 `new-program` 各命中 ≥1
- `## Failure Modes` 删 `Request is execution-only` 行，并把台账行里的限定语 `while an ownership verdict is needed` 与 `explore-context` 的 `Fail` 里那份拷贝同批删除 —— 该行的 token 不变 — checkable: `rg -c "Request is execution-only" packages/kairos/skills/cdd-design/SKILL.md` 印出 0（今天印出 1），`rg -c "while an ownership verdict is needed" 同文件` 印出 0（今天印出 2 —— 两处拷贝各一行），`rg -c "charter-ledger-unreadable" 同文件` 印出 2
- `## Invariants` 的 `I1` 整行换成 spec D2 给出的字节（逐字节，不重写、不摘句），其余 `I2`–`I5` 一字不动 — checkable: `rg -c "the write boundary is the one stated before the digraph" packages/kairos/skills/cdd-design/SKILL.md` 印出 1（今天 0），`rg -c "is not this flow" 同文件` 印出 0（今天 1），`rg -c "no code, no document" 同文件` 印出 0（今天 1），`rg -c "Zero implementation dispatch" 同文件` 印出 1（今天 1，判它没被一并删掉）
- `description` 的 `dispatches the parameterized spec-writer` 改为 `hands the request to the parameterized spec-writer` — checkable: `rg -c "hands the request to the parameterized spec-writer" packages/kairos/skills/cdd-design/SKILL.md` 印出 1（今天 0），`rg -c "dispatches the parameterized" 同文件` 印出 0（今天 1）
- `run-grilling-session` 的 `Do` 在 import 句之后补不可替代句（spec D4 逐字节）；「先写 alternatives」的既有句一字不动 — checkable: `rg -c "a one-shot questionnaire never stands in for it" packages/kairos/skills/cdd-design/SKILL.md` 印出 1（今天 0），`rg -c "State the alternatives before the frontier" 同文件` 印出 1
- 第 ⑳ 条臂重写：删 `REFUSAL_TOKEN_SITES` 与其第 ① 组断言；第 ② 组扩到四句（产物句 · `I1` 指针片段 · `Write boundary` 的两段特征片段 · 位置纪律句 · 格式句）；第 ③ 组加入 `not-a-design-request` · `request kind` · `execution-only` 三个 token 的零命中；第 ④ 组原样；新增第 ⑤ 组结构断言（`mode?` 的出边恰为两条，且无任何以 `BLOCKED` 起头的目标）；再加两条在位读数（grilling 不可替代句 · description 不含 `dispatches`）—— 只删 ① 用到的常量与断言，④ 用到的 `sectionOf` · `nodeSectionOf` · `tokenAt` · `failureRowOf` · `invariantRowsOf` 五个 helper 不删 — checkable: `rg -c "REFUSAL_TOKEN_SITES" packages/kairos/tests/skill-surface-consistency.test.ts` 印出 0；`pnpm -C packages/kairos exec vitest run tests/skill-surface-consistency.test.ts` 退出 0
- 四个植入各跑一次并复原，读数留给 Task 3：把 `mode?` 某条出边的标签删成裸 `-->` · 把一条指向 `BLOCKED` 终态的 `mode?` 出边加回 · 把 `request kind` 写回 `explore-context` 的 `Exit` · 删掉 `I1` 的指针片段 — checkable: 第一条让 `tests/skill-anatomy.test.ts` 的未标注决策边臂红；第二、四条的植入让第 ⑳ 条臂红而 `skill-anatomy.test.ts` 的两条既有臂保持绿；第三条让第 ③ 组红；复原后 `pnpm -C packages/kairos exec vitest run tests/skill-surface-consistency.test.ts tests/skill-anatomy.test.ts` 退出 0
- 全量机械读数（脏树安全的子集）— checkable: `pnpm run precommit` 退出 0

#### Acceptance
- `pnpm -C packages/kairos exec vitest run tests/skill-surface-consistency.test.ts tests/skill-anatomy.test.ts` 退出 0。
- `rg -c "not-a-design-request" packages/kairos/skills/cdd-design/SKILL.md` 印出 0；`rg -c "request kind" 同文件` 印出 0；`rg -c "execution-only" 同文件` 印出 0 —— 三个 token 逐个读，任一被写回即以自己的名字红。
- digraph 的规模读数为 `11 14`，且 `mode?` 的出边恰两条、无 `BLOCKED` 目标（第 ⑤ 组断言）。
- `pnpm exec tsc --noEmit -p packages/kairos/tests` 退出 0。

#### DependsOn
none

### Task 2: README 两份的 `cdd-design` 行 · changeset

#### Objective
把 writer 身份的事实收成一种说法：`packages/kairos/README.md` 与它的中文孪生 `packages/kairos/README.zh-CN.md` 的 `cdd-design` 行同批改口（D3），并落下本相位的 `minor` changeset（D6）。

#### Files
- Modify: packages/kairos/README.md
- Modify: packages/kairos/README.zh-CN.md
- Create: .changeset/design-flow-requirement-intake.md

#### Consumes
**Spec anchors**

- D3 —— 两行同批改口：`hands off to` · `交给参数化 spec-writer`，不留一处旧说法。
- D6 —— changeset 为 `minor`，只发 `@oscaner-skills/kairos`；`packages/cdd-engine` 零改动；不回改 #642 的 changeset 与 CHANGELOG。
- A5 —— README 两份的 `cdd-design` 行不设探针，改口是一次性清查，读数进 Task 3 的记录。

**Tree symbols** — `packages/kairos/README.md` 的插件表行；`.changeset/config.json` 的 `baseBranch`。

#### Produces
两行改口后的产品描述，与一份声明 `@oscaner-skills/kairos: minor` 的 changeset —— 后者是 Task 3 记录里「版本级」一节的来源。

#### Steps
- `packages/kairos/README.md` 的 `cdd-design` 行把 `dispatches the parameterized spec-writer` 改为 `hands off to the parameterized spec-writer`，同行其余字节不动 — checkable: `rg -c "hands off to the parameterized spec-writer" packages/kairos/README.md` 印出 1（今天 0），`rg -c "dispatches the parameterized" 同文件` 印出 0（今天 1）
- `packages/kairos/README.zh-CN.md` 的同一行把 `派发参数化 spec-writer` 改为 `交给参数化 spec-writer`，同行其余字节不动 —— 英文行与中文行描述同一个事实，两份同批改 — checkable: `rg -c "交给参数化 spec-writer" packages/kairos/README.zh-CN.md` 印出 1（今天 0），`rg -c "派发参数化" 同文件` 印出 0（今天 1）
- 新建 `.changeset/design-flow-requirement-intake.md`，front matter 只声明 `"@oscaner-skills/kairos": minor`，正文写消费者可见的字节变化（一个拒绝词与它那一行失败行退场 · 一条前置写入边界与两句新话进场）与迁移面（`description` 与 README 两行的说法改口；`I1` 的字节收窄）— checkable: `rg -c '^"@oscaner-skills/kairos": minor$' .changeset/design-flow-requirement-intake.md` 印出 1，`rg -c 'cdd-engine' .changeset/design-flow-requirement-intake.md` 印出 0
- changeset 的层级由既有探针判 — checkable: `pnpm exec vitest run scripts/__tests__/changeset-levels.test.ts` 退出 0

#### Acceptance
- `rg -c "dispatches the parameterized" packages/kairos/README.md packages/kairos/README.zh-CN.md` 两份各印出 0；`rg -c "派发参数化" packages/kairos/README.zh-CN.md` 印出 0。
- `pnpm exec vitest run scripts/__tests__/changeset-levels.test.ts` 退出 0。
- `pnpm run emit:check` 退出 0 —— 两份 README 是手维护面，不是 emit 产物；这条读数判的是没有人把它当产物重生成。

#### DependsOn
none

### Task 3: 相位记录 —— 事件重放与全文清查读数

#### Objective
落下本相位的记录：事件重放的逐节点转录（A7 的四项判据 · 三项固定输入）与 `SKILL.md` 全文清查的读数（D1 的残留清单 · A5 的 README 两行一次性清查 · Task 1 的四个植入）。记录是 `docs/kairos/records/` 下的独立文件，写在两个写面都干净之后。

#### Files
- Create: docs/kairos/records/2026-12-10-design-flow-requirement-intake.md

#### Consumes
**Spec anchors**

- A7 —— 重放的四项判据与三项固定输入（无在册章程的夹具仓 · 六条需求原文收存 · grilling 答案逐条写明）。
- D1 的残留清单 —— 全文清查的位点表，结果写进记录；这是阅读，不是门。
- A5 —— README 两行的零残留由记录里的一次性清查读出。
- Task 1 的四个植入读数、Task 2 的 changeset 层级。

**Tree symbols** — 无（本任务只写记录，不触碰任何代码或文档面）。

#### Produces
本相位的记录：重放转录（四判据逐条 · 三项固定输入逐条）· 全文清查的位点读数 · 四个植入的红/绿读数 · 版本级一节。

#### Steps
- 建文件，写重放的三项固定输入：无在册章程的夹具仓（章程目录为空 ⇒ 归属 `none`）· 原 issue 的六条需求逐字收存 · grilling 答案逐条写明 — checkable: 文件内六条需求各命中 ≥1，三项固定输入的标签各命中 1
- 写重放转录：按改写后 flow 的每个节点列 `[node] verdict:` 一行，四项判据逐条给读数 — checkable: `rg -c "^\[" docs/kairos/records/2026-12-10-design-flow-requirement-intake.md` 印出 ≥6（`explore-context` · `mode?` · `run-grilling-session` · `size?` · `run-cdd-charter` · `handoff-phase-design` 六个节点各一行）
- 写全文清查的位点读数（D1 的残留清单逐处）与 README 两行的一次性清查读数 — checkable: 记录里 `packages/kairos/skills/cdd-design/SKILL.md` 的残留位点逐处列出，且每处读出 0；README 两行各一行读数
- 写 Task 1 的四个植入读数与 Task 2 的 changeset 层级 — checkable: 四个植入各有一行 `红` 与一行 `复原后绿`，changeset 一行 `minor`
- 落在干净树上的全量读数 — checkable: `pnpm run validate` 退出 0

#### Acceptance
- `docs/kairos/records/2026-12-10-design-flow-requirement-intake.md` 存在，且 `rg -c "^\[" <该文件>` 印出 ≥6。
- `pnpm run validate` 退出 0（干净树）。
- `git status --short` 输出为空。

#### DependsOn
Task 1, Task 2

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-10 | 初稿：三个任务两波 —— Task 1 消费面改写与第 ⑳ 条臂同批 · Task 2 README 两份与 changeset · Task 3 记录（重放与清查），对应 spec 的 D1–D6 与 A1–A7 | [human] · Claude Opus 5 |
