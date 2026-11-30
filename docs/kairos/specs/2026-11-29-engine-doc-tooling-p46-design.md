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

消费面：轮次记录新增一个可选 `end` 键（三个事实，旧记录不受影响）、三处空报文收敛、三条报告分支加两种缺席、崩溃的事后事实就近落在记录上、存量计划的 `## Change history` 行形状（#549 的读数：引擎面 32 条 / 15 篇，文本面 51 行 —— 两个数的缝由 §4.1 定为第一件事）。**零新增门。**

### 1. 记录说清它怎么结束（#459 的引擎半边）

**与宪章的取代关系**：宪章 P46 相位行与验收 ① 写的 `termination: TerminationCause | null` 由 §1.1 的 `end` 对象取代 —— 命名（`termination` → `end`）与缺席编码（`null` → 键不存在）两处都变，理由即 §1.2 的「缺席的两种拼法必然漂」。宪章那一行由编排者回填；本 spec 只记下取代。

#### 1.1 一格穷尽闭集
- `run/ledger/ledger.ts#RoundRecord` 新增**一个**可选键 `readonly end?: RoundEnd`，`RoundEnd` 即 `{ readonly cause: EndedCause; readonly logPath: string; readonly logTail: readonly string[] }` —— 一个键三种事实，缺席语义只有一条（键不存在 = 这列早于该记录）。`EndedCause = "completed" | "child-exit" | "over-budget" | "stalled" | "signal"`。
- **五词只回答「怎么停下」，不回答「结论好不好」。** `contract-violation` 不进 —— 那一轮跑完了、只是判定失败。`blocked` 同样不进 —— 它回答的是结论：申报过拒绝的那些轮都派发过，child 跑完、`code: 0`、无终止因，「BLOCKED」是 child 的结论；拒绝由 `run/advance/lifecycle.ts#Lifecycle#violationsOf` 的 `cause: "round-blocked"` hard 违规承载，记录照样说了这一轮拒绝过。
- **退场按符号点名**：退场的只有持久化那个字段 —— `run/advance/lifecycle.ts#StepResult.termination` 不再落盘，读侧改读 `end.cause`；`run/dispatch/child.ts#Child.causeOf` 与 `DispatchOutcome.termination` **保留**，它们是写点的输入，三词规则仍只在那里推导一次，`run/index.ts` 的 `TerminationCause` 导出随它们保留。
- **两格正交**：`end.cause` 记「怎么停下」，`verdict` 记「结论从哪来」。D53 的终止轮 promotion（草稿有效且至少一条 finding 时仍从 handoff 派生结论）因此不降级 `end.cause` —— 砍断的轮记 `over-budget`，哪怕它的结论有效。把砍断写成 `completed` 会抹掉操作员最需要的那条事实。
- **同轮可多因**：child 死亡且另有 `contract-violation` 违规时，`end.cause` 取「怎么停下」（`child-exit`），违规面照常保留 —— 两者不是同一个问题。
- 新记录必带 `end`。写点唯一：`run/advance/lifecycle.ts#Lifecycle#book` 经 `run/ledger/ledger.ts#Ledger.recordRound`（契约原句「Record one dispatched round」）。到了这个写点，「是否派发过」已是常量 `true`，选不出任何词；真正选词的是两件早已在场的事实 —— `DispatchOutcome.termination` 与退出码（有终止因 ⇒ 取它；无终止因且退出码非零 ⇒ `child-exit`；无终止因且退出码为零 ⇒ `completed`）。

#### 1.2 缺席即缺席
- 旧记录的 `end` 键**不存在**：不派生、不迁移、不回填。类型是可选键，不是 `RoundEnd | null` —— 缺席的两种拼法必然漂。这条规则对三个事实一起生效：`cause` · `logPath` · `logTail` 不各占一个可选键，一个键缺席即三者缺席。
- 派生只对**新写**的记录发生。旧记录里已有的四个 cause 词按今天的读法继续可读，不进入 `end`。
- 旧记录里的死词 `interrupted`（现树无写入点）不映射、不拒绝：读者不认它，与不认任何未声明的键一致。

#### 1.3 三处空报文收敛成一个读面
- 一处 `#endNoteOf(end)` 供三条路径共用：`round-blocked`、`child-exit`、终止因。
- 报文取 `end.logTail` 的**最后一条非空行**，截断 200 字符（`logTail` 记末尾 20 行、上限 4 KB，截断读数与 §2.2 同一处）；调试靠 `end.logPath` 指向的全量。三个事实在 §1.1 一处声明。200 是「够认出来」，不是「够调试」。
- **零字节日志不得回到空报文**：一条什么都没写的日志，报文说的是这个事实（「这一轮没有留下任何输出」），而不是空串。现场确实有一份零字节日志（`tasks-30-review-1.log`）—— 通道开了、什么也没写，本身就是一条要报的事实。
- 派发过的轮申报了拒绝仍记 `end.cause: "completed"` —— 依据是事实而不是措辞：child 跑完、`code: 0`、无终止因，「BLOCKED」是结论不是停止方式。拒绝的事实由 `round-blocked` 那条 hard 违规交付给读者。

### 2. 失败必须被看见（#548）
#### 2.1 胶囊按记录穷尽，两种缺席分开
- `surface/index.ts#reportCapsule` 的四个分支改由**记录的已声明成员**选中：`DispatchFace.status === "BLOCKED"` ⇒ 报拒绝本体（§1.3 收敛出的那条报文），不印载体行与跳；`end.cause === "completed"` ⇒ 报载体坐标与跳；`child-exit` ⇒ 报死因 + `end.logTail` + `end.logPath`；`over-budget` / `stalled` / `signal` ⇒ 报砍断因 + 已用时长。
- **两种缺席分开写死**：读面**未接线**（surface 构造时没拿到 `end` 的读）⇒ 按 `#need` 的形态**按名拒绝**，因为那是接线 bug；记录**缺键**（旧记录）⇒ 不印死因行、不印载体行，只印一行 `ended: (absent — recorded before the column)`。
- 按 `end.cause` 穷尽后，接线不变式的触发条件收窄为「`end.cause === "completed"`、非拒绝支、且载体缺失」。上一条的两种缺席都不落在这一格里 —— 这一点必须写明：旧记录由缺席行自陈，未接线的面由 `#need` 拒绝，`CAPSULE_READS_ABSENT` 不为它们松绑。
- `#failureStatus` 的词表长度比较退场 —— 把「死掉的 child」读成「没接线」的那一步正是本相位的病灶；状态词只从 `DispatchFace.status` 的已声明联合里读。

#### 2.2 崩溃的事后事实落在记录上，不复活写者
- 前提修正：新树**没有崩溃写者** —— `run/advance/lifecycle.ts#DispatchFace.crashRecord` 是字面量 `false`，docstring 写着「The new tree keeps no crash writer」；`run/ledger/artifacts.ts` 只认识这个名字（`Artifacts#nameOf` 渲染 `crash-<stem>.json`，反向解析也认得回来），没有一处创建它。语料里那些 `crash-*.json` 是换代前写的，其中就有 review 轮的。
- 裁定：本相位**不复活那个写者**。崩溃的事后事实走记录面 —— §1.1 的 `end` 对象（`cause` · `logPath` · `logTail`）与它同一列族，一个键三种事实；`StepResult.log` 仍是它的来源，但记录读回来时不再依赖那一步活着，进程死了照样可读。
- 崩溃在这棵树里是**派生**的，落在读侧：`run/ledger/ledger.ts#Ledger#crashedOf` 以 `verdict.targetAction === false` 且至少一条 HARD 违规为判据、cause 取第一条 hard 的（`CrashedRound` 就是它的格）。本相位不改这个判据，只把它缺的事后事实（`end`）补在记录上。
- `stderrTail` / `stdoutTail` 不新增也不退场：它们是存量 `crash-*.json` 的格子，`crash` 这个 artifact kind 留着只为读旧文件（§5.3）。

### 3. 拒绝的形态必须穷尽
#### 3.1 `refusalBody` 的 `never` 检查
- `surface/render/route.ts#refusalBody` 对 `RefusalVerdict` 穷尽 `switch`，加 `never` 检查与一个不可能到达的分支：抛一条**带 cause** 的错误，绝不插值出字面量 `undefined`。
- 不给联合加 `unclassified` 变体 —— 那会把「漏了一个 case」变成合法的最终形态，与 `undefined` 同一类宽容。

#### 3.2 不可达臂靠越界构造成对测
- 运行期分支永不可达，因此测试直接构造一个 `as RefusalVerdict` 的伪造 verdict 喂进去，断言抛出的错**带 cause**、且输出里没有 `undefined`。
- 成对：合法的四类拒绝面输出逐字节不变。

### 4. 语料归一化（#549）
#### 4.1 测量由引擎读者给出
- 权威读数是 `doc-contract` 的 findings，不是文本扫描：文本面数竖线（51 行 / 15 篇），引擎读单元格（32 条）。缝的解释写进表：代码跨度里的 `|` 在文本面算列、在引擎里不算。
- 裁定表逐篇一行：路径 · 引擎 findings 数 · 派生版本 before → after · 是否移动。表住 spec，不住 PR 描述 —— 它是验收物，不是日志。

#### 4.2 转义内层竖线
- 修法是把 summary / author 文本里的内层 `|` 转义为 `\|`：读数一字不改，只修形状。
- 「最新行 ragged」的文档在修形后会让派生版本**跳到那一行的版本**（此前那一行不被读成血缘行）。这类文档逐篇声明并裁定：改形状与改读数是两件事，后者必须点名。

### 5. 派发契约的文档面（#459 的另一半）
#### 5.1 `Output contract` 进既有段
- `packages/kairos/skills/cdd-dev/SKILL.md` 的 `**Invocation discipline**` 段内追加一个 `**Output contract**` 子句：引擎用两行宣布**哪一支**（`next:` 与 `CDD_BLOCKED`），没有第三行可等 —— 引擎从不打印 terminal status line，等第三行的派发者会等成「挂死」；一轮**怎么结束的**以记录为权威（`end` 上的死因、日志尾、砍断因），胶囊从记录把它渲染出来，流上只有摘要。
- 不新增 heading —— `packages/kairos/tests/skill-anatomy.test.ts` 的 registry 严格匹配，新增 heading 会红。

#### 5.2 排在 §1 之后
- 「记录是结局的权威」这句只在 `end` 落盘之后为真。写作顺序因此是 §1 → §5，否则就是写下当轮未核的断言（D108）。

#### 5.3 Non-goals
- 不把「外层等什么」当引擎缺陷：c38–41 那五轮 `targetAction: true` · 零违规 · 载体已写，是真完成。
- 不为旧记录写任何兜底或迁移：缺席即缺席（§1.2）。
- 不退役也不新增 `stderrTail` / `stdoutTail`：它们是存量 `crash-*.json` 的格子，别的 harness 读旧文件仍需它们。
- 不复活崩溃写者：`DispatchFace.crashRecord` 仍是常量 `false`，`crash` 这个 artifact kind 只为读旧文件（§2.2）。
- 不重做锁面：`run/dispatch/inflight.ts#InFlight#occupy` 在每种结局都放锁（异常支只放锁、保留带着 `dispatchBase` 的事后记录），今日已绿；陈旧记录的门禁今天已正确分类为「stale holder」。本相位**不删任何事后记录**。
- 不新增规则行，不新增 skill heading。
- 不在本相位重新讨论写回判据（已由 P32 收口）与目标消失的释放（已由 #520 收口）。

### Acceptance criteria

- `end` 五词闭集 —— 一条 `over-budget` 轮在 `progress.json` 上可读 `end.cause: "over-budget"`（改前该键不存在）
- 结论不进停止词 —— 一条 `round-blocked` 轮读 `end.cause: "completed"`，拒绝由它自己的 hard 违规承载（改前记录面两件都没有）
- 缺席不派生 —— 一条无 `end` 键的记录仍可读、不被改写、不触发接线不变式
- 接线不变式收窄（成对）—— `end.cause: "completed"` 且非拒绝支、载体缺失 ⇒ 必红；`end.cause: "child-exit"` 且载体缺失 ⇒ 不红
- 两种缺席分开（成对）—— 读面未接线 ⇒ 按名拒绝；旧记录缺 `end` 键 ⇒ 印 `ended: (absent — recorded before the column)`、不抛错
- 三处报文收敛 —— `round-blocked` / `child-exit` / 终止因的记录报文都非空
- 零字节日志有话说（成对）—— 一份零字节 round log 的记录报文仍非空，且它陈述的是「没有输出」而不是一个死因
- promotion 不降级 —— 一条被砍断但结论有效的轮 `end.cause` 仍为 `over-budget`（成对：`verdict` 面仍记 promotion）
- 同轮多因 —— `child-exit` 与 `contract-violation` 并存时，`end.cause` 为 `child-exit`、违规面两条都在
- 报文面不变（成对）—— `contract-violation` 的报文仍由它自己的读面给出
- 死因可读 —— `child-exit` 轮的 `message` 含 `end.logTail` 末条非空行的前 200 字符
- 胶囊逐支 —— `BLOCKED` 轮报拒绝本体、不印载体行；`child-exit` 报死因 + `end.logTail` + `end.logPath`；三因报砍断因 + 已用时长
- 词表比较退场 —— `#failureStatus` 零调用点
- 崩溃事实在记录上 —— 一条崩溃轮（child 非零退出）的记录读得回 `end.cause` / `end.logPath` / `end.logTail`，进程已死也一样（改前记录面三个都没有）
- 不复活写者（成对）—— 任何轮都不写新的 `crash-*.json`；`DispatchFace.crashRecord` 仍是常量 `false`
- 旧崩溃文件仍可读（成对）—— 存量 `crash-*.json` 的 `stderrTail` / `stdoutTail` / `logTail` 照旧可读，不迁移、不改写
- `logTail` 上限 —— `end.logTail` 记末尾 20 行、≤ 4 KB
- 锁面零变更 —— `run/dispatch/inflight.ts#InFlight#occupy` 的两种结局不动：异常支仍只放锁、保留带着 `dispatchBase` 的事后记录，正常支仍 `release`；不为已绿的臂立新臂
- `undefined` 绝迹 —— 任何 refusal verdict 都不渲染出字面量 `undefined`
- 穷尽检查 —— 伪造 verdict 走不可达分支，抛出的错带 cause（改前渲染 `undefined`）
- 语料权威读数 —— 改写后 `doc-contract` findings 归零；表里 before 数与引擎读数一致
- 语料读数不变 —— 每篇改写后 `## Change history` 的读数（版本 / 日期 / 摘要 / 作者）逐字不变
- 派生版本移动被点名 —— 每篇 before → after 在表里，移动的各有裁定
- 取代关系被记下 —— §1 声明宪章 P46 行与验收 ① 的 `termination` / `null` 由 `end` / 缺席键取代（宪章由编排者回填）
- 文档面不新增 heading —— `skill-anatomy.test.ts` 绿，`cdd-dev/SKILL.md` 的 heading 集合不变
- 提交顺序 —— `end` 落盘的提交先于 `SKILL.md` 的提交
- 消费面定级 —— `cdd-engine` minor（记录新增一个可选 `end` 键、三个事实 + 报文变化）与 `kairos` minor（skill 文本）

## Constraints

- **缺席不是可派生的值**（本相位立）：派生要求事实已在记录里；旧记录的 `end` 没有事实，推出来的是发明。兜底逻辑是未来的债。
- **D105 的边界**：可从记录面派生的值读时派生 —— 只适用于**事实已存在**的值，不适用于缺席。
- **D106 / D107 / D108 继续适用**：不建判据不存在的门；断言住在能被反驳的那一层（§1–§3 住 spec，符号与文件住 plan）；plan 的树事实当轮核。
- **语言面**：`packages/kairos/skills/**` 与生成的骨架是 English-primary，`docs/kairos/**` 是中文 —— `SKILL.md` 的新句子用英文，与同段其余子句一致。
- **不退役别人的面**：`stderrTail` / `stdoutTail` 是存量崩溃记录的格子，读旧文件的人仍需它们；本相位只做加法。
- **零新增门**：本相位不新增任何规则行。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-11-30 | 初稿 —— grilling 十四裁定落文：一格穷尽闭集 `ended`（六词、`contract-violation` 不进）· 缺席即缺席（旧记录不派生不回填）· 三处空报文收敛为一个读面 · 胶囊按 `ended` 四支且恒不再抛接线不变式 · 崩溃记录覆盖 review 轮并加 `logTail` · 锁随 child 死亡释放且不自动重试 · `refusalBody` 穷尽化（`never` + 带 cause 的抛错）· 不可达臂靠越界构造成对测 · 语料测量以引擎读者为权威、转义内层竖线、派生版本移动逐篇声明 · `Output contract` 进既有段且排在 §1 之后 | [human] · Claude Opus 5 |
| v0.2 | 2026-11-30 | 自评三修 —— **Q16 的裁定补回**：`ended` 与 `verdict` 两格正交，D53 终止轮 promotion 不降级 `ended`；**零字节目志**补上（现场真有一份，「取末条非空行」在无输出时又变空报文）；**同轮多因**写明（`child-exit` 与 `contract-violation` 并存时各归各位）。「终断因」统一为「终止因」。臂 22 → 25 | [human] · Claude Opus 5 |
| v0.3 | 2026-11-30 | docs-fix 一轮 —— 评审九条全采纳：停止词闭集收为五词（`EndedCause`）（`blocked` 出局，结论由 `round-blocked` 的 hard 违规承载）；记录面改成一个可选 `end` 对象（`cause` · `logPath` · `logTail`，缺席只有一条规则）；退场按符号点名（只退 `StepResult.termination`，`Child.causeOf` 与 `DispatchOutcome.termination` 保留）；§2.2 前提修正为「新树没有崩溃写者」并裁定不复活，崩溃的事后事实落在 `end` 上、由 `Ledger#crashedOf` 在读取侧派生；§2.3 整节撤出（锁与不自动重试今日已绿，事后记录不删）；§2.1 的两种缺席分开写死（未接线按名拒绝、旧记录印 `ended: (absent — recorded before the column)`）；§5.1 改为「流宣布哪一支，记录是结局的权威」；补记宪章 `termination` / `null` 由 `end` / 缺席键取代。 | [human] · Claude Opus 5 |
