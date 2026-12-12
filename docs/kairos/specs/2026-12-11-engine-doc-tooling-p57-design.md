---
title: P57 判定规则面的散文/结构边界
doc-type: phase-spec
date: 2026-12-11
slug: 2026-12-11-engine-doc-tooling-p57-design
program: 2026-10-10-engine-doc-tooling
author: 编排者（cdd-design · 本文件由编排者在本次会话内撰写）
---

## Design

本相位把「哪些判断可以机械做」这条线一次画完。它承接 `#661` 的三轮讨论与共识评论，以及本会话 grilling 的四裁；范围是全部登记项（两条形门 · 它们独占的 slice · 坐标纪律 · 一条结构替代 · 四条散文词规则 · 骨架单语（§3.2 · §3.3）· 父 charter 的两个预存红），不留已知债务。判据一句话：**引擎只判骨架与模板面；散文的真伪与写法由阅读面判；散文里的词若要产生判据，那个词必须在声明面登记过。**

父 charter（`docs/kairos/charters/2026-10-10-engine-doc-tooling-charter.md`）的登记已随 v6.10 / v6.11 / v6.12 / v6.13 落地（Issue 行 + Phase inventory 的 P57 行的 ①–⑥），本相位是增量：它不新开程序，也不重排任何已闭合相位。

本文按条件写：除 `## Change history` 的行（它们是历史，不陈述条件）之外，每一句说的是交付后必须成立的形状；交付前的样子只在两种位置上出现 —— 以「交付前」明写的前提（引出它的那条条件正是它的去处），以及退役清单里以「退役」/「删掉」陈述的动作（说的是删什么，不是建什么）。每一处判据给 pin，不给行号 —— 本文自己受它主张的纪律约束。波次归计划，本文只给范围与判据。

### 1. 坐标：从判据降为视线

#### 1.1 引擎不再解析 `path:firstLine-lastLine`

判据点有两处，都是交付前的事实：`packages/cdd-engine/src/docs/judging/shape-rules.ts#PathForm` 的 `firstLine` / `lastLine` 字段没有任何读者，而 `PathShape#pathOf` 唯一的判据消费者是 `docs/judging/invariants.ts#SingleCreateInvariant#declared` —— 它是 `Files` 行的准入。

交付的条件是四条：`PathForm` 只留 `path`；`pathOf` 不再回答「第几行」，只回答「这个 token 是不是一个位置」；坐标的剥离由 `PathShape` 上一个**只管坐标后缀**的 erasure 承担（剥掉 `:<first>[-<last>]`，其余字节原样），**不与 `normalize` 合并**；`FileDeclarations#ofLine` 写进 `FileDeclaration.path` 的 token 走那一处剥离、不经过 `normalize`，准入与 claim 键因此读同一个 token。

**字段的契约随剥离一起改口。** 这条条件让 `#ofLine` 成为唯一剥坐标的地方，而交付前 `FileDeclaration#path` 的注释把剥离划给判据（「as written —— shape filter 是判据的事，不是读者的事」）—— 两者不能再并存，注释随剥离一起改口。交付后注释写它真正的契约：token 是写入 `normalize` **之前**的原文，只少了坐标后缀 —— 即「as written, minus the coordinate」，读者既不声称自己原样传递，也不承担 `normalize` 的两件事。一个消费方若想从 `path` 恢复坐标，它读不到；这是本节声明的后果，不是遗漏。

**为什么两处 erasure 不合并。** `normalize` 的两个 erasure 是**链接面**的散文归一（前导 `./`、尾部 `/`），读者是 `relOf` 那一族；尾部 `/` 在那里是散文，在 `Files` 面却不是 —— 它是 slice 的拼法，`SingleCreateInvariant#sliceOf` 靠它认出一个 slice，而 `pathOf` 正因「没有扩展名」将它拒掉。把坐标并进 `normalize` 会连同这一格一起抹掉：`docs/adr/` 归一成 `docs/adr`，既过不了 `pathOf`（无扩展名，也没有 `/` 后带扩展名的后半段）又过不了 `#sliceOf`（尾部 `/` 没了），于是每一条 slice 主张都在准入处被静默丢掉 —— 本节要关的失明，正好在声明值域唯一不带扩展名的 token 形上复现。所以坐标剥离只剥坐标，`normalize` 保住它的两件事，两者各有一个名字、各有自己的读者。

**剥离而不是拒绝。** `Files` 行有两个面，本节分开说：**准入**是 `SingleCreateInvariant#declared` 的两个析取式 —— `pathOf(token) !== null`（路径形）或 `#sliceOf(token) !== null`（slice 形）—— 两个都是声明值域的一部分，少写后一个就复现上一段的那条失明；**主张**是 `#claimSets` 按 `FileDeclaration.path` 记的那一笔。把带坐标的 token 判成非路径，会让 `- Modify: cli.ts:41` 连准入都过不去 —— 写一个行号就换来 `single-create` 的静默失明；而只修准入、不修主张键，那一行能准入却与 `- Create: cli.ts` 分属两个键，创建晚于声明的臂照样看不见。键与准入同源，才把「一个 channel 换成另一个」这条换法也关掉。同一条理由也是 `ReferenceTable` 的边界：它读 `path#segment` 的存在性，不读坐标，见 §1.2 的禁令。

**为什么这个判据没有正确的调用方。** 判区间要与树比，而比之前要先答两件文档判定面拿不到的事：该行的动词（`Create:` 的文件尚不存在），以及树此刻的内容。于是 `Create:` 行上的区间**没有指称** —— 一个不存在的指称无法分级：它不是对，也不是错，是尚未成立。这条事实使「扫描区间是否包含符号」在 plan 上不可能正确，禁令因此不是风格偏好，是判据不存在。

#### 1.2 两条形门与它们独占的 slice 一并退役

退役清单是一个整体，缺任何一项都会留下半个机制：

- 两条行：`docs/judging/rules.ts#RULE_REGISTRY` 的 `line-coordinate` 与 `live-arithmetic`。
- 两条实现：`docs/judging/invariants.ts#LineCoordinateInvariant`、`#LiveArithmeticInvariant`，连同它们的模式表 `invariants.ts#LINE_COORDINATES`、`#LIVE_ARITHMETIC`。
- 只为它们存在的行走面：`invariants.ts#ProseLines`、`#ProseWalk`、`#ProseFace`，它的零候选臂 `#ProseFace#gaps`，以及它导出的行类型 `invariants.ts#ProseLine`（读者只有 `ProseLines.of` 与内部的 `ProseLineRecord`）与 `docs/index.ts` 的对应导出 —— 行走面删了而类型还导出，留下的就是没有读者的公开 API。
- 面表本身：`docs/identity/registry.ts#DOC_FACES`、`#FaceMap`，`registry.ts#HEADING_ANCHOR`（只有 `FaceMap#gaps` 读它），`docs/identity/types.ts#DocFace`，以及 `docs/index.ts` 的对应导出（面表的 `record` / `registration` 两族本就没有读者）。
- 面表的两条声明类型：`docs/identity/types.ts#DocFaceEntry`（`DOC_FACES` 的 `Record` 类型，以及 `FaceMap#derive` 与 `FaceMap#gaps` 两个默认参数，是它仅有的读者）与 `docs/identity/registry.ts#FaceRow`（只有 `FaceMap` 读它）。一行注销而类型留着，留下的是没有读者的公开 API —— 下一个读者分不出它是活的还是死的。
- 派发面的同批一句：`packages/cdd-engine/src/surface/render/templates.ts#MODE_SHELLS` 里「Written shape」那一条把两条规则讲给子代理听的句子 —— 门删了而 prompt 还在教，等于让作者照一个不存在的判据写。
- 它们的 pins：判据面的行断言、面表的行断言、两条规则各自的夹具，以及**派发面 prompt 的那条断言** —— `packages/cdd-engine/src/surface/render/__tests__/render.test.ts` 用 `toContain` 钉住 docs-fix band 里两条 rule id。删掉 `MODE_SHELLS` 的「Written shape」句子会红这一条，而它不在前几项里；交付时把它**反过来**写成对 `MODE_SHELLS` 与 docs-fix band 的零出现读，而不是删掉 —— 一个被删掉的字符串字面没有编译器为它报红，句子就还能被悄悄加回来。**这条臂的针从零件拼出**（`["line", "coordinate"].join("-")` 这一形，pin 住的仍是那两条 id），于是验收那条整树零读不必为它开一个例外：扫面里没有豁免文件，退役的 id 在任何一处重新连着写出来都仍会被读到，而这条臂照样红在 band 与 `MODE_SHELLS` 上。
- 一条**合成**的声明：`packages/cdd-engine/src/surface/commands/__tests__/check.test.ts` 里 `rowOf("line-coordinate")` 自己拼出一行声明 —— id 是一串字面，从不查 `RULE_REGISTRY`，所以它既不随注册表变红，也不在退役后消失，而是把退役的 id 一直印在 checked 面上。交付时那一行改取一条活的 id（或把 yield 断言挪到 `change-history-date-shape`）；这是一条存活面，不是一条 pin，理由与上一条同一个：被删掉的字面没有编译器为它报红。同一个文件族的 `docs/identity/__tests__/identity.test.ts` 里还有一处把 section 的散文说成「falling through to line-coordinate」的注释 —— 它描述的是退役**前**的行为，同批改掉。
- 判据 slice 的模块头：`docs/judging/invariants.ts` 的模块头把那两条 id 写在 doc-scope 家族里（`the shape gate — line-coordinate · live-arithmetic · change-history-date-shape`）—— 门删了而头注释还在教，与 `MODE_SHELLS` 那句同一类，同批删掉两个 id、只留 `change-history-date-shape`。

`#ProseFace#gaps` 不搬家。交付前它报两个落位：一个没有任何 face 认领的 heading（任何层级），以及落在第一个 heading 之前的正文（`(document head)`）。面表退役带走的是第一个落位的**面表写法**（`FaceMap` 的 `role` 分类），不是那半个判决：§2.1 的规则接住两个落位 —— 一个没有任何已声明祖先认领的 heading（任何层级），与落在第一个 `## ` 之前、没有 section 认领的正文。两个落位是同一个结构判决，删掉后半个（或前半个）等于用散文的名义丢掉一条结构判决。

**禁令：不得以任何形式重建这条判据。** 具体点名一处最容易走回头路的地方：`packages/cdd-engine/src/run/advance/reads.ts#ReferenceTable` 保持 `path#segment` 的**子串存在性**读法，不得扩成「符号是否落在所引区间内」的窗口校验 —— 那是同一个判断换上结构的外衣，而且会把评审的 warn 档偷升成硬门。

#### 1.3 坐标在评审面分档

纪律的唯一默认是 pin：一个事实指向一处，模块级符号写 `<path>#<SYMBOL>`，类成员写 `<path>#<Class>#<member>`；坐标只是视线，永远不是断言。允许面按文档类型切：

- **plan** —— 允许、可选、只作视线；**从不判准确性**。存在性按该行的动词判：`Create:` 路径已在树上即 blocker，`Modify:` / `Delete:` / `Test:` 路径不在树上即 blocker。
- **spec** —— 写作时避免；出现即一条写作观察，由 docs-fix 删；**永不判准确性**。理由是 spec 定方向与设计决策，行号是它不拥有的实现细节。
- **charter / record** —— 不写。它们是耐久面：坐标在下一个读者经过之前就已过期。charter 轮确实经过 charter（`branches/charter.md` 服务的就是这个类型），但它对 charter 的每一处改动都经登记行与变更登记表，从不经一个坐标 —— 所以这一档的理由不是「没人读」，而是「读了也不该跟指针」。

符号不在即 blocker，与文档类型无关 —— 那是 pin 的失败，不是坐标的失败。区间漂移按一条阅读问题判：跟着这个指针走，还落不落在这句话声称的那一处。落不到、且本轮本来就在改这份文档 → warn 进 carrier（欠一条 disposition）；落不到、而本轮只是读过 → 报告里一条 observation，不进 carrier。`Create:` 行上的区间不判（§1.1 的无指称）。

落点是四个 branch 各写自己的类型（`branches/plan.md` · `branches/phase-spec.md` · `branches/single-spec.md` · `branches/charter.md`）：`spec` 一档同时管 `phase-spec` 与 `single-spec`，两条 branch 写同一条纪律，没有哪个类型拿不到坐标规则；主 `SKILL.md` 只留指针。

**分档不写进 claim-shape 的 bullet。** 两个 writer（`cdd-spec-writer` · `cdd-plan`）的 `pin` / `count` / `narrative` 三条被 `packages/kairos/tests/claim-shapes.test.ts` 的孪生臂钉成逐字相同 —— 空行、导语与三条 bullet 一起比 —— 按文档类型分叉这三条就红那条臂，而这条臂是本节继承的不变式，不是本节可以分掉的东西。所以 `pin` 与 `narrative` 里被退役的 `line-coordinate` 反引号从两个文件同批消失（一处措辞，两处同字节），`RULE_IDS_BY_SHAPE` 的 `pin` 与 `narrative` 两项改成空集（映射臂要求那一行只点这个集合里的 id）。分档落在四个 branch，加上每个 writer 的非 claim-shape 正文 —— 包括 `cdd-plan` 的 Citations bullet（「shape gate 在 plan 的决策面对散文 `path:line` 的拒绝与 spec 面一样」），它不在这三条之列，随本节改口。

### 2. 丢掉的结构判决

#### 2.1 未声明的 heading 由一条结构规则接住

新规则 `declared-section`，实现 `docs/judging/invariants.ts#DeclaredSectionInvariant`，行落 `docs/judging/rules.ts#RULE_REGISTRY`。**这一行带齐结构邻居（`presence` / `section-order`）的四格**：`docTypes: "all"` · `severity: "block"` · `seat: ["dispatch", "close"]` · `skipWhenClosed: false`。后两格是消费面看得见的：`severity` 决定违规是否拒轮（`block` 让 `check` 退非零），`skipWhenClosed` 决定闭档文档是否仍判 —— 这一行判闭档文档，正因如此，退役的两条 yield 行消失后没有替代行。**id 与实现的 `name` 是同一个字面，逐字相等，没有派生**：`Invariant.name` 的契约是「finding 的归属标签，逐字为规则 id」，每一行都写一个 kebab 字面（`readonly name = "presence"`），注册表的测试也断言 `name === id` —— 所以这一行写 `readonly name = "declared-section"` 与 `id: "declared-section"`，而不是把实现名 kebab 化。这个字节是消费面看得见的：`check` 把它印成 `rule-id@field: message`。

规则本体两条，同一种关系 —— 「这段结构有已声明的 section 认领吗」：**一处是每个 heading 节点都得有一个已声明位置接受它、或接受它的某个祖先；另一处是第一个 `## ` 之前不得有正文** —— 落在那里的结构没有已声明 section 认领它，这正是退役的零候选臂报的那两个落位。**前半不按层级收窄**：一个落在第一个 `## ` 之前、没有任何已声明祖先的 `### Foo` 与同位置的 `## Foo` 是同一个判决，收窄成 `## ` 层级就把它漏掉 —— 退役的臂在这两种拼写上各报一条，任何一个层级因此都不失去这条判决。**被判的集合与判定用的注册表是两件东西**：两半各自从树上取候选 —— 前半的候选是**文档自己的 heading 节点（任何层级）**（`docs/grammar/markdown-tree.ts#MarkdownTree#headings`），后半的候选是**第一个 `## ` 之前的正文块** —— 那片 block 节点整体算一个落位，与退役的 `(document head)` 同形（两者都经 `docs/grammar/markdown-tree.ts#MarkdownTree` 读），heading 行归前半，同一个 heading 不会被两半各报一次 —— 而声明面只提供谓词的注册表入参；把候选集从 `declaredRegistries` 的 anchor 集算出是个恒真的写法（每个已声明 anchor 都被自己接受，未声明的 heading 根本进不了候选），那样写成 perturbations 时违规臂永远跑不出来。**零候选因此是两半同时为空**：既没有 heading 节点，也没有第一个 `## ` 之前的正文；只空一半时另一半照样产生候选 —— 一份剥掉全部 heading 的文档没有前半的候选，它的整个正文构成后半的那一个落位（退役的 `line-coordinate` 在这种文档上报一条 `(document head)`，`declared-section` 报同一片正文）。读的是树的 heading 与块节点，不是原始行：围栏代码块里引用的 `## ` 样本是散文，不是结构。

三条规则各守一面，互不重叠：`presence` 判「声明的面缺了」，`section-order` 判「已登记的面顺序错了」，`declared-section` 判「这段结构没有已声明的 section 认领」—— 多出来的 heading（任何层级）与第一个 `## ` 之前的正文都是这一面的违例。

**「已声明」用解析面既有的那处比较，不是等值比较。** 判「这个 heading 有没有已声明的 section 认领它」，解析面早有那个回答者：交付前它是 `docs/identity/doc-parse.ts#DocParser` 上一个私有成员 `#declaredSection`，交付后它是同一处比较的共用读者 `docs/identity/doc-parse.ts#DocParser#headingClaimed`（签名 `(registry, heading, ancestors)`）—— 它经 `DocParser#headingMatches` 判一个已声明位置，一个 `RegExp` 位置按字面测这个 heading，一个字符串位置接受它自身**以及以它开头的 heading** —— 而 `sectionsOf` 正是调这个回答者（传空的祖先链）决定哪些 rank-2 heading 是 section。新规则读同一个回答者（交付前那处私有比较提成结构判据与解析面共用的一个读者），对这个 heading 自己与它的祖先链各问一次，于是「解析面认这个 heading 是 section」与「`declared-section` 认它已声明」不可能分叉；另立等值比较就会造出这对答案，而两者都声称自己判的是「这个 heading 声明过没有」。

**「已声明」还带位置自带的那一格：它的 `from` scope。** 上一段问的是「谁认领这个 heading」（它自己或它的某个祖先被一个已声明位置接受），这一格问的是另一件事 —— 接受它的那个位置自己声明从哪一段结构起算。一个已声明位置接受一个 heading，要两件事同时成立：`DocParser#headingMatches` 按 `match` 认它，**且这个 heading 的祖先链到达该位置的 `from`**（`from: "root"` 恒满足 —— `sectionsOf` 走的都是 rank-2 heading，祖先链只有文档根，它的答案因此不变）。只读 `match` 会放过一整个落位：`docs/identity/registry.ts` 里 `Constraint delta sub-heading` 那一行的 `match` 是 `/^### /`、`from` 是 `## Constraints`，单读 `match` 就接受**任何** `### ` heading —— plan 正文开头一个 `### Foo` 于是答「已声明」，而退役的 `line-coordinate` 交付前在那一行上正报一条，新规则接手的第一天就会把它丢掉。带 `from` 的 heading 行不止这一条（phase-spec 的 `### N. group heading` 与 `#### N.M item heading` 各在 `## Design` 之下），所以 `from` 是这条回答者的通用一格，不为一处特例而加。回答者因此要拿到这个 heading 的祖先链，而不只是一个裸的标题文本：`from` 那一格读的就是祖先链，只有标题文本的入参答不出它（`sectionsOf` 那一支传空的祖先链，它的候选全在文档根下）。

`## Constraints and caveats` 是这条回答者的一个落点：`## Constraints` 这个字符串位置接受它（`DocParser#headingMatches` 对字符串位置接受该字面本身**以及以它开头的 heading**），所以它的内容仍归 `## Constraints` 的既有判据判，`declared-section` 对它沉默。`section-order` 的定位是另一件读法 —— `docs/judging/invariants.ts#SectionOrderInvariant#registryAnchorFor` 只用 anchor 自己的 `valuePattern` 认 heading（按前缀认的那一支只在 anchor 拿不到 slice 时生效，而已声明 anchor 都拿得到），所以 `## Constraints and caveats` 不落在它的顺序序列里，它也就不为这个 heading 报顺序。

**沉默不是豁免：`domain` 仍然拒这个 heading。** 同一个 anchor 的 `valuePattern` 是精确的 `^## Constraints$`，而 `DomainInvariant` 的落位是 heading 那一行本身 —— 本相位不动这一支，于是交付后 `domain` 在 `## Constraints and caveats` 上照样报一条 block finding（`value outside the declared domain`）。所以沉默是**逐条规则**的答案，不是「这个 fixture 沉默」：`declared-section` 沉默（有 section 认领它）、`section-order` 沉默（它不在顺序序列里）、`domain` 报（拼写不合声明形）—— 三者判的是三个不同的问题，没有任何两条在同一个 heading 上给出相反答案；同时也没有任何一条说「`## Constraints and caveats` 是这条 anchor 的合法拼写」，交付前后都没有。`declared-section` 的违规面因此只剩「没有任何已声明位置接受这个 heading，也没有接受它的祖先」，而邻居臂要按规则各写一条 —— 写成对这个 fixture 的整篇沉默断言，那条臂就是一条红夹具。

#### 2.2 它为什么不是重建散文门

因为它判的是一个 artefact 关系 —— 这段结构落在声明面的哪一个 section 上 —— 而不是句子说了什么。它不读正文，不带 tier 调档，也不因为「作者容易写错」而存在：违规臂三处（一个多出来的 `## Foo`；一个落在第一个 `## ` 之前、没有任何已声明祖先的 `### Foo`；第一个 `## ` 之前的一行正文），邻居臂是任何已声明的 heading 上它沉默、以及一个已声明 `## ` 之下的 `### ` heading 上它也沉默（祖先认领它；拼写合不合声明形是 `domain` 的面，见 §2.1），夹具一起证明它只判「多出来的落位」，不判「声明的面缺了」—— 那是 `presence` 的面。

### 3. 词表进声明面，代码不留字面词

四条规则的共同不变式：**一个散文词若要产生判据，它必须在声明面登记过；代码里不出现判定用的字面词。** 四条各自给条件，不改这条不变式。

#### 3.1 依赖链：一表面一读者

交付前，`invariants.ts#CrosslinkInvariant#dependsOnOf` 对 `DependsOn` 字段的每一行扫出所有整数，而同一个字段的语法读者 `docs/grammar/task-blocks.ts#TaskBlocks#dependsOnOf` 只读第一个非空行、并把 `（…）` 尾当散文剥掉 —— 一个表面两个读者，两句答案；两个读者的差别不止散文尾，还有「第二个 id 行算不算一条依赖」。

交付后 crosslink 走语法读者，前者删除。**字段的声明值域是 `#### DependsOn` 下的每一条 `DependsOn id` 行**：注册表那一行按值行声明（`Loc.taskField(/^[1-9]\d*$/, Loc.taskField("#### DependsOn"))`），所以两行 id 都落在声明值域内、都不产出一条 `domain`。因此语法读者读**每一条**值行 —— 每行各自剥散文尾、按 `[,\s]+` 切 token，再取并集 —— 否则第二个 id 行既在声明值域内、又不被任何判据读，正是本节要关掉的失明。

这个方法同时是图腿的边源：`TaskBlocks#cycles`、`docs/judging/task-graph.ts#TaskGraph` 的链条边读，以及 `docs/judging/lint.ts#LintPass#declaredEdgesOf` 的冗余边提示都读它，所以「每条 id 行都是边」会一并进入这三处 —— 第二个 id 行交付后进环检测与波次推导的图。这是本节声明的后果，不是附带副作用。

条件：`DependsOn: 3（理由见 #42）` 不再产出 finding；`DependsOn: 3, 42` 里的 `42` 未声明时仍产出一条；`#### DependsOn` 下 `1` 一行、`99` 一行且 `99` 未声明时同样产出一条 —— 判据不退，只换读者。

#### 3.2 依赖格的 head 与 class 进声明面

交付前，`invariants.ts#DependencyClauses` 的 `CLASSES`（`hard` · `satisfied`）是公开的 `static readonly` 类成员（没有 `#`），`#headOf` 的两个 head 字面（`depends-on` · `‖`）在一个私有方法里 —— 这两样都是**判定用**字面词：`#classAndAnnotationHold` 拒掉任何不在 `CLASSES` 里的 class 拼写（一个中文 class 写法因此被拒），`#headOf` 只认那两个 head。`PAREN_DEPTH` 不在其中，而它缺席的理由与它有没有 `#` 无关：它是**宽度模型** —— 全角 `（` / `）` 与半角并列接受，不拒任何拼写。一个不拒任何拼写的表不产生判据词，§3 的不变式因此不管它；词表行只装一个 canonical 词，也装不下一张 `char → ±1` 的表，为它新造一种行等于给这份声明添一个没有读者的字段，正是 §1.2 点名的死声明。所以 `PAREN_DEPTH` 留在代码里当表，`#depthStep` 仍是它唯一的读者；`#headOf` 保持私有。

交付后这两样进声明面，`DependencyClauses` 只读声明。**词表行的家是声明面本身，一行一个 canonical 词，没有别名列**：`docs/identity/registry.ts` 上与 `declaredRegistries` 并列的一组声明行，判据读那一格的原文、按 canonical 词比对。**骨架只有一种语言**（裁定）：骨架词（heading 词 · front-matter 键 · 表列名 · 单元格词表 · 占位形 · `Files` label）是英文，系统**不提供任何 locale 的识别或渲染路径** —— 一个非英文的 class 写法不在词表里，因此是一条 finding，这是**正确行为**，不是缺陷。所以本节的缺陷只有一个：这些判定用字面词住在代码里、没有家；它与“另一种语言应被接受”无关。相应地，`docs/identity/translate.ts#Translator` 整类退役（`localize` 零调用点、`canonicalize` 在一个永不上传的 `localeRows` 上没有行可换），接入它的四处 seam 一并收口：`docs/judging/judge.ts#JudgeOptions#translator`（构造入参）与 `#Judge#translator`（私有字段）、`docs/judging/invariants.ts#JudgeContext#translator`（声明零读者）、`RowSource` 的构造入参。`LocalizedWord` 与 `docs/index.ts#DocumentsOptions#localeRows` 一并删除；`RowSource` 整类退役 —— 拆 front matter 那一步落到 `judge.ts` 直接调 `frontmatterOf`，它的产物 `CanonicalDocument`（`text` 供退役的 `JudgeContext#text`、`lines` 零读者）随之删除，`docs/judging/invariants.ts#JudgeContext#text`（`canonicalize` 的产物，自 §1.2 删掉行走面后已无读者）同样退役。依赖方向只有一条，`surface/` 可以读 `docs/`，反过来不成立，所以 `docs/` 对 `surface/` 的 import 交付后仍是零。消费面若要印这些词，`packages/cdd-engine/src/surface/words/words.ts#WORDS` 的对应小节从这组声明行**派生**，不另存一份：WORDS 的头部不变式本来就是「一个事实一个家，渲染器只接线」，判据词表进消费面等于给它添第二个家。组合根不为判据词表接线：声明行是判据 slice 自己读的模块常量；`DocumentsOptions#localeRows` 这个入参本身也跟着 `Translator` 一起消失，而不是留一个空表。不动的是 annotation：它仍是自由文本，`valuePattern` 仍只禁空 —— 格子文法不上 `valuePattern`，那条理由不变。

#### 3.3 `Files` 的 label 词表退役

交付前，`invariants.ts#FileDeclarations` 的 `CREATE_LABELS`（`add` · `新建`）与 `MODIFY_LABELS`（`修改` · `modified`）从自由 label 推断 claim，于是 `创建:` 落进 `other` → claim 为 `none` → 同一路径上的一个 `创建:` 行与一个 `Create:` 行互不相见（两条 `Create:` 行本来就互见：都主张 `create`，`single-create` 当场判它们；缺的是跨拼写的这一对）。

交付后整个 label 面一起进声明面，`FileDeclarations#claimOf` 与 `FileDeclarations#verbOf` 都只读声明。**label 词表有自己的家，也只在自己的槽上被读**：`docs/identity/registry.ts` 上与 `declaredRegistries` 并列的一组 label 声明行，一行两列 —— `拼写 → verb` 与 `拼写 → claim`，读者各一个：`FileDeclarations#verbOf` 读 verb 列，`FileDeclarations#claimOf` 读 claim 列，两处都只在 label 槽上读。两列不能合成一列：`Add:` 的 verb 是 `other` 而 claim 是 `create`，`Create:` 两列同答 `create`，一列装不下两个答案；而 claim 列的消费者 `single-create` 正要 `FileDeclaration.verb` 判晚建臂（`#claimSets` 里的 `declaration.verb === "create"`），verb 面丢了那条臂就无从判断。`FileDeclarations#VERBS` 这个四词字面集合随之退役：`verbOf` 的唯依据变成声明行，字面集合留着就是 §3 不变式点名的那个判定用字面词。它**也没有 `Translator` 可进**：§3.2 已把那个类连同 `LocalizedWord` 与 `localeRows` 一起退役，全文识别这条通路在交付后不存在，所以「别名会在整篇散文里改写字」这件事不再需要一个取舍。

**成员集是英文闭集，一项不落**：四个动词（`create` · `modify` · `test` · `delete`）；`other` bucket（`other`，`Other` 经小写归一后落到它 —— 它不是第五个动词，主张 `none`；词表外的 label 在 verb 面也落 `other`，是同一件事）；以及同一 claim 的两个**英文**拼写 `add` · `modified`（`CREATE_LABELS` / `MODIFY_LABELS` 退役前主张的那个 claim，写进 **claim 列**）；verb 列不登记这两个别名，读不到即 `other` —— `Add:` 的 verb 面因此正是 `other`，与 claim 面的 `create` 是两个值。**中文拼写不进词表**：`新建` · `创建` · `修改` 不是别名，它们是词表外的写法 —— 骨架单语（§3.2），所以一条非英文的 label 是一条 finding，而它不主张任何路径、也不把 claim 借给后面的裸续行。

**词表外的 label 是 `single-create` 的一条 finding，`field` 是 `Files`**，不再静默落 `none` —— 读者答事实，消费者判它的意义：`FileDeclarations#claimOf` 答的是**成员关系**（这个词在不在词表里，经 `FileClaim` 的 `outside` 判别式带上来），`single-create` 判的是那个事实**意味着什么**（一条 finding、它的 `Files` 字段、按词去的去重键）。`FileDeclarations` 的契约就是「claim 是散文的事实，由 CONSUMER 判」，而 **claim 这一项只有一个消费者 —— `single-create`**（`FileDeclarations.of` 的另一个调用方是 `run/advance/frame.ts#emptyFilesOf`，它读声明判空，不判词表）。于是词表不认识的标签印成 `single-create@Files: label outside the declared vocabulary: <label>`，与两条 `Create:` 的 finding 同一 `field`、同一套件。

**那个 `<label>` 由 claim 面自己带上来。** `FileClaim` 多一个判别式 `outside`，它携带 label 的比较词（`#labelWordOf` 读出的那个词，与词表行比对的也是它）；`FileDeclarations#ofLine` 把它写进 `FileDeclaration.claim`，`FileDeclaration` 的字段集不变（`path` / `verb` / `claim`）—— 被加宽的是一个联合，不是导出记录的形状，而 `claim` 字段的消费者仍只有 `single-create` 一个。`#claimSets` 读到 `outside` 时两件事分开做：该行不主张任何路径（与 `none` 同一处理，不参与准入，也不进任何 claim 键），同时在该 label 的拼写上印一次 finding —— 去重键是那个词，不是它带的 token，同一个词在一份计划里只报一条。词表外的 label 也不把 claim 传给裸续行：上游那条「词表决定 claim、不决定归属」照旧，`outside` 是读者答的判决而不是一个 claim，续行按 `none` 记。

条件：`Create: x` accepted；`Add: x` 在 `FileDeclaration` 面上答 `verb: "other"` 与 `claim: "create"` 两个不同的值（两列各答各的，合一就丢一面）；`Other: x` 仍在词表内（claim 为 `none`，仓库既有 plan 的那几行不因本规则转红）；而 `创建: x` 与 `修改: x` 各是一条 `label outside the declared vocabulary` finding —— 骨架单语，它们不在词表里，也不主张任何路径；`Foo: x` 同样一条，同一个词出现在两行仍只印一条；两条 `Create:` 仍拒。

#### 3.4 `isPlaceholder` 的豁免来源换成声明

交付前，`invariants.ts#Invariant#isPlaceholder` 用四个字面串（空值 · `Pending` / `[Pending]` · `<…>` 链接占位 · `:::fill`）关掉九个面：八个链/值面与 `DomainInvariant` 的 front-matter 一支。

交付后豁免集合按 doc-type 在声明面登记，**而登记只落在 `#isPlaceholder` 有读者的那三类面上**：front-matter 槽的填充值读 `docs/identity/project.ts#Projector#skeleton` 的既有槽分类，链接目标与 slug 值读同一组声明行 —— `#isPlaceholder` 读声明，不读字面词。**表格格不是它的面**：`registry.ts` 对应 cell 声明行上的占位形仍旧只由那一格自己的 `valuePattern` 接住（`Implementation plan cell` / `Design spec cell` 已收 `Pending` / `[Pending]` / 链接），不为这些行新增 `placeholder` 字段 —— 一个没有读者的字段正是 §1.2 说的那种死声明，而把它接进表格格一支会关掉空白格的臂（见下段）。**空值不搬**：四个字面串里的第一项是声明的基，不是某一行 —— 空值不携带词，也没有 doc-type 的变体，`#isPlaceholder` 保留 `""` 那一支，其余三支（`Pending` / `[Pending]` · `<…>` · `:::fill`）读声明。`DomainInvariant#skeletonFills` 的既有作用域保留：它是这条豁免的既有写法，只把判定依据从字面串换成声明。

**豁免的边界是 `#isPlaceholder` 的调用点，不是这张表。** 它的读者只有三类面：front-matter 槽的填充值（`DomainInvariant` 的 front-matter 一支）、链接目标、slug 值。`DomainInvariant` 的**表格格一支不读它** —— 那一支只有 `valuePattern`，注册表的 `Dependency cell` 行把这条明写着：`^.+$` 是空格子的臂，不许为别的理由丢掉，因为一个空格子会在两半同时漏过（零 clause 的 clause 文法恒真）。所以空值豁免落在读 `#isPlaceholder` 的那几个面上，而**空白依赖格仍是一条 `domain` finding**；把 `#isPlaceholder` 短路进表格格一支等于关掉那条臂。条件：`[Pending](<pending>)` 仍豁免；手写在真值格里的 `Pending` 不再豁免；空值在读 `#isPlaceholder` 的面上豁免，空白依赖格仍报。

### Acceptance criteria

- `docs/judging/__tests__/judging.test.ts` — `- Modify: a.ts:41` 与 `- Create: a.ts` 落在同一个 claim 键上，先声明后创建的臂照常一条；写行号不换来失明
- `docs/judging/__tests__/judging.test.ts` — `PathForm` 无坐标字段，`pathOf` 只回答「这个 token 是不是一个位置」；同一 token 经坐标剥离后是它命名的路径（`a.ts:41` 与 `a.ts` 同键），而 slice 形不受这处剥离影响：`- Create: docs/adr/` 两行仍落在同一个 claim 键上并仍拒，`- Modify: docs/adr/` 的键与 `- Create: docs/adr/x.ts` 的键仍是两个
- `docs/judging/__tests__/judging.test.ts` — 这份夹具的文档类型是 `phase-spec`，违规臂三处：未声明的 `## ` heading 产出一条，落在第一个 `## ` 之前、没有任何已声明祖先的 `### ` heading 也产出一条（层级不决定这条判决），第一个 `## ` 之前的一行正文同样产出一条（`(document head)` 那一半不随面表消失）；`from` 那一格不在这一份夹具上判，它另用一份 `plan` 夹具：正文开头一个 `### Foo`（没有任何已声明祖先，下面也没有正文）产出一条 —— 同一份夹具上退役的 `line-coordinate` 交付前报的正是一条 —— 而同一个 `### Foo` 落在 `## Constraints` 之下时 `declared-section` 沉默（它的祖先就是这个 `from`）；选 plan 那一行做这一臂，是因为它是唯一一处「`match` 比 `from` 宽、而退役的红没有别的规则接手」的落位（phase-spec 的 `### N. group heading` 在 `## Design` 之外另有 `section-scoped-domain` 报同一个落位，拿它做臂会把两条 finding 混在一起判）；邻居臂按规则各写一条，不是对 fixture 的整篇沉默断言：已声明的 heading 上 `declared-section` 沉默，一个已声明 `## ` 之下的 `### ` heading 上它也沉默（祖先认领它）；`## Constraints and caveats` 上 `declared-section` 沉默（与 `sectionsOf` 同答：`## Constraints` 这个字符串位置接受它及其前缀）、`section-order` 也不为它报顺序（它不落在 `valuePattern` 认出的顺序序列里），而 `domain` 在同一个 heading 上原样报一条 block（`valuePattern` 是精确的 `^## Constraints$`；这条断言是第一条，不是重复 —— heading 的拼写落在其 anchor 的 `valuePattern` 之外这一面在既有的 `domain` 臂里没有覆盖，既有的 `domain` 臂只读 `Decision id token` / `Decision link cell` / `Status cell` / `Phase record cell` / `Dependency cell` 这些表格格与 front-matter 槽）—— 三条规则三个问题，没有两条给相反答案
- `docs/identity/__tests__/identity.test.ts` — 面表与行走面退役后，§1.2 退役清单点名的每个名字各做一次独立的零读：`DOC_FACES` / `FaceMap` / `DocFace` / `DocFaceEntry` / `FaceRow` / `HEADING_ANCHOR` / `ProseLine` / `ProseLineRecord` / `ProseLines` / `ProseWalk` / `ProseFace`，外加行走面的 `gaps` 臂（`ProseFace.gaps` 零命中）与 `docs/index.ts` 的 `ProseLine` 导出；读法是每个名字一次独立读，不是靠另一个名字的命中覆盖 —— `ProseLine` 不替 `ProseLines` 与 `ProseLineRecord` 站岗；这十一个名字的读面是该文件 `Scan` 的同一次行走（生产源，`__tests__` 目录被跳过，臂自己的针因此落在扫面之外），但每个名字必须一次**整词**读 —— 既有的 `Scan#filesUsing` 是子串读，会把 `DocFace` 塌进 `DocFaceEntry`、把 `FaceRow` 命中 `run/gate/preflight.ts#FaceRows`，所以臂用这次行走的整词变体；两条实现与两张模式表（`LineCoordinateInvariant` · `LiveArithmeticInvariant` · `LINE_COORDINATES` · `LIVE_ARITHMETIC`）落在同一个独立零读集合里 —— 它们正是 §1.2 说的「行注销了而声明还留着」那一类，一个残留的死 slice 编译得干净；`tsc --noEmit` 是第二条读，它红在「符号删了、读者还在」，所以它接住的是残留的读者，不是被删的声明（tsconfig 不设 `noUnusedLocals`）；`invariants.ts` 的模块头只留 `change-history-date-shape`；两条 rule-row id（`line-coordinate` · `live-arithmetic`）在 `packages/cdd-engine/src` 上是零命中，载体是整树命令 `rg -n 'line-coordinate|live-arithmetic' packages/cdd-engine/src` —— **扫面不设豁免文件**，一行也不排除：模块头、注释、`surface/commands/__tests__/check.test.ts` 那行合成声明与 pin 这两个 id 的臂都在扫面里（§1.2 的合成行交付时改取活 id，臂的针从零件拼出、见 §1.2 的退役清单 —— 两者因此都不命中），退役的 id 在任何一处重新连着写出来都会被这一条读到；header 与 section 的判定面不减少
- `packages/cdd-engine/src/surface/commands/__tests__/check.test.ts` — `check` 的 checked 面少两条行且无替代行：`declared-section` 是 `skipWhenClosed: false`，闭档文档仍判，所以没有一条跳过行顶上来
- `packages/cdd-engine/src/surface/render/__tests__/render.test.ts` — `MODE_SHELLS` 与 docs-fix band 对两条 rule id 零出现（退役的 `toContain` 断言反成零读，不是删掉；针从零件拼出，见 §1.2 的退役清单，整树那条零读因此不带豁免）
- `docs/judging/__tests__/judging.test.ts` — `DependsOn: 3（理由见 #42）` 零 finding；`DependsOn: 3, 42` 且 `42` 未声明时一条 finding；`#### DependsOn` 下 `1` 一行与未声明的 `99` 一行同样一条 finding（第二个 id 行不被语法读者丢掉）；且第二个 id 行确实是一条边，在同一夹具上逐条断言：`TaskBlocks#dependsOnOf` 把那块的两个 id 都答出来，`TaskGraph#depsOf` 对那块答同两个 id，`TaskBlocks#cycles` 在该块与第二个 id 的块互相依赖时把这一对读成环，`LintPass` 的缺边提示读同一组已声明边，`crosslink` 在第二个 id 未声明时报它 —— 各条断言自己的输出，不以 `single-create` 为准（它读 `Files`，不读 `DependsOn`），也不以「与某条判据一致」为准
- `docs/judging/__tests__/judging.test.ts` — 英文 class 写法 accepted，而 `硬：…` 这一形是一条 finding（骨架单语，词表只有英文）；越界 clause 仍拒；`PAREN_DEPTH` 仍是代码表且带那句理由；六个退役中文拼写（`硬` · `已满足` · `依赖` · `新建` · `创建` · `修改`）在声明面上零命中，载体是整树命令 `rg -n '硬|已满足|依赖|新建|创建|修改' packages/cdd-engine/src/docs/identity/registry.ts`（退 1）—— 别名列与 label 行的退役各由这一条读到，`依赖` 与 `新建` 都在扫面里，不因哪一处没有专门夹具而漏掉
- `packages/cdd-engine/src` — `Translator` · `LocalizedWord` · `localeRows` · `canonicalize` · `RowSource` · `CanonicalDocument` 六名各一条整词零读，`JudgeContext#text` 零读取；`docs/` 对 `surface/` 的 import 零命中 —— 没有 locale 通路，也没有它的产物
- `docs/judging/__tests__/judging.test.ts` — `Create: x` accepted；`Add: x` 在 `FileDeclaration` 面上答 `verb: "other"` 与 `claim: "create"` 两个不同的值（两列不塌成一列）；`Other: x` 仍在词表内（claim 为 `none`）零 finding；`新建: x` · `创建: x` · `修改: x` 各是一条 `label outside the declared vocabulary` finding 且不主张任何路径；`Foo: x` 在 `single-create@Files` 上同样一条（同一个词出现在两行仍只印一条）；两条 `Create:` 仍拒
- `docs/judging/__tests__/judging.test.ts` — `[Pending](<pending>)` 仍豁免；真值格里的手写 `Pending` 报；空值在读 `#isPlaceholder` 的面上豁免，而空白 `Dependency cell` 仍是一条 `domain` finding
- `packages/kairos/tests/claim-shapes.test.ts` — 孪生臂仍绿（两个 writer 的 claim-shape bullet 逐字相同，退役规则的指针两处同批消失），映射臂的 `pin` / `narrative` 是空集；分档落在四个 branch 与 `cdd-plan` 的 Citations bullet（plan 允许坐标、spec 避免坐标、charter 与 record 不写）
- `packages/kairos/tests/self-review-obligations.test.ts` 与 `packages/kairos/tests/skill-anatomy.test.ts` — 四个 branch 各表达本类型的分档（`spec` 一档同时管 `phase-spec` 与 `single-spec`）落在**已经在读 branch 的那个家**：`self-review-obligations.test.ts` 读 `branches/*.md`（`branchTextsOf`，已有一条「每个 branch 在自己的首段声明它服务的类型」的臂），分档的断言加在那条臂旁边，不新造第二个读 `branches/` 的读者；`skill-anatomy.test.ts` 的读面只有 `skills/<name>/SKILL.md`，所以它只判入口那半边 —— 主 `SKILL.md` 留指针，不把分档抄成第二份
- `node packages/cdd-engine/src/bin.ts check --spec <charter>` — 父 charter 的两类预存红恢复：change-history 缺 `author` 格的行补第四格、Phase 的 Record 格写整格链接（登记在父 charter 的 P57 Phase 行 ⑤ 与 `v6.12` 那一行，与 Constraints 同源）
- `pnpm run validate` — exit 0，且 `emit:check` fresh
- `scripts/__tests__/changeset-levels.test.ts` — 本相位的 changeset 判 **minor**（`major` 由这个门机器禁止）

## Rejected approaches

1. **只删两条门、不补结构规则。** 死因：丢的是结构判决（未声明的 heading），而这份裁定保留结构面 —— 删掉的同时把一条结构判据也删了，等于用散文的名义削结构。
2. **保留面表，只把两条规则降为 warn。** 死因：仍是散文形正则，只是从 block 变 warn；而 warn 也进 carrier，进 carrier 就欠一条 disposition —— 判据的性质没变，代价还在。
3. **把两条规则搬进 `--dry-run` / preview 当提示。** 死因：多一个渲染面，判据性质不变，且 preview 与真派发必须同门，等于给散文判据开第二个家。
4. **让 `ReferenceTable` 顺带校验「符号是否落在所引区间」。** 死因：同一判断的结构外衣；plan 的 `Create:` 行没有指称，这道校验在那里不可能正确，在别处则把 warn 档升成硬门。
5. **坐标继续全面禁止（现状）。** 死因：`Create:` 行上的区间本就没有指称，禁的是一个不存在的对象；而禁令与「引擎不判散文」自相矛盾，且它靠一个后门（代码 span 豁免）才不至于误伤引用。
6. **按「数字差多少」给区间分档。** 死因：偏差是否影响开发不是数字问题，是「指针会不会带错地方」的阅读问题；一个没人能标定的中间档最后退化成 noise，而「never refuses = never acts」是本仓的口径。

## Constraints

- 语言：本文与 `docs/kairos/**` 中文；消费面 `packages/kairos/skills/**` 英文主源、无中文镜像。
- 发布级别 **minor**（D74：消费面字节变化，方法论未变）；引擎与 kairos 的改动落在同一个 changeset里。
- 交付序是 §3 的不变式本身：**词表进声明面 → 规则读声明 → 删字面词**；四处分批，但一个不变式。
- 骨架单语：骨架与它的词表只有英文；系统不提供任何 locale 的识别或渲染路径 —— 判据词表、label 词表与占位形一律英文，一个非英文写法是一条 finding（§3.2 · §3.3）。
- 不得以任何形式新增散文形判据（含测试里对散文的断言）；新增的只有一条结构规则（§2.1）。
- 每条新规则留成对夹具（违规必报 · 邻居沉默）；结构规则的**被判集合**由树派生（§2.1 的两半：heading 节点（任何层级）· 第一个 `## ` 之前的正文块），**判定用的注册表**由声明面注入 —— 两件事分开，合并即恒真。
- 与 P56 的面不相交：P56 动类型词与路径根，本相位动判定规则面。
- 计划可分五波 —— 坐标与两条门 / 结构替代 / 四条散文词 / 消费面与回填 / 骨架单语（locale 通路与词表别名退役） —— 波次归计划，本文只给范围。
- 父 charter 的两个预存红随本相位恢复，范围与登记同源：父 charter 的 P57 Phase 行 ⑤ 与 v6.12 那一行已经登记这两项（登记先于实现），本行只说交付什么 —— change-history 缺 `author` 格的行补第四格，Phase 的 Record 格写整格链接（`✔ ` 属于 Design spec 与 plan 两格）。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-11 | 初稿：坐标降为视线（剥离而非拒绝）· 两条形门与面表一并退役 · 一条结构规则接替零候选臂 · 四条散文词规则收敛为「词表进声明面」· 坐标按文档类型与动词分档 | 编排者（cdd-design） |
| v0.2 | 2026-12-11 | 规格评审轮 1 的十二条 findings 全数落定（2 blocker · 10 warn，无 rejected）：验收的两条测试路径改成树上的真家（`surface/commands/__tests__/check.test.ts` · `scripts/__tests__/changeset-levels.test.ts`）· §3.2 的词表家落到声明面并点名组合根接通点（`docs/` 对 `surface/` 的 import 保持零）· §1.3 与验收改成四个 branch（`spec` 一档管两个 spec 类型）· 退役清单补 `DocFaceEntry` 与 `FaceRow` · §1.1 拆开准入与主张、补第四条归一条件 · §3.3 的动词改枚举并把 `Other` 收进声明 · §3.4 的空值一项写成无条件豁免 · §2.1 点名 `declared-section` 与 `DeclaredSectionInvariant`，比较用注册表既有定位 · §2.1 的邻居规则计数改口 · Constraints 指向 charter 的 v6.12 登记 | perch-orchestrator（docs-fix 轮） |
| v0.3 | 2026-12-11 | 规格评审轮 2 的八条 findings 全数落定（2 blocker · 6 warn，无 rejected）：§3.4 的空值豁免收回到 `#isPlaceholder` 今天的调用点（表格格一支只读 `valuePattern`，空白依赖格仍是 `domain` finding）· §1.3 的分档不再写进 claim-shape bullet（孪生臂与映射臂点名，`RULE_IDS_BY_SHAPE` 两项成空集，分档落四个 branch 与 `cdd-plan` 的 Citations bullet）· §2.1 的 id 与 `name` 逐字相等、无 kebab 派生 · §3.2 的 `PAREN_DEPTH` 是公开 `static readonly` · §3.3 的词表枚举补上今天由 `CREATE_LABELS` / `MODIFY_LABELS` 推断 claim 的四个别名与 `创建`，并点名那条 finding 由 `single-create@Files` 印出 · §1.2 的零候选臂接下 `(document head)` 那一半，派发面 prompt 的断言进退役 pin 清单与验收 | perch-orchestrator（docs-fix 轮 2） |
| v0.4 | 2026-12-11 | 规格评审轮 3 的七条 findings 全数落定（2 blocker · 5 warn，无 rejected）：§3.2 / §3.3 的判据词表改在判据槽上识别，不进 `Translator` 的全文 `canonicalize`（label 词表自成一组声明行，只由 `FileDeclarations#claimOf` 读）· §3.4 的表格格占位形留在格子自己的 `valuePattern`，`#isPlaceholder` 的声明登记只覆盖 front-matter 槽、链接目标与 slug 值 · §1.2 的退役清单补 `ProseLine` 与 `HEADING_ANCHOR`、模块头两句 · §1.2 的零候选臂写成面表写法退役而不是判决退役 · §2.1 的新行带齐四格（`docTypes` · `severity` · `seat` · `skipWhenClosed`）· 验收的 provenance 从 `R13` 改成父 charter 的 P57 Phase 行 ⑤ 与 `v6.12` · §3.3 的「只有一个消费者」改成点名 claim 的消费者 `single-create` | perch-orchestrator（docs-fix 轮 3） |
| v0.5 | 2026-12-11 | 规格评审轮 4 的五条 findings 全数落定（2 blocker · 3 warn，无 rejected）：§2.1 的「已声明」换成解析面的回答者 `DocParser#declaredSection` / `#headingMatches`，并写明 `section-order` 的定位是另一件读法、`## Constraints and caveats` 上两条规则不给相反答案，验收的邻居臂随之拆成三条 · §3.1 补上多值行：`DependsOn id` 的声明值域是每一条值行，语法读者读全部值行，并写明 `cycles` / `TaskGraph` / `LintPass#declaredEdgesOf` 一并新增这些边，验收补第三条臂 · 验收的零残留集合补 `ProseLines` / `ProseWalk` / `ProseFace` / `ProseLineRecord` 与 `ProseFace.gaps` 臂，并写明读法是每名字一次整词读 · §3.3 的不可见对改口为 `创建:` 与 `Create:` 互不相见（两条 `Create:` 本就互见）· 分档验收按读面拆家：`branches/*.md` 归 `self-review-obligations.test.ts`，`SKILL.md` 那半边归 `skill-anatomy.test.ts` | perch-orchestrator（docs-fix 轮 4） |
| v0.6 | 2026-12-11 | 规格评审轮 5 的六条 findings 全数落定（1 blocker · 5 warn，无 rejected）：§1.1 的坐标剥离从 `PathShape#normalize` 拆成独立的一处 erasure，尾部 `/` 留给 slice 准入与 claim 键（验收补 slice 臂）· §3.3 的 label 声明行改一行两列（`拼写 → verb` / `拼写 → claim`），`FileDeclarations#VERBS` 随之退役 · §3.3 的词表外 label 由 `FileClaim` 的 `outside` 判别式带上比较词、按词去重 · §1.3 的 charter / record 分档换掉「没有哪一轮会经过它们」的理由，改成耐久面加登记行 · 验收把两条实现与两张模式表并入整词零读，`tsc --noEmit` 降为第二条读 · 验收的 `DependsOn` 第二条臂改成逐条断言（`TaskBlocks#dependsOnOf` · `TaskGraph#depsOf` · `TaskBlocks#cycles` · `LintPass` 缺边提示 · `crosslink`），不再以「与判据一致」背书 | perch-orchestrator（docs-fix 轮 5） |
| v0.7 | 2026-12-11 | 规格评审轮 6 的六条 findings 全数落定（6 warn，无 rejected）：§1.1 把 `FileDeclaration#path` 的契约随坐标剥离一起改口（as written, minus the coordinate，读者不再声称原样传递）· §1.2 的退役清单补上 `surface/commands/__tests__/check.test.ts` 的合成声明行（id 从不查 `RULE_REGISTRY`，退役后仍被印出），验收把两条 rule-row id 的零读扩到 `packages/cdd-engine/src` 整树 · §2.1 写明 `## Constraints and caveats` 上 `domain` 原样报 block（`valuePattern` 是精确形），沉默逐条规则写、不写成对 fixture 的整篇沉默，验收的邻居臂按规则拆开 · §3.2 把 `PAREN_DEPTH` 排除在判据词表外（宽度模型不拒任何拼写，留在代码里当表），交付项从三样变两样 · §3.3 的四个别名写明进 claim 列、verb 列不登记（读不到即 `other`）· §3.3 的读者/消费者分工改成「读者答事实、消费者判意义」，`claim` 字段的消费者改口 | perch-orchestrator（docs-fix 轮 6） |
| v0.8 | 2026-12-11 | **设计回填（计划评审轮 6 的第 1 条）**：§2.1 把「候选集从 `declaredRegistries` 的 anchor 集算出」改成两件东西 —— **被判的集合是文档自己的 `## ` heading 节点，声明面只提供谓词的注册表入参**。原句是恒真的（每个已声明 anchor 都被自己接受，未声明的 heading 进不了候选），照它写的违规臂永远跑不出来；`## Constraints` 的零候选生产者一条同步改成两半。 | 编排者（cdd-plan · backfill-design） |
| v0.9 | 2026-12-11 | 规格评审轮 7 的三条 findings 全数落定（1 blocker · 2 warn，无 rejected）：§2.1 把 `declared-section` 两半的候选来源分开写（前半 `## ` heading 节点 · 后半第一个 `## ` 之前的正文，一个落位），零候选生产者改成两半同时为空，并写明无 `## ` 的文档整片正文都落在后半；Constraints 的被判集合改指 §2.1 的两半，不再复述一份更窄的集 · 验收把两条 rule-row id 的零读载体点名成整树 `rg` 命令（`identity.test.ts` 的臂只读十一个名字，扫面是生产源、`__tests__` 跳过，子串读换成同一次行走的整词变体）· 验收的 `domain` 邻居臂写明「heading 拼写落在 `valuePattern` 外」今天没有臂（既有 `domain` 臂只读表格格与 front-matter 槽），所以它是第一条而非重复 | perch-orchestrator（docs-fix 轮 7） |
| v0.10 | 2026-12-11 | 规格评审轮 8 的三条 findings 全数落定（2 blocker · 1 warn，无 rejected）：§1.2 把 `render.test.ts` 那条 pin 的针写成从零件拼出，两条 rule-row id 的整树零读因此不带豁免文件（扫面一行也不排除）· §2.1 的前半从 `## ` 层级放宽到任何 heading 节点（自己或某个已声明祖先被 `declaredSection` 接受即归它，同位置的 `### Foo` 与 `## Foo` 是同一个判决），后半只认正文块，违规臂拆成三处、邻居臂加一条已声明 `## ` 之下的 `### ` heading，Constraints 的被判集合同步 · Design 开篇的写作纪律改成不把交付前的树写成断言（变更登记行作为历史除外），该段之外的每一处现在时描述都改成它引入的那个条件 | perch-orchestrator（docs-fix 轮 8） |
| v0.11 | 2026-12-11 | 规格评审轮 9 的两条 findings 全数落定（1 blocker · 1 warn，无 rejected）：§2.1 的「已声明」补上位置自带的 `from` scope —— `headingMatches` 认它**且**这个 heading 的祖先链到达该位置（`from: "root"` 恒满足，`sectionsOf` 的答案不变），于是 `Constraint delta sub-heading` 那行的宽 `match` 不再接受 `## Constraints` 之外的 `### ` heading，退役的 `line-coordinate` 在 plan 正文开头 `### Foo` 上的红由 `declared-section` 接住，回答者因此要拿到祖先链而不只是一个标题文本；验收点名夹具的文档类型并补一份 plan 夹具的违规臂与邻居臂 · Design 开篇的写作纪律写出「交付前」这一前提形，`PathForm` 的两字段 · `CrosslinkInvariant#dependsOnOf` · `DependencyClauses#CLASSES` · `FileDeclarations` 的 label 表 · `#ProseFace#gaps` 的两个落位 · `#isPlaceholder` 的四个字面串逐句明写 | perch-orchestrator（docs-fix 轮 9） |
| v0.12 | 2026-12-11 | 规格评审轮 10 的两条 findings 全数落定（1 blocker · 1 warn，无 rejected）：§1.1 的准入句从单个析取式改写成 `SingleCreateInvariant#declared` 的两个 —— `pathOf(token) !== null`（路径形）或 `#sliceOf(token) !== null`（slice 形），少写后一个就把 slice 准入从准入里删掉，与本节的 erasure 论证和验收的 slice 臂自相矛盾 · Design 开篇的写作纪律把 `FileDeclaration#path` 注释那句话补上「交付前」标记（它是引出契约改口的前提，不是交付后的条件） | perch-orchestrator（docs-fix 轮 10） |
| v0.13 | 2026-12-11 | 规格评审轮 11 的一条 finding 落定（1 warn，无 rejected）：§1.2 退役清单的 `DocFaceEntry` 一条补上第三个读者 —— `FaceMap#gaps` 的默认参数与 `DOC_FACES` 的 `Record` 类型、`FaceMap#derive` 的默认参数同为该类型的读者，原句只列 `#derive` 一处，「仅有的读者」因此不封闭 | perch-orchestrator（docs-fix 轮 11） |
| v0.14 | 2026-12-11 | **裁定回填（骨架单语）**：骨架与它的词表只有英文，系统不提供 locale 识别或渲染路径 —— §3.2 的「可本地化」动机整段撤回（缺陷只有一个：判定用字面词住在代码里、没有家），`Translator` · `LocalizedWord` · `localeRows` · `RowSource` 的 canonicalize · `JudgeContext#text` 一并退役，`localize` 的零调用点是上位的证据；§3.3 的中文别名（`新建` · `创建` · `修改`）退出词表，`创建:` / `修改:` 改为词表外 finding，同一 claim 的英文拼写（`add` · `modified` · `Other`）保留；验收的两条本地化臂反转，补四名零读与「无产物」一条 | 编排者（cdd-design · W5 期间的口头裁定） |
| v0.15 | 2026-12-11 | 规格评审轮 12 的七条 findings 全数落定（1 blocker · 6 warn，无 rejected）：验收的 label 臂改写回正文读法（`Create:` accepted · `Add:` 两列各答 · `Other:` 零 finding · `新建:` / `创建:` / `修改:` 各一条词表外 finding、不主张任何路径），六个退役中文拼写的整词零读落到声明面 · §3.2 的 `PAREN_DEPTH` 理由改口为「一行一个 canonical 词」（别名列已退役，前提不再自相矛盾）· §3.3 的别名计数从「三个」改回「两个」· 三处范围陈述补第六面（Design 开篇的登记项、v6.13 / ①–⑥、五波）· §Constraints 补骨架单语那条约束，T8 的 Consumes 因此指到实处 · §3.2 的退役 seam 集收口到四处 `translator`，`RowSource` / `CanonicalDocument` 明确退役并把零读集扩到两名 | perch-orchestrator（docs-fix 轮 12） |
| v0.16 | 2026-12-11 | 规格评审轮 13 的一条 finding 落定（1 blocker，无 rejected）：§2.1 的回答者改口到交付后的名字 —— 交付前它是 `DocParser` 上的私有成员 `#declaredSection`，交付后是共用的那个读者 `docs/identity/doc-parse.ts#DocParser#headingClaimed`（签名 `(registry, heading, ancestors)`），`sectionsOf` 传空祖先链调它；语义与每一条条件不变，这是 pin 跟随交付后的改名，不是重开解析面的拆分 | perch-orchestrator（docs-fix 轮 13） |
| v0.17 | 2026-12-11 | **规格线闭合（交付记录）**：本规格的六条裁定全部落地，三条评审线共 144 条 findings 落定、1 条驳回（计划评审轮 9 的析取误读，探针见记录）。实现期把两处设计改得更准：`declared-section` 的谓词先看 scope（否则退役会静默丢一条红）、坐标剥离独立成一处 erasure（并进 `normalize` 会让 slice 声明整体失明）。逐波交付与六处 planned-vs-built 差异见 `docs/kairos/records/p57.md`。 | 编排者（cdd-close） |
