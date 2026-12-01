---
title: '文档评审有自己的技能（P48 · cdd-docs-review）'
doc-type: phase-spec
date: 2026-12-01
slug: 2026-12-01-engine-doc-tooling-p48
program: 2026-10-10-engine-doc-tooling
author: Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-01）
---

## Design

引擎给代码评审指派了技能，给文档评审指派了**空**。

这一相位不新增判据。消费面同时**缺一件与多三件**，而两边用同一条判据处理：**消费者需要的东西必须在，不需要的东西必须不在**。

- **缺一件**：文档评审没有程序（§2）—— 把文档侧十一问从 prompt 的字节里搬进一份技能（§3），把派发表的文档面四格空位填上，把两个作者侧自审节点指向同一份程序（§5）。八条 `SELF_REVIEW_OBLIGATIONS` 一个字不动，这一相位要让**评审侧也读得到它们**。
- **多三件**：`cdd-report` 技能 · 只有它调用的 `cdd issue render` · 只服务本仓 issue 表单却随包发布的 `templates/report/issue-body.json`（§6）。

### 1. 空位，不是错判

#### 1.1 派发表的文档面是空位

`env/process/host.ts#DISPATCH` 给 `wave` 与 `branch` 指派 `mattpocock-skills:code-review`；文档面四格（`phase-spec` / `single-spec` / `plan` / `overall` —— `TargetType` 的文档词，也正是 `frame.type` 的原样取值）无行，其 docstring 自陈「the review criteria ride the prompt's criteria body」。

那段 body 由**三处**散文拼成，而它们不是一回事：

| 面 | 来源 | 装什么 |
|---|---|---|
| 派发合同 | `surface/render/templates.ts#REVIEW_FRAME` 的末段 | 判什么 · findings 写哪 · 结论归引擎 · 只读四条 · single agent · scratch |
| **权威面与严重度面** | `docs/judging/criteria.ts#CRITERIA` 的 `bodyOf(kind)` | pin 纪律（行号不是 pin）· count 惯例 · narrative 规则 · assertion-refutable-layer · 严重度 rubric · finding 纪律（set-aside 清单 · 分轴上报 · 不许跳轴排序）· program conformance · closed waves |
| **问句** | `#LENS_QUESTIONS` 的 `blockOf(kind)`，逐 target | 每类三条编号问句 |

所以「文档评审的 prompt 里没有写作纪律」是**假话**：它有一整套 —— 严重度怎么分 · 断言住哪一层 · 一条 finding 欠什么，D107 的正文就在里面。**它缺的只有一面：世界面。** 而那一面正是 #557 的 A 与 B。

一个面没有被指派程序，它的判据就只能住在 prompt 里；而 prompt 是 pin-break 面：P47 为改两句 `**Rulings:**` 付了五次「同一事实两份说法」的账。

#### 1.2 A 与 B 早就有落点，落点在作者侧

`docs/identity/skill-anatomy.ts#SELF_REVIEW_OBLIGATIONS` 的八行里有 `domain-before-rule`（派生规则先答四问）与 `field-provenance`（核字段核到谁写谁读、形状的第二份拷贝同批搬）。`cdd-spec-writer` 与 `cdd-plan` 的 `self-review` 节点各以一句指路引用它，`packages/kairos/tests/self-review-obligations.test.ts` 的 `SELF_REVIEW_POINTERS` 禁止两处复述正文。

**作者侧是完整的，评审侧一次也收不到。** 这不是判据错了，是判据没有被送到能执行它的那一端。

#### 1.3 代价是可量的

P47 的规格线 24 条 finding 里 **12 条是「谁写、谁读、流到哪」**，含唯一 blocker：规格称 `id` 有三处声明，树上有四个读者加一条消费者可见的 prompt 契约。而 `refs:` 表只回答「这个 token 存在吗」—— 它替那三处各印一个 ✓，然后什么都不再说。

`refs:` 只回答存在性。它是当前唯一让作者「去读树」的材料面，而「谁写、谁读、流到哪」这个问句它从不回答 —— 存在性不是那一类问题的答案。**一个只回答存在性的材料面，会让作者以为存在性就是问题。**

### 2. 一份程序，三处消费者

新技能没有形状自由：本仓的 `SKILL.md` 受 `docs/identity/skill-anatomy.ts#SKILL_ANATOMY` 的硬契约管 —— Flow Digraph · `### node` 的四元素 · `## Invariants` 与 `## Failure Modes` 两表 · growth boundary 的节点与边上限，以及 roster 行必须声明的 `role` 与 `family` 两格。按这套形状写，两格取 `role: "utility"` / `family: "onepass"` —— 一次性流程 · 无自环 · 无 `NEXT-LOOP` 枢纽。`SKILL_ROSTER` 是六人闭合集（注释自陈 exactly these members ship），退役的 `cdd-report` 空出的正是一席，新技能坐进去，名册的成员数不变，只换名字。

#### 2.1 三面判据

技能判三面，第一面明说归引擎：

- **世界面** —— 文档说到的每个树事实：符号在不在 · 几处 · **谁写它、谁读它、在哪一步被折叠掉**。
- **自洽面** —— 同一事实的第二处：两语 README · docstring · 相邻两句。
- **合同相符面** —— **不重判合同**，只判「散文的说法与引擎的判定是否相符」。引擎已经判过的（`presence` · `change-history-*` · `cross-doc-chain` · `residue`），技能不判第二遍。

#### 2.2 失败形态目录

技能携带一份按类归的目录，每类给出**识别问句**：断言了树上没有的东西 · 同一事实两处说法 · 判据比它管的窄 · 定义域缺格 · 任务切分与归属 · 从散文数数 · 「门什么都没做所以通过」。

目录的素材是本仓已交付相位的 finding 归因，正文不写相位号、不写重构史 —— 它是消费者面。

#### 2.3 输出合同让位

`mattpocock-skills:code-review` 的核心是**并行子 agent 的两轴评审**，而本引擎的评审派发明文禁止开子 agent。技能的正文因此写明覆盖：**一次评审一个 agent；结论由引擎从载体派生，评审从不自判 status；findings 写进 `OUTPUT_HANDOFF`，永不打印。**

#### 2.4 三处消费者

派发面的键域不是 review kind，是 `TargetType`：`run/dispatch/frame-assembly.ts#dispatchSlotOf` 用 `rows[frame.type]` 取行，而 `frame.type` 的文档面四词是 `phase-spec` / `single-spec` / `plan` / `overall` —— 没有一格叫 `spec`。因此 `env/process/host.ts#DISPATCH` 的 `review` 填这四格（各 `kairos:cdd-docs-review`），wave / branch 不动；`DispatchTable.review` 的键型随之从 wave 与 branch 两格拓宽到并上文档面四词的键域。

接线点是**两处**，缺任一处都静默：`DISPATCH` 的那四行给出 ref，`env/process/host.ts#REF_KEYS` 的键让 `REFS` 收下它 —— `skillRefOf` 读 `REFS[slot]?.[host] ?? null`，键不在 `REF_KEYS` 时返回 null 而不抛错、不进任何判据。两处同批落下之后，`skillRefOf` 按 harness 把 ref 渲成 `REFS` 的形态并经 `childPromptOf` 送入 prompt，渲染不用改。填入的键若漏掉一格，`?? null` 也不会替它红 —— 所以这一面要一条反臂：文档面任一 `TargetType` 取不到行即判失败。

第二个消费者是两个 `self-review` 节点（§5）；第三个是设计流的规格节点：会话内直写必须在提交前 import 技能（§5.3）。

### 3. 十一问退休

#### 3.1 切点：引擎留路由与 lens

`docs/judging/criteria.ts#LENS_QUESTION_ROWS` 的每行是 `{ id, reviewKinds, lens, question, face }`。`question` 是散文，`lens` 是 finding 携带的标签，`reviewKinds` 是路由。

**引擎留 `{ id, reviewKinds, lens }`；技能拿 `question` 的正文。** wave / branch 的四行不动 —— 它们属于 code-review 的射程，而那个面已经是技能派发。

**`bodyOf(kind)` 不动。** 它是严重度 rubric 与 finding 纪律的唯一源，`self-review-obligations.test.ts` 的 `RUBRIC_RESTATEMENTS` 已禁止任何 SKILL.md 复述它。搬家的是问句，不是权威面 —— 若把 rubric 也搬进技能，技能就成了「谁更狠」的第二个家。

`question` 在门内另有三个读者，同批处置，否则文档评审在第一轮就渲不出 prompt：

- `docs/judging/criteria.ts#LensQuestions#forKind` 的空问句守卫收窄成「仍带 `question` 的行才校验」—— 文档侧十一行退场后，它们的空串是契约，不是缺陷。
- 同处的 `blockOf` 对文档 kind 渲 **id + lens** 的编号表（§3.3 的形态落到投影函数名上），wave / branch 仍渲问句正文。
- `docs/judging/__tests__/criteria.test.ts` 的两臂：非空臂按「带 `question` 的 kind」收窄；单源臂改成跨包的单一 home —— 问句移到技能之后，`src` 侧零命中才是正确结果，放宽旧断言正好留下第二处说法。

#### 3.2 Σ 对齐

两边用**同一个 id** 对上：一条 kairos 侧检查断言「`LENS_QUESTION_ROWS` 里 `reviewKinds` 含 spec/plan/overall 的行的 id 集合」与「技能列出的 id 集合」**双向相等**。这是派生（集合相等），不是内容判断。

先例现成：`self-review-obligations.test.ts` 的 `QUESTION_TITLES` 与 `SELF_REVIEW_OBLIGATIONS` 的 title 对等，同一形状。

#### 3.3 lens 不能进技能

`lens` 是每个 finding 的字段，是引擎的枚举。散文不能拥有一个引擎的枚举 —— 否则「哪个 lens 合法」就有了第二个家，而 finding 的 schema 只认一个。

prompt 在问句退场后仍印 **id + lens** 的编号表：路由保持可见，散文不回来。

### 4. prompt 只留合同

#### 4.1 六句的判据

判据只有一条：**技能缺失时，这句话还必须成立吗？**

| 句 | 技能缺失时 | 判 |
|---|---|---|
| 判什么（每个 type 的 reference face）| 只审错面，不出事故 | **可退** |
| findings 写哪 + `## Handoff schema` | 载体坏，整轮无产物 | 留 |
| 结论归引擎 | 评审自判 status，authority 崩 | 留 |
| read-only 四条 | 会改树 | 留 |
| single agent | 会开子 agent（而 code-review 的默认就是并行）| 留 |
| scratch 目录 | 污染工作区 | 留 |

#### 4.2 reference face 的处置

那一句可以搬进技能，但搬走后技能缺失即**无从知道该读哪个 `INPUT_*`**。因此：**它留在 prompt，并追加一句指派技能** —— 技能的正文不得重复 reference face 表，只写「按 round context 指名的面判」。

### 5. 两个自审节点

#### 5.1 五问留原地

`cdd-spec-writer` 与 `cdd-plan` 的 `self-review` 各有一套**类型特有**的五问：规格问 capture / sufficiency / consistency / failure-modes / proportion，计划问 coverage / step decidability / consistency / failure-mode coverage / proportion。它们塞进技能会让技能长成两半互相打架。**留原地。** 机械尾巴（零残留占位标记 · 零尖括号字面）也留原地。

这一条**反转**了父宪章 P48 行登记的第 ③ 项（两处各自的五问收进技能、不再各自复述）与它的验收第 ③ 项（五问让位给一次 import）：两套五问类型特有，合并后技能正文要按 kind 分叉，技能因此长成互相打架的两半。宪章那一格的更正由编排器在本相位收口时 backfill —— 本相位没有宪章写入权，规格也不替它改口。

#### 5.2 指路句搬走

两个节点末尾那句「apply every registered item; this file does not restate them」改成一次 **import 技能**；`SELF_REVIEW_POINTERS` 的守卫随之改指技能文件 —— 「谁复述正文谁红」这条不许随着搬家一起消失。

#### 5.3 会话内直写也要 import

`cdd-design` 的规格节点本来就 import `cdd-spec-writer`；本相位追加：**编排者在设计会话里直写规格时，提交前必须 import 技能做一次自审。** 便利保留（小规格不必为走流程而走流程），义务不再依赖「某个 skill 恰好被加载」。

### 6. 消费面多出的三件

#### 6.1 一对，不能退一半

`cdd-report` 的 I5 指名 `cdd issue render` 产出聚合 body —— 技能是 caller，渲染器是 producer。只退一个就断一半：留着技能，它调一个不存在的命令；留着渲染器，它没有第二个调用者。

两件都退。提 issue 回到 `.github/ISSUE_TEMPLATE` 的人手填写 —— 表单留着，所以入口不是「没有」，而是「不再自动」。

**丢掉的纪律写进宪章收口记录，不写进技能**：去重对开着的 issue · 关掉的标成回归而非重开 · 一条聚合而不是三条碎 issue。它属于仓库，不属于消费者。

#### 6.2 发布包只装消费者读的东西

`packages/cdd-engine/package.json` 的 `files` 声明发布面为 `dist/` 与 `templates/`，于是 `templates/report/issue-body.json` 随包发布。它唯一的读者是 `scripts/emit.ts` —— 生成**本仓**的 `.github/ISSUE_TEMPLATE` 两表。消费者拿到一个服务不了任何人的模板。

移出发布面，**而那两表仍由它派生**：单一源不变，`emit:check` 仍是唯一判据。搬的是位置，不是所有权。

同一批还要清掉这份源里的**退役名**：`packages/cdd-engine/templates/report/issue-body.json` 的 components 枚举第一项是 `kairos:cdd-report`，emit 出的 `.github/ISSUE_TEMPLATE/bug_report.yml` 与 `enhancement.yml` 各有一行。不动它，退役之后人手提 issue 的下拉里仍有一个已不存在的组件。所以枚举同批改，`pnpm run emit` 重生成两表并同批提交，`kairos:cdd-report` 的零命中集因此包含这份源与两件产物。

#### 6.3 表述面与指路

命令数 8 → 7 是消费者可见事实，表述面按**被改的事实**分组、同批改完，不按文件列：

- **命令数**：`AGENTS.md` 的 cdd-engine 行把那句 `eight-command` 措辞翻成七条。
- **命令枚举**：`CDD_SUBCOMMANDS` 的派生处（help 文本 · `packages/cdd-engine/src/bin.ts` 的接线）· 根 `README.md` 的 CLI 枚举 · `packages/cdd-engine/README.md` 与 `packages/cdd-engine/README.zh-CN.md` 的 `issue` 行 · `packages/kairos/README.md` 与 `packages/kairos/README.zh-CN.md` 的 CLI 段。
- **技能花名册**：根 `README.md` 的「Six `cdd-*` skills … plus `cdd-report`」一句 · 两份 kairos README 的技能段与 `cdd-report` 表行 · `AGENTS.md` 的六技能名册（出 `cdd-report`，入 `cdd-docs-review`，席位不变）。
- **链外段**：根 `README.md` 与 `README.zh-CN.md` 各一处提到该技能在链路之外的句子。

没有门会替前四组里的多数面红，而 `eight-command` 是门钉得最紧的一处：`packages/kairos/tests/presentation-surface.test.ts` 的 CLAUDE.md 用例既要求该词出现，又以 `/seven-command/` 作禁则 —— 只改文档则门红，只改门则表述面自相矛盾。两条与本相位同批改口：计数措辞翻成七条、删掉 `/seven-command/` 禁则，保留 `CDD_SUBCOMMANDS.join(" / ")` 的派生臂。同一文件的 kairos README 用例另有两处 `cdd issue render` 的 expect，分别钉在 `packages/kairos/README.md` 与 `packages/kairos/README.zh-CN.md` 上 —— 删两条，保留 `CDD_SUBCOMMANDS.join(" / ")` 与 `cdd schema get` 两臂。这两条门的价值在于它们各自钉住过一件真事，而它们的措辞让退役无法发生：**一条判据的强度不由它钉了什么决定，而由它允许什么被改掉决定**。

还有三个门按**路径**读 `packages/kairos/skills/cdd-report/SKILL.md`，它们随技能一起退役，不是改口：`packages/kairos/tests/self-review-obligations.test.ts` 的 `ROSTER` 在模块级 `SkillSurface.of()` 里读该文件（删目录会让整个文件崩，不是一条臂红），换成新六人册（`cdd-docs-review` 进、`cdd-report` 出，与 §5.2 的指针同批）；`packages/kairos/tests/cdd-report-create-flags.test.ts` 与 `packages/kairos/tests/issue-type-contract.test.ts` 在用例内读同一文件，随技能删或删该臂。

指路面三处：`docs/identity/skill-anatomy.ts#SKILL_ANATOMY` 的 `cdd-report` 行 · `env/process/host.ts#REF_KEYS` 的 `kairos:cdd-report` · `cdd-dev` 的 `Fail` 里「report via `kairos:cdd-report`」。任一残留，退役就没完成 —— 而第三处最容易漏：**它是一条失败路径的措辞，不是一次 import**，没有任何引用解析会替它红。

### Acceptance criteria

- `DISPATCH.review` — 今天没有文档面的任何一行（`DispatchTable.review` 的键型写不出 `phase-spec` / `single-spec` / `plan` / `overall`）；落地后四格各解析为 `kairos:cdd-docs-review`，一格同值同源
- `DISPATCH.review` 的静默 miss 反臂 — 文档面任一 `TargetType` 取不到行即红（`dispatchSlotOf` 的 `?? null` 不许把 miss 变成缺前缀的 prompt）
- `REFS["kairos:cdd-docs-review"]` — claude 形态 `/kairos:cdd-docs-review` · pi 形态 `/skill:cdd-docs-review`；该键在 `REF_KEYS` 里（不在时 `skillRefOf` 静默返回 null）
- `LENS_QUESTION_ROWS` — `reviewKinds` 含 spec/plan/overall 的行的 id 集合与技能列出的 id 集合双向相等；wave/branch 四行的 `question` 逐字不变
- `LENS_QUESTION_ROWS` 的 `question` — 文档侧十一行零残留（字段退场，非留空）
- prompt 投影 — 文档三种 kind 的 `blockOf` 输出 `id` + `lens` 的编号表，wave / branch 仍渲问句正文；`forKind` 对文档侧的空 `question` 不抛
- `criteria.test.ts` — 非空臂只覆盖带 `question` 的 kind；单源臂在 `src` 侧零命中（问句的唯一 home 是技能）
- `SELF_REVIEW_POINTERS` — 两个 `self-review` 节点各零命中 `SELF_REVIEW_OBLIGATIONS` 字面、各一次命中技能名；技能文件命中 `SELF_REVIEW_OBLIGATIONS` 一次
- `SELF_REVIEW_OBLIGATIONS` — 八行正文与 id 顺序不变（`skill-anatomy.test.ts` 的 id pin 仍绿）
- `CRITERIA.bodyOf(kind)` — spec / plan / overall 三种 kind 的 body 逐字不变（严重度 rubric 与 finding 纪律的引擎唯一源）
- `REVIEW_FRAME` — `Read-only` / `Single agent` / `the engine derives the conclusion` / `OUTPUT_HANDOFF` / `scratch/` 五处文字仍在 prompt 里
- `SKILL_ANATOMY` — 新技能登记 `role: "utility"` / `family: "onepass"`，`skill-anatomy.test.ts` 全绿（标题注册表零表外标题 · `SKILL_ROSTER` 仍是六人闭合集）

- `cdd issue render` — 今天从 stdin 产出聚合 body；落地后该子命令不存在，`surface/render/issue.ts` 与 `surface/commands/issue.ts` 零残留
- `templates/report/` — `npm pack --dry-run` 的文件清单里零命中，而 `.github/ISSUE_TEMPLATE` 两表仍由 emit 派生且 `emit:check` fresh
- `kairos:cdd-report` — 在 `SKILL_ANATOMY` / `REF_KEYS` / `packages/kairos/README.md` / `packages/kairos/README.zh-CN.md` / 根 `README.md` / `AGENTS.md` / `cdd-dev` / `packages/cdd-engine/templates/report/issue-body.json` 零命中，`.github/ISSUE_TEMPLATE` 两表重生成后同为零；`.claude-plugin` 与 `marketplace/source.json` 重生成后无该技能
- `self-review-obligations.test.ts` 的 `ROSTER` — 换成新六人册（`cdd-docs-review` 进、`cdd-report` 出），模块级读取不再指向已删目录
- `cdd-report-create-flags.test.ts` 与 `issue-type-contract.test.ts` — 随 `cdd-report` 退役，两文件零命中那条路径
- `presentation-surface.test.ts` — 计数措辞与 `AGENTS.md` 同批改口（七条口径 · `/seven-command/` 禁则退役），`CDD_SUBCOMMANDS.join(" / ")` 派生臂仍在；kairos 两份 README 的两条 `cdd issue render` expect 删掉，`cdd schema get` 与派生臂保留
- `cdd --help` — 命令清单七条，`issue` 不在其中

## Constraints

- 技能是**消费者面**：English-primary，零相位号、零重构史、零「为什么否决了 X」（`AGENTS.md` 的铁律）
- **不新增判据**：本相位只搬与删。任何「再加一条规则」的冲动都要先回答它住在哪一面
- 技能不得复述八条义务正文与严重度 rubric（`RUBRIC_RESTATEMENTS` 的既有禁则扩到它）
- 一次评审一个 agent：技能正文覆盖 code-review 的并行默认，prompt 的同一条 directive 保留
- **退役就是删**：不搬进 `scripts/` 保留半边 —— 渲染器搬走而判断丢掉，正是本相位在治的半残形态
- 语料零改动：本相位不动 `docs/kairos/specs|plans/**` 的任何既有文档

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-01 | 首版：五组 —— 空位诊断（派发表三格 · A 与 B 的落点在作者侧 · P47 的 12 条 B 类代价）· 一份程序三处消费者（三面判据 · 失败形态目录 · 输出合同让位）· 十一问退休（切点 · Σ 对齐 · lens 不能进技能）· prompt 只留合同（六句判据 · reference face 留）· 两个自审节点（五问留原地 · 指路句搬走 · 会话内直写也 import） | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-01） |
| v0.2 | 2026-12-01 | 自审两修：① §1.1 说「那段 criteria body 就是 `REVIEW_FRAME` 里的一整段」—— 不准：`reviewShell` 另从 `LENS_QUESTION_ROWS` 派生判据表，两半是两处；② 删掉「`refs:` 把树事实类压到 25%」这条因果断言（差异是真的，归因不可隔离，属于既不该说也说不准的断言）。 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-01） |
| v0.3 | 2026-12-01 | 自审第三修：§5.1 原本以反引号引用那个占位标记字面，于是「零残留」这一条 checkable 会被自己的引用绊红 —— 改成描述而不引用（一条判据的强度不该由它引用了什么决定）。 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-01） |
| v0.4 | 2026-12-01 | 自审第四修（用户问「prompt 结构长什么样」时撞出）：§1.1 说「那段 criteria body 是一整段、**零条写作纪律**」—— 两句都错。真结构是**三处**散文（`REVIEW_FRAME` 末段 · `CRITERIA.bodyOf(kind)` · `LENS_QUESTIONS.blockOf(kind)`），而 `bodyOf` 那 2KB 里装着 pin 纪律 · count 惯例 · narrative 规则 · assertion-refutable-layer · 严重度 rubric —— **引擎的文档评审 prompt 早就有一整套写作纪律**。它缺的只有**世界面**（`domain-before-rule` 与 `field-provenance` 从不渲染给评审）。§3.1 随之写死 `bodyOf` **不动**（严重度 rubric 是唯一源，`RUBRIC_RESTATEMENTS` 已禁技能复述），并新增一条验收。 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-01） |
| v0.5 | 2026-12-01 | 范围扩到第二主体（用户追加「退役 `cdd-report` 和 `cdd issue render`」）：新增 §6 三节 —— 一对不能退一半（技能 I5 指名渲染器 · 提 issue 回到表单 · 丢掉的纪律写进宪章不写进技能）· 发布包只装消费者读的东西（`files` 把本仓 issue 表单模板发给消费者）· 表述面与指路三处（第三处是失败路径的措辞，没有引用解析会替它红）。导语改成对称句：**缺一件与多三件**，同一判据。验收 8 → 12 条。 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-01） |
| v0.6 | 2026-12-01 | 评审第一轮十修（四条 blocker + 六条 warn，裁定全接受）：① 派发表的文档面键域写成 `TargetType` 四词，`DispatchTable.review` 键型随之拓宽，验收四格并加静默 miss 反臂；② `question` 的三个门内读者同批处置 —— `forKind` 守卫收窄 · `blockOf` 文档侧渲 `id` + `lens` 编号表 · `criteria.test.ts` 两臂；③ `presentation-surface.test.ts` 的 `eight-command` 措辞与 `/seven-command/` 禁则同批改口；④ 两条 `cdd issue render` 的 expect 删掉；⑤ §5.1 明写反转宪章 ③ 及理由，宪章由编排器 backfill；⑥ 表述面按被改事实分组（命令数 · 命令枚举 · 技能花名册 · 链外段），验收点名具体路径；⑦ 三个按路径读 `cdd-report` 的门随技能退役，`ROSTER` 换新六人册；⑧ `issue-body.json` 的 components 枚举与两件 emit 产物并入同批；⑨ `REF_KEYS` 增键，接线点改正为两处；⑩ 新技能声明 `role` / `family` | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-01） |
