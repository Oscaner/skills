---
title: 技能骨架 v2（Skill Anatomy v2）— Charter Spec
doc-type: charter
date: 2026-12-13
slug: 2026-12-13-skill-anatomy-v2
author: "[human] · perch-orchestrator（magpie）（kairos:cdd-design 元层裁定 → 独立整体注册）"
---

## Document scope

Charter only, zero implementation detail. 本程序收口 `SKILL.md` 骨架的一项结构缺口：**跨节点纪律没有有类型的槽位**。七份技能各自把纪律叠进一个无名前导段落，于是同一纪律有多份拷贝、没有共同的家、不能按 `路径#锚点` 被引用；引擎印过的事实被复述成句子，而不是指向声明面。前导段落是这条缺口的**落点**，不是缺口的本体 —— 缺口是「没有别处可放」。

主体是 `#668`。程序的面只有两个：**段集 v2**（给跨节点纪律一个有类型的槽位）与**四条结构臂**（`(a)` 标题闭集 · `(b)` `Applies to` 双向 · `(c)` 同 family 相等 · `(d)` `Authority` 成员归属）。两件事各由一条臂判：「一条纪律只写一次」由臂 (c) 的字节等式判，「引擎事实是词表成员」由臂 (d) 判；`Applies to` 自身的两个方向（值点名本技能的一个节点 · 每个派发面节点被至少一条纪律点名）都由臂 (b) 判，每条纪律标题有 family 行由臂 (a) 判。`emit` 生成共享子句块**不在册**，它的前置问题（`SKILL.md` 是手写还是生成物）属于发布接线，不属于本程序。

**Charter approval is not equivalent to any phase started（GATE）**——各 phase 串行执行，顺序 = 注册序；本程序的依赖格只写串行所需的硬边。

## File paths

列类：`Artifact` · `Path` 两列均为 identity；本表无 measurement 列。

| Artifact | Path |
|---|---|
| Charter | `charters/2026-12-13-skill-anatomy-v2-charter.md` |

文件名不是身份，判身份只读 `slug:`；相位 spec 与 plan 的文件名随各自注册日取 —— 反查用 `cdd board --spec <path>`，规范本体住 `AGENTS.md`。

## Program charter

### Goal

**① 段集 v2。** `SKILL_ANATOMY` 增一个**公共段** `## Disciplines`（可为空：有派发面的技能必须被至少一条纪律覆盖，没有派发面的技能不被要求覆盖，但它自己的跨节点规则仍是一条纪律）：每条纪律一个 `### ` 标题，四个字段 —— `Applies to`（它绑的节点，不参与臂 (c) 的等式）· `Rule`（授权对象或禁止项）· `Reason`（为什么）· `Authority`（声明面成员表里的一个类型化成员，四类见 ③）；`Rule` · `Reason` · `Authority` 三者进同 family 等式。自由前导段落作为一类被禁止：front-matter 围栏之后、首个 `## ` 之前只允许**一行** `# ` 标题，其余非空文本出现即 BLOCK，缺 `# ` 行本身也红 —— 程序介绍归 front-matter `description`，那段自由散文面不再复活；`# ` 行作为骨架的一个成员由 P1 声明（`SKILL_ANATOMY` 的标题域），本文件只写它的存在与它对 BLOCK 区间的作用。

**② 四条结构臂。** (`a`) 标题闭集：`### ` 级的纪律标题必须在 `SKILL_ANATOMY` 的 `disciplineFamilies` 行集（`### 标题 → family`）里有一行，无行者红；(`b`) `Applies to` **双向**：每个 `Applies to` 的值必须点名本技能 digraph 里的一个节点（节点存在判），且 `Do` 块中出现引擎调用形状 `cdd-engine@latest (implement|review|fix)` 的节点（派发面）必须被至少一条纪律点名（覆盖判），两向缺一即红；(`c`) 同 family 等式：凡带同一 family 纪律的技能，该纪律的 `Rule` + `Reason` + `Authority` 三个字段的字节必须相同 —— 分区由声明面派生，作者没有退出通道；`Applies to` 豁免该等式，它点名的是本技能自己的节点，它的两个方向都由臂 (b) 判；(`d`) `Authority` 成员归属：`Authority` 的值必须属于声明面成员表里的一个类型化成员（成员分类见 ③），闭集外的值红。

**③ 引擎事实成为词表成员。** `Authority` 的值必须属于声明面成员表里的一个**类型化成员**；散文不复述引擎措辞，读者义务留下、引擎措辞删掉。可机制化的只有「这个值属于一个已声明的成员」这一半 —— 这一半就是臂 (d)，删哪一句是阅读面的判决。闭集里没有「无权威」这一格，成员分四类 —— 引擎词表 token · `failure-modes:self`（指本技能自己的 Failure Modes 表）· `human-gate`（指人的决定）· `procedure:self`（指纪律自身的 `Rule` 就是本技能程序的来源，指称面是本技能的程序与节点集）；`cdd-close` 的 `Finish is the terminal gate` 取 `human-gate`，`Failure face` 取 `failure-modes:self`，`cdd-design` 的 `Position discipline` 与 `Write boundary` 取 `procedure:self`。**`procedure:self` 不是缺省**——它与 `failure-modes:self` 一样是一条断言，不是「无权威」的代号：一条纪律若其 `Rule` 能指向引擎印出的那一行，却写 `procedure:self`，那是阅读面的 finding。成员表由 P1 的 spec 落在声明面，本文件只写它存在与它的四类。

### Non-goals

- **不立 `## Contract` 五槽。** 它的槽值仍是散文，只把前导段落改名，还多留一个洞（纪律被写进 `Contract` 槽里）。段集只有一段。
- **不做 `emit` 生成共享子句块。** 单独立项；本程序只到「等式可判」，七份拷贝由发行形态决定，不去掉。
- **不给 `Rule` / `Reason` 设形态约束。** 不判句数、不判长度上限、不判句式 —— 句数上限可被压缩满足，语义只能阅读。**四字段的「非空在场」不属于形态约束**：一个字段可以短、可以长、可以写得难看，但必须写了；空值与「没写」在读者眼里是同一件事，所以空值是一条在场判的 finding。这一格由 P1 的在场判承担，不是本行禁止的那种「拿长度冒充身份」。
- **不动既有骨架的其余成员。** digraph 的三类节点与 `NEXT-LOOP` 两条出边的固定短语 · `Do/Read/Exit/Fail` 四元素 · 闭集 roster · 节点/边上限 15/17 · consumer purity · front-matter 真 YAML · 端点 `BLOCKED` 约定，一条都不改。
- **不变更方法论。** 流程语义不动，版本级仍判 minor。

### Cross-cutting

- **一段，不是两段。** 跨节点纪律与「invocation form · cost · read order」共用一个槽位：后者各写成一条 discipline，`Applies to` 只点名本技能的节点，它的两个方向（节点存在 · 派发面覆盖）都由臂 (b) 判。一个散文面，一个可判的覆盖关系。
- **`Authority` 是 key，不是句子，也不是源码路径。** 技能里写引擎源码路径违 consumer purity（消费者装的是包，没有 monorepo 布局），且该形状已被探针钉在零命中；指向不可解析的家等于没有家。
- **纪律 family 的成员表住声明面。** 纪律标题到 family 的成员表住 `SKILL_ANATOMY` 的 `disciplineFamilies` 键（`### 标题 → family`），分区由它派生；`SkillRosterRow.family` 仍是技能 digraph 的家族，两个概念不共用名字。技能自填 `Family:`（尤其 `Family: none（…）`）是退出通道，不作为逃生阀。
- **分期迁移合法，永久豁免不合法。** 前导段落在迁移期仍合法，BLOCK 在最后一个相位落 —— 它有终点，所以不是通道。
- **审批门在每个 slug 只停一次。** 一次批准授权的是引擎 `next:` 指名的那一轮（不是每一轮，也不是文档的终态）；首个 dispatch 之后，循环的每一次 hop 都由 `next:` 驱动，不再回头要批准。三份 `Approval gate` 今天同时写着 `before the first … dispatch` 与 `an approval buys one dispatch` —— 前者说停一次，后者可读成停每一次。P2 把这条并在它的 family 纪律里一次说清。
- **能判的只有结构。** 四条臂判的全是结构：臂 (a) 判纪律标题在 `disciplineFamilies` 里存在，臂 (b) 判 `Applies to` 的两个方向（值点名本技能 digraph 里的一个节点 · 每个派发面节点被至少一条纪律点名），臂 (c) 判同 family 的三个字段字节相等，臂 (d) 判 `Authority` 的值属于已声明的成员表 —— 覆盖的候选由 `Do` 块的引擎调用形状派生，判的是点名这个关系；四条都不是句子含义。「这条纪律是否授权了引擎授予的那一轮」仍然只能由 `cdd-docs-review` 的阅读面判。
- **每条规则留成对夹具**：违规必报 · 邻居沉默；零候选那一臂是生产者的义务，不是消费者的。
- **版本级以方法论契约为准**：CDD 流程语义不变 ⇒ changeset 判 **minor**，即使消费面字节破坏。

## Issue inventory

列类：`Phase` · `Issue (ref)` 为 identity，`Title summary` 为 narrative；本表无 measurement 列。

| Phase | Issue (ref) | Title summary |
|---|---|---|
| P1 | #668 | 重新设计技能骨架：给跨节点纪律与引擎事实各一个类型化槽位，并消灭七份技能之间的同句漂移 |

`#668` 是问题陈述与测量，承担设计细节、不承担裁定权。它的五项建议已被本程序改判：`## Contract` 五槽出册（见 Non-goals）· 技能自填 `Family:` 出册（见 Cross-cutting）· `Authority` 由可解析的 `路径#符号` 改为词表 key（见 Goal ③）· `emit` 生成共享子句块出册（见 Non-goals）· 六步迁移序收成三相（见 Phase inventory）。细节以本文件为准。

## Phase inventory

列类：`#` 为 identity，`Conclusion` 为 narrative，`Phase` · `Design spec` · `Implementation plan` · `Record` · `Dependency` 五列为 identity；本表无 measurement 列。

| # | Phase | Conclusion | Design spec | Implementation plan | Record | Dependency |
|---|---|---|---|---|---|---|
| P1 | 契约与检查面（`## Disciplines` 段 · 四条结构臂 · 两份试点） | 待交付：引擎的骨架契约多一个有类型的段与四条可判的臂（节点存在判与成员归属判是 P1 的交付：臂 (b) 的第二向与臂 (d)），且两份试点先证明段集不误伤 —— `cdd-docs-fix` 的验收是「一条 discipline、零派发面覆盖要求」（它没有派发面，不被要求覆盖，但它的跨节点规则仍落成一条纪律），`cdd-close` 的四条子句拆进 `Disciplines`。**已交付**：声明面多一个段键与两个表、四条可判的臂、三条在场/存在判据、h3 按段判；两份试点迁移，前导段落归零；`disciplineStage` 仍为 `seeded`。五波 × 13 提交，102 条 finding 全数处置（0 驳回） | ✔ [design](docs/kairos/specs/2026-12-13-skill-anatomy-v2-p1-design.md) | ✔ [plan](docs/kairos/plans/2026-12-13-skill-anatomy-v2-p1.md) | [p1](docs/kairos/records/p1.md) | ‖（无硬依赖 —— 本程序第一相） |
| P2 | 三份编排型技能（`cdd-dev` · `cdd-plan` · `cdd-spec-writer`）+ `cdd-close` 的 canonical 补句 | 已交付：三份编排型技能迁入 `Disciplines`（六条共享标题各一份 canonical，字节全族相同；实例住各节点）、`cdd-close` 补两处读者义务、`Output contract` 只留三条读者义务、`Approval gate` 的停次一次说清、⑲ 臂退役并由零命中臂接替。四波 9 提交，实现层仅 1 条 finding（落在编排者自己的文档上） | ✔ [design](docs/kairos/specs/2026-12-13-skill-anatomy-v2-p2-design.md) | ✔ [plan](docs/kairos/plans/2026-12-13-skill-anatomy-v2-p2.md) | [p2](docs/kairos/records/p2.md) | depends-on P1（hard：段集与臂由 P1 立，本相只在其上迁移） |
| P3 | 收尾（`cdd-design` · `cdd-docs-review`）+ 前导段落转 BLOCK | 已交付：`disciplineStage` 翻 `closed`（`## Disciplines` 对七份必须存在）、前导段落 BLOCK 落地（`titleProblem` 第四条 label）、最后两份技能迁入（`cdd-design` 五条 · `cdd-docs-review` 七条，两张内容表拆成 `## Invariants` 行）、六处既有 pin 重锚、`AGENTS.md` 一句。终态：七份零前导段落 · 37 条纪律 · 16 个 family | ✔ [design](docs/kairos/specs/2026-12-13-skill-anatomy-v2-p3-design.md) | ✔ [plan](docs/kairos/plans/2026-12-13-skill-anatomy-v2-p3.md) | [p3](docs/kairos/records/p3.md) | depends-on P2（hard：P2 迁完三份编排型技能；P1 的段集与 BLOCK 臂经 P2 传递） |

## Boundary rules

- 每 phase 完整 brainstorm → plan → dev 闭环；**serial-phase 硬门**是设计流程的登记门（`cdd-design` 的 `phase-registered?` 节点：注册 phase 的 hard-dependency 前驱 Design spec ≠ Done 时不放行 grilling）—— 它是编排者的规则，不是引擎的拒绝；引擎对依赖格只判 target 在册。若要让引擎拦住，那是一条新的引擎判据，须由某个相位的 spec 立。
- **验证面的归属**：臂由成对夹具判（违规必报 · 邻居沉默），散文语义由 `cdd-docs-review` 的阅读面判，生成物一致性只经 `emit:check`。规定本体住 `AGENTS.md`，此处只留指针。
- **边界的划法**：按消费者划，不按路径划 —— 本程序的消费面是 `packages/kairos/skills/**` 与其探针、`SKILL_ANATOMY`、README family 与 `AGENTS.md`。
- **相位开工的两件初始化**：特性分支（`feat/<phase>`）与 `base.json`（`cdd base set --source plan-field`）。特性分支是**本程序的工作分支约定** —— 由编排者建，由 `--type branch` 的 diff 面消费（`origin/<BASE_BRANCH>..HEAD`）；它不是引擎的前置条件，引擎不读当前分支名，`BASE_BRANCH` 取自 base artifact。所以 `BASE_BRANCH · empty-value` 只留给 base artifact 缺席：在基线上开工不会被这一格拦住，wave 与 branch 的派发照常发生，branch review 的 diff 落空集而无人接住。要让引擎拦住「在基线上派发」，那是一条新的引擎判据，须由某个相位的 spec 立，不属于本 Boundary 句。
- **引擎命令是状态机，不是开关**：`--cutover` 只在 stale holder 或 `drift ∧ pending-fix` 时有效；`--dry-run` 判的是同一套门，只是不写、不占轮次；`implement --tasks` 是波次事务，波未闭合不能回补。
- **回填纪律**：需求变更在 phase 中发生时，受影响 phase 的 Conclusion / Record / Dependency 三格随同一次写入同步；回填是独立改动（单独提交），不与实现混在一个提交里。

## Constraints

- **本程序的来源**：`#668` 的度量与本文件 `### Goal` / `### Non-goals` / `### Cross-cutting` 的裁定（理由随各相位的 record 落）。**读数不住本文件** —— 一次测量会随下一次提交过期，本文件只留方向：七份技能的无名前导段落大于两张规则表之和，且同一纪律在七份里没有共同的家。复算读数需要时读 issue 或重测，不抄进契约。
- **`Authority` 的闭集来源**：声明面的成员表 —— 四类类型化成员（见 Goal ③），其中只有「引擎词表 token」一类来自引擎的词表。具体符号由 P1 的 spec pin，本文件不写路径。
- **语言纪律**：内部 `docs/kairos/**` 中文；消费面 `packages/kairos/skills/**` 英文主源，无中文镜像。
- **消费者形态**：安装的是包，没有 monorepo 布局 —— 所以技能里不出现引擎源码路径，也不出现引擎内部符号名。
- **文档身份的判法**：`slug:` 是唯一身份；`doc-type` 是闭集成员；路径是派生面。
- **段集的成员由一处声明**：`## Disciplines` 是**公共段**（可为空；有派发面的技能必须被至少一条纪律覆盖，没有派发面的技能不被要求覆盖），加段不需要第二处登记 —— 段集、臂与纪律 family 表同住 `SKILL_ANATOMY`。

## Maintenance

- 三表随每 phase 回填：Issue inventory（新 anchor 一行）· Phase inventory（design / plan 两格状态 + 依赖格）· Change history（版本行逐 phase 追加）。
- **Charter only**——无任务清单；phase 细节归 phase spec。策略转向先回填本 charter 再议实现。
- 决策的理由住各相位的 record，本文件只留一行的断言；一行说结论，记录说理由。
- **历史只增不改**：已落的行不回头重写。

## Change history

列类：`Version` · `date` 为 identity，`summary` 为 narrative，`author` 为 identity；本表无 measurement 列。

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-13 | **立项**：段集 v2（一个条件段 `## Disciplines`，四字段）+ 三条结构臂（标题闭集 · `Applies to` 完备由 `Do` 块的树域动词派生 · 同 family 等式）+ `Authority` 词表化；三相串行（契约与检查面 → 三份编排型 → 收尾与 BLOCK）；两项出册（`## Contract` 五槽 · `emit` 生成共享子句块）。 | [human] · perch-orchestrator（kairos:cdd-design 元层裁定 · 2026-12-13） |
| v0.2 | 2026-12-13 | **回填（评审第 1 轮 in-band）**：审批门的停次登记为本程序的范围 —— 每个 slug 只停一次，其后 hop 由 `next:` 驱动；P2 的结论格与 Cross-cutting 同批记上，来源是该门自己 `D1` / `D8` 的裁定与散文里两句可能的读法。 | 编排者（cdd-spec-writer 回填） |
| v0.3 | 2026-12-13 | **修复（评审第 1 轮）**：同 family 等式收成 `Rule` + `Reason` + `Authority` 三个字段，`Applies to` 豁免、由臂 (b) 的覆盖与节点存在守住；`## Disciplines` 由条件段升为公共段（可为空），BLOCK 判据改为 `# ` 行后零非空文本、引言归 front-matter `description`；`Authority` 闭集不收裸 `none`，只收引擎词表 token · `failure-modes:self` · `human-gate` 三类类型化成员；派发面由树域动词收成引擎调用形状 `cdd-engine@latest (implement\|review\|fix)`；纪律 family 单独立键 `disciplineFamilies`，与 `SkillRosterRow.family` 分名；四张表各自声明列类且无 measurement 列；Issue inventory 的改判逐项列出五项。 | 编排者（cdd-docs-fix） |
| v0.4 | 2026-12-13 | **修复（评审第 2 轮）**：结构臂由三条改为四条并逐条命名 —— (a) 标题闭集 · (b) `Applies to` 双向（节点存在判 + 派发面覆盖判）· (c) 同 family 相等 · (d) `Authority` 成员归属；`## Document scope` 的臂括号、Goal ②、Goal ③（「可机制化的只有这一半」指认为臂 (d)）、`### Cross-cutting` 的两处臂句与 P1 结论格同批改口；`Authority` 闭集加第四类类型化成员 `procedure:self`（指纪律自身的 `Rule` 是本技能程序的来源），并写它的禁用面：能指向引擎印出的那一行却写 `procedure:self` 是阅读面的 finding；特性分支改写为本程序的工作分支约定，`BASE_BRANCH · empty-value` 只留给 base artifact 缺席；`## Constraints` 的来源句删「本会话」与「十二项」两个坐标，改指本文件的 Goal / Non-goals / Cross-cutting 裁定。 | 编排者（cdd-docs-fix） |
| v0.5 | 2026-12-13 | **修复（评审第 3 轮）**：`### Goal ①` 的字段表注文改成与 ③ 同一句 —— `Authority` 是声明面成员表里的一个类型化成员（四类见 ③），删掉「引擎权威的词表 key」；同一段的自由前导段落 BLOCK 判据把区间锚到 front-matter 围栏、把「一行 `# ` 标题」写进同一条判据的域，缺 `# ` 行本身红，并写明 `# ` 行作为骨架成员由 P1 声明；`## Boundary rules` 的 serial-phase 句改写成设计流程的登记门（`cdd-design` 的 `phase-registered?` 节点），写明它是编排者的规则而非引擎的拒绝、引擎对依赖格只判 target 在册，引擎侧拦截须由某个相位的 spec 立。 | 编排者（cdd-docs-fix） |
| v0.6 | 2026-12-13 | **回填 `### Non-goals`（P1 规格评审第 6 轮 F3）**：`Rule` / `Reason` 的禁令从「不判字节」改为「不判句数 · 不判长度上限 · 不判句式」，并把「四字段的非空在场」明确排除在外 —— 空值与「没写」在读者眼里是同一件事，所以它是一条在场判的 finding，不是被禁的形态约束。撤掉这一格会重开「一条 `- **Rule**: ` 空值的纪律四臂全过」的洞。 | 编排者（cdd-spec-writer 回填） |
| v0.7 | 2026-12-13 | **回填 P2 结论格（P1 规格评审第 6 轮 F7/F8）**：跨相位退役落进 P2 的注册义务 —— `cdd-dev` 的 `Output contract` 不再逐行拼出 `CDD_BLOCKED_GATES` 的 gate 行 roster，`skill-surface-consistency` 的 ⑲ 臂随它一起退役，同批落一条「roster 零命中」的臂。P1 的 spec 只引用这一格，不复述它 —— 一条契约义务不能只挂在一份别的相位的文档上。 | 编排者（cdd-spec-writer 回填） |
| v0.8 | 2026-12-13 | **P1 设计规格闭合**：`docs/kairos/specs/2026-12-13-skill-anatomy-v2-p1-design.md` 经九轮评审收口（`fixed 57`，无驳回），Phase inventory 的 Design spec 格随之转 Done。九轮里反复收的是同一个病：**枚举 vs 派生** —— `check()` 的族普查与 `words:` 的成员清单先后退役，判据改成一句性质（集合由声明面导出 · 读数由探针断言 · 本文件不列成员）；`titleProblem` 的一条判据两个谓词收成一个。 | 编排者（cdd-spec-writer） |
| v0.9 | 2026-12-13 | **P1 闭合**：五波落地（声明面 · 三判据 · 四臂 · 两份试点 · 发行），分支终审两轮收口，`pnpm run validate` exit 0 · `emit:check` fresh；Phase 行的 Design spec / Implementation plan 两格转 ✔、Record 格指向 `docs/kairos/records/p1.md`。评审合计 102 条 finding（设计 13 · 规格 58 · 计划 18 · 实现 7 · 分支 6），零驳回；三处与计划的差异与一条被杀尝试的处置记在该记录。 | 编排者（cdd-close） |
| v1.0 | 2026-12-14 | **P2 范围补登**：`cdd-close` 的 `Invocation discipline` 要补一句「拒绝行点名持有者」—— 它是 `invocation-discipline` canonical 的字节基准，而那条义务今天只住在 `cdd-dev` 的前导段里。因此 P2 的写面从三份技能扩到四份，Phase 行的范围同批补上（规格评审第 1 轮 F7：相位超出了注册行）。 | 编排者（cdd-spec-writer 回填） |
| v1.1 | 2026-12-14 | **P2 闭合**：四波落地（五行 family · 四份技能一次迁移 · ⑲ 退役与零命中臂 · 发行），分支终审两轮收口，`pnpm run validate` exit 0；Phase 行的三格指向交付物。评审合计 51 条 finding（设计 13 · 规格 21 · 计划 16 · 波 1 · 分支 2），零驳回；四条落在已冻结任务块上的差异登记在 `docs/kairos/records/p2.md`。 | 编排者（cdd-close） |
| v1.2 | 2026-12-14 | **P3 范围改准**：P3 行原写「`AGENTS.md` 与 `packages/kairos/README.md` 随同改口」，而树上 README（106 行）没有一句谈骨架或前导段落 —— 零命中。P3 行因此改成「`AGENTS.md` 加一句；README 零命中不改」，与规格 §6 的普查一致（规格评审第 1 轮 F6）。 | 编排者（cdd-spec-writer 回填） |
| v1.3 | 2026-12-14 | **P3 闭合 —— 程序完成**：四任务两波落地（`closed` 翻转 · BLOCK 并入 `titleProblem` · 两份技能迁移与两张表拆行 · 六处 pin 重锚 · `AGENTS.md` 一句 · 发行），分支终审两轮收口，`validate` exit 0。评审合计 97 条（设计 13 · 规格 55 · 计划 20 · 波 3 · 分支 6），零驳回；三处落在冻结块上的差异与两次 `contract-violation` 的处置记在 `docs/kairos/records/p3.md`，触发点缺口已开 `#675`。三期总量 252 条。 | 编排者（cdd-close） |