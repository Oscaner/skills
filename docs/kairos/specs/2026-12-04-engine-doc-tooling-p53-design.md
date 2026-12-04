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

#### 1.1 `**Lens labels:**` 整行离场，`**Criteria — <type>:**` 瘦成共享校准片
- `**Lens labels:** …` 整行离场：文档面的 findings 标签词表此后只住在该类型的分支文件里（见 2.3 ②）。
- `**Criteria — <type>:**` **不整行删除，而是瘦成只带那片共享的严重度校准**。那一片是 `docs/judging/criteria.ts#SEVERITY_RUBRIC`（`RUBRIC_PREAMBLE` 加 `CriteriaTiers.render()` 加 `CALIBRATION_TAIL`，经同模块的 `reviewGuideOf` 按 kind 代入 `REVIEW_BODY_TEXT` 的两个槽位）—— 它对代码面同样生效，而代码面在本相位不动，所以它留在引擎、并留在四个文档面的 prompt 里：一行一个事实，一个家。离场的是这一行上的类型专属部分 —— 该类型的判据散文与它那串编号列表。
- 落点是既有的一条按类型分离的行，不是新机制也不是新分支：`templates.ts#REVIEW_SHELLS` 本来就是 `Readonly<Record<TargetType, readonly string[]>>`，四个文档面的记录项此后不再由 `templates.ts#reviewShell` 拼出 `**Lens labels:**` 行与编号列表，`**Criteria — <type>:**` 行改由 `reviewGuideOf(kind)` 填出那片校准，代码面的两个记录项照旧。
- 「值变空、于是那一行自动消失」这条路不存在，别按它写：`run/dispatch/frame-assembly.ts#laidOut` 只折叠 `parts.layout`（round context 的格子），`run/dispatch/frame-assembly.ts#promptOf` 对 `parts.fixed` 是零过滤的直接 `join`；把 body 变空更早一步就在 `docs/judging/criteria.ts#ReviewCriteria.textOf` 抛错（`the ${kind} criteria body is blank`）。因此本相位改的是 shell 行的组成，round context 的格子一格不动，`laidOut` 与 `promptOf` 都不参与。
- 固定帧里那句 review 子句**按类型分支，且只有这一条路**：它今天住在 `templates.ts#REVIEW_FRAME` 里，而六个 band 共用这一个帧 —— 就地改写它必然改掉代码面的字节，那与「代码面不动」直接冲突。因此这一句从共享帧移到**按类型的片段**（`templates.ts#REVIEW_SHELLS` 的记录项旁的一个片段，不进共享帧）：文档面换成不指「below」的措辞（它此后没有 below，判据散文在自己的分支文件里），代码面保留今天的句子，字节因此不动。
- `PROMPT_VERSION` 抬一次，不进「身份不变」那一格：`templates.ts` 自己的规则是这个值随 band 契约的组成变化而抬，四个文档 shell 的行组成各变（`**Lens labels:**` 整行离场 · `**Criteria — <type>:**` 行只余校准片）正是这四个 band 的组成变化，所以从 27 抬到 28，六个 band 的版本 token 同批换。`wave` / `branch` 的 shell 行内容不变，它们的 prompt 在字节上只差版本 token 这一格。
- prompt 的其余每一格都留下，且它们的身份不变：固定帧（Fixed contract · Scope lock）· `## Round context` 的全部格子（`ROLE` · `TARGET_TYPE` · `INPUT_*` · `OUTPUT_*` · `WORKSPACE_*`）· 十一条纪律片 · `## Handoff schema` · `## Return`。它们是派发侧的运行机械，与判据无关。
- 代码面（`wave` · `branch`）不动：它们四行的问句正文仍印在 prompt 里，因为它们的 procedure 是外来的 code review，不是本 procedure。

#### 1.2 criteria 表失去文档面的三成
- 判据表退役的部分：三份文档面的 body（`spec` 与 `overall` 由 `docNarrativeAxes` / `docCharterAxes` 合成，`plan` 是单句）· 文档面那 11 行 `LENS_QUESTIONS`。共享的严重度校准片**不退役**：它不属任何单一类型的拼法（六个类型同一份，`reviewGuideOf` 只替它换两个槽位值），且它的读者在代码面 —— 因此它留在引擎，也留在四个文档面的 prompt 行里（见 1.1）；随它留下的还有 `REVIEW_BODY_TEXT` 的槽位值，它填的是槽位而不是判据散文。
- 键集与失败面，按四格写全：
  - **空的**不是合法态：没有空串这条路。空串会让 `ReviewCriteria.textOf` 走到自己的空白守卫上抛错，缺键会让它在 `undefined` 上调用 `.trim()` 抛 TypeError —— 两者都是把「文档面故意没有 body」写成了一次运行期事故。
  - **未变的**是两个代码面 kind：`wave` 与 `branch` 的 body 字节不动，`textOf` 对它们照旧产出 body 加编号列表。
  - **一对多**是 `spec` 这一个 kind 服务 `phase-spec` 与 `single-spec` 两个目标：两个目标此后都不读引擎的 body，而 `reviewKindOf` 的这个映射原样保留（`board.ts` 的两个读者靠它）。
  - **记录缺字段**是文档面在判据表里故意缺席，且访问器说出为什么：`CRITERIA_BODIES` 的类型收窄成只声明两个代码面 kind 的 `Partial<Record<ReviewKind, string>>`（不是删键 —— 删键是 TS2741，不是设计），`bodyOf(kind)` 对文档面 kind 抛一条**具名拒绝**（「该类型的判据住在 procedure 的哪一支」），`textOf` 与 `Documents#criteriaOf` 收窄到同一键集。文档面那片校准由 `reviewGuideOf(kind)` 直接产出，不经过 `textOf`。
- lens 表跟着改，但它与判据表是两张表，按三格写全：**`REVIEW_KINDS` 这个数组退役** —— `Partial<Record<ReviewKind, string>>` 的域是同文件独立声明的类型 `ReviewKind`，`bodyOf` 的具名拒绝点的是它手上那一个 kind，于是这个数组在树上零读者；留着它只会让下一位以为某处按它遍历（同 1.4 的那条判据：一棵没有读者的旗标要删，不是要接线）；**空的 lens 集对文档 kind 是合法态** —— `LENS_QUESTIONS.forKind` 对 `spec` / `plan` / `overall` 返回空列表，这是本相位要的状态，不是缺格；**`blockOf` 的入参收窄到两个代码面 kind** —— 不留给文档 kind 打印空串这条路，`ReviewCriteria.textOf` 已同样收窄，两者同键集。
- 保留的部分与它们的读者：`RUBRIC` 的**枚举值**（carrier 里 `severity` 仍是必填字符串，形状不变）· 代码面的四行 `question`（它们的 prompt 正文）· `reviewKindOf` 原样保留。它不是只为代码面服务的：`surface/render/board.ts#NodeBoard.#programRows` 用它挑 program 板面的 charter 行，`#labelOf` 用它把一行映射成板面 DOC-KIND 词。本相位让文档面的 body 失去读者，既不收窄这个映射，也不改 `board.ts`。
- 判据表的 `textOf` 对文档面不再产生字节 —— 它拒绝，而不是产出空字节；一次文档面评审的 prompt 因此不含类型专属的判据，只含类型与那一片共享校准。

#### 1.3 反转的那条不变式
- `templates.ts` 今天写着「criteria 的拼法只有一个家，就在这张表里，于是评审 prompt 不可能带上它所依据的判据的第二种拼法」。本相位把它反转为：**prompt 不携带任何类型专属的判据拼法**，只携带类型与那一片跨类型共享的严重度校准；类型专属的拼法住在 procedure 该类型的分支里。「拼法」在这里指整份类型专属判据面，不只是那张扁平表：该类型的判据散文与它的 lens 词表都住在它那一支里（见 2.3），因此 2.3 的内容规则必须与这条不变式同宽 —— 只写节点、顺序与 `Exit` 的分支文件会让判据消失。
- 反转之后这句陈述**更强**而不是更弱：从前它约束「副本只能有一份且必须来自表」，现在它约束「prompt 一份类型专属的拼法都不带」；共享校准片之所以仍在那行上，是因为它只有一份，且不属任何单一类型。规格要求这句话以反转后的形态存在，不留旧形态。
- `LensQuestionRow` 的既有注释（文档面上这一行只带身份与 lens，问句归 procedure）与本设计同向，本相位只把它推到它的结论：**身份也交出去**。

#### 1.4 id 退役，lens 只留形状
- 文档面的 `id` 退役：它今天没有读者 —— 不在路由上（路由在 `kind`）、不在 carrier 里（finding 不带 id）、不在校验里；`LensQuestions.of()` 的唯一调用处是一条代码面断言，与文档面的行无关。一棵没有读者的旗标要删，不是要接线。
- `lens` 降为形状字段：carrier 里 `lens` 仍是必填字符串，但引擎不持闭词表 —— 今天它也不持（`type: "string"`，无枚举）。词表随分支文件走。
- 判据（本相位四次追到底之后定稿的那一条）：**一个 id 配存在的条件是有引用者，且引用能解析到一处定义**；一处两侧比对只有在两侧是**两个不同的事实**时才成立，两侧是同一事实的两份副本时，那条比对保护的是副本本身。
- 用它判两处：文档面的 id（`plan-completeness` 那一族）的引用只出现在已交付的文档里，没有活的引用面，定义家就是随判据表迁走的那张表 —— 因此它跟着表一起退役，而引用它的历史文档不编辑；十二个自检义务的 id 被随包技能点名，因此定义必须有一处活的落点，即 procedure 自己那份清单。
- 三处推论：prompt 的编号列表没有任何比对也没有引用者，删；`SELF_REVIEW_OBLIGATIONS` 与 procedure 的 id 列表是同一事实的两份副本，引擎那份退役而 procedure 那份留作定义家；`SKILL_ANATOMY` 的标题登记表不受此判，它比对的是**结构**（一份 SKILL.md 允许出现哪些标题）。
- 引用面本身继续被机械判，而**两侧都在技能侧**：一侧是 procedure 的 12 行「id 与它问什么」（定义），另一侧是三份随包技能（`cdd-design` · `cdd-plan` · `cdd-spec-writer`）按 id 点名而不复述问句（引用）—— `cdd-design` 在 `run-grilling-session` 里点名 `alternatives-before-design`，只写两份技能会漏掉它；引擎不参与这条对账。两侧是两个不同的事实 —— 一条纪律**问什么**，与某一步**绑不绑**它 —— 因此这条比对不属于「同一事实的两份副本」，保留；但方向是**单向**的：凡被点名的 id 必须在定义块里解析得到（`cited ⊆ defined`），不要求等式 —— 引用侧只点名登记 id 的一部分，两向等式恒假。它从技能文本解析 id，不需要引擎再持一份 typed 副本。定义之所以回到技能侧，是因为一条纪律的问句是指令散文而不是派发机械：契约面的合法内容是结构（标题 · 骨架 · 锚点），「这条纪律问什么」属于指令住的地方。
- 因此「该答几问」不再由 prompt 回答，而由 procedure 的分支回答；prompt 里那份编号列表是同一件事的第二个家，删掉它不减少任何评审者拿得到的信息 —— 子代理的 prompt 首词就是 `kairos:cdd-docs-review`，技能本来就在它的手里。

### 2. 评审程序按 doc-type 分支

#### 2.1 digraph
- `cdd-docs-review` 的 digraph 增加一个类型分支，但**不加节点**：`read-target` 的 `Do` 与 `Read` 各扩一句「以及 procedure 为该类型的那一支」，那支由 `TARGET_TYPE` 定、文件名即类型；读到的支决定 `judge` 按哪些节点判，再到 `defect?` → `carry`。`wave` / `branch` 两个类型不进入本 procedure。一个步骤能挂在既有节点上时，不为它画一个节点 —— 选支与读分支文件都不是独立的判断，它们就是 `read-target` 要做的事。
- 分支选择器不是新机制：`TARGET_TYPE` 已经是 round context 的格子，`DISPATCH.review` 已经把四种文档类型指向 `kairos:cdd-docs-review`。
- **文件名即类型**：路径 `branches/` 下与该类型同名的文件里没有任何映射表 —— 引擎的类型名、分支文件名、round context 的格子是同一个字符串。

- 四份分支文件已在本分支里落地：`branches/{plan,phase-spec,single-spec,overall}.md`。本文点名它们是「交付到哪里」，而这两件事此时合一 —— 文件在树上，本文断言的是已有的事实，不是一件将来会成立的事。文档契约的 `file-existence` 判的是登记格与决策地址，不判散文里的路径 —— 它的候选集只有 Phase inventory 的三格（design spec · implementation plan · record）与 Decision index 的 `#` 格，正文里出现的 code span 路径根本不在其中，所以这条判据对这四条路径改动前后都是零 finding，没有一处红可以声明成预期。

#### 2.2 四条分支各自是一条节点链
- 每支的节点顺序、每个节点映射到哪个面、以及每个节点的 `Exit`，写在它自己的分支文件里。`single-spec` 的节点链是 `phase-spec` 的节点链的真子集，恰好少一个节点（`resolution check`）：前四个节点逐名相同，每个节点的 `Do` / `Read` / `Exit` 直接从 `phase-spec.md` 继承，`single-spec.md` 只写这一项差量。区分落在各自的节点集、尾节点与 `Exit` 上 —— 「四种类型共用一个顺序」的反面是每支自己那条链，不需要一句更强的全称。
- SKILL.md 这一侧留下的仍是共享骨架：`read-target` · `judge` · `defect?` · `carry` 四节节点定义与画着它们的 digraph 都留原位，digraph 的**节点数与边数都不变**：类型分支落在 `read-target` 的 `Do` / `Read` 里，不为它新画节点。各支自己的节点只活在分支文件里，**不画进 SKILL.md 的 digraph** —— 所以 anatomy 的「每个 rect 节点必有一个同名节点定义节」那条断言的对象不变（仍是这四个 rect，第五节也不新增），而分支文件承担的是该类型的步骤顺序与 `Exit`，不是 digraph 节点。
- `plan` 支的节点顺序是映射优先：先算读数集与任务归属并集的差集，再看写面，再看与规格的字面对齐，最后看时态标记。
- `phase-spec` 支的节点顺序是「先看引擎已渲染的面，再看载体」；`single-spec` 支是它的真子集（没有 `resolution check` 那一格，因为它的下游直接是实现面）；`overall` 支的五个节点各对应一个判据面。
- 公共词汇零新增：那三个面（world · self-consistency · contract-conformance）是规格支使用的词汇；`plan` 与 `overall` 各带来自己的面。新增的节点各对应一个被实测过的缺陷类。
- 四支的节点名如下；每支的 `Exit` 形态见 4.2，分支文件按此逐节点写。节点名是计划要落的字节，不是示意：

| 支 | 节点，按读取顺序 |
| --- | --- |
| `plan` | ① mapping sweep ② write-surface sweep ③ spec-literal sweep ④ marker sweep |
| `phase-spec` | ① advance face ② carrier sweep ③ reading evaluation ④ whole-doc self-read ⑤ resolution check |
| `single-spec` | ① advance face ② carrier sweep ③ reading evaluation ④ whole-doc self-read |
| `overall` | ① scope ② inventory ③ dependency ④ acceptance ⑤ boundary |

- 面映射与各支节点的分工：`advance face` 是今天的 contract-conformance 面，`carrier sweep` 是 world 面，`whole-doc self-read` 是 self-consistency 面；`resolution check` 只在 `phase-spec` 支出现，因为只有它的下游有一份计划可以承接更低的粒度。
- **本设计的一处失败形态**：判据离开 prompt 之后，唯一的家是分支文件，一份坏的分支文件会让一整轮没有判据。缓解不是加一道门（门判不了「判据对不对」），而是让分支文件成为本 procedure 自己的产品 —— 它随包发布、进入消费者面纯净扫，且它的文件名与 `read-target` 要读的那份分支是同一个词。

#### 2.3 十一问解散，判据搬到分支
- SKILL.md 里那张扁平表解散：`plan` 的三问进 `branches/plan.md` · `spec` 的三问进 `branches/phase-spec.md` · `overall` 的五问进 `branches/overall.md`。`single-spec.md` 不另存一份规格类散文：它指向 `phase-spec.md` 并只写自己的差量（差量是一项：没有 `resolution check` 那一格），理由见 Constraints 的「一处事实一处家」。
- 一支文件的内容规则是四样，不是一样：① 该类型的**判断散文** —— 从 `docs/judging/criteria.ts#docNarrativeAxes` · `#docCharterAxes` · `#CRITERIA_BODIES` 的 `plan` 项退役的 body 逐句搬来，搬而不重写；搬的是该类型独有的那一半，共享的严重度校准片不搬（它留在引擎、留在 prompt 里，见 1.1），所以分支文件里没有它的第二份。而散文到了新家就要守目的地自己的规矩：分支文件随包发布、进入消费者面纯净扫，那条扫把 `packages/kairos/skills/` 下任何 `.md` 里的 `词#词` 形状钉成零 —— 搬到分支文件里的这类指针一律重锚成「路径加 section 名」的文字形式。这是目的地的一条规矩，不是对散文的改写；② 它用的 **lens 词表** —— 该支 findings 携带的全部标签，也是 `**Lens labels:**` 行离场后这份信息的唯一去处；③ 节点、顺序与每个节点的 `Exit`；④ 该类型的枚举义务形状。
- ① 为什么必须写死：退役的 body 里除十一问以外还有实质判据 —— URC 的单轮与 lens 标记、双证据（评审者跑仓库的 typecheck 与 test 并自报两侧）、`Claimed→pin`（每条行为断言按模块路径加符号名同地钉住；计数不持机械面；现在时的树描述在 spec 与 plan 里都被拒收；机制散文至多一个锚点）、程序一致性（相位须落在父章程 Phase inventory 登记的范围内）、闭合波次纪律。这些句子在 SKILL.md 里零命中，本规格别处也不替代它们。若分支文件只写节点、顺序与 `Exit`，它们搬走即消失，而每一格验收仍会全绿 —— 这是本相位最重的失败形态。（共享校准片不在本清单里：它不搬，见 1.1。）
- SKILL.md 保留的只有真正跨类型的共享词汇与入口：两种模式 · 三个面 · 七形失败目录 · 十二个自检义务的 id 与各自的一句话问句（id 留作别处文档引用这些纪律时的句柄，定义就在这里；引擎那份副本退役，见 1.4） · invariants · digraph。某一类型的判据散文一概不在 SKILL.md 里。
- 一支文件不复述共享词汇，也不复述共享的严重度校准片。
- **procedure 自己的指称同批改写**：`SKILL.md` 把判据指向派发 prompt 的 `**Criteria — <type>:**` body 或 `**Lens labels:**` 行的每一处，都在同一轮里改指该类型的分支文件 —— 开场那句「never re-judges what the engine already decides」的宾语 · `Dispatch round` 段的 lens 来源（严重度来源仍指 prompt 的那片共享校准）· `read-target` 的 `Do` 与 `Read` · `judge` 的 `Read` · `carry` 的 `Do` · I6 的标签词表。同一个理由还管 `SKILL.md` 正文里那个问句数：`Dispatch round` 段、问题块段首、`judge` 的 `Do` 里「answer the numbered questions above」与 I1 的「stated once, here」四处同批消失或改成按分支的说法 —— 事实变成集合之后，那个数就是第二份会漂移的副本（见 2.5）。改完之后权威从 prompt body 移到分支；`read-target` 的 `Read` 尤其不能留，它让子代理去读一个此后不存在的 body，而本 procedure 自己的 `Fail` 面把「点名的面没有可读输入」判成 BLOCKED —— 带着悬空指称发布，等于每一轮在起点就没有判据。

#### 2.4 `Named, never listed` 的承诺反转
- 那句今天的原文是「一轮读哪些面由轮次上下文点名；本 procedure 不带面表，于是引擎加一个面不需要改这里」。它同时是守门人（procedure 不长成一张面表）和缺陷（四种类型被迫共用一个顺序）。
- 改写之后的承诺是相反的一半：**轮次上下文点名的是类型；本 procedure 按类型分支，分支列出该类型走哪些面、什么顺序。加一个面要改它所属的那条分支，加一个类型要加一条分支。**
- 这次反转是有意的：「加一个面不用改 procedure」正是「没人问的面」的来源；一个面被加进来而没有任何 procedure 问它，是缺陷而不是特性。I6 随之收窄为只留「no second vocabulary」那半句，不再与正文重复陈述面表这件事。

#### 2.5 description 不再数
- front-matter description 里「the eleven questions」这个数在分支之后不再存在，改为按分支说。
- 同一个理由贯穿：一个数在事实变成集合之后就是第二份会漂移的副本。
- 同一条判据也管正文：`Dispatch round` 段、问题块段首、`judge` 的 `Do` 与 I1 里那个同一个数随 2.3 的改指清单一并消失；验收以整份文件上该词的零命中判，front-matter 与正文同批。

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

- `引擎 · 判据离场` — 四个文档面的 shell 行不再含 `**Lens labels:**`，`**Criteria — <type>:**` 行只余共享的严重度校准片（`SEVERITY_RUBRIC` 经 `reviewGuideOf` 的槽位代入），不带该类型的判据散文与编号列表；「review the criteria below」那句从共享帧移到按类型的片段，文档面换掉指「below」的措辞、代码面保留今天的字节；改的是 `templates.ts#REVIEW_SHELLS` 的四个文档记录项加一个按类型片段，不为文档面新造判据出口，round context 的格子与 `laidOut` 都不参与；round context 的格子、纪律片、handoff schema 与 Return 逐格不变；`PROMPT_VERSION` 同批抬一次（六个 band 的版本 token 一起换），`wave` / `branch` 的 shell 行内容不变、其 prompt 的 delta 只有版本 token 那一格。
- `引擎 · 表缩小` — 判据表只声明两个代码面 kind（`CRITERIA_BODIES` 的类型是 `Partial<Record<ReviewKind, string>>`，既不删键也不留空串），不再有文档面的 body 与文档面那些 `LENS_QUESTIONS` 行；`bodyOf` 与 `textOf` 对文档面 kind 以一条具名消息拒绝（说明该类型的判据住在 procedure 的哪一支），不退化成空串或 `undefined`；`textOf` 与 `Documents#criteriaOf` 收窄到同一键集，字段缺失是文档面的故意缺席；`wave` / `branch` 的 body 字节不变，`reviewKindOf` 仍是唯一的 `TargetType → ReviewKind` 映射、`board.ts#NodeBoard.#programRows` 与 `#labelOf` 两个读者不动；文档面的校准片由 `reviewGuideOf(kind)` 直接产出，不经过 `textOf`。
- `引擎 · 不变式反转` — `templates.ts` 那句陈述以「prompt 不携带任何类型专属的判据拼法，只携带类型与那一片共享校准」的形态存在，旧形态不留。
- `引擎 · id 退役` — 没有任何文档面的 `id` 到达 prompt；carrier 里 `lens` 仍是必填字符串且引擎不持闭词表；`LensQuestions.of()` 与它那一臂保留（它唯一的调用处是代码面的一臂），退役的只是文档面那 11 行。
- `技能 · 入口` — SKILL.md 的扁平十一问表消失，剩下的只有两种模式、三个面、七形目录、十二个义务的 id 与一句话问句、`read-target` / `judge` / `defect?` / `carry` 四节节点定义、invariants 与 digraph；`eleven` 在 `packages/kairos/skills/cdd-docs-review/SKILL.md` 上零命中（front-matter 与正文同批）；SKILL.md 里不再有把判据指向 prompt body 或 `**Lens labels:**` 行的指称（`Criteria — <type>` 同上零命中），且每一处指称都解析到该类型的分支文件 —— procedure 不带着悬空指称发布。
- `技能 · 四支` — `branches/{plan,phase-spec,single-spec,overall}.md` 四份文件存在，各是一条自己的节点链（`single-spec` 是 `phase-spec` 去掉最后一个节点 `resolution check`，前四个节点逐名相同）；两两之间的差别落在节点集、尾节点或 `Exit` 上，四种顺序不要求两两不同；每支声明它自己的 lens 词表，该词表就是该支 findings 携带的全部标签；每支逐条承接被退役 body 里属于它的判据散文 —— URC 的单轮与 lens 标记 · 双证据 · `Claimed→pin` · 现在时拒收 · 程序一致性 · 闭合波次纪律，缺一条即可见；规格类的散文只在 `branches/phase-spec.md`，`branches/single-spec.md` 指向它并只写自己的差量（差量一项：没有 `resolution check` 那一格）；没有任何一支复述共享的严重度校准片；四份文件在消费者面纯净扫上零命中（`词#词` 形状为零）。
- `技能 · 文件名即类型` — `read-target` 的 `Do` / `Read` 声明「读 `branches/` 下与该类型同名的文件」，没有映射表；也没有为选支或读分支新增节点（digraph 的节点数与边数不变）；`wave` 与 `branch` 不进本 procedure。
- `技能 · 退出条件` — 每支最后一个节点的 `Exit` 是结论形态，且凡涉及集合比较的都要求两侧成员数。
- `技能 · 承诺反转` — `Named, never listed` 与 I6 以「点名类型 · 按类型分支 · 加面要改它所属的分支」的形态存在，且两者不重复陈述同一件事。
- `技能 · description` — front-matter description 不再给问句的数量，也不声称四种类型共享一套判据。
- `计划 · Consumes 纪律` — 规格锚点按集合重述为可算差集的形态；纪律落在 plan 支的节点里，没有新增文档字段，也没有新增门。
- `引擎 · 义务注册表退役` — `SELF_REVIEW_OBLIGATIONS` 从契约面移除，`docs/index.ts` 的再导出同批去掉（minor，D74），以它为对象的两条测试（标题 roam · 不许复述问句）与 `skill-anatomy` 里钉 id 序列的那条断言一并退役；而「id 对账」那条**改锚成单向** —— 凡被 `cdd-design` · `cdd-plan` 或 `cdd-spec-writer` 点名的 id 必须能在 procedure 自己的定义块里解析（`cited ⊆ defined`），不要求等式：引用侧只点名登记 id 的一部分，两向等式恒假；procedure 的十二问（含它们的 id）用它自己的话成为唯一的定义家 —— id 被随包技能点名，因此定义必须落在活文档上；procedure 不再点名任何引擎内部符号；这次退役是父章程 P53 登记行的第四个增量（引擎内部桶的**两个**导出退役 —— 注册表与 `CLOSED_WAVE_DISCIPLINE`，后者唯一的读者就是被退役的两份文档面 body —— 与钉住它的那几条测试退役 · 该包已发布入口 `cdd` 与它发布的 `bin` 映射不变 · 一次 minor · 一条判据），而 minor 的依据是 D74 的方法学契约变化，不是发布面破坏 —— 该包的 `exports` 只有 `.` → `./dist/bin.js` 与 `./package.json`、`files` 只有 `dist/`，没有库入口，消费者没有任何已发布路径能到达 `docs/index.ts` 这个内部桶，因此这次退役不是一次消费者可见的导出消失；章程已回填该增量（登记行在它的 `## Change history` 里，规格不复写它的当前版本），规格不越过登记范围。
- `边界 · 配对升级` — 规格写明判据的家离开引擎包所带来的版本耦合与它的两条处置（发布说明同批升级 · 每份分支文件自述它服务的类型），且引擎侧不留任何判据退路。
- `边界 · 零机械化` — 全相位不新增任何机械门、不新增文档字段；语义面的判据全部落在散文里，且退役只发生在「两侧是同一事实的两份副本」处，标题登记表这类结构面不动。

## Rejected approaches

**① 语义面的机械化。** 把「标识符存在吗」「计数与树上实数等吗」「调用者集是什么」「成员集 diff」交给脚本，作为评审的判据。否决：这些不是派生，是**关于散文内容真假的判断**，只是伪装成派生。一条被正则规训过的句子会写出让人放心的假话 —— 门放行的正是没人核过的那一句。文档唯一能机械化的是结构与框架（标题 · front-matter · 锚点 · 账本行 · 行坐标 · skeleton 的存在性），这条边界同时写进了仓库的纪律文档。

**② 新增 `Covers:` 字段。** 给每个任务一行「覆盖了规格的哪几节」，让「无主」变成集合差。否决：文档契约里 `#### Files` 与 `#### Consumes` 都是 `presence: required`，新增必填字段会让既有计划整批变红；而它要解决的完整性不是存在性能判的 —— 一行 `Covers:` 存在而不全，正是「只因为什么都没做才通过」的门。改为 `Consumes` 的纪律与评审读出来的差集。

**③ 保留那十二条自检义务的引擎注册表。** 曾以两条理由被两次否决，两次都错。第一次的理由「它们被另外两份 flow 引用」是假的 —— 那两份 flow 的自检节点都已委托给本 procedure，没有任何 skill 列这些义务。第二次的理由「它是对账的另一侧，搬走会让等值退化成同义反复」只保住了 id，而 body 仍然零读者，并且 procedure 那句「body 住在引擎的注册表里」把消费者指向了引擎内部符号 —— 消费者面违规。追到底之后判据只有一条：**凡是「读者只有那份对账」的东西就退役**，对账只有在两侧是两个不同的事实时才成立。注册表与 procedure 的 id 列表是同一个事实的两份副本，因此整个注册表退役：body 与 title 本就没有读者，id 的读者只有那份与它自己对账的测试。代价是已发布包的一次内部结构删除（该包没有库入口，消费者到不了 `docs/index.ts`），方法学契约因此改变，按 D74 记为 minor。而 `SKILL_ANATOMY` 的标题登记表不受此判，它比对的是结构而非散文副本。

**④ 每条 blocker 附一条可执行反驳器。** 由提出它的 issue 自己撤回，理由是三次反例：改前后都绿的普查 · 反读不可能红 · 参数下永不成立的读数。本相位采纳这次撤回：闭合由下一轮重读那两句判，不由重跑一条命令判。

**⑤ 一张扁平的面表。** 在 procedure 里列「类型 × 面 × 顺序」。否决：它正好抹平四种类型的顺序差异，而这差异是本相位的全部要点；分支是它的反面 —— 每支一个结构块。

**⑥ 让 prompt 回答「该答几问」。** 保留编号列表。否决：分支已经回答了这件事，prompt 那份是同一件事更扁的第二份副本；而它今天也没有任何校验在执行。

**⑦ 在引擎里留一份判据的退路。** 若分支文件缺失或过旧，引擎退回自带的 criteria。否决：那是第二份家，而且它把「失配」从可见变成不可见 —— 退路生效的那一刻，没人知道主流已经断了。宁可让旧分支照旧生效、让失配显形，也不留一条静默的备用通路。

## Constraints

- **语义面零机械化**：本相位不新增任何机械门。可以新增的只有结构事实（标题登记、随包文件、纯净扫的覆盖），且它们不判断任何一句话的真假；把 rubric 单家守卫的扫描根扩到 `branches/` 属于「纯净扫的覆盖」，不是新门。
- **一处事实一处家**：`criteria` 的拼法、每个面的问句、每支的退出条件，各自只有一个家。分支文件不得复述 SKILL.md 的共享词汇，也不得复述共享的严重度校准片（它一个家，在引擎的 `SEVERITY_RUBRIC`，随 prompt 送出）。**本相位唯一一处显式接受的多家**：`spec` 这一 kind 服务 `phase-spec` 与 `single-spec` 两个目标，而分支文件必须自足 —— 两个目标的差量恰好就是这个指向本身，所以规格类散文只住在 `branches/phase-spec.md`，`single-spec.md` 指向它并只写自己的差量。漂移由机械面看住而不是靠自觉：rubric 单家守卫的扫描根从 `SKILL.md` 扩到 `branches/`，它读的是随包文件集合，不判散文。
- **既有消费者形态不破**：`--type` 的四个文档词、round context 的格子名、handoff schema 的字段名与必填性、严重度枚举都不变。
- **代码面不动**：`wave` / `branch` 的 prompt 字节与它们的 procedure 都不在本相位范围内。
- **判据的家离开引擎的包，因此引入一处版本耦合，且它是本相位的真实代价**：`kairos` 对 `cdd-engine` 没有任何依赖声明，而消费者面上引擎通常以 latest 取用、技能是本机已装的那一版 —— 于是「新引擎 + 旧技能」是常态而非边角。今天无害（prompt 自带判据），本相位之后类型专属的判据只住在分支文件里（共享校准片仍随 prompt，见 1.1）。处置有两条，缺一不可：发布说明写明两个包同批升级；每份分支文件在开头**自述它服务哪个类型**，于是一份旧的仍读得懂自己，失配是可见的而不是静默的。
- **判据的迁移不改变任何一轮的通过条件**：轮次的通过仍由引擎从 findings carrier 推导；本相位搬的是判据的家，不是判定权。
- **本改动会撞上的钉面（逐条点名，撞不撞红与处置都写死）** —— 下面逐条点名的是这一轮已核过的这些，清单不宣称穷举；每条都写死撞不撞红与处置，而计划的 `Files` 是唯一写在事前、可被事后推翻的断言面：
  - `packages/cdd-engine/src/surface/render/__tests__/render.test.ts` 按类型钉死 band 行数，并在 CLI 段断言每个 review prompt 含 `**Criteria — <type>:**` —— 四个文档面减掉的不止一行：`**Lens labels:**` 整行离场，而判据行里的编号子列表也同批离场（`docs/judging/criteria.ts#ReviewCriteria.textOf` 把 body 与 `\n\n` 之后的编号列表拼成同一条 shell 行，于是那份列表在渲染后的 band 上占空行加三行（plan / phase-spec / single-spec）或空行加五行（overall）；`**Criteria — <type>:**` 那一行本身留着、只余校准片）。实测读数：plan / phase-spec / single-spec 各 41→36，overall 43→36；`wave` / `branch` 仍 42 / 42、字节不动。此后文档面的判据行不含任何换行。CLI 段那条含入断言对六个类型仍然成立，需要拆成两臂的是 `**Lens labels:**`（代码面含 · 文档面不含）。
  - `packages/cdd-engine/src/docs/judging/__tests__/criteria.test.ts` 里 `projects each kind's lens list in that kind's own shape`（对文档 kind 走 `CRITERIA.textOf` 逐行投影 `id (lens)`）与那条把只住在退役 body 里的句子当产品树零命中扫的臂 —— 前者随文档面的 body 与 `LensQuestions` 行同批退役，代码面那半条断言保留；后者仍是有效的零命中扫（它扫的句子全部来自搬走的散文）。`LENS_QUESTIONS.of()` 与它那一臂**不在**退役之列：它的唯一调用处是代码面的「同一句问句只存一次」一臂（`wave` 与 `branch` 共享同一句），退役 `of()` 会连带删掉一条代码面断言。同一个文件里 `answers every kind with unique labels, and a stored question is never blank` 遍历五个 kind 并要求每个 kind 的 `rows.length > 0`，文档面那 11 行退役后必红 —— 处置是按 kind 分成两臂：代码面 kind 非空（各自持自己的四行问句），文档面 kind 为空（合法态，见 1.2）。
  - `packages/kairos/tests/self-review-obligations.test.ts` 里两个 describe 块按块点名，逐臂写死处置。① `the registered ids the procedure lists are the registry's, both ways` 这一块要的是**改锚**：拿 `SELF_REVIEW_OBLIGATIONS` 的 id 集与 procedure 的定义块做两向比对的臂改成单向 —— 凡被点名者在 procedure 的定义块里解析得到（`cited ⊆ defined`），不要求等式；引用侧是三份随包技能（`cdd-design` · `cdd-plan` · `cdd-spec-writer`），定义家是 procedure（见 1.4），`lists every registered id, so a dropped row is named rather than absorbed` 那条长度等式随之退役，因为它的另一侧正从契约面离场。② `the document-face questions are the procedure's, one block of eleven` 这一块**随问题块一起退役**，三条臂各自点名：`lists eleven entries, numbered 1 to 11 in order` 撞红（问题块离场后 `questionBlockOf` 返回空列表，与那串编号的比对必红）· `keys every entry by a registered document id, and registers none the block omits` 的两向比对在搬迁后两侧同时为空，是「因为什么都不做而通过」的门，处置是退役而不是改单向 · `carries a question body in every entry` 在条目为空之后是一圈空循环，即以第七种失败形态通过而不是撞红；`DOC_FACE_COUNT = 11` 的唯一读者就是 `lists eleven entries` 那条，随它同批退役。同一个文件里 `SELF_REVIEW_POINTERS` 那条（`SURFACE.carrying(TOKENS.registry)` 只准命中 `cdd-docs-review`）随之撞红：procedure 不再点名 `SELF_REVIEW_OBLIGATIONS` 这个引擎符号，处置是把这条指针断言退役（它的对象已不在契约面上），而不是把符号名留在 procedure 里。同一个文件里 rubric 单家守卫的扫描根同批扩到 `branches/`（见「一处事实一处家」）。
  - `packages/kairos/tests/skill-anatomy.test.ts` 钉死的 `SKILL_ANATOMY.growthBoundary`（`nodeLimit` · `edgeLimit` · 空的 `crossings`）**不撞红**，本面也无处置：`cdd-docs-review` 的 digraph 今天 8 节点 / 11 边（六份技能里最大的 `cdd-design` 是 11 / 14），界是 15 / 17，而本相位**不加节点也不加边**（2.1 把类型分支挂在 `read-target` 上），读数因此原样不变。两个限值、两个数与空的 `crossings` 都保持原样；将来真越界时，处置是登记一次 crossing，不是抬限。
  - `packages/kairos/tests/skill-anatomy.test.ts` 的「每个 rect 节点必有一个同名节点定义节」断言与四要素契约 —— SKILL.md 保留 `read-target` · `judge` · `defect?` · `carry` 四节定义，digraph 的节点数不变（不新增选支节点，也不新增读分支文件的节点），各支自己的节点不画进 SKILL.md 的 digraph，因此这条断言的对象不变，第五节也不新增。
  - `packages/kairos/tests/grep-sweep-regression.test.ts` 的消费者面纯净扫（member 形 `[A-Za-z][A-Za-z0-9]*#[a-z][A-Za-z0-9]*`，扫描根 `packages/kairos/skills/` 下递归的 `*.md`）把命中钉成 0，而四份分支文件随包进入这条扫的覆盖。处置：共享校准片不搬，于是 `evidence-missing` 那一行里的 `doc.md#section` 不进分支文件；搬入的散文里任何 `词#词` 指针一律重锚成「路径加 section 名」的文字形式 —— 这是目的地自己的规矩，不是对散文的改写。
- 分支文件随 `files: ["skills/"]` 发布，并进入消费者面纯净扫的覆盖；`skill-anatomy` 只扫 SKILL.md，兄弟文件不需要登记标题。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-04 | 初稿：grilling 九条裁定落文档 —— 判据离场 · 按类型分支 · 分辨率 · 枚举与退出条件 · 四条 Rejected | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-04） |
| v0.2 | 2026-12-04 | 规格评审 1 的全部裁定逐条落笔（零驳回）：判据离场的真实落点是 `REVIEW_SHELLS` 的按类型记录而不是空值丢行 · `reviewKindOf` 保留 `board.ts` 的两个读者 · 2.3 内容规则扩到四样（判据散文 · lens 词表 · 节点与顺序 · `Exit`）并对齐 1.3 · procedure 自己的指称同批改指分支 · 删掉「四支首节点互不相同」 · Constraints 新增一节逐条点名会撞红的钉面 · id 对账改为单向 `cited ⊆ defined` · 删掉「只被一份计划引用」的计数 · 每支声明 lens 词表 · 章程第四个增量已回填 · `PROMPT_VERSION` 抬到 28 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-04） |
| v0.3 | 2026-12-04 | 规格评审 2 的全部裁定逐条落笔（零驳回）：共享严重度校准片不搬，留在引擎并留在文档面的 `**Criteria — <type>:**` 行上（该行瘦身而非删除），分支文件只承接类型独有的散文 · `CRITERIA_BODIES` 收窄为 `Partial<Record<ReviewKind, string>>`，`bodyOf` 与 `textOf` 对文档面 kind 具名拒绝，四格（空的 · 未变的 · 一对多的 · 记录缺字段）写全 · `spec` 散文只住 `phase-spec.md`，`single-spec.md` 指向并只写差量 · digraph 仍在既有边界内（10 / 14 对 15 / 17），不抬限也不登记 crossing · 撞红清单补齐 `SELF_REVIEW_POINTERS` 指针臂、`LensQuestions.of()` 代码面一臂、节点定义四节与纯净扫的 `词#词` 形状 · review 子句移到按类型片段（共享帧就地改写必然改代码面字节，故无第二选项） · `eleven` 在正文四处同批消失，验收以整份文件零命中判 · 三个面只属规格支，`plan` 与 `overall` 各带自己的面 · 退役理由改为已发布包的内部结构删除（minor 依 D74，非消费者可见的导出消失） | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-04） |
| v0.4 | 2026-12-04 | 规格评审 3 的全部裁定逐条落笔（零驳回）：band 行数按实测重写 —— `**Lens labels:**` 与判据行里的编号子列表同批离场，plan / phase-spec / single-spec 各 41→36、overall 43→36，代码面仍 42 · §1.2 补 lens 表三格（`REVIEW_KINDS` 保五值 · 文档 kind 的空 lens 集是合法态 · `blockOf` 收窄到代码面），并把 `answers every kind` 一臂写进撞红清单 · 类型分支挂在 `read-target` 上，**取消新增节点**：digraph 节点数与边数不变，四节节点定义与 anatomy 那条 rect 断言的对象因此真的不变（growthBoundary 读数仍 8 / 11） · `cited ⊆ defined` 挂回十二个自检义务 id，引用侧写全三份技能（`cdd-design` · `cdd-plan` · `cdd-spec-writer`），文档面问题 id 那一对按「两侧同时为空的门」退役 · 同一 describe 块补 `lists eleven entries` 与 `DOC_FACE_COUNT` 两条，`carries a question body` 记成空循环通过而非撞红 · `single-spec` 的差量是一项（没有 `resolution check`），「移交计划」是同一节点的第二个名字，删 · 撞红清单的宣称从「穷举」改为「已点名的这些」 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-04） |
| v0.5 | 2026-12-05 | 分支评审 1 的 W6 落笔（裁定接受）：`引擎 · 义务注册表退役` 里的「引擎内部桶的一个导出」改为两个 —— 注册表与 `CLOSED_WAVE_DISCIPLINE`，后者唯一的读者就是被退役的两份文档面 body，随它们一并退役。同一格里的「章程已以 v5.58 回填」不再复写另一个文档的当前版本（章程抬头随 P53 收口抬到 v5.59，登记行仍在它的历史表里）。minor 的等级与理由不变（D74） | Oscaner M. · Claude（kairos:cdd-dev · 2026-12-05） |
| v0.6 | 2026-12-05 | 规格评审 4 的三条裁定逐条落笔（零驳回）：W1 删掉「四份分支文件今天不存在」与「`file-existence` 会报它们未解析」两半，改写为落地后的事实，并写清 `file-existence` 的射程 —— 它判 Phase inventory 的三格与 Decision index 的 `#` 格，不判散文里的 code span 路径 · W2 §2.2 的「共享开头」说法改为真子集恰少一个节点（`resolution check`），前四个节点逐名相同、`Do` / `Read` / `Exit` 从 `phase-spec.md` 继承 · W3 `#promptOf` 改钉为模块级 `run/dispatch/frame-assembly.ts#promptOf`，`#` 只用于类成员 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-05） |
| v0.7 | 2026-12-05 | 分支评审 2 的 W1 落笔（裁定接受）：`REVIEW_KINDS` 这个零读者数组退役 —— 它唯一的读者本是 `criteria.test.ts` 里按 kind 遍历的那条臂（已改走代码面字面量），而 `Partial<Record<ReviewKind, string>>` 的域是同文件独立声明的 `ReviewKind` 类型，所以留下的两条理由都不成立；§1.2 的 lens 三格首格改成退役事实，撞红清单里对这个名字的指称同批改为「五个 kind」 | Oscaner M. · Claude（kairos:cdd-dev · 2026-12-05） |
| v0.8 | 2026-12-05 | 规格评审 5 的两条裁定逐条落笔（零驳回）：W1 验收格 `技能 · 四支` 不再要求「节点顺序彼此不同」—— 那正是 §2.2 已退役的那句更强全称，`single-spec` 的链是 `phase-spec` 的链去掉最后一个节点 `resolution check`、前四个节点逐名同序 —— 改为与 §2.2 同形（各是一条自己的节点链，两两差别落在节点集、尾节点或 `Exit` 上），并去掉「各是一条第节点链」里多出的 `第` · W2 引用侧的三处写错（漏 `cdd-design`、把定义家 `cdd-docs-review` 列成引用侧、`v5.58` 行以「十二个里的三个」计数而树上被点名的是四个不同 id）落在章程的 P53 行 ④ 与一条新历史行上，规格内容面无需改动 | Oscaner M. · Claude（kairos:cdd-dev · 2026-12-05） |
