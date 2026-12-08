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
- 规格锚点 —— 节 `## Design decisions`（节名只写一次；下面每条一行，写该节陈述的要求）：
  - D1 —— `claim shape` 块内、三条 bullet 之前的一句，两侧逐字节相同
  - D1 —— twin 臂所比的字节集：该句上一行的空行、该句所在行、三条 claim-shape bullet，按文档序逐字节
  - D1 —— 两条新臂：包住三条 bullet 的同缩进 run 恰三行，且该句所在行的下一行是该 run 的第一条
  - D4 —— 那份记录里的一句回指，指向本规格的 `## Constraints`
- 树符号 —— 每个写 `<path>#<SYMBOL>`：
  - `packages/kairos/tests/claim-shapes.test.ts#claimShapeBullets` —— 既有读面，twin 臂从这里长出来
  - `packages/kairos/skills/cdd-spec-writer/SKILL.md#author-spec` —— 插入点
  - `packages/kairos/skills/cdd-plan/SKILL.md#author-plan` —— 插入点
- 上游交付 —— 任务 id 加交出什么：无（`#### DependsOn` 是 `none`）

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
- 在 `docs/kairos/records/p56-review-rounds.md` 的 `## 归因：四类，各有一个「缺的措辞」` 之后加一句，写在一行内并同时点名 `plan-review-9` 与本文的 `## Constraints`：`plan-review-9` 那四条约束今天只住在该轮裁定里，本规格的 `## Constraints` 接住它们 —— checkable: `rg -c 'plan-review-9.*## Constraints' docs/kairos/records/p56-review-rounds.md` 印 `1`（同一行内同时判两件事：指针在场，且指向本规格的 `## Constraints` —— 指向别的节时该句不再与它同行，读数为零）

#### Acceptance
`pnpm -C packages/kairos exec vitest run tests/claim-shapes.test.ts` exit 0，且三种植入各红一次：只在一侧把 `statement` 改成 `place` → twin 臂红；把该句写成与三条 bullet 同缩进的第四条 bullet → 计数臂红；把该句搬到三条 bullet 之后 → 邻接臂红。`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` exit 0（两份技能文件未新增 heading）。`rg -c 'plan-review-9.*## Constraints' docs/kairos/records/p56-review-rounds.md` 印 `1`，且 `git diff --stat -- docs/kairos/records/p56-review-rounds.md` 非空且只有增行；植入：把该句的 `## Constraints` 改成 `## Acceptance` → 该读数零（指针在场而目标错：`git diff --stat` 仍非空，只有这条读数失配）。

#### DependsOn
none

### Task 2: D2 —— 一条 finding 报它的类

#### Objective
在 `cdd-docs-review` 的 `carry` 节点加一句「报类不报点」，并在 `self-review-obligations.test.ts` 加一条节点落点断言 —— 今天与该节点有关的既有断言只有严重度来源那一条，把一句移到别的节点不触红。

#### Files
- Modify: `packages/kairos/skills/cdd-docs-review/SKILL.md`
- Modify: `packages/kairos/tests/self-review-obligations.test.ts`

#### Consumes
- 规格锚点 —— 节 `## Design decisions`（节名只写一次）：
  - D2 —— `carry` 节点内的一句「报类不报点」，由一条落点断言判它落在那个节点里
- 树符号 —— 每个写 `<path>#<SYMBOL>`：
  - `packages/kairos/tests/self-review-obligations.test.ts#nodeOf` —— 读一个节点正文的既有助手
  - `packages/kairos/skills/cdd-docs-review/SKILL.md#carry` —— 插入点
- 上游交付 —— 任务 id 加交出什么：无（`#### DependsOn` 是 `none`）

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
新建 `cdd-docs-fix` 技能承载文档修复面的程序，并让「第七个成员」在每一处必须看见它的地方同时成立：名册、两份 kairos README 的技能表（各自的表首句与表行，heading 字面由 `#### Steps` 给出）、两处硬码 `toBe` 改成派生。`self-review-obligations.test.ts` 那份硬码成员表不属于本任务 —— 它是第二份不随名册增长的成员表，随计数退场一起落到任务 5。

#### Files
- Create: `packages/kairos/skills/cdd-docs-fix/SKILL.md`
- Modify: `packages/cdd-engine/src/docs/identity/skill-anatomy.ts`
- Modify: `packages/kairos/README.md`
- Modify: `packages/kairos/README.zh-CN.md`
- Modify: `packages/kairos/tests/presentation-surface.test.ts`

#### Consumes
- 规格锚点 —— 节 `## Design decisions`（节名只写一次）：
  - D3 —— 四节点形状 `read-findings → apply → sweep → dispositions` 与两条程序句
  - D3 —— 新技能进名册；两份 kairos README 的技能表；两处硬码改派生
- 树符号 —— 每个写 `<path>#<SYMBOL>`：
  - `packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY` —— 它的 `sectionRegistry` 给出四个必需 heading
  - `packages/kairos/tests/helpers.ts#EXPECTED` —— 已由名册派生
- 上游交付 —— 任务 id 加交出什么：无（`#### DependsOn` 是 `none`）

#### Produces
- `cdd-docs-fix/SKILL.md`：front matter（`name` · `description`）+ `## Flow Digraph`（`read-findings → apply → sweep → dispositions`，写成一个不含自环的 mermaid）+ `## Node Definitions` + `## Invariants` + `## Failure Modes`
- `SKILL_ROSTER` 的第七行 `"cdd-docs-fix": { role: "utility", family: "onepass" }`；`closedSetRule` 的 `(9th seat vacant)` 与注释里的世代标签（`the P4 closed set` 与随它成立的那句）一并去掉
- 两份 kairos README 的技能表各一行，且表首那句计数句改成指名的成员句
- 两处 `toBe(6)` 的实参改成 `EXPECTED`，并加一条源形臂（断言实参不是字面量）

#### Steps
- 按 `sectionRegistry` 的四个 heading 写 `packages/kairos/skills/cdd-docs-fix/SKILL.md`，四节点顺序为 `read-findings` → `apply` → `sweep` → `dispositions`，`apply` 与 `sweep` 两节各承载一条程序句（`Close the class, not the instance.` · `Sweep the referrers.`） —— checkable: `rg -c 'Sweep the referrers' packages/kairos/skills/cdd-docs-fix/SKILL.md` 印 `1`，且 `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` exit 0
- 在 `packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ROSTER` 加第七行；把 `closedSetRule` 的 `(9th seat vacant)`、该常量的注释与 `SkillRosterRow` 文档注释里的世代标签一并去掉（`the P4 closed set` 与随它成立的那句同批，改成不记族的写法）—— checkable: `rg -c 'cdd-docs-fix' packages/cdd-engine/src/docs/identity/skill-anatomy.ts` 印 `1`，且 `rg -c '9th seat|P4 closed set' packages/cdd-engine/src/docs/identity/skill-anatomy.ts` 无输出（exit 1）
- 在 `packages/kairos/README.md` 的 `## Skills` 表与 `packages/kairos/README.zh-CN.md` 的 `## 技能` 表各加一行，并把表首那句计数句改成指名的成员句（那一句归本任务，任务 5 不再改它）—— 每份文件里 `cdd-docs-fix` 落在两处：表首的成员句与表内那一行，读数因此每份文件印 `2` —— checkable: `rg -c 'cdd-docs-fix' packages/kairos/README.md packages/kairos/README.zh-CN.md` 两文件各印 `2`；两种植入各红一次：删掉表内那一行 → 该文件印 `1`，删掉成员句里的新成员名 → 该文件印 `1`
- 把 `packages/kairos/tests/presentation-surface.test.ts` 两处 `toBe(6)` 的实参换成 `EXPECTED`，并加一条源形臂断言两处实参不是字面量 —— checkable: `pnpm -C packages/kairos exec vitest run tests/presentation-surface.test.ts` exit 0

#### Acceptance
`pnpm -C packages/kairos exec vitest run` exit 0 成立 —— 该套件含 `packages/kairos/tests/grep-sweep-regression.test.ts#internalShape` 的零命中臂，扫描面是 `packages/kairos/skills/**`，新技能自动在内；`pnpm -C packages/cdd-engine exec vitest run src/docs/identity` exit 0 另行成立（那套件判 `SKILL_ANATOMY` 注册表自洽，不读技能散文）。`rg -c '9th seat|P4 closed set' packages/cdd-engine/src/docs/identity/skill-anatomy.ts` 无输出（exit 1；读数判字节形态，故 `closedSetRule` 里的 `(9th seat vacant)` 与注释里的 `the 9th seat` 同一个读数在内）；植入：把 `(9th seat vacant)` 写回 `closedSetRule` → 该读数非零。三种植入各红一次：只加技能目录不加名册行 → `skill-anatomy.test.ts` 的名册臂红；把名册该行的 `family` 改成 `loop` → 形状臂红；把 `presentation-surface.test.ts` 任一 `toBe` 的实参换成字面 `7` → 源形臂红。`git ls-files --error-unmatch packages/kairos/skills/cdd-docs-fix/SKILL.md` 在提交后命中。

#### DependsOn
none

### Task 4: 两处指针与封版 —— band 指向程序、`cdd-dev` 指向同一个程序

#### Objective
让文档修复的程序有两个读者：`docs-fix` band 加一行指针（派发轮读它），`cdd-dev` 的 `NEXT-LOOP` 节点加一行同类指针（编排者代改时读它），并按 band 的封版契约同批推进 `$version`。指针用家族里既有的调用形态（`/kairos:cdd-docs-fix`（pi：`/skill:cdd-docs-fix`）），所以同一个名字同时要登记进引擎的交叉引用键表 —— 一致性臂要求一份 SKILL.md 里每一个 `/namespace:skill` 形态都能在派生集合里解析到。

#### Files
- Modify: `packages/cdd-engine/src/surface/render/templates.ts`
- Modify: `packages/cdd-engine/src/env/process/host.ts`
- Modify: `packages/kairos/skills/cdd-dev/SKILL.md`
- Modify: `packages/kairos/tests/self-review-obligations.test.ts`
- Modify: `packages/cdd-engine/src/surface/render/__tests__/render.test.ts`

#### Consumes
- 规格锚点 —— 节 `## Design decisions`（节名只写一次；下面每条一行，写该节陈述的要求）：
  - D3 的指针段 —— 一行指针指向该程序，band 与 `cdd-dev` 的 `NEXT-LOOP` 各一处
  - D3 的指针段 —— 指针用家族既有的调用形态，因此该名字同时要进引擎的交叉引用键表
- 树符号 —— 每个写 `<path>#<SYMBOL>`：
  - `packages/cdd-engine/src/surface/render/templates.ts#CALIBRATE_POINTER` —— 指针形状照抄它
  - `packages/cdd-engine/src/surface/render/templates.ts#PROMPT_VERSION` —— 当前值推进一档
  - `packages/kairos/skills/cdd-dev/SKILL.md#NEXT-LOOP` —— 第二处指针的落点
  - `packages/cdd-engine/src/env/process/host.ts#REF_KEYS` —— 引擎声明它派发到或在提示里点名的每一个交叉引用键，`REFS` 由它派生两种 harness 写法
- 上游交付 —— 任务 id 加交出什么：
  - 任务 3 —— `packages/kairos/skills/cdd-docs-fix/SKILL.md` 本身，即指针指向的读者面

#### Produces
- `docs-fix` band 的一行：`this round's repair procedure lives in the \`kairos:cdd-docs-fix\` procedure — in its entry and in its steps`（不写步数）
- `host.ts#REF_KEYS` 的 `"kairos:cdd-docs-fix"` 一行（不进 `DISPATCH.fix` —— 文档面按设计答 `kind: "none"`，那个 ref 集由 `channel-closure.guard.test.ts` 按名钉住）
- `cdd-dev` 的 `NEXT-LOOP` 节点一行同类指针，用家族形态 `/kairos:cdd-docs-fix`（pi：`/skill:cdd-docs-fix`）
- `self-review-obligations.test.ts` 的一条段内命中断言：`nodeOf(source, "NEXT-LOOP")` 含 `cdd-docs-fix`
- `$version` 已推进、封版断言已更新

#### Steps
- 在 `templates.ts` 的 `docs-fix` 段加那一行指针，位置在 `**Written shape:**` 之后 —— checkable: `rg -c 'repair procedure lives in' packages/cdd-engine/src/surface/render/templates.ts` 印 `1`
- 推进 `#PROMPT_VERSION` 一档并更新 `render.test.ts` 的封版断言 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/surface/render` exit 0
- 在 `packages/kairos/skills/cdd-dev/SKILL.md` 的 `### \`NEXT-LOOP\`` 节点内加一行指针，指明文档面的修复由本程序承载，用家族里既有的调用形态 `/kairos:cdd-docs-fix`（pi：`/skill:cdd-docs-fix`） —— checkable: `rg -c 'cdd-docs-fix' packages/kairos/skills/cdd-dev/SKILL.md` 印 `1`，且 `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` exit 0（该文件的 heading 集不变）
- 在 `packages/cdd-engine/src/env/process/host.ts#REF_KEYS` 加 `"kairos:cdd-docs-fix"`，不跟进 `DISPATCH.fix` —— checkable: `rg -c 'kairos:cdd-docs-fix' packages/cdd-engine/src/env/process/host.ts` 印 `1`，且 `pnpm -C packages/cdd-engine exec vitest run src/env/process src/env/provision` exit 0
- 在 `packages/kairos/tests/self-review-obligations.test.ts` 第 ④ 条 round-log 臂旁加一条段内命中断言 —— checkable: `pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` exit 0

#### Acceptance
`pnpm -C packages/cdd-engine exec vitest run src/surface/render` exit 0、`pnpm -C packages/cdd-engine exec vitest run src/env/process src/env/provision` exit 0、`pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` exit 0、`pnpm -C packages/kairos exec vitest run tests/skill-surface-consistency.test.ts` exit 0 与 `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` exit 0 同时成立（第四条是一致性臂：一份 SKILL.md 里每一个 `/namespace:skill` 形态都必须在 `REF_KEYS` 派生的集合里解析得到；第五条就是 A4 里 `cdd-dev` 那四分之一 —— 该文件的 heading 集不变，指针是一行而不是一个新节点）。三种植入各红一次：改 band 而那行指针不动 `$version` → 封版臂红；删掉 `cdd-dev` 的那行指针 → 段内命中断言红；把 `cdd-dev` 的指针写成一个新节点 `### Extra` → heading 注册表红。另加一种植入：写下 `/kairos:cdd-docs-fix` 形态的指针而不在 `REF_KEYS` 登记 → 一致性臂红。`rg -c 'in its (four|5|6|7) steps' packages/cdd-engine/src/surface/render/templates.ts` 无输出（指针不携带步数）。

#### DependsOn
3

### Task 5: 计数从散文里退场 —— 名册是唯一的数

#### Objective
把「六个技能」这个计数从它今天住的每一处散文、断言诊断与测试标题里退掉，硬码了值的地方改从名册派生 —— 含 `self-review-obligations.test.ts` 里那份不随名册增长的第二份成员表；逐处怎么改只有一个陈述 —— `#### Steps` 那张按位置分类的表。名册成立之后才做 —— 因为这一波清掉的多数句子要在名册是七元时才有正确的写法。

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
- Modify: `AGENTS.md`
- Modify: `docs/diagrams/src/architecture.en.json`
- Modify: `docs/diagrams/src/architecture.zh-CN.json`
- Modify: `templates/report/issue-body.json`

#### Consumes
- 规格锚点 —— 节 `## Design decisions`（节名只写一次；下面每条一行，写该节陈述的要求）：
  - D3 —— 根 `README.md` 与 `README.zh-CN.md` 的家族句改成指名的成员句
  - D3 —— 插件表行删掉数字
  - D3 —— 目录树行删掉数字
  - D3 —— 引擎散文（`skill-anatomy.ts` 的 `closedSetRule` 与 `helpers.ts` 的 `EXPECTED` 注释）删掉数字
  - D3 —— 测试散文、断言诊断与测试标题删掉数字
  - D3 —— 名册是唯一的数，其余每一处不再各自写数：`AGENTS.md` 布局行、两份架构图 JSON 的插件注记与 `templates/report/issue-body.json` 的 `components` 改成枚举成员
  - D3 —— `self-review-obligations.test.ts` 的硬码成员表改从名册派生，序由 `.sort()` 声明
- 树符号 —— 每个写 `<path>#<SYMBOL>`：
  - `packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY` —— 它的 `skills.registry` 是那份成员派生的唯一来源
  - `packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ROSTER` —— 第七行已由任务 3 落下，本任务读它是七元
  - `packages/kairos/tests/helpers.ts#EXPECTED` —— 已由名册派生
- 上游交付 —— 任务 id 加交出什么：
  - 任务 3 —— 名册第七行与两份 kairos README 的表行（七元成立之后才有正确的写法）
  - 任务 4 —— band 与 `cdd-dev` 的指针字节（零残留读数的扫描面覆盖它写过的文件）

#### Produces
- 四份 README 的计数句按 `#### Steps` 那张表逐处处置（`## Skills` 表首句归任务 3，本任务不再改它）
- `skill-anatomy.ts` 与 `helpers.ts` 的 `six-set` / `six-skill` 散文与诊断词退场
- 七份测试文件的散文、断言诊断与测试标题里的计数退场
- `self-review-obligations.test.ts` 的硬码 `ROSTER` 从 `SKILL_ANATOMY.skills.registry` 派生，序由 `.sort()` 声明
- `AGENTS.md` 布局行、两份架构图 JSON 的插件注记与 `templates/report/issue-body.json` 的 `components` 各多一个成员（`cdd-docs-fix`）
- `pnpm run emit` 之后的架构图 HTML 与两份 issue form
- 一条零残留读数覆盖 README 家族、`skill-anatomy.ts`、`helpers.ts` 与 `packages/kairos/tests/**`

#### Steps
- 按位置分类落地，每一类只有一种写法 —— 下表是本计划对这批句子的唯一处置陈述，`#### Objective` 与 `#### Produces` 只指回它，不各写一遍：

| 位置 | 处置 | 归谁 |
| --- | --- | --- |
| 表首句（`packages/kairos/README.md` 的 `## Skills` · `packages/kairos/README.zh-CN.md` 的 `## 技能`） | 改成指名的成员句 | 任务 3，已落 —— 本任务不再改它 |
| 表行（同一张表） | 行即成员，不写计数 | 任务 3 |
| 家族句（根 `README.md` · `README.zh-CN.md` 的「这是什么」技能 bullet：五个编排器加一个评审程序的枚举） | 改成指名的成员句，第七个成员在其中 | 本任务 |
| 其余每一处技能计数句（插件表行、目录树行、引擎散文、测试散文与诊断词） | 删掉数字 | 本任务 |
| 成员枚举（`AGENTS.md` 布局行 · `docs/diagrams/src/architecture.en.json` 与 `architecture.zh-CN.json` 的插件注记 · `templates/report/issue-body.json` 的 `components`） | 枚举补到成员，不写计数 | 本任务 |

- 四份 README 的每一处计数句按上表处置（`## Skills` 表首句不在此列 —— 那句归任务 3；根 README 的家族句写成 `The \`cdd-*\` skills — five orchestrators that carry a change from design to close, plus \`cdd-docs-review\` and \`cdd-docs-fix\`.` 的成员句，其余删掉数字）—— checkable: `rg -c -i '\b(?:six|6)\b[^\n]{0,24}?(?:skills?|sets?|cdd-\*)|六个?[^\n]{0,12}?技能' README.md README.zh-CN.md packages/kairos/README.md packages/kairos/README.zh-CN.md` 无输出（exit 1）
- `skill-anatomy.ts` 与 `helpers.ts` 的同一形态退场 —— checkable: 同一条读数作用于这两个文件，无输出（exit 1）
- 七份测试文件的散文、诊断词与标题退场 —— checkable: 同一条读数作用于 `packages/kairos/tests/`，无输出（exit 1）
- 把 `packages/kairos/tests/self-review-obligations.test.ts` 的 `const ROSTER = [...]` 换成 `Object.keys(SKILL_ANATOMY.skills.registry).sort()` —— `SkillSurface#carrying` 按 `ROSTER` 的顺序过滤，既有臂把它与一份 `.sort()` 过的 owner 列表比，所以序是这一行的声明要求，不是偶然 —— checkable: `pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` exit 0
- `AGENTS.md` 的布局行、两份架构图 JSON 的插件注记与 `templates/report/issue-body.json` 的 `components` 各补 `cdd-docs-fix` 一个成员，其中带计数句的三面（`AGENTS.md` 布局行 · 两份架构图 JSON 的插件注记）把计数退成枚举 —— 两条读数分工：成员臂判成员在不在位，零残留臂判计数退没退场 —— checkable（成员臂）: `rg -c 'cdd-docs-fix' AGENTS.md docs/diagrams/src/architecture.en.json docs/diagrams/src/architecture.zh-CN.json templates/report/issue-body.json` 四行各印 `1`；checkable（零残留臂）: `rg -c -i '\b(?:six|6)\b[^\n]{0,24}?(?:skills?|sets?|cdd-\*)|六个?[^\n]{0,12}?技能' AGENTS.md docs/diagrams/src/architecture.en.json docs/diagrams/src/architecture.zh-CN.json` 无输出（exit 1；`templates/report/issue-body.json` 只含成员、无计数，只入成员臂）；两种植入各非零一次：向 `AGENTS.md` 的布局行写回 `the six skills`，把 `6 cdd-* skills` 写回任一架构图 JSON
- `pnpm run emit` 重生成架构图 HTML 与两份 issue form —— 这两面是派生面，手改即为 drift —— checkable: `pnpm run emit:check` 印 `OK — emit fresh`
- 全部套件跑通 —— checkable: `pnpm -C packages/kairos exec vitest run` exit 0 与 `pnpm -C packages/cdd-engine exec vitest run` exit 0

#### Acceptance
整面上该读数为零，且三种植入各非零一次：向 `packages/kairos/README.md` 写回 `Six skills share`；向 `helpers.ts` 的 `EXPECTED` 注释写回 `six-set`；向 `skill-anatomy.ts` 的 `closedSetRule` 写回 `CLOSED six-set`。反向对照：该读数在 Task 5 落地前于 `skill-anatomy.ts` 与 `helpers.ts` 上有命中，不是空转。成员枚举三面（`AGENTS.md` 布局行 · 两份架构图 JSON 的插件注记）上的同一零残留读数也为零，反向对照：这三处今天各有一处命中，不是空转；种植入：向 `AGENTS.md` 的布局行写回 `the six skills`、把 `6 cdd-* skills` 写回任一架构图 JSON → 该读数各非零一次。`rg -c 'cdd-docs-fix' AGENTS.md docs/diagrams/src/architecture.en.json docs/diagrams/src/architecture.zh-CN.json templates/report/issue-body.json` 四行各印 `1`（成员臂 —— 判成员在不在位；上一条零残留臂判计数退没退场）；`pnpm run emit` 之后再跑 `pnpm run emit:check` 印 `OK — emit fresh`，植入：手改 `docs/diagrams/` 下的生成 HTML 而不重跑 emit → 该读数非零。`pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` exit 0；植入：把 `.sort()` 从派生里去掉 → 既有臂里按 `.sort()` 过的 owner 列表比的那几条红。`pnpm run validate` exit 0。

#### DependsOn
3, 4

### Task 6: 变更声明 —— 两个包同一次发布

#### Objective
把本相位改动的 shipped 行为登记成一份发布声明：`docs-fix` band 的字节与 `$version` 是引擎的消费面，第七个技能与计数退场是 kairos 插件的消费面。声明描述相位交付了什么（指针、新成员、计数退场），不描述某一波 —— 所以它排在全相位落地之后。它同时接住规格 `## Constraints` 的「技能与它的两处指针同相位落地」：树内同相位落，线上也要同一次发布才成立 —— 一个 `$version` 已推进的引擎配上未升级的 kairos，就是一条指向未安装程序的指令。

#### Files
- Create: `.changeset/review-convergence-engine.md`
- Create: `.changeset/review-convergence-kairos.md`

#### Consumes
- 规格锚点 —— 节 `## Constraints`（节名只写一次；下面每条一行，写该节陈述的要求）：
  - 「技能与它的两处指针同相位落地」—— 引擎的 band 与 kairos 的技能同一次发布，两侧各一份声明
- 树符号 —— 每个写 `<path>#<SYMBOL>`：
  - `scripts/__tests__/changeset-levels.test.ts#rows` —— 机器禁用 `major` 的读取面，所以两条声明都只写 `minor`
  - `packages/cdd-engine/src/surface/render/templates.ts#PROMPT_VERSION` —— 声明里点名的封版值，由任务 4 推进
- 上游交付 —— 任务 id 加交出什么：
  - 任务 4 —— band 的指针字节与 `$version` 的推进（引擎声明写这两件事）
  - 任务 5 —— 计数退场后的消费面字节（kairos 声明写这一半）

#### Produces
- `.changeset/review-convergence-engine.md`：front matter 只声明 `"@oscaner-skills/cdd-engine": minor`，正文写 band 新增的一行指针与 `$version` 的推进
- `.changeset/review-convergence-kairos.md`：front matter 只声明 `"@oscaner-skills/kairos": minor`，正文写 `cdd-docs-fix`、名册第七行与计数退场的消费面变化
- 两份声明的迁移段互相点名对方的包，并写「同一次升级」

#### Steps
- 写 `.changeset/review-convergence-engine.md`，正文写 band 的新一行指针与 `$version` 的推进 —— checkable: `rg -c '@oscaner-skills/cdd-engine": minor' .changeset/review-convergence-engine.md` 印 `1`
- 写 `.changeset/review-convergence-kairos.md`，正文写新技能、名册第七行与计数退场 —— checkable: `rg -c '@oscaner-skills/kairos": minor' .changeset/review-convergence-kairos.md` 印 `1`
- 两份声明的迁移段各点名对方的包并写「同一次升级」—— checkable: `rg -c '@oscaner-skills/cdd-engine' .changeset/review-convergence-kairos.md` 与 `rg -c '@oscaner-skills/kairos' .changeset/review-convergence-engine.md` 各印 `1`
- 跑 release 的文件级读数 —— 成员与级别都由声明文件本身的 front matter 判，不由整份 `changeset status` 判 —— checkable: `rg -c '"@oscaner-skills/cdd-engine": minor' .changeset/review-convergence-engine.md` 印 `1`，`rg -c '"@oscaner-skills/kairos": minor' .changeset/review-convergence-kairos.md` 印 `1`，且 `pnpm exec vitest run scripts/__tests__/changeset-levels.test.ts` exit 0

#### Acceptance
`rg -c '"@oscaner-skills/cdd-engine": minor' .changeset/review-convergence-engine.md` 印 `1`，`rg -c '"@oscaner-skills/kairos": minor' .changeset/review-convergence-kairos.md` 印 `1`；`pnpm exec vitest run scripts/__tests__/changeset-levels.test.ts` exit 0（该读取面机器禁用 `major`）。三种植入各红一次：删掉一份声明 → 该文件的 `: minor` 读数无输出（exit 2）；把任一 front matter 的 `minor` 改成 `major` → 零 `major` 臂红，且该文件的 `: minor` 读数无输出；把一份声明的迁移段指向不存在的包名 → `rg -c '@oscaner-skills/cdd-engine' .changeset/review-convergence-kairos.md` 与 `rg -c '@oscaner-skills/kairos' .changeset/review-convergence-engine.md` 各失配。`pnpm exec changeset status` 只作整次发布的旁证 —— 它今天已由 `.changeset/p56-charter-engine.md` 与 `.changeset/p56-charter-kairos.md` 这一对印着两个包，故它判不到本任务的交付。

#### DependsOn
5

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-09 | 初稿：五任务三波次（T1 · T2 · T3 无依赖 ⇒ W1；T4 依赖 T3 ⇒ W2；T5 依赖 T3 与 T4 ⇒ W3）。D1 与 D4 合成一波（那句规则是四约束的第一次应用，指针说的是它们的家）；计数退场排在指针之后，理由是零残留读数的扫描面包含 T4 写过的字节。 | Claude Opus 5（编排者） |
| v0.2 | 2026-12-09 | 评审轮 1 的六条 finding 全部落地：记录侧读数改成同一行内同时判在场与目标；任务 5 的三处处置收成 `#### Steps` 一张按位置分类的表，`#### Objective` 与 `#### Produces` 只指回它；五条 `#### Consumes` 按规格锚点 / 树符号 / 上游交付分列；任务 4 的 acceptance 补 `skill-anatomy.test.ts` 与 heading 植入；任务 3 的括号改指 `grep-sweep-regression.test.ts` 的 `internalShape` 零命中臂，并新增「第 9 席」的零读数。 | Claude Opus 5（编排者） |
| v0.3 | 2026-12-09 | 评审轮 2 的六条 finding 全落地：任务 3 的成员表派生移到任务 5（同波共写改为收窄写面，序写成 `Object.keys(SKILL_ANATOMY.skills.registry).sort()`）；任务 5 的 `#### Files` 补 `AGENTS.md`、两份架构图 JSON 与 `templates/report/issue-body.json`，acceptance 补 `pnpm run emit` 与 `emit:check`；任务 4 的 `#### Files` 与 acceptance 补 `host.ts#REF_KEYS` 与该名字的一致性臂（不进 `DISPATCH.fix`）；新增任务 6 写两份 `minor` 变更声明；任务 1 的规格锚点补 twin 字节集与两条新臂，任务 5 的锚点改成每成员一行。波次：W1 = {1, 2, 3} · W2 = {4} · W3 = {5} · W4 = {6}。 | Claude Opus 5（编排者） |
| v0.4 | 2026-12-09 | 评审轮 3 的四条 finding 全落地：任务 3 的 README 读数改成每份文件印 `2`（表首成员句与表内那一行各一处，两处各有植入），并把该表的表首句按各文件的真 heading 命名；任务 5 的 `#### Produces` 括注删掉处置词，唯一陈述还给 `#### Steps` 的表；任务 5 的成员枚举三面加同一条零残留读数，与成员臂分工（一个判在场、一个判计数退场）；任务 6 的验收换成 front matter 的文件级读数，`changeset status` 降为整次发布的旁证。 | Claude Opus 5（编排者） |
