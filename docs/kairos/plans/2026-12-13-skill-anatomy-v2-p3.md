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
- **内容表拆行不拆语义**：本相位**拆行**产出的 `I15`–`I26` 行保留原表部件的原文，不重写判断内容。**两处例外**：`cdd-design` 的 `I1` 按 §3 改指 `## Disciplines` 的 `Write boundary` 纪律；`cdd-docs-review` 的 `I4` 按 §4.2 补一句（副本里 I4 没有的那句）。
- **逐字 pin 的句子**：位置可换、字节不改 —— 除非它的指示词所指的对象已经搬走（那时最短改写 + pin 重锚，成对：新句在场 · 旧句零命中）。
- **消费面纯**：两份技能的文本不出现引擎源码路径、不出现引擎内部符号名。
- **版本级**：两个包各一条 `minor` changeset。

### Task 1: 声明面翻转与它的判据

#### Objective
`SKILL_ANATOMY.disciplineStage` 改 `closed`；`disciplineFamilies` 增六行，键是 `### ` 标题原文、值是 family，成对写出：`Position discipline` → `position-discipline` · `Write boundary` → `write-boundary` · `Dispatch round` → `dispatch-round` · `Author-side self-check` → `author-side-self-check` · `Named by type, branched by type` → `named-by-type` · `The document face's calibration` → `calibration`；`titleProblem` 增第四条 label（前导区非空，区间 = front-matter 围栏之后到首个 `## `，排除那一行 `# ` 标题与 `### ` 行），这条 label 读 `disciplineStage`：`seeded` 下不产出、`closed` 下产出（而四条臂照旧不加阶段判断）；同批按规格 §7.3 的池与判据改准把 `seeded` 写成现行值的注释，与 `titleProblem` / `publicSectionProblem` 的 docstring —— 读数以该段的筛后集为准，计划不另列坐标。

#### Files
- Modify: `packages/cdd-engine/src/docs/identity/skill-anatomy.ts`
- Modify: `packages/kairos/tests/skill-anatomy.test.ts`

`git ls-files <each path>` 必须命中；任一未命中即失败。

#### Consumes
- 规格锚：§1.1（两件事：`## Disciplines` 段必在 · 前导段落 BLOCK 并入 `titleProblem`；**臂不加阶段判断**）· §2.1（BLOCK 并入 `titleProblem`、区间与四格夹具 · `### ` 行的 label 归 `headingKindProblem`）· §2.2（`seeded` 下第四条 label 不产出）· §5（六行 family）· §7.3（三个成因的注释池与判据）
- 前序交付：P1 的 `titleProblem` 与三条 label；family 行共十行 —— P1 五行（`ed1ce37e`）+ P2 五行，任一期都不单独交付十行
- 树上的符号：`packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY`

#### Produces
`disciplineStage: "closed"` · 十六行 `disciplineFamilies`（键为标题原文）· `titleProblem` 的第四条 label 与它的区间读数 · §7.3 筛后集里每一处注释与两份 docstring 的正确形态。

#### Steps
- 翻转值并加六行 family（键是 `### ` 标题原文、值是 family：`Position discipline` → `position-discipline` · `Write boundary` → `write-boundary` · `Dispatch round` → `dispatch-round` · `Author-side self-check` → `author-side-self-check` · `Named by type, branched by type` → `named-by-type` · `The document face's calibration` → `calibration`）—— checkable: `node -e 'const m = await import("./packages/cdd-engine/src/docs/identity/skill-anatomy.ts"); console.log(m.SKILL_ANATOMY.disciplineStage, Object.keys(m.SKILL_ANATOMY.disciplineFamilies).length)'` 打印 `closed 16`，且臂 (a) 在七份技能上零 finding（键写成 `named-by-type` 这类 family 值时它报 `carries no row in the discipline family table`）。
- 落第四条 label 与区间（左界 = front-matter 围栏，右界 = 首个 `## `；排除那一行 `# ` 标题与 `### ` 行；围栏内容经 `stripFences` 后为空白，因此不构成非空文本）—— checkable: 与规格 §2.1 同形的四格 —— ① 一行散文插在 front-matter 围栏与 `# ` 标题之间红（区间左界的唯一判别格）· ② 一行散文插在 `# ` 与首个 `## ` 之间红 · ③ 零散文绿 · ④ 前导区一行 `### foo` 只拿 `headingKindProblem` 一条 label、本条不重复报；围栏里一段散文不另立新格 —— 它是邻居 2（围栏里的 `# install the engine` 期望成 `[]`）已覆盖的那一格。
- 按规格 §7.3 的池与判据处置注释面（翻转那一类与新判据那一类，成员是筛出来的读数、不是手列清单）—— checkable: 池 `grep -rn 'seeded' packages/cdd-engine/src/docs/identity/skill-anatomy.ts packages/kairos/tests/*.test.ts`，取于迁移前 `50e3e014^`：10 行（`skill-anatomy.ts` 7 · `skill-anatomy.test.ts` 3），筛后七处（`skill-anatomy.ts` 四处 · `skill-anatomy.test.ts` 三处，含 `#disciplineSection` 的 docstring 与 `seeded` is the shipped stage 那一句）逐处改准；迁移后同一命令读 14 行（6 · 8），两个读数不是两套成员 —— 成员由 §7.3 的判据筛出，读数只是抽样证明池还在工作，既不读作成员集、也不读作穷举；且 `titleProblem` / `publicSectionProblem` 两份 docstring 各读一遍，每一行都不再把旧状态陈述为现行值；读数写进 disposition，成员以 §7.3 的筛后集为准（池跨两份文件，与 §7.3 同一句）。
- 同一个 `test` 里两条 shipped 常量读（坐标取于迁移前 `50e3e014^`：`:1106` 断言「`seeded` 下缺段静默」· `:1123` 对 `"# probe\n"` 期望四个 registry 段，两句都读 `SKILL_ANATOMY`）改成 in-memory `seeded` 变体 —— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 通过；迁移后同一批判据的坐标随常量一起换（`SEEDED_ANATOMY` 声明于 `:1105`，两处读在 `:1124` · `:1141`），判据不变。

#### Acceptance
`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 通过且零 finding；`pnpm exec tsc --noEmit -p packages/cdd-engine` 与 `-p packages/kairos/tests` 各退出 0；上面那条 `node -e` 打印 `closed 16`，且臂 (a) 零 finding（键写成 family 值时报 `carries no row in the discipline family table`）；第四条 label 的夹具与规格 §2.1 同形 —— ① 围栏与 `# ` 之间插散文红 · ② `# ` 与 `## ` 之间插散文红 · ③ 零散文绿 · ④ `### foo` 只拿 `headingKindProblem` 一条 label · ⑤ `{ ...SKILL_ANATOMY, disciplineStage: "seeded" }` 变体下带前导散文的源不产出该 label；围栏内散文一格由邻居 2 覆盖，不另立。

#### DependsOn
none

### Task 2: 两份技能迁移

#### Objective
`cdd-design` 与 `cdd-docs-review` 迁进 `## Disciplines`（段排在 public 序末位，即 `## Failure Modes` 之后）：前导段落归零、介绍段删除（`description` 一字不动）；`cdd-design` 五条子句 → 三条共享 canonical + 两条新纪律（`Position discipline` → `position-discipline` · `Write boundary` → `write-boundary`，两条 `Authority` 取 `procedure:self`）；`cdd-docs-review` 十条 → 三条共享 + 三条新纪律（`Dispatch round` → `dispatch-round` · `Author-side self-check` → `author-side-self-check` · `Named by type, branched by type` → `named-by-type`，`Authority` 一律 `procedure:self`）+ `calibration` 一条，两张内容表拆成 `## Invariants` 行（校准两档 + 尾部义务 → `I7`–`I14`；义务 id → 各自一行，`#` 列取 `I<n>`，id 写进判据正文）；`One reviewer per round` 与 `No second vocabulary` 留 `## Invariants`（I4 · I6），其副本随前导段落删除，副本里 I4 没有的那句并进 I4 正文；`dispatch-round` 与 `author-side-self-check` 的 `Rule` 只写模式本身、指向 I1 / I3、不逐句复述它们；自检义务表的表头句（迁移前住在前导区里）并进 `author-side-self-check` 的 `Rule`；同批把 `cdd-design` 的 `## Invariants` `I1` 行改成指向 `## Disciplines` 里 `Write boundary` 纪律的那一句（迁移前那句「the write boundary is the one stated before the digraph」在迁移后成假话 —— 迁移已落地，该句在 `cdd-design/SKILL.md` 零命中；旧句零命中、新句恰一次，与 Task 3 的 `I1_WRITE_BOUNDARY_POINTER` 同批落地）。

#### Files
- Modify: `packages/kairos/skills/cdd-design/SKILL.md`
- Modify: `packages/kairos/skills/cdd-docs-review/SKILL.md`

`git ls-files <each path>` 必须命中；任一未命中即失败。

#### Consumes
- 规格锚（一行一条要求）：
  - §3 `cdd-design` 的迁移：五条子句 = 三条共享 adopt canonical 字节（`Invocation discipline` · `Dispatch boundary` · `Failure face`）+ 两条新纪律 `Position discipline`（family `position-discipline`）与 `Write boundary`（family `write-boundary`），两条 `Authority: procedure:self`；前导段落归零、介绍段删除、`description` 字节不动；同批改 `## Invariants` 的 `I1` 行 —— 替掉「the write boundary is the one stated before the digraph, and this row adds nothing to it」，改成指向 `Write boundary` 纪律（消费面不留一条指向旧位置的指针）
  - §4.1 三条共享 adopt canonical 字节（与 design 同三条）
  - §4.2 三条升级到纪律：`Dispatch round` → `dispatch-round` · `Author-side self-check` → `author-side-self-check` · `Named by type, branched by type` → `named-by-type`，`Authority` 一律 `procedure:self`；`One reviewer per round` 与 `No second vocabulary` 留 `## Invariants` 的 I4 / I6 原地，前导区那两份粗体副本随 BLOCK 删除，副本里 I4 没有的那句（code review 默认 fan out、只在文档面被覆盖）并进 I4 判据正文、I6 正文不动；两条模式纪律的 `Rule` 只写模式本身、指向 I1 / I3，不逐句复述它们
  - §4.3 校准块：纪律 `The document face's calibration` 的 `Rule` 收框话（最短改写后逐字在场，旧写法 `calibration block — its opening line, its two tiers and its tail` 在 entry 内零命中）· 立场句 · 「one block of bytes for every document type」一句，`Reason` 收判据句（逐字一次，冒号之后指 `I7` / `I8`）与立场句之后那句理由（「一份文档的同一缺陷高一级」的来源）；纪律的四字段另有三格：family `calibration` · `Applies to: judge · defect?`（两个节点，不是全部节点）· `Authority: procedure:self`；两档 → `I7` / `I8`（判据正文的主语自足：`the finding does:` / `the finding does not:`）· 尾部六条 → `I9`–`I14`；两处内部结构指南随形态退役、不搬（它们带的范围事实由并进 `Rule` 的那一句承载）
  - §4.3 自检义务表：十二个 id 各自一行 `## Invariants`（`I15`–`I26`），`#` 列取 `I<n>`、id 写进判据正文；表头句（迁移前在 `cdd-docs-review/SKILL.md` 的前导区里）并进 `author-side-self-check` 的 `Rule`
  - §4.3 的「块作为结构消失，作为内容仍在」：部件原文保留，只按落位改准指示词与判据行的主语
- 前序交付：P1/P2 立的四份技能的纪律块（字节基准）
- 树上的符号：`packages/kairos/skills/cdd-close/SKILL.md` 的三条 canonical

#### Produces
两份技能的 `## Disciplines` 段（design 五条 · docs-review 七条）与它们的 `## Invariants` 行；前导段落为零；`description` 字节不变；`cdd-design` 的 `I1` 行改指 `Write boundary` 纪律（旧句零命中）。

#### Steps
- 删两份的前导段落（含介绍段），`description` 一字不改 —— checkable: 对每份跑 `awk 'BEGIN{n=0} /^---$/{n++; if(n==2){p=1; next}} p&&/^## /{exit} p&&NF'`，只打印那一行 `# ` 标题；`git diff -U0 develop -- packages/kairos/skills/cdd-design/SKILL.md packages/kairos/skills/cdd-docs-review/SKILL.md | rg -c '^[-+].*description:'` 零命中 —— 读数锚在基线提交 `develop` 上、与索引无关，且三个窗口（未暂存 · 已暂存 · 已提交）都读得到（不带 revision 的 `git diff` 比的是工作区与索引，`git add` 之后恒零命中；`develop...HEAD` 在提交之前恒零命中 —— 两种都是不做它判的事也能被满足的读数）。
- 写 design 的五条（三条 adopt canonical 字节、两条新纪律）—— checkable: 在 `cdd-design/SKILL.md` 的 `## Disciplines` 段内数 `^### ` = 5，且三条共享的字段值与 `cdd-close` 逐字节相同（臂 (c) 判），`Position discipline` 与 `Write boundary` 两条的 `Authority` 都是 `procedure:self`（臂 (d) 的成员判据）。
- 写 docs-review 的七条 + 把两张表拆成 `## Invariants` 行 —— checkable: 该段 `^### ` = 7；`## Invariants` 的 `#` 列是 `I1`–`I26` 连续编号（校准两档 `I7` / `I8` · 尾部六条 `I9`–`I14` · 义务十二行 `I15`–`I26`），每行匹配 `^\|\s*[A-Z]+\d+\s*\|`；`rg -n 'its opening line, its two tiers and its tail' packages/kairos/skills/` 零命中（块作为结构已消失）；`calibration` 纪律的四格由声明面派生读出（按 `### ` 切块、取以 `The document face` 开头的那块，按 ` · ` 切 `Applies to`）：`node -e 'const b = require("fs").readFileSync("packages/kairos/skills/cdd-docs-review/SKILL.md","utf8").split("### ").find(s => s.startsWith("The document face")); const a = /^- \*\*Applies to\*\*: (.*)$/m.exec(b)[1].split(" · ").map(s => s.replace(/[^\w?]/g, "")).sort(); console.log(a.length, a.join(" "), /^- \*\*Authority\*\*: (.*)$/m.exec(b)[1])'` 打印 `2 defect? judge procedure:self`（`Applies to` 恰为 `judge` 与 `defect?` 两个值，`Authority` 是 `procedure:self`）；`I4` 行含 fan-out 那一句：`node -e 'const t = require("fs").readFileSync("packages/kairos/skills/cdd-docs-review/SKILL.md","utf8"); console.log(t.split("\n").find(l => /^\|\s*I4\s*\|/.test(l)).includes("fans out by default"))'` 打印 `true`；两份的 `## ` 段序末两行（按段枚举，不数字面次数）：`node -e 'for (const n of ["cdd-design","cdd-docs-review"]) { const h = require("fs").readFileSync("packages/kairos/skills/" + n + "/SKILL.md","utf8").split("\n").filter(l => l.startsWith("## ")); console.log(n, h.slice(-2).join(" | ")) }'` 打印 `## Failure Modes | ## Disciplines` 两行。
- 把 `:20`（`Dispatch round`）与 `:90`（`carry` 的 `Do`）里的「块」的说法改成具名坐标 —— checkable: `rg -n 'the calibration block|its tail' packages/kairos/skills/cdd-docs-review/SKILL.md` 的命中都指向新家（纪律标题或 `I7`–`I14`）。
- 把 `cdd-design` 的 `## Invariants` `I1` 行改指 `Write boundary` 纪律 —— checkable: `rg -n 'the write boundary is the one stated before the digraph' packages/kairos/skills/cdd-design/SKILL.md` 零命中，且该行指向 `## Disciplines` 的 `Write boundary` 纪律的句子恰一次（与 Task 3 的 `I1_WRITE_BOUNDARY_POINTER` 同批：两侧同时改，单改任一侧必红）。

#### Acceptance
`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 通过且零 finding（七份全员在 `closed` 下，臂的域是全部技能）；两份的前导段落为零（Step 1 的读数）；design 五条 · docs-review 七条；`calibration` 纪律的四格在场且 `Applies to` 恰为 `judge` 与 `defect?` 两个值、`Authority` 是 `procedure:self`，`I4` 行含 fan-out 那一句（Step 3 的两条读数）；两份的 `## ` 段序末两行为 `## Failure Modes` · `## Disciplines`（Step 3 的读数）；`description:` 行在 `git diff -U0 develop` 的 hunk 里零命中（Step 1 的读数）；`cdd-design` 的 `I1` 行指向 `Write boundary` 纪律（旧句该文件零命中、新句恰一次，与 Task 3 的零臂成对）；`pnpm -C packages/kairos exec vitest run tests/grep-sweep-regression.test.ts` 通过。

#### DependsOn
none

### Task 3: 六处既有 pin 的重锚

#### Objective
按规格 §7 的三段读法处置既有读面：`skill-surface-consistency.test.ts` 的 ⑳ 四项（三片段 + `POSITION_DISCIPLINE_SENTENCE` · `VERDICT_LINE_FORMAT` · `I1` 指针的成对断言）与 `description` 臂；`self-review-obligations.test.ts` 的 `obligationIdsOf` · `MODE_HEADS`（两个端点）· `CALIBRATION_HEAD` / `CALIBRATION_PARTS` 与同一个 `block` 变量的另两条臂 · `CALIBRATION_POINTER`（四份 `branches/*.md`）；`OBLIGATION_HEAD` 同批删除 —— 新读面按 `## Invariants` 的 `I15`–`I26` 定位，这个粗体头常量此后无人读（`packages/kairos/tests/tsconfig.json` 未开 `noUnusedLocals`，留着不会红，因此不会有人被提醒）。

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
- 同波形态：同波的三块在同一回合落地，重锚目标是**这两份文件在该回合结束时的形态**（`## Disciplines` 与 `## Invariants` 的行）—— Consumes 只写形态，不写任务关系，`DependsOn` 仍是 `none`
- 树上的符号：`packages/kairos/skills/cdd-docs-review/SKILL.md` 的 `## Disciplines` 与 `## Invariants`

#### Produces
六处读面的重锚：三片段 · `POSITION_DISCIPLINE_SENTENCE` · `VERDICT_LINE_FORMAT` 读 `## Disciplines` 的对应纪律正文；`I1` 指针常量换成指向 `Write boundary` 纪律的新句 + 零臂（该行的字节归 Task 2，此处只改读它的常量与零臂）；`obligationIdsOf` 读 `## Invariants` 的 `I15`–`I26` 行内反引号连字符词；`MODE_HEADS` 改 `### ` 标题且 P48 第四条臂两个端点同批写；`CALIBRATION_*` 三个常量读纪律标题与 `I7`–`I14`；四份 branch 文件的指针句改成指向纪律标题。

#### Steps
- ⑳ 的四项改读 `## Disciplines`，`I1` 指针加零臂 —— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-surface-consistency.test.ts` 通过；把旧句临时写回时零臂红。
- `obligationIdsOf` 改读 `## Invariants` 行内 —— checkable: `pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` 通过，且该函数对今天的 `cdd-docs-review` 返回的 id 数 = 拆行后的义务行数。
- `MODE_HEADS` · `CALIBRATION_HEAD` · `CALIBRATION_PARTS` · `block` 的两条臂同批改 —— checkable: 同一条 vitest 命令通过。P48 第四条臂（`the clauses shared by both modes carry no carrier`）的两个端点在同一步写死：起点 = `## Disciplines` 的标题行（`text.indexOf(DISCIPLINE_SECTION)`，**不是文首** —— 迁移后 `## Disciplines` 落在条目末位，从文首切会跨过 `## Flow Digraph` · `## Node Definitions` · `## Invariants` · `## Failure Modes`，而 `carry` 节点的 `Do` 带 `OUTPUT_HANDOFF` 字面，臂会在与共享子句无关的地方变红）；终点 = `MODE_HEADS.dispatch` / `MODE_HEADS.authorSide` 两个 `### ` 标题里较早的那个。
- 四份 `branches/*.md` 的指针句改指纪律标题 —— checkable: `rg -n 'calibration block arrives with the procedure' packages/kairos/skills/cdd-docs-review/branches/` 零命中（旧指针句消失），新句四份各一次。
- 按 §7.3 处理读面上的注释 —— 判据是语义的，成员是筛出来的读数、不是池的命中集，池只是一条候选命令，落实现场按判据重跑并重筛：
  - 迁移那一类：池 `grep -rn 'preamble\|before the digraph\|bolded' packages/kairos/tests/*.test.ts`，取于迁移前 `50e3e014^`：36 行（`skill-surface-consistency.test.ts` 18 · `self-review-obligations.test.ts` 11 · `skill-anatomy.test.ts` 7），筛后属本类 19 行逐行改准（含常量 docstring 与「states its write boundary once before the digraph」那条测试标题），另三类排除理由照 §7.3 抄进交付说明；迁移后同一命令读 14 行（2 · 1 · 11），成员仍由判据筛出。
  - 校准块那一类：判据是「把校准块陈述为一截现存的粗体段，或用它退役前的部件名（`its opening line, its two tiers and its tail`）指称它」；池 `grep -rn 'the block\|opening line\|two tiers\|tail' packages/kairos/tests/*.test.ts`，取于迁移前 `50e3e014^`：40 行（`self-review-obligations.test.ts` 20 · `skill-anatomy.test.ts` 12 · `skill-surface-consistency.test.ts` 3 · `presentation-surface.test.ts` 3 · `cdd-plan-spec.test.ts` 2），迁移后同一命令读 42 行（22 · 12 · 3 · 3 · 2）；成员按判据筛、含池外命中 —— 实例（不是成员集）：`self-review-obligations.test.ts:42-43` 的 ⑩ 头注释与 `:993` 的 P54 第一条臂标题；两处都不含迁移那一类的池词，`## Invariants` 拆行后 `block` 已是「纪律段 + `I7`–`I14`」的拼接，于是两处都把不再存在的形态说成现行的。

#### Acceptance
`pnpm -C packages/kairos exec vitest run` 全绿（15 文件）；`pnpm exec tsc --noEmit -p packages/kairos/tests` 退出 0；六处读面的每一处都有一句说明「今天读什么 → 改后读什么」，缺口为零；§7.3 的两类注释逐行改准 —— 迁移那一类：池取于迁移前 `50e3e014^` 36 行（迁移后同一命令 14 行）、筛后 19 行，不留一处把写边界 / 位置纪律 / 模式头陈述为在 `preamble` 里或 `before the digraph`；校准块那一类：枚举命令 `grep -rn 'the block\|opening line\|two tiers\|tail' packages/kairos/tests/*.test.ts` 取于迁移前 `50e3e014^` 40 行（迁移后 42 行），命中逐行按判据判过（成员是判据筛出的读数、不是池的命中集），读面里不再把校准块陈述为「一段粗体段 + 它的开场行 / 两档 / 尾部」（`:42-43` 与 `:993` 两处实例同批改准），且不新增臂。

#### DependsOn
none

### Task 4: `AGENTS.md` 一句、changeset 与整门

#### Objective
在 `AGENTS.md` 的 `Consumer-surface purity (iron rule)` 段那一句之后加一句（front-matter 围栏之后、首个 `## ` 之前除那一行 `# ` 标题外不得有非空文本；这段区间由**两条判据**判空 —— 除那一行标题外的非 `### ` 非空文本归 `titleProblem`，`### ` 行归 `headingKindProblem`，一行只有一个主人，前导段落因此是一条 finding）；`packages/kairos/README.md` 零改动（今天 106 行、无一句谈骨架或前导段落），本相位在验收里登记这条零命中 —— 不留一句「已改口」的假话；写两个包的 `minor` changeset；跑完整门。

#### Files
- Modify: `AGENTS.md`
- Modify: `.changeset/skill-anatomy-v2-p3.md`

`git ls-files AGENTS.md` 必须命中；`git ls-files .changeset/skill-anatomy-v2-p3.md` 必须命中，且它的 diff 只增两个包的 `minor` 条目（该路径已由 `ae9ec128` 建、`0c523e3b` 补上那两条）—— 一条 `Modify:` 动词不承担「新建 / 已存在」这个状态判断。

#### Consumes
- 规格锚：§6（一处加注、一处零命中登记 —— README 零改动也是本任务的产出）· Constraints 的版本级一条
- 前序交付：Task 1–3
- 树上的符号：`.changeset/README.md`

#### Produces
`AGENTS.md` 的那一句；`.changeset/skill-anatomy-v2-p3.md`（两个包各一条 `minor`）。

#### Steps
- 加那一句 —— checkable: `rg -n 'titleProblem' AGENTS.md` 命中一处，行内含「前导段落」或「区间」语义，且同一条行内 `headingKindProblem` 也命中一次（只写一个主人的句子在只数 `titleProblem` 的读数下同样绿，所以读数点名两个判据名；第 5 轮评审时 `AGENTS.md:124` 那一句正缺 `### ` 那半，读到 0 次即本任务还没做完）；同批读 `wc -l packages/kairos/README.md` = 106 与 `rg -c '骨架|前导段落|preamble' packages/kairos/README.md` 零命中（零命中登记的两个读数）。
- 写 changeset —— checkable: `rg -c '"@oscaner-skills/(cdd-engine|kairos)": minor' .changeset/skill-anatomy-v2-p3.md` 命中 2 行。

#### Acceptance
`pnpm run validate` 退出 0；`pnpm run emit:check` 报 fresh；`.changeset/skill-anatomy-v2-p3.md` 被 `git ls-files` 命中；验收记录里登记 `packages/kairos/README.md` 的零命中（106 行、零命中、零改动）。

#### DependsOn
1, 2, 3

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-14 | 计划起草（四任务两波：`{1,2,3}` → `{4}`）。第一波必须同批，因为 `closed` 让「段必在」和「前导段落必空」对七份同时生效；一波最多三个任务，所以声明面与它的判据合成一个、两份迁移一个、六处 pin 一个，`AGENTS.md` 与 changeset 收到第二波。 | [human] · perch-orchestrator（kairos:cdd-plan） |
| v0.2 | 2026-12-14 | 第 1 轮评审八条全数落地（F1–F8），按裁定改准：F1 第四条 label 的夹具集回到规格 §2.1 的判别格（围栏与 `# ` 之间插散文红是左界的唯一判别格，围栏内散文一格由邻居 2 覆盖、不另立新格）；F2 第四条 label 读 `disciplineStage`（`seeded` 沉默、`closed` 产出）写进 Objective 与验收并补一格 `seeded` 变体夹具，§1.1 锚改成两件事并带上「臂不加阶段判断」；F3 Task 3 的 Consumes 改写成同波形态、不写任务关系（`DependsOn` 仍是 `none`）；F4 `MODE_HEADS` 切片两个端点逐字写进 Step 3 并写明起点为何不是文首；F5 Task 4 补 `packages/kairos/README.md` 零命中登记（Objective · Step 读数 · 验收）；F6 六行 family 按「标题原文 → family」成对写出；F7 注释面删掉坐标清单、以 §7.3 的筛后集为准；F8 Task 2 的话题锚展开成一行一条要求，Task 3 补 `OBLIGATION_HEAD` 的删除。 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.3 | 2026-12-14 | 第 2 轮评审四条全数落地（F1–F4），按裁定改准：F1 `cdd-design` 的 `## Invariants` `I1` 行没有任务承载 —— Task 2 的 Objective · §3 锚 · Produces · 新 Step 与它的 checkable · Acceptance 五处补上「I1 改指 `## Disciplines` 的 `Write boundary` 纪律」，旧句零命中 · 新句恰一次，与本相位 Task 3 的 `I1_WRITE_BOUNDARY_POINTER` 同批（两侧同时改，单改任一侧必红）；F2 注释池只扫一份文件 —— Task 1 Step 3 的池改成 §7.3 的两文件命令（`skill-anatomy.ts` + `skill-anatomy.test.ts`，筛后七处，含两份 test docstring），Task 3 补迁移那一类的 Step 与验收（池 36 行、筛后 19 行）；F3 change-history 行序改升序、最新在末行；F4 「P2 的十条 family 行」改成「P1 五行（`ed1ce37e`）+ P2 五行，任一期都不单独交付十行」。 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.4 | 2026-12-14 | 第 3 轮评审三条全数落地（F1–F3），按裁定改准：F1 `calibration` 纪律的四字段在计划里只落了两格 —— §4.3 的锚补 `family calibration` · `Applies to: judge · defect?`（两个节点，不是全部节点）· `Authority: procedure:self`，Step 3 的 checkable 补两条声明面派生的读数（该纪律的 `Applies to` 恰为 `judge` 与 `defect?` 两个值 · `I4` 行含 fan-out 那一句），验收同批登记；F2 Constraints 的「内容表拆行不拆语义」收窄到本相位拆行产出的 `I15`–`I26` 行，并点名两处例外（`cdd-design` 的 `I1` 按 §3 改指 `Write boundary` 纪律 · `cdd-docs-review` 的 `I4` 按 §4.2 补一句）；F3 Task 2 补两条结构事实的读数 —— 两份的 `## ` 段序末两行为 `## Failure Modes` · `## Disciplines`（Step 3 的段枚举），`description:` 行在 `git diff -U0` 的 hunk 里零命中（Step 1 的读数），两条同时登记进验收。 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.5 | 2026-12-14 | 第 4 轮评审两条全数落地（F1–F2），按裁定改准：F1 注释面的「筛后 19 行」是一类的读数、却被写成了成员集 —— Task 3 的 Step 5 拆成池与判据两半（迁移那一类池 36 行、筛后 19 行照旧；校准块那一类新增一条判据与它的池，池今天 40 行），成员是判据筛出的行、含池外命中，`self-review-obligations.test.ts:42-43` 的 ⑩ 头注释与 `:993` 的 P54 第一条臂标题作为实例（不是成员集）点名；Acceptance 的闭包补上这条语义判据与它的枚举命令，并写明不新增臂。F2 `description` 那条读数锚在工作区与索引上 —— 实现轮 `git add` 之后它恒真 —— 读改锚到基线提交 `develop`（`git diff -U0 develop`，三个窗口都读得到；`develop...HEAD` 在提交前恒零命中），Task 2 的 Step 1 与 Acceptance 同批。 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.6 | 2026-12-14 | 第 5 轮评审三条全数落地（F1–F3），按裁定改准：F1 读数标出来源并补落地后的对照 —— Task 1 Step 3 的 `seeded` 池、Task 3 Step 5 的两类池、Task 3 Acceptance 两处一律写成「取于迁移前 `50e3e014^`：10 / 36 / 40」（各带分文件拆分），各补迁移后的对照读数 14 / 14 / 42，并写明成员由 §7.3 的判据筛出、读数只是抽样，既不读作成员集也不读作穷举；Task 1 Step 4 的两条 shipped 常量读同批标注（坐标取于 `50e3e014^`，迁移后 `SEEDED_ANATOMY` 声明于 `:1105`、两处读在 `:1124` · `:1141`）；Task 2 Objective 与它的 §4.3 锚里三处「今天」改成「迁移前」（`cdd-design` 的旧 I1 句今天已零命中，正是它已被替掉）。F2 Task 4 Objective 的括注与 Step 1 的 checkable 改成规格 §6.2 的两条判据措辞（非 `### ` 的非空文本归 `titleProblem`、`### ` 行归 `headingKindProblem`，一行只有一个主人），并写明只数一个判据名的读数会把缺一半的句子放过；`AGENTS.md:124` 那句缺的第二半按裁定进编排者 batch，不在本计划开新任务。F3 Task 4 Files 的 `- Create:` 改成 `- Modify:`，前置改成该路径必须命中、其 diff 只增两个包的 `minor` 条目。 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
