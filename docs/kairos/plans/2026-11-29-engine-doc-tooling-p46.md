---
title: 'P46 · 记录必须说清它怎么结束：终止面 · 失败可见 · 语料 · 四条材料能力 · 两条写作纪律'
doc-type: plan
version: v0.14
date: 2026-12-01
slug: '2026-11-29-engine-doc-tooling-p46-design'
base: develop
---

## Constraints

- **记录必须说清它怎么结束**（spec §1–§2）：一轮的结局是一个**被记录的事实**，不是能从两处推断出来的值。`end` 一个键承载三种事实（`cause` · `logPath` · `logTail`），缺席即缺席（键不存在 = 这列早于该记录），不派生、不回填。
- **一个事实一个来源**（spec §10-B）：新格先问「谁写 · 谁读 · 在哪一步被折叠掉」。两个面同值时由一处组出、两处调用；值不同时明写不同是设计。
- **一个在场事实一个权威**（spec §2.1）：`RoundRecord.docGrowth` 的**键**是唯一在场判定；任何合取式与它并存都删。
- **材料不是门**（spec §6–§9）：`refs:` · `reach:` · `doc:` · `hot:` 四条全部以材料交付，规则表不新增一行。**明确禁止**「在散文里找某个词来确认语义主张」的规则。
- **平面写进存在性**（spec §2.1 · r22 裁定）：一个限制条件若每个读者都要记得加一次，迟早漏一次；`concluded` 只在 judge 读面设置，work 读面不设该格，任何读者都不必知道平面。
- **收窄优于补充**（spec 六次收窄的判据）：相位不宣称它的面支撑不了的事。任何一步发现目标面不存在，**删掉该项**并回填 spec，不是加一句说明。
- **写权边界**：本计划的**结构面**（任务 id 集与每任务 `DependsOn`）由编排者定；implement 轮只改内容面。
- **树的事实当轮核过**（D108）：本计划引用的每个符号、文件、计数已在落笔前逐一核过（见各任务 `Consumes`/`Produces`）；任何一步引用未核事实，回到本行。
- **随行治理变更（phase-external）**：`AGENTS.md` 的 `**The fourth copy is where you refactor.**` 一条随本分支入仓，但**不属于本相位的任何任务** —— 它由用户在本次会话中直接要求，不占任何任务的验收，也不在任何任务的 `**Files:**` 里，因此读它的人不该把它当成本相位评审过的仓库政策。它的身份由两处记录说出（两处都归编排者，不在本文件的写权内）：宪章 P46 的收口行记成「随行治理变更（phase-external · 用户当轮要求 · 未占本相位任何任务验收）」，PR 正文另列一节说明它与本相位无关、只是同批入仓。

### Task 1: 记录上的两格 —— `end` 与 `docGrowth`

#### Objective
`RoundRecord` 新增两个可选键：`end`（一个键三种事实）与 `docGrowth`（记账时算一次的增长对）。二者缺席语义与既有 `carrierDigest` 同族但更严——**键不存在就是不存在**，读侧不派生、不回填。

#### Files
- Modify: `packages/cdd-engine/src/run/ledger/ledger.ts`
- Modify: `packages/cdd-engine/src/run/ledger/__tests__/ledger.test.ts`
- Modify: `packages/cdd-engine/src/run/advance/__tests__/reads.test.ts`
- Modify: `packages/cdd-engine/src/run/advance/__tests__/advance.test.ts`

#### Consumes
- `run/ledger/ledger.ts#RoundRecord` · `run/ledger/ledger.ts#RoundRecordInit` · `run/ledger/ledger.ts#Ledger#recordRound`（记录今日的格：`op` · `cycle` · `attempt` · `dispatchBase` · `verdict` · `violations` · `carrierDigest` · `carrierPath?`；`RoundRecordInit` 是 `recordRound` 的入参，`RoundRecord` 是它的返回类型，所以新格两处都要透传）
- `run/dispatch/child.ts#TerminationCause`（三词 `over-budget` · `stalled` · `signal`）

#### Produces
- `EndedCause = "completed" | "child-exit" | "spawn-failure" | "over-budget" | "stalled" | "signal"` —— 六词**只回答怎么停下**，`contract-violation` 不进（那一轮跑完了、只是判定失败）
- `RoundLogTail = { readonly kind: "tail"; readonly lines: readonly string[] } | { readonly kind: "unreadable" }` —— 那次读的**两态答案**：日志读得出来（哪怕一行非空白行都没有）与日志读不出是两件事实，一条字符串数组接不住两件，Task 3 的两条空尾句因此各有落点
- `RoundEnd = { readonly cause: EndedCause; readonly logPath: string; readonly logTail: RoundLogTail }`
- `RoundDocGrowth = { readonly added: number; readonly removed: number }`
- `RoundRecord` 新增 `readonly end?: RoundEnd` 与 `readonly docGrowth?: RoundDocGrowth`（**都是可选键**，不是 `| null`）；同一对键同时上 `RoundRecordInit`，`Ledger#recordRound` 的字面量逐格透传 —— 只改 `RoundRecord` 时这一格写不进去（编译先拦下）
- **两个新格的写点唯一**：`run/advance/lifecycle.ts#Lifecycle#book` 经 `Ledger#recordRound` 记那一次。`end` 由派发结果组出（Task 2），`docGrowth` 由 `docGrowthOf` 的 `range` 答案写入（Task 10）；本任务把这两个格定义成可写的形状，写入点各自落在拥有那一处的任务里
- **#561 的欠账（spec §11）**：`LifecycleReads#touchedDoc` 的**读级**测试落在 `run/advance/__tests__/reads.test.ts`（该文件今日零 `touchedDoc` 命中，这条欠账正好补在这里），三条成对、都走生产实现 `run/advance/reads.ts#AdvanceReads#touchedDoc`：① 帧 `doc` 是那篇路径、`planPath` 为 `null`，一份 git stub 让 `pathsSince` 答那条路径 ⇒ `true`；② 帧 `doc` 为 `null`、`planPath` 是那条路径，`pathsSince` 仍答那条路径 ⇒ `true`（回落支）；③ `pathsSince` 答别的一条路径 ⇒ `false`。stub 由 `env/vcs/git.ts#GitClient` 派生、只覆写 `pathsSince`，不是断言塞进那一格的对象字面量。`run/advance/__tests__/advance.test.ts` 的夹具把 `touchedDoc` 注入成 `async (_frame, base) => touchedDoc.value`，它证明的是**给定布尔值时的路由**（`next:` 那一行），永远触不到这道守卫 —— 把 hotfix 的 `frame.doc ?? frame.planPath` 改回 `frame.planPath`，① 必红（② 是回落支，改回后仍答 `true`），路由臂仍绿
- **三处验收侧待回填，要写进去的字节备在这里**：spec `### Acceptance criteria` 的「`#561` 的调用点测试在（成对）」一条、宪章 P46 相位行的验收格 ⑮、同一行设计格 ⑮ 的末句，三处仍把这一轮的闭合写成 `next:` 那一行的值 —— 本树既没有 `close` 这个路由类（`run/advance/next.ts#Route` 的成员里没有它）、也没有这个路由词（`surface/words/words.ts#RouteWordKind` 的分类里没有它），闭合的那一轮印的是 `routeWord("done")`，闭合的那一轮印的是 `done`。照旧字节回填会先把 `run/advance/__tests__/advance.test.ts` 的 `doc-drift` 臂判红。三处同批回填，字节各自可照抄：① **spec 验收一条** ——「一条 doc 线上，一轮真的编辑了 `frame.doc` 的 fix 收口时 `run/advance/next.ts#NextRoutes#nextOf` 的 `route` 格落在闭合类 —— 那一格是这条 doc 线自己的 `run/advance/next.ts#PIPELINE_NEXT` 行交出的跳，判据因此取 `run/advance/next.ts#NextRoutes#onExitSide`（`NextRoutes#routeClosed` 对跳答假），`hop` 为 `null`、`reason` 格是 `closed-line`；同一夹具把 `touchedDoc` 答假时 `route` 格回到 `{ kind: "review" }`、`reason` 格是 `doc-drift` —— 未编辑的那一轮就是那次 reopen，它正是 `#561` 修掉的那个形状，也是这条成对臂存在的原因；印出的行字节不在断言之内（D108）」；② **宪章验收格 ⑮** ——「⑮ #561 的调用点测试在（成对：编辑了 `frame.doc` 的 fix 收口时 `route` 落在闭合类、`reason` 是 `closed-line`；未编辑的那一轮 `touchedDoc` 答假，`route` 回到 `{ kind: "review" }`、`reason` 是 `doc-drift`）」；③ **宪章设计格 ⑮ 的末句** ——「欠的调用点测试已随本相位落地：编辑了 `frame.doc` 的 fix 收口时 `run/advance/next.ts#NextRoutes#nextOf` 的 `route` 格落在闭合类、`reason` 格是 `closed-line`；未编辑的那一轮 `touchedDoc` 答假、`route` 回到 `{ kind: "review" }` 且 `reason` 是 `doc-drift` —— 断言的是路由与那个 `reason` 词，不是 `next:` 那一行的字节」。三处都不在本文件的写权内，回填同批归编排者（v0.8 登记过 §11 那一句、v0.10 把它写成路由断言，本行补齐宪章的两格并把三处都写成可照抄的字节；同批登记的 §3.1 那一句已由 spec v2.30 回填）。

#### Steps
- 六词闭集与两个类型落在 `ledger.ts` 的类型区 — checkable: `EndedCause` 的成员恰为六个，`"blocked"` 不在其中
- 两个键是可选的，不是 `| null` — checkable: 一份没有二者的记录类型检查通过（缺席合法）
- 旧记录读法：缺键时读侧不派生 — checkable: 一份无 `end` 的记录读回后 `end === undefined`，且没有任何派生函数把它补成 `completed`
- 尾的两态落在类型区 — checkable: `{ kind: "tail", lines: [...] }` 与 `{ kind: "unreadable" }` 两种答案各是一份合法的 `RoundLogTail`，而把它写成 `readonly string[]` 的构造不再通过类型检查
- 两个新格经 `RoundRecordInit` 与 `recordRound` 的字面量透传 — checkable: 一份带 `end` 与 `docGrowth` 的 `RoundRecordInit` 记出来的记录上两格都在，缺其中一格时记录上就没有它
- #561 的两半各落在声明的那两个文件里 — checkable: 读级三条成对用例写在 `run/advance/__tests__/reads.test.ts`、都经生产实现 `AdvanceReads#touchedDoc`（git stub 只覆写 `pathsSince`）；路由断言写在 `run/advance/__tests__/advance.test.ts` 的注入夹具上，那一处不声称测到了这道守卫 —— 一条关闭的 doc 线，其 ready batch 在任务面之外为空，`run/advance/next.ts#NextRoutes#nextOf` 的 `route` 格因此落在闭合类 —— 那是这条 doc 线自己的 `run/advance/next.ts#PIPELINE_NEXT` 行交出的跳，所以谓词取 `run/advance/next.ts#NextRoutes#onExitSide`（闭合的 doc 线交出跳，`NextRoutes#routeClosed` 对跳答假），`hop` 为 `null`，`reason` 格是那条 `closed-line` 的 token；**成对**的那一臂是同一夹具把 `touchedDoc` 答假时 `route` 格回到 `{ kind: "review" }`、`reason` 格是 `doc-drift`（把 hotfix 的 `frame.doc ?? frame.planPath` 改回 `frame.planPath` 时它变 `review`）
- 路由断言写成路由、不写成印出的字 — checkable: 这一处断言的是 `nextOf` 的 `route` / `reason` 格，不是任何行字节；印出的 `next:` 与 `reason:` 字节由实现轮当轮读出后写进夹具（D108），本计划不预先声明它们，因此断言里没有一处把某个词当成 `next:` 的行值

#### Acceptance
- 一条 `over-budget` 轮在 `progress.json` 上可读 `end.cause === "over-budget"`
- 成对：一条无 `end` 键的记录读回后仍是 `undefined`（不被回填、不被推断）
- #561 的读级臂在（成对）—— `doc` 为该篇、`planPath` 为 `null` 的帧在 `pathsSince` 答出该篇时 `touchedDoc` 答 `true`；把 `frame.doc ?? frame.planPath` 改回 `frame.planPath` 时这一条必红（`planPath` 的回落支仍答 `true`）；`pathsSince` 答别的路径那一条答 `false`。路由半边由 `run/advance/__tests__/advance.test.ts` 的注入夹具钉：`touchedDoc` 答真的那一轮，`run/advance/next.ts#NextRoutes#nextOf` 的 `route` 格落在闭合类（`run/advance/next.ts#NextRoutes#onExitSide` 答真）、`hop` 为 `null` 且 `reason` 格是 `closed-line`；成对的反向臂是同一夹具把它答假时 `route` 格是 `{ kind: "review" }` 且 `reason` 格是 `doc-drift` —— 两臂断言的都是路由，行字节由实现轮当轮读出（D108），本相位不为它们改词表

#### DependsOn
none

### Task 2: 派发面交出停止因与日志尾

#### Objective
把「怎么停下」从内存搬到记录上：`#book` 从派发结果取词（四支覆盖 `code: number | null` 的全部取值），并由一条**新读**产出日志尾。

#### Files
- Modify: `packages/cdd-engine/src/run/advance/reads.ts`
- Modify: `packages/cdd-engine/src/run/advance/lifecycle.ts`
- Modify: `packages/cdd-engine/src/run/ledger/ledger.ts`
- Modify: `packages/cdd-engine/src/run/advance/__tests__/reads.test.ts`
- Modify: `packages/cdd-engine/src/run/ledger/__tests__/ledger.test.ts`
- Modify: `packages/cdd-engine/src/run/advance/__tests__/advance.test.ts`
- Modify: `packages/cdd-engine/src/surface/render/__tests__/render.test.ts`

#### Consumes
- `run/advance/lifecycle.ts#StepResult`（`code` · `log` · `termination`）
- `run/dispatch/child.ts#DispatchOutcome`（`code` · `termination`）

#### Produces
- `LifecycleReads#logTailOf(log: string): RoundLogTail` —— 新读：从那个坐标指向的文件取末尾 20 行、上限 4 KB，超长单行保留**头部**且不切开 UTF-8 序列；**原样保留空行**；读不出时答 `{ kind: "unreadable" }`，不答一个空数组
- `#book` 的四支取词：① `termination !== null` ⇒ 取它 ② `termination === null && code === null` ⇒ `spawn-failure` ③ `termination === null && code !== 0` ⇒ `child-exit` ④ 其余 ⇒ `completed`
- `run/ledger/ledger.ts#StopWord` —— **记录面 crash 词的闭集，一处定义**：`Exclude<EndedCause, "completed"> | "round-blocked" | "contract-violation"`。左半是停止事实（`child-exit` · `spawn-failure` 与三个终止因），右半是记录面的两个拒绝词 —— `round-blocked` 是 child 跑完、载体宣告拒绝那一轮的首格词，`contract-violation` 是判轮载体交不出结论、回落到第一条 HARD 违规得到的词。`completed` 不在其中：一个「完成了」的轮没有停止词，它的首格由记录面的拒绝词接住，而这两词都不是停止因 —— 这正是这一集要治的那一步。`run/ledger/ledger.ts#CrashedRound.cause` 与 `run/ledger/ledger.ts#Ledger#crashedOf` 的返回类型随之收窄到它，于是这一格的答案可以直接读，读的人不必写断言。**取值是一张覆盖全部输入的全映射，不是一次 cast**：`round-blocked` · `contract-violation` · `child-exit` · `spawn-failure` 与三个终止因各直传，**其余一律落到 `contract-violation`**（记面之外的 cause 只可能来自违规面），访问器因此既不写 `as`、也印不出闭集之外的词
- **收窄会把类型检查得到的字面量一并红掉，同一批改掉它**：`packages/cdd-engine/src/surface/render/__tests__/render.test.ts` 现造一个 `cause: "no commits"` 的 `run/ledger/ledger.ts#CrashedRound` 字面量（`packages/cdd-engine/tsconfig.json` 的 `include` 含 `src`，测试就在这个类型检查项目里），`cause` 一收窄它就报赋值不进去。同一批把这个字面量的 `cause` 改成声明的成员 `child-exit`，它 pin 的那条板面行随之是 `crashed: implement 2·a1 child-exit` —— 收窄之后 `cause` 是记录面的闭集，一个自造的 cause 不再是合法输入
- `run/ledger/ledger.ts#Ledger#carrierPathOf` 的**三态收紧**（这一格语义的唯一定义处）：它今天只在 `readJson` 答 `ok` 时给坐标，`malformed` 与「这一轮没写载体」由同一个 `""` 接住，两个事实因此不可分。收紧后 `""` 只留给「坐标解析不到」（`carrierPath` 缺席、final 与 draft 两名都 `missing`）；文件在盘上却解析不出 JSON 时**答它自己的坐标**。这条语义属于访问器、不属于某一个读者：凡读这一格的面（胶囊的 `handoff:` 格、板面的产物清单与孤儿面、路由的请求载体坐标）都跟着它走，没有第二个实现处
- **停止词到达两个读面**（一个事实一个名字）：① `run/advance/lifecycle.ts#Lifecycle#dispatchViolationsOf` 推的那条 hard 违规，`cause` 取上面选出的停止词（`code === null` 的那一支因此记 `spawn-failure`，不再硬编码 `child-exit`），同一轮两条 hard 违规取到同一个词时只记一条；② `run/ledger/ledger.ts#Ledger#crashedOf` 先读 `record.end?.cause` —— 非 `completed` 时它就是答案，只有 `completed` 时才回落到第一条 HARD 违规（顺序不可交换，板面的 `crashed:` 行与胶囊的 `reason:` 首格由同一条规则取词）；回落得到的那条 `cause` 与直读的 `end.cause` 过同一张全映射，`run/ledger/ledger.ts#StopWord` 的类型收窄只落在这一处。**回落规则只有这一份实现**：`run/advance/lifecycle.ts#LifecycleLedger`（面所经的那一层 seam）上那一格只委托它，不重写判据（Task 4）

#### Steps
- 四支覆盖 `code` 的两种取值与 `termination` 的有无 — checkable: 四个 `(code, termination)` 组合各得一词，无组合落到第五支
- `logTailOf` 的两个上限谁先到谁生效，单行截断保留前缀 — checkable: 一条 5 KB 单行截后是原行的**前缀**（尾部读法因此被排除）
- 空行原样保留 — checkable: 只含换行的日志，`logTail` 是 `kind: "tail"` 且行数不为零
- 硬行的 `cause` 与板面的 `crashed:` 行同词 — checkable: 一条 seam 答 `code: null`、无终止因的轮，那一条 hard 违规的 `cause` 与 `crashedOf` 的答案都是 `spawn-failure`
- 取词只看派发结果与退出码 — checkable: 同一条被砍断、草稿通过 schema 校验且 `findings` 非空的 review 轮，`end.cause` 是那个砍断因而不是 `completed`；把那份草稿换成无效的一份再取一次，`end.cause` 不动（派生结论不进停止词）
- 闭集装得下记录面的两个拒绝词 — checkable: 一条 `end.cause: "completed"` 且只记了一条 `contract-violation` 违规的判轮，`crashedOf` 答 `contract-violation` 而那一格的声明类型是 `StopWord`；反向把 `completed` 写进那一格时 `tsc` 报错（它不在成员里）
- 取词有方向 — checkable: 一条 `end.cause: "completed"` 且记了 `round-blocked` 违规的轮，`crashedOf` 答 `round-blocked`；一条 `end.cause: "over-budget"` 且同样记了那条违规的轮答 `over-budget`
- 闭集的取值是全映射 — checkable: 一条 `cause` 为 `stalled` 的 HARD 违规经 `crashedOf` 答 `stalled`，一条 `cause` 是任意其它串的 HARD 违规答 `contract-violation`；`RoundViolation.cause` 仍是 `string`，而这一格的声明类型是 `StopWord`，赋值点没有 `as StopWord`
- 三态在访问器上收口 — checkable: 一份在盘上、JSON 解析不出的载体，`carrierPathOf` 答它的坐标而不是 `""`；同一轮把那个文件删掉后答 `""`；两个答案都由同一次读的 `kind` 决定，读者侧没有第二个判据
- 同批更新类型检查得到的字面量 — checkable: `pnpm exec tsc --noEmit -p packages/cdd-engine` 绿，`packages/cdd-engine/src/run/advance/__tests__/advance.test.ts` 里那个 `LifecycleReads` 字面量带上新的读（不靠 `as` 断言绕过）；`packages/cdd-engine/src/surface/render/__tests__/render.test.ts` 里那个 `CrashedRound` 字面量的 `cause` 改成声明的成员 `child-exit`，该文件绿且那条板面行仍是 `crashed: implement 2·a1 child-exit`
- `run/ledger/ledger.ts#CrashedRound` 与 `Ledger#crashedOf` 的 docstring 同批改 — checkable: 那句「the cause is the FIRST hard violation」改成先读 `record.end?.cause`、只在 `completed` 时回落到第一条 HARD，并写明取到的词来自那张全映射；改后那句与实现逐句同义

#### Acceptance
- 一条 `spawn-failure` 轮的记录可读 `end.cause === "spawn-failure"` 且 `end.logTail` 的 `kind` 是 `"tail"`（读不出那一支是 `"unreadable"`）
- 成对：`code: 0` 且 `termination: null` 的轮读 `completed`
- 载体三态在访问器上成立（成对）—— 一份在盘上、解析不出的载体答它自己的坐标；同一轮把那个文件删掉后答 `""`，两种答案不共用同一个读法
- promotion 不降级（成对）—— 一条被砍断、草稿有效且 `findings` 非空的 review 轮，记录上 `end.cause` 仍是那个砍断因，同一轮的结论词仍在（它由草稿有效、`findings` 非空与终止因三者推出，`run/ledger/ledger.ts#RoundVerdict` 没有记它的格子）；成对的另一侧是同一条记录换一份无效草稿时结论词消失而 `end.cause` 不动 —— 两个事实正交，胶囊那一面的行字节由 Task 4 与 Task 7 的臂接住

#### DependsOn
Task 1

### Task 3: 三处空报文收敛成一个读面

#### Objective
`round-blocked` · `child-exit` · 终止因三条路径今天各写 `message: ""`；一处 `LifecycleReads#endNoteOf` 读面供三者共用，并给「空得尾」的**两个来历**各自的句子。

#### Files
- Modify: `packages/cdd-engine/src/run/advance/reads.ts`
- Modify: `packages/cdd-engine/src/run/advance/lifecycle.ts`
- Modify: `packages/cdd-engine/src/run/advance/__tests__/reads.test.ts`
- Modify: `packages/cdd-engine/src/run/advance/__tests__/advance.test.ts`

#### Consumes
- Task 1 的 `RoundEnd` · Task 2 的 `logTailOf`

#### Produces
- `LifecycleReads#endNoteOf(end: RoundEnd)` —— **读面，不是私有方法**，入参是 `#book` 刚组好的那**一个** `RoundEnd`（帧不带它：`FrameFacts` 上既没日志坐标也没尾，读面因此不吃帧）。生产实现住在 `run/advance/reads.ts#AdvanceReads`，尾经 Task 2 的 `logTailOf` 取 —— 同一次读的答案既是记录上的 `end.logTail`，也是这句话的来源。报文取 `tail` 那一支的最后一条非空白行，截断 200 **字符**（与 4 KB 的**字节**上限并写，单位差别明说）。落在读面上是因为胶囊那一格必须读得它 —— `surface/` 读不到 `run/advance/lifecycle.ts` 的私有方法
- 两条空尾句子按**答案的支**分，不按日志的字节数分：`kind: "tail"` 且没有任何非空白行 ⇒ 「这一轮没有留下任何输出」；`kind: "unreadable"` ⇒ 报文说的是读不出这件事本身（坐标可能是 `Child#openLog` 的 fail-open 支留下的，记录只指路、不担保那个文件开得出来）
- **那一句只有一个产出者**：记录上那条 hard 违规的 `message` 与胶囊 `reason:` 行的报文格是同一份字节 —— 后者由 `Lifecycle#faceOf` 把这条读面的答案搬进 face 的 `stop` 格（Task 4），胶囊读那一格、不重算尾、不另写句子（`surface/render/route.ts#RouteRenderer.reasonValue` 只摆位置与消毒，句子的字节不归它组）
- **签名一并挪**：`#violationsOf` 与 `#dispatchViolationsOf` 由 `static #` 改为实例私有 —— 两条路径要看 `end` 与派发结果，只挪字符串会在参数表上撞墙

#### Steps
- 三条路径都调同一读面 — checkable: `round-blocked` / `child-exit` / 终止因三处的报文非空且同源
- 两种空尾各有一句 — checkable: `{ kind: "tail", lines: [] }` 与 `{ kind: "tail", lines: ["\n", "  "] }` 两种答案得同一句「没有留下任何输出」，`{ kind: "unreadable" }` 得另一句，三处都不是空串
- 报文取日志自己那一行、截的是**字符** — checkable: 一条含 5 KB 单行的日志，报文是那一行的前 200 个字符（不是 200 字节、也不是整行）；成对的一侧是尾越过 20 行上限、旧行已被裁掉之后，报文里仍是日志的末条非空白行，不是被裁掉的那一行
- `contract-violation` 的报文面不变 — checkable: 该 cause 的报文仍由它自己的读面给出
- 两个面引用同一读面 — checkable: 改 `LifecycleReads#endNoteOf` 的那一句，记录报文与胶囊 `reason:` 格同时变；渲染侧没有第二个承载这句话的字面
- 同批更新类型检查得到的字面量 — checkable: `pnpm exec tsc --noEmit -p packages/cdd-engine` 绿，`packages/cdd-engine/src/run/advance/__tests__/advance.test.ts` 里那个 `LifecycleReads` 字面量带上 `endNoteOf`（不靠 `as` 断言绕过）
- `#book` 的两处静态调用改为实例调用 — checkable: 全仓 `static #violationsOf` 与 `static #dispatchViolationsOf` 零出现
- `#book` 先在组 `end` 时读一次尾，再组吃它的违规列 — checkable: `endNoteOf` 的入参就是那条写进记录的 `end`，那一轮的尾在 `#book` 里只读一次（`logTailOf` 的调用点不多于一处）；一条空尾轮与一条读不出轮各得各自那一句

#### Acceptance
- 三处记录报文都非空（改前 `child-exit` 为空串）
- 成对：`contract-violation` 的报文逐字节不变
- 同一条空尾报文在两个面是同一份字节（记录报文与胶囊 `reason:` 格取自同一读面，改一处两处都动）

#### DependsOn
Task 1, Task 2

### Task 4: 胶囊按 `end` 分派，`failed` 是一个谓词

#### Objective
`#reportCapsule` 由「词表长度比较」改为按 `end` 分派；`failed` 由三个事实的**并**定义；`CAPSULE_READS_ABSENT` 的载体那一格收窄到 judge 平面（跳那一格不动）。

#### Files
- Modify: `packages/cdd-engine/src/run/advance/lifecycle.ts`
- Modify: `packages/cdd-engine/src/surface/index.ts`
- Modify: `packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts`

#### Consumes
- Task 1 的 `end` · Task 6 在 `run/advance/lifecycle.ts` 落定的 `DispatchFace.status` 联合成员 `UNREAD`（声明的家归 Task 6，本任务只读这个词）
- `run/ledger/ledger.ts#StopWord`（Task 2 落定：`EndedCause` 去掉 `completed`，再加两个记录面拒绝词）—— 本任务只读这个词，不重定义它
- `run/ledger/ledger.ts#Ledger#carrierPathOf`

#### Produces
- `DispatchFace` 增两格，两格都由 `run/advance/lifecycle.ts#Lifecycle#faceOf` 在组 face 那一处写入：`end: RoundEnd`（**必填**）与 `stop?: { readonly cause: StopWord; readonly note: string }` —— 失败族的**两样输出同在一格**：停止词作 `reason:` 行的首格、报文作同一个 `reason:` 行的报文格，胶囊读这一格、不自己重算；`stop.cause` 答的是**记录面的 crash 词**（`run/ledger/ledger.ts#StopWord`：停止事实与两个拒绝词同在一集），不是 `end.cause` 那六个停止因本身 —— BLOCKED 轮与判轮的两词因此装得进这一格，读它的人不需要断言。板面的 `crashed:` 行读 `run/ledger/ledger.ts#Ledger#crashedOf`、不读这一格：两处共的是同一条回落规则，不是同一个格子（`run/advance/lifecycle.ts#Lifecycle#faceOf` 从下面那条 seam 读面取答案，本任务不另写实现）。`doc?: RoundDocGrowth` **不在这里** —— 那一格归 Task 10（它产 `docGrowthOf` 与记账写点），本任务不声称它
- `hop` 的规则写成单向蕴含 —— `failed ⇒ hop === null`，与下面那条谓词同源，同一次 `Lifecycle#faceOf` 里改
- **`end` 必填与记录上可选之间的收窄写在构造处**：`Lifecycle#faceOf` 在组 face 那一处断言 `record.end`（本树每条记录都带它），不新增第二种读法；旧记录缺键那一支由读旧记录的一方处理，胶囊永见不到它
- `stop` 的取法：**不重推**。停止词从**面所经的 seam** 读 `crashedOf` 的答案 —— `run/advance/lifecycle.ts#LifecycleLedger` 因此增一格 `readonly crashedOf?: (records: readonly RoundRecord[]) => readonly CrashedRound[]`（形状与 `run/ledger/ledger.ts#Ledger#crashedOf` 同；`#faceOf` 把刚记下的那一条记录包成单元素序列传进去、取答案里那一格的 `cause`，答案为空即这条记录不是 crash 记录，`stop` 这时不设）。回落规则仍只有一份、仍住在 `run/ledger/ledger.ts#Ledger#crashedOf`（先读 `record.end?.cause`，只有 `completed` 时回落到第一条 HARD，再经同一张全映射），seam 那一格只委托它、`Lifecycle#faceOf` 只取答案 —— 同一份记录在板面的 `crashed:` 行与胶囊的首格因此同词；报文取 Task 3 的 `LifecycleReads#endNoteOf(round.end)` 的答案（一条记录只组一个 `RoundEnd`，那句话与 `end.logTail` 因此同源）。两样一起写进 `stop` 格
- `failed = (end.cause !== "completed") || (status === "BLOCKED") || (status === "UNREAD")` —— 三支各管一类合法输入
- 退出码按 `failed`；摘要行的主子也是 `failed`（`#reportCapsule` 先短路），`op` 只在成功族内决定有没有摘要格
- `CAPSULE_READS_ABSENT` 的**两格都留着**、按平面分半求值：**跳那一格**在 `!failed` 上求值（与平面无关，成功族里的空跳永远是未接线），**载体那一格**只在 `!failed` 且 judge 平面上求值 —— 平面从本轮记录的 `op` 读（`branch-review` 折成 `review`，与 `Lifecycle.opOf` 同一个折法），不由状态词推
- `handoff:` 行的值 = `carrierPathOf` 的答案，本任务只读这一格；「只有 `missing` 读成缺席、载体在盘上却解析不出 JSON 时印它自己的路径」是 Task 2 收进那个访问器的语义，这里引用它、不重写实现

#### Steps
- 状态行与退出码按支各钉一次 — checkable: `completed` 那支第一行是载体结论词、退出码为 0；`child-exit` / `spawn-failure` / 砍断三支第一行是载体自己的结论词、退出码为 1；失败族那几行的字节（`reason:` 三格与显式缺席）归 Task 7 的臂，本任务不在这里钉
- `#failureStatus` 零调用点 — checkable: 全仓 `grep` 该符号为空
- work 平面无载体**不红** — checkable: 一条 `completed` 的 implement 轮无载体时胶囊印显式缺席、exit 0
- face 的三处写入同在 `run/advance/lifecycle.ts#Lifecycle#faceOf` — checkable: `record.end` 的断言、`stop` 的取用与 `hop` 那条蕴含在同一次组 face 里完成，`surface/index.ts#reportCapsule` 只读这几格、不产出任何一格
- 停止词只有一处回落，读面是 seam — checkable: `Lifecycle#faceOf` 的 `stop` 取 `run/advance/lifecycle.ts#LifecycleLedger#crashedOf` 的答案（那一格只委托 `run/ledger/ledger.ts#Ledger#crashedOf`，回落规则只有一份），板面的 `crashed:` 行与胶囊 `reason:` 行的首格对同一份记录同词；`run/advance/lifecycle.ts` 里没有第二份 `completed` 回落的判断，也没有一处绕过 seam 直接读 `Ledger`
- 不复活写者（成对）— checkable: `run/advance/lifecycle.ts#Lifecycle#faceOf` 的 `crashRecord` 仍是字面量 `false`，重写 `#faceOf` 之后全仓仍没有一处写 `crash-*.json`；成对的一侧是一条 `child-exit` 轮的记录只有 `end` 三格、盘上不多出那份 sidecar
- 摘要行按 `failed` 钉、成功族内按 `op` 钉（成对）— checkable: 一条 `completed`、载体 `APPROVED` 的 implement 轮 exit 0 且没有摘要行；`fix` 带处置表时有一行、不带没有；失败族（含载体写了结论词却被砍断的轮）一律没有摘要行，无论 `op` 为何
- `DispatchFace.stop` 的 docstring 同批写 — checkable: 那一格写明 `cause` 是记录面的 crash 词（含 `round-blocked` 与 `contract-violation`）、`note` 是 Task 3 那条报文，读者不必先判 `end.cause`
- `end` 必填与记录上可选之间的收窄没有第二种读法 — checkable: face 的 `end` 必填、记录上可选，且这两者之间只有构造处那一条断言；`surface/commands/__tests__/commands.test.ts` 里每一个 `DispatchFace` 字面量都补一格 `end` 后 `pnpm exec tsc --noEmit -p packages/cdd-engine` 绿
- 跳那一格与平面无关 — checkable: `surface/commands/__tests__/commands.test.ts` 里「有坐标、无跳」那条 pin 继续绿（那一条喂的是 judge 平面，跳那一格本来就不看平面）
- `commands.test.ts` 的编辑按断言分工、四类各有处置 — checkable: 本任务只改状态行与退出码那批断言（③ 类改成判轮的那一处与 ④ 类的状态行在这一批），行字节那批归 Task 7；spec §2.1 为这个文件声明的四类各有一条处置写在 Task 7 的 Steps 里，两处合起来覆盖那四类、没有一类无主
- `DispatchFace.hop` 的 docstring 同批改 — checkable: 那一句不再说失败面不印路由行，改成「印不出 `next:` 行、那条 `reason:` 行报的是事后事实」，与那条谓词同一批落文
- `DispatchFace.status` 的 docstring 同批改 — checkable: 那句把 `UNREAD` 与其它成员并列成「这个词由谁产出」（judge 读面的结论槽缺席），读者不再按「工作载体的自报状态 / 判轮 findings 的 roll-up」二选一猜

#### Acceptance
- 一条 `child-exit` 轮的胶囊第一行不是 `APPROVED`，退出码为 1（失败族那几行的字节由 Task 7 的臂钉）
- 成对：`end.cause === "completed"` 且载体缺失的 judge 轮 ⇒ 抛接线不变式；`end.cause === "completed"` 的 implement 轮无载体 ⇒ 不抛

#### DependsOn
Task 1, Task 2, Task 3, Task 6

### Task 5: `refusalBody` 穷尽化，`undefined` 绝迹

#### Objective
`refusalBody` 今天返回 `` `${verdict.gate}` ``，一个没有 `gate` 的 verdict 渲染成字面量 `undefined`。改为穷尽匹配：`PreFlightGateName` 的每个成员各一支，`undefined` 走**声明的一支**（double-gap 接管，它有确定的字节），只有闭集表达不出的值才抛带 cause 的错误。

#### Files
- Modify: `packages/cdd-engine/src/surface/render/route.ts`
- Modify: `packages/cdd-engine/src/surface/words/words.ts`
- Modify: `packages/cdd-engine/src/surface/render/__tests__/render.test.ts`
- Modify: `packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts`

#### Consumes
- `surface/render/route.ts#RefusalVerdict`（今日的联合：结构腿 `PreFlightVerdict` 与行腿的并）· `run/gate/preflight.ts#PreFlightGateName`（结构腿真正可穷尽的闭集）
- `run/gate/authority.ts#Authority#takeover` 的 leg ③ · `run/advance/lifecycle.ts#Lifecycle#advance`（把它作为结构腿的拒绝交出）

#### Produces
- 穷尽 `switch`，判别格是 `verdict.gate`，分支面因此是 `PreFlightGateName | undefined`：每个成员各一支，`undefined` 是**声明的一支**，不是默认支
- `undefined` 那一支的字节：double-gap 接管是**普通的、类型合法的输入** —— `--recover`、干净树、没有可接管的记录、没有 reopen 请求 ⇒ `Authority#takeover` 答 `{ kind: "blocked" }`，而 `Lifecycle#advance` 交出的 verdict 是结构腿**通过**的那一份，因此不带 `gate`。这一支印词表格 `surface/words/words.ts#WORDS.refusal.doubleGap` 的一格：两段 gap 并列（`nothing to take over` · `nothing to reopen`），整句是 `cannot dispatch --recover — nothing to take over · nothing to reopen`；锚 `cdd <verb>: ` 由 `surface/index.ts#writeStructureBlocked` 已有的那一支给出，词表格不含锚。这句的字节只有这一处
- `default` 支收 `never` 并抛一条**带 cause** 的错误：它守护的是「联合新增一个成员而忘了加分支」，以及越界构造出来的值 —— double-gap 不走这一支
- **不加** `unclassified` 变体（那会把「漏了一个 case」变成合法的最终形态）
- `surface/render/route.ts#RouteRenderer.refusalBody` 的 docstring 同批写：两个锚面（`CDD_BLOCKED_GATES` 上的行与 `cdd <verb>:` 那一支）各自何时被选，以及 no-gate 那一支为什么不是错误

#### Steps
- 穷尽检查在编译期成立 — checkable: 删掉一个 `PreFlightGateName` 成员，`tsc` 报错；`PreFlightVerdict` 是接口 + 可选 `gate`，其上的 `never` 写不出来（行腿那一侧由 `RouteRenderer.isLine` 收窄后另断）
- `undefined` 是声明的一支 — checkable: `--recover`、干净树、无可接管记录、无 reopen 请求的一条命令经 `refusalBody` 印出 `WORDS.refusal.doubleGap` 那一句（两段 gap 并列）、退出码为 1，输出里没有 `undefined`、也不是引擎的错误面；成对的邻居是 leg ① 或 leg ② 成立时 `takeover` 答 `allowed`、不进这一支
- 不可达支只接越界值 — checkable: 一个 `as RefusalVerdict` 的伪造 verdict（`gate` 不在闭集里）走进 `default` 支，抛出的错**带 cause**，输出里没有 `undefined`；换一个闭集内的 `gate` 而不加分支时，`tsc` 先报 `never` 不可满足
- 通道面各有一臂，与句子面不互相替代 — checkable: `packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts` 里一条结构腿夹具（`stubRun` 的 advance 答 `{ kind: "blocked", leg: "structure", verdict, checked: [] }`）分三格断言：`tree-clean` 那一行 ⇒ stderr 首行以 `CDD_BLOCKED: ` 开头；`graph` 那一行 ⇒ 同一处印裸 `cdd <verb>: <body>`、不带锚；无 `gate` 的 double-gap verdict ⇒ 首行是裸锚加 `WORDS.refusal.doubleGap` 那一格、exit 1、输出不含 `undefined` —— 把 `surface/index.ts#CDD_BLOCKED_GATES` 的判据换成「`gate` 缺席也带锚」时第三格必红；句子面的臂住 `packages/cdd-engine/src/surface/render/__tests__/render.test.ts`，两面不互替

#### Acceptance
- 任何 refusal verdict 都不渲染出字面量 `undefined`
- 成对：四类合法拒绝面的输出逐字节不变
- 成对：double-gap 接管印声明的那一句（合法输入走声明面、退出码 1），而伪造 verdict 仍抛带 cause 的错

#### DependsOn
none

### Task 6: judge 平面的结论槽 —— 一格，写进存在性

#### Objective
「载体算不算声明了结论」今天两个面各猜一次：写入面按 `PLANE_REQUIRED` 判必填槽，读取面只对 work 看 `status`。收口成一张表 + 一格，平面由**存在性**承载。

#### Files
- Modify: `packages/cdd-engine/src/run/dispatch/handoff.ts`
- Modify: `packages/cdd-engine/src/run/advance/reads.ts`
- Modify: `packages/cdd-engine/src/run/advance/line-phase.ts`
- Modify: `packages/cdd-engine/src/docs/judging/completion.ts`
- Modify: `packages/cdd-engine/src/run/advance/lifecycle.ts`
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts`
- Modify: `packages/cdd-engine/src/run/advance/__tests__/reads.test.ts`
- Modify: `packages/cdd-engine/src/run/advance/__tests__/advance.test.ts`
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/criteria.test.ts`

#### Consumes
- `run/dispatch/handoff.ts#PLANE_REQUIRED` · `#findingsOf` · `#checkFindings`
- `docs/judging/completion.ts#CompletionFacts` · `#FindingsCriterion`

#### Produces
- `PLANE_CONCLUSION`：`work → "status"` · `judge → "findings"` —— 全仓**唯一**写下「哪一槽承载结论」的地方
- `CarriedFacts.concluded?: boolean` —— **只在 judge 读面设置**；work 读面不设该格。唯一的生产者是 `run/advance/reads.ts#CarrierReads#factsOf`：judge 轮的每一条都显式带这格，两条早退支（载体路径解析不到、JSON 解析不出）写假，`record.op === "review"` 以外的记录不写这格
- `DispatchFace.status` 的联合新增成员 `UNREAD` —— 声明落在 `run/advance/lifecycle.ts`（本任务的文件），产出者只有 judge 平面的读面
- `CompletionFacts.concluded: boolean` —— 在 `carrierWritten` 同一处计算（`docs/` 仍不 import `run/`）
- **任何读者只查 `concluded === false`、不查平面**：`run/advance/lifecycle.ts#Lifecycle#conclusionOf` 保持今天的签名（`#conclusionOf(carried)` 不吃 `op`），规则是 `carried.status !== "BLOCKED"` 且 `carried.concluded === false` ⇒ 答 `UNREAD` —— 平面由这一格的存在性承载（work 读面不设这一格，缺席因此自然不触发），读者再补一个平面比较就是把同一个条件写两遍
- `docs/judging/completion.ts#FindingsCriterion` 读 `findings` 前先要 `concluded`，新报文一句 `the round handed over no conclusion in the shape it declared` —— 这一句只陈述「没有以声明的形状交出结论」，三种达成方式同句接住；今日那句 `the review round persisted no judge carrier` 从这一面退场（它陈述的是盘上的一件事，而判据不再问盘）
- `run/dispatch/handoff.ts#RoundFinding` **增两格**：`readonly section?: string` 与 `readonly line?: number` —— 读投影因此带得出坐标；载体那一侧不动（`FINDING` 早就有这两格，本任务不加载体格、不改它的声明、不碰 `Handoff#checkFindings`）
- `run/dispatch/handoff.ts#Handoff.findingsOf` 把这两格从草稿一次抄过去，形状按它们自己声明的判（`section` 不是字符串、`line` 不是整数时读作缺席）—— 只补一格等于让另一格仍停在那一层丢掉

#### Steps
- 一格只在 judge 面存在 — checkable: work 读面产出的 `CarriedFacts` 上 `concluded` 缺席
- 两个面对同一载体答同一件事 — checkable: `{}` 载体 ⇒ `concluded` 假（`UNREAD`）；`{"findings": []}` ⇒ 真（`APPROVED`）
- 行级坏行仍走「丢弃而非伪造」 — checkable: `severity` 不在阶梯里的行被 `findingsOf` 丢弃，不把整份载体降成 `UNREAD`
- 投影三层都带着同一格 — checkable: 一份带 `section` 与 `line` 的载体经 `run/dispatch/handoff.ts#Handoff.findingsOf` 重建后，那条 `RoundFinding` 两格都在；同一条 finding 再经 `hot:` 的聚合（Task 10 的读路径）仍按那个 `section` 入键、`line` 随行印出 —— 载体草稿 → `RoundFinding` → `hot:` 聚合三层逐层可见，任一层把该格丢掉，那一条臂就红
- 结论槽的读者按存在性判 — checkable: `concluded === false` 的 judge 轮得 `UNREAD`，work 读面不设这一格时同一句自然不触发；`#conclusionOf` 的签名不变（不吃 `op`）
- 同批更新类型检查得到的字面量 — checkable: `pnpm exec tsc --noEmit -p packages/cdd-engine` 绿，`packages/cdd-engine/src/run/advance/__tests__/advance.test.ts` 与 `packages/cdd-engine/src/docs/judging/__tests__/criteria.test.ts` 里构造 `CompletionFacts` 的 helper 都带上 `concluded`（不靠 `as` 断言绕过）

#### Acceptance
- `{}` 载体在四个面同向：stdout `status: UNREAD` 无 `next:` · 记录记 hard 违规且 `targetAction` 假 · 板面不判通过 · `#roundRoute` 答不出闭合
- 成对：`{"findings":[]}` 四面向「通过」

#### DependsOn
Task 1

### Task 7: `UNREAD` 状态词与 `reason:` 行的语法

#### Objective
把 Task 6 落定的 `UNREAD` 成员印成一组字节（词表与行集），并把 `reason:` 行定成**契约**：cell 顺序固定、路径格带固定前缀、自由文本先消毒。

#### Files
- Modify: `packages/cdd-engine/src/surface/words/words.ts`
- Modify: `packages/cdd-engine/src/surface/render/route.ts`
- Modify: `packages/cdd-engine/src/surface/render/capsule.ts`
- Modify: `packages/cdd-engine/src/surface/index.ts`
- Modify: `packages/cdd-engine/src/surface/render/__tests__/render.test.ts`
- Modify: `packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts`

#### Consumes
- Task 6 的 `concluded` 与 `DispatchFace.status` 的 `UNREAD` 成员（声明归 Task 6，本任务只读它）
- Task 4 的 `DispatchFace.stop` 格（停止词与那句报文）与 `DispatchFace.end` 的 `logPath`（本任务只把这两样搬进渲染，不重算）
- `surface/render/route.ts#RouteRenderer.reasonValue` · `surface/render/route.ts#RouteRenderer.capsuleRows` · `surface/render/route.ts#RouteRenderer.boardRows`（三个公开方法，不加 `#` 前缀）

#### Produces
- **联合成员的声明不在这里**：`UNREAD` 进 `DispatchFace.status` 那一步归 Task 6（它的文件里住着那个联合）；本任务只做三件事 —— 词表、行集、语法
- `WORDS.capsule.absentCarrier` 一格 —— 显式缺席 `(none — the round wrote no carrier)` 的唯一家（词表提供字节，引用它的臂都指这一格）；`WORDS.capsule.failureStatuses` 不变（失败族由谓词判，不由词表判）
- `surface/render/capsule.ts#CapsuleFacts` 增三格可选：`stop?`（face 的 `stop` 格原样搬入 —— 停止词与那句报文都从这一格取，渲染侧不含任何回落判断）、`doc?: RoundDocGrowth` 与 `logPath?: string`（值来自 `face.end.logPath`，由 `surface/index.ts#reportCapsule` 从 face 搬进这一格 —— 坐标因此有了到渲染面的路径，不是凭空多出的第三格：`Capsule#emit` 只经 `facts` 取路由行，不另取 `face`）。`surface/render/capsule.ts#Capsule#emit` 在摘要那一条之后、`route.capsuleRows(hop, stop, logPath)` 之前印 `doc:` 那一行：`doc: ` 的字面与 `+N/−M` 的拼法都在那一处；值**照搬**记录上的键（`surface/index.ts#reportCapsule` 把 `face.doc` 搬进 `doc` 格），渲染侧不重算、不读 git、不问第二种在场
- 失败族的行字节在本任务落地：`reason:` 三格的顺序与两个固定前缀、`log: ` 那一格、`WORDS.capsule.absentCarrier` 的字面都由本任务的产出给出 —— `surface/commands/__tests__/commands.test.ts` 里这些**行字节**断言归本任务编辑（状态行与退出码那批归 Task 4，两批不重叠）
- `reasonValue(hop | null, stop?, logPath?)`：cell 顺序 = `[跳 reason | stop.cause] · [stop.note（仅失败族）] · log: <end.logPath>`；分隔符恒 ` · `；路径格带固定前缀 `log: `；`stop` 是可选入参，就是 face 的那一格（失败族供，成功族与板面都不供），**两格都从它取**，首格读的是它的 `cause`（`run/ledger/ledger.ts#StopWord`），渲染侧不写断言、也不回落；报文格的字面由 Task 3 的 `LifecycleReads#endNoteOf` 产出，这里只摆位置与消毒；报文格先消毒（换行/控制字符 → 空格、 ` · ` → ` / `）
- `capsuleRows(hop | null, …)` 的签名随之一变：今天 `hop` 为 `null` 时它返回**空行集**（`render.test.ts` 的 pin），`next: (none)` 是**板面** `boardRows(null)` 的退化行；本相位让 `capsuleRows(null, note)` 在调用方给了报文值时返回 `reason:` 行，`boardRows` 的 `next: (none)` 与「半对不印」都是板面的规则、原样保留
- 板面**不供**坐标（树级 `NextHop` 不带坐标格）；两面的行集在失败族上不同是已声明的事实

#### Steps
- 行集按支钉 — checkable: 成功支印 `status` + `next:` + `reason:`；拒绝支印 `status: BLOCKED` + `reason:`、无 `next:`
- 坐标只有一个落点 — checkable: 全仓 `end.logPath` 只在胶囊的 `reason:` 行出现，且它到那一行的路径只有一条 —— `surface/index.ts#reportCapsule` 从 `face.end.logPath` 搬进 `CapsuleFacts.logPath`、`Capsule#emit` 再转交给 `capsuleRows`，渲染侧不自己从 face 另取一次
- 消毒可判 — checkable: 报文含 ` · ` 时行内不出现第二个分隔符
- 空跳也印 `reason:` 行 — checkable: `capsuleRows(null, note)` 答 `reason:` 行（今天答空行集），`hop` 为 `null` 且调用方给了报文值时那两行是 `status` + `reason:` 而 `next:` 行不出现；同一批里 `boardRows(null)` 仍答 `next: (none)`
- `doc:` 行按记录的键印 — checkable: 记录带 `docGrowth` ⇒ 摘要行之后、`next:` 行之前印 `doc: +N/−M`；同一份记录去掉那个键 ⇒ 这一行不出现；渲染侧没有第二次测量
- 三处描述旧形状的注释同批改 — checkable: `surface/render/capsule.ts` 头部那张「Four shapes」清单按印出的行逐条点名，`surface/render/route.ts#RouteRenderer#capsuleRows` 那句「an absent hop prints neither row」改成「hop 缺席时印 `reason:` 行、不印 `next:` 行」，`surface/render/route.ts#RouteRenderer#boardRows` 的「半对不印」仍成立且写明板面不印 —— 三处没有一处再描述一个不存在的面
- 失败族行字节与显式缺席按本任务的产出钉 — checkable: 一条载体宣告 `BLOCKED` 的轮印 `status: BLOCKED` 加一条 `reason:` 行、无 `next:` 行；一条 `completed` 的 implement 轮无载体时 `handoff:` 行是 `WORDS.capsule.absentCarrier` 那一格的字节（换掉那一格，这一行随之变）
- `reason:` 的报文格与记录报文引用同一读面 — checkable: 那一格的字节从 face 的 `stop` 格取（唯一产出者是 Task 3 的 `LifecycleReads#endNoteOf`），渲染侧没有第二个句子；同一条空尾下两处逐字节相等
- ① 类（「renders one dispatch step's capsule from the step's own cells」）—— **字节变**：整条流断言里那条 `reason:` 行从此带 ` · log: <end.logPath>` 坐标，跳自己的 reason 字节不变；这是 spec §2.1 为这一类声明的处置，不是「继续绿」
- ② 类（「有坐标、无跳」）—— **仍红**、不动：它钉的是跳那一格，而那一格不看平面
- ③ 类（「无坐标」）—— 红臂**仍红**、夹具要改：它今天以 `implement` 轮喂进去，加门之后落 work 平面那一支、印显式缺席并 exit 0，红臂要留在 judge 平面上就得把它改成判轮（或改成断言这两个字节）；状态与退出码那一批归 Task 4
- ④ 类（「prints a failure round's status word alone and exits 1」）—— **必须改**：整条流断言由 `status: BLOCKED` 改钉 `status: BLOCKED` 加一条 `reason:` 行（载体宣告 `BLOCKED` 的那一步多出这一行）；状态行归 Task 4、`reason:` 行的字节归本任务

#### Acceptance
- `reason:` 行的三段顺序与两个固定前缀逐支印出，且同一报文里的 ` · ` 被消毒掉（取最后一个 ` log: ` 之后的部分仍恰好是坐标）
- 成对：合法 verdict 的四类拒绝面输出逐字节不变
- 成对：`doc:` 只落在胶囊 —— 同一份带 `docGrowth` 的记录，胶囊印出那一行，而板面输出里没有 `doc:` 字节（副面不为「同一个值」自己拆 token）

#### DependsOn
Task 4, Task 6, Task 10

### Task 8: 语料的 `change-history-row-shape` 归零

#### Objective
把语料里 ragged 的历史行按**转义内层竖线**修形（读数一字不改），测量由 `doc-contract` 逐篇给出。范围只到 `change-history-row-shape` —— 另三条（`presence` · `cross-doc-chain` · `change-history-version-unique`）**点名在范围外**。

#### Files
- Modify: 由测量输出点名的那些文档的 `## Change history` 行（先跑测量、再逐篇改；清单不预填，与产物同行）
- Create: `.kairos/cdd/2026-11-29-engine-doc-tooling-p46-design/scratch/row-shape-report.md`（测量产物，不提交）

#### Consumes
- `docs/index.ts#Documents#judge`（每篇带自己的 `docKey`）

#### Produces
- 转义后的行（内层 `|` → `\|`）
- 逐篇一行的测量，按规则 id 分列：路径 · `change-history-row-shape` 的 findings 数 · 另三条各自一列（`presence` · `cross-doc-chain` · `change-history-version-unique`，残量因此看得见）· 派生版本 before → after · 是否移动
- 另起一栏「文本面认到而引擎没认到的篇目」，并写出两个集合的**差** —— before 只从引擎读者的测量输出取，不取自手写
- 产物写明**按哪几个规则 id 分别测**：`change-history-row-shape` 归零，`presence` · `cross-doc-chain` · `change-history-version-unique` 三条**各自计数不变** —— 归零的只有一条，另三条的残量留在表里看得见，`#### Acceptance` 那条成对臂因此读得出来
- 产物写明**读数的出处**：哪一列是本相位的实测读数、哪一列是注册时从登记 issue 转引的读数，两者各带一句 —— 转引的那一份不被读成本相位的测量

#### Steps
- 测量逐篇走一遍 — checkable: 每篇用**它自己的** `docKey` 调一次 `Documents#judge`
- 读数一字不改 — checkable: 每篇的版本 / 日期 / 摘要 / 作者四列逐字比对通过
- 转义只加 `\` — checkable: 改后行与改前行的差异只在多出的反斜线，四列读数逐字相等
- 位移逐篇声明 — checkable: 「最新行 ragged」的文档在表里给出 before → after
- 归零与不变各占自己那一列 — checkable: 产物按规则 id 分列，`change-history-row-shape` 那一列归零，另三条各自那一列的残量与测量前相等，归零不被写成整个 `doc-contract` 归零
- 出处逐列声明 — checkable: 产物的表头注明哪一列是本相位的实测读数、哪一列是注册时转引的 issue 读数，两列各有自己的来源句

#### Acceptance
- `change-history-row-shape` 的 findings 归零
- 成对：另三条规则的那三列**不变**（本相位不宣称修它们；残量从表里看得见）

#### DependsOn
none

### Task 9: 消费面的两处编辑 —— 派发契约与两条问句

#### Objective
「引擎在一轮结束时打印什么」写进 `**Invocation discipline**` 段内的一个子句：规则一句 + 界线几句，**逐支字节不入 skill**。

#### Files
- Modify: `packages/kairos/skills/cdd-dev/SKILL.md`
- Modify: `packages/cdd-engine/src/docs/identity/skill-anatomy.ts`
- Modify: `packages/kairos/tests/self-review-obligations.test.ts`
- Modify: `packages/kairos/tests/skill-anatomy.test.ts`

#### Consumes
- Task 4 与 Task 7 落定的行集与语法

#### Produces
- `**Output contract**` 子句：一条规则 + 它的界线。规则句 —— 一个已派发轮次结束时，派发者可据以等待或继续的宣告就是这个集合的全部，成员由「这一轮结束了、派发者该做什么」定，不按个数枚举
- **界线先行**：那个集合只定义在**已派发**的轮次上；派发前的拒绝面不在集合内（它说的是「没有轮次可结束」）。`CDD_BLOCKED:` 只由派发前的拒绝面打印，`reportCapsule` 一个字节的锚都不打 —— 已派发的轮里，载体宣告 `BLOCKED` 走的是 `status: BLOCKED` + `reason:` 这一支
- 界线逐项点名（不得省）：`surface/index.ts#CDD_BLOCKED_GATES` 点名的七行带锚 · `graph` 与 `plan-ledger` 两条印裸 `cdd <verb>: <body>` · double-gap 那一句（`--recover` 派到结构腿通过、两条接管腿都不认领，`run/gate/authority.ts#Authority#takeover` 答 `{ kind: "blocked" }`、verdict 因此不带 `gate`，句子里没有行词可插）· 行腿拒绝那一行 stderr 既无锚、无 `reason:` 行 —— 都属于派发前，一律在集合之外，其中 double-gap 与那两条裸行同走裸 `cdd <verb>:` 锚；逐支的字节清单留在 spec §2.1，不抄进 skill
- **行与 token 的区分**：胶囊的 `next:` 是 stdout 冲左的一行；拒绝面的 `next:` 是 stderr 单行里的后缀
- `SELF_REVIEW_OBLIGATIONS` 6 → 8 两行：`domain-before-rule`（派生规则先答四问：空值 · 未变 · 一对多 · 旧记录缺格）与 `field-provenance`（核到「谁写 · 谁读 · 在哪一步折叠」），`QUESTION_TITLES` 同步加两条；**规则表不新增一行**。两处 pin 同批加：`packages/kairos/tests/skill-anatomy.test.ts` 钉的是那个 id 数组的**精确字面量**（标题「the self-review obligations are registered once — one home, no digraph fact」），`packages/kairos/tests/self-review-obligations.test.ts` 钉的是 `QUESTION_TITLES` 与两个 token —— 只加注册表两行而不同批改前一处，那个 suite 就变红
- 既有两句的**更正**：`**Round logs**` 子句保留 `CDD_BLOCKED`（无冒号）与 `stderr` 两个 token（`self-review-obligations.test.ts` 的 pin），追加「已派发轮的结局由胶囊的 `reason:` + `end.logPath` 交付」；同族的 `**Read**` 句 —— `packages/kairos/skills/cdd-dev/SKILL.md` 的 `implement-wave` 节点里「a BLOCKED round's reason rides stderr」—— 同批改成与追加句同义（已派发失败轮的 `reason:` 行与日志坐标在 stdout 胶囊里）

#### Steps
- 不新增 heading — checkable: `skill-anatomy.test.ts` 绿，heading 集合不变
- 界线不被省掉 — checkable: 新子句里 `CDD_BLOCKED_GATES` 的七行、两条裸 `cdd <verb>:` 行、double-gap 那一句（带它同走裸锚的理由）与行腿拒绝**并列出现**，而 `CDD_BLOCKED` 不在已派发轮的宣告集合里
- 两个 token 仍在 — checkable: `clauseOf("cdd-dev", ".kairos/cdd/<slug>/logs/")` 仍含 `CDD_BLOCKED` 与 `stderr`
- 注册表 6 → 8、问句集合未漂 — checkable: 从注册表删一行而测试不改 ⇒ 红
- id 数组的 pin 与注册表同批走 — checkable: `packages/kairos/tests/skill-anatomy.test.ts` 里 `expect(SELF_REVIEW_OBLIGATIONS.map((row) => row.id))` 的字面量带上两条新 id，并且该文件在本任务的 Files 里；只加注册表两行而不改那一行字面量跑该 suite ⇒ 红

#### Acceptance
- `skill-anatomy` 与 `self-review-obligations` 两套 pin 都绿
- 注册表 8 行且 `QUESTION_TITLES` 一一对应；两个 writer skill 内容面零改动
- 成对：删掉任一个 token，或从注册表删一行，对应 pin 变红

#### DependsOn
Task 4, Task 7

### Task 10: 四条材料能力

#### Objective
`refs:` · `reach:` · `doc:` · `hot:` 四条以**材料**交付：一条新读产出改动区间，四个面各自印出。

#### Files
- Modify: `packages/cdd-engine/src/run/advance/reads.ts`
- Modify: `packages/cdd-engine/src/run/advance/lifecycle.ts`
- Modify: `packages/cdd-engine/src/surface/index.ts`
- Modify: `packages/cdd-engine/src/run/index.ts`
- Modify: `packages/cdd-engine/src/surface/render/preview.ts`
- Modify: `packages/cdd-engine/src/env/vcs/git.ts`
- Modify: `packages/cdd-engine/src/run/advance/__tests__/reads.test.ts`
- Modify: `packages/cdd-engine/src/run/advance/__tests__/advance.test.ts`
- Modify: `packages/cdd-engine/src/env/vcs/__tests__/git.test.ts`

#### Consumes
- `docs/judging/closure.ts#DocumentWorld#exists(rel)` · `#read(rel)`
- `docs/grammar/markdown-document.ts#MarkdownDocument`（inlineCode 跨度）
- `run/advance/reads.ts#AdvanceReads#docText`（目标文档的字节 —— `refsOf` 扫的就是它）
- `run/ledger/ledger.ts#RoundRecord.dispatchBase`

#### Produces
- `env/vcs/git.ts#GitClient#diffOf(base: string, path: string)` —— 第六个读：一个区间过滤到**一篇路径**的 diff，答 `{ added, removed, changedLines }` 或 `null`（读不出、或那篇不在版本控制里）；这是今日 `topLevel` · `isClean` · `head` · `pathsSince` · `commitsSince` 之外唯一新增的那一条
- `LifecycleReads#docGrowthOf(frame: FrameFacts, base: string | null): Promise<DocGrowthRead>` —— **异步**的一格（与 `brief` 同族，不与同步的 `refsOf` 同组）：它 `await` `env/vcs/git.ts#GitClient#diffOf`，所以声明类型是 `Promise<DocGrowthRead>`，生产实现 `run/advance/reads.ts#AdvanceReads` 上那一处是 `async`，记账那一处与 `reach:` 那一处都 `await` 它；答**三态**：`{ kind: "range", added, removed, changedLines }` · `{ kind: "unreadable" }` · `{ kind: "absent" }`；基线是**显式入参**，帧上只有目标文档那一格（帧上没有、也不该有 `dispatchBase`）
- `LifecycleReads#brief` 的返回类型由同步改为 `(frame: FrameFacts) => Promise<BriefLanding>` —— 那一次区间读要等 git
- `LifecycleReads#refsOf(frame: FrameFacts): string` —— **同步**的一格（只读本地文档与 `world.exists`，不等 git）：`refs:` 表的**唯一生产点**，一个读：它扫本轮**被评审的那一份文档**（`frame.doc`，字节经 `run/advance/reads.ts#AdvanceReads#docText` 取；帧上没有目标文档 ⇒ 空表）。判在场的规则：路径形状的 token 交 `world.exists`，`#` 段按**原样子串**判在场（无声明形态清单），两个基址先仓库根后 `packages/cdd-engine/src`。表**不**来自 brief 的正文：`AdvanceReads#brief` 渲染的是 `frame.planText`，在规格轮上那是 slug 派生出的计划、不是被评审的那份规格，所以这句的来源只能是 `frame.doc`；两个面因此读 `refsOf` 的**同一份答案**，没有第二个扫文档的读者
- `run/advance/lifecycle.ts#BriefLanding` 新增**三格**：`readonly refs?: string`（`refsOf` 的答案，表本身、不是字节的再解析）· `readonly reach?: string` · `readonly hot?: string`。brief 的字节只有一处组：`run/advance/reads.ts#AdvanceReads#brief` 把这三格**追加到** `surface/render/brief.ts#BriefRenderer#render` 答出的字节**末尾**，顺序固定 `refs:` → `reach:` → `hot:`、各占自己的段落（段落之间一个空行）；插入点因此是「渲染输出的末尾」，与 `## Notes` 是否出现无关 —— 生产路径的 notes 参数恒为 `[]`，那个标题在每一份落地的 brief 上都不印。`BriefRenderer#render` 的第四个参数不承载这三样，渲染侧不二次拼装。预览面不走 brief：`run/index.ts#Run#previewOf` 调同一个 `refsOf(frame)`、把它答出的表原样搬进 pass 支的 `refs` 格（`surface/render/preview.ts#Preview.passBlock` 摆一行）—— 一个轮次哪怕不落 brief（doc 线与 branch 线就是这样），`--dry-run` 也拿得到这张表；`reach` 与 `hot` 两格只进 wave 面的 brief，预览面不搬它们。预览侧不另判一次在场、也不读 brief 的字节
- `reach:` 段（**只给 wave 面的 brief**）：`docGrowthOf(frame, 上一轮的 base)` 的 `changedLines` 的 token → 计划里其余含它的行；段落本身落在 `BriefLanding.reach` 这一格，与 `refs` 同一次答案
- `DispatchFace.doc?: RoundDocGrowth` 一格 —— 由 `run/advance/lifecycle.ts#Lifecycle#faceOf` 从 `record.docGrowth` 照搬（不判条件）：这一格的所有者是本任务，Task 4 不声称它；胶囊那一行的打印者归 Task 7
- `doc:` 格（胶囊）**读记录上的键**，不在渲染侧重算：值只来自 `face.doc`，在场判定只有一条 —— 键在；渲染侧不读 git、不问第二种在场
- `hot:` 行：聚合住在 `run/advance/reads.ts#AdvanceReads`（走本线自己的 review 载体、按 cycle 序），行形 `hot: <path>#<section> — N findings across K rounds`，其后按有无 `line` 追加一格 ` · lines <n>[, <m>…]`（升序，那一堆里的 finding 带 `line` 时印它、一条都没有时整格不出现），`line` 只随行显示、不进键（键是目标文档 + `section`，本条与 spec §9 同向）；交付面是**任何 wave 面的 brief**（评审轮与 implement 轮的 brief 同一条规则，不按轮种收窄）；行本身落在 `BriefLanding.hot` 这一格

#### Steps
- token 的形状两条并要求 — checkable: 一份 token 至少含一个 `/` 且以已知扩展名（`.ts` · `.md` · `.json` · `.yml`）结尾；`end.cause` 这类成员访问与 `progress.json` 这种裸文件名既不算 resolved 也不算 unresolved
- 括号先剥再判 — checkable: 段末的 `(...)` 与 `[...]` 都在判在场前剥掉，剥完为空则整段不参与判定
- 含点号的段逐级判 — checkable: `path#Class.staticMember` 要求 `Class` 与 `staticMember` 两串都在那个文件的文本里
- 两个基址、先仓库根后 `packages/cdd-engine/src` — checkable: 同一张表里按切片相对写的 `run/advance/lifecycle.ts` 与按仓库根写的 `packages/cdd-engine/src/run/advance/lifecycle.ts` 都 resolved，两处都不命中的路径才 unresolved
- 段按原样子串判在场 — checkable: 那个段名在那个文件的文本里原样出现即 resolved，不做去 `#` 的宽容、不解类作用域
- 两个基线、两次调用 — checkable: `reach:` 传上一轮记录的 `dispatchBase`、记账那一处传本轮记录的 `dispatchBase`，桩记下两次的第二个入参不相等
- 记账那一处把 `docGrowthOf` 的 `range` 答案写进 `docGrowth` — checkable: `range` 的记录上有这一格，`absent` 与 `unreadable` 的两份都没有（不是 `+0/−0`）
- 四种落地按「存在与为空」分开 — checkable: `absent` ⇒ 这一段完全不出现；`unreadable` ⇒ 段在、说的是「这一段的改动读不出」；`range` 且 `changedLines` 为空 ⇒ 段不出现（不是空名单）；`range` 且 `changedLines` 非空而别处没有再提那个 token ⇒ 段在、名单空着 —— 四支各有自己的夹具
- `hot:` 只走本线自己的载体 — checkable: 同一 slug 里另一条线（同一篇计划上的 `plan-review-*` 那一族）在同一 `section` 上也命中时，这条 wave 线的 brief 不出现该 `hot:` 行 —— 排除的是**线的边界**，不是篇的边界（两条线可以判同一篇）；宿主 `packages/cdd-engine/src/run/advance/__tests__/reads.test.ts`，把聚合的记录来源换成板面的跨线收集器 `run/ledger/ledger.ts#Ledger#nodeRecordsOf` 时那一条必红
- `hot:` 的行形两态各有字节 — checkable: 那一堆的 finding 带 `line` 时行尾印升序的 ` · lines …` 一格，一条 `line` 都不带时整格不出现、行尾停在 `rounds`；宿主 `packages/cdd-engine/src/run/advance/__tests__/reads.test.ts` 的既有 pin 是这两态的见证，改行形时它先红
- `reach:` 的名单有界 — checkable: 行号名单至多 12 个，超出时先列前 12 个、其后接 `… · <N> total`（`N` 是那个 token 在目标文档里被其余行提到的总行数）；一个被多行提到的 token 印出的名单不随文档长度增长
- 两个异步读的调用点各加 `await` — checkable: 全仓没有同步消费 `LifecycleReads#brief` 的调用点，也没有同步消费 `LifecycleReads#docGrowthOf` 的调用点（记账那一处与 `reach:` 那一处都 `await`）；把其中一处改回同步调用时 `tsc` 报错
- `refs:` 扫的是被评审的那一份文档 — checkable: 一个 spec 轮（`frame.doc` 是那份规格、`frame.planText` 是它派生出的计划）的 `--dry-run` 把**规格**里那个过期的 token 列为 unresolved 并给出它的宿主行；成对的一侧是一条 wave 轮，它的判定目标与 `frame.doc` 同为那份计划，表列的是计划自己的 token。改 `refsOf` 的那一次读，两个面同时变
- `refs:` 表在预览面与 brief 面各印一次 — checkable: 轮次 brief 与 `--dry-run` 各印一张 `refs:` 表，两处读 `refsOf` 的同一份答案 —— brief 的追加读 `BriefLanding.refs`，`Run#previewOf` 调同一个读、把它答出的表原样搬进 `PreviewPass` 的 `refs` 格（不是自己再判一次在场，也不为一张表去组一份不落地的 brief），`Preview.passBlock` 只摆行。成对的一侧是一份桩 `refsOf` 答出含某个 token 的表 ⇒ 落地的 brief 与预览印出的那一行逐字节相等，而 `Run#previewOf` 里没有第二次 `world.exists` 调用；一条不落 brief 的 spec 轮同样印得出一张表
- 三样材料在 brief 的字节里各有一处 — checkable: 一条 `refs` / `reach` / `hot` 三格都非空的轮，落地的 brief 在渲染输出末尾依次含 `refs:` → `reach:` → `hot:` 三段、各成一个段落，且不含 `## Notes` 标题；同一轮 `--dry-run` 印的那张表与 brief 那张逐字节相等，`AdvanceReads#brief` 之外没有第二处拼这三样
- 同批更新类型检查得到的字面量 — checkable: `pnpm exec tsc --noEmit -p packages/cdd-engine` 绿，`packages/cdd-engine/src/run/advance/__tests__/advance.test.ts` 里那个 `LifecycleReads` 字面量三格各按声明的形状实现 —— 异步的 `docGrowthOf` 答 `Promise<DocGrowthRead>`、同步的 `refsOf` 答 `string`（与两个异步读不同组）、改后的异步 `brief` 答 `Promise<BriefLanding>`（不靠 `as` 断言绕过）
- 零新增门 — checkable: 规则表不新增一行

#### Acceptance
- `refs:` 表把一份引用了不存在符号的规格列为 unresolved 并给行号；全部可解析时为 `N resolved · 0 unresolved`
- 五个判定规则各有成对臂：两个基址（切片相对与仓库根各一）、形状邻臂（`end.cause` 与裸文件名都不入表）、调用与索引邻臂（`exists(rel)` 与 `PLANE_CONCLUSION[plane]` 与裸 token 同判）、私有成员邻臂（`Lifecycle#faceOf` 在源码以 `#faceOf` 声明时 resolved）、剥完为空则整段不参与
- `reach:` 只在 wave 面出现，doc / branch 面的 brief 无此段；成对：`doc:` 只在已派发且有目标文档的轮出现，旧记录缺键 ⇒ 不印这一行；`reach:` 的四支逐个成对（`absent` 无段 · `unreadable` 有段 · `range` 无改动 token 无段 · `range` 有改动 token 而名单空有段），名单超过阈值时印前 12 个行号与 `… · <N> total`
- `hot:` 行只在 wave 面的 brief 上出现，门只看条数（同一「目标文档 + `section`」累计到 3 条即印，`N` 与 `K` 都印），同一 `section` 上 `line` 不同或缺席仍归同一堆

#### DependsOn
Task 1, Task 2

### Task 11: changesets 与全量验证

#### Objective
两包的变更集与最终验证。

#### Files
- Create: `.changeset/p46-round-end.md`
- Create: `.changeset/p46-output-contract.md`

#### Consumes
- 本任务之前的每个任务的产出

#### Produces
- `cdd-engine` **minor**，由 `.changeset/p46-round-end.md` 承载（记录新增两个可选键 · 报文变化 · 状态词新增成员 · 四条材料能力）
- `kairos` **minor**，由 `.changeset/p46-output-contract.md` 承载（`cdd-dev` 的 `**Output contract**` 子句 · 两条问句注册 · `skill-anatomy` 的 id 数组 pin）—— Task 9 动的是随包发货的 skill 文件，这一条是义务而不是「若需」

#### Steps
- 变更集描述消费者可见面 — checkable: 每条 changeset 点名「新文档不再带 / 新记录新增 / 报文如何变」
- 变更集点名载体三态收紧的四处后果 — checkable: `.changeset/p46-round-end.md` 里那一段写出「胶囊的 `handoff:` 格由显式缺席变成真实路径 · 板面产物清单多一行 · 孤儿面少一条 · fix 轮请求载体的坐标解得出来」，并写明「载体不在盘上仍是缺席、旧记录不回填」—— 四处读侧各是一句读出后的后果，不是一个数的枚举
- 随行治理变更的两处记录 — checkable: 宪章 P46 的收口行记成「随行治理变更（phase-external · 用户当轮要求 · 未占本相位任何任务验收）」，PR 正文另列一节说明 `AGENTS.md` 那条约定与本相位无关、只是同批入仓；宪章与 PR 正文都不在本计划的写权内，两处由编排者落文，本步只登记
- 两条都是必写项 — checkable: 本相位在 `.changeset/` 新增的文件恰有两条，一条写 `@oscaner-skills/cdd-engine: minor`、一条写 `@oscaner-skills/kairos: minor`；只写前一条时 `@oscaner-skills/kairos` 不进 Version PR
- changeset 点名 #561 的 hotfix — checkable: 那条 `cdd-engine` patch 在册（`16ca36a7` 已单独一条），本相位的 minor 条目与它各说各的一条
- 每条 changeset 点名包名与级别 — checkable: YAML 头里的包名是 `@oscaner-skills/cdd-engine` 或 `@oscaner-skills/kairos`，级别取自 `patch` / `minor`，没有条目越过 `changeset-levels` 的禁列
- 全量验证 — checkable: `pnpm run validate` exit 0，且 `emit:check` 报告 fresh

#### Acceptance
- `pnpm run validate` 绿 · 引擎测试数与臂数一致（每条新臂至少一条测试）
- 成对：每条 changeset 点名包名与级别，且级别不在 `changeset-levels` 的禁列里 —— 把级别写成 `major` 时那个测试必红

#### DependsOn
Task 1, Task 2, Task 3, Task 4, Task 5, Task 6, Task 7, Task 8, Task 9, Task 10

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-01 | 初稿 —— 11 个任务 / 7 波：记录两格（`end` · `docGrowth`）· 派发面交出停止因与日志尾 · 三处空报文收敛 · 胶囊按 `ended` 分派与 `failed` 谓词 · `refusalBody` 穷尽化 · judge 平面结论槽（`PLANE_CONCLUSION` + 一格写进存在性）· `UNREAD` 与 `reason:` 语法 · 语料 row-shape 转义（另三条点名范围外）· 派发契约文档 · 两条写作纪律注册 · 四条材料能力（`refs:` · `reach:` · `doc:` · `hot:`）· changesets 与全量验证。落笔前核过 14 个既有符号与 5 个新建符号（其中 `BoardRenderer` 是我 probe 里的笔误，规格用的是 `BoardView`）。 | [human] · Claude Opus 5 |
| v0.2 | 2026-12-01 | docs-fix 一轮 —— 评审 11 条 blocker 与 8 条 warn 按裁定落文：`RoundLogTail` 两态进 `RoundEnd.logTail`（Task 3 的两条空尾句因此各有落点）· `RoundRecordInit` 与 `recordRound` 的字面量透传两个新格、写点点名 · 停止词到达两个读面（`dispatchViolationsOf` 的硬行取 `end.cause`、`crashedOf` 先读 `end.cause`）· `DispatchFace` 三格（`end` · `doc` · `stop`）与 `failed ⇒ hop === null` 归 Task 4，接线不变式的跳那一格留在 `!failed` 上 · `UNREAD` 的联合声明移进 Task 6（Task 7 只做词表、行集与语法）· `concluded` 的唯一生产者点名、`GitClient` 第六个读与 `refs:` 的五条判定规则进 Task 10 · `brief` 改异步、`doc:` 读记录上的键、`hot:` 的聚合层与行形点名 · 语料测量产物按规则 id 分列并加文本面一栏 · Task 9 的界线枚举与 `implement-wave` 的 `Read` 句纠正 · changeset 点名 #561 的 hotfix。同轮按 notes 收齐措辞：Task 1 的格名清单不再写个数、Task 11 的 Consumes 改成「本任务之前的每个任务」、「规则表仍 31 行」三处改成「不新增一行」、三处签名与 `PreFlightGateName` 的穷尽面按 spec 拼法统一、Task 7 那句 `hot:` 验收移回 Task 10。 | [human] · Claude Opus 5 |
| v0.3 | 2026-12-01 | docs-fix 二轮 —— 评审 5 条 blocker 与 6 条 warn 按裁定落文：`run/advance/lifecycle.ts` 进 Task 4 的 Files，`Lifecycle#faceOf` 的三处写入（`end` 的断言 · `stop` 的推导 · `hop` 的蕴含）与 `DispatchFace.hop` 的 docstring 写成 Task 4 的 Step · `DispatchFace.doc` 那一格从 Task 4 移到 Task 10，Task 4 只留 `end` 与 `stop` · `run/advance/__tests__/advance.test.ts` 进 Task 2 · Task 6 · Task 10 的 Files，`docs/judging/__tests__/criteria.test.ts` 进 Task 6，三任务各加「同批更新类型检查得到的字面量」一条 · `carrierPathOf` 的三态收紧（只有 `missing` 读作缺席）归 Task 2 的 Produces 与 Steps，Task 4 改为引用 · 失败族行字节与显式缺席的臂从 Task 4 移到 Task 7，`commands.test.ts` 按断言分工并进 Task 7 的 Files · `doc: +N/−M` 的打印者归 Task 7（`CapsuleFacts.doc` 与 `Capsule#emit` 落位在摘要格之后）· 三处描述旧形状的注释各归其文件的拥有者 · Task 6 的 `#conclusionOf` 按存在性规则重写并点名 `FindingsCriterion` 的新报文一句、旧句退场 · 记录报文与胶囊 `reason:` 格同一读面 · `reach:` 的名单阈值与总数格式、四支落地与两条成对臂进 Task 10。 | [human] · Claude Opus 5 |
| v0.4 | 2026-12-01 | docs-fix 三轮 —— 评审 4 条 blocker 与 2 条 warn 按裁定落文：`packages/cdd-engine/src/run/index.ts` 与 `packages/cdd-engine/src/surface/render/preview.ts` 进 Task 10 的 Files，`refs:` 表在预览面与 brief 面各印一次、读同一派生写成一步 · `#endNoteOf` 变成 `LifecycleReads` 上的读（`endNoteOf(frame)`），Task 3 的 Files 带上 `reads.ts` 与它的测试，face 的 `stop` 格承载停止词与那句报文、胶囊读 face 不重算 · Task 4 删掉与 `carrierPathOf` 语义重复的那条 `missing` 步 · Task 4 的 `stop` 改成读 `Ledger#crashedOf` 的答案，停止词回落只留一处 · `capsuleRows(null)` 的现实写成空行集、`next: (none)` 归板面且旧行为不动 · Task 11 那条「删掉 changeset 让检查变红」的臂换成点名包名与级别的可红臂。 | [human] · Claude Opus 5 |
| v0.5 | 2026-12-01 | docs-fix 四轮 —— 评审 1 条 blocker 与 3 条 warn 按裁定落文：`StopWord` 由 Task 2 在 `run/ledger/ledger.ts` 一处定义（`EndedCause` 去掉 `completed`，再并上 `round-blocked` 与 `contract-violation` 两个记录面拒绝词），`CrashedRound.cause` 与 `Ledger#crashedOf` 的返回类型随之收窄，Task 4 的 `stop` 格改用它、`reasonValue` 首格不再需要断言 · `CapsuleFacts` 增第三格 `logPath`（值来自 `face.end.logPath`），`Capsule#emit` 把它转给 `capsuleRows`，坐标因此有了到渲染面的路径 · `BriefLanding` 增一格 `refs`，`Run#previewOf` 原样搬它、预览侧不重判在场 · spec 里没有任务承载的那几条臂逐条指派：promotion 不降级归 Task 2、不复活写者与摘要行按 `failed` 归 Task 4、板面不印 `doc:` 归 Task 7、死因可读与报文取日志自己那一行归 Task 3 · 同轮按 notes 收齐措辞：Task 4 那一句「胶囊与板面都读这一格」改成两处共的是同一条回落规则而不是同一个格子。 | [human] · Claude Opus 5 |
| v0.6 | 2026-12-01 | docs-fix 五轮 —— 评审 1 条 blocker 与 6 条 warn 按裁定落文（6 条 warn 里 `DependsOn` 那一条归编排者的结构面，本轮只登记不写）：`packages/kairos/tests/skill-anatomy.test.ts` 进 Task 9 的 Files，id 数组的精确字面量 pin 写成同批的一步 · `Ledger#crashedOf` 的取值写成覆盖全部输入的全映射（「其余一律落 `contract-violation`」，未知 cause 因此不靠 cast 入闭集），Task 2 把 `CrashedRound` 与 `#crashedOf` 的 docstring 同批改写成步 · `endNoteOf(end: RoundEnd)` 改吃 `#book` 刚组好的那一个 `RoundEnd`（帧不带尾，读面因此不吃帧），Task 4 的调用点与 `#book` 的一次尾读同批写 · `run/advance/__tests__/advance.test.ts` 进 Task 1 的 Files，#561 的调用点臂点名宿主 · `BriefLanding` 加三格（`refs` · `reach` · `hot`），brief 字节的组装点与「预览面只搬 `refs`」写成一步 · `DispatchFace.status` 的 docstring 归 Task 4 的步。 | [human] · Claude Opus 5 |
| v0.7 | 2026-12-01 | docs-fix 六轮 —— 评审 1 条 blocker 与 2 条 warn 全按裁定落文：#561 的臂改成 `LifecycleReads#touchedDoc` 的读级单元测试（宿主 `run/advance/__tests__/reads.test.ts`，三条成对：doc 支真 · `planPath` 回落支真 · 别的路径假；git stub 由 `GitClient` 派生、只覆写 `pathsSince`），删掉「`reads.test.ts` 只钉布尔半边 / 可留在那里」两句，路由臂仍留在 `advance.test.ts` 的注入夹具上 · Task 10 的三样材料改为追加在渲染输出末尾、顺序 `refs:` → `reach:` → `hot:` 各成一节，`## Notes` 不再充当锚点（生产路径的 notes 恒为空）· Task 11 的两条 changeset 写成必写项，第二条改名为 `.changeset/p46-output-contract.md` 承载 `kairos` minor，删掉「若需第二条」与属于上一相位的文件名。 | [human] · Claude Opus 5 |
| v0.8 | 2026-12-01 | docs-fix 七轮 —— 评审三条 blocker 与一条 warn 全按裁定落文：`packages/cdd-engine/src/surface/render/__tests__/render.test.ts` 进 Task 2 的 Files，那个 `CrashedRound` 字面量的 `cause` 改成声明的成员 `child-exit`、它 pin 的板面行随之改名，同批写在 Step 里 · Task 5 把 `undefined` 那一支收成**声明的一支**（double-gap 接管的两段 gap 并列，句子的字节落在 `WORDS.refusal.doubleGap`，`surface/words/words.ts` 因此进 Files），`never` 与 throw 只守闭集表达不出的值，成对臂改成「合法输入印声明句 · 伪造 verdict 抛错」· `refs:` 的生产点改为 `LifecycleReads#refsOf(frame)`（扫 `frame.doc`，无目标文档的轮答空表），`BriefLanding.refs` 装它的答案、`Run#previewOf` 原样搬，spec 轮与 wave 轮各一条成对臂 · `#561` 的路由断言改成 `next:` 答 `done`（不是 `review`），成对侧是 `touchedDoc` 答假时答 `review`。规格侧两句待回填：§3.1 的「缺席的 `gate` 落进那个默认支」与 §11 的「`next:` 是 `close`」，回填归编排者。 | [human] · Claude Opus 5 |
| v0.9 | 2026-12-01 | docs-fix 八轮 —— 评审四条 warn 全按裁定落文：`#561` 的路由断言按**路由**写而不按印出的字写（`NextRoutes#nextOf` 的 `route` 格是闭合类、`reason` 格是 `closed-line`，成对断言它不是 `{ kind: "review" }`），印出的字节留实现轮当轮读出（D108）、计划不预先声明，另加一条「不把某个词当 `next:` 行值」的步 · `RoundFinding` 改为**增** `section?` 与 `line?` 两格、`findingsOf` 两格一起抄，读投影那条步改成「载体草稿 → `RoundFinding` → `hot:` 聚合三层逐层可见」 · Task 4 的停止词改从面所经的 seam 读（`LifecycleLedger` 增一格 `crashedOf`，只委托 `Ledger#crashedOf`），「不持有第二份回落」写在 Step 里，Task 2 的 `crashedOf` 仍是回落的家 · `commands.test.ts` 的四类胶囊夹具逐类给处置（① 字节变 · ② 仍红不动 · ③ 仍红但夹具改成判轮 · ④ 必须改），Task 4 的分工步改为指针，四类没有一类无主。 | [human] · Claude Opus 5 |
| v0.10 | 2026-12-01 | branch 轮修 —— 评审五条 warn 全按裁定落文：`hot:` 的**范围邻臂**补进 `packages/cdd-engine/src/run/advance/__tests__/reads.test.ts`（同一 slug 另一条线在同一 `section` 上也命中时它不参与聚合；把记录来源换成板面跨线收集器那一条必红）· 结构腿拒绝的**通道臂**补进 `packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts`（带锚行 · 裸 `cdd <verb>:` 行 · 无 row 的 double-gap 三格），Task 5 的 Files 与 Steps 同批登记 · `.changeset/p46-round-end.md` 补载体三态收紧的四处后果（胶囊 `handoff:` 格 · 板面产物清单 · 孤儿面 · fix 轮请求载体），并写明「载体不在盘上仍是缺席、旧记录不回填」· `#561` 的规格侧欠账写成可照抄的字节（§11 那一句回填成路由断言，§3.1 已由 spec v2.30 回填），回填归编排者 · `AGENTS.md` 那条仓库级约定登记为随行治理变更（phase-external · 用户当轮要求 · 未占本相位任何任务验收），宪章收口行与 PR 正文两处记录归编排者。 | [human] · Claude Opus 5 |
| v0.11 | 2026-12-01 | docs-fix 九轮 —— 评审五条 warn 全按裁定落文：`#561` 的规格侧回填字节改按**已实现的路由断言**写 —— 编辑过 `frame.doc` 的那一轮落在闭合类（判据是 `NextRoutes#onExitSide`：闭合的 doc 线交出的是 `PIPELINE_NEXT` 那一行自己的跳，`routeClosed` 对跳答假）、`hop` 为 `null`、`reason` 是 `closed-line`，成对的反向臂回到 `{ kind: "review" }` 且 `reason` 是 `doc-drift`，未编辑的那一轮就是那次 reopen；回填字节 · Step · Acceptance 三处不再点名闭合类的具体成员 · Task 5 的「规格侧待回填」bullet 删除（§3.1 已由 spec v2.30 回填，不再引用一句已经不在的句子）· Task 9 的派发前界线补成四族（七行带锚 · 两条裸 `cdd <verb>:` 行 · double-gap 那一句与它同走裸锚的理由 · 行腿拒绝），不写个数收尾 · Task 10 的 `hot:` 行形补上实现已在印的那一格 ` · lines <n>[, <m>…]`（一条 `line` 都不带时不出现），两态的 pin 写成一步，「`line` 不进键」那半保留。 | [human] · Claude Opus 5 |
| v0.12 | 2026-12-01 | branch 轮修 —— 评审两条 warn 按编排者的裁定落文：`#561` 的验收侧欠账从「spec 一条」扩成**三处同批回填**，每处字节可照抄 —— spec `### Acceptance criteria` 的「`#561` 的调用点测试在（成对）」一条、宪章 P46 相位行的验收格 ⑮、同一行设计格 ⑮ 的末句；三处一律按**路由 + `reason` 词**写（编辑了 `frame.doc` 的 fix 收口时 `route` 落在闭合类、`reason` 是 `closed-line`；未编辑的那一轮 `touchedDoc` 答假、`route` 回到 `{ kind: "review" }` 且 `reason` 是 `doc-drift`）—— 写成 `next:` 那一行的值的那种旧说法不再出现，行字节仍不进断言 · `.changeset/hotfix-touched-doc-path.md` 的欠账句改成完成时并点名宿主（`reads.test.ts` 的 `touchedDoc` 单元臂 + `advance.test.ts` 的路由对臂）。回填归编排者，本文件的写权只到登记字节。 | [human] · Claude Opus 5 |
| v0.13 | 2026-12-01 | docs-fix 十轮 —— 评审两条 warn 按编排者的裁定落文：Task 8 的 `#### Produces` 与 `#### Steps` 各补两条 —— 测量产物写明**按哪几个规则 id 分别测**（`change-history-row-shape` 归零，`presence` · `cross-doc-chain` · `change-history-version-unique` 三条各自计数不变）与**读数的出处**（哪一列是本相位的实测读数、哪一列是注册时转引的 issue 读数），`#### Acceptance` 那条成对臂因此读得出来 · `LifecycleReads#docGrowthOf` 的声明改成 `(frame: FrameFacts, base: string \| null): Promise<DocGrowthRead>` —— 它 `await` `env/vcs/git.ts#GitClient#diffOf`，与 `brief` 同族；裁定写的类型名是 `DocGrowthAnswer`，树里 `run/advance/lifecycle.ts` 声明的是 `DocGrowthRead`，按树写；`refsOf` 明写同步（答 `string`、不等 git），同批把那条类型字面量步与 `await` 步拆开写（`refsOf` 同步、`docGrowthOf` 与 `brief` 异步，三格不再同组）。 | [human] · Claude Opus 5 |
| v0.14 | 2026-12-01 | **交付行（cdd-close）**：11 个任务 / 7 波全部闭合，波次评审 12 轮 24 条、分支终审 3 轮 7 条，`fix` 轮两次 `rejected` 均正确（结构面 · 编排者的宪章记录）。plan 线 10 轮 65 条。**plan 的两处错误被实现层捕获并回填**：T9 的「派发前界线三族」（spec 要四族）· T4 的验收臂字节与 spec 相反。 | [human] · Claude Opus 5 |
