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

`packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY` 增一个段键 `disciplines`，与既有四项同住 `sections`（`flowDigraph` · `nodeDefinitions` · `invariants` · `failureModes`）。段内的单位是**纪律**：一个 `### ` 标题（纪律标题本身），下面四个字段，顺序固定：

- `- **Applies to**: ` · `- **Rule**: ` · `- **Reason**: ` · `- **Authority**: `

四字段的形态由 `disciplineElements` 声明（照 `nodeElements` 的既有形状，一处声明、探针从它读）。**空段合法** —— 一份没有跨节点纪律的技能写 `## Disciplines` 后直接接下一段，不写占位行。

`Applies to` 的值是一组节点名（本技能 digraph 里的 `### ` 标题，反引号包住，`·` 连接）；`Rule` 与 `Reason` 是无形态约束的散文 —— 不判句数、不判字节、不判句式。

**标题形态按段收窄。** 今天有两条判据扫全文的每一条 `### ` 行：`headingKinds.nodeName` 的节点标题闭集（`unregistered ### heading(s)`）与「orphan `### ` section with no digraph node」。纪律标题不带反引号、也不是 digraph 节点，所以这两条都收窄为**只扫 `## Node Definitions` 段**：该段的 `### ` 仍套节点标题形态（`### ` 后跟一个反引号包住的节点名），`## Disciplines` 段的 `### ` 是纪律标题，它的合法性由臂 (a) 对 `disciplineFamilies` 判，不由节点闭集判。收窄而不是加第二个全局 kind —— 给全局添一种 kind 会让 `### foo` 在任何段都合法，把「哪一段允许哪种标题」这个结构事实换成一个更弱的全局允许表。

#### 1.2 `disciplineStage`：一个开关，两态

同一处声明里加一个顶层键 `disciplineStage: "seeded" | "closed"`（它与 `sections` 同级，不塑进段行 —— 段行只有 heading 与 requiredCarriers 两个字段）：

- `seeded` —— 四条臂只判**带 `## Disciplines` 段**的技能；前导段落不判。
- `closed` —— 段必在（可空）；前导段落必须满足 1.3 的区间。

翻转属 P3，本相位只落 `seeded`。**这不是 per-skill 标记**：七份技能不各带一个迁移位，状态只有一个，且它有两个值、没有第三个 —— 一份技能不能靠改自己的字段留在 `seeded`。

#### 1.3 `# ` 标题域：只声明区间，不启用

骨架增一个标题成员：`headingKinds.title: { pattern: "^# .+$" }`（与 `headingKinds.nodeName` 并列，不新开键）—— 一份 `SKILL.md` 在 front-matter 之后必须有**恰好一行** `# ` 标题，它是首个 `## ` 之前唯一允许的非空文本。

本相位只声明这个成员并判它的存在（缺行红）。「其余非空文本即 BLOCK」这一半的启用属 P3：`seeded` 期五份未迁移技能的前导段落仍合法。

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

- `words:<token>` —— 引擎印给读者的那个词。成员集合**派生**，四个来源相加：
  - `packages/cdd-engine/src/surface/words/words.ts#WORDS` 的 `capsule.stations`（`next:` · `reason:` · `CDD_BLOCKED:` · `CDD_WARN:` · `CDD_CLI_MISSING:`）
  - `capsule.statuses` 的六个值（`APPROVED` · `BLOCKED` · `CHANGES_REQUESTED` · `REVIEW_FIX` · `TIMEOUT` · `UNREAD`）—— 不要借 `StopWord`：那是另一个七词集合，且不含 `APPROVED`
  - `capsule.slots` 中**以 `<label>: ` 形态渲染**的那些标签加冒号，读到的是 `status:` 与 `handoff:`。`summary` 是 capsule 的**内容格**：引擎原样印一行、无 label、无冒号，所以 `summary:` 是引擎从不打印的词，**不进集合**
  - `CLI_COMMANDS` 中 `scope: "dispatch"` 的命令所声明的每个旗标 —— 判定从 `surface/commands/declare.ts` 读出，不是一张手抄清单；`--cutover` 因此是合法实例（它属于 `implement` / `review` / `fix` 的派发面），而 `--dry-run` · `--force` · `--harness` 一类 program-scope 旗标不属此源

  **`WORDS.inFlight.recovery` 三句不进集合** —— 它们是句子，不是词。（`capsule` 一族没有 `recovery` 成员。）
- `failure-modes:self` —— 指本技能自己的 `## Failure Modes` 表。
- `human-gate` —— 指人的决定。
- `procedure:self` —— 指纪律自身的 `Rule` 就是本技能程序的来源；指称面是本技能的程序与节点集。它不是缺省：一条 `Rule` 能指向引擎印出的那一行却写 `procedure:self`，是阅读面的 finding，不是臂 (d) 的 finding。

### 2. 四条臂

四条臂都实现在 `packages/kairos/tests/skill-anatomy.test.ts#SkillAnatomyCheck`（纯分析器，`analyzeSkill(name, src)` 吃字符串），声明面在 anatomy，探针不第二处登记。finding 的 label 以臂名开头 —— `arm (a): …` · `arm (b) existence: …` · `arm (b) coverage: …` · `arm (c): …` · `arm (d): …` —— 「红在哪一臂」由 label 承担。

**每条臂的入口是一个 `static` 判据。** 一条臂落地为 `SkillAnatomyCheck` 上的一个 `static` 方法（先例 `static frontmatterProblem(src, anatomy)`），签名是「一段 `SKILL.md` 源码 + 声明面 → findings」：`check()` 逐条调用同一批 `static`，自己只负责遍历 `SKILL_DIRS` 与聚合。成对夹具因此不必经过楼面 —— 它直接调用那个 `static`，判的是这段字符串在这条判据下的输出，与 `check()` 判楼面走的是同一份实现，不是第二份。

#### 2.1 臂 (a) 标题闭集

每个 `### ` 纪律标题必须在 `disciplineFamilies` 有一行；无行者红。`seeded` 期只判带段的技能。

#### 2.2 臂 (b) 双向

- **存在向**：`Applies to` 的每个值必须点名本技能 digraph 里的一个节点（`### ` 标题集）。
- **覆盖向**：`Do` 块中出现**引擎调用形状** `cdd-engine@latest (implement|review|fix)` 的节点是派发面节点，必须被至少一条纪律的 `Applies to` 点名。

两向缺一即红。形状本身排除了两类误命中，不需要第二张排除名单：import 一个 procedure（`/kairos:cdd-docs-review`）不是引擎调用，否定句里的裸动词（`no review self-loop`）没有引擎调用形状。

#### 2.3 臂 (c) 同 family 相等

分区由 `disciplineFamilies` 派生：凡带同一 family 纪律的技能，该纪律的 `Rule` + `Reason` + `Authority` 三个字段的字节必须相同。比较对象是**字段值**（去掉 `- **Rule**: ` 前缀与首尾空白后的字节），不是整行文本。`Applies to` **豁免** —— 它点名的是本技能自己的节点，它的两个方向都由臂 (b) 判。

`seeded` 期分区只含已迁移的技能；本相位的五个 family 各只有一个成员，所以臂 (c) 在本相位**没有成员对**，它由成对夹具证明，不由楼面证明。这不是零候选：夹具即它的成员。

#### 2.4 臂 (d) 成员归属

`Authority` 的值必须落在 `authorityMembers` 之内：以 `words:` 开头时，中段必须属于 1.4 的派生集合；否则必须是三类字面量之一。前缀不认与中段不在集合里是两条不同的 finding（前缀错 → 形态 finding；中段不在集合 → 成员 finding）。

#### 2.5 四字段的在场判（不是第五条臂）

四臂之外还有一条**元素在场**判，它不扩臂名集合。它与既有 `nodeElements` 的「node 缺 `**Do:**` 元素」是同一类：**在场**不是一条**关系** —— 闭集 · 双向 · 相等 · 成员归属才是关系，所以这一条不叫臂。判据是 `disciplineElements` 声明的四个字段（`Applies to` · `Rule` · `Reason` · `Authority`）逐条在纪律块内出现，缺一即红，label 照 node 那条的句式写成 `discipline `<title>`: missing its **Authority** field`（字段名换成缺的那一个）。

声明了 grammar 而不判它，就是给「A gate that passes because it does nothing」留一格：一条只写 `Applies to` 与 `Rule` 的纪律四臂全绿 —— 臂 (a) 标题有行 · 臂 (b) 两向照常 · 臂 (c) 空字节等式平凡成立 · 臂 (d) 无值可判 —— 于是一份只声明不判的 `disciplineElements` 能把缺字段的纪律一路放绿到 P3。

#### 2.6 成对夹具

每条臂一对 inline fixture 字符串（违规 + 邻居），断言「这一臂红、另一臂不红」：夹具经 §2 的 `static` 判据调用，不经过 `SKILL_DIRS`；源码由本相位自选，不指向仓库里的任何文档。夹具必须能让 `analyzeSkill` 跑通（front-matter + `# ` 标题 + 四个公共段 + 一张 mermaid 块）。

在场判同样一对：缺 `Authority` 的红、四字段齐备的不红。臂 (d) 的违规 fixture 用 `Authority: words:summary:`（`summary` 是内容格、无冒号、不在派生集合），它的邻居是 `words:status:` 与 `words:handoff:` —— 后者同时是第三源的邻居臂。

### 3. 两份试点

#### 3.1 `cdd-close`：四条纪律与它们的 `Authority`

| 纪律标题 | family | `Authority` |
|---|---|---|
| `Invocation discipline` | `invocation-discipline` | `words:CDD_BLOCKED:` |
| `Dispatch boundary` | `dispatch-boundary` | `words:status:` |
| `Finish is the terminal gate` | `finish-gate` | `human-gate` |
| `Failure face` | `failure-face` | `failure-modes:self` |

`cdd-close` 的 `Do` 块不含引擎调用形状 ⇒ 它不是派发面，臂 (b) 的覆盖向对它不要求任何纪律；它的覆盖向由 `cdd-dev` 这一类在 P2 迁移后提供真实成员，本相位由夹具证明。

#### 3.2 `cdd-docs-fix`：一条纪律

`The division with the dispatch band` · family `band-division` · `Authority: procedure:self`。它的 `Do` 块同样零引擎调用形状，所以零覆盖要求 —— 本相位的验收是「一条 discipline、零覆盖要求」，不是「零纪律段」。

#### 3.3 canonical 文本的归属

本相位为它触碰的三个 family（`invocation-discipline` · `dispatch-boundary` · `failure-face`）立**一份 canonical 文本**：`Rule` 与 `Reason` 各一句，写成**读者义务**。判据是一个否定式而不是字数：正文**不枚举引擎产物** —— 不列 gate 行名、不列 `pid` / 命令 / 开始时间这类身份字段、不列 capsule 槽名的字面清单；引擎会印什么由 `Authority` 的词承担。`finish-gate` 与 `band-division` 是单例，搬原文，但同受这一判据约束（搬的时候把枚举删掉）。P2 迁移 `cdd-dev` / `cdd-plan` / `cdd-spec-writer` 时**采用同一份字节**，只写各自的 `Applies to`。先立一份的人拥有它 —— 否则 P2 一轮里同时做「迁移」与「重写已迁者」两件事。

### Acceptance criteria

- `packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY` — 声明面含 `disciplines` 段键、`disciplineElements` 四字段、`disciplineFamilies` 五行、`authorityMembers` 四类与 `title` 域，且 `disciplineStage` 的值为 `seeded`
- `packages/kairos/tests/skill-anatomy.test.ts#SkillAnatomyCheck` — 四条臂各有实现，各自是一个 `static` 判据且与 `check()` 共用；finding label 以臂名开头
- 元素在场判 — 缺任一字段的纪律红，label 形如 `discipline `<title>`: missing its **Authority** field`；四字段齐备的纪律不红
- h3 判据按段收窄 — `unregistered ### heading(s)` 与 `orphan ### section` 两条都只扫 `## Node Definitions` 段；两份试点迁入纪律段后 `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 仍绿
- 成对夹具 — 每条臂一条违规 fixture 与一条邻居 fixture，违规那条只红在本臂；夹具只调 `static` 判据，不经 `SKILL_DIRS`
- `arm (b) existence` — `Applies to` 值不存在时红
- `arm (b) coverage` — 夹具的派发面节点未被点名时红；`cdd-close` 与 `cdd-docs-fix` 因零派发面不红
- `arm (c)` — 同 family 两份夹具的 `Rule` 差一字节即红；`Applies to` 不同不红
- `arm (d)` — `words:` 中段不在派生集合时红（`words:summary:` 属此类）；`words:status:` 与 `words:handoff:` 通过；三类字面量各有一条通过 fixture
- `title` 域 — 缺 `# ` 行的夹具红
- `cdd-close` 与 `cdd-docs-fix` 的 `SKILL.md` — 前导段落为零（程序介绍在 front-matter `description`），纪律条数与 3.1 / 3.2 的表一致
- `pnpm run validate` — exit 0；两个包各一条 `minor` changeset

## Rejected approaches

- **per-skill 迁移标记**（roster 每行一个位）：七份各有自己的状态就是七个逃生位，与 charter 否掉的 `Family: none（…）` 同形。
- **手抄 `authorityTokens`**：第二个家，引擎改词时它不会跟着动；派生集合的读数来自 `WORDS` 本身。
- **裸 token 成员**（不加 `words:` 前缀）：命名空间靠「有没有冒号」区分，靠不住；前缀让「这是引擎印的词」成为断言的一部分。
- **独立 fixture 目录**（`tests/fixtures/skills/*/SKILL.md`）：要能过骨架自身的解析，且会被 `no-bare-functions` 一类探针扫到；`analyzeSkill` 吃字符串，inline 天然契合。
- **把 BLOCK 提前到本相位**：未迁移的其余五份技能立刻红，`validate` 在相位中途不可能绿；charter 已裁 BLOCK 属 P3。
- **本相位迁完七份**：与注册的相位切分冲突（P2 三份 · P3 两份）。
- **`authorityMembers` 允许一个纪律写多个成员**：`Invocation discipline` 的尾巴（`--cutover` 的接管）确实指着第二个面，但多成员会让臂 (c) 的等式对象变成集合比较，而本相位的取舍是「一个纪律一个成员」；这条留给 P2/P3 的评审若真的挡住再开。

## Constraints

- **声明面一处**：段键、四字段形态、family 表、成员表、标题域全在 `SKILL_ANATOMY`；探针从它读，不第二处登记，不手抄读数。
- **派生不手抄**：`words:` 的成员集合从 `WORDS` 与 CLI 声明面导出；任何一份手写字面清单都是漂移点。
- **消费面纯**：两份技能的文本不出现引擎源码路径、不出现引擎内部符号名（`grep-sweep-regression` 已把该形状钉在零命中）。
- **夹具拥有自己的名字**：fixture 自选 slug 与文件名形状，不指向 `docs/kairos/**` 里任何真实文档。
- **零裸函数**：臂实现是 `SkillAnatomyCheck` 的方法；需要静态面时按既有先例带一行 reason。
- **charter 是契约**：本相位不重开「一段 / 四条臂 / `disciplineStage` 两态 / 四类成员」；发现 charter 与树冲突时回填 charter 再改这里。
- **版本级**：消费面字节变化（技能文本与骨架契约）按 charter 的判据发 **minor**；`major` 不适用。
- **BLOCK 与 `closed` 的翻转是 P3 的交付**，本相位只保证它被声明、且 `seeded` 下整门绿。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.2 | 2026-12-13 | 首轮评审十条发现收口：纪律标题按段收窄（`unregistered ### heading(s)` 与 orphan 两条 h3 判据只扫 `## Node Definitions` 段）；四字段的在场判立为独立判据、不扩臂名集合；顶层键统一拼写为 `disciplineStage`；`words:` 派生四源改正（排除三句 `WORDS.inFlight.recovery` · `capsule.statuses` 的六个值 · `summary:` 不进集合 · 第四源写成 `scope: "dispatch"` 的命令旗标）；未迁移 **五份** · **五个** family 两处算术；每条臂的入口立为 `static` 判据，成对夹具脱离 `SKILL_DIRS`；臂 (d) 补 `words:summary:` 违规臂与 `status:` / `handoff:` 邻居臂 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.1 | 2026-12-13 | 设计会话收敛（枚举十条 · grilling 八裁定）：一个段 `## Disciplines` 与四字段 grammar；四条臂各有洞（标题闭集 · `Applies to` 双向 · 同 family 相等 · 成员归属）；`stage` 一个开关两态，本相位落 `seeded`；`# ` 标题域只声明区间、BLOCK 属 P3；两个声明表（family 键为标题原文 · 成员四类含 `words:` 派生前缀）；两份试点与三条 family 的 canonical 文本归属；成对夹具 inline。 | [human] · perch-orchestrator（kairos:cdd-design） |
