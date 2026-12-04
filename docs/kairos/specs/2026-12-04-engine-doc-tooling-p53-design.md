---
title: P53 — 评审面的分辨率与分支（文档只说决策 · 判据按 doc-type 分支 · 覆盖由枚举定 · 语义面零机械化）
doc-type: phase-spec
date: 2026-12-04
slug: 2026-12-04-engine-doc-tooling-p53-design
program: 2026-10-10-engine-doc-tooling
author: "[human] · Claude Opus 5 (1M context)（kairos:cdd-design · grilling 裁定落文档）"
---

## Design

本相位把「评审面该验什么、以什么粒度验、在谁家验」定下来。起因是两条实测 issue 与一次同题的独立复核 —— 三个不同项目、同一分布：文档面的缺陷里**约 95% 是验证问题而非判断问题**，而真正需要人裁决的产品选择**接近 0%**。

同时它修一处结构重复：今天一份文档评审的子代理**同时拿到两份判据** —— 技能里的十一问，与 prompt 里贴进来的 criteria body 加编号列表。第二份是第一份更扁的副本，丢了 kind 这一列，且没有任何东西校验它们是否一致。

三条判据贯穿全篇：**文档断言决策，不断言措辞**；**判据住在轮次类型里，不住在引擎里**；**覆盖由枚举定，不由「这一轮恰好读到哪里」定**。一条边界贯穿全篇：**语义面零机械化** —— 文档唯一能机械化的是它的结构与框架。

一处命名先定义清楚，因为它是本相位边界的那一侧：**本规格的「procedure」指 `kairos:cdd-docs-review` 这个随包技能自身的文件 —— `SKILL.md` 与它的 `branches/` 四份。** 它不在引擎里，它随 kairos 包发布；引擎与它的全部关系是一个 ref 字符串（`DISPATCH.review` 把四种文档类型指向它），而引擎源码里出现这个词的每一处都是注释，没有任何类型、字段或运行时对象叫这个名字。

### 1. 引擎的文档面不再携带判据

#### 1.1 离开 prompt 的是哪两行
- 文档面（`plan` · `phase-spec` · `single-spec` · `overall`）的评审 prompt 不再产出 `**Lens labels:** …` 与 `**Criteria — <type>:**` 这两行。落点是既有的一条按类型分离的行，不是新机制也不是新分支：`templates.ts#REVIEW_SHELLS` 本来就是 `Readonly<Record<TargetType, readonly string[]>>`，四个文档面的记录项此后不由 `templates.ts#reviewShell` 拼出这两句，代码面的两个记录项照旧。
- 「值变空、于是那一行自动消失」这条路不存在，别按它写：`run/dispatch/frame-assembly.ts#laidOut` 只折叠 `parts.layout`（round context 的格子），`#promptOf` 对 `parts.fixed` 是零过滤的直接 `join`；把 body 变空更早一步就在 `docs/judging/criteria.ts#ReviewCriteria.textOf` 抛错（`the ${kind} criteria body is blank`）。因此本相位改的是 shell 行的组成，round context 的格子一格不动，`laidOut` 与 `#promptOf` 都不参与。
- 固定帧里那句 review 子句随之改写（它不是「留下不变」的那一类）：今天它对六个类型都说「review the criteria below」，而文档面此后再没有「below」。改写或按类型分支，二者择一，且代码面的字节不动。
- `PROMPT_VERSION` 抬一次，不进「身份不变」那一格：`templates.ts` 自己的规则是这个值随 band 契约的组成变化而抬，四个文档 shell 各少两行正是这四个 band 的组成变化，所以从 27 抬到 28，六个 band 的版本 token 同批换。`wave` / `branch` 的 shell 行内容不变，它们的 prompt 在字节上只差版本 token 这一格。
- prompt 的其余每一格都留下，且它们的身份不变：固定帧（Fixed contract · Scope lock）· `## Round context` 的全部格子（`ROLE` · `TARGET_TYPE` · `INPUT_*` · `OUTPUT_*` · `WORKSPACE_*`）· 十一条纪律片 · `## Handoff schema` · `## Return`。它们是派发侧的运行机械，与判据无关。
- 代码面（`wave` · `branch`）不动：它们四行的问句正文仍印在 prompt 里，因为它们的 procedure 是外来的 code review，不是本 procedure。

#### 1.2 criteria 表失去文档面的三成
- 判据表退役的部分：三份文档面的 body（`spec` 与 `overall` 由 `docNarrativeAxes` / `docCharterAxes` 合成，`plan` 是单句）· 文档面那 11 行 `LENS_QUESTIONS` · 面向文档面的严重度校准片。
- 保留的部分与它们的读者：`RUBRIC` 的**枚举值**（carrier 里 `severity` 仍是必填字符串，形状不变）· 代码面的四行 `question`（它们的 prompt 正文）· `reviewKindOf` 原样保留。它不是只为代码面服务的：`surface/render/board.ts#NodeBoard.#programRows` 用它挑 program 板面的 charter 行，`#labelOf` 用它把一行映射成板面 DOC-KIND 词。本相位让文档面的 body 失去读者，既不收窄这个映射，也不改 `board.ts`。
- 判据表的 `textOf` 对文档面不再产生字节；一次文档面评审的 prompt 因此不含判据，只含类型。

#### 1.3 反转的那条不变式
- `templates.ts` 今天写着「criteria 的拼法只有一个家，就在这张表里，于是评审 prompt 不可能带上它所依据的判据的第二种拼法」。本相位把它反转为：**prompt 不携带判据的任何拼法**，只携带类型；拼法住在 procedure 该类型的分支里。「拼法」在这里指整份判据面，不只是那张扁平表：该类型的判据散文与它的 lens 词表都住在它那一支里（见 2.3），因此 2.3 的内容规则必须与这条不变式同宽 —— 只写节点、顺序与 `Exit` 的分支文件会让判据消失。
- 反转之后这句陈述**更强**而不是更弱：从前它约束「副本只能有一份且必须来自表」，现在它约束「prompt 一份都不带」。规格要求这句话以反转后的形态存在，不留旧形态。
- `LensQuestionRow` 的既有注释（文档面上这一行只带身份与 lens，问句归 procedure）与本设计同向，本相位只把它推到它的结论：**身份也交出去**。

#### 1.4 id 退役，lens 只留形状
- 文档面的 `id` 退役：它今天没有读者 —— 不在路由上（路由在 `kind`）、不在 carrier 里（finding 不带 id）、不在校验里；`LensQuestions.of()` 只被一个测试调用。一棵没有读者的旗标要删，不是要接线。
- `lens` 降为形状字段：carrier 里 `lens` 仍是必填字符串，但引擎不持闭词表 —— 今天它也不持（`type: "string"`，无枚举）。词表随分支文件走。
- 判据（本相位四次追到底之后定稿的那一条）：**一个 id 配存在的条件是有引用者，且引用能解析到一处定义**；一处两侧比对只有在两侧是**两个不同的事实**时才成立，两侧是同一事实的两份副本时，那条比对保护的是副本本身。
- 用它判两处：文档面的 id（`plan-completeness` 那一族）的引用只出现在已交付的文档里，没有活的引用面，定义家就是随判据表迁走的那张表 —— 因此它跟着表一起退役，而引用它的历史文档不编辑；十二个自检义务的 id 被随包技能点名，因此定义必须有一处活的落点，即 procedure 自己那份清单。
- 三处推论：prompt 的编号列表没有任何比对也没有引用者，删；`SELF_REVIEW_OBLIGATIONS` 与 procedure 的 id 列表是同一事实的两份副本，引擎那份退役而 procedure 那份留作定义家；`SKILL_ANATOMY` 的标题登记表不受此判，它比对的是**结构**（一份 SKILL.md 允许出现哪些标题）。
- 引用面本身继续被机械判，而**两侧都在技能侧**：一侧是 procedure 的 12 行「id 与它问什么」（定义），另一侧是 `cdd-plan` 与 `cdd-spec-writer` 按 id 点名而不复述问句（引用）；引擎不参与这条对账。两侧是两个不同的事实 —— 一条纪律**问什么**，与某一步**绑不绑**它 —— 因此这条比对不属于「同一事实的两份副本」，保留；但方向是**单向**的：凡被点名的 id 必须在定义块里解析得到（`cited ⊆ defined`），不要求等式 —— 引用侧只点名登记 id 的一部分，两向等式恒假。它从技能文本解析 id，不需要引擎再持一份 typed 副本。定义之所以回到技能侧，是因为一条纪律的问句是指令散文而不是派发机械：契约面的合法内容是结构（标题 · 骨架 · 锚点），「这条纪律问什么」属于指令住的地方。
- 因此「该答几问」不再由 prompt 回答，而由 procedure 的分支回答；prompt 里那份编号列表是同一件事的第二个家，删掉它不减少任何评审者拿得到的信息 —— 子代理的 prompt 首词就是 `kairos:cdd-docs-review`，技能本来就在它的手里。

### 2. 评审程序按 doc-type 分支

#### 2.1 digraph
- `cdd-docs-review` 的 digraph 增加一个类型分支：`read-target` → 由 `TARGET_TYPE` 选支 → 读 `branches/` 下与该类型同名的文件 → 按该支的节点判 → `defect?` → `carry`。`wave` / `branch` 两个类型不进入本 procedure。
- 分支选择器不是新机制：`TARGET_TYPE` 已经是 round context 的格子，`DISPATCH.review` 已经把四种文档类型指向 `kairos:cdd-docs-review`。
- **文件名即类型**：路径 `branches/` 下与该类型同名的文件里没有任何映射表 —— 引擎的类型名、分支文件名、round context 的格子是同一个字符串。

- 四份分支文件是本相位要新建的产物，今天不存在；本文点名它们是「本相位交付到哪里」，不是「树上已有」。文档契约的 `file-existence` 因此会报它们未解析，这是预期的。

#### 2.2 四条分支各自是一条节点链
- 每支的节点顺序、每个节点映射到哪个面、以及每个节点的 `Exit`，写在它自己的分支文件里。`single-spec` 与 `phase-spec` 共享开头两个节点（前者是后者的真子集），区分落在各自的节点集、尾节点与 `Exit` 上 —— 「四种类型共用一个顺序」的反面是每支自己那条链，不需要一句更强的全称。
- `plan` 支的节点顺序是映射优先：先算读数集与任务归属并集的差集，再看写面，再看与规格的字面对齐，最后看时态标记。
- `phase-spec` 支的节点顺序是「先看引擎已渲染的面，再看载体」；`single-spec` 支是它的真子集（没有「移交计划」那一格，因为它的下游直接是实现面）；`overall` 支的五个节点各对应一个判据面。
- 公共词汇零新增：今天那三个面（world · self-consistency · contract-conformance）就是三支的节点；新增的节点各对应一个被实测过的缺陷类。
- 四支的节点名如下；每支的 `Exit` 形态见 4.2，分支文件按此逐节点写。节点名是计划要落的字节，不是示意：

| 支 | 节点，按读取顺序 |
| --- | --- |
| `plan` | ① mapping sweep ② write-surface sweep ③ spec-literal sweep ④ marker sweep |
| `phase-spec` | ① advance face ② carrier sweep ③ reading evaluation ④ whole-doc self-read ⑤ resolution check |
| `single-spec` | ① advance face ② carrier sweep ③ reading evaluation ④ whole-doc self-read |
| `overall` | ① scope ② inventory ③ dependency ④ acceptance ⑤ boundary |

- 面映射与新增节点的分工：`advance face` 是今天的 contract-conformance 面，`carrier sweep` 是 world 面，`whole-doc self-read` 是 self-consistency 面；`resolution check` 只在 `phase-spec` 支出现，因为只有它的下游有一份计划可以承接更低的粒度。
- **本设计的一处失败形态**：判据离开 prompt 之后，唯一的家是分支文件，一份坏的分支文件会让一整轮没有判据。缓解不是加一道门（门判不了「判据对不对」），而是让分支文件成为本 procedure 自己的产品 —— 它随包发布、进入消费者面纯净扫，且它的文件名与 digraph 的边是同一个词。

#### 2.3 十一问解散，判据搬到分支
- SKILL.md 里那张扁平表解散：`plan` 的三问进 `branches/plan.md` · `spec` 的三问进 `phase-spec.md` 与 `single-spec.md` · `overall` 的五问进 `overall.md`。
- 一支文件的内容规则是四样，不是一样：① 该类型的**判断散文** —— 从 `docs/judging/criteria.ts#docNarrativeAxes` · `#docCharterAxes` · `#CRITERIA_BODIES` 的 `plan` 项退役的 body 逐句搬来，搬而不重写；② 它用的 **lens 词表** —— 该支 findings 携带的全部标签，也是 `**Lens labels:**` 行离场后这份信息的唯一去处；③ 节点、顺序与每个节点的 `Exit`；④ 该类型的枚举义务形状。
- ① 为什么必须写死：退役的 body 里除十一问以外还有实质判据 —— URC 的单轮与 lens 标记、双证据（评审者跑仓库的 typecheck 与 test 并自报两侧）、`Claimed→pin`（每条行为断言按模块路径加符号名同地钉住；计数不持机械面；现在时的树描述在 spec 与 plan 里都被拒收；机制散文至多一个锚点）、程序一致性（相位须落在父章程 Phase inventory 登记的范围内）、闭合波次纪律、严重度校准片。这些句子在 SKILL.md 里零命中，本规格别处也不替代它们。若分支文件只写节点、顺序与 `Exit`，它们搬走即消失，而每一格验收仍会全绿 —— 这是本相位最重的失败形态。
- SKILL.md 保留的只有真正跨类型的共享词汇与入口：两种模式 · 三个面 · 七形失败目录 · 十二个自检义务的 id 与各自的一句话问句（id 留作别处文档引用这些纪律时的句柄，定义就在这里；引擎那份副本退役，见 1.4） · invariants · digraph。某一类型的判据散文一概不在 SKILL.md 里。
- 一支文件不复述共享词汇。
- **procedure 自己的指称同批改写**：`SKILL.md` 把判据指向派发 prompt 的 `**Criteria — <type>:**` body 或 `**Lens labels:**` 行的每一处，都在同一轮里改指该类型的分支文件 —— 开场那句「never re-judges what the engine already decides」的宾语 · `Dispatch round` 段的严重度与 lens 来源 · `read-target` 的 `Do` 与 `Read` · `judge` 的 `Read` · `carry` 的 `Do` · I6 的标签词表。改完之后权威从 prompt body 移到分支；`read-target` 的 `Read` 尤其不能留，它让子代理去读一个此后不存在的 body，而本 procedure 自己的 `Fail` 面把「点名的面没有可读输入」判成 BLOCKED —— 带着悬空指称发布，等于每一轮在起点就没有判据。

#### 2.4 `Named, never listed` 的承诺反转
- 那句今天的原文是「一轮读哪些面由轮次上下文点名；本 procedure 不带面表，于是引擎加一个面不需要改这里」。它同时是守门人（procedure 不长成一张面表）和缺陷（四种类型被迫共用一个顺序）。
- 改写之后的承诺是相反的一半：**轮次上下文点名的是类型；本 procedure 按类型分支，分支列出该类型走哪些面、什么顺序。加一个面要改它所属的那条分支，加一个类型要加一条分支。**
- 这次反转是有意的：「加一个面不用改 procedure」正是「没人问的面」的来源；一个面被加进来而没有任何 procedure 问它，是缺陷而不是特性。I6 随之收窄为只留「no second vocabulary」那半句，不再与正文重复陈述面表这件事。

#### 2.5 description 不再数
- front-matter description 里「the eleven questions」这个数在分支之后不再存在，改为按分支说。
- 同一个理由贯穿：一个数在事实变成集合之后就是第二份会漂移的副本。

### 3. 分辨率：一份规格断言什么

#### 3.1 四件事
- 一份 phase spec 断言四件事，不多不少：**决策与其理由**（含被否掉的方案）· **不变式** · **验收判据的类** · **四格**（空的 / 未变的 / 一对多的 / 记录缺字段）。
- 「判据的类」指判据的形态与它管哪些格，不是每一处措辞的成文。

#### 3.2 属于实现面的三样
- 逐处措辞 · 模块 docstring 是否仍为真 · 清单成员的数目，属**实现面**。文档点名文件与符号即可，不承诺它的散文。
- 理由是一份没有门禁的副本：这些事实由同一次改动里的实现判，成本几近于零；写死在文档里反而制造第二份会漂移的真值，而维持它的只有下一轮评审。
- 判定归属的判据是一句话：**这条断言能不能由实现面在同一份 PR 里反驳？** 能，它就属实现面。

#### 3.3 载体由计划按类点名
- 载体（docstring · 计数 · 钉住它的测试 · 清单成员）由计划的 `Files` **按类**点名（「叙述模块职责的 docstring」），不逐句承诺。
- **不新增 `Covers:` 字段**：`#### Files` 与 `#### Consumes` 在文档契约里都是 `presence: required`，新增一个必填字段会让既有计划整批变红，而它要解决的「完整性」不是存在性能判的。
- `Consumes` 今天混装三种输入（规格锚点 · 树上符号 · 前序任务交付），混着的时候「读数集减归属并集」无定义。这个混装是本条纪律的起因，写进本条而不是留在评审者的记忆里。

### 4. 覆盖由枚举定

#### 4.1 先枚举再判，清单留在 report
- 一轮之内先枚举再判断：把文档里所有「断言了某个树事实或某个参数」的句子编号列全，逐条给结论 —— `核过（证据：…）` / `红（原因：…）` / `未核（为什么）`。
- 清单留在该轮的 report 里。它改变的不是工作量，是覆盖的定义：一句进不进结论，由「它在不在枚举里」定，不由「这一轮注意到了它」定。
- 一份只列了十二条而全是措辞的枚举，让「这一轮很薄」变得看得见；今天只能从 finding 数间接推断，而 finding 少既可能是文档好，也可能是这一轮没看。

#### 4.2 退出条件附两侧成员数
- 每支的 `Exit` 是该支最后一个节点的**结论形态**，不是一个「通过」。`plan` 支的 `Exit` 是报出读数集与归属并集的**两侧成员数**以及差集；`phase-spec` 支的 `Exit` 是载体清单的逐条结论与每条带参数读数的代入结果。
- 反优化的一句话随之绑定：**只写「差集为空」的结论无法被下一轮反驳，一组两侧的数可以。** 因此 `Exit` 要求两侧成员数，不要求一个 `∅` 字。
- 这些 `Exit` 不是门：引擎不校验它们。它们与枚举清单同属评审留在 report 里的结论形态。

### Acceptance criteria

- `引擎 · 判据离场` — 四个文档面的 shell 行不再含 `**Lens labels:**` 与 `**Criteria — <type>:**` 这两行，且固定帧的 review 子句不再对文档面说「看下面的判据」；改的是 `templates.ts#REVIEW_SHELLS` 的四个文档记录项，不为文档面新造判据出口，round context 的格子与 `laidOut` 都不参与；round context 的格子、纪律片、handoff schema 与 Return 逐格不变；`PROMPT_VERSION` 同批抬一次（六个 band 的版本 token 一起换），`wave` / `branch` 的 shell 行内容不变、其 prompt 的 delta 只有版本 token 那一格。
- `引擎 · 表缩小` — 判据表不再有文档面的 body 与文档面那些 `LENS_QUESTIONS` 行；`ReviewKind` 的 body 读者只剩 `wave` · `branch`，而 `reviewKindOf` 仍是唯一的 `TargetType → ReviewKind` 映射、`board.ts#NodeBoard.#programRows` 与 `#labelOf` 两个读者不动；`textOf` 对文档面不再产生字节。
- `引擎 · 不变式反转` — `templates.ts` 那句陈述以「prompt 不携带判据的任何拼法，只携带类型」的形态存在，旧形态不留。
- `引擎 · id 退役` — 没有任何文档面的 `id` 到达 prompt；carrier 里 `lens` 仍是必填字符串且引擎不持闭词表；`LensQuestions.of()` 若只被测试调用，它与文档面的行同批退役。
- `技能 · 入口` — SKILL.md 的扁平十一问表消失，剩下的只有两种模式、三个面、七形目录、十二个义务的 id 与一句话问句、invariants 与 digraph；SKILL.md 里不再有把判据指向 prompt body 或 `**Lens labels:**` 行的指称（`Criteria — <type>` 在 `packages/kairos/skills/cdd-docs-review/SKILL.md` 上零命中），且每一处指称都解析到该类型的分支文件 —— procedure 不带着悬空指称发布。
- `技能 · 四支` — `branches/{plan,phase-spec,single-spec,overall}.md` 四份文件存在，各是一条第节点链，节点顺序彼此不同；每支声明它自己的 lens 词表，该词表就是该支 findings 携带的全部标签；每支逐条承接被退役 body 里属于它的判据散文 —— URC 的单轮与 lens 标记 · 双证据 · `Claimed→pin` · 现在时拒收 · 程序一致性 · 闭合波次纪律，缺一条即可见。
- `技能 · 文件名即类型` — digraph 的边是「读 `branches/` 下与该类型同名的文件」，没有任何映射表；`wave` 与 `branch` 不进本 procedure。
- `技能 · 退出条件` — 每支最后一个节点的 `Exit` 是结论形态，且凡涉及集合比较的都要求两侧成员数。
- `技能 · 承诺反转` — `Named, never listed` 与 I6 以「点名类型 · 按类型分支 · 加面要改它所属的分支」的形态存在，且两者不重复陈述同一件事。
- `技能 · description` — front-matter description 不再给问句的数量，也不声称四种类型共享一套判据。
- `计划 · Consumes 纪律` — 规格锚点按集合重述为可算差集的形态；纪律落在 plan 支的节点里，没有新增文档字段，也没有新增门。
- `引擎 · 义务注册表退役` — `SELF_REVIEW_OBLIGATIONS` 从契约面移除，`docs/index.ts` 的再导出同批去掉（minor），以它为对象的两条测试（标题 roam · 不许复述问句）与 `skill-anatomy` 里钉 id 序列的那条断言一并退役；而「id 对账」那条**改锚成单向** —— 凡被 `cdd-plan` 或 `cdd-spec-writer` 点名的 id 必须能在 procedure 自己的定义块里解析（`cited ⊆ defined`），不要求等式：引用侧只点名登记 id 的一部分，两向等式恒假；procedure 的十二问（含它们的 id）用它自己的话成为唯一的定义家 —— id 被随包技能点名，因此定义必须落在活文档上；procedure 不再点名任何引擎内部符号；这次退役是父章程 P53 登记行的第四个增量（引擎侧一个已发布导出消失 · 一次 minor · 三处测试退役 · 一条判据），章程已以 v5.58 回填，规格不越过登记范围。
- `边界 · 配对升级` — 规格写明判据的家离开引擎包所带来的版本耦合与它的两条处置（发布说明同批升级 · 每份分支文件自述它服务的类型），且引擎侧不留任何判据退路。
- `边界 · 零机械化` — 全相位不新增任何机械门、不新增文档字段；语义面的判据全部落在散文里，且退役只发生在「两侧是同一事实的两份副本」处，标题登记表这类结构面不动。

## Rejected approaches

**① 语义面的机械化。** 把「标识符存在吗」「计数与树上实数等吗」「调用者集是什么」「成员集 diff」交给脚本，作为评审的判据。否决：这些不是派生，是**关于散文内容真假的判断**，只是伪装成派生。一条被正则规训过的句子会写出让人放心的假话 —— 门放行的正是没人核过的那一句。文档唯一能机械化的是结构与框架（标题 · front-matter · 锚点 · 账本行 · 行坐标 · skeleton 的存在性），这条边界同时写进了仓库的纪律文档。

**② 新增 `Covers:` 字段。** 给每个任务一行「覆盖了规格的哪几节」，让「无主」变成集合差。否决：文档契约里 `#### Files` 与 `#### Consumes` 都是 `presence: required`，新增必填字段会让既有计划整批变红；而它要解决的完整性不是存在性能判的 —— 一行 `Covers:` 存在而不全，正是「只因为什么都没做才通过」的门。改为 `Consumes` 的纪律与评审读出来的差集。

**③ 保留那十二条自检义务的引擎注册表。** 曾以两条理由被两次否决，两次都错。第一次的理由「它们被另外两份 flow 引用」是假的 —— 那两份 flow 的自检节点都已委托给本 procedure，没有任何 skill 列这些义务。第二次的理由「它是对账的另一侧，搬走会让等值退化成同义反复」只保住了 id，而 body 仍然零读者，并且 procedure 那句「body 住在引擎的注册表里」把消费者指向了引擎内部符号 —— 消费者面违规。追到底之后判据只有一条：**凡是「读者只有那份对账」的东西就退役**，对账只有在两侧是两个不同的事实时才成立。注册表与 procedure 的 id 列表是同一个事实的两份副本，因此整个注册表退役：body 与 title 本就没有读者，id 的读者只有那份与它自己对账的测试。代价是一个已发布的导出消失，按 D74 记为 minor。而 `SKILL_ANATOMY` 的标题登记表不受此判，它比对的是结构而非散文副本。

**④ 每条 blocker 附一条可执行反驳器。** 由提出它的 issue 自己撤回，理由是三次反例：改前后都绿的普查 · 反读不可能红 · 参数下永不成立的读数。本相位采纳这次撤回：闭合由下一轮重读那两句判，不由重跑一条命令判。

**⑤ 一张扁平的面表。** 在 procedure 里列「类型 × 面 × 顺序」。否决：它正好抹平四种类型的顺序差异，而这差异是本相位的全部要点；分支是它的反面 —— 每支一个结构块。

**⑥ 让 prompt 回答「该答几问」。** 保留编号列表。否决：分支已经回答了这件事，prompt 那份是同一件事更扁的第二份副本；而它今天也没有任何校验在执行。

**⑦ 在引擎里留一份判据的退路。** 若分支文件缺失或过旧，引擎退回自带的 criteria。否决：那是第二份家，而且它把「失配」从可见变成不可见 —— 退路生效的那一刻，没人知道主流已经断了。宁可让旧分支照旧生效、让失配显形，也不留一条静默的备用通路。

## Constraints

- **语义面零机械化**：本相位不新增任何机械门。可以新增的只有结构事实（标题登记、随包文件、纯净扫的覆盖），且它们不判断任何一句话的真假。
- **一处事实一处家**：`criteria` 的拼法、每个面的问句、每支的退出条件，各自只有一个家。分支文件不得复述 SKILL.md 的共享词汇。
- **既有消费者形态不破**：`--type` 的四个文档词、round context 的格子名、handoff schema 的字段名与必填性、严重度枚举都不变。
- **代码面不动**：`wave` / `branch` 的 prompt 字节与它们的 procedure 都不在本相位范围内。
- **判据的家离开引擎的包，因此引入一处版本耦合，且它是本相位的真实代价**：`kairos` 对 `cdd-engine` 没有任何依赖声明，而消费者面上引擎通常以 latest 取用、技能是本机已装的那一版 —— 于是「新引擎 + 旧技能」是常态而非边角。今天无害（prompt 自带判据），本相位之后判据只住在分支文件里。处置有两条，缺一不可：发布说明写明两个包同批升级；每份分支文件在开头**自述它服务哪个类型**，于是一份旧的仍读得懂自己，失配是可见的而不是静默的。
- **判据的迁移不改变任何一轮的通过条件**：轮次的通过仍由引擎从 findings carrier 推导；本相位搬的是判据的家，不是判定权。
- **本改动会撞红的钉面（逐条点名，处置写死）** —— 这四处今天就在树上，规格不点就会在改完之后才第一次出现，而计划的 `Files` 是唯一写在事前、可被事后推翻的断言面：
  - `packages/cdd-engine/src/surface/render/__tests__/render.test.ts` 按类型钉死 band 行数，并在 CLI 段断言每个 review prompt 含 `**Criteria — <type>:**` —— 四个文档面各少两行，四个钉住的数随之改，含入断言拆成「代码面含 · 文档面不含」两臂。
  - `packages/cdd-engine/src/docs/judging/__tests__/criteria.test.ts` 里 `projects each kind's lens list in that kind's own shape`（对文档 kind 走 `CRITERIA.textOf` 逐行投影 `id (lens)`）与那条把只住在退役 body 里的句子当产品树零命中扫的臂 —— 两者随文档面的 body 与 `LensQuestions` 行同批退役，代码面那半条断言保留。
  - `packages/kairos/tests/self-review-obligations.test.ts` 里拿 procedure 的文档面问题 id 与 `LENS_QUESTION_ROWS` 对账的那条 —— 另一侧正在退役，这条对账退役，改接 `cited ⊆ defined` 的单向检查（见 1.4）。
  - `packages/kairos/tests/skill-anatomy.test.ts` 钉死的 `SKILL_ANATOMY.growthBoundary`（`nodeLimit` 与 `edgeLimit`）—— 2.1 给 digraph 加类型分支会撞红它，处置是抬限，并在同一次改动里留下抬限的理由。
- 分支文件随 `files: ["skills/"]` 发布，并进入消费者面纯净扫的覆盖；`skill-anatomy` 只扫 SKILL.md，兄弟文件不需要登记标题。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-04 | 初稿：grilling 九条裁定落文档 —— 判据离场 · 按类型分支 · 分辨率 · 枚举与退出条件 · 四条 Rejected | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-04） |
| v0.2 | 2026-12-04 | 规格评审 1 的全部裁定逐条落笔（零驳回）：判据离场的真实落点是 `REVIEW_SHELLS` 的按类型记录而不是空值丢行 · `reviewKindOf` 保留 `board.ts` 的两个读者 · 2.3 内容规则扩到四样（判据散文 · lens 词表 · 节点与顺序 · `Exit`）并对齐 1.3 · procedure 自己的指称同批改指分支 · 删掉「四支首节点互不相同」 · Constraints 新增一节逐条点名会撞红的钉面 · id 对账改为单向 `cited ⊆ defined` · 删掉「只被一份计划引用」的计数 · 每支声明 lens 词表 · 章程第四个增量已回填 · `PROMPT_VERSION` 抬到 28 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-04） |
