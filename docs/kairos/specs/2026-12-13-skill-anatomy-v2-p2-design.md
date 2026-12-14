---
title: 技能骨架 v2 · P2 三份编排型技能 — Phase Spec
doc-type: phase-spec
date: 2026-12-14
slug: 2026-12-13-skill-anatomy-v2-p2-design
program: 2026-12-13-skill-anatomy-v2
author: "[human] · perch-orchestrator（magpie）（kairos:cdd-design · 枚举十二条 + grilling 四裁定）"
---

## Design

P1 立了段与四条臂，只迁了两份最便宜的技能。本相位迁**三份编排型**（`cdd-dev` · `cdd-plan` · `cdd-spec-writer`）—— 它们身上有三样 P1 没碰的东西：三份 `Approval gate` 的停次、`cdd-dev` 的 `Output contract` 里那份引擎门行的 roster，以及 `skill-surface-consistency` 的 ⑲ 臂（它守的正是那份 roster）。

锁定的取舍（本相位不重开）：

- **六条共享标题各立一份 canonical**，`Rule` / `Reason` / `Authority` 全族逐字节相同；引擎会印什么由 `Authority` 指向运行时打印的那一行，各技能独有的实例住它自己的节点文本 —— 两者都不在纪律正文里复述。
- **`disciplineStage` 仍 `seeded`** —— `closed` 与前导段落 BLOCK 属 P3。本相位之后七份技能里仍有两份（`cdd-design` · `cdd-docs-review`）带着前导段落，它们不被判。
- **⑲ 臂随 roster 一起退役**，同批落一条「roster 零命中」臂 —— 只删不设零命中臂等于没退役。

### 1. 六份 canonical 与它们的字节基准

#### 1.1 六个同名标题、三种差异形态

`disciplineFamilies` 的**键是标题原文**，所以同名标题在臂 (c) 下只能是一份字节。三份技能今天的同名子句逐条读下来，六条共享标题的差异只有三种形态：

- **形态 ① · 措辞不同、规则同一。** 差异在例子与引擎措辞上，整条统一到 `cdd-close` 那份。例外是**三处**，全按「今天住在谁身上」分：① `cdd-dev` `Invocation discipline` 里的「拒绝行点名持有者」（`cdd-plan` · `cdd-spec-writer` 没有这一句）；② 三份编排型都写、`cdd-close` 缺的 `Dispatch boundary` 读行句；③ 三份编排型都写、`cdd-close` 缺的那条**读命令不占锁、不写记录**的规则（`board` / `base` / `schema` / `check` 与预览不占锁、不写记录；「因此它们在前台跑的代价只是它们自己的运行时间」这半句今天只有 `cdd-dev` 那一句带，canonical 取它）—— 它是读者义务，不是引擎措辞复述。三处都补进 canonical，补的是义务那一句，不是字段枚举。
- **形态 ② · 字段不齐。** 三份只有一句粗体子句，没有 `Reason`、没有 `Authority`、没有 `### ` 块；`cdd-close` 已经是有四个字段的块。以 `cdd-close` 那份为准，三份补齐到同一字节。
- **形态 ③ · 规则同、实例不同。** 三份各自把实例写进了句子（提交哪份文档、停在哪个面、谁提交、记在哪本账上），读起来像三条规则。本相位首立一份 canonical，`Rule` 只写规则句；**实例的家是各技能的节点文本**，纪律里不写实例。

| 标题 | family | 差异形态 | 本相位 |
|---|---|---|---|
| `Invocation discipline` | `invocation-discipline` | ①，且比基线多两处读者义务 | 以 `cdd-close` 那份为基准，补进「拒绝行点名持有者」与「读命令不占锁、不写记录」两处 |
| `Dispatch boundary` | `dispatch-boundary` | ①，且比基线多一句读者义务 | 两向义务那句统一为 `cdd-close` 那份；读行那句是**读者义务**（一轮的结束记在账本上，一行由 `end.cause` 读、不看退出码，缺失的行是一次 kill 而不是反例）—— 补进 canonical，`cdd-close` 的字节因此也变；哪本账（`wave ledger` · `branch ledger` · `document ledger`）是实例，落进各技能的节点文本 |
| `Failure face` | `failure-face` | ② | 以 `cdd-close` 那份为准，三份补齐 `Reason` / `Authority` 与 `### ` 块 |
| `Round rhythm` | `round-rhythm` | ③ | 首立一份 canonical 写规则句；提交义务的实例留各节点 |
| `Approval gate` | `approval-gate` | ③ | 首立一份 canonical，含 §4 的停次句；提交对象与触发面留各节点 |
| `Write authority` | `write-authority` | ③ | 首立一份 canonical 写规则句；各流程的写面实例留各节点 |

#### 1.2 canonical 的判据与 `cdd-close` 要补的例外（清单只住 §1.1）

**canonical 的判据两句**，与 P1 同一条否定式加上它的边界：正文不列引擎的**清单** —— 不列 gate 行名、不列 `pid` / 命令 / 开始时间这类身份字段、不把锚家族逐一列举；而**点名读者要认的面锚是义务** —— 面锚是读者动作的把手，判的是它点在那里读者能不能据此动作，不是同一篇文档里数了几次：`status:` · `reason:` · `next:` 在 `Output contract` 的读者义务里各点名一次就够，义务 3 的对照句与 `Approval gate` 的停次句再引用它们不算违反，把它们当家族逐一列举成 roster 才算。引擎会印什么，由 `Authority` 的词承担。

**`cdd-close` 的 `Invocation discipline` 要补的例外句，清单见 §1.1 形态 ①（本节只说它们怎么进 canonical）**：它的 canonical 是三个 family 的字节基准，而 in-flight 拒绝的**读者义务**（拒绝行点名持有者，读者据此判活性）今天写作从 `That refusal names who blocks:` 起、到 `--cutover` 那句止的一段；读命令与预览的代价那句（§1.1 ③）同批进 canonical。补进去的都是义务那一句，不是字段枚举。

**它还要补 `Dispatch boundary` 的读行句**：那句**读者义务**（§1.1 那一行）进 canonical —— canonical 是全族的字节，所以 `cdd-close` 也带它；账本的名字仍留各节点。

### 2. 新五行 family 与 `Authority`

#### 2.1 五行的取值

| 标题 | family | `Authority` | 为什么 |
|---|---|---|---|
| `Round rhythm` | `round-rhythm` | `words:status:` | 一轮的结束由 capsule 的 `status:` 宣布 |
| `Approval gate` | `approval-gate` | `human-gate` | 批准是人的决定 |
| `Write authority` | `write-authority` | `procedure:self` | 写面的划分是本技能程序自己的事 |
| `Round logs` | `round-logs` | `words:log:` | 它讲的就是 `log:` 坐标（`cdd-dev` 独有） |
| `Output contract` | `output-contract` | `words:CDD_BLOCKED:` | 它讲的就是那个通道锚（`cdd-dev` 独有） |

#### 2.2 两处取值来自渲染面派生

`words:log:` 与 `words:status:` 都取自 P1 的渲染面派生 —— 前者是 `capsule.reason.logPrefix` 印出来的词，后者是 capsule 的 status 槽。

### 3. `Output contract` 的保留与删除

`Output contract` 的正文里，引擎措辞的复述与读者义务混在一句里。分界：

#### 3.1 留：三条读者义务

**留** —— 读者靠它决定动作：

1. 宣布一轮结束的**只有** capsule（`status:` · `reason:` · `next:`）。
2. `CDD_BLOCKED:` 是**另一个面**：它宣布「没有一轮被派发」。
3. 派发面那条同形拒绝把 `next:` 印在正文下一行、**缩进两格**，而 capsule 的 `next:` 齐左 —— 扫行的读取者据此分清两个面。

义务 3 的改写带一条约束：那句拒绝**不得把 gate 行名的 roster 带回来** —— 写「派发面那条同形拒绝」就够；roster 是什么、臂怎么判它，只住 §5.1，本节不复述形状。

#### 3.2 删：四类引擎措辞复述

**删** —— 引擎每次都会印：

- 九个 gate 行名（`CDD_BLOCKED_GATES` 的成员）；
- `cdd <verb>:` 锚的四类家族逐一列举；
- 双空格句；
- task-leg 的 `next:` 是 stderr 行后缀、route-leg 是 detail row 的那段论证。

### 4. `Approval gate` 的停次句

#### 4.1 一句话说清停次

三份 gate 今天同时写着 `before the first … dispatch` 与 `an approval buys one dispatch` —— 前者说停一次，后者可读成停每一次。canonical 的 `Rule` 只写规则句 —— 每个 slug 只停一次，提交本流程为这个 slug 写下的那份文档；而「哪一份文档、停在哪个面」是实例，住各技能的节点文本。停次那句写全：

> 每个 slug 只停一次；一次批准授权的是引擎 `next:` 指名的那一轮（不是每一轮，也不是文档的终态），其后每一跳都由 `next:` 驱动。

### 5. 跨相位退役：⑲ 臂与 roster

#### 5.1 ⑲ 与它的零命中臂

`packages/kairos/tests/skill-surface-consistency.test.ts` 的 ⑲ 臂要求 `cdd-dev` 逐行拼出 `CDD_BLOCKED_GATES` 的每一行。⑲ 与 §3 的删除项**不可能同时成立**（一条臂守着的拷贝按 charter 的 `### Goal` ③ 要被删掉）。

**gate 行名的 roster 在本文档只在这里定义**：同一个 `### ` 纪律块里出现两个或以上**不同**的 gate 行名，就是一份 roster；连接符不问 —— `tree-clean · in-flight`、`tree-clean, in-flight, doc-contract`、换行排开、或写进散文，都是同一件东西。一个块里只有一个 gate 行名不算 roster：`route` · `carrier` 是纪律正文本来就该用的词，共享的规则句里就有。

处置：⑲ 臂退役，同批落一条**零命中臂** —— 读 `packages/kairos/skills/cdd-dev/SKILL.md` 的 `## Disciplines` 段（按段切片，不扫全文），判**两件**，任一件命中即红：① 锚句 “the gate rows under `CDD_BLOCKED_GATES`” 出现在该段内；② 段内任一个 `### ` 纪律块里出现一份 roster（上面那个定义）。禁集从 `packages/cdd-engine/src/surface/index.ts` 的 `CDD_BLOCKED_GATES` import、不手抄，判的是同一块内的**聚集**。读数与 P1 计划 Task 4 / Task 5 那条 gate 行零命中同形（禁集从声明面派生 · 只在 `## Disciplines` 的段切片内读），不同处是那条判行名出现、这条判行名的聚集。臂读的是整段，所以它同时是 §3.1 义务 3 那条改写约束的判据 —— 回来的 roster 一律红，无论连接符；一个块里只有一个行名不判。

### 6. 三份技能的一次迁移

#### 6.1 四份技能同一相位落地

臂 (c) 在**第二个成员出现时**就开始比较，所以四份技能不能分批：`cdd-close`（只补 §1.2 的 canonical 例外句 —— `Invocation discipline` 与 `Dispatch boundary` 上它今天缺的那些，清单只住 §1.1；它不跑 review 循环、也不派发 implement，`round-rhythm` · `approval-gate` · `write-authority` 三条对它都不适用，family 集不变）与三份编排型必须在同一相位落地，否则中间态里 `cdd-dev` 的 `Invocation discipline` 与本族其它成员不同字节即红。

注册面已经先行：charter 的 P2 行把写面写成「三份编排型技能 + `cdd-close` 的 canonical 补句」，同批的 v1.0 变更历史行记下了这次补登。本相位只按那一格交付，注册事实的家是 charter，不是本文件。

一次落地意味着每一份技能的删与写在同一个提交里 —— 前导段落归零、介绍进 `description`、六条共享标题成块（`cdd-dev` 再加它独有的 `Round logs` 与 `Output contract`）、`Applies to` 各写各的。

### Acceptance criteria

- `packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY` — `disciplineFamilies` 增五行（`round-rhythm` · `approval-gate` · `write-authority` · `round-logs` · `output-contract`），键为标题原文；`disciplineStage` 仍为 `seeded`
- 四份技能的 `## Disciplines` — `invocation-discipline` · `dispatch-boundary` · `failure-face` 三条的 `Rule` / `Reason` / `Authority` 在 `cdd-close` · `cdd-dev` · `cdd-plan` · `cdd-spec-writer` 四份里逐字节相同（臂 (c) 零 finding 即证）；`failure-face` 在三份里补上 `Reason` 与 `Authority`，不以一句粗体子句过关
- 三份编排型技能的 `round-rhythm` · `approval-gate` · `write-authority` 三者在彼此之间逐字节相同（同上，臂 (c) 判），而各自的实例（哪份文档、哪个触发面、谁提交、记在哪本账上）在这三份技能的**节点文本**里读得到，纪律正文里没有；`dispatch-boundary` 的账本读行句是义务不是实例 —— 它进 canonical（四份都带），节点文本只留账本的名字
- `packages/kairos/skills/cdd-dev/SKILL.md` 的 `## Disciplines` — 含 `Round logs` 一条（family `round-logs`，四个字段齐备），承载 §2.1 的 `words:log:` 义务
- `cdd-close` 的 `## Disciplines` 仍为四条，family 集不变 —— 它只得到 §1.2 的 canonical 例外补充（清单只住 §1.1）
- 四份技能的 `SKILL.md` — 前导段落为零：`# ` 行之后到首个 `## ` 之间零非空行。这条由**结构读数**判（一段 `sed` / `awk` 切片即可）；骨架上不判它 —— `seeded` 期前导区不判是设计，BLOCK 属 P3。程序介绍在 front-matter `description`
- `packages/kairos/skills/cdd-dev/SKILL.md` 的 `Output contract` — 只保留 §3 的三条读者义务，且义务 3 的改写不带回 gate 行名的 roster；该技能的 `## Disciplines` 段内零命中 roster（由下面那条零命中臂判）
- `packages/kairos/tests/skill-surface-consistency.test.ts` — ⑲ 臂删除；新增一条零命中臂：读 `packages/kairos/skills/cdd-dev/SKILL.md` 的 `## Disciplines` 段切片，判 §5.1 那两件（锚句在场 · 同一 `### ` 纪律块里一份 roster，连接符不问），禁集 `CDD_BLOCKED_GATES` import 自声明面，一个块里只有一个行名不判
- `Approval gate` 的 canonical — 含 §4 那一句停次；三份技能的 gate 里不再同时出现 `before the first …` 与 `an approval buys one dispatch` 这组可读成两解的句子
- `pnpm run validate` — exit 0；`pnpm -C packages/kairos exec vitest run` 全绿；两个包各一条 `minor` changeset

## Rejected approaches

- **给同名标题按技能拆 family**（例如 `write-authority-dev` / `write-authority-plan`）：family 的键是标题原文，拆 family 就必须拆标题 —— 而「同一规则两个标题」正是本程序要收的漂移。
- **把 dev 的 in-flight 字段枚举留在 `Invocation discipline`**：那会让另外三份被迫携带 dev 的细节，或者让 family 分裂。字段名由引擎在拒绝行上印，读者不需要技能复述。
- **⑲ 臂只删不设零命中臂**：删掉唯一的守卫之后，roster 可以从前导段落悄悄回来而套件全绿 —— 「跨相位的退役若只有散文，等于没有退役」。
- **把 `Output contract` 整条删掉**：它的三条读者义务（哪个面宣布结束 · 两个面的区分 · 缩进与齐左的差别）是读者动作的依据，不是引擎措辞的复述。
- **分批迁移四份技能**：臂 (c) 在第二个成员出现时就开始比较，中间态必红。

## Constraints

- **canonical 的判据只住 §1.2** —— 本节不重述。
- **派生不手抄**：零命中臂的禁集从 `packages/cdd-engine/src/surface/index.ts#CDD_BLOCKED_GATES` 读，不写一份字面清单。
- **消费面纯**：四份技能的文本不出现引擎源码路径、不出现引擎内部符号名。
- **`disciplineStage` 不翻**：`closed` 与前导段落 BLOCK 属 P3；本相位落在 `seeded` 下整门绿。
- **一次落地**：四份技能在同一相位改完，不为中间态开豁免。
- **版本级**：消费面字节变化按 charter 的判据发 `minor`，两个包各一条。
- **charter 是契约**：不重开「六条 canonical · 五条新 family · `seeded` · ⑲ 退役」；发现与树冲突时回填 charter 再改这里。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-14 | 设计会话收敛（枚举十二条 · grilling 四裁定）：六条共享标题各立一份 canonical（键是标题原文 ⇒ 同名只能同字节）；`cdd-close` 的 `invocation-discipline` 补一句「拒绝行点名持有者」；新五行 family 与它们的 `Authority`（含 `words:log:` / `words:status:` 两处渲染面派生）；`Output contract` 的留/删分界（三条读者义务 vs 四类引擎措辞复述）；`Approval gate` 的停次句；⑲ 臂退役 + 零命中臂；四份技能一次落地；`disciplineStage` 仍 `seeded`。 | [human] · perch-orchestrator（kairos:cdd-design） |
| v0.2 | 2026-12-14 | **修复（规格评审第 1 轮，十条全接受）**：六条共享标题改写成**三种差异形态**（措辞不同规则同一 · 字段不齐 · 规则同实例不同），并把差异的**家**指名 —— 规则句进 canonical，实例住节点文本；`Failure face` 不再是「零改动」，三份要补齐 `Reason` / `Authority` 与 `### ` 块；canonical 判据收成两句（正文不列引擎清单 · 面锚是义务且各出现一次），`status:` · `reason:` · `next:` 因此合法；散文里的字节读数全删，改指句子；`cdd-close` 得零条新 family，acceptance 多一行；§6.1 指向 charter 的 P2 注册格（v1.0 已先行回填）；义务 3 的改写不得带回 gate 行名，零命中臂是它的判据；前导段落零改成结构读数，骨架判据在 P3 到来。 | 编排者（cdd-docs-fix） |
| v0.3 | 2026-12-14 | **修复（规格评审第 2 轮，五条全接受）**：canonical 判据的「面锚各出现一次」从计数改成**性质**（点在那里读者据此动作；`Output contract` 各点名一次就够，别处引用不算违反，列举成 roster 才算），另两处复述删掉（验收 6 · `Constraints`）；`Dispatch boundary` 一段按**三类**拆开 —— 两向义务与账本读行义务进 canonical，账本名字留节点文本，`cdd-close` 因此多得一句，§6.1 与验收 4 同步成「两句」；⑲ 的替补臂改判 **roster 的排布**（锚句在场 · 两个以上 gate 行名相连），九个行名单独出现不判，验收 7 同形；`Round logs` 补一条验收，§6.1 的「六条」改成「六条共享 + `cdd-dev` 独有的两条」；义务 3 的约束与验收 6 随之改判 roster 的形状（行名单独出现不在臂里）；序数「第三次应用」删掉，改指 P1 计划 Task 4 / Task 5 那条读数。 | 编排者（cdd-docs-fix） |
| v0.4 | 2026-12-14 | **修复（规格评审第 3 轮，三条全接受）**：形态 ① 的例外从「一类一句」改成**两项**并按来源逐条写明（只在 `cdd-dev` 的「拒绝行点名持有者」，与三份编排型都写的 `Dispatch boundary` 读行句），表的 `Invocation discipline` 行差异形态同步成「①，且比基线多一句读者义务」，§1.2 不再复述来源、只写 `cdd-close` 补哪两句；零命中臂从「两个行名以 ` · ` 相连」放宽到**同一 `### ` 纪律块里两个或以上不同的 gate 行名**（连接符不问），`roster` 因此在 §5.1 只定义一次，§3.1 义务 3 只指向它、不复述形状，验收 6 与 7 同形；全文按「一句计数 + 一处枚举」扫过一遍，余下的计数逐项与枚举对齐。 | 编排者（cdd-docs-fix） |
| v0.5 | 2026-12-14 | **设计回填（计划评审第 1 轮 F3）**：`invocation-discipline` 的例外由两处改**三处** —— 第三处是三份编排型都写、`cdd-close` 缺的那条「读命令与预览不占记录、不写记录」的规则。它是读者义务（哪几类命令在前台跑没有代价），不是引擎措辞复述，因此归 canonical。表的 `Invocation discipline` 行同步成「多两处读者义务」。 | 编排者（cdd-plan 回填） |
| v0.6 | 2026-12-14 | **修复（规格评审第 4 轮，两条全接受）**：例外清单与它的计数收进 §1.1 一处 —— §1.2 的标题与段首、§6.1、验收 5 一并改成指 §1.1，不再各自复述计数；第三处例外的括注从「在前台跑没有代价」改成「不占锁、不写记录」，并写明「因此它们在前台跑的代价只是它们自己的运行时间」这半句今天只有 `cdd-dev` 那一句带（canonical 取它）；`读命令不占记录` 这个标签补回被丢掉的「不占锁」，表的 `Invocation discipline` 行随之同步。 | 编排者（cdd-docs-fix） |
| v0.7 | 2026-12-14 | **回填（波 4 评审第 1 轮 F1，warn 采纳）**：那一轮的文档面处置把 §5.1 的处置段与验收 8 里两处未带根目录的技能路径改成 `packages/kairos/skills/cdd-dev/SKILL.md`（提交 `b5b656ec`），而这次编辑落在 v0.6 之后、v0.6 行未登记它 —— 本行补登该处置，使最新版本行与文档的规范字节重新对应；不动任何要求、验收判据与约束。 | 编排者（cdd-docs-fix） |
