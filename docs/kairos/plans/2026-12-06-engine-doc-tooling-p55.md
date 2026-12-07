---
title: '完整性与严重度的边界（P55 实施计划）'
doc-type: plan
date: 2026-12-07
slug: 2026-12-06-engine-doc-tooling-p55-design
base: feat/p55-completeness-severity
---

## Constraints

- 随包正文（`packages/kairos/skills/**`）英文为主，零引擎内部名、零规格小节号 —— 落进正文的句子只写可观察的事（既有 `grep-sweep-regression` 与 `skill-surface-consistency` 的臂守着）。
- 判据只住规格；章程、记录与技能正文里的摘要只指向，不转述（规格 §2.10）。
- 本相位唯一一处引擎改动面：轮的上下文 `CYCLE` 一格 + 评审帧三句 + `PROMPT_VERSION` + `BAND_CONTRACT_SEALS` 摘要 + 一条真派发臂；判据表（`docs/judging/criteria.ts`）、骨架元素、契约面、派发前那道门一字不动（规格 §5.3）。
- 不新增技能小节：义务写进既有节点的 `Do` / `Exit` 与既有 bullet；`branches/*.md` 的 `^### ` 行集合不变。
- 每条臂的红面必须「今天绿、坏则红」；一条臂能用手工字面量满足时它没在测那个机制。

### Task 1: 引擎 · 轮的上下文新增 CYCLE 一格

#### Objective
轮的上下文新增一格 `CYCLE`，值取账本本轮的 `cycle`（按 op 计），四个布局都印；评审帧固定文本加三句纪律，`PROMPT_VERSION` 随文本抬一次，并同批更新守着 band 契约的摘要。

#### Files
packages/cdd-engine/src/run/dispatch/values.ts · packages/cdd-engine/src/surface/render/templates.ts · packages/cdd-engine/src/surface/render/__tests__/render.test.ts

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §2.11 — 轮的上下文新增一格，值等于本轮的 `cycle`（账本 `run/ledger/identity.ts#RoundIdentity` 已有的字段，按 op 逐轮递增），不引入新字段
- 规格 §2.11 — 格名取账本字段名本身；一个词只留一种用法
- 规格 §2.11 — 四个布局都印这一格；纪律句按 op 措辞
- 规格 §2.11 — 评审帧固定文本三句：第 N 轮 / 前序载体在 `WORKSPACE_DIR` 下可自行读（上下文，不是输入契约）/ 前序 `rejected` 是先例不是命令，未改且未被波及的字节不必重判
- 规格 §5.3 — 唯一一处引擎改动；判据表 / 骨架 / 契约 / 派发前那道门一字不动
- 规格 §5.3 — 抬版本 = 版本常量 + `BAND_CONTRACT_SEALS` 摘要两处同批
- 规格 验收「§2.11 的 CYCLE 格与它的臂」

**树上符号（不进入 `U`）**
`values.ts#PLAIN_CELLS` · `values.ts#DispatchValues.compose` · `templates.ts#REVIEW_CONTEXT` · `templates.ts#PROMPT_VERSION` · `render.test.ts#BAND_CONTRACT_SEALS` · `render.test.ts#bandContractDigest`

#### Produces
`PLAIN_CELLS` 多一个裸名 `CYCLE`、`compose` 一行按账本赋值；`REVIEW_CONTEXT` 多一行、帧文本多三句、`PROMPT_VERSION` 加一；`BAND_CONTRACT_SEALS` 收录新摘要。

#### Steps
- 在 `PLAIN_CELLS` 加裸名并让 `compose` 按本轮 `cycle` 赋值 — checkable: `grep -c '"CYCLE"' packages/cdd-engine/src/run/dispatch/values.ts` 命中（失败形状：零命中即未落）
- 在 `REVIEW_CONTEXT` 加 `CYCLE` 行、帧文本加三句、`PROMPT_VERSION` 加一 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/surface/render/__tests__/render.test.ts`（失败形状：摘要不符时红）
- 同批更新 `BAND_CONTRACT_SEALS` — checkable: 同一命令转绿

#### Acceptance
- 四个布局的提示里各出现一次 `CYCLE`，值为本轮 `cycle`
- 帧文本三句各一次
- `git diff --stat -- packages/cdd-engine/src/docs` 为空；`PROMPT_VERSION` 与摘要同批一致

#### DependsOn
none

### Task 2: 文档面入口 · 两级校准与禁区闭合

#### Objective
`cdd-docs-review` 入口的分档判据换成「会不会改变行动者要做什么」的两个等级（英文），禁区由派生写出，并在同批改 `self-review-obligations.test.ts` 的 `CALIBRATION_PARTS`。

#### Files
packages/kairos/skills/cdd-docs-review/SKILL.md · packages/kairos/tests/self-review-obligations.test.ts

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §4.1 — blocker = 跟着走会产出不同的、或不可察觉地错的东西；warn = 证据面有误，或留了一个能记进产物的选择
- 规格 §4.2 — 形状只在入口写一次；四个分支的行动者句零改动
- 规格 §4.3 — 轮次不是任何一条判据的输入
- 规格 §2.8 — 禁区由派生给出：随包正文 + 引擎判据文本；例外 = 本相位自己的记录与章程；规格引用该措辞不在禁区内
- 规格 验收「§4 严重度的形状」

**树上符号（不进入 `U`）**
`self-review-obligations.test.ts#CALIBRATION_PARTS` · `#CALIBRATION_HEAD`

#### Produces
入口的 calibration 块换成两等级与派生禁区；`CALIBRATION_PARTS` 两条旧档句换成新的两条。

#### Steps
- 重写入口的分档句与禁区句（英文，不带引擎名与符号名） — checkable: `pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts`（失败形状：`CALIBRATION_PARTS` 未同批改时红）
- 同批换 `CALIBRATION_PARTS` 的两条 — checkable: 同一命令转绿
- 确认四个分支未被改动 — checkable: `git diff --stat -- packages/kairos/skills/cdd-docs-review/branches` 为空

#### Acceptance
- 两等级各一句、各一次，且能被「会不会改变行动者要做什么」判定
- 三句旧档句零出现；四条行动者句零改动

#### DependsOn
none

### Task 3: 作者面 · 三份编排技能的 Ruling Landing 与 cdd-spec-writer 的矩阵句

#### Objective
三份编排技能的 `Ruling Landing` 改成同一句（复制不推导 · `none` 就是没有 · 名字不对的同族文件不是输入），`cdd-spec-writer` 的 `author-spec` 加一句英文矩阵句（六件事）、`pin` 行改两格语法、写作纪律加摘要只指向。

#### Files
packages/kairos/skills/cdd-spec-writer/SKILL.md · packages/kairos/skills/cdd-plan/SKILL.md · packages/kairos/skills/cdd-dev/SKILL.md

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §1.1 — 落点是一句英文，逐项携带六件事：表 · 行 · 列（并声明每列的类）· 格与单位 · 位次；验收判「逐项携带」，不判与中文引文字节相等
- 规格 §2.4 — pin 的两种写法：模块级符号写 `path#SYMBOL`，类成员写 `path#Class#member`；行号不是 pin；两行作者技能逐字相同由既有臂守
- 规格 §2.10 — 摘要只指向，不复述判据
- 规格 §5.1 / §5.2 — 照引擎印出的路径逐字复制、不推导；`none` 就是没有
- 规格 验收「§2.4 / §2.10 / §5.1 / §5.2」

**树上符号（不进入 `U`）**
三份 `SKILL.md` 各自的 `Ruling Landing` 不变式 · `cdd-spec-writer#author-spec` 的 `pin` 行 · `packages/kairos/tests/claim-shapes.test.ts` · `tests/skill-surface-consistency.test.ts`

#### Produces
三行逐字节相同的 `Ruling Landing`；`author-spec` 的矩阵句与两格 pin 语法；摘要只指向一句。

#### Steps
- 三行 `Ruling Landing` 改成同一句 — checkable: `pnpm -C packages/kairos exec vitest run tests/skill-surface-consistency.test.ts`（失败形状：三行不同文时红）
- `author-spec` 加矩阵句（英文，六件事） — checkable: `grep -c "each column's class" packages/kairos/skills/cdd-spec-writer/SKILL.md` 非零（失败形状：零命中即未带列类）
- `pin` 行改两格语法并与 `cdd-plan` 同文 — checkable: `pnpm -C packages/kairos exec vitest run tests/claim-shapes.test.ts`

#### Acceptance
- 三行逐字节相同；两行 pin 行逐字相同（两条既有臂绿）
- 矩阵句不含引擎内部名与规格小节号
- 三份技能正文零 `.rulings.md` / `.rulings.json` 字面

#### DependsOn
none

### Task 4: 两个分支 · 乘积与逐格四读

#### Objective
`branches/overall.md` 的 `inventory` 与 `branches/phase-spec.md` 的 `whole-doc self-read` 各承接完整性：乘积即文档声明的那张表、四读、列类第一问、成对计数 —— 两处措辞可以不同，判据必须同一。

#### Files
packages/kairos/skills/cdd-docs-review/branches/overall.md · packages/kairos/skills/cdd-docs-review/branches/phase-spec.md

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §1.1 — 乘积 = 文档为某一套产物声明的那张表；几张表就是几个乘积，按表逐个适用；矩阵四维各有家（表 = (板, 档) · 行 = 行族 · 列 = 数据列 · 格 = 字节 + 单位 · 位次 = 行级）
- 规格 §1.2 — 列的三个类互斥（测量 / 身份 / 叙述），由文档声明；未声明即 finding；单位闭集四成员
- 规格 §1.3 — 位次两种写法各有着落（含端点）
- 规格 §1.4 — 四读 + 第四读（占位符即缺陷）；第一问是「声明了列类吗」
- 规格 §2.9 — 一个测量一个家
- 规格 验收「§1.1 / §1.2 / §1.3 / §1.4」

**树上符号（不进入 `U`）**
`branches/overall.md#inventory` · `branches/phase-spec.md#whole-doc self-read`（`Do` 与 `Exit`）

#### Produces
两处各一对计数（定义过的格 / 四读全过的格）+ 列类第一问；`inventory` 侧与既有一对并列，不掺。

#### Steps
- `overall#inventory` 的 `Exit` 写四读、列类第一问与那一对 — checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts`（失败形状：`^### ` 行集合变化时红）
- `phase-spec#whole-doc self-read` 的 `Do` 写问句、`Exit` 写那一对 — checkable: `grep -c "four reads" packages/kairos/skills/cdd-docs-review/branches/phase-spec.md` 命中一次

#### Acceptance
- 两处的判据同一（措辞可不同）；各出现一次
- 两处 `^### ` 行集合不变

#### DependsOn
3

### Task 5: phase-spec 分支 · 判据的形状（五处）

#### Objective
`branches/phase-spec.md` 的四个节点各承接判据的形状：五个边界输入、一词一义、字段承载其意、先决条件指访问器、退役留零出现臂、点名机制带读到的形状、加臂先查。

#### Files
packages/kairos/skills/cdd-docs-review/branches/phase-spec.md

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §2.1 — 五个边界输入（空值 · 未变 · 一对多 · 记录缺字段 · 并列键），每格一条结论
- 规格 §2.2 — 一个词一种用法；变更历史行与记录里的旧语句是历史陈述，不参与
- 规格 §2.3 — 字段承载其判据的意思
- 规格 §2.5 — 每条退役留一条可红断言
- 规格 §2.6 — 点名树上机制的句子带读到的形状（`Present tense is refused` 的推论，不新增节点）
- 规格 §2.7 — 要求新增臂的验收点名它不复述的既有臂
- 规格 验收「§2 十一条的落点」

**树上符号（不进入 `U`）**
`reading evaluation` · `whole-doc self-read` · `carrier sweep` · `resolution check` · 该文件的 `Present tense is refused` 块

#### Produces
四处 `Exit` 各一对计数与那一问；`Present tense is refused` 那块多一句推论。

#### Steps
- `reading evaluation` 补五个边界输入与那一对 — checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts`
- `carrier sweep` 补字段承载其意与 §2.6 推论 — checkable: 同一命令
- `resolution check` 补零出现臂与 §2.7 一问 — checkable: 同一命令
- `whole-doc self-read` 补一词一义 — checkable: 同一命令

#### Acceptance
- 五处各一问、各一对计数，不重复
- `Present tense is refused` 仍是一块；`^### ` 行集合不变

#### DependsOn
4

### Task 6: 计划面 · 分支四问与 author-plan 的判据

#### Objective
`branches/plan.md` 四个节点各补一问（射程 · 路径存在性 · 落法集合 · 退出码），`cdd-plan` 的 `author-plan` 把八条判据落进既有 bullet（`Citations` · `Task sizing` · `Acceptance`），`Claimed to pin` 只留指向。

#### Files
packages/kairos/skills/cdd-docs-review/branches/plan.md · packages/kairos/skills/cdd-plan/SKILL.md

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §3.1 — 读数的主语 = 拥有它的任务的写面（四个从句）
- 规格 §3.2 — `Files` 每行一条读数
- 规格 §3.3 — 三个前缀各一句 + `Test:` 命中 + `Other:` 归类理由，写成「命令 + 失败形状」
- 规格 §3.4 — 同波写面不相交；冲突收窄写面
- 规格 §3.5 — 不许要求后序波先完成
- 规格 §3.6 — 零改动写成 `git diff --stat … -- ` 后接被点名路径，结果为空
- 规格 §3.7 — `rg` exit 2 与 exit 1 的区分
- 规格 §3.8 — 落法集合相等
- 规格 §2.4 — pin 只指向声明点
- 规格 验收「§3.1–§3.8 / §2.4」

**树上符号（不进入 `U`）**
`branches/plan.md` 的 `mapping sweep` · `write-surface sweep` · `spec-literal sweep` · `marker sweep` · 该文件的 `Claimed to pin` · `cdd-plan#author-plan` 的 `Citations` / `Task sizing` / `Constraints` bullet

#### Produces
分支四问各一次；`author-plan` 的八条判据落进既有 bullet（不新增 bullet）；`Claimed to pin` 只剩指向。

#### Steps
- 分支四个节点各补一问 — checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts`
- `author-plan` 的 `Citations` 写四个从句、路径三句、退出码 — checkable: `grep -c "Citations" packages/kairos/skills/cdd-plan/SKILL.md` 非零
- `Task sizing` 写同波互斥、`Acceptance` 写 diff 形状 — checkable: 同一命令
- `Claimed to pin` 只留指向 — checkable: `grep -c "module path" packages/kairos/skills/cdd-docs-review/branches/plan.md` 为零

#### Acceptance
- 八条判据各落在既有 bullet 里，不新增 bullet
- 分支四问各一次；`^### ` 行集合不变

#### DependsOn
3

### Task 7: 引擎 · CYCLE 的真派发臂

#### Objective
两条臂：同一行同 op 连续两次派发，`CYCLE` 递增；四个布局各印这一格。

#### Files
packages/cdd-engine/src/run/dispatch/__tests__/dispatch.test.ts

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §2.11 — 第二次的 `CYCLE` = 第一次 + 1，第一次为 `1`；换一个 op 的第一次回到 `1`
- 规格 §2.11 — 四个布局都印这一格
- 规格 验收「§2.11 的 CYCLE 格与它的臂」

**树上符号（不进入 `U`）**
`dispatch.test.ts` 的假子进程夹具 · `values.ts#PLAIN_CELLS`

#### Produces
递增臂与在场臂各一。

#### Steps
- 写递增臂 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/dispatch/__tests__/dispatch.test.ts`（失败形状：把 `compose` 的 `CYCLE` 赋值删掉，该臂必红）
- 写四个布局的在场臂 — checkable: 同一命令

#### Acceptance
- 删掉 `compose` 的那行赋值，两条臂都红
- 值从账本读，不用手工字面量拼

#### DependsOn
1

### Task 8: changeset 与全量门

#### Objective
加 changeset（两包 minor）并跑全量门与生成物检查。

#### Files
.changeset/p55-completeness-and-severity.md

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §5.3 — 一处引擎改动 + 随包正文的方法论改动
- 仓库纪律 — 行为变化即加 changeset；判据的家横跨两包，两包 minor

**树上符号（不进入 `U`）**
`.changeset/README.md` · `scripts/__tests__/changeset-levels.test.ts`

#### Produces
一份 changeset：`@oscaner-skills/cdd-engine` minor · `@oscaner-skills/kairos` minor。

#### Steps
- 写 changeset — checkable: `pnpm exec vitest run scripts/__tests__/changeset-levels.test.ts`（失败形状：等级越界时红）
- 跑全量门 — checkable: `pnpm run validate`（失败形状：任一 job 非零即未过）

#### Acceptance
- `pnpm run validate` 退出 0
- `pnpm run emit:check` 报 fresh

#### DependsOn
1,2,3,4,5,6,7

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-07 | 初稿。八任务四波：W1 引擎 CYCLE 格 · 文档面入口 · 三份编排技能的 Ruling Landing 与 `author-spec` 矩阵句；W2 两个分支的乘积与四读 · 计划面（分支四问 + `author-plan`）；W3 phase-spec 的判据形状（同文件续写）；W4 引擎真派发臂 · changeset 与全量门。波宽 3 · 2 · 2 · 1。 | Claude（编排者 · 2026-12-07） |
