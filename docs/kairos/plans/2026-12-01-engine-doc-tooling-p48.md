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
- **退役就是删**：不留半边的机械（渲染器搬而判断丢、词表留而读者亡）
- 语料零改动：不动 `docs/kairos/specs|plans/**` 的任何既有文档

### Task 1: 座位换人 —— 一个新技能，一个旧技能

#### Objective
`SKILL_ROSTER` 是六人闭合集，且 `skill-anatomy.test.ts` 要求「目录扫描 == 名册」。所以「出一个」与「进一个」必须落在同一个提交里：删 `cdd-report` 的目录与名册行、建 `cdd-docs-review` 的目录与名册行，同批把 `REF_KEYS` 的键换掉。新技能按本仓 `SKILL_ANATOMY` 写全（digraph · 节点四元素 · 不变式表 · 失败面表），并携带**两种模式**（派发轮 / 作者侧自审）。

#### Files
packages/kairos/skills/cdd-report/ · packages/kairos/skills/cdd-docs-review/SKILL.md · packages/cdd-engine/src/docs/identity/skill-anatomy.ts · packages/cdd-engine/src/env/process/host.ts · packages/kairos/tests/cdd-report-create-flags.test.ts · packages/kairos/tests/issue-type-contract.test.ts · packages/kairos/tests/self-review-obligations.test.ts

#### Consumes
`SKILL_ROSTER` 的六格 · `skill-anatomy.test.ts` 的目录扫描臂 · `self-review-obligations.test.ts#ROSTER` 的模块级 `readFileSync` · `REF_KEYS`。

#### Produces
- `packages/kairos/skills/cdd-docs-review/SKILL.md` —— 一份评审程序，`role: "utility"` / `family: "onepass"`（一次性流程、无自环、无 `NEXT-LOOP` 枢纽）
- 它的**两种模式**：派发轮模式（有载体 · 结论归引擎 · findings 写 `OUTPUT_HANDOFF` · 不打印）与作者侧模式（只取三面判据与八条义务 id 作自审清单 · 缺陷就地改 · 零载体零 status 零打印）
- 八条 `SELF_REVIEW_OBLIGATIONS` 的 id 逐条列出
- `SKILL_ROSTER` 的 `cdd-report` 行换成 `cdd-docs-review`；`REF_KEYS` 同批换键

#### Steps
- 先建目录与最小 `SKILL.md`，同时把名册行换掉 —— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 在换行的瞬间是绿的；只建目录不换名册（7 目录 vs 6 行）或只换名册不建目录（6 目录 vs 7 行）各红一次
- 写满 `SKILL.md` 的骨架节：`## Flow Digraph`（mermaid）· `## Node Definitions` 的 `### \`node\`` 四元素 · `## Invariants` · `## Failure Modes` —— checkable: 去掉任一节或把 `###` 名改成非反引号形，`skill-anatomy.test.ts` 的对应臂红
- 写三面判据与失败形态目录（世界面 · 自洽面 · 合同相符面；七类失败形态各一句识别问句）—— checkable: 正文出现「谁写 / 谁读 / 在哪一步被折叠」这一问，且不含任何 `docs/kairos/**` 相位号
- 写两种模式，并把边界写死：派发轮三条只对 review 轮成立 —— checkable: 作者侧模式那一段里 `OUTPUT_HANDOFF` 零命中（这是 `#### Acceptance` 那条臂的料）
- 逐条列出八条义务的 id（`evidence-before-assertion` … `field-provenance`），正文不复述 —— checkable: 八个 id 各命中一次；技能里不出现 `RUBRIC_RESTATEMENTS` 的三个锚句
- 删 `cdd-report` 目录；同名删除两个按路径读它的测试（`cdd-report-create-flags.test.ts` · `issue-type-contract.test.ts`）—— checkable: 删目录而不删这两份测试时，两文件各自红一次（用例内 `readFileSync` 抛 ENOENT）
- 把 `self-review-obligations.test.ts#ROSTER` 换成新的六人册 —— checkable: 该文件在删目录后仍能加载（模块级 `readFileSync` 不再指向一个不存在的路径）

#### Acceptance
`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts tests/self-review-obligations.test.ts` 全绿；`ls packages/kairos/skills` 是六个目录且含 `cdd-docs-review`、不含 `cdd-report`；`grep -c 'kairos:cdd-report' packages/cdd-engine/src/env/process/host.ts` 答 0 且 `grep -c 'kairos:cdd-docs-review'` 答 1。

#### DependsOn
none

### Task 2: 派发面的四格

#### Objective
`DISPATCH.review` 今天只有 `wave` / `branch` 两行。把文档面四格填上 —— **键是 `TargetType`**（`frame.type`），不是 review kind：写成 `spec` 会静默 miss（`rows[frame.type]?.ref ?? null`，不抛不红）。

#### Files
packages/cdd-engine/src/env/process/host.ts · packages/cdd-engine/src/run/dispatch/__tests__/dispatch.test.ts

#### Consumes
`DISPATCH` · `DispatchTable` 的 `review` 键型 · `run/dispatch/frame-assembly.ts#dispatchSlotOf` 与 `#skillRefOf`。

#### Produces
- `DISPATCH.review` 的键域是 `phase-spec` / `single-spec` / `plan` / `overall` 四格，值同指 `kairos:cdd-docs-review`；`wave` / `branch` 不动
- `DispatchTable.review` 的键型从 `Record<"wave" | "branch", …>` 拓宽到覆盖四词
- `skillRefOf` 对 `--type phase-spec` 返回 per-harness 形态（`/kairos:cdd-docs-review` · `/skill:cdd-docs-review`）

#### Steps
- 先写失败测试：`skillRefOf` 对 `phase-spec` / `single-spec` / `plan` / `overall` 四类各返回一个非 null 的 ref —— checkable: 落地前四支全 null，`run/dispatch/__tests__/dispatch.test.ts` 红
- 填四行并拓宽键型 —— checkable: 上条转绿；`npx tsc --noEmit -p packages/cdd-engine` 绿（键型不拓宽时四行编译不过）
- 加一条**静默 miss 的反臂**：四格任一缺失时 `skillRefOf` 答 null —— checkable: 临时注释掉一格，该臂指名缺的是哪一格（只答 null 而不指名，下一次同样查不出是谁掉了）

#### Acceptance
`DISPATCH.review` 四格 + 两格 code-review 共六格；两 harness 形态各一条断言；`pnpm -C packages/cdd-engine exec vitest run src/run/dispatch/__tests__/dispatch.test.ts` 全绿。

#### DependsOn
Task 1

### Task 3: 十一问退休

#### Objective
文档侧十一行的 `question` 退场（spec 3 · plan 3 · overall 5），引擎只留 `{ id, reviewKinds, lens }`；prompt 的 `**Criteria — <type>:**` 改成 `id (lens)` 编号表，问句正文住技能。`bodyOf(kind)` **不动** —— 严重度 rubric 与 finding 纪律是引擎唯一源。

#### Files
packages/cdd-engine/src/docs/judging/criteria.ts · packages/cdd-engine/src/docs/judging/__tests__/criteria.test.ts · packages/cdd-engine/src/surface/render/templates.ts · packages/cdd-engine/src/surface/render/__tests__/render.test.ts

#### Consumes
`LensQuestionRow` 的 `{ id, reviewKinds, lens, question, face }` · `#forKind` 的空 question 守卫 · `#blockOf` 的拼装 · `CRITERIA.textOf`。

#### Produces
- `LensQuestionRow.question` 对文档侧三类退场（wave/branch 四行保留）
- `#forKind` 的守卫收窄成「仍带 `question` 的行才校验」
- `#blockOf` 对文档 kind 渲 `id (lens)` 编号表
- `criteria.test.ts` 的非空臂按「有 question 的 kind」收窄；**单源臂改成跨包 home**（`src` 侧零命中才是正确结果）

#### Steps
- 先写失败测试：`phase-spec` / `plan` / `overall` 三类的 prompt 投影是 `id (lens)` 编号表 —— checkable: 落地前它印的是问句正文，`render.test.ts` 红
- 先写失败测试：`forKind` 对一行无 `question` 的文档 kind 行不抛错 —— checkable: 落地前它抛 `lens question "<id>" is blank`，`criteria.test.ts` 红
- 删三类问句正文、收窄守卫、改 `#blockOf` —— checkable: 前两条转绿；`grep -c 'Is a condition that must hold left unwritten' packages/cdd-engine/src` 答 0
- 把单源臂改成跨包：问句住在技能，`src` 侧零命中 —— checkable: 该臂在技能新增问句时仍绿、在 `src` 里重新出现问句时红
- `bodyOf` 三种 kind 逐字不变 —— checkable: `git diff` 在 `#bodies` 上零改动

#### Acceptance
`pnpm -C packages/cdd-engine exec vitest run src/docs/judging/__tests__/criteria.test.ts src/surface/render/__tests__/render.test.ts` 全绿；prompt 投影里文档侧是 11 个 `id (lens)`、wave/branch 四行仍是问句正文；`bodyOf` 零改动。

#### DependsOn
Task 1

### Task 4: 作者侧也指向它

#### Objective
两个 `self-review` 节点把「apply every registered item」那句换成一次 import；**五问留原地**（类型特有）。指路守卫 `SELF_REVIEW_POINTERS` 改指技能文件，「谁复述正文谁红」不许随搬家消失。设计流规格节点加一句：会话内直写也必须在提交前 import 技能。

#### Files
packages/kairos/skills/cdd-spec-writer/SKILL.md · packages/kairos/skills/cdd-plan/SKILL.md · packages/kairos/skills/cdd-design/SKILL.md · packages/kairos/tests/self-review-obligations.test.ts

#### Consumes
两处 `self-review` 的既有五问与机械尾巴 · `SELF_REVIEW_POINTERS` · `skill-anatomy` 的 ref/pi 配对写法。

#### Produces
- 两处 `self-review` 各携带一处 import（`/kairos:cdd-docs-review` 与 `/skill:cdd-docs-review` 成对，算一处），五问与机械尾巴逐字保留
- `SELF_REVIEW_POINTERS` 指向技能文件；新增一条 Σ 臂：技能列出的八个 id 集合 == `SELF_REVIEW_OBLIGATIONS` 的 id 集合（双向）
- `cdd-design` 的规格节点多一句：会话内直写也须 import 技能自审

#### Steps
- 先写失败测试：两个 `self-review` 节点各零命中 `SELF_REVIEW_OBLIGATIONS` 字面、各携带一处配对 import —— checkable: 落地前两处各命中一次旧字面，红
- 先写失败测试：技能列出的八个 id 与注册表 id 集合双向相等 —— checkable: 技能少列一条即红并点名那一条
- 改两处节点：换掉那句指路，五问与机械尾巴一字不动 —— checkable: `git diff` 在两处五问段落上零改动（改了就是反转了 §5.1 的裁定）
- 改 `SELF_REVIEW_POINTERS` 与新增 Σ 臂 —— checkable: 前两条转绿
- `cdd-design` 加那句 —— checkable: `grep -c 'cdd-docs-review' packages/kairos/skills/cdd-design/SKILL.md` 答 1，且该句不把「直写」写成禁止

#### Acceptance
`pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts tests/skill-anatomy.test.ts` 全绿；两个 `self-review` 的五问段落 `git diff` 零改动；技能与注册表的八 id 双向相等。

#### DependsOn
Task 1 · Task 3

### Task 5: 两句指路，事实要留、收件人要换

#### Objective
两句话在今天点名 `cdd-report`：`cdd-plan` 的 author-plan 归因链（「plan record being the first hop of its program chain」）与 `cdd-dev` 的 `Fail`（「report via `kairos:cdd-report`」）。前者改写为不依赖该技能、但**留住那条事实**；后者换成不依赖已退技能的收件人 —— 删掉括注会让失败路径上没有收件人，而 `skill-anatomy` 只要求 `Fail` 非空。

#### Files
packages/kairos/skills/cdd-plan/SKILL.md · packages/kairos/skills/cdd-dev/SKILL.md · packages/kairos/tests/cdd-plan-spec.test.ts

#### Consumes
`cdd-plan` 的 author-plan 归因句与 `cdd-plan-spec.test.ts` 的 `/plan record.*first hop/` 臂 · `cdd-dev` 的 `Fail` 行。

#### Produces
- `cdd-plan` 的归因句不再点名任何技能，仍陈述「plan record 是 program chain 的第一跳」
- `cdd-dev` 的 `Fail` 仍指名一个**非 `kairos:`** 的收件人（仓库 issue 表单）
- `cdd-plan-spec.test.ts` 的 expect 与标题同批改口

#### Steps
- 先写失败测试：`cdd-dev` 的 `Fail` 行含一个非 `kairos:` 的收件人 —— checkable: 落地前括注里是 `kairos:cdd-report`，红
- 改写 `cdd-plan` 那句，事实留、技能名去 —— checkable: `grep -c 'cdd-report' packages/kairos/skills/cdd-plan/SKILL.md` 答 0，且 `grep -c 'first hop'` 仍答 1
- 改 `cdd-dev` 的 `Fail` 收件人 —— checkable: 第一条转绿
- `cdd-plan-spec.test.ts` 改标题与正则 —— checkable: `pnpm -C packages/kairos exec vitest run tests/cdd-plan-spec.test.ts` 全绿

#### Acceptance
两份技能各自零命中 `cdd-report`；`cdd-plan` 仍陈述那条归因事实；`cdd-dev` 的 `Fail` 有非 `kairos:` 收件人。

#### DependsOn
Task 1

### Task 6: 渲染器退役，连同它的词表

#### Objective
`cdd issue render` 的唯一调用者是 `cdd-report`，后者已退；渲染器再留着就是半边的机械。同批退掉它唯一读的词表 `ISSUE_TYPES`（docstring 自陈「the ONE source」），否则包里留一份没有读者的死词表，且没有任何门会为它红。

#### Files
packages/cdd-engine/src/surface/render/issue.ts · packages/cdd-engine/src/surface/commands/issue.ts · packages/cdd-engine/src/surface/commands/declare.ts · packages/cdd-engine/src/surface/index.ts · packages/cdd-engine/src/surface/words/words.ts · packages/cdd-engine/src/surface/words/__tests__/words.test.ts · packages/cdd-engine/src/surface/render/__tests__/render.test.ts · packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts

#### Consumes
`CLI_COMMANDS` · `CliOutcome` 的 `issue-report` 成员 · `IssueCommand` / `IssueReport` / `IssueReportInput` 的导入与再导出 · `issueReport()` 门面 · `Words#issueTypes`。

#### Produces
- `IssueReport` / `IssueReportInput` / `IssueCommand` / `issue-report` 在 `packages/cdd-engine/src` 零命中（含 `declare.ts` 的类型导入与 `CliOutcome` 成员、`surface/index.ts` 的导入 / 两行类型再导出 / 门面 / 分派）
- `ISSUE_TYPES` / `IssueType` / `Words#issueTypes` 退场，连同 `words.test.ts` 的三条断言
- `cdd` 的命令清单少一条

#### Steps
- 先写失败测试：`cdd issue` 不再是合法命令 —— checkable: 落地前它是合法命令，`commands.test.ts` 红
- 删两个源文件、四个符号族、门面与分派 —— checkable: 上条转绿，且 `npx tsc --noEmit -p packages/cdd-engine` 绿（漏一处 typecheck 红并点名）
- 删 `ISSUE_TYPES` 与三条断言 —— checkable: `grep -c 'ISSUE_TYPES' packages/cdd-engine/src` 答 0
- 删渲染器与分派的既有测试臂（`render.test.ts` 的 `cdd issue render: invalid input` 两臂 · `commands.test.ts` 的 `issue render` 一臂）—— checkable: 该两文件全绿

#### Acceptance
`pnpm -C packages/cdd-engine exec vitest run` 全绿；四个符号在 `src` 零命中；`ISSUE_TYPES` 零命中；`npx cdd issue` 报未知命令。

#### DependsOn
Task 1

### Task 7: 模板离开发布包

#### Objective
`files: ["dist/", "templates/"]` 把 `templates/report/issue-body.json` 发给了消费者，而它唯一的读者是 `scripts/emit.ts` —— 生成**本仓**的 `.github/ISSUE_TEMPLATE` 两表。移出发布面，仍由它派生那两表；`templates/` 搬空即删该条目。components 枚举里 `kairos:cdd-report` **原地换名**（第八项、技能项第五），枚举仍 8 项、两个固定头仍在前两位。

#### Files
packages/cdd-engine/templates/ · packages/cdd-engine/package.json · scripts/emit.ts · templates/report/issue-body.json · .github/ISSUE_TEMPLATE/

#### Consumes
`emit.ts` 的 `issue-body.json` 路径与 `renderIssueYml` · `IssueFormMappings` 的 `enums.components` · `files` 声明。

#### Produces
- 模板住仓库侧（根 `templates/report/issue-body.json`），`cdd-engine` 的 `files` 只剩 `["dist/"]`
- components 枚举仍是 8 项：两个固定头 + 六个技能，第五个技能项是 `kairos:cdd-docs-review`
- `.github/ISSUE_TEMPLATE/{bug_report,enhancement}.yml` 重新生成，各含新名、不含旧名

#### Steps
- 移文件、改 `emit.ts` 的路径、删 `files` 的 `templates/` 条目 —— checkable: `pnpm run emit` 仍产出两份形态一致的表单，`pnpm run emit:check` fresh
- 枚举原地换名 —— checkable: 反臂 —— 把新名再改回旧名，`pnpm run emit` 后两份表单出现 `kairos:cdd-report`（双向都验：含新名 · 无旧名）
- 反向验证发布面 —— checkable: `npm pack --dry-run` 的文件清单里 `templates/` 零命中，且清单与 `files` 声明的条目集一致

#### Acceptance
`npm pack --dry-run` 里 `templates/` 零命中；两份 `.github/ISSUE_TEMPLATE` 由 emit 生成、含 `kairos:cdd-docs-review`、不含 `kairos:cdd-report`、两个固定头仍在前两位；`emit:check` fresh。

#### DependsOn
Task 1

### Task 8: 消费者面把这两件事说出来

#### Objective
命令数 8 → 7 与技能名册换人是消费者可见事实，四处面必须同批；两条门今天把要退役的东西钉成必写内容（`eight-command` 且禁 `/seven-command/` · 消费者 README 必须提 `cdd issue render`），它们与本相位同批改口。裸名面另有四处，`presentation-surface.test.ts` 的退役身份机制只覆盖带前缀的名字 —— 裸名要自己一条臂。

#### Files
AGENTS.md · README.md · README.zh-CN.md · packages/kairos/README.md · packages/kairos/README.zh-CN.md · packages/cdd-engine/README.md · packages/cdd-engine/README.zh-CN.md · packages/kairos/tests/presentation-surface.test.ts · packages/cdd-engine/src/bin.ts

#### Consumes
`presentation-surface.test.ts` 的 `eight-command` 臂与 `/seven-command/` 禁则 · 消费者 README 的 `cdd issue render` 臂 · `bin.ts` 的 `needsRun` 注释（**今天已数错**：注释说 six，名单是五项）· 根 README 的花名册与链外句。

#### Produces
- 计数措辞翻成七条，`/seven-command/` 的禁则退役，`CDD_SUBCOMMANDS.join(" / ")` 的派生臂保留
- 消费者 README 不再介绍 `cdd issue render`；`cdd schema get` 臂保留
- 根 README 两语的花名册与链外句、`AGENTS.md` 的名册句、两份 kairos README 的技能段与表行、`packages/cdd-engine/README{,.zh-CN}.md` 的 `issue` 行 —— 全部换名并改数
- `bin.ts` 的 `needsRun` 注释改成不带计数的名单（并承认它今天已经数错）
- 新增一条**裸名臂**：上述散文面含 `cdd-docs-review`、不含 `cdd-report`（双向）

#### Steps
- 先写失败测试：裸名臂 —— 上述每处含新名、不含旧名 —— checkable: 落地前每处都红
- 先写失败测试：`AGENTS.md` 说七条命令 —— checkable: 落地前它红（且旧门同时红：`eight-command` 臂与 `/seven-command/` 禁则要求它说八条 —— 两条门必须同批改口，否则改也红、不改也红）
- 同批改四条门与全部散文面 —— checkable: 上述两条转绿；`git diff --stat` 的散文面清单与本节 `#### Files` 一致
- 改 `bin.ts` 注释 —— checkable: 注释不再出现 `six commands` 与 `issue`

#### Acceptance
四组事实（命令数 · 命令枚举 · 技能花名册 · 链外段）在两语面上一致；裸名臂双向绿；`presentation-surface.test.ts` 全绿；`cdd --help` 七条且无 `issue`。

#### DependsOn
Task 1 · Task 6 · Task 7

### Task 9: changeset 与全量验证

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
- 写 changeset，写清四个消费者可见面（新技能 · 命令消失 · 发布包少一个模板 · `refs:` 判据表改成 id+lens）—— checkable: `pnpm run emit:check` fresh
- 跑全量 —— checkable: `pnpm run validate` exit 0，且四套件计数只在新技能那个测试文件上增加

#### Acceptance
`pnpm run validate` exit 0；`emit:check` fresh；changeset 两条 minor。

#### DependsOn
Task 1 · Task 2 · Task 3 · Task 4 · Task 5 · Task 6 · Task 7 · Task 8

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-01 | 首版：九任务四波。W1{T1 座位换人 · T2 派发四格 · T3 十一问退休} · W2{T4 作者侧指向它 · T5 两句指路} · W3{T6 渲染器与词表 · T7 模板离开发布包} · W4{T8 消费者面 · T9 changeset 与验证}。分波的两条硬依据：`SKILL_ROSTER` 是闭合集（目录扫描 == 名册 ⇒ 一出一进必须同提交）· 两条 `presentation-surface.test.ts` 的臂把要退役的东西钉成必写内容（同批改口，否则改也红不改也红） | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
