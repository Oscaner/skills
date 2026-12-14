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

**引擎侧已有的四个面**（同一份派生，三个消费者；渲染侧另有四位读者，见 D1）：

| 面 | 声明点 | 做什么 |
|---|---|---|
| 派生 | `packages/cdd-engine/src/run/advance/reads.ts#AdvanceReads.#frozenOf` | 从账本已闭合波次 × 计划的任务块得出冻结集；只此一处派生 |
| 声明 | `packages/cdd-engine/src/run/gate/preflight.ts#PreFlight.#planFreeze` | 派发前把集合交给 `checked:` 行，**只声明、不拒绝**（`tree-clean` 先跑，基线即干净树，轮次的改动尚不存在） |
| 收窄 | `packages/cdd-engine/src/run/dispatch/values.ts` 的 `FROZEN_BLOCKS` 槽 | 无条件把能力句收窄成 `may.amend = content except blocks {…}`；空集不印，句子与声明形式逐字节相同 |
| 判定 | `packages/cdd-engine/src/run/advance/lifecycle.ts#Lifecycle.#frozenViolationsOf` | 派发基线 vs 轮次结束逐字节比块的整片；变了记 HARD，印文已点名记录路线（「the difference belongs in the phase record, never in the plan」） |

**缺口一（引擎，一处）**：那份已派生的集合只进入**子轮的 prompt**，从不进入**编排者的 `next:` 行** —— 今天这份读数只在 `AdvanceReads` 内部可达（`#frozenOf` 私有、只吃 frame），而板面的 `next:` 行持有的是场景、不是 frame，这条路上没有生产者。于是写裁定的那一侧看不见它 —— 而写裁定的是编排者。

**缺口二（技能，一处）**：冻结规则本身写得很完整，却住在 `packages/kairos/skills/cdd-plan/SKILL.md` 的 `author-plan` **节点散文**里，不在 `## Disciplines` 之内。后果是三重的：臂 (b) 的 `Applies to` 看不见它；`disciplineFamilies` 没有它的行，于是没有任何一条臂判它；而会写裁定与批次的其余技能里，`cdd-dev` 只有 `NEXT-LOOP` `Exit` 的一句处置（`packages/kairos/skills/cdd-dev/SKILL.md`：两条处置的枚举 + 「never by reopening the wave」），**没有不变量** —— 那条不变量一旦成文，它那句就是同一条判据的第二处陈述；`cdd-close` · `cdd-design` · `cdd-docs-fix` · `cdd-docs-review` · `cdd-spec-writer` 对它一字未提（`grep -c frozen`：`cdd-plan` 3 · `cdd-dev` 1 · 其余 0）。收窄面因此是两份载体（三处陈述），不是一处（D4）。

**缺口三（一处，来自缺口的成因）**：`Write authority` 家族的 `Rule` 已经写着「the **structure face**……is never the round's」与「the orchestrator **batches** it onto that document's own line」，却从没说批次**不得落进冻结块**。

## Design decisions

**D1 · 引擎：已派生的集合印到 `next:` 行，复用已有的行名与拼法。**
已派生的冻结集非空时，doc-shape 的 hop 其 `next:` 行在行末携带**一个括号句**：`(plan-freeze: {3, 7})`。括号就是「这不是命令的一部分」的记号 —— 与 fix hop 的 readback 句同一个括号形式，因此行尾裸片读法被排除，编排者按「follow the next line literally」照抄也不会把集合读成命令的参数。四格各自落定：

- **形**：`(plan-freeze: {3, 7})` —— 行名 + 冒号 + 空格 + 集合，整体入括号。
- **位**：行末，接在该 hop 已有的全部文本之后；它自身之外不新增任何分隔符。
- **分隔**：与前面的命令片段之间**一个空格** —— 该行既有的连接方式。这一行不引入 ` · `。
- **来源**：判据措辞是「**已派生的冻结集非空时**」，不是「目标文档声明了冻结块」：声明冻结的是账本，文档不声明它；集合只有一处派生（背景表第一行）。**放置归计划**（Constraints 末条）：本规格陈述条件与验收臂，不规定承载它的类型、字段、端口与符号名 —— 四个条件如下：

  1. **值随指令走**：冻结集随「下一条指令」自己的值传递；四个渲染面从它们已经收到的那个值上读，**任何渲染面都不读账本、时钟、文档或文件**（`route.ts` 的头注释已立此禁 —— 「no ledger, no clock, no document, no file」—— 本条件只是服从它）。
  2. **board 路径必须同时是生产者**：这条缺口存在的理由就是 board 那一行，所以**同一次派生**既喂派发面、也喂那条指令值，不另算一份。让同一次派生可从两处调用有不止一种形态（公开的读面 · 把已解析的块集注入进装配 · 由 scene 带过去）—— **计划选**，受条件 4 约束。
  3. **标签只声明一次，且必须是值**：类型联合成员不是值，不构成声明；`next:` 行的行名读那个**已声明为值**的行名，渲染面既不写 `"plan-freeze"` 字面量，也不自己拼括号与列表。
  4. **不得倒转依赖方向**：`run/` 下的**发运模块**不许 import `surface/`。`__tests__` 不在禁令内：今天 `run/dispatch/__tests__/dispatch.test.ts` · `run/dispatch/__tests__/frame-assembly.test.ts` · `run/advance/__tests__/reads.test.ts` · `run/gate/__tests__/gate.test.ts` 各有跨界 import，是允许的既有形态，不按字面判红。同一个拼法要跨这道界时，只有两种合法形态 —— 在 `run` 侧声明一个端口（一方法的接口，由 `surface` 的对象结构化满足，`packages/cdd-engine/src/run/dispatch/frame-assembly.ts` 已有先例），或把整句 ` except blocks {…}` 移到词表层产出成品字节。**计划选其中一种并写出它**，不自己发明第三种。

集合的括号与连接由词层一处产出（`packages/cdd-engine/src/surface/words/words.ts#Words#checkedPlanFreeze`；该函数的注释即本条的判据：「a block list has ONE spelling」），行名与子轮 `checked:` 行里的那一段同一来源（条件 3，见 A2）。**合成点只有一个，指的是该行那个「值」的产出**：它落在渲染层产出该行值的那一处（今天即 `packages/cdd-engine/src/surface/render/route.ts#RouteRenderer#nextValue`）—— 它读那条指令值上携带的集合（或按条件 4 由词层产出的整句），把括号句接在自己产出的值末尾，**不新增入参** —— 值跟着指令走，签名不跟着长。`next: ` 前缀不经过它：前缀由各面的成对行加冠（capsule 侧 `RouteRenderer#capsuleRows` 拼 `${capsuleLine("next")} ${value}`，board 侧 `#boardPair` 拼 `BOARD_NEXT` + 值），两处都只加冠一个已经含括号句的值 —— 加冠不是第二个合成点，它不产出任何集合字节。按性质去「原地拼出整行」的人会在四个呼叫面各拼一次括号，与「一处合成」相反；本条点的是值的产出这一处。**一处合成，四位读者零派生，四位都印**：四位从它们**已经收到**的东西上读（成员按今天的树列出；计划改形态时四处同改，读源不得增加），没有一位去读账本或文档 ——

- board 的 `next:` 行：`boardRows(hop)`，hop 由板值的 `next` 行带来（`packages/cdd-engine/src/run/index.ts` 的 `#rowsOf` 把 `Pipeline#hopOf` 的结果放进那一行）；
- capsule 的 `next:` 行：`capsuleRows(facts.hop, …)`；
- refusal 的 route 行：`refusalDetails(verdict, tree)` 从 `verdict.next` 上取 hop（`#hopCarried`），不另收参数；
- task face 的 refusal 行：`lineRefusalText(verb, phase, verdict, hop)` 直接收到 hop。

四位都印，没有一位刻意不印：一处合成点之下，「只印一处」的实现需要第二个合成点，正是本条排除的分叉。

空白与不可读两个边界不另立判据：集合为空（该轮的目标不是 doc-shape —— wave · branch；文档没有任务块；没有已闭合的波次覆盖其中任何一块）则该行不印任何字节，与今日逐字节相同 —— 这就是保留的处置（A1 第二臂已覆盖）。不可读那一格：行序上 `doc-contract` 与 `plan-ledger` 确在 `plan-freeze` 之前（`packages/cdd-engine/src/run/gate/preflight.ts#STRUCTURE_ROWS`），但两行对 `null` 都只记 `ran`、不拒 —— `#docContract` 在 `ctx.doc === null` 时返 `refusal: null`，`#planLedger` 在 bundle 为 null 时同样 —— 而 `reads.ts#AdvanceReads` 的 `#docOf` 读不出文件时正返回 null；这一格今天走不到，是 **frame 组装**对同一坐标先返 `read-failure` 所为（`packages/cdd-engine/src/run/advance/frame.ts#Frame` 的 `#slugOf`）。本条因此把守卫记在那一处，不记在前面的行序上，也不为它另立判据。

**D2 · 技能：新开一个 family，标题 `Frozen block`（`frozen-block`），载体两份。**
载体是 `cdd-plan`（`author-plan` · `NEXT-LOOP`）与 `cdd-dev`（`NEXT-LOOP`）。`cdd-spec-writer` 不载：规格没有任务块，冻结集按构造恒空。family 行与它的**载体集**（family → 必须携带该纪律的技能列表）先进 `packages/cdd-engine/src/docs/identity/skill-anatomy.ts` 的同一处声明，再由两份技能携带 —— 声明面在前、散文在后，与已有 family 的顺序约定一致；载体集是 A2 在场臂读的那一格，漏掉一份载体即红。

**D3 · 该 family 的三字段（两份载体逐字节相同）。**

- **Rule**：一个任务块自其任务集首次闭合起，块内既有字节一个都不变；冻结是单调的 —— 重算的波次、重开的波次都不解冻。块是单位，冻结面是它的一整段连续字节，从标题行到最后一行。块与已交付内容之间的分歧因此有两条处置、没有第三条：把差异登记进记录，或作为新任务带走 —— 绝不把它改回块里。派发声明的那份冻结集，就是一条裁定所能假定的全部：裁定点到一个冻结块时，点的是记录的，不是这一轮的。差异的读者是下一个设计这份计划的人，路线按程序形态分两型、不声称一条不存在的路线：有 charter 的程序，记录就是该相位在 charter `## Phase inventory` 行上的 `Record` 格所指的那份文件（那是一条受检的关系：目标文件必须存在）；没有 charter 的程序（含 single-spec），记录是 `docs/kairos/records/<slug>.md`，其头部点名规格与计划为唯一判据来源，路线是双向指针本身（规格与计划指向记录，记录指向两者），不是一个相位格。两型满足同一个条件：路线是他的到达方式，不是判据本身。
- **Reason**：块记的是「当时允许造什么」，把它改来与交付一致，等于让记录与交付再也不会分歧 —— 唯一能举证它们曾经分歧的东西就此消失。
- **Authority**：`words:plan-freeze:` —— 引擎为这份集合印出的那个行名，**带尾冒号**，与已发行值（`words:status:` · `words:CDD_BLOCKED:` · `words:log:`）同形。它不是新词：`plan-freeze` 是 gate 行名，`checked:` 行把它印成 `plan-freeze: {3, 7}`，而 `words` 类的成员由「声明面印出的标签」派生 —— `packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY#authorityMembers` 的原话是「a label the engine starts rendering joins the class unedited」—— 因此这个已印出的行名以未经编辑的方式入册。缺的是**派生的读面**，不是成员表里的一行：`checked:` 行的行名由 `packages/cdd-engine/src/surface/render/route.ts#RouteRenderer#rowLine` 的 `${row.row}: ……` 拼出，而 `packages/kairos/tests/skill-anatomy.test.ts#printedWordLabels` 的收集面（词表叶子 · capsule 的键 · 渲染面行首标签 · 派发旗标）都不经过 gate 的行名表 —— 因此 A2 要求收集面**读 gate 已声明的行名**：这是一处新增的读面，不是手抄一行。不取 `words:checked:`：那个值指向整族的标题，本条指的不是族，而是这一行。

**D4 · 三处载体的既有陈述各收缩为指针。**
`packages/kairos/skills/cdd-plan/SKILL.md` 的 `author-plan` `Do` 块里那段冻结文字分成两半：**不变量与处置**移入 D3 的纪律（一处家）；留下的只有计划作者才做的机械 —— 差异块的三行形式（`delivered-as:` / `planned:` / `built:`，一个字段一行）、四种情形（空 · 不变 · 一对多 · 缺字段）、以及记录目录在文档世界之外这一事实。段落开头指向纪律，不复述它。
同一文件的 `NEXT-LOOP` `Do` 今天把同一条不变量又写了一句（「a finding that lands on the content face of an already-frozen task block has exactly two dispositions and no third … and the block itself is never brought into line with what was built」），而 D2 已把 `NEXT-LOOP` 列为该载体的节点。同法一分为二：**保留**本节点自己欠的那部分（它怎么读引擎的 `next:` 面、文档面修复的指针）；**移出**两条处置的枚举与「never brought into line with what was built」—— 两半都是 D3 的不变量。指针写法与 `author-plan` 一致。
`packages/kairos/skills/cdd-dev/SKILL.md` 的 `NEXT-LOOP` `Exit` 里那一句同样一分为二：**保留**它说的「本节点怎么读出下一步」（那句在它自己的职责内）；**移出**处置枚举（「a difference section in the phase record, or a new task」）与「never by reopening the wave」—— 两半都是 D3 的不变量，后者本就是「冻结单调」的一部分。指针写法与 `author-plan` 一致：点名 `Frozen block` 纪律，不复述。三处就是 A5 的判据必须读两个文件的三个位置的原因：只收缩 `author-plan` 会把同一条判据留在 `cdd-plan` 的 `NEXT-LOOP` 与 `cdd-dev` 的 `NEXT-LOOP` 里成为第二、第三处陈述。

**D5 · 记录不给闸、不给新行；它的读者写在页上。**
board 的 `record` 一词已被在飞的派发记录占用（`pid` · `op` · `cycle` · `attempt` · `slug` · `wave`），而 board 词表里没有承接差异的第二个词；引擎不解析 `delivered-as`。因此不给记录加闸，也不加 board 行：读者由 D3 的 `Rule` 点名，路线按程序形态分两型 —— 有 charter 的程序是它的 `Record` 格（受检的关系：目标文件必须存在），没有 charter 的程序是 `docs/kairos/records/<slug>.md` 与规格、计划之间的双向指针（记录的头部点名规格与计划为唯一判据来源）。「那已是一条受检的关系」只对相位格成立，不能替指针那一型背书：单规格程序的记录没有相位格指着它。

## Acceptance

- **A1 · 引擎印点** — 两条臂，主臂走**生产路径**。**主臂**锚在有真实生产路径的夹具上 —— `packages/cdd-engine/src/run/advance/__tests__/advance.test.ts`（该文件构造真实 `Pipeline` 并经 `boardOf` 跑板命令）：夹具计划配一份有已闭合波次的账本，从**板命令自己的 `next:` 行**出发，那行的 hop 由生产路径自己得出（真实账本 × 夹具计划），**不是测试里构造一个带值的 hop**（构造出来的 hop 自己提供了它要判的东西）。该行**整行等值**（`toEqual` 一整行，`toContain` 不再接受）：既有文本 + 一个空格 + `(plan-freeze: {3, 7})`；集合没被串进那条指令值、或板面没拿到它时这条臂**必须红** —— 今天正是那种构建：行照旧打印、括号缺席。**配对臂**：同一夹具去掉已闭合的波次，`next:` 行整行与今日逐字节相同（违规必报 · 邻居沉默）。`packages/cdd-engine/src/surface/render/__tests__/render.test.ts` **不再承载主臂**：该文件的 `next:` 行全是测试自己构造的 hop 或板值 —— 4 处 `{ kind: "next", hop: … }` 板值字面量，另有 23 处 `boardRows(` / `capsuleRows(` / `nextValue(` 把自造的 `NextHop` 直接喂给渲染面（产出 22 行 `next: ` 文本），正是主臂禁止的形态；若那里留一条臂，只能是 `nextValue` 的**值合成单元臂**（把一个已携带集合的值渲染成该行的**值**，`next: ` 前缀仍由各面的成对行加冠，见 D1），不判串联 —— 串联只由主臂判。其余三位读者都经同一个合成点拿值（四位的旅程见 D1），因此不单独构造 hop 去判：集合若不进那条指令值，主臂同时判住它们。
- **A2 · 槽位闭合** — 锚在 `packages/kairos/tests/skill-anatomy.test.ts`。`disciplineFamilies` 有 `frozen-block` 行；两份载体各有一条 `### Frozen block`；臂 (a) 的闭集判据覆盖到它。**载体在场由一条新臂判**：family 的声明面增一个**载体集**字段（family → 必须携带该纪律的技能列表，住 `packages/cdd-engine/src/docs/identity/skill-anatomy.ts`、与 `disciplineFamilies` 同一处声明，一个 home），臂判每个 family 声明的每份载体都有一条该标题的纪律，少一份即红 —— 臂 (a) 只判「标题 → family 行」，臂 (c) 的 `familyEquality` 按 family 分组比较、单成员组无比较对象因而必然绿，于是漏掉一份载体的条目今天不会红；这条在场臂同时补上那个空洞。不加第二条判「载体是否在声明集内」的臂 —— 那是同一件事的反面，由臂 (a) 的闭集与这条在场臂合并覆盖。同一条臂再判 Authority：臂 (d) 对 `words:plan-freeze:` 绿 —— 这要求**收集面覆盖该行名**：收集面须读 gate 已声明的行名（`packages/cdd-engine/src/run/gate/preflight.ts` 的 `StructureRow` · `STRUCTURE_ROWS` —— 一处声明），不是渲染面印出的字面量，不是手抄一行，也不是新开一个 words 叶子。这是一处**新增**的读面：收集面今天不经过 gate 的行名表，所以「覆盖」是本条要求新读的东西，不是已有读面的延伸。拼法判据两半。**其一，允许拼写处是一个闭集**：该标签**作为值只声明一次**，其余每一处出现都读它，或读由它收紧的联合 —— 普查的口径与读数同一个范围：`packages/cdd-engine/src` 下**排除 `__tests__`** 为 29 处，**不排除**为 48 处，其中 `__tests__` 内 19 处（计数是普查的读数；判据对着**声明**，不对着出现）。48 处逐处归三类，测试内的出现同判、不另立一类：**那一处值声明**（今天还是联合成员与数组字面量两处同形，本条要求它成为一处可被 import 的值）· **读它的引用**（`row.row` 承载它，`DECLARE_ONLY_ROWS` 与 `lifecycle.ts` 的比对引用它 —— 改一个名字就是编译错，不是静默漂移）· **与它共用拼写的另一套词表**（`checked:` 读法的判别值、模板键 `cl:plan-freeze`、印文与注释）。判据落在前两类；第三类不是本标签的拼写，不改、也不红。测试里读到它的两种方式各归一类，无一例外：断言该行或该行读法的字面量（`"plan-freeze"` · `reading.kind === "plan-freeze"`）归**读它的引用** —— 今天只能写字面量是因为它还不是可 import 的值，本条要求它成为值之后那些位置改读那个值；`cl:plan-freeze` 模板键、测试标题与注释散文归**共用拼写的另一套词表**。**其二，臂的证据是一次拼写普查**：把 `packages/cdd-engine/src` 下该标签的每一处出现（同上口径：排除 `__tests__` 29 处 · 不排除 48 处 · 其中 `__tests__` 内 19 处）连同计数列出并逐处归类（同上三类），`packages/cdd-engine/src/surface/render/route.ts` 里把该标签**拼成字节**的位置为 **0** —— `next:` 的括号句与 `checked:` 行的块集合取自同一声明与词层的同一处产出，`nextValue` 既不写 `"plan-freeze"` 字面量，也不自己拼括号与列表。**手写块集合那半**：`next:` 行与派发槽都不含**手写的块集合** —— 括号与列表连接只在 words 层一处产出（`route.ts` 里模板括号遍地，只有这个读法能把它与模板语法分开）；派发槽（`packages/cdd-engine/src/run/dispatch/values.ts` 的 `FROZEN_BLOCKS`）今天自己拼 ` except blocks {${…}}`，本条要求那股字节改由词层产出成品字节，` except blocks {3, 7}` 不变，跨依赖方向的两种合法形态见 D1 条件 4、由计划选一条；该槽今天不含行名字节，普查对它的判据是块集合，不是行名。不另加一条判 arm (d) 已判之事的臂。
- **A3 · 同 family 同字节** — 锚在 `packages/kairos/tests/skill-anatomy.test.ts`，与 A2 同一文件、不同的臂（A2 判存在与闭集，A3 判同 family 同字节）。`cdd-plan` 与 `cdd-dev` 的该条纪律，`Rule` · `Reason` · `Authority` 三字段逐字节相同，`Applies to` 各自只点本技能的节点。这条臂**不需要新写**：`disciplineFamilies` 加一行、两份载体各一条 `### Frozen block` 之后，臂 (c)（`SkillAnatomyCheck.familyEquality`）自动比较三字段、臂 (b)（`SkillAnatomyCheck.appliesToProblem`）自动判 `Applies to`。若确要加臂，只允许加在臂 (c) 的 fixtures 上，并写出它判的不是臂 (c) 已判的那件事 —— 在 `packages/kairos/tests/skill-surface-consistency.test.ts` 新写一条只比这两份技能的臂，就是同一个不变量的第二个 owner。A2 的载体在场臂不在此列：它判的是「每份声明的载体都有一条该标题的纪律」（存在），不是三字段逐字节相同（同一性）。
- **A4 · 消费面纯净** — 锚在 `packages/kairos/tests/grep-sweep-regression.test.ts`。该条纪律正文零命中引擎源码路径、类成员名、声明面标识符。
- **A5 · 指针不重复** — 判据读**三处**：`packages/kairos/skills/cdd-plan/SKILL.md` 的 `author-plan` `Do` 段 · 同一文件的 `NEXT-LOOP` `Do` 段 · `packages/kairos/skills/cdd-dev/SKILL.md` 的 `NEXT-LOOP` `Exit` 段。三处都收缩之后，冻结的不变量在这两份技能里各只有一处陈述（纪律本身）：`author-plan` 段只剩 D4 列出的机械，`cdd-plan` 的 `NEXT-LOOP` 只剩它自己职责内的读面与指针，`cdd-dev` 的 `NEXT-LOOP` `Exit` 只剩它自己职责内的「怎么读出下一步」；三处都不再出现「两条处置」的复述、也不再出现「never by reopening the wave」与「never brought into line with what was built」。判据是一条阅读，读两个文件的三个位置。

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
- **一处拼法**：冻结集的括号与连接只由词层一处产出（今天 `checkedPlanFreeze`）。今天的第二处产出点是 `packages/cdd-engine/src/run/dispatch/values.ts` 的 `FROZEN_BLOCKS` 槽（它自己拼 ` except blocks {${…}}`）—— 本条要求它不再手写，成品 ` except blocks {3, 7}` 的字节不变；`next:` 行的行名也不手抄：它读 gate 的**那一处值声明**，与 `checked:` 行同一来源。跨依赖方向（`run/` 下的发运模块不许 import `surface/`，`__tests__` 不在禁令内）时只能取 D1 条件 4 列出的两条形态之一（`run` 侧端口 · 整句移到词层），**计划选并写出它**。这三处（词层的产出 · 派发槽 · `next:` 的行名）由 A2 的同一条臂判，`next:` 行与 `checked:` 行不得各自拼一份。
- **陈述条件，放置归计划**：本规格陈述条件与验收臂；承载它的类型、字段、端口与符号名的选择归计划 —— 那里读得到树。
- **记录无摘要**：本规格不给 `docs/kairos/records/**` 任何 digest 或闸 —— 它免于摘要是它作为记录的前提。
- **版本级**：两个包各一条 `minor`。方法论契约不变（流程语义不动）。
- **`disciplineStage: closed` 保持**：新增 family 是加法的，不改段集判据。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-14 | 初稿：引擎印点（D1）· 新 family（D2/D3）· 段收缩为指针（D4）· 记录读者写在页上（D5）；六条驳回 | kang |
| v0.2 | 2026-12-14 | 首轮评审回填：D1 定下 `(plan-freeze: {3, 7})` 的字节、分隔与「一处合成」· `Authority` 取 `words:plan-freeze:` 并补派生读面 · A3 锚改到 `skill-anatomy.test.ts` · D4/A5 覆盖两份载体 · 不可达的因据换成 frame 组装 · A1 改整行等值 | kang |
| v0.3 | 2026-12-14 | 次轮评审回填：F1 `cdd-plan` 的 `NEXT-LOOP` `Do` 与 `author-plan` 同法收缩，D4 列三处、A5 读三处 · F2 集合挂在 hop 上（`Route` 字段 + `Pipeline#hopOf` 注入，一位写者），四位读者零派生、都印，A1 主臂改走板命令自己的 `next:` 行 · F3 背景改成员枚举 · F4 删掉分隔符括号 · F5 空集因据换成 `#frozenOf` 的三条 · F6 A2 的拼法判据改为「允许拼写处的闭集 + 拼写普查 + 手写块集合」 | kang |
| v0.4 | 2026-12-14 | 三轮评审回填：D1 从「规定放置」改写成**四个条件 + 两条臂**（值随指令走 · board 路径同时是生产者 · 标签只声明一次且必须是值 · 不得倒转依赖方向，两条合法跨向形态逐个列出），D1 不再出现类型名 · A1 主臂移到有生产路径的夹具（板命令自己的 `next:` 行），`render.test.ts` 至多留 `nextValue` 的合成单元臂 · A2 的普查判**声明**不判出现（29 处计数作读数，分三类）· `Authority` 半与 D3 的收集面改条件句 · Constraints 加「一处拼法」的两条合法路径与「陈述条件、放置归计划」 | kang |
| v0.5 | 2026-12-14 | 四轮评审回填：F5 差异的读者路线分两型（有 charter 走相位行的 `Record` 格，无 charter 走记录与规格/计划之间的双向指针），D5 不再用相位格的关系为指针那一型背书 · F6 载体集写进 family 声明面，A2 加一条载体在场臂（兼补臂 (c) 单成员组的空洞）· F1 普查口径与读数同范围（排除 `__tests__` 29 · 不排除 48 · 测试内 19），三类覆盖测试内的两种读法 · F2 A1 对 `render.test.ts` 的描述按实测改写 · F3 三处私有成员的 pin 补回成员号 · F4 背景表头改成「同一份派生，三个消费者」· F7 条件 4 的禁令范围写为发运模块，测试的跨界 import 点名不红 · F8 合成点按 tree 写成「值的产出」一处，`next: ` 前缀归各面成对行加冠 | kang |
