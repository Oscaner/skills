---
title: '提交子句按带拆成两条：工作带只读提交义务，六条评审带只读 read-only 那句'
doc-type: plan
date: 2026-12-15
slug: '2026-12-15-commit-clause'
base: develop
---

## Constraints

- **子句文本不新造词**：两条子句的文本是今天 `cl:atomic-commit` 那一句的切分 —— 工作句 + 一个空格 + 只读句 = 拆分前的字节；不改一个词、不增一句。
- **一处声明**：两条子句只在 `packages/cdd-engine/src/surface/render/templates.ts#CLAUSES` 声明一次；壳只点名（`{{> cl:…}}`），不手抄子句正文。
- **不改技能、不改判定**：`packages/kairos/skills/**` 与 `packages/cdd-engine/src/run/advance/lifecycle.ts` 不在本计划写面内（规格 D2 / D3）。
- **封条同批**：改提示带字节就必须 `packages/cdd-engine/src/surface/render/templates.ts#PROMPT_VERSION` 前进一格并在 `packages/cdd-engine/src/surface/render/__tests__/render.test.ts#BAND_CONTRACT_SEALS` 落新摘要 —— 同一次提交。
- **消费面纯净**：子句正文只许点消费者能观察到的东西。
- **版本级**：`.changeset/` 一条 `minor`，只声明 `@oscaner-skills/cdd-engine`。

### Task 1: 子句按带拆两条、封条重锚、验收臂与 changeset

#### Objective
在 `packages/cdd-engine/src/surface/render/templates.ts#CLAUSES` 把 `cl:atomic-commit` 拆成两条子句 —— `cl:atomic-commit` 只留工作句（「Commit each round's change as one atomic conventional commit scoped to the round — no mixed or out-of-scope content, no AI-generation trailers.」），新增 `cl:read-only-round` 只留只读句（「A read-only round has nothing to commit: its only writes are the prescribed `OUTPUT_*` artifacts, and committing belongs to the orchestrator.」）—— 让三个工作壳（`MODE_SHELLS` 的 `implement` · `fix` · `docs-fix`）点 `cl:atomic-commit`、`REVIEW_TAIL`（被 `REVIEW_SHELLS` 的六个评审面共同继承：`TARGET_TYPE_VALUES` 的 `phase-spec` · `charter` · `plan` · `single-spec` · `wave` · `branch`）点 `cl:read-only-round`，每条带恰好点名其中一条。`PROMPT_VERSION` 前进到 38 并落新封条摘要；加生产链按带臂（A1 / A2）、壳层恰一臂（A3）、切分臂（A4）；建一条只声明 `@oscaner-skills/cdd-engine` 的 `minor` changeset。

#### Files
- Modify: packages/cdd-engine/src/surface/render/templates.ts
- Test: packages/cdd-engine/src/surface/render/__tests__/render.test.ts
- Test: packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts
- Create: .changeset/commit-clause-split.md

#### Consumes

**Spec anchor**

§D1

- 工作带的子句只带提交义务
- 评审带的子句只带 read-only 陈述
- 两条合起来逐字节就是今天那一条
- 两条声明在 `CLAUSES` 一处、壳表点名哪一条
- 名字归计划
- 带集由 `WORK_MODES` 与 `TARGET_TYPE_VALUES` 两族合并派生

§D2

- 技能面不动

§D3

- 判定面不动

§A1

- 正面：工作带的渲染提示含「Commit each round's change as one atomic conventional commit」
- 负面：工作带的渲染提示不含「committing belongs to the orchestrator」
- 生产链锚：判据读 `assembleDispatchFrame` 的产出，不是测试自拼的夹具

§A2

- 正面：评审带的渲染提示含「A read-only round has nothing to commit」
- 负面：评审带的渲染提示不含「Commit each round's change」

§A3

- 每个带恰一：每个带的壳文本里两条子句引用恰为一，零条或两条都红
- 带名集派生：从 `WORK_MODES` 与 `TARGET_TYPE_VALUES` 两族合并派生九条带，不手抄第二份清单

§A4

- 不新造词：工作句 + 一个空格 + 评审句 = 拆分前 `cl:atomic-commit` 的字节

§A5

- 版本 + 摘要同批：`PROMPT_VERSION` 前进一格并落新摘要
- `emit:check` fresh：改完 `pnpm run emit:check` 仍须 fresh

§Constraints

- 子句文本不新造词
- 一处声明
- 不改技能、不改判定
- 封条同批
- 消费面纯净
- 版本级：只声明 `@oscaner-skills/cdd-engine` 的 `minor`

**A symbol on the tree**

- `packages/cdd-engine/src/surface/render/templates.ts#CLAUSES`（`cl:atomic-commit` 一条两句话的文本）· `packages/cdd-engine/src/surface/render/templates.ts#MODE_SHELLS`（三个工作壳各点名 `{{> cl:atomic-commit}}` 一次）· `packages/cdd-engine/src/surface/render/templates.ts#REVIEW_TAIL`（点名 `{{> cl:atomic-commit}}` 一次，六条评审壳共同继承）· `packages/cdd-engine/src/surface/render/templates.ts#REVIEW_SHELLS` 与 `#REVIEW_VARIANTS`（六个评审面）· `packages/cdd-engine/src/surface/render/templates.ts#WORK_MODES` 与 `packages/cdd-engine/src/docs/identity/types.ts#TARGET_TYPE_VALUES`（两族名单：3 + 6 = 9 条带的并集，不是乘积）· `packages/cdd-engine/src/surface/render/templates.ts#PROMPT_VERSION`（今天 37）与 `packages/cdd-engine/src/surface/render/templates.ts#REVIEW_CLAUSE_REST`（**已经**带「committing belongs to the orchestrator」这一短语 —— 是 A2 正面臂必须钉只读句子句独有字节的原因）· `packages/cdd-engine/src/run/dispatch/frame-assembly.ts#assembleDispatchFrame`（生产链的装配处）· `packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts` 的 `bandsOf()`（`WORK_MODES` + `TARGET_TYPE_VALUES` 两族并集）· `shellOf(band)`（壳的声明文本）· `positionalForBand(band)`（经 `assembleDispatchFrame` 产出的那条 positional）· `packages/cdd-engine/src/surface/render/__tests__/render.test.ts` 的 `allBands()` · `bandTextOf(band)` · 封条臂与 `BAND_CONTRACT_SEALS`（今天 `[37, "69cdfec…"]` 一行）

**A prior task's delivery**

- 无（`DependsOn: none`）

#### Produces
- `CLAUSES` 里两条子句：`cl:atomic-commit`（只留工作句）与 `cl:read-only-round`（只留只读句）—— 两个键名写死；`REVIEW_TAIL` 点名 `cl:read-only-round`，三个工作壳仍点名 `cl:atomic-commit`。
- `PROMPT_VERSION = 38` 与 `BAND_CONTRACT_SEALS` 的 `[38, <新摘要>]` 一行。
- `frame-assembly.test.ts` 的四条新臂（A1 / A2 / A3 / A4）与 `.changeset/commit-clause-split.md`。

#### Steps
- 在 `CLAUSES` 里把那条子句切成两条：`cl:atomic-commit` 只留第一句，新增键 `cl:read-only-round` 只留第二句；两键名写死；`REVIEW_TAIL` 的 `{{> cl:atomic-commit}}` 改为 `{{> cl:read-only-round}}`，三个工作壳不改 — checkable: `rg -n 'cl:atomic-commit|cl:read-only-round' packages/cdd-engine/src/surface/render/templates.ts` 的每一命中归下列三类之一、未归类为空：**键声明**（`"cl:atomic-commit":` 与 `"cl:read-only-round":` 各一行）· **工作壳引用**（`- {{> cl:atomic-commit}}` 在 `implement` · `fix` · `docs-fix` 三处各一行）· **`REVIEW_TAIL` 的引用**（`- {{> cl:read-only-round}}` 一行）；`rg -n 'committing belongs to the orchestrator' packages/cdd-engine/src/surface/render/templates.ts` 命中两处、且两处都不在 `cl:atomic-commit` 的文本里：`REVIEW_CLAUSE_REST`（既有，不改）与 `cl:read-only-round`（本步新键）
- `PROMPT_VERSION` 从 37 前进一步到 38，并在同一次改动里把 `render.test.ts` 的 `BAND_CONTRACT_SEALS` 那一行换成 `[38, <新摘要>]` —— 摘要取自跑封条臂时它报出的值 — checkable: `rg -n 'const PROMPT_VERSION' packages/cdd-engine/src/surface/render/templates.ts` 命中 `= 38;`；`rg -n 'BAND_CONTRACT_SEALS' -A3 packages/cdd-engine/src/surface/render/__tests__/render.test.ts` 只有 `38` 一行键、无 `37` 残留；`pnpm -C packages/cdd-engine exec vitest run src/surface/render/__tests__/render.test.ts` 全绿
- 在 `frame-assembly.test.ts` 加生产链按带臂（A1 · A2）：从 `bandsOf()` 派生九条带，工作带三条（`WORK_MODES`）各判 `positionalForBand(band)` **含**「Commit each round's change as one atomic conventional commit」且**不含**「committing belongs to the orchestrator」；评审带六条（`TARGET_TYPE_VALUES`）各判它**含**「A read-only round has nothing to commit」（只读句子句独有字节，不是 `REVIEW_CLAUSE_REST` 也有的那句）且**不含**「Commit each round's change」 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/dispatch/__tests__/frame-assembly.test.ts` 全绿；臂的带名集由 `bandsOf()` 派生、不手抄第二条名单（评审读代码判）
- 在同一文件加两条壳层臂：A3 —— 对 `bandsOf()` 的每一条带，`shellOf(band)` 里 `{{> cl:atomic-commit}}` 与 `{{> cl:read-only-round}}` 两条引用的出现次数之和恰为 1（零条或两条都红）；A4 —— `TEMPLATE_PROMPT.clauses["cl:atomic-commit"] + " " + TEMPLATE_PROMPT.clauses["cl:read-only-round"]` 等于拆分前那条子句的字节（工作句 + 一个空格 + 只读句） — checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/dispatch/__tests__/frame-assembly.test.ts` 全绿；两臂都以 `bandsOf()` / 声明的子句文本为判据，不手抄带清单
- 新建 `.changeset/commit-clause-split.md`：front-matter 只声明 `"@oscaner-skills/cdd-engine": minor`，正文写清提示字节变了（工作带与六条评审带各只读对自己为真的那半） — checkable: `rg -n '"@oscaner-skills/cdd-engine": minor' .changeset/commit-clause-split.md` 命中一处；`rg -n 'major|kairos' .changeset/commit-clause-split.md` 无输出
- 收尾跑全门禁 — checkable: `pnpm run validate` exit 0（含 `emit:check` fresh 与 `check:dist-smoke`）

#### Acceptance
九条带（`WORK_MODES` 的 3 + `TARGET_TYPE_VALUES` 的 6，并集）经 `assembleDispatchFrame`（`positionalForBand`）产出的提示各判：工作带三条含「Commit each round's change as one atomic conventional commit」且不含「committing belongs to the orchestrator」；评审带六条含「A read-only round has nothing to commit」且不含「Commit each round's change」。每条带的壳文本里两条子句引用之和恰为 1（A3）；两条子句文本以「一个空格」相连等于拆分前的字节（A4）；`PROMPT_VERSION` 为 38、`BAND_CONTRACT_SEALS` 只有 `[38, …]` 一行且封条臂绿（A5）。`pnpm -C packages/cdd-engine exec vitest run src/surface/render/__tests__/render.test.ts src/run/dispatch/__tests__/frame-assembly.test.ts` 全绿；`pnpm run validate` exit 0。

#### DependsOn
none

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-15 | 初稿：一任务一任务波 —— 拆 `cl:atomic-commit` 为 `cl:atomic-commit` + `cl:read-only-round`、`REVIEW_TAIL` 点只读句、封条 37→38、四条验收臂（A1 / A2 生产链 · A3 壳层恰一 · A4 切分）与 cdd-engine 的 `minor` changeset | kang |
| v0.2 | 2026-12-15 | 评审 1 回填：`Consumes` 改成三块标签（**Spec anchor** · **A symbol on the tree** · **A prior task's delivery**），规格锚按节名逐需求一行 | kang |
