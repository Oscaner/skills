---
title: 技能骨架 v2 · P3 收尾与 BLOCK · 实现计划
doc-type: plan
date: 2026-12-14
slug: 2026-12-13-skill-anatomy-v2-p3-design
base: develop
---

## Constraints

实现子读到的约束面 —— 每一条都能被本计划的 `Acceptance` 判到：

- **一次落地**：`disciplineStage` 翻 `closed` 之后 `## Disciplines` 对七份必须存在、前导段落对七份必须空 —— 所以声明面、两份迁移、pin 重锚必须落在**同一波**里。中间态必红，那是设计，不是故障。
- **规划上限与同时性**：一波最多三个任务，而本相位的前三件必须**同时**落地 —— 同时性用**同一个波**表达，不用依赖边：T1 · T2 · T3 都写 `DependsOn: none`（它们是同一个波的三块），T4 写 `DependsOn: 1, 2, 3`。写成 1→2→3 的链会把它们拆成三个波，而第一波（只翻 `closed`）必红。
- **读数形状**：退出码 · 声明面派生（`node -e` import）· 按段/按块切片。`rg` 对全文做字面子串计数不是合法形状。
- **内容表拆行不拆语义**：`## Invariants` 的每一行保留原表的 id 与问句，不重写判断内容。
- **逐字 pin 的句子**：位置可换、字节不改 —— 除非它的指示词所指的对象已经搬走（那时最短改写 + pin 重锚，成对：新句在场 · 旧句零命中）。
- **消费面纯**：两份技能的文本不出现引擎源码路径、不出现引擎内部符号名。
- **版本级**：两个包各一条 `minor` changeset。

### Task 1: 声明面翻转与它的判据

#### Objective
`SKILL_ANATOMY.disciplineStage` 改 `closed`；`disciplineFamilies` 增六行（`position-discipline` · `write-boundary` · `dispatch-round` · `author-side-self-check` · `named-by-type` · `calibration`）；`titleProblem` 增第四条 label（前导区非空，区间 = front-matter 围栏之后到首个 `## `，排除那一行 `# ` 标题与 `### ` 行）；同批改三处把 `seeded` 写成现行值的注释，与 `titleProblem` / `publicSectionProblem` 的 docstring。

#### Files
- Modify: `packages/cdd-engine/src/docs/identity/skill-anatomy.ts`
- Modify: `packages/kairos/tests/skill-anatomy.test.ts`

`git ls-files <each path>` 必须命中；任一未命中即失败。

#### Consumes
- 规格锚：§1.1（两态之差只在「段必在」）· §2.1（BLOCK 并入 `titleProblem`、区间与三格）· §5（六行 family）· §7.3（三个成因的注释）
- 前序交付：P1 的 `titleProblem` 与三条 label；P2 的十条 family 行
- 树上的符号：`packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY`

#### Produces
`disciplineStage: "closed"` · 十六行 `disciplineFamilies` · `titleProblem` 的第四条 label 与它的区间读数 · 三处注释与两段 docstring 的正确形态。

#### Steps
- 翻转值并加六行 family —— checkable: `node -e 'const m = await import("./packages/cdd-engine/src/docs/identity/skill-anatomy.ts"); console.log(m.SKILL_ANATOMY.disciplineStage, Object.keys(m.SKILL_ANATOMY.disciplineFamilies).length)'` 打印 `closed 16`。
- 落第四条 label 与区间（左界 = 围栏，右界 = 首个 `## `；排除 `# ` 标题行与 `### ` 行；围栏内容经 `stripFences` 后为空白，因此不构成非空文本）—— checkable: 成对夹具 —— 一行散文插在 `# ` 与首个 `## ` 之间红；零散文绿；围栏里一段散文绿；前导区一行 `### foo` 由 `headingKindProblem` 报、本条不重复报。
- 三处注释（`skill-anatomy.ts` 的 `:154-159` · `:201-202` · `:231-235`）与两段 docstring（`titleProblem` · `publicSectionProblem`）改准 —— checkable: `rg -n 'seeded' packages/cdd-engine/src/docs/identity/skill-anatomy.ts` 的每一行都不再把 `seeded` 陈述为现行值（逐行读一遍，读数写进 disposition）。
- 同一个 `test` 里两条 shipped 常量读（`:1106` · `:1123`）改成 in-memory `seeded` 变体 —— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 通过。

#### Acceptance
`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 通过且零 finding；`pnpm exec tsc --noEmit -p packages/cdd-engine` 与 `-p packages/kairos/tests` 各退出 0；上面那条 `node -e` 打印 `closed 16`；第四条 label 的成对夹具齐备（散文红 · 零散文绿 · 围栏内散文绿 · `### foo` 不重复报）。

#### DependsOn
none

### Task 2: 两份技能迁移

#### Objective
`cdd-design` 与 `cdd-docs-review` 迁进 `## Disciplines`（段排在 public 序末位，即 `## Failure Modes` 之后）：前导段落归零、介绍段删除（`description` 一字不动）；`cdd-design` 五条子句 → 三条共享 canonical + 两条新纪律；`cdd-docs-review` 十条 → 三条共享 + 三条新纪律 + `calibration` 一条，两张内容表拆成 `## Invariants` 行（校准两档 + 尾部义务 → `I7`–`I14`；义务 id → 各自一行，`#` 列取 `I<n>`，id 写进判据正文）；`One reviewer per round` 与 `No second vocabulary` 留 `## Invariants`（I4 · I6），其副本随前导段落删除，副本里 I4 没有的那句并进 I4 正文。

#### Files
- Modify: `packages/kairos/skills/cdd-design/SKILL.md`
- Modify: `packages/kairos/skills/cdd-docs-review/SKILL.md`

`git ls-files <each path>` 必须命中；任一未命中即失败。

#### Consumes
- 规格锚：§3（cdd-design 的迁移）· §4.1–§4.3（docs-review 的三类与两张表）· §4.3 的「块作为结构消失，作为内容仍在」
- 前序交付：P1/P2 立的四份技能的纪律块（字节基准）
- 树上的符号：`packages/kairos/skills/cdd-close/SKILL.md` 的三条 canonical

#### Produces
两份技能的 `## Disciplines` 段（design 五条 · docs-review 七条）与它们的 `## Invariants` 行；前导段落为零；`description` 字节不变。

#### Steps
- 删两份的前导段落（含介绍段），`description` 一字不改 —— checkable: 对每份跑 `awk 'BEGIN{n=0} /^---$/{n++; if(n==2){p=1; next}} p&&/^## /{exit} p&&NF'`，只打印那一行 `# ` 标题。
- 写 design 的五条（三条 adopt canonical 字节、两条新纪律）—— checkable: 在 `cdd-design/SKILL.md` 的 `## Disciplines` 段内数 `^### ` = 5，且三条共享的字段值与 `cdd-close` 逐字节相同（臂 (c) 判）。
- 写 docs-review 的七条 + 把两张表拆成 `## Invariants` 行 —— checkable: 该段 `^### ` = 7；`## Invariants` 的行数 = 既有六行 + 拆出的行；`rg -n 'its opening line, its two tiers and its tail' packages/kairos/skills/` 零命中（块作为结构已消失）。
- 把 `:20`（`Dispatch round`）与 `:90`（`carry` 的 `Do`）里的「块」的说法改成具名坐标 —— checkable: `rg -n 'the calibration block|its tail' packages/kairos/skills/cdd-docs-review/SKILL.md` 的命中都指向新家（纪律标题或 `I7`–`I14`）。

#### Acceptance
`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 通过且零 finding（七份全员在 `closed` 下，臂的域是全部技能）；两份的前导段落为零（Step 1 的读数）；design 五条 · docs-review 七条；`pnpm -C packages/kairos exec vitest run tests/grep-sweep-regression.test.ts` 通过。

#### DependsOn
none

### Task 3: 六处既有 pin 的重锚

#### Objective
按规格 §7 的三段读法处置既有读面：`skill-surface-consistency.test.ts` 的 ⑳ 四项（三片段 + `POSITION_DISCIPLINE_SENTENCE` · `VERDICT_LINE_FORMAT` · `I1` 指针的成对断言）与 `description` 臂；`self-review-obligations.test.ts` 的 `obligationIdsOf` · `MODE_HEADS`（两个端点）· `CALIBRATION_HEAD` / `CALIBRATION_PARTS` 与同一个 `block` 变量的另两条臂 · `CALIBRATION_POINTER`（四份 `branches/*.md`）。

#### Files
- Modify: `packages/kairos/tests/self-review-obligations.test.ts`
- Modify: `packages/kairos/tests/skill-surface-consistency.test.ts`
- Modify: `packages/kairos/skills/cdd-docs-review/branches/charter.md`
- Modify: `packages/kairos/skills/cdd-docs-review/branches/phase-spec.md`
- Modify: `packages/kairos/skills/cdd-docs-review/branches/plan.md`
- Modify: `packages/kairos/skills/cdd-docs-review/branches/single-spec.md`

`git ls-files <each path>` 必须命中；任一未命中即失败。

#### Consumes
- 规格锚：§7.1（读前导区的断言：重锚或随句删）· §7.2（逐字 pin：位置可换、字节不改；指示词搬走时最短改写 + 重锚）· §7.3（三个成因的注释）
- 前序交付：Task 1 的翻转与第四条 label；Task 2 的两份迁移（新位置即重锚目标）
- 树上的符号：`packages/kairos/skills/cdd-docs-review/SKILL.md` 的 `## Disciplines` 与 `## Invariants`

#### Produces
六处读面的重锚：三片段 · `POSITION_DISCIPLINE_SENTENCE` · `VERDICT_LINE_FORMAT` 读 `## Disciplines` 的对应纪律正文；`I1` 指针换成新句 + 零臂；`obligationIdsOf` 读 `## Invariants` 的 `I7`–`I26` 行内反引号连字符词；`MODE_HEADS` 改 `### ` 标题且 P48 第四条臂两个端点同批写；`CALIBRATION_*` 三个常量读纪律标题与 `I7`–`I14`；四份 branch 文件的指针句改成指向纪律标题。

#### Steps
- ⑳ 的四项改读 `## Disciplines`，`I1` 指针加零臂 —— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-surface-consistency.test.ts` 通过；把旧句临时写回时零臂红。
- `obligationIdsOf` 改读 `## Invariants` 行内 —— checkable: `pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` 通过，且该函数对今天的 `cdd-docs-review` 返回的 id 数 = 拆行后的义务行数。
- `MODE_HEADS` · `CALIBRATION_HEAD` · `CALIBRATION_PARTS` · `block` 的两条臂同批改 —— checkable: 同一条 vitest 命令通过；P48 第四条臂的两个端点写进同一步的说明。
- 四份 `branches/*.md` 的指针句改指纪律标题 —— checkable: `rg -n 'calibration block arrives with the procedure' packages/kairos/skills/cdd-docs-review/branches/` 零命中（旧指针句消失），新句四份各一次。

#### Acceptance
`pnpm -C packages/kairos exec vitest run` 全绿（15 文件）；`pnpm exec tsc --noEmit -p packages/kairos/tests` 退出 0；六处读面的每一处都有一句说明「今天读什么 → 改后读什么」，缺口为零。

#### DependsOn
none

### Task 4: `AGENTS.md` 一句、changeset 与整门

#### Objective
在 `AGENTS.md` 的 `Consumer-surface purity (iron rule)` 段那一句之后加一句（区间由 `titleProblem` 判空，前导段落因此是一条 finding）；写两个包的 `minor` changeset；跑完整门。

#### Files
- Modify: `AGENTS.md`
- Create: `.changeset/skill-anatomy-v2-p3.md`

`git ls-files AGENTS.md` 必须命中；`git ls-files .changeset/skill-anatomy-v2-p3.md` 在本任务之前必须不命中。

#### Consumes
- 规格锚：§6（一处加注、一处零命中登记）· Constraints 的版本级一条
- 前序交付：Task 1–3
- 树上的符号：`.changeset/README.md`

#### Produces
`AGENTS.md` 的那一句；`.changeset/skill-anatomy-v2-p3.md`（两个包各一条 `minor`）。

#### Steps
- 加那一句 —— checkable: `rg -n 'titleProblem' AGENTS.md` 命中一处，行内含「前导段落」或「区间」语义。
- 写 changeset —— checkable: `rg -c '"@oscaner-skills/(cdd-engine|kairos)": minor' .changeset/skill-anatomy-v2-p3.md` 命中 2 行。

#### Acceptance
`pnpm run validate` 退出 0；`pnpm run emit:check` 报 fresh；`.changeset/skill-anatomy-v2-p3.md` 被 `git ls-files` 命中。

#### DependsOn
1, 2, 3

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-14 | 计划起草（四任务两波：`{1,2,3}` → `{4}`）。第一波必须同批，因为 `closed` 让「段必在」和「前导段落必空」对七份同时生效；一波最多三个任务，所以声明面与它的判据合成一个、两份迁移一个、六处 pin 一个，`AGENTS.md` 与 changeset 收到第二波。 | [human] · perch-orchestrator（kairos:cdd-plan） |
