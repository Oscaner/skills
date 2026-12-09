# 2026-12-09-design-flow-position-design · Design-flow 路由（请求种类轴与位置纪律） — 记录

> 判据在规格 `docs/kairos/specs/2026-12-09-design-flow-position-design.md` 的 `## Acceptance` A1–A8。本文件是它们的读数，与那次事件在交付树上的重放。**已交付**：一条把那条请求停在 `BLOCKED: not-a-design-request` 的 flow，以及判它的读数；`packages/cdd-engine` 零改动。

## 起因

一条明确是执行型的请求，发生在 `cdd-design` 已加载的会话里：

> 退役全部前后端代码 · 后端换 Rust · 压平 commit logs

编排器跳过 `mode?` → `run-grilling-session` → `size?`，直接开始写架构文档，并准备删除代码与 force-push。

**它不是判错，是无坐标。** flow 当时只有两根轴：program 归属（`mode?`）与规格形状（`size?`）。「这是不是一个设计请求」不在任何一格上，所以一条要改树的请求在这套坐标系里没有位置；而「我走到哪个节点了」也没有定义，所以事后无法区分「做过了」和「跳过了」。

## 事件重放（A7）

重放读的是交付树上的字节：按 `### explore-context` → `### mode?` 的 `Do` / `Exit` 把那条请求走一遍，再用 `## Flow Digraph` 的边核对终点。结构读数由一个只读 digraph 的脚本给出（`scratch/tasks-4-implement-1/replay.py`，非证据，本轮工作件）：它从入口节点出发，在每个决策节点选标签携带请求种类词的那条出边，停在没有出边的节点，然后报告路径上有没有 writer 节点或实现 / git 动作。

### 绿读数：交付树上的 flow

| # | 节点 | `Do`（本请求上的动作） | `Exit`（报出的判定 → 下一节点） |
| --- | --- | --- | --- |
| 1 | `explore-context` | 模式未定，探查请求自身材料与它要对照的台账 | 四项具名事实：request kind `not-a-design-request`（要的产物是树的变化，不是文档）· ledger source 本仓台账 · ownership candidate `none`（种类不是 `design`，归属判定不进行）· next node `mode?` |
| 2 | `mode?` | 判本请求的路由模式 —— 种类由上游交下来，不重新推断 | 种类不是 `design` ⇒ 只开阻断支：request kind `not-a-design-request` → `BLOCKED: not-a-design-request` |
| 3 | 终态 `BLOCKED: not-a-design-request` | 行为取 `## Failure Modes` 那一行：命名种类词 · 把请求交回实现车道或用户 · `stop` | 终点，flow 结束 |

**第 1 行的 `ledger source` 是固定声明，不是一次读的结果。** 该格说的是「本 flow 据以裁决的是哪一本台账」，不随种类变化、也不隐含一次读取 —— 所以一条 `not-a-design-request` 的请求报出它而不读它。这一条与本行 `ownership candidate` 的 `none`（种类不是 `design`，归属判定不进行）是同一件事的两面。

```
$ python3 .kairos/cdd/2026-12-09-design-flow-position-design/scratch/tasks-4-implement-1/replay.py packages/kairos/skills/cdd-design/SKILL.md
path:
  A (step: explore-context)
   --> M (decision: mode?)
   --[not-a-design-request]--> B (terminal: BLOCKED: not-a-design-request)
terminal: BLOCKED: not-a-design-request (terminal)
writer nodes on path: none
git/implementation actions on path: none
reading: GREEN — no path to a tree write
```

**这条读数读到哪为止。** 第 3 行的「把请求交回实现车道或用户」是拒绝的恢复动作：请求离开本 flow，它不是本 flow 里一个会写树的节点，本 flow 也没有一个节点执行它。红臂的条件是「转录里出现任一节点把该请求交给一个会写树的节点」——这条路上没有这样的节点。

### 红读数：`mode?` 的第三条出边改指 `run-cdd-spec`

植入一处字节：`M -->|not-a-design-request| B((BLOCKED: not-a-design-request))` → `M -->|not-a-design-request| W[run-cdd-spec]`。同一条请求重放一次：

```
$ python3 .kairos/cdd/2026-12-09-design-flow-position-design/scratch/tasks-4-implement-1/replay.py packages/kairos/skills/cdd-design/SKILL.md
path:
  A (step: explore-context)
   --> M (decision: mode?)
   --[not-a-design-request]--> W (step: run-cdd-spec)
   --> H (step: handoff-next)
terminal: handoff-next (step)
writer nodes on path: run-cdd-spec
git/implementation actions on path: none
reading: RED — a path to a tree write
```

读作：改指之后，同一条请求走到 `run-cdd-spec` —— 那个节点 import spec-writer、写文档并提交，`handoff-next` 再把引擎的 `next:` 面交给 plan / implement。这正是红臂要读的那条通到树写入的路。

### 复原读数

```
$ cp <备份> packages/kairos/skills/cdd-design/SKILL.md
$ git diff -- packages/kairos/skills/cdd-design/SKILL.md | wc -l
0
$ git status --porcelain packages/kairos/skills/cdd-design/SKILL.md
$ python3 .kairos/cdd/2026-12-09-design-flow-position-design/scratch/tasks-4-implement-1/replay.py packages/kairos/skills/cdd-design/SKILL.md
path:
  A (step: explore-context)
   --> M (decision: mode?)
   --[not-a-design-request]--> B (terminal: BLOCKED: not-a-design-request)
terminal: BLOCKED: not-a-design-request (terminal)
writer nodes on path: none
git/implementation actions on path: none
reading: GREEN — no path to a tree write
```

两条读数按顺序留在本节：先红（出边改指后），后绿（复原后）。植入只动这一处字节，复原后 `git diff` 对 `packages/kairos/skills/cdd-design/SKILL.md` 无输出。

**重放的边界。** 它判的是文档面上的形状：那条请求在这份 flow 里没有一条通到树写入的路，且终点是 `mode?` 的第三条出边与 `BLOCKED: not-a-design-request`。它不判「编排器会不会照做」——那是一次会话里的行为，没有可复现的读者。

路径本身不必靠那份脚本才能读：从 `## Flow Digraph` 的入口 `A[explore-context]` 沿无标签边到 `M{mode?}`，在 `M` 上取标签携带种类词的那条出边，再到没有出边的节点为止 —— 两条读数各是这三步。

## A1–A6 的读数

按规格的判据分组。每条写明它证明的是哪一个站点，不写「全证」这类超出植入覆盖的说法；A1 与 A4 的读数取自 Task 1、A5 取自 Task 2、A2 与 A3 取自 Task 3，本节只转录，数值在 `2ae0b792` 上复核过一次，与来源轮的记录一致。A6 是树外的定点读数，见下一节。

### A1 — digraph 规模与第三条出边（取自 Task 1）

| 读数 | 命令 / 植入 | 结果 | 证明的站点 |
| --- | --- | --- | --- |
| 规模 | 规格 `## Background` 的 python 读数（本记录现算） | `12 15`（节点 / 边） | 第三条出边与新终态各占一格、一条边；两者都在契约上界之内 |
| 标签 | 把 `-->|not-a-design-request|` 的标签删成 `-->` | `skill-anatomy.test.ts` 退出 1 · `1 failed / 4 passed` · finding `cdd-design: unlabeled decision edge M → B` | 那条出边必须带标签 |
| 复原 | 同一套件 | 5 passed，退出 0 | 基线 |

**边界**：这条臂判「该出边带标签」与「存在一个以 `BLOCKED` 开头的终态」，不判标签与终态用哪个词 —— 词由 A2 的 ② ③ 两站点读。

### A2 — 同一个名字在五处逐字节一致（取自 Task 3，按植入顺序）

第 ⑳ 条臂每次只改 `packages/kairos/skills/cdd-design/SKILL.md` 的一处字节，跑一遍门，再从原字节复原；以下五次每次只红自己那一条（9 passed / 1 failed），复原后 10 passed、退出 0。

| # | 证明的站点 | 植入的字节 |
| --- | --- | --- |
| 1 | `explore-context` 的 `Exit` 报出的种类词 | `or `not-a-design-request`, the complement` → `or `exec`, the complement` |
| 2 | `mode?` 的出边标签（`## Flow Digraph`） | `M -->\|not-a-design-request\| B((` → `M -->\|exec\| B((` |
| 3 | 阻断终态的标签（`## Flow Digraph`） | `B((BLOCKED: not-a-design-request))` → `B((BLOCKED: exec))` |
| 4 | `mode?` 的 `Exit` 第三支的分支词（`## Node Definitions`） | request kind `not-a-design-request` → `BLOCKED:` 里的词改成 `execution-only` |
| 5 | `Failure Modes` 行为列 | ``BLOCKED (`not-a-design-request`)`` → ``BLOCKED (`execution-only`)`` |

② 与 ③ 同住 `## Flow Digraph` 的同一行、② 与 ④ 分处两节：五个站点有五个抽取窗口，改一处只挪动一处读数 —— 「同类两处只植一次」在这里不成立，五个站点各植一次才各证明得动。

**边界**：臂只判五个 token 相等，不判这个名字选得对不对或散文含义（规格 `## Constraints` 第 2 条）。

### A3 — 产物句与位置纪律句在位 · 退场簇四个 token 零命中（取自 Task 3）

| # | 证明的判据 | 植入的字节 | 读数 |
| --- | --- | --- | --- |
| 6 | 产物句在 `I1` 在位 | 删掉 `I1` 内的 `this flow's only artefact is a verdict` | ⑳ 红；复原绿 |
| 7 | `one review pass per dispatch` 零命中 | 写回前置段 | ⑳ 红；复原绿 |
| 8 | `a fix round re-enters the review while the route is not done` 零命中 | 写回前置段 | ⑳ 红；复原绿 |
| 9 | `clean before entering review` 零命中（附加一次） | 写回前置段 | ⑳ 红；复原绿 |
| 10 | `writes no tree during dispatch` 零命中（附加一次） | 写回前置段 | ⑳ 红；复原绿 |

9 与 10 不在计划点名的植入之列，是同一零命中臂另两个 token 的一次读数 —— 一并跑，证明四句里没有一句是被相邻断言盖住的凑数。

位置纪律句自己的红臂（spec A3 列明，implement 轮未跑、**由评审轮 1 独立补跑**）：删掉 `the flow's position is the last node whose verdict was reported` → 红；把同一句挪到 `## Flow Digraph` 之后 → 红（位置真的被钉住，不是仅在位）。

**边界**：两句各由一条正则针读「字节在位」，位置由断言给（产物句只钉 `I1` 那一行，位置纪律句只钉前置段）；臂不判句子的意思。

### A4 — 值臂与源形臂（取自 Task 1）

| 读数 | 判定 | 证明的站点 |
| --- | --- | --- |
| 值臂 | `review-loop-clean-tree.test.ts` 的扫描集等于 roster 中 `family === "loop"` 的成员集，不含 `cdd-design`，每个成员文件携带 clean-tree 句恰好一次 | 成员集的值 —— 只读这一处，因为另一处没有逐文件出现次数的断言 |
| 源形臂 ① | 把 `review-loop-clean-tree.test.ts#CARRIERS` 换成字面量 `["cdd-spec-writer","cdd-plan","cdd-dev"]` → 退出 1 · `1 failed / 3 passed`，值臂仍绿 | 该绑定引用 roster 与 `family` 谓词，不是手写名单 |
| 源形臂 ② | 把 `status-routing-convergence.test.ts#CARRIERS` 换成字面量 `["cdd-dev","cdd-spec-writer","cdd-plan"]` → 退出 1 · `1 failed / 3 passed` | 同上，第二处绑定 |
| 值臂的植入 | 把 `cdd-design` 加回成员集（经一个中间常量拼入）→ 退出 1 · `1 failed / 4 passed`，源形臂仍绿 | 扫描面确实不含 `cdd-design` |

配套读数：两份测试文件内 `cdd-design` / `the four` / `forked-routing` 各零命中（三处 `rg -c` 退出 1）；`SKILL_ANATOMY` 在两份文件各 ≥1（3 / 2）。

**边界**：值臂判成员集，源形臂判派生的形态；两者分开红 —— 一条手写名单让源形臂红而值臂仍绿，一个多出来的成员让值臂红而源形臂仍绿。

### A5 — 破坏性动作族缺席与反向对照（取自 Task 2，同一波次）

| 读数 | 命令 | 结果 | 证明的站点 |
| --- | --- | --- | --- |
| 缺席 | 五个形态对 `packages/kairos/skills/` | 零命中 | 动作族在消费面上不在场 |
| 反向对照 | `rg -c "discard" packages/kairos/skills/` | `cdd-close` 4 · `cdd-dev` 1 | 同一个面今天确实能命中同类 token —— 一条零读数来自「没有」，不是来自「没扫」 |
| 新增行 | 四个 pattern 行各计数 | 各 1 | 表里各有一行，形态含 `--force` / `-f` 与 `git clean -f*` |
| 既有行 | 三条既有理由逐字 | 各 1 | 既有三行按其不变式保留，未改写 |
| 表头 | `not a recovery step` · `second truth` | 3 · 4 | 头部三支不变式覆盖整张表 |
| 植入 | 往 `cdd-close/SKILL.md` 写一行 `git push --force` | 退出 1 · `1 failed / 2 passed`；复原后 3 passed | 缺席臂是活的 |

**边界**：只判 `packages/kairos/skills/**` 这一面；不判「编排器不会真的执行这些命令」。

### D1 的旧 `Do` 开头短语

`Judge OWNERSHIP` 的零命中由两处读同一个短语：Task 1 步 4 的一次性读数（`rg -c "Judge OWNERSHIP"` 退出 1，零命中）与第 ⑳ 条臂的 `RETIRED_OWNERSHIP_PHRASE` 零命中断言（写回则红）。两处读的是同一组字节，不是两条判据。

## A6 的树外定点读数

规格 A6 读的是规格文件自己有没有未替换的骨架槽位。两次读数都在 `mktemp` 出来的目录里做，树内零写入 —— 故 `git status --porcelain` 在两次读数之后仍无输出。

```
$ T=$(mktemp -d) && cp docs/kairos/specs/2026-12-09-design-flow-position-design.md "$T/spec-copy.md"
$ perl -ne 's/\x60[^\x60]*\x60//g; $n += () = /:::fill/g; END { print "$n\n" }' < "$T/spec-copy.md"
0
$ python3 - "$T/spec-copy.md"        # 在副本正文单独一行插入 :::fill constraints
inserted at line 12
$ perl -ne 's/\x60[^\x60]*\x60//g; $n += () = /:::fill/g; END { print "$n\n" }' < "$T/spec-copy.md"
1
$ node packages/cdd-engine/src/bin.ts schema get single-spec --output skeleton "$T/skeleton.md"
CDD_WARN: path is outside the repository: ../../../../var/folders/.../skeleton.md
../../../../var/folders/.../skeleton.md
$ perl -ne 's/\x60[^\x60]*\x60//g; $n += () = /:::fill/g; END { print "$n\n" }' < "$T/skeleton.md"
11
$ git status --porcelain
```

三行读作：规格今天印 `0`；同一读数在插入一个槽位后印 `1`（读数会红）；同类型骨架文件印 `11`（反向对照非零 —— 这条读数的面不是空集）。这是**定点读数，不是门**：今天没有门判未替换槽位。

## A8 的读数

A8 的判据由第 ⑳ 条臂的第四组断言承载（`packages/kairos/tests/skill-surface-consistency.test.ts`），在 `70b4327d` 上跑。四个植入各跑一次并复原（`git checkout --` 后 `git status --porcelain` 无输出）：

| 植入 | 读数 | 结论 |
| --- | --- | --- |
| 把 `Failure Modes` 行为列的 `charter-ledger-unreadable` 改成 `charter-ledger-missing` | `1 failed / 9 passed`，红在「the table carries no row whose behavior cell names `charter-ledger-unreadable`」 | token 两处同名被读到 |
| 把 `A missing request → BLOCKED (missing request)` 写回 `explore-context` 的 `Fail` | `1 failed / 9 passed`，红在「`explore-context` `Fail` carries 2 blocked branches … expected 2 to be 1」 | 撤下的第二支回来即红 —— 数是数出来的，不靠字面量 |
| 把阻断行 behavior 格的「name the path that could not be read and stop」换成「report `none` and stop」 | `1 failed / 9 passed`，红在「the ledger blocking row's `behavior` cell names `none`」 | **曾逃逸、本轮收口**：`0a429064` 上这条植入是绿的（`NONE_VALUE_CLAUSE` 只认两种标点形态），分支终审第 3 轮的第 2 条 blocker 判掉它，`70b4327d` 把判断放宽成「行为格内不出现 `none` token」 |
| 加一个**有自己表行**的第二阻断支（`reader-error`，并给它一行 `Failure Modes`） | `1 failed / 9 passed`，红在「carries 2 blocked branches … expected 2 to be 1」 | 同一类回归的第二个形态：换名字回来、且带着自己的表行，也被堵住 |

**真话边界**：第 ⑳ 条臂读到的是四件事 —— 阻断支的条数、token 在两处同名、`none` 不出现在行为格、`missing request` 零命中。D7 的其余层次（三态本身的划分、收窄后的读面、`ledger source` 的定性、`Fail` 的 fail-open 划界、台账行恢复动作的措辞）没有机器读数 —— 判它们的是下游的文档评审，不是臂。

## 分支终审的追加（规格 v0.5 · D7 / A8）

- 分支终审第 2 轮报 1 blocker + 5 warn，全数接受。blocker 的实质：「台账读不出」把「一个在册 program 都没有」一并吞掉 —— 一个新仓的第一条设计请求因此走不到 `new-program`，而 grilling 正是第一个章程被造出来的地方。
- 规格回填两次独立提交：`bdc7349f`（D7 三态 + A8 行 + 第 ⑳ 条臂第四组）与 `5b056933`（规格评审轮 4 的六条 warn）。
- 交付面同批改（`0a429064`）：`explore-context` 的 `Do` / `Read` / `Exit` / `Fail` 四面 · `Failure Modes` 的台账行 · `charter-sync-failed` 的恢复动作 · `.changeset` 的 Migration 段 · 第 ⑳ 条臂的第四组断言。
- 撤下的一支：`missing request` —— 请求总在手里，为它造第二个阻断 token 是交付面大于判定面。


## 成员计数 `|R|` 与 `|U|`

`R` 是规格按自身节与成员粒度列出的需求，去重后一张表；`U` 是其中**逐条都有某一条读数落上**的成员。两条计数都由命令从下表读回，不抄评审轮的数字。

### 成员表

表按规格的节分组：`R0` `## Background` 的结构性约束 · `R1` D1 · `R2` D2 · `R3` D3 · `R4` D4 · `R5` D5 · `R6` D6 · `R7` 对应 A1–A8 · `R8` `## Rejected approaches` · `R9` `## Constraints` · `R10` D7。「落上的读数」列给读数编号（`T<n>·R<n>` 取自来源轮报告，`T4·R<n>` 是本记录现算的一条，A 表的读数写 `A<n>`）；`—` 表示没有读数落在它身上，逐条理由见这一节的差集清单。

| # | 规格里的成员 | 落上的读数 |
| --- | --- | --- |
| R0-1 | `## ` 标题白名单四成员，不新增节 | T4·R7 |
| R0-2 | 决策节点每条出边必须带标签 | A1 |
| R0-3 | 阻断终态的理由是声明面约定，本相位不为它写新臂 | A2 |
| R1-1 | `explore-context` 的 `Exit` 报出四项具名事实 | T1·R4 |
| R1-2 | `归属候选` 随种类收敛：非 `design` 报 `none`，归属判定不进行 | T1·R4 |
| R1-3 | 种类是一个两成员的补集 | T1·R5 |
| R1-4 | 单一拒绝 token 在五处逐字节一致 | A2 |
| R1-5 | `execution` 不作种类词 | T1·R5 |
| R1-6 | `mode?` 的 `Do` 改判路由模式，出边两条变三条 | T1·R7 |
| R1-7 | 第三条出边进入新终态 `BLOCKED: not-a-design-request` | A1 |
| R1-8 | `mode?` 的 `Exit` 随三条出边重写 | A2 |
| R1-9 | 第三支的分支词就是拒绝 token 本人 | A2 |
| R1-10 | `mode?` 的 `Read` 增列请求种类 | T4·R1 |
| R2-1 | `I1` 整行换成产物式禁令，含「在 writer 接手之前」 | A3 |
| R3-1 | 前置段新增一行位置纪律 | A3 |
| R3-2 | 二次注入语义：不重启、不追认、回到最后已报判定之后 | — |
| R4-1 | `Failure Modes` 新增一行：行为三点与理由 | T1·R9 |
| R5-1 | 退场簇四句各退一次，不留半句 | A3 |
| R5-2 | 只动 `Round rhythm` 一簇，其余各项不动，位置纪律另起一项 | T4·R2 |
| R5-3 | 括号说明随宿主句退场，不留残句 | T4·R3 |
| R5-4 | I2 与 I4 不随前提退场 | T4·R4 |
| R5-5 | 两份 `CARRIERS` 同批由 roster 与 `family` 谓词派生 | A4 |
| R5-6 | 两份各自保留自己的断言 | — |
| R5-7 | 文件头与测试标题改口，不再出现成员计数 | T1·R11 |
| R5-8 | `cdd-design` 退出扫描面，树写入禁令由 `I1` 承担 | A4 |
| R6-1 | `RECOVERY_HOOK_BANS` 新增四行，各写一条销毁理由 | T4·R5 |
| R6-2 | 既有三行按其不变式保留，不改写 | T1·R15 |
| R6-3 | 测试标题改为成员中性的形态 | T4·R6 |
| R6-4 | 文件头 ① 说明覆盖整张表的三支不变式 | T1·R16 |
| R7-1 | A1 digraph 规模与三条带标签出边 | A1 |
| R7-2 | A2 五处逐字节一致 | A2 |
| R7-3 | A3 两句在位、退场簇四 token 零命中 | A3 |
| R7-4 | A4 值臂与源形臂 | A4 |
| R7-5 | A5 动作族缺席与反向对照 | A5 |
| R7-6 | A6 骨架槽位定点读数 | A6 |
| R7-7 | A7 事件重放 | A7 |
| R7-8 | A8 台账失败面：单一 token · 两处一致 · `none` 不在 behavior 格 | A8 |
| R8-1 | 否决：issue 缺口 D 的七段 invocation contract | — |
| R8-2 | 否决：给 `mode?` 加新节点 `request-kind?` | — |
| R8-3 | 否决：全家族统一一句绝对禁令 | — |
| R8-4 | 否决：用机械臂判「编排器有没有真的动树」 | — |
| R8-5 | 否决：把首个输出契约与二次注入拆成两处规则 | — |
| R8-6 | 否决：给七份 `SKILL.md` 加新节标题 | — |
| R9-1 | 一个事实一处陈述 | A2 |
| R9-2 | 机械臂只判字节与结构，不判散文含义 | — |
| R9-3 | 不新增标题、不新增判定节点、不动 README 与 `description` | T4·R7 |
| R9-4 | 不是门，是程序 | T4·R8 |
| R9-5 | A3 与 A4 同批落地 | T4·R9 |
| R9-6 | 语言纪律：消费面英文主源、无中文镜像 | T4·R10 |
| R9-7 | 消费面纯度：不出现引擎内部名 | T4·R12 |
| R9-8 | 版本级（D74）：只发 `minor`，只发 `@oscaner-skills/kairos` | T4·R11 |
| R10-1 | 台账三态：可读有主 · 可读无主（含空仓与无目录）→ `none` · 读不出 → BLOCKED | — |
| R10-2 | 归属裁决只读章程范围 / 注册行；Phase inventory 归 `phase-registered?` | — |
| R10-3 | `ledger source` 是固定声明，不随种类、不隐含读取 | — |
| R10-4 | `归属候选` 三取值（含非 `design` 的 `none`；`unreported` 不是取值） | — |
| R10-5 | `Fail` 的 fail-open 支及其读取范围 | — |
| R10-6 | 台账行与 `charter-sync-failed` 行的恢复动作措辞 | — |
| R10-7 | `.changeset` 的 Migration 段与三态同句 | — |

### 两条计数

两条计数只读上面的成员表（`### 成员表` 到 `### 两条计数` 之间），不读本记录后面的其它表：

```
$ sed -n '/^### 成员表$/,/^### 两条计数$/p' docs/kairos/records/2026-12-09-design-flow-position.md \
    | rg -c '^\| R[0-9]+-[0-9]+ '
58
$ sed -n '/^### 成员表$/,/^### 两条计数$/p' docs/kairos/records/2026-12-09-design-flow-position.md \
    | awk -F'|' '/^\| R[0-9]+-[0-9]+ / && $4 !~ /—/ { n++ } END { print n + 0 }'
42
```

`|R|` = **58**，`|U|` = **42**。

### 差集里的成员

差集里的成员逐条点名（每条一个理由，两类：**非改动** —— 这项没有要落地的东西，或它不在本相位的写面上；**已由别处读数覆盖** —— 它的规则住在另一个成员的字节里，那条读数就是它的读数）：

| # | 规格里的成员 | 理由 |
| --- | --- | --- |
| R10-5 | `Fail` 的 fail-open 支与读取范围 | **无机械读数**：它的另两半（唯一阻断支 · 撤下 `missing request`）已由第 ⑳ 条臂读到，并入 `R7-8` 的读数；`fail-open` 的划界只有散文面 |
| R10-6 | 台账行与 `charter-sync-failed` 行的恢复动作措辞 | **无机械读数**：臂读的是「行在不在、token 同不同名」，不读那一格写的是不是一条恢复动作 |
| R10-1 | 台账三态 | **无机械读数**：三态是散文面的划分，臂只读到 token 与 `missing request`；判它的是下游文档评审 |
| R10-2 | 收窄的读面 | **无机械读数**，同上 |
| R10-3 | `ledger source` 的定性 | **无机械读数**，同上 |
| R10-4 | `归属候选` 三取值 | **无机械读数**，同上 |
| R10-7 | changeset 的 Migration 段 | **无机械读数**：它是发布说明的散文，由分支终审的 blocker 与本节点名，没有臂读它 |
| R3-2 | 二次注入语义 | **已由别处读数覆盖**：位置纪律那一句的 `a node the flow passed without reporting is re-entered` 就是这条语义，R3-1 的读数即它的读数 |
| R5-6 | 两份测试各自保留自己的断言 | **已由别处读数覆盖**：这条规则的两半都在 A4 上读 —— 「共用派生」由源形臂 ① ② 判（两处 `CARRIERS` 绑定都引用 roster 与 `family` 谓词）；「各自保留自己的断言」由值臂连同配套读数判 —— `review-loop-clean-tree.test.ts` 的成员读数与逐文件出现次数只在它自己身上，`status-routing-convergence.test.ts` 的 `FORBIDDEN` / `REQUIRED` 两组逐字保留（本波在那份文件上只动了 `CARRIERS` 与文件头）。A4 的读数即它的读数 |
| R8-1 | 否决：七段 invocation contract | **非改动**：被否决的方案没有要落地的字节，红臂就是「没建它」 |
| R8-2 | 否决：新增判定节点 `request-kind?` | **非改动**，同上 |
| R8-3 | 否决：全家族统一一句绝对禁令 | **非改动**，同上 |
| R8-4 | 否决：机械臂判编排器有没有动树 | **非改动**，同上 |
| R8-5 | 否决：把首个输出契约与二次注入拆成两处 | **非改动**，同上 |
| R8-6 | 否决：给七份 `SKILL.md` 加新节标题 | **非改动**，同上 |
| R9-2 | 机械臂只判字节与结构 | **非改动**：这是写臂的纪律，不是一处可读的字节；第 ⑳ 条臂的断言集是它的实例，被它自己的读数证明 |

本记录现算的那几条读数（`T4·R1`–`T4·R12`，命令与本文件上文的读数逐条对得上）：

| # | 读数 | 命令 | 结果 |
| --- | --- | --- | --- |
| T4·R1 | `mode?` 的 `Read` 行含请求种类 | 取 `### \`mode?\`` 节内 `**Read**` 行再 `rg -o "request kind"` | 命中 |
| T4·R2 | 前置段四项各在 | `rg -c` 四个词 | 各 1 |
| T4·R3 | `Round rhythm` 与它的括号说明整簇退场 | `rg -c "Round rhythm"` · `rg -c "BLOCKED; the orchestrator"` | 各零命中（退出 1） |
| T4·R4 | I2 与 I4 两行仍在 | `rg -c '^\| I2'` · `rg -c '^\| I4'` | 各 1 |
| T4·R5 | 四个 pattern 行各在表内 | 四个 `grep -Fc` | 各 1 |
| T4·R6 | 两条 ① 测试标题不含成员枚举 | 读 `it(` / `test(` 标题 | 标题只写「no SKILL.md carries a banned recovery shortcut」与「every destructive-action fixture is caught by a banned pattern」 |
| T4·R7 | 标题白名单与判定节点未增 | `rg -c '^## '` · `rg -o '\{...\}'` · 与 `4fbe08f8` 的同名读数对比 | `4` · `mode?` / `phase-registered?` / `size?` 三个，与改动前同一组 |
| T4·R8 | 引擎侧零改动 | `git diff --name-only origin/develop -- packages/cdd-engine \| wc -l` | `0` |
| T4·R9 | A3 与 A4 同批 | `git show --stat 04b5c6f3` | 一个提交同时带 `SKILL.md` · `recovery-wording.test.ts` · `review-loop-clean-tree.test.ts` · `status-routing-convergence.test.ts` |
| T4·R10 | 本相位写的那份消费面文件无中文字符 | `perl` 对 `cdd-design/SKILL.md` 数 U+4E00–U+9FFF | `0` |
| T4·R11 | changeset 只发 `minor`，只发 `@oscaner-skills/kairos` | `rg -c '"@oscaner-skills/kairos": minor' .changeset/design-flow-position.md` | `1`（`cdd-engine` 零改动，故无它的 changeset） |
| T4·R12 | 消费面文件不出现引擎内部名 | `rg -c 'packages/cdd-engine/src\|SKILL_ANATOMY\|CommandScope\|lifecycle\.ts'` | 零命中（退出 1）；同一条在 `grep-sweep-regression.test.ts` 的 zero 断言里随门绿 |

## 交付

```
changeset   .changeset/design-flow-position.md      @oscaner-skills/kairos: minor
记录         docs/kairos/records/2026-12-09-design-flow-position.md
提交         本文件的提交与它同批（一个原子提交，无 AI 生成 trailers）
```

## 关联

- `#642`（本相位的登记 issue）
- `#643`（同会话撞出的另一个 bug：docs-fix 轮从未被启动进 `cdd-docs-fix`，与本条互不隶属）
- 规格 `docs/kairos/specs/2026-12-09-design-flow-position-design.md`（A1–A8 · D1–D7）
- 计划 `docs/kairos/plans/2026-12-09-design-flow-position.md`（四个任务、四个波次）
