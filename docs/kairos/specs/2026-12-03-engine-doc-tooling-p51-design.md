---
title: P51 — 章程索引化（决策与相位记录外置 · 依赖图退役）
doc-type: phase-spec
date: 2026-12-03
slug: 2026-12-03-engine-doc-tooling-p51-design
program: 2026-10-10-engine-doc-tooling
author: "[human] · Claude Opus 5 (1M context)（kairos:cdd-design · 八轮 grilling 裁定落文档）"
---

## Design

本相位把宪章从「相位表 + 决策散文」改成「**索引 + 记录外置**」，并借同一改动收掉骨架里两块**手写的第二份**。

它的依据不是「复用一种既有的同形格」—— 树里那两格并不是同形的，三条事实要分开写：

- **既有机制** — `记录` 格声明 `refKind: markdown-link`，由 `FileExistenceInvariant.chainLinks` 判 `[label](path)`；该判据已存在。
- **既有先例** — 语料零命中：`Design spec` / `Implementation plan` 两格今天走的是 `ClosedDocument.fileOf` 的 `DONE_CELL` 文法 + 按 basename 在文档索引里唯一命中（`judging/closure.ts`），不是 markdown 链接。
- **差别** — `Design spec` 格保持 `refKind: none` 不动（不在本相位范围内）；相位与决策的 `记录` 格是本相位**第一次**把 markdown 链接这个判据装上 —— 装的是既有判据，但安装基数为零，这一句要说出来。

一条纪律顶替三套机制：**一行断言、文件解释**。索引行断言（身份 · 一句结论 · 状态 · 关系），文件承载理由与证据。

### 1. 决策记录

#### 1.1 从 facet 升为 table

`### 设计决策留存` 今天是 `presence: optional` · `home: facet` · `refKind: none` —— **没有列声明**，所以它的行形状不受任何判据约束。它成为 `## Decision index` 表，列：`#` · `决策` · `定案` · `状态` · `记录`。

`#` 是身份列（今天的 D 编号）；`决策` 保留标题与出处；`定案` 只留**那一条粗体断言**，其余正文进记录文件。

列映射逐格写死，回填者不自行发明：

- `#` → `#` —— D 编号不变：它是同一张表的身份列，跨行引用靠它解析。
- `决策` → `决策` —— 标题与出处原样搬。
- `定案` → 索引只留粗体那句；**粗体之后的全部正文**进记录文件的 `## 为什么`。切点作者早就用粗体标好了，回填不需要重新裁定。
- `落点` → 进记录文件（`## 落点`）。索引**不留**这一列：它是指向语料的散文，与「一行断言」相冲。
- 新增 `状态` 与 `记录` 两列。

`## Decision index` 的 presence 是 `optional`，理由与被它替换掉的那条 facet 相同：required 会拒绝每一份早于本相位的消费者宪章。于是行形状判据的**适用范围**是「写了这一节的文档」，不是「所有 overall 文档」—— 这一条要明写，不隐去。每条相位都有记录，由本仓语料的回填兑现，不由 required 兑现。

回填前先把行形状修成声明的形状，再搬内容 —— 与 Constraints 的「先声明、后搬语料」同一条。今天的决策表不是整齐的四格语料：有行只拆出三格，有行拆出五格或六格，还有一行（`D93`）被空行切成段落、首行又不以 `|` 收尾。把这些跨行行并回一行、把格内未转义的 `|` 转义，正是**新行形状判据要判的那件事**，不是一次内容取舍。

#### 1.2 状态是一个闭值集

今天同一个行形状同时装着活着的与被收回的裁定：索引行里既有语义为 `accepted` 的行，也有把「作废」写在散文里的行，两者在形状上无从区分。复跑方式：在决策表里搜「作废」，看它落在散文里而不是落在字段里。

`状态` 格的值只取三种**完整形态**：

- `accepted`
- `deprecated`
- `superseded-by D<n>`

不是五列加后缀，也不是第六列：`superseded` 的行把目标写进同一个格。判据是「值逐字匹配三者之一」；匹配第三种形态时，`D<n>` 必须在索引的身份列内存在。

`superseded-by` 指向的是**索引列里的编号**，不是文件 —— 所以它新增一个 refKind `decision-id`，与 `phase-id` 同形（对一个文档内的身份列判存在），不引入任何路径机制。

#### 1.3 记录：地址由行声明，名字自由

每行的 `记录` 格声明一条 markdown 链接（`[<任意名>](<路径>)`）。**文件名不设格式、不设校验**；记录文件不是文档（无 `frontmatter` · 无 `slug` · 无 `doc-type`），只有宪章的行引用它们。

记录住在三个文档根**之外** —— 这不是风格建议，而是一条有降级后果的约束。`DocWorld.#scan` 把三个 doc root 里读得到却认不出可识别 `doc-type` 的 `.md` 候选算作 `discarded`，`complete()` 就是 `discarded === 0`；一次不完整的扫描让 `CrossDocChainInvariant` 的 plan 臂静默返回空、让 `ClosedDocument.closed()` 一律 false。所以 `记录` 格指向 `docs/kairos/{overalls,specs,plans}/` 之下即红，理由与判据同写在 §4.2 的判据 2。

不做的是两件：**不判文件名**（一条命名规范要机器核，就要有人为它优化）；**不判孤儿**（枚举一个名字自由的目录，会让文档判据依赖文件系统目录枚举 —— 那比省掉一个孤儿检查贵）。

### 2. 相位记录

#### 2.1 两列散文搬进记录

`Phase inventory` 的 `Scope` 与 `Acceptance criteria` 承载的是**这一相位为了什么、什么证明了它做完**。它们不是相位 spec 的副本：取格内特征串到它那份 spec 里比对，命中极少 —— 所以原地压缩等于重写；**搬进文件则一个字都不用重写**。

行留一句结论，两列散文进记录文件。新表头逐字节是：

```
| # | Phase | 结论 | Design spec | Implementation plan | 记录 | Dependency |
```

`Scope` 就地换成 `结论`（一句断言），`Acceptance criteria` 就地换成 `记录`（地址格）；列数与列序不变。`Phase inventory columns` 的 `valuePattern` 是整条表头的字面量匹配，所以这一行必须与骨架同批落地 —— 回填者不自行选列序，也不自行决定 `记录` 摆在哪一列。

#### 2.2 复用既有的解析面，接一个来源

`Design spec` / `Implementation plan` 两格保持今天的形状不动（`✔ Done（<文件名> · <日期>）`，由 `ClosedDocument.fileOf` 的 `DONE_CELL` 文法 + basename 唯一命中解析）。新的 `记录` 格改为携带 markdown 链接，由 `FileExistenceInvariant.chainLinks` 解析。

所以这不是「与既有两格同形，因此零改动」，而是**复用既有判据、接一个新的来源**：解析面今天只认得那两格（`chainLinks` 只 push `phase.designCell` 与 `phase.planCell`），第三格要在同一面内被认识，或者单开一条判据。这是一件代码事，进 §4.2 的落地项，进本相位的任务清单。

#### 2.3 注册写意图，收口写证据

记录在注册时创建（写「这个相位要解决什么」），收口时追加（写「什么证明了它做完」）。于是「每条相位都有记录」由**地址格必填 + 解析得到**成立，不需要双向集合相等。

### 3. 依赖图退役

#### 3.1 关系进依赖格

`## Dependency graph` 里那一节不是图，是四件东西：边 · 并行对 · 逐相位的「无硬依赖」陈述 · 一条执行序整句。关系改由 `Dependency` 格声明，文法是一条或多条子句，子句之间以 ` · ` 分隔：

```
depends-on P<n>（hard） · depends-on P<m>（satisfied：<理由>）
‖（无硬依赖：<理由>）
```

`‖` 单独出现，不与子句混写。一条格可以并列多条边 —— 宪章 `P3` 那一格今天就是一条 `hard` 加一条 `satisfied`，后者带着「deferred 变更集随本相位折叠」这段历史，它必须留下。方向定为 **`depends-on`**，与 plan 的 `DependsOn` 同词 —— 一个词、两份文档。

#### 3.2 其余三件各有去处

边的**理由**进相位记录的 `## 依赖`；**执行序整句**删（它是边的拓扑排序，派生视图）；**legend** 死（它是格形状的渲染）；**跨程序注记**归记录（它是历史，不是关系）。重排的理由同样住在相位记录的 `## 依赖` 加它指向的决策记录 —— 关系与它的理由合成一处，被删掉的排序句不需要替代者。

#### 3.3 退役的第二份逐处点名

`## Dependency graph` 还有手写的第二份散在消费面上，逐处点名，六处都进本相位的交付范围：

- **消费面字节** — (a) `packages/kairos/skills/cdd-design/SKILL.md` 的章程同步节点写着「four-table sync … issue inventory / phase inventory / dependency graph / version bump + change history」，同文件的 Fail 行挂着 `overall-sync-failed`；`packages/kairos/skills/cdd-spec-writer/SKILL.md` 的 phase-spec 条目把 `Dependency graph` 列进同一句。两处改成退役后的表名清单（issue inventory / phase inventory / version bump + change history，不再枚举依赖图），`overall-sync-failed` 这个 token 名不动。
- **`DOC_FACES.overall`** — (b) `## Dependency graph` 与 `## Rejected approaches` 两条 face 行退役；`## Decision index` 补一条自己的 face 行，`face` 定 `registration`（理由见 §4.1）。`FaceMap.#derive` 对「指向不存在元素的 anchor」是静默跳过，所以漏删不报、漏补在 `gaps()` 里报 —— 两半都要改，靠的是这一份清单。
- **宪章 `## Maintenance`** — (c) 「五表随每 phase 回填」那张清单随之改准：依赖图一项去掉，决策索引一项进。
- **宪章 `## Document scope`** — (d) 排序规则指着 `## Dependency graph` 之后的「执行序：」段，而该段与本句一并消失；句子改写成条件，重排理由的新家写在 §3.2 那句（相位记录的 `## 依赖` + 决策记录）。
- **评审判据体** — (e) `packages/cdd-engine/src/docs/judging/criteria.ts` 的 `docCharterAxes`（即 `CRITERIA_BODIES.overall` 渲染进 `cdd review --type overall` prompt 的那一段）第 (2) 条，今天逐字要求每一行相位都有依赖图节点、每个节点都有行、每条边标 hard 或 soft 且与该行的 `Dependency` 格相符。它改写成「每一行都有依赖格，且每个 `depends-on` 的编号都能解析、类标在建制内」，不再要求 graph 节点，也不再要求执行序与边集合互相允许 —— 章程序言与章节形状同批落地，否则退役之后每一次章程评审都会命中一条判定不了的判据。
- **引擎 README 双语** — (f) `packages/cdd-engine/README.md` 与 `packages/cdd-engine/README.zh-CN.md` 的同一句（「the Phase inventory and the dependency graph and the execution order agree」与「Phase inventory 与依赖图与执行序三者一致」）改成两者：Phase inventory 与它的依赖格及其理由。README 家族是字节级消费面，两份成对同步。

#### 3.4 依据是实测的

图与格是同一关系的两个手写家，而它们对不上：图的边只覆盖到较早的相位，较晚相位的依赖陈述只存在于格里；两边的字面也互不重合。复跑方式：把图的 `from→to` 与每行的依赖格对读。它们不是副本，所以只能靠人同步，而人没同步。这不是「重复所以合并」，是「两个都不是那份权威」。

### 4. 骨架的净减与判据

#### 4.1 声明面的净减与新增

退役的声明元素，逐个点名：

- `## Dependency graph`（required · section）与它的三个 graph 元素：`Hard edge` · `Soft edge` · `Graph legend`。
- `## Rejected approaches` —— **只在 `overall` 的声明里退役**。它在三个注册表里各有声明；`phase-spec` 与 `single-spec` 零改动，理由是被否方案的去向对它们不成立：相位 spec 没有决策账，它自己的 `## Rejected approaches` 就是它的决策记录（本 spec 自己就留着这一节）。`overall` 上它的内容去向一并写死：存量条目按其所属裁定并进对应决策记录的 `## 被否的方案`（一条一地址）；退役声明之后留着这一节会因 `line-coordinate` 红（该 `##` 不再被任何注册元素声明，落在它之下的每一行都算），所以「原地留下」不是选项。本仓实况：本程序的宪章今天没有这一节，回填面为零 —— 计划不为一次不存在的内容迁移立任务。

新增与变换：

- `### 设计决策留存` 由 facet 变换为 table，并为其声明列、行与身份列 token。
- `## Decision index` 的 `状态` 格 —— 一个声明元素，`valuePattern` 是 §1.2 三种完整形态的合取。
- `## Decision index` 的 `记录` 格 —— 一个声明元素，`refKind: markdown-link`（§1.3 判据 2）。
- `Phase inventory` 的 `记录` 格 —— 一个声明元素，同 `refKind`（§2.1 判据 2）。
- `## Decision index` 的 presence 是 `optional`（见 §1.1），`DOC_FACES.overall` 需要它自己的一条 face 行，`face` 定 **`registration`**：决策索引是表格而不是散文面，选 `decision` 会把每一行的 `定案` 与记录地址送进散文形状文法（`line-coordinate` · `live-arithmetic` 一类），那是把「一行断言」当散文判，与 §5 的纪律相反。

格级规则住在格级元素里，不自造第二套判据 —— 同一张注册表里每条格取值形状各占一个元素，先例是 `Design spec cell` · `Implementation plan cell` · `Dependency cell`；`记录` 格与 `FileExistenceInvariant.chainLinks` 的关系见 §2.2，不在这里重写一遍。

frontmatter 一个键都不加。落地后的元素总数从 `declaredRegistries.overall.elements.length` 现读，并把读数写进收口证据 —— 本文档不点数：那个数没有 census 登记面持有它，写进正文就是一条读者既不能复跑也不能反驳的断言。

#### 4.2 四条判据，每条都带反面

1. **行形状（列声明）** — 索引行的格数与列声明一致；缺一格即红。
2. **记录地址** — 声明路径必须解析得到，且不得位于三个文档根之下（前缀判）。反面两半：指向不存在的文件 ⇒ 红；指向 `docs/kairos/{overalls,specs,plans}/` 之下 ⇒ 红（原因：那会进 `DocWorld` 的扫描，认不出 `doc-type` ⇒ `discarded` ⇒ 整个扫描不完整 ⇒ 别的判据静默降级）。
3. **状态** — 值必须是 §1.2 的三种完整形态之一；`superseded-by D<n>` 的编号在索引身份列内存在。反面两半：非法值 ⇒ 红；悬空的 `superseded-by` ⇒ 红。
4. **依赖目标** — 每条 `depends-on` 子句的 P 号指向已注册相位（`Phase inventory` 的行）。

判据 2 与判据 4 都落在解析面的改动上，是本相位的任务、不是附带：`chainLinks` 今天只认得 `phase.designCell` 与 `phase.planCell`，`记录` 格要在同一面内被认识，或单开一条判据。

`Dependency cell` 的两半必须一起改，判据 4 才不是惰性的。该元素同时声明 `valuePattern` 与 `selector`，而 `DomainInvariant` 只判 `selector` 定位到的节点 —— `selector` 的前缀正则（`Loc.cell(…, /^P\d+(\.\d+)*\s*->/, 7)`）带着与 `valuePattern` 同一套箭头前缀，所以两者同批换成子句文法；只改 `valuePattern` 时，迁移后的 `depends-on …` 与 `‖ …` 格一个都定位不到，新文法没有任何判定。判据 4 因此有两条腿：格值落在 §3.1 的文法之外即红（这是新增的那半，靠 `selector` 与 `valuePattern` 同批改动兑现），`depends-on` 子句的编号在 `Phase inventory` 内存在（这半已经交付，不改）。

已交付的那半不是待办：「格内每个编号都要解析」今天由 `CrosslinkInvariant.#overallCrosslinks` 兑现 —— 它对每一行的 `phase.dependencyCell`（`identity/doc-parse.ts` 按列索引读原始格文本，与格文法无关）跑 `#phaseTokens`。这一条指过去即可，不重写、也不列进本相位的任务。

#### 4.3 三条不判

哪句话进索引、哪句进记录（内容）；记录文件叫什么（名字）；目录里有没有孤儿（除非枚举目录）。**一条判据判不了的东西，写成明账，不写成门。**

### 5. 写作纪律

`cdd-spec-writer` · `cdd-plan` 两个 writer 文件，加 `cdd-design` 里两个 writer 节点（`run-cdd-spec` · `run-cdd-charter`）—— 它们的正文写「一行断言、文件解释」：宪章的行断言（身份 · 一句结论 · 状态 · 关系），相位与决策的记录解释。不新增结构性章节 —— 这不是第五个章节，是既有格子的写法。

### 6. 本相位自己注册行的回填

母宪章的 P51 注册行（`## Issue inventory` 与 `## Phase inventory` 各一行）里有五处读数已被本规格作废，它们随本相位交付同批改写 —— 改写的对象是注册句本身，不是把新读数搬进相位记录：

1. 声明元素的净减读数（章程原文写作 `44 → 39`）→ 「从 `declaredRegistries` 现读」（§4.1 已写明验收不复述这个数）。
2. 「`记录` 格复用既有的 `markdown-link`」并称相位记录与 `Design spec` / `Implementation plan` 两格「同形」→ 「装的是既有判据，语料零命中；`Design spec` 格保持 `refKind: none`」（§2.2）。
3. 「状态闭值集且 `superseded` 必带 `superseded-by`」→ 三种完整形态 `accepted` · `deprecated` · `superseded-by D<n>`（§1.2）。
4. 「三个 writer」→ 点名集合（§5：`cdd-spec-writer` · `cdd-plan` · `cdd-design` 的两个 writer 节点）。
5. 「被否方案进决策记录」→ 与 §4.1 同一说法：并进决策记录的 `## 被否的方案`，本仓零迁移。

注册行是状态，规格变了它就跟着变；不改就是两处各说一套。

### Acceptance criteria

- `overall` 的声明元素 — `## Dependency graph` · `Hard edge` · `Soft edge` · `Graph legend` · `## Rejected approaches` 不再声明；`### 设计决策留存` 变换为 table 并声明列、行与身份列 token；`## Decision index` 的 `状态` 与 `记录` 两格、`Phase inventory` 的 `记录` 格各成一个声明元素（格级规则住在格级元素里）；元素总数由 `declaredRegistries` 现读并进收口证据，验收不复述这个数
- `## Rejected approaches` 的退役只作用于 `overall`；`phase-spec` 与 `single-spec` 的该节保留；`overall` 的存量条目并进对应决策记录的 `## 被否的方案`（留着该节会因 `line-coordinate` 红；本仓宪章无此节，回填面为零）
- `## Decision index` — 列 `#` / `决策` / `定案` / `状态` / `记录`，presence `optional`，行形状判据只对写了这一节的文档生效；格数与列数不符即红；`DOC_FACES.overall` 有它自己的一条 face 行，`face` 为 `registration`
- 决策表回填 — 逐格按 §1.1 的映射落地（`落点` 进记录、`定案` 只留粗体断言、粗体之后的正文进记录 `## 为什么`）；回填前先把行形状修成声明的形状（`D93` 一类跨行行并回一行 · 格内裸 `|` 转义）
- `Phase inventory` 新表头 — 逐字节 `| # | Phase | 结论 | Design spec | Implementation plan | 记录 | Dependency |`；`Scope` 换 `结论`、`Acceptance criteria` 换 `记录`，列数与列序不变
- 状态 — 值只取 `accepted` · `deprecated` · `superseded-by D<n>` 三种完整形态；第三种形态里的编号必须在索引身份列内存在
- 记录地址 — 每行的 `记录` 格声明一个 markdown 链接，引擎判它解析得到；指向不存在的文件即红；指向 `docs/kairos/{overalls,specs,plans}/` 之下即红
- `Dependency` 格 — 一条或多条 `depends-on P<n>（hard|satisfied）` 子句，以 ` · ` 分隔；无硬依赖时写 `‖（无硬依赖：<理由>）`，单独出现、不与 `depends-on` 子句混写，理由留在格内；格值落在这一文法之外即红；每条子句的 P 号不在 `Phase inventory` 内即红
- `## Dependency graph` — 骨架不再生成它，宪章不再有它；执行序整句、legend、跨程序注记一并消失；六处第二份（两个技能文件 · `DOC_FACES.overall` · `## Maintenance` · `## Document scope` · `CRITERIA_BODIES.overall` 的 `docCharterAxes` 第 (2) 条 · 引擎 README 双语那句）同步改准
- 成对臂 — §4.2 的每条判据各有一条夹具红在反面：删掉一行里的一格（行形状）· 指向不存在的文件与指向 doc root 之下（记录地址的两半）· 非法状态值与悬空的 `superseded-by`（状态的两半）· 一条合法 `depends-on` 格零拒绝、一条越界形态的格恰一条红与 P 号不在相位表内即红（依赖目标的两半）
- writer 的正文 — `cdd-spec-writer` · `cdd-plan` · `cdd-design` 两节点写「一行断言、文件解释」，且 `packages/kairos/skills/**` 不新增结构性章节
- 本仓宪章 — 决策全部进索引、相位散文全部进记录、依赖格改写完成、执行序整句已删；本相位自己的注册行里五处旧读数随本相位同批改写（§6）
- `pnpm run validate` — exit 0

## Rejected approaches

- **按长度分（只搬长裁定）** 死：长度不是分界线 —— 格里的字远多于一句断言，短的也有；而任何门槛都会让作者为门槛写。统一之后「哪些条要留档」这个不可机判的问题自己消失。
- **`<slug>/` 子目录 + 派生集合相等** 死：地址由行声明之后，文件名自由；为一组名字自由的记录做双向集合相等，就得枚举目录 —— 那让文档判据依赖文件系统目录枚举，而它买到的只是一个孤儿检查。
- **整包引 ADR** 死：ADR 的三件我们不要 —— `Context/Decision/Consequences` 格式（内容判断，门禁不了）、`0001-slug.md` 命名体系（本仓 D 编号按宪章各一套，跨宪章撞号，且命名规范要人维护）、以及「被取代就删文件」（本仓的 D 引用会成悬空）。借的是它的两条结构性质：一条一地址 · 记录可外置。
- **把宪章的散文原地压缩到一行** 死：格里的字不是相位 spec 的副本（取特征串比对，命中极少），压缩等于重写；而搬家一个字都不用改。
- **让 `emit` 参与记录生成** 死：记录是叙述，不可派生。这里没有可派生的东西，按「派生优先于检查」，这一层门本不该存在。
- **给记录文件加 `slug` 与 `doc-type`** 死：那会让它们成为文档，进 slug 关系、进三个文档根、被文档判据判 —— 它们只需要被一行引用。

## Constraints

- 记录文件不是文档：无 frontmatter · 无 slug · 无 doc-type；只有宪章的行引用它们。
- **记录不住在三个文档根之下**；`记录` 格指向 `docs/kairos/{overalls,specs,plans}/` 之内即红。理由：那会进 `DocWorld` 的扫描，认不出 `doc-type` ⇒ `discarded` ⇒ 扫描不完整 ⇒ 别的判据静默降级。它由 §4.2 判据 2 守着 —— 一句结论配一条判据，不配一句口头约定。
- 判据只判结构（行形状 · 路径解析 · 闭值集 · 身份存在）；哪句话进索引、哪句进记录是内容，不立门。
- `packages/kairos/skills/**` 的改动只写纪律，不新增结构性章节（消费面纯度）。
- **先声明、后搬语料**：骨架与判据先落，本仓宪章的回填随其后，且回填顺序是「先修形状，再搬内容」—— 没有行形状的格子上装不了任何判据。
- 不引入文件名格式，不引入目录枚举。
- **本规格及后续文档不以活计数的算式立论**：一个数没有 census 登记面持有它，就是一条读者既不能复跑也不能反驳的断言。要说条件就写条件加复跑方式；要说总量就从登记面（`declaredRegistries` 一类）现读，写进收口证据，不写进正文。
- `docs/kairos/**` 仍是中文；`packages/kairos/skills/**` 与生成的骨架仍是英文主源。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-03 | 初稿（本会话撰写 · D110）：决策与相位记录外置（地址由行声明 · 名字自由 · 只判解析得到 · 孤儿不判）· `### 设计决策留存` 升为 `## Decision index`（状态闭值集 + `decision-id`）· 相位记录与既有两格同形 · `## Dependency graph` 与 `## Rejected approaches` 退役 · 依赖方向定 `depends-on` · 执行序整句删 · 一条纪律（一行断言、文件解释） | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.2 | 2026-12-03 | 评审 1 的全部意见落地：删除正文全部对活计数的算式，改为「条件 + 复跑方式」，并把它写进 Constraints · 记录格不得位于三个文档根之下，并入判据 2 的第二臂 · 决策表逐格列映射与回填前的形状修复 · `Phase inventory` 新表头逐字节定死 · `## Decision index` presence 定 `optional` 并写明适用范围 · §2.2 改为「复用既有判据、接一个新来源」 · 状态格改为三种完整形态（`superseded-by D<n>` 同一格）· 成对臂补上行形状与「两半」 · `## Dependency graph` 的四处第二份进交付范围 · 依赖格改为子句文法 · writer 点名集合不写数量 · `## Rejected approaches` 的退役限定在 `overall` | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.3 | 2026-12-03 | 评审 2 的全部意见落地：退役清单扩到六处并点名 `CRITERIA_BODIES.overall` 的 `docCharterAxes` 第 (2) 条与引擎 README 双语那句 · `## Rejected approaches` 的内容去向定死（并进决策记录 `## 被否的方案`，本仓零迁移）· 声明面补上三条格级元素 · `## Decision index` 的 face 定为 `registration` 并写明理由 · 依赖格的 `‖（无硬依赖：<理由>）` 两处统一 · `Dependency cell` 的 `selector` 与 `valuePattern` 同批改，已交付的编号解析改为「指过去」· 新增 §6 收拢本相位自己注册行的五处回填 | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
