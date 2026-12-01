---
title: 'P48 · 消费面缺一件与多三件：cdd-docs-review · 十一问退休 · 自有工具退场'
doc-type: plan
date: 2026-12-01
slug: '2026-12-01-engine-doc-tooling-p48'
base: develop
---

## Constraints

- **不新增判据**：本相位只搬与删。任何一条「再加一条规则」的诉求要先把它的面说清（结构面归引擎、散文面归技能、纪律无判官）
- **技能是消费者面**：English-primary · 零相位号 · 零重构史 · 零「为什么否决了 X」
- **零复述**：技能与两个 authoring skill 都不复述八条义务正文与严重度 rubric（`RUBRIC_RESTATEMENTS` 的既有禁则扩到技能面）
- **技能不自立 lens 词表**：`lens` 是每个 finding 的字段，也是引擎的枚举 —— 散文不拥有一个引擎的枚举，否则「哪个 lens 合法」就有了第二个家，而 finding 的 schema 只认一个
- **技能不带 reference face 表**：那张按 `INPUT_*` 指面的表留在 prompt 里（技能缺失时它必须仍然成立），技能只写「按 round context 指名的面判」
- **退役就是删**：不留半边的机械（渲染器搬而判断丢、词表留而读者亡）
- 语料零改动：不动 `docs/kairos/specs|plans/**` 的任何既有文档

### Task 1: 座位换人 —— 一个新技能，一个旧技能

#### Objective
`SKILL_ROSTER` 是六人闭合集，且 `skill-anatomy.test.ts` 要求「目录扫描 == 名册」。所以「出一个」与「进一个」必须落在同一个提交里：删 `cdd-report` 的目录与名册行、建 `cdd-docs-review` 的目录与名册行，同批把 `REF_KEYS` 的键换掉。新技能按本仓 `SKILL_ANATOMY` 写全（digraph · 节点四元素 · 不变式表 · 失败面表），并携带**两种模式**（派发轮 / 作者侧自审）。

#### Files
packages/kairos/skills/cdd-report/ · packages/kairos/skills/cdd-docs-review/SKILL.md · packages/cdd-engine/src/docs/identity/skill-anatomy.ts · packages/cdd-engine/src/env/process/host.ts · packages/kairos/tests/cdd-report-create-flags.test.ts · packages/kairos/tests/issue-type-contract.test.ts · packages/kairos/tests/self-review-obligations.test.ts · packages/kairos/skills/cdd-dev/SKILL.md · packages/kairos/README.md · packages/kairos/tests/skill-anatomy.test.ts · packages/kairos/tests/review-loop-clean-tree.test.ts

#### Consumes
`SKILL_ROSTER` 的六格 · `skill-anatomy.test.ts` 的目录扫描臂 · `self-review-obligations.test.ts#ROSTER` 的模块级 `readFileSync` · `REF_KEYS`。

#### Produces
- `packages/kairos/skills/cdd-docs-review/SKILL.md` —— 一份评审程序，`role: "utility"` / `family: "onepass"`（一次性流程、无自环、无 `NEXT-LOOP` 枢纽）
- 它的**两种模式**：派发轮模式（有载体 · 结论归引擎 · findings 写 `OUTPUT_HANDOFF` · 不打印 · **一次评审一个 agent**，覆盖 `code-review` 的并行默认）与作者侧模式（只取三面判据与八条义务 id 作自审清单 · 缺陷就地改 · 零载体零 status 零打印）
- 八条 `SELF_REVIEW_OBLIGATIONS` 的 id 逐条列出
- **十一问的问句正文**，按 `LENS_QUESTION_ROWS` 的 id 携带（`plan-completeness` … `overall-boundary`），各带原句 —— 引擎侧那十一行由 Task 3 退场，于是这次移动的接收方先就位
- `SKILL_ROSTER` 的 `cdd-report` 行换成 `cdd-docs-review`；`REF_KEYS` 同批换键；`SKILL_ANATOMY` 的 `enderShapeRule` 措辞与 `SkillRosterRow.family` 的 doc comment 里那个举例同批换到新席位（规则本身一字不改，换的是它举的例子；旧名在 `skill-anatomy.ts` 里共三处 —— 这条 doc comment、名册行、`enderShapeRule` —— 而名册头注释并不带旧名）
- `self-review-obligations.test.ts#SELF_REVIEW_POINTERS` 同批重指：技能携带注册名之后，`SURFACE.carrying("SELF_REVIEW_OBLIGATIONS")` 立刻多一名成员，而那条臂的期望集是「两个作者侧流程」—— 不重指则本任务落地即红。期望集写成三名（新技能 + 两个尚未迁移的作者侧流程），臂的标题与注释同批改口；Task 5 把两处指路换成 import 之后，它收成一名

#### Steps
- 先建目录与最小 `SKILL.md`，同时把名册行换掉 —— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 在换行的瞬间是绿的；只建目录不换名册（7 目录 vs 6 行）或只换名册不建目录（6 目录 vs 7 行）各红一次
- 写满 `SKILL.md` 的骨架节：`## Flow Digraph`（mermaid）· `## Node Definitions` 的 `### \`node\`` 四元素 · `## Invariants` · `## Failure Modes` —— checkable: 去掉任一节或把 `###` 名改成非反引号形，`skill-anatomy.test.ts` 的对应臂红
- 写三面判据与失败形态目录（世界面 · 自洽面 · 合同相符面；七类失败形态各一句识别问句）—— checkable: 正文出现「谁写 / 谁读 / 在哪一步被折叠」这一问，且不含任何 `docs/kairos/**` 相位号
- 写两种模式，并把边界写死：派发轮三条只对 review 轮成立 —— checkable: 作者侧模式那一段里 `OUTPUT_HANDOFF` 零命中（这是 `#### Acceptance` 那条臂的料）
- 逐条列出八条义务的 id（`evidence-before-assertion` … `field-provenance`），正文不复述 —— checkable: 八个 id 各命中一次；技能里不出现 `RUBRIC_RESTATEMENTS` 的三个锚句
- 同批改两处**换座的原子后果**：`cdd-dev/SKILL.md` 的 `Fail` 收件人从 `kairos:cdd-report` 换成一个非 `kairos:` 的收件人（仓库 issue 表单），`packages/kairos/README.md` 的技能表行与链外句点名新技能、去掉旧名 —— 只做**绿门的最小改动**（按角色的重写归 T5 与 T6）—— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-surface-consistency.test.ts tests/presentation-surface.test.ts` 两文件全绿（⑭ 与名册臂在换键的那一刻就红，不修则整套 validate 从 W1 起一直红）
- 删 `cdd-report` 目录；同名删除两个按路径读它的测试（`cdd-report-create-flags.test.ts` · `issue-type-contract.test.ts`）—— checkable: 删目录而不删这两份测试时，两文件各自红一次（用例内 `readFileSync` 抛 ENOENT）
- 把 `self-review-obligations.test.ts#ROSTER` 换成新的六人册 —— checkable: 该文件在删目录后仍能加载（模块级 `readFileSync` 不再指向一个不存在的路径）
- 技能携带十一问：写成**一个可解析的声明块** —— 十一条编号条目，每条形如「序号 · 反引号包住的注册表 id · 破折号 · 问句原句」，问句照抄、不带 lens 值 —— 块是结构臂的唯一读面，形状先定死，接受方不必猜解析规则 —— checkable: 编号条目答十一条（`grep -c '^[0-9]\{1,2\}\. ' packages/kairos/skills/cdd-docs-review/SKILL.md`）；id 集合与每格问句正文非空由 Task 3 的结构臂判（本任务只判接收方就位，正如那句话在 `src` 侧归零是 Task 3 的验收）；退役句 `Is a condition that must hold left unwritten` 在技能里答 1（示例那半 —— 只验这一句时其余十段可以整段丢掉而所有臂仍绿，所以这一格必须另有结构臂）
- 同批把源文件与测试注释里的裸名换掉：`skill-anatomy.ts` 的三处（`SkillRosterRow.family` 的 doc comment、`SKILL_ROSTER` 的名册行、`enderShapeRule` 的例子）、`skill-anatomy.test.ts` 与 `review-loop-clean-tree.test.ts` 的注释 —— checkable: 文件级 `grep -c 'cdd-report'` 在 `skill-anatomy.ts` 与两份测试文件各答 0（用文件级计数而不是逐位置 grep：步骤的措辞漏一处，只有文件级计数会红），且 `enderShapeRule` 的举例读 `cdd-docs-review`（`family: "onepass"` 的事实不变）
- 同批把 `SELF_REVIEW_POINTERS` 重指成三名 —— checkable: 落地后 `pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` 绿（`carrying` 返回名册序，期望集按同一序写）；把新技能从期望集里删掉，臂报出多出的那一员 `cdd-docs-review`
- 写两种模式时把负向面钉住：一次评审一个 agent · 不自立 lens 词表 · 不复述 reference face 表 —— checkable: 技能里没有逐 lens 的标签集、没有 `INPUT_*` 表

#### Acceptance
`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts tests/self-review-obligations.test.ts tests/skill-surface-consistency.test.ts tests/presentation-surface.test.ts` 全绿（后两套是换座在同一刻红的两条门：⑭ 与名册臂）；`ls packages/kairos/skills` 是六个目录且含 `cdd-docs-review`、不含 `cdd-report`；`grep -c 'kairos:cdd-report' packages/cdd-engine/src/env/process/host.ts` 答 0 且 `grep -c 'kairos:cdd-docs-review'` 答 1；十一问在技能里是十一条编号条目、各以注册表 id 为键（结构臂落在 Task 3）；`cdd-report` 在 `skill-anatomy.ts` 与两份测试文件的注释里零命中；自审指路臂的期望集是三名（新技能 + `cdd-plan` + `cdd-spec-writer`），由该文件全绿证明；技能不带 `INPUT_*` 表、不带 lens 词表。

#### DependsOn
none

### Task 2: 派发面的四格

#### Objective
`DISPATCH.review` 今天只有 `wave` / `branch` 两行。把文档面四格填上 —— **键是 `TargetType`**（`frame.type`），不是 review kind：写成 `spec` 会静默 miss（`rows[frame.type]?.ref ?? null`，不抛不红）。填这一面会让两条今天钉住「文档面无行」的门同时红，所以它们同批改口：那半条反面契约守的是「没有行就不许加前缀」，不是「文档面不许有行」。

#### Files
packages/cdd-engine/src/env/process/host.ts · packages/cdd-engine/src/run/dispatch/frame-assembly.ts · packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts · packages/cdd-engine/src/surface/commands/__tests__/channel-closure.guard.test.ts

#### Consumes
`DISPATCH` · `DispatchTable` 的 `review` 键型 · `run/dispatch/frame-assembly.ts#dispatchSlotOf`（`assembleDispatchFrame` 是这条面的测试入口：`skillRefOf` 是模块私有，不导出）· `TargetType` 的 `TARGET_TYPE_VALUES` 闭集 · `channel-closure.guard.test.ts` 的派发 ref 集臂。

#### Produces
- `DISPATCH.review` 的键域是 `phase-spec` / `single-spec` / `plan` / `overall` 四格，值同指 `kairos:cdd-docs-review`；`wave` / `branch` 不动
- `DispatchTable.review` 的键型在 `wave` / `branch` 之外再覆盖四个文档词 —— 六词 `TargetType` 闭集全落进键域，`host.ts` 的 `satisfies` 同批把它验住（只说「覆盖四词」读不出 `wave` / `branch` 是否还在）
- `frame-assembly.test.ts`：文档面四类各经 `assembleDispatchFrame` 带上该 ref 的前缀（ref 经 `REFS` 的 per-harness 形态：`/kairos:cdd-docs-review` · `/skill:cdd-docs-review`）；「`TARGET_TYPE_VALUES` 每一类都有行」成为新的反面守护 —— 「类型无行」这一类随之不再存在，`carries no prefix when the phase resolves no slot at all` 连同它上方那句注释整块退役（六格填满后改挂到 `fix` 只会得到与既有 `carries no prefix on the fix face` 逐字重复的一条）；「无 slot 不加前缀」只剩 `fix` 那一条臂守着
- `env/process/host.ts` 的 `DISPATCH` 表 docstring 与 `run/dispatch/frame-assembly.ts#dispatchSlotOf` 的 docstring 同批改口：文档面四格各解析到 `kairos:cdd-docs-review`，「文档评审无 ref」的说法不留（`fix` 仍无 slot，这一句留下）
- `channel-closure.guard.test.ts` 的派发 ref 集加上 `kairos:cdd-docs-review`，`REFS` 两形同批派生；该臂上方那句注释同批改口 —— 今天读「the closed pair, and both review slots name one ref key」，而本任务反转的正是这个事实（六个 `TargetType` 行解析出两个 ref 键），改完的臂随即断言三个成员

#### Steps
- 先写失败测试（`frame-assembly.test.ts`）：文档面四类 `TargetType` 各解析出该 ref 的前缀 —— checkable: 落地前该臂红并指名缺的那一格（失败消息带上该 `TargetType`）
- 填四行并拓宽键型 —— checkable: 上条转绿；`npx tsc --noEmit -p packages/cdd-engine` 绿（键型不拓宽时四行编译不过）
- 改写 `frame-assembly.test.ts` 的既有臂：`reads the review faces' slot from the phase and type row` 的后半从「文档面无行、不加前缀」改成「四类各解析出该 ref」；`carries no prefix when the phase resolves no slot at all` 整块删掉（连同它上方那句「A review whose type has no dispatch row」注释）—— checkable: 两条各自可红（抽掉一格 → 闭集臂指名那一格；把 `fix` 塞进 `dispatchSlotOf` 的射程 → `carries no prefix on the fix face` 红）
- `channel-closure.guard.test.ts` 的期望集加 `kairos:cdd-docs-review`，同批改它上方那句注释（`closed pair` 改成六个 `TargetType` 行解析出两个 ref 键）—— 不点这条注释，改完的臂就在一句说反面话的注释下面断言三个成员 —— checkable: 该文件全绿；漏加时该臂红并报出差的成员；`grep -c 'closed pair' packages/cdd-engine/src/surface/commands/__tests__/channel-closure.guard.test.ts` 答 0（反臂：把 `pair` 写回，这一格红）
- 两张表的 docstring 同批改口 —— checkable: `grep -n 'carry none' packages/cdd-engine/src/env/process/host.ts packages/cdd-engine/src/run/dispatch/frame-assembly.ts` 与 `grep -rn 'resolves no skill ref' packages/cdd-engine/src` 各答 0（`carry none` 那半必须按文件收窄：同一短语在 `surface/words/words.ts` 与它的测试里各讲另一件事，属词汇切片的事实，不是本任务要退的那句；反臂：把任一句写回，对应的 grep 红）

#### Acceptance
`pnpm -C packages/cdd-engine exec vitest run src/run/dispatch/__tests__/frame-assembly.test.ts src/surface/commands/__tests__/channel-closure.guard.test.ts` 全绿；`DISPATCH.review` 覆盖全部六个 `TargetType`，文档面四格同指 `kairos:cdd-docs-review`；两 harness 形态各一条断言；`TARGET_TYPE_VALUES` 每一类都在表里有行；该臂的注释与三个成员的期望集一致（`closed pair` 零命中）；两张表的 docstring 不再声明文档评审无 ref。

#### DependsOn
Task 1

### Task 3: 十一问退休

#### Objective
文档侧十一行的 `question` 退场（spec 3 · plan 3 · overall 5），引擎只留 `{ id, reviewKinds, lens }`；prompt 的 `**Criteria — <type>:**` 改成 `id (lens)` 编号表，问句正文住技能。`bodyOf(kind)` **不动** —— 严重度 rubric 与 finding 纪律是引擎唯一源。

#### Files
packages/cdd-engine/src/docs/judging/criteria.ts · packages/cdd-engine/src/docs/judging/__tests__/criteria.test.ts · packages/cdd-engine/src/surface/render/templates.ts · packages/cdd-engine/src/surface/render/__tests__/render.test.ts · packages/kairos/tests/self-review-obligations.test.ts

#### Consumes
`LensQuestionRow` 的 `{ id, reviewKinds, lens, question, face }` · `#forKind` 的空 question 守卫 · `#blockOf` 的拼装 · `CRITERIA.textOf` · `templates.ts#REVIEW_FRAME` 与共享的 `reviewShell`（本任务只给它一条守卫，不改它的字节）。

#### Produces
- `LensQuestionRow.question` 对文档侧三类退场（wave/branch 四行保留）
- `#forKind` 的守卫收窄成「仍带 `question` 的行才校验」
- `#blockOf` 对文档 kind 渲 `id (lens)` 编号表
- `criteria.test.ts` 的三条臂各按自己的投影改写：非空臂按「有 question 的 kind」收窄；**单源臂改成跨包 home**（`src` 侧零命中才是正确结果）；`composes one kind's criteria text from the body and the numbered lens list` 这条拼装臂今天断言 `text` 含 `${index + 1}. ${row.question}`，文档侧的 `question` 退场后它只剩 `1. undefined`，所以它按 kind 分别判两种投影 —— 文档 kind 判 `id (lens)` 形，`wave` / `branch` 判问句正文形（两种投影各一条失败理由，不并成一条）
- **十一问的结构臂**（搭在 `self-review-obligations.test.ts`，与八条义务同形；读技能自己声明的那个块）：十一条编号条目 · 每条的键是 `LENS_QUESTION_ROWS` 的文档侧 id · id 集合双向相等（缺或多各指名成员）· 每格问句正文非空 —— 前两条判形状、第三条判集合，**不判内容**（不比对句子）—— 只比 id 集合时，十段问句正文可以整段丢掉或改写而所有声明的臂仍绿，而本任务之后 prompt 只印 `id (lens)`，于是十一问在读者面前只剩一个 id；跨包单源臂是**第二条独立臂**，它只判 `src` 侧零命中，技能新增问句时不动，所以它看不见集合与形状漂移
- **`question` 字段的集合臂**（搭在 `criteria.test.ts`）：仍带 `question` 的行的 id 集合 == `wave` / `branch` 那四行 —— 对声明数据做集合相等，不判内容；一句句子 grep 只看得见十一行里的一行，字段退场要由套件自己判
- `REVIEW_FRAME` 字节不变，六个 review band 仍**各带**那五处文字**至少一次**（`Read-only` · `Single agent` · `The engine derives the conclusion` · `OUTPUT_HANDOFF` · `scratch/`），且不新增任何指派句 —— 这条守卫是**形状 pin**，不是存在性计数：`render.test.ts` 对六个 `TargetType` **各钉一个行数** —— `cli.review(type).split("\n")` 的长度按类型各有一个期望值（`wave` 42 · `branch` 42 · `phase-spec` 41 · `single-spec` 41 · `plan` 41 · `overall` 43；四个文档类型与两个代码类型的差来自 `**Criteria — <type>:**` 那一条携带的编号表里嵌着的换行，不是第二种拼写），六个值以字面量写在那条臂里（`REVIEW_FRAME`、`REVIEW_TAIL` 与 `reviewShell` 都不导出），任一类型少一个期望值、或任一声明块增删一行即红；**且**那五处文字在每条 band 里各命中至少一次 —— 唯一性交给行数 pin，存在性只钉存活。结论句取 frame 自己的拼写（句首大写的 `The engine derives the conclusion`），或按大小写不敏感匹配 —— `templates.ts` 在 `#### Files` 里只为这条守卫；投影改动住在 `blockOf`

#### Steps
- 先写失败测试：`phase-spec` / `plan` / `overall` 三类的 prompt 投影是 `id (lens)` 编号表 —— checkable: 落地前它印的是问句正文，`render.test.ts` 红
- 先写失败测试：`forKind` 对一行无 `question` 的文档 kind 行不抛错 —— checkable: 落地前它抛 `lens question "<id>" is blank`，`criteria.test.ts` 红
- 删三类问句正文、收窄守卫、改 `#blockOf` —— checkable: 前两条转绿；`grep -c 'Is a condition that must hold left unwritten' packages/cdd-engine/src` 答 0
- 把单源臂改成跨包：问句住在技能，`src` 侧零命中 —— checkable: 该臂在技能新增问句时仍绿、在 `src` 里重新出现问句时红
- 改拼装臂，按 kind 分判两种投影 —— checkable: 只改非空臂与单源臂而把拼装臂留着，`pnpm -C packages/cdd-engine exec vitest run src/docs/judging/__tests__/criteria.test.ts` 在 `1. undefined` 上报红
- 写 `question` 字段的集合臂 —— checkable: 留着任一条文档 kind 的问句正文时该臂红并点名那几个 id；删掉 `wave` / `branch` 四行里任一处 `question` 也红
- 写十一问的结构臂：技能块是十一条编号条目，各以注册表文档侧 id 为键，id 集合与 `LENS_QUESTION_ROWS` 双向相等，每格问句正文非空 —— checkable: 技能少列一个 id 或注册表多一行，该臂红并点名那名成员；把技能里一条 id 改拼一格，红；把任一条目的问句正文清空（只留编号、id 与破折号），红；把一条问句换成另一句仍然完整的话，仍绿（判的是正文在场，不是正文内容）
- 用 `render.test.ts` 钉住 `REVIEW_FRAME` 与六条 band 的形状 —— checkable: 六个 `TargetType` 的行数分别等于 `#### Produces` 列出的那六个期望值、五处文字各命中至少一次，`REVIEW_FRAME` 的 `git diff` 零改动；反臂是在 `REVIEW_FRAME` 里**插入一行**（哪怕不含那五串），行数断言红 —— 只数那五处文字的出现次数看不见这一路：多一句指派散文，五条 presence 断言仍全绿，而 wave / branch 的 prompt 会同时收到 ref 与那句话的双重指派
- `bodyOf` 三种 kind 逐字不变 —— checkable: `git diff` 在 `#bodies` 上零改动

#### Acceptance
`pnpm -C packages/cdd-engine exec vitest run src/docs/judging/__tests__/criteria.test.ts src/surface/render/__tests__/render.test.ts` 全绿；`pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` 全绿；prompt 投影里文档侧是 11 个 `id (lens)`、wave/branch 四行仍是问句正文；十一问在技能里是十一条编号条目、id 集合与注册表文档侧双向相等、每格问句正文非空；`REVIEW_FRAME` 字节不变、六个 review band 的行数按类型各有一条断言（六个值见 `#### Produces`）且五处文字各命中至少一次、无新增指派句；仍带 `question` 的行恰好是 `wave` / `branch` 那四行（集合臂判）；`bodyOf` 零改动。

#### DependsOn
Task 1

### Task 4: 自有工具退场 —— 渲染器、词表、模板与枚举

#### Objective
`cdd issue render` 的唯一调用者是 `cdd-report`，后者已退；渲染器再留着就是半边的机械。同批退掉它唯一读的词表 `ISSUE_TYPES`（docstring 自陈「the ONE source」），并把 `templates/report/issue-body.json` 移出发布包 —— 它唯一的读者是 `scripts/emit.ts`，生成**本仓**的 `.github/ISSUE_TEMPLATE` 两表。搬空即删 `files` 的 `templates/` 条目。components 枚举里 `kairos:cdd-report` **按字符串原地换名**（不按位置 —— 那个序数已经漂过一次），枚举仍 8 项、两个固定头仍在前两位。退役同时抽掉 `surface/` 的**两个实现模块**（`render/issue.ts` · `commands/issue.ts`）与**一条 `Cli` 行**（`issueReport`）—— 它点名的三条自有行（`run` · `report` · `progress`）**仍然存在**，它们正是派生把它们排除在分子之外的那三行。深度判据因此按入口文件派生入口自有行：这次重切归因于**判据自己的形状**（一个条目的自有行是行，但不是转发者），而不是一次缩水 —— 按名字写死的自有行表记录的是判据本身，不是这次退役。

#### Files
packages/cdd-engine/src/surface/render/issue.ts · packages/cdd-engine/src/surface/commands/issue.ts · packages/cdd-engine/src/surface/commands/declare.ts · packages/cdd-engine/src/surface/index.ts · packages/cdd-engine/src/surface/words/words.ts · packages/cdd-engine/src/surface/words/__tests__/words.test.ts · packages/cdd-engine/src/__tests__/slice-invariants.test.ts · packages/cdd-engine/src/surface/render/__tests__/render.test.ts · packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts · packages/cdd-engine/templates/ · packages/cdd-engine/package.json · scripts/emit.ts · templates/report/issue-body.json · .github/ISSUE_TEMPLATE/ · AGENTS.md · README.md · README.zh-CN.md

#### Consumes
`CLI_COMMANDS` · `CliOutcome` 的 `issue-report` 成员 · `IssueCommand` / `IssueReport` / `IssueReportInput` 的导入与再导出 · `issueReport()` 门面 · `Words#issueTypes` · `emit.ts` 的 `issue-body.json` 路径与 `renderIssueYml` · `enums.components` · `files` 声明。

#### Produces
- `IssueReport` / `IssueReportInput` / `IssueCommand` / `issue-report` 在 `packages/cdd-engine/src` 零命中（含 `declare.ts` 的类型导入与 `CliOutcome` 成员、`surface/index.ts` 的导入 / 两行类型再导出 / 门面 / 分派）
- `ISSUE_TYPES` / `IssueType` / `Words#issueTypes` 退场，连同 `words.test.ts` 的三条断言
- 模板住仓库侧（根 `templates/report/issue-body.json`）；`cdd-engine` 的 `files` 只剩 `["dist/"]`
- components 枚举 8 项：两个固定头 + 六个技能，第五个技能项是 `kairos:cdd-docs-review`
- `.github/ISSUE_TEMPLATE/{bug_report,enhancement}.yml` 重新生成，各含新名、不含旧名
- 两处随命令退场的活落点按整块处置：`render.test.ts` 的 `the surface door` 里那条 `cli.issueReport(...)` 断言删掉，该臂标题改成只留 usage 面与 brief 面；`commands.test.ts` 的「declares the eight command words and one row per flag spelling」改成七个词（标题与数组同批，顺序仍按 `CLI_COMMANDS`）—— 两处都不含 `IssueCommand` / `issue-report` 这些字面，所以任何零命中集都看不见它们
- 退役命令在两份测试文件里留下三处散文点名它，而本节的零命中集（`declare.ts` 的 `issue` · `surface/index.ts` 的 `issue type set` · `ISSUE_TYPES`）看不见任何一处：`words.test.ts` 的 describe 标题「the issue type set and the word-table class」与头注释里同名的那条 bullet 下面，就是本任务要删的那条臂 —— 标题与 bullet 同批改成留下的主题（词表类本身）；`render.test.ts` 头部 pin 名册里的「the issue contract」指的是已随渲染器走掉的那一整块 describe —— 从名册里删掉这一项；同文件渲染源排除列表里的 `issue.ts` 是给一个已删模块留的过滤项（`renderSources()` 从磁盘枚举 `.ts`，那条目因此是一条死引用）—— 删掉它
- 命令退场后不再有人读的词汇同批清掉：`declare.ts#CliVerb` 去掉 `"issue"` 成员并把注释改成七个词、`CliLeafName` 去掉 `"render"`、`CliLeafSpec` 的注释举例改掉（`issue render`）、`surface/index.ts` 的头注释去掉「the issue type set」与其下 `issueReport` 那一行 —— 留着它们时 `tsc` 与任何臂都不红，下一位读 `declare.ts` 的人会以为这条命令还在、只是没接线
- 同一个七词事实还声称在四处注释里，同批改到七个：`declare.ts` 的「The eight subcommand declarations」· `surface/index.ts` 的两处（「the eight shells' single handover」与「the same instance for all eight」）· `commands.test.ts` 的头注释「the eight shells」—— 清扫按规则不按标本：本节的零命中臂（`issue` 与 `issue type set`）看不见这四处，而它们声称的正是本任务要退的那个计数
- `slice-invariants.test.ts` 的深度判据从入口文件派生，而不是一张按名字写死的自有行表（今天那张表是 `["run", "report", "progress"]`）：一行的实现体落在入口文件里、不转交本切片的实现模块，它就是入口自有行 —— 判据跟入口文件走，所以这次重切归因于判据自己的形状（自有行是行，不是转发者），不归给一次并不存在的缩水；证明那三行仍是行的邻臂改成断言派生结果，`surface/` 的余量是派生出来的值，不是砍出来的常数
- 四处散文同批搬到新位置：`AGENTS.md` 的 layout 行 · 生成面源表的源列 · re-emit 触发那段路径（三处都写新位置 `templates/report/issue-body.json`），以及根 `README.md` 与 `README.zh-CN.md` 构建树里那条注释（换成根树的同名条目）—— 散文跟着文件走，留一处旧路径，下一次改模板的人就去旧位置改
- 图面那句「cdd-engine ships the CLI and its templates to npm」的事实由本任务的搬迁建立（模板已不在发布包里），图源归 Task 6：两份 `architecture.{en,zh-CN}.json` 在同批改口，本任务不碰生成面

#### Steps
- 先写失败测试：`cdd issue` 不再是合法命令 —— checkable: 落地前它是合法命令，`commands.test.ts` 红
- 删两个源文件、四个符号族、门面与分派 —— checkable: 上条转绿，且 `npx tsc --noEmit -p packages/cdd-engine` 绿（漏一处 typecheck 红并点名）
- 删 `ISSUE_TYPES` 与三条断言，删渲染器与分派的整块测试面：`render.test.ts` 的整个 `the issue body and its contract` describe 连同它的模块级 `IssueBodyRenderer` 导入（该 describe 的每条臂都读这个渲染器：`words` fixture、`issue.types` 与 `issue.langs()` 都在里面），`commands.test.ts` 的 `issue render` 一臂连同 `IssueCommand` 导入 —— checkable: `grep -c 'ISSUE_TYPES' packages/cdd-engine/src` 答 0；两文件全绿且无悬空导入（留着模块级 import 时套件收不上，报 `Cannot find module`）；同批处置另一个 describe 里那两个活落点（`the surface door` 的 `cli.issueReport` 断言、`declares the eight command words …` 那一臂）—— 漏任一处，命令退场后这两个文件各自报 `cli.issueReport is not a function` 与八名数组、七名声明不等
- 同批清掉两份测试文件里点名退役面的三处散文（`words.test.ts` 是四处字面：describe 标题与头注释同名 bullet 各一处）：`words.test.ts` 的 describe 标题与头注释 bullet 改成留下的主题、`render.test.ts` 头部 pin 名册删掉「the issue contract」那一项、同文件渲染源排除列表删掉 `issue.ts` —— checkable: `grep -c 'issue' packages/cdd-engine/src/surface/words/__tests__/words.test.ts` 与 `grep -c 'issue' packages/cdd-engine/src/surface/render/__tests__/render.test.ts` 各答 0（反臂：把任一处写回，对应的计数红 —— 这是文件级计数而不是逐位置 grep，标题上的字同样算；`render.test.ts` 里同一计数也覆盖 `the surface door` 那条臂标题的 `issue` 面）
- 清掉没人再读的词汇：`CliVerb` 的 `"issue"`、`CliLeafName` 的 `"render"`、`CliLeafSpec` 注释里的 `issue render` 举例、`surface/index.ts` 头注释的「the issue type set」与 `issueReport` 一行；同批把四处 `eight` 注释改成七个 —— checkable: `grep -c 'issue' packages/cdd-engine/src/surface/commands/declare.ts` 与 `grep -c 'issue type set' packages/cdd-engine/src/surface/index.ts` 各答 0，`grep -rn 'eight' packages/cdd-engine/src/surface/commands/declare.ts packages/cdd-engine/src/surface/index.ts packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts` 答 0（反臂：把任一旧词或任一 `eight` 写回，对应的 grep 红）
- 重切深度判据：自有行从入口文件派生（一行的实现体在本入口文件里、不转交本切片的实现模块），删掉写死的自有行表，邻臂改成断言派生结果 —— checkable: `grep -c 'OWN_ROWS' packages/cdd-engine/src/__tests__/slice-invariants.test.ts` 答 0；该文件全绿，且邻臂仍在 `surface/` 的派生集里找到 `run` / `report` / `progress` 三行；反臂 —— 把 `progress` 的实现体改成转交一个本切片的实现模块，派生集随之少一行、邻臂点名它（判据跟入口文件走，不跟测试里的名单走）
- 移模板、改 `emit.ts` 路径、删 `files` 的 `templates/` 条目 —— checkable: `pnpm run emit` 仍产出两份形态一致的表单，`pnpm run emit:check` fresh
- 同批把四处散文改到新位置 —— checkable: 两个方向，不是一个归零 —— `grep -c 'packages/cdd-engine/templates' AGENTS.md README.md README.zh-CN.md` 各答 0（旧位置清零）；`grep -c 'templates/report' AGENTS.md` 答 3（三处散文点名新位置，缺一处即红 —— 新位置自身的拼写就命中这个模式，单边归零会把「写到新位置」和「答 0」写成互相矛盾的两条）；两份根 README 用结构性事实判（`packages/cdd-engine/` 子树里 `templates/` 那一行消失、根树出现同名条目，按行读，不按全路径 grep —— 它们是画出来的树，改前改后都答 0）；`pnpm run emit:check` 仍 fresh（散文不在它的射程内，所以这条靠 grep，不靠门）
- 枚举原地换名 —— checkable: 反臂 —— 把新名再改回旧名，`pnpm run emit` 后两份表单出现 `kairos:cdd-report`（双向都验）
- 反向验证发布面 —— checkable: `npm pack --dry-run` 的文件清单里 `templates/` 零命中，且清单与 `files` 声明的条目集一致

#### Acceptance
深度判据从入口文件派生 —— 写死的自有行表不存在（`OWN_ROWS` 零命中）、邻臂在派生集上仍找到 `run` / `report` / `progress` 三行、`surface/` 的余量是派生值而非写死的常数，所以「`pnpm -C packages/cdd-engine exec vitest run` 全绿」不再是这条判据的证明（一张名字表也满足它）；四个符号与 `ISSUE_TYPES` 在 `src` 零命中；`words.test.ts` 与 `render.test.ts` 对 `issue` 各答 0（文件级计数：describe 标题、pin 名册与渲染源排除列表都算）；`npm pack --dry-run` 里 `templates/` 零命中；两份 `.github/ISSUE_TEMPLATE` 由 emit 生成、含新名不含旧名、两个固定头仍在前两位；`packages/cdd-engine/templates` 在 `AGENTS.md` 与两份根 README 里零命中，而 `templates/report` 在 `AGENTS.md` 答 3（三处散文点名新位置）；两份根 README 的构建树按行读：`packages/cdd-engine/` 子树里 `templates/` 那一行消失、根树出现同名条目。

#### DependsOn
Task 1

### Task 5: 作者侧的三处指向

#### Objective
三个地方今天指向错的对象：两个 `self-review` 节点的指路句（换成一次 import，**五问留原地**）· `cdd-plan` 的 author-plan 归因句（点名 `cdd-report`，改为不依赖该技能但**留住那条事实**）· `cdd-design` 的规格节点（会话内直写也须 import 技能自审，写成配对的 ref/pi 两形）。`cdd-dev` 的 `Fail` 收件人不在这里 —— 它随换座在 Task 1 落地，本任务只验证那行的收件人是非 `kairos:` 名字。

#### Files
packages/kairos/skills/cdd-spec-writer/SKILL.md · packages/kairos/skills/cdd-plan/SKILL.md · packages/kairos/skills/cdd-dev/SKILL.md · packages/kairos/skills/cdd-design/SKILL.md · packages/kairos/tests/self-review-obligations.test.ts · packages/kairos/tests/cdd-plan-spec.test.ts

#### Consumes
两处 `self-review` 的既有五问与机械尾巴 · `SELF_REVIEW_POINTERS` · ref/pi 配对写法 · `cdd-plan-spec.test.ts` 的 `/plan record.*first hop/` 臂 · `cdd-dev` 的 `Fail` 行。

#### Produces
- 两处 `self-review` 各携带一处 import（`/kairos:cdd-docs-review` 与 `/skill:cdd-docs-review` 成对，算一处），五问与机械尾巴逐字保留
- `SELF_REVIEW_POINTERS` 收成一名（Task 1 已把新技能写进期望集，两处 import 落地后 `cdd-plan` / `cdd-spec-writer` 不再携带注册名，这一格随之只剩 `cdd-docs-review`）；新增 Σ 臂：技能列出的八个 id 集合 == `SELF_REVIEW_OBLIGATIONS` 的 id 集合（双向）
- 同一文件的另两处散文随集合改口（`packages/kairos/tests/self-review-obligations.test.ts`）：文件头 ① 那条指针说明收成程序本身（不再写成 `×3`，也不再点名 `cdd-spec-writer` / `cdd-plan`），`SELF_REVIEW_POINTERS` 的 doc comment 删掉「尚未把指针换成 import」那句从句 —— 两处都在 T5 之前为真、之后为假，而没有任何臂读它们，所以判据只能落在字面上
- `cdd-plan` 的归因句不再点名任何技能，仍陈述「plan record 是 program chain 的第一跳」；`cdd-plan-spec.test.ts` 的 expect 与标题同批改口
- `cdd-design` 的规格节点多一句：会话内直写也须 import 技能自审 —— 写成 `/kairos:cdd-docs-review` 与 `（pi：/skill:cdd-docs-review）` 的配对形，与两处 `self-review` 节点同形（裸名提及也满足裸名计数，所以判据必须落在配对上）

#### Steps
- 先写失败测试：两个 `self-review` 节点各零命中 `SELF_REVIEW_OBLIGATIONS` 字面、各携带一处配对 import —— checkable: 落地前两处各命中一次旧字面，红
- 先写失败测试：技能列出的八个 id 与注册表 id 集合双向相等 —— checkable: 技能少列一条即红并点名那一条
- 验证 `cdd-dev` 的失败路径（属主在 Task 1，所以这里不是 red-first —— 换座落地的那一刻它已经绿了）—— checkable: `grep -n '\*\*Fail\*\*' packages/kairos/skills/cdd-dev/SKILL.md` 的收件人不含 `kairos:`，且箭头之后文本非空
- 改两处节点：换掉那句指路，五问与机械尾巴一字不动 —— checkable: `git diff` 在两处五问段落上零改动
- 改写 `cdd-plan` 那句并改 `cdd-plan-spec.test.ts` —— checkable: `grep -c 'cdd-report' packages/kairos/skills/cdd-plan/SKILL.md` 答 0，`grep -c 'first hop'` 仍答 1，`grep -c 'cdd-report' packages/kairos/tests/cdd-plan-spec.test.ts` 答 0（头注释与 expect 标题同批改口 —— Task 6 的裸名臂扫到这两棵树，这一处不归零它红），该测试文件全绿
- 给 `cdd-design` 加那句、把 `SELF_REVIEW_POINTERS` 收成一名并新增 Σ 臂 —— checkable: 前两条转绿；`grep -c '（pi：/skill:cdd-docs-review）' packages/kairos/skills/cdd-design/SKILL.md` 答 1（裸名计数对一句未配对的提及同样答 1，所以判的是配对形），且该文件里 `/kairos:cdd-docs-review` 同样在场；把 `cdd-plan` 的旧指路句写回，指向臂报出多出的一员；同一文件的另两处散文同批改口 —— `grep -c 'have not yet swapped' packages/kairos/tests/self-review-obligations.test.ts` 答 0，且文件头 ① 那一行不带 `×3`、不列 `cdd-spec-writer` / `cdd-plan`（② ③ 两条的 `×3` 说的是派发属主，不动；所以这条判据按行读，不按文件计数 —— 文件级 `×3` 零命中会把不动的那两条一起判红）

#### Acceptance
`pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts tests/cdd-plan-spec.test.ts` 全绿；两个 `self-review` 的五问段落 `git diff` 零改动；技能与注册表的八 id 双向相等；四份技能各自零命中 `cdd-report`（`cdd-dev` 的收件人由 Task 1 换座，这里只验证它是非 `kairos:` 名字）；`cdd-design` 的规格节点以 `（pi：/skill:cdd-docs-review）` 配对形 import；自审指路臂的期望集收成 `cdd-docs-review` 一名，文件头 ① 与 `SELF_REVIEW_POINTERS` 的 doc comment 同批改口（`have not yet swapped` 零命中、① 那一行不带 `×3`）。

#### DependsOn
Task 1 · Task 3

### Task 6: 消费者面把这两件事说出来

#### Objective
命令数 8 → 7 与技能名册换人是消费者可见事实，四处面必须同批；两条门今天把要退役的东西钉成必写内容（`eight-command` 且禁 `/seven-command/` · 消费者 README 必须提 `cdd issue render`），它们与本相位同批改口。裸名面另有四处，`presentation-surface.test.ts` 的退役身份机制只覆盖带前缀的名字 —— 裸名要自己一条臂。图面是第五处，而图面不是一个面、是一族面：两份 `docs/diagrams/src/architecture.{en,zh-CN}.json` 的 tag 与 copy 都写着八条命令，而这条计数事实被**反向**钉住 —— `scripts/lib/diagrams.ts#DIAGRAM_RETIRED_SPELLINGS` 把七条形态列为退役拼写，命中即让 `emit:check` 非零。同一句理由（留着源，旧事实就随已提交的 html 继续发，而没有门会红）也盖住 `docs/diagrams/src/journey.{en,zh-CN}.json` 那张卡的链外句 —— 第六席在那里仍是一个站在链外、替会话提 issue 的技能，而没有任何门读那张卡。不动图，旧事实随已提交的 html 继续发给读者而没有门会红；只改图不反转那张表，`validate` 红在一个本相位从未点名的门上。那条退役拼写的证据面也跟着表走：`scripts/__tests__/diagrams.test.ts` 的篡改夹具注入的正是 `7 commands`，翻转之后它就是本任务要求写进图面的内容 —— 夹具留在原处，那条臂绿在它自己撤销的前提上。

#### Files
AGENTS.md · README.md · README.zh-CN.md · packages/kairos/README.md · packages/kairos/README.zh-CN.md · packages/cdd-engine/README.md · packages/cdd-engine/README.zh-CN.md · packages/kairos/tests/presentation-surface.test.ts · packages/kairos/tests/cdd-plan-spec.test.ts · packages/cdd-engine/src/bin.ts · docs/diagrams/src/architecture.en.json · docs/diagrams/src/architecture.zh-CN.json · docs/diagrams/src/journey.en.json · docs/diagrams/src/journey.zh-CN.json · scripts/lib/diagrams.ts · scripts/__tests__/diagrams.test.ts

#### Consumes
`presentation-surface.test.ts` 的 `eight-command` 臂与 `/seven-command/` 禁则 · 消费者 README 的 `cdd issue render` 臂 · `bin.ts` 的 `needsRun` 注释（**今天已数错**：注释说 six，名单是五项）· 根 README 的花名册与链外句 · `scripts/lib/diagrams.ts#DIAGRAM_RETIRED_SPELLINGS` 与它那句自陈 · `CLI_COMMANDS` 的名字序列（单元级断言从 `surface/commands/declare.ts` 相对导入）· 两份 architecture 图源的节点 tag 与分发卡片 copy · 两份 journey 图源那张卡的链外句 · `scripts/__tests__/diagrams.test.ts` 的 `retired-spelling` 篡改与它要求为空的那几条 leg。

#### Produces
- 计数措辞翻成七条，`/seven-command/` 的禁则退役，`CDD_SUBCOMMANDS.join(" / ")` 的派生臂保留
- 消费者 README 不再介绍 `cdd issue render`；`cdd schema get` 臂保留 —— 那两条 README 臂的**标题**与 expect 同批改口，改到这条臂仍然 pin 的面（七个名字的 `CDD_SUBCOMMANDS` join 加 `cdd schema get`），与 Task 4 对待 `eight command words` 那条标题同一处置：标题今天陈述的正是这一步要撤掉的 pin，而每个零命中集都看不见标题
- `AGENTS.md` 的名册句、两份 kairos README 的技能段 —— 换名并改数（这几处说的是名字，机械替换即可）；`packages/cdd-engine/README{,.zh-CN}.md` 的 `issue` 行整行退场而不是改名 —— 命令不在了，行留不得，而 `presentation-surface.test.ts` 按 `CLI_COMMANDS` 派生的行臂正是在那一行离开表格时红
- 说的是**职责**而不是名字的几处，所以它们重写而不是换名：两份 kairos README 的技能表行副列改成「三面判据 + 失败形态目录 + 八条义务 id」的一句话；根 README 两语的花名册句改成「五个编排器 + 一名文档评审程序」，链外句按事实改述成文档评审的派发入口（引擎按 `TargetType` 派发它，它不再站到链外做别的事）。机械换名会得到「`cdd-docs-review`（Utility）— files one aggregate GitHub issue」：一名文档评审程序被写成 issue 投递器 —— 而验收只判双向零命中，不判这几句的措辞
- 这一组还差**同一份文件的开篇句**：两份 kairos README 的第一段写着「Six `cdd-*` skills that carry a change from design to close …」/「六个 `cdd-*` 技能把一次变更从设计带到收口 …」，它与同文件 `## Skills` 段那句「五个承载一个阶段、第六个不承载」直接矛盾 —— 而它不 carry 退役名、不带计数词、不带前缀，于是也没有任何既有臂看得见它（`retired-tag` 读图面、裸名臂只匹配 `cdd-report`、名册臂只读目录扫描）。它同样按职责重写：把「六个把一次变更从设计带到收口」换成「五个编排器 + 一名文档评审程序」，并**点名** `cdd-docs-review` —— 点名那一步同时是这条句子的判据，裸名臂的散文面因此读到它
- 构建树里那句花名册（本组按标本清扫漏掉的**第二处**）已经落地：W2 重写 `templates/` 那一行时把它顺手带走了 —— 根 `README.md` 与 `README.zh-CN.md` 的 `kairos/` 行注释今天已读 `orchestrators, spec writer, docs review` / `编排器、spec writer、文档评审`。本任务对它只留**反臂**，不列一条待做的缺陷：把 `report` 写回任一树的第六席即红 —— 裸名臂匹配 `cdd-report`，**永不匹配裸词 `report`**，所以那一句只有这条反臂看得见
- `bin.ts` 的 `needsRun` 注释改成不带计数的名单（并承认它今天已经数错）
- 根 `README.md` 与 `README.zh-CN.md` 的 CLI 枚举两处删掉 `issue`（这两行没有门：`presentation-surface.test.ts` 的派生臂读的是 `AGENTS.md` 的 engine 行与两份 engine README 的 `## CLI` 表，根 README 的枚举靠这一步手改加一次 grep 判）
- 两份图源改 tag 与两语 copy：`architecture.en.json` 的 `"8 commands"` → `"7 commands"`、`architecture.zh-CN.json` 的 `"8 条命令"` → `"7 条命令"`，两语那句枚举八条命令的 copy 改成七条名字且不含 `issue`（zh 写阿拉伯数字的 `7 条命令`）。两处 copy 各得一条**单元级断言**（搭在 `scripts/__tests__/diagrams.test.ts`；判法与本节根 README 那条命令行同形 —— 门不读那一行，所以那一步手改、再加一条臂判它）：`copy` 腿只证明一个声明的单元**出现过**、`retired-tag` 腿只读计数措辞，两条腿都不判它**现在还是不是真的**；枚举单元**取成员的规则写死**，不留「按位置比」的含混：那张 copy 按 ` · ` 切分后，首个元素里最后一个 `—` / `——` 之前的散文谓词丢掉、其后的第一个名字接上尾巴，得到的名单与 `CLI_COMMANDS` 的名字**逐位相等**（名字从 `surface/commands/declare.ts` 相对导入，不是手抄的第二个名单），且该格不含 `issue` —— 谓词留在句首不参与比对，所以「运行七条命令 — implement · …」这个形态不会被判红（按位置比时首个元素是 `… 命令 — implement`，与第一个名字不等，判据会红在它该绿的地方）；判的是那一格，所以同一份源里 `issue 表单` 那类散文不会假红；分发单元的单元级断言是**否定式**，且**按语言分写**：`architecture.en.json` 的 `cards[].items[]` 里 `templates` 零命中、`architecture.zh-CN.json` 的同一面里 `模板` 零命中 —— zh 那一格从不写 `templates`（它写「把 CLI 与它的模板发布到 npm」），只查英文词的臂恰好在这句话有第二个声音的地方恒答 0；分发那句已由 Task 4 的搬迁证伪，而它不带任何退役拼写，`retired-tag` 腿看不见它
- 两语分发卡片那句「ships the CLI and its templates to npm」/「把 CLI 与它的模板发布到 npm」同批改口 —— 模板已由 Task 4 搬出发布包，图面不再声称随包发模板
- `scripts/lib/diagrams.ts#DIAGRAM_RETIRED_SPELLINGS` 反转成**七个形态**（`8 commands` · `eight commands` · `runs eight` · `8 条命令` · `八条命令` · `八条` · `七条`），删掉 `7 commands` · `7 条命令` · `seven commands` · `runs seven`（七条已是本任务要求写进图面的内容：把它们留在退役集里，`emit:check` 命中的是**要求的内容**，门反而红；`七条命令` 由留下来的 `七条` 覆盖，不必单列），中文数目字的 `七条` 留一条（zh 两处因此都写阿拉伯数字：那一条管的从来不是「七」而是「用数目字写数」），并且那段注释**整段重写**、不是改中间那一句 —— 它有三处计数陈述，三处同时随表的反转而反转：「The retired eight-command spellings」（退役的是**表达八**的那些形态）·「the diagram surface states seven commands now」· 那句两语态举例：英文 `eight` 形留在集合里正因为它只靠 tag 抓不到，所以举例读「a tag saying seven beside a body saying `runs eight commands`」，`runs eight commands` 是第二语态；形态计数与它自己的枚举相等。整段只改中间一句，就成了「引入一张表、再把表说成反面」的自陈 —— 一个防漂移的表在事实真的翻转时也要能拦下旧事实，它保护的不只是「别把八写成七」
- 两份 `journey.{en,zh-CN}.json` 至今由已提交的产物把第六席宣传成一个站在链外、替会话提 issue 的技能：那张卡的链外句按职责重写（第六席是一个由引擎按 `TargetType` 派发的文档评审程序，不是一个提 issue 的技能），两语同批 —— 与根 README 的链外句同一处置：照事实改述，不换名。判那两格，而不是判那句短语：`stands outside the chain` 与 `站在链外` 在两份源里各答 0，同一格在两语里对裸词 `report` 也各答 0（陈旧的名字是裸词 —— 裸名臂只匹配 `cdd-report`、`DIAGRAM_RETIRED_SPELLINGS` 只装计数措辞、`copy` 腿只判出现，没有一条看得见它），并且同一格各点名文档评审与 `TargetType`（正面读，两语各自的词）
- `scripts/__tests__/diagrams.test.ts` 的 `retired-spelling` 篡改跟着它证明的表走：注入的计数从 `7 commands` 换成翻转后仍在退役集里的一条（`8 commands`）—— 夹具是表的一份证据，不是一条事实；留着 `7 commands`，这条臂注入的正是本任务要求写进图面的那句话，于是它绿在一个自己撤销的前提下
- 新增一条**裸名臂**，扫描面分两半：上列散文面含 `cdd-docs-review`、不含 `cdd-report`（双向）；`cdd-report` 在 `packages/cdd-engine/src` 与 `packages/kairos/tests` 整树零命中（**注释也算** —— 一个名字的退场不该只扫散文）—— 其中 `packages/kairos/tests/cdd-plan-spec.test.ts` 的两处改口同时写在 Task 5 的 `#### Files` 里，本任务的 `#### Files` 也含该文件：整树归零是结果面，两个任务都对它负责，先落者改、后落者只判。臂自身若引用旧名（把它写进 `OLD_KAIROS_SKILL_NAMES`），那一处是引用不是命中：扫描面把它排掉，否则这条臂被自己的引文绑红

#### Steps
- 先写失败测试：裸名臂 —— checkable: 落地前仍陈旧的面各命中旧名、落地后各答 0 —— `AGENTS.md` 的名册行 · 两份根 README 的花名册句与链外句 · `packages/kairos/README.zh-CN.md` 的家族句与技能表行；已经换过的五处不是期望红而是反臂：两份根 README 构建树的第六席、`packages/kairos/README.md` 的家族句与技能表行、`SKILL_ANATOMY` 的名册键今天已读新席位，把旧名写回其中任一处，同一条臂红
- 先写失败测试：`AGENTS.md` 说七条命令 —— checkable: 落地前它红（且旧门同时红：`eight-command` 臂与 `/seven-command/` 禁则要求它说八条 —— 两条门必须同批改口，否则改也红、不改也红）
- 两份 architecture 图源改 tag 与两语 copy、两份 journey 图源重写那张卡的链外句，同批反转退役拼写表并把篡改夹具换到新的退役形 —— checkable: `pnpm run emit` 重生成四份 html（生成面，不手改）后 `pnpm run emit:check` fresh；`pnpm exec vitest run scripts/__tests__/diagrams.test.ts` 全绿；反臂三条 —— 把 `八条命令` 写回任一 copy，`emit:check` 报 `retired-tag:`；把 `七条命令` 写回任一 copy，同一条也红（中文数目字的七仍在退役集里）；把 `8 commands` 从退役集删掉，篡改那条臂红（夹具注入的正是表退掉的一条）。两处 copy 的单元级断言同时可红：把 `board` 换回 `issue`，枚举臂红并指名差的那一格（同一格上的 `issue` 零命中同时红 —— 反臂与正面断言写在同一个词上）；把 `templates` 写回 en 的分发单元、把 `模板` 写回 zh 的那一格，两条否定臂各红并点名那一格（两语各一臂：写回只在 zh 一侧时 en 那条仍绿，单语单臂会被另一语放过）—— 只让 `retired-tag` 与 `copy` 两条腿在场时这两处都绿（前者只读计数措辞、后者只判出现）；journey 那两条否定同时在场 —— 把 `report` 或 `站在链外` / `stands outside the chain` 写回任一语的卡，卡级零命中红（裸词 `report` 写回时只有这条否定看得见它，短语臂与裸名臂都放过）。同批三条 docstring 计数陈述各可红：`grep -c 'eight-command spellings' scripts/lib/diagrams.ts` 答 1，`grep -c 'states eight commands'` 与 `grep -c 'runs seven commands'` 各答 0（只改中间那一句时第一条仍答 1）
- 同批改四条门与全部散文面，其中构建树那句花名册已由 W2 带走、这里只做反臂（第六席 = 文档评审，两语）—— checkable: 上述两条转绿；`git diff --stat` 的散文面清单与本节 `#### Files` 一致；两处树注释**正面**读出已交付的席位 —— `grep -c 'spec writer, docs review' README.md` 与 `grep -c 'spec writer、文档评审' README.zh-CN.md` 各答 1（两语各自的逗号与顿号分开写 —— 一条合并的 grep 在 zh 那侧恒答 0，写回也看不见），反臂是把 `report` 写回任一树的第六席，这一格红 —— 裸名臂看不见裸词 `report`；两份 kairos README 的开篇句不再说「把一次变更从设计带到收口」（`grep -c 'carry a change from design to close' packages/kairos/README.md` 与它的 zh 对应句各答 0）并点名 `cdd-docs-review`（反臂：把那句写回 `packages/kairos/README.md`，这一格红；开篇句不带退役名、不带计数词，所以它是这几条臂里唯一能看见它的）；`grep -c 'issue render included' packages/kairos/tests/presentation-surface.test.ts` 答 0（两条 README 臂的标题与那条被删的 expect 同批改口 —— 标题里那句话指的正是撤掉的 pin）
- 根 README 两语的 CLI 枚举行删掉 `issue` —— checkable: 该行列出七条且不含 `issue`；`presentation-surface.test.ts` 的 `CLI_COMMANDS` 派生臂全绿（它不读这一行，所以这一行另外判）
- 裸名臂扩到 `packages/cdd-engine/src` 与 `packages/kairos/tests` —— checkable: `grep -c 'cdd-report' packages/kairos/tests` 答 0（其中 `cdd-plan-spec.test.ts` 的一处由 Task 5 同批改口，本任务判整棵树、该文件在两份 `#### Files` 里）；反向验证 —— 往 `skill-anatomy.ts` 的一条注释里临时写回旧名，该臂红并指名那个文件
- 改 `bin.ts` 注释 —— checkable: 注释不再出现 `six commands` 与 `issue`

#### Acceptance
五组事实（命令数 · 命令枚举 · 技能花名册 · 链外段 · 两张图）在两语面上一致，其中构建树里那句花名册（两语）点名文档评审一席、不含 `report`，两份 kairos README 的开篇句不再承诺「六个都把一次变更从设计带到收口」并点名 `cdd-docs-review`；图面说七条命令、枚举单元取出谓语之后的成员名单与 `CLI_COMMANDS` 逐位相等且不含 `issue`、分发单元按语言各不含 `templates` / `模板`（两条单元级断言，`copy` 腿与 `retired-tag` 腿都不判它们）、两份 journey 源不再说第六席站在链外、那两格不含裸词 `report` 且各点名文档评审与 `TargetType`（`emit:check` fresh）；退役拼写那条臂注入的是翻转后仍在退役集里的一条（`8 commands`），而不是本任务要求写进图面的 `7 commands`；裸名臂双向绿，且 `cdd-report` 在 `packages/cdd-engine/src` 与 `packages/kairos/tests` 零命中（含注释）；根 README 两语的命令行七条且不含 `issue`；`presentation-surface.test.ts` 全绿，且两条 README 臂的标题不再声称 `cdd issue render`；`cdd --help` 七条且无 `issue`。

#### DependsOn
Task 1 · Task 4

### Task 7: changeset 与全量验证

#### Objective
两条消费面的破坏（技能出/入 · 命令消失）各一条 minor，并把全量门跑绿。

#### Files
.changeset/

#### Consumes
`emit:check` · `validate` 的九项。

#### Produces
- `.changeset/p48-docs-review.md`：`cdd-engine` minor + `kairos` minor
- `pnpm run validate` exit 0

#### Steps
- 写 changeset，写清五个消费者可见面（新技能 · 命令消失 · 发布包少一个模板 · `refs:` 判据表改成 id+lens · 图面的命令数与枚举）—— checkable: `pnpm run emit:check` fresh
- 跑全量 —— checkable: `pnpm run validate` exit 0；**不比对套件计数**（本相位删两个 kairos 测试文件、删引擎的 issue 臂、又给自审义务加臂，计数同时上下动），退役是否完成由三条零命中判定：`ls packages/kairos/tests | grep -c 'cdd-report'` 答 0 · `IssueReport` / `IssueReportInput` / `IssueCommand` / `issue-report` / `ISSUE_TYPES` 在 `packages/cdd-engine/src` 零命中 · `cdd-report` 在 `AGENTS.md` 与两份根 README 零命中

#### Acceptance
`pnpm run validate` exit 0；`emit:check` fresh；changeset 两条 minor。

#### DependsOn
Task 1 · Task 2 · Task 3 · Task 4 · Task 5 · Task 6

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-01 | 首版：九任务四波（W1{T1 座位换人 · T2 派发四格 · T3 十一问退休} · W2{T4 作者侧指向它 · T5 两句指路} · W3{T6 渲染器与词表 · T7 模板离开发布包} · W4{T8 消费者面 · T9 changeset 与验证}）—— 分波假设「任务编号成组即一波」，被 `wave-width-at-most-three` 当场驳回 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
| v0.2 | 2026-12-01 | 七任务四波 —— 首版按任务编号看成四波，而引擎按 `DependsOn` 推波：五个任务都只依赖 T1，于是全落进同一波（5 > 3），`wave-width-at-most-three` 当场红。重排后只合并真实相关的两对（渲染器+模板 → T4 自有工具退场 · 两处指路 → T5 作者侧与失败路径），不靠编造边来削波。波：W1{T1} · W2{T2,T3,T4} · W3{T5,T6} · W4{T7} | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
| v0.10 | 2026-12-01 | 评审第一轮十修（2 blocker + 8 warn，裁定全接受）：① 填四行会撞红的两条门（`frame-assembly.test.ts` 与 `channel-closure.guard.test.ts`）进 T2 的文件与步骤，而「无行的类型」在新表下已不存在（六词闭集全有行），那半条守护因此改成闭集臂，「无 slot 不加前缀」留在 `fix` 相位那条臂；② 十一问的落点在 T1（Produces · 步骤 · 验收），`src` 侧的归零留在 T3 的验收；③ 十一问的 Σ 臂（双向集合相等）进 T3，跨包单源臂作第二条独立臂；④ 模板旧路径的四处散文归 T4，根 README 的命令枚举归 T6；⑤ `render.test.ts` 的删除面按整块点名（describe 加模块级导入）；⑥ 裸名臂扩到 `packages/cdd-engine/src` 与 `packages/kairos/tests`（注释也算），四处举例的换名归 T1；⑦ components 枚举去掉序号，只留按字符串换名；⑧ 技能的负向面（一次评审一个 agent · 无 lens 词表 · 无 reference face 表）进 T1 与 Constraints；⑨ `REVIEW_FRAME` 五处文字与「不新增指派句」成为 T3 的守卫；⑩ T7 的套件计数换成 validate exit 0 加三条零命中 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
| v0.11 | 2026-12-01 | 评审第二轮十修（3 blocker + 7 warn，裁定全接受）：① Task 4 的散文 checkable 改成两个方向 —— 旧位置 `packages/cdd-engine/templates` 三文件各答 0、新位置 `templates/report` 在 `AGENTS.md` 答 3、两份根 README 改判结构性事实（单边归零会逼实现者删掉路径）；② 两份图源与 `scripts/lib/diagrams.ts#DIAGRAM_RETIRED_SPELLINGS` 进 Task 6，那张表反转为八形态（防漂移的表在事实翻转时也要能拦下旧事实），反臂把 `八条命令` 与 `七条命令` 各自写回即 `retired-tag:`；③ `SELF_REVIEW_POINTERS` 的重指搬进 Task 1（期望集三名，Task 5 收成一名），臂不再比修复先到；④ 删除集补 `the surface door` 的 `cli.issueReport` 断言与 `declares the eight command words` 那一臂；⑤ 「相位无 slot」那条臂随「类型无行」一类一起退役，不把例子改挂到 `fix` 得到逐字重复的一条；⑥ 四处说职责的句子改成重写（机械换名会把文档评审程序写成 issue 投递器），验收只判双向零命中；⑦ 两张表的 docstring 同批改口，checkable 是 `carry none` 与 `resolves no skill ref` 各答 0；⑧ `CliVerb` 的 `issue`、`CliLeafName` 的 `render`、`declare.ts` 的举例与 `surface/index.ts` 的头注释同批清掉；⑨ `REVIEW_FRAME` 的守卫改成形状 pin（行数加五处文字），反臂改为插入一行；⑩ 第三处旧名改成 `SkillRosterRow.family` 的 doc comment，checkable 保持文件级 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
| v0.12 | 2026-12-01 | 评审第三轮七修（4 blocker + 3 warn，裁定全接受）：① Task 3 的形状 pin 从「一条常量管六个类型」改成每个 `TargetType` 各钉一个行数（六个值写进 `#### Produces`，文档类型与两个代码类型的差来自 `**Criteria — <type>:**` 那条编号表里嵌着的换行；原「三个声明块条目数相加」的推导作废），Steps 与 Acceptance 同批对齐；② 五处文字改成「至少一次」、结论句按 frame 的句首大写取 —— `OUTPUT_HANDOFF` 在每个 band 里不止一次，小写那句零命中，唯一性交给行数 pin；③ Task 2 的 `carry none` 臂收窄到本任务改的两个文件（该短语在词汇切片里另讲一件事）；④ Task 6 的退役拼写表把 `7 条命令` 一并删出（本任务要求图面写的就是它），计数从「八形态」改成与自身枚举一致的七个；⑤ Task 3 点名 `criteria.test.ts` 的第三条臂（拼装臂按 kind 分判 `id (lens)` 与问句两种投影）；⑥ Task 4 的词汇清扫补四处 `eight` 注释（`declare.ts` · `surface/index.ts` 两处 · `commands.test.ts` 头注释），判别用三文件 `grep 'eight'` 答 0；⑦ Task 3 加一条 `question` 字段的集合臂（仍带该字段的行 == `wave` / `branch` 四行），十一问的零残留不再只由一句句子证明 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
| v0.13 | 2026-12-01 | 评审第四轮五修（零 blocker + 5 warn，裁定全接受）：① 十一问在技能里的落点从「一句示例 grep」换成**结构臂** —— 十一条编号条目、各以 `LENS_QUESTION_ROWS` 文档侧 id 为键、id 集合双向相等、每格问句正文非空（T3 的 Σ 臂升级为结构臂，T1 的步骤先定死块的形状），示例句 grep 留作示例那半；② `channel-closure.guard.test.ts` 里那句「the closed pair … both review slots name one ref key」并进 T2 改 ref 集的同一步（`closed pair` 零命中为判）；③ 根 README 两语构建树里第三句花名册（第六席写 `report`）进 T6 花名册组，按角色重写（`spec writer, report` 两文件各答 0）；④ T4 里两份测试文件的三处散文点名退役面（`words.test.ts` 的 describe 标题、`render.test.ts` 的 pin 名册与渲染源排除列表的 `issue.ts`）进同一删除步骤，判据是两份文件对 `issue` 各答 0；⑤ T6 的整树零命中面与 `cdd-plan-spec.test.ts` 的归属对齐 —— 该文件收进 T6 的 `#### Files`（T5 也含它），整树归零作结果面由两个任务共同负责 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
| v0.14 | 2026-12-01 | **T1 补两处原子后果（W1 评审 1 报出，编排者按计划写权限改）**：换 `REF_KEYS` 的键在同一刻让 `skill-surface-consistency.test.ts` ⑭ 红，换名册让 `presentation-surface.test.ts` 的名册臂红 —— 两处分别是 `cdd-dev:44` 的 `Fail` 收件人与 `packages/kairos/README.md` 的技能表行/链外句。原计划把它们留给 T5 与 T6，于是从 W1 起到 W3 整套 validate 一直是红的。裁定：**换座的后果由换座的那一步自己收** —— T1 只做绿门的最小改动，按角色的重写仍归 T5/T6。 | Oscaner M. · Claude（kairos:cdd-dev · 2026-12-01） |
| v0.15 | 2026-12-01 | 评审第五轮三修（3 warn，裁定全接受）：① `cdd-dev` 的 `Fail` 收件人属主唯一留在 T1 —— T5 的 Objective 与 `#### Produces` 删去该目标，原先那条「先写失败测试」的步骤降级为验证（收件人非 `kairos:` 名字、`Fail` 非空），因为它在 W3 派发之前就被换座改绿了；② `cdd-design` 规格节点的 import 改判**配对形** —— 裸名计数对一句未配对的提及同样答 1，`（pi：/skill:cdd-docs-review）` 的 companion 才是与另两处 `self-review` 节点同形的判据；③ `presentation-surface.test.ts` 两条 README 臂的标题与 expect 同批改名，改成这条臂仍然 pin 的面（七个名字的 `CDD_SUBCOMMANDS` join 加 `cdd schema get`），与 T4 对待 `eight command words` 那条标题同一处置。另按本轮 notes 收掉两处：文件末尾的空行，以及 T6 把 engine README 的 `issue` 行写成「换名并改数」（该行整行退场） | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
| v0.16 | 2026-12-01 | **T4 收下一个它已经改了的文件（W2 评审 1 报出）**：`slice-invariants.test.ts` 的深度判据被削薄以放行本次退役（分子按名字丢三行、`surface/` 余量 0→2），而它不在本波任何一个 `#### Files` 里。裁定：判据从入口文件派生（不是类型化名字表），并把该文件写进 T4 的面 —— 仓库级的门改动必须出现在评审读得到的清单里。 | Oscaner M. · Claude（kairos:cdd-dev · 2026-12-01） |
| v0.17 | 2026-12-01 | 评审第六轮四修（2 blocker + 2 warn，裁定全接受）：① 退役拼写臂的夹具进 T6 的 `#### Files` 与图面那一步 —— 篡改注入的 `7 commands` 在翻转后正是要求写进图面的内容，改为注入一条翻转后仍在退役集里的形（`8 commands`），checkable 是那条臂绿加 `emit:check` fresh；② 图面是一族面：两份 `journey.{en,zh-CN}.json` 的链外句宣传一个不再存在的技能、而没有任何门读它，两份源进 T6 的 `#### Files`，那段 copy 按根 README 链外句的改法重写（第六席是引擎按 `TargetType` 派发的文档评审程序，不是提 issue 的技能）；③ 裁定落在历史行里等于没落 —— 波简报读不到历史，T4 的 `slice-invariants.test.ts` 由此拿到自己的 Produces 项、步骤与 checkable（判据从入口文件派生 · 邻臂在派生集上仍找到三行 · `surface/` 的余量是派生值）；④ T6 第一步的普适红前提有五处已绿 —— 重写为「此刻仍陈旧的面」作红先集、已换过的五处作反臂（写回旧名则同一条臂红），`spec writer, report` 在两份根 README 上已答 0 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
| v0.18 | 2026-12-01 | 评审第七轮五修（零 blocker + 5 warn，裁定全接受）：① 两条图面 copy 各得一条**单元级断言** —— 枚举单元按 ` · ` 切出的名单与 `CLI_COMMANDS` 逐位相等且该格不含 `issue`，分发单元的 `cards[].items[]` 里 `templates` 零命中（`copy` 腿只判某个声明的单元出现过、`retired-tag` 腿只读计数措辞，两条腿都不判单元的真假），checkable 与 `#### Acceptance` 同批写进图面那一步；② T4 的 Objective 把自己的缩减数错了 —— 实测是两个实现模块（`render/issue.ts` · `commands/issue.ts`）与一条 `Cli` 行（`issueReport`），而那三条自有行仍在，重切归因于判据自己的形状（自有行是行，不是转发者）而非一次缩水；③ 两份 kairos README 的开篇句并进「按职责重写」那一组并点名 `cdd-docs-review` —— 它不 carry 退役名、不带计数词、不带前缀，没有既有臂看得见，而它与同文件 `## Skills` 段那句直接矛盾；④ 构建树那句花名册改成**已交付的语气**（W2 随 `templates/` 那一行带走），该面降为反臂、步骤里的零命中换成对新席位的正面读；⑤ `DIAGRAM_RETIRED_SPELLINGS` 的 docstring 整段重写而不是改中间一句 —— 三处计数陈述同批反转（退役的是表达八的形态 · 英文 `eight` 形留在集合里作两语态 · `runs eight commands` 作第二语态 · 形态计数与它自己的枚举相等） | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
| v0.19 | 2026-12-01 | **W2 派生 —— 五条裁定的落地**：① T2 的 `#### Files` 补 `run/dispatch/frame-assembly.ts`（T2 自己的 Produces 就要那个模块的 `dispatchSlotOf` docstring 同批改口，而清单漏了它；漏项补齐是内容面，不重开计划线）；② `DispatchTable.review` 的键域在表上写死为六词联合，`satisfies` 同批验它 —— 换掉那句「`env` 够不到 `docs`、所以键型留裸字符串」的 docstring（一句联合不需要 import，而那句反向的话会让下一位读者以为 `spec` 一类键是合法的），`frame-assembly.ts` 的 `REVIEW_SLOTS` docstring 同批改成陈述它真正钉住的事（两张拼写同一域）；③ T4 的深度判据真的从入口文件派生 —— 自有行表 `OWN_ROWS` 零命中，一行是 hand-off 当且仅当它的方法体是「一句 `return` 一个表达式」（转发者），其余是入口自有行；邻臂断言派生集里仍有 `run` / `report` / `progress`，并新加一条反臂：自有行的名字被一条 hand-off 借用（`report` 落在别处）时，派生结果不变 —— 名字不是判据。`surface/` 的余量 2（17 hand-off 对 19 模块）写进判据的 docstring，作为「计数界不是逐行归档」的已知盲区。④ kairos 五臂红与 `biome` 的 import 序：前者归 T6（本波不修，分支在 T6 落地前不进 develop），后者已在同一轮修绿（`pnpm exec biome check .` exit 0） | Oscaner M. · Claude（kairos:cdd-fix · 2026-12-01） |
| v0.20 | 2026-12-01 | 评审第八轮四修（4 warn，裁定全接受）：四条同形 —— 一条臂在「这个词不在这一格」的地方查那个词。① zh 的分发单元从不写 `templates`（它写「把 CLI 与它的模板发布到 npm」），否定臂改成按语言分写 —— en 查 `templates`、zh 查 `模板`，两语各一臂，单语单臂会被另一语放过；② 枚举断言的取成员规则写死 —— ` · ` 切分后把首个元素里最后一个 `—` / `——` 之前的谓词丢掉、其后的首名接上尾巴，再与 `CLI_COMMANDS` 逐位比（按位置比会红在正确的落点上），反臂写在同一个词上；③ journey 那两格改判**那格**而不是那句短语 —— 除两条链外措辞零命中，同一格对裸词 `report` 也零命中（裸名臂只匹配 `cdd-report`、退役拼写表只装计数措辞、`copy` 腿只判出现，没有一条看得见它），且各点名文档评审与 `TargetType`，这条否定进图面那一步的 checkable；④ T5 把 `SELF_REVIEW_POINTERS` 收到一名，而描述它的两处散文没跟上 —— 文件头 ① 的 `×3` 与两个 authoring flow、`SELF_REVIEW_POINTERS` 的 doc comment 里那句「尚未换指针」同批进 T5 的 Produces、步骤 checkable 与 Acceptance | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
| v0.21 | 2026-12-01 | **交付行（cdd-close）**：七任务四波全闭合（W1{T1} → W2{T2,T3,T4} → W3{T5,T6} → W4{T7}），波次 12 轮 23 条（1 blocker）、分支 2 轮 3 条、计划线 10 轮 48 条（9 blocker，含 3 次 `doc-drift` 重开）。**计划被重开了三次，每次都是编排者改它**：v0.14（换座的两处原子后果归 T1）· v0.16（深度判据的面）· v0.19（fix 轮按内容面权限补 `frame-assembly.ts`）。**一条流程结论**：一处本来在 fix 轮权限内的补丁（内容面的文件清单补齐），走编排者 backfill 要付两轮计划评审 + 一轮波重评；**走 fix 轮自己的内容面权限是零轮** —— v0.19 之后按此处置。 | Oscaner M. · Claude（kairos:cdd-close · 2026-12-01） |
