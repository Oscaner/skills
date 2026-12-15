---
title: '提交子句按带取用：read-only 那一句只对 read-only 的轮回真'
doc-type: single-spec
date: 2026-12-15
slug: '2026-12-15-commit-clause'
author: 'kang'
issues: '#678'
---

## Background & root cause

`#678` 记的是一次真实的两轮空转：计划线的两个 fix 轮（`docs-fix` 模式）改完计划没有提交，引擎把该轮记成 `contract-violation`，`next:` 逐字不变地把同一轮又派了一次。

issue 初稿把缺口写成「没有一份 shipped 技能告诉我要提交」，据此提了两条建议（给 `cdd-docs-fix` 加句子 / 引擎侧加一格）。查证的结果与这个前提相反，缺口因此收成一处：

- **派发带已经说了。** 三个工作壳（`implement` · `fix` · `docs-fix`）与评审框（`REVIEW_TAIL`）都点名同一条子句 `cl:atomic-commit`（`packages/cdd-engine/src/surface/render/templates.ts#CLAUSES`）；计划线的 fix 轮走 `docs-fix` 模式（`packages/cdd-engine/src/run/dispatch/values.ts#DispatchValues`：doc shape → `docs-fix`），它的壳同样带着这条子句。
- **那条子句一句管两个带。** 第一句是对所有有写面的轮：「Commit each round's change as one atomic conventional commit scoped to the round — no mixed or out-of-scope content, no AI-generation trailers.」第二句只对一个 read-only 轮为真：「A read-only round has nothing to commit: its only writes are the prescribed `OUTPUT_*` artifacts, and committing belongs to the orchestrator.」
- **子轮引的正是第二句。** 两次都是：`.kairos/cdd/2026-12-14-frozen-block/logs/plan-fix-3.log` 写「未提交（归编排者）」；`.kairos/cdd/2026-12-14-frozen-block/plan-fix-4-report.md` 写「不提交：本轮的写面是判读的文档本身，提交归编排者。」—— 它把一个写文档的轮次当成了那一句所描述的 read-only 轮。
- **编排者那一侧也说了。** `cdd-plan` 的 I2 与 `cdd-spec-writer` 的 I2 都写着「each fix round commits its own changes」；`cdd-docs-fix` 对 `commit` 零命中 —— 而它自己的唯一一条纪律（`The division with the dispatch band`）要求「the dispatch band owns its round's instruction … the two faces never restate each other」。
- **判定在出场时工作正常。** `packages/cdd-engine/src/run/advance/lifecycle.ts#Lifecycle#committedWithoutReportOf` 形 ② 判「文档线的一轮报了 `fixed N > 0` 而同轮 `doc: +0/−0`」；而 `doc:` 的读数来自 `git diffOf(base, doc)`（`packages/cdd-engine/src/run/advance/reads.ts#AdvanceReads#docGrowthOf`）—— 没提交的改动测出来就是 +0/−0。

根因因此是一句话：**那条子句是一条字符串、被两个带同时读，于是一个写文档的轮回把一个只对 read-only 轮为真的句子当成了对它自己说的。**

## Design decisions

**D1 · 一条子句按带拆成两条，每个面只读对自己为真的那一半。**

- **工作带**（`implement` · `fix` · `docs-fix` 三个壳）读的那条只带提交义务：「Commit each round's change as one atomic conventional commit scoped to the round — no mixed or out-of-scope content, no AI-generation trailers.」
- **评审带**（`TARGET_TYPE_VALUES` 的全部六个成员：`phase-spec` · `charter` · `plan` · `single-spec` · `wave` · `branch` —— 四个文档评审面与两条代码评审带都是 read-only 轮，壳的尾部是 `REVIEW_TAIL`）读的那条只带 read-only 的陈述：「A read-only round has nothing to commit: its only writes are the prescribed `OUTPUT_*` artifacts, and committing belongs to the orchestrator.」
- **两条合起来逐字节就是今天那一条**：新子句只由现有那一句切分而来，不新造一句、不改一个词 —— 拆分是一次 partition，不是一次改写。两条都声明在词层同一张表里（`packages/cdd-engine/src/surface/render/templates.ts#CLAUSES`，一个家）；哪个壳点名哪一条是壳表里的一行（声明，不是散文）。
- **名字归计划**：子句 id 取什么、壳表怎么写、要不要把壳表抽成按带的表，是放置。子句 id 是内部名（渲染时不出现在提示里），不是新词。
- **带集由声明面派生**：工作带的名字集读 `packages/cdd-engine/src/surface/render/templates.ts#WORK_MODES`（三个），评审带的名字集读 `packages/cdd-engine/src/docs/identity/types.ts#TARGET_TYPE_VALUES`（六个），不手抄第二个列表；两族合计九条带（见 A3）。

**D2 · 技能面不动。** 不给 `cdd-docs-fix` 加句子、不加纪律；不动 `cdd-plan` / `cdd-spec-writer` 的 I2。两条理由都在树上：派发带拥有本轮指令是 `cdd-docs-fix` 自己的纪律（`The division with the dispatch band`，Authority `procedure:self`）；I2 的两行是对编排者为真的陈述，不是子轮的输入。

**D3 · 判定面不动。** `Lifecycle#committedWithoutReportOf` 形 ②、`contract-violation` 的记账、`next:` 行都不改 —— 它们判的是事实且判对了；缺口是子轮读到的字节。

## Acceptance

- **A1 · 工作带只读提交义务** —— 锚在**生产链**的渲染字节：经 `packages/cdd-engine/src/run/dispatch/frame-assembly.ts#assembleDispatchFrame` 的产出（`frame.args`）或 `packages/cdd-engine/src/run/advance/reads.ts#AdvanceReads#dispatchFrame` 的产出（`frame.args` 的每一行），**不是**测试自己拼一个 `promptOf`、自己展开 `{{> cl:…}}` 的夹具（那份夹具自己提供了它要判的东西）。判据对三个工作壳（`WORK_MODES` 派生）各一条：渲染后的提示**含**「Commit each round's change as one atomic conventional commit」，且**不含**「committing belongs to the orchestrator」。`docs-fix` 必在 —— 它是这场出过事的带。

- **A2 · 评审带只读 read-only 那一句** —— 同法、生产链、对 `TARGET_TYPE_VALUES` 派生的六个评审带各一条：渲染后的提示**含**「A read-only round has nothing to commit」，且**不含**「Commit each round's change」。

- **A3 · 每个带恰好一条** —— 判据不手抄带清单：从声明面派生全部带（`WORK_MODES` 与 `TARGET_TYPE_VALUES` 两族合并：3 工作带 + 6 评审带 = 9 条带），每个带的壳文本里两条子句引用**恰为一** —— 零条（漏了）或两条（两句同时出现）都红。判法与 `packages/cdd-engine/src/surface/render/__tests__/render.test.ts` 里 check 子句的 `CHECK_CARRYING` 那条臂同形。

- **A4 · 不新造词** —— 两条子句的文本是今天那一条的切分：工作句 + 一个空格 + 评审句 = 拆分前 `cl:atomic-commit` 的字节。改写（少一个词、多一个词、换语气）红。

- **A5 · 封条重锚** —— 任何带的字节变了，`$version` 与 `BAND_CONTRACT_SEALS` 是同一个动作：`PROMPT_VERSION`（`packages/cdd-engine/src/surface/render/templates.ts`）前进一格并落新摘要（`packages/cdd-engine/src/surface/render/__tests__/render.test.ts` 的封条臂就是这条的判据 —— 它今天会红，直到两格同批改）。改完 `pnpm run emit:check` 仍须 fresh。

## Rejected approaches

| 驳回 | 理由 |
|---|---|
| 给 `cdd-docs-fix` 加一句「一轮的产出是一个提交」 | 派发带已经说了，且 `cdd-docs-fix` 自己的纪律把指令让给带、禁止两个面互相复述；加一句就是同一规则的第二处住所，而且它不删掉子轮真正引用的那句「committing belongs to the orchestrator」 |
| 引擎 handoff 增一个 `commit` 格 / 把判定提前 | 判定已经在出场正确工作（`Lifecycle#committedWithoutReportOf` 形 ②），读的是 `git diffOf(base, doc)` 的测量，不是子轮的声称；再添一格只让子轮自己说「我提交了」 |
| 只给 `cl:atomic-commit` 第二句加限定词（「a read-only **review** round …」） | 加限定词不删掉那句话：「committing belongs to the orchestrator」仍在同一条子句里，工作带照样读到它，A1 的「不含」臂因此会红；要让它绿，第二句必须从工作带里挪走，而那正是 D1 的拆分本身 —— 所以「加限定词」不是一条独立的路 |
| 删掉 read-only 那一句（评审框里留空） | 评审轮也写 `OUTPUT_*` 产物；那句话有一条真陈述要留 |
| 在 `cdd-plan` / `cdd-spec-writer` 的 I2 里复述子句全文 | I2 是对编排者为真的陈述，不是子轮的输入；复述是第二处住所 |

## Constraints

- **消费面纯净**：子句文本是发给子轮的提示，只许点消费者能观察到的东西；不改写成内部名。
- **一处声明**：两条子句只在 `CLAUSES` 一处声明；壳表点名它们（`{{> cl:…}}`），任何壳不手抄子句正文。
- **不改技能、不改判定**：`packages/kairos/skills/**` 与 `packages/cdd-engine/src/run/advance/lifecycle.ts` 的判定不在本期写面内（见 D2 / D3）。
- **版本级**：`@oscaner-skills/cdd-engine` 一条 `minor`（prompt 字节是消费面）；方法论契约不变。
- **封条**：见 A5 —— 改字节就必须 `PROMPT_VERSION` 前进一格 + 新摘要同批落地。
- **陈述条件，放置归计划**：承载它的表结构、子句 id、壳表写法归计划 —— 那里读得到树。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-15 | 初稿：诊断收成「一句子句被两个带同时读」· D1 按带拆两条（合起来逐字节等于今天那一条）· D2/D3 不动技能面与判定面 · A1/A2 生产链按带读渲染字节 · A3 每带恰一 · A4 不新造词 · A5 封条重锚；五条驳回 | kang |
| v0.2 | 2026-12-15 | 评审回填：评审带集改为 `TARGET_TYPE_VALUES` 六成员（含 `wave` · `branch`）· A2 正面臂钉子句独有字节「A read-only round has nothing to commit」· 驳回第三行理由改为「加限定词不删该句，A1 的『不含』臂会红」 | kang |
| v0.3 | 2026-12-15 | 评审 2 回填：D1 与 A3 的带集派生改为并集表述（两族合计九条带，3 工作带 + 6 评审带 = 9 条带），不再写相乘 | kang |
