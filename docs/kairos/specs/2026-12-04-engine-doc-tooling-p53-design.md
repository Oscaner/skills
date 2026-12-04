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

### 1. 引擎的文档面不再携带判据

#### 1.1 离开 prompt 的是哪两行
- 文档面（`plan` · `phase-spec` · `single-spec` · `overall`）的评审 prompt 去掉 `**Lens labels:** …` 与 `**Criteria —` 那一行 两行；后者走既有的「空值丢行」机制，不为文档面新造分支。
- prompt 的其余每一格都留下，且它们的身份不变：固定帧（Fixed contract · Scope lock · review 子句）· `## Round context` 的全部格子（`ROLE` · `TARGET_TYPE` · `INPUT_*` · `OUTPUT_*` · `WORKSPACE_*`）· 十一条纪律片 · `## Handoff schema` · `## Return` · `PROMPT_VERSION`。它们是派发侧的运行机械，与判据无关。
- 代码面（`wave` · `branch`）不动：它们四行的问句正文仍印在 prompt 里，因为它们的 procedure 是外来的 code review，不是本 procedure。

#### 1.2 criteria 表失去文档面的三成
- 判据表退役的部分：三份文档面的 body（`spec` 与 `overall` 由 `docNarrativeAxes` / `docCharterAxes` 合成，`plan` 是单句）· 文档面那 11 行 `LENS_QUESTIONS` · 面向文档面的严重度校准片。
- 保留的部分与它们的读者：`RUBRIC` 的**枚举值**（carrier 里 `severity` 仍是必填字符串，形状不变）· 代码面的四行 `question`（它们的 prompt 正文）· `reviewKindOf`（只为代码面服务）。
- 判据表的 `textOf` 对文档面不再产生字节；一次文档面评审的 prompt 因此不含判据，只含类型。

#### 1.3 反转的那条不变式
- `templates.ts` 今天写着「criteria 的拼法只有一个家，就在这张表里，于是评审 prompt 不可能带上它所依据的判据的第二种拼法」。本相位把它反转为：**prompt 不携带判据的任何拼法**，只携带类型；拼法住在 procedure 该类型的分支里。
- 反转之后这句陈述**更强**而不是更弱：从前它约束「副本只能有一份且必须来自表」，现在它约束「prompt 一份都不带」。规格要求这句话以反转后的形态存在，不留旧形态。
- `LensQuestionRow` 的既有注释（文档面上这一行只带身份与 lens，问句归 procedure）与本设计同向，本相位只把它推到它的结论：**身份也交出去**。

#### 1.4 id 退役，lens 只留形状
- 文档面的 `id` 退役：它今天没有读者 —— 不在路由上（路由在 `kind`）、不在 carrier 里（finding 不带 id）、不在校验里；`LensQuestions.of()` 只被一个测试调用。一棵没有读者的旗标要删，不是要接线。
- `lens` 降为形状字段：carrier 里 `lens` 仍是必填字符串，但引擎不持闭词表 —— 今天它也不持（`type: "string"`，无枚举）。词表随分支文件走。
- 判据（本相位三次追到底的那一条）：**凡是「读者只有那份对账」的东西，退役它 —— 对账不是在守约束，它是在替代约束。** 一处两侧比对只有在两侧是**两个不同的事实**时才成立；两侧是同一个事实的两份副本时，那条比对保护的是副本本身。
- 用它判三处，得到三个结论：prompt 的编号列表没有任何比对，删；`SELF_REVIEW_OBLIGATIONS` 的 id 与 procedure 的 id 列表是同一个事实的两份副本，两侧一起退役；`SKILL_ANATOMY` 的标题登记表不受此判，因为它比对的是**结构**（一份 SKILL.md 允许出现哪些标题），不是一份散文的副本。
- 因此「该答几问」不再由 prompt 回答，而由 procedure 的分支回答；prompt 里那份编号列表是同一件事的第二个家，删掉它不减少任何评审者拿得到的信息 —— 子代理的 prompt 首词就是 `kairos:cdd-docs-review`，技能本来就在它的手里。

### 2. 评审程序按 doc-type 分支

#### 2.1 digraph
- `cdd-docs-review` 的 digraph 增加一个类型分支：`read-target` → 由 `TARGET_TYPE` 选支 → 读 `branches/` 下与该类型同名的文件 → 按该支的节点判 → `defect?` → `carry`。`wave` / `branch` 两个类型不进入本 procedure。
- 分支选择器不是新机制：`TARGET_TYPE` 已经是 round context 的格子，`DISPATCH.review` 已经把四种文档类型指向 `kairos:cdd-docs-review`。
- **文件名即类型**：路径 `branches/` 下与该类型同名的文件 里没有任何映射表 —— 引擎的类型名、分支文件名、round context 的格子是同一个字符串。

#### 2.2 四条分支各自是一条节点链
- 每支的节点顺序、每个节点映射到哪个面、以及每个节点的 `Exit`，写在它自己的分支文件里。四支的第一个节点互不相同，这正是「四种类型共用一个顺序」的反面。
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

#### 2.3 十一问解散
- SKILL.md 里那张扁平表解散：`plan` 的三问进 `branches/plan.md` · `spec` 的三问进 `phase-spec.md` 与 `single-spec.md` · `overall` 的五问进 `overall.md`。
- SKILL.md 保留的只有共享词汇与入口：两种模式 · 三个面 · 七形失败目录 · 十二个自检义务各自的一句话问句（用本 procedure 自己的话；id 与引擎注册表一并退役，见 1.4） · invariants · digraph。
- 一支文件不复述共享词汇；它只写自己的节点、顺序、`Exit` 与该类型的枚举义务形状。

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

- `引擎 · 判据离场` — 四种文档面的评审 prompt 不再含 `**Criteria —` 那一行 与 `**Lens labels:**` 两行，而 round context 的格子、纪律片、handoff schema、Return 与版本号逐格不变；`wave` / `branch` 的 prompt 字节不变。
- `引擎 · 表缩小` — 判据表不再有文档面的 body 与那 11 行；`reviewKindOf` 的读者只剩代码面；`textOf` 对文档面不再产生字节。
- `引擎 · 不变式反转` — `templates.ts` 那句陈述以「prompt 不携带判据的任何拼法，只携带类型」的形态存在，旧形态不留。
- `引擎 · id 退役` — 没有任何文档面的 `id` 到达 prompt；carrier 里 `lens` 仍是必填字符串且引擎不持闭词表；`LensQuestions.of()` 若只被测试调用，它与文档面的行同批退役。
- `技能 · 入口` — SKILL.md 的扁平十一问表消失，剩下的只有两种模式、三个面、七形目录、十二个义务的 id 与一句话问句、invariants 与 digraph。
- `技能 · 四支` — `branches/{plan,phase-spec,single-spec,overall}.md` 四份文件存在，各是一条第节点链，节点顺序彼此不同。
- `技能 · 文件名即类型` — digraph 的边是「读 `branches/` 下与该类型同名的文件」，没有任何映射表；`wave` 与 `branch` 不进本 procedure。
- `技能 · 退出条件` — 每支最后一个节点的 `Exit` 是结论形态，且凡涉及集合比较的都要求两侧成员数。
- `技能 · 承诺反转` — `Named, never listed` 与 I6 以「点名类型 · 按类型分支 · 加面要改它所属的分支」的形态存在，且两者不重复陈述同一件事。
- `技能 · description` — front-matter description 不再给问句的数量，也不声称四种类型共享一套判据。
- `计划 · Consumes 纪律` — 规格锚点按集合重述为可算差集的形态；纪律落在 plan 支的节点里，没有新增文档字段，也没有新增门。
- `引擎 · 义务注册表退役` — `SELF_REVIEW_OBLIGATIONS` 从契约面移除，`docs/index.ts` 的再导出同批去掉（minor），三条以它为对象的测试与 `skill-anatomy` 里钉 id 序列的那条断言一并退役；procedure 的十二问用它自己的话成为唯一 的家，且它不再点名任何引擎内部符号。
- `边界 · 零机械化` — 全相位不新增任何机械门、不新增文档字段；语义面的判据全部落在散文里，且退役只发生在「两侧是同一事实的两份副本」处，标题登记表这类结构面不动。

## Rejected approaches

**① 语义面的机械化。** 把「标识符存在吗」「计数与树上实数等吗」「调用者集是什么」「成员集 diff」交给脚本，作为评审的判据。否决：这些不是派生，是**关于散文内容真假的判断**，只是伪装成派生。一条被正则规训过的句子会写出让人放心的假话 —— 门放行的正是没人核过的那一句。文档唯一能机械化的是结构与框架（标题 · front-matter · 锚点 · 账本行 · 行坐标 · skeleton 的存在性），这条边界同时写进了仓库的纪律文档。

**② 新增 `Covers:` 字段。** 给每个任务一行「覆盖了规格的哪几节」，让「无主」变成集合差。否决：文档契约里 `#### Files` 与 `#### Consumes` 都是 `presence: required`，新增必填字段会让既有计划整批变红；而它要解决的完整性不是存在性能判的 —— 一行 `Covers:` 存在而不全，正是「只因为什么都没做才通过」的门。改为 `Consumes` 的纪律与评审读出来的差集。

**③ 保留那十二条自检义务的引擎注册表。** 曾以两条理由被两次否决，两次都错。第一次的理由「它们被另外两份 flow 引用」是假的 —— 那两份 flow 的自检节点都已委托给本 procedure，没有任何 skill 列这些义务。第二次的理由「它是对账的另一侧，搬走会让等值退化成同义反复」只保住了 id，而 body 仍然零读者，并且 procedure 那句「body 住在引擎的注册表里」把消费者指向了引擎内部符号 —— 消费者面违规。追到底之后判据只有一条：**凡是「读者只有那份对账」的东西就退役**，对账只有在两侧是两个不同的事实时才成立。注册表与 procedure 的 id 列表是同一个事实的两份副本，因此整个注册表退役：body 与 title 本就没有读者，id 的读者只有那份与它自己对账的测试。代价是一个已发布的导出消失，按 D74 记为 minor。而 `SKILL_ANATOMY` 的标题登记表不受此判，它比对的是结构而非散文副本。

**④ 每条 blocker 附一条可执行反驳器。** 由提出它的 issue 自己撤回，理由是三次反例：改前后都绿的普查 · 反读不可能红 · 参数下永不成立的读数。本相位采纳这次撤回：闭合由下一轮重读那两句判，不由重跑一条命令判。

**⑤ 一张扁平的面表。** 在 procedure 里列「类型 × 面 × 顺序」。否决：它正好抹平四种类型的顺序差异，而这差异是本相位的全部要点；分支是它的反面 —— 每支一个结构块。

**⑥ 让 prompt 回答「该答几问」。** 保留编号列表。否决：分支已经回答了这件事，prompt 那份是同一件事更扁的第二份副本；而它今天也没有任何校验在执行。

## Constraints

- **语义面零机械化**：本相位不新增任何机械门。可以新增的只有结构事实（标题登记、随包文件、纯净扫的覆盖），且它们不判断任何一句话的真假。
- **一处事实一处家**：`criteria` 的拼法、每个面的问句、每支的退出条件，各自只有一个家。分支文件不得复述 SKILL.md 的共享词汇。
- **既有消费者形态不破**：`--type` 的四个文档词、round context 的格子名、handoff schema 的字段名与必填性、严重度枚举都不变。
- **代码面不动**：`wave` / `branch` 的 prompt 字节与它们的 procedure 都不在本相位范围内。
- **判据的迁移不改变任何一轮的通过条件**：轮次的通过仍由引擎从 findings carrier 推导；本相位搬的是判据的家，不是判定权。
- 分支文件随 `files: ["skills/"]` 发布，并进入消费者面纯净扫的覆盖；`skill-anatomy` 只扫 SKILL.md，兄弟文件不需要登记标题。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-04 | 初稿：grilling 九条裁定落文档 —— 判据离场 · 按类型分支 · 分辨率 · 枚举与退出条件 · 四条 Rejected | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-04） |
