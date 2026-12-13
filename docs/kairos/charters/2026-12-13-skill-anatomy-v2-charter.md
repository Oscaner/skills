---
title: 技能骨架 v2（Skill Anatomy v2）— Charter Spec
doc-type: charter
date: 2026-12-13
slug: 2026-12-13-skill-anatomy-v2
author: "[human] · perch-orchestrator（magpie）（kairos:cdd-design 元层裁定 → 独立整体注册）"
---

## Document scope

Charter only, zero implementation detail. 本程序收口 `SKILL.md` 骨架的一项结构缺口：**跨节点纪律没有有类型的槽位**。七份技能各自把纪律叠进一个无名前导段落，于是同一纪律有多份拷贝、没有共同的家、不能按 `路径#锚点` 被引用；引擎印过的事实被复述成句子，而不是指向声明面。前导段落是这条缺口的**落点**，不是缺口的本体 —— 缺口是「没有别处可放」。

主体是 `#668`。程序的面只有两个：**段集 v2**（给跨节点纪律一个有类型的槽位）与**三条结构臂**（让「一条纪律只写一次」「引擎事实是词表成员」成为可判的关系）。`emit` 生成共享子句块**不在册**，它的前置问题（`SKILL.md` 是手写还是生成物）属于发布接线，不属于本程序。

**Charter approval is not equivalent to any phase started（GATE）**——各 phase 串行执行，顺序 = 注册序；本程序的依赖格只写串行所需的硬边。

## File paths

列类：`Artifact` · `Path` 两列均为 identity；本表无 measurement 列。

| Artifact | Path |
|---|---|
| Charter | `charters/2026-12-13-skill-anatomy-v2-charter.md` |

文件名不是身份，判身份只读 `slug:`；相位 spec 与 plan 的文件名随各自注册日取 —— 反查用 `cdd board --spec <path>`，规范本体住 `AGENTS.md`。

## Program charter

### Goal

**① 段集 v2。** `SKILL_ANATOMY` 增一个**公共段** `## Disciplines`（可为空：有派发面的技能必须被至少一条纪律覆盖，没有派发面的技能不被要求覆盖，但它自己的跨节点规则仍是一条纪律）：每条纪律一个 `### ` 标题，四个字段 —— `Applies to`（它绑的节点，不参与臂 (c) 的等式）· `Rule`（授权对象或禁止项）· `Reason`（为什么）· `Authority`（引擎权威的词表 key）；`Rule` · `Reason` · `Authority` 三者进同 family 等式。自由前导段落作为一类被禁止：`# ` 标题行之后、首个 `## ` 之前零非空文本，出现任何非空文本即 BLOCK —— 程序介绍归 front-matter `description`，那段自由散文面不再复活。

**② 三条结构臂。** (`a`) 标题闭集：`### ` 级的纪律标题必须在 `SKILL_ANATOMY` 的 `disciplineFamilies` 行集（`### 标题 → family`）里有一行，无行者红；(`b`) `Applies to` 完备：`Do` 块中出现引擎调用形状 `cdd-engine@latest (implement|review|fix)` 的节点（派发面）必须被至少一条纪律点名；(`c`) 同 family 等式：凡带同一 family 纪律的技能，该纪律的 `Rule` + `Reason` + `Authority` 三个字段的字节必须相同 —— 分区由声明面派生，作者没有退出通道；`Applies to` 豁免该等式，它点名的是本技能自己的节点，正确性由臂 (b) 的覆盖判与节点存在判守住。

**③ 引擎事实成为词表成员。** `Authority` 的值必须属于引擎声明的词表闭集；散文不复述引擎措辞，读者义务留下、引擎措辞删掉。可机制化的只有「这个值属于闭集」这一半，删哪一句是阅读面的判决。闭集里没有「无权威」这一格，只有三类**类型化成员** —— 引擎词表 token · `failure-modes:self`（指本技能自己的 Failure Modes 表）· `human-gate`（指人的决定）；`cdd-close` 的 `Finish is the terminal gate` 取 `human-gate`，`Failure face` 取 `failure-modes:self`。成员表由 P1 的 spec 落在声明面，本文件只写它存在与它的三类。

### Non-goals

- **不立 `## Contract` 五槽。** 它的槽值仍是散文，只把前导段落改名，还多留一个洞（纪律被写进 `Contract` 槽里）。段集只有一段。
- **不做 `emit` 生成共享子句块。** 单独立项；本程序只到「等式可判」，七份拷贝由发行形态决定，不去掉。
- **不给 `Rule` / `Reason` 设形态约束。** 不判句数、不判字节、不判句式 —— 句数上限可被压缩满足，语义只能阅读。
- **不动既有骨架的其余成员。** digraph 的三类节点与 `NEXT-LOOP` 两条出边的固定短语 · `Do/Read/Exit/Fail` 四元素 · 闭集 roster · 节点/边上限 15/17 · consumer purity · front-matter 真 YAML · 端点 `BLOCKED` 约定，一条都不改。
- **不变更方法论。** 流程语义不动，版本级仍判 minor。

### Cross-cutting

- **一段，不是两段。** 跨节点纪律与「invocation form · cost · read order」共用一个槽位：后者各写成一条 discipline，`Applies to` 只点名本技能的节点，其正确性由臂 (b) 判。一个散文面，一个可判的覆盖关系。
- **`Authority` 是 key，不是句子，也不是源码路径。** 技能里写引擎源码路径违 consumer purity（消费者装的是包，没有 monorepo 布局），且该形状已被探针钉在零命中；指向不可解析的家等于没有家。
- **纪律 family 的成员表住声明面。** 纪律标题到 family 的成员表住 `SKILL_ANATOMY` 的 `disciplineFamilies` 键（`### 标题 → family`），分区由它派生；`SkillRosterRow.family` 仍是技能 digraph 的家族，两个概念不共用名字。技能自填 `Family:`（尤其 `Family: none（…）`）是退出通道，不作为逃生阀。
- **分期迁移合法，永久豁免不合法。** 前导段落在迁移期仍合法，BLOCK 在最后一个相位落 —— 它有终点，所以不是通道。
- **审批门在每个 slug 只停一次。** 一次批准授权的是引擎 `next:` 指名的那一轮（不是每一轮，也不是文档的终态）；首个 dispatch 之后，循环的每一次 hop 都由 `next:` 驱动，不再回头要批准。三份 `Approval gate` 今天同时写着 `before the first … dispatch` 与 `an approval buys one dispatch` —— 前者说停一次，后者可读成停每一次。P2 把这条并在它的 family 纪律里一次说清。
- **能判的只有结构。** 两条臂判存在与相等（纪律标题在 `disciplineFamilies` 里存在 · 同 family 的三个字段字节相等），覆盖由引擎调用形状派生 —— 它派生自命令形状，不是关系判据；三者都不是句子含义。「这条纪律是否授权了引擎授予的那一轮」仍然只能由 `cdd-docs-review` 的阅读面判。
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
| P1 | 契约与检查面（`## Disciplines` 段 · 三条结构臂 · 两份试点） | 待交付：引擎的骨架契约多一个有类型的段与三条可判的臂，且两份试点先证明段集不误伤 —— `cdd-docs-fix` 的验收是「一条 discipline、零派发面覆盖要求」（它没有派发面，不被要求覆盖，但它的跨节点规则仍落成一条纪律），`cdd-close` 的四条子句拆进 `Disciplines` | [Pending] | Pending | [p1](<docs/kairos/records/p1.md>) | ‖（无硬依赖 —— 本程序第一相） |
| P2 | 三份编排型技能（`cdd-dev` · `cdd-plan` · `cdd-spec-writer`） | 待交付：全族前导段落的大头被拆进 `Disciplines`，其中属于引擎措辞的复述改成 `Authority` 词表 key，只留读者义务；并把三份 `Approval gate` 的**停次**一次说清（每个 slug 只停一次，其后 hop 由 `next:` 驱动） | [Pending] | Pending | [p2](<docs/kairos/records/p2.md>) | depends-on P1（hard：段集与臂由 P1 立，本相只在其上迁移） |
| P3 | 收尾（`cdd-design` · `cdd-docs-review`）+ 前导段落转 BLOCK | 待交付：七份技能零前导段落，BLOCK 落地，`AGENTS.md` 与 `packages/kairos/README.md` 随同改口 | [Pending] | Pending | [p3](<docs/kairos/records/p3.md>) | depends-on P2（hard：P2 迁完三份编排型技能；P1 的段集与 BLOCK 臂经 P2 传递） |

## Boundary rules

- 每 phase 完整 brainstorm → plan → dev 闭环；**serial-phase 硬门**：注册 phase 的 hard-dependency 前驱 Design spec ≠ Done → BLOCKED。
- **验证面的归属**：臂由成对夹具判（违规必报 · 邻居沉默），散文语义由 `cdd-docs-review` 的阅读面判，生成物一致性只经 `emit:check`。规定本体住 `AGENTS.md`，此处只留指针。
- **边界的划法**：按消费者划，不按路径划 —— 本程序的消费面是 `packages/kairos/skills/**` 与其探针、`SKILL_ANATOMY`、README family 与 `AGENTS.md`。
- **相位开工的两件初始化**：特性分支（`feat/<phase>`）与 `base.json`（`cdd base set --source plan-field`）。两者缺任一，`--type wave` 与 `--type branch` 的派发都以 `BASE_BRANCH · empty-value` 拒绝。
- **引擎命令是状态机，不是开关**：`--cutover` 只在 stale holder 或 `drift ∧ pending-fix` 时有效；`--dry-run` 判的是同一套门，只是不写、不占轮次；`implement --tasks` 是波次事务，波未闭合不能回补。
- **回填纪律**：需求变更在 phase 中发生时，受影响 phase 的 Conclusion / Record / Dependency 三格随同一次写入同步；回填是独立改动（单独提交），不与实现混在一个提交里。

## Constraints

- **本程序的来源**：`#668` 的度量与本会话 grilling 的十二项裁定。**读数不住本文件** —— 一次测量会随下一次提交过期，本文件只留方向：七份技能的无名前导段落大于两张规则表之和，且同一纪律在七份里没有共同的家。复算读数需要时读 issue 或重测，不抄进契约。
- **`Authority` 的闭集来源**：引擎声明的词表。具体符号由 P1 的 spec pin，本文件不写路径。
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
