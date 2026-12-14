---
title: '冻结块纪律：把一条已写成散文的规则放回槽位，并把已派生的冻结集印到编排者的指令行'
doc-type: single-spec
date: 2026-12-14
slug: 2026-12-14-frozen-block
author: kang
issues: '#675'
---

## Background & root cause

`#675` 追的是一个真实的两轮空转：三条 finding 落在**已随波次闭合的任务块**里，编排者的裁定让 fix 轮去改它们，引擎连记两次 `contract-violation`，第三次改走相位记录才通。

查过之后，缺口的形状与 issue 初稿写的不同 —— 引擎把该说的都说了，问题在于**说给谁**、以及**规则住在哪里**。

**引擎侧已有的四个面**（同一份派生，四个消费者）：

| 面 | 声明点 | 做什么 |
|---|---|---|
| 派生 | `packages/cdd-engine/src/run/advance/reads.ts#AdvanceReads#frozenOf` | 从账本已闭合波次 × 计划的任务块得出冻结集；只此一处派生 |
| 声明 | `packages/cdd-engine/src/run/gate/preflight.ts#PreFlight#planFreeze` | 派发前把集合交给 `checked:` 行，**只声明、不拒绝**（`tree-clean` 先跑，基线即干净树，轮次的改动尚不存在） |
| 收窄 | `packages/cdd-engine/src/run/dispatch/values.ts` 的 `FROZEN_BLOCKS` 槽 | 无条件把能力句收窄成 `may.amend = content except blocks {…}`；空集不印，句子与声明形式逐字节相同 |
| 判定 | `packages/cdd-engine/src/run/advance/lifecycle.ts#Lifecycle#frozenViolationsOf` | 派发基线 vs 轮次结束逐字节比块的整片；变了记 HARD，印文已点名记录路线（「the difference belongs in the phase record, never in the plan」） |

**缺口一（引擎，一处）**：那份已派生的集合只进入**子轮的 prompt**，从不进入**编排者的 `next:` 行**。于是写裁定的那一侧看不见它 —— 而写裁定的是编排者。

**缺口二（技能，一处）**：冻结规则本身写得很完整，却住在 `packages/kairos/skills/cdd-plan/SKILL.md` 的 `author-plan` **节点散文**里，不在 `## Disciplines` 之内。后果是三重的：臂 (b) 的 `Applies to` 看不见它；`disciplineFamilies` 没有它的行，于是没有任何一条臂判它；而另外两份会写裁定与批次的技能对它一个字都没有。

**缺口三（一处，来自缺口的成因）**：`Write authority` 家族的 `Rule` 已经写着「the **structure face**……is never the round's」与「the orchestrator **batches** it onto that document's own line」，却从没说批次**不得落进冻结块**。

## Design decisions

**D1 · 引擎：已派生的集合印到 `next:` 行，复用已有的行名与拼法。**
doc-shape 的 hop 其目标文档声明了冻结块时，`next:` 行携带 `plan-freeze: {1, 2, 3, 4}` —— 与子轮 `checked:` 行里的那一段**同一行名、同一拼法**，集合的括号与连接由 `packages/cdd-engine/src/surface/words/words.ts#Words#checkedPlanFreeze` 一处产出（该函数的注释即本条的判据：「a block list has ONE spelling」）。行的合成点在 `packages/cdd-engine/src/surface/render/route.ts`：该片作为行末的**独立一格**接在既有 readback 句之后，用该行既有的分隔符，不新增分隔符、不改 readback 句自身的字节。

空白与不可读两个边界由已有的行序与派生自行处置、不另立判据：集合为空（目标是无任务块的文档，或计划不是 doc-shape 目标）则该行不印任何字节，与今日逐字节相同；目标文档读不出时 `frozenOf` 交空集 —— 而那是**不可达**的一格，因为 `doc-contract` 与 `plan-ledger` 都在 `plan-freeze` 之前判，读不出的目标在那两行就已被拒（行序见 `packages/cdd-engine/src/run/gate/preflight.ts` 的行集声明）。

**D2 · 技能：新开一个 family，标题 `Frozen block`（`frozen-block`），载体两份。**
载体是 `cdd-plan`（`author-plan` · `NEXT-LOOP`）与 `cdd-dev`（`NEXT-LOOP`）。`cdd-spec-writer` 不载：规格没有任务块，冻结集按构造恒空。family 行先进 `packages/cdd-engine/src/docs/identity/skill-anatomy.ts` 的 `disciplineFamilies`，再由两份技能携带 —— 声明面在前、散文在后，与已有 family 的顺序约定一致。

**D3 · 该 family 的三字段（两份载体逐字节相同）。**

- **Rule**：一个任务块自其任务集首次闭合起，块内既有字节一个都不变；冻结是单调的 —— 重算的波次、重开的波次都不解冻。块是单位，冻结面是它的一整段连续字节，从标题行到最后一行。块与已交付内容之间的分歧因此有两条处置、没有第三条：把差异登记进相位记录，或作为新任务带走 —— 绝不把它改回块里。派发声明的那份冻结集，就是一条裁定所能假定的全部：裁定点到一个冻结块时，点的是记录的，不是这一轮的。下一个设计这份文档的人经 charter 的 `Record` 格读到那处差异。
- **Reason**：块记的是「当时允许造什么」，把它改来与交付一致，等于让记录与交付再也不会分歧 —— 唯一能举证它们曾经分歧的东西就此消失。
- **Authority**：`words:plan-freeze` —— 引擎为这份集合印出的那个行名。`words` 类的成员由「声明面印出的标签」派生，因此一个已印出的行名以未经编辑的方式入册：派生里没有它时，计划补的是那个声明面，不是成员表里的一行手抄。

**D4 · `author-plan` 段收缩为指针 + 计划作者的机械。**
`packages/kairos/skills/cdd-plan/SKILL.md` 的 `Do` 块里那段冻结文字分成两半：**不变量与处置**移入 D3 的纪律（一处家）；留下的只有计划作者才做的机械 —— 差异块的三行形式（`delivered-as:` / `planned:` / `built:`，一个字段一行）、四种情形（空 · 不变 · 一对多 · 缺字段）、以及记录目录在文档世界之外这一事实。段落开头指向纪律，不复述它。

**D5 · 记录不给闸、不给新行；它的读者写在页上。**
board 的 `record` 一词已被在飞的派发记录占用（`pid` · `op` · `cycle` · `attempt` · `slug` · `wave`），而 board 词表里没有承接差异的第二个词；引擎不解析 `delivered-as`。因此不给记录加闸，也不加 board 行：读者由 D3 的 `Rule` 点名（下一个设计者，经 charter 的 `Record` 格 —— 那已是一条受检的关系：目标文件必须存在）。

## Acceptance

- **A1 · 引擎印点** — 锚在 `packages/cdd-engine/src/surface/render/__tests__/render.test.ts`（该文件已有 `plan-freeze` 行「byte for byte」那条）。两条臂：doc-shape hop 且集合非空 ⇒ `next:` 文本含 `plan-freeze: {3, 7}`；集合为空 ⇒ 文本与不含该片的今日字节逐字节相同（违规必报 · 邻居沉默）。
- **A2 · 槽位闭合** — 锚在 `packages/kairos/tests/skill-anatomy.test.ts`。`disciplineFamilies` 有 `frozen-block` 行；两份载体各有一条 `### Frozen block`；臂 (a) 的闭集判据覆盖到它。
- **A3 · 同 family 同字节** — 锚在 `packages/kairos/tests/skill-surface-consistency.test.ts`。`cdd-plan` 与 `cdd-dev` 的该条纪律，`Rule` · `Reason` · `Authority` 三字段逐字节相同，`Applies to` 各自只点本技能的节点。
- **A4 · 消费面纯净** — 锚在 `packages/kairos/tests/grep-sweep-regression.test.ts`。该条纪律正文零命中引擎源码路径、类成员名、声明面标识符。
- **A5 · 指针不重复** — `author-plan` 段收缩之后，冻结的不变量在两份技能里各只有一处陈述（纪律本身）；该段只剩 D4 列出的机械。判据是一条阅读：段内不再出现「两条处置」的复述。

## Rejected approaches

| 驳回 | 理由 |
|---|---|
| 派发前**拒绝**计划线的 fix | 引擎的声明面注释已给出理由且成立：`tree-clean` 先跑，树即基线，轮次的改动还不存在 —— 派发时判的是尚未写出的字节 |
| 在 finding 上打类型化分类（`block-only` / `block+tree` / `still-an-input`） | 那个值是**阅读判断**（这句话在说树还是只在说块？）塞进类型化槽位：形状像结构，值却是猜的，于是没人再读它 |
| board 加一行印记录的差异 | `record` 一词在 board 上已被占用；引擎不解析 `delivered-as`（零命中）；「未结」是语义判断 —— 差异节是 append-only 的事实，不是债 |
| 给记录的差异节加结构检查（`delivered-as` 必须点名存在的 task id） | 记录刻意在文档世界之外、无摘要；加闸即把它变成文档。且它判不出真正出过事的形态：某节的**内容过期**（P3 分支终审的 F2），而 id 存在 |
| 把冻结规则并进 `Write authority` | 那条 family 的不变量是**归属**（谁写哪个面），冻结的不变量是**时间**（闭合的过去不改）。一张卡需要用 "and" 才能说清，描述的就是两个对象 |
| `still an-input` 作为第三类处置 | 追加任务本就是计划的正常机制；多一类只增散文、无判据 |

## Constraints

- **消费面纯净**：纪律正文是发行文件，只许点消费者能观察到的东西（`implement` · `review` · `fix`、旗标、印出的行），不许点引擎源码路径、注册表名、类成员名。
- **一处拼法**：冻结集的括号与连接只由 `checkedPlanFreeze` 产出；`next:` 行与 `checked:` 行不得各自拼一份。
- **记录无摘要**：本规格不给 `docs/kairos/records/**` 任何 digest 或闸 —— 它免于摘要是它作为记录的前提。
- **版本级**：两个包各一条 `minor`。方法论契约不变（流程语义不动）。
- **`disciplineStage: closed` 保持**：新增 family 是加法的，不改段集判据。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-14 | 初稿：引擎印点（D1）· 新 family（D2/D3）· 段收缩为指针（D4）· 记录读者写在页上（D5）；六条驳回 | kang |
