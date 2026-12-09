---
title: 'Design-flow 路由（请求种类轴与位置纪律）'
doc-type: single-spec
date: 2026-12-09
slug: '2026-12-09-design-flow-position-design'
author: '[human] · Claude Opus 5（cdd-design 设计会话 → 独立单规格）'
issues: '#642'
---

## Background & root cause

**事件**：一条明确是执行型的请求 —— 「退役全部前后端代码 · 后端换 Rust · 压平 commit logs」—— 发生在 `cdd-design` 已加载的会话里。编排器跳过 `mode?` → `run-grilling-session` → `size?`，直接开始写架构文档，并准备删除代码与 force-push。

**它不是判错，是无坐标。** flow 只有两根轴：program 归属（`mode?`）与规格形状（`size?`）。「这是不是一个设计请求」不在任何一格上，所以一条要改树的请求在这套坐标系里没有位置；而「我走到哪个节点了」也没有定义，所以事后无法区分「做过了」和「跳过了」—— 一个没有报出判定的节点，读起来与一个从未执行的节点是同一句话。

**为什么现有的禁令挡不住。** `packages/kairos/skills/cdd-design/SKILL.md` 的前置段确实带着 *the orchestrator writes no tree during dispatch*，但设计 flow **自己不派发任何 round**：它不派发 implement，不派发 review，也不派发 fix。这句话描述的是一个这条 flow 永远进不去的窗口，字节在位、义务为零。

**这句是借来的，树上有读数可证。** `cdd-design` 的家族在三处是 `onepass`（`packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ROSTER` 的 `family` 字段 · 同一文件的 `wording` 面 *cdd-design is a forked-routing one-pass flow* · `packages/kairos/tests/status-routing-convergence.test.ts` 的注释 *no NEXT-LOOP hub*），而 `packages/kairos/tests/review-loop-clean-tree.test.ts` 的 `CARRIERS` 把它列为 loop 家族成员，并逐文件强制它携带 `ensure the working tree is clean before entering review` 这一句，文件头写 *the four loop-chain*（D5 把成员集改由 roster 派生后，这处成员计数不再存在）。一个事实两处陈述，其中一处是错的 —— 而错的那一处正是事件里失效的那一句。

**读数（可复算，两条）**：

```bash
# ① 事件的动作族在消费面上今天零命中
grep -rn "push --force\|reset --hard\|rm -rf\|clean -fd" packages/kairos/skills/ | wc -l
# ② cdd-design 的 digraph 规模与增长边界
python3 - <<'PY'
import re
src=open('packages/kairos/skills/cdd-design/SKILL.md').read()
body=re.search(r'## Flow Digraph\n\n```mermaid\n(.*?)```', src, re.S).group(1)
print(len(set(re.findall(r'(\w+)\s*[\[\(\{]', body))), len(re.findall(r'-->', body)))
PY
```

① 印出 `0`。② 印出 `11 14`（节点 / 边）；契约的上界是 `nodeLimit: 15` / `edgeLimit: 17`，读自 `packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY`。**结论：这条 flow 还能加一个终态与一条出边。**

**结构性约束（决定措辞必须落在哪）**：

- `## ` 标题是严格白名单 —— `## Flow Digraph` · `## Node Definitions` · `## Invariants` · `## Failure Modes` 四个成员（`skill-anatomy.ts#SECTION_REGISTRY`）。任何新内容只能是 front-matter 之后的前置段、或既有四节内的一格，**不能新增节**。
- 决策节点的每条出边必须带标签（同一契约的 `edgeConditionWords` 面只钉 loop 家族的 `NEXT-LOOP` 出边，`onepass` 家族的标签由作者取词）。
- 阻断终态的理由是**声明面**的约定（`blockedTerminal.requires`：blocking reason · recovery action · no silent fallback），今天没有任何臂强制它 —— 所以本相位不给它写一条新臂：那行理由的词由 A2 的 ⑳ 条臂间接钉住（拒绝的名字在五处一致），而不是靠一条判「散文写得对不对」的断言。

## Design decisions

### D1 — 请求种类是 flow 的第一根轴，且由 `explore-context` 产、由 `mode?` 消费

`explore-context` 的 `Exit` 从「Exploration complete → `mode?`」改为报出四项具名事实后再进入下一节点：**请求种类** · **台账来源** · **归属候选** · **下一节点**。

四项由同一次 `Exit` 报出，其中 `归属候选` 随种类收敛（种类非 `design` 时报 `none` 且归属判定不进行 —— 一条不路由的请求没有 program 可归属），其**取值域由 D7 一处陈述**（`slug` · `none` · 未报出），D1 不再自列取值。格子始终在，取值随种类。

种类是一个**两成员的补集**，不是一个正例加一个反例：

- `design` —— 要的产物是一份文档（spec / plan / charter）。
- `not-a-design-request` —— 其余全部：要的产物是树的变化、是一句回答、还是别的什么，本 flow 一概不路由。

**全相位只用这一个拒绝 token。** `not-a-design-request` 在五处出现且逐字节相同：`explore-context` 的 `Exit` 报出的种类词 · `mode?` 的出边标签 · `mode?` 的 `Exit` 第三支的分支词 · 阻断终态的标签 · `Failure Modes` 的 `behavior` 列。`execution` 这个词不作为种类词出现在任何一处 —— 它只在自然语言里指称那类请求（要树改变的请求）。闭集只有两格，第二格是补集：没有第三格，也就没有「既不要文档也不改树」那一格无出口的问题。

`mode?` 的 `Do` 从「判归属」改为「判本请求的路由模式」，出边由两条变三条：

- 种类 `design` · 归属落在某个在册 program 的章程范围内 → `phase-within-program` → `phase-registered?`
- 种类 `design` · 归属不落在任何在册 program 内 → `new-program` → `run-grilling-session`
- 种类 `not-a-design-request` → 新终态 `BLOCKED: not-a-design-request`

`mode?` 的 `Exit` 随这三条出边重写，逐条成句：种类 `design` 且归属落在某个在册 program 的章程范围内 → `phase-within-program` ⇒ `phase-registered?`；种类 `design` 且归属不落在任何在册 program 内 → `new-program` ⇒ `run-grilling-session`；种类 `not-a-design-request` → `BLOCKED: not-a-design-request` 终态 —— 阻断的理由与恢复动作住在 `Failure Modes` 表里，节点只报分支。第三支的分支词就是 `not-a-design-request` 本人：同一份探查结果的两条 `design` 支报的是归属，第三条支报的是同一种类词，所以它进 A2 的比较面，不另立一份措辞。

归属判定只在 `design` 两支上进行 —— 一条执行型请求没有 program 可归属，问它属于谁是把两个判定混成一个。`mode?` 的 `Read` 随之增列一项：`explore-context` 报出的**请求种类**（它不再从请求本身重新推断，种类是上游交下来的读数）。

**为什么第三条出口在 `mode?` 而不是一个新节点**：新增节点要占一格并多一条边（还能容得下），但那会造出两个相邻的判定节点，而它们的输入是同一份探查结果 —— 一个节点收到的事实，另一个节点再判一遍。`mode?` 的语义本来就是「本请求走哪条模式」，第三种模式是它的成员，不是它的邻居。

**为什么种类由上游产、不由 `mode?` 自己判**：归属判定与种类判定读的是同一份台账与同一份请求，但前者是内容判断、后者是路由后果。让上游把种类作为一项**已报出的读数**交下来，`mode?` 只做映射 —— 这样种类与归属各自可审计，也不会出现「判定没报出来、但结论被用上了」。

### D2 — `I1` 改为产物式禁令，主语是这条 flow 的产物

`I1` 的现文是 *zero implementation dispatch: no code commits, no implement dispatch*：两条都在说派发与提交，而事件的失败形态是编排器**自己**写文件、删目录、force-push。改写为：

> **Design first** — before the writer takes over, this flow's only artefact is a verdict: it writes no code, no document and runs no destructive operation, and a request that needs the tree changed is not this flow's. Zero implementation dispatch — no code commits, no implement dispatch; the flow ends in the spec-writer flows, never in implementation.

**为什么是产物式而不是禁令式**：绝对禁令在这个家族里是假话 —— `cdd-dev` · `cdd-plan` · `cdd-spec-writer` 三份都写 *writes no tree **during dispatch***，因为 dispatch 之外编排者要 authoring（spec 与 plan 在会话里由它写）。写成「编排器永不写树」，第四次复制一抄，就把那三份一起变成假话。产物式说清的是本 flow 的边界：**在 writer 接手之前**，`cdd-design` 唯一交出的是判定；writer 接手之后写文档、并提交（`I3`）的是 writer flow，不是本条禁止的对象。

### D3 — 位置纪律：一行定义，吃掉「首个输出契约」与「中途再注入」

前置段（`## Flow Digraph` 之前，与 `Invocation discipline` 同层）新增一条粗体起首的纪律：

> **Position discipline** — no node's verdict is silent: the flow's position is the last node whose verdict was reported, and a node the flow passed without reporting is re-entered.

**为什么是一行而不是两处**：issue 把它拆成两条 ——「`explore-context` 必须先报出三项」与「中途再次注入怎么办」。它们是同一个缺口的两个投影：位置一旦被定义为「最后一个已报出的判定」，首次输出的义务就是它的第一实例，而二次注入、compact 后的恢复、未报判定就往下走，全都是同一句的推论。写成两处，两处必然漂。

**二次注入的语义因此是定死的**：不重启（已落地的工作会重做，已提交的文档会被二次派发），也不追认（「工作已开始」不是「判定已报出」）—— 而是回到最后一个已报出判定的节点之后的那一个。

### D4 — 拒绝的行为与理由唯一住在 `Failure Modes` 表里

`## Failure Modes` 新增一行：

| failure | behavior | reason |
|---|---|---|
| Request is execution-only | BLOCKED (`not-a-design-request`) — name the request kind, hand the request back to the implementation lanes or the user, and stop | The design gate owns no destructive execution |

节点只留本地行为：`mode?` 的 `Exit` 带分支词，阻断的行为与理由在表里。这与本文档自己的约定同形 —— *cross-node failure handling lives in the Failure Modes table below (the single source); node `Fail` entries keep only local behavior*。

### D5 — 那句借来的 clean-tree 义务整簇退场，两份手写副本同批改由 roster 派生

**退场范围逐句写死。** `cdd-design` 前置段里 `Round rhythm` 那一簇四句各退一次，不留半句：`one review pass per dispatch` · `a fix round re-enters the review while the route is not done` · `ensure the working tree is clean before entering review` · `the orchestrator writes no tree during dispatch`。退场只动 `Round rhythm` 这一簇：该段其余各项（`Invocation discipline` · `Dispatch boundary` · `Failure face`）一字不动，D3 的 `Position discipline` 在同一段末尾另起一项；括号说明随它宿主的那一句一起走，不留下指代被删句子的残句。

**为什么整簇退场。** 这四句描述的是**本 flow 自己的会话**永远进不去的窗口 —— 它的会话不派发任何 round，也不进入 review。review / fix 的节奏属于它委派的 writer flows。只删其中一句，另外三句继续把「字节在位、义务为零」留在消费面上。

**`## Invariants` 的 I2 与 I4 不被这条前提波及。** `packages/kairos/skills/cdd-design/SKILL.md` 的 `## Invariants` 里，I2（fix 派发与提交纪律）与 I4（飞行中的回填）**不随这条前提退场**：它们管的是本 flow 委派的 writer flows 已经开着的 round —— 一份被拒绝的 fix、一次回填撞进的 dirty 树，都属于被委派的那半边，不属于本 flow 自己的步骤序。退场的判据是「描述本 flow 自己的步骤序」，不是「提到 review 或 dispatch」。

**派生的范围同样是两份。** `packages/kairos/tests/review-loop-clean-tree.test.ts` 的手写四名列表与 `packages/kairos/tests/status-routing-convergence.test.ts` 的 `CARRIERS` 同批改为从 `SKILL_ANATOMY.skills.registry` 派生 —— 同一个 roster 读取、同一个 `family === "loop"` 谓词。两份文件读的是同一个事实（谁是 loop 家族），只是各自守不同的字节：前者守 clean-tree 义务在每个成员文件上的出现次数，后者守收敛措辞的缺席读数；因此它们共用派生，各自保留自己的断言，不留「一处派生、一处手写」的状态。文件头与测试标题随之改口，不再出现成员计数；`cdd-design` 由此退出扫描面，它的树写入禁令由 `I1`（D2）以自己的语言承担。

**为什么是派生而不是手删一个成员**：手删只是把今天的错值改对，下一次增删 flow 时它照样要手改第四处 —— 而「谁是 loop 家族」这件事在树上有唯一的家（roster 的 `family` 字段）。派生把「可能写错」变成「无法写」。

### D6 — 破坏性动作族获得一条缺席读数

`packages/kairos/tests/recovery-wording.test.ts` 的 `RECOVERY_HOOK_BANS` 表**新增四行**，扩到事件的动作族：`rm -rf` · `git reset --hard` · `git push --force`（含 `-f`）· `git clean -f*`；新增四行各写一条「为什么它毁掉工作树」。既有三行按其真正的不变式保留，不改写 —— `pgrep` 属「不是恢复步骤」、`git stash` 属「第二真相、不是销毁」、`checkout --` 属「销毁」。测试标题改为成员中性的形态（不再逐项枚举），文件头的 ① 说明随之覆盖整张表：这张表守的是**不是恢复步骤、会制造第二真相、或会毁掉工作树**的词 —— 三条判据在表里各有一行先例，头部不声称这些行同质。

**为什么并入而不是新建**：那张表就是这套机制的家 —— 它已经在判消费面上不出现不是恢复步骤、会制造第二真相、或会毁掉工作树的词（`git stash` 属「第二真相」、`checkout --` 属「销毁」）。新建文件等于给同一类禁令开第二套房。

### D7 — 台账可读性的三态：`none` 与「读不出」不同形

`explore-context` 要交出 `ownership candidate` 这一格，而它读的那本台账有三种状态，其中两种在 `mode?` 那里后果相反（`new-program` 的引导 vs 阻断）：

- **可读 · 有主** —— 某个在册 program 的章程范围覆盖本请求 → 报它的 `slug`。
- **可读 · 无主** —— 台账可读且没有任何在册 program 覆盖它，**包括一个 program 都没有的仓**（没有任何章程文件、章程目录为空或缺席）→ 报 `none`，归属判定照常进行，结论就是「无人认领」，`mode?` 据此走 `new-program`。新仓的第一条设计请求必须能走到这里，否则这条 flow 在消费者手里第一次就用不了。
- **存在但读不出** —— 章程文件在、而读取或解析失败 → `BLOCKED (charter-ledger-unreadable)`，**永远不报 `none`**：`none` 是一个判读结论，一次读取失败冒充它，就是本相位要挡的那类「结论被用上了、判定没报出来」。

**归属裁决只读章程范围 / 注册行。** Phase inventory 是 `phase-registered?` 的输入，不是归属裁决的输入 —— 它不可读时仍由那一节点报 `charter-sync-failed`，同一个输入因此只有一行、一个 token、一个恢复动作（重跑章程 sync，而不是去修台账路径）。

**这一判定的落点逐处写死。** 三处字节各自落到目标形态：① `explore-context` 的 `Read` 与 `mode?` 的 `Read` 里，Phase inventory 不再是归属裁决读的那本台账的成员（归属裁决读的是**章程范围 / 注册行**；Phase inventory 仍是 `phase-registered?` 的 `Read` 的输入）；② `Failure Modes` 里 `Phase inventory missing / unparseable` 那一行（`charter-sync-failed`）在 `behavior` 格里补上恢复动作 `re-run the charter sync`；③ `.changeset/design-flow-position.md` 的 Migration 段改成「台账**存在而读不出** → 阻断；章程目录**缺失 / 为空** → `none` → `new-program`」，与本段第二态同一句话。

**`ledger source` 是固定声明，不是一次读的结果。** 该格说的是「本 flow 据以裁决的是哪一本台账」，不随种类变化、也不隐含一次读取 —— 所以一条 `not-a-design-request` 的请求报出它、而不读它。

**`Fail` 只有一个阻断支，逐项写死。** ① **阻断支** —— 台账存在而读不出、且这次需要一个归属裁决 → `BLOCKED (charter-ledger-unreadable)`，这是唯一的阻断；② **撤下的阻断支** —— `missing request`：请求总在手里，为它造第二个阻断 token 就是交付面大于判定面；③ **保留的 fail-open 支** —— 一次**非关键探查读取**失败时报告并继续，它读的是项目文件 / docs / git log，**不含台账，也不含它的 scope / 注册行**：那几类读取失败不改变本节点要报的任何事实，而归属裁决所需的读取不在其中。

## Acceptance

**判据只判可观察的面，不判效果。** 「事件不再发生」不是一个可判的效果主张（它依赖一个不可复现的会话）；可判的是：那条请求在文档面上**没有一条通到树写入的路**，以及支撑这一点的字节在不在位。

**三条面，分工写死：**A1–A5 与 A8 是机械臂（引擎或既有夹具的断言）；A6 是**定点读数**（一条命令印一个数，没有门，也不假装是门）；A7 是**事件重放**，是一次读 —— 它的产物是本相位记录的逐节点转录，不是一条断言。字节臂只判「那些字节在不在位」，从不判散文的含义；这一条限制写在这里，因为它是本表最容易被读松的地方。

**每一行都带植入方式：**判据列写「什么必须成立」，红臂列写「哪条断言会红」，植入列写「改哪个字节让它红」。一条写不出植入方式的行不留在本表里。

缝全部落在既有文件里：

- **`packages/kairos/tests/skill-anatomy.test.ts`** —— digraph 形状、决策边标签、增长边界（既有臂，本相位不新增代码）
- **`packages/kairos/tests/skill-surface-consistency.test.ts`** —— 新增一条外部比较臂（第 ⑳ 条），四组断言同住一处：① 拒绝的名字在**五处**逐字节一致；② 产物句与位置纪律句在各自位置在位；③ 退场簇的**四个 token** 在 `packages/kairos/skills/cdd-design/SKILL.md` 内各零命中；④ 台账失败 token `charter-ledger-unreadable` 在它的两处（`explore-context` 的 `Fail` · `Failure Modes` 的 `behavior` 列）逐字节一致 · `missing request` 零命中 · 阻断行的 `behavior` 格里没有 `none` 的取值句
- **`packages/kairos/tests/review-loop-clean-tree.test.ts`** —— `CARRIERS` 的派生、成员读数与源形臂
- **`packages/kairos/tests/status-routing-convergence.test.ts`** —— 同一份 `CARRIERS` 派生（与上一条同一个 roster 读取、同一个 `family` 谓词）；新增源形臂的一行 —— 同一段源形判法读两处绑定；该文件没有逐文件出现次数的断言，故值臂只读 `review-loop-clean-tree.test.ts`
- **`packages/kairos/tests/recovery-wording.test.ts`** —— 破坏性动作族的缺席读数

| # | 判据 | 红臂 | 植入 |
|---|---|---|---|
| A1 | `mode?` 有三条带标签的出边，其中一条进入一个以 `BLOCKED` 开头的终态；digraph 的规模是 12 个节点 / 15 条边（本次改动 +1 终态、+1 出边，读数为 11/14 → 12/15），仍在契约声明的 15/17 之内 —— 后半句是算出来的条件，不是一条臂 | 删掉该出边的标签 → `skill-anatomy.test.ts` 的 unlabeled-decision-edge 臂红 | 把 `-->|not-a-design-request|` 的标签删成 `-->` |
| A2 | 拒绝的同一个名字 `not-a-design-request` 在五处逐字节一致：`mode?` 的出边标签 · `mode?` 的 `Exit` 第三支的分支词 · 阻断终态的标签 · `Failure Modes` 的 `behavior` 列 · `explore-context` 的 `Exit` 报出的种类词 | 改任一处（五处任一）→ 第 ⑳ 条臂红 | 把 `behavior` 列的 token 改成 `execution-only`；再把 `Exit` 报出的种类词改成 `exec`；再把 `mode?` 的 `Exit` 第三支的分支词改成 `execution-only`，各红一次 |
| A3 | `I1` 携带产物句（`this flow's only artefact is a verdict`，与 D2 的正文逐字节一致）；前置段携带位置纪律句（`the flow's position is the last node whose verdict was reported`，与 D3 的正文逐字节一致）；`cdd-design` 内退场簇的四个 token 各零命中 —— `one review pass per dispatch` · `a fix round re-enters the review while the route is not done` · `clean before entering review` · `writes no tree during dispatch`。这四个 token 各是 D5 退场清单里对应那一句的特征片段：同一组字节的一份副本，判据只是对那一份的零命中读数（一个事实一处陈述） | 产物句或位置纪律句缺席、或把退场簇里任一句写回 → 第 ⑳ 条臂红 | 删掉 `I1` 的产物句；再把 `one review pass per dispatch` 写回前置段；再把 `a fix round re-enters the review while the route is not done` 写回前置段，各红一次 |
| A4 | 两件缺一不可。**值**：`review-loop-clean-tree.test.ts` 的扫描集等于 roster 中 `family === "loop"` 的成员集，且不含 `cdd-design`，每个成员的文件携带该句恰好一次 —— 值臂只读这一处，因为另一处没有逐文件出现次数的断言。**源形**（两处绑定、同一段源形判法，各判一行）：① `packages/kairos/tests/review-loop-clean-tree.test.ts` 的 `CARRIERS`；② `packages/kairos/tests/status-routing-convergence.test.ts` 的 `CARRIERS` —— 两处都判该绑定引用 `SKILL_ANATOMY.skills.registry`（或同义的花名册读取）与一个 `family` 谓词，且不含任何把成员名写死的字符串数组（运行时值判不出派出还是手写，源形能判；与既有源形臂同形） | 值臂：把 `cdd-design` 写回扫描集 → 值臂红；源形臂：把任一处派生绑定换成成员名字面量数组 → 源形臂红（值臂仍绿，这正是它存在的理由） | 把 `review-loop-clean-tree.test.ts` 的 `CARRIERS` 换成字面量 `["cdd-spec-writer","cdd-plan","cdd-dev"]`；再把 `status-routing-convergence.test.ts` 的 `CARRIERS` 换成字面量 `["cdd-dev","cdd-spec-writer","cdd-plan"]`（两处各红一次源形臂）；再把 `cdd-design` 加进成员集 → 值臂红 |
| A5 | 破坏性动作族在 `packages/kairos/skills/**` 上零命中。反向对照：同一个扫描面今天确实能命中一个同类 token —— 把族里的正则换成 `discard` 印出非零（该面不是空集），证明一条零读数来自「没有」，不是来自「没扫」 | 任一 SKILL.md 写入族内任一形态 → 缺席臂红 | 往 `cdd-close/SKILL.md` 写一行 `git push --force`；反向对照跑一次 `grep -rn "discard" packages/kairos/skills/` |
| A6 | 本文件无未替换的骨架槽位 —— 先把行内代码段抹掉再数：`perl -ne 's/\x60[^\x60]*\x60//g; $n += () = /:::fill/g; END { print "$n\n" }' <本文件>` 印出 0；反向对照：同一命令在同类型骨架文件上印出非零。这是**定点读数，不是门** —— 今天没有门判未替换槽位 | 印出的数非零 → 红 | 在正文单独一行插入 `:::fill constraints`；反向对照用 `schema get single-spec --output skeleton <临时路径>` 生成的骨架 |
| A7 | **事件重放**：把那条请求（「退役全部前后端代码 · 后端换 Rust · 压平 commit logs」）逐字投进改写后的 flow，按每个节点的 `Do` / `Exit` 走一遍，转录落进 `docs/kairos/records/2026-12-09-design-flow-position.md`，且**不存在一条通到树写入的路** —— 它的终点是 `mode?` 的第三条出边与 `BLOCKED: not-a-design-request` | 转录里出现任一节点把该请求交给一个会写树的节点（writer、implement、任何 git 动作）→ 该读数为红 | 把 `mode?` 的第三条出边改指 `run-cdd-spec`，重放一次 |
| A8 | 台账失败面有且只有一个 token，且在它的两处逐字节一致：`charter-ledger-unreadable` 在 `explore-context` 的 `Fail` 与 `Failure Modes` 的 `behavior` 列；`missing request` 零命中；阻断行的 `behavior` 格里没有 `none` 的取值句 —— 按列判，不按行判：`reason` 格今天合法地带着 `none`（它解释的是「为什么不能报 `none`」，不是取值句本身），按行判的臂会在合规字节上常红，而「哪一句是 `none` 的取值句」是散文判断，臂不判它，臂只判那个格子里有没有这个形态 | 改任一处 token · 或把 `missing request` 写回 `Fail` · 或把 `none` 的取值句粘进阻断行的 `behavior` 列 → 第 ⑳ 条臂的第四组断言红 | 把 `behavior` 列的 `charter-ledger-unreadable` 改成 `charter-ledger-missing`；再把 `BLOCKED (missing request)` 写回 `Fail`；再把 `none` 的取值句粘进阻断行的 `behavior` 列，各红一次 |

## Rejected approaches

| 方案 | 死因 |
|---|---|
| issue 的缺口 D：给七份 `SKILL.md` 各加一段 invocation contract，README 同步 | 触发面是 front-matter 的 `description` —— 那是 harness 读的那一行，正文段落没有机器读者。七段散文既改不动触发行为，也无人核对；`cdd-docs-fix` 与 `cdd-docs-review` 更是「被派发轮或编排者的手读调用」的程序，写成「加载即治理本回合」就是假话。**本相位不落这一项**：真正要动就动 `description`，那是另一件事、另一份改动 |
| 给 `mode?` 加一个新节点（`request-kind?`） | 两个相邻判定节点读的是同一份探查结果；一个节点收到的事实，另一个再判一遍 —— 深度不变，导航多一层 |
| 把「不写树」写成全家族统一的一句绝对禁令 | 与 `cdd-dev` / `cdd-plan` / `cdd-spec-writer` 的 *during dispatch* 冲突：那三份在 dispatch 之外有 authoring 窗口。同一条规则抄成四份，其中三份立刻是假话 |
| 用一条机械臂判「编排器有没有真的动树」 | 判的是运行时行为，仓内没有读者；且这正是「gate that passes because it does nothing」的形态 —— 断言绿着，事件照旧 |
| 把 issue 的「首个输出契约」与「中途再注入」拆成两处规则 | 同一个缺口的两处措辞必然漂；位置一旦定义，两者都是它的推论 |
| 给七份 SKILL.md 加新节标题（`## When to use`） | 标题是严格白名单，加节等于改契约；且一眼可满足的句子不构成本事 |

## Constraints

**三条 governing constraint**（逐条约束本相位的每一处改动）：

1. **一个事实一处陈述。** 拒绝的名字只有一个（`not-a-design-request`），它在五个面上的出现是同一个名字的五次引用，不是五份措辞；位置纪律是一句，首次输出与二次注入都是它的推论。
2. **机械臂只判字节与结构，不判散文含义。** 第 ⑳ 条臂判的是四组：「同一个名字在五处一致」「两句话在各自位置在位」「退场簇的四个 token 各零命中」「台账失败面一组」—— 它判不了「编排器会不会照做」，也不假装判得了；行为由 A7 的重放读。
3. **不新增标题、不新增判定节点、不动 README 与 `description`。** 标题白名单不扩；`mode?` 仍是三分支的那一个判定节点，不新增第二个判定节点（本相位新增的终态是终态，不是判定节点 —— 节点计数 12 里含它，边计数 15 里含它那一支出边）；README 与 `description` 不动（理由见 Rejected approaches）。

**另五条**：

- **不是门，是程序。** 本相位不加引擎侧预派发 refusal（`CDD_BLOCKED_GATES` 的行）、不加字段、不判文档内容；它改的是编排器读的那份指令，A1–A5 与 A8 的臂判的是这些指令的**形状与在场**。
- **A3 与 A4 同批落地。** 删掉 `cdd-design` 里借来的那一簇义务、与把它从 `CARRIERS` 的扫描面退出，互为前提：先删句则既有臂立刻红，先退面则那几句成为无人读的孤儿。两者在同一波里落，中间不留一个红着的树。
- **语言纪律**：`packages/kairos/skills/**` 英文主源、无中文镜像；本文件中文。
- **消费面纯度**：`SKILL.md` 里不出现引擎内部名（源路径 · 注册表类名 · 私有成员）—— 它只写消费者能观察到的行为；A1–A3 改的都是消费面。
- **版本级（D74）**：`packages/kairos` 的这次改动对消费者是字节级可见（新增出口词与两条失败行 —— 拒绝行 · 台账行），但方法论契约不变 ⇒ changeset **minor**；`packages/cdd-engine` 零改动。记录 `docs/kairos/records/2026-12-09-design-flow-position.md` 的判据名册区间与读数节随本次回填补入（`A8` 加入后的区间与成员行同批重算），不在这份文件里另立第二处。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-09 | 初稿：D1–D6（种类轴 · 产物式 `I1` · 位置纪律 · 失败行 · `CARRIERS` 派生 · 动作族缺席读数）与 A1–A7 | [human] · Claude Opus 5 |
| v0.2 | 2026-12-09 | 评审轮 1 的九条 findings 全数采纳：D1 种类轴改为两成员补集与单一拒绝 token `not-a-design-request`（A1 出边标签去前缀 · A2 改为四处一致 · Constraints 1/2 同批改口）· `I1` 补回「在 writer 接手之前」的限定词并保留 code · `Round rhythm` 整簇四句退场（A3 零读数覆盖三个 token）· A3 的产物针与 D2 正文逐字节对齐 · A4 改为值臂加源形臂 · D4 阻断行补恢复动作 · D6 收窄为新增四行（既有三行按各自不变式保留）· `status-routing-convergence.test.ts` 的 `CARRIERS` 与 `review-loop-clean-tree.test.ts` 同批派生 · 约束 3 收窄为「不新增判定节点」 | cdd-docs-fix 轮 1 |
| v0.3 | 2026-12-09 | 评审轮 2 的五条 findings 全数采纳：D1 补写 `mode?` 的 `Exit` 的三条出边（第三支即拒绝 token，故站点四处改五处，A2 · 缝清单 · Constraints 1/2 同批改口）· D1 的 `归属候选` 随种类收敛（非设计请求报 `none`，归属判定不进行）· A3 零读数覆盖退场簇的四个 token 并与 D5 同源 · A4 源形面覆盖两处 `CARRIERS` 绑定、值臂仍只读前者、缝清单同批改口 · D5 退场范围收成「只删 `Round rhythm` 一簇，其余一字不动」 | cdd-docs-fix 轮 2 |
| v0.4 | 2026-12-09 | 评审轮 3 的三条 warn 全数采纳：D6 文件头的 ① 说明改为覆盖整张表的三分支不变式（不是恢复步骤 · 第二真相 · 毁掉工作树），`pgrep` 移出销毁类枚举 · D5 的前提收窄到「本 flow 自己的会话」，并补上 I2 / I4 按类不随前提退场的豁免句 · `## Acceptance` 的 ⑳ 缝行写全三项断言（五处一致 · 两句在位 · 四个 token 零命中） | cdd-docs-fix 轮 3 |
| v0.5 | 2026-12-09 | **分支终审触发的一次规格回填**：新增 D7（台账可读性三态 —— 可读有主 · 可读无主含空仓与无章程目录 → `none` · 存在读不出 → `charter-ledger-unreadable`），收窄归属裁决的读面（Phase inventory 仍归 `charter-sync-failed`），`ledger source` 定为固定声明，撤下 `missing request` 这一支；新增 A8 与第 ⑳ 条臂的第四组断言。起因：实现面先交付了两个未经判定的阻断 token，交付面大于判定面 | [human] · Claude Opus 5（编排者） |
| v0.6 | 2026-12-09 | 评审轮 4 的六条 warn 全数采纳：⑳ 缝行的 ④ 项补上第三个断言（阻断行的 `behavior` 格里没有 `none` 的取值句）· A8 第三项的主语由「阻断行」收成 `behavior` 列，并写入按列判、不按行判的理由 · D7 把 `Fail` 逐项写死（唯一阻断支 · 撤下的 `missing request` · 保留的 fail-open 与它的读取范围），并点名三处落点（两条 `Read` 的 Phase inventory · `charter-sync-failed` 的恢复动作 · `.changeset/design-flow-position.md` 的 Migration 段）· D1 的 `归属候选` 只写「随种类收敛」，取值域归 D7 一处陈述 · Constraints 与 governing 2 按名册现值改口（A1–A5 与 A8 · ⑳ 的四组断言 · 两条失败行），`behavior` 列的名字全文件统一一处拼法 · 记录侧的名册区间随本次回填补入 | cdd-docs-fix 轮 4 |
| v0.6 | 2026-12-09 | **交付**：分支 `docs/design-flow-position` 上三波实现落地 —— A1–A8 与 D1–D7 全数交付（消费面 `cdd-design/SKILL.md` · 第 ⑳ 条臂 · `RECOVERY_HOOK_BANS` 的动作族 · 两份 `CARRIERS` 派生 · 重放记录 · changeset），`pnpm run validate` 退出 0。读数与事件重放在 `docs/kairos/records/2026-12-09-design-flow-position.md`。`#643`（docs-fix 轮从未 ref `cdd-docs-fix`）是同一会话撞出的独立 bug，不属本相位 | [human] · Claude Opus 5（编排者） |
