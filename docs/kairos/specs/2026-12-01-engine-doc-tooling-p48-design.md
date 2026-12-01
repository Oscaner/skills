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
| **问句** | `#LENS_QUESTIONS` 的 `blockOf(kind)`，逐 target | 文档侧十一行（spec 3 · plan 3 · overall 5），wave / branch 各四行问句正文 |

所以「文档评审的 prompt 里没有写作纪律」是**假话**：它有一整套 —— 严重度怎么分 · 断言住哪一层 · 一条 finding 欠什么，D107 的正文就在里面。**它缺的只有一面：世界面。** 而那一面正是 #557 的 A 与 B。

一个面没有被指派程序，它的判据就只能住在 prompt 里；而 prompt 是 pin-break 面：P47 为改两句 `**Rulings:**` 付了五次「同一事实两份说法」的账。

#### 1.2 A 与 B 早就有落点，落点在作者侧

`docs/identity/skill-anatomy.ts#SELF_REVIEW_OBLIGATIONS` 的八行里有 `domain-before-rule`（派生规则先答四问）与 `field-provenance`（核字段核到谁写谁读、形状的第二份拷贝同批搬）。`cdd-spec-writer` 与 `cdd-plan` 的 `self-review` 节点各以一句指路引用它，`packages/kairos/tests/self-review-obligations.test.ts` 的 `SELF_REVIEW_POINTERS` 禁止两处复述正文。

**作者侧是完整的，评审侧一次也收不到。** 这不是判据错了，是判据没有被送到能执行它的那一端。

#### 1.3 代价是可量的

P47 的规格线共 24 条 finding，其中 **12 条是「谁写、谁读、流到哪」**，最容易复现的那条 blocker 就在这里：规格称 `id` 有三处声明，树上有四个读者加一条消费者可见的 prompt 契约。整条线共 3 条 blocker，另外两条一条是补节的前提与树相反，一条是 `keyOf` 有两个读者 —— 于是 key 的形态与 dispositions 表无法同时成立。而 `refs:` 表只回答「这个 token 存在吗」—— 它替那三处各印一个 ✓，然后什么都不再说。

两个数都按**载体**重算，不按单轮：P47 四个 phase-spec 评审载体（`.kairos/cdd/2026-12-01-engine-doc-tooling-p47/` 下的 `phase-spec-review-*.c*.json`）的 findings 逐条合并计一次；12 条是其中归因落在「谁写、谁读、流到哪」的那一类，同一事实跨载体只记一次。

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

`mattpocock-skills:code-review` 的核心是**并行子 agent 的两轴评审**，而本引擎的评审派发明文禁止开子 agent。技能的正文因此写明覆盖 —— **只在派发轮的 review 面上**：一次评审一个 agent；结论由引擎从载体派生，评审从不自判 status；findings 写进 `OUTPUT_HANDOFF`，永不打印。

技能还有**两个作者侧消费者**（§5 的两个 `self-review` 节点、§5.3 的设计会话），它们的既有合同与派发面**相反**：那两处自陈「this is a pre-commit self-check inside this flow, not a review round (no `next:` dispatch, no findings carrier)」，缺陷就地改在被审文件里。所以正文并列两种模式，读者按调用点选一：

| 调用点 | 取什么 | 缺陷落在哪 | 载体 | status | 打印 |
|---|---|---|---|---|---|
| 派发轮的 review 面（§2.4 的文档面四格）| 三面判据 · 失败形态目录 · 八条义务 id | `OUTPUT_HANDOFF` 的 findings | 有 | 引擎从载体派生 | 从不 |
| `self-review` 节点 · 设计会话的规格节点（§5）| 三面判据 · 八条义务 id 作自审清单 | 就地改在被审文件里 | 零 | 零 | 零 |

两种模式都在正文里，正文不许只写头一行 —— 只写派发面，那两个节点就被要求写一个流程从未定义过的载体。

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

八条 `SELF_REVIEW_OBLIGATIONS` 走**同一形状**，不是只留一次注册名指路：技能正文逐条列出八个 id（只列 id 与一句识别问句，不复述正文 —— 严重度 rubric 与义务正文各有自己的唯一源），并加一条与十一问同形的双向集合相等 —— `SELF_REVIEW_OBLIGATIONS` 的 id 集合 ⇄ 技能列出的 id 集合。只留一次指路不够：那份正文住在引擎源码里，评审侧能枚举出的义务只有技能面上列出的那些，而导语那句「要让评审侧也读得到它们」正是靠这份可枚举的面成立。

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

那一句可以搬进技能，但搬走后技能缺失即**无从知道该读哪个 `INPUT_*`**。因此：**它留在 prompt** —— 技能的正文不得重复 reference face 表，只写「按 round context 指名的面判」。

prompt 里的技能指派**不是一句散文**，它就是 §2.4 的两处接线：`DISPATCH` 的文档面四行给出 ref，`REF_KEYS` 的键让 `REFS` 收下它，`childPromptOf` 把 ref 前缀送进 prompt。`REVIEW_FRAME` 一个字都不加 —— 六个 review shell 逐字复用那段散文（`REVIEW_SHELLS` 只换 `**Lens labels:**` 与 `**Criteria — <type>:**` 两行），加一句即六格共用，wave / branch 的 prompt 会同时收到 `code-review` 的 ref 与那一句散文的双重指派，而那段散文没有任何门钉住。

### 5. 两个自审节点

#### 5.1 五问留原地

`cdd-spec-writer` 与 `cdd-plan` 的 `self-review` 各有一套**类型特有**的五问：规格问 capture / sufficiency / consistency / failure-modes / proportion，计划问 coverage / step decidability / consistency / failure-mode coverage / proportion。它们塞进技能会让技能长成两半互相打架。**留原地。** 机械尾巴（零残留占位标记 · 零尖括号字面）也留原地。

这一条**反转**了父宪章 P48 行登记的第 ③ 项（两处各自的五问收进技能、不再各自复述）与它的验收第 ③ 项（五问让位给一次 import）：两套五问类型特有，合并后技能正文要按 kind 分叉，技能因此长成互相打架的两半。宪章那一格的更正由编排器在本相位收口时 backfill —— 本相位没有宪章写入权，规格也不替它改口。

#### 5.2 指路句搬走

两个节点末尾那句「apply every registered item; this file does not restate them」改成一次 **import 技能**；`SELF_REVIEW_POINTERS` 的守卫随之改指技能文件 —— 「谁复述正文谁红」这条不许随着搬家一起消失。

「一次 import」是本仓的成对写法：ref `/kairos:cdd-docs-review` 与它的 pi 平铺形 `/skill:cdd-docs-review` 同属那一处 import，一句里出现两次不是两次指向。两条形都要写 —— 删掉平铺形，pi 消费者拿到的是一个自己寻址不了的 ref，而成对臂只判「配错了」，不判「缺了」。

导入的是 §2.3 的**作者侧模式**：自审清单，缺陷就地改在被审文件里，零载体 · 零 status · 零打印。这与两个节点今天自陈的「no findings carrier」同一口径，不是派发面的输出合同。

#### 5.3 会话内直写也要 import

`cdd-design` 的规格节点本来就 import `cdd-spec-writer`；本相位追加：**编排者在设计会话里直写规格时，提交前必须 import 技能做一次自审。** 便利保留（小规格不必为走流程而走流程），义务不再依赖「某个 skill 恰好被加载」。

### 6. 消费面多出的三件

#### 6.1 一对，不能退一半

`cdd-report` 的 I5 指名 `cdd issue render` 产出聚合 body —— 技能是 caller，渲染器是 producer。只退一个就断一半：留着技能，它调一个不存在的命令；留着渲染器，它没有第二个调用者。

两件都退。提 issue 回到 `.github/ISSUE_TEMPLATE` 的人手填写 —— 表单留着，所以入口不是「没有」，而是「不再自动」。

**词表跟着渲染器走。** `surface/words/words.ts#ISSUE_TYPES`（连同 `IssueType` 与 `Words#issueTypes`）的唯一真读者就是退役的那个渲染器：`surface/render/issue.ts` 读 `words.issueTypes()`，`surface/index.ts` 只做 barrel 再导出，`surface/words/__tests__/words.test.ts` 有一组断言钉它非空，而唯一把它与消费面绑起来的 `packages/kairos/tests/issue-type-contract.test.ts` 随技能退役。四处同批退役 —— 否则发布包里留一份自陈「the ONE source an issue body's `types` derives from」而没有读者的死词表，而没有任何门会为它红。

**丢掉的纪律写进宪章收口记录，不写进技能**：去重对开着的 issue · 关掉的标成回归而非重开 · 一条聚合而不是三条碎 issue。它属于仓库，不属于消费者。

#### 6.2 发布包只装消费者读的东西

`packages/cdd-engine/package.json` 的 `files` 声明发布面为 `dist/` 与 `templates/`，于是 `templates/report/issue-body.json` 随包发布。它唯一的读者是 `scripts/emit.ts` —— 生成**本仓**的 `.github/ISSUE_TEMPLATE` 两表。消费者拿到一个服务不了任何人的模板。

移出发布面，**而那两表仍由它派生**：单一源不变，`emit:check` 仍是唯一判据。搬的是位置，不是所有权。

**搬空即删。** `templates/` 下的唯一条目就是这个模板，它搬走之后那行声明指向一个空目录 —— 所以 `files` 的 `templates/` 条目同批删除，发布面只留 `dist/`，`npm pack --dry-run` 的文件清单与 `files` 声明的条目集一致。这四处散文声明着这个位置，同批搬到新位置：`AGENTS.md` 的 layout 行（那句「shipped templates, incl. …」）· 生成面源表的源列 · re-emit 触发那段路径，以及根 `README.md` 与 `README.zh-CN.md` 构建树里的注释行。留一处旧路径，下一次改模板的人就去旧位置改，而 `emit:check` 报的是新位置的漂移。

**验收的路径跟着搬家走。** 零命中与 components 两道臂只落在不随路径漂移的面上 —— `.github/ISSUE_TEMPLATE` 两表重生成后的形态，以及模板自己的 components 枚举（按文件名点名，不按目录）；任何按老位置写成的扫描臂在搬家之后一律不成立：文件已不在，按文件读抛 ENOENT；退成按目录扫则空目录零命中即绿，而那一臂本来是这份文件唯一的读面。新位置本身由计划决定，验收不点名它。

同一批还要清掉这份源里的**退役名**：`packages/cdd-engine/templates/report/issue-body.json` 的 components 枚举里 `kairos:cdd-report` 是**六个技能项里的第五个（枚举第七项）**，两个固定头 `kairos (general)` 与 `cdd-engine` 占前两位；emit 出的 `.github/ISSUE_TEMPLATE/bug_report.yml` 与 `enhancement.yml` 各有一行。不动它，退役之后人手提 issue 的下拉里仍有一个已不存在的组件。

这一格是**换名，不是删名**：`kairos:cdd-report` **原地**换成 `kairos:cdd-docs-review`，枚举仍是八项 —— 两个固定头留在前两位，六个技能项各自不动位置。只删不补位会得到七项，而下拉里一次也不出现新技能，消费者为新技能报缺陷时只能落到 `kairos (general)`。全仓没有一条检查把该枚举与 `SKILL_ROSTER` 对起来（这一处手抄的八串属于缺门的那一类），所以只能靠同批改口；本相位不加门，把这一笔记进宪章收口。`pnpm run emit` 重生成两表并同批提交。

#### 6.3 表述面与指路

命令数 8 → 7 是消费者可见事实，表述面按**被改的事实**分组、同批改完，不按文件列：

- **命令数**：`AGENTS.md` 的 cdd-engine 行把那句 `eight-command` 措辞翻成七条。
- **命令枚举**：`packages/cdd-engine/src/surface/commands/declare.ts#CLI_COMMANDS` 的 `issue` 行（命令枚举的声明，也就是 help 文本的派生源）· `packages/cdd-engine/src/surface/index.ts#Cli` 里那个 `case "issue render"`（分派，删枚举而不删它，类型检查与边框不变量会红）· `packages/cdd-engine/src/bin.ts#needsRun` 那条把 `schema` / `issue` / `init` 列为例外的注释 —— **它今天已经数错**，不是随退役才失真：注释说「the six commands」，而 `needsRun` 的名单是 `implement` / `review` / `fix` / `board` / `base`，数对不上，与本次退役无关。同批改成只列名单（或写成正确的那条数），只把 `issue` 从例外里删掉会让这几个数继续对不上。这条注释不在枚举与分派里 —— 只有它在那儿· 根 `README.md` 的 CLI 枚举 · `packages/cdd-engine/README.md` 与 `packages/cdd-engine/README.zh-CN.md` 的 `issue` 行 · `packages/kairos/README.md` 与 `packages/kairos/README.zh-CN.md` 的 CLI 段。
- **技能花名册**：根 `README.md` 的「Six `cdd-*` skills … plus `cdd-report`」一句 · 两份 kairos README 的技能段与 `cdd-report` 表行 · `AGENTS.md` 的六技能名册（出 `cdd-report`，入 `cdd-docs-review`，席位不变）。
- **链外段**：根 `README.md` 与 `README.zh-CN.md` 各一处提到该技能在链路之外的句子。

**裸名要自己一条臂。** 现成的退役身份机制（`packages/kairos/tests/presentation-surface.test.ts#OLD_KAIROS_SKILL_NAMES`）只覆盖 `kairos:` / `osuperpowers:` 前缀的名字，而「技能花名册」与「链外段」两组写的是**裸名** `cdd-report` —— 带前缀的扫法对它们改前改后都绿。所以退役判据拆成两半，各自与残留同形：**带前缀形态零命中**（`REF_KEYS` · `cdd-dev` 的 `Fail` · `issue-body.json` 与两件 emit 产物）与**裸名零命中**，后者写成双向 —— 含 `cdd-docs-review`、不含 `cdd-report`，覆盖面是 `AGENTS.md` 的名册句 · 两份根 README 的花名册与链外句 · 两份 kairos README 的家族段与表行 · `SKILL_ANATOMY` 的 roster 键。这条臂只判这次退役做完没有，不是新增一面判据。它值得单独立一条，因为它教的那件事比它查的那几个字更贵：**一条判据的强度不由它查了什么决定，而由它查不到的形态决定** —— 只查带前缀的臂会让下一台退役同样静默。

没有门会替前四组里的多数面红，而 `eight-command` 是门钉得最紧的一处：`packages/kairos/tests/presentation-surface.test.ts` 的 CLAUDE.md 用例既要求该词出现，又以 `/seven-command/` 作禁则 —— 只改文档则门红，只改门则表述面自相矛盾。两条与本相位同批改口：计数措辞翻成七条、删掉 `/seven-command/` 禁则，保留从 `CLI_COMMANDS` 派生命令名列的那条臂（把 `CLI_COMMANDS` 的 `name` join 成 `" / "` 后与文档里那行比对）。同一文件的 kairos README 用例另有两处 `cdd issue render` 的 expect，分别钉在 `packages/kairos/README.md` 与 `packages/kairos/README.zh-CN.md` 上 —— 删两条，保留命令名列派生臂与 `cdd schema get` 两臂。这两条门的价值在于它们各自钉住过一件真事，而它们的措辞让退役无法发生：**一条判据的强度不由它钉了什么决定，而由它允许什么被改掉决定**。

还有三个门按**路径**读 `packages/kairos/skills/cdd-report/SKILL.md`，它们随技能一起退役，不是改口：`packages/kairos/tests/self-review-obligations.test.ts` 的 `ROSTER` 在模块级 `SkillSurface.of()` 里读该文件（删目录会让整个文件崩，不是一条臂红），换成新六人册（`cdd-docs-review` 进、`cdd-report` 出，与 §5.2 的指针同批）；`packages/kairos/tests/cdd-report-create-flags.test.ts` 与 `packages/kairos/tests/issue-type-contract.test.ts` 在用例内读同一文件，随技能删或删该臂。

指路面四处：`docs/identity/skill-anatomy.ts#SKILL_ANATOMY` 的 `cdd-report` roster 行 · `env/process/host.ts#REF_KEYS` 的 `kairos:cdd-report` · `cdd-dev` 的 `Fail` 里「report via `kairos:cdd-report`」· `packages/kairos/skills/cdd-plan/SKILL.md` 的 `author-plan` 节点里把归因解析指给该技能的那句。任一残留，退役就没完成 —— 第三处最容易漏，因为**它是一条失败路径的措辞，不是一次 import**，没有任何引用解析会替它红；第四处最容易改成「删掉就完事」，因为它是**唯一有门钉住它**的一处。

第三处的处置同样是**换收件人，不是删收件人** —— 第三处与第四处同形，理由不同：`cdd-dev` 的 `Fail` 是发布面上唯一告诉消费者「引擎报错去哪儿提单」的一句，而 `skill-anatomy` 只要求 `Fail` 元素非空。括注删掉之后节点仍然合规、没有任何臂会红，消费者撞上引擎报错时手里再没有收件人（静默失败）。所以改成不依赖已退技能的收件人 —— 仓库的 issue 表单（§6.1 已把提 issue 交回 `.github/ISSUE_TEMPLATE` 的人手填写），`cdd-dev` 的 `Fail` 行因此仍指名一个**非 `kairos:`** 的收件人。

第四处的处置不是删：那句话承载的事实要留，指名要去的收件人要换。`packages/kairos/skills/cdd-plan/SKILL.md` 里那句「`cdd-report` resolves program attribution through that chain … the plan record being the first hop of its program chain」改成不依赖该技能的说法 —— plan record 是 program chain 的第一跳，这一点别的消费者还在用，改成「the plan record is the first hop of its program chain」这类只陈述链本身的句子。`packages/kairos/tests/cdd-plan-spec.test.ts` 的 expect 标题与正则同批改口（标题里那个技能名去掉，钉「first hop」的那半保留）；不改门而只改技能，那条 expect 就红了，改门而不改技能，消费者面就继续指一个不存在的技能。

### Acceptance criteria

- `DISPATCH.review` — 今天没有文档面的任何一行（`DispatchTable.review` 的键型写不出 `phase-spec` / `single-spec` / `plan` / `overall`）；落地后四格各解析为 `kairos:cdd-docs-review`，一格同值同源
- `DISPATCH.review` 的静默 miss 反臂 — 文档面任一 `TargetType` 取不到行即红（`dispatchSlotOf` 的 `?? null` 不许把 miss 变成缺前缀的 prompt）
- `REFS["kairos:cdd-docs-review"]` — claude 形态 `/kairos:cdd-docs-review` · pi 形态 `/skill:cdd-docs-review`；该键在 `REF_KEYS` 里（不在时 `skillRefOf` 静默返回 null）
- `LENS_QUESTION_ROWS` — `reviewKinds` 含 spec/plan/overall 的行的 id 集合与技能列出的 id 集合双向相等；wave/branch 四行的 `question` 逐字不变
- `LENS_QUESTION_ROWS` 的 `question` — 文档侧十一行零残留（字段退场，非留空）
- prompt 投影 — 文档三种 kind 的 `blockOf` 输出 `id` + `lens` 的编号表，wave / branch 仍渲问句正文；`forKind` 对文档侧的空 `question` 不抛
- `criteria.test.ts` — 非空臂只覆盖带 `question` 的 kind；单源臂在 `src` 侧零命中（问句的唯一 home 是技能）
- `SELF_REVIEW_POINTERS` — 两个 `self-review` 节点各零命中 `SELF_REVIEW_OBLIGATIONS` 字面、各携带**一处 import 该技能**：臂落在 `/kairos:cdd-docs-review` 与 `/skill:cdd-docs-review` 的配对上（ref 与它的 pi 平铺形同属一处 import，成对写出不算两次命中），不是裸名出现次数；技能文件命中 `SELF_REVIEW_OBLIGATIONS` 一次，并逐条列出八行的 id
- `SELF_REVIEW_OBLIGATIONS` 的 Σ 臂 — 该注册表的 id 集合与技能列出的 id 集合双向相等（与十一问同一形状），双向任一侧多一个或漏一个即红
- `SELF_REVIEW_OBLIGATIONS` — 八行正文与 id 顺序不变（`skill-anatomy.test.ts` 的 id pin 仍绿）
- `CRITERIA.bodyOf(kind)` — spec / plan / overall 三种 kind 的 body 逐字不变（严重度 rubric 与 finding 纪律的引擎唯一源）
- `REVIEW_FRAME` — `Read-only` / `Single agent` / `the engine derives the conclusion` / `OUTPUT_HANDOFF` / `scratch/` 五处文字仍在 prompt 里，且没有新增任何指派技能的句子（指派只经 `DISPATCH` 的 ref 前缀）
- 技能正文的两种模式 — 派发面那一格含 `OUTPUT_HANDOFF`，**作者侧模式那一格不含** `OUTPUT_HANDOFF`、不含「自判 status」、不要求打印
- `SKILL_ANATOMY` — 新技能登记 `role: "utility"` / `family: "onepass"`，`skill-anatomy.test.ts` 全绿（标题注册表零表外标题 · `SKILL_ROSTER` 仍是六人闭合集）

- `cdd issue render` — 今天从 stdin 产出聚合 body；落地后该子命令不存在，`surface/render/issue.ts` 与 `surface/commands/issue.ts` 同批删除，且四个退役符号 `IssueReport` / `IssueReportInput` / `IssueCommand` / `issue-report` 在 `packages/cdd-engine/src` 零命中 —— 面比那两个文件宽：`surface/commands/declare.ts#CliOutcome` 的 `import type { IssueReport }` 与 `issue-report` 成员，`surface/index.ts#Cli` 的 `IssueCommand` 导入 / `IssueReport` 与 `IssueReportInput` 的类型再导出 / `issueReport()` 门面 / `case "issue-report"` 分派 / 构造 `IssueCommand` 的 `case "issue render"`，以及同一 barrel 里 `IssueBodyRenderer` 的导入与再导出。只删那两个文件，typecheck 会在这些点上逐个红
- `ISSUE_TYPES` / `IssueType` / `Words#issueTypes` — 同批退役，`packages/cdd-engine/src` 侧零命中（含 `surface/index.ts` 的两行再导出），`surface/words/__tests__/words.test.ts` 里那组 issue 类型断言同批删除，不带一条残留断言
- `templates/report/` — `npm pack --dry-run` 的文件清单里零命中，且清单与 `files` 声明的条目集一致（`templates/` 条目随模板搬空而同批删除）；`.github/ISSUE_TEMPLATE` 两表仍由 emit 派生且 `emit:check` fresh
- `issue-body.json` 的 components 枚举 — 双向：`kairos:cdd-docs-review` 在、`kairos:cdd-report` 不在，枚举仍是八项（两个固定头加六个技能），两个固定头仍在前两位、新名接原来那一项的位置（原地换名，不是搬到头部）；`.github/ISSUE_TEMPLATE` 两表重生成后同为此形
- 带前缀形态零命中 — `kairos:cdd-report` 在 `REF_KEYS` / `cdd-dev` 的 `Fail` / `.github/ISSUE_TEMPLATE` 两表（重生成后）零命中；`.claude-plugin` 与 `marketplace/source.json` 重生成后无该技能。这一条的扫描目标不点名模板位置：模板按 §6.2 搬家，那块事实由 components 双向臂按文件名承载
- `cdd-dev` 的 `Fail` 行 — 退役后仍指名一个**非 `kairos:`** 的收件人（推到的仓库 issue 表单），不退回成 `BLOCKED: engine-error` 一句无人可提
- 裸名零命中（双向）— `cdd-report` 在 `AGENTS.md` 的名册句 / 根 `README.md` 与 `README.zh-CN.md` 的花名册与链外句 / `packages/kairos/README.md` 与 `packages/kairos/README.zh-CN.md` 的家族段与表行 / `SKILL_ANATOMY` 的 roster 键 / `packages/kairos/skills/cdd-plan/SKILL.md` 的 `author-plan` 句零命中；上述除 `packages/kairos/skills/cdd-plan/SKILL.md` 的 `author-plan` 句以外的每一处都含 `cdd-docs-review`（只扫带前缀的形对它们改前改后都绿，所以这一条自带自己的扫描臂）
- `cdd-plan` 的 `author-plan` 句 — 不再是「`cdd-report` resolves …」的写法，仍含「first hop」这条事实；`packages/kairos/tests/cdd-plan-spec.test.ts` 的 expect 标题与技能同批改口，套件绿
- `self-review-obligations.test.ts` 的 `ROSTER` — 换成新六人册（`cdd-docs-review` 进、`cdd-report` 出），模块级读取不再指向已删目录
- `cdd-report-create-flags.test.ts` 与 `issue-type-contract.test.ts` — 随 `cdd-report` 退役，两文件零命中那条路径
- `presentation-surface.test.ts` — 计数措辞与 `AGENTS.md` 同批改口（七条口径 · `/seven-command/` 禁则退役），`CLI_COMMANDS` 派生臂仍在（命令名 join 成 `" / "`）；kairos 两份 README 的两条 `cdd issue render` expect 删掉，`cdd schema get` 与派生臂保留
- `cdd --help` — 命令清单七条，`issue` 不在其中
- `bin.ts#needsRun` 的注释 — 不再自称「six commands」（今天已与五项名单不符），只列名单或写成与名单相符的那条数

## Constraints

- 技能是**消费者面**：English-primary，零相位号、零重构史、零「为什么否决了 X」（`AGENTS.md` 的铁律）
- **不新增判据**：本相位只搬与删。任何「再加一条规则」的冲动都要先回答它住在哪一面
- 技能不得复述八条义务正文与严重度 rubric（`RUBRIC_RESTATEMENTS` 的既有禁则扩到它）
- **派发面一次评审一个 agent**：技能正文覆盖 code-review 的并行默认，prompt 的同一条 directive 保留；§2.3 的作者侧模式取的是自审清单，不涉及开不开子 agent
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
| v0.7 | 2026-12-01 | 评审第二轮七修（1 blocker + 6 warn，裁定全接受）：① 零命中判据拆两半 —— 带前缀形态与裸名（双向，含 `cdd-docs-review`），并写明 `OLD_KAIROS_SKILL_NAMES` 只覆盖前缀、裸名自带一条臂；② `cdd-plan` 的 author-plan 句改为不依赖该技能的表述，并入指路面与零命中集，`cdd-plan-spec.test.ts` 同批改口；③ `templates/` 搬空即删，`files` 的条目同批删除，`AGENTS.md` 三处与根 README 两语同批搬到新位置，验收补 `npm pack --dry-run` 与 `files` 一致；④ components 枚举换名不删名（仍八项），验收写成双向；⑤ 命令枚举的接线点改正为 `declare.ts#CLI_COMMANDS` 与 `surface/index.ts#Cli` 的 `case "issue render"`，`bin.ts` 的 `needsRun` 注释同批；⑥ 八条义务加与十一问同形的双向集合相等，技能逐条列 id；⑦ §1.3 的 blocker 由「唯一」改为三条，并写明 24 与 12 的按载体重算口径 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-01） |
| v0.8 | 2026-12-01 | 评审第三轮七修（1 blocker + 6 warn，裁定全接受）：① §2.3 把三条输出条款限定到「派发轮的 review 面」，同节并列写死**作者侧模式** —— 两个 `self-review` 节点与设计会话只取三面判据加八条义务 id 作自审清单，缺陷就地改在被审文件里，零载体 · 零 status · 零打印，验收补「作者侧模式不含 `OUTPUT_HANDOFF`」；② §6.2 的 components 位置改正 —— `kairos:cdd-report` 是六个技能项里的第五个（枚举第七项），原地换名，两个固定头留在前两位，删掉「第一项的位置由新技能接」；③ §1.1 的问句格改成「文档侧十一行（spec 3 · plan 3 · overall 5）」；④ 裸名臂的「前六面」改成点名集合 —— 除 `cdd-plan` 的 `author-plan` 句以外的每一处都含新名；⑤ §6.1 补词表退役 —— `ISSUE_TYPES` / `IssueType` / `Words#issueTypes` 连同 `surface/index.ts` 的再导出与 `words.test.ts` 的三条断言同批退役，验收补零命中臂；⑥ §6.3 写明 `bin.ts#needsRun` 的注释**今天已经数错**（自称六条、名单五条），同批改成只列名单；⑦ §4.2 删掉「追加一句指派技能」—— 指派就是 `DISPATCH` 与 `REF_KEYS` 两处接线，`REVIEW_FRAME` 不新增句子，验收补一条 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-01） |
| v0.9 | 2026-12-01 | 评审第四轮四修（四条 warn，裁定全接受；四条同一病根：**一条臂的措辞让它有两种落法，而两种落法差很远**）：① 带前缀零命中臂不再点名模板位置 —— 模板按 §6.2 搬家，判定落在 `.github/ISSUE_TEMPLATE` 两表重生成面与 components 双向臂上，§6.2 写明验收路径跟着搬家走、按老位置写的扫描臂一律不成立；② `cdd issue render` 的退役改成按符号零命中（`IssueReport` / `IssueReportInput` / `IssueCommand` / `issue-report`）并列出 `declare.ts` 与 `surface/index.ts` 上的残留点，不再只点两个文件；③ `cdd-dev` 的 `Fail` 写死「换收件人不是删收件人」—— 失败路径仍指名一个非 `kairos:` 的收件人，验收补一条臂；④ `SELF_REVIEW_POINTERS` 那一格改写它到底数什么 —— 一处 import（ref 与 pi 平铺形同属一处），臂落在 `/kairos:cdd-docs-review` 与 `/skill:cdd-docs-review` 的配对上而不是裸名次数，§5.2 同批写明成对写法 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-01） |
| v0.10 | 2026-12-01 | **交付行（cdd-close）**：六组条款在四波七任务里全部落地，分支线 `closed-line` 收口。**两次实现反向修正规格**：§2.3 的三条输出条款原本写成**全局**，而同一份技能被派给三个消费者、其中两个（`self-review` 节点与设计会话）的合同是「无载体 · 零 status · 就地改」—— 规格评审第三轮把它判成 blocker，改成两模式；§6.2 的「模板第一项」与 §6.3 的「三面」也各被反向纠正一次。**规格里唯一被保留的宽判据**是 §3.2 的 Σ 集合相等（它与技能的问句 id 双向对齐），因为它比逐句 grep 宽而准。**review 成本**：4 轮 28 条（6 blocker）。 | Oscaner M. · Claude（kairos:cdd-close · 2026-12-01） |
