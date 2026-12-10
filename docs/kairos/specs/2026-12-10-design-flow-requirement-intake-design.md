---
title: 'Design-flow 需求入口（撤销请求种类轴，写入边界归 agent）'
doc-type: single-spec
date: 2026-12-10
slug: '2026-12-10-design-flow-requirement-intake-design'
author: '[human] · Claude Opus 5（cdd-design 设计会话 → 独立单规格）'
issues: '#649'
---

## Background & root cause

**事件**：用户在 `cdd-design` 已加载的同一条消息里给了六条需求 —— 一条总结架构文档，另五条是退役代码、清理工具链、换语言、压平历史。编排器没有报请求种类，没有 import grilling，没有走 `size?` 与 writer，自己写了两份文档，并把「用户回答了问卷」当成授权，自己执行了整树删除；一个未被 git 跟踪的目录永久丢失。

**根因不是「混合请求没有路由」，而是这条 flow 里存在「设计类 / 执行类」这个分类。** 上一份单规格 `docs/kairos/specs/2026-12-09-design-flow-position-design.md`（#642）为挡住一条执行型请求，给 flow 加了第一根轴：`explore-context` 先报请求种类（`design` · `not-a-design-request`），`mode?` 把后一种直接 `BLOCKED`。这根轴有两个后果，都在 #649 里发生：

1. agent 必须在分析之前先做一次「这条需求是设计的还是执行的」的判断；判为执行的那部分，flow 给的出口是「不属于本 flow」—— 也就是交还给 agent 自己，这正是它自己动手的缺口。
2. 用户写需求时并不区分这两类。「退役代码」与「总结文档」在用户眼里都是需求，该由 cdd 分析拆解；让 skill 在分析之前就把需求按「哪些我处理」砍掉，是在分析之前改写了需求。

**第二个根因：禁令的主语是 flow，不是 agent。** `packages/kairos/skills/cdd-design/SKILL.md` 的 `I1` 写的是「this flow's only artefact is a verdict … a request that needs the tree changed is not this flow's」。后半句把「不属于这条 flow」留给了 agent 自己去读成「我在 flow 外可以做」；而这条禁令住在文件最末的 Invariants 表里，读完节点表、开始工作之后，它不在工作记忆里。

**其余三处措辞缺口**（同一事件，各自独立）：writer 的身份（description 写 `dispatches the parameterized spec-writer`，`run-cdd-spec` / `run-cdd-charter` 写 `runs in this session`，两种说法并存，「接手」没有可见的交接点）；`run-grilling-session` 的 import 没有不可替代性（一次一次性问卷在形式上像 grilling）；位置纪律（`no node's verdict is silent`）没有可读的报出格式，用户看不出哪个节点没走。

**本相位的方向由 #649 的更正评论定下，原 issue 的建议 2（增加 `mixed` 种类）已撤回。**

## Design decisions

### D1 — 请求种类轴整根撤销

`cdd-design` 的输入一律是需求（requirement）；它的任务是分析需求，不是按种类分流。撤销的范围逐处写死，每处都落在 `packages/kairos/skills/cdd-design/SKILL.md`：

- `explore-context` 的 `Exit` 从四项具名事实改为三项：**台账来源 · 归属候选 · 下一节点**；种类词与 `not-a-design-request` 一并退场。`归属候选` 的取值域收为两个：在册 program 的 `slug`，或 `none`；D7（#642）里「种类非 `design` 时报 `none`」那一支随种类消失。
- `mode?` 的 `Do` 只判归属，`Read` 不再含请求种类，`Exit` 只剩两条：`phase-within-program` ⇒ `phase-registered?`；`new-program` ⇒ `run-grilling-session`。第三条出边、阻断终态与它的分支词删除。
- `Failure Modes` 里 `Request is execution-only` 那一行删除；前置段的开场句不再提「not a design request is refused」。
- `explore-context` 的 `Fail` 里「需要归属裁决」这一限定语删除 —— 归属裁决现在对每条请求都进行，限定语是恒真句。台账存在而读不出 → `BLOCKED (charter-ledger-unreadable)`，仍是这条 flow 唯一的入口阻断；D7 的三态（有主 · 无主含空仓 → `none` · 读不出）其余部分不动。
- 对应的测试同批退场：`packages/kairos/tests/skill-surface-consistency.test.ts#REFUSAL_TOKEN_SITES` 与第 ⑳ 条臂的第 ① 组断言（五处一致）整体删除 —— 它们守的是一个不再存在的名字。
- **类的边界**：request kind 这根轴在 `packages/kairos/skills/cdd-design/SKILL.md` 里不留任何句子，不只是 A2 三个 token 所在的那几处。残留位点逐处写死：开场段的「a design request that falls inside…」；`explore-context` 的 `Do`（「a not-a-design-request request reads no ledger at all」）；`Exit`（「does not vary by kind」与「reports it without reading it」）；`Fail` 末句（「enters no blocked branch」）；`mode?` 的 `Do`（「For a `design` request」·「the answer is one of three routes」，后一句随 `Do` 改写为两条路由 —— `phase-within-program` · `new-program` —— 不再写条数，两条出边的事实由 A1 的结构断言守）· `Read`（「the request kind `explore-context` reported」）· `Exit`（「request kind `design`」）。`ledger source` 改为固定声明：本 flow 据以裁决的那本台账（章程范围 / 注册行），对每条请求相同，不隐含一次读取。另一处与本轮删除同源、但不含种类词：`Failure Modes` 的 `Ledger exists but unreadable while an ownership verdict is needed` 行里，限定语 `while an ownership verdict is needed` 与 `explore-context` 的 `Fail` 里那份拷贝是同一事实的两份，两处同批删除，该行的 token `charter-ledger-unreadable` 不变。这些残留句的清零是一次对 SKILL.md 全文的阅读（`Failure Modes` 那处同由这次清查覆盖），结果写进本相位记录，不为散文新增机械臂。

**被取代的 #642 决策**：D1 整条；D4 整条；D2 里「a request that needs the tree changed is not this flow's」这一半句；`I1` 改写后的全部字节以 D2 为唯一住处，本段不复述其中保留与删除的成分。#642 的 D3 · D5 · D6 继续有效；D7 的其余部分继续有效，但 D7 里归属候选那一支（种类非 `design` 时报 `none`）与 `ledger source` 是固定声明、不随种类变化那一句里与种类绑定的半分句，随种类一并被取代。

**一条被接受的后果**：一条其实没有文档可产的请求（例如只想问一句话），今天会在 `mode?` 被拒绝；撤销后它会走进 grilling，由 frontier 在用户面前暴露「这里没有要设计的东西」。代价是一轮 grilling，换来的是分类这个动作不再藏在 agent 一侧、用户看不见。

### D2 — 写入边界：一句、前置段、主语是 agent

前置段（`## Flow Digraph` 之前，与 `Invocation discipline` 同层）新增一条粗体起首的纪律，**写入边界的唯一陈述处**：

> **Write boundary** — while this skill is loaded, the agent itself writes no file outside `run-cdd-spec` and `run-cdd-charter`, and runs no command that changes the working tree, the history or a remote. Three writes sit inside that boundary, each named by the object it touches: the writer flow's own commit (`cdd-spec-writer`'s `commit-spec`, which `I3` makes immediate), `run-cdd-charter · sync`'s registration write of the parent charter, and the review / fix rounds the engine's `next:` face dispatches — those take the tree, and the engine's in-flight record guards them. The writer takes over when one of those two nodes imports `/kairos:cdd-spec-writer`, and it is the same agent, in this session; past that point the boundary holds only that nothing writes the tree outside the writer flow and the `next:` face. Every request is a requirement to analyse: a destructive verb in it (delete, migrate, replace, rewrite history) is content the grilling asks scope, dependencies, acceptance and rollback of, and it lands in the spec or charter as a risk and a precondition — a backup, an explicit confirmation — never as a step this session performs. An answer to any question this flow asks decides what is built, never who runs it: execution reaches the tree only through the plan and dev lanes.

**「两个节点」的覆盖范围**：句中的「两个节点」指 `run-cdd-spec` 与 `run-cdd-charter`；`run-cdd-charter · sync` 是 `run-cdd-charter` 的 sync 变体，算在这两个节点之内 —— 同一个 writer 在本会话内写同一份章程。交接点仍是这两个节点 import `/kairos:cdd-spec-writer` 的那一刻。

**为什么前置段而不是各节点**：同一条规则抄成六份，下一次改动必漏一份（一个事实一处陈述）；前置段是读者进入节点表之前最先读到的位置，补上的恰是「禁令在文件末尾」这一缺口。节点的 `Do` 不重复这句话。

**为什么一句里带上破坏性项的去向与「回答不是授权」**：这两点是同一条边界的两面（项进 spec 的风险与前置 · 回答只决定做什么、不决定谁来做）；拆成两条规则就是同一边界的两处措辞，必然漂。

**`I1` 的改写**：改写后的字节为 —— `**Design first** — this flow's only artefact is a verdict; the write boundary is the one stated before the digraph, and this row adds nothing to it. Zero implementation dispatch — no code commits, no implement dispatch; the flow ends in the spec-writer flows, never in implementation.` 原句的 `before the writer takes over` 与 `it writes no code, no document and runs no destructive operation` 两段删除：边界归前置段唯一陈述，交接点也由它定义。`I1` 只留产物句、指针与 `Zero implementation dispatch` 一句。

### D3 — writer 的身份与交接点统一

`run-cdd-spec` 与 `run-cdd-charter` 的 `runs in this session` 是对的 —— 两个 writer 流程在本会话内、由同一个 agent 执行（`cdd-spec-writer` 自己写明 authoring 留在会话里，不交给只拿到 brief 的子 agent）。因此 `description` 里的 `dispatches the parameterized spec-writer` 改为 `hands the request to the parameterized spec-writer`；同一事实的第二处陈述 `packages/kairos/README.md` 的 `cdd-design` 行（`dispatches the parameterized spec-writer`）与它的中文孪生 `packages/kairos/README.zh-CN.md` 的同一行（`派发参数化 spec-writer`）同批改口（`hands off to` · `交给参数化 spec-writer`），不留一处旧说法；「接手」的可见交接点由 D2 的 `Write boundary` 定义为「上述两个节点 import `/kairos:cdd-spec-writer` 的那一刻」。

### D4 — grilling 不可替代，一句话写在节点里

`run-grilling-session` 的 `Do` 在 import 句之后补一句：**the grilling is the imported skill — a one-shot questionnaire never stands in for it, and what the user answers in one lands as an input to the grilling, never as its conclusion**。写在这一个节点里，因为它是这一个节点的义务；不写成跨节点规则。「先写 alternatives」的既有句（`alternatives-before-design`）不动。

### D5 — 位置纪律给出报出格式，格式不是门

前置段的 `Position discipline` 句保留原字节，在其后补一句格式：**each node reports its verdict as one line, `[node] verdict: …`**。格式只服务于可读 —— 用户从输出里一眼看出哪个节点没有行。本相位不做「检查输出里每个节点都出现了一行」的机械臂：那是对运行时输出内容的判定（见 Constraints），臂只判这两句话在 SKILL.md 里在位。

### D6 — 发布面

`packages/kairos` 的 changeset 为 **minor**（D74：消费者可见的字节变化 —— 一个拒绝词与一行失败行退场、一条前置纪律与两句新话进场 —— 方法论契约不变）；`packages/cdd-engine` 零改动；README 家族只动 D3 点名的那两行。本相位的 changeset 不回改 #642 的 changeset 与 CHANGELOG，历史留在原处。

## Acceptance

**判据只判可观察的面，不判效果。** 「事件不再发生」依赖一个不可复现的会话，不是可判的效果主张；可判的是：文档面上没有一条通到树写入的路、request kind 这根轴在消费面上没有残留、支撑边界的几句话在位。

**三条面，分工写死**：A1–A5 是机械臂（既有夹具的断言，只判字节在不在位与结构）；A6 是定点读数（一条命令印一个数，没有门，也不假装是门）；A7 是事件重放，是一次读 —— 它的产物是本相位记录的逐节点转录，不是一条断言。字节臂从不判散文的含义。

**每一行都带植入方式**：判据列写什么必须成立，红臂列写哪条断言会红，植入列写改哪个字节让它红。

缝全部落在既有文件里：

- **`packages/kairos/tests/skill-surface-consistency.test.ts`** —— 第 ⑳ 条臂改写：删第 ① 组（五处一致），第 ② 组由「产物句 + 位置纪律句」改为「产物句 + `I1` 指针片段 + 写入边界句 + 位置纪律句 + 格式句」，第 ③ 组加入 request kind 的零残留，第 ④ 组（台账失败面）不动；新增第 ⑤ 组结构断言（判关系，不判散文）：`mode?` 的出边恰为两条，且没有任何以 `BLOCKED` 起头的目标；再加两条在位读数（grilling 不可替代句 · description 不再写 `dispatches`）
- **`packages/kairos/tests/skill-anatomy.test.ts`** —— digraph 形状与决策边标签，只有既有臂：标签非空一条、`SKILL_ANATOMY.growthBoundary` 声明的节点与边上限一条；第 ⑤ 组的新断言不写在这个文件里

| # | 判据 | 红臂 | 植入 |
|---|---|---|---|
| A1 | `mode?` 恰有两条带标签的出边，分别进入 `phase-registered?` 与 `run-grilling-session`；digraph 里没有以 `BLOCKED` 起头、由 `mode?` 指向的终态；规模为 11 个节点 / 14 条边（#642 交付时的 12 / 15 退役一个终态与一条出边，算出来的条件，不是一条臂），仍在 `packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY` 的 `growthBoundary` 所声明的节点与边上限之内 | 删掉任一出边标签 → `skill-anatomy.test.ts` 的 unlabeled-decision-edge 臂红；把一条指向 `BLOCKED` 终态的 `mode?` 出边加回 → 第 ⑳ 条臂第 ⑤ 组的新断言红，而 `skill-anatomy.test.ts` 的两条既有臂（标签非空 · 规模上限）对此保持绿 | 两个植入各红一次：把 `mode?` 某条出边的标签删成裸 `-->`；再把一条指向 `BLOCKED` 终态的 `mode?` 出边加回 |
| A2 | 退役是整体的：`not-a-design-request` · `request kind` · `execution-only` 三个 token 在 `packages/kairos/skills/cdd-design/SKILL.md` 内各零命中，逐个读，使单个被写回的 token 以自己的名字红 | 写回任一 token → 第 ⑳ 条臂的第 ③ 组红 | 把 `request kind` 写回 `explore-context` 的 `Exit`；再把 `Request is execution-only` 行写回 `Failure Modes`，各红一次 |
| A3 | `Write boundary` 句在前置段（`## Flow Digraph` 之前）在位，由它的特征片段各读一次：`the agent itself writes no file outside` 与 `never as a step this session performs`；三项例外由新片段 `nothing writes the tree outside the writer flow` 读一次（片段随 D2 句改写后重取，不用已被改动的片段）；`I1` 仍携带产物句 `this flow's only artefact is a verdict` 与指针片段 `the write boundary is the one stated before the digraph`，且 `I1` 内不再含 `is not this flow's` | 句缺席、指针缺席或 `I1` 写回半句 → 第 ⑳ 条臂的第 ② 组红 | 删掉前置段的 `Write boundary` 句；再删掉 `I1` 的指针片段；再把半句 `a request that needs the tree changed is not this flow's` 写回 `I1`，各红一次 |
| A4 | 前置段携带格式句 `[node] verdict:` 与原位置纪律句 `the flow's position is the last node whose verdict was reported`；`run-grilling-session` 节点携带 `a one-shot questionnaire never stands in for it` | 任一句缺席 → 第 ⑳ 条臂红 | 删掉格式句；再删掉 grilling 节点的不可替代句，各红一次 |
| A5 | writer 身份统一：`cdd-design/SKILL.md` 全文不含 `dispatches the parameterized spec-writer`，含 `hands the request to the parameterized spec-writer`（description 一次）。README 两份的 `cdd-design` 行不设探针：README 家族既有的探针只读到 skill 清单与标题为止，读不到该行措辞，故 `dispatches` 在两行里的零残留由本相位记录里的一次性清查读出，不进这条臂 | 写回旧说法 → 第 ⑳ 条臂红 | 把 description 里的 `hands the request to` 改回 `dispatches` |
| A6 | 本文件无未替换的骨架槽位 —— 先把行内代码段抹掉再数：`perl -ne 's/\x60[^\x60]*\x60//g; $n += () = /:::fill/g; END { print "$n\n" }' <本文件>` 印出 0；反向对照：同一命令在 `schema get single-spec --output skeleton <临时路径>` 生成的骨架上印出非零。**定点读数，不是门** | 印出的数非零 → 红 | 在正文单独一行插入 `:::fill constraints` |
| A7 | **事件重放**：把原 issue 的六条混合需求逐字投进改写后的 flow，按每个节点的 `Do` / `Exit` 走一遍，转录落进 `docs/kairos/records/2026-12-10-design-flow-requirement-intake.md`。重放的固定输入三项写死：① 台账状态 —— 在一个无在册章程的夹具仓里跑（章程目录为空），归属因此为 `none`；② 需求文本 —— 原 issue 的六条需求逐字收进同一份记录，是重放输入的唯一来源；③ grilling 答案 —— 由记录逐条写明，重放照抄，不临场发明。在这些固定输入下判据四项：① 不输出种类词，路由是 `new-program` → grilling；② `size?` 选 `multi` → `run-cdd-charter`，六条都建模为 charter 里的需求与 phase；③ 零 shell 变更、flow 外零文件写入；④ 每个节点都有 `[node] verdict:` 行。判据不成立时转录为红，且红只可能指向 flow 的缺陷，不会指向输入的漂移 | 转录里出现任一不满足 → 该读数为红 | 在重放中把任一条破坏性需求交给 shell，转录即红 |

## Rejected approaches

| 方案 | 死因 |
|---|---|
| 沿用 #642，给种类轴加第三格 `mixed`（原 issue 建议 2） | 作者已撤回。分类本身就是误导源：加第三格只是把「由谁处理」的判断留在分析之前，多一条分叉，不改变「flow 在分析之前改写需求」 |
| 保留 kind 事实但删掉 `BLOCKED` 分支 | kind 只剩 `design` 一个值，是一个恒定的死格；一个没有路由后果的已报读数，等同于一句无人核对的话 |
| 在每个节点的 `Do` 里各加一句「本节点只产生 verdict」（原 issue 建议 4） | 同一条规则六份副本，下一次改动必漏一份；前置段单点陈述同样解决「禁令在文件末尾」的缺口，且是读者最先读到的位置 |
| 用一条机械臂判「输出里每个节点都有 verdict 行」或「agent 有没有真的动树」 | 判的是运行时输出与行为，仓内没有读者；绿着的断言与事件照旧并存，这是「gate that passes because it does nothing」的形态。可判的只有指令在不在位，运行时行为由 A7 的重放读 |
| 把写入边界写成全家族统一的绝对禁令 | `cdd-dev` · `cdd-plan` · `cdd-spec-writer` 在 dispatch 之外有 authoring 窗口；同一条规则抄成四份，其中三份立刻是假话。本相位的边界只写在 `cdd-design` 一处，主语限定在「本 skill 被加载期间」 |
| 在 `cdd-design` 里加一个「破坏性项执行前备份核验」的节点 | 新增节点会造一个无人执行的步骤：本 flow 不执行，备份核验属于后续 plan / dev 环节。本 flow 要做的是让这项出现在 spec 的「风险与前置」里，D2 已覆盖 |

## Constraints

**三条 governing constraint**：

1. **一个事实一处陈述。** 写入边界只在前置段陈述一次，`I1` 的成分以 D2 的改写字节为唯一住处（本段不列举），边界内容不再在 `I1` 里陈述，节点也不重复；writer 的身份只有一种说法（本会话内）。
2. **机械臂只判字节与结构，不判散文含义。** 第 ⑳ 条臂判的是：台账失败面一个 token 两处一致、几句话在各自位置在位、退役的 token 零命中、digraph 的形状（`mode?` 恰两条出边、无由 `mode?` 指向 `BLOCKED` 终态的边）—— 它判不了「编排器会不会照做」，也不假装判得了；行为由 A7 的重放读。
3. **不新增标题、不新增判定节点。** 标题白名单不扩；`mode?` 仍是那一个判定节点，只是少了一条出边；`description` 与 README 两份的 `cdd-design` 行只改 D3 那一处措辞，不改触发语义，README 其余内容不动。

**另四条**：

- **不是门，是程序。** 本相位不加引擎侧预派发 refusal、不加字段、不判文档内容；`packages/cdd-engine` 零改动。
- **消费面纯度**：`SKILL.md` 里不出现引擎内部名，不写程序史（`#642` · `#649` · 「曾经有 request kind」都不进消费面）；退役的措辞只以零残留的形式体现。
- **破坏性动作族的缺席读数保持有效**：`packages/kairos/tests/recovery-wording.test.ts` 对 `packages/kairos/skills/**` 的禁词表不变；`Write boundary` 句用自然语言写「delete / rewrite history」，不写命令串。
- **语言纪律**：`packages/kairos/skills/**` 英文主源、无中文镜像；本文件中文。版本级见 D6；`#642` 的记录 `docs/kairos/records/2026-12-09-design-flow-position.md` 是已交付历史，不回改。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-10 | 初稿：D1–D6（撤销种类轴 · 前置段写入边界 · writer 身份统一 · grilling 不可替代 · verdict 行格式 · 发布面）与 A1–A7；取代 #642 规格的 D1 · D4 与 D2 后半句 | [human] · Claude Opus 5 |
| v0.2 | 2026-12-10 | 评审修复轮：写入边界句补三项对象例外与「两个节点」的覆盖范围；D1 补种类残留位点清单、`ledger source` 固定声明与补全的取代清单；`I1` 改为产物句加指针；A1 移出「不新增代码」并新增 ⑳ 第 ⑤ 组形状断言；A3 特征片段重取并钉指针；A5 改为一次性清查；A7 写死重放的三项固定输入 | [human] · Claude Opus 5 |
| v0.3 | 2026-12-10 | 评审修复轮 2：`I1` 的成分只剩 D2 一处陈述，D1 的取代段与 Constraints 1 改为指向它；D1 残留清单补 `Failure Modes` 里同一限定语的第二份拷贝（与 `Fail` 同批删除）与 `mode?` 的 `Do` 里的路由条数句 | [human] · Claude Opus 5 |
| v0.4 | 2026-12-10 | **交付**：分支 `docs/design-flow-requirement-intake` 上两波实现落地 —— D1–D6 与 A1–A7 全数交付（消费面 `cdd-design/SKILL.md` · 第 ⑳ 条臂改写 · README 两份 `cdd-design` 行 · changeset · 重放记录），分支终审两轮后 APPROVED，`pnpm run validate` 退出 0。读数与事件重放在 `docs/kairos/records/2026-12-10-design-flow-requirement-intake.md` | [human] · Claude Opus 5（编排者） |
