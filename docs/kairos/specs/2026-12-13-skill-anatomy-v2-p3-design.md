---
title: 技能骨架 v2 · P3 收尾与 BLOCK — Phase Spec
doc-type: phase-spec
date: 2026-12-14
slug: 2026-12-13-skill-anatomy-v2-p3-design
program: 2026-12-13-skill-anatomy-v2
author: "[human] · perch-orchestrator（magpie）（kairos:cdd-design · 枚举九条 + grilling 三裁定）"
---

## Design

收尾相：把 `disciplineStage` 翻到 `closed`，让「前导段落」成为一类被判红的东西，并把最后两份技能（`cdd-design` · `cdd-docs-review`）迁进 P1 立的段。到本相位末，七份技能的 `SKILL.md` 都是「front-matter + 一行标题 + 若干已声明段」。

这一相与前两相的分量不同：它**不改机制**，改的是机制的**覆盖面** —— P1 落的那四条臂与三条在场判据在 `seeded` 下只判带段的技能，翻到 `closed` 之后判全部七份，且 `## Disciplines` 从「可为空」变成「必须在」。

### 1. `closed` 翻转与它的后果

#### 1.1 一个开关，两件事

`SKILL_ANATOMY.disciplineStage` 从 `seeded` 改为 `closed`。两件事同时生效：

1. `publicSectionProblem` 对 **七份** 技能产出 `## Disciplines` 的缺失判断（`seeded` 下它只对已经带了该段的技能沉默）；
2. 四条臂的域从「带段的技能」变成「全部技能」。

一份技能因此不能靠「不写这一段」避开判定。

#### 1.2 七份同批

两个判据（段必须在 · 前导段落必须空）与臂 (c) 的字节等式一起生效，所以**七份技能必须在同一个任务里改完**：任何一份落在别的提交里，中间态就是红的。与 P2 的四份同批同一个理由，规模大一档。

### 2. 前导段落 BLOCK

#### 2.1 判据挂在 `titleProblem`

`static titleProblem(src, anatomy)` 今天判 `# ` 行的条数与内容。BLOCK 是**同一段区间的第二条判据**：`# ` 行之后、首个 `## ` 之前出现任何非空文本即红。一个判据管一个区间，不新开一条臂。

三条既有 label 不变（缺行 · 多于一行 · 空标题），新增第四条：前导区非空。夹具一对：一行散文插在 `# ` 与 `## ` 之间 → 红；零散文 → 绿。

#### 2.2 与 `closed` 的关系

`seeded` 下这条判据不产出（P1 就是这么定的）；它随 §1.1 的翻转一起生效，因此**没有「翻开关之后才第一次运行」的判据** —— P1 已把 `closed` 那一半做成夹具可达。

### 3. `cdd-design` 迁移

五条子句：三条共享（`Invocation discipline` · `Dispatch boundary` · `Failure face`，adopt canonical 字节），两条新 family（`Position discipline` → `position-discipline` · `Write boundary` → `write-boundary`）。前导段落归零，介绍进 front-matter `description`。

### 4. `cdd-docs-review` 迁移

十条子句分三类：

#### 4.1 三条共享

`Invocation discipline` · `Dispatch boundary` · `Failure face` —— adopt canonical 字节。

#### 4.2 五条纪律

`Dispatch round` → `dispatch-round` · `Author-side self-check` → `author-side-self-check` · `One reviewer per round` → `one-reviewer-per-round` · `Named by type, branched by type` → `named-by-type` · `No second vocabulary` → `no-second-vocabulary`。五个 family，`Authority` 一律 `procedure:self`。

#### 4.3 两张内容表拆成 `## Invariants` 行

- **校准块**（两档 + 尾判）：拆成三行，`#` 列取既有 `## Invariants` 的下三个空位 —— `blocker` 与 `warn` 各自的判据一行、尾部那条「同一轮内已判过的缺陷不再重判」一行。
- **自检义务表**（id → 问句）：每个 id 一行，`#` 列**直接写该 id**（它们本来就是标识），问句进第二列；不重编号、不合并。

两表因此不立 family：`## Disciplines` 只装规则（四字段、无表），而 `## Invariants` 的原生形态正是「一行一条判据」。这条同时是「`Applies to` 不退化」的理由 —— 若把内容表做成纪律，它们的 `Applies to` 只能写「所有节点」，那是空转。

### 5. `disciplineFamilies` 从 10 行到 17 行

新增七行：`position-discipline` · `write-boundary` · `dispatch-round` · `author-side-self-check` · `one-reviewer-per-round` · `named-by-type` · `no-second-vocabulary`。

### 6. `AGENTS.md` 与 README 的改口 —— 一处加注，一处零命中登记

#### 6.1 树上的事实

- `packages/kairos/README.md`（106 行）**没有一句**谈骨架或前导段落 —— 本项在它身上零命中。
- `AGENTS.md` 只有一句相关（`Consumer-surface purity (iron rule)` 那段）：它说「`skill-anatomy.ts` 的段标题注册表由 `skill-anatomy.test.ts` 严格强制，注册表外的标题必红」。这句在收尾之后**仍然成立** —— 注册表多了一个段、且多了一条区间判据，但它的判据没变。

#### 6.2 处置

不改那一句的宾语（注册表判的仍是标题，区间判据是另一条），而是在同一句之后**加一句**：`# ` 标题与首个 `## ` 之间的区间由 `titleProblem` 判空，前导段落因此是一条 finding。README 零改动，本相位在验收里登记这条零命中（不留一句「已改口」的假话）。

### Acceptance criteria

- `packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY` — `disciplineStage` 为 `closed`；`disciplineFamilies` 十七行（键为标题原文）
- `packages/kairos/tests/skill-anatomy.test.ts#SkillAnatomyCheck` — `titleProblem` 在前导区非空时产出第四条 label；成对夹具：散文插在 `# ` 与 `## ` 之间红、零散文绿
- 七份 `packages/kairos/skills/*/SKILL.md` — 前导段落为零（front-matter 之后只有一行 `# ` 标题）；每份都携带 `## Disciplines`（可为空）；四份已在 P1/P2 迁完的技能字节不变
- `cdd-design` 与 `cdd-docs-review` 的 `## Disciplines` — 分别五条与八条纪律（docs-review 的十条子句里，三条共享 + 五条纪律进段，两张表转 `## Invariants` 行）
- 臂 (c) — 三个共享 family 在四份（close · design · docs-review + 各自的另两份）里逐字节相同；臂在七份全员上运行而零 finding
- `pnpm -C packages/kairos exec vitest run` — 全绿（含 `self-review-obligations` 与 `skill-surface-consistency` 的既有 pin）
- `AGENTS.md` — `Consumer-surface purity (iron rule)` 段那一句**之后加一句**（区间由 `titleProblem` 判空）；`packages/kairos/README.md` 零改动（零命中登记）
- `pnpm run validate` — exit 0；`emit:check` fresh；两个包各一条 `minor` changeset

## Rejected approaches

- **把两张内容表压成四字段纪律**：四字段只收散文，一张表压成一句 `Rule` 会丢掉它作为查表物的用处（评审者要按 id 查问句），而 `Applies to` 只能写「所有节点」—— 空转。
- **新增第六个段装内容表**：超出本相位的注册范围（段集属 charter 的 `### Goal` ①，改它要回 charter）。
- **给 `cdd-docs-review` 的十条各立一个 family**：校准块与义务表不是规则，立 family 等于让臂 (c) 去比两张表的字节 —— 那会强迫每份携带它们的技能带同一份表，而它们只有一份。
- **把 BLOCK 做成第五条臂**：它不是关系（不是闭集 · 双向 · 相等 · 成员归属），是**一个区间的判据**，与 `titleProblem` 的另三条 label 同属一处。
- **分批迁移七份**：两个判据与臂 (c) 一起生效，中间态必红。

## Constraints

- **判据一处**：BLOCK 并入 `titleProblem`，不新开判据；七条新 family 进 `disciplineFamilies`，不第二处登记。
- **内容表拆行不拆语义**：`## Invariants` 的一行保留原表的 id 与问句，不重写判断内容。
- **消费面纯**：`cdd-design` 与 `cdd-docs-review` 的文本不出现引擎源码路径、不出现引擎内部符号名。
- **一次落地**：七份技能同一任务改完。
- **版本级**：两个包各一条 `minor` changeset。
- **charter 是契约**：不重开「`closed` · BLOCK 并入 `titleProblem` · 两张表转 Invariants · 七条新 family」；发现与树冲突时回填 charter 再改这里。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-14 | 设计会话收敛（枚举九条 · grilling 三裁定）：`closed` 翻转 + 七份同批；BLOCK 并入 `titleProblem` 作同一区间的第二条判据（不出新臂）；`cdd-design` 五条 → 三条共享 + 两条新 family；`cdd-docs-review` 十条 → 三条共享 + 五条纪律 + 两张内容表拆成 `## Invariants` 行（不立 family，`Applies to` 因此不退化成「所有节点」）；`disciplineFamilies` 10 → 17；`AGENTS.md` 一句加注、README 零命中登记。 | [human] · perch-orchestrator（kairos:cdd-design） |
