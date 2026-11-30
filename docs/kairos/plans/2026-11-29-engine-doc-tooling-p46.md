---
title: 'P46 · 记录必须说清它怎么结束：终止面 · 失败可见 · 语料 · 四条材料能力 · 两条写作纪律'
doc-type: plan
version: v0.1
date: 2026-12-01
slug: '2026-11-29-engine-doc-tooling-p46-design'
base: develop
---

## Constraints

- **记录必须说清它怎么结束**（spec §1–§2）：一轮的结局是一个**被记录的事实**，不是能从两处推断出来的值。`end` 一个键承载三种事实（`cause` · `logPath` · `logTail`），缺席即缺席（键不存在 = 这列早于该记录），不派生、不回填。
- **一个事实一个来源**（spec §10-B）：新格先问「谁写 · 谁读 · 在哪一步被折叠掉」。两个面同值时由一处组出、两处调用；值不同时明写不同是设计。
- **一个在场事实一个权威**（spec §2.1）：`RoundRecord.docGrowth` 的**键**是唯一在场判定；任何合取式与它并存都删。
- **材料不是门**（spec §6–§9）：`refs:` · `reach:` · `doc:` · `hot:` 四条全部以材料交付，规则表仍是 31 行。**明确禁止**「在散文里找某个词来确认语义主张」的规则。
- **平面写进存在性**（spec §2.1 · r22 裁定）：一个限制条件若每个读者都要记得加一次，迟早漏一次；`concluded` 只在 judge 读面设置，work 读面不设该格，任何读者都不必知道平面。
- **收窄优于补充**（spec 六次收窄的判据）：相位不宣称它的面支撑不了的事。任何一步发现目标面不存在，**删掉该项**并回填 spec，不是加一句说明。
- **写权边界**：本计划的**结构面**（任务 id 集与每任务 `DependsOn`）由编排者定；implement 轮只改内容面。
- **树的事实当轮核过**（D108）：本计划引用的每个符号、文件、计数已在落笔前逐一核过（见各任务 `Consumes`/`Produces`）；任何一步引用未核事实，回到本行。

### Task 1: 记录上的两格 —— `end` 与 `docGrowth`

#### Objective
`RoundRecord` 新增两个可选键：`end`（一个键三种事实）与 `docGrowth`（记账时算一次的增长对）。二者缺席语义与既有 `carrierDigest` 同族但更严——**键不存在就是不存在**，读侧不派生、不回填。

#### Files
- Modify: `packages/cdd-engine/src/run/ledger/ledger.ts`
- Modify: `packages/cdd-engine/src/run/ledger/__tests__/ledger.test.ts`
- Modify: `packages/cdd-engine/src/run/advance/__tests__/reads.test.ts`

#### Consumes
- `run/ledger/ledger.ts#RoundRecord`（今日七格：`op` · `cycle` · `attempt` · `dispatchBase` · `verdict` · `violations` · `carrierDigest` · `carrierPath?`）
- `run/dispatch/child.ts#TerminationCause`（三词 `over-budget` · `stalled` · `signal`）

#### Produces
- `EndedCause = "completed" | "child-exit" | "spawn-failure" | "over-budget" | "stalled" | "signal"` —— 六词**只回答怎么停下**，`contract-violation` 不进（那一轮跑完了、只是判定失败）
- `RoundEnd = { readonly cause: EndedCause; readonly logPath: string; readonly logTail: readonly string[] }`
- `RoundDocGrowth = { readonly added: number; readonly removed: number }`
- `RoundRecord` 新增 `readonly end?: RoundEnd` 与 `readonly docGrowth?: RoundDocGrowth`（**都是可选键**，不是 `| null`）
- **#561 的欠账（spec §11）**：`LifecycleReads#touchedDoc` 的调用点测试 —— 「doc 线上一轮真的编辑了 `frame.doc` 的 fix，收口时 `next:` 是 `close`」。hotfix 已落地（`16ca36a7`），本条补的是**那个调用点**：账本层测试覆盖不到「守卫取错路径」

#### Steps
- 六词闭集与两个类型落在 `ledger.ts` 的类型区 — checkable: `EndedCause` 的成员恰为六个，`"blocked"` 不在其中
- 两个键是可选的，不是 `| null` — checkable: 一份没有二者的记录类型检查通过（缺席合法）
- 旧记录读法：缺键时读侧不派生 — checkable: 一份无 `end` 的记录读回后 `end === undefined`，且没有任何派生函数把它补成 `completed`

#### Acceptance
- 一条 `over-budget` 轮在 `progress.json` 上可读 `end.cause === "over-budget"`
- 成对：一条无 `end` 键的记录读回后仍是 `undefined`（不被回填、不被推断）
- #561 的调用点测试在（成对）—— doc 线上一轮编辑了 `frame.doc` 的 fix 收口时 `next:` 是 `close`；未编辑的一轮同样 `close` 且 `touchedDoc` 答 `false`

#### DependsOn
none

### Task 2: 派发面交出停止因与日志尾

#### Objective
把「怎么停下」从内存搬到记录上：`#book` 从派发结果取词（四支覆盖 `code: number | null` 的全部取值），并由一条**新读**产出日志尾。

#### Files
- Modify: `packages/cdd-engine/src/run/advance/reads.ts`
- Modify: `packages/cdd-engine/src/run/advance/lifecycle.ts`
- Modify: `packages/cdd-engine/src/run/advance/__tests__/reads.test.ts`

#### Consumes
- `run/advance/lifecycle.ts#StepResult`（`code` · `log` · `termination`）
- `run/dispatch/child.ts#DispatchOutcome`（`code` · `termination`）

#### Produces
- `LifecycleReads#logTailOf(frame)` —— 新读：从 `stepResult.log` 指向的文件取末尾 20 行、上限 4 KB，超长单行保留**头部**且不切开 UTF-8 序列；**原样保留空行**
- `#book` 的四支取词：① `termination !== null` ⇒ 取它 ② `termination === null && code === null` ⇒ `spawn-failure` ③ `termination === null && code !== 0` ⇒ `child-exit` ④ 其余 ⇒ `completed`

#### Steps
- 四支覆盖 `code` 的两种取值与 `termination` 的有无 — checkable: 四个 `(code, termination)` 组合各得一词，无组合落到第五支
- `logTailOf` 的两个上限谁先到谁生效，单行截断保留前缀 — checkable: 一条 5 KB 单行截后是原行的**前缀**（尾部读法因此被排除）
- 空行原样保留 — checkable: 只含换行的日志，`logTail` 非空

#### Acceptance
- 一条 `spawn-failure` 轮的记录可读 `end.cause === "spawn-failure"` 且 `end.logTail` 是数组
- 成对：`code: 0` 且 `termination: null` 的轮读 `completed`

#### DependsOn
Task 1

### Task 3: 三处空报文收敛成一个读面

#### Objective
`round-blocked` · `child-exit` · 终止因三条路径今天各写 `message: ""`；一处 `#endNoteOf` 供三者共用，并给「空得尾」的**两个来历**各自的句子。

#### Files
- Modify: `packages/cdd-engine/src/run/advance/lifecycle.ts`
- Modify: `packages/cdd-engine/src/run/advance/__tests__/advance.test.ts`

#### Consumes
- Task 1 的 `RoundEnd` · Task 2 的 `logTailOf`

#### Produces
- `#endNoteOf(ended, log)` —— 报文取 `end.logTail` 的最后一条非空白行，截断 200 **字符**（与 4 KB 的**字节**上限并写，单位差别明说）
- 两条空尾句子：日志写了但没有非空白行 ⇒ 「这一轮没有留下任何输出」；日志**读不出** ⇒ 报文说的是读不出这件事本身

#### Steps
- 三条路径都调同一读面 — checkable: `round-blocked` / `child-exit` / 终止因三处的报文非空且同源
- 两种空尾各有一句 — checkable: 零字节日志与只含换行的日志各得对应句子，都不是空串
- `contract-violation` 的报文面不变 — checkable: 该 cause 的报文仍由它自己的读面给出

#### Acceptance
- 三处记录报文都非空（改前 `child-exit` 为空串）
- 成对：`contract-violation` 的报文逐字节不变

#### DependsOn
Task 1, Task 2

### Task 4: 胶囊按 `ended` 分派，`failed` 是一个谓词

#### Objective
`#reportCapsule` 由「词表长度比较」改为按 `ended` 分派；`failed` 由三个事实的**并**定义；`CAPSULE_READS_ABSENT` 收窄到 judge 平面。

#### Files
- Modify: `packages/cdd-engine/src/surface/index.ts`
- Modify: `packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts`

#### Consumes
- Task 1 的 `end` · Task 6 的 `UNREAD` 状态词（下一步先落 `UNREAD` 的机制或本任务先按已有的三词写）
- `run/ledger/ledger.ts#Ledger#carrierPathOf`

#### Produces
- `failed = (end.cause !== "completed") || (status === "BLOCKED") || (status === "UNREAD")` —— 两支各管一类合法输入
- 退出码按 `failed`；摘要行的主子也是 `failed`（`#reportCapsule` 先短路），`op` 只在成功族内决定有没有摘要格
- `handoff:` 行的值 = `carrierPathOf` 的答案，**只有它答不出坐标时**才是显式缺席
- `CAPSULE_READS_ABSENT` 只在 **judge 平面**、`end.cause === "completed"` 且载体缺失时触发

#### Steps
- 四支行集各钉一次 — checkable: `completed` 印载体坐标与跳；`child-exit` / `spawn-failure` / 砍断印死因 + `logPath`、不印 `next:`
- `#failureStatus` 零调用点 — checkable: 全仓 `grep` 该符号为空
- work 平面无载体**不红** — checkable: 一条 `completed` 的 implement 轮无载体时胶囊印显式缺席、exit 0

#### Acceptance
- 一条 `child-exit` 轮的胶囊第一行不是 `APPROVED`，且后接 `reason:` 与 exit 1
- 成对：`end.cause === "completed"` 且载体缺失的 judge 轮 ⇒ 抛接线不变式

#### DependsOn
Task 1, Task 2, Task 3

### Task 5: `refusalBody` 穷尽化，`undefined` 绝迹

#### Objective
`refusalBody` 今天返回 `` `${verdict.gate}` ``，一个没有 `gate` 的 verdict 渲染成字面量 `undefined`。改为穷尽匹配 + 不可达分支抛带 cause 的错误。

#### Files
- Modify: `packages/cdd-engine/src/surface/render/route.ts`
- Modify: `packages/cdd-engine/src/surface/render/__tests__/render.test.ts`

#### Consumes
- `surface/render/route.ts#RefusalVerdict`（今日的封闭联合）

#### Produces
- 穷尽 `switch` + `never` 检查 + 一个**不可能到达**的分支：抛一条带 cause 的错误
- **不加** `unclassified` 变体（那会把「漏了一个 case」变成合法的最终形态）

#### Steps
- 穷尽检查在编译期成立 — checkable: 从联合里删一个成员，`tsc` 报错
- 不可达分支靠越界构造测 — checkable: 一个 `as RefusalVerdict` 的伪造 verdict 走进该支，抛出的错**带 cause**，输出里没有 `undefined`

#### Acceptance
- 任何 refusal verdict 都不渲染出字面量 `undefined`
- 成对：四类合法拒绝面的输出逐字节不变

#### DependsOn
none

### Task 6: judge 平面的结论槽 —— 一格，写进存在性

#### Objective
「载体算不算声明了结论」今天两个面各猜一次：写入面按 `PLANE_REQUIRED` 判必填槽，读取面只对 work 看 `status`。收口成一张表 + 一格，平面由**存在性**承载。

#### Files
- Modify: `packages/cdd-engine/src/run/dispatch/handoff.ts`
- Modify: `packages/cdd-engine/src/run/advance/line-phase.ts`
- Modify: `packages/cdd-engine/src/docs/judging/completion.ts`
- Modify: `packages/cdd-engine/src/run/advance/lifecycle.ts`
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts`

#### Consumes
- `run/dispatch/handoff.ts#PLANE_REQUIRED` · `#findingsOf` · `#checkFindings`
- `docs/judging/completion.ts#CompletionFacts` · `#FindingsCriterion`

#### Produces
- `PLANE_CONCLUSION`：`work → "status"` · `judge → "findings"` —— 全仓**唯一**写下「哪一槽承载结论」的地方
- `CarriedFacts.concluded?: boolean` —— **只在 judge 读面设置**；work 读面不设该格
- `CompletionFacts.concluded: boolean` —— 在 `carrierWritten` 同一处计算（`docs/` 仍不 import `run/`）
- `Lifecycle#conclusionOf` 只在 judge 平面问 `concluded`；`FindingsCriterion` 读 `findings` 前先要 `concluded`
- `Handoff.findingsOf` 加拷**既有的** `section` / `line` 两格（不新增格）

#### Steps
- 一格只在 judge 面存在 — checkable: work 读面产出的 `CarriedFacts` 上 `concluded` 缺席
- 两个面对同一载体答同一件事 — checkable: `{}` 载体 ⇒ `concluded` 假（`UNREAD`）；`{"findings": []}` ⇒ 真（`APPROVED`）
- 行级坏行仍走「丢弃而非伪造」 — checkable: `severity` 不在阶梯里的行被 `findingsOf` 丢弃，不把整份载体降成 `UNREAD`

#### Acceptance
- `{}` 载体在四个面同向：stdout `status: UNREAD` 无 `next:` · 记录记 hard 违规且 `targetAction` 假 · 板面不判通过 · `#roundRoute` 答不出闭合
- 成对：`{"findings":[]}` 四面向「通过」

#### DependsOn
Task 1

### Task 7: `UNREAD` 状态词与 `reason:` 行的语法

#### Objective
新增 `UNREAD` 成员，并把 `reason:` 行定成**契约**：cell 顺序固定、路径格带固定前缀、自由文本先消毒。

#### Files
- Modify: `packages/cdd-engine/src/surface/words/words.ts`
- Modify: `packages/cdd-engine/src/surface/render/route.ts`
- Modify: `packages/cdd-engine/src/surface/render/capsule.ts`
- Modify: `packages/cdd-engine/src/surface/index.ts`

#### Consumes
- Task 6 的 `concluded`
- `surface/render/route.ts#RouteRenderer#reasonValue` · `#capsuleRows` · `#boardRows`

#### Produces
- `DispatchFace.status` 联合新增 `UNREAD`；`WORDS.capsule.failureStatuses` 不变（失败族由谓词判，不由词表判）
- `#reasonValue(hop, logPath?)`：cell 顺序 = `[跳 reason | 停止因] · [§1.3 报文（仅失败族）] · log: <end.logPath>`；分隔符恒 ` · `；路径格带固定前缀 `log: `；报文格先消毒（换行/控制字符 → 空格、` · ` → ` / `）
- 板面**不供**坐标（树级 `NextHop` 不带坐标格）；两面的行集在失败族上不同是已声明的事实

#### Steps
- 行集按支钉 — checkable: 成功支印 `status` + `next:` + `reason:`；拒绝支印 `status: BLOCKED` + `reason:`、无 `next:`
- 坐标只有一个落点 — checkable: 全仓 `end.logPath` 只在胶囊的 `reason:` 行出现
- 消毒可判 — checkable: 报文含 ` · ` 时行内不出现第二个分隔符

#### Acceptance
- `hot:` 之外的每一格都按 `(path, section)` 聚合、`N ≥ 3` 才印 `hot:` 行
- 成对：合法 verdict 的四类拒绝面输出逐字节不变

#### DependsOn
Task 4, Task 6

### Task 8: 语料的 `change-history-row-shape` 归零

#### Objective
把语料里 ragged 的历史行按**转义内层竖线**修形（读数一字不改），测量由 `doc-contract` 逐篇给出。范围只到 `change-history-row-shape` —— 另三条（`presence` · `cross-doc-chain` · `change-history-version-unique`）**点名在范围外**。

#### Files
- Modify: `docs/kairos/**`（被点名的计划与规格的 `## Change history` 行）
- Create: `.kairos/cdd/2026-11-29-engine-doc-tooling-p46-design/scratch/row-shape-report.md`（测量产物，不提交）

#### Consumes
- `docs/index.ts#Documents#judge`（每篇带自己的 `docKey`）

#### Produces
- 转义后的行（内层 `|` → `\|`）
- 逐篇一行的测量：路径 · 引擎 findings 数 · 派生版本 before → after · 是否移动

#### Steps
- 测量逐篇走一遍 — checkable: 每篇用**它自己的** `docKey` 调一次 `Documents#judge`
- 读数一字不改 — checkable: 每篇的版本 / 日期 / 摘要 / 作者四列逐字比对通过
- 位移逐篇声明 — checkable: 「最新行 ragged」的文档在表里给出 before → after

#### Acceptance
- `change-history-row-shape` 的 findings 归零
- 成对：另三条规则的 findings 数**不变**（本相位不宣称修它们）

#### DependsOn
none

### Task 9: 消费面的两处编辑 —— 派发契约与两条问句

#### Objective
「引擎在一轮结束时打印什么」写进 `**Invocation discipline**` 段内的一个子句：规则一句 + 界线几句，**逐支字节不入 skill**。

#### Files
- Modify: `packages/kairos/skills/cdd-dev/SKILL.md`
- Modify: `packages/cdd-engine/src/docs/identity/skill-anatomy.ts`
- Modify: `packages/kairos/tests/self-review-obligations.test.ts`

#### Consumes
- Task 4 与 Task 7 落定的行集与语法

#### Produces
- `**Output contract**` 子句：一轮的结束由 `next:` 与 `CDD_BLOCKED` 宣布，引擎不打印第三行；「怎么结束的」是记录的事实
- **行与 token 的区分**：胶囊的 `next:` 是 stdout 冲左的一行；拒绝面的 `next:` 是 stderr 单行里的后缀
- `SELF_REVIEW_OBLIGATIONS` 6 → 8 两行：`domain-before-rule`（派生规则先答四问：空值 · 未变 · 一对多 · 旧记录缺格）与 `field-provenance`（核到「谁写 · 谁读 · 在哪一步折叠」），`QUESTION_TITLES` 同步加两条；**规则表仍 31 行**
- 既有两句的**更正**：`**Round logs**` 子句保留 `CDD_BLOCKED`（无冒号）与 `stderr` 两个 token（`self-review-obligations.test.ts` 的 pin），追加「已派发轮的结局由胶囊的 `reason:` + `end.logPath` 交付」

#### Steps
- 不新增 heading — checkable: `skill-anatomy.test.ts` 绿，heading 集合不变
- 两个 token 仍在 — checkable: `clauseOf("cdd-dev", ".kairos/cdd/<slug>/logs/")` 仍含 `CDD_BLOCKED` 与 `stderr`
- 注册表 6 → 8、问句集合未漂 — checkable: 从注册表删一行而测试不改 ⇒ 红

#### Acceptance
- `skill-anatomy` 与 `self-review-obligations` 两套 pin 都绿
- 注册表 8 行且 `QUESTION_TITLES` 一一对应；两个 writer skill 内容面零改动
- 成对：删掉任一个 token，或从注册表删一行，对应 pin 变红

#### DependsOn
Task 4, Task 7

### Task 11: 四条材料能力

#### Objective
`refs:` · `reach:` · `doc:` · `hot:` 四条以**材料**交付：一条新读产出改动区间，四个面各自印出。

#### Files
- Modify: `packages/cdd-engine/src/run/advance/reads.ts`
- Modify: `packages/cdd-engine/src/run/advance/lifecycle.ts`
- Modify: `packages/cdd-engine/src/surface/index.ts`
- Modify: `packages/cdd-engine/src/run/advance/__tests__/reads.test.ts`

#### Consumes
- `docs/judging/closure.ts#DocumentWorld#exists(rel)` · `#read(rel)`
- `docs/grammar/markdown-document.ts#MarkdownDocument`（inlineCode 跨度）
- `run/ledger/ledger.ts#RoundRecord.dispatchBase`

#### Produces
- `LifecycleReads#docGrowthOf(base, doc)` —— 三态：`{ kind: "range", added, removed, changedLines }` · `{ kind: "unreadable" }` · `{ kind: "absent" }`；基线是**显式入参**
- `refs:` 表（brief 与 `--dry-run`）：路径形状的 token 交 `world.exists`，`#` 段按**原样子串**判在场（无声明形态清单）
- `reach:` 段（**只给 wave 面的 brief**）：`docGrowthOf(上一轮的 base, 计划)` 的 `changedLines` 的 token → 计划里其余含它的行
- `doc:` 格（胶囊，`docGrowthOf(本轮 base, 目标文档)`）、`hot:` 行（评审轮 brief，`(目标文档, section)` 聚合，`N ≥ 3` 才印）

#### Steps
- 四次调用、两个基线 — checkable: `reach:` 传上一轮的 base、`doc:` 传本轮的 base，两处各一次
- 三态各一式 — checkable: 无 base ⇒ `absent`（不印）；区间读不出 ⇒ `unreadable`（印「读不出」）；否则 `range`
- 零新增门 — checkable: 规则表仍 31 行

#### Acceptance
- `refs:` 表把一份引用了不存在符号的规格列为 unresolved 并给行号
- `reach:` 只在 wave 面出现，doc / branch 面的 brief 无此段；成对：`doc:` 只在已派发且有目标文档的轮出现

#### DependsOn
Task 1, Task 2

### Task 12: changesets 与全量验证

#### Objective
两包的变更集与最终验证。

#### Files
- Create: `.changeset/p46-round-end.md`
- Create: `.changeset/p46-claim-granularity.md`（若需第二条）

#### Consumes
- 前 11 个任务的全部产出

#### Produces
- `cdd-engine` **minor**（记录新增两个可选键 · 报文变化 · 状态词新增成员 · 四条材料能力）
- `kairos` **minor**（`cdd-dev` 的 `**Output contract**` 子句 · 两条问句注册）

#### Steps
- 变更集描述消费者可见面 — checkable: 每条 changeset 点名「新文档不再带 / 新记录新增 / 报文如何变」
- 全量验证 — checkable: `pnpm run validate` exit 0，且 `emit:check` 报告 fresh

#### Acceptance
- `pnpm run validate` 绿 · 引擎测试数与臂数一致（每条新臂至少一条测试）
- 成对：把任一 changeset 删掉，`changeset-levels` 的检查变红

#### DependsOn
Task 1, Task 2, Task 3, Task 4, Task 5, Task 6, Task 7, Task 8, Task 9, Task 11

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-01 | 初稿 —— 11 个任务 / 7 波：记录两格（`end` · `docGrowth`）· 派发面交出停止因与日志尾 · 三处空报文收敛 · 胶囊按 `ended` 分派与 `failed` 谓词 · `refusalBody` 穷尽化 · judge 平面结论槽（`PLANE_CONCLUSION` + 一格写进存在性）· `UNREAD` 与 `reason:` 语法 · 语料 row-shape 转义（另三条点名范围外）· 派发契约文档 · 两条写作纪律注册 · 四条材料能力（`refs:` · `reach:` · `doc:` · `hot:`）· changesets 与全量验证。落笔前核过 14 个既有符号与 5 个新建符号（其中 `BoardRenderer` 是我 probe 里的笔误，规格用的是 `BoardView`）。 | [human] · Claude Opus 5 |
