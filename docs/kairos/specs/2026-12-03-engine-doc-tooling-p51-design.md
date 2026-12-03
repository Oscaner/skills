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
- `定案` → 主情形：索引只留粗体那句，**粗体之后的全部正文**进记录文件的 `## 为什么` —— 切点作者早就用粗体标好了。
  这条映射有一条**例外面**，不写出来回填就会现编：粗体不在格首、或格内根本没有粗体的行，索引那句由回填者**撰写一次**，原格全文逐字进 `## 为什么`。语料里出例外的是 `D1`（粗体前面还有一整段裁定）· `D4`（整格是一份清单式陈述，无粗体）· `D69`（格首是 `① ` 再是粗体），三者都无法按「只留粗体那句」机械搬。这是**有界的作者工作**，不是「回填不需要重新裁定」；验收对这几行判的是「索引有一句断言、记录有理由」，不判「它逐字来自原文」。
- `落点` → 进记录文件（`## 落点`）。索引**不留**这一列：它是指向语料的散文，与「一行断言」相冲。
- 新增 `状态` 与 `记录` 两列。`记录` 的填法由 §1.3 给出（声明一条 markdown 链接）；`状态` 的填法同样写死，回填者不自行发明：默认 `accepted`，只有**裁定本身**被推翻的行才写 `deprecated` 或 `superseded-by D<n>` —— 讲子项或理由作废的行仍是 `accepted`（作废的是它的某个子项或某条理由，不是这条裁定）。`状态` 列的闭值集只判「值合不合法」，不判「填得对不对」：「这条裁定还活着吗」是回填者的判断，不成门。

`## Decision index` 的 presence 是 **`recommended`**，不是 `optional` —— 词汇表给 `recommended` 的定义正是我们要的两半：「生成的骨架显示这个位置，契约从不拒绝它缺席」。`optional` 做不到：`Projector#projectDocSkeleton` 只为 `required` 与 `recommended` 生成槽位，而 `SkeletonAssembler.#assertConsumed` 对「探到未注册的槽位」当场 throw —— 于是「`optional`」与「骨架发射它」互斥，只能取一。取 `recommended`：新宪章由骨架给出索引位置，早于本相位的消费者宪章不被拒。required 则不行：它会拒绝每一份早于本相位的消费者宪章。于是行形状判据的**适用范围**是「写了这一节的文档」，不是「所有 overall 文档」—— 这一条要明写，不隐去。每条相位都有记录，由本仓语料的回填兑现，不由 required 兑现。

回填前先把行形状修成声明的形状，再搬内容 —— 与 Constraints 的「先声明、后搬语料」同一条。今天的决策表不是整齐的四格语料：有行只拆出三格，有行拆出五格或六格，还有一行（`D93`）被空行切成段落、首行又不以 `|` 收尾。把这些跨行行并回一行、把格内未转义的 `|` 转义，正是**新行形状判据要判的那件事**，不是一次内容取舍。

#### 1.2 状态是一个闭值集

今天同一个行形状同时装着活着的与被收回的裁定：索引行里既有语义为 `accepted` 的行，也有把「作废」写在散文里的行，两者在形状上无从区分。填法见 §1.1 —— 默认 `accepted`，只有裁定本身被推翻才写后两种形态。「在决策表里搜『作废』」是**搜索点，不是填法**：每一处命中都要读，判断死的是这条裁定还是它的一个子项；语料里落在这个词上的行讲的都是子项或理由作废（`D28` 的 review-1 被 drift 作废 · `D64` 的注册期「先 `git stash`」作废 · `D98` 的第三臂随 D101 作废 · `D101` 的该理由随本裁定作废 · `D104` 的该理由随 D101 作废），按 §1.1 的填法它们仍取 `accepted`。这份清单是从树上读来的（在决策表里搜那个词），不是回忆。**但它只覆盖一种情形，而且另外两种形态在本仓语料里今天没有实例** —— 这是明账，不是漏填：

- `deprecated` 与 `superseded-by D<n>` 都要求**整条裁定**被推翻，而语料里最接近的一条是 `D95`（`D104` 把它的形态整条替换成「带再抽象的复刻」）—— 但 `D95` 那一行还带着仍然活着的注册，死的是它写的那条形态，所以它仍取 `accepted`。
- **第二个搜索点**：整条裁定被替换的那一类不写「作废」这个词（`D95` 那一行里「作废」「取代」一个都没有），所以搜索面还必须加一条 —— 读那些标题里写着「重裁定」「改口」「形态重裁定」的行，逐条判断死的是这条裁定还是它的一个子项。
- 于是本仓回填之后索引以 `accepted` 收口是**正确结果**，不是漏判：这一列存在的理由是让**将来**被推翻的裁定有地方可写，而今天没有这样的裁定。

`状态` 格的值只取三种**完整形态**：

- `accepted`
- `deprecated`
- `superseded-by D<n>`

不是五列加后缀，也不是第六列：`superseded` 的行把目标写进同一个格。判据是「值逐字匹配三者之一」；匹配第三种形态时，`D<n>` 必须在索引的身份列内存在。

`superseded-by` 指向的是**索引列里的编号**，不是文件 —— 所以它**不引入 refKind，也不引入形状面的正则**。`RefKind` 是标签联合，判据平面里只有一个成员有专属判据（`slug-ref`）；`phase-id` 的「存在」从来不由 refKind 判，而住在 `CrosslinkInvariant.#overallCrosslinks`（身份集合 + 扫原始格文本）。这条臂走同一条路：**一条判据**读 `状态` 格，取第三种形态里的编号，查它是否落在索引的身份列里 —— 正则判不了成员关系，所以它不住形状面。判据 5 对它的额外要求（编号重复了不算数）由判据 5 自己守。

#### 1.3 记录：地址由行声明，名字自由

每行的 `记录` 格声明一条 markdown 链接（`[<任意名>](<路径>)`）。**文件名不设格式、不设校验**；记录文件不是文档（无 `frontmatter` · 无 `slug` · 无 `doc-type`），只有宪章的行引用它们。**每条决策都有记录文件** —— `记录` 是声明列，判据 2 的形状半要求它逐行是一条链接，所以「每条都留档」由列声明兑现，不需要另一条判据。

记录不得作为三个文档根的**直系条目**（不得直接躺在 `docs/kairos/{overalls,specs,plans}/` 里）—— 这不是风格建议，而是一条有降级后果的约束，且理由只对这一档成立。`DocWorld.#scan` 对每个根只读一层（`readdirSync`，不递归），于是只有直系的 `.md` 候选进 `DocWorld`；认不出可识别 `doc-type` 的算作 `discarded`，`complete()` 就是 `discarded === 0`，一次不完整的扫描让 `CrossDocChainInvariant` 的 plan 臂静默返回空、让 `ClosedDocument.closed()` 一律 false。**根的子目录不被那次读层看到，因此不受这条规则约束 —— 禁的不是整个前缀**：这一半要写出来，否则理由一旦被证伪，被扔掉的往往是判据而不是理由。记录默认的去处仍是三个文档根之外，判据只判直系条目这一档。理由与判据同写在 §4.2 的判据 2。

约定：本仓把两类记录都放在 `docs/kairos/records/`（与三个文档根并列，不落在其中），文件名由作者定。它是**写作约定，不成判据** —— 判据只管「记录格是一条 markdown 链接 · 它解析得到 · 它不是某个文档根的直系条目」，因此孤儿仍不判（不枚举目录），文件名仍不校验。

不做的是两件：**不判文件名**（一条命名规范要机器核，就要有人为它优化）；**不判孤儿**（枚举一个名字自由的目录，会让文档判据依赖文件系统目录枚举 —— 那比省掉一个孤儿检查贵）。

### 2. 相位记录

#### 2.1 两列散文搬进记录

`Phase inventory` 的 `Scope` 与 `Acceptance criteria` 承载的是**这一相位为了什么、什么证明了它做完**。搬进文件与原地压缩是两件事，区别在原文是否要有人重写：

- **原地压缩** — 格里的字必须由人重新撰写成一句，原文逐字消失。
- **搬家** — 原文逐字搬进记录文件，一个字都不用改。

所以这里的问题不是「格里的字与那份 spec 有多像」（那是重合率，与去留无关），而是「这份内容还需不需要逐字留下」：需要，就搬家。

行留一句结论，两列散文进记录文件。新表头逐字节是：

```
| # | Phase | 结论 | Design spec | Implementation plan | 记录 | Dependency |
```

`Scope` 就地换成 `结论`（一句断言），`Acceptance criteria` 就地换成 `记录`（地址格）；列数与列序不变。`Phase inventory columns` 的 `valuePattern` 是整条表头的字面量匹配，所以这一行必须与骨架同批落地 —— 回填者不自行选列序，也不自行决定 `记录` 摆在哪一列。

同一套列语义有**三份**，必须同批改：`Phase inventory columns` 的声明（判据读它）· 宪章里那张表（语料）· **骨架的行模板**（`SkeletonAssembler.#phaseTable`，它今天发的是一行 `:::fill scope | … | :::fill acceptance-criteria | :::fill dependency`）。漏掉第三份的话，`cdd schema get overall --output skeleton` 生成出来的相位表仍教旧列名与退役的箭头文法，消费者照槽名填出的宪章会被判据 2 的形状半（`记录` 格不是链接）与判据 4 的形状半（格值不在子句文法内）各判一条 —— **骨架教的形状会与它自己那扇门的形状相反**。

#### 2.2 复用既有的解析面，接一个来源

`Design spec` / `Implementation plan` 两格保持今天的形状不动（`✔ Done（<文件名> · <日期>）`，由 `ClosedDocument.fileOf` 的 `DONE_CELL` 文法 + basename 唯一命中解析）。新的 `记录` 格改为携带 markdown 链接，由 `FileExistenceInvariant.chainLinks` 解析。

所以这不是「与既有两格同形，因此零改动」，而是**复用既有判据、接一个新的来源**，且只有一条路：相位与决策的 `记录` 格接进同一个 `chainLinks`（它今天只 push `phase.designCell` 与 `phase.planCell`），不另开解析面。这是一件代码事，进 §4.2 的落地项，进本相位的任务清单。

接进来的同时有一条**必须成立的条件**：记录链接不是同族判据的对象。`LinkShapeInvariant` · `FileExistenceInvariant` · `SiblingScanInvariant` 读的是同一份 `chainLinks`，而 `SiblingScanInvariant.#scanRoots` 的基线只有四个目录（文档自身目录 + 三个 doc root），每个目录只收一层直系 `.md` 名 —— 记录不属于任何一族，它的 basename 永不在这份基线里，于是不排除就逐条相位报一条「not a same-family sibling」。所以同族判据要对记录格声明的链接显式豁免：这是本相位要交付的代码改动之一，不是留给实施者「看情况」的选项。反面臂是一条合法记录链接零 finding（§4.2 判据 2）。

两件事分属两面，不并成一条：**格值是不是一条 markdown 链接**由读原始格文本的形状判据判（§4.2 判据 2 的形状半），**链接指向的路径解不解析得到**才走 `chainLinks`（§4.2 判据 2 的解析半）。

#### 2.3 注册写意图，收口写证据

记录在注册时创建（写「这个相位要解决什么」），收口时追加（写「什么证明了它做完」）。于是「每条相位都有记录」由**地址格必填 + 解析得到**成立，不需要双向集合相等。

记录文件内部的标题集在这里**一次**声明，此后不再逐处提及：

| 记录族 | 标题集 |
| --- | --- |
| 相位记录（`Phase inventory` 的 `记录` 格） | `## 意图` · `## 结果与证据` |
| 决策记录（`## Decision index` 的 `记录` 格） | `## 为什么` · `## 落点` · `## 被否的方案` |

相位记录**不设** `## 依赖` 节：关系的理由住在依赖格里，与关系的断言是同一句话（§3.1 · §3.2）。

### 3. 依赖图退役

#### 3.1 关系进依赖格

`## Dependency graph` 里那一节不是图，是四件东西：边 · 并行对 · 逐相位的「无硬依赖」陈述 · 一条执行序整句。关系改由 `Dependency` 格声明，文法是一条或多条子句，子句之间以 ` · ` 分隔。**切分只认括号外的 ` · `** —— 括号里的 ` · ` 属于 `<annotation>` 的内容（语料里 `sweep · 拆 pin` · `已 Done · 其 deferred 变更集随本 phase 折叠` · `Done（… · 2026-11-15）` 都是附注本身），不是子句界；`‖` 那一形式整格即一条子句。

```
depends-on <target>（<class>：<annotation>）
‖（<annotation>）
```

- **`<target>`** — 本程序的相位号 `P<n>`（可带 `.m` 子相位）。**不设跨程序目标槽**：语料里唯一的两条（`P1` / `P2` 的 `依赖升级与 src 更名程序 P2 ->(sweep · 拆 pin)`）指向一个**已收拢**的兄弟程序，树上没有活的对应项（`sweep` 是那条边的名字与理由的一半，不是目标名；类标不在格里）。回填把这两格改成 `‖（<annotation>）`，附注记下那条依赖已收拢并指向它的决策记录（D8）。为一个个案都已经不存在的形态设槽，等于给不存在的东西留位置。
- **`<class>`** — 闭值集 `hard` · `satisfied`。
- **`<annotation>`** — 非空自由文本：这条边的理由，连同它的出处与日期。**逐字保留** —— 它是这条边理由的唯一家（§3.2），回填不许按文法的字面把它删掉。
- **没有附注的 hard 子句** — 语料里 `P4`–`P12` 那九格的括号内只有类标（`P3 ->(hard)` 这类），理由只写在随本相位退役的图行里（`P3 -> P4 (hard: …)`）。回填把这些理由**搬进格内**：搬的是字节不是裁定 —— 与三条裸 `‖`（`P41`–`P43`）同一条处理，**被删的家如果留着唯一的字节，删之前先搬**。
- **括号形态** — 一律全角 `（）`。语料今天不是一种形态，回填归的是**形状**不是内容：27 行把类标与附注写在同一对括号里（`P13 ->(hard · P13 Design spec 已 Done)` 这类九行 ASCII、`P21 ->（hard · …）` 这类十八行全角）；另有一行 `‖ 无硬依赖（…）· 注册 · issue`、两行 `‖（#<issue> · …）` 不带引导词；还有三行只有裸 `‖`，理由只在被删的图行里 —— 那三条的理由随之搬进格内。附注逐字进 `<annotation>`。
- **两条要专门点名的格**，因为它们迁移后会「合法但说反话」：
  - `P48` 的格写 `‖`（无硬依赖），而同一格的附注声明「硬依赖仅『P47 已 Done』」，图里也确实有 `P47 -> P48 (hard: …)` —— 那条边是这处关系**唯一的结构陈述**。`<annotation>` 是非空自由文本，所以旧格迁移后逐字合法、判据 4 看不见格内自相矛盾。回填按图写成 `depends-on P47（hard：…）`，把 `#557` 与「与 P47 不同面」并进附注。
  - `P39` 是 51 行里唯一两种产生式都不占的一行（`无硬依赖（…）`，没有 `depends-on` 也没有 `‖`）。回填补 `‖`，括号内容逐字进附注。

`‖` 单独出现，不与 `depends-on` 子句混写。一条格可以并列多条边 —— 宪章 `P3` 那一格今天就是一条 `hard` 加一条 `satisfied`，后者带着「deferred 变更集随本相位折叠」这段历史，它必须留下，且**留在格里**：依赖格是这条边理由的唯一家（§3.2）。方向定为 **`depends-on`**，与 plan 的 `DependsOn` 同词 —— 一个词、两份文档。

#### 3.2 其余三件各有去处

边的**理由**不进记录：它与关系的断言是同一句话，住在依赖格里（§3.1）—— 读者要在看到关系的地方看到理由，搬进记录就等于让每一行都变成一次跳转。**执行序整句**删（它是边的拓扑排序，派生视图）；**legend** 删（它是格形状的渲染，不是内容）；**跨程序注记**归决策记录（它是历史，不是关系）。重排的理由同样住在依赖格，加上它指向的决策记录 —— 关系与它的理由合成一处，被删掉的排序句不需要替代者。

#### 3.3 退役的第二份逐处点名

`## Dependency graph` 还有手写的第二份散在消费面上，逐处点名，六处都进本相位的交付范围：

- **消费面字节** — (a) `packages/kairos/skills/cdd-design/SKILL.md` 的章程同步节点写着「four-table sync … issue inventory / phase inventory / dependency graph / version bump + change history」，同文件的 Fail 行挂着 `overall-sync-failed`；`packages/kairos/skills/cdd-spec-writer/SKILL.md` 的 phase-spec 条目把 `Dependency graph` 列进同一句。两处改成退役后的表名**清单**（issue inventory / phase inventory / version bump + change history，不再枚举依赖图），`overall-sync-failed` 这个 token 名不动。**与清单同处一句的计数词也要改**：`cdd-design` 的正文、它的 Fail 行、失败表行各一处，`cdd-spec-writer` 的 phase-spec 条目一处 —— 四处「four-table」在清单从四项掉到三项之后就成了假数，而**数它数的清单分处两个家**，正是本相位要收掉的那种第二份。改成点名清单，不写数。
- **`DOC_FACES.overall`** — (b) `## Dependency graph` 与 `## Rejected approaches` 两条 face 行退役；`## Decision index` 补一条自己的 face 行，`face` 定 `registration`（理由见 §4.1）。`FaceMap.#derive` 对「指向不存在元素的 anchor」是静默跳过，所以漏删不报、漏补在 `gaps()` 里报 —— 两半都要改，靠的是这一份清单。**还有第三半：`### 设计决策留存` 退役之后不许在原地留下。** 留着这个标题的文档（消费者宪章）里，它靠 `FaceMap.roleOf` 的祖先继承落成 `decision` 面（祖先 `## Program charter` 是 `decision`），于是它之下的每一行随即进散文形状文法 —— 本仓决策表里落在非代码段的行内坐标（`cli.ts:1370` 这类）在 `registration` 面下不判，换面之后逐条变成 `line-coordinate` 的 finding。所以迁移必须把这个标题改成 `## Decision index` 并挂上它自己的 face 行。
- **宪章 `## Maintenance`** — (c) 「五表随每 phase 回填」那张清单随之改准：依赖图一项去掉，决策索引一项进。
- **宪章 `## Document scope`** — (d) 这一段里那个节名出现**三处**，逐处改写：排序规则括号里的「`## Dependency graph` 之后的「执行序：」段」删（该段与它一并消失）；同一句的「其余依 Dependency graph 的 hard 边」改成「其余依相位行的依赖格」；下一句末尾「该兄弟程序已收拢，见 Dependency graph」的指针改成指向对应的决策记录。**重排的授权保留，被指的段落换掉**：重排须由该相位的依赖格（连同它指向的决策记录）写出理由 —— 不再有「执行序段」这个被指段落。语料里声明过重排的是**三组**：`P40` 排在 `P39` 之前 · `P41`–`P43` 排在 `P39` 之前 · `P44` 排在 `P39` 之前。其中只有 `P44` 那一格的附注已经持着理由（「排在 `P39` 之前 —— 同 D96『先修后搬』」）；`P40` 那一格写的是 `P38 ->（hard · 门由 P38 交付，缺陷由该门暴露）`，`P41`–`P43` 是裸 `‖`。**两组都没有落在格里的重排理由，但两组的理由住在不同的家，回填不能按同一句处理**：`P41`–`P43` 的理由写在退役的图行里（`P41` · `P42` · `P43` 三条图行各自写着「执行串行，排在 `P39` 之前」连同理由）；`P40` 的理由不在图行里 —— 图里只有 `P38 -> P40` 那条依赖边，重排的理由写在 `## Change history` 的注册行（「执行序上排在 `P39` 之前——`P39` 会重写同一批接缝」），而 `## Change history` 按本条保留、不随图退役。回填把两组各自的理由搬进对应的依赖格（与 §3.1「被删的家如果留着唯一的字节，删之前先搬」同一条），并让格指回它所依据的决策记录。不补，这条授权就成一纸空文。回填后这一段不再有这个节名；`## Change history` 与 `## Issue inventory` 里的历史提及按记录保留。
- **评审判据体** — (e) `packages/cdd-engine/src/docs/judging/criteria.ts` 的 `docCharterAxes`（即 `CRITERIA_BODIES.overall` 渲染进 `cdd review --type overall` prompt 的那一段）要按本相位的形状**整段清查** —— 同一体里不只第 (2) 条，逐句点名：
  - 第 (1) 条今天要求「every phase's Scope names what the PROGRAM gains there」，并把落到代码的 scope 判成 finding —— `Scope` 一列就地换成 `结论`（§2.1），该句改成「每一行的结论说的是本相位为程序挣到了什么」。
  - 第 (2) 条今天逐字要求每一行相位都有依赖图节点、每个节点都有行、每条边标 hard 或 soft 且与该行的 `Dependency` 格相符 —— 改成「每一行都有依赖格，且每个 `depends-on` 的编号都能解析、类标在建制内」，不再要求 graph 节点，也不再要求执行序与边集合互相允许（§3.1）。
  - 第 (3) 条今天要求「each row's acceptance names an outcome a reviewer can decide when that phase closes」—— `Acceptance criteria` 一列就地换成 `记录`（§2.1），索引行里不再有验收格，该句改成「每一行的记录地址给出该相位收口时的结果与证据所在」。

  章程序言与章节形状同批落地，否则退役之后每一次章程评审都会命中一条判定不了的判据 —— **第 (5) 条不动**：判据原文说的是 `the change record`，即 `## Change history`，而本相位不改变更历史 —— 决策索引不是它的对象。以上理由对第 (1) · (2) · (3) 条成立。
- **引擎 README 双语** — (f) `packages/cdd-engine/README.md` 与 `packages/cdd-engine/README.zh-CN.md` 里由 `A charter is judged by charter criteria only` 起头的那一整句（ZH 是「章程只按章程判据判」那一句）跟着判据体**整句改准**，不是只改依赖图半句 —— 同一句还逐字写着两处本相位退役的面：「each phase's scope is a program increment」改成「each phase row's conclusion is a program increment」；「every acceptance cell is decidable when its phase closes」改成「every phase row's record names the outcome and evidence its close can decide」；「the Phase inventory and the dependency graph and the execution order agree」改成「the Phase inventory and its dependency cells and their reasons agree」。ZH 同句三处一并改（结论 · 记录地址 · 依赖格）。这三处正是 `docCharterAxes` 第 (1) · (2) · (3) 条的第二份。同一句还带着第 (5) 条的子句（`the change record records decisions rather than work`），而本相位不改 `## Change history` —— **那半句原样保留，别把它算进要改的三处**。README 家族是字节级消费面，两份成对同步。

#### 3.4 依据是实测的

图与格是同一关系的两个手写家，而它们**互相覆盖不全**：`P4`–`P12` 九格只有类标、理由只在图行里（`P3 -> P4 (hard: …)`）；`P41`–`P43` 三格只有裸 `‖`、理由也只在图行里。反方向同样成立，且**不能按相位区间概括**：`P46` 的图行点名该相位要动的四个面（`run/dispatch` · `run/ledger` · `surface/render` · `docs/kairos/plans/`），而它格里写的是三条 issue 的现场证据；`P44` 的「读数脱钩记账」也只在图行。**所以要逐行读**：每一行都要合并两处的字节，删任一个都会丢掉某些行的内容，回填是**合并**不是二选一。复跑方式：把图的每条边与对应行的依赖格对读，看谁的理由更全。它们不是副本，所以只能靠人同步，而人没同步。这不是「重复所以合并」，是「两个都不是那份权威」。

### 4. 骨架的净减与判据

#### 4.1 声明面的净减与新增

退役的声明元素，逐个点名：

- `## Dependency graph`（required · section）与它的三个 graph 元素：`Hard edge` · `Soft edge` · `Graph legend`。
- `## Rejected approaches` —— **只在 `overall` 的声明里退役**。它在三个注册表里各有声明；`phase-spec` 与 `single-spec` 零改动，理由是被否方案的去向对它们不成立：相位 spec 没有决策账，它自己的 `## Rejected approaches` 就是它的决策记录（本 spec 自己就留着这一节）。`overall` 上它的内容去向一并写死：存量条目按其所属裁定并进对应决策记录的 `## 被否的方案`（一条一地址）；退役声明之后留着这一节，该 `##` 在面图里落成 `unmapped`，`line-coordinate` 的 gap 臂为这个标题报**一条** finding（按标题去重，不是每行一条；它之下的行也不进形状文法 —— `ProseFace.judge` 只判 `decision` 面的行），所以「原地留下」不是选项。本仓实况：本程序的宪章今天没有这一节，回填面为零 —— 计划不为一次不存在的内容迁移立任务。

新增与变换：

- `### 设计决策留存` 由 facet 变换为 table，并为其声明列、行与身份列 token —— 元素槽位定在 `OVERALL` 数组里**紧随 `## Program charter`** 的那一项（`## Decision index` 是 `## ` 节，`SectionOrderInvariant` 取 `## ` 锚点、按数组序给出期望位次；文档里的位置仍是今天这个 facet 所在处，即 `## Program charter` 之后、`## Issue inventory` 之前）。不把它追加到 `OVERALL` 数组末尾，也不照旧 facet 的槽位注册 —— 位次本身是一条判据：旧 facet 的槽位在 `## ` 块之后，照它注册会让其后各节各报一条位次回落。
- `## Decision index` 的 `状态` 格 —— 一个声明元素；`valuePattern` 是 §1.2 三种完整形态的**析取**（三种形态互斥，正则只能是 `|`，不是合取）。合法形状声明在这一个元素上，那是它的**唯一家**；判据从声明取形状、作用在原始格文本上（见下段两分）。
- `## Decision index` 的 `记录` 格 —— 一个声明元素，**两半都要声明**：`refKind: markdown-link` 加承载链接形状的 `valuePattern`（`\[[^\]]+\]\([^)]+\)`），与树里既有的 `Implementation plan cell` 同形。`refKind` 只是标签 —— 判据平面没有 refKind→形状的映射（七个值里只有 `slug-ref` 有专属判据），所以「这一格必须是一条链接」这条形状只能由 `valuePattern` 承载。
- `Phase inventory` 的 `记录` 格 —— 一个声明元素，同两半（`refKind: markdown-link` + 同一个 `valuePattern`）。两条 `记录` 的形状声明在各自元素上，判据从声明取 —— 不把链接正则硬写进判据里（那正是 §4.1 分工要避免的第二份）。
- `## Decision index` 的 presence 是 `recommended`（见 §1.1），`DOC_FACES.overall` 需要它自己的一条 face 行，`face` 定 **`registration`**：决策索引是表格而不是散文面，选 `decision` 会把每一行的 `定案` 与记录地址送进散文形状文法（`line-coordinate` · `live-arithmetic` 一类），那是把「一行断言」当散文判，与 §5 的纪律相反。

**定位面与形状面是两件事**：定位先于判定，所以一条「值在不在形状内」的规则写进元素里就永远红不了。

- **定位面**（元素 + `selector` / `valuePattern`）判「被定位到的那个值对不对」。它天然看不见「值不在形状里」：`Loc.cell` 的 `match` 先过滤候选格，`DomainInvariant` 只判 `carrierNodes` 定位到的节点 —— 一条非法值在被定位的那一步就被挡在门外，永不上报。
- **形状面**（读**原始格文本**的判据）判「这一格的值是否在建制内」。仓里两处先例正是踩过同一个坑才另起一条机制：`ChangeHistoryDateShapeInvariant` 读原始行 `row[1]`，`SectionScopedDomainInvariant.#issueScopedRefs` 循环 `table.body` 的原始格文本 —— 两处都是为了让「不合法」也能被看见。

所以本相位的三条格级规则（`状态` · 决策 `记录` · 相位 `记录`）与判据 1（行格数与表头）、判据 4 的第一半（`Dependency cell`）都属**形状面**：它们判的正是「值在不在建制内」，各由一条读原始格文本的判据兑现（三条格级规则见 §4.2 判据 2/3，行形状与表头见判据 1），**不走元素的选择器**。

这里有一条容易写反的分工，写死它：「形状」与「判」各只有一个家 —— **形状**声明在元素上（`valuePattern` 是它的唯一家，不另抄一份到判据里）；**判**由一条读原始格文本的机制做（它从声明取形状，不看选择器定位到谁）。于是既没有第二份合法集，也没有「形状驱动选择器」那个永不上报的坑。`Dependency cell` 同理：它的声明承载子句文法，判据读原始格文本。`记录` 格与 `FileExistenceInvariant.chainLinks` 的关系见 §2.2，不在这里重写一遍。

frontmatter 一个键都不加。落地后的元素总数从 `declaredRegistries.overall.elements.length` 现读，并把读数写进收口证据 —— 本文档不点数：那个数没有 census 登记面持有它，写进正文就是一条读者既不能复跑也不能反驳的断言。

#### 4.2 六条判据，每条都带反面

每条先写它读的是**形状面**（原始格文本）还是**定位 / 解析面**（`Loc` 定位到的节点与解析结果）。

1. **行形状（列声明）** — 形状面，读**原始行**。机制是一条按表读取行宽的形状判据：照 `ChangeHistoryRowShapeInvariant` 的形状参数化（表名 · 列声明）并对 `## Decision index` 挂上 —— 索引行的格数与列声明一致，缺一格即红；表头本身也是被判的事实 —— 逐字节匹配声明的列序列（`#` · `决策` · `定案` · `状态` · `记录`），换名或换序即红（同形状的先例是 `ChangeHistoryHeaderColumnsInvariant`，它让表头成为一条可判事实）。今天没有一条通用的可挂：既有的那条绑死在 `parsed.tables["Change history"]`（`ChangeHistoryRowShapeInvariant.evaluate` 直接读 `this.changeHistory(ctx)`），`rules.ts` 的规则表里其余行没有一条判表宽。参数化既有那条或新增一条都行（规则表新增一行 —— 规则表的行**不是** §4.1 的声明元素，不进那个元素总数），规格只定「按声明列序列判原始行与表头的形状判据」，不定实现份数。
2. **记录地址** — 两件事分属两面。形状面读**原始格文本**：每行的 `记录` 格必须是一条 markdown 链接（`[<任意名>](<路径>)`），不是链接即红。解析面走既有面加一处扩展 —— `FileExistenceInvariant.chainLinks` 今天只认 `phase.designCell` 与 `phase.planCell`，本相位把相位记录格与决策索引记录格接进它的来源，一处扩展两面共用（`LinkShapeInvariant` 与 `FileExistenceInvariant` 读同一份 `chainLinks`）：声明路径必须解析得到，且不得作为三个文档根的直系条目。合法写法是一条 bare relative path —— repo-root 形式（`docs/kairos/records/x.md`）或文件相对形式（`../records/x.md`），解析顺序先 repo-root、再 doc-dir 相对；前导 `/` · 空格 · URL（`://`）· 尖括号一律拒。反面臂逐条：指向不存在的文件 ⇒ 红；直接躺在 `docs/kairos/{overalls,specs,plans}/` 里 ⇒ 红（原因：直系 `.md` 条目会进 `DocWorld.#scan` 的那一次读层，认不出 `doc-type` ⇒ `discarded` ⇒ 扫描不完整 ⇒ 别的判据静默降级；根的子目录不被那次读层看到，因此不受这条约束 —— 禁的不是整个前缀）；指向根的子目录里的文件 ⇒ 不红；一条合法记录链接 ⇒ 零 finding，同族判据不得为它报红。
3. **状态** — 形状面，读**原始格文本**，机制同判据 1：从元素的声明取合法形状（唯一家），作用在这一列的每个原始格上 —— 值必须是 §1.2 的三种完整形态之一。不拿元素的选择器当判据（否则裸 `superseded` 一个都定位不到，本就无反向臂）。反面两半：非法值 ⇒ 红；`superseded-by D<n>` 的编号不在索引身份列内 ⇒ 红。
4. **依赖目标** — 两半分属两面。第一半是形状面，读**原始格文本**：从 `Dependency cell` 的声明取 §3.1 的子句文法，作用在每一行的依赖格上 —— 每个依赖格的值必须逐子句落在文法内，任一子句越界即红。第二半在解析面：每条 `depends-on` 子句的 P 号指向已注册相位（`Phase inventory` 的行）。
5. **身份列唯一** — 形状面，读**原始格文本**的身份列，机制照树里已有的两条身份腿：`PhaseIdUniqueInvariant` 与 `TaskIdUniqueInvariant` 各对一种文档的身份列判重复，`#` 这条照同一形状挂到 `## Decision index` 上（block）。反面臂：两行同号 `D5` ⇒ 红；`superseded-by D<n>` 的「编号存在」不得因为编号重复了就算成立。
6. **一条裁定一个地址** — 形状面，读**原始格文本**的 `记录` 列：同一路径在索引内出现两次即红。它把 `## Rejected approaches` 里从 ADR 借来的那条结构性质（一条一地址 · 记录可外置）判据化。反面臂：两个决策的 `记录` 格指向同一个文件 ⇒ 红。

判据 2 的解析面落在既有判据上，且只有一条落法：`chainLinks` 今天只认得 `phase.designCell` 与 `phase.planCell`，本相位把相位与决策的 `记录` 格接进同一个 `chainLinks`，并让同族判据对记录链接豁免（§2.2）—— 这是本相位的任务、不是附带。判据 4 的第二半不在这里，它由既有判据兑现（见下段）。

`Dependency cell` 的**声明承载 §3.1 的子句文法** —— 形状的唯一家，与 §4.1 的分工同一条；判据 4 的第一半从声明取文法、作用在每一行的**原始格文本**上（与判据 1/2/3 同一条路）。元素的 `selector` 不承担合法性判定：它今天的前缀正则（`Loc.cell(…, /^P\d+(\.\d+)*\s*->/, 7)`）与退役的箭头文法同形，迁移后的 `depends-on …` / `‖ …` 格一个都定位不到，而定位面本来也看不见「值不在形状里」（见 §4.1 的两分）。放宽 `selector` 换不来这条判据 —— 同一格不能既定位又判形状。

已交付的第二半不是待办：「格内每个编号都要解析」今天由 `CrosslinkInvariant.#overallCrosslinks` 兑现 —— 它对每一行的 `phase.dependencyCell`（`identity/doc-parse.ts` 按列索引读原始格文本，与格文法无关）跑 `#phaseTokens`。这一条指过去即可，不重写、也不列进本相位的任务。

#### 4.3 三条不判

哪句话进索引、哪句进记录（内容）；记录文件叫什么（名字）；目录里有没有孤儿（除非枚举目录）。**一条判据判不了的东西，写成明账，不写成门。**

### 5. 写作纪律

`cdd-spec-writer` · `cdd-plan` 两个 writer 文件，加 `cdd-design` 里两个 writer 节点（`run-cdd-spec` · `run-cdd-charter`）—— 它们的正文写「一行断言、文件解释」：宪章的行断言（身份 · 一句结论 · 状态 · 关系），相位与决策的记录解释。不新增结构性章节 —— 这不是第五个章节，是既有格子的写法。

### 6. 本相位自己注册行的回填

母宪章的 P51 注册行（`## Issue inventory` 与 `## Phase inventory` 各一行）里有几处读数已被本规格作废，下面逐条点名（清单本身即计数，正文不另写数字），它们随本相位交付同批改写 —— 改写的对象是注册句本身，不是把新读数搬进相位记录：

1. 声明元素的净减读数（章程原文写作 `44 → 39`）→ 「从 `declaredRegistries` 现读」（§4.1 已写明验收不复述这个数）。
2. 「`记录` 格复用既有的 `markdown-link`」并称相位记录与 `Design spec` / `Implementation plan` 两格「同形」→ 「装的是既有判据，语料零命中；`Design spec` 格保持 `refKind: none`」（§2.2）。
3. 「状态闭值集且 `superseded` 必带 `superseded-by`」→ 三种完整形态 `accepted` · `deprecated` · `superseded-by D<n>`（§1.2）。
4. 「三个 writer」→ 点名集合（§5：`cdd-spec-writer` · `cdd-plan` · `cdd-design` 的两个 writer 节点）。
5. 「被否方案进决策记录」→ 与 §4.1 同一说法：并进决策记录的 `## 被否的方案`，本仓零迁移。
6. 「理由进相位记录」（注册行 ③ 的括注）→ 「理由留在依赖格内；相位记录不设 `## 依赖` 节」，与 §3.1 · §3.2 同句。

7. 「四处净减」→ 枚举即计数（它的枚举列了五项：`## Dependency graph` + 三个 graph 元素 + `## Rejected approaches`）；改成枚举，不写数。
8. 「四条判据各带成对臂」→ §4.2 交付**六条**（多出「身份列唯一」与「一条裁定一个地址」）；改成「§4.2 的每条判据各带成对臂」。
9. 「实测 8/50 相位的入边对不上」→ 删数：本相位注册之后分母已变，且这种比法没有 census 登记面持有它；改成「图的边与依赖格逐行对读，能读出行与行之间的不一致」（条件 + 复跑方式）。
10. 「字面仅 3% 重合」→ 删数：它没有任何复跑方式，正是 Constraints 拒绝的那种断言；「两个家互不覆盖」由 §3.4 的逐行反例证明，不需要这个数。

注册行是状态，规格变了它就跟着变；不改就是两处各说一套。

### Acceptance criteria

- `overall` 的声明元素 — `## Dependency graph` · `Hard edge` · `Soft edge` · `Graph legend` · `## Rejected approaches` 不再声明；`### 设计决策留存` 变换为 table 并声明列、行与身份列 token，元素槽位定在 `OVERALL` 数组里紧随 `## Program charter` 的那一项（文档里的位置仍在 `## Program charter` 之后、`## Issue inventory` 之前，不照旧 facet 的槽位注册）；`## Decision index` 的 `状态` 与 `记录` 两格、`Phase inventory` 的 `记录` 格各成一个声明元素 —— 元素是形状面判据的落点，判据本身读原始格文本而不是元素的选择器（§4.1 的两分）；元素总数由 `declaredRegistries` 现读并进收口证据，验收不复述这个数
- `## Rejected approaches` 的退役只作用于 `overall`；`phase-spec` 与 `single-spec` 的该节保留；`overall` 的存量条目并进对应决策记录的 `## 被否的方案`（退役后留着该节，该 `##` 落成 `unmapped`，`line-coordinate` 的 gap 臂为这个标题报一条 finding；本仓宪章无此节，回填面为零）
- `## Decision index` — 列 `#` / `决策` / `定案` / `状态` / `记录`，presence `recommended`（骨架发位置、契约不拒缺席；`optional` 与骨架发射互斥），行形状判据只对写了这一节的文档生效；表头逐字节匹配声明的列序列、格数与列数不符即红（由参数化的行形状判据读**原始行**判定，不是靠邻格错位偶然红，换名或换序也即红）；`#` 在索引内唯一（两行同号即红），`记录` 列无重复路径（两行指同一文件即红）；`DOC_FACES.overall` 有它自己的一条 face 行，`face` 为 `registration`
- 决策表回填 — 逐格按 §1.1 的映射落地（`落点` 进记录、`定案` 主情形只留粗体断言且其后正文进记录 `## 为什么`、`D1` · `D4` · `D69` 这类例外行由回填者撰写一次索引断言、原格全文进 `## 为什么`）；回填前先把行形状修成声明的形状（`D93` 一类跨行行并回一行 · 格内裸 `|` 转义）
- `Phase inventory` 新表头 — 逐字节 `| # | Phase | 结论 | Design spec | Implementation plan | 记录 | Dependency |`；`Scope` 换 `结论`、`Acceptance criteria` 换 `记录`，列数与列序不变
- 状态 — 值只取 `accepted` · `deprecated` · `superseded-by D<n>` 三种完整形态（由读**原始格文本**的形状判据判，不靠选择器定位）；第三种形态里的编号必须在索引身份列内存在
- 记录地址 — 每行的 `记录` 格声明一个 markdown 链接（**原始格值不是链接即红**），引擎判它解析得到；指向不存在的文件即红；直接躺在 `docs/kairos/{overalls,specs,plans}/` 里（直系条目）即红，根的子目录不判（原因与界线见 §4.2 判据 2）；一条合法记录链接零 finding —— 同族判据不为它报红；合法写法是 bare relative path（repo-root 形式或文件相对形式，解析顺序先 repo-root 再 doc-dir 相对，前导 `/` · 空格 · URL · 尖括号拒）；落地顺序是先在一份小样上验链（一条相位记录 + 一条决策记录），确认零 finding 之后再批量搬 —— 否则一次整批的哨声会盖住真正的原因
- `Dependency` 格 — 一条或多条 `depends-on <target>（<class>：<annotation>）` 子句，以 ` · ` 分隔，且**切分只认括号外的 ` · `**、括号里的属于 `<annotation>`、`‖` 整格即一条子句（§3.1：语料里合法附注本身就含这个分隔符）；`<target>` 是 `P<n>`（可带 `.m` 子相位），**不设跨程序目标槽**（§3.1）；`<class>` 是 `hard` · `satisfied`；`<annotation>` 非空，理由与出处逐字保留；无硬依赖时写 `‖（<annotation>）`，单独出现、不与 `depends-on` 子句混写，理由留在格内（依赖格是理由的唯一家，相位记录不设 `## 依赖`）；格值落在这一文法之外即红（由读**原始格文本**的形状判据判，形状从 `Dependency cell` 的声明取 —— 声明是形状的唯一家；元素的 `selector` 不承担合法性判定）；每条子句的 P 号不在 `Phase inventory` 内即红；括号形态按 §3.1 的字面量随回填统一
- `## Dependency graph` — 骨架不再生成它，宪章正文不再有这一节，也不再有指向它的排序规则与执行序段；执行序整句、legend、跨程序注记一并消失；`## Change history` 与 `## Issue inventory` 里的历史提及按记录保留，不算违规；六处第二份（两个技能文件 · `DOC_FACES.overall` · `## Maintenance` · `## Document scope` · `CRITERIA_BODIES.overall` 的 `docCharterAxes` 第 (1)(2)(3) 条（第 (5) 条不动，§3.3(e)） · 引擎 README 双语那一整句（结论 · 记录地址 · 依赖格三处））同步改准
- 成对臂 — §4.2 的每条判据各有一条夹具红在反面，且违规串都落在**原始格文本**里：删掉一行里的一格（行形状）· 表头换一个列名（同一判据的第二臂）· 两行同号 `D5`（身份列唯一）· 两个决策的 `记录` 格指向同一个文件（一条裁定一个地址）· `记录` 格写成「见第 1 卷」、指向不存在的文件、直接躺在 doc root 里（记录地址的形状半与解析半二臂）· 一条合法记录链接零 finding（同族判据的豁免臂）· 裸 `superseded` 与悬空的 `superseded-by D<n>`（状态的两臂）· 一条合法 `depends-on` 格零拒绝、一格 `P3 -> P4` 恰一条红、P 号不在相位表内即红（依赖目标的三臂）；同一夹具里的合法行不被同批违规行连坐
- writer 的正文 — `cdd-spec-writer` · `cdd-plan` · `cdd-design` 两节点写「一行断言、文件解释」，且 `packages/kairos/skills/**` 不新增结构性章节
- 本仓宪章 — 决策全部进索引、相位散文全部进记录、依赖格改写完成、执行序整句已删；本相位自己的注册行里的旧读数随本相位同批改写（清单见 §6）
- changeset — `@oscaner-skills/cdd-engine` 与 `@oscaner-skills/kairos` 各一份 `minor`（身份层元素与判据 · 技能文件的计数词），正文含消费者宪章的迁移说明；级别按 D74（消费面可见的字节变化仍是 minor）
- 骨架的行模板 — 一条臂：把 `cdd schema get overall --output skeleton` 生成的整体骨架逐槽填满，然后让**整份契约**判它零 finding。该臂今天可造（生成的骨架当前被引擎判 0 条 finding），而缺了它 §2.1 描述的失败形态在 `pnpm run validate` 上永远是绿的：`SkeletonAssembler.#assertConsumed` 只比对锚点、不比对字节，现成的「填满后过契约」臂只覆盖 phase-spec 与 plan 两支，`overall` 一支都没有
- `pnpm run validate` — exit 0

## Rejected approaches

- **按长度分（只搬长裁定）** 死：长度不是分界线 —— 格里的字远多于一句断言，短的也有；而任何门槛都会让作者为门槛写。统一之后「哪些条要留档」这个不可机判的问题自己消失。
- **`<slug>/` 子目录 + 派生集合相等** 死：地址由行声明之后，文件名自由；为一组名字自由的记录做双向集合相等，就得枚举目录 —— 那让文档判据依赖文件系统目录枚举，而它买到的只是一个孤儿检查。
- **整包引 ADR** 死：ADR 的三件我们不要 —— `Context/Decision/Consequences` 格式（内容判断，门禁不了）、`0001-slug.md` 命名体系（本仓 D 编号按宪章各一套，跨宪章撞号，且命名规范要人维护）、以及「被取代就删文件」（本仓的 D 引用会成悬空）。借的是它的两条结构性质：一条一地址 · 记录可外置。
- **把宪章的散文原地压缩到一行** 死：压缩要有人重新撰写，格里的原文逐字消失；搬家逐字保留，一个字都不用改 —— 与两者文字是否重合无关。
- **让 `emit` 参与记录生成** 死：记录是叙述，不可派生。这里没有可派生的东西，按「派生优先于检查」，这一层门本不该存在。
- **给记录文件加 `slug` 与 `doc-type`** 死：那会让它们成为文档，进 slug 关系、进三个文档根、被文档判据判 —— 它们只需要被一行引用。

## Constraints

- 记录文件不是文档：无 frontmatter · 无 slug · 无 doc-type；只有宪章的行引用它们。
- **记录不得作为三个文档根的直系条目**；`记录` 格指向三个文档根的**直系条目**（直接躺在 `docs/kairos/{overalls,specs,plans}/` 里）即红，住在根的子目录里不判 —— 界线与判据见 §4.2 判据 2。理由：直系 `.md` 条目会进 `DocWorld.#scan` 的那一次读层（每个根只读一层，不递归），认不出 `doc-type` ⇒ `discarded` ⇒ 扫描不完整 ⇒ 别的判据静默降级；根的子目录不被那次读层看到，因此不受这条规则约束 —— 禁的不是整个前缀，记录仍按默认住在三个文档根之外。它由 §4.2 判据 2 守着 —— 一句结论配一条判据，不配一句口头约定。
- 判据只判结构（行形状 · 路径解析 · 闭值集 · 身份存在）；哪句话进索引、哪句进记录是内容，不立门。
- `packages/kairos/skills/**` 的改动只写纪律，不新增结构性章节（消费面纯度）。
- **先声明、后搬语料**：骨架与判据先落，本仓宪章的回填随其后，且回填顺序是「先修形状，再搬内容」—— 没有行形状的格子上装不了任何判据。
- 不引入文件名格式，不引入目录枚举。
- **changeset 随交付**：本相位改的是 first-party 包的消费面字节 —— `packages/cdd-engine` 的 `docs/identity` 元素声明（五个退役 · 新列/行/身份 token · 两格 `记录`）· `docs/judging` 的判据体（`docCharterAxes` 里本相位点名的那三句）与 §4.2 六条判据里需要新机制的那几条（按名字点：行形状 · 记录地址 · 状态 · 依赖目标 · 身份列唯一 · 一条裁定一个地址 —— 不写份数，判据 1 已明写「不定实现份数」）· 一个新 refKind；以及 `packages/kairos` 两个技能文件：同步清单各删一项（不再枚举依赖图）+ 那四处 `four-table` 计数词改成点名清单。按 `AGENTS.md` 的完成判据与同程序各相位的先例，两包各一份 `minor`，正文写清「消费者的旧宪章怎么写才算合规」（记录要怎么挂、旧标题怎么改名），不写迁移工具。
- **本规格及后续文档不以活计数的算式立论**：一个数没有 census 登记面持有它，就是一条读者既不能复跑也不能反驳的断言。要说条件就写条件加复跑方式；要说总量就从登记面（`declaredRegistries` 一类）现读，写进收口证据，不写进正文。
- `docs/kairos/**` 仍是中文；`packages/kairos/skills/**` 与生成的骨架仍是英文主源。
- **落地顺序**：`chainLinks` 的来源扩展先落，然后**先在一份小样上验链** —— 一条相位记录 + 一条决策记录，两者各一条 `记录` 链接 —— 确认零 finding 之后再批量搬。该面在语料上零命中，从未对真实文档跑过；一次整批的哨声会盖住真正的原因。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-03 | 初稿（本会话撰写 · D110）：决策与相位记录外置（地址由行声明 · 名字自由 · 只判解析得到 · 孤儿不判）· `### 设计决策留存` 升为 `## Decision index`（状态闭值集 + `decision-id`）· 相位记录与既有两格同形 · `## Dependency graph` 与 `## Rejected approaches` 退役 · 依赖方向定 `depends-on` · 执行序整句删 · 一条纪律（一行断言、文件解释） | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.2 | 2026-12-03 | 评审 1 的全部意见落地：删除正文全部对活计数的算式，改为「条件 + 复跑方式」，并把它写进 Constraints · 记录格不得位于三个文档根之下，并入判据 2 的第二臂 · 决策表逐格列映射与回填前的形状修复 · `Phase inventory` 新表头逐字节定死 · `## Decision index` presence 定 `optional` 并写明适用范围 · §2.2 改为「复用既有判据、接一个新来源」 · 状态格改为三种完整形态（`superseded-by D<n>` 同一格）· 成对臂补上行形状与「两半」 · `## Dependency graph` 的四处第二份进交付范围 · 依赖格改为子句文法 · writer 点名集合不写数量 · `## Rejected approaches` 的退役限定在 `overall` | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.3 | 2026-12-03 | 评审 2 的全部意见落地：退役清单扩到六处并点名 `CRITERIA_BODIES.overall` 的 `docCharterAxes` 第 (2) 条与引擎 README 双语那句 · `## Rejected approaches` 的内容去向定死（并进决策记录 `## 被否的方案`，本仓零迁移）· 声明面补上三条格级元素 · `## Decision index` 的 face 定为 `registration` 并写明理由 · 依赖格的 `‖（无硬依赖：<理由>）` 两处统一 · `Dependency cell` 的 `selector` 与 `valuePattern` 同批改，已交付的编号解析改为「指过去」· 新增 §6 收拢本相位自己注册行的五处回填 | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.4 | 2026-12-03 | 评审 3 的全部意见落地：定位面与形状面分家 —— `Loc.cell` 的 `match` 先过滤候选、`DomainInvariant` 只判定位到的节点，于是三条格级规则与判据 1 改由读**原始格文本**的形状判据兑现，`valuePattern` 不再当判据，`状态` 的形态集改为析取 · 判据 1 点名参数化的行宽形状判据（照 `ChangeHistoryRowShapeInvariant` 的形状）· `docCharterAxes` 的清查由第 (2) 条扩到 (1)(2)(5) · 依赖的理由只有一个家（依赖格），相位记录不设 `## 依赖`，记录标题集在 §2.3 一次声明 · `## Document scope` 的三处节名逐处改写，验收口径改成可判条件 · 留下的章节改写 gap 机制（未安置标题一条 finding，非每行一条）· §2.1 的「命中极少」测量删掉，改成压缩与搬家的结构对比 · `记录` 槽位补写为 facet 的槽位 | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.5 | 2026-12-03 | 评审 4 的全部意见落地：记录格的解析面收成一条路（接进既有 `chainLinks`），并写明同族判据必须豁免记录链接 · `docCharterAxes` 的清查补第 (3) 条，引擎 README 那句整句重写（带 scope 与验收格两处退役面的半句一并改准）· §6 补「理由进相位记录」这一处相反的读数，「五处」改成清单即计数 · `定案` 映射补例外面（`D1` · `D4` · `D69` 由回填者撰写一次索引断言）· 依赖格只作落点、判据读原始格文本（定位面不再判值）· 判据由四条扩为六条（身份列唯一 · 一条裁定一个地址），判据 1 兼判表头换名换序 · 文档根禁令收窄到直系条目并改正它给的理由 | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.6 | 2026-12-03 | 评审 5 的全部意见落地：`## Decision index` 的元素槽位定在 `OVERALL` 数组里紧随 `## Program charter` 的那一项（位次本身是判据，照旧 facet 的槽位注册会让其后各节各报一条位次回落，文档位置不变）· Constraints 里那条禁令的操作半句收窄到三个文档根的直系条目，与 §4.2 判据 2 同句 · §1.1 补 `状态` 的填法（默认 `accepted`，只有裁定本身被推翻才写后两种形态），§1.2 把「搜『作废』」降级为搜索点并点名为子项作废的活裁定 · 判据 2 的机制句改成「既有面加一处扩展」（`chainLinks` 的来源接两处，两面共用），补 bare relative path 的合法写法与解析顺序 · 记录的目录 `docs/kairos/records/` 标为写作约定、不成判据 · 验收补落地顺序（先在小样上验链再批量搬） | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.7 | 2026-12-03 | 本会话补落一条落地顺序（**先一条相位 + 一条决策的小样验链，再批量搬**）。它是本会话裁出的决定、没有任何评审点过，却被写进了上一轮的裁定文件 —— 修复轮丢了它，只因为本会话回头核了一遍才发现。据此定下一条界线：裁定文件只装「评审点了名的缺陷 + 作者对它的裁定」，作者自己裁出的决定由作者另起一次提交落，不塞进任何一轮的输入 | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.8 | 2026-12-03 | 本会话自查抓到一处内部矛盾并亲手改：§4.1 一边把 `状态` 的 `valuePattern` 声明为三种形态的析取，一边写「不拿 `valuePattern` 当判据」——那让合法形状有了两个家（声明一处、判据一处）或一个死声明。改成一条分工：**形状声明在元素上（唯一家）· 判由读原始格文本的机制做（从声明取形状、不看选择器）**；判据 3 与判据 4 的第一半同步改准 | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.9 | 2026-12-03 | 评审 6 的全部意见落地（本会话亲手改）：**依赖格文法重写** —— 理由有槽（`<annotation>` 非空、逐字保留）、目标含 `跨程序 <name>`、类标闭值集 `hard`/`satisfied`、括号一律全角；并改正「语料写 ASCII `(hard)`」这个假陈述（27 行把类标与附注写在同一对括号里，另有四种不规则形，回填归形状不归内容）· `four-table` 那个计数词四处一并改（数它数的清单分处两个家）· `### 设计决策留存` 退役后不许原地留下（祖先继承 `decision` 面 ⇒ 每行进散文形状文法 ⇒ 行内坐标逐条红），迁移必须改名并挂自己的 face 行 · §4.2 末段的 v0.4 残留删掉，与 v0.8 的「形状声明在元素上、判由读原始格文本的机制做」对齐 · 补上「每条决策都有记录」（由 `记录` 列声明 + 判据 2 的形状半兑现） | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.10 | 2026-12-03 | 评审 7 的全部意见落地（本会话亲手改）：**切分规则**写死 —— 只认括号外的 ` · `，括号里的属于 `<annotation>`（语料里 13 条附注本身含该分隔符）；**九条无附注的 hard 子句**（`P4`–`P12`）的理由从被删的图行搬进格内（搬字节不搬裁定）· **撤掉跨程序目标槽** —— 语料里唯一两条指向一个已收拢的兄弟程序，树上没有活的对应项，回填改成 `‖` 并指向 D8；§3.4 的方向写反了：图与格**互相**覆盖不全（九格只有类标、三格裸 `‖`；反过来较晚相位的格有完整理由而图行只写 `‖`），所以回填是合并不是二选一 · `docCharterAxes` 第 (5) 条管的是 `## Change history`，本相位不动它 —— 从清查清单撤下，(f) 里那半句改成「保留、不算进要改的三处」 · §6 补两个计数词（「四处净减」的枚举实列五项 · 「四条判据」实交付六条）· §1.2 的证人列删掉 `D21`（那一行没有那个词），并写明清单从树上读来、可复跑 | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.11 | 2026-12-03 | 评审 7 的签收轮：七条裁定逐条核过树上字节，其中两处验收格仍与正文各说一套，只动这两处 —— `Dependency` 格那一行去掉已撤掉的跨程序目标槽，并把 §3.1 的切分规则写进这一行（只认括号外的 ` · `，括号内的属于 `<annotation>`，`‖` 整格即一条子句）；`## Dependency graph` 那一行的第二份清单把 `docCharterAxes` 第 (5) 条撤下，与 §3.3(e) 的「第 (5) 条不动」同源 | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.12 | 2026-12-03 | 评审 8 的全部意见落地（本会话亲手改）：§3.4 撤掉「按相位区间概括谁更全」的说法，改成**逐行读**，并把两处已验证的反例写进去（`P46` 的图行点名四个面、格里没有；`P44` 的读数脱钩记账只在图行）· §3.1 补两条要专门点名的格：`P48` 的格写 `‖` 却在附注里声明硬依赖（图里有 `P47 -> P48 (hard)`，回填按图写成 `depends-on`）· `P39` 是唯一两种产生式都不占的一行（补 `‖`，内容进附注）· 补 changeset 义务（两包各一份 minor，正文含消费者宪章的迁移说明）· §6 补两处计数词（`8/50` 与 `3%` 两处无 census 面的断言删数，改成条件 + 复跑方式）| Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.13 | 2026-12-03 | 评审 9 的全部意见落地（本会话亲手改）：`## Document scope` 的重排**授权保留、被指段落换掉** —— 重排须由该相位的依赖格与它指向的决策记录写出理由，两处已执行的重排（`P40` / `P41`–`P43` 排在 `P39` 之前）的理由补足进格，否则授权成一纸空文 · changeset 句里两处无名计数改成点名（判据按 §4.2 的名字点、不写份数；kairos 那半是「清单各删一项 + 四处计数词」）· §2.1 补**第三份副本**：骨架的行模板（`SkeletonAssembler.#phaseTable`）与列声明、宪章表同批改 —— 否则骨架教的形状与它自己那扇门相反 | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.14 | 2026-12-03 | 评审 10 的全部意见落地（本会话亲手改）：两条 `记录` 格**两半都要声明**（`refKind` 加 `valuePattern`，与既有 `Implementation plan cell` 同形）—— `refKind` 只是标签，判据平面没有 refKind→形状的映射，链接形状只能由 `valuePattern` 承载 · §3.3(d) 的读数改正：重排是**三组**（`P40` · `P41`–`P43` · `P44`），只有 `P44` 那一格已持理由，另两组的理由都不在格里、回填须补进格（原句对同一事实给了相反的两句话）· 验收补一条骨架臂：把生成的 `overall` 骨架逐槽填满后让整份契约判它零 finding（`#assertConsumed` 只比锚点不比字节，现成的臂只覆盖 phase-spec 与 plan） | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.15 | 2026-12-03 | 评审 10 的签收轮（cdd:docs-fix）：三条裁定逐条核过树上字节 —— 两条 `记录` 格的两半已声明（`Implementation plan cell` 同为先例）· 重排读数已改成三组 · 验收已有骨架臂，三处均不改；只改一处：`P40` 的重排理由不住被删的图行（图里只有 `P38 -> P40` 那条依赖边），它写在 `## Change history` 的注册行里，故那句改成两组各表其家、回填仍各自搬进依赖格；v0.14 行里那半句一并改正 | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.16 | 2026-12-03 | 计划评审 2 的第 3 条打中规格本身：`## Decision index` 的 presence 从 `optional` 改成 **`recommended`**。`Projector#projectDocSkeleton` 只为 `required` 与 `recommended` 生成槽位，`SkeletonAssembler.#assertConsumed` 对探到未注册的槽位当场 throw —— 所以「optional」与「让骨架发射这一节」互斥，二者只能取一；`recommended` 的定义正是我们要的两半（骨架显示位置、契约从不拒绝缺席）。三处同步改：§1.1 · §4.1 · 验收 | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.17 | 2026-12-03 | 评审 11 的全部意见落地（本会话亲手改）：撤掉 `decision-id` 这个 refKind（`RefKind` 是标签联合，`phase-id` 的存在判定住在 `CrosslinkInvariant`，判据平面只有一个成员有专属判据）—— `superseded-by` 的存在性改为**一条判据**读状态格、查索引身份列，不走形状面正则；§1.2 补明账：`deprecated` 与 `superseded-by` 在本仓语料今天没有实例（最接近的 `D95` 仍取 `accepted`，死的是它写的形态、不是它的注册），并加第二个搜索点（标题写着「重裁定」的行）；验收的 `Dependency` 格一行与 §4.1 的分工对齐（只有 `selector` 不判，`valuePattern` 是形状的家） | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
