---
title: Review-convergence · 实现计划
doc-type: plan
date: 2026-12-09
slug: 2026-12-08-review-convergence-design
base: develop
---

## Constraints

实现子轮读这一节，此外没有第二份约束文件。

- **四条 governing constraint**（规格 `## Constraints` 的第 1–4 条，逐条约束本计划的每一波）：追加的工作必须有规格锚点 · 两个写作节点的共享 bullet 由 twin 臂要求逐字节相同 · 新规则加在 `claim shape` 列表之前、不新增第四条 bullet · 一份共享的规则靠字节相同来守。
- **不是门，是程序。** 三处改动作为规则不进 CI —— 不加 refusal、不加字段、不判文档内容。本计划新增的臂只判「那些字节在不在位」，不判散文的含义。
- **一个事实一处陈述。** 规格的 `## Acceptance` 是本计划的判据来源；计划不重述它，只把它拆成每条任务可判的读数。
- **语言纪律**：`packages/kairos/skills/**` 与其生成骨架英文主源；`docs/kairos/**` 中文。
- **封版顺序**：改 `docs-fix` band 的那一波必须同批推进 `$version` 并重封，二者分开落地会在 `render.test.ts` 上红。

### Task 1: 四约束落地 —— D1 的那一句与它的家

#### Objective
在 `cdd-spec-writer` 与 `cdd-plan` 的 `claim shape` 块内、三条 bullet 之前，各插入一句逐字节相同的陈述，并把这一句的三条臂加进 `claim-shapes.test.ts`；同时把 P56 记录里那条悬空承诺指回本规格的 `## Constraints` —— 那句规则是这四条约束的第一次应用，指针说的是它们的家在哪儿，两件事在同一波落地。

#### Files
- Modify: `packages/kairos/skills/cdd-spec-writer/SKILL.md`
- Modify: `packages/kairos/skills/cdd-plan/SKILL.md`
- Modify: `packages/kairos/tests/claim-shapes.test.ts`
- Modify: `docs/kairos/records/p56-review-rounds.md`

#### Consumes
- 规格 D1 与 D4；`packages/kairos/tests/claim-shapes.test.ts` 的既有 `claimShapeBullets` 读面与 twin 臂

#### Produces
- 两个技能各一句 `One fact, one statement.`，各成一个段落（上一行空行、下一行紧接 `pin`）
- `claim-shapes.test.ts` 的三条臂：twin 臂扩到「空行 + 该句 + 三条 bullet」、bullet 计数臂、邻接臂
- 记录里一句回指

#### Steps
- 在 `packages/kairos/skills/cdd-spec-writer/SKILL.md` 的 `author-spec` 段，于 `pin` 那一行之前插入一行空行与一句 `**One fact, one statement.** When two sections need the same fact, one of them states it and the other points at that statement — a restatement is a second copy that only one of the two will get updated, and the gap is then found one round at a time.` —— checkable: `rg -c 'One fact, one statement' packages/kairos/skills/cdd-spec-writer/SKILL.md` 印 `1`
- 在 `packages/kairos/skills/cdd-plan/SKILL.md` 的 `author-plan` 段做同一插入，字节与该句完全相同，其上一行为空行 —— checkable: `rg -c 'One fact, one statement' packages/kairos/skills/cdd-plan/SKILL.md` 印 `1`
- 把 twin 臂的被比字节集扩成「该句上一行的空行 + 该句所在行 + 三条 claim-shape bullet」，按文档序、缩进与字节同算，两侧逐字节比 —— checkable: `pnpm -C packages/kairos exec vitest run tests/claim-shapes.test.ts` exit 0
- 加 bullet 计数臂：包住三条 claim-shape bullet 的同缩进 bullet run 恰为三行 —— checkable: 同上一条命令 exit 0
- 加邻接臂：该句所在行的下一行恰是该 run 的第一条 bullet（`pin`） —— checkable: 同上一条命令 exit 0
- 在 `docs/kairos/records/p56-review-rounds.md` 的 `## 归因：四类，各有一个「缺的措辞」` 之后加一句：`plan-review-9` 那四条约束今天只住在该轮裁定里，本规格的 `## Constraints` 接住它们 —— checkable: `rg -c 'plan-review-9' docs/kairos/records/p56-review-rounds.md` 印 `1`

#### Acceptance
`pnpm -C packages/kairos exec vitest run tests/claim-shapes.test.ts` exit 0，且三种植入各红一次：只在一侧把 `statement` 改成 `place` → twin 臂红；把该句写成与三条 bullet 同缩进的第四条 bullet → 计数臂红；把该句搬到三条 bullet 之后 → 邻接臂红。`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` exit 0（两份技能文件未新增 heading）。`git diff --stat -- docs/kairos/records/p56-review-rounds.md` 非空且只有增行。

#### DependsOn
none

### Task 2: D2 —— 一条 finding 报它的类

#### Objective
在 `cdd-docs-review` 的 `carry` 节点加一句「报类不报点」，并在 `self-review-obligations.test.ts` 加一条节点落点断言 —— 今天与该节点有关的既有断言只有严重度来源那一条，把一句移到别的节点不触红。

#### Files
- Modify: `packages/kairos/skills/cdd-docs-review/SKILL.md`
- Modify: `packages/kairos/tests/self-review-obligations.test.ts`

#### Consumes
- 规格 D2；`self-review-obligations.test.ts` 的 `nodeOf(source, "carry")` 助手

#### Produces
- `carry` 节点内一句 `**A finding names its class, not one instance.** …`
- 一条落点断言：该句必须落在 `carry` 节点内

#### Steps
- 在 `packages/kairos/skills/cdd-docs-review/SKILL.md` 的 `### \`carry\`` 节点的 `Do` 内加一句 `**A finding names its class, not one instance.** When the defect is a kind — a fact restated in four places, an enumeration that disagrees with its own source — the finding lists every instance it can prove and carries the one command that enumerates them; a finding that cites a single instance it did not sweep hands the next round the work it had already found.` —— checkable: `rg -c 'A finding names its class' packages/kairos/skills/cdd-docs-review/SKILL.md` 印 `1`
- 在 `packages/kairos/tests/self-review-obligations.test.ts` 的 `carry` 断言旁加一条：`nodeOf(source, "carry")` 含 `A finding names its class` —— checkable: `pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` exit 0

#### Acceptance
`pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` exit 0；植入：把该句从 `carry` 段剪下、粘到相邻节点段落里 → 该落点断言红。`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` exit 0（未新增 heading）。

#### DependsOn
none

### Task 3: 第七个技能落盘 —— `cdd-docs-fix` 与它的全部可见面

#### Objective
新建 `cdd-docs-fix` 技能承载文档修复面的程序，并让「第七个成员」在每一处必须看见它的地方同时成立：名册、两份 kairos README 的 `## Skills` 表、两处硬码 `toBe` 改成派生、`self-review-obligations.test.ts` 的硬码名册改成派生。

#### Files
- Create: `packages/kairos/skills/cdd-docs-fix/SKILL.md`
- Modify: `packages/cdd-engine/src/docs/identity/skill-anatomy.ts`
- Modify: `packages/kairos/README.md`
- Modify: `packages/kairos/README.zh-CN.md`
- Modify: `packages/kairos/tests/presentation-surface.test.ts`
- Modify: `packages/kairos/tests/self-review-obligations.test.ts`

#### Consumes
- 规格 D3 的四节点形状与两条程序句；`packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY` 的 `sectionRegistry`（四个必需 heading）；`packages/kairos/tests/helpers.ts#EXPECTED`（已由名册派生）

#### Produces
- `cdd-docs-fix/SKILL.md`：front matter（`name` · `description`）+ `## Flow Digraph`（`read-findings → apply → sweep → dispositions`，写成一个不含自环的 mermaid）+ `## Node Definitions` + `## Invariants` + `## Failure Modes`
- `SKILL_ROSTER` 的第七行 `"cdd-docs-fix": { role: "utility", family: "onepass" }`，注释里的世代标签与 `the 9th seat is vacant` 一并去掉
- 两份 kairos README 的 `## Skills` 表各一行
- 两处 `toBe(6)` 的实参改成 `EXPECTED`，并加一条源形臂（断言实参不是字面量）
- `self-review-obligations.test.ts` 的 `ROSTER` 从 `SKILL_ROSTER` 派生

#### Steps
- 按 `sectionRegistry` 的四个 heading 写 `packages/kairos/skills/cdd-docs-fix/SKILL.md`，四节点顺序为 `read-findings` → `apply` → `sweep` → `dispositions`，`apply` 与 `sweep` 两节各承载一条程序句（`Close the class, not the instance.` · `Sweep the referrers.`） —— checkable: `rg -c 'Sweep the referrers' packages/kairos/skills/cdd-docs-fix/SKILL.md` 印 `1`，且 `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` exit 0
- 在 `packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ROSTER` 加第七行，并把该常量的注释与 `SkillRosterRow` 文档注释里的世代标签改成不记族的写法 —— checkable: `rg -c 'cdd-docs-fix' packages/cdd-engine/src/docs/identity/skill-anatomy.ts` 印 `1`
- 在 `packages/kairos/README.md` 与 `packages/kairos/README.zh-CN.md` 的 `## Skills` 表各加一行，表首那句计数句改成指名的成员句 —— checkable: `rg -c 'cdd-docs-fix' packages/kairos/README.md packages/kairos/README.zh-CN.md` 两文件各印 `1`
- 把 `packages/kairos/tests/presentation-surface.test.ts` 两处 `toBe(6)` 的实参换成 `EXPECTED`，并加一条源形臂断言两处实参不是字面量 —— checkable: `pnpm -C packages/kairos exec vitest run tests/presentation-surface.test.ts` exit 0
- 把 `packages/kairos/tests/self-review-obligations.test.ts` 的 `const ROSTER = [...]` 换成从 `SKILL_ANATOMY.skills.registry` 派生 —— checkable: `pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` exit 0

#### Acceptance
`pnpm -C packages/kairos exec vitest run` exit 0 与 `pnpm -C packages/cdd-engine exec vitest run src/docs/identity` exit 0 同时成立（后者含技能散文中引擎内部名的零命中臂 —— 新技能自动在内）。三种植入各红一次：只加技能目录不加名册行 → `skill-anatomy.test.ts` 的名册臂红；把名册该行的 `family` 改成 `loop` → 形状臂红；把 `presentation-surface.test.ts` 任一 `toBe` 的实参换成字面 `7` → 源形臂红。`git ls-files --error-unmatch packages/kairos/skills/cdd-docs-fix/SKILL.md` 在提交后命中。

#### DependsOn
none

### Task 4: 两处指针与封版 —— band 指向程序、`cdd-dev` 指向同一个程序

#### Objective
让文档修复的程序有两个读者：`docs-fix` band 加一行指针（派发轮读它），`cdd-dev` 的 `NEXT-LOOP` 节点加一行同类指针（编排者代改时读它），并按 band 的封版契约同批推进 `$version`。

#### Files
- Modify: `packages/cdd-engine/src/surface/render/templates.ts`
- Modify: `packages/kairos/skills/cdd-dev/SKILL.md`
- Modify: `packages/kairos/tests/self-review-obligations.test.ts`
- Modify: `packages/cdd-engine/src/surface/render/__tests__/render.test.ts`

#### Consumes
- 规格 D3 的指针段；`packages/cdd-engine/src/surface/render/templates.ts#CALIBRATE_POINTER`（形状照抄它）；`#PROMPT_VERSION`（当前值推进一）

#### Produces
- `docs-fix` band 的一行：`this round's repair procedure lives in the \`kairos:cdd-docs-fix\` procedure — in its entry and in its steps`（不写步数）
- `cdd-dev` 的 `NEXT-LOOP` 节点一行同类指针
- `self-review-obligations.test.ts` 的一条段内命中断言：`nodeOf(source, "NEXT-LOOP")` 含 `cdd-docs-fix`
- `$version` 已推进、封版断言已更新

#### Steps
- 在 `templates.ts` 的 `docs-fix` 段加那一行指针，位置在 `**Written shape:**` 之后 —— checkable: `rg -c 'repair procedure lives in' packages/cdd-engine/src/surface/render/templates.ts` 印 `1`
- 推进 `#PROMPT_VERSION` 一档并更新 `render.test.ts` 的封版断言 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/surface/render` exit 0
- 在 `packages/kairos/skills/cdd-dev/SKILL.md` 的 `### \`NEXT-LOOP\`` 节点内加一行指针，指明文档面的修复由 `kairos:cdd-docs-fix` 承载 —— checkable: `rg -c 'cdd-docs-fix' packages/kairos/skills/cdd-dev/SKILL.md` 印 `1`
- 在 `packages/kairos/tests/self-review-obligations.test.ts` 第 ④ 条 round-log 臂旁加一条段内命中断言 —— checkable: `pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` exit 0

#### Acceptance
`pnpm -C packages/cdd-engine exec vitest run src/surface/render` exit 0 与 `pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` exit 0 同时成立。两种植入各红一次：改 band 而那行指针不动 `$version` → 封版臂红；删掉 `cdd-dev` 的那行指针 → 段内命中断言红。`rg -c 'in its (four|5|6|7) steps' packages/cdd-engine/src/surface/render/templates.ts` 无输出（指针不携带步数）。

#### DependsOn
3

### Task 5: 计数从散文里退场 —— 名册是唯一的数

#### Objective
把「六个技能」这个计数从它今天住的每一处散文、断言诊断与测试标题里退掉：若它是一个数就改指名的成员句，若它硬码了值就从名册派生；并让一条零残留读数覆盖整面。名册成立之后才做 —— 因为这一波清掉的多数句子要在名册是七元时才有正确的写法。

#### Files
- Modify: `README.md`
- Modify: `README.zh-CN.md`
- Modify: `packages/kairos/README.md`
- Modify: `packages/kairos/README.zh-CN.md`
- Modify: `packages/cdd-engine/src/docs/identity/skill-anatomy.ts`
- Modify: `packages/kairos/tests/helpers.ts`
- Modify: `packages/kairos/tests/presentation-surface.test.ts`
- Modify: `packages/kairos/tests/skill-anatomy.test.ts`
- Modify: `packages/kairos/tests/words.test.ts`
- Modify: `packages/kairos/tests/self-review-obligations.test.ts`
- Modify: `packages/kairos/tests/grep-sweep-regression.test.ts`
- Modify: `packages/kairos/tests/recovery-wording.test.ts`
- Modify: `packages/kairos/tests/skill-surface-consistency.test.ts`

#### Consumes
- 规格 D3 的 ship 面清单；`packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ROSTER`（第七行已由 Task 3 落下）；`packages/kairos/tests/helpers.ts#EXPECTED`

#### Produces
- 四份 README 的技能计数句改成指名的成员句，插件表与目录树行去数字
- `skill-anatomy.ts` 与 `helpers.ts` 的 `six-set` / `six-skill` 散文与诊断词退场
- 七份测试文件的散文、断言诊断与测试标题里的计数退场
- 一条零残留读数覆盖 `packages/kairos/tests/**`

#### Steps
- 四份 README 的每一处技能计数句**删掉数字**（不改写成成员句 —— 成员句在不同位置长度差很远，而删数字是同一手法、一处只有一种写法）—— checkable: `rg -c -i '\b(?:six|6)\b[^\n]{0,24}?(?:skills?|sets?|cdd-\*)|六个?[^\n]{0,12}?技能' README.md README.zh-CN.md packages/kairos/README.md packages/kairos/README.zh-CN.md` 无输出（exit 1）
- `skill-anatomy.ts` 与 `helpers.ts` 的同一形态退场 —— checkable: 同一条读数作用于这两个文件，无输出（exit 1）
- 七份测试文件的散文、诊断词与标题退场 —— checkable: 同一条读数作用于 `packages/kairos/tests/`，无输出（exit 1）
- 全部套件跑通 —— checkable: `pnpm -C packages/kairos exec vitest run` exit 0 与 `pnpm -C packages/cdd-engine exec vitest run` exit 0

#### Acceptance
整面上该读数为零，且三种植入各非零一次：向 `packages/kairos/README.md` 写回 `Six skills share`；向 `helpers.ts` 的 `EXPECTED` 注释写回 `six-set`；向 `skill-anatomy.ts` 的 `closedSetRule` 写回 `CLOSED six-set`。反向对照：该读数在 Task 5 落地前于 `skill-anatomy.ts` 与 `helpers.ts` 上有命中，不是空转。`pnpm run validate` exit 0。

#### DependsOn
3, 4

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-09 | 初稿：五任务三波次（T1 · T2 · T3 无依赖 ⇒ W1；T4 依赖 T3 ⇒ W2；T5 依赖 T3 与 T4 ⇒ W3）。D1 与 D4 合成一波（那句规则是四约束的第一次应用，指针说的是它们的家）；计数退场排在指针之后，理由是零残留读数的扫描面包含 T4 写过的字节。 | Claude Opus 5（编排者） |
