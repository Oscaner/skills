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

**缺口二（技能，一处）**：冻结规则本身写得很完整，却住在 `packages/kairos/skills/cdd-plan/SKILL.md` 的 `author-plan` **节点散文**里，不在 `## Disciplines` 之内。后果是三重的：臂 (b) 的 `Applies to` 看不见它；`disciplineFamilies` 没有它的行，于是没有任何一条臂判它；而会写裁定与批次的其余技能里，`cdd-dev` 只有 `NEXT-LOOP` `Exit` 的一句处置（`packages/kairos/skills/cdd-dev/SKILL.md`：两条处置的枚举 + 「never by reopening the wave」），**没有不变量** —— 那条不变量一旦成文，它那句就是同一条判据的第二处陈述；其余六份技能对它一字未提（`grep -c frozen`：`cdd-plan` 3 · `cdd-dev` 1 · 其余 0）。收窄面因此是两份载体，不是一份（D4）。

**缺口三（一处，来自缺口的成因）**：`Write authority` 家族的 `Rule` 已经写着「the **structure face**……is never the round's」与「the orchestrator **batches** it onto that document's own line」，却从没说批次**不得落进冻结块**。

## Design decisions

**D1 · 引擎：已派生的集合印到 `next:` 行，复用已有的行名与拼法。**
已派生的冻结集非空时，doc-shape 的 hop 其 `next:` 行在行末携带**一个括号句**：`(plan-freeze: {3, 7})`。括号就是「这不是命令的一部分」的记号 —— 与 fix hop 的 readback 句同一个括号形式，因此行尾裸片读法被排除，编排者按「follow the next line literally」照抄也不会把集合读成命令的参数。四格各自落定：

- **形**：`(plan-freeze: {3, 7})` —— 行名 + 冒号 + 空格 + 集合，整体入括号。
- **位**：行末，接在该 hop 已有的全部文本之后；它自身之外不新增任何分隔符。
- **分隔**：与前面的命令片段之间**一个空格** —— 该行既有的连接方式。这一行不引入 ` · `（那个分隔符是 capsule 的 `reason:` 格与 `checked:` 行的事，`packages/cdd-engine/src/surface/words/words.ts#Words#capsuleSeparator`，`next:` 行上没有它）。
- **来源**：集合由 `packages/cdd-engine/src/run/advance/reads.ts#AdvanceReads#frozenOf` 派生 —— 判据措辞是「**已派生的冻结集非空时**」，不是「目标文档声明了冻结块」：声明冻结的是账本，文档不声明它。

集合的括号与连接由 `packages/cdd-engine/src/surface/words/words.ts#Words#checkedPlanFreeze` 一处产出（该函数的注释即本条的判据：「a block list has ONE spelling」），行名与子轮 `checked:` 行里的那一段同一来源（见 A2），合成点在 `packages/cdd-engine/src/surface/render/route.ts#RouteRenderer#nextValue`：该格多接一个入参，其余字节由它照旧拼出。**一处合成，读它的行同印**：`nextValue` 是唯一合成点，它的使用处 —— board 的 `next:` 行（`boardRows`）· capsule 的 `next:` 行（`capsuleRows`）· refusal 的 route 行（`refusalDetails`）· task face 的 refusal 行（`lineRefusalText`）—— 读同一个值，因此都印它；反过来，「只印一处」的实现需要第二个合成点，正是本条排除的分叉。

空白与不可读两个边界不另立判据：集合为空（目标是无任务块的文档，或计划不是 doc-shape 目标）则该行不印任何字节，与今日逐字节相同 —— 这就是保留的处置（A1 第二臂已覆盖）。不可读那一格：行序上 `doc-contract` 与 `plan-ledger` 确在 `plan-freeze` 之前（`packages/cdd-engine/src/run/gate/preflight.ts#STRUCTURE_ROWS`），但两行对 `null` 都只记 `ran`、不拒 —— `#docContract` 在 `ctx.doc === null` 时返 `refusal: null`，`#planLedger` 在 bundle 为 null 时同样 —— 而 `reads.ts#AdvanceReads` 的 `#docOf` 读不出文件时正返回 null；这一格今天走不到，是 **frame 组装**对同一坐标先返 `read-failure` 所为（`packages/cdd-engine/src/run/advance/frame.ts#Frame` 的 `#slugOf`）。本条因此把守卫记在那一处，不记在前面的行序上，也不为它另立判据。

**D2 · 技能：新开一个 family，标题 `Frozen block`（`frozen-block`），载体两份。**
载体是 `cdd-plan`（`author-plan` · `NEXT-LOOP`）与 `cdd-dev`（`NEXT-LOOP`）。`cdd-spec-writer` 不载：规格没有任务块，冻结集按构造恒空。family 行先进 `packages/cdd-engine/src/docs/identity/skill-anatomy.ts` 的 `disciplineFamilies`，再由两份技能携带 —— 声明面在前、散文在后，与已有 family 的顺序约定一致。

**D3 · 该 family 的三字段（两份载体逐字节相同）。**

- **Rule**：一个任务块自其任务集首次闭合起，块内既有字节一个都不变；冻结是单调的 —— 重算的波次、重开的波次都不解冻。块是单位，冻结面是它的一整段连续字节，从标题行到最后一行。块与已交付内容之间的分歧因此有两条处置、没有第三条：把差异登记进相位记录，或作为新任务带走 —— 绝不把它改回块里。派发声明的那份冻结集，就是一条裁定所能假定的全部：裁定点到一个冻结块时，点的是记录的，不是这一轮的。下一个设计这份文档的人经 charter 的 `Record` 格读到那处差异。
- **Reason**：块记的是「当时允许造什么」，把它改来与交付一致，等于让记录与交付再也不会分歧 —— 唯一能举证它们曾经分歧的东西就此消失。
- **Authority**：`words:plan-freeze:` —— 引擎为这份集合印出的那个行名，**带尾冒号**，与已发行值（`words:status:` · `words:CDD_BLOCKED:` · `words:log:`）同形。它不是新词：`plan-freeze` 是 gate 行名，`checked:` 行把它印成 `plan-freeze: {3, 7}`，而 `words` 类的成员由「声明面印出的标签」派生 —— `packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY#authorityMembers` 的原话是「a label the engine starts rendering joins the class unedited」—— 因此这个已印出的行名以未经编辑的方式入册。缺的是**派生的读面**，不是成员表里的一行：`checked:` 行的行名由 `packages/cdd-engine/src/surface/render/route.ts#RouteRenderer#rowLine` 的 `${row.row}: ……` 拼出，`packages/kairos/tests/skill-anatomy.test.ts#printedWordLabels` 的收集面今天没读它（补法见 A2，不是手抄一行）。不取 `words:checked:`：那个值指向整族的标题，本条指的不是族，而是这一行。

**D4 · 两份载体的既有陈述各收缩为指针。**
`packages/kairos/skills/cdd-plan/SKILL.md` 的 `author-plan` `Do` 块里那段冻结文字分成两半：**不变量与处置**移入 D3 的纪律（一处家）；留下的只有计划作者才做的机械 —— 差异块的三行形式（`delivered-as:` / `planned:` / `built:`，一个字段一行）、四种情形（空 · 不变 · 一对多 · 缺字段）、以及记录目录在文档世界之外这一事实。段落开头指向纪律，不复述它。
`packages/kairos/skills/cdd-dev/SKILL.md` 的 `NEXT-LOOP` `Exit` 里那一句同样一分为二：**保留**它说的「本节点怎么读出下一步」（那句在它自己的职责内）；**移出**处置枚举（「a difference section in the phase record, or a new task」）与「never by reopening the wave」—— 两半都是 D3 的不变量，后者本就是「冻结单调」的一部分。指针写法与 `author-plan` 一致：点名 `Frozen block` 纪律，不复述。两份载体就是 A5 的判据必须读两个文件的原因：只收缩 `author-plan` 会把同一条判据留在 `cdd-dev` 里成为第二处陈述。

**D5 · 记录不给闸、不给新行；它的读者写在页上。**
board 的 `record` 一词已被在飞的派发记录占用（`pid` · `op` · `cycle` · `attempt` · `slug` · `wave`），而 board 词表里没有承接差异的第二个词；引擎不解析 `delivered-as`。因此不给记录加闸，也不加 board 行：读者由 D3 的 `Rule` 点名（下一个设计者，经 charter 的 `Record` 格 —— 那已是一条受检的关系：目标文件必须存在）。

## Acceptance

- **A1 · 引擎印点** — 锚在 `packages/cdd-engine/src/surface/render/__tests__/render.test.ts`（该文件已有 `plan-freeze` 行「byte for byte」那条）。两条臂，两条都是**整行等值**（`toEqual` 一整行，`toContain` 不再接受）：doc-shape hop 且已派生的冻结集非空 ⇒ `next:` 行整行 —— 既有文本 + 一个空格 + `(plan-freeze: {3, 7})`；集合为空 ⇒ 整行与今日逐字节相同（违规必报 · 邻居沉默）。同一合成点被多处读，故该臂对两个消费者各判一次：board 的 `next:` 行与 `lineRefusalText` 的 refusal 行。
- **A2 · 槽位闭合** — 锚在 `packages/kairos/tests/skill-anatomy.test.ts`。`disciplineFamilies` 有 `frozen-block` 行；两份载体各有一条 `### Frozen block`；臂 (a) 的闭集判据覆盖到它。同一条臂再判 Authority 的两个共用产出点：臂 (d) 对 `words:plan-freeze:` 绿 —— 这要求把 gate 行名纳入 `#printedWordLabels` 的收集面（`checked:` 行的行名由 `#rowLine` 拼出，今天收集面没读它）；以及它们各自的产出点不再手拼 —— `values.ts` 的 `FROZEN_BLOCKS` 改调 `checkedPlanFreeze`（` except blocks {3, 7}` 的字节不变），`route.ts` 的 `next:` 行名取自同一派生面而不新写字面量（判据：两处产出点不含手拼的 `{` 或 `"plan-freeze"` 字面量）。不另加一条判 arm (d) 已判之事的臂。
- **A3 · 同 family 同字节** — 锚在 `packages/kairos/tests/skill-anatomy.test.ts`，与 A2 同一文件、不同的臂（A2 判存在与闭集，A3 判同 family 同字节）。`cdd-plan` 与 `cdd-dev` 的该条纪律，`Rule` · `Reason` · `Authority` 三字段逐字节相同，`Applies to` 各自只点本技能的节点。这条臂**不需要新写**：`disciplineFamilies` 加一行、两份载体各一条 `### Frozen block` 之后，臂 (c)（`SkillAnatomyCheck.familyEquality`）自动比较三字段、臂 (b)（`SkillAnatomyCheck.appliesToProblem`）自动判 `Applies to`。若确要加臂，只允许加在臂 (c) 的 fixtures 上，并写出它判的不是臂 (c) 已判的那件事 —— 在 `packages/kairos/tests/skill-surface-consistency.test.ts` 新写一条只比这两份技能的臂，就是同一个不变量的第二个 owner。
- **A4 · 消费面纯净** — 锚在 `packages/kairos/tests/grep-sweep-regression.test.ts`。该条纪律正文零命中引擎源码路径、类成员名、声明面标识符。
- **A5 · 指针不重复** — 判据读**两份载体**：`packages/kairos/skills/cdd-plan/SKILL.md` 的 `author-plan` 段与 `packages/kairos/skills/cdd-dev/SKILL.md` 的 `NEXT-LOOP` `Exit`。两份都收缩之后，冻结的不变量在这两份技能里各只有一处陈述（纪律本身）：`author-plan` 段只剩 D4 列出的机械，`NEXT-LOOP` 的 `Exit` 只剩它自己职责内的「怎么读出下一步」，两处都不再出现「两条处置」的复述、也不再出现「never by reopening the wave」。判据是一条阅读，读两个文件。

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
- **一处拼法**：冻结集的括号与连接只由 `checkedPlanFreeze` 产出。今天的第二处产出点是 `packages/cdd-engine/src/run/dispatch/values.ts` 的 `FROZEN_BLOCKS` 槽（它自己拼 ` except blocks {${…}}`）—— 本条把它改为调用 `checkedPlanFreeze`，字节不变；`next:` 行的行名也不手抄：它取自 gate 的行名，与 `checked:` 行同一来源。这三处（`checkedPlanFreeze` · `FROZEN_BLOCKS` · `next:` 的行名）由 A2 的同一条臂判，`next:` 行与 `checked:` 行不得各自拼一份。
- **记录无摘要**：本规格不给 `docs/kairos/records/**` 任何 digest 或闸 —— 它免于摘要是它作为记录的前提。
- **版本级**：两个包各一条 `minor`。方法论契约不变（流程语义不动）。
- **`disciplineStage: closed` 保持**：新增 family 是加法的，不改段集判据。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-14 | 初稿：引擎印点（D1）· 新 family（D2/D3）· 段收缩为指针（D4）· 记录读者写在页上（D5）；六条驳回 | kang |
| v0.2 | 2026-12-14 | 首轮评审回填：D1 定下 `(plan-freeze: {3, 7})` 的字节、分隔与「一处合成」· `Authority` 取 `words:plan-freeze:` 并补派生读面 · A3 锚改到 `skill-anatomy.test.ts` · D4/A5 覆盖两份载体 · 不可达的因据换成 frame 组装 · A1 改整行等值 | kang |
