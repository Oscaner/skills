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

这一相与前两相的分量不同：它**不改机制**，改的是机制的**覆盖面** —— P1 落的那条在场判据在翻转前（`seeded`）对 `## Disciplines` 这个键直接跳过，一条都不产出；翻到 `closed` 之后，`## Disciplines` 从「可为空」变成「必须在」，前导段落从「可写散文」变成「必须为空」，七份技能逐份被抓。四条臂的读法不变（§1.1）。

### 1. `closed` 翻转与它的后果

#### 1.1 一个开关，两件事

`SKILL_ANATOMY.disciplineStage` 从 `seeded` 改为 `closed`。按 P1 立下的阶段契约（P1 spec §1.2），同时生效的只有两件：

1. **段必在** —— `publicSectionProblem` 对 **七份** 技能逐份产出 `## Disciplines` 的缺失判断。`seeded` 下它对 `disciplines` 这个键直接 `continue`，对**任何**技能都不产出该条 —— 包括没带段的技能，所以翻转不是「只让未迁移的两份从绿变红」，而是一条翻转前一条都不产出、翻转后逐份产出的判断。
2. **前导段落 BLOCK** —— `titleProblem` 的新 label（§2），同样随翻转开始产出。

臂不参与这两件事：四条臂读 `#disciplineSection`，为 null 时返回空，缺失的段由在场判据报，臂不重复报。**不给臂加阶段判断** —— 加了同一个缺段会被报两次。一份技能因此不能靠「不写这一段」避开判定。

#### 1.2 四件事同批

两个判据（段必须在 · 前导段落必须空）与臂 (c) 的字节等式一起生效，所以**四件事必须落在同一个任务里**：`disciplineStage` 的翻转 · `titleProblem` 的 BLOCK label · 两份技能的迁移 · 六处 pin 的改写。任何一处落在别的提交里，中间态就是红的。

「七份同时满足」是这条约束的**结果**，不是写面：`cdd-close` · `cdd-dev` · `cdd-docs-fix` · `cdd-plan` · `cdd-spec-writer` 五份的纪律块字节与 family 集今天已经满足目标态，本相位**不动它们的段序**（字节因此不变，§3）；本任务的 `Files` 只写上面四件事碰到的文件。

### 2. 前导段落 BLOCK

#### 2.1 判据挂在 `titleProblem`

`static titleProblem(src, anatomy)` 在翻转前判 `# ` 行的条数与内容。BLOCK 是**同一段区间的第二条判据**，区间与 charter `### Goal` ①、P1 spec §1.3 是同一句：**front-matter 围栏之后、首个 `## ` 之前**，除那一行 `# ` 标题外出现任何非空文本即红。左界是围栏，不是 `# ` 行 —— 判据读的窗口是 `window = body.slice(0, firstH2)`（`skill-anatomy.test.ts:753-754`），所以写在 `# ` 标题**之前**、围栏之后的散文同样落在窗里；把区间写成「`# ` 行之后」会放过整整一格。`### ` 行也在红之列，只是它们的 label 由 `headingKindProblem` 出（`unregistered ### heading(s)`，`skill-anatomy.test.ts:1607`）—— 本判据不重复报那一条，一行只有一个主人。一个判据管一个区间，不新开一条臂。

三条既有 label 不变（缺行 · 多于一行 · 空标题），新增第四条：前导区非空。夹具三格：散文插在 front-matter 围栏与 `# ` 标题之间 → 红；散文插在 `# ` 与 `## ` 之间 → 红；零散文 → 绿。区间里的 `### foo` 只拿 `headingKindProblem` 一条 label，本判据不重复报。

**围栏里的散文不构成「非空文本」。** 判据读的窗口是 `structureBody` 抹白之后的那一段 —— 它先丢掉 front-matter 块，再经 `structureBody`（`:141-142`）调用的 `stripFences`（`:94-97`）把每个围栏的内容整段换成空白行，而 `stripFences` 的注释写的正是「so fenced content cannot masquerade as headings」。所以围栏里的一段散文判**绿**，理由不是宽容：围栏里住的是**样本** —— `## Failure Modes` 里那张示例表、`skills/` 下的路径样本 —— 不是这份技能自己的散文。这一格已被树上一条邻居夹具钉住：`skill-anatomy.test.ts:1174-1180` 的邻居 2 把围栏里的 `# install the engine` 期望成 `[]`（围栏内容不计），与本判据同一条读法，所以判据若改读未抹白的窗口，邻居 2 立刻变红 —— 两条读法不能并存，而夹具不必为这一格再新增一格，邻居 2 就是它的那一格。charter Goal ① 的「其余非空文本出现即 BLOCK」按同一句读：区间是同一段区间、基线是同一段抹白后的文本，本条判据不比它宽，也不比它窄。

#### 2.2 与 `closed` 的关系

`seeded` 下这条判据不产出（P1 就是这么定的）；它随 §1.1 的翻转一起生效，因此**没有「翻开关之后才第一次运行」的判据** —— P1 已把 `closed` 那一半做成夹具可达。

### 3. `cdd-design` 迁移

五条子句：三条共享（`Invocation discipline` · `Dispatch boundary` · `Failure face`，adopt canonical 字节），两条新 family（`Position discipline` → `position-discipline` · `Write boundary` → `write-boundary`）。前导段落归零：那一段介绍**删除**，front-matter `description` 保持今天的字节 —— 一个字不加、一个字不减（与 §4.3 对 `cdd-docs-review` 介绍段同一格）。删得掉是因为介绍段说的事在别处各有其家：`explore-context` 报告的三个事实在它的 `Exit`，`mode?` 的归属判断与两个出口在它的 `Do` / `Exit`，`callable standalone` 在 `description` 末尾（首句是 `Independent brainstorm orchestrator -- Node-anchored flow with digraph as single control-flow source of truth.`，`Callable standalone; invoke as …` 是第三句）。若某条事实只在介绍段里存在，补进承载它的那一处 —— `## Invariants` 的一行或那条纪律的 `Rule` —— 不补进 front-matter：`description` 是给宿主读的一行，不是第二份程序。

**`## Disciplines` 的落位：两份新迁移的技能把它排在 public 序的末位**（`## Failure Modes` 之后，与 `sectionRegistry.public` 同序）。**五份已迁技能不动** —— 没有任何判据读文档里的段序（测试只判成员与按段切片），为一处不被判的顺序改动五份文件是白动。这一句只对本次新写的那两份生效：它给读者一个可预期的地方，不是一个 gate。

同批改 `## Invariants` 的 I1：该行迁移前写「the write boundary is the one stated before the digraph, and this row adds nothing to it」；write boundary 迁进 `## Disciplines`（该段现在排在最末）之后，这句成假话。I1 改成指向 `## Disciplines` 里的 `Write boundary` 纪律，与断言句同批落地 —— 消费面不留一条指向旧位置的指针（`skill-surface-consistency` 的 ⑳ 同批改读新位置，见 §7）。

### 4. `cdd-docs-review` 迁移

十条子句分三处落：

#### 4.1 三条共享

`Invocation discipline` · `Dispatch boundary` · `Failure face` —— adopt canonical 字节。

#### 4.2 三条纪律，两条留原地

升成纪律的是三条：`Dispatch round` → `dispatch-round` · `Author-side self-check` → `author-side-self-check` · `Named by type, branched by type` → `named-by-type`。三个 family，`Authority` 一律 `procedure:self`。

`One reviewer per round` 与 `No second vocabulary` **不升成纪律**：它们的绑定面是整个流程 —— 没有哪个节点单独执行它们，而 `## Invariants` 正是「一行一条判据」的家。

判据是**绑定面**，不是「一条规则一个家」：一条规则绑 ≥2 个节点 → 纪律；只绑一个节点、或根本是查表内容 → 进该节点的 `Do` 或 `## Invariants`。判据行与纪律不是两个家 —— 行说谁来判，纪律说在哪个模式里怎么执行；同一条规则在两处各成一句操作规则才是。`dispatch-round` 与 `author-side-self-check` 是**模式**（整个流程怎么读这份技能），所以它们进纪律；但它们的 `Rule` 只写模式本身，指向 I1 / I3 已有的两行，不逐句复述 —— 复述一遍 I1 的「a call site takes each from its one home」与 I3 的「the status is derived by the engine」，就正好落进这条判据否掉的那一格。

前导区里那两份粗体副本（迁移前住在 `# ` 标题与 `## Flow Digraph` 之间）随 BLOCK 一起**删除**，规则本体留在 I4 / I6。副本里有一句 I4 没有的话 ——「the generic two-axis code review fans out by default, and that default is overridden here, on the document face only」—— 并进 I4 的判据正文，不丢；I6 的判据正文不动。

docs-review 的 `## Disciplines` 因此是**三条共享 + 三条新纪律 + 一条 `calibration` = 七条**（`calibration` 由 §4.3 落位）。

#### 4.3 校准块与自检义务表拆成纪律与 `## Invariants` 行

**块作为结构消失，作为内容仍在。** 退役的是「一个粗体段 + 两处内部结构指南」这个形态；每个判断部件都有新家 —— 纪律 `The document face's calibration` 的 `Rule` / `Reason`，或 `## Invariants` 的 `I7`–`I14`。所以「块」这个词继续指着东西（这一处内容集），它只是不再是一个粗体段。部件原文保留，只有两类字节按落位改准：**指示词**（`below` · `its opening line, its two tiers and its tail` 这类方位词与部分名）换成具名对象，**判据行的主语**写成自足短语；判断内容不重写。

| 部件 | 去处 |
| --- | --- |
| 开场框话（`this procedure carries the document face's calibration block` · `the one home for how a document finding is graded` · `the prompt's criteria line points here`） | 纪律 `The document face's calibration` 的 `Rule`，**最短改写**：`this procedure carries the document face's calibration block` 逐字保留（P54 的 `names the block in the entry and in every type file` 读这一句，读面改为 `## Disciplines` 段）；指示词 `its opening line, its two tiers and its tail` 换成 `the stance it states, the two tiers in ## Invariants and the tail's obligations there`；其余字节不动。pin 成对重锚：新句在纪律 `Rule` 内逐字在场，旧写法 `calibration block — its opening line, its two tiers and its tail` 在 entry 内零命中 |
| 同一部件名的其余两处现行文本（`Dispatch round` 段 `:20`，本相位升成 `dispatch-round` 纪律的 `Rule`；`carry` 节点的 `Do` `:90`） | 两处**同批**换成具名坐标，例如 `the severity this procedure's calibration block assigns — the two tiers in ## Invariants (I7 blocker · I8 warn) and the tail's obligations there (I9–I14)`：`calibration block` 这个名字本体保留（P53 的 `CALIBRATION_TOKEN` 读它），方位词与部分名 `its opening line, its two tiers and its tail` 在这两处不再出现。四处同批处置：`:11` 的框话按上一行改写 · `:24` 的副本随 §4.2 删除 · 这两处改写 —— 全份 `grep -rn 'its opening line, its two tiers and its tail'` 因此零命中 |
| 开场立场句（`calibrate findings by real severity, not everything is a blocker`） | 同一条纪律的 `Rule`；family `calibration`，`Applies to: judge · defect?`（两个节点，不是全部节点），`Authority: procedure:self` |
| 判据句（`The criterion is therefore whether the finding changes what the person acting on this document has to do:`） | 同一条纪律的 `Reason` 的**首句**，逐字保留（含收束的冒号 —— P54 的 `countOf(entry, CALIBRATION_CRITERION) === 1` 只认这一次），冒号之后紧跟**一句具名指针**：`the two tiers in ## Invariants — I7 (blocker) and I8 (warn) — answer it`。判据句与两档的「相邻」由此解除：它不再靠「紧跟一个列表」表达关系，而是指名两行的行号 |
| 立场句之后那句理由（自 `On a document that stance is a different test` 起到 `one class of defect sits a tier higher than the same defect in code` 止） | 同一条纪律的 `Reason` 正文，逐字保留 —— 它是「一份文档的 finding 比代码的同一缺陷高一级」的来源，随副本消失就再没有家 |
| `blocker` 档的判据 | `## Invariants` 的 `I7` 一行，判据正文的主语写成自足短语 —— `the finding does: …` —— 不复制判据句（判据句在纪律 `Reason` 里只出现一次） |
| `warn` 档的判据 | `## Invariants` 的 `I8` 一行，同上，主语 `the finding does not: …` |
| 尾部六条义务（同类同等级不变 · 跨级写明理由 · 沉默不是许可 · 判前列出被放下的行为 · 每条轴分开报 · 先承认做对的部分） | 每条一行 `## Invariants`（`I9`–`I14`），按块原文逐条抄 |
| docs-review 的介绍段（`# ` 标题与首个 `## ` 之间那段散文） | **删除，不并进 `description`**：前导区因此为零，而 front-matter `description` 保持今天的字节 —— 一个字不加、一个字不减。删得掉是逐句核过的：介绍段说的是 `one pass from the target to its terminal`（在 `description` 的 `One-pass procedure, no self-loop`）· 三面（在 `description` 括注的 `Judges three faces (…)`）· `it never re-judges what the engine already decides`（在 I2 与 `description` 的第三面）· `the branch file this type's name selects carries the criteria this type is judged by`（在 `read-target` 的 `Do`）· `this procedure supplies the judgement those criteria ask for`（在 `judge` 的 `Do`）· `the calibration block below as the scale a document finding is graded against`（在 I6 与这条纪律的 `Rule`），六件各有其家。**长度因此不产生读数，也不产生让路顺序**：没有合并，就没有越限的账要还，也没有「哪一半优先」的读法 —— 上一版的「整段保留」与「让路顺序」两条互斥规则随之一起作废；尾句方位词 `the calibration block below` 的那次改写同样作废，因为那一句被删了，不是被搬了。charter Goal ① 的「程序介绍归 front-matter `description`」不因此被重开：它说的是介绍材料的去处，而这里没有材料需要去处 |
| 块的两处内部结构指南（`Its opening line is the stance this face reads for itself:` · `Its tail is the duty the whole face keeps, unchanged across the types:`） | **随形态退役，不搬**：这两句说的是这个粗体段由哪几个部分构成（`Its opening line` · `Its tail` 是两个方位词），拆行之后每个部件都有自己的家（纪律的 `Rule` / `Reason` · `I7`–`I14`），留着只指向一个不再存在的形态；它们带的范围事实（每种文档类型读到同一份义务）由并进 `Rule` 的「one block of bytes for every document type」承载，不丢 |

块尾那句「one block of bytes for every document type」（类型分支只拥有自己的问句、不带这块的一份副本；code face 的 rubric 是引擎的另一张表、永不导入）并进该纪律的 `Rule`：粗体段这个形态消失，而它说的事（**一份定义、分支不带副本**）仍然成立 —— 「one home」以 **entry** 为单位读（本 entry 的纪律 `Rule` 与 `I7`–`I14`），不是每个分支各带一份副本。

**自检义务表**（十二个 id → 问句）每个 id 一行，问句进判据正文；**表头句有家** —— 迁移前住在 `cdd-docs-review/SKILL.md:26` 的 `**The self-check obligations** — the obligation ids, the checklist an author-side run holds itself to. The question beside an id is what the id asks in this procedure's own words:` 并进纪律 `author-side-self-check` 的 `Rule`（`The question beside an id is what the id asks in this procedure's own words` 说的正是自检模式的读法），`## Invariants` 的行只承载 id 与问句本身。它迁移前落在本相位新判据的 BLOCK 区间里（围栏之后、`## Flow Digraph` 之前），不搬就由 `titleProblem` 的第四条 label 判红。`OBLIGATION_HEAD`（`self-review-obligations.test.ts:136`）**随读面迁移删除**：新读面按 `## Invariants` 的 `I15`–`I26` 定位，这个粗体头常量此后无人读。

**形不成纪律的是表，不是「`Applies to` 会空转」。** `## Disciplines` 的四字段收的是规则 —— 一句 `Rule`、一句 `Reason`、一个 `Applies to` 集、一处 `Authority`；一张 id → 问句的查表物不是规则，压成四字段会丢掉它作为查表物的用处（评审者要按 id 查问句）。`## Invariants` 的原生形态正是「一行一条判据」，所以两张内容表与校准块的两档、尾部都进那里。这条理由也把 §4.2 与 §4.3 分开：三条新纪律是授权 / 禁止句，不是查表物；`Named by type` 的 `Applies to` 本来就接近全部节点，可见「`Applies to` 只能写所有节点」分不开两个方向。

**`#` 列的值域是 `[A-Z]+\d+`。** 声明面（`skill-anatomy.ts#invariants` 的 `rowPattern`）把该列钉成 `^\|\s*[A-Z]+\d+\s*\|`，所以每行分配一个 `I<n>`：I1 · I2 · I3 · I5 · I6 不动，**I4 的判据正文补一句**（§4.2 那句 fan-out —— 它不补就再没有家，而补了就与「其余五行逐行不动」相斥，所以例外在这里写明），新行从 **I7** 起连续编号 —— 校准块八行（两档 + 尾部六条）在前、义务表十二行在后，到 **I26** 为止。义务 id（连字符小写那种）写在该行判据的**正文**里，例如「…（`evidence-before-assertion` 这条义务）」。值是判据的语义，不能拿一列装两种东西。

### 5. `disciplineFamilies` 从 10 行到 16 行

新增六行：`cdd-design` 两条（`position-discipline` · `write-boundary`）+ `cdd-docs-review` 四条（`dispatch-round` · `author-side-self-check` · `named-by-type` · `calibration`）。docs-review 的七条纪律**都有** family 行 —— 三条共享的行已在，上面列的四条是**新**行；`One reviewer per round` 与 `No second vocabulary` 留在 `## Invariants`（§4.2），它们**不是纪律**，因此不进那七条、也不新增 family。

### 6. `AGENTS.md` 与 README 的改口 —— 一处加注，一处零命中登记

#### 6.1 树上的事实

- `packages/kairos/README.md`（106 行）**没有一句**谈骨架或前导段落 —— 本项在它身上零命中。
- `AGENTS.md` 只有一句相关（`Consumer-surface purity (iron rule)` 那段）：它说「`skill-anatomy.ts` 的段标题注册表由 `skill-anatomy.test.ts` 严格强制，注册表外的标题必红」。这句在收尾之后**仍然成立** —— 注册表多了一个段、且多了一条区间判据，但它的判据没变。

#### 6.2 处置

不改那一句的宾语（注册表判的仍是标题，区间判据是另一条），而是在同一句之后**加一句**（区间措辞与 §2.1 同一句，不换说法）：front-matter 围栏之后、首个 `## ` 之前除那一行 `# ` 标题外不得有非空文本 —— 这段区间由**两条判据**判空：除那一行标题外的非 `### ` 非空文本由 `titleProblem` 判空，`### ` 行有它自己的判据（名字与 label 见 §2.1），一行只有一个主人，前导段落因此是一条 finding。README 零改动，本相位在验收里登记这条零命中（不留一句「已改口」的假话）。

父 charter 的 P3 行同向：`docs/kairos/charters/2026-12-13-skill-anatomy-v2-charter.md` 的 P3 行现写「`AGENTS.md` 加一句（区间由标题判据判空）；`packages/kairos/README.md` **零命中** —— 它没有一句谈骨架或前导段落，本相位不改它」，charter 的 `## Change history` v1.2 行记下这次回填。本节指回那一行，两处不再各说一半。

### 7. 六处既有 pin 的处置

目标形态打破六处读面 —— ⑳ 的三项与它的 I1 指针各占一行。**先给三段读法，再给读数。** 每段一条规则，成员由语义筛出，候选池是一条命令；池的命中数是读数，不是成员集 —— 命令与它的读数同段成对给出（§7.3 的读数段），手列清单在这个位置已经漏过两次（翻转那一类漏了迁移搬走的文本，迁移那一类漏了同一份文件里另外几行），所以下面的表读作读数，不读作穷举，落实现场按该段的规则重跑池。

**7.1 读前导区的断言 —— 重锚，或随被删的句子一起删。** 一条断言若读的是前导区（对 `# ` 与 `## Flow Digraph` 之间那块做 `indexOf` / `slice` / 逐字常量比对），去处只有两种：重锚到新位置，或随被删的句子一起删；不新增臂。读数（取于迁移前 `50e3e014^`）：`skill-surface-consistency.test.ts` 的 `preamble` 切片一处（`:459`）与三条臂（`:463` · `:468` · `:472`），`self-review-obligations.test.ts` 的 `obligationIdsOf`（`:337` 读 `OBLIGATION_HEAD`）与两个粗体头常量（`MODE_HEADS` · `CALIBRATION_HEAD`）—— 逐条去处见下表。

**7.2 逐字 pin 的句子 —— 位置可换、字节不改。** 凡被逐字读的句子，位置可以换、字节不能改 —— 除非它的指示词（`below` · `its tail` · `the block`）所指的对象已经搬走；那时按最短改写 + pin 重锚，成对落地：新句在场 · 旧句零命中。

**7.3 随翻转 / 迁移 / 新判据成假的注释 —— 逐处改准，不新增臂。** 判据是语义的，只有一句：**把旧状态当作现行事实陈述**的那几行逐处改准 —— 不是「提到旧状态」，而是断言它在今天仍然成立。三个成因（实例，不是判据）：① 翻转后把 `seeded` 写成现行、把 `closed` 写成「只能靠 in-memory 变体到达」、或以「存在未迁移技能」为前提；② 迁移后把写边界 / 位置纪律 / 模式头写成在 `preamble` 里、`before the digraph`、或仍写成粗体段；③ **本相位新增的判据让既有 docstring 描述的形态变窄** —— `titleProblem` 的 docstring 今天只描述三条 label（`skill-anatomy.test.ts:742` 的 `ONE predicate` 与 `:749-750` 的 `The three labels are mutually exclusive`），而 §2.1 落地后是四条 label、且同一区间上多了一条判据，两处同时说错。改法：位置类改成段名（`## Disciplines` 段的 `Write boundary` / `Position discipline` 纪律），粗体段类改成 `### ` 标题，判据数 / label 数类改成落地后的数（三条改成四条，句首的 `ONE predicate` 改成两条判据）。每一类的候选池与它的读数在同一段里成对给出 —— 命令在前、读数紧随其后，两条里动一条另一条同批动 —— 见本节末的读数段。③ 的候选池不是 `seeded`，而是 `titleProblem` 与 `publicSectionProblem` 两份 docstring —— 池与判据同批写明，不为③另开第三类池；候选池命令与读数同样成对，见本节末的读数段。

| pin | 迁移前读什么（`50e3e014^`） | 改后读什么 |
| --- | --- | --- |
| `skill-anatomy.test.ts` 的在场判据用例（同一个 `test` 里**两条** shipped 常量读：`:1106` 断言「`seeded` 下缺段静默」、`:1123` 对 `"# probe\n"` 期望四个 registry 段） | `SKILL_ANATOMY` —— 翻转后已是 `closed`，两条断言都必红（`:1123` 会多出 `missing public section ## Disciplines` 一条） | **两条都**改用内存里的 `seeded` 变体，断言语义不变 |
| `self-review-obligations.test.ts#obligationIdsOf` | 前导段落里「连字符 id + 反引号 + — + 问句」的项目行 | 改从 `## Invariants` 读：只读 §4.3 那十二行（I15…I26），取每行第二列里被反引号包住的连字符词 —— I2 行内的 `cross-doc-chain` 不属于那十二行，因此不被读进义务定义集；`OBLIGATION_HEAD` 此后无人读，同批删除 |
| 同文件 `MODE_HEADS`（两个粗体头） | 段区间到下一个粗体段 | 改用两条纪律的 `### ` 标题，段区间到下一个 `### `；P48 五条臂，其中第四条 `the clauses shared by both modes carry no carrier` 的切片**两个端点同批写**：起点是该模式头的**父段起点**（`## Disciplines` 的标题行，`text.indexOf(DISCIPLINE_SECTION)`），终点是两个 `### ` 标题里较早的那个。起点不是文首 —— 臂名里的对象是「两个模式共用的那几条子句」，不是整份条目；迁移后 `## Disciplines` 落在这个条目的末位，从文首切到较早的那个 `### ` 会跨过 `## Flow Digraph` · `## Node Definitions` · `## Invariants` · `## Failure Modes`，那时臂 4 判的就不再是它名字说的那块，而 `carry` 节点的 `Do` 只要把「the round's findings carrier」写成带路径字面的一句，它就会在与「共享子句」无关的地方变红 |
| 同文件 `CALIBRATION_HEAD` / `CALIBRATION_PARTS`（P54） | 块头恰一次，部件落在同一粗体段 | 常量改读纪律标题 `### The document face's calibration` 恰一次（`CALIBRATION_HEAD` 的值从 `**The document face's calibration block**` 换成该标题），部件逐条读纪律段与 `## Invariants` 的 `I7`–`I14`（**具名行号，不读段落相邻** —— 纪律段排在最末，`## Invariants` 在它之前）；框话按 §4.3 最短改写后**新句逐字在场**，旧写法 `calibration block — its opening line, its two tiers and its tail` 在 entry 内**零命中** |
| 同一 pin 的第二个消费者：同文件 `:991` 的 `block` 变量（`fills the block's two slots` 臂 `:1006` · `is a different set from the engine's rubric` 臂 `:1013`–`:1027`） | 两条臂都读 `block = boldSegmentOf(entry, CALIBRATION_HEAD)`：`two slots` 臂要求 `block` 含 `this document` 与 `a reasonable reader`，`different set` 臂在同一 `block` 上断言不含 `SEVERITY_RUBRIC`。`CALIBRATION_HEAD` 换成 `### The document face's calibration` 之后只切到纪律段，而 `a reasonable reader` 是尾部那句的一部分（随尾部六条进 `I9`–`I14`，纪律段的四个字段里没有），`two slots` 臂必红 | `block` 改成**两段文本的拼接** —— 纪律段 + `## Invariants` 的 `I7`–`I14` 八行；三条臂（`CALIBRATION_PARTS` · `fills the block's two slots` · `is a different set`）读同一拼接，`a reasonable reader` 因此仍在其中；`countOf(entry, CALIBRATION_HEAD) === 1` 仍在标题处读一次 |
| `skill-surface-consistency.test.ts` ⑳ 的 `WRITE_BOUNDARY_FRAGMENTS`（三片段） | 落在 `## Flow Digraph` 之前的前导区（`preamble`） | 改读 `## Disciplines` 段的 `Write boundary` 纪律正文 |
| ⑳ 的 `POSITION_DISCIPLINE_SENTENCE` | 同一个 `preamble` | 改读 `## Disciplines` 段的 `Position discipline` 纪律正文 |
| ⑳ 的 `VERDICT_LINE_FORMAT` | 同一个 `preamble` | 同上：`## Disciplines` 段的 `Position discipline` 纪律正文 |
| ⑳ 的 `I1_WRITE_BOUNDARY_POINTER` | I1 行内的「the write boundary is the one stated before the digraph」 | 换成指向 `## Disciplines` 里 `Write boundary` 纪律的那句（§3），与纪律同批落地；同一处补一条**零臂** `not.toContain("the write boundary is the one stated before the digraph")` —— 只判新句在场等于允许两句并存，而并存的那句正是被这次移动变假的 |
| ⑳ 的 `description` 臂（`:593-600`） | 读 `cdd-design` 的 front-matter `description`：要 `includes("hands the request to the parameterized spec-writer")`，且不得含 `dispatches` | 两段介绍段都删除、`description` 一字不动（§3 · §4.3），所以这条臂读的仍是它今天读的那个字段的**第二**句 —— 短语在场，`dispatches` 零命中（全份只有 `Write boundary` 那一句用到该词，而它搬进 `## Disciplines` 后仍不在 `description` 里）；臂不新增，也不改字节 |
| `self-review-obligations.test.ts` 的 `CALIBRATION_POINTER`（逐字句 **4 处**，四份 `branches/*.md` 各一次：`charter.md:7` · `phase-spec.md:3` · `plan.md:3` · `single-spec.md:3`） | 「outside the type criteria this file owns, the calibration block arrives with the procedure's entry」；`charter.md:107` 另有一句不同写法的指针（`it arrives with the procedure's entry`），常量读不到它，本相不改 | 四份同句改指向纪律标题 `The document face's calibration`；常量一处声明（`:919`）、**一个 filter 在四份文件上各比较一次**（`:1059`），同批改，不各写一份 |

表里 `CALIBRATION_HEAD` / `CALIBRATION_PARTS` 那一行之后紧跟 `block` 变量那一行：同一个变量上还有两条臂在它上面断言，拼接一变两条臂都必红，所以读面同批改。

**7.3 的读数（取于迁移前 `50e3e014^`）。** 每一类的池与数成对给出：命令在前，读数紧随其后，两条里动一条另一条同批动。

翻转那一类，池 `grep -rn 'seeded' packages/cdd-engine/src/docs/identity/skill-anatomy.ts packages/kairos/tests/*.test.ts` → **10 行**，取于 `50e3e014^`（`skill-anatomy.ts` 7 · `skill-anatomy.test.ts` 3），筛后属本类的是 **七处**（`skill-anatomy.ts` 四处：`:202` · `:232` · `:235` · `:288`；`skill-anatomy.test.ts` 三处：`:725` · `:915` · `:1103`）；不在其中的三行是同一份 `skill-anatomy.ts` 里另外三行 —— `:154` 是 `disciplineStage` 两态的契约注释（翻转后仍真：契约仍有两个状态），`:160` 是那个联合类型本身，`:236` 是被翻转的取值本体。上一版写的八处把 `self-review-obligations.test.ts:506-507` 的 `Empty when the skill carries no such section, which is the state of an un-migrated skill` 算了进来 —— 那一句描述的是 `disciplineSectionOf` 在缺段时的**行为**（返回空），并没有把旧状态当作现行事实陈述，判据不选它；`skill-anatomy.test.ts` 的成员随本表第一行那条断言的改写同批落地。

迁移那一类，池 `grep -rn 'preamble\|before the digraph\|bolded' packages/kairos/tests/*.test.ts` → **36 行**，取于 `50e3e014^`（`skill-surface-consistency.test.ts` 18 · `self-review-obligations.test.ts` 11 · `skill-anatomy.test.ts` 7），筛后属本类的是前者的 `:37` · `:358-360` · `:374` · `:378` · `:395-396` · `:434`（测试标题 `states its write boundary once before the digraph`）· `:437`，与后者的 `:25-28` · `:138-140` · `:146-147` · `:730` · `:762-766` · `:914` · `:977-978`（共 19 行）；第三份那七行不属本类 —— `:889` 与 `:1282` 说区间的**位置**（围栏之后、首个 `## ` 之前，迁移前后不变），`:1338` 与 `:1353` 是夹具选项名 `preamble`（`probeSkill` 的入参，不是对文档的说法），`:1607`–`:1609` 是同一区间上另一条判据（`headingKindProblem`）的名字。不在其中的两类：上表已管的行不再进本段 —— 7.1 / 7.2 的读面行（`:459` 的 `preamble` 切片与 `:463` · `:468` · `:472` 三条臂的消息行，处置见 7.1，一行只在一段里登记），以及搬走之后仍然为真的句子 —— `skill-surface-consistency.test.ts:400` 的「retired from the preamble's `Round rhythm` cluster」说过去发生的事，`self-review-obligations.test.ts:108` 的「a bolded lead-in inside a paragraph is not」说的是标题优于段内粗体，两句都不把旧位置写成现行。

新判据那一类，池 `grep -n -e 'static titleProblem' -e 'static publicSectionProblem' packages/kairos/tests/skill-anatomy.test.ts` → **2 处**，取于 `50e3e014^`（`:728` · `:751`，每处上方一段 docstring），筛后属本类的是 **一份** —— `:751` 那一份（`titleProblem` 的 docstring：`:742` 的 `ONE predicate` 与 `:749-750` 的 `The three labels are mutually exclusive`）；`:728` 那一份（`publicSectionProblem` 的 docstring）不属本类，它由翻转那一类的 `seeded` 池捞到（`:725` 那一行已在七处之内），一类只登记一处。

**迁移后（`50e3e014` 之后的本轮实测）的对照读数：三条池分别读 14 · 14 · 2。** `seeded` 池 14（`skill-anatomy.ts` 6 · `skill-anatomy.test.ts` 8），位置词池 14（`skill-surface-consistency.test.ts` 2 · `self-review-obligations.test.ts` 1 · `skill-anatomy.test.ts` 11），新判据池 2（`:728` · `:751`，与迁移前同）。两个读数并存不是两套成员：**成员由判据筛出，不由读数决定** —— 判据是语义的，读数只是抽样证明池还在工作；迁移后行换了位置，落实现场按每段的规则重跑池取成员，本表既不把读数读作成员集，也不读作穷举。

### Acceptance criteria

- `packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY` — `disciplineStage` 为 `closed`；`disciplineFamilies` 十六行（键为标题原文）
- `packages/kairos/tests/skill-anatomy.test.ts#SkillAnatomyCheck` — `titleProblem` 在区间（front-matter 围栏之后、首个 `## ` 之前）非空时产出第四条 label；夹具三格：散文插在围栏与 `# ` 标题之间红 · 散文插在 `# ` 与 `## ` 之间红 · 零散文绿；区间里的 `### foo` 只拿 `headingKindProblem` 一条 label、本判据不重复报（§2.1）；「`seeded` 下缺段静默」那**两条**断言（`:1106` · `:1123`）都改成内存 `seeded` 变体（§7 第一行）
- 七份 `packages/kairos/skills/*/SKILL.md` — 前导段落为零（front-matter 围栏之后、首个 `## ` 之前只有一行 `# ` 标题）；每份都携带 `## Disciplines`（可为空）；`cdd-design` 与 `cdd-docs-review` 两份把该段排在 public 序末位（`## Failure Modes` 之后，§3），其余 `cdd-close` · `cdd-dev` · `cdd-docs-fix` · `cdd-plan` · `cdd-spec-writer` 五份的纪律块字节与 family 集不变、段序不动
- `cdd-design` 与 `cdd-docs-review` 的 `## Disciplines` — 分别五条与七条纪律（docs-review：三条共享 + 三条新纪律 + 一条 `calibration`；`One reviewer per round` 与 `No second vocabulary` 留 `## Invariants` 的 I4 / I6 原处，前导区的两份副本删除、副本里那句「code review 默认 fan out」并进 I4 判据正文）；`cdd-design` 的 I1 指向 `Write boundary` 纪律；`dispatch-round` 与 `author-side-self-check` 的 `Rule` 只写模式本身、指向 I1 / I3、不逐句复述它们（§4.2 的绑定面判据）；自检义务表的表头句并进 `author-side-self-check` 的 `Rule`，`OBLIGATION_HEAD` 同批删除（§4.3）
- 校准块的落位（docs-review）— 纪律 `The document face's calibration` 的 `Rule` 里框话按 §4.3 最短改写后逐字在场、旧写法 `calibration block — its opening line, its two tiers and its tail` 在 entry 内零命中；部件名 `its opening line, its two tiers and its tail` 在整份 `cdd-docs-review/SKILL.md` 内零命中（`:11` 的框话、`Dispatch round` 段 `:20`、`carry` 节点的 `Do` `:90` 三处同批改写，`:24` 的副本随 §4.2 删除）；判据句逐字一次（含收束冒号），冒号之后指 `I7` / `I8`；两档为 `## Invariants` 的 `I7` / `I8`，主语自足（`the finding does` / `the finding does not`）；尾部六条为 `I9`–`I14`
- `cdd-design` 与 `cdd-docs-review` 的落位与介绍段 — 两段介绍段**删除**、不并进 `description`：`description` 与今天逐字节相同（`cdd-design` 仍含 `hands the request to the parameterized spec-writer`、不含 `dispatches`；两份都不新增、不删减任何字节），两份技能的 front-matter 仍可被**真 YAML 解析**（`description` 仍是今天那个 plain scalar，`: ` 的引号风险随合并一起作废）；长度因此没有读数，也没有让路顺序要执行；§7.2 的「位置可换、字节不改」在介绍段这里是「位置消失、字节随句消失」，因为被删的每一句都在别处有家（§4.3）
- `cdd-docs-review` 的 `## Invariants` — I1 · I2 · I3 · I5 · I6 逐行不动、I4 的判据正文补一句（§4.2 的 fan-out 句），新行从 I7 起连续编号到 I26（校准块八行 + 义务表十二行）；`#` 列每行匹配 `^\|\s*[A-Z]+\d+\s*\|`，十二个义务 id 落在判据正文里
- 臂 (c) — 两条读数分开：臂在七份全员上运行而零 finding；三个共享 family 在六份 carrier（`cdd-close` · `cdd-design` · `cdd-dev` · `cdd-docs-review` · `cdd-plan` · `cdd-spec-writer`）里三字段逐字节相同 —— `cdd-docs-fix` 只携带 `band-division` 一条，不在其中
- `pnpm -C packages/kairos exec vitest run` — 全绿；被改写的六处 pin 逐条按 §7 落地：`skill-anatomy.test.ts` 的内存 `seeded` 变体 · `obligationIdsOf` 改读 `## Invariants` 的十二行（`I15`–`I26`） · `MODE_HEADS` 五条臂与新切片边界 · `CALIBRATION_HEAD` / `CALIBRATION_PARTS` 改读纪律标题与 `I7`–`I14`（具名行号；`block` 变量的三条臂读纪律段 + `I7`–`I14` 的拼接）· `skill-surface-consistency` ⑳ 三项与 I1 指针改读 `## Disciplines`（I1 同批补零臂：旧句 `the write boundary is the one stated before the digraph` 不在 I1 行内）· `CALIBRATION_POINTER` 四份分支文件各一处同句改指向纪律标题（常量一处声明、四份各比对一次）· ⑳ 的 `description` 臂（`:593-600`）读未改的字段而仍绿（短语在场、`dispatches` 零命中 —— 两段介绍段都删除，`description` 一字不动）· §7 的三段读法逐段读一遍：读前导区的断言已重锚或随句删、逐字 pin 的句子字节未改或按指示词最短改写、注释池（取于迁移前 `50e3e014^`：`seeded` 池 10 行筛后七处 · 位置词池 36 行筛后 19 行 · 新判据池 2 份 docstring 筛后 `titleProblem` 一份；迁移后同一命令读 14 · 14 · 2，成员仍由判据筛出）逐处改准且零新增臂
- `AGENTS.md` — `Consumer-surface purity (iron rule)` 段那一句**之后加一句**（区间由**两条判据**判空 —— 除那一行标题外的非 `### ` 非空文本归 `titleProblem`、`### ` 行归它自己的判据（名字与 label 见 §2.1），一行一个主人）；`packages/kairos/README.md` 零改动（零命中登记；charter P3 行 v1.2 已同向，§6）
- `pnpm run validate` — exit 0；`emit:check` fresh；两个包各一条 `minor` changeset

## Rejected approaches

- **把两张内容表压成四字段纪律**：四字段收的是规则（一句 `Rule` · 一句 `Reason` · 一个 `Applies to` 集 · 一处 `Authority`），一张 id → 问句的查表物压成一句 `Rule` 会丢掉它作为查表物的用处（评审者要按 id 查问句）。「`Applies to` 会空转」不是这条理由 —— 三条新纪律里 `Named by type` 的 `Applies to` 本来就接近全部节点。
- **新增第六个段装内容表**：超出本相位的注册范围（段集属 charter 的 `### Goal` ①，改它要回 charter）。
- **给 `cdd-docs-review` 的十条各立一个 family**：校准块与义务表不是规则，立 family 等于让臂 (c) 去比两张表的字节 —— 那会强迫每份携带它们的技能带同一份表，而它们只有一份。
- **把 BLOCK 做成第五条臂**：它不是关系（不是闭集 · 双向 · 相等 · 成员归属），是**一个区间的判据**，与 `titleProblem` 的另三条 label 同属一处。
- **分批落地七份**：翻转 · BLOCK label · 两份迁移 · 六处 pin 改写分开生效，中间态必红。

## Constraints

- **判据一处**：BLOCK 并入 `titleProblem`，不新开判据；六条新 family 进 `disciplineFamilies`，不第二处登记。
- **拆行不拆语义**：`## Invariants` 的一行保留原表的 id 与问句、校准块部件的原文，不重写判断内容 —— 只有指示词（`below` · `its opening line, its two tiers and its tail`）与判据行的主语按落位改准（§4.3）。
- **消费面纯**：`cdd-design` 与 `cdd-docs-review` 的文本不出现引擎源码路径、不出现引擎内部符号名。
- **一次落地**：翻转 · BLOCK label · 两份迁移 · 六处 pin 改写同一任务改完。
- **版本级**：两个包各一条 `minor` changeset。
- **charter 是契约**：不重开「`closed` · BLOCK 并入 `titleProblem` · 两张表转 Invariants · 六条新 family」；发现与树冲突时回填 charter 再改这里。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-14 | 设计会话收敛（枚举九条 · grilling 三裁定）：`closed` 翻转 + 七份同批；BLOCK 并入 `titleProblem` 作同一区间的第二条判据（不出新臂）；`cdd-design` 五条 → 三条共享 + 两条新 family；`cdd-docs-review` 十条 → 三条共享 + 五条纪律 + 两张内容表拆成 `## Invariants` 行（不立 family，`Applies to` 因此不退化成「所有节点」）；`disciplineFamilies` 10 → 17；`AGENTS.md` 一句加注、README 零命中登记。 | [human] · perch-orchestrator（kairos:cdd-design） |
| v0.2 | 2026-12-14 | 第 1 轮评审十条全数落地（F1–F10），按裁定改准：五处既有 pin 逐条给去处（§7）；校准块九部件改为一纪律 `The document face's calibration` + 八行 Invariants，`One reviewer per round` 与 `No second vocabulary` 留 I4 / I6 原处（§4.2 三条新纪律 · 六条新 family · `disciplineFamilies` 16 行）；`#` 列改回 `I<n>`、义务 id 进判据正文；`seeded` 行为与臂域按 P1 契约改准；否掉内容表成纪律的理由换成「四字段收规则、表是查表物」；两处计数改为按 slug 列名的集合；charter P3 行回填后指回（§6）。 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.3 | 2026-12-14 | 第 2 轮评审九条全数落地（F1–F9），按裁定改准：docs-review 的纪律计为**七条**（三条共享 + 三条新 + `calibration`），§4.2 · §5 · 验收同批；验收的臂 (c) 拆成「七份全员运行」与「六份 carrier 字节相同」两条读数（`cdd-docs-fix` 不在其中）；§7 的 pin 表改成本轮实测的**六处**普查（⑳ 的三项与 I1 指针各占一行，`CALIBRATION_POINTER` 补为第六处）；校准块的框话 · 理由句与 docs-review 介绍段各给去处（逐字搬进纪律 `Rule` / `Reason`，介绍段进 front-matter `description`）；P48 改准为五条臂并写明第四条的新切片边界；`obligationIdsOf` 的新读面钉成 §4.3 那二十行；§4.2 的两份前导区副本删除、副本里那句理由并进 I4；§1.2 把「七份同批」改为「四件事同批」，五份字节不变是结果不是写面。 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.4 | 2026-12-14 | 第 3 轮评审九条全数落地（F1–F9），按裁定改准：§2.1 的区间左界改为 front-matter 围栏（与 charter Goal ①、P1 §1.3 同一句，`# ` 之前那一格不再被放过），`### ` 行仍红、label 归 `headingKindProblem` 不重复报，夹具补至三格；§6.2 的 AGENTS 句与验收的七份前导行用同一措辞；「既有 I1…I6 不动」改为 I1 · I2 · I3 · I5 · I6 不动、I4 判据正文补一句（§4.3 与验收同批）；§5 改写为「七条纪律都有 family 行、其中四条是新行」；§4.3 补一行「两处内部结构指南随块退役」并写明理由；§7 补第七行「翻转的连带陈述」（七处注释，不加臂）；§7 第一行点名该用例里**两条** shipped 常量读（`:1106` · `:1123`）；`CALIBRATION_POINTER` 改成本轮实测的 4 处与「一处声明、四份各比对一次」；⑳ 的 I1 指针补零臂。 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.5 | 2026-12-14 | 第 4 轮评审五条全数落地（F1–F5），按两条原则性裁定改准：**撤掉校准块的「一字不改」**，改成「最短改写 + pin 重锚」—— 框话保留 `this procedure carries the document face's calibration block` 逐字、指示词换成具名对象，pin 断言新句在场与旧写法零命中；判据句留纪律 `Reason`、主标保留，冒号之后以一句具名指针指 `I7` / `I8`，与两档的「相邻」解除（F2）；`## Disciplines` 落位写死为 public 序末位（`## Failure Modes` 之后），五份已迁技能的段序同批移到该位置、字节因此会动（§3）；介绍段并 `description` 的合并口径与尾句方位词改写写死（F3）；块「结构消失、内容仍在」写明，退役理由与「one home」以 entry 为单位读（F4）；翻转的连带陈述改成一条命令的读数、当前读数八处（含 `self-review-obligations.test.ts:506-507`），不再写死成员表（F5）；§1.2 由四件事改为五件事，验收同批。 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.6 | 2026-12-14 | **设计回填（写计划时发现）**：撤回「五份已迁技能的段序移到 public 序末位」—— 文档里的 `## ` 段序没有任何判据在读（测试只判成员与按段切片），为一处不被判的顺序动五份文件是白动。落位句改成只对本次新写的两份生效，并写明它给读者一个可预期的地方、不是一个 gate；§1.2 的「同一任务五件事」随之回到四件。 | 编排者（cdd-plan 回填） |
| v0.7 | 2026-12-14 | 第 5 轮评审五条全数落地（F1–F5），按裁定改准：F1 三处现行文本回到 v0.6 的结论（§1.2 的标题与正文回到「四件事」，五份纪律块字节与 family 集不变、段序不动；验收与 Constraints 同批删去「五份段序移到 public 序末位」，落位只约束本次新写的两份）；F2 注释普查先给语义判据、再给候选池命令与读数（成员是筛出来的读数，当前七处，`self-review-obligations.test.ts:506-507` 不在其中）；F3 §4.3 补一行，`Dispatch round` 段与 `carry` 节点的 `Do` 两处部件名同批换成具名坐标，整份零命中；F4 §7 补一行，`block` 变量上另两条臂读同一拼接（纪律段 + `I7`–`I14`）；F5 `description` 并段写成单引号标量（内容不动、写法变），验收补一条真 YAML 解析。 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.8 | 2026-12-14 | 第 6 轮评审五条全数落地（F1–F5），按裁定改准：F1 合并口径改成「既有 `description` 整段保留 + 介绍段正文接在其后」（不截首句 —— `cdd-design` 的 `hands the request to the parameterized spec-writer` 有臂在读），§3 与验收同批同措辞；F2 **偏离裁定按 finding 落地**：裁定写的「无长度上限」被 `docs/skills.md` 的 1024 与 pi 的校验推翻，改为写读数（`cdd-docs-review` 1212 · `cdd-design` 996）+ 让路顺序（被复述的部分先让、臂读的短语最后让）；F3 自检义务表的表头句并进 `author-side-self-check` 的 `Rule`、`OBLIGATION_HEAD` 随读面迁移删除；F4 §4.2 的判据改成**绑定面**并写明判据行与纪律不是两个家、`dispatch-round` 的 `Rule` 只写模式本身；F5 §7 改成三段读法（读前导区的断言 · 逐字 pin 的句子 · 成假的注释），每段一条规则 + 一个读数，迁移那一类补候选池与读数（池命中 29 行、筛后 22 行），⑳ 的 `description` 臂进表。 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.9 | 2026-12-14 | 第 7 轮评审六条全数落地（F1–F6），按裁定改准：F1 + F2 **拆掉「介绍段并进 `description`」这一格** —— 两段介绍段删除、`description` 保持今天的字节（一个字不加、一个字不减），长度读数与让路顺序一并作废，被删的六件事逐句核过、各有其家（§3 · §4.3）；F3 §7.3 的池与它的读数同段成对给出（命令在前、读数紧随其后），迁移那一类的池在今天命中 36 行（18 · 11 · 7），第三份那七行逐行点名不属本类；F4 §7.3 的判据改准为「把旧状态当作现行事实陈述」、不是「提到旧状态」，`self-review-obligations.test.ts:506-507` 因此按判据自身出局；F5 `MODE_HEADS` 的切片**两个端点同批写**（起点是 `## Disciplines` 标题行，终点是两个 `### ` 里较早的那个），并写明起点为何不是文首；F6 §2.1 补一格：围栏里的散文不构成「非空文本」（读面经 `stripFences` 抹白），并给理由与邻居夹具。 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.10 | 2026-12-14 | 第 8 轮评审三条全数落地（F1–F3），按裁定改准：F1 一行只在一段里登记 —— `:463` · `:468` · `:472` 归 §7.1（读前导区的断言），§7.3 的筛后枚举删去这三行、读数由 22 改 **19 行**，排除句写明「上表已管的行不再进本段」，验收的注释池读数同批；F2 §3 的 `callable standalone` 由「`description` 首句」改准为「`description` 末尾」（首句是 `Independent brainstorm orchestrator …`，第三句才是 `Callable standalone`）；F3 §7.3 的成因由两个扩成三个，新增「本相位新增的判据让既有 docstring 描述的形态变窄」，候选池写成 `titleProblem` 与 `publicSectionProblem` 两份 docstring（2 处，`publicSectionProblem` 的那份已在 `seeded` 池七处之内），池与判据同批，验收同批。 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.11 | 2026-12-14 | 第 9 轮评审三条全数落地（F1–F3），按裁定改准：F1 `obligationIdsOf` 的读面行数词由「二十行」改回与括号枚举一致的 **十二行**（`I15`–`I26`）—— §7 表行与验收两处同批，行内 `cross-doc-chain` 的说明随之一致；F2 §6.2 的加注句写成「两条判据各管一种行」（除那一行标题外的非 `### ` 非空文本归 `titleProblem`、`### ` 行归它自己的判据，判据名指回 §2.1），验收同批；F3 §7 的读数标出来源 —— §7 表头 · §7.1 · §7.3 三处改成「取于迁移前 `50e3e014^`」、三条池的读数各写明那一版，并补迁移后的对照读数 14 · 14 · 2，写明成员由判据筛出、不由读数决定；§1 三处 · §3 · §4.2 · §4.3 两处共七处「今天」同批改为「翻转前」/「迁移前」。 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
