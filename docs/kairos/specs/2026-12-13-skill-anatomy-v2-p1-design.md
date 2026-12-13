---
title: 技能骨架 v2 · P1 契约与检查面 — Phase Spec
doc-type: phase-spec
date: 2026-12-13
slug: 2026-12-13-skill-anatomy-v2-p1-design
program: 2026-12-13-skill-anatomy-v2
author: "[human] · perch-orchestrator（magpie）（kairos:cdd-design · 枚举十条 + grilling 八裁定）"
---

## Design

本相位给 `SKILL.md` 骨架加**一个有类型的段**与**四条可判的臂**，并把它落到两份最便宜的技能上试点。它不消灭漂移、不迁移大盘 —— 只让「一条纪律只写一次」与「引擎事实是一个成员」成为机制，且这个机制在**只有两份技能迁移完**的世界上不红。

锁定的取舍（本相位不重开）：

- **段集只有一段**：`## Disciplines`，无 `## Contract`。契约写在 charter 的 `### Goal ①`。
- **臂是四条**，各有它的洞：`(a)` 标题闭集 · `(b)` `Applies to` 双向 · `(c)` 同 family 相等 · `(d)` `Authority` 成员归属。
- **`disciplineStage` 是一个开关**：本相位落 `seeded`，`closed` 属 P3。前导段落的 BLOCK 在本相位**只声明区间**（`# ` 标题域），不启用。
- **`emit` 生成共享子句块不在册** —— 七份手写拷贝由发行形态决定，本相位不去掉。

### 1. 声明面：一个段、四条臂、两个表

#### 1.1 `## Disciplines` 段与四字段 grammar

`packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY` 增一个段键 `disciplines`，落 `sectionRegistry.public`（排在既有四项 `flowDigraph` · `nodeDefinitions` · `invariants` · `failureModes` 之后），形状与它们相同。落 `public` 是 charter ① 的裁定（它把 `## Disciplines` 定为**公共段**）；`sections` 的键集与 `[...public, ...conditional]` 的并集等式因此照旧成立，`identity.test.ts` 不动。段内的单位是**纪律**：一个 `### ` 标题（纪律标题本身），下面四个字段：

- `- **Applies to**: ` · `- **Rule**: ` · `- **Reason**: ` · `- **Authority**: `

四字段的形态由 `disciplineElements` 声明（照 `nodeElements` 的既有形状，一处声明、探针从它读），读的是它们的**在场**，不读书写顺序。**在场是非空值**：`- **Applies to**: ` 后面没有内容不是在场，是空；`Applies to` 至少一个值，`Rule` 与 `Reason` 去空白后不得为空。**「值」的读数只写在这一处**：字段标签前缀（`- **Applies to**: ` 之类）之后、去首尾空白之后的字节，结果为空串即「值不在」—— §2.3 的比较对象与 §2.5 的在场判都读这同一个读数，不各自再定义一次。这条的归因住 charter 的 `### Non-goals`：那一行在 v0.6 已把「四字段的非空在场不属于形态约束」写明（charter Change history v0.6 行），所以这条在场判与契约同向 —— 它不是形态约束，本相位不复述那行的理由。空值由在场判自己产出 label（§2.5），四臂没有一条替它兜底。**空段合法** —— 一份没有跨节点纪律的技能写 `## Disciplines` 后直接接下一段，不写占位行。

**`public` 的段存在判做成 stage-aware。** `public` 的语义是「每份技能必备」，而 `seeded` 期五份未迁移技能还没有这一段 —— 照字面判，那条存在判会为它们逐份产出一条 `missing public section` finding，`seeded` 与 `public` 就自相矛盾。所以那条存在判读 `disciplineStage`：`seeded` 时不为 `## Disciplines` 产出 finding，`closed` 时产出。它同样落成吃 `(src, anatomy)` 的 `static` —— `static publicSectionProblem(src, anatomy): string[]`：四个既有公共段的缺失照旧产出，`## Disciplines` 那一条按 `disciplineStage` 定。返回 **label 数组**，不是 `AnatomyFinding[]` —— 后者必填 `skill`，而签名里没有承载技能名的输入，判据构造不出合法返回值；先例 `frontmatterProblem` 返回的也是裸 label（`string | null`），返回数组是因为 `publicSectionProblem` 一次可以报出四条（`closed` 下五条）；`titleProblem` 至多一条 —— 它的两条 label 互斥（零行 / 多于一行），恰好一行不红。两个入口共用 label 数组的**形状**，不是两个入口的条数相同。`skill` 是聚合面的事实、由 `check()` 补，见 §2。`check()` 调它，自己不写 `if stage`，`closed` 那一半因此在 P1 就有夹具可达（喂一段没有 `## Disciplines` 的源码 + 一份 `disciplineStage: "closed"` 的 in-memory anatomy 变体即可 —— 不动 shipped 常量），不给 P3 留一个「只有翻开关才第一次运行」的判据。「段必在」因此只有一处表达（`SKILL_ANATOMY.disciplineStage`）—— 既不搬键，也不把一个没有驱动者的段键塞进 `conditional`（`conditional` 今天空着，收一条没人判的段键正是空转 gate）。

**类型侧与常量同批增键。** 承载这些判据的接口必须能表示它们，否则 `static …(src, anatomy)` 里的 `anatomy.disciplineStage` 与 `anatomy.sectionRegistry.headingKinds.title` 都是 `TS2339`：`SkillAnatomyContract` 增 `disciplineStage` · `disciplineElements` · `disciplineFamilies` · `authorityMembers` 四个成员，`AnatomySectionRegistry.headingKinds` 增 `title`（与 `nodeName` 并列）。判据的 `anatomy` 参数类型是 `SkillAnatomyContract`，不是 `typeof SKILL_ANATOMY` —— 后者被 `as const` 收成字面量，`closed` 那一半的变体就不可赋值（§1.2）。

`Applies to` 的值是一组节点名，取自本技能 digraph 的节点集 —— mermaid 里 **rect 与 diamond** 两类标签（`finish?` 是 diamond，已在集内；orphan 那条判据今天用的就是同一并集），每个名字用反引号包住、`·` 连接；`Rule` 与 `Reason` 是无形态约束的散文 —— 不判句数、不判长度上限、不判句式（charter 的 `### Non-goals`）。

**标题形态按段收窄，不是只扫一段。** 两条判据的输入面不同：`headingKinds.nodeName` 的节点标题闭集（`unregistered ### heading(s)`）读 `an.headings.h3`，即全文每一条 `### ` 行；「orphan `### ` section with no digraph node」读的是 `an.sections`，那是 `extractSections` 按「`### ` 后跟一反引号包住的标题」这一形态收集的**反引号标题**集，纪律标题不带反引号、本就不在它的域内，因此对它只做同一个按段收窄的动作，并记明这一步在今日树上是**行为中性**的。收窄的实质是**派生式**，不是枚举几个段，也不是「只扫 `## Node Definitions` 一段」：`## Node Definitions` 的 `### ` 仍套节点标题形态（`### ` 后跟一个反引号包住的节点名）；`## Disciplines` 的 `### ` 是纪律标题，它的合法性由臂 (a) 对 `disciplineFamilies` 判，不由节点闭集判；**其余一律产出 `unregistered ### heading(s)`** —— 前导区（front-matter 与首个 `## ` 之间）、`## Invariants` · `## Failure Modes` · `## Flow Digraph`，以及任何未登记段内的 `### ` 行，全都落这一格。收窄的目的是让「标题形态在段内才有意义」，不是让段外无判据 —— 只扫一段会让 `### foo` 在其余各段合法，那正是被否掉的「给全局添一种 kind」本来要避免的后果，按字面实施反而把洞挖得更大。这一步同时堵掉一个旁路：`digraphSection` 的切片止于 `\n#{1,3} `，所以一行 `### ` 插在 mermaid 之后、散文之前，`trailing` 读到的是空字节；按段判之后这一行自己就红（它落「其余一律」那一格），`### x` 因此不再能同时静掉两条判据。声明面自己的自述同批改口：`SKILL_ANATOMY.wording.headingKindRule` 今天写的是全局句（every live `### ` heading is a backticked node-name heading … any other `### ` form is registry-external → BLOCK）。收窄之后纪律标题是正当的 `### ` 裸文本，那条自述即成假，所以 `wording.headingKindRule` 与本段**同批改写**为「`## Node Definitions` 段内的 `### `」—— 不留给实现者一个「让自述成立、把收窄撤掉」的出口。

#### 1.2 `disciplineStage`：一个开关，两态

同一处声明里加一个顶层键 `SKILL_ANATOMY.disciplineStage: "seeded" | "closed"` —— 顶层键，与 `sectionRegistry` **同级**（不在 `sectionRegistry` 里，也不塑进段行：段行只有 heading 与 requiredCarriers 两个字段）。它在**类型上也是联合**：`SkillAnatomyContract.disciplineStage` 的声明类型写这两个值，不让 `as const` 把它收成字面量 `"seeded"` —— §2 的夹具喂 `{ ...SKILL_ANATOMY, disciplineStage: "closed" }`，正是靠这个联合才无需 `as` 即可赋值。两态：

- `seeded` —— 四条臂只判**带 `## Disciplines` 段**的技能；前导段落不判；`missing public section` 的存在判不为 `## Disciplines` 产出 finding（§1.1）。
- `closed` —— 段必在（可空），由 §1.1 那条 stage-aware 的存在判产出；前导段落必须满足 1.3 的区间。

翻转属 P3，本相位只落 `seeded`。**这不是 per-skill 标记**：七份技能不各带一个迁移位，状态只有一个，且它有两个值、没有第三个 —— 一份技能不能靠改自己的字段留在 `seeded`。

#### 1.3 `# ` 标题域：只声明区间，不启用

骨架增一个标题成员：`headingKinds.title: { pattern: "^# .+$" }`（与 `headingKinds.nodeName` 并列，不新开键）—— 一份 `SKILL.md` 在 front-matter 之后必须有**恰好一行** `# ` 标题，它是首个 `## ` 之前唯一允许的非空文本。

本相位只声明这个成员并判它的存在（缺行红、多于一行也红）。「其余非空文本即 BLOCK」这一半的启用属 P3：`seeded` 期五份未迁移技能的前导段落仍合法。

这条存在判的入口按 `frontmatterProblem` 的先例落成 `SkillAnatomyCheck` 上的 `static titleProblem(src, anatomy): string[]`（吃源码 + 声明面，与 §2 的单源臂同形；同样返回 label 数组、`skill` 由 `check()` 补）：`headingKinds.title.pattern` 与 `# ` 行的条数是它唯一的读数，读数底分两步：**先剥 front-matter 围栏**（计数从闭围栏的下一行起算 —— front-matter 是 `---` 围栏，`stripFences` 只置空 ``` 围栏，一段 YAML 的 `# ` 注释若不先剥就会被计成第二条 `# ` 行），**再过 `stripFences`** —— 与 `headings.h2` / `headings.h3` 同底，`stripFences` 的注释写明「so fenced content cannot masquerade as headings」，围栏里的一行 `# install …` 注释因此不计入条数。两条 label —— `title: missing the "# " heading`（零行）与 `title: more than one "# " heading`（多于一行）；恰好一行是唯一不红的形态。

#### 1.4 两个表：`disciplineFamilies` 与 `authorityMembers`

**`disciplineFamilies`** —— 键是纪律标题**原文**（`### ` 之后那一段），值是 family 名。标题因此隐式进等式：同 family 必同标题。本相位五行：

| 纪律标题 | family |
|---|---|
| `Invocation discipline` | `invocation-discipline` |
| `Dispatch boundary` | `dispatch-boundary` |
| `Failure face` | `failure-face` |
| `Finish is the terminal gate` | `finish-gate` |
| `The division with the dispatch band` | `band-division` |

P2 / P3 每迁一条纪律加一行，行集随迁移增长；行集**不由技能自填**。

**`authorityMembers`** —— 四类，值形态 `words:<token>` 或三类字面量之一：

- `words:<token>` —— 引擎印给读者的那个词。成员集合**派生**，来源是三条类规则，不是一张往后每轮补一格的清单：
  - **渲染面写死的 `<label>: `，每一处。** 读数是 `capsule` 的 `status:` / `handoff:` / `doc:` / `round:` / `log:` —— `status:` 与 `handoff:` 由 `capsule.keys` 的三行（`success: [status, handoff]` · `failure: [status]` · `handoff: handoff`）从 `capsule.slots` 中选出后加冒号渲染；`doc:`（`packages/cdd-engine/src/surface/render/capsule.ts#Capsule#emit` 印 `doc: +N/−M`）· `round:`（同文件的 `COMMITTED_WITHOUT_REPORT`，`round: committed without a report`）· `log:`（`packages/cdd-engine/src/surface/render/route.ts#Route#reasonValue` 把 `WORDS.capsule.reason.logPrefix` 与路径接起来推上去）是渲染面写死的字节。这一格不靠 `keys` 选标签 —— 定语是「引擎印给读者的那个词」，不是「`keys` 选出的标签」。`summary` 因此不在集合内：它是 capsule 的**内容格**（引擎原样印一行、无 label、无冒号），这条排除是**派生**的，不是手写一条例外。
  - **`WORDS` 里引擎印给读者的每个词。** 读数是以 `:` 结尾的每个标签 —— `capsule.stations` 的五个（`next:` · `reason:` · `CDD_BLOCKED:` · `CDD_WARN:` · `CDD_CLI_MISSING:`）· `check.groups` 的 `block:` / `warn:` · `refusal.token` 的 `refused:` —— 连同 `capsule.statuses` 的六个值（`APPROVED` · `BLOCKED` · `CHANGES_REQUESTED` · `REVIEW_FIX` · `TIMEOUT` · `UNREAD`；它们是 `status:` 行的值，不要借 `StopWord` —— 那是另一个七词集合，且不含 `APPROVED`）。
  - **派发面的旗标。** `CLI_COMMANDS` 中 `scope: "dispatch"` 的命令所声明的每个旗标 —— 判定从 `surface/commands/declare.ts` 读出，不是一张手抄清单；`--cutover` 因此是合法实例（它属于 `implement` / `review` / `fix` 的派发面）。

  三格读的都是规则、不是枚举：引擎明天多印一个 `<label>: ` 或多一个以 `:` 结尾的标签，臂 (d) 自动收它，本文件不改。`log:` 与 `status:` / `handoff:` / `doc:` 同属第一格，不是另一个来源；它是 `reason:` 行的**最后一个 cell**（成功面上是第二个，失败面上在结束语之后 —— cell 序是 `Route#reasonValue` 的合约），不是 `reason:` 这个 station 的别名。**`WORDS.inFlight.recovery` 三句不进集合** —— 它们是句子，不是词。（`capsule` 一族没有 `recovery` 成员。）
- `failure-modes:self` —— 指本技能自己的 `## Failure Modes` 表。
- `human-gate` —— 指人的决定。
- `procedure:self` —— 指纪律自身的 `Rule` 就是本技能程序的来源；指称面是本技能的程序与节点集。它不是缺省：一条 `Rule` 能指向引擎印出的那一行却写 `procedure:self`，是阅读面的 finding，不是臂 (d) 的 finding。

### 2. 四条臂

四条臂都实现在 `packages/kairos/tests/skill-anatomy.test.ts#SkillAnatomyCheck`（纯分析器，`analyzeSkill(name, src)` 吃字符串），声明面在 anatomy，探针不第二处登记。finding 的 label 以臂名开头 —— `arm (a): …` · `arm (b) existence: …` · `arm (b) coverage: …` · `arm (c): …` · `arm (d): …` —— 「红在哪一臂」由 label 承担。

**每条臂的入口是一个 `static` 判据。** 一条臂落地为 `SkillAnatomyCheck` 上的一个 `static` 方法（先例 `static frontmatterProblem(src, anatomy)`），入口形状有**两种**，由这条臂判的关系决定：

**单源入口返回 label 数组 `string[]`，不是 `AnatomyFinding[]`。** 那个类型必填 `skill`（`skill-anatomy.test.ts#AnatomyFinding`），而单源入口吃的是「一段源码 + 声明面」，签名里没有任何输入承载技能名 —— 判据构造不出合法的 finding 行。`skill` 是**聚合面**的事实：`check()` 拿到 label 后补 `skill: name`。这条同时管 §1.1 的 `publicSectionProblem` 与 §1.3 的 `titleProblem`；分区臂 (c) 的每一行都自带 `skill`，所以它照旧返回 `AnatomyFinding[]`。

- **单源臂** —— (a) 标题闭集 · (b) 双向 · (d) 成员归属：入口是「一段 `SKILL.md` 源码 + 声明面 → label 数组」，与先例同形。
- **分区臂** —— (c) 同 family 相等：它判的是**跨技能**的关系，一段源码里读不到第二个成员，所以入口吃**派生的分区行**而不是源码 —— `static familyEquality(rows: readonly { skill, family, applies, rule, reason, authority }[]): AnatomyFinding[]`。行类型带 `applies` 一列（存 `Applies to` 的字段值），所以「同 family、三字段相同而 `Applies to` 不同」这对行在类型里写得出来，豁免是可证的差异而不是一句声明；判据只比 `rule` · `reason` · `authority`，`applies` 被读到但不进比较。分区由 `disciplineFamilies` 派生，`check()` 把每份技能的纪律三字段值连同 `applies` 填进行里：它先按 `disciplineFamilies` 把每条纪律（标题原文）归入 family，再把**派生出的 family 名**填进 `family` 列。行因此带的是**派生出的**分区键，而不是技能自填的分区键 —— 这正是 `check()` 必须派生、而**不能**让行自带分区键的理由：少了这一步，臂 (c) 只会看到「组内一行」的平凡绿。

`check()` 逐条调用同一批 `static`。对这四条臂与三条在场判（`missing public section` 的 stage-aware 那一半 · `# ` 标题域 · 四字段在场），它只做三件事：遍历 `SKILL_DIRS`、派生分区、聚合 finding —— **它自己不作这些判**。它体内其余的既有判定**留在原地**：一条都不搬、不重构、不删 —— 清单不在本文件，它是 `SkillAnatomyCheck` 自己的事实，再抄一遍就是给同一事实建第二个家。一条判据只有一个家。成对夹具因此不必经过楼面：单源臂的夹具直接喂字符串，分区臂的夹具直接喂两条合成的分区行，判的是这条判据在同一份实现下的输出，与 `check()` 判楼面走的是同一份实现，不是第二份。

#### 2.1 臂 (a) 标题闭集

每个 `### ` 纪律标题必须在 `disciplineFamilies` 有一行；无行者红。`seeded` 期只判带段的技能。

#### 2.2 臂 (b) 双向

- **存在向**：`Applies to` 的每个值必须是本技能 digraph 的一个节点名 —— 节点集是 mermaid 里 **rect 与 diamond** 两类标签的并集（`finish?` 是 diamond，已在集内；orphan 那条判据今天用的就是同一并集），不是「带 `### ` 定义的标题」这个更窄的集合。量词落在**非空**值上：`- **Applies to**: ` 后面空着是空值，由 §2.5 的在场判产出它自己的 label —— 存在向在空集上平凡为真，不能替它兜底。
- **覆盖向**：`Do` 块中出现**引擎调用形状** `cdd-engine@latest (implement|review|fix)` 的节点是派发面节点，必须被至少一条纪律的 `Applies to` 点名。

两向缺一即红。形状本身排除了两类误命中，不需要第二张排除名单：import 一个 procedure（`/kairos:cdd-docs-review`）不是引擎调用，否定句里的裸动词（`no review self-loop`）没有引擎调用形状。

#### 2.3 臂 (c) 同 family 相等

分区由 `disciplineFamilies` 派生：凡带同一 family 纪律的技能，该纪律的 `Rule` + `Reason` + `Authority` 三个字段的字节必须相同。比较对象是**字段值** —— 就是 §1.1 那一个读数（去掉标签前缀与首尾空白后的字节），不是整行文本，更不是源码。`Applies to` **豁免** —— 它点名的是本技能自己的节点，它的两个方向都由臂 (b) 判；行类型仍带 `applies`（§2），这样豁免臂能把「`Applies to` 不同」作为一条喂进去的差异来证，而不是把豁免降回一句声明。

判据的入口是 §2 的分区臂 `static familyEquality(rows)`：它只读这些行，不读 `SKILL_DIRS`、不读楼面，所以夹具能喂两条合成的行而不碰技能目录，`check()` 的派生 · 聚合定位也不必为它破例。

`seeded` 期分区只含已迁移的技能；本相位的五个 family 各只有一个成员，所以臂 (c) 在本相位**没有成员对**，它由成对夹具证明，不由楼面证明。这不是零候选：夹具即它的成员。

#### 2.4 臂 (d) 成员归属

`Authority` 的值必须落在 `authorityMembers` 之内：以 `words:` 开头时，中段必须属于 1.4 的派生集合；否则必须是三类字面量之一。前缀不认与中段不在集合里是两条不同的 finding（前缀错 → 形态 finding；中段不在集合 → 成员 finding）。**空值不判**：`Authority` 的值（§1.1 的那个读数）为空串时，臂 (d) 让开 —— 那一格只有在场判的 `empty` label（§2.5），所以同一个空 `Authority` 只产一条 finding。

#### 2.5 四字段的在场判（不是第五条臂）

四臂之外还有一条**元素在场**判，它不扩臂名集合。它与既有 `nodeElements` 的「node 缺 `**Do:**` 元素」是同一类：**在场**不是一条**关系** —— 闭集 · 双向 · 相等 · 成员归属才是关系，所以这一条不叫臂。判据是 `disciplineElements` 声明的四个字段（`Applies to` · `Rule` · `Reason` · `Authority`）逐条在纪律块内**以非空值**出现，缺一即红，label 照 node 那条的句式写成 `discipline `<title>`: missing its **Authority** field`（字段名换成缺的那一个）。**在场是非空值，不只是标签行。** 只写 `- **Applies to**: ` 而冒号后为空（或只剩空白），是行在、值不在 —— 这一半由第二条 label 承担：`discipline `<title>`: empty **Applies to**`（四字段各一条）。两条分开是为可诊断性：`missing` 说标签行没有，`empty` 说行在而值为空，修法不同。`Applies to` 至少一个值、`Rule` 与 `Reason` 去空白后不得为空（值的读数只有 §1.1 那一个）—— 归因住 charter 的 `### Non-goals` 的 v0.6 行（四字段的非空在场不属于形态约束），这条判据是那一格的落地，本相位不复述它的理由。

它的入口照单源臂的形状落成 `SkillAnatomyCheck` 上的 `static disciplinePresenceProblem(src, anatomy): string[]`：返回 label 数组，`skill` 由 `check()` 补，与 §2 的 `publicSectionProblem` · `titleProblem` 同形。它**不折进任何一条臂的 `static`** —— 一旦折进去，「这一臂红、另一臂不红」的成对断言对该臂当场失效（臂 (a) 的违规夹具会连带产出在场 label）。

声明了 grammar 而不判它，就是给「A gate that passes because it does nothing」留一格：一条只写 `Applies to` 与 `Rule` 的纪律四臂全绿 —— 臂 (a) 标题有行 · 臂 (b) 两向照常 · 臂 (c) 空串等式平凡成立 · 臂 (d) 对空值让开（§2.4）—— 于是一份只声明不判的 `disciplineElements` 能把缺字段的纪律一路放绿到 P3。值全空的纪律多一层：`Applies to` 的空集让臂 (b) 的存在向平凡为真，臂 (c) 的等式在空串上成立，臂 (d) 对空值让开 —— 空值只有这条在场判能拦，且只拦成一条 finding。

#### 2.6 成对夹具

每条臂一对 inline fixture（违规 + 邻居），断言「这一臂红、另一臂不红」：夹具经 §2 的 `static` 判据调用，不经过 `SKILL_DIRS`；源码由本相位自选，不指向仓库里的任何文档。三条单源臂的夹具是一段 inline `SKILL.md` 字符串，必须能让 `analyzeSkill` 跑通（front-matter + `# ` 标题 + **五个公共段** + 一张 mermaid 块）；被审的纪律块写在 `## Disciplines` 里。臂 (c) 的夹具是两条**合成的分区行**（同 family、同技能或不同技能，`Rule` 差一字节），不构造任何技能源码 —— 这正是它能为「同 family 两份」立违规臂的原因。

在场判同样一对：缺 `Authority` 的红、四字段齐备且非空的不红；空值另有一条违规夹具（四字段齐备、冒号后只留空白 —— 去空白后为空，label 走 `empty`，臂 (d) 不为它产出 label），它与前者共一条邻居（四字段齐备且非空），两条违规各自只红在自己的 label 上；这一对的三个夹具都经 `disciplinePresenceProblem`（§2.5）调用。`titleProblem` 同样一对：缺 `# ` 行的红（或多于一行 `# ` 的红）、恰好一行的不红；邻居夹具在恰好一行 `# ` 之外再带一行围栏内的 `# install …` 注释 —— 读数底是 `stripFences` 之后的正文，所以它仍绿，这一对同时证明「围栏内容不冒充标题」。臂 (d) 的成员违规 fixture 用 `Authority: words:summary:`（`summary` 是内容格、无冒号、不在派生集合），形态违规 fixture 用 `Authority: status:`（无 `words:` 前缀、也不属三类字面量），两条违规各自只红在自己的 label 上；邻居是 `words:status:` · `words:handoff:` 与 `words:round:` —— 三者同读 §1.4 的第一条类规则（渲染面写死的 `<label>: `），所以规则长大时这一对夹具不用重写。

### 3. 两份试点

#### 3.1 `cdd-close`：四条纪律、它们的 `Authority` 与 `Applies to`

| 纪律标题 | family | `Authority` | `Applies to` |
|---|---|---|---|
| `Invocation discipline` | `invocation-discipline` | `words:CDD_BLOCKED:` | `run-cdd-close-session` · `closeout-backfill` · `finish?` · `close-issues` |
| `Dispatch boundary` | `dispatch-boundary` | `words:status:` | `run-cdd-close-session` · `closeout-backfill` · `finish?` · `close-issues` |
| `Finish is the terminal gate` | `finish-gate` | `human-gate` | `finish?` |
| `Failure face` | `failure-face` | `failure-modes:self` | `run-cdd-close-session` · `closeout-backfill` · `finish?` · `close-issues` |

`cdd-close` 的 `Do` 块不含引擎调用形状 ⇒ 它不是派发面，臂 (b) 的覆盖向对它不要求任何纪律；它的覆盖向由 `cdd-dev` 这一类在 P2 迁移后提供真实成员，本相位由夹具证明。它的节点集恰是那四个 —— 三个 rect（`run-cdd-close-session` · `closeout-backfill` · `close-issues`）加 `finish?` 一个 diamond —— 所以上表 `Applies to` 的每个取值都落在集内，臂 (b) 存在向对四行全绿。

#### 3.2 `cdd-docs-fix`：一条纪律

| 纪律标题 | family | `Authority` | `Applies to` |
|---|---|---|---|
| `The division with the dispatch band` | `band-division` | `procedure:self` | `read-findings` · `apply` · `sweep` · `dispositions` |

它的 `Do` 块同样零引擎调用形状，所以零覆盖要求 —— 本相位的验收是「一条 discipline、零覆盖要求」，不是「零纪律段」。这四个节点就是它 digraph 的 rect 全集（两个终态 `findings disposed` 与 `BLOCKED: …` 是 circle，不在节点集内），所以存在向对这条纪律的四个值全绿。

#### 3.3 canonical 文本的归属

本相位为它触碰的三个 family（`invocation-discipline` · `dispatch-boundary` · `failure-face`）立**一份 canonical 文本**：`Rule` 与 `Reason` 各一句，写成**读者义务**。判据是一个否定式而不是字数：正文**不枚举引擎产物** —— 不列 gate 行名、不列 `pid` / 命令 / 开始时间这类身份字段、不列 capsule 槽名的字面清单；引擎会印什么由 `Authority` 的词承担。`finish-gate` 与 `band-division` 是单例，搬原文，但同受这一判据约束（搬的时候把枚举删掉）。P2 迁移 `cdd-dev` / `cdd-plan` / `cdd-spec-writer` 时**采用同一份字节**，只写各自的 `Applies to`。先立一份的人拥有它 —— 否则 P2 一轮里同时做「迁移」与「重写已迁者」两件事。

**跨相位归属：⑲ 臂与这份 canonical 文本正面冲突。** `packages/kairos/tests/skill-surface-consistency.test.ts` 的 ⑲ 臂把 `cdd-dev` 的 gate 行 roster 钉成「非空 + 与 `CDD_BLOCKED_GATES` 集合相等」，而那份 roster 正住在 `cdd-dev` 的 `Output contract` 纪律条文里 —— 否定式禁枚举引擎产物，两者不可能同时成立。处置注册在 charter 的 `## Phase inventory` P2 结论格（v0.7 行）。**冲突的裁定住那一格；本文件只写它在这份文档自己声明面上的后果** —— `disciplineFamilies` 在 P2 为这条纪律加一行（§1.4 的表是本文档的表，不是那一格的义务）。冲突的理由仍是这条：一条臂守的如果是**一份拷贝**，而这份拷贝本身按 charter 的 `### Goal` ③（散文不复述引擎措辞，读者义务留下、引擎措辞删掉）要被删掉，那这条臂与它守的东西一起退役，不为一份已删拷贝留判据。这是 P2 的 plan 要读到的指令，不是 P1 的验收 —— P1 不改那条臂，也不改 `cdd-dev`。

### Acceptance criteria

- `packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY` — 声明面含 `disciplines` 段键（在 `sectionRegistry.public` 里，`[...public, ...conditional]` 的并集等式照旧成立）、`disciplineElements` 四字段、`disciplineFamilies` 五行、`authorityMembers` 四类与 `title` 域，`disciplineStage` 是顶层键且其值为 `seeded`；**类型侧同批**：`SkillAnatomyContract` 增 `disciplineStage` · `disciplineElements` · `disciplineFamilies` · `authorityMembers`，`AnatomySectionRegistry.headingKinds` 增 `title`，且 `disciplineStage` 的声明类型是 `"seeded" | "closed"` —— `{ ...SKILL_ANATOMY, disciplineStage: "closed" }` 无需 `as` 即可赋给一个 `SkillAnatomyContract` 参数
- `missing public section` 判 stage-aware — 由 `static publicSectionProblem(src, anatomy): string[]` 承载（返回 label 数组，`skill` 由 `check()` 聚合时补）；`seeded` 下五份未迁移技能各缺 `## Disciplines` 而不产该 finding，`closed` 下产出（成对夹具直接喂源码 + 一份 `disciplineStage: "closed"` 的 in-memory anatomy 变体就能到 `closed` 那一半 —— 只需在夹具里换 stage 值，不动 shipped 常量）；两份试点迁入后 `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 仍绿
- `packages/kairos/tests/skill-anatomy.test.ts#SkillAnatomyCheck` — 四条臂各有实现，各自是一个 `static` 判据且与 `check()` 共用：单源臂（(a) · (b) · (d)）吃「源码 + 声明面」并返回 label 数组（`skill` 由 `check()` 补），分区臂 (c) 吃派生的分区行（行类型带 `applies`）并返回 `AnatomyFinding[]`；`check()` 只遍历 · 派生 · 聚合，对这四条臂与三条在场判（`missing public section` 的 stage-aware 那一半 · `# ` 标题域 · 四字段在场）自己不作判；它体内其余的既有判定留在原地，一条都不搬、不重构、不删（清单不在本文件）；finding label 以臂名开头
- 元素在场判 — 由 `static disciplinePresenceProblem(src, anatomy): string[]` 承载（返回 label 数组，`skill` 由 `check()` 补；不折进任何一条臂的 `static`）；缺任一字段的纪律红，label 形如 `discipline `<title>`: missing its **Authority** field`；四字段齐全而值去空白后为空的纪律也红（只留空白的夹具同样走这一格），label 形如 `discipline `<title>`: empty **Applies to**`（四字段各一条），臂 (d) 不为它产出 label；四字段齐备且非空的纪律不红
- h3 判据按段收窄 — `unregistered ### heading(s)`（今天读全文 `### ` 行）按段判，派生式：`## Node Definitions` 段的 `### ` 套节点标题形态、`## Disciplines` 段的 `### ` 交臂 (a)、**其余一律**产出 `unregistered ### heading(s)`（含前导区与任何未登记段内的行）；成对夹具：`## Invariants` 段里一行 `### foo` 必红，前导区一行 `### foo` 必红，`## Node Definitions` 段里 `### ` 后跟反引号节点名为邻居不红，另用一分源码（mermaid 之后一行 `### x`）断言它产 `unregistered ### heading(s)`（不断言 trailing：`### ` 落在散文之前就会截断 trailing 的读数，本相位不为它留夹具）；`orphan ### section` 读的是反引号标题集、纪律标题本不在其域内，同一步收窄对它行为中性；`SKILL_ANATOMY.wording.headingKindRule` 与收窄同批改写，限定为「`## Node Definitions` 段内的 `### `」；两份试点迁入纪律段后 `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 仍绿
- 成对夹具 — 每条臂一条违规 fixture 与一条邻居 fixture，违规那条只红在本臂；夹具只调 `static` 判据，不经 `SKILL_DIRS`
- `arm (b) existence` — `Applies to` 值不存在时红；空值（有标签行、无值）由在场判的 `empty` label 承担，不由本臂承担
- `arm (b) coverage` — 夹具的派发面节点未被点名时红；`cdd-close` 与 `cdd-docs-fix` 因零派发面不红
- `arm (c)` — 喂两条同 family 的合成分区行，`Rule` 差一字节即红；同 family、三字段相同而 `Applies to` 不同则不红（`applies` 在行类型里，可被喂出差异；它不进等式）；行类型的分区列是 `family`（存 `check()` 按 `disciplineFamilies` 派生出的 family 名），夹具因此有可写的字段
- `arm (d)` — 成员半边：`words:` 中段不在派生集合时红（`words:summary:` 属此类）；形态半边：无 `words:` 前缀且不属三类字面量的值也红（`Authority: status:` 属此类），label 是形态 finding，与成员 finding 各自只红在自己的 label 上；`words:status:` · `words:handoff:` · `words:doc:` · `words:log:` 与 `words:round:` 通过（`words:summary:` 仍红 —— 内容格无 label、无冒号），三类字面量各有一条通过 fixture；空 `Authority`（冒号后只留空白）由在场判的 `empty` label 承担，臂 (d) 不为它产出 label
- `title` 域 — 由 `static titleProblem(src, anatomy): string[]` 承载；缺 `# ` 行的夹具红（label `title: missing the "# " heading`）、`# ` 行多于一条的夹具红、恰好一行的不红（邻居夹具带一行围栏内 `# install …` 仍绿）；读数底分两步 —— 先剥 front-matter 围栏（计数从闭围栏下一行起算）、再过 `stripFences`，另一条邻居夹具在 front-matter 内带一行 `# ` 注释而仍绿
- `cdd-close` 与 `cdd-docs-fix` 的 `SKILL.md` — 前导段落为零（程序介绍在 front-matter `description`），纪律条数、`Authority` 与 `Applies to` 的取值都与 3.1 / 3.2 的表一致
- 跨相位归属 — §3.3 与 Constraints 只把这条冲突**指到 charter 的 `## Phase inventory` P2 结论格**（v0.7 行）；那一格的义务本文件不持有，只写自己声明面上的后果（`disciplineFamilies` 在 P2 为这条纪律加一行）；P2 的 plan 因此读到一条注册在 P2 的指令，而不是撞到一条红套件；本相位不改那条臂也不改 `cdd-dev`
- `pnpm run validate` — exit 0；两个包各一条 `minor` changeset

## Rejected approaches

- **per-skill 迁移标记**（roster 每行一个位）：七份各有自己的状态就是七个逃生位，与 charter 否掉的 `Family: none（…）` 同形。
- **手抄 `authorityTokens`**：第二个家，引擎改词时它不会跟着动；派生集合的读数来自 `WORDS` 本身。
- **裸 token 成员**（不加 `words:` 前缀）：命名空间靠「有没有冒号」区分，靠不住；前缀让「这是引擎印的词」成为断言的一部分。
- **独立 fixture 目录**（`tests/fixtures/skills/*/SKILL.md`）：要能过骨架自身的解析；现有探针的读数分两半 —— `check:no-bare-functions` 只扫 `*.ts`，`SKILL_DIRS` 与 `grep-sweep-regression` 的 SKILL.md-only 组只读 `packages/kairos/skills/`，但它的**通用 token 组**扫 `packages/` + README 家族 + `marketplace/source.json`（含 `--include="*.md"`），会读到 `packages/kairos/tests/fixtures/skills/*/SKILL.md`：一个放进该目录的退役词会红，而那个红与本节要判的楼面判定无关 —— 因此它仍证明不了楼面的判定；`analyzeSkill` 吃字符串，inline 天然契合。
- **把 BLOCK 提前到本相位**：未迁移的其余五份技能立刻红，`validate` 在相位中途不可能绿；charter 已裁 BLOCK 属 P3。
- **本相位迁完七份**：与注册的相位切分冲突（P2 三份 · P3 两份）。
- **`authorityMembers` 允许一个纪律写多个成员**：`Invocation discipline` 的尾巴（`--cutover` 的接管）确实指着第二个面，但多成员会让臂 (c) 的等式对象变成集合比较，而本相位的取舍是「一个纪律一个成员」；这条留给 P2/P3 的评审若真的挡住再开。

## Constraints

- **声明面一处**：段键、四字段形态、family 表、成员表、标题域全在 `SKILL_ANATOMY`；探针从它读，不第二处登记，不手抄读数。
- **派生不手抄**：`words:` 的成员集合由 §1.4 的三条类规则导出（渲染面写死的 `<label>: ` · `WORDS` 里的词 · 派发面旗标），今日树上的成员是规则的读数、不是第二份来源；任何一份手写字面清单都是漂移点。
- **消费面纯**：两份技能的文本不出现引擎源码路径、不出现引擎内部符号名（`grep-sweep-regression` 已把该形状钉在零命中）。
- **夹具拥有自己的名字**：fixture 自选 slug 与文件名形状，不指向 `docs/kairos/**` 里任何真实文档。
- **零裸函数**：臂实现是 `SkillAnatomyCheck` 的方法；需要静态面时按既有先例带一行 reason。
- **charter 是契约**：本相位不重开「一段 / 四条臂 / `disciplineStage` 两态 / 四类成员」；发现 charter 与树冲突时回填 charter 再改这里。
- **版本级**：消费面字节变化（技能文本与骨架契约）按 charter 的判据发 **minor**；`major` 不适用。
- **BLOCK 与 `closed` 的翻转是 P3 的交付**，本相位只保证它被声明、且 `seeded` 下整门绿。
- **跨相位 disposition 落到 P2**：⑲ 臂（`packages/kairos/tests/skill-surface-consistency.test.ts`）与 `cdd-dev` 的 `Output contract` 条文里那份 gate 行 roster 的处置注册在 charter 的 `## Phase inventory` P2 结论格（v0.7 行；§3.3 只指到那一格）；本相位只写自己声明面上的后果 —— `disciplineFamilies` 在 P2 为这条纪律加一行；本相位不改那条臂，也不改 `cdd-dev`。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.9 | 2026-12-13 | 评审第 8 轮四条发现收口，两处「凭记忆枚举树上的集合」按裁定删除：§2 与 acceptance 的 `check()` 普查整段退役（`check()` 只遍历 · 派生 · 聚合，对这四条臂与三条在场判不作判；体内其余既有判定**留在原地**、一条都不搬不重构不删，清单不在本文件 —— v0.8 的「体内七族 · 体内外四格」两份具名枚举同时消失）；`authorityMembers` 的 `words:` 来源改成三条可派生的类规则（渲染面写死的 `<label>: ` 每一处 · `WORDS` 里引擎印给读者的每个词 · `CLI_COMMANDS` 的派发旗标），六源清单降为读数并补 `round:` · `block:` · `warn:` · `refused:`，acceptance 的邻居补 `words:round:`，Constraints 的「六个来源」同步改口；「值」的读数只写一处（标签前缀之后、去首尾空白后的字节，§1.1），臂 (c) 的比较对象与在场判都指过去，「不得为空字节」改成「去空白后不得为空」，臂 (d) 对空值不判由 §2.4 立为规则句、§2.5 从论证改为指过去，空值夹具改成「冒号后只留空白」并写明臂 (d) 不产 label；`log:` 的 cell 序改正为 `reason:` 行的最后一格（成功面第二个、失败面在结束语之后） | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.8 | 2026-12-13 | 评审第 7 轮五条发现收口 + 全文陈旧前提扫描：`missing public section` 从「`check()` 体内留在原地」的括注里撤出，§2 与 acceptance 两处改写成同一份具名枚举（体内七族 · 体内外四格），与 §1.1 的搬出互不重叠；「其余既有判定留在原地」这句子不再有第二个读法；`authorityMembers` 的 `words:` 派生集合由五源增为六源（补 capsule 的 `log: ` 标签 —— `reason:` 行上的兄弟 cell，引擎印给读者的一个词），acceptance 补 `words:log:` 邻居；§3.3 · Constraints · acceptance 的跨相位复述按裁定删除（roster 的家 · `Output contract` 的 `Rule` 内容），只留「处置注册在 charter 的 P2 结论格」与本文件自己的声明面后果（`disciplineFamilies` 在 P2 加一行），「不复述」改成它真正要画的边界；臂 (c) 段删去 v0.6 的缺陷陈述、只留正向的派生理由；`titleProblem` 的返数组理由改成只对 `publicSectionProblem` 成立（一次四条、`closed` 下五条），补「两个入口共用形状、不是条数相同」；陈旧前提扫描四类（本轮推翻句 · 撤销实体的计数 · 归因句 · 自述句）零残留 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.7 | 2026-12-13 | 评审第 6 轮十条发现收口，§2 的入口与派生事实作为一块整体重写（同一事实只许一处陈述，这正是 F1 / F9 的成因）：h3 收窄写成**派生式**而非枚举（`## Node Definitions` 套节点标题形态 · `## Disciplines` 交臂 (a) · **其余一律**──含前导区与任何未登记段──产出 `unregistered ### heading(s)`），验收补前导区 `### foo` 必红；`digraphSection` 截断与「`### x` 不再静掉两条判据」改成同一份可证的读法，夹具只留「`### x` 产 `unregistered`」一条、不再断言 trailing；`# ` 行的读数底写成两步（先剥 front-matter 围栏 · 再过 `stripFences`）并补 front-matter 内 `# ` 注释的邻居；「so fenced content cannot masquerade as headings」的归属由 `analyzeSkill` 改正为 `stripFences`；在场判对 charter 的归因改为指向 `### Non-goals` 的 v0.6 行、删掉把解释归给 charter 的写法；分区行的列名 `discipline` 改为 `family`（存派生出的 family 名）并补 `check()` 的派生一句；`authorityMembers` 的 `words:` 派生集合由四源增为五源（补 capsule 的 `doc: +N/−M` 行）与 `words:doc:` 邻居；§3.3 与 Constraints 的跨相位义务改为**只指 charter 的 `## Phase inventory` P2 结论格**（v0.7 行）不复述，`行集` 的第二指改成具名的 `disciplineFamilies` 的行 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.6 | 2026-12-13 | 评审第 5 轮六条发现收口：h3 判据的收窄由「只扫 `## Node Definitions` 一段」改成**按段判、三格全覆盖**（该段套节点标题形态 · `## Disciplines` 交臂 (a) · 其余三个公共段仍旧产出 `unregistered ### heading(s)`），并写明 `digraphSection` 那条旁路因此在按段判之后自己就红，acceptance 补成对夹具（`## Invariants` 里 `### foo` 必红 · `## Node Definitions` 的节点标题邻居不红 · mermaid 后 `### x` 不静掉 trailing 读）；声明面补**类型侧**（`SkillAnatomyContract` 增四成员 · `AnatomySectionRegistry.headingKinds` 增 `title`，`disciplineStage` 声明为两值联合，不吃 `as const` 收出的字面量）；四字段在场判补入口 `static disciplinePresenceProblem(src, anatomy): string[]`；`arm (d)` 的**形态**半边补验收行与夹具（`Authority: status:` 必红、与成员违规各只红在自己的 label）；⑲ 臂守的 roster 归属从 `cdd-dev` 的 `Invocation discipline` 改正为 `Output contract`（两处：§3.3 与 Constraints）；删去 charter 里不存在的 `H5`，裁定只立在 `### Goal` ③ | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.5 | 2026-12-13 | 评审第 4 轮七条发现收口：两个单源 `static`（`publicSectionProblem` · `titleProblem`）与 §2 的单源臂入口改为返回 label 数组 `string[]`，`skill` 由 `check()` 聚合时补（`AnatomyFinding` 必填 `skill`，单源签名无承载它的输入），分区臂 (c) 因每行自带 `skill` 照旧返回 `AnatomyFinding[]`；四字段的在场判定义为**非空值**并增第二条 label（`discipline <title>: empty **Applies to**`，四字段各一条），`Applies to` 至少一个值、`Rule` / `Reason` 不得为空字节，空值不再靠四臂兜底；`closed` 半的夹具改用 in-memory 的 `disciplineStage: "closed"` anatomy 变体、不动 shipped 常量；`titleProblem` 的读数底写明为 `stripFences` 之后的正文（围栏内 `# ` 行不计入）并给邻居夹具；`SKILL_ANATOMY.wording.headingKindRule` 与 h3 收窄同批改写为「`## Node Definitions` 段内的 `### `」；新增跨相位 disposition（§3.3 + Constraints）：P2 迁移 `cdd-dev` 时退役 ⑲ 臂并连同其 roster 一起删，canonical 文本接管；`Rejected approaches` 的「独立 fixture 目录」一条改正 `grep-sweep-regression` 扫描根的事实（通用 token 组读 `packages/**/*.md`） | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.4 | 2026-12-13 | 评审第 3 轮五条发现收口：臂 (c) 的行类型补 `applies` 一列（`static familyEquality(rows: readonly { skill, discipline, applies, rule, reason, authority }[])`），豁免臂因此可把「`Applies to` 不同」作为喂进去的差异而证；`check()` 的定位并验收项限定到「这四条臂」（其余各族判定留在体内不重构），stage-aware 的 `missing public section` 判落成 `static publicSectionProblem(src, anatomy)`，`closed` 半由夹具可达；`title` 域按 `frontmatterProblem` 先例落成 `static titleProblem(src, anatomy)`，两条 label（缺行 · 多于一行）；`words:` 第三源改正为 `capsule.keys` 三行从 `capsule.slots` 选出的标签加冒号，`summary` 的排除因此是派生不是手写例外；成对夹具形态改「五个公共段（含 `## Disciplines`）」并写明被审纪律块写在 `## Disciplines` 里 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.3 | 2026-12-13 | 评审第 2 轮八条发现收口：`disciplines` 落 `sectionRegistry.public`（charter ① 的公共段），`missing public section` 判做成 stage-aware（`seeded` 不产 finding、`closed` 产出）；臂 (c) 的入口改为吃派生的分区行（`static familyEquality(rows)`），`check()` 定位改为「遍历 · 派生 · 聚合、自己不作判」，其余三条臂仍吃源码；orphan 判据的前提改正（它读反引号标题集），收窄动作标为行为中性；`Applies to` 的节点集写明为 rect 与 diamond 两类标签，两张试点表补 `Applies to` 一列（`cdd-close` 三条绑四个节点、`finish-gate` 只绑 `finish?`、`cdd-docs-fix` 一条绑四个节点）；`disciplineStage` 位置钉为 `SKILL_ANATOMY` 顶层键、与 `sectionRegistry` 同级；删「顺序固定」（四字段只判在场）、删 `--dry-run` · `--force` · `--harness` 举例只留派生句、删「会被 `no-bare-functions` 一类探针扫到」半句 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.2 | 2026-12-13 | 首轮评审十条发现收口：纪律标题按段收窄（`unregistered ### heading(s)` 与 orphan 两条 h3 判据只扫 `## Node Definitions` 段）；四字段的在场判立为独立判据、不扩臂名集合；顶层键统一拼写为 `disciplineStage`；`words:` 派生四源改正（排除三句 `WORDS.inFlight.recovery` · `capsule.statuses` 的六个值 · `summary:` 不进集合 · 第四源写成 `scope: "dispatch"` 的命令旗标）；未迁移 **五份** · **五个** family 两处算术；每条臂的入口立为 `static` 判据，成对夹具脱离 `SKILL_DIRS`；臂 (d) 补 `words:summary:` 违规臂与 `status:` / `handoff:` 邻居臂 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.1 | 2026-12-13 | 设计会话收敛（枚举十条 · grilling 八裁定）：一个段 `## Disciplines` 与四字段 grammar；四条臂各有洞（标题闭集 · `Applies to` 双向 · 同 family 相等 · 成员归属）；`stage` 一个开关两态，本相位落 `seeded`；`# ` 标题域只声明区间、BLOCK 属 P3；两个声明表（family 键为标题原文 · 成员四类含 `words:` 派生前缀）；两份试点与三条 family 的 canonical 文本归属；成对夹具 inline。 | [human] · perch-orchestrator（kairos:cdd-design） |
