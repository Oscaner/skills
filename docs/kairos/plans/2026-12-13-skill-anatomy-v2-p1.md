---
title: 技能骨架 v2 · P1 契约与检查面 · 实现计划
doc-type: plan
date: 2026-12-13
slug: 2026-12-13-skill-anatomy-v2-p1-design
base: develop
---

## Constraints

实现子读到的约束面 —— 每一条都是它在自己的回合里必须守住、且能被本计划的 `Acceptance` 判到的东西：

- **声明面一处**：段键、四字段形态、family 表、成员表、标题域全在 `packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY`。探针从它读，不第二处登记、不手抄读数；`identity.test.ts` 的「`const SKILL_ANATOMY` 只有一处」那条 pin 因此不能被夹具绕开 —— 夹具用 `{ ...SKILL_ANATOMY, disciplineStage: "closed" }`，不新开一份常量。
- **派生不手抄**：`words:` 的成员集合由声明面导出（规格 §1.4 那句性质是它唯一的家）。任何一份手写的成员字面清单都是漂移点；臂 (d) 的判据必须读派生，不读一份名单。
- **消费面纯**：技能文本里不出现引擎源码路径、不出现引擎内部符号名。`cdd-close` / `cdd-docs-fix` 的新文本由 `grep-sweep-regression` 的零命中兜底。
- **零裸函数**：新判据是 `SkillAnatomyCheck` 的 `static`；需要静态面时按既有先例带一行 `// biome-ignore` reason。
- **charter 是契约**：不重开「一段 · 四条臂 · `disciplineStage` 两态 · 四类成员」。发现 charter 与树冲突时回填 charter，再改代码。
- **版本级**：消费面字节变化按 charter 的判据发 `minor`，两个包各一条。
- **跨相位不越界**：`cdd-dev` 与 `skill-surface-consistency` 的 ⑲ 臂属 P2，本相位不改它们。

### Task 1: 声明面与类型：一个段键、两个表、两态开关、标题域

#### Objective
`SKILL_ANATOMY` 增 `disciplines` 段键（落 `sectionRegistry.public`，排在既有四项之后）、`disciplineElements` 四字段、`disciplineFamilies` 五行、`authorityMembers` 四类、`sectionRegistry.headingKinds.title` 与顶层 `disciplineStage: "seeded"`；同时把 `wording.headingKindRule` 收窄为「`## Node Definitions` 段内的 `### `」。类型侧同批：`SkillAnatomyContract` 增四个成员、`AnatomySectionRegistry.headingKinds` 增 `title`、`disciplineStage` 声明为 `"seeded" | "closed"` 两值联合（不吃 `as const` 收出的字面量）。

#### Files
- Modify: `packages/cdd-engine/src/docs/identity/skill-anatomy.ts`

`git ls-files packages/cdd-engine/src/docs/identity/skill-anatomy.ts` 必须命中；未命中即失败。

#### Consumes
`packages/cdd-engine/src/docs/index.ts` —— `docs` 切片的唯一入口，签名不变。

#### Produces
`SKILL_ANATOMY.disciplineStage` · `.disciplineElements` · `.disciplineFamilies` · `.authorityMembers` · `.sectionRegistry.sections.disciplines` · `.sectionRegistry.headingKinds.title`，以及 `SkillAnatomyContract` 的同名成员 —— 这六个是后续任务唯一读取的数据面。

#### Steps
- 在 `sections` 里加 `disciplines: { heading: "## Disciplines" }`，并把 `"disciplines"` 放进 `sectionRegistry.public` —— checkable: `rg -n '"disciplines"' packages/cdd-engine/src/docs/identity/skill-anatomy.ts` 至少两处命中（`sections` 的键与 `public` 的数组成员）。
- 加 `disciplineElements`（`appliesTo` · `rule` · `reason` · `authority` 四个 pattern，照 `nodeElements` 的形状）与 `disciplineFamilies`（五行，键为纪律标题原文）—— checkable: `rg -c '"invocation-discipline"|"dispatch-boundary"|"failure-face"|"finish-gate"|"band-division"' packages/cdd-engine/src/docs/identity/skill-anatomy.ts` 命中 5 行。
- 加 `authorityMembers` 与顶层 `disciplineStage: "seeded"`：`authorityMembers: { words: { kind: "rendered-label" }, typed: ["failure-modes:self", "human-gate", "procedure:self"] }` —— `words` 那一格声明的是**类**（一个渲染标签），成员集合由探针的臂 (d) 从声明面导出，不手写名单 —— checkable: `rg -n '^  disciplineStage:' packages/cdd-engine/src/docs/identity/skill-anatomy.ts` 恰好一条。
- 在 `SkillAnatomyContract` 与 `AnatomySectionRegistry` 上补类型（四成员 + `headingKinds.title`，`disciplineStage: "seeded" | "closed"`），并把 `wording.headingKindRule` 改写为限定 `## Node Definitions` 段的句子 —— checkable: `pnpm exec tsc --noEmit -p packages/cdd-engine` 退出 0 且零输出。

#### Acceptance
`pnpm exec tsc --noEmit -p packages/cdd-engine` 退出 0；`pnpm -C packages/cdd-engine exec vitest run src/docs/identity/__tests__/identity.test.ts` 通过（`[...public, ...conditional]` 的并集等式与「`const SKILL_ANATOMY` 一处」两条 pin 原样成立，不改测试）；`rg -n '^  disciplineStage:' packages/cdd-engine/src/docs/identity/skill-anatomy.ts` 打印恰好一行 —— 一条都不打印或多于一行即失败。

#### DependsOn
none

### Task 2: 三条在场与存在判据的 `static` 入口

#### Objective
在 `SkillAnatomyCheck` 上落三个 `static` 判据，各自返回 label 数组、`skill` 由 `check()` 补：`publicSectionProblem(src, anatomy)`（四个既有公共段照旧产出；`## Disciplines` 那一条读 `disciplineStage` —— `seeded` 不产出、`closed` 产出）、`titleProblem(src, anatomy)`（`# ` 行数一个谓词 + 三条互斥 label：缺行 · 多于一行 · 恰好一行而 `# ` 之后无内容）、`disciplinePresenceProblem(src, anatomy)`（四字段以非空值逐条在场，缺字段与空值各一条 label）。三者接进 `check()` 的聚合面，`check()` 只补 `skill` 与聚合，不自己写 stage 分支。

#### Files
- Modify: `packages/kairos/tests/skill-anatomy.test.ts`

`git ls-files packages/kairos/tests/skill-anatomy.test.ts` 必须命中；未命中即失败。

#### Consumes
`packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY`（Task 1 产出的六个成员）与既有的 `analyzeSkill(name, src)` / `stripFences(src)` 解析面，签名不变。

#### Produces
`SkillAnatomyCheck.publicSectionProblem` · `.titleProblem` · `.disciplinePresenceProblem` 三个 `static`（返回 `string[]`），供 Task 3 的夹具与 `check()` 共用。

#### Steps
- 落 `static titleProblem(src, anatomy): string[]`：读数分两步 —— 先剥 front-matter 的 `---` 围栏，再过 `stripFences`；条数由 `^# ` 数出，`headingKinds.title.pattern` 只判内容 —— checkable: 同一步的夹具三条违规各红在自己的 label、邻居（一行带标题 + 围栏内一条 `# install …`）不红。
- 落 `static publicSectionProblem(src, anatomy): string[]`：四个既有公共段照旧，`## Disciplines` 按 `anatomy.disciplineStage` 定 —— checkable: 同一份无 `## Disciplines` 的源码配 `{ ...SKILL_ANATOMY, disciplineStage: "closed" }` 时产出一条，配 shipped 常量（`seeded`）时零条。
- 落 `static disciplinePresenceProblem(src, anatomy): string[]`：四个字段逐条非空 —— checkable: 缺 `Authority` 的源产 `missing its **Authority** field`，四字段齐备但 `Applies to` 冒号后只留空白的源产 `empty **Applies to**`。
- 把三者接进 `check()` 的聚合（补 `skill`），并确认五份未迁移技能在 `seeded` 下不产 `missing public section` —— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 通过。

#### Acceptance
`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 通过且零 finding；`pnpm exec tsc --noEmit -p packages/kairos/tests` 退出 0；三条判据的成对夹具按 §2.6 的形状齐备（`disciplinePresenceProblem` 一对 + 空值违规一条；`titleProblem` 三条违规 + 两条邻居）—— 这些夹具全在同一文件的同一处断言。

#### DependsOn
1

### Task 3: 四条臂、h3 按段收窄与 `check()` 接线

#### Objective
落四条臂的 `static` 判据并接进 `check()`：单源臂 (a) 标题闭集（`disciplineFamilies` 行集）· (b) 双向（`Applies to` 的每个值落在 mermaid 的 rect ∪ diamond 标签集内；`Do` 块含 `cdd-engine@latest (implement|review|fix)` 的节点必须被至少一条纪律点名）· (d) 成员归属（`words:` 中段落在派生集合；非 `words:` 值必须是三类字面量这一；空值让开）；分区臂 (c) `familyEquality(rows)`（行类型 `{ skill, family, applies, rule, reason, authority }`，只比 `rule` · `reason` · `authority`，`applies` 读到不进比较）。同时把 `unregistered ### heading(s)` 改成按段判的派生式（`## Node Definitions` 套节点标题形态 · `## Disciplines` 交臂 (a) · 其余一律产出），`orphan ### section` 做同一步收窄并记明行为中性。

#### Files
- Modify: `packages/kairos/tests/skill-anatomy.test.ts`

`git ls-files packages/kairos/tests/skill-anatomy.test.ts` 必须命中；未命中即失败。

#### Consumes
`SkillAnatomyCheck.publicSectionProblem` · `.titleProblem` · `.disciplinePresenceProblem`（Task 2 的三个 `static`）与 `SKILL_ANATOMY.disciplineFamilies` / `.authorityMembers` / `.disciplineElements`（Task 1 的数据面）。

#### Produces
`SkillAnatomyCheck.disciplineFamilyProblem`（臂 (a)）· `.appliesToProblem`（臂 (b)）· `.familyEquality(rows)`（臂 (c)）· `.authorityMemberProblem`（臂 (d)）四个 `static`，与 `check()` 的派生 · 聚合接线。

#### Steps
- 落臂 (a)(b)(d) 三个单源 `static`（返回 `string[]`），label 分别以 `arm (a):` · `arm (b) existence:` / `arm (b) coverage:` · `arm (d):` 开头 —— checkable: 三条成对夹具各红在自己的 label，且邻居零 finding。
- 落臂 (c) 的分区入口 `static familyEquality(rows): AnatomyFinding[]`，行键叫 `family` —— checkable: 两条同 family、`rule` 差一字节的合成行产出 finding；同 family、三字段相同而 `applies` 不同的两条合成行零 finding。
- 把 `unregistered ### heading(s)` 改成按段判：`## Node Definitions` 段内套 `headingKinds.nodeName`、`## Disciplines` 段内不判（交臂 (a)）、其余一律产出 —— checkable: `## Invariants` 段里一行 `### foo` 产出 finding，前导区一行 `### foo` 产出 finding，`## Node Definitions` 里一行 `### `node`` 零 finding，mermaid 之后一行 `### x` 产出 finding。
- 在 `check()` 里派生分区（按 `disciplineFamilies` 把每条纪律归入 family，把派生出的 family 名填进 `family` 列）并逐条调用四个 `static`，`check()` 自己不写这四条臂与三条在场判的判据体 —— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 通过。

#### Acceptance
`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 通过且零 finding；`pnpm exec tsc --noEmit -p packages/kairos/tests` 退出 0；`pnpm -C packages/kairos exec vitest run tests/grep-sweep-regression.test.ts` 通过（消费面纯的零命中不被新文本打破）；四条臂与三条在场判的成对夹具齐备，且每条夹具只调 `static`、不经 `SKILL_DIRS`。

#### DependsOn
2

### Task 4: `cdd-close` 迁移：四条纪律、零前导段落

#### Objective
把 `cdd-close` 的四个前导子句搬进 `## Disciplines`（标题 · family · `Authority` · `Applies to` 全按规格 §3.1 的表），程序介绍移入 front-matter `description`，前导段落清空到零；`invocation-discipline` / `dispatch-boundary` / `failure-face` 三条用规格 §3.3 的 canonical 文本（写成读者义务、不枚举引擎产物），`finish-gate` 搬原文但删掉其中的引擎措辞枚举。

#### Files
- Modify: `packages/kairos/skills/cdd-close/SKILL.md`

`git ls-files packages/kairos/skills/cdd-close/SKILL.md` 必须命中；未命中即失败。

#### Consumes
`SKILL_ANATOMY.disciplineFamilies` 的五行为标题键（Task 1），臂 (a)(b)(d) 的判据（Task 3）。

#### Produces
`cdd-close` 的四条纪律块（标题与 family 与 `disciplineFamilies` 的五行一致），以及一个空的前导区（front-matter 之后只有一行 `# ` 标题）。

#### Steps
- 删前导段落（`# ` 行之后的全部散文），把程序介绍一句并进 front-matter `description` —— checkable: `awk '/^---$/{n++; if(n==2){p=1; next}} p&&/^## /{exit} p&&NF' packages/kairos/skills/cdd-close/SKILL.md` 只打印 `# Kairos CDD-Close` 一行。
- 写 `## Disciplines` 段，四条纪律各带四个字段，取值照规格 §3.1 —— checkable: `rg -c '^- \*\*(Applies to|Rule|Reason|Authority)\*\*: ' packages/kairos/skills/cdd-close/SKILL.md` 命中 16 行（四条 × 四字段）。
- 三条 family 纪律按 canonical 文本写，正文不枚举 gate 行名 / 身份字段 / capsule 槽名字面清单 —— checkable: `rg -n 'tree-clean|in-flight|doc-contract' packages/kairos/skills/cdd-close/SKILL.md` 零命中。
- **canonical 文本的家就是这三块纪律本身**：`cdd-close` 是这三个 family 的第一个成员，它的 `Rule` / `Reason` 字节即 canonical，P2 迁移另三份技能时采用同一份字节、只写各自的 `Applies to` —— checkable: 计划不另设 canonical 文件，`git ls-files | rg -c 'canonical'` 零命中（没有第二份拷贝）。

#### Acceptance
`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 通过且 `cdd-close` 零 finding（四条纪律过臂 (a) 的行集、臂 (b) 的存在向、臂 (d) 的成员归属）；`pnpm -C packages/kairos exec vitest run tests/grep-sweep-regression.test.ts` 通过；前导段落读数为零且纪律字段计数为 16 —— 两条读数都由上面 Steps 的命令打印。

#### DependsOn
3

### Task 5: `cdd-docs-fix` 迁移：一条纪律、零前导段落

#### Objective
把 `cdd-docs-fix` 的那一条跨节点规则（band 与 check 子句的分工）搬成 `## Disciplines` 里的一条纪律（family `band-division`、`Authority: procedure:self`、`Applies to` 四个节点），程序介绍移入 front-matter `description`，前导段落清空到零。

#### Files
- Modify: `packages/kairos/skills/cdd-docs-fix/SKILL.md`

`git ls-files packages/kairos/skills/cdd-docs-fix/SKILL.md` 必须命中；未命中即失败。

#### Consumes
`SKILL_ANATOMY.disciplineFamilies` 的 `band-division` 一行（Task 1），臂 (a)(b)(d) 的判据（Task 3）。

#### Produces
`cdd-docs-fix` 的一条纪律块（标题 `The division with the dispatch band`、family `band-division`），以及一个空的前导区。

#### Steps
- 删前导段落，程序介绍并进 front-matter `description` —— checkable: `awk '/^---$/{n++; if(n==2){p=1; next}} p&&/^## /{exit} p&&NF' packages/kairos/skills/cdd-docs-fix/SKILL.md` 只打印 `# Kairos CDD-Docs-Fix` 一行。
- 写 `## Disciplines` 段的一条纪律，四字段齐备、`Applies to` 点名 `read-findings` · `apply` · `sweep` · `dispositions` —— checkable: `rg -c '^- \*\*(Applies to|Rule|Reason|Authority)\*\*: ' packages/kairos/skills/cdd-docs-fix/SKILL.md` 命中 4 行。

#### Acceptance
`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 通过且 `cdd-docs-fix` 零 finding（一条纪律过臂 (a) 与臂 (d)，零派发面因此臂 (b) 的覆盖向对它不要求任何纪律）；`pnpm -C packages/kairos exec vitest run tests/grep-sweep-regression.test.ts` 通过。

#### DependsOn
3

### Task 6: changeset 与整门

#### Objective
为两个包各写一条 `minor` changeset（消费面字节变化：骨架契约与两份技能文本），并跑完整门确认 `seeded` 下整门绿。

#### Files
- Create: `.changeset/skill-anatomy-v2-p1.md`

`git ls-files .changeset/skill-anatomy-v2-p1.md` 在本任务之前必须**不命中**；命中即失败（该路径被占用）。

#### Consumes
`.changeset/README.md` 的格式与级别判据（`minor` 判据住那里，不在此复述）。

#### Produces
`.changeset/skill-anatomy-v2-p1.md` —— 两个包各一条 `minor`。

#### Steps
- 写 changeset（`@oscaner-skills/cdd-engine` 与 `@oscaner-skills/kairos` 各一条 `minor`），摘要点名「骨架契约增一个类型化段与四条臂 · 两份技能迁入」—— checkable: `rg -c '"@oscaner-skills/(cdd-engine|kairos)": minor' .changeset/skill-anatomy-v2-p1.md` 命中 2 行。

#### Acceptance
`pnpm run validate` 退出 0（八条链：`emit:check` · 根 vitest · kairos · engine · typecheck ×3 · `check:dist-smoke` · `version-sync` · `check:no-bare-functions`）；`pnpm run emit:check` 报 fresh；`.changeset/skill-anatomy-v2-p1.md` 被 `git ls-files` 命中。

#### DependsOn
4, 5

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-13 | 计划起草（六个任务 · 五波）：声明面与类型 → 三条在场判据 → 四条臂与 h3 按段收窄 → 两份试点（同波、不同文件）→ changeset 与整门。任务边界按「一个上下文窗口 + 独立可证」切；`cdd-close` 与 `cdd-docs-fix` 并行是因为它们的写面不相交。 | [human] · perch-orchestrator（kairos:cdd-plan） |
