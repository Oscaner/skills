---
title: 记录必须说清它怎么结束
doc-type: phase-spec
date: 2026-11-30
slug: 2026-11-29-engine-doc-tooling-p46-design
program: 2026-10-10-engine-doc-tooling
author: "[human] · Claude Opus 5（kairos:cdd-design → cdd-spec-writer · 2026-11-29 注册 · github#459 + #548 + #549）"
---

## Design

一轮结束时引擎必须能回答一个问题：**这一轮是完成了，还是被中断了。** 今天它答不出，而四个面各自答错一种情形 —— 取证材料来自另一个项目实际写下的 708 条轮次记录与 709 份 round log。

- **`termination` 从未落盘。** `TerminationCause`（`over-budget` · `stalled` · `signal`）只活在 `run/dispatch/child.ts#Child` 与 `run/advance/lifecycle.ts#StepResult` 上，`run/ledger/ledger.ts#RoundRecord` 的持久化形状没有它：708 轮里 0 条。
- **死因是空的。** `Lifecycle` 把三条不同的失败都压成 `message: ""` 的 hard 违规 —— `round-blocked`、`child-exit`、终止因。全库 23 条违规里 4 条（17%）没有报文。
- **真凶在日志里。** 出事那一轮 246 字节的 round log 全文只有一行：`502: {"message":"…dial tcp: lookup …: no such host","type":"api_error"}`。日志持有答案，界面交出去的是另一件事 —— `surface/index.ts#reportCapsule` 在「非 failed 且无载体」时抛 `CAPSULE_READS_ABSENT`（「这个面没接线」），而 `failed` 由 `#failureStatus` 的**词表长度比较**判定。
- **拒绝面拼出 `undefined`。** 记录已落账（`targetAction: false` + 两条违规），`--recover` 渲染出字面量 `cdd review: undefined`：`surface/render/route.ts#refusalBody` 把一个没有 `gate` 的 verdict 的 `${verdict.gate}` 直接拼进输出。锁不在缺陷之列 —— `run/dispatch/inflight.ts#InFlight#occupy` 在每种结局都放锁（异常支只放锁、保留事后记录）。

共用的一条不变式：**一轮的结局必须是一个被记录的事实，不是一个能从两处推断出来的值。** 它派生出三条写作面约束 —— 缺席只能被报告、不能被推出；拒绝必须交付它已知的形状；派发者该等哪两个信号必须写下来。

消费面：轮次记录新增一个可选 `end` 键（三个事实，旧记录不受影响）、三处空报文收敛、三条报告分支加一种缺席、崩溃的事后事实就近落在记录上、存量计划的 `## Change history` 行形状（#549 的读数：引擎面 31 条 finding 落在 7 篇，全是 `change-history-row-shape`；文本面 51 行 / 15 篇 —— 两处分量的缝由 §4.1 定为第一件事；引擎那个读数由本相位实测，宪章 P46 行里转引的「引擎 32 条」是注册时的 issue 读数，归属见 §4.1）。**零新增门。**

### 1. 记录说清它怎么结束（#459 的引擎半边）

**与宪章的取代关系**：宪章 P46 相位行与它的验收把三件登记项写在这一相位上，本 spec 逐条把它裁成另一个样子，因此也逐条记下 —— 宪章那一行由编排者回填，本 spec 只记下取代与撤回。

- **① 取代（已回填，本相位只记扩张）**：宪章的 `termination: TerminationCause | null` 已由 v5.04 回填成 §1.1 的 `end` 对象 —— 命名（`termination` → `end`）与缺席编码（`null` → 键不存在）两处都已换过，理由即 §1.2 的「缺席的两种拼法必然漂」。本相位在那次回填**之上**只做一件事：把 `end.cause` 的闭集从五词扩到六词（加 `spawn-failure`，理由见 §1.1 的停止事实）。宪章那一行的第六词由编排者回填，本 spec 记下这次扩张。
- **④ 撤出**：宪章的「锁随 child 死亡释放」今日已绿 —— `run/dispatch/inflight.ts#InFlight#occupy` 在每种结局都放锁，异常支只放锁并保留带 `dispatchBase` 的事后记录。本相位不动这个面，也不为已绿的臂立新臂（§5.3）。
- **⑤ 反转**：宪章的「review 轮也写崩溃记录」被反着裁 —— 本相位**不复活**崩溃写者，「这一轮崩了」的事后事实落在记录面（`end` 的 `cause` · `logPath` · `logTail`），review 轮与 fix / implement 轮共用这一列，不再各有一套写者（§2.2）。
- **新增 · 范围扩张（待回填）**：宪章 P46 相位行原本只登记「崩溃记录 + 胶囊」两步，§2.1 在其上多了一件事 —— 读侧先问结论槽（`concluded`）的那一格，它同时改到 `docs/judging/completion.ts#FindingsCriterion` 的判据与 `run/advance/line-phase.ts#LinePhase` 的历史重走。这不是把登记项做厚，是把一个已经撒谎的默认值换成它真正的事实：只改胶囊那一格，同一个 `CarriedFacts` 的另外几个读者仍会说「已批准」。本 spec 记下这次扩张，宪章那一行由编排者回填。

#### 1.1 一格穷尽闭集
- `run/ledger/ledger.ts#RoundRecord` 新增**一个**可选键 `readonly end?: RoundEnd`，`RoundEnd` 即 `{ readonly cause: EndedCause; readonly logPath: string; readonly logTail: readonly string[] }` —— 一个键三种事实，缺席语义只有一条（键不存在 = 这列早于该记录）。`EndedCause = "completed" | "child-exit" | "spawn-failure" | "over-budget" | "stalled" | "signal"`。
- **六词只回答「怎么停下」，不回答「结论好不好」。** `contract-violation` 不进 —— 那一轮跑完了、只是判定失败。`blocked` 同样不进 —— 它回答的是结论：申报过拒绝的那些轮都派发过，child 跑完、`code: 0`、无终止因，「BLOCKED」是 child 的结论；拒绝由 `run/advance/lifecycle.ts#Lifecycle#violationsOf` 的 `cause: "round-blocked"` hard 违规承载，记录照样说了这一轮拒绝过。`spawn-failure` 进 —— 它是**停止事实**而不是结论：child 根本没被拉起来（缺可执行文件、ENOENT），这一轮没有载体也没有判定，只有「压根没跑」这一个结局；把它记成 `completed` 正是本相位要消灭的那种谎。
- **退场按符号点名**：退场的是「`TerminationCause` 会在持久化形状里被读到」这条读法 —— `run/ledger/ledger.ts#RoundRecord` 从来没有这一格（Design 的首条事实），所以没有可删的字段，只有 `end.cause` 取代它成为记录面的停止词，读侧改读 `end.cause`；`run/advance/lifecycle.ts#StepResult.termination`、`run/dispatch/child.ts#Child.causeOf` 与 `DispatchOutcome.termination` **都保留** —— 它们是写点的输入，选词规则仍只在那里推导一次，`run/index.ts` 的 `TerminationCause` 导出随它们保留。
- **两格正交**：`end.cause` 记「怎么停下」，`verdict` 记「结论从哪来」。D53 的终止轮 promotion（草稿有效且至少一条 finding 时仍从 handoff 派生结论）因此不降级 `end.cause` —— 砍断的轮记 `over-budget`，哪怕它的结论有效。把砍断写成 `completed` 会抹掉操作员最需要的那条事实。
- **同轮可多因**：child 死亡且另有 `contract-violation` 违规时，`end.cause` 取「怎么停下」（`child-exit`），违规面照常保留 —— 两者不是同一个问题。
- **违规面的词取同一条停止词**：`run/advance/lifecycle.ts#Lifecycle#dispatchViolationsOf` 推的那条 hard 违规，`cause` 取上面选出的停止词（当它不是 `completed` 时），所以 `spawn-failure` 不再被记成 `child-exit` —— 一个事实只有一个名字。同一轮那两条 hard 违规（`code !== 0` 那条与终止因那条）取到同一个停止词时只记一条：两行说的是同一件事、报文也同一条，落两次账就成了一条事实两个位置。两个持久化面因此对同一轮说同一个词，但这一致有**方向**：`run/ledger/ledger.ts#Ledger#crashedOf` 先读 `record.end?.cause` —— 非 `completed` 时它就是答案（`spawn-failure` / `child-exit` / 砍断三因），只有 `completed` 时才回落到第一条 HARD 违规。`surface/render/board.ts` 的 `crashed:` 行因此印 `spawn-failure`，操作员不必记两套映射。顺序不可交换：`Lifecycle#violationsOf` 把 `round-blocked` 推在 `#dispatchViolationsOf` 之前，只取「第一条 HARD」会把一条宣告 `BLOCKED` 之后又被砍断的轮印成 `round-blocked`、把砍断因藏起来。BLOCKED 轮两个字的分工因此写明：记录面 `end.cause: "completed"`（child 跑完了），板面 `crashed:` 行 `round-blocked`（载体申报了拒绝）—— 这不是漂移，是「结论不进停止词」这条划分在读侧的投影。
- 新记录必带 `end`。写点唯一：`run/advance/lifecycle.ts#Lifecycle#book` 经 `run/ledger/ledger.ts#Ledger.recordRound`（契约原句「Record one dispatched round」）。到了这个写点，「是否派发过」已是常量 `true`，选不出任何词；真正选词的是两件早已在场的事实 —— `DispatchOutcome.termination` 与退出码，四条支路覆盖 `DispatchOutcome.code`（`number | null`）的全部取值：
  - ① `termination !== null` ⇒ 取它（`over-budget` | `stalled` | `signal`）；`code` 那半句「was signalled」也落在这一支。
  - ② `termination === null` 且 `code === null` ⇒ `spawn-failure`：seam 从没把 child spawn 起来。
  - ③ `termination === null` 且 `code !== 0` ⇒ `child-exit`。
  - ④ `termination === null` 且 `code === 0` ⇒ `completed`。

  `code` 是 `number | null`，它的 null 有两种来历（从没 spawn、被信号杀死），所以三支穷不尽：没有 ② 那一支时，「无终止因且退出码为零」这条读法会把一次 spawn 失败记成 `completed`，另一种读法（「非零」）则把它记成 `child-exit` —— 同一个合法输入两种词，闭集就已经漏了。这条规则与树自己的判据同向：`run/advance/lifecycle.ts#Lifecycle` 递给 `run/dispatch/inflight.ts#InFlight#occupy` 的 `ending` 谓词只有 `code === 0` 且 `termination === null` 才读作 normal。

#### 1.2 缺席即缺席
- 旧记录的 `end` 键**不存在**：不派生、不迁移、不回填。类型是可选键，不是 `RoundEnd | null` —— 缺席的两种拼法必然漂。这条规则对三个事实一起生效：`cause` · `logPath` · `logTail` 不各占一个可选键，一个键缺席即三者缺席。
- 派生只对**新写**的记录发生。旧记录里已有的四个 cause 词按今天的读法继续可读，不进入 `end`。
- 旧记录里的死词 `interrupted`（现树无写入点）不映射、不拒绝：读者不认它，与不认任何未声明的键一致。

#### 1.3 三处空报文收敛成一个读面
- 一处 `#endNoteOf(end)` 供三条路径共用：`round-blocked`、`child-exit`、终止因；`spawn-failure` 走 `child-exit` 那条（两者都是「child 没跑完」，报文一样非空）。收敛的不只是报文：`run/advance/lifecycle.ts#Lifecycle#violationsOf` 与 `#dispatchViolationsOf` 今天都是静态方法，拿不到 `end`、也拿不到 `DispatchOutcome`，所以这条收敛同时挪签名 —— 实现者按「只挪字符串」动手会撞在参数表上。
- 报文取 `end.logTail` 的**最后一条非空行**，截断 200 字符；调试靠 `end.logPath` 指向的全量。那个坐标是**坐标、不是存在性证明**：`run/dispatch/child.ts#Child.#openLog` 的 fail-open 支答 `null` 时，`Child#dispatch` 仍返回 `frame.log.path`，于是记录能点出一个开不出来的文件 —— 读侧因此不得把这条路径读成「日志在那儿」。三个事实在 §1.1 一处声明。200 是「够认出来」，不是「够调试」。
- **两个上限谁先到谁生效**：20 行是**计数**上限、4 KB 是**字节**上限，`end.logTail` 两个都不超。超出时从**最旧的行**开始丢，直到装下；单行本身就超 4 KB 时，把该行截到 4 KB —— 永不跳行留空洞、永不跨行拼接。没留下的行没有第二条读面，全量只在 `end.logPath` 指向的日志里。
- **零字节日志不得回到空报文**：一条什么都没写的日志，报文说的是这个事实（「这一轮没有留下任何输出」），而不是空串。**同一句话在两个面上都说**：流上死亡支那条 `reason:` 行在 `end.logTail` 为空时印的也是这句话（§2.1），零字节日志不得在任一面上表现为沉默 —— 沉默正是 #459 的原始症状之一（事后无法判定 child 做到了哪一步）。现场确实有一份零字节日志（`tasks-30-review-1.log`）—— 通道开了、什么也没写，本身就是一条要报的事实。
- 派发过的轮申报了拒绝仍记 `end.cause: "completed"` —— 依据是事实而不是措辞：child 跑完、`code: 0`、无终止因，「BLOCKED」是结论不是停止方式。拒绝的事实由 `round-blocked` 那条 hard 违规交付给读者。

### 2. 失败必须被看见（#548）
#### 2.1 胶囊按记录穷尽，缺席不进胶囊
- **`end` 从 `DispatchFace` 进胶囊**：记录已经是 step 自己的值（`run/advance/lifecycle.ts#StepResult.round: RoundRecord` 随 `AdvanceOutcome.dispatch.result` 到达），而 face 是**行集与跳**的唯一输入（摘要格另从 `AdvanceOutcome` 的 `capsule` 取，`#summaryOf` 读的是它） —— 所以 face 增一格 `end: RoundEnd`，**必填**。必填不是抹掉旧记录的缺席，而是把它挡在门外：胶囊只吃本 run 记账的那条记录，而本树记下的每条记录都带 `end`（§1.1）；旧记录缺键那一支由**读旧记录的一方**处理，本相位不新增那一方，所以胶囊永远见不到它。写一个没有合法输入的拒绝臂，正是本仓库规则里拒绝的无主机制。`surface/index.ts#reportCapsule` 只从 face 读它 —— face 的 docstring 已经写明「The surface renders one capsule from this value and composes nothing」，胶囊不去别处取记录。这里有一处收窄要写下来：face 的 `end` 必填，而 `RoundRecord.end` 是可选的，收窄只剩两条路 —— 在构造 face 的那一侧对 `record.end` 断言，或让 `Ledger#recordRound` 的返回类型带上必填 `end`；本 spec 不选，plan 点名。
- 行集不按「支」划分 —— 「四支各有自己的行集」会假装一个划分：`end.cause`（六值）、载体的结论（`BLOCKED` / `APPROVED` / `CHANGES_REQUESTED` / `REVIEW_FIX` / `UNREAD`）、摘要事实是三块彼此独立的格，任取交叉都合法，而一条宣告 `BLOCKED` 之后又被 `over-budget` 砍断的轮同时落两格。三轴各列取值：
  - **轴一 · `end.cause`（怎么停下）**：`completed` / `child-exit` / `spawn-failure` / `over-budget` / `stalled` / `signal`。
  - **轴二 · 载体的结论（`DispatchFace.status`）**：`BLOCKED` / `APPROVED` / `CHANGES_REQUESTED` / `REVIEW_FIX` / `UNREAD` —— 逐项点名，不写「除 `BLOCKED` 外」这类补集说法：补集不是取值，`UNREAD` 一进联合就落进补集里，每个格子于是凭空多出一类合法输入、每个格子都要为它再判一次。行集分三类：`BLOCKED` 自成一格（拒绝）；`UNREAD` 自成一格（读不出可继续的结论）；三个结论词（`APPROVED` / `CHANGES_REQUESTED` / `REVIEW_FIX`）共占成功族那一格 —— 三者行集与跳相同，差的只有状态词本身。`UNREAD` 由「读不出可继续的结论」定义（见下面「载体没写出来」那一段）—— `{}` 与 `{"status":"MAYBE"}` 这类空结论正落在这一格，不是它的例外。
  - **轴三 · 摘要事实**：`run/advance/lifecycle.ts#Lifecycle#capsuleOf` 对 `implement` 一律答 `{}` —— 那一轮没有摘要事实，所以**没有摘要行**（不是省略，是那一轮没有可印的东西）；`fix` 只在载体带处置表时才答 `dispositionCounts`，`review` / `branch-review` 只在有 re-grade note 时才答 `summary`。
- 每个轴的取值各定自己的行，不由别的轴推：
  - 轴二 `BLOCKED` ⇒ 状态行 + 一条 `reason:` 行；`reason:` 承载拒绝本体（§1.3 收敛出的那条报文），**没有 `next:` 行**，也没有载体行。
  - 轴一 `completed` 且轴二为结论词（`APPROVED` / `CHANGES_REQUESTED` / `REVIEW_FIX`）⇒ 状态行（带载体坐标）+ `next:` 行 + `reason:` 行；跳由 `run/advance/lifecycle.ts#Lifecycle#faceOf` 的 `hop` 给，`reason:` 是那条跳自己的 reason；三个词在这一格的唯一差别是状态词本身。
  - 轴二 `UNREAD` ⇒ 状态行（`status: UNREAD`）+ `handoff:` 行（值取 `run/ledger/ledger.ts#Ledger#carrierPathOf` 的答案 —— 答得出坐标就印那个路径，只有答不出坐标时才是那条显式缺席）+ 一条 `reason:` 行（轴一的停止因；轴一为 `completed` 时是 §1.3 那句报文 + `end.logPath`），**没有 `next:` 行**、**没有摘要行**。它落在失败族里不是因为报了死因，而是因为读不出可继续的结论本身就算失败（下面那条谓词）。
  - 轴一 `child-exit` / `spawn-failure` ⇒ 状态行 + 一条 `reason:` 行，三项事后事实都落在这条行上：死因（`end.cause`）、§1.3 那条报文（`end.logTail` 的末条非空行；零字节时是「这一轮没有留下任何输出」）、`end.logPath` 的坐标；**没有 `next:` 行**。
  - 轴一 `over-budget` / `stalled` / `signal` ⇒ 与死亡支同形：状态行 + 一条 `reason:` 行（砍断因 + `end.logPath`），**没有 `next:` 行**；不印已用时长 —— 面没有那个格，时间事实住在 `end.logPath` 指向的日志文件自己的 mtime 上：记录只指路，不复制可派生的事实。
  - 轴三带摘要事实 ⇒ 摘要行在，但**只在成功族里**：摘要行的主子是 `failed`（`surface/index.ts#reportCapsule` 先按 `failed` 短路，失败族一律不总结），成功族才问轴三；`implement` 无论轴一是哪一格都**没有摘要行**（轴三对它答 `{}`）。
- **交叉点逐条钉**（每一条都有验收臂，见 §Acceptance criteria）：
  - `BLOCKED` + 砍断（`over-budget` / `stalled` / `signal`）：轴一胜 —— `reason:` 行报**砍断因 + `end.logPath`**（被砍这件事必须被看见，整个砍断族都建在这一条上），拒绝本体改由记录上的 `round-blocked` HARD 违规交付；不印载体行、不印 `next:` 行、不印摘要行。板面的 `crashed:` 行也印这条砍断因（§1.1 的取词方向）。
  - `BLOCKED` + `child-exit` / `spawn-failure`：轴一同样胜，判据与上一条是同一条 —— 停止事实必须被看见，而拒绝以状态词的形式留在同一行集里，两者不互斥。`reason:` 行报**死因三项**（死因 + §1.3 报文 + `end.logPath`），状态行仍是 `status: BLOCKED`，拒绝本体回落到记录上的 `round-blocked` HARD 违规；不印 `next:` 行、不印摘要行。这一格必须逐条写死：它同时命中「轴二 `BLOCKED` ⇒ `reason:` 承载拒绝本体」与「轴一死亡支 ⇒ `reason:` 承载死因三项」两条规则，不钉就由实现者随手选一侧，而两侧的字节都落在同一行上。
  - 载体 `APPROVED` + `child-exit` / `spawn-failure`：死因支的行集（上一段），载体行按后面「载体行照印」那一段的规则照印 —— 值钉在事实上，不钉在分支上：`run/ledger/ledger.ts#Ledger#carrierPathOf` 的答案（先 finalized、再 child 的 draft），只有它答不出坐标时才是那条显式缺席。child 死了但 draft 已落盘的轮**有**载体，把有载体说成没载体正是 #548 要消灭的那类谎。
  - 载体 `UNREAD` + 任意停止因：状态行印 `status: UNREAD`（不是 `APPROVED`），`handoff:` 行按载体的事实取值 —— `run/ledger/ledger.ts#Ledger#carrierPathOf` 答得出坐标就印那个路径，答不出才是那条显式缺席；第 ③ 种达成方式的载体在盘上且可解析，正落在「答得出」这一边，把它说成没载体正是 #548 要消灭的那类谎。`reason:` 行按轴一那一格报（`completed` 时就是 §1.3 那句报文 + `end.logPath`）；**没有** `next:` 行、**没有**摘要行，exit 1。它与载体结论 `BLOCKED` 的轮共用「失败族不总结」这条短路，只是状态词不同 —— 一个说「载体宣布了拒绝」，一个说「读不出可继续的结论」。
  - 载体写了结论词 + 砍断（`APPROVED` / `CHANGES_REQUESTED` / `REVIEW_FIX` 同形）：行集按轴一（一条 `reason:` 报砍断因），退出码 1（下一段的谓词左支）；摘要行**没有** —— `failed` 在这一支为真，`#reportCapsule` 先短路，轴三不参与（这就是本条成对臂的另一侧）。
  - `child-exit` + `contract-violation` 并存：`end.cause` 取 `child-exit`，违规面两条都在，报文各由自己的读面给出。
  - `implement` + 非 `completed`：`reason:` 行照报停止因，摘要行仍没有 —— 两条理由同向：失败族先短路，`implement` 的轴三本来就答 `{}`。
- **失败族不印 `next:`，判据在册（D50）**：`next` 取决于本轮有没有可继续（可路由）的结论，没有可继续的结论时印出来就是伪造 —— `--dry-run` 当年正是以这一条不印 `next:`。省下的是 `next:` 行，`reason:` 行照出：它报的是事实，不是指路。跳因此只在成功族里被读，`Lifecycle#faceOf` 的 `hop` 与 §2.1 那条谓词**同源**：`hop` 为 `null` 当且仅当 `failed` 为真，不是另一套「与这一族对齐」的说法 —— 两处实现跟同一条谓词改，改一处忘一处就是两个面各说一套。今天的 `run/advance/lifecycle.ts#Lifecycle#faceOf` 把这件事写成两值判据（只认 `BLOCKED`），`UNREAD` 的轮在它眼里就带着非空的 `hop`；本相位把那一处一起收进谓词的三支；`DispatchFace.hop` 的 docstring 原句（「Null on the failure face, where a capsule prints no route row at all」）随这一族改成「印不出 `next:` 行，那条 `reason:` 行报的是事后事实」—— 注释不描述一个不再存在的面。`surface/render/route.ts#RouteRenderer#capsuleRows` 因此不再只在有跳时出行：有跳时两行成对，`hop` 为 `null` 且调用方给了那条报文值时就出这一行 `reason:`；板面不变（`boardRows` 仍印 `next: (none)`，不印半对）。
- **载体行照印，缺席写成显式缺席**：行集由状态词选（`surface/words/words.ts#Words#capsuleKeys` 对每个成功状态一律答 `["status","handoff"]`，对 `UNREAD` 也答同一行集），所以 `child-exit` / `spawn-failure` / 砍断三支**不改这个行集**，只改该行的值 —— 值取 `run/ledger/ledger.ts#Ledger#carrierPathOf` 的答案（先 finalized、再 child 的 draft），只有它答不出坐标时才是那条显式缺席 `(none — the round wrote no carrier)`。静默少一行在 #459 里被读成「这个面没接线」；因此凡行集含 `handoff` 的支，该行都在，值要么是真实路径、要么是这条显式缺席 —— 门判的是「答不答得出坐标」，不是状态词。`BLOCKED` 支的行集本就不含它（失败状态），那句「不印载体行」是行集的推论；`next:` 行的缺席另有判据，由上一段的三轴与交叉点逐条钉死。
- 接线不变式**两格都留着**：`CAPSULE_READS_ABSENT` 的条件仍是 `face.handoff === ""` **或** `face.hop === null` —— 一格是载体坐标、一格是跳，两个已声明成员一个都不退役，`surface/commands/__tests__/commands.test.ts` 那两条 fixture（无坐标、有坐标无跳）继续绿 —— 「继续绿」说的是断言仍真：`DispatchFace.end` 必填之后这两条必须机械地补一格 `end` 才能编译，文件一字不动是做不到的。同文件第三条（「prints a failure round's status word alone and exits 1」）把 `status: BLOCKED\n` 钉成整条流，而载体宣告 `BLOCKED` 的那一步多出一条 `reason:` 行 —— 它**必须改**（钉状态行 + `reason:` 行），不在「继续绿」之列。收窄只发生在**求值分支**：两个格只在 `!failed` 上求值 —— 那就是成功族，即轴一 `completed` 且轴二为结论词这一格；那一格的胶囊必须给出真实坐标与真的跳，缺任何一个都是未接线的读。失败族本来不印 `next:`（上一段），那里的空跳是已声明的形状，不是未接线。`UNREAD` **不在**成功族里：它置 `failed`，所以它的空跳与 `carrierPathOf` 答不出坐标时的显式缺席都不是未接线的读（第 ③ 种达成方式载体在盘上、坐标照印，同样不在成功族里求值）。所以成功族里「有坐标、无跳」仍然红，而那正是第二条 fixture 那一格。
- **一个谓词取代 `#failureStatus`**：`failed` 由三个事实的**并**定义 —— `failed = (end.cause !== "completed") || (DispatchFace.status === "BLOCKED") || (DispatchFace.status === "UNREAD")`。左支抓住「死掉或被砍断、但载体写了 `APPROVED`」；第二支抓住「载体宣告 `BLOCKED`、而 `end.cause` 是 `completed`」；第三支抓住「载体读不出可继续的结论」那一格 —— 与停止因无关：读不到的载体不得被读成通过，也不得因为 child 恰好以 0 退出就被读成通过。任一支撑单独成判都不够：只看 cause 会让一张 BLOCKED 的载体以 exit 0 收场并印出摘要行，只看结论会让一次 `child-exit` 以 exit 0 收场 —— 死因报了，退出码却说成功。两个消费字节都已声明，但主子不同：退出码按 `failed`（⇒ 1，否则 0）；摘要行的主子也是 `failed` —— `surface/index.ts#reportCapsule` 先按 `failed` 短路（失败族一律不总结），成功族才问轴三（`#summaryOf(capsule)`），而那个函数对 `implement` 恒答 `undefined`，所以一条 `completed` 的 implement 轮印状态行与路由两行、没有摘要行。`op` 因此只在成功族里有话语权，一条失败轮无论 `op` 为何都不印摘要行。这一格不能写成「`completed` + `APPROVED` ⇒ 印摘要行」：`implement` 是流水线主路，那样写就把一个合法输入判成两种字节。状态词仍只从 `DispatchFace.status` 的已声明联合里读，`#failureStatus` 的**词表长度比较**不再参与判定；但词表本身还有另一个消费者 —— `surface/render/capsule.ts#Capsule#emit` 经 `Words#capsuleKeys` 用 `WORDS.capsule.failureStatuses` 选行集，所以退场的是「拿词表长度当 `failed`」，不是词表：删掉它，行集就换了一套。该联合新增的 `UNREAD` 见下一段。
- **载体读不出可继续的结论时，状态词不许由空集合卷成 `APPROVED`**：`DispatchFace.status` 的已声明联合因此**增加一个成员**（`UNREAD`，字面由 plan 点名）。条件不是「载体文件不存在」，而是**读不出可继续的结论**，三种达成方式都算这一格：① 载体路径解析不到；② 那个文件解析不出 JSON；③ 文件与 JSON 都读得出来，但那个平面的结论槽不在、或不在它声明的形状里。判据只有一格，不分平面分叙两套：`UNREAD` = 载体 `!readable`，或 `readable && !concluded`。根子是两个面对「载体算不算声明了结论」给了不同答案 —— 写入面 `run/dispatch/handoff.ts#Handoff#check` 按 `PLANE_REQUIRED` 判每个平面的必填槽在不在，读取面 `run/advance/reads.ts#CarrierReads.factsOf` 却只对 work 看 `status`、对 judge 一槽不看，`run/dispatch/handoff.ts#Handoff.findingsOf` 对缺 `findings` 键答 `[]`，`run/advance/lifecycle.ts#Lifecycle#conclusionOf` 于是把空集合卷成 `run/dispatch/handoff.ts#Handoff.conclusionOf([])` = `APPROVED`。收口在紧邻 `PLANE_REQUIRED` 处新增唯一一张 `run/dispatch/handoff.ts#PLANE_CONCLUSION`（work → `status`，judge → `findings`）—— 它是全仓库唯一写下「哪一槽承载结论」的地方；`run/advance/line-phase.ts#CarriedFacts` 加**一格** `concluded?: boolean` = 该平面的结论槽在载体里以声明的形状存在（`status` / `findings` 两个既有事实不变），`run/dispatch/handoff.ts#Handoff#check` 的结论槽判断与它对同一份载体答同一件事。**`concluded` 缺席读作真**，照抄同一接口 `readable?` 的先例与理由 —— 一个交手 facts 却不建模结论槽的调用方，是在说载体声明过它：缺省是乐观默认，不是「未声明」，手搓 `{ findings: [], status: null }` 的旧夹具（`run/advance/__tests__/advance.test.ts` 的 `carriedByKey` 那一类）因此不因缺格而集体翻成 `UNREAD`；生产读面 `run/advance/reads.ts#CarrierReads.factsOf` 是它**唯一**的生产者，并且永远显式写下这一格（两条早退支也写），缺省只留给不建模载体的调用方。**凡从 `CarriedFacts` 卷出结论的读者，先问 `concluded`，三处缺一不可**：① `run/advance/line-phase.ts#LinePhase` 的 `#roundRoute` 在 `carried.readable === false` 那道门旁加同样的 `concluded === false ⇒ null` —— 未声明的结论与没读过的载体同判，历史重走不得把它读成闭合；② `docs/judging/completion.ts#FindingsCriterion` 读 `findings` 之前先要 `concluded`，判据是「这一轮声明过结论槽」而不是「`findings` 非 null」—— `concluded` 为假的载体交出的 `findings: []` 是缺席的伪装，这条判据的改口属于本相位；③ 由 ② 派生的记录与路由随之改口：`{}` 载体记一条 hard 违规、`verdict.targetAction` 为假、`routeOf` 不再答闭合，`run/advance/lifecycle.ts#Lifecycle#book` 的 `closeWave` 与 `#bindReviewed` 因此都不执行。同一个 `CarriedFacts` 喂给不止一个读者，只改胶囊那一格就得到「stdout 说 `UNREAD`、账本说已批准」这一种两处推断 —— 本相位的不变式正是要消灭它，所以这一格不是胶囊的措辞，是一条读侧规则。三种里只有第三种会静默撒谎：`{"status":"MAYBE"}` 或 `{}` 的载体今天让胶囊宣布 `status: APPROVED`、退出 0，而载体一个结论都没宣布；收口后这两者 `concluded` 为假 ⇒ `UNREAD`、exit 1，而 judge 平面的 `{"findings":[]}` `concluded` 为真 ⇒ 空集合仍是合法的 `APPROVED`。把条件收窄成 `readable === false` 就把这一格留在外面，本相位的不变式也就留了一格例外。#548 那一格（child 中途死掉、零字节载体）修好谓词之后，胶囊第一行是 `status: UNREAD · handoff: (none — the round wrote no carrier)`，后接 `reason: child-exit …` 与 exit 1。新成员同时置 `failed`（⇒ 无摘要行、exit 1），所以它不是新增门，只是把一个已经在撒谎的默认值换成它真正的事实 —— 本相位的不变式（缺席只能被报告、不能被推出）与宪章 P46 ② 都要这一格。行集不变（`status` + `handoff` 两格，`surface/words/words.ts#Words#capsuleKeys` 对它答 `["status","handoff"]`，与成功状态同一行集）；`handoff` 的值取 `run/ledger/ledger.ts#Ledger#carrierPathOf` 的答案，只有它答不出坐标时才是那条显式缺席 `(none — the round wrote no carrier)` —— 第 ③ 种达成方式的载体在盘上且可解析，那一格印真实路径。它**不进** `WORDS.capsule.failureStatuses` —— 失败族由上面那条谓词判，不由词表判。`next:` 行不印，`reason:` 行照报停止因（`completed` 时是 §1.3 那句报文 + `end.logPath`）；同一轮写下了**带可读结论词**的载体，仍印载体的结论词，不落这一格。

#### 2.2 崩溃的事后事实落在记录上，不复活写者
- 前提修正：新树**没有崩溃写者** —— `run/advance/lifecycle.ts#DispatchFace.crashRecord` 是字面量 `false`，docstring 写着「The new tree keeps no crash writer」；`run/ledger/artifacts.ts#ArtifactIdentity` 是唯一知道这个名字的地方（静态 `nameOf(round, kind)` 渲染 `crash-<stem>.json`，`name` getter 与它同源，反向解析由静态 `attribute` 给出 —— `Artifacts` 是索引，它的 `attribute` 只委托），没有一处创建它。语料里那些 `crash-*.json` 是换代前写的，其中就有 review 轮的。
- 裁定：本相位**不复活那个写者**。崩溃的事后事实走记录面 —— §1.1 的 `end` 对象（`cause` · `logPath` · `logTail`）与它同一列族，一个键三种事实；`StepResult.log` 仍是它的来源，但记录读回来时不再依赖那一步活着，进程死了照样可读。
- 崩溃在这棵树里是**派生**的，落在读侧：`run/ledger/ledger.ts#Ledger#crashedOf` 的判据不变（`verdict.targetAction === false` 且至少一条 HARD 违规，`CrashedRound` 就是它的格），但 **cause 的取法本相位改**：先读 `record.end?.cause`，非 `completed` 时以它为准，只有 `completed` 时才回落到第一条 hard（§1.1）。不改这一格，「一个事实一个词」在拒绝类上就是假的：记 `end.cause: "completed"`、板面 `crashed:` 行却读 `round-blocked`，读者只能自己拼两套映射。
- 旧的 tail 格没有面可保：`stderrTail` / `stdoutTail` / `logTail` 在 `packages/` 与 `scripts/` 里零出现 —— 没有读者，也没有类型 —— 所以 `end.logTail` 是**新格**，没有前身可保，也没有面可退役。旧语料住在 gitignored 的 `.kairos/**` 里，任何测试套件都不该依赖它，本相位不为它立臂（§5.3）。`crash` 这个 artifact kind 留着，只因名字规则认得 `crash-<stem>.json`。

### 3. 拒绝的形态必须穷尽
#### 3.1 `refusalBody` 的 `never` 检查
- `RefusalVerdict` 是 `PreFlightVerdict | LineVerdict` 的联合（`LineVerdict = WaveVerdict | LineRowRefusal`；扁平写法同集，读树时按别名走），判别格只在行腿的成员上 —— 所以穷尽面不建在一个不存在的判别格上：`surface/render/route.ts#RouteRenderer.isLine` 先把行腿挑出来，结构腿按自己的面穷尽，两支都加 `never` 检查与一个不可能到达的默认支，抛一条**带 cause** 的错误，绝不插值出字面量 `undefined`。结构腿的穷尽面要说准：`PreFlightVerdict` 不是一个判别联合（一个接口 + 可选 `gate`），可穷尽的闭集是 `PreFlightGateName`，缺席的 `gate` 落进那个默认支 —— 实现者去 `PreFlightVerdict` 上找 `never` 会找空。
- 不给联合加 `unclassified` 变体 —— 那会把「漏了一个 case」变成合法的最终形态，与 `undefined` 同一类宽容。

#### 3.2 不可达臂靠越界构造成对测
- 运行期分支永不可达，因此测试直接构造一个 `as RefusalVerdict` 的伪造 verdict 喂进去，断言抛出的错**带 cause**、且输出里没有 `undefined`。
- 成对：合法的四类拒绝面输出逐字节不变。

### 4. 语料归一化（#549）
#### 4.1 测量由引擎读者给出
- 权威读数是 `doc-contract` 的 findings，不是文本扫描，两处分量各记各的读数：**引擎面 31 条 finding 落在 7 篇**，每一条都是 `change-history-row-shape`（本 harness 没注入 task 层，层规则最多再加一篇）；**文本面 51 行 / 15 篇**。两边数出来的不是同一个集合 —— 文本面数竖线、引擎读单元格，代码跨度里的 `|` 在文本面算列、在引擎里不算；这条缝写进测量产物，不留给读者自己推。
- **两个读数的归属**：`31 条 / 7 篇` 是本相位**实测**的引擎读数，宪章 Issue inventory 行里那句「引擎 32 条」是注册时**转引的 issue 读数**、从未实测 —— 注册读数被实测取代，不是被改写，宪章那一行由编排者回填成实测值并注明两个面的差（引擎按单元格、文本按竖线）。宪章同一行里转引的「文本扫 51 行 / 15 篇」与本 spec 实测的文本面读数同值 —— 同值不等于同源：一处是注册时的转引、一处是本相位的测量，产物以测量那一份为准；文本面这一格因此没有位移，位移只在引擎那一格。
- 逐篇表由**计划里那个测量任务**产出，写到 brief 点名的那个路径（计划在 `Produces` 里声明它，D108 核实该任务可写该路径）—— 规格不持有这张表：一张手写的逐文档裁定表就是 P45 已禁止的「录入值」，而且没有任何一轮能替规格写它。产物逐篇一行，**以引擎的 7 篇为主体**：路径 · 引擎 findings 数 · 派生版本 before → after · 是否移动。文本面点名的 15 篇另起一栏，并把两个集合的**差**说出来（哪些篇只有文本面认得、差在哪儿）—— 差不说出来，before 就不可复核；before 取自引擎读者的测量输出，不取自手写。
- 规格只留判据：权威读数是引擎读者的测量结果，不是文本扫描。产物是验收物，不是日志 —— PR 描述不是它的替身。

#### 4.2 转义内层竖线
- 修法是把 summary / author 文本里的内层 `|` 转义为 `\|`：读数一字不改，只修形状。
- 「最新行 ragged」的文档在修形后会让派生版本**跳到那一行的版本**（此前那一行不被读成血缘行）。这类文档逐篇声明并裁定：改形状与改读数是两件事，后者必须点名。

### 5. 派发契约的文档面（#459 的另一半）
#### 5.1 `Output contract` 进既有段
- `packages/kairos/skills/cdd-dev/SKILL.md` 的 `**Invocation discipline**` 段内追加一个 `**Output contract**` 子句：句子写的是一条规则，不是一张成员表：**一个已派发轮次结束时，派发者可据以等待或继续的宣告，就是这个集合的全部** —— 成员由「这一轮结束了、派发者该做什么」决定，不按个数枚举，也不给「另有一个同类信号」留位置。**界线先划**：派发前的拒绝面不属于这个集合，它说的是「没有轮次可结束」—— 结构腿的 gate 拒绝带 `CDD_BLOCKED:` 锚，行腿拒绝由 `surface/index.ts#reportBlocked` 的 `leg === "line"` 支打印 `surface/render/route.ts#RouteRenderer#lineRefusalText`，字节是 `cdd <verb>: cannot dispatch a <phase> round — <reject>`，既没有 `CDD_BLOCKED:`、也没有 `reason:` 行；两条都没有轮次（这一轮从未派发），本相位一个字节都不动它们。成员各属于不同的面，不得混称：`CDD_BLOCKED:` 只由**派发前**的拒绝面打印（`surface/index.ts#writeStructureBlocked` / `#reportHeld` / `#normalizeExit`），`surface/index.ts#reportCapsule` 一个字节的锚都不打；**派发过**的轮里，载体宣告 `BLOCKED` 走的是 `status: BLOCKED` + `reason:` 这一支，不打印 `CDD_BLOCKED:`。「拒绝支」这个词因此在 `SKILL.md` 里不能用 —— 它把这两个面折成一个名称。落地形状按支：成功支（轴一 `completed` + 载体给出一个结论词，`APPROVED` / `CHANGES_REQUESTED` / `REVIEW_FIX`）给 `next:` + `reason:`，胶囊行集**以 `status: <结论词>` 开头**；载体宣告 `BLOCKED` 的轮给 `status: BLOCKED` + `reason:`，无 `next:`；载体 `UNREAD` 的轮给 `status: UNREAD` + `reason:`，无 `next:`；死亡族与砍断族只给 `reason:` 而无 `next:`（§2.1）。派发者视角的判据因此只是「能不能继续」，而不是「有没有结论」：给 `next:` = 这一轮有可继续的结论；给 `reason:` 而无 `next:` = 有结论但不可继续（拒绝 · 死亡 · 砍断 · 读不出）；派发前那两条 = 这一轮从没派发。判据只问 `next:` 行在不在、`reason:` 行在不在、`CDD_BLOCKED:` 锚在不在，不涉及结论的好坏 —— 载体宣告 `BLOCKED` 的轮是「有结论、不可继续」，落「有 `reason:` 而无 `next:`」那一条，不落「给了 `next:`」那一条。派发者读到集合里任一条即可判定「这一轮结束了」；集合之外不再有另一个宣布同一件事的信号，等别的答案就是等成「挂死」。一轮**怎么结束的**以记录为权威（`end` 上的死因、日志尾、砍断因），胶囊从记录把它渲染出来 —— 流上印的是胶囊的行集（状态行、死因或砍断的 `reason:` 行、成功支的路由两行），不是记录本身。这个工项不是「追加一句」，是「追加 + 纠正两句既有相反的话」：`**Round logs**` 那句「a failing round's `CDD_BLOCKED` line on stderr names that path: read the child's output there, never from stdout」把一个**派发前**的拒绝锚安在一个已派发的失败轮上，`implement-wave` 节点 `**Read**` 那句「a BLOCKED round's reason rides stderr」与它同族（同形的句子若出现在别的节点，按同一条改写）；两句必须与新子句同义 —— 派发过的失败轮的 `reason:` 行与日志坐标在 stdout 胶囊里，`CDD_BLOCKED:` 留给派发前的拒绝面，读日志走胶囊给出的坐标而不是「去 stderr 找那一行」。只追加不纠正，同一份 `SKILL.md` 会同时教两套读法，而 #459 的原始症状正是派发者等错信号（当前树里 `surface/` 没有一处打印日志路径，那句今天已是陈句，本相位只是让它从陈旧变成与新句直接相悖）。要原样写进 `SKILL.md` 的是规则那一句、界线那一句与每支的字节，规格与 `SKILL.md` 同义 —— 不得把界线省掉，也不得把某支的字节写成另一个锚。
- 不新增 heading —— `packages/kairos/tests/skill-anatomy.test.ts` 的 registry 严格匹配，新增 heading 会红。

#### 5.2 排在 §1 之后
- 「记录是结局的权威」这句只在 `end` 落盘之后为真。写作顺序因此是 §1 → §5，否则就是写下当轮未核的断言（D108）。

#### 5.3 Non-goals
- 不把「外层等什么」当引擎缺陷：c38–41 那五轮 `targetAction: true` · 零违规 · 载体已写，是真完成。
- 不为旧记录写任何兜底或迁移：缺席即缺席（§1.2）。
- 不新增、也不退役任何 tail 格：本树对 `crash-*.json` 没有读者，`stderrTail` / `stdoutTail` 无从退役；`end.logTail` 是新格，没有前身可保。
- 不复活崩溃写者：`DispatchFace.crashRecord` 仍是常量 `false`，`crash` 这个 artifact kind 只为读旧文件（§2.2）。
- 不重做锁面：`run/dispatch/inflight.ts#InFlight#occupy` 在每种结局都放锁（异常支只放锁、保留带着 `dispatchBase` 的事后记录），今日已绿；陈旧记录的门禁今天已正确分类为「stale holder」。本相位**不删任何事后记录**。
- 不新增规则行，不新增 skill heading。
- 不在本相位重新讨论写回判据（已由 P32 收口）与目标消失的释放（已由 #520 收口）。

### Acceptance criteria

- `end` 六词闭集 —— 一条 `over-budget` 轮在 `progress.json` 上可读 `end.cause: "over-budget"`（改前该键不存在）
- spawn 失败有词（两面对齐）—— 一条 seam 答 `code: null`、无终止因的轮读 `end.cause: "spawn-failure"`，不是 `completed`、也不是 `child-exit`；同一轮的 hard 违规 `cause` 与 board 的 `crashed:` 行印的都是 `spawn-failure`
- 结论不进停止词 —— 一条 `round-blocked` 轮读 `end.cause: "completed"`，拒绝由它自己的 hard 违规承载（改前记录面两件都没有）
- 读侧取词有方向（成对）—— 一条宣告 `BLOCKED` 又被 `over-budget` 砍断的轮：板面 `crashed:` 行印 `over-budget`（不是 `round-blocked`）；同一条 `BLOCKED` 轮未被砍断时板面印 `round-blocked`（`end.cause` 为 `completed`，回落到第一条 HARD）
- 缺席不派生 —— 一条无 `end` 键的记录仍可读、不被改写、不被回填
- 接线不变式收窄（成对，两格都不退役）—— `!failed`（轴一 `completed` 且轴二为结论词：`APPROVED` / `CHANGES_REQUESTED` / `REVIEW_FIX`）且载体缺失 ⇒ 必红；同一格上有坐标、无跳 ⇒ 也必红；`end.cause: "child-exit"` 且载体缺失 ⇒ 不红（失败族不印 `next:`，空跳是已声明的形状）；载体 `UNREAD`、`carrierPathOf` 答不出坐标 ⇒ 也不红 —— `UNREAD` 置 `failed`，不在成功族里（第 ③ 种达成方式载体在盘上、坐标照印，同样不在成功族里求值）
- 缺席不进胶囊 —— face 的 `end` 是必填格，胶囊只吃本 run 记账的那条记录；旧记录缺 `end` 键那一支由读旧记录的一方处理，本相位不新增那一方
- 载体缺席不宣布结论（成对）—— child 中途死掉、一个字节载体都没写的一轮，胶囊第一行**不得**是 `APPROVED`，而是 §2.1 新增的那个声明词（`UNREAD`），后接 `reason:` 行、exit 1；同一轮写下**带可读结论词**的载体（哪怕 child 随后非零退出）第一行仍印载体的结论词；一个 JSON 读得出来、但该平面的结论槽不在或不在它声明的形状里的载体（`{}` 或 `{"status":"MAYBE"}`）落同一格 —— `concluded` 为假 ⇒ 第一行是 `UNREAD`、exit 1，不是 `APPROVED`、exit 0
- 结论槽一格、按平面成对 —— judge 平面：`{}` ⇒ `concluded` 为假、`UNREAD`、exit 1；`{"findings":[]}` ⇒ `concluded` 为真、`run/dispatch/handoff.ts#Handoff.conclusionOf` 卷出 `APPROVED`、状态行 `APPROVED`、exit 0。work 平面：缺 `status` ⇒ `concluded` 为假、`UNREAD`；一个合法 `status` 词 ⇒ `concluded` 为真。同一份载体样本同时过写入面与读取面，两处都钉在**结论槽**上而不是「必填槽」上：`run/dispatch/handoff.ts#Handoff.read` 因 `run/dispatch/handoff.ts#PLANE_CONCLUSION` 那一槽缺失、或不在它声明的形状里而拒它时 `concluded` 必为假；`concluded` 为真时它不因结论槽缺而拒 —— 两个面经同一张 `PLANE_CONCLUSION` 对结论槽答同一件事。**其他必填槽的缺失不影响 `concluded`**：work 载体 `{"status":"APPROVED"}` 缺 `run/dispatch/handoff.ts#PLANE_REQUIRED` 的 `artifacts`，写入面因必填槽拒它、而 `concluded` 为**真**（结论槽在且合法）—— 一条载体上这两个判断各说各的事实，不互相冒充
- 未声明的结论四个面同判（成对，改前改后之差就是本相位的靶心）—— 一条 judge 轮写下可解析、无结论槽的载体 `{}`：胶囊印 `status: UNREAD`、无 `next:` 行、exit 1；`progress.json` 上这一轮记一条 hard 违规、`verdict.targetAction` 为假（改前两者都没有）；板面出现这一轮的 `crashed:` 行，取词落到那条完成判据的违规上（`end.cause` 为 `completed`，回落到第一条 HARD，即 `contract-violation`）；`run/advance/line-phase.ts#LinePhase` 的历史重走（`#roundRoute` 与 `routeOf`）答不出闭合、行保持打开。成对的一侧是 `{"findings":[]}` 载体：四个面一致读通过、`closeWave` 照常执行
- `concluded` 只由读面生产（成对）—— `run/advance/reads.ts#CarrierReads.factsOf` 产出的每一个 `CarriedFacts`（含载体路径解析不到、JSON 解析不出两条早退支）都显式带这一格，键缺席只出现在不建模载体的调用方；反向一侧是手搓 `{ findings: [], status: null }` 的旧夹具读作已声明结论，不翻成 `UNREAD`
- 三处报文收敛 —— `round-blocked` / `child-exit` / 终止因的记录报文都非空（`spawn-failure` 走 `child-exit` 同一条，也非空）
- 零字节日志有话说（成对，两个面都说）—— 一份零字节 round log 的记录报文仍非空，且它陈述的是「没有输出」而不是一个死因；同一个事实在流上也在 —— 该轮的 `reason:` 行印同一句话，不是沉默
- promotion 不降级 —— 一条被砍断但结论有效的轮 `end.cause` 仍为 `over-budget`（成对：`verdict` 面仍记 promotion）
- 同轮多因 —— `child-exit` 与 `contract-violation` 并存时，`end.cause` 为 `child-exit`、违规面两条都在
- 报文面不变（成对）—— `contract-violation` 的报文仍由它自己的读面给出
- 死因可读 —— `child-exit` 轮的 `message` 含 `end.logTail` 末条非空行的前 200 字符
- 胶囊逐轴（三轴各钉，`next:` 行与摘要行逐轴钉在与不在）—— 轴二 `BLOCKED` 轮报拒绝本体、不印载体行、**不印 `next:` 行**（`reason:` 行在）；轴一 `completed` 且轴二为结论词的轮报载体坐标，**`next:` 与 `reason:` 两行都在**；轴二 `UNREAD` 轮的状态行印 `UNREAD`、`handoff:` 行按 `carrierPathOf` 的答案取值（答得出坐标印真实路径，答不出才是显式缺席）、`reason:` 行在、**无 `next:` 行**、无摘要行、exit 1；轴一 `child-exit` / `spawn-failure` 的 `reason:` 行报死因 + `end.logTail` + `end.logPath`、**不印 `next:` 行**；轴一 `over-budget` / `stalled` / `signal` 的 `reason:` 行报砍断因 + `end.logPath`、**不印 `next:` 行**，不印已用时长；凡行集含 `handoff` 的轴该行都在，值或为真实路径、或为 `(none — the round wrote no carrier)`
- 交叉点成对钉 —— `BLOCKED` + `over-budget` ⇒ `reason:` 行报砍断因（不是拒绝本体）、无载体行、无 `next:` 行、无摘要行，而拒绝本体仍在记录的 `round-blocked` 违规里；`BLOCKED` + `child-exit` ⇒ 与上一条在 `reason:` 行上同形（报死因三项，不报拒绝本体）、状态行仍是 `status: BLOCKED`、无 `next:` 行、无摘要行，拒绝本体同样回落到 `round-blocked` 违规；载体给出结论词 + `over-budget` ⇒ `reason:` 行报砍断因、exit 1，摘要行**没有**（`failed` 短路）；`child-exit` + `contract-violation` 并存 ⇒ `end.cause` 为 `child-exit`、两条违规都在
- 退出码按支钉死（成对）—— `completed` + 任一结论词（`APPROVED` / `CHANGES_REQUESTED` / `REVIEW_FIX`）⇒ exit 0；`completed` + `BLOCKED` ⇒ exit 1；`completed` + `UNREAD` ⇒ exit 1；`completed` 以外的停止因（载体写 `APPROVED` 也算）⇒ exit 1
- 摘要行按 `failed` 钉，成功族内按 `op` 钉（成对）—— `implement` 轮（`completed`、载体 `APPROVED`）⇒ exit 0 且**无摘要行**（`#capsuleOf` 答 `{}`，那一轮没有摘要事实）；`fix` 轮带处置表 ⇒ 有摘要行，不带 ⇒ 无；`review` / `branch-review` 轮带 re-grade note ⇒ 有，不带 ⇒ 无；失败族（含载体给出结论词却被砍断的轮）一律无摘要行，无论 `op` 为何
- 一个谓词取代词表比较 —— 判定只有 §2.1 那条谓词，`surface/index.ts#reportCapsule` 的 `#failureStatus`（`Words#capsuleKeys` 的字表长度比较）不再参与判定（改前它决定两处字节）
- 崩溃事实在记录上 —— 一条崩溃轮（child 非零退出）的记录读得回 `end.cause` / `end.logPath` / `end.logTail`，进程已死也一样（改前记录面三个都没有）
- 不复活写者（成对）—— 任何轮都不写新的 `crash-*.json`；`DispatchFace.crashRecord` 仍是常量 `false`
- `logTail` 两个上限谁先到谁生效 —— 20 行、每行都短的日志记满 20 行；20 行但总量超 4 KB 的日志从最旧的行开始丢到 ≤ 4 KB；单行就超 4 KB 时该行被截到 4 KB、行数不变
- 死因行取日志自己那行（成对）—— 裁掉旧行后，报文里的末条非空行仍是日志的末条非空行，不是被截掉的那一行
- 锁面零变更 —— `run/dispatch/inflight.ts#InFlight#occupy` 的两种结局不动：异常支仍只放锁、保留带着 `dispatchBase` 的事后记录，正常支仍 `release`；不为已绿的臂立新臂
- `undefined` 绝迹 —— 任何 refusal verdict 都不渲染出字面量 `undefined`
- 穷尽检查 —— 伪造 verdict 走不可达分支，抛出的错带 cause（改前渲染 `undefined`）
- 语料权威读数 —— 改写后 `doc-contract` findings 归零；计划那个测量任务产出的测量产物里，**每一个被测量到的文档**都有 before → after 记录，before 取自引擎读者的测量输出而不是手写；以引擎的 7 篇为主体，文本面点名的 15 篇另注，两个集合的差说出来；并写明哪一个是本相位的实测读数、哪一个是注册时转引的 issue 读数
- 语料读数不变 —— 每篇改写后 `## Change history` 的读数（版本 / 日期 / 摘要 / 作者）逐字不变
- 派生版本移动被点名 —— 每篇 before → after 在该测量产物里，移动的各有裁定
- 取代关系被记下 —— §1 逐条记下宪章 P46 的 ①（v5.04 已按 `end` / 缺席键回填，本相位在其上把 `cause` 从五词扩到六词）、④（锁面撤出，今日已绿）与 ⑤（崩溃写者不复活，事后事实落记录面）；宪章那一行的第六词由编排者回填
- 文档面不新增 heading —— `skill-anatomy.test.ts` 绿，`cdd-dev/SKILL.md` 的 heading 集合不变
- 提交顺序 —— `end` 落盘的提交先于 `SKILL.md` 的提交
- 消费面定级 —— `cdd-engine` minor（记录新增一个可选 `end` 键、三个事实 + 报文变化）与 `kairos` minor（skill 文本）

## Constraints

- **缺席不是可派生的值**（本相位立）：派生要求事实已在记录里；旧记录的 `end` 没有事实，推出来的是发明。兜底逻辑是未来的债。
- **D105 的边界**：可从记录面派生的值读时派生 —— 只适用于**事实已存在**的值，不适用于缺席。
- **D106 / D107 / D108 继续适用**：不建判据不存在的门；断言住在能被反驳的那一层（§1–§3 住 spec，符号与文件住 plan）；plan 的树事实当轮核。
- **语言面**：`packages/kairos/skills/**` 与生成的骨架是 English-primary，`docs/kairos/**` 是中文 —— `SKILL.md` 的新句子用英文，与同段其余子句一致。
- **不退役别人的面**：`stderrTail` / `stdoutTail` 是存量崩溃记录的格子，本树没有它们的读者 —— 所以本相位既不新增也不退役，只做加法。
- **零新增门**：本相位不新增任何规则行。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-11-30 | 初稿 —— grilling 十四裁定落文：一格穷尽闭集 `ended`（六词、`contract-violation` 不进）· 缺席即缺席（旧记录不派生不回填）· 三处空报文收敛为一个读面 · 胶囊按 `ended` 四支且恒不再抛接线不变式 · 崩溃记录覆盖 review 轮并加 `logTail` · 锁随 child 死亡释放且不自动重试 · `refusalBody` 穷尽化（`never` + 带 cause 的抛错）· 不可达臂靠越界构造成对测 · 语料测量以引擎读者为权威、转义内层竖线、派生版本移动逐篇声明 · `Output contract` 进既有段且排在 §1 之后 | [human] · Claude Opus 5 |
| v0.2 | 2026-11-30 | 自评三修 —— **Q16 的裁定补回**：`ended` 与 `verdict` 两格正交，D53 终止轮 promotion 不降级 `ended`；**零字节目志**补上（现场真有一份，「取末条非空行」在无输出时又变空报文）；**同轮多因**写明（`child-exit` 与 `contract-violation` 并存时各归各位）。「终断因」统一为「终止因」。臂 22 → 25 | [human] · Claude Opus 5 |
| v0.3 | 2026-11-30 | docs-fix 一轮 —— 评审九条全采纳：停止词闭集收为五词（`EndedCause`）（`blocked` 出局，结论由 `round-blocked` 的 hard 违规承载）；记录面改成一个可选 `end` 对象（`cause` · `logPath` · `logTail`，缺席只有一条规则）；退场按符号点名（只退 `StepResult.termination`，`Child.causeOf` 与 `DispatchOutcome.termination` 保留）；§2.2 前提修正为「新树没有崩溃写者」并裁定不复活，崩溃的事后事实落在 `end` 上、由 `Ledger#crashedOf` 在读取侧派生；§2.3 整节撤出（锁与不自动重试今日已绿，事后记录不删）；§2.1 的两种缺席分开写死（未接线按名拒绝、旧记录印 `ended: (absent — recorded before the column)`）；§5.1 改为「流宣布哪一支，记录是结局的权威」；补记宪章 `termination` / `null` 由 `end` / 缺席键取代。 | [human] · Claude Opus 5 |
| v0.4 | 2026-11-30 | docs-fix 二轮 —— 评审六条全采纳：§2.1 把「`#failureStatus` 退场」改写成**被一个谓词取代**（停止因非 `completed`，或载体结论为拒绝），并按分支钉死退出码与摘要行；停止词闭集加回第六词 `spawn-failure`，写点选词写成四条支路覆盖退出码 `number` / `null` 两种取值，与 `ending` 判据同向；§2.1 删掉「读面未接线」那半（本树没有那个机制），缺席只剩旧记录缺键一条，并点明 `end` 经 `DispatchFace` 进胶囊；`end.logTail` 的两个上限写成「谁先到谁生效、从最旧的行开始丢、单行超限截该行」，并删掉指向 §2.2 的悬空指针；§1 逐条记下宪章 P46 ④（锁面撤出）与 ⑤（崩溃写者反转为不复活、事后事实落记录面）；§4.1 与 Design 的语料读数按两个维度各自给出（引擎面 31 条 finding 落在 7 篇，文本面 51 行 / 15 篇），裁定表以 7 篇为主体并说出两集合的差。 | [human] · Claude Opus 5 |
| v0.5 | 2026-11-30 | docs-fix 三轮 —— 评审七条按裁定落文：胶囊砍断支改报砍断因 + `end.logPath`（面没有耗时格，时间事实住在日志的 mtime 上，记录只指路）；`handoff:` 行照印，无载体时写显式缺席 `(none — the round wrote no carrier)`，行集不变、只改值；§1 的取代段改述为宪章 v5.04 已回填、本相位再把 `cause` 从五词扩到六词；hard 违规的 `cause` 取同一条停止词，`spawn-failure` 不再记成 `child-exit`；胶囊的两支缺席全删，face 的 `end` 改为必填（旧记录那一支由读旧记录的一方处理，本相位不新增）；删掉无主体的旧 tail 保面臂，§2.2 的锚点改成 `ArtifactIdentity`。 | [human] · Claude Opus 5 |
| v0.6 | 2026-11-30 | docs-fix 四轮 —— 评审四条按裁定落文：胶囊的四支各钉自己的行集（`completed` 印 `next:` + `reason:`；拒绝支与失败族省 `next:`、由一条 `reason:` 行报事实，判据引 D50），验收行逐支钉 `next:` 行在与不在；接线不变式的两格都留着（载体坐标与跳一个不退役），收窄只发生在求值分支（`completed` 且非拒绝支），既有的两条 pin 继续绿、`completed` 支上「有坐标无跳」仍红；零字节日志在两个面上说同一句话（记录报文与流上的 `reason:` 行）；§4.1 写清两个读数的归属（本相位实测 31 条 / 7 篇 vs 注册时转引的 engine 读数 32 条，宪章行由编排者回填）。同轮带上评审 notes 的六处措辞纠正：`TerminationCause` 的退场是读法退场而非删字段、同一停止词重复落账只记一条、`logPath` 是坐标不是存在性证明、`RefusalVerdict` 的穷尽面经 `isLine` 收窄、§5.1 的「流上只有摘要」改为胶囊行集并把某几支不印 `next:` 的半句写进 `SKILL.md`。 | [human] · Claude Opus 5 |
| v0.7 | 2026-11-30 | docs-fix 五轮 —— 评审四条按裁定落文：胶囊的「四支表」框架撤掉（`end.cause`、载体结论、摘要事实是三块独立的格，任取交叉均合法），改为三轴取值 + 交叉点逐条钉（`BLOCKED` + 砍断由停止词轴胜、`reason:` 报砍断因，拒绝本体回落到 `round-blocked` 违规）；摘要行的主子按 `op` 钉 —— `Lifecycle#capsuleOf` 对 `implement` 一律答 `{}`，那一轮没有摘要行，`fix` / 判轮各按自己的摘要格，验收拆成退出码一条与摘要行一条；取词方向写明 —— `Ledger#crashedOf` 先读 `record.end?.cause`，只有 `completed` 才回落到第一条 HARD，§2.2 的「本相位不改这个判据」删掉；§5.1 改为「行集以 `status:` 开头，引擎不打印的是 `next:` 之外另有一行宣布这一轮结束」。同轮带上评审 notes 的四处措辞纠正：`commands.test.ts` 第三条胶囊 fixture 必须改、`DispatchFace.end` 必填与 `RoundRecord.end` 可选之间的收窄归 plan 点名、`#endNoteOf` 的收敛同时挪静态方法签名、`PreFlightVerdict` 不是判别联合（可穷尽的是 `PreFlightGateName`）。 | [human] · Claude Opus 5 |
| v0.8 | 2026-11-30 | docs-fix 六轮 —— 评审四条按裁定落文：摘要行的主子是 `failed`（`surface/index.ts#reportCapsule` 先短路，失败族一律不总结），`op` 只在成功族内决定，§2.1 的轴三、`APPROVED` + 砍断的交叉点与两条验收臂同向改齐；`DispatchFace.status` 增加一个成员（`UNREAD`，字面由 plan 点名）承载「载体没写出来」那一格（`readable === false`），它同时置 `failed`，`failed` 谓词因此是三支的并 —— 缺席卷成 `APPROVED` 的那一格不再撒谎；载体行的值钉在 `Ledger#carrierPathOf` 的答案上（先 finalized 再 draft），只有它答不出坐标时才是显式缺席；§5.1 的宣布集合一次说全三个成员（`next:` · `CDD_BLOCKED` · `reason:`），成功支 / 拒绝支 / 死亡与砍断支各给哪一条写死。同轮带上评审 notes 的四处措辞纠正：验收行的字表比较归到 `#reportCapsule` 的 `#failureStatus`、两条 `CAPSULE_READS_ABSENT` fixture 必须补一格 `end`、`RefusalVerdict` 经 `LineVerdict` 别名、face 是行集与跳的唯一输入而摘要格另从 `capsule` 取。 | [human] · Claude Opus 5 |
| v0.9 | 2026-11-30 | docs-fix 七轮 —— 评审四条按裁定落文：轴二写死为逐项点名（`BLOCKED` / `APPROVED` / `CHANGES_REQUESTED` / `REVIEW_FIX` / `UNREAD`），每格改按取值点名、补集说法从正文删除，并补 `UNREAD` 的格子（状态行印 `UNREAD`、`handoff:` 行印显式缺席、`reason:` 行在、无 `next:` 行、无摘要行、exit 1）；交叉点补第六格 —— `BLOCKED` 载体 + `child-exit` / `spawn-failure` 由停止因轴胜（`reason:` 报死因三项、状态行仍是 `BLOCKED`、拒绝本体回落到 `round-blocked` 违规），与 `BLOCKED` + 砍断同一条判据，验收成对；`UNREAD` 的条件改为「读不出结论」并列出三种达成方式（路径解析不到、JSON 解析不出、读得出来但没有可读结论），点明第三种才是静默撒谎的那一格，`readable === false` 会把它留在外面；§5.1 把「拒绝支」拆成两个面 —— `CDD_BLOCKED:` 只由派发前的拒绝面打印，派发过的轮由 `status: BLOCKED` + `reason:` 交付，派发者的三个结尾按此重写。同轮带上评审 notes 的措辞纠正：`hop` 与那条谓词同源而非「与这一族对齐」、词表仍有行集消费者（退场的只是长度比较）、`UNREAD` 的行集写死且不进 `WORDS.capsule.failureStatuses`。 | [human] · Claude Opus 5 |
| v1.0 | 2026-11-30 | docs-fix 八轮 —— 评审三条按裁定落文：`UNREAD` 的 `handoff:` 行值改钉在载体的事实上 —— 取 `run/ledger/ledger.ts#Ledger#carrierPathOf` 的答案，只有它答不出坐标时才是那条显式缺席（第 ③ 种达成方式载体在盘上且可解析，那一格印真实路径），轴二那一格、交叉点、载体行规则与两条验收臂一并对齐，「无载体坐标」与「值为那条显式缺席」的写死全删；`UNREAD` 的定义收成一句「读不出可继续的结论」，`{}` 与 `{"status":"MAYBE"}` 正落这一格，删掉「不是载体写了个空结论」与「写下了载体就不落这一格」两句（后者收窄为「带可读结论词」），§2.1 第三种达成方式的示例由 `APPROVED` 改为 `UNREAD`；§5.1 派发者三桶改按「能不能继续」分 —— `next:` = 有可继续的结论，`reason:` 而无 `next:` = 有结论但不可继续（拒绝 · 死亡 · 砍断 · 读不出），`CDD_BLOCKED:` = 从没派发，D50 那一句同向加「可路由」，三桶判据只问这两行在不在。 | [human] · Claude Opus 5 |
| v1.1 | 2026-11-30 | docs-fix 九轮 —— 评审四条按裁定落文：`UNREAD` 的判据收成一格 —— 紧邻 `run/dispatch/handoff.ts#PLANE_REQUIRED` 新增 `run/dispatch/handoff.ts#PLANE_CONCLUSION`（work → `status`，judge → `findings`），它是全仓库唯一写下「哪一槽承载结论」的地方，`run/advance/line-phase.ts#CarriedFacts` 加一格 `concluded`，`UNREAD` = `!readable` 或 `readable && !concluded`，按平面分叙的两套判据与「`status` 不是 `APPROVED` / `BLOCKED`」的判据措辞全删；同一格给出成对臂（judge 平面 `{}` 对 `{"findings":[]}`、work 平面缺 `status` 对合法状态词），并写明读写两个面经同一张表对同一载体答同一件事、`FindingsCriterion` 的通过条件不改；§5.1 的宣布集合改写为一条规则（已派发轮次结束时派发者可据以等待或继续的宣告），成员不按个数枚举，正文里的成员个数措辞与按桶划分的说法一并删除，并写明派发前的行腿拒绝（`RouteRenderer#lineRefusalText`，无 `CDD_BLOCKED:`、无 `reason:` 行）没有轮次、不在集合内、本相位不改；逐文档裁定表移出规格 —— 规格只留判据（引擎读者的测量结果），表由计划里那个测量任务写到 brief 点名的路径，验收改指向该测量产物、before 取自测量输出而非手写。 | [human] · Claude Opus 5 |
| v1.2 | 2026-11-30 | docs-fix 十轮 —— 评审四条按裁定落文：`concluded` 从胶囊的一格升成一条读侧规则 —— 凡从 `CarriedFacts` 卷出结论的读者先问它，三处缺一不可（`LinePhase#roundRoute` 在 `readable === false` 那道门旁加同判、`FindingsCriterion` 读 `findings` 前先要 `concluded`、`{}` 载体因此记一条 hard 违规且 `routeOf` 不闭合、`closeWave` 与 `#bindReviewed` 都不执行），验收按 stdout / `progress.json` / 板面 / 历史重走四个面各钉一臂并写明改前改后之差就是本相位靶心；`concluded?: boolean` 缺席读作真（照抄 `readable` 的先例），`CarrierReads.factsOf` 是唯一且显式的生产者、旧夹具不因缺格翻成 `UNREAD`；读写一致臂改钉结论槽而非必填槽 —— work 载体缺 `artifacts` 时写入面拒而 `concluded` 为真，那句对合法输入不可满足的「拒它必为假」删除；§5.1 的工项改写为「追加 + 纠正两句既有相反的话」（`Round logs` 的 `CDD_BLOCKED` 定位与 `implement-wave` 的 `Read` 句），并记下 §2.1 越出宪章 P46 相位行的这处扩张由编排者回填。 | [human] · Claude Opus 5 |
