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
- **旧文件不迁移**：消费者工作区里的 `.rulings.json` 与文档里的 `parent-version:` 一律「留着但不再被读」，不写迁移脚本、不做兼容回退。
- **章史不恢复**：宪章 2026-11-18 折走的九条历史行是动机，不是待修项。
- **消费面**：后缀与一条拒收面是消费者可见变化，changeset 记 `cdd-engine` minor（D74）。
- **写权**：任务 id 集与每个任务的 `DependsOn` 集是编排者的结构面，实现与修复轮不得改动。

### Task 1: `id` 退役与 disposition 的配对规则

#### Objective
把「finding 的 id」这条格从三处声明里连根退掉（`FINDING` · `RoundFinding` · `RequestedFinding`），并把 disposition 的配对从「按 id」换成一条可判的谓词：键等于该 finding 的一基序号，或等于它的 summary 文本；判据与计数共用同一个谓词。

#### Files
packages/cdd-engine/src/run/dispatch/handoff.ts · packages/cdd-engine/src/docs/judging/completion.ts · packages/cdd-engine/src/run/advance/lifecycle.ts · packages/cdd-engine/src/surface/render/templates.ts

#### Consumes
`Handoff.findingsOf` 的 `RoundFinding` 读面、`DispositionsCriterion`、`Lifecycle#capsuleOf` 的 `dispositionCounts`、`surface/render/templates.ts` 的两处 `**Dispositions:**` 与两处 `**Rulings:**` 句。

#### Produces
- `DispositionsCriterion#pairOf(finding: RequestedFinding, keys: readonly string[]): "ordinal" | "summary" | null` —— 判据与 `summaryOf` 共用的唯一配对谓词。
- `RequestedFinding` 不含 `id` 成员；`RoundFinding` 不含 `id` 成员；`FINDING` 架构不含 `id` 格。

#### Steps
- 先写失败测试：一份 `findings` 行不带 `id` 的 review 载体，其 dispositions 以 `"1"`…`"n"` 为键 ⇒ `DispositionsCriterion` 判完成 —— checkable: 该测试在 `docs/judging/__tests__/judging.test.ts` 上红
- 再写失败测试：同一载体、dispositions 以 summary 文本为键 ⇒ 仍判完成，且 `FIX_LEGACY_INPUT` 出现一条 `soft` 观察 —— checkable: 该测试红
- 再写失败测试：`Handoff.findingsOf` 对一行带 `id` 的旧载体 ⇒ 返回值里没有该成员 —— checkable: `run/dispatch/__tests__/dispatch.test.ts` 红
- 从 `FINDING` 删 `id` 格、从 `RoundFinding` 与 `RequestedFinding` 删该成员、删 `findingsOf` 的 id 透传 —— checkable: 前三条转绿
- 用 `pairOf` 重写 `keyOf` 的两个读者（覆盖比对与 `summaryOf` 计数），签名把 dispositions 的键集交进来 —— checkable: 一条 finding 同时被序号与 summary 命中时只计一次
- 改 `#downgradeReference` 的收窄谓词：当前行两格（`section` / `line`）都缺 ⇒ 宽匹配；否则只比较它携带的格，候选缺同一格即不中 —— checkable: 「只带 section」的行在两条同 summary 的候选里唯一命中
- 改 `templates.ts` 四处 prompt 句：两处 `**Dispositions:**` 去掉「keyed by its `id`」，改述为「按 finding 在请求载体里的序号，或它的 summary」；两处 `**Rulings:**` 去掉「answers one finding id」，改述为散文裁定的指称方式 —— checkable: `render.test.ts` 的模板字节断言同步更新并通过
- 删 `handoff.ts` 三处与 `completion.ts` 三处「engine-written」注释 —— checkable: 两个文件里该词零命中

#### Acceptance
无 `id` 的载体派发 fix 轮时 dispositions 判完成（今天靠 child 自觉写 id）；summary 键仍可配上并记 `FIX_LEGACY_INPUT`；以旧名 `F1` 为键的表**不再配上**（不双轨，列进迁移面）；`FINDING` / `RoundFinding` / `RequestedFinding` 三处声明零 `id`；`handoff.ts` 与 `completion.ts` 的「engine-written」零命中。

#### DependsOn
none

### Task 2: `parent-version` 整体退役

#### Objective
把 `parent-version` 这根指向父表的存档指针整条退掉：声明 · token 解析 · 血缘判据臂 · 三处点名它的注释。保留 `RefKind` 的 `version-lineage` 成员（另有十余处登记表元素使用它）。

#### Files
packages/cdd-engine/src/docs/identity/registry.ts · packages/cdd-engine/src/docs/identity/doc-parse.ts · packages/cdd-engine/src/docs/identity/types.ts · packages/cdd-engine/src/docs/judging/invariants.ts

#### Consumes
`PHASE_SPEC` 的元素表、`CrossDocChainInvariant` 的三臂分派（`#overallChain` / `#planChain` / `#specChain`）、`DocParse` 的 head 读取。

#### Produces
- `PHASE_SPEC` 不含 `parent-version` 元素；`CrossDocChainInvariant` 只剩两臂。
- `RefKind` 联合**不变**（`version-lineage` 保留）。

#### Steps
- 先写失败测试：一份 `parent-version: v9.99` 的 phase-spec（血缘里没有该版本）⇒ `cross-doc-chain` 零 finding —— checkable: 该测试在 `docs/judging/__tests__/judging.test.ts` 上红
- 再写失败测试：同一份文档里 `parent-version` 不被任何投影读出 —— checkable: `docs/identity/__tests__/identity.test.ts` 红
- 删 `PHASE_SPEC` 的 `parent-version` 元素，删 `doc-parse.ts` 的 parent token 解析与它的类型，删 `#specChain` 与分派里的 `return this.#specChain(ctx)` —— checkable: 前两条转绿
- 改 `registry.ts` 键清单举例与 `types.ts` 的 `skeleton` 同句注释，使它们不再点名一个不存在的键 —— checkable: 两文件里 `parent-version` 只出现在退役说明里或零命中
- 改 `invariants.ts` 里那条「用 `program:` 和 `parent-version:` 命名本程序」的 hint，去掉后半句 —— checkable: 该 hint 不再教读者写一个不存在的键

#### Acceptance
`…-p36-design.md` 的四条 block 规则全绿（今天红在 `cross-doc-chain`）；`RefKind` 成员集不变；`PHASE_SPEC` 元素的 anchor 集不含 `parent-version`；消费者文档里残留的该键不拒、不读、不报。

#### DependsOn
none

### Task 3: 语料两篇

#### Objective
两处纯内容修正：`p19` 的 8 条验收条目从「粗体标题加冒号」改成「同一标题放进反引号加冒号」（`presence` 要求条目以 `- \`` 起头），判据文本与次序一字不动；`p44` 的 closeout 行版本号从 `v0.11` 改为 `v0.12`，使递增语法成立。

#### Files
docs/kairos/specs/2026-10-10-engine-doc-tooling-p19-design.md · docs/kairos/specs/2026-11-25-engine-doc-tooling-p44-design.md

#### Consumes
宪章 `## Phase inventory` 的 P19 行验收格（判据的唯一来源）；两篇文档的 `## Change history` 表。

#### Produces
两篇文档的 `doc-contract` 四规则全绿；`p44` 的派生版本从 v0.11 移到 v0.12。

#### Steps
- 先记基线：对两篇各跑一次 `review --dry-run`，抄下 `presence` 与 `change-history-version-unique` 的报文 —— checkable: `p19` 报 `Acceptance entry`、`p44` 报 `duplicate change-history version: v0.11`
- 把 `p19` 的 8 条条目改成「反引号包标题 + 冒号 + 原判据」的形状（今日是粗体标题），判据文字逐条照抄、次序不动 —— checkable: `presence` 转绿
- 把 `p44` 的 closeout 行版本号改为 `v0.12` —— checkable: `change-history-version-unique` 转绿，且派生版本读出 v0.12
- 记录读数移动：把「`…-p44-design.md` 的派生版本 v0.11 → v0.12」写进本轮的测量产物，不写进规格 —— checkable: 测量产物里有这一行

#### Acceptance
`p19` 的条目形状合规且判据与宪章 P19 行一致（新增或改判一条即失败）；`p44` 的两条历史行版本号不同且 closeout 在后、版本更大；两篇的四条 block 规则全绿。

#### DependsOn
none

### Task 4: 裁定成为散文

#### Objective
裁定文件从机器值退成材料：名字后缀 `.rulings.json` → `.rulings.md`（两处同字）、读面只回答存在与路径（内容腿随 `Rulings` 值类退，载体腿保留）、`Ledger` 的三个组装成员退掉而 `progress.json` 的两格留着不读。

#### Files
packages/cdd-engine/src/run/ledger/artifacts.ts · packages/cdd-engine/src/run/ledger/artifact-reads.ts · packages/cdd-engine/src/run/ledger/rulings.ts · packages/cdd-engine/src/run/ledger/ledger.ts · packages/cdd-engine/src/run/index.ts

#### Consumes
`ArtifactIdentity#nameOf` 的 `case "rulings"` 与 `TAILS` 尾串表；`ArtifactReads#read` / `#judgeSidecar` / `#findingIdsOf`；`Rulings` 值类与它的两个记录类型；`Ledger#recordRuling` / `#recordRegrade` / `#rulingsOf`。

#### Produces
- `ArtifactKind` 的 `"rulings"` 名字以 `.rulings.md` 结尾，`nameOf` 与 `TAILS` 两处同字。
- `ArtifactRead` 的 `ok` 只带 `path`（不带 `rulings` 值）；`invalid` 只剩载体腿。
- 树上不再有 `Rulings` / `RulingRecord` / `RegradeRecord` / `RULING_VERDICTS` / `GRADES`；`Ledger` 不再有那三个成员；`LedgerRow` 的 `rulings` / `regrades` 两格保留但不读。

#### Steps
- 先写失败测试：在一轮身份上渲染 rulings 产物名 ⇒ 以 `.rulings.md` 结尾，且 `nameOf` 与 `TAILS` 的反解互逆 —— checkable: 该测试在 `run/ledger/__tests__/ledger.test.ts` 上红
- 再写失败测试：`ArtifactReads#read(kind: "rulings")` 对一份散文 `.rulings.md` ⇒ `ok` 且只带 `path` —— checkable: 同一文件红
- 再写失败测试：一份旧名 `.rulings.json` ⇒ 不进 `read` 的 rulings 分支，落 `orphanHandoffs` —— checkable: 红
- 改 `TAILS` 与 `nameOf` 两处后缀 —— checkable: 第一条转绿
- 把 `Rulings` 与两个记录类型整体删除，`read` 的 rulings 分支只回路径，`#findingIdsOf` 与它的头注释一并删 —— checkable: 第二、三条转绿
- 退 `Ledger` 的三个成员与 `run/index.ts` 的对应端口项，保留 `LedgerRow` 的两格 —— checkable: 类型检查通过且 `progress.json` 的旧行仍可读

#### Acceptance
散文裁定 + 无 `id` 载体 ⇒ `cdd fix` 派发成功；旧名 `.rulings.json` 落孤儿面且不静默通过；`ArtifactRead.invalid` 只剩载体腿（内容腿随 `Rulings` 退）；`Rulings` 值类与两个记录类型不在树上；`progress.json` 的 `rulings` / `regrades` 两格不读、不派生、不回填。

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
- 写 changeset：英文、说树做了什么（后缀与一臂退役、`id` 三处退场、dispositions 改按序号或 summary 配对）—— checkable: `pnpm exec changeset status` 认出该条且级别为 minor
- 跑 `pnpm run validate` —— checkable: exit 0，root / kairos / engine 三套测试全绿，`emit:check` 报 fresh
- 跑一次消费者形态验证：`node packages/cdd-engine/src/bin.ts review --type phase-spec --dry-run` 对任一 spec —— checkable: 输出里 `refs:` 与 `checked:` 两块都在

#### Acceptance
`pnpm run validate` exit 0 · `emit:check` fresh · 一条 `cdd-engine` minor changeset 存在且说清了消费面 · 无残留占位标记、无未提交文件。

#### DependsOn
Task 1, Task 2, Task 3, Task 4

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-01 | 首版：五个任务 / 三层波次。T1 `id` 退役与 disposition 配对谓词 · T2 `parent-version` 二臂退役 · T3 语料两篇 · T4 裁定成为散文 · T5 changeset 与全量验证 | [human] 裁定 · Claude（kairos:cdd-plan · 2026-12-01） |