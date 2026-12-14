---
title: '冻结块纪律：集合随指令值到达编排者，规则回到槽位'
doc-type: plan
date: 2026-12-15
slug: 2026-12-14-frozen-block
base: feat/frozen-block-discipline
---

## Constraints

- **不得倒转依赖方向**：`packages/cdd-engine/src/run/` 下的发运模块不 import `packages/cdd-engine/src/surface/` 下的任何模块。跨界的唯一两种合法形态 —— 在 `run` 侧声明一个一方法的端口由 `surface` 的对象结构化满足，或把成品字节在 `surface` 侧产出后传过去。（`__tests__` 下已有的跨界引用是既有形态，不在本约束内。）
- **渲染面零派生**：`packages/cdd-engine/src/surface/render/` 的任何模块都不读账本、时钟、文档或文件 —— 它只读它已经收到的值。
- **行名是一个值，只声明一次**：声明处是 gate 的行名表（`packages/cdd-engine/src/run/gate/preflight.ts`）；判 `PreFlightGateName` 的每一处都读那个值，渲染面不把该行名拼成字节。**与它共用拼写的另一套词表不在本改动内**：判 `CheckedReading["kind"]` 的判别值、模板键 `cl:plan-freeze`、印文与注释判的不是行名（规格 §A2 的第三类原话「不是本标签的拼写，不改、也不红」），行名一改名它们不跟着动，反之亦然。类型联合成员不构成声明。
- **块列表一种拼法**：`{…}` 的括号与连接只有一处产出。
- **消费面纯净**：两份 `SKILL.md` 的纪律正文只许点消费者能观察到的东西，不许点引擎源码路径、注册表名、类成员名、`#private` 方法。
- **记录无摘要**：`docs/kairos/records/**` 不获得任何 digest 或闸。

### Task 1: 派生从三处可达，集合随指令值传递（不印、不命名）

#### Objective
把冻结集的派生从「只吃 `FrameFacts` 的私有方法」变成一次 frame-free 的**纯派生**（**入参三项** = 目标类型 + 被判文档的文本 + 已闭合波次行；体内没有 I/O），让每一处调用点都调它 —— 成员逐处点名、不写数目：`preflight()` · `dispatchFrame()` · `AdvanceReads#hopOf()` · board 的装配行（实现若把前两处改道去读 `hopOf` 的值，成员随之减少，那条选择写在第 3 步）。**闸门是一句类型判断**：目标类型是 `plan` ⇒ 派生，否则空集。文本源仍是**被判文档**（`plan` 目标上它就是计划文本）：不新增**读面** —— 每一处调用点各自从自己已持有的读面取被判文档的文本，派生本身不读文件，§D1 条件 2 不破；空集也不再靠「spec / charter 的骨架里恰好没有任务块」这个偶然成立，而由类型判出来，规格面因此不需要交回 backfill —— §D1 的三条空集来源与 §D2「规格面的集合按构造恒空」在这个判断下都为真。三项不是两项：类型那一格既承载 §D1 的「该轮不是 doc-shape ⇒ 空集」（非 doc-shape ⇒ 非 `plan`），也承载「是 doc-shape 但不是 `plan`」这一格（`phase-spec` / `single-spec` / `charter` 目标上即便带着一份有任务块的计划也为空），另外两格表达不了它。本任务把集合挂到「下一条指令」自己的值上 —— 每一位产出 `next:` 行的路径都是生产者，board 路径在其内（它不是唯一一位：capsule 与两条 refusal 走 `AdvanceReads#hopOf`）。本任务不印任何字节、不引入行名。

#### Files
- Modify: packages/cdd-engine/src/run/advance/reads.ts
- Modify: packages/cdd-engine/src/run/advance/next.ts
- Modify: packages/cdd-engine/src/run/index.ts
- Test: packages/cdd-engine/src/run/advance/__tests__/reads.test.ts
- Test: packages/cdd-engine/src/run/advance/__tests__/advance.test.ts

`bin.ts` 不在本任务的写面里：`AdvanceReads` 已持有 `pipeline` 与 `ledger`，集合由切片内的装配处填入，不需要新增构造参数。

#### Consumes
- 规格锚：§D1 条件 2（board 路径必须同时是生产者 —— 同一次派生既喂派发面、也喂那条指令值，不另算一份；「让同一次派生可从两处调用」的形态由计划选）· §D1 条件 1（值随指令走；四个渲染面只读它们已经收到的值，不读账本 · 时钟 · 文档 · 文件）· §D1 条件 4（不得倒转依赖方向 —— 本任务只碰 `run/` 内的模块，跨界不在本任务）· §D1「空集不印」的三个来源（该轮不是 doc-shape · 文档没有任务块 · 没有已闭合波次覆盖其中任何一块）—— 三者各由派生的一项入参承载：类型闸门（非 `plan` ⇒ 空集，蕴含「非 doc-shape ⇒ 空集」）由**目标类型**格、无任务块由**被判文档的文本**格、无已闭合波次由**波次行**格 · §D1.4 来源措辞（判据是「已派生的冻结集非空」，不是「目标文档声明了冻结块」）· §D1 不可读那一格（守卫记在 frame 组装处，本任务不另立判据）· §A1 主臂与配对臂所需的值
- 前序交付：无（`DependsOn: none`）
- 树上的符号：`AdvanceReads#frozenOf`（`packages/cdd-engine/src/run/advance/reads.ts`，私有、只吃 `FrameFacts`；它是本任务要换成的那一个派生 —— 落地后它在 `reads.ts` 里变成导出的纯派生 `frozenSetOf`（见 `Produces`），拿 `FrameFacts` 的那一形态不再存在；它把「非 doc-shape」与「文档读不出」两种情形一并挡掉 —— 前一半是 §D1「非 doc-shape ⇒ 空集」那条来源的载体，本任务把它换成**类型闸门**（非 `plan` ⇒ 空集），后一半（文档读不出）留在原处；它读**被判文档**的文本，未闭合由 `line.planTasks === null` 判，波次行取自账本的 `waveLines()`；今日的调用点是 `preflight()` 与 `dispatchFrame()`，两处都拿得到 `FrameFacts` 的三格；落地后的调用点逐处点名、不写数目：`preflight()` · `dispatchFrame()` · `AdvanceReads#hopOf()` · board 的装配行）· `AdvanceReads#hopOf`（今日只是 `Pipeline#hopOf(frame.pipeline)` 的转发，返回的 `NextHop` **不携带**该集合；它是 capsule 与两条 refusal 的取值处，另加 `preflight()` 的 `nextHop`，且它自己也是 `this.hopOf(frame)` 的调用 —— 本任务让它的返回值携带同一集合，于是它也是生产者之一（第 3 步），不再是「只转发、不携带」的那一位；`preflight()` 那一份进 verdict 的 `next` 格，由 `refusalDetails` 印成 route refusal 行）· 第三位 `hopOf?.(frame)` 读者是 `run/advance/lifecycle.ts#lineRefusalOf`（把 hop 交给 drift station，经 `drift.hop ?? hop` 印出）—— 四个渲染面里只有 board 不经它）· `PipelineInput` 不带文档字节（`pipeline.ts` 头注释写「The plan is never read here … zero filesystem read」）· `NextHop`（`next.ts`，装配点是 `nextOf`）· `FrameScene` 的并排两格：`doc`（被判文档的路径 —— 每一处调用点用它从自己已持有的读面取到被判文档的文本）与 `planText`（计划的文本；本任务**不**以它为源，`--spec` 面上它不是被判文档），`FrameFacts extends FrameScene` 故每一处调用点都拿得到 `doc` 与 `type`；board 路径必须也拿得到这两格，§D1 条件 1 的读面禁令下不新增**读面** —— 每一处调用点各自从已持有的读面取被判文档的文本（board 那一面今日已给出它：`LifecycleReads#docText(frame)`，不需要按路径读的新读面），派生本身无 I/O；接线由第 3 步在树下读出 · board 的 `next` 行装配在 `run/index.ts#rowsOf`（`{ kind: "next", hop: this.#pipeline.hopOf(scene.pipeline) }`）· `Pipeline` 的构造点在 `packages/cdd-engine/src/bin.ts`

#### Produces
一次 frame-free 的纯派生，**导出的符号写死为 `frozenSetOf`**（`packages/cdd-engine/src/run/advance/reads.ts` 的一个导出：入参 = 目标类型 + 被判文档的文本 + 已闭合波次行，体内无 I/O），以及指令值上的一个**可选**冻结集字段（空集时该字段缺席，与「空集不印」同一判据）；两者都是本切片对外的门，实现模块不出门。符号名是计划写死的、不是实施轮的自由选择：第 1 步与第 3 步的普查都以它为判据的主体，而一个可改名的主体会在改名后命中为零、「未归类为空」照旧通过。

#### Steps
- 派生成一次 frame-free 的**纯派生**，符号写死为 `frozenSetOf`（`packages/cdd-engine/src/run/advance/reads.ts` 的一个导出），**入参三项**（目标类型 · 被判文档的文本 · 已闭合波次行），**体内没有 I/O**，闸门是「类型是 `plan` ⇒ 派生，否则空集」—— 条件读作「该符号存在且是纯函数（体内无 I/O），且闸门写在它的体内」，不是「某一处私有方法被改写」；文本源不改，仍是被判文档（`plan` 目标上它就是计划文本），取文本的是调用点 — checkable: `rg -n 'readRel\(' packages/cdd-engine/src/run/advance/reads.ts` 的每一命中归下列闭类之一、未归类为空：**搬出派生体的那一处读**（派生读被判文档的文本 —— 本任务把这次读移到调用点，改动后在派生函数体内为零，`readRel(` 与 `docText(` 同判）· **同一文件的另一种读**（reviews 路径 · artifacts 预览 · 终态检查这些既有的读法，不属于本改动）· **定义行本身**（`#readRel(rel)` 的签名与实现，不改）；`rg -n 'planTasks === null' packages/cdd-engine/src/run/advance/reads.ts` 的每一命中归下列两类之一、未归类为空：**在派生体内**（未闭合的判据就是这一格，**不得**换成 `LedgerFacts.closedWaves` 或 `LinePhase#waveClosedAt`：派生自己的注释点名 —— 重算的波次会把块翻回可改状态、洗白冻结拒绝的那次编辑）· **在别的过滤里且不属于本改动**（`#ledgerFactsOf` 的 `snapshots` 过滤里那一处：它判的是「这一波还没闭合就不进快照」，改它会把未闭合的波次写进快照）；调用点普查 `rg -n 'frozenSetOf' packages/cdd-engine/src/run --glob '!**/__tests__/**'` 的每一命中归下列两类之一、未归类为空：**定义**（本任务新写的那一个导出，恰一处）· **调用点**（三格各从该处已持有的读面取：类型格与 `doc` 在 `FrameScene` 上、被判文档的文本由该处自己的读面给出、波次行格取自账本的 `waveLines()`）—— 调用点逐处点名、不写数目：`preflight()` · `dispatchFrame()` · `AdvanceReads#hopOf()`（第 3 步已把它列为生产者）· board 的装配行（那一处的接线由第 3 步补）；实现若让前两处从 `hopOf` 返回的值上取集合，成员随之减少，那条选择写在第 3 步；`reads.test.ts` 的本地 helper（`frozenOf(wired, doc)`）把 `type` 硬写成 `"plan"`，它的臂随之改写成传三格；「非 `plan` 的目标 ⇒ 空集」这一格由评审读派生体内对目标类型的判断，第 4 步的 ⑤ 臂只判「空集不印」（同一夹具上今日与改动后都为空）；闸门的位置另由 `rg -n 'isDocShape' packages/cdd-engine/src/run/advance/reads.ts` 在派生体内为空判住 —— 类型判断不借用 doc-shape 的短路
- 在指令值上增冻结集字段，由该值的组装处填入 — checkable: `git grep -n 'frozen' packages/cdd-engine/src/run/advance/next.ts` 只命中该字段与它的注释；`rg -n 'frozen' packages/cdd-engine/src/run/advance/pipeline.ts` 无输出 —— 集合由组装处填入、不经 `pipeline.ts`（该文件不在本任务 `Files` 内，「零文件读、不读计划」的不变量不破）。条件读作「每一位产出 `next:` 行的路径，其指令值都携带本次派生的集合」，不是「在某个函数的某一行填」。该字段取**可选**（空集时缺席，与「空集不印」同一判据），所以既有构造该值的位置不必改动；代价是「形状改动会红掉所有构造点」这条不能拿来当覆盖判据，于是覆盖由普查判：`rg -n 'reason: NEXT_HOP_REASON\.' packages/cdd-engine/src --glob '**/__tests__/**'` 的每一命中是构造该值的位置，逐处归「随形状改动同步」与「不受影响」两类、未归类为空；若有一处必须改动而它不在本任务 `Files` 内，退回计划而不就地扩大写面
- 每一位产出 `next:` 行的路径都是生产者，且都取同一次派生 — checkable: `rg -n 'hopOf\(' packages/cdd-engine/src --glob '!**/__tests__/**'` 的每一命中按「是否产出 `next:` 行」归下列闭类之一、未归类为空：**生产者**（产出 `next:` 行的路径 —— 板行的装配处直取 `Pipeline#hopOf`，`AdvanceReads#hopOf` 的转发体让 capsule 与两条 refusal 经它取；改动后两处都携带集合，且引用同一次派生）· **hop 的判读与装配**（`Pipeline#hopOf` 的实现、route→verb 映射、指令值的装配、对同一映射的第三读 —— 不含集合）· **从已收到的值上读 hop**（`preflight()` 经 `AdvanceReads#hopOf` 取，自己那一份进 verdict 的 `next` 格；渲染面从板值上读，不生产、不改）；`rg -nF 'hopOf?.(frame)' packages/cdd-engine/src/run/advance/lifecycle.ts` 的每一命中是读者而非生产者：它把 hop 交给某一行印出（drift station 印 `drift.hop ?? hop` · refusal hop · capsule hop），未归类的读者为空；`rg -n 'kind: "next"' packages/cdd-engine/src/run/index.ts` 的每一命中归两类、未归类为空：类型联合的成员（不改）· 板行的装配处（携带集合）。board 那一处的三格各从该处已持有的读面取（不新增读面）：`FrameScene` 上既有 `type` 与 `doc`（`doc` 给的是被判文档的路径，文本由该处自己的读面取 —— board 路径用的是步骤读面上已给出的那份文本），波次行格取自账本 —— `--plan` 面上被判文档就是计划，`--spec` 面上它是规格，故冻结集空（理由是目标不是 `plan`，不是「读不到计划文本」）；`planText` 不作源，`--spec` 面上它不是被判文档；配对臂（无已闭合波次 ⇒ 空集）不变。实现若选择让 `preflight()` 与 `dispatchFrame()` 从 `AdvanceReads#hopOf()` 返回的值上取集合、而不是各自调一次派生，把这条选择写在这里：成员由第 1 步点名的四处减为「`AdvanceReads#hopOf()` 与 board 的装配行」，生产者的判据不变 —— 判的是「每一位产出 `next:` 行的路径都携带同一次派生的集合」，不是「四处都调派生」
- 补夹具臂 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/advance/__tests__/reads.test.ts src/run/advance/__tests__/advance.test.ts` 五条臂：① 已闭合波次 × 任务块 ⇒ 集合非空（`reads.test.ts` 的值臂）· ② 账本没有已闭合波次 ⇒ 空集（`NextHop` 上该值缺席，对 §D1.4 的来源措辞）· ③ 走 board 装配路径的指令值携带该集合（`advance.test.ts` 的值层面臂；删掉那位生产者即红）· ④ **非 board 的臂**：`AdvanceReads#hopOf(frame)`（capsule 与两条 refusal 取的那一处）的返回值携带同一集合 —— 只填 board 那一处时 ③ 绿而 ④ 红 · ⑤ **非 `plan` 目标的臂**：一个 `phase-spec` 请求（`doc` = 规格，带 `plan: PLAN_REL`；那份夹具计划有 `### Task` 块）在账本有一条已闭合波次时，`preflight()` 交出的冻结集为空、板行 `next:` 的值上也没有该集合 —— 该夹具的规格正文没有任务块，故「读到的文本里有没有任务块」这类闸门在它上面同样得空集：同一夹具上今日与改动后都为空，空集仍是空集（本臂是空集不印的邻居半边，不靠一个在该夹具上不成立的反事实来举证）；`wave` 目标由同一条类型闸门判空（`waveRequest` 同样带 `plan: PLAN_REL`），该文件既有的 wave 板臂不断言 `next:` 行，故这一格目前没有任何一条臂看着

#### Acceptance
夹具计划（含任务块，账本里一条已闭合波次）走 board 的装配路径产出的指令值，其冻结集等于「已闭合波次的任务 id ∩ 计划的块 id」；账本没有已闭合波次时该集合为空 —— 判据是「已派生的冻结集非空」，不是「目标文档声明了冻结块」（§D1.4）。两位生产者（`AdvanceReads#hopOf` 与 board 的装配行）各自产出的值都携带同一集合，只补其中一位时第 ④ 臂红；目标不是 `plan` 时该集合为空 —— `wave` 目标与带 `plan: …` 的 `phase-spec` 目标同判；**类型格由评审读代码判**，判据是派生里存在对目标类型的判断（`plan` ⇒ 派生，否则空集），而第 ⑤ 臂这条 `phase-spec` 目标只判「空集不印」—— 同一夹具上今日与改动后都为空，它是邻居半边，不靠一个在该夹具上不成立的反事实来举证。`preflight()` 交给 `checked:` 行的 `plan-freeze: {3, 7}` 与派发 prompt 的能力句逐字节不变（§A1 配对臂的邻居半边）。判据在值上，不在印出的行上。

#### DependsOn
none

### Task 2: `frozen-block` family 与它的载体、行名的值、三处收缩

#### Objective
在声明面登记 `frozen-block` family 及其载体集，把行名声明成一个值，给两份载体各写一条 `### Frozen block`，并把三处同一不变量的节点散文收缩成指针（每处写清保留什么、移出什么）。本任务不印任何字节。

#### Files
- Modify: packages/cdd-engine/src/docs/identity/skill-anatomy.ts
- Modify: packages/cdd-engine/src/run/gate/preflight.ts
- Modify: packages/cdd-engine/src/run/advance/lifecycle.ts
- Modify: packages/cdd-engine/src/surface/index.ts
- Modify: packages/kairos/skills/cdd-plan/SKILL.md
- Modify: packages/kairos/skills/cdd-dev/SKILL.md
- Test: packages/cdd-engine/src/run/gate/__tests__/gate.test.ts
- Test: packages/cdd-engine/src/surface/__tests__/blocked-gates.test.ts
- Test: packages/cdd-engine/src/surface/render/__tests__/render.test.ts
- Test: packages/kairos/tests/skill-anatomy.test.ts

这份写面的读面覆盖三样，各进写面的理由分别写明：**行名的值与判行名的位置**（`preflight.ts` 的那一处声明，`run/advance/lifecycle.ts` 与 `surface/index.ts` 的比对，以及上面列出的测试里判行名的位置 —— **只有判行名的那些位置改读值**）；**两份 `SKILL.md` 的 `### Frozen block` 纪律正文**（本任务新写的散文，与行名的值无关）；**载体在场臂与收集面的新增读面**（`packages/kairos/tests/skill-anatomy.test.ts`）。判 `CheckedReading["kind"]` 的判别值、模板键与印文属与行名共用拼写的另一套词表，**不改**（Constraints 第三条；理由写在 Task 3 第 1 步）。既有夹具随形状改动同步：`surface/render/__tests__/render.test.ts` 与 Task 3 共写（本任务换字面量，Task 3 至多补一条 `nextValue` 的值合成单元臂），两任务不同波（T3 依赖 T1 · T2）。写面由第 6 步的「字面量普查」核对并经它补充：计划不预列逐行清单（那是一次会过期的分区），判据是普查后**本任务写面内**「行名的位置」这一类为空；落在写面之外的那一处（`route.ts` 的行名位置）由 Task 3 第 1 步交还，本任务计数它、不改它、也不声称它已空。

#### Consumes
- 规格锚：§D2（family 标题 `Frozen block` → `frozen-block` · 载体两份 `cdd-plan` 与 `cdd-dev`、`cdd-spec-writer` 不载 · 声明面在前、散文在后 · 载体集是臂读的那一格）· §D3 `Rule` 四段（形 a 闭包时刻 · 冻结单调 · 块是一整段连续字节；形 b 两条处置、没有第三条；形 c 派发声明的那份集合是一条裁定所能假定的全部；形 d 差异读者的两型路线）· §D3 `Reason`（记录是唯一能举证「曾与交付分歧」的东西）· §D3 `Authority`（`words:plan-freeze:`，带尾冒号，以未经编辑的方式入册）· §D5.2 记录读者两型 · 相位格那条受检的关系不能替指针那一型背书 · §D4 三处的保留半边（`author-plan`：三行形式 · 四种情形 · 记录目录在文档世界之外；两个 `NEXT-LOOP`：本节点自己的读面）与指针写法（点名纪律、不复述）· §A2 载体在场臂 + 收集面读 gate 已声明的行名 · §A2.4 普查口径与三类归类（排除 `__tests__` 与不排除两个口径，规模读数由命令产出）· §A2.5 普查证据 · §A3 三字段逐字节相同（只允许加在臂 (c) 的 fixtures 上）· §A4 消费面纯净 · §A5 三处不再出现复述 · Constraints C6（`disciplineStage: "closed"` 保持）
- 前序交付：无（`DependsOn: none`）
- 树上的符号：`disciplineFamilies` · `authorityMembers` · `disciplineStage`（`packages/cdd-engine/src/docs/identity/skill-anatomy.ts`）· gate 的行名表（`packages/cdd-engine/src/run/gate/preflight.ts` 的 `StructureRow` · `STRUCTURE_ROWS` · payload 联合）· 收集面 `printedWordLabels`（`packages/kairos/tests/skill-anatomy.test.ts`）与它服务的 `SkillAnatomyCheck#authorityMemberProblem`、臂 (b) `appliesToProblem` / 臂 (c) `familyEquality` · 行名的既有比对点：`run/advance/lifecycle.ts` 与 `surface/index.ts` 都持有该行名的比对点（哪一处判行名、哪一处判判别式由第 2 步的普查归类）

#### Produces
family 行 + 载体集字段（family → 必须携带它的技能列表）· gate 行名的**值声明**（供渲染面与收集面读）· 两份技能的 `### Frozen block` 纪律 · 一条载体在场臂 · 三处节点散文的保留半边与指针。

#### Steps
- 登记 family 行与载体集（`Frozen block` → `frozen-block`；载体 `cdd-plan` · `cdd-dev`），并保持 `disciplineStage: "closed"` — checkable: `node -e 'const m = await import("./packages/cdd-engine/src/docs/identity/skill-anatomy.ts"); const a = m.SKILL_ANATOMY; console.log(a.disciplineStage, a.disciplineFamilies["Frozen block"] ?? "absent", a.disciplineCarriers === undefined ? "absent" : [...a.disciplineCarriers["frozen-block"]].sort().join(","))'` 打印 `closed frozen-block cdd-dev,cdd-plan`；今日同一程序体打印 `closed absent absent`（缺格印 `absent`，不解引用也不抛 —— 今日 `disciplineCarriers` 整格还不存在，直接下标会以 `TypeError` 终结，那是基线自己的错、不是程序体的错）—— `disciplineStage` 已是 `closed`，C6 只要求不被顺手改掉
- 把行名声明成一个值，并让收集面读到那份声明 — checkable: `rg -n '"plan-freeze"' packages/cdd-engine/src/run/gate/preflight.ts` 的每一命中按下述四类归一次、未归类为空：**那一处值声明**（本条要求它成为一处可被 import 的值，值声明恰一处）· **类型联合成员**（`| "plan-freeze";` 与 `kind: "plan-freeze";` 这类成员位置，不构成声明 —— Constraints 第三条，合规保留）· **行名的位置**（该行名被承载或被比对的地方，改读那个值）· **判别值的位置**（`CheckedReading["kind"]` 的取值被构造或被判的地方，连同模板键、印文与注释 —— 保留字面量，**不参与**本条判据）；判据是**印行名字节的位置**在改动后为零（即「行名的位置」这一类改动后为空），判别值那一类不参与这个判据 —— 两套域不焊接：行名一改名，判 `CheckedReading["kind"]` 的那一支不静默跟着动；arm (d) 对 `words:plan-freeze:` 绿；收集面是 `printedWordLabels` 读 gate 已声明的行名（新增读面），不是读渲染面印出的字面量
- 两份载体各写一条 `### Frozen block`，`Applies to` 只点本技能的节点 — `Rule` 按 §D3 的四段写（a 闭包时刻 · 冻结单调 · 块是一整段连续字节；b 两条处置、没有第三条；c 派发声明的那份集合是一条裁定所能假定的全部；d 差异读者的两型路线，按 §D5.2：有 charter 的程序是相位 `Record` 格那条**受检的关系**（目标文件必须存在），没有 charter 的程序是 `docs/kairos/records/<slug>.md` 与规格、计划之间的双向指针，相位格不能替指针那一型背书），`Reason` 写 §D3 那一句（记录是唯一能举证「曾与交付分歧」的东西），`Authority: words:plan-freeze:`（带尾冒号，与 `words:status:` 同形）— checkable: `rg -c '^### Frozen block' packages/kairos/skills/cdd-plan/SKILL.md packages/kairos/skills/cdd-dev/SKILL.md` 每份载体恰一处；`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 通过 —— 臂 (c) `familyEquality` 比较三字段逐字节、臂 (b) `appliesToProblem` 判 `Applies to`；`diff <(awk '/^### Frozen block/{f=1;next} /^#{2,3} /{f=0} f' packages/kairos/skills/cdd-plan/SKILL.md | rg '^- \*\*(Rule|Reason|Authority)\*\*') <(awk '/^### Frozen block/{f=1;next} /^#{2,3} /{f=0} f' packages/kairos/skills/cdd-dev/SKILL.md | rg '^- \*\*(Rule|Reason|Authority)\*\*')` 无输出
- 三处各收缩成指针，每处写清保留与移出 — `cdd-plan` 的 `author-plan` `Do`：保留三行形式（`delivered-as:` / `planned:` / `built:`，一字段一行）· 四种情形（空 · 不变 · 一对多 · 缺字段）· 记录目录在文档世界之外，移出不变量与两条处置；`cdd-plan` 的 `NEXT-LOOP` `Do`：保留本节点怎么读引擎的 `next:` 面与文档面修复的指针，移出两条处置的枚举与「never brought into line with what was built」；`cdd-dev` 的 `NEXT-LOOP` `Exit`：保留本节点怎么读出下一步，移出处置枚举与「never by reopening the wave」；三处指针同形（点名 `Frozen block`，不复述）— checkable: 段外零复述 —— `awk '/^### Frozen block/{f=1;next} /^#{2,3} /{f=0} !f && /two dispositions and no third|never brought into line with what was built/{n++} END{print n+0}' packages/kairos/skills/cdd-plan/SKILL.md` 为 **0**，对 `cdd-dev` 跑同一命令也把 `never by reopening the wave` 计入，为 **0**；保留半边在场 —— `rg -c 'delivered-as' packages/kairos/skills/cdd-plan/SKILL.md` 与 `rg -c 'empty \(no difference\)|one-to-many|missing field' packages/kairos/skills/cdd-plan/SKILL.md` 均 ≥ 1
- 补载体在场臂 — checkable: 删掉 `cdd-dev` 的那条纪律后 `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 红，原树绿
- 做一次拼写普查（§A2.4 的口径、§A2.5 的证据），读数由命令产出并写进 disposition，判据是归类后**未归类为空**（正文不写计数：一个数一旦成了判据，实施者就会去满足那个数而不是那个条件） — checkable: **（i）出现普查**：`rg -n 'plan-freeze' packages/cdd-engine/src` 与加 `--glob '!**/__tests__/**'` 的两个口径各跑一次，规模读数写进 disposition；两个口径下每一处出现逐处归四类（那一处值声明 · 行名的位置 · 类型联合成员 · 判别值的位置 —— 后者含模板键、印文与注释）：第一类是全篇唯一的那一处声明，第二类在本任务写面内改读那个值（写面之外由 Task 3 交还的那一处不改，也不计入本任务的「已空」），第三类与第四类不改也不红，测试内的两种读法各归一类、不另立第五类。**（ii）字面量普查**：`rg -n '"plan-freeze"' packages/cdd-engine/src` 的命中逐处归同样四类 —— 那一处值声明 · 类型联合成员（Constraints 第三条：类型联合成员不构成声明，合规保留）· **行名的位置**（该行名被承载或被比对的地方，改读那个值，改动后这一类为空）· **判别值的位置**（`CheckedReading["kind"]` 的取值被构造或被判的地方，连同模板键 `cl:plan-freeze`、印文与注释 —— 判的不是行名，不改也不红，理由见 Task 3 第 1 步）；「行名的位置」这一类**在本任务写面内的逐条并入本任务 `Files`**（行号不预列、由这次普查给出），落在写面之外的那一处（`route.ts` 的行名位置）记成「由 Task 3 第 1 步交还的一处」—— 本任务不改它、也不声称它已空，那一处的「印行名字节为零」由 Task 3 的验收判。判据是普查后未归类为空、且本任务写面内「行名的位置」这一类改动后为空 —— 不给一条 `--glob` 的「无输出」命令：保留的那两类本来就留着命中，`--glob` 滤不掉按语义分的类。**（iii）交还清单**：`packages/cdd-engine/src/surface/render/route.ts` 里该标签的每一处出现按 Task 3 第 1 步的两类归一次、未归类为空 —— **行名的位置**（由 Task 3 第 1 步交还：那处改读声明的值）· **判别值的位置**（不改，理由写在 Task 3 第 1 步）；该文件「把该标签拼成字节的位置为 0」这条判据由 Task 3 的写面判定，本任务只交出这份清单、不声称已空
- 消费面纯净（§A4） — checkable: `pnpm -C packages/kairos exec vitest run tests/grep-sweep-regression.test.ts` 绿；新增纪律正文零引擎源码路径、零类成员名

#### Acceptance
臂 (a)(b)(c)(d) 全绿；载体在场臂在「删一份载体的条目」时红、在原树上绿；`disciplineStage` 仍为 `closed`；`preflight.ts` 里该标签的每一处出现都落在「那一处值声明 / 类型联合成员 / 行名的位置 / 判别值的位置」四类之一，值声明恰一处、行名的位置改动后为空（印行名字节的位置为零），判别值的位置不参与这条判据；本任务写面内行名的位置这一类改动后为空（`lifecycle.ts` 与 `surface/index.ts` 改读值，三个测试同）；**写面之外只有一处** —— `route.ts` 的 `case "plan-freeze":` 按本计划的归类是行名位置，普查把它记成「由 Task 3 第 1 步交还的一处」，本任务不改读、也不声称已空（那一处的「印行名字节为零」由 Task 3 的验收判）；判别值的位置保留并写明理由；三处节点散文的段外复述为零、`author-plan` 的四种情形与三行形式仍在场；两条普查的读数（由命令产出）与逐处归类写进 disposition 且未归类为空；纪律正文零命中引擎源码路径与类成员名。

#### DependsOn
none

### Task 3: 四个渲染面印那一格，行名与拼法各一处

#### Objective
让四个渲染面把它们已经收到的集合印成行末的括号句，行名读 Task 2 声明的那个值，` except blocks {…}` 整句由词层一个导出产出成品字节、块列表的 `{…}` 仍由既有那处产出且契约不动（跨依赖方向取「成品字节」型，见下第二步）；并给两个包各一条 `minor` changeset。

#### Files
- Modify: packages/cdd-engine/src/surface/render/route.ts
- Modify: packages/cdd-engine/src/surface/words/words.ts
- Modify: packages/cdd-engine/src/run/dispatch/values.ts
- Modify: packages/cdd-engine/src/run/advance/reads.ts
- Modify: packages/cdd-engine/src/bin.ts
- Test: packages/cdd-engine/src/run/advance/__tests__/advance.test.ts
- Test: packages/cdd-engine/src/run/dispatch/__tests__/dispatch.test.ts
- Test: packages/cdd-engine/src/surface/render/__tests__/render.test.ts
- Create: .changeset/frozen-block-discipline.md

倒数第二个 `Modify`（`run/advance/reads.ts`）是 Task 1 的文件；`bin.ts` 不在任何任务的既有写面里，本任务只在它的 `Boot.wordingOf` 返回对象上增一格（`StationWording` 的新成员）。本任务只需在 `#sceneOf` **换**的那一格与 `Boot.wordingOf` **增**的那一格上写入；`reads.ts` 与 Task 1 不同波（T3 依赖 T1），共写合法，不留给读者自己推（同 `advance.test.ts` 的处置）。两个测试文件进写面的理由：`dispatch.test.ts` 进写面因为它填 `DispatchSceneFacts` 的那一格 —— **换格**后既有夹具改填新格，而它断言的那句能力句字节不变；`render.test.ts` 由 Task 2 先换字面量，本任务至多补一条 `nextValue` 的值合成单元臂。

#### Consumes
- 规格锚：§D1 条件 1（四个渲染面只读已经收到的值，不读账本 · 时钟 · 文档 · 文件 —— `route.ts` 头注释已立此禁）· §D1 条件 3（行名只声明一次且必须是值；渲染面既不写 `"plan-freeze"` 字面量，也不自己拼括号与列表）· §D1 条件 4（不得倒转依赖方向；本任务取「整句在词层产出成品字节」那一型 —— 端口那一型不在本任务写面内）· §D1 一处合成点与不新增入参（值由 `nextValue` 产出，`next: ` 前缀由各面的成对行加冠）· §D1 四位读者都印 · §D1 空集不印 · §A1 主臂（整行 `toEqual`，`toContain` 不再接受；集合没串进指令值时必须红）与配对臂 · §A1.4 `render.test.ts` 至多留一条 `nextValue` 的合成单元臂、不判串联 · §A2.5 手写块集合那半（`route.ts` 拼字节 0、派发槽不再自己拼块集合）· Constraints 第二条（渲染面零派生）· 第四条（块列表一种拼法）
- 前序交付：Task 1 的指令值字段（`NextHop` 上的冻结集）· Task 2 的行名值声明（供渲染面 import）
- 树上的符号：`RouteRenderer#nextValue` / `#capsuleRows` / `#boardPair` / `boardRows` / `refusalDetails` / `lineRefusalText`（`packages/cdd-engine/src/surface/render/route.ts`，`surface/index.ts` 只转发）· `Words#checkedPlanFreeze`（`packages/cdd-engine/src/surface/words/words.ts`，只产 `{3, 7}` 的括号与连接）· `FROZEN_BLOCKS` 槽（`packages/cdd-engine/src/run/dispatch/values.ts`，自己拼块集合 —— 本任务改成接收成品字节）· `DispatchSceneFacts`（`values.ts`）与它的装配处 `reads.ts#sceneOf`（今日填入的是块 id 数组那一格；本任务**换格**：那一格的值换成成品字节，旧格与填它的一处一并消失）· 已在场的 `StationWording`（`reads.ts`，由 `bin.ts` 的 `Boot.wordingOf` 用一个已构造的 `Words` 实例填充）

#### Produces
四个渲染面的同一个括号句（`(plan-freeze: {3, 7})`）· `FROZEN_BLOCKS` 槽与行名共用的那一处拼法（块集合与尾缀的产出点只剩词层一处）。

#### Steps
- 在值的合成处接入括号句，读值上携带的集合，不新增入参；`route.ts` 里该标签的每一处出现按**两类**归一次、未归类为空 —— **行名的位置**（判 `PreFlightGateName` 的地方，改读 Task 2 声明的值）· **判别值的位置**（判 `CheckedReading["kind"]` 的地方，属与行名共用拼写的另一套词表，保留字面量并在此记下理由 —— 两套域不焊接，行名一改名，判 `CheckedReading` 的那一支不静默跟着动；`run/advance/lifecycle.ts` 里同形的判别式同此处置）。本计划取规格 §A2 那一半，不取 §D1 条件 3 的字面读法（§A2 的原话是「把该标签**拼成字节**的位置为 0」，而这两类都是判别、不产字节：字节由词层产出，见第二步） — checkable: `rg -n '"plan-freeze"' packages/cdd-engine/src/surface/render/route.ts` 的每一命中都落在这两类之一、未归类为空；该文件把该标签拼成字节的位置为 0；`nextValue` 的签名零增参（`git diff` 里该函数首行不出现新形参）
- ` except blocks {…}` 整句由词层的**一个导出**产出成品字节，`checkedPlanFreeze` 的契约不动 — 条件是两件：词层有一个导出，产出的正是 ` except blocks {3, 7}` 整句；`checkedPlanFreeze` 仍只产 `{…}` 的括号与连接（方法体逐字节不变）。原因是 `checked:` 行读的正是那个裸列表（`route.ts` 里那条 `checkedPlanFreeze(reading.blocks)` 印成 `  plan-freeze: {3, 7}`）：一份输出被两处需要成两种形状时，第二种形状由第二个导出组合前者，不改第一个的契约；函数名归实施轮。`values.ts` 不再拼块集合，改为接收该字节；承载是 `DispatchSceneFacts` 的**换格** —— 那一格的值从块 id 数组换成成品字节，由 `reads.ts#sceneOf` 填入，**不新增第二格、不留旧格兼容**：旧格连同填它的那一处、以及随该格改填的既有夹具一并消失；字节经已在场的 `StationWording` 接口传过去（`bin.ts#Boot.wordingOf` 里已有一个 `Words` 实例，只在该返回对象增一格 —— 不新增构造参数、不新开端口）。理由：这句是消费者可见的字节（子轮 prompt 里的能力句），而词层就是发运字节的家；端口那一型只把一个 `{…}` 搬过界、把那半句话留在 `run` 侧，反而让「一种拼法」分成两处 — checkable: `rg -n 'except blocks \{\$\{' packages/cdd-engine/src --glob '!**/__tests__/**'` 命中 1 行且落在 `packages/cdd-engine/src/surface/words/words.ts`，`rg -c 'except blocks \{\$\{' packages/cdd-engine/src/run/dispatch/values.ts` 为 **0**；换格闭合跟著查：`rg -n 'frozenBlocks' packages/cdd-engine/src` 的每一命中归下列三类、未归类为空：**`DispatchSceneFacts` 上承载块 id 数组的那一格**及其声明 · 填入 · 读取 · 填它的夹具（改动后这一类为空 —— 判的是「那一格不再存在」，不是「全引擎只剩一处引用」：派生仍只有一处，其余承载不改）· **同一派生的第二个承载**（`run/advance/lifecycle.ts` 从 `checked:` 行的 `plan-freeze` 读法上取同一份集合供输出检查判冻结违约：它读的是门已声明的读法，不重算、不属旧格，本改动不动它，理由逐处写进 disposition）· **与本改动无关**（若有，写明理由）；判那一格是否真的没有读者，不靠把命中数一遍；`checkedPlanFreeze` 的契约由两处读数判：`rg -n 'checkedPlanFreeze' packages/cdd-engine/src/surface/words/words.ts` 命中的方法体仍是 `` `{${blocks.join(", ")}}` `` 一行、无尾缀，且 `pnpm -C packages/cdd-engine exec vitest run src/surface/render/__tests__/render.test.ts` 里那条「renders the plan-freeze row's declared block set, byte for byte」臂的 `toEqual(["checked:", "  plan-freeze: {3, 7}"])` 逐字节不变、仍绿；字节不变的另一半在派发槽：换格后 `pnpm -C packages/cdd-engine exec vitest run src/run/dispatch/__tests__/dispatch.test.ts` 绿 —— 夹具改填新格，`expect(frozen.FROZEN_BLOCKS).toBe(" except blocks {3, 7}")` 与空集一行两句断言字节不变
- 印点普查：把 ` except blocks` 的每一处出现归类，未归类为空 — checkable: `rg -n 'except blocks' packages/cdd-engine/src` 的每一命中归三类、未归类为空：**成品字节的产出点**（改动后只剩词层一处，派发槽那一类为空）· **注释与散文**（不产字节、不改）· **断言它的字面量**（换格后字节不变）；断言类所在文件逐条并入本任务 `Files`；只断言 `DispatchValuesRecord` 的键、自己不写成品字节的那一处是一个写明的例外 —— 槽名与字节都不动，故**不进 `Files`**，这是普查的结论而不是遗漏
- 四个面同印，主臂只一条（§A1）：board 行 · capsule 行 · 两条 refusal 行都读同一条指令值上的集合，而值的生产者是两位（board 的装配行与 `AdvanceReads#hopOf`，由 Task 1 的臂判：第 ③ ④ 条判生产者；第 ⑤ 条只是「非 `plan` 的目标不携带集合」的邻居半边，今日与改动后都为空，类型格本身由评审读派生体判）—— 本任务判的是印：集合进了指令值、`nextValue` 接上括号句之后四位都印 —— 因此不单独构造 hop 去判，只写生产路径臂 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/advance/__tests__/advance.test.ts`；该臂从板命令自己的 `next:` 行出发，`toEqual` 一整行（既有文本 + 一个空格 + `(plan-freeze: {3, 7})`），`toContain` 不再接受；集合没被串进那条指令值、或板面没拿到它时必须红；配对臂去掉已闭合波次 ⇒ 整行与今日逐字节相同。生成侧（只填一处生产者）不在这里重判，那是 Task 1 的臂管的
- `render.test.ts` 至多补一条 `nextValue` 的合成单元臂，不判串联（§A1.4） — checkable: `rg -c 'nextValue\(' packages/cdd-engine/src/surface/render/__tests__/render.test.ts` 的增量 ≤ 1，且新增行里不出现 `{ kind: "next", hop: ` 这类自造板值 —— 该文件的 `next:` 行全由测试自造（规格 §A1 已实测并记为若干处板值字面量与成批的自造 `NextHop` 喂入），那是主臂禁止的形态；判据是「新增的臂不得自造 hop」，不靠一个数去认它
- 写 changeset — checkable: `git ls-files .changeset/frozen-block-discipline.md` 落地前为空（`Create:` 的失败形是一个命中），落地后 `rg -c '"@oscaner-skills/(cdd-engine|kairos)": minor' .changeset/frozen-block-discipline.md` 的命中里 `@oscaner-skills/cdd-engine` 与 `@oscaner-skills/kairos` 各有一行 `minor`，两个包名都不缺、也不多出第三个包名

#### Acceptance
`pnpm run validate` 退出 0；`emit:check` fresh；board 命令在夹具计划上印出 `(plan-freeze: {…})`，在没有已闭合波次的计划上那一行与今日逐字节相同；`route.ts` 里该标签的每一处出现都落在「行名的位置」（改读声明的值）与「判别值的位置」（保留字面量并写明理由）两类之一、未归类为空、且把该标签拼成字节的位置为 0；` except blocks {` 的产出点唯一且在词层、派发槽里为空；`checked:` 行的 `  plan-freeze: {3, 7}` 与派发槽的能力句 ` except blocks {3, 7}` 逐字节不变（`checkedPlanFreeze` 的契约不动；`dispatch.test.ts` 的夹具只换格，断言不改）；两位前序写面各被本任务写入一次（`reads.ts#sceneOf` 换的那一格与 `bin.ts#Boot.wordingOf` 增的一格），均在 Task 1 之后。

#### DependsOn
Task 1, Task 2

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-15 | 初稿：三任务两波 —— 派生与传递 · family 与收缩 · 印点与拼法；依赖 edges 让 T3 落在 T1 · T2 之后 | kang |
| v0.2 | 2026-12-15 | 第 1 轮计划评审七条全数落地（F1–F7）。F1 四条 checkable 的期望值重算：`preflight.ts` 的判据改为「值只声明一次」（字面量 8 → 3，两处类型联合成员合规保留）· `cdd-dev` 的 `never by reopening the wave` 收缩后为 0 · `route.ts` 的 `"plan-freeze"` 为 0 · 删掉「`surface/__tests__` 覆盖四个面」那条（归 §A1 主臂）。F2 `Task 1 · Consumes` 按树改写：`#frozenOf` 的调用点是 `preflight()` 与 `dispatchFrame()`，`hopOf` 只是转发、不携带集合，指令值一侧因 `PipelineInput` 无文档字节而无生产者；Objective 改为「从第三处（board 路径）调用」。F3 按裁定取「成品字节」型：` except blocks {…}` 由词层一处产出，经 `DispatchSceneFacts` 传给 `values.ts`，写进第二步并补 `Files` 与 `Consumes` 的落点。F4 三处收缩改为逐处并列保留与移出。F5 三处 `Consumes` 恢复「规格锚 / 前序交付 / 树上的符号」三段，13 条无落点成员各归一个任务。F6 五条不可执行的 checkable 给出命令与期望值（`node -e` 程序体 · `diff` 的两个文件名与段抽取 · `git show HEAD:` 取改动前 · `waveLines()` 的单处读数 · `#rowsOf` 的 `kind: "next"` 行）。F7 两处目录展开到模块级，`advance.test.ts` 在 Task 3 显式声明并写出波的后果。 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.3 | 2026-12-15 | 第 2 轮计划评审六条全数落地（F1–F6），步骤重写成「条件 — checkable: 命令」。F1 hop 的生产者按树写全：board 的装配行之外，`AdvanceReads#hopOf` 是 capsule 与两条 refusal 的取值处，条件是「每一位产出 `next:` 行的路径都携带集合」，并补一条非 board 的值臂（只填 board 一处时红）。F2 `checkedPlanFreeze` 的契约不动：整句由词层的第二个导出产出，`checked:` 行的裸列表与 `render.test.ts` 的字节臂作判据。F3 两个任务各补一条普查步骤（字面量类逐条并入 `Files`，判据是普查后该类为空）；Task 2 补 `lifecycle.ts` · `surface/index.ts` 与三个测试，Task 3 补 `dispatch.test.ts` 与 `render.test.ts`。F4 删掉 `waveLines()` 计数与「收进 `#ledgerFactsOf`」，条件改为「入参是（计划文本，已闭合波次行），不读被判文档」，判据是调用点普查与 `planTasks === null` 那一行（不得换用 `closedWaves` / `waveClosedAt`）。F5 点名 board 路径今日手里是 `FrameScene.planText`，派生由此接受计划文本，并写出 `--spec` 面上两路同读的后果。F6 `node -e` 基线改成不解引用的形态（今日印 `closed absent absent`，期望值写在计划里）。 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.4 | 2026-12-15 | 第 3 轮计划评审四条全数落地（F1–F4），四条同源：判据把一个数或一份部分枚举当成了条件。F1 派生读的入参改成三项（目标类型 · 计划文本 · 已闭合波次行），规格 §D1 的三条空集来源逐条落到一格上，`Consumes` 的 `#frozenOf` 锚同步补上第一条短路，第 4 步补 ⑤ 非 doc-shape 臂（`waveRequest` 的 preflight 与板值），`Consumes` 补上第三位 `hopOf?.(frame)` 读者。F2 `planTasks === null` 的判据不再写行数与行号，改为逐处归两类（派生体内 · 别的过滤里且不属于本改动）；同一类扫全篇：`readRel(` · `frozenOf(` · `hopOf(` · `kind: "next"` · `preflight.ts` 的字面量与四处读数一律改成「归类后未归类为空」，读数由命令产出。F3 三处普查按全量命中的类别重写：`readRel(` 的定义行归第三类 · `board.ts` 的两处与 `lifecycle.ts` 的第三位读者逐处归类 · `frame-assembly.test.ts` 断言的是值记录的键、不进写面。F4 行名两分：`case "plan-freeze":` 是 `PreFlightGateName` 的行名判别（改读声明的值），`reading.kind === "plan-freeze"` 是 `CheckedReading` 的判别式（规格 §A2 第三类，不改并写明理由），本计划取 §A2 那一半、不取 §D1 条件 3 的字面读法；`Constraints` 第三条与 Task 3 的验收同步。 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.5 | 2026-12-15 | 第 4 轮计划评审六条全数落地（F1–F6），统辖裁定 R3：普查只给类名、不给成员，分区不出现在计划里。F1 把 `preflight.ts` 的普查改成四个类名（那一处值声明 · 类型联合成员 · 行名的位置 · 判别值的位置），判据改成「印行名字节的位置为零」，判别值那一类不参与，两套域不焊接的理由写在 Task 3 第 1 步。F2 · F3 · F4 · F6 由 R3 吸收：不存在的符号与「今日某行是 X」的句子整句删除；`Files` 注改成「本任务的读面覆盖」，不再声称哪几个文件今日持字面量，并写出各进写面的理由；board 路径的读面换成一句条件（必须拿得到计划文本），不列举成员；`NextHop` 的既有字面量枚举换成构造点普查，字段写死为**可选**（空集时缺席）。F5 `DispatchSceneFacts` 明写**换格**：那一格的值从块 id 数组换成成品字节，不新增第二格、不留旧格兼容，既有夹具随该格改填，并补一条换格闭合普查。同类清扫落全篇：三处 `Consumes` 的坐标级 pin 与成员计数、`route.ts` 与两处印点普查的分区句一律改成类名与条件。 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.6 | 2026-12-15 | 第 5 轮计划评审三条全数落地（F1–F3）。F1 Task 2 的验收限定在自己的写面内：`lifecycle.ts`、`surface/index.ts` 与三个测试改读值，写面之外的 `route.ts` 的 `case "plan-freeze":` 记成「由 Task 3 第 1 步交还的一处」，不改读、不声称已空；第 6 步（i）（ii）（iii）与 `Files` 注改成同一口径，第三条改成交还清单。F2 派生读的闸门从「非 doc-shape ⇒ 空集」改成类型判断「目标类型是 `plan` ⇒ 派生，否则空集」，文本源回到被判文档（`plan` 目标上它就是计划文本），`planText` 不再作源、`--spec` 面不需要交回 backfill，第 ⑤ 臂改成带 `plan: …` 的 `phase-spec` 目标。F3 换格闭合普查的判据从「这份集合只有一个家」收窄成「`DispatchSceneFacts` 上承载块 id 数组的那一格不再存在」：`lifecycle.ts` 的 `#frozenBlocksOf` 单列为同一派生的第二个承载（读门已声明的读法，不重算）。 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.7 | 2026-12-15 | 第 6 轮计划评审两条全数落地（F1–F2），两条都是落地上一轮 F2 时新写进去的。F1 派生读的入参统一成「文本入参」：派生是纯函数（入参 = 目标类型 · 被判文档的文本 · 已闭合波次行，体内无 I/O），三处调用点各自从已持有的读面取被判文档的文本；Objective · `Consumes`（`doc` 格与 board 接线句）· Produces · 第 1 步 · 第 3 步里「路径入参 / 文本仍由派生自己那一处读 / 文档路径格」的措辞一并改掉，第 1 步的 `readRel(` 普查改成「搬出派生体那一类改动后在体内为零」并补「三处调用点各有一处取文本」。F2 第 ⑤ 臂改成配对臂：删掉「闸门写成文本判断会印出计划块的 id」这句在该夹具上不成立的反事实，改为「同一夹具上今日与改动后都为空 —— 空集仍是空集」；验收里「这一句是类型闸门的验收」改成由第 ⑤ 臂这条 `phase-spec` 目标单独判空集。 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.8 | 2026-12-15 | 第 7 轮计划评审两条全数落地（F1–F2），两条都是落地上一轮时新留下的：一个数（「三处」）与一个可改名的普查主体，一处与第 4 步相反的验收断言。F1 把派生写成一个有名字的门：`Produces` 钉住导出的符号 `frozenSetOf`，第 1 步的条件读作「该符号存在且是纯函数（体内无 I/O）」、普查主体从可改名的 `frozenOf(` 换成该符号、「三处」换成逐处点名的成员集合（`preflight()` · `dispatchFrame()` · `AdvanceReads#hopOf()` · board 的装配行）；Objective · `Consumes` 的「三处 / 两处调用点」与「`hopOf` 只是转发、不携带集合」两句同步改掉，第 3 步记下「前两处改读 `hopOf` 的值、成员随之减少」这条实现选择。F2 取 (b)：第 ⑤ 臂保留为邻居半边，删掉验收里「类型闸门由第 ⑤ 臂单独判」与「三项入参少一项就不再判住它」两处断言，改成「类型格由评审读代码判，判据是派生里存在对目标类型的判断，且 `phase-spec` 目标的臂只判空集」；第 1 步与 Task 3 第 4 步里同形的「第 ⑤ 臂钉住类型格」一并改掉。 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
