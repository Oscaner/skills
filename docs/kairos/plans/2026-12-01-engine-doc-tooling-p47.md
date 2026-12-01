---
title: 'P47 · 裁定是材料，不是值：rulings 去结构化 · parent-version 指针退役 · 语料两篇'
doc-type: plan
date: 2026-12-01
slug: '2026-12-01-engine-doc-tooling-p47'
base: develop
---

## Constraints

- **散文不带骨架**：`.rulings.md` 没有固定标题层级、没有必填段落；引擎对它只回答存在与路径。
- **不新增门**：本相位不新增任何判据；「未声明 front-matter 键即红」明确不做。
- **旧文件不迁移（消费者侧）**：消费者工作区里的 `.rulings.json` 与消费者文档里残留的 `parent-version:` 行一律「留着但不再被读」，不写迁移脚本、不做兼容回退。**本仓不是这个处置**：`docs/kairos/**` 里带 `parent-version:` 的那一批由 T3 清空（规格把语料那一行列进退役批，并声明这批清行不移动任何派生版本）。
- **章史不恢复**：宪章 2026-11-18 折走的九条历史行是动机，不是待修项。
- **消费面**：后缀与一条拒收面是消费者可见变化，changeset 记 `cdd-engine` minor（D74）。
- **写权**：任务 id 集与每个任务的 `DependsOn` 集是编排者的结构面，实现与修复轮不得改动。
- **随行治理变更（phase-external）**：`packages/cdd-engine/tsconfig.json` 的 `include` 从 `["src", "vitest.config.ts"]` 扩到 `["src", "tests", "vitest.config.ts"]`（`002e23d8`）随本分支入仓，但**不属于本相位的任何任务** —— 它由用户在本次会话中直接要求（动机是 `tests/support/module-specifiers.ts` 此前只被四个 pin 传递检查），不占任何任务的验收，也不在任何任务的 `**Files:**` 里，因此读它的人不该把它当成本相位评审过的交付面。它的身份由两处记录说出（两处都归编排者，不在本文件的写权内）：宪章 P47 的收口行记成「随行治理变更（phase-external · 用户当轮要求 · 未占本相位任何任务验收）」，PR 正文另列一节说明它与本相位无关、只是同批入仓。

### Task 1: `id` 退役与 disposition 的配对规则

#### Objective
把「finding 的 id」这条格从三处声明里连根退掉（`FINDING` · `RoundFinding` · `RequestedFinding`），并把 disposition 的配对从「按 id」换成一条可判的谓词：键等于该 finding 的一基序号，或等于它的 summary 文本；判据与计数共用同一个谓词。

#### Files
packages/cdd-engine/src/run/dispatch/handoff.ts · packages/cdd-engine/src/docs/judging/completion.ts · packages/cdd-engine/src/run/advance/lifecycle.ts · packages/cdd-engine/src/surface/render/templates.ts · packages/cdd-engine/src/surface/render/__tests__/render.test.ts · packages/cdd-engine/src/run/advance/__tests__/advance.test.ts · packages/cdd-engine/src/run/dispatch/__tests__/dispatch.test.ts · packages/cdd-engine/src/run/dispatch/__tests__/handoff.test.ts · packages/cdd-engine/README.md · packages/cdd-engine/README.zh-CN.md · packages/kairos/tests/presentation-surface.test.ts

#### Consumes
`Handoff.findingsOf` 的 `RoundFinding` 读面、`DispositionsCriterion`、`Lifecycle#capsuleOf` 的 `dispositionCounts`、`surface/render/templates.ts` 的两处 `**Dispositions:**` 与两处 `**Rulings:**` 句。

#### Produces
- `DispositionsCriterion#pairOf(index: number, finding: RequestedFinding, keys: readonly string[]): "ordinal" | "summary" | null` —— 判据与 `summaryOf` 共用的唯一配对谓词。序号必须由调用方交进来：一条 finding 在请求载体 `findings` 数组里的位置不在该 finding 自己身上，只给 `(finding, keys)` 的实现算不出它。
- `RequestedFinding` 不含 `id` 成员；`RoundFinding` 不含 `id` 成员；`FINDING` 架构不含 `id` 格。
- `CompletionFacts.matchedBySummary` 的语义是「本轮至少一条 finding 是靠 summary 配上的」；`FIX_LEGACY_INPUT` 的报文与 `Lifecycle#pairedBySummary` 的读面同批改。

#### Steps
- 先写失败测试：一份 `findings` 行不带 `id` 的 review 载体，其 dispositions 以 `"1"`…`"n"` 为键 ⇒ `DispositionsCriterion` 判完成，且**不记 `FIX_LEGACY_INPUT`**（序号键是常态，不是迁移痕迹；少了这一半臂，一份序号键的表每轮都会记一条关于已退休列的注记）—— checkable: 该测试在 `run/advance/__tests__/advance.test.ts` 上红（判据的测试住在这里，`docs/judging/__tests__/judging.test.ts` 里没有它的测试可跑）
- 再写失败测试：同一载体、dispositions 以 summary 文本为键 ⇒ 仍判完成，且 `FIX_LEGACY_INPUT` 出现一条 `soft` 观察 —— checkable: 该测试在同一个文件里红
- 再写失败测试：`Handoff.findingsOf` 对一行带 `id` 的旧载体 ⇒ 返回值里没有该成员 —— checkable: `run/dispatch/__tests__/dispatch.test.ts` 红
- 再写失败测试：同一载体、dispositions 以旧名 `F1` 为键 ⇒ 判据拒收，且一条报文里既印出缺失的那条 finding、也印出未知键 `F1`；任何双轨回退（认旧 id 为一等键）都会让这条臂绿不了 —— checkable: 该测试在 `run/advance/__tests__/advance.test.ts` 上红，转绿只发生在 `pairOf` 落地之后
- 从 `FINDING` 删 `id` 格、从 `RoundFinding` 与 `RequestedFinding` 删该成员、删 `findingsOf` 的 id 透传，并**同批**搬评审平面的 fence 字节 pin（`run/dispatch/__tests__/handoff.test.ts` 的 `JUDGE_FENCE` 字面量与 `findings` 节点上的那一格 · `it("pins the judge plane's subset, with and without the evidence fence")` 里两条 `Handoff.sectionText("judge", …)` 的 `.length` 断言 · 文件头注释里记的那四个长度）——四处同批落下，只删声明会留下一份红的字节 pin — checkable: 第三条转绿；第一条、第二条与第四条要等 `pairOf` 落地（删掉 `id` 之后 `keyOf` 再读它就编译不过）；同一次编辑之后 `run/dispatch/__tests__/handoff.test.ts` 全绿，且新字面量是**改的**、不是从 `Handoff.sectionText` 的输出抄回去的（该文件自己写着「never recomposed from the producer's own parts」——抄回去让 pin 与产物同源，那条唯一的字节记录就白留了）
- 写 `pairOf` 并把它的两个读者改成它（覆盖比对与 `summaryOf` 计数），签名把序号与 dispositions 的键集交进来 —— checkable: 第一条、第二条与第四条转绿；一条 finding 同时被序号与 summary 命中时只计一次；一张 `"1"`…`"n"` 为键的表判 `done` 时 `summaryOf` 的两数等于表内两类的行数（判据与计数同一谓词，一份表不会判 `done` 而胶囊印零）
- 在 `pairOf` 之上加一道**占用判定**：`pairOf` 逐条 finding 判，所以它看不见两条 finding 落在同一行上（`FINDING` 对 summary 没有唯一约束，一条 summary 也可能恰好拼成另一条的序号）——判据与 `summaryOf` 都读同一张占用表（每条 finding 解出的 key 加「被多于一条 finding 认领的 key」集），共享的 key 于是不盖任何 finding：判据拒收且报文点名那一对（`conflict: 1 · 2 both name "…"`），计数不数它 —— checkable: 两条同 summary 的 requested + 一行 summary 键 ⇒ `violation` 且报文含 `conflict:`（成对：同两条 requested 各一行序号键 ⇒ `done` 且两数各为一），两条臂在 `run/advance/__tests__/advance.test.ts` 的 `the fix completion criterion` 里
- 同批把发布页对齐这条契约：两语 README 的 dispositions 段今天只写一个键（「键为该 finding `summary` 的原文」），而 `pairOf` 把一基序号立成第一形式、占用判定又新增了一条此前不存在的拒收——同一条消费者可见契约因此在两份发布的字节上与 dispatch prompt 及判据说不同的话，这一句也没有任何测试 pin。`packages/cdd-engine/README.md` 的 `### Fix dispositions` 与 `packages/cdd-engine/README.zh-CN.md` 的 `### fix 的逐条处置` 改成两种键形式——键是该 finding 在请求方载体 `findings` 数组里的**一基序号**，或它的 **summary 原文**——并写上共享键的拒收：两条 finding 解到同一行（同 summary，或一条 summary 恰拼成另一条的序号）不盖任何一条，判据拒收并点名那一对；`fixed` / `rejected` 两处措辞不变，两语同步。pin 落在 `packages/kairos/tests/presentation-surface.test.ts`（T4 在同一文件里另钉迁移段，两段互不相交）—— checkable: 该 pin 分三条断言（序号形 · summary 形 · 共享键拒收），删掉任一形即红（实测：删序号那句两语同时红 · 删共享键那句英文红），`grep -c 'one-based ordinal in the requesting carrier' packages/cdd-engine/README.md` 与 `grep -c '一基序号' packages/cdd-engine/README.zh-CN.md` 各答 1，`grep -c '键为该 finding `summary` 的原文' packages/cdd-engine/README.zh-CN.md` 答 0，且 `pnpm -C packages/kairos exec vitest run tests/presentation-surface.test.ts` 全绿
- 重写 `run/advance/__tests__/advance.test.ts` 里 `DispositionsCriterion` 的既有臂：它们的 `requested` fixture 带 `id`、dispositions 以同一个 id 为键，`pairOf` 之后那个键既不是序号也不是 summary，于是每条都退成未知键 —— 把表键改成该 finding 在 `requested` 里的序号，逐条保留断言的**主语**（覆盖判 `done` · 一条报文里的两侧 · 无理由的拒收 · `summaryOf` 的两个计数 · 未知键不进计数 · 状态词表外的格被拒）—— checkable: 该文件里 `id: "F` 的 fixture 零命中，且每条臂断言的仍是改名之前那件事（改名不改判断）
- 同批重键 `advance.test.ts` 里把旧 id 当表键、而 `DispositionsCriterion` 之外的那几条 fix 完成臂——`fx.carriedByKey` 的四张表落在 `the drift reopen and the closure terminal` 下的「binds a completed fix's revision, so its own edits never reopen the line」「routes a closed document line to the closure when its fix bound its own bytes」里的 `hopAfterFix` 内联载体、「keeps an untouched fix from binding bytes it never delivered」「keeps a fix's binding standing when its own bytes cannot be measured」；另四条在 `the round's recorded ending` 的「leaves the cell unset on a `completed` round the criterion refused — the success family」与 `the fix completion judgment` 的「refuses a fix round whose dispositions miss a requested finding」「books the source review's blockers as the re-review hop, and closes no wave」「books a covering round as complete, with the criterion's soft observations」—— 每条表的键改成该 finding 在 `requested.findings` 里的序号，断言的主语一格不动（`targetAction` 的真与假 · 硬违规指名的是哪条 finding · 胶囊的两个计数 · `F9` 这类故意未知的键仍是未知键）；「refuses a fix round…」那条断言报文含 `F2: the second thing`，重键之后同一句话要断言的仍是「缺失的那条以序号加 summary 指认」，故它的期望串同批改成序号拼写 —— checkable: `grep -n 'id: "F' packages/cdd-engine/src/run/advance/__tests__/advance.test.ts` 零命中（今天已是零）；`grep -n 'dispositions: { F'` 在同一文件上**不是**零命中，而是恰好一条——`DispositionsCriterion` 自己的无双轨臂（表以旧名 `F1` 为键、`requested` 只有一条 finding，断言报文里既有 `missing: 1: …` 也有 `F1 unknown`）。它是这条契约的**否定面**，不是待重键的对象：把它的键改成 `"1"` 会让一张旧名表当序号表通过，删掉它则 `#### Acceptance` 那句「以旧名 `F1` 为键的表不再配上」失去唯一的 pin。同族的 `F9` 未知键臂各带一个序号键在同一张表里（`{ "1": …, F9: … }`），因此被这条 grep 放过，也同样保留——它钉的是「键落在请求集合之外仍是未知键」，判据面与 `summaryOf` 面各一份。要重键的是本步列出的那批 fix 完成臂，不是判据自己的两条拒收 fixture：本步收工时 `pnpm -C packages/cdd-engine exec vitest run src/run/advance/__tests__/advance.test.ts` 全绿，且这两条臂的断言一字不动
- 改 `CompletionFacts.matchedBySummary` 的事实来源与它的两句注释：事实从「载体一个 `id` 都没有」换成「本轮至少一条 finding 是靠 summary 配上的」，`CompletionFacts.dispositions` 那句「keyed by the requested finding's id」同批改 —— checkable: `completion.ts` 里 `carried no ids` 与 `keyed by the requested finding's id` 零命中
- 重写 `FIX_LEGACY_INPUT` 的报文句：它今天说的是「the requesting review carrier carries no finding id」，即一个已退休的格；改成说 summary 配对 —— checkable: 该报文的两个读者（`docs/index.ts` 的导出与判据的观察面）读到的句子不再要求读者知道一个不存在的 `id`
- 改 `Lifecycle#pairedBySummary` 的读面：它以 dispositions 的键集与请求载体的事实判，而不是以载体有没有 `id`，`#factsOf` 把 dispositions 交进来 —— checkable: 一份序号键的 fix 轮不产生该观察、一份 summary 键的产生一条 `soft`，两者都在 `run/advance/__tests__/advance.test.ts` 的观察面上看得见
- 改 `#downgradeReference` 的收窄谓词，三支都写出来：当前行两格（`section` / `line`）都缺 ⇒ 宽匹配；携带了格且至少一条候选携带同一个值 ⇒ 只在命中的候选里比；携带了格而没有任何候选携带同一个值 ⇒ **保留今天的宽回退**（收窄的作用是「同一段散文里更精确地指认」，一次对不上不构成否定，参照集仍是宽匹配的那一批）；两条臂的住址是 `run/dispatch/__tests__/dispatch.test.ts`：`it("narrows a same-summary match by the coordinates the current row states")` 盖前两支，`it("keeps the wide reference when no candidate shares the stated coordinate")` 是第三支在今天的树上的那块料 —— checkable: 第一支与第二支的臂是「只带 `section` 的行在两条同 summary 的候选里唯一命中」；第三支把那条现存臂的行为写成谓词的一支并让它继续绿，不是另铸一份行为——当前行带 `section: A`、两条同 summary 的候选都带 `section: B`，仍按「最近且等级更低」取参照并打出降档标记（今天树上的 `narrowed.length > 0 ? narrowed : matches` 就是这个行为，写下来是为了让两个实现者对同一份合法载体给出同一个标记）
- 改 `templates.ts` 四处 prompt 句：两处 `**Dispositions:**` 去掉「keyed by its `id`」，改述为「按 finding 在请求载体里的序号，或它的 summary」；两处 `**Rulings:**` 去掉「answers one finding id」，改述为散文裁定的指称方式 —— checkable: `grep -n 'finding id\|keyed by its' packages/cdd-engine/src/surface/render/templates.ts` 零命中（今日那两句 `**Rulings:**` 带前者、那两句 `**Dispositions:**` 带后者）。树上的 prompt 字节 pin 落在 `surface/render/__tests__/render.test.ts`——该文件里带 `Rulings` 的那几个词是 `NextHop` 变量名、不是 prompt 断言，pin 是另一条臂：它不只比一句措辞，而是把两条 band（`fix` 与 `docs-fix`）各自钉在四项上——dispositions 的共享键拒收、裁定的配对键句、一基序号与 summary 原文两形、`section` 只消歧一句；删掉任一从句或只在一条 band 上落字即红。**这条 pin 由本步写**，它不是既有的字节约束：四句提示词的改述与这两条 band 的四项 pin 同批落地，本任务的 `#### Files` 已收下该文件。这两段按同一条配对键指称 finding 的规定不是新加的：`docs/kairos/specs/2026-12-01-engine-doc-tooling-p47-design.md` §3.4 与验收第 5 条都写了它，本步此前只写「改述为散文裁定的指称方式」，把键丢在了那句概述里
- 清扫指称已退役 `id` 的散文：删 `handoff.ts` 三处与 `completion.ts` 三处「engine-written」注释，并把同一批改成说事实 —— `run/dispatch/handoff.ts` 的 `FINDING` 架构头注释那句「The engine owns `id` (it rewrites the row number), so the child owes nothing there」（同一任务正把那格删掉，这句声明因此变假，而它不含 `engine-written` 这个词）、`run/dispatch/handoff.ts#downgradeReference` 的头注释「Two pairing keys, then the id narrowing」（同一任务正把这道收窄换成 `section` / `line`）、`docs/judging/completion.ts` 里 `firstSentence` 的「the id already identifies the row」—— `run/advance/reads.ts#sidecarOf` 的「still judged against the carrier's own ids」**不在本任务**：该文件只在 Task 4 的 `#### Files` 里，这句话由 Task 4 的具名步骤收（正是 `Rulings` 的退休让它变假），本任务的 Files 不越界 —— checkable: `grep -rn 'engine-written\|engine owns\|row number' packages/cdd-engine/src/run/dispatch/handoff.ts` 零命中（只 grep `engine-written` 会假绿：`FINDING` 那句与别的措辞一起活下来，而它正是本任务删掉 `id` 格之后唯一还在声明引擎写 `id` 的句子），且「the id already identifies the row」在 `completion.ts` 里零命中；点名保留的两处真话（`run/dispatch/values.ts` 的 brief 路径、`env/workspace/workspace.ts` 的引擎自写产物）不动

#### Acceptance
无 `id` 的载体派发 fix 轮时 dispositions 判完成（今天靠 child 自觉写 id）；summary 键仍可配上并记 `FIX_LEGACY_INPUT`；以旧名 `F1` 为键的表**不再配上**（不双轨，列进迁移面）；`FINDING` / `RoundFinding` / `RequestedFinding` 三处声明零 `id`；`handoff.ts` 与 `completion.ts` 的「engine-written」零命中，`FINDING` 的头注释也不再声明引擎写 `id`（同一批三处：两处 `engine-written` 加这一处 `engine owns`）；`FIX_LEGACY_INPUT` 只在「至少一条 finding 靠 summary 配上」时出现——序号键的表零观察，而报文说的也是这件事；`pairOf` 的序号由调用方交进来，覆盖比对与 `summaryOf` 走同一个签名；两条 requested finding 解到同一个键（同一 summary，或一条 summary 恰好拼成另一条的序号）时判据拒收并点名该对，`summaryOf` 走同一张占用表——共享的那一行不盖任何一条 finding；两语 README 的 dispositions 段与判据说同一件事（两种键形式加共享键拒收），这条契约由 `presentation-surface.test.ts` 的一份成对 pin 钉住；两处 `**Rulings:**` 段按与该 dispositions 同一条配对键指称 finding（一基序号或 summary 原文，`section` 只消歧、不作键），两处 `**Dispositions:**` 段写出共享键的拒收，四项由 `render.test.ts` 对两条 band 各钉一次。

#### DependsOn
none

### Task 2: `parent-version` 整体退役

#### Objective
把 `parent-version` 这根指向父表的存档指针整条退掉：声明 · token 解析 · 血缘判据臂 · 三处点名它的注释。保留 `RefKind` 的 `version-lineage` 成员（另有十余处登记表元素使用它）。

#### Files
packages/cdd-engine/src/docs/identity/registry.ts · packages/cdd-engine/src/docs/identity/doc-parse.ts · packages/cdd-engine/src/docs/identity/types.ts · packages/cdd-engine/src/docs/judging/invariants.ts · packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts · packages/cdd-engine/src/docs/identity/__tests__/identity.test.ts · packages/cdd-engine/src/__tests__/smoke.integration.test.ts

#### Consumes
`PHASE_SPEC` 的元素表、`CrossDocChainInvariant` 的三臂分派（`#overallChain` / `#planChain` / `#specChain`）、`DocParse` 的 head 读取。

#### Produces
- `PHASE_SPEC` 不含 `parent-version` 元素；`CrossDocChainInvariant` 只剩两臂。
- `RefKind` 联合**不变**（`version-lineage` 保留）。

#### Steps
- 先写失败测试：一份 `parent-version: v9.99` 的 phase-spec（血缘里没有该版本）⇒ `cross-doc-chain` 零 finding —— checkable: 该测试在 `docs/judging/__tests__/judging.test.ts` 上红
- 再写失败测试：同一份文档里 `parent-version` 不被任何投影读出 —— checkable: `docs/identity/__tests__/identity.test.ts` 红
- 删 `PHASE_SPEC` 的 `parent-version` 元素，删 `doc-parse.ts` 的 parent token 解析与它的类型，删 `#specChain` 与分派里的 `return this.#specChain(ctx)`；同一次编辑里删 `CrossDocChainInvariant.#parentLineage` 连同它的头注释，并修剪类 docstring 的那句「a phase-spec is chained to the overall its `program:` names … this strategy judges its lineage」—— `#parentLineage` 的唯一调用点在 `#specChain` 里，臂一走它就没有读者，而**没有门会抓**：tsconfig 无 `noUnusedLocals`、未使用的私有成员在 biome 里只是 warning（`biome check` 仍 exit 0）、`validate` 不跑 biome —— checkable: 前两条转绿，且 `grep -c 'parentLineage' packages/cdd-engine/src/docs/judging/invariants.ts` 答零（今日两处：`#specChain` 里的调用与它自己的声明）
- 改 `registry.ts` 键清单举例与 `types.ts` 的 `skeleton` 同句注释，使它们不再点名一个不存在的键 —— checkable: 两文件里 `parent-version` 只出现在退役说明里或零命中
- 改 `invariants.ts` 里那条「用 `program:` 和 `parent-version:` 命名本程序」的 hint，去掉后半句 —— checkable: 该 hint 不再教读者写一个不存在的键
- 删 `src/__tests__/smoke.integration.test.ts` 的 `SPEC_TEXT` 里那一行 `parent-version: v1.0` —— 它是引擎全套件里唯一一份完整、且被 docstring 称作 doc-contract clean 的 phase-spec 夹具，维护者要写新夹具或消费者形态的例子时抄的就是它，故它也是退役的第三处讲法（`registry.ts` 与 `types.ts` 那两处注释之后）。该键在树上已无人读（`presence` / `domain` / `residue` 都不判它），因此删它既不红也不指路；不留成「未声明 front-matter 键被容忍」的臂——刻意的否定臂已有 `docs/judging/__tests__/judging.test.ts` 与 `docs/identity/__tests__/identity.test.ts` 两处且各写明用途 —— checkable: `grep -n 'parent-version' packages/cdd-engine/src/__tests__/smoke.integration.test.ts` 零命中，且 `pnpm -C packages/cdd-engine exec vitest run src/__tests__/smoke.integration.test.ts` 仍绿

#### Acceptance
`…-p36-design.md` 的四条 block 规则全绿（今天红在 `cross-doc-chain`）；`RefKind` 成员集不变；`PHASE_SPEC` 元素的 anchor 集不含 `parent-version`；`#parentLineage` 不在树上（`invariants.ts` 该符号零命中），类 docstring 不再声称本策略判 phase-spec 的血缘；消费者文档里残留的该键不拒、不读、不报；引擎自己的 phase-spec 夹具（`src/__tests__/smoke.integration.test.ts`）不再声明该键。

#### DependsOn
none

### Task 3: 语料：条目形状 · 重复版本号 · `parent-version` 清行

#### Objective
三处纯内容修正：`p19` 的 8 条验收条目从「粗体标题加冒号」改成「同一标题放进反引号加冒号」（`presence` 要求条目以 `- \`` 起头），判据文本与次序一字不动；`p44` 的 closeout 行版本号从 `v0.11` 改为 `v0.12`，使递增语法成立；`docs/kairos/specs/` 里带 `parent-version:` 行的每一篇清掉那一行——规格把语料那一行列进这根指针的退役批，而它唯一的生产者 `#specChain` 同批退（清行不移动任何派生版本）。

#### Files
docs/kairos/specs/2026-10-10-engine-doc-tooling-p19-design.md · docs/kairos/specs/2026-11-25-engine-doc-tooling-p44-design.md · docs/kairos/specs/ 下其余带 `parent-version:` 行的每一篇

#### Consumes
宪章 `## Phase inventory` 的 P19 行验收格（判据的唯一来源）；两篇文档的 `## Change history` 表。

#### Produces
两篇文档的 `doc-contract` 四规则全绿；`p44` 的派生版本从 v0.11 移到 v0.12；`docs/kairos/specs/` 里 `parent-version:` 行零命中（这批清行不移动任何派生版本）。

#### Steps
- 先记基线：两篇各跑一次 `node packages/cdd-engine/src/bin.ts review --type phase-spec --spec <path> --dry-run`，抄下 `presence` 与 `change-history-version-unique` 的报文 —— checkable: `p19` 报 `Acceptance entry`、`p44` 报 `duplicate change-history version: v0.11`。一轮在飞时全部规则读 `skipped (not judged)`，所以这份读数在轮外取（编排者在波次前后取）；轮内取的是文件自己的字节事实
- 把 `p19` 的条目改成「反引号包标题 + 冒号 + 原判据」的形状（今日是粗体标题），判据文字逐条照抄、次序不动 —— checkable: 按节取 `sed -n '/^### Acceptance criteria/,/^## /p' docs/kairos/specs/2026-10-10-engine-doc-tooling-p19-design.md | grep -c '^- \*\*'` 答零，并数出同节里以「连字符 + 空格 + 反引号」起头的条目（今日零，改后为该节今日的条目数），下一次轮外 `review` 的 `presence` 转绿。判据的元素是节域的：`docs/identity/registry.ts` 的 `Acceptance entry` 选择器是 `Loc.list(Loc.heading("### Acceptance criteria"), …)`，值形状要求条目以「连字符 + 空格 + 反引号」起头，所以 `## Design` 与 `## Constraints` 下那两条同样以粗体条目开头的行**不在**本相位的形状改动面内
- 把 `p44` 的 closeout 行版本号改为 `v0.12` —— checkable: 两条历史行的版本格不再同字，closeout 行在后且版本更大；轮外那次 `review` 的 `change-history-version-unique` 转绿，派生版本读出 v0.12
- 清掉 `docs/kairos/specs/` 每一篇里的 `parent-version:` 行（它们只被退掉的那个血缘臂读，留着就是继续教一个不再声明的键）—— checkable: `grep -rn '^parent-version:' docs/kairos` 零命中（今日非零）
- 记录读数移动：把「`…-p44-design.md` 的派生版本 v0.11 → v0.12」写进本轮的测量产物，不写进规格 —— checkable: 测量产物里有这一行；同一份产物里记下这批清行不移动任何派生版本

#### Acceptance
`p19` 的条目形状合规且判据与宪章 P19 行一致（新增或改判一条即失败）；`p44` 的两条历史行版本号不同且 closeout 在后、版本更大；语料里 `parent-version:` 行零命中（今天不是零），`…-p36-design.md` 的 `cross-doc-chain` 因此不再有一条假的 `the parent-version token … does not belong to the program's lineage`；两篇的四条 block 规则全绿。

#### DependsOn
none

### Task 4: 裁定成为散文

#### Objective
裁定文件从机器值退成材料：名字后缀 `.rulings.json` → `.rulings.md`（两处同字）、读面只回答存在与路径（内容腿随 `Rulings` 值类退，载体腿保留）、`Ledger` 的三个组装成员退掉而 `progress.json` 的两格留着不读。

#### Files
packages/cdd-engine/src/run/ledger/artifacts.ts · packages/cdd-engine/src/run/ledger/artifact-reads.ts · packages/cdd-engine/src/run/ledger/rulings.ts · packages/cdd-engine/src/run/ledger/ledger.ts · packages/cdd-engine/src/run/index.ts · packages/cdd-engine/src/run/advance/reads.ts · packages/cdd-engine/src/docs/judging/shape-rules.ts · packages/cdd-engine/src/surface/words/words.ts · packages/cdd-engine/src/run/ledger/__tests__/ledger.test.ts · packages/cdd-engine/src/run/dispatch/__tests__/dispatch.test.ts · packages/cdd-engine/src/surface/render/__tests__/render.test.ts · scripts/__tests__/monitor-dispatch.test.ts · packages/cdd-engine/README.md · packages/cdd-engine/README.zh-CN.md · packages/kairos/tests/presentation-surface.test.ts · packages/kairos/tests/skill-surface-consistency.test.ts

#### Consumes
`ArtifactIdentity#nameOf` 的 `case "rulings"` 与 `TAILS` 尾串表；`ArtifactReads#read` / `#judgeSidecar` / `#findingIdsOf`；`Rulings` 值类与它的两个记录类型；`Ledger#recordRuling` / `#recordRegrade` / `#rulingsOf`。

#### Produces
- `ArtifactKind` 的 `"rulings"` 名字以 `.rulings.md` 结尾，`nameOf` 与 `TAILS` 两处同字。
- `ArtifactRead` 的 `ok` 只带 `path`（不带 `rulings` 值）；`invalid` 只剩载体腿。
- 树上不再有 `Rulings` / `RulingRecord` / `RegradeRecord` / `RULING_VERDICTS` / `GRADES`；`Ledger` 不再有那三个成员；`LedgerRow` 的 `rulings` / `regrades` 两格**声明删掉**——`#rowOf` 的 spread 把未声明的格带过、`#withRow` 照原样写回，旧行里那两格因此仍在、值不变、无人读。
- `packages/cdd-engine/README.md` 与它的 zh 镜像里的目标名都以 `.rulings.md` 结尾，而它们的迁移段说的是本相位真实产出的面：旧侧车归不到任何 kind（`ArtifactIdentity#lineAndKindOf` 答 null），落成一条无名观察，派发照 P38 把 `INPUT_RULINGS` 印成 `none`——不再有一行 `CDD_BLOCKED: artifact-identity`；一次性改名命令同时覆盖两代拼写（`<line>-<op>-<n>.rulings.json` 与上一版引擎渲染的 `<line>-<op>-<n>.c<N>.rulings.json`）；`packages/kairos/tests/presentation-surface.test.ts` 的 pin 钉的是这个新面。

#### Steps
- 先写失败测试：在一轮身份上渲染 rulings 产物名 ⇒ 以 `.rulings.md` 结尾，且 `nameOf` 与 `TAILS` 的反解互逆 —— checkable: 该测试在 `run/ledger/__tests__/ledger.test.ts` 上红
- 落地后重指这一臂：`ArtifactReads#read(kind: "rulings")` 对一份散文侧车 ⇒ `ok` 且只带 `path` 的臂**已经存在并已绿**（波次 1/2/3 随 `id` 退役提前落了内容腿的退场，见本任务「把 `Rulings` 与两个记录类型整体删除」那一步），本步只把它的 fixture 挪到渲染出的 `.rulings.md` 名 —— checkable: 该臂在改后缀之前与之后都答 `ok` + `path`
- 先重指既有臂：`run/ledger/__tests__/ledger.test.ts` 的 `misplaced` 臂今天拿一份无 cycle 的 `phase-spec-review-1.rulings.json` 当「同一 artifact 的第二个名字」——尾串走掉后它归不到任何 kind，这条臂就不再证明那件事；把它换成仍能归因的同轮名：首轮的 `-a1` 段（名字规则规定首轮不带该段，故它是同一 artifact 的第二个拼写）—— checkable: 该臂在改后缀之前与之后都答 `misplaced`，且 `names` 只有那一个文件名
- 再写失败测试：同一份侧车的旧名 `.rulings.json`（无 cycle）⇒ `ArtifactReads#read` 答 `absent`（不进 rulings 分支）、`ArtifactIdentity#lineAndKindOf` 对该名答 null（观测面上是一条无名观察，不静默归成 rulings）—— checkable: 该测试在同一文件里红，转绿于尾串换后缀那一步
- 改 `TAILS` 与 `nameOf` 两处后缀 —— checkable: 第一条与第四条转绿
- 同批重指 `run/ledger/__tests__/ledger.test.ts` 里以旧后缀为字面量的每一臂（后缀一换就红，而它们的主语与后缀无关）—— **臂集按树实测取，不从上一版的枚举里抄**：把 `TAILS` 与 `nameOf` 两处后缀的改动打到一份临时副本上跑该文件，报红的那几条才进这一步的清单（「改了后缀会红哪些臂」是树的读面，不是计划里的一句话）：`the artifact identity` 的「derives the name from the four cells and reads the identity back off it」把 `nameOf` 的期望名重指到 `.rulings.md`；`the artifact read` 的「answers `ok` with the coordinate alone — a sidecar's prose is never parsed」与「refuses no ruling by the finding it names — the carrier's own set is never read」两条把 fixture 挪到渲染出的 `.rulings.md` 名（主语不动：一条是「一份侧车读出 `ok`」，一条是「点名的行不在载体集合里也照答 `ok`」——后者正是取消成员校验的可执行形式，旧后缀一旦不再归因它退化成 `absent`，那半句证明就没了）；`the observation set` 的「flattens the review rounds by (cycle, attempt), carrier and read included」「folds a WAVE line the same way for the carrier accessor and the observation set」两条同样只挪 fixture（主语是「观测集只列存在的那一轮」与「wave 行的折法两个读面同源」）；`the observation set` 的「never enters a sidecar no record claims — the contract contradicts nothing, it just records」改成这个相位的旧名孤儿臂——一半是渲染名（无记录 ⇒ 零观测，而它不被算作孤儿），一半是旧名 `.rulings.json`（归不到任何 kind ⇒ 落进孤儿列表）；`the artifact read` 的「answers `invalid` on either leg it keeps: no carrier, or a tampered one」同样只挪 fixture —— 它的主语是两条载体腿（无载体、载体被篡改），与后缀无关，重指由下面删侧车臂那一步载明；`misplaced` 臂归前一步的 `-a1` 重指，不在这里 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/ledger/__tests__/ledger.test.ts` 全绿，且上述每一条臂的标题与断言主语在改前改后一一对应（`ok` 仍因一份侧车而 `ok`、点名任意行仍照答 `ok`、观测集仍只列存在的那一轮、`invalid` 的两条载体腿与原断言同一、孤儿那一臂多出旧名这一半）
- 把 `Rulings` 与两个记录类型整体删除 —— 只删值类与它两个记录类型、`RULING_VERDICTS` / `GRADES` 两张词表、`ledger.test.ts` 里 `Rulings.read` 的五条臂与 `ledger` 成员那三条臂；**内容腿已不在本任务**：波次 1/2/3 随 `id` 退役同批落了它 —— `read` 的 rulings 分支只回 `path`、`ArtifactRead` 的 `ok` 不再带 `rulings` 值、`#findingIdsOf` 与它的头注释连根删、`Rulings.read` 的生产调用点已断（`RulingRecord` 只在 `ledger.ts` 的两个记录成员上用），因此本步的删除是纯删除：`ok` 与 `invalid` 两臂只随后缀改 fixture、断言主语不动（重指在同批重指那一步），没有一条臂随这次删除改断言 —— checkable: 该文件里 `read.rulings` 零命中（本步之前就已是零），删完之后 `Rulings` 只以退役说明的形式存在
- 收 `packages/cdd-engine/src/run/advance/reads.ts#sidecarOf` 的头注释那句「the sidecar's findings are still judged against the carrier's own ids」：`Rulings` 的退休正是让这句变假的原因，读面此后只回答存在与路径，不给任何判据供 findings —— 改写成对本相位真实面的陈述（侧车的参照是请求路径加记录里的摘要，内容不进判据）—— checkable: `grep -rn "carrier's own ids" packages/cdd-engine/src` 零命中（今日一处）；这句话的编辑权归本任务，因为 `run/advance/reads.ts` 只在本任务的 `#### Files` 里
- 退 `Ledger` 的三个成员、删 `LedgerRow` 的两格声明、退 `run/index.ts` 的对应端口项 —— checkable: 一条带 `rulings` / `regrades` 两格的旧行经一次写回后两格仍在、值不变（写回臂，这就是「留着不读」的可执行形式），类型检查通过
- 删 `ledger.test.ts` 里最后剩下的侧车臂：`Rulings.read` 的五条（合规 · 未知格 · 幻影名 · 缺席 · `record` 的拒绝无 probe）随值类退，那个「侧车违规 + 载体被篡改」的臂**已经只剩载体腿**（波次 1/2/3 把 schema 那一半换成「无载体的侧车」加「被篡改的载体」两条腿）；它的 fixture 与 `ok` 臂同批迁到渲染出的 `.rulings.md` 名（见同批重指那一步），两条载体腿与它们的断言不动，本步只删随值类退场的臂 —— checkable: 两条互不替代的事实同时成立——`packages/cdd-engine/src/run/ledger/__tests__/ledger.test.ts` 的「answers `invalid` on either leg it keeps: no carrier, or a tampered one」仍产出 `invalid` 读（`ArtifactReads#read` 的载体腿，本步不动它），而板面 `art:` 块的 invalid 理由行由下一步新增的渲染臂钉住、续行的 `reason` 一格不再是死面；该文件里 `Rulings.read` 零命中
- 给板面的 `art:` 块补一条 **invalid** 渲染臂（`packages/cdd-engine/src/surface/render/__tests__/render.test.ts`，本任务的 `#### Files` 已列）：今天该文件的 `observation(...)` fixture 只有 `ok` / `absent` / `misplaced` 三态，`BoardView#artifactFacts` 的 `read.kind === "invalid"` 分支（印 `labels.derived` 与 `labels.reason` 两条续行）没有任何一条臂喂它——上一步与验收里「`art:` 块的 invalid 理由行不变成死面」这句话，在此之前压在一个树上不存在的臂上（`invalid` 的读只出现在 `ArtifactReads#read` 这一层；派发面更弱——`AdvanceReads#artifactDetailOf` 的 `wording.artifact.invalid` 分支没有任何一条臂喂它（它的渲染串 `rulings sidecar — {reason}` 在测试里零命中），而 gate 的 artifact 站点只在 `gate.test.ts` 里以手写的 detail 串露面（`contextOf` 里那一行 `{ station: "artifact", detail: … }`），从没由一次真的 `invalid` 读组装出来）。臂的形状与邻居同构：一次真的 `invalid` 读（`kind: "invalid"`、`path` 取渲染出的 `.rulings.md` 坐标、`reason` 取 `ArtifactReads#judgeSidecar` 那条载体腿的原文），`observed` 只带这一条，默认面（不传 `--artifacts`）就印出整块——表头一行为 `! invalid`（与邻居的 `! misplaced` 同址同形），续行两格 `derived` 与 `reason`，标签与列宽走板面自己的 continuation 词表，不另写一份字节。本文件里的 `observation(...)` 全是**板面的手工夹具**，这一族不经身份层：它们的 `path` 是测试直接交给板面的坐标（`BoardValue` 的 `observed` 一格），从不经 `ArtifactIdentity#nameOf` 派生，板面把交来的坐标渲染出来、不判它归不归因 —— 于是这一族是「退役拼写只作输入」那条规则的**具名例外类**：其中「prints the healthy round only under `--artifacts`, with its coordinate and `ok`」那条臂以 `.rulings.json` 为 `path`，它断言的是板面能把一条 `ok` 观测印成 `art:` 行，与那条 `misplaced` 臂（`path` 已是渲染名、`names` 是首轮 `-a1` 拼写）同属这一类；本相位不重指它、也不删它，下一步的 checkable 按这条例外收窄规则的正身 —— checkable: `grep -n 'kind: "invalid"' packages/cdd-engine/src/surface/render/__tests__/render.test.ts` 至少一条命中且落在 `observation(...)` 的 fixture 里，该臂的断言同时含 `derived` 续行与 `reason` 续行（删掉 `reason` 那一行即红），`pnpm -C packages/cdd-engine exec vitest run src/surface/render/__tests__/render.test.ts` 全绿，且同一次运行里那条读层臂仍绿（一条证明 `invalid` 读仍被产出，一条证明它仍被印出来，两者不互相顶替）
- 换三处把旧后缀当例子的注释：`artifacts.ts` 的 `TAILS` 文件头（与尾串表同址）、`ledger.ts#observedArtifacts` 的孤儿面句、`docs/judging/shape-rules.ts#pathOf` 的后缀例子。孤儿面那一句不是换例子就够，它要说出真实的面：一个未被任何记录认领的**渲染名**侧车既不是被记账轮次的观测、也不是孤儿 —— `Ledger#orphanHandoffs` 只列归不到任何 kind 的名字与未被认领的 `draft` / `final` 载体，其余可归因的名字（报告、日志、侧车）是板面自己的附件；而退役的 `.rulings.json` 名归不到任何 kind，落在第一层、**会被列出**。这与同批重指那一步写进孤儿臂的分野是同一件事（渲染名 ⇒ 零观测且不列，旧名 ⇒ 列入），两处必须说同一句 —— checkable: `grep -n "stays on the orphan face" packages/cdd-engine/src/run/ledger/ledger.ts` 零命中，替换句与 `Ledger#orphanHandoffs` 的 skip 判据一致，非测试文件里旧后缀只出现在退役说明中（`artifacts.ts` 的 `TAILS` 文件头今天把它当尾串举例，改后只描述它已不属于任何 kind），而**派生出来的名字**上它只作**输入**——要答 `absent` 的载体、`lineAndKindOf` 答 null 的名字、孤儿列表里的名字——没有任何一条臂把经 `ArtifactIdentity#nameOf` 渲染出的坐标写成旧拼写，也没有一条臂期待这样的坐标答 `ok`。规则的正身是派生名：板面的手工 `observation(...)` 夹具不在其内（上一步已把它写成具名例外类——它们的 `path` 由测试直接交给板面、不经 `nameOf`，那条 `ok` 臂与 `misplaced` 臂同属这一类）；`ledger.test.ts` 的 `misplaced` 臂由前面重指 `misplaced` 臂那一步改成首轮 `-a1` 拼写，本步不再动它，例外类之外也没有一条臂拿旧名当渲染名
- 改两处仍把 `invalid` 说成「A present-but-unreadable sidecar」的注释：`packages/cdd-engine/src/surface/words/words.ts` 的 `ArtifactReportWords.invalid` 与 `packages/cdd-engine/src/run/advance/reads.ts#artifactDetailOf` 的头注释。本相位把「文件在、内容读不出」定成不再是引擎的一个状态（`#judgeSidecar` 只剩载体腿、侧车自身字节从不解析），所以两处都改成今天的两条腿——侧车答不到任何载体，或载体字节与记录不符——并写明侧车自己的字节不进判据，下一个读注释的人就不会再把「读不出」当成一种情形来加分支；同措辞的另四处（`env/workspace/base-artifact.ts` 的产物记录 · `run/dispatch/inflight.ts` 的 in-flight 记录 · `run/advance/frame.ts` 的文档路径两处）说的是别的记录，不动 —— checkable: `grep -rn 'present-but-unreadable' packages/cdd-engine/src --include='*.ts' | grep -v __tests__` 只剩那三处，而 `run/ledger/artifact-reads.ts` 里 `invalid` 的两个来源仍只有「answers no carrier」与 `CarrierMismatchError` 折返
- 重写两语 README 的迁移段（`## Migration` / `## 迁移` 下的旧拼写裁定 sidecar 小节），并以同一步改它的 pin：段子讲本相位真实产出的失败面——旧名侧车不再归到 `rulings` 这个 kind（`run/ledger/artifacts.ts#TAILS` 里没了它的尾串，`ArtifactIdentity#splitName` 的 `.json` 分支把 `…c<N>.rulings` 读成一个没有轮次坐标的 draft 茎，`#attribute` 与 `#lineAndKindOf` 都答 null），于是它只以一条无名观察露面，fix 派发的 `INPUT_RULINGS` 印 `none`，**没有**一次停在 `CDD_BLOCKED: artifact-identity`；同时把一次性改名命令扩到两代拼写（`<line>-<op>-<n>.rulings.json` 与上一版引擎渲染的 `<line>-<op>-<n>.c<N>.rulings.json`，后者今日被 `case "$stem" in *.c[0-9]*) continue` 跳过），目标名一律 `.rulings.md`；`packages/kairos/tests/presentation-surface.test.ts` 的 pin 从 `CDD_BLOCKED: artifact-identity` 重指到新面（旧名 ⇒ `INPUT_RULINGS: none` 且不改名就永远不会被读到），zh 镜像同步 —— checkable: 两语迁移段里 `artifact-identity` 零命中、`.rulings.json` 只以退役拼写或改名源的身份出现而目标名一律 `.rulings.md`，且 `pnpm -C packages/kairos exec vitest run tests/presentation-surface.test.ts` 绿（旧的 pin 断言若原封不动即红）。列举本身改成不经 shell 的未匹配 glob 语义（两处都用 `find`）：`bash` / `sh` 把未匹配的 glob 留成字面量、由循环里的 `[ -e ]` 接住，而 `zsh`（macOS 的默认 shell）会就地中止整个循环——用的仍是 glob 写法时，从第一份「有退役拼写、旁边没有终稿载体」的侧车起，其后的侧车一个都不会改名，而唯一痕迹是一行滚过去的报错；段子同批写一句它为何这么写，pin 另加一条**可执行**臂（`find`/`-name` 之外不加新机制）：把围栏里那段原样在 bash / zsh / sh 下各跑一次，三角色夹具（有标签的旧拼写 · 有终稿载体的旧拼写 · 无载体的旧拼写）跑完后同名同向，第二次跑不覆盖已改名的终稿，另一棵树喂载体裁剪里那句 `! -name '*.rulings.json'`（第一棵树上带标签的旧拼写改名成功，那一份永远不会与无标签的一份同处一盘，故那句排除在第一棵树上无法生效）—— checkable: 三种外壳退出码均为 0 且目录内容一致，把列举改回 glob 写法后 zsh 那一条即红；第二棵树预置已改名的终稿散文名 `spec-review-1.c1.rulings.md`、被非覆盖守卫跳过的带标签旧拼写 `spec-review-1.c1.rulings.json` 与无标签的退役侧车 `spec-review-1.rulings.json`，三种外壳各跑完后无标签那份仍在旧名、目录里没有 `*.rulings.rulings.md`、终稿散文名字节未变；把围栏里那句 `! -name '*.rulings.json'` 删掉即红（实测：删掉后无标签那份被移成 `spec-review-1.c1.rulings.rulings.md`，一个归不到任何 kind 的名字，而原文件消失）
- 改 `scripts/__tests__/monitor-dispatch.test.ts` 的 rulings fixture：它拿 `.c2.rulings.json` 当输入，而 `monitor-dispatch.ts#rulingsOf` 从 `ArtifactIdentity.nameOf` 推期望名（同一后缀改完两边就对不上）—— checkable: 该文件的 rulings 用例以新后缀为 fixture 且全绿
- 改消费面守卫：`packages/kairos/tests/skill-surface-consistency.test.ts` 的 `⑰ shipped skill prose carries zero sidecar file-name literal` 今天只匹配 `.rulings.json`，而本相位之后 skill 可能抄下的拼写是 `.rulings.md`——守卫会继续绿，而它存在的理由已经回来了；改成匹配族（两种拼写任一命中即红），报文同批改 —— checkable: 该用例对两种拼写都红（shipped skill 散文今日对两者都零命中，故现有套件仍绿）

#### Acceptance
散文裁定 + 无 `id` 载体 ⇒ `cdd fix` 派发成功（波次 1/2/3 已随内容腿退场成立：读面不再拒收任何裁定）；旧名 `.rulings.json` 落无名孤儿观察且不静默通过；`ArtifactRead` 的 `ok` 只带 `path` 且一份点名任意名字的裁定不被拒（两条臂已在波次 1/2/3 落下，本任务只随后缀重指 fixture）；`ArtifactRead.invalid` 只剩载体侧两条腿（无载体 · 载体被篡改 ⇒ `carrier-mismatch`），内容腿不在树上，词表与行详情两处注释说的也是这两条腿（侧车自身字节从不解析）；`Rulings` 值类与两个记录类型不在树上；`LedgerRow` 不再声明 `rulings` / `regrades`，一条旧行经一次写回后两格仍在、值不变、不派生、不回填；两语 README 的迁移段说的是孤儿观察加 `INPUT_RULINGS: none` 这个真实停面（`artifact-identity` 零命中）、一次性改名命令覆盖已发布引擎渲染的 `.c<N>.rulings.json` 拼写，`presentation-surface.test.ts` 的 pin 钉同一个面；`reads.ts#sidecarOf` 不再把侧车的 findings 判给载体 id；板面 `art:` 块的 `invalid` 状态由一条渲染臂钉住（表头那行与 `derived` / `reason` 两条续行），它与 `ledger.test.ts` 的读层臂并存——读层证一次 `invalid` 读仍被产出，渲染层证它仍被印出来。

#### DependsOn
Task 1

### Task 5: changeset 与全量验证

#### Objective
一条 `cdd-engine` minor changeset 说清消费者可感知的两处（裁定文件后缀、`cross-doc-chain` 少一臂），并把全量门跑绿。

#### Files
.changeset/

#### Consumes
Task 1–4 的交付面。

#### Produces
`.changeset/p47-rulings-prose.md`（`cdd-engine` minor）；`pnpm run validate` exit 0。

#### Steps
- 写 changeset：英文、说树做了什么（后缀与一臂退役、`id` 三处退场、dispositions 改按序号或 summary 配对），并写明键契约各有两形——该 finding 在请求方载体里的一基序号，或它的 `summary` 原文——而两条 finding 解到同一行时判据拒收并点名那一对（两语 README 同批同步）—— checkable: `pnpm exec changeset status` 认出该条且级别为 minor
- 跑 `pnpm run validate` —— checkable: exit 0，root / kairos / engine 三套测试全绿，`emit:check` 报 fresh
- 跑一次消费者形态验证（两个面分两次断言，**同一次输出里两行不同现**）：`node packages/cdd-engine/src/bin.ts review --type phase-spec --spec docs/kairos/specs/2026-10-10-engine-doc-tooling-p19-design.md --dry-run` —— 一轮在飞（本任务就是在飞）时印 `lock:` 行加 `checked:` 的规则行，不印 `refs:`；轮外同一命令印五行预览加 `refs:` 材料行 —— checkable: 每次运行只取一个面，且命令带齐 `--type` / `--spec`（缺 `--spec` 是 `error: --spec required when --type phase-spec`，什么面也印不出来）

#### Acceptance
`pnpm run validate` exit 0 · `emit:check` fresh · 一条 `cdd-engine` minor changeset 存在且说清了消费面 · 无残留占位标记、无未提交文件。

#### DependsOn
Task 1, Task 2, Task 3, Task 4

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-01 | 首版：五个任务 / 三层波次。T1 `id` 退役与 disposition 配对谓词 · T2 `parent-version` 二臂退役 · T3 语料两篇 · T4 裁定成为散文 · T5 changeset 与全量验证 | [human] 裁定 · Claude（kairos:cdd-plan · 2026-12-01） |
| v0.2 | 2026-12-01 | plan 评审首轮整改（十一条 findings 全采纳：四条 blocker、七条 warn）：T3 增 `parent-version:` 清行一步（checkable 是零命中），Constraint 的「留着自己烂但不再被读」收窄到消费者侧、本仓由 T3 清空 · T1 补 `FIX_LEGACY_INPUT` 的整条触发面（事实源与它的两句注释 · 报文句 · `#pairedBySummary` 读面）与序号键的负半臂，`pairOf` 签名把序号交进来并写明理由，`summaryOf` 补「判 `done` 不许印花零」的臂，`templates.ts` 的 checkable 换成真实 grep 臂 · T4 的 Files 补 README 两语与它的 zh 镜像、`presentation-surface.test.ts`、`shape-rules.ts`、`ledger.test.ts`、monitor 的 rulings fixture；`LedgerRow` 两格改成删声明并以写回臂验（`#rowOf` spread 带过、`#withRow` 写回），载体腿的 `invalid` 测试保留半腿 · 每个任务的 Files 列出它要写/改的测试文件，T1 的失败测试指到 `advance.test.ts` 与 `dispatch.test.ts`（判据的测试住那里，不是 judging 那一篇）· T5 的消费者形态命令补 `--type` / `--spec` 且每次只断言一个面 | Oscaner M. · Claude（kairos:cdd-fix） |
| v0.3 | 2026-12-01 | plan 评审次轮整改（六条 findings 全采纳：一条 blocker、五条 warn）：T4 增一条具名的迁移段重写步骤——两语 README 的失败面从 `CDD_BLOCKED: artifact-identity` 改成孤儿观察加 `INPUT_RULINGS: none`，一次性改名命令扩到已发布引擎渲染的 `.c<N>.rulings.json` 拼写，`presentation-surface.test.ts` 的 pin 重指新面，整步的 checkable 盖失败面而不只盖目标名 · T3 的 p19 形状 checkable 改成按节取（`### Acceptance criteria` 之外那两条粗体条目不在改动面内，判据的选择器是节域的） · T1 补第四条失败测试（以 `F1` 为键的表判拒、证明无双轨回退）与既有判据臂的具名重写（表键改序号、断言主语不动） · T1 的清扫面从 `engine-written` 一个词扩到三句仍指称 `id` 的散文（`#downgradeReference` · `firstSentence` · `#sidecarOf`），`run/advance/reads.ts` 进 T4 的 Files · T4 的 Files 补 `dispatch.test.ts` 与 `skill-surface-consistency.test.ts`，旧名那一步拆成「先重指 `misplaced` 臂到首轮的 `-a1` 拼写、再加无名孤儿臂」两步，⑰ 守卫改成匹配 `.rulings.json` 与 `.rulings.md` 这一族 | Oscaner M. · Claude（kairos:cdd-fix） |
| v0.4 | 2026-12-01 | plan 评审三轮整改（六条 findings 全采纳，均为 warn）：T2 的删除步扩到 `CrossDocChainInvariant.#parentLineage` 与类 docstring 里那句 lineage 断言，`#### Acceptance` 补该符号不在树上——它唯一的调用点在 `#specChain` 里，而 tsconfig 无 `noUnusedLocals`、未使用的私有成员在 biome 里只是 warning、`validate` 不跑 biome，没有门会抓 · T1 的清扫步把 `run/advance/reads.ts` 那句交回 T4（该文件只在 T4 的 `#### Files` 里），checkable 从 `engine-written` 一个词扩到 `engine-written` 与 `engine owns` 与 `row number` 三者，并把 `FINDING` 架构的头注释点成第三处 · T1 增一条具名步骤重键 fix 完成与胶囊面的八条臂（表键改序号、断言主语不动，`F2: the second thing` 的期望串同批改） · T1 的 `#downgradeReference` 步骤写出第三支（带了格却无候选匹配 ⇒ 保留宽回退）并补它的臂 · T4 增一条具名步骤重指 `ledger.test.ts` 里以旧后缀为字面量的五条臂（期望名改 `.rulings.md`、三条 `ok` fixture 换成散文、孤儿那一臂改成旧名这一半），并把旧后缀的 checkable 收窄到「测试里的旧名只作输入」 | Oscaner M. · Claude（kairos:cdd-fix） |
| v0.5 | 2026-12-01 | 波次 1/2/3 的 fix 轮整改（评审三条 findings：一条 blocker、两条 warn；裁定把 blocker 走「§2.2 的 `findingIdsOf` 退场与本波次同批落下」那一支）：T4 的 `#### Steps` 与 `#### Acceptance` 按已落地的半边改写——「散文侧车 ⇒ `ok` 且只带 `path`」与「点名任意名字的裁定不被拒」两条臂已在波次 1/2/3 落下，`Rulings` 的删除因此是纯删除，最后那个侧车臂也已只剩载体侧两条腿；T1 的配对谓词之上加一道占用判定（一条 finding 必须解到一个未被别的 finding 认领的键，两条 finding 认领同一键即拒收并点名该对，`summaryOf` 走同一张占用表）；`tsconfig.json` 的 `include` 那条 chore（`002e23d8`）登记为随行治理变更（phase-external · 用户当轮要求 · 未占本相位任何任务验收），宪章 P47 收口行与 PR 正文两处归编排者。任务 id 集与 `DependsOn` 集未动 | Oscaner M. · Claude（kairos:cdd-fix） |
| v0.6 | 2026-12-01 | plan 评审四轮整改（两条 findings 全采纳，均为 warn，裁定两条皆 fixed）：T4 换后缀那一步的臂集改成按树实测重数——漏掉的两条就此具名（`refuses no ruling by the finding it names` 与 `answers `invalid` on either leg it keeps`，fixture 与 `ok` 臂同批迁到 `.rulings.md`，主语不动），并把「臂集是树的读面」写成该步的做法：先在一份临时副本上打两处后缀改动、让被测面自己报红臂，再从上一版枚举里抄就是错的；同时删掉 `Rulings` 删除步的「`ok` 与 `invalid` 两臂不需要再动」与删侧车臂那一步的「本步不动它」· `ledger.ts#observedArtifacts` 的孤儿面句从「换例子」扩成「说出真实的面」：未被认领的渲染名侧车既非观测也非孤儿（`Ledger#orphanHandoffs` 只列不可归因的名字与未被认领的 `draft` / `final` 载体），退役的 `.rulings.json` 名落在第一层、会被列出，与同一任务写进孤儿臂的分野同源，checkable 为旧句零命中且替换句与 skip 判据一致。任务 id 集与 `DependsOn` 集未动 | Oscaner M. · Claude（kairos:cdd-plan [P47] docs-fix round 1 · 2026-12-01） |
| v0.7 | 2026-12-01 | 波次 1/2/3 的第二轮 fix（一条 warn，裁定归 T1 而非 T4 —— 改契约的是 T1，发布页讲的是契约本身）：两语 README 的 dispositions 键契约补成两种形式（一基序号 · summary 原文）并写上共享键的拒收，`presentation-surface.test.ts` 加一条成对 pin（序号形 · summary 形 · 共享键拒收，删任一形即红）；T1 的 `#### Files` 补两份 README 与该 pin 文件、`#### Acceptance` 补发布页同步；T5 的 changeset 步骤同批记一句键契约两形与共享键拒收。任务 id 集与 `DependsOn` 集未动 | Oscaner M. · Claude（kairos:cdd-fix · 波次 1/2/3 fix round 2 · 2026-12-01） |
| v0.8 | 2026-12-01 | plan 评审五轮整改（两条 findings 全采纳，均为 warn，裁定两条皆 fixed）：T1 重键步骤的 checkable 从「两条 grep 都零命中」收窄到意图——`id: "F` 零命中照旧，`dispositions: { F` 恰好命中 `DispositionsCriterion` 自己的无双轨臂（`F1` 那张表），两条拒收 fixture 写成具名例外并说明为何留下（重键会让旧名表当序号表通过，删掉则验收句失去唯一 pin），同族的 `F9` 未知键臂带序号键在前因而不被该 grep 命中、同样保留；要重键的仍是那批 fix 完成臂 · T4 的 `#### Files` 补 `surface/render/__tests__/render.test.ts` 并给它一条具名步骤：一条真的 `invalid` 读喂进板面的 `art:` 块，断言表头与 `derived` / `reason` 两条续行；删侧车臂那一步的 checkable 改成两条并存事实（`ledger.test.ts` 的读层 `invalid` 臂仍产出 `invalid`，新增的渲染臂让 invalid 理由行不再是死面），`#### Acceptance` 同批记一句渲染臂与读层臂并存。任务 id 集与 `DependsOn` 集未动 | Oscaner M. · Claude（kairos:cdd-plan [P47] docs-fix round 2 · 2026-12-01） |
| v0.9 | 2026-12-01 | 分支终审首轮 fix（两条 findings 全采纳：一条 blocker、一条 warn；裁定两条皆 fixed）：T1 的 prompt 步把裁定的**配对键**写回来——两处 `**Rulings:**` 段按与 dispositions 同一条配对键指称 finding（一基序号或 summary 原文，`section` 只消歧、不作键），两处 `**Dispositions:**` 段写出共享键的拒收；两段句式同批由 `render.test.ts` 的 pin 钉住（两条 band 各一次），该步原先那句「树里没有一条 prompt 字节 pin」随之改写成事实；T1 的 `#### Files` 补 `run/dispatch/__tests__/handoff.test.ts`（`FINDING` 删 `id` 格让它的 fence 字节 pin 必须同批移动）与 `#### Acceptance` 补这两句。任务 id 集与 `DependsOn` 集未动 | Oscaner M. · Claude（kairos:cdd-fix · 分支 fix round 1 · 2026-12-01） |
| v0.10 | 2026-12-01 | plan 评审六轮整改（一条 warn，裁定走该 finding 的 ①：例外类，不把工作挪进已闭合的任务）：T4 的 `art:` 板面两步把 `render.test.ts` 的手工 `observation(...)` 夹具写成具名例外类——它们的 `path` 由测试直接交给板面、不经 `ArtifactIdentity#nameOf`，板面只渲染、不判归因，因此以 `.rulings.json` 为 `path` 的那条 `ok` 臂与 `misplaced` 臂同类，本相位不重指；「退役拼写只作输入」这条规则的同批收窄到派生名（经 `nameOf` 渲染出的坐标），checkable 的期望从「没有任何一条臂期待 `ok`」改成「没有任何一条派生坐标写成旧拼写、也没有一条派生坐标被期待答 `ok`」。任务 id 集与 `DependsOn` 集未动 | Oscaner M. · Claude（kairos:cdd-plan [P47] docs-fix round 3 · 2026-12-01） |
| v0.11 | 2026-12-01 | 分支终审第二轮 fix（一条 warn，裁定采纳其修法即「删掉那一行，不留成臂」）：T2 的 `#### Files` 收下 `packages/cdd-engine/src/__tests__/smoke.integration.test.ts`，新增一条具名步骤与对应 acceptance——`SPEC_TEXT` 的 `parent-version: v1.0` 那一行删掉，不在夹具上留「未声明 front-matter 键被容忍」的臂（理由：docstring 自称 clean；刻意的否定臂已有 `judging.test.ts` 与 `identity.test.ts` 两处且各写明用途）。checkable 为 `grep -n 'parent-version'` 零命中且 smoke 测试仍绿（实测 3 passed）。任务 id 集与 `DependsOn` 集未动 | Oscaner M. · Claude（kairos:cdd-fix · 分支 fix round 2 · 2026-12-01） |
| v0.12 | 2026-12-01 | plan 评审七轮整改（一条 warn，裁定两件全采纳）：T1 的 `#### Files` 收下 `packages/cdd-engine/src/surface/render/__tests__/render.test.ts`——那个两 band、四短语的 prompt 字节 pin 就在它里面，而 T1 的 `#### Acceptance` 把它当成交付项，声明的写表面却产不出它（该文件此前只在 T4 的 Files 里，因另一个臂进去的）；改 `templates.ts` 四处 prompt 句那一步同批写明 **pin 由本步写**，四句提示词与 pin 一起落地，没有工作挪进已闭合任务 · 同一步删掉「树里没有一条 prompt 字节 pin 要同步」那半句：它与紧邻的下一句互相否认（pin 落在 `render.test.ts`，就是改这四句的那次分支 fix 轮加进去的），读者不该自己判定哪半句是树的事实；留下的那句改成说清 `Rulings` 在该文件里是 `NextHop` 变量名、pin 是另一条臂。任务 id 集与 `DependsOn` 集未动 | Oscaner M. · Claude（kairos:cdd-plan [P47] docs-fix round 4 · 2026-12-01） |
| v0.13 | 2026-12-01 | 分支终审第三轮 fix（三条 findings：三条皆 warn；裁定一条采纳修法、一条判「本轮无事可做」、一条采纳并收窄到两处）：T4 的 README 重写步补上列举机制与一条可执行 pin —— 改名命令的两处列举改成 `find`（`zsh` 的 `nomatch` 会因未匹配的 glob 中止整个循环，`bash` / `sh` 不会，于是发布在 README 里的命令在 macOS 默认 shell 上会静默地只改一半），段子同批写一句它为何这么写，pin 另加一条把围栏原样在 bash / zsh / sh 下各跑一次的臂（三角色夹具、第二次跑不覆盖）；同任务新增一条具名步骤改两处仍说 `invalid` = 「A present-but-unreadable sidecar」的注释（词表 `ArtifactReportWords.invalid` 与 `run/advance/reads.ts#artifactDetailOf` 的头注释），同措辞的另四处说别的记录、不动；`#### Files` 收下 `packages/cdd-engine/src/surface/words/words.ts`，`#### Acceptance` 记一句两处注释只留载体腿。宪章的 P47 两行由编排者在派发前回填（`d36a82db`），不在本轮写权内。任务 id 集与 `DependsOn` 集未动 | Oscaner M. · Claude（kairos:cdd-fix · 分支 fix round 3 · 2026-12-01） |
| v0.14 | 2026-12-01 | plan 评审八轮整改（一条 warn，裁定采纳其修法：不把工作挪进已闭合任务，只补上拥有这次搬动的那一步）：T1 的「从 `FINDING` 删 `id` 格」那一步补上评审平面 fence 字节 pin 的搬动句——`run/dispatch/__tests__/handoff.test.ts` 的 `JUDGE_FENCE` 字面量与其 `findings` 节点、`it("pins the judge plane's subset, with and without the evidence fence")` 的两条 `.length` 断言、文件头注释里记的四个长度，四处同批，checkable 是该文件此后全绿且新字面量是**改的**、不是从 `Handoff.sectionText` 的输出抄回去的（该文件的 docstring 自己禁了这条捷径）；这个路径此前在 `#### Steps` 里零次，只在 `#### Files` 与历史行出现 · T1 的 `#downgradeReference` 步骤点名两条收窄臂的住址——`run/dispatch/__tests__/dispatch.test.ts` 的 `it("narrows a same-summary match by the coordinates the current row states")` 盖前两支、`it("keeps the wide reference when no candidate shares the stated coordinate")` 是第三支在树上的料，此前这一步把住址留给猜；臂的断言内容、`#### Acceptance` 与两处 Files/Files 声明未动。任务 id 集与 `DependsOn` 集未动 | Oscaner M. · Claude（kairos:cdd-plan [P47] docs-fix round 5 · 2026-12-01） |
| v0.15 | 2026-12-01 | 分支终审第四轮 fix（一条 warn，裁定采纳其修法：补那个让排除生效的状态 · 第三棵树）：T4 的 README 重写步把可执行臂扩到第二棵树 —— 第一棵树的三角色盖住了三条分支与二次幂等，唯独没有一格让载体裁剪里那句 `! -name '*.rulings.json'` 生效（把该从句删掉，六条外壳臂全部仍绿），而那句是命令里唯一防止「把一份侧车当成终稿载体」的从句、紧挨 `-name "$base.c[0-9]*.json"` 读起来像冗余过滤；新树预置已改名的终稿散文名 + 被非覆盖守卫跳过的带标签旧拼写 + 无标签的退役侧车，断言三种外壳各跑完后无标签那份仍在旧名、目录里无 `*.rulings.rulings.md`、终稿散文名字节未变，删掉该从句即红。任务 id 集与 `DependsOn` 集未动 | Oscaner M. · Claude（kairos:cdd-fix · 分支 fix round 4 · 2026-12-01） |
| v0.15 | 2026-12-01 | **交付行（cdd-close）**：五任务 / 三波全部闭合（W1{T1,T2,T3} → W2{T4} → W3{T5}），波次 4 轮 7 条、分支 4 轮 7 条、计划线 9 轮 30 条。**计划被分支线重开了四次**（每次分支 fix 改计划 ⇒ `doc-drift`），四次重开各抓到一条真的缺陷 —— 臂集从散文数 · 一条禁一条 · 一节里两半互相否认 · 声明的写表面无步骤拥有。**唯一一次 `rejected`**：我的裁定把一件 fix 轮无权做的宪章回填挂给了它。 | [human] 裁定 · Claude（kairos:cdd-close · 2026-12-01） |
