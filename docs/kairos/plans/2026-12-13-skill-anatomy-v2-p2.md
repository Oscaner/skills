---
title: 技能骨架 v2 · P2 三份编排型技能 · 实现计划
doc-type: plan
date: 2026-12-14
slug: 2026-12-13-skill-anatomy-v2-p2-design
base: develop
---

## Constraints

实现子读到的约束面 —— 每一条都能被本计划的 `Acceptance` 判到：

- **一次落地**：四份技能（`cdd-close` · `cdd-dev` · `cdd-plan` · `cdd-spec-writer`）必须在**同一个任务**里改完。臂 (c) 在第二个成员出现时就开始比较，分批必红 —— 中间态没有豁免，也不为它开一个。
- **canonical 的两条判据**：正文不列引擎的清单（九个 gate 行名 · 锚家族逐一列举）；点名读者要认的面锚（`status:` · `reason:` · `next:`）是义务，在 `Output contract` 里各出现一次。
- **派生不手抄**：零命中臂的禁集从 `packages/cdd-engine/src/surface/index.ts#CDD_BLOCKED_GATES` import，不写一份字面清单。
- **消费面纯**：四份技能的文本不出现引擎源码路径、不出现引擎内部符号名（`grep-sweep-regression` 的零命中兜底）。
- **`disciplineStage` 不翻**：`closed` 与前导段落 BLOCK 属 P3。
- **版本级**：两个包各一条 `minor` changeset。
- **读数形状**：一条 checkable 只有三种合法形状 —— 退出码 · 声明面派生（`node -e` import）· 按段/按块切片读数。`rg` 对全文做字面子串计数不是合法形状。

### Task 1: 声明面：五行 family

#### Objective
`SKILL_ANATOMY.disciplineFamilies` 增五行（键为标题原文）：`Round rhythm` → `round-rhythm` · `Approval gate` → `approval-gate` · `Write authority` → `write-authority` · `Round logs` → `round-logs` · `Output contract` → `output-contract`。`disciplineStage` 保持 `seeded`，其余声明面一字不改。

#### Files
- Modify: `packages/cdd-engine/src/docs/identity/skill-anatomy.ts`

`git ls-files packages/cdd-engine/src/docs/identity/skill-anatomy.ts` 必须命中；未命中即失败。

#### Consumes
- 规格锚：`docs/kairos/specs/2026-12-13-skill-anatomy-v2-p2-design.md` §2.1（五行的 family 与 `Authority`）
- 前序交付：无（P1 的声明面已在线）
- 树上的符号：`packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY`

#### Produces
`SKILL_ANATOMY.disciplineFamilies` 的十行（P1 的五 + 本相位的五），供 Task 2 的纪律块与臂 (a) / (c) 读取。

#### Steps
- 在 `disciplineFamilies` 里加五行，键为标题原文、值为 kebab family —— checkable: `node -e 'const m = await import("./packages/cdd-engine/src/docs/identity/skill-anatomy.ts"); console.log(JSON.stringify(Object.keys(m.SKILL_ANATOMY.disciplineFamilies).sort()))'` 打印十个标题，含 `Round rhythm` · `Approval gate` · `Write authority` · `Round logs` · `Output contract`。
- 确认 `disciplineStage` 仍为 `seeded` —— checkable: 同上命令加打 `m.SKILL_ANATOMY.disciplineStage`，值为 `"seeded"`。

#### Acceptance
`pnpm exec tsc --noEmit -p packages/cdd-engine` 退出 0；`pnpm -C packages/cdd-engine exec vitest run src/docs/identity/__tests__/identity.test.ts` 通过（并集等式与「一处声明」两条 pin 不改）；上面那条 `node -e` 的读数打印十行含新五行。

#### DependsOn
none

### Task 2: 四份技能一次落地：六条 canonical 与它们的实例

#### Objective
把 `cdd-close` · `cdd-dev` · `cdd-plan` · `cdd-spec-writer` 在同一次改动里迁进 `## Disciplines`：前导段落归零、程序介绍进 front-matter `description`、六条共享标题各成一块四字段纪律。`Rule` 写规则，实例（哪份文档、哪个账本名）住各技能的节点文本；`cdd-dev` 另得 `Round logs` 与 `Output contract` 两条独有纪律，`cdd-close` 的 `Invocation discipline` 补一句「拒绝行点名持有者」，`cdd-dev` 的两句读者义务（拒绝行点名持有者 · 一行由 `end.cause` 读）并进对应 canonical。

#### Files
- Modify: `packages/kairos/skills/cdd-close/SKILL.md`
- Modify: `packages/kairos/skills/cdd-dev/SKILL.md`
- Modify: `packages/kairos/skills/cdd-plan/SKILL.md`
- Modify: `packages/kairos/skills/cdd-spec-writer/SKILL.md`

`git ls-files <每个 path>` 必须命中；任一未命中即失败。

#### Consumes
- 规格锚：§1.1（六条的三类差异形态）· §1.2（canonical 判据与两句补句）· §2.1（五行的 `Authority`）· §3.1 / §3.2（`Output contract` 的留删分界）· §4.1（停次句）
- 前序交付：Task 1 的五行（臂 (a) 的行集）
- 树上的符号：`packages/kairos/skills/cdd-close/SKILL.md` 的三块纪律（`invocation-discipline` · `dispatch-boundary` · `failure-face` 的字节基准）

#### Produces
四份 `SKILL.md` 的 `## Disciplines` 段：`invocation-discipline` · `dispatch-boundary` · `failure-face` 三条在四份之间逐字节相同；`round-rhythm` · `approval-gate` · `write-authority` 三条在三份编排型之间逐字节相同；`round-logs` · `output-contract` 两条只在 `cdd-dev`。

#### Steps
- 四份技能各删前导段落、把程序介绍并进 front-matter `description` —— checkable: 对每份跑 `awk 'BEGIN{n=0} /^---$/{n++; if(n==2){p=1; next}} p&&/^## /{exit} p&&NF' <path>`，只打印那一行 `# ` 标题。
- 写六条 canonical；`Applies to` 各写各的（`cdd-dev` / `cdd-plan` / `cdd-spec-writer` 的节点名不同）—— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 通过且零 finding（臂 (a) 行集 · 臂 (b) 双向 · 臂 (c) 字节相等 · 臂 (d) 成员归属全部走这条）。
- `cdd-dev` 的 `Output contract` 只留 §3.1 的三条读者义务，删掉 §3.2 的四类复述 —— checkable: 那条 roster 形状在 `cdd-dev` 的 `## Disciplines` 段内零命中（Task 3 的臂判它；本任务用同一读数自检）。
- `cdd-dev` 写 `Round logs`（`Authority: words:log:`）与 `Output contract`（`Authority: words:CDD_BLOCKED:`）两条独有纪律 —— checkable: `rg -c '^### ' <cdd-dev 的 ## Disciplines 段>` 为八条（六条共享 + 两条独有）。

#### Acceptance
`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 通过且零 finding（四份技能的四条臂 + 三条在场/存在判据）；`pnpm exec tsc --noEmit -p packages/kairos/tests` 退出 0；四份技能的前导段落为零（Step 1 的读数）；`pnpm -C packages/kairos exec vitest run tests/grep-sweep-regression.test.ts` 通过。

三条按段切片读数，各由一条命令打印：

- **纪律块数**：`awk` 取每份技能的 `## Disciplines` 段，数 `^### ` 行 —— `cdd-close` 四条（family 集不变）· `cdd-dev` 八条（六条共享 + `round-logs` · `output-contract`）· `cdd-plan` 与 `cdd-spec-writer` 各六条。
- **停次句**：`approval-gate` 的 `Rule` 里含「每个 slug 只停一次」与「引擎 `next:` 指名的那一轮」两处语义；读数是在 `cdd-dev` · `cdd-plan` · `cdd-spec-writer` 三份的该块内 `rg` 这两句，各命中一次（三份字节相同，因此等价于一处）。
- **roster 零命中**：`cdd-dev` 的 `## Disciplines` 段内不含锚句、也不含两个以上不同的 gate 行名。

**这一波被中途杀掉时怎么办**：树会因臂 (c) 而红 —— 那是设计，不是故障。恢复只有一个方向：把四份文件补完并在**一个提交**里落地，不拆波、不带中间态通过。

#### DependsOn
1

### Task 3: ⑲ 臂退役与零命中臂

#### Objective
删掉 `skill-surface-consistency.test.ts` 的 ⑲ 臂（它要求 `cdd-dev` 逐行拼出 `CDD_BLOCKED_GATES` 的每一行），同批落一条零命中臂：读 `cdd-dev/SKILL.md` 的 `## Disciplines` 段切片，判两件事 —— 锚句 `the gate rows under \`CDD_BLOCKED_GATES\`` 零命中，且同一纪律块内不出现两个以上不同的 gate 行名。禁集从声明面 import。

#### Files
- Modify: `packages/kairos/tests/skill-surface-consistency.test.ts`

`git ls-files packages/kairos/tests/skill-surface-consistency.test.ts` 必须命中；未命中即失败。

#### Consumes
- 规格锚：§5.1（⑲ 与它的零命中臂）
- 前序交付：Task 2 已把那份 roster 从 `cdd-dev` 删掉（否则本任务的臂必红）
- 树上的符号：`packages/cdd-engine/src/surface/index.ts#CDD_BLOCKED_GATES`

#### Produces
`skill-surface-consistency.test.ts` 少一条 ⑲、多一条 roster 零命中臂。

#### Steps
- 删 ⑲ 臂及其专用的常量与注释 —— checkable: `rg -n '⑲|gate rows under' packages/kairos/tests/skill-surface-consistency.test.ts` 只在新增的臂里命中。
- 落零命中臂：`CDD_BLOCKED_GATES` import 自 `surface/index.ts`；段切片取 `cdd-dev/SKILL.md` 的 `## Disciplines`；判锚句与「同一块内 ≥2 个不同行名」—— checkable: 该臂在今天的树上绿（Task 2 已删 roster），把 roster 临时写回时红。

#### Acceptance
`pnpm -C packages/kairos exec vitest run tests/skill-surface-consistency.test.ts` 通过；把 `the gate rows under \`CDD_BLOCKED_GATES\`` 临时插进 `cdd-dev` 的 `## Disciplines` 段时该臂红（成对）；`pnpm exec tsc --noEmit -p packages/kairos/tests` 退出 0。

#### DependsOn
2

### Task 4: changeset 与整门

#### Objective
两个包各一条 `minor` changeset（四份技能文本归一 + 五条新 family + ⑲ 退役），并跑完整门。

#### Files
- Create: `.changeset/skill-anatomy-v2-p2.md`

`git ls-files .changeset/skill-anatomy-v2-p2.md` 在本任务之前必须不命中；命中即失败。

#### Consumes
- 规格锚：Constraints 的「版本级」一条
- 前序交付：Task 1–3
- 树上的符号：`.changeset/README.md`（格式与级别判据住那里，不在此复述）

#### Produces
`.changeset/skill-anatomy-v2-p2.md` —— 两个包各一条 `minor`。

#### Steps
- 写 changeset —— checkable: `rg -c '"@oscaner-skills/(cdd-engine|kairos)": minor' .changeset/skill-anatomy-v2-p2.md` 命中 2 行。

#### Acceptance
`pnpm run validate` 退出 0；`pnpm run emit:check` 报 fresh；`.changeset/skill-anatomy-v2-p2.md` 被 `git ls-files` 命中。

#### DependsOn
3

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-14 | 计划起草（四任务四波）：声明面五行 → 四份技能一次落地（六条 canonical + 两条独有纪律 + 两句补句）→ ⑲ 退役与零命中臂 → changeset 与整门。四份技能必须同任务落地，因为臂 (c) 在第二个成员出现时就开始比较。 | [human] · perch-orchestrator（kairos:cdd-plan） |
