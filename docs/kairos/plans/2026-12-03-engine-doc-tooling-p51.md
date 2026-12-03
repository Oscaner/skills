---
title: '章程索引化：决策与相位记录外置 · 依赖图退役（P51 实施计划）'
doc-type: plan
date: 2026-12-03
slug: 2026-12-03-engine-doc-tooling-p51-design
base: develop
---

## Constraints

- **先声明、后搬语料。** 声明面与判据面先落，语料回填后落 —— 没有行形状的格子上装不了任何判据，而回填本身要先修形状再搬内容。
- **一个元素的声明与它在骨架里的发射必须同波。** `Projector#projectDocSkeleton` 只为 `required` 与 `recommended` 生成槽，而 `SkeletonAssembler.#assertConsumed` 对「已注册却没被 probe 到」的槽**当场 throw** —— 声明在一个任务、发射在另一个任务的下一波，那个任务的波次永远绿不了。同理，退役一个元素必须同批删掉骨架对它的发射。
- **每个表选择器都要有一条「它在干净夹具上定位得到」的臂。** 选择器是「这一节是不是这张表」的唯一凭据：它偏了，那张表上的每一条声明都定位到零个候选，`domain` 面静默不下判 —— 不是红，是那张表整节停判。所以凡值形状写成一行字面表头的表元素（正则里除转义之外不含语法），都要有一条臂看着它：从元素自己的 `valuePattern` 还原出那一行（去掉两端锚点、按源里的转义还原字符），断言它自己的 `selector.match` 接受它 —— 字面量取自声明，不在测试里手抄，下一张表自动进这条臂。**枚举面也派生**：不手列「哪几张表要有臂」，四个注册表一律按同一个限定语挑 —— 凡选择器走 `table`、且 `valuePattern` 是一行字面表头（去掉两端锚点后，除标点转义之外不含语法）的表元素自动入列，`phase-spec` 注册表的 `Deviations columns`（`Overall updated\?` 同样除转义外不含语法）因此也在内；夹具一样由声明拼出 —— 父选择器点名的那一节须是该注册表自己的 `home: "section"` 元素，表头与分隔行取自声明。手列清单是这条纪律自己的反面教材：枚举即计数，而计数会过期。
- **一条纪律顶三套机制**：索引行断言（身份 · 一句结论 · 状态 · 关系），记录文件承载理由与证据。不新增结构性章节。
- **判据只判结构**（行形状 · 路径解析 · 闭值集 · 集合相等）。哪句话进索引、哪句进记录是内容，不立门。
- **不为散文形状立正则**：要找文件就给一条链接。唯一保留的形状约束是 `[label](path)`，且**必须整格加锚**（判据是 `new RegExp(pattern).test(cell)`，无锚点判的是「含」不是「是」）。
- **记录文件不是文档**：无 frontmatter · 无 slug · 无 doc-type；两类记录都住 `docs/kairos/records/`（与三个文档根并列），文件名由作者定。孤儿不判。
- **`chainLinks` 的来源扩展先落**，然后**先在一份小样上验链**（一条相位记录 + 一条决策记录）；零 finding 由**波次评审**确认（implement 轮持锁时 `--dry-run` 是 held 预览，不能自证）。
- **语料面的 checkable 一律写成字节谓词**，且 `awk` 数格前**先抹掉 `\|` 转义**（`gsub(/\\\|/,"")`）—— 语料里 17 行相位带转义竖线，不抹掉会多算一格。
- **changeset 随交付**：`@oscaner-skills/cdd-engine` 与 `@oscaner-skills/kairos` 各一份 `minor`（D74），正文含消费者宪章的迁移说明；`RefKind` 成员集不变（复用 `markdown-link`）。
- `docs/kairos/**` 中文；`packages/kairos/skills/**` 与生成的骨架英文主源。不出现相位号与程序史。

### Task 1: 声明面 · 发射面 · 两张登记面（一波落齐）

#### Objective
把引擎侧所有「声明 + 发射 + 登记」一次落齐：退役 `## Dependency graph` 与三个 graph 元素、退役 `overall` 的 `## Rejected approaches`；把 `### 设计决策留存` 变换为 **legacy 声明**（`presence: "optional"` —— 留元素才留得住它那条 face 行，`FaceMap.#derive` 对无元素的 anchor 静默跳过）并新增 `## Decision index`（`home: "section"` + 整格锚点标题 + 列/行/身份 token/`Status` 格，`presence: "recommended"`）；`Phase inventory` 添 `记录` 格并改表头；`Dependency cell` 的 `valuePattern` 降为定位 `^.+$`；`DOC_FACES.overall` 删两条补一条；骨架删两侧发射、加索引节与行模板；解析器加这张表；`OVERALL_TABLE_NAMES` 补名字。

#### Files
packages/cdd-engine/src/docs/identity/ · packages/cdd-engine/src/docs/skeleton/ · packages/cdd-engine/src/docs/judging/invariants.ts（`OVERALL_TABLE_NAMES` 补名字，`CrosslinkInvariant` 里读 `ctx.selector.edges()` 的图边循环一并退役）· packages/cdd-engine/src/docs/judging/selectors.ts · packages/cdd-engine/src/docs/identity/types.ts（`Walk` 联合，`graphEdge` 在其中）· packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts（`WALKS` 九项与「每个 walk 在干净夹具上答得出」两条断言）· packages/cdd-engine/src/docs/judging/__tests__/（只旧四列表头与 `## Dependency graph` 两处夹具）

#### Consumes
规格 §1.1–§1.3 · §2.1 · §4.1 的元素清单与三类形状分工 · `SkeletonAssembler` 的 probe/`TRUTH_LINES` · `HollowInvariant#tableHollow`

#### Produces
五退役 + 一 legacy 变换 + 六新增（索引列 · 索引行 · 身份 token · `Status` 格 · 决策 `#` 格 · 相位 `Record` 格）；骨架两侧同批改完（删两节、加索引节与行模板）；解析器与 hollow 两张登记面各有新表

#### Steps
- 退役四个 graph 元素与 `overall` 的 `## Rejected approaches`；`### 设计决策留存` 变换为 legacy（`presence: "optional"`，保留它那条 face 行），新增 `## Decision index`（`home: "section"` · 标题 `^## Decision index$` · `presence: "recommended"` · 声明列/行/身份 token/`Status` 格）—— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/identity` 绿
- 决策 `#` 格与相位 `Record` 格各两半（`refKind: "markdown-link"` + **整格锚点**的链接形状 `^\[[^\]]+\]\([^)]+\)$`）、选择器与值无关**且能定位空格**（`/.*/` 一类 —— `/./` 匹配不到空串，空格永不被 `DomainInvariant` 定位）；`状态` 格整格锚点三词析取；`Dependency cell` 的 `valuePattern` 降为 `^.+$`；`Phase inventory columns` 字面量改成 `| # | Phase | Conclusion | Design spec | Implementation plan | Record | Dependency |`（这行字节由 Task 2 的判据 1 表头臂判定 —— 保留迁移前表头的宪章在那条臂上红，而不是让按名取格的两面静默关掉） —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/identity` 绿；`grep -c "valuePattern" packages/cdd-engine/src/docs/identity/registry.ts` 不为零且新表头在源里每一处转义还原之后逐字节相同 —— 列序的家每张表只有一处，即那张表 `… columns` 元素的 `valuePattern`；两张表同形，各有三处读法，读的都是这同一份列序：那张 `Loc.table` 挂的选择器 · `packages/cdd-engine/src/docs/judging/invariants.ts` 的常量（`PhaseInventoryRowShapeInvariant` 的 `TableShape.columns` 直接引 `PHASE_INVENTORY_COLUMNS`，行形状判据按它判每行格数；索引侧同形的 `DECISION_INDEX_COLUMNS`）· 判据 1 的表头臂。逐字节相同由 pin 判，不靠 grep —— 源里的管道分别是 `\\|` 与 `\|` 两种转义形，字面 grep 永远命中零次。**已交付字节里这份覆盖面是不对称的**（本波补齐之前），别从「两张表同形」推出一条对索引表也成立的覆盖面：相位表三处各有断言看着（`identity/__tests__/identity.test.ts` 的 `keeps the dependency cell's pattern a locator and the header the spec's literal` —— 它内部那句注释就是 `Both declaration sites carry the header` —— 把相位表的值形状与选择器绑在一起 · `binds both column-sequence constants to the columns their declarations spell` 把常量绑在声明上 · Task 2 判据 1 的表头臂读常量），索引表只有两处被看着 —— 它的 `Loc.table` 选择器一条断言都没有（`matchOf("Decision index columns")` 全树零命中，该名字在测试侧的唯一出现是 `columnsOf(...)`，读的是 `valuePattern`）。失败面因此同形地不对称：索引表的选择器偏离那一行表头时，`pnpm -C packages/cdd-engine exec vitest run src/docs` 全绿，而新宪章里 `Decision index columns` 定位到零个候选（`Loc.table` 的 `match` 判的就是那行表头），`domain` 面对这条声明一条也不判 —— 不是红，是静默。本波把这一处补齐，两条臂都落 `identity/__tests__/identity.test.ts`：① 具名 pin `pins the index table's header line at both declaration sites, from its column constant` —— 表头由 `DECISION_INDEX_COLUMNS` 拼出（与已交付的 `PHASE_HEADER` 同一构造，即 `| ${DECISION_INDEX_COLUMNS.join(" | ")} |`），断言 `shapeOf("Decision index columns")` 与 `matchOf("Decision index columns")` 都接受它；② 一条一般性的臂 `locates every declared header line's own table, on a fixture built from declarations` —— 枚举面派生自注册表、不写手列清单：凡选择器走 `table`、`valuePattern` 是一行字面表头（除标点转义之外不含语法）的表元素自动入列，夹具也由声明拼出（父选择器点名的那一节由该注册表自己的 `home: "section"` 元素核过，标题不在夹具里手写；再拼声明还原出的表头行与一行分隔行），断言 `SelectorEngine.occurrences` 恰好定位到那一行。今树在它覆盖里的四张表是 `Issue inventory columns` · `Phase inventory columns` · `Decision index columns` · `Deviations columns` —— 最后一张在 `phase-spec` 注册表、值形状 `Overall updated\?` 除转义外不含语法，同一条纪律、同一个失败面，手列三张就漏了它；改任一处选择器即红，臂与「anchor 以 ` columns` 结尾的元素」那一集的相等另有一条断言，重建规则哪天读不出某张表，红在这里而不是让这条臂静默缩小。常量为什么还活着：把 `TableShape` 从持有序列改成持有表名、`columns` 由声明的 `valuePattern` 派生，是规格 v0.38 §4.2 判据 1 自己标为「在交付里仍未收」的那一项；常量退役之前，它是这份列序的另一处读法，不是另一个家
- 骨架两侧同批：`#renderOverall` 删那两节与 `#dependencyGraph`/两个 probe/`TRUTH_LINES` 的作废行；`#phaseTable` 的行模板换成 `Conclusion` + `Record` 两列、依赖格发子句文法；加索引节的发射（位置在 `## Program charter` 之后）—— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/skeleton` 绿；两份**生成物**各自判（不是 grep 源目录：`## Rejected approaches` 在 `phase-spec` 与 `single-spec` 两个注册表里仍是 `recommended`、装配器必须继续为它们发射 —— 源里零命中是判不到的）：`schema get overall … --output skeleton` 的产物里那两个节名零命中，`schema get phase-spec … --output skeleton` 的产物里 `## Rejected approaches` 仍在；`node packages/cdd-engine/src/bin.ts schema get overall docs/kairos/scratch/p51-skel.md --output skeleton` 的产物里新表头逐字节出现、索引节紧随 `## Program charter`
- 退役 `graphEdge` 这条 walk 的**整条链**：`packages/cdd-engine/src/docs/identity/types.ts` 的 `Walk` 成员 · `selectors.ts` 的 `case`/`#matchesText` 比较/`edgeClass` 形参/`#edgeCandidates`/公有 `edges()`/`Candidate.edgeClass` · `invariants.ts` 里 `CrosslinkInvariant` 的图边循环（删了 `Walk` 成员却不删这些，比较就成了 TS2367 的无重叠比较）· `judging.test.ts` 的 `WALKS` 九项与「每个 walk 在干净夹具上答得出」两条断言—— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/judging` 绿
- 两张登记面同批：解析器加 `## Decision index` 的表记录（`parsed.tables` 里可达）、`OVERALL_TABLE_NAMES` 补 `"Decision index"`；`DOC_FACES.overall` 删两条、给新节补一条 `face: "registration"`；`docs/judging/__tests__` 里带旧四列表头与 `## Dependency graph` 的夹具同批改到新形状（`OVERALL_TABLE_NAMES` 与它们同属一套，不一边一个）—— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/identity src/docs/judging` 绿；hollow 面在新表上判得出来（夹具里一条空表红一条）
- 记下净减读数供 Task 8 落笔用 —— checkable: 把 `declaredRegistries.overall.elements.length` 的读数（由 Task 8 写进 `docs/kairos/records/p51.md` 的 `## 结果与证据`；本文档不复述这个数）

#### Acceptance
四个 graph 元素与 `overall` 的 `Rejected approaches` 不再声明 · `### 设计决策留存` 以 legacy 且 `presence: "optional"` 在册、它那条 face 行仍解析得到 · `## Decision index` 声明齐（`home: section` · 锚点标题 · 四列 · `Status` 格）· 决策 `#` 格与相位 `Record` 格各两半齐全且整格锚点（决策侧没有 `记录` 格） · 三个格元素的**格**选择器与值无关且能定位空格（`/.*/` 一类 —— `/./` 让空格在定位那一步就被滤掉）；已交付字节里它们所挂的决策**行**定位仍要求第一格以链接开头（非链接的 `#` 格会连同整行被 `#matchesText` 丢掉）—— 行定位的放宽与那两条臂由 Task 2 持有，本波不声称 · `Dependency cell` 的 `valuePattern` 是定位 · 表头字节与规格 §2.1 同字 · 骨架两侧同批改完、两份生成物各判各的定界：`schema get overall … --output skeleton` 的产物里那两个节名零命中，`schema get phase-spec … --output skeleton` 的产物里 `## Rejected approaches` 仍在（`docs/skeleton/` 源目录不判 —— 另两个 doc type 仍要发射它） · 解析器与 `OVERALL_TABLE_NAMES` 都登记了新表 · `## Decision index` 的元素槽位**在 `OVERALL` 数组里紧随 `## Program charter`**（不追加到末尾：`SectionOrderInvariant` 按数组序给期望位次） · 两张表的 `Loc.table` 选择器各有一条「定位得到自己那张表」的臂，且每条都点名得出来 —— 相位表那条已交付（`keeps the dependency cell's pattern a locator and the header the spec's literal`），索引表那条是 `identity/__tests__/identity.test.ts` 的 `pins the index table's header line at both declaration sites, from its column constant`，Constraints 那条「凡字面表头都要有一条臂看着它」是同一文件的 `locates every declared header line's own table, on a fixture built from declarations`（枚举面派生自注册表 —— 今树四张表，含 `phase-spec` 的 `Deviations columns`），复跑 `pnpm -C packages/cdd-engine exec vitest run src/docs/identity` 全绿；任一处选择器偏离自己声明的那行表头，对应那条臂即红（两向各实跑一次：改 `Decision index columns` 的选择器字面 ⇒ 具名 pin 与一般性臂同红；改它的 `valuePattern` ⇒ 两条连同常量绑定那条红；改 `Deviations columns` 的选择器 ⇒ 只有一般性臂红，另两条全绿） · `docs/judging` 的旧表头与 `## Dependency graph` 夹具同批改准 · `docs/identity` · `docs/skeleton` 与 `docs/judging` 全绿

#### DependsOn
none

### Task 2: 判据面 —— 六条判据 · `chainLinks` 扩两处来源 · 同族豁免 · 直系条目禁令

#### Objective
落规格 §4.2 的六条判据：两条格级形状走 `domain` 面（宽定位 + 整格锚点）、依赖格由一条读原始格的判据持有文法、跨格事实读原始行/列；解析面把相位 `Record` 格与决策 `#` 格接进既有 `chainLinks`，同族判据对记录链接豁免，「记录不得是三个文档根的直系条目」另有一条判据；三条已交付的决策**格**元素的行定位放宽到与值无关（否则整格锚点在非链接的 `#` 格上永不执行），表级的 `Decision row` 仍是定位、不放宽。

#### Files
packages/cdd-engine/src/docs/judging/invariants.ts · shape-rules.ts · rules.ts · selectors.ts · __tests__/ · packages/cdd-engine/src/docs/identity/doc-parse.ts · packages/cdd-engine/src/docs/identity/__tests__/identity.test.ts（`ChainPhase` 的 `toEqual` 会因多一个 `recordCell` 键而失败） · packages/cdd-engine/src/docs/identity/registry.ts

#### Consumes
Task 1 的声明与登记面 · 规格 §4.2 的六条判据与各自的成对臂 · §4.1 的三类形状分工。**注意数据面**：`ChainPhase.recordCell` 与 `#phaseRows` 的取格**不在 Task 1**（`doc-parse.ts` 今天只取 `designCell` / `planCell` / `dependencyCell`），由本任务补；Task 1 只落了 `parsed.tables` 的表项。

#### Produces
六条判据各一条夹具红在反面（且合法值零 finding）；`chainLinks` 认四个来源；同族豁免生效；直系条目禁令有机制；三条决策格元素的行定位与第一格内容无关（表级的 `Decision row` 不变）

#### Steps
- 判据 1（行形状 + 表头）：照 `ChangeHistoryRowShapeInvariant` 参数化，**两张表各挂一条**（`## Decision index` · `## Phase inventory`），读**解析器的表记录**（`ctx.parsed.tables[...]`，续段并回同一条）：行宽臂判每行格数，表头臂逐字节判**一份与声明逐字节相同、但仍是独立常量的列序列**（索引侧 `DECISION_INDEX_COLUMNS` · 相位侧 `PHASE_INVENTORY_COLUMNS` —— 判据读的是常量，不是声明的 `valuePattern`，两者的字节由 `identity/__tests__/identity.test.ts` 的 `binds both column-sequence constants to the columns their declarations spell` 那条 pin 绑在声明上（改任一侧即红）；索引四列 · 相位七列 `#` · `Phase` · `Conclusion` · `Design spec` · `Implementation plan` · `Record` · `Dependency`）；节缺席时不红（缺席归 presence、在席零行归 `hollow`）。相位表的表头臂是**承重臂**：解析器 `#phaseRows` 按表头名取 `Record` 与 `Dependency` 两格，而 `Phase inventory columns` 的定位是值形状的 —— 旧表头既定位不到候选也不上报，于是记录地址与依赖子句两面静默关掉、契约照旧零 finding；按名取格要安全，前提是名字被判定，这一句写进源码注释与规格判据 1 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/judging` 绿；删一格红、索引表头换名红、**相位表头改回迁移前那一行**（`Scope` / `Acceptance criteria`）恰好一条红且点名该行、恢复后绿、整节缺席零 finding（`non-empty` 一行在 `judging/__tests__/judging.test.ts` 的相位表那组与 `RULE_CASES` 各一条）
- **行定位也要宽**（`registry.ts`）：三条已交付的决策**格**元素（`Decision id token` · `Decision link cell` · `Status cell`）把 `Loc.row(…, /^\|\s*\[[^\]]+\(/)` 挂在表定位下面（「该行第一格必须以链接开头」），于是不是链接的 `#` 格不是「定位到但值非法」，而是整行在 `selectors.ts` 的 `#matchesText` 那一步就被丢掉、整格锚点的值判据永不执行 —— 「空 ⇒ 红」与「见第 1 卷 ⇒ 红」两条臂造不出来，同一行上的空白 `Status` 格一并静默。把这三条**格**元素的行定位改成与值无关（按表与列位：只留 `Loc.table(Loc.heading("## Decision index"))` 这一层，不按第一格的内容）—— 放宽只挂格元素，表头就不会多出一个候选：`Loc.row` 的默认 `when: "tableBody"` 自己就把 `header: true` 的 candidate 滤掉，而 `Decision row`（走 `table` walk、没有那道守卫）**不放宽**，它留作表级定位而不是判据面。第一格形状的判定权因此只归整格锚点的 `Decision link cell`（首格的括号码由 `Decision id token` 判），一个坏格恰好两条 finding，没有第三条来自 `Decision row` —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/judging` 绿；空白 `#` 格与写 `见 [D1](docs/kairos/records/d1.md)` 的 `#` 格各**恰好**红两条（`Decision id token` · `Decision link cell`），空白 `Status` 格红一条；一条合法决策行零 finding，`| # | Decision | Ruling | Status |` 表头零 finding
- 判据 2 的形状半与判据 3：走 `domain` 面（元素声明整格锚点、选择器能定位空格 —— `/.*/` 一类）—— checkable: 夹具里 `#` 格 / `Record` 格写成「见第 1 卷」红一条、三格各留空一条（空白 `Status` 格 · 空白 `#` 格 · 空白相位 `Record` 格各红一条 —— 宽定位才把空格定位到）、状态值 `accepted（旧）` 红一条（锚点生效）、三词之一零 finding
- 先把干净夹具迁到新文法：`judging.test.ts` 的 `OVERALL` 夹具四列表头换成七列、`none` / `P1` 两格依赖格换成子句文法（`none` 落成单独一条 `‖`、`P1` 落成一条 `depends-on P1（hard：…）`）、**两行的 `Record` 格各写成一条目标在夹具 world 里存在的 markdown 链接**（判据 2 的两半都落在同一行上：形状半要整格是链接，解析半要它解析得到）—— 夹具里出现的**每一个记录链接目标**都进 `CLEAN_FILES`，逐个点名：`docs/kairos/records/p1.md`（`PHASE_ROW_1` 的 `Record` 格）· `docs/kairos/records/p2.md`（`PHASE_ROW_2` 的 `Record` 格 —— 干净相位表有两行，只加 `p1` 会让干净夹具在 `P2` 那行多一条 `file-existence`）· `docs/kairos/records/d1.md`（决策行 `#` 格已经写着的地址；第 5 步把决策 `#` 格接进 `chainLinks` 之后它也要解析得到），三条都写成 repo-root 形式，与 `CLEAN_FILES` 既有键同形。同一批里**两条反面臂的构造随依赖格改锚**：`phase-id-unique` 的重号臂与 `crosslink` 的未注册目标臂今天都靠替换旧格字面取违规值（`| none |` · `| P1 |`），迁移之后这两个字面在夹具里消失、替换静默变成空操作 ⇒ 两条臂不再产生违规，只红在「没有 finding」上；改锚的做法是**从夹具自己的行构造**：重号臂追加一份 `PHASE_ROW_1` 的副本（同一身份 token，整行复制，不借依赖格的字面制造差异），`crosslink` 臂把子句目标换成未注册的 `P9`（替换 `depends-on P1（` 这个子句头，不替换整格）—— checkable: 该测试在新判据下仍绿；`phase-id-unique` 与 `crosslink` 两条臂各自仍红在它们自己的 rule id 上
- 依赖格的括号模型只有一份：`DependencyClauses` 的切分器（`#split`，何处是 ` · ` 子句界）与读取器（`#partsOf`，子句体从何起到何止）各持一份「哪对括号算括号」的模型时，一个文法上合法的格会被读取器拒掉 —— 一条 `depends-on P1（hard：A (b） · C）` 的切分说「一条子句」而读取说不合文法。抽一个私有的深度判定（一个常量 `PAREN_DEPTH` + 一个函数 `#depthStep`，两种宽度都在常量里），两半都只走它；「括号一律全角」保持为写作规则（规格 §3.1），不进判据 —— checkable: 成对臂落在 `judging/__tests__/judging.test.ts` 的「依赖格的一份括号模型」那一组：附注里的 ASCII 括号对零拒绝 · 附注含 ASCII `(` 的整格零拒绝 · 体由任一宽度的右括号收尾同样读出同一条子句，而括号未闭合仍恰好一条红、退役的箭头形仍恰好一条红（不宽文法）；一条命令复跑整套：`pnpm -C packages/cdd-engine exec vitest run src/docs/judging src/docs/identity`；真语料 51 行依赖格零拒绝
- 判据 4 的第二半**变了**：规格 §4.2 把「格内每个编号都要解析」从「指过去即可」改成交付项 —— `CrosslinkInvariant.#overallCrosslinks` 的整格扫要收窄到 `depends-on` 子句的目标，`<annotation>` 里的相位号不判（附注按 §3.1 逐字保留，回填搬进去的理由里就有相位号）；子句读取与判据 4 第一半共用同一份，不从附注里二次取号 —— checkable: 夹具里一条附注含未注册相位号的合法格零 finding；一条 `depends-on` 目标未注册红一条
- 判据 4 的第一半：一条读**原始格文本**的判据，文法按 §3.1 的字面量持有（**不住 `Dependency cell` 的 `valuePattern`**）；`domain` 面不再判这一列的**文法**，它在这一列**保留恰好一条判定** —— 这一格不为空（与 `registry.ts` 的已交付注释同句），这一条靠 `Dependency cell` 的 `^.+$` **加** `/.*/` 宽定位两半：选择器一旦收成值形状就定位不到空格，`^.+$` 成了死声明 —— checkable: 夹具里 `P3 -> P4` 恰一条红（不是两条）；一条合法 `depends-on P<n>（hard：<附注含 · >）` 零拒绝；一条附注里带 ASCII 括号对的格同样零拒绝（切分与解析同走一份深度模型，见「依赖格的括号模型」那一步）；**空依赖格这一列的行为与它的夹具**：一条相位行把依赖格写空会恰好得到一条 `domain` finding（field `Dependency cell`），相邻写 `‖（no hard dependency）` 的相位行零 finding —— 这一条靠 `^.+$` 加 `/.*/` 两半成立，两半各有一条 pin：成对臂落在 `judging/__tests__/judging.test.ts`（一条相位行把依赖格写空 ⇒ 恰好一条 `domain`，field `Dependency cell`；相邻写 `‖（no hard dependency）` 的相位行零 finding），宽度 pin 落在 `identity/__tests__/identity.test.ts`（`matchOf("Dependency cell").test("")` 为 `true`）—— 两向实跑一次：把 `match` 收成 `/^P\d+/` 时两条臂同时红（空依赖格 0 条 `domain` · 宽度 pin 答 `false`），恢复 `/.*/` 时全绿，读数写进 `docs/kairos/records/p51.md` 的 `## 结果与证据`；`identity/__tests__/identity.test.ts` 依赖格那条 `it` 的另一半是 `shapeOf("Dependency cell").source === "^.+$"` 与 `shapeOf("Dependency cell").test("") === false`，`^.+$` 不匹配空串、那个 `false` 正是「空即红」的凭据
- `chainLinks` 加两处来源 —— **先补数据面**：`ChainPhase` 加 `recordCell`、`#phaseRows` 取那一列（Task 1 只落了 `parsed.tables` 的表项）、同族判据对记录链接豁免、直系条目禁令另立一条 —— checkable: 夹具里记录链接指向不存在的文件红一条；指向根的子目录零 finding；直接躺在 doc root 里红一条；一条合法记录链接在 `sibling-scan` 上零 finding；`pnpm -C packages/cdd-engine exec vitest run src/docs/identity src/docs/judging` 绿（`ChainPhase` 多一个 `recordCell` 键，`docs/identity/__tests__` 里那条 `toEqual` 随它同批补键 —— 只跑 `src/docs/judging` 看不见它，那条断言要等到全量 `validate` 才第一次红）
- 判据 5（标记不重复）· 判据 6（一条裁定一个地址，**按解析后的文件身份比**）—— checkable: 两行都写 `[D5](…)` 红一条；两条合法写法指向同一文件也红一条
- legacy 锚点臂：一份只写旧标题 `### 设计决策留存`（节内带一处路径加行号的坐标 token）的 `overall` 夹具在 `line-coordinate` 上零 finding；把 legacy 元素从注册表拿掉后同一条夹具红 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/judging` 绿；该臂两向各验一次（留元素绿、去元素红）

#### Acceptance
六条判据 + 直系条目禁令各有反面臂、且合法值零 finding（行形状那一条的**表头臂两张表各一条**：索引表头换名红；相位表头改回迁移前那一行恰好一条红、点名该行，恢复后绿 —— 这是让解析器按名取格的那两面不被静默关掉的承重臂） · 一格留空 ⇒ 红落在四个格上（空白 `Status` 格 · 空白 `#` 格 · 空白相位 `Record` 格 · 空白依赖格），四条各有夹具臂：前三条正是宽定位才造得出来，第四条落在 `Dependency cell` 的 `^.+$` 上、且只在 `/.*/` 宽定位下才执行得到（成对臂与宽度 pin 都已交付，两向实跑读数在 `docs/kairos/records/p51.md` 的 `## 结果与证据`） · 决策行按表与列位定位、与第一格内容无关（行定位不宽则空白与散文 `#` 格连同整行被丢，三条臂里两条造不出来；放宽只挂三条**格**元素，`Decision row` 仍是表级定位，一个坏格恰好两条 finding） · 依赖格的**文法**只由那一条读原始格的判据判，`domain` 面在这一列只判空（空依赖格 ⇒ 恰好一条 `domain` finding，写 `‖（no hard dependency）` 的相邻行零 finding） · 依赖格的括号模型只有一份：切分与解析同走一个深度判定（`PAREN_DEPTH` + `#depthStep`），附注里的 ASCII 括号对零拒绝、未闭合的括号仍恰好一条红、退役的箭头形仍恰好一条红· `chainLinks` 认四个来源 · 索引节缺席时不红 · 只写旧标题的宪章在 `line-coordinate` 上零 finding（去元素则红）· `docs/identity` 与 `docs/judging` 全绿

#### DependsOn
Task 1

### Task 3: 消费面字节 —— 判据体三句 · 双语 README · 两个技能 · 写作纪律 · 骨架臂

#### Objective
改准判据体与两份 README 里本相位动过的面；两个技能文件的同步清单与计数词改准；「一行断言、文件解释」写进三个 writer 面；给骨架补一条臂（生成的 `overall` 骨架逐槽填满后整份契约判它零 finding）。

#### Files
packages/cdd-engine/src/docs/judging/criteria.ts · packages/cdd-engine/README.md · packages/cdd-engine/README.zh-CN.md · packages/kairos/skills/cdd-design/SKILL.md · packages/kairos/skills/cdd-spec-writer/SKILL.md · packages/kairos/skills/cdd-plan/SKILL.md · packages/cdd-engine/src/docs/skeleton/__tests__/

#### Consumes
Task 1 的骨架与登记面 · Task 2 的判据（骨架臂要它们在位）· 规格 §3.3(e)(f) · §5

#### Produces
`docCharterAxes` 第 (1)(2)(3) 条改写、第 (5) 条不动；README 双语整句改准；两技能零 `four-table`、清单不再枚举依赖图；三个 writer 面持那条纪律；一条骨架臂

#### Steps
- 改 `docCharterAxes` 第 (1)(2)(3) 条：Scope→Conclusion · 依赖图/边→依赖格 · 验收格→Record 地址；第 (5) 条（`the change record`，即 `## Change history`）逐字不动 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/judging/__tests__/criteria.test.ts` 绿；`grep -c "Dependency graph" packages/cdd-engine/src/docs/judging/criteria.ts` 为 0；`grep -c "every phase's Scope\|each row's acceptance" packages/cdd-engine/src/docs/judging/criteria.ts` 为 0（两条旧半句都改掉）
- README 双语那一整句按三处改准（结论 · 记录地址 · 依赖格），两份成对 —— checkable: `grep -c "dependency graph\|Dependency graph\|依赖图" packages/cdd-engine/README.md packages/cdd-engine/README.zh-CN.md` 为零；`grep -c "each phase's scope is a program increment\|every acceptance cell is decidable\|每个 phase 的 scope 是程序增量\|验收格在该相位收口时可判" packages/cdd-engine/README.md packages/cdd-engine/README.zh-CN.md` 为零
- 两技能文件各删同步清单里的一项、**四处**计数词（含一处大写开头）改成点名清单 —— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 绿；`grep -ric "four-table" packages/kairos/skills/ | grep -v ":0"` 零行
- 三个 writer 面写「一行断言、文件解释」（两个文件正文 + `cdd-design` 两个节点），不新增结构性章节 —— checkable: `grep -rl "one line asserts, the record explains" packages/kairos/skills/ | wc -l` 为 3
- 补骨架臂：生成的 `overall` 骨架逐槽填满后，整份契约判它零 finding —— checkable: 该臂在把某列字节收紧一次后红、恢复后绿

#### Acceptance
判据体第 (1)(2)(3) 条改准、第 (5) 条逐字不变 · README 双语整句改准且两份同形 · 两技能零 `four-table`（含大写）· 三个 writer 面都持那条纪律且不新增结构章节 · 骨架臂存在且能红能绿

#### DependsOn
Task 1, Task 2

### Task 4: 语料回填 —— 决策（索引 + 记录）

#### Objective
先修行形状，再落一条小样验链，然后把 `定案` 的长正文与 `落点` 搬进决策记录；索引行只留一句断言、状态与 `#` 格的链接。

#### Files
docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md · docs/kairos/records/

#### Consumes
Task 1 的声明 · Task 2 的六条判据（此刻门已在位）

#### Produces
`### 设计决策留存` 换成 `## Decision index`（四列）；每条决策一份记录文件；小样先验链

#### Steps
- 先修行形状：`D93` 一类被空行切断的行并回一行、格内裸 `|` 转义、行补齐到**四格** —— checkable: `awk -F'|' '{gsub(/\\\|/,"")} /^\| \[?D[0-9]+/{print NF-2}' docs/kairos/overalls/…-overall.md | sort -u` 只输出 `4`（先抹转义再数格；**锚在身份 token 上**：`\[?` 让 `| D101 |` 与 `| [D101](…) |` 两种形态都命中 —— 锚 `^\| D` 会在第 5 步把首格改写成链接之后整张表零命中，锚 `^\| \[D` 则在本步尚未改写时零命中，两种窄锚都会让门在形状到位那一刻失效）
- 落一条小样：一条决策的正文搬进 `docs/kairos/records/` 的一份文件、索引行 `#` 格挂链接；零 finding 由波次评审确认 —— checkable: 该记录文件存在且零 `slug:` / 零 `doc-type:`；索引里 `#` 格带链接的行数等于记录文件数（小样阶段为 1）
- `Status` 的**填法**照规格 §1.1 写死：默认 `accepted`，只有**整条裁定**被推翻才写 `superseded` / `deprecated`；两个搜索点只是「去哪儿看」，不是填法 —— 决策表里搜「作废」命中的行讲的都是**子项或理由**作废（`D28` · `D64` · `D98` · `D101` · `D104`），仍是 `accepted`；标题含「形态」的 `D95`（形态被 `D104` 整条替换、注册仍活）也仍是 `accepted`。**本仓回填后全取 `accepted` 是正确结果**，不是漏判 —— 闭值集判据只判「值合不合法」，判不了「填得对不对」，所以填法必须由这一步人工落实
- 改名有主：把母宪章 `### 设计决策留存` 改成 `## Decision index`（**缺席不报** —— presence 是 `recommended`、判据 1 又写明「节缺席时不红」，漏做改名会让六条判据全部零候选，语料面对新形状整体惰性）—— checkable: `grep -c "^## Decision index$" docs/kairos/overalls/*.md` 为 1；`grep -c "^### 设计决策留存" docs/kairos/overalls/*.md` 为 0
- 批量搬：`定案` 只留粗体那一句（`D1` · `D4` · `D69` 由作者撰写一次）、其余进 `## 为什么`，`落点` 进 `## 落点`，`#` 格写成 `[D101](<路径>)`，状态取三词之一 —— checkable: 索引行 `#` 格里的链接目标按**解析后的文件身份**两两不同 —— 两条合法写法（`docs/kairos/records/d5.md` 与 `../records/d5.md`）解到同一个文件也算重，判的是已交付的 `decision-address-unique` 那条规则（`cdd review --type overall` 在本仓宪章上跑一次）；`sort | uniq -d` 只作辅助提示、不作判据 —— 两个不同的字符串在它那里打印不出任何东西；每份记录含 `## 为什么` 与 `## 落点`

#### Acceptance
索引表头四列且逐字节匹配 · 一条小样先落、批量搬在其后 · 每条决策都有记录且地址唯一 —— 按解析后的文件身份比（地址住 `#` 格；同一个文件的两种合法写法也算重）· `定案` 每行一句断言 · 三行例外由作者撰写且记录留原文 · 状态取三词之一且填法按规格 §1.1/§1.2（默认 `accepted`，只有整条裁定被推翻才写后两词），闭值集门只判值合不合法、不替代这条填法

#### DependsOn
Task 1, Task 2

### Task 5: 语料回填 —— 相位（依赖格 + Conclusion + Record + 章节改写 + 注册行）

#### Objective
把相位行的 `Scope` / `Acceptance criteria` 换成 `Conclusion` / `Record`，散文搬进相位记录；依赖格逐行合并两处的字节（`P48` · `P39` · `P1`/`P2` · 三段重排理由 · 无附注的十格）；删 `## Dependency graph` 整节并改准 `## Document scope` 与 `## Maintenance`；回填本相位注册行（§6 的清单逐项）。

#### Files
docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md · docs/kairos/records/ · AGENTS.md（消费者面的那两处：布局表补 `docs/kairos/records/` 一行 —— 与三个文档根并列、并写明它不是文档根；语言政策那一句把 `docs/kairos/records/**` 与三个文档根并列成中文面）

#### Consumes
Task 4 之后的行（同一份文档，串行）· 规格 §2.1 · §3.1–§3.4 · §6

#### Produces
相位表七列新语义；依赖图与执行序段消失；每行相位一份记录；注册行旧读数逐项改准

#### Steps
- 依赖格逐行合并：`P48` 按图写 `depends-on P47（hard：…）` · `P39` 补 `‖` · `P1`/`P2` 的跨程序格改成 `‖` 并指向 D8 · **十格**的理由从被删的图行搬进格（`P4`–`P12` 九格整格只有类标；**`P3` 的第一条子句 `P1 ->(hard)` 同样无附注**，理由只在 `P1 -> P3 (hard: P3 commander 框架化须 P1 face 重塑先行…)` 那一行）· `P41`–`P43` 三行同理 · 三段重排（`P40` · `P41`–`P43` · `P44`）的理由补足**并指回它所依据的决策记录**（`P44` 那一格已持 `同 D96`，是三组里唯一完整的一格；另两组补足后也要带上依据，否则 `## Document scope` 的重排授权指向一句无出处的散文） —— checkable: `grep -c "无硬依赖（" docs/kairos/overalls/*.md` 为 0；`grep -c -- "->(" docs/kairos/overalls/*.md` 为 0；三段重排所覆盖的四格各带一个可解析的裁定引用：`awk '/^## Phase inventory/{f=1;next} /^## /{f=0} f' docs/kairos/overalls/*.md | awk '/^\| P4[0-3] \|/ {line=$0; gsub(/\\\|/,"|",line); n=split(line,a,"|"); if (a[n-1] ~ /D[0-9]+/) c++} END{print c+0}'` 为 4（先抹转义再切格，读切完的倒数第二格 —— 依赖格 —— 里的 `D<n>` 引用；理由在格内、依据也必须在格内，`## Document scope` 的重排授权才指得着）
- **先落一条相位小样**：挑一行（`P51` 自己）把散文搬进该行的 `Record` 文件、并把格里的链接挂上 —— 相位 `Record` 链接这条面在语料上零命中，第一次对真实文档运行就是 51 行；先验一条，零 finding 再由波次评审确认，然后整表铺开 —— checkable: 该行 `Record` 格是一条解析得到的链接、记录文件含 `## 意图` 与 `## 结果与证据`
- `Scope` → `Conclusion`（一句）、`Acceptance criteria` → `Record`（地址格），散文搬进相位记录 —— checkable: `awk -F'|' '/^## Phase inventory/{f=1;next} /^## /{f=0} f&&/^\| P[0-9]+ \|/{gsub(/\\\|/,"")} f&&/^\| P[0-9]+ \|/{print NF-2}' docs/kairos/overalls/…-overall.md | sort -u` 只输出 `7`（按节定界、先抹转义再数格）；表头逐字节等于 `| # | Phase | Conclusion | Design spec | Implementation plan | Record | Dependency |`
- 删 `## Dependency graph` 整节（含执行序段与 legend）、跨程序注记归决策记录；改准 `## Document scope`（**四处**：三处节名 + 那句「仅 `P1 ‖ P2` 无硬依赖（…）」改成指向两格的依赖格）+ 重排授权的新指称，与 `## Maintenance` 那张表清单（**两半**：依赖图一项**去掉**、决策索引一项**进** —— 只删不加会让清单剩四项而句子仍称「五表」）—— checkable: `grep -c "^## Dependency graph" docs/kairos/overalls/*.md` 为 0；`grep -c -- "->(" docs/kairos/overalls/*.md` 为 0；命中面按节说清、不用全域零命中：`awk '/^## Document scope/,/^## File paths/' docs/kairos/overalls/*.md | grep -c -F "Dependency graph"` 为 0，`awk '/^## Maintenance/,/^## Change history/' docs/kairos/overalls/*.md | grep -c -F "Dependency graph"` 为 0（这两节正是本步改写的两节，`## Maintenance` 的清单与 `## Document scope` 的四处都在命中面上），而同一区间里加进来的那一项在席：`awk '/^## Maintenance/,/^## Change history/' docs/kairos/overalls/*.md | grep -c -F "Decision index"` 为 1（只判删除会让清单剩四项而句子仍称「五表」，这一门判的正是补进去的那一项）；四处登记之外零命中：`awk '/^## Program charter/{h=1} /^## Phase inventory/{h=0} /^## Change history/{h=1} !h && $0 !~ /^\| P51 \|/' docs/kairos/overalls/*.md | grep -c -F "Dependency graph"` 为 0（**四处**豁免：`## Program charter` 的裁定行 · `## Issue inventory` · **`## Phase inventory` 的 P51 注册行**（§6 第 7 项要把它改写成枚举，枚举的第一项正是这个节名）· `## Change history`）；**`执行序` 不在门里** —— `P39` 的依赖格把那句「执行序排末位」原样搬进 `‖（<annotation>）`（§3.1 的逐字保留），它合法地留在相位表里；门的命中面是那两个**节名与箭头形**，不是那个词
- 回填本相位注册行，**§6 的清单逐项**（含「索引列写作五列」与两处 `decision-id`；**`## Phase inventory` 的 P49 行第 ⑧ 项**里那条「`overall` 也发 `## Rejected approaches`」的能力宣告 —— 本波之后它不再发。注意：这条改法是 §6 第 7 项的「枚举即计数」，枚举**必须**包含 `## Rejected approaches` 这个名字 ⇒ 它**不能**进零命中的 grep（那会让门恒红，或逼人把枚举改回假数）；门只判「四处净减」这个假数不在，并另判 P49 那一行不再宣告 `overall` 发本节）—— checkable: `awk '/^\| P51 \|/' docs/kairos/overalls/*.md | grep -c '44 → 39\|四条判据\|8/50\|3%\|三个 writer\|同形\|今天的形状\|decision-id\|状态 / 记录\|superseded-by\|被否方案\|理由进相位记录\|facet 变 table\|升为 `## Decision index`\|四处净减'` 为 0（这串只收规格 §6 作废的旧读数；`Rejected approaches` **不在**零命中清单里 —— §6 第 7 项要它作为枚举项留在行里，把它放进门会让门恒红或逼人把枚举改回假数）；`awk '/^## Phase inventory/{f=1;next} /^## /{f=0} f' docs/kairos/overalls/*.md | awk '/^\| P49 \|/' | grep -c -F '`overall` · `phase-spec`'` 为 0（能力宣告在**相位行**第 ⑧ 项，Issue 行的 P49 行没有这句；门读的正是相位行，今日读 1）

#### Acceptance
相位表七列且逐字节表头匹配 · 依赖格全落在子句文法内、理由逐字保留 · 三段重排所覆盖的四格各带一个解析得到的裁定引用 · `## Dependency graph` 与执行序段消失 · `## Document scope` 与 `## Maintenance` 改准 · 每行相位各有一份记录且路径唯一，记录内标题集逐字是 §2.3 的 `## 意图` 与 `## 结果与证据`（散文逐列搬进去：`Scope` 进 `## 意图`、`Acceptance criteria` 进 `## 结果与证据`） · 注册行按 §6 逐项改准 · P49 的相位行不再宣告 `overall` 发 `## Rejected approaches`（§6 第 7 项的枚举仍逐字列出该节名）

#### DependsOn
Task 4

### Task 6: 骨架样例行的占位形

#### Objective
把 `SkeletonAssembler` 的样例行从「具体编号的路径」（`docs/kairos/records/d1.md`）改成**占位形**（`dN.md` / `pN.md` / `pM.md`）：样例只示意「记录住哪、地址是一条链接」，不教文件名 —— 判据既不读目录也不读文件名。两行相位样例用不同占位，因为「一条一地址」是索引的真不变量。占位形的拼法是**整格包在一对尖括号里**：两道链接判据都在判定之前跳过它（§2.1），所以骨架臂的零 finding 由这条豁免挣来，而不是由夹具替样例行把文件造出来。

#### Files
packages/cdd-engine/src/docs/skeleton/assembler.ts · packages/cdd-engine/src/docs/skeleton/__tests__/skeleton.test.ts

#### Consumes
规格 §2.1 的占位形（整格包在尖括号里的目标是「还没写」）· §4.3 的不判清单 · 骨架的行模板那一条验收（夹具世界一条记录坐标都不登记）· Task 1 已交付的索引节与行模板 · **真实的内容前置是 `Task 3`**：`docs/skeleton/__tests__/` 的成对臂与 `SkeletonAssembler` 的样例行由它写进树上，本任务的占位形改的是那批字节。`DependsOn` 的另一条边 `Task 5` 是**批次闭合边**、不是内容前置 —— 它是最后一个已闭合的任务，两个开启的任务必须排在它之后才独占一层。

#### Produces
样例行发整格占位形 `[DN](<docs/kairos/records/dN.md>)` · `[PN](<docs/kairos/records/pN.md>)` · `[PM](<docs/kairos/records/pM.md>)`；骨架臂的夹具 world 一条记录坐标都不登记（`read` 一律 `null`、`exists` 一律 `false`），同一夹具带成对臂

#### Steps
- `SkeletonAssembler.#recordLink` 发整格占位形：链接文字里的 marker 原样保留（`[DN]` 里仍是 `DN`），首字母小写只施加在目标路径的文件名上（`DN` → `dN.md`），整格包在一对尖括号里；`SkeletonAssembler.#phaseTable` 的 `row()` 收一个独立的记录标记参数，两行相位样例各用一个占位 —— checkable: `node packages/cdd-engine/src/bin.ts schema get overall <仓内一次性路径> --output skeleton` 的产物里三处样例行逐字节是 `[DN](<docs/kairos/records/dN.md>)` · `[PN](<docs/kairos/records/pN.md>)` · `[PM](<docs/kairos/records/pM.md>)`
- 骨架臂写成两半：夹具 world 一条记录坐标都不登记 —— 不按路径白名单答「有」，样例行点名的坐标也算在内；同一夹具上补成对臂 —— 整格占位形 ⇒ 填满后零 finding，样例行去掉尖括号的裸拼写 ⇒ `Decision index` 与相位两行各一条 `file-existence` —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/skeleton` 绿（18 项），且那条成对臂的期望三元组逐字是 `Decision index` · `Phase inventory · P1` · `Phase inventory · P2`

#### Acceptance
样例行三处逐字节是整格占位形（目标路径在尖括号里）· 骨架臂的夹具 world 一条记录坐标都不登记、成对臂在位（占位形零 finding，去掉尖括号 ⇒ `Decision index` 与相位两行各一条 `file-existence`）· 引擎侧没有任何判据读目录或文件名（`grep -rn "records/" packages/cdd-engine/src/docs/identity/ packages/cdd-engine/src/docs/judging/ --exclude-dir=__tests__` 零命中；同一对切片上 `grep -rn "readdirSync\|readFileSync" packages/cdd-engine/src/docs/identity/ packages/cdd-engine/src/docs/judging/ --exclude-dir=__tests__` 也零命中 —— `__tests__` 排除在外：夹具里出现记录路径是合法的，这条门判的是判据与声明源码不点名那个目录、也不自己读盘）

#### DependsOn
Task 3, Task 5

### Task 7: 两条通路的纪律写进三份 skill

#### Objective
把 D112 的两条通路写进 `cdd-design` 的 I2 与两个 writer 的写权段（规格 §7）：人说的决定由编排器直接落文档，评审 finding 与 rulings 经 sidecar 由修复轮应用，两半不可互换。消费面只写一般原则，不写本相位历史，不新增结构性章节，不加判据。

#### Files
packages/kairos/skills/cdd-design/SKILL.md · packages/kairos/skills/cdd-spec-writer/SKILL.md · packages/kairos/skills/cdd-plan/SKILL.md

#### Consumes
规格 §7 的三处落点与逐字句子 · D112 的裁定本体 · **真实的内容前置是 `Task 3`**：三份 `SKILL.md` 的「一行断言、文件解释」由它写进树上，本任务在同一批文件上加两条通路。`DependsOn` 的另一条边 `Task 5` 是**批次闭合边**、不是内容前置 —— 它是最后一个已闭合的任务，两个开启的任务必须排在它之后才独占一层。

#### Produces
`cdd-design` 的 I2 含 `Two lanes, and no borrowing between them` 一句与它的机制理由；两个 writer 的写权段分成两半并互相点名

#### Steps
- `cdd-design` 的 I2 正文补那条正面规则（逐字按规格 §7）与一句 `doc-drift` 的机制理由，与既有的 `must not edit in place as a substitute` 并排 —— checkable: `grep -c "Two lanes, and no borrowing between them" packages/kairos/skills/cdd-design/SKILL.md` 为 1；`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 绿
- `cdd-spec-writer` 与 `cdd-plan` 的写权段分成「作者写文档 / 修复轮写处置」两半、互相点名，既有的「不得整份交给只握 brief 的子进程」保留 —— **两半不得在写权子句内部开新的加粗子句起点**：`packages/kairos/tests/self-review-obligations.test.ts` 的 `clauseOf` 从 `**Write authority**` 截到下一个 ` **大写`，给两半各挂一个加粗标签会把子句截短，那条 pin 要求截出的子句仍含 `content face` · `structure face` · `written in this session`；两半靠那句逐字话承载，不靠新增加粗标签 —— checkable: 两份文件各含逐字句 `The author writes the document; the fix round writes the dispositions.` 一次（它把两半写在同一句里，缺任一半这句就不成立），且必须住在 `**Write authority**` 那一段里：`grep -F "**Write authority**" <file> | grep -c -F "The author writes the document; the fix round writes the dispositions."` 与 `grep -c -F "The author writes the document; the fix round writes the dispositions." <file>` 两份文件各为 1；`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 绿；`pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` 绿（子句未截短）
- 结构面零变化：三份文件的 `##` / `###` 集合与相位前逐字相同，且不出现相位号与程序史 —— checkable: `grep -nE "P[0-9]+|相位 [0-9]" packages/kairos/skills/cdd-design/SKILL.md packages/kairos/skills/cdd-spec-writer/SKILL.md packages/kairos/skills/cdd-plan/SKILL.md` 零命中

#### Acceptance
I2 含那句正面规则与机制理由 · 两个 writer 的写权段两半互点名，且逐字句 `The author writes the document; the fix round writes the dispositions.` 各一次住在写权段里 · 写权子句未被截短（两半不开新的加粗子句起点，`pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` 绿） · 三份文件的标题集不变 · 零相位号与程序史 · 无新判据 · `tests/skill-anatomy.test.ts` 绿

#### DependsOn
Task 3, Task 5

### Task 8: changeset 与全量验证

#### Objective
两包各一份 `minor` changeset（正文含消费者宪章的迁移说明），跑全量门，并把引擎侧的净减读数写进 `docs/kairos/records/p51.md` 的 `## 结果与证据`。

#### Files
.changeset/ · docs/kairos/records/p51.md

#### Consumes
Task 1–Task 7 的全部改动

#### Produces
两份 changeset；`pnpm run validate` exit 0；`emit:check` fresh；净减读数写进 `docs/kairos/records/p51.md` 的 `## 结果与证据`

#### Steps
- 写 `.changeset/p51-index-engine.md`（元素退役/legacy 变换/新增 · 六条判据与直系条目禁令 · 骨架两侧 · 判据体三句 · 解析器与 hollow 两张登记面）与 `.changeset/p51-index-skills.md`（两技能清单与计数词 · 三个 writer 面的纪律 · 两条通路的纪律：`cdd-design` 的 I2 正面规则、`cdd-spec-writer` 与 `cdd-plan` 的写权两半），正文枚举不写数、含迁移说明 —— checkable: `pnpm exec changeset status` 列出两包与 minor
- 跑全量门与净减读数 —— checkable: `pnpm run validate` exit 0；`pnpm run emit:check` 报 fresh；`declaredRegistries.overall.elements.length` 的读数写进 `docs/kairos/records/p51.md` 的 `## 结果与证据`（本文档不复述这个数）

#### Acceptance
两份 changeset 各点名一包、minor、正文无计数且含迁移说明，覆盖范围逐项对得上规格 Constraints 的「changeset 随交付」那一条枚举 · `pnpm run validate` exit 0 · `emit:check` fresh · 净减读数在 `docs/kairos/records/p51.md` 的 `## 结果与证据` 里

#### DependsOn
Task 3, Task 5, Task 6, Task 7

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-03 | 初稿（本会话撰写 · D110）：六个任务、五层依赖。 | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.2 | 2026-12-03 | 评审 1 的全部意见落地：骨架移除侧并入 Task 1 · 语料 checkable 改成字节谓词 · `four-table` 门大小写不敏感 · 补 `cdd-plan/SKILL.md` 与三个 writer 面 · 注册行回填扩到 §6 全项 · 相位记录数改成「行数等于记录数」 · 判据 2 补两臂与直系条目禁令的独立机制 · 钉 `presence` | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.3 | 2026-12-03 | 评审 1 的签收轮：补四处被自身改法带坏的判据（骨架 checkable 的目标路径 · Task 2 的 Files · 验收读回 · 跨程序格的验收行）。 | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.4 | 2026-12-03 | 评审 2 的全部意见落地：行宽门按节定界 · 表头门判生成物 · `presence` 改 `recommended` · `Dependency cell` 的声明改写补进 Task 1 · `chainLinks` 的数据面补进 Task 2 · 小样的零 finding 交给波次评审 · 判据体与纪律的门改准 · 注册行门补「同形」 · 判据 4 补绿臂 | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.5 | 2026-12-03 | 跟规格 v0.17：撤掉 `RefKind` 的 `decision-id`，Task 1 与判据 3 同步。 | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.6 | 2026-12-03 | 评审 2 的签收轮：补两处残留（Task 2 的 `doc-parse` 数据面 · 注册行门）。 | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.7 | 2026-12-03 | 跟规格 v0.19：决策侧标记即地址（`#` 格是链接，取消独立 `记录` 列），状态收成三词，判据 3 删掉存在半。 | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.8 | 2026-12-03 | 跟规格 v0.20：补「解析器表记录 + `OVERALL_TABLE_NAMES` 同批登记」；判据 1 写死读解析器的表记录；Task 5 补五列那一处。 | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.9 | 2026-12-03 | 跟规格 v0.22：判据机制按形状种类分三路（宽定位 + 锚点由 `domain` 判 · 自由文本文法由一条读原始格的判据 · 跨格事实读原始行/列）；元素 `home: section` + 锚点标题。 | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.10 | 2026-12-03 | 评审 3 的全部意见落地（本会话亲手重写，任务边界有变）：**Task 1 = 声明 + 发射 + 两张登记面**（元素的声明与骨架发射同波，否则 `#assertConsumed` 当场 throw，那一波永远绿不了）· Task 3 与 Task 4 都 `DependsOn: Task 1, Task 2`（门必须在回填之前在位）· `Dependency cell` 的 `valuePattern` 按规格 v0.23 降为定位、文法由判据 4 按 §3.1 字面量持有 · 行宽门先抹 `\|` 再数格（语料 17 行带转义竖线）· Task 4 的行宽门改四格 · 目录 `grep -c` 改成 `-rl \| wc -l` · 注册行门覆盖 §6 十一项 · 判据 2 的 checkable 删掉已撤的 `superseded-by` · 判据体的门补第 (1)(3) 半句 · 净减读数写进 Task 6 的收口证据 · 旧锚点按规格 v0.24 改成 legacy **元素**（不是只留 face 行） | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.11 | 2026-12-03 | 评审 3 的签收轮（`cdd:docs-fix`）：十一条裁定逐条核过树上字节，主体已由上一版亲手落地（Task 1 的声明与发射同波 · `Dependency cell` 的 `valuePattern` 降为定位 · 两处行宽门先抹 `\|` 再数格 · 旧 facet 变换为 legacy 元素 · 目录 `grep` 改 `-rl` · Task 4 的 `DependsOn` 补 Task 2 · 净减读数进 Task 6 的收口证据），只补四处残留 —— Task 1 的 `Files` · 第 4 步与验收补上 `docs/judging/__tests__` 的旧四列表头与 `## Dependency graph` 夹具（`OVERALL_TABLE_NAMES` 与它们同属一套，不一边一个；不补则 Task 1 自己那道 `src/docs/judging` 门绿不了）· Task 2 补 legacy 锚点臂（只写旧标题的整体宪章在 `line-coordinate` 上零 finding，去元素则红）· 判据体那条门的旧半句字面量改准（`every phase's Scope` · `each row's acceptance`），README 的门补中文侧验收格一串 · §6 的计数词改成「逐项」（规格那张清单才是计数），相位行宽门写出实际命令 | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.12 | 2026-12-03 | 评审 4 的全部意见落地（本会话亲手改）：**门的命中面**不再连累合法语料 —— `## Rejected approaches` 在另两个 doc type 仍要发射，所以门改成判两份**生成物**；`执行序` 不在门里（`P39` 的附注逐字保留它）· **`graphEdge` walk 的退役进交付**（连同 `judging.test.ts` 的 `WALKS` 与「每个 walk 答得出」两条断言，`Files` 补 `selectors.ts` 与该测试）· 干净夹具的依赖格先迁到新文法 · 元素槽位（紧随 `## Program charter`）写进验收 · 表头在源里出现两次且逐字节相同 · 注册行门覆盖 §6 十三项 · 相位记录的标题集与逐列映射写进验收 | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.13 | 2026-12-03 | 评审 4 的签收轮（`cdd:docs-fix`）：八条裁定逐条核过树上字节与文档正文，主体已由 v0.12 亲手落地；补两处残留 —— Task 1 的验收把「`docs/skeleton/` 里那两节名零命中」改成与步骤同一定界（`overall` 与 `phase-spec` 两份生成物各判各的，源目录不判），`Files` 里 `WALKS` 的项数改回与裁定一致的九项。 | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.14 | 2026-12-03 | 评审 5 的签收轮（`cdd:docs-fix`）：六条裁定逐条核过树上字节 —— 四条已由 v0.13 亲手落地（`## Document scope` 的第四处改写点与规格 §3.3(d) 同步 · 注册行门的 `四处净减` · 干净夹具的 `Record` 记录链接与 `CLEAN_FILES` · 改名有主的一步与两条 checkable），另两条落地后各留一处残留、本版收敛 —— Task 1 的 `Files` 把 `invariants.ts` 那两条互相矛盾的注记并成一条（前一条仍写「只 `OVERALL_TABLE_NAMES` 一处」，与后一条的「不止」相冲）；Task 5 第 3 步把按节定界的门从散文括注改成可跑的 `awk` 区间，并把历史提及的许由两节放宽到三处登记（`## Program charter` 的裁定行本就在说这个节名，窄许下的门永不绿），另加一条「三处之外零命中」的补集门。同时补记此前没有版本行的列名对齐（`Conclusion` · `Record` · `Status` 随骨架走）。 | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.15 | 2026-12-03 | 跟规格 v0.29 的列名：四处列名引用改成 `Conclusion` / `Record` / `Decision` / `Ruling` / `Status`（判据 2 的臂 · 干净夹具的 `Record` 格 · `docCharterAxes` 的列名 · Task 5 的标题）—— 本行是补记：那一版提交时漏了版本行。 | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.16 | 2026-12-03 | 评审 6 的全部意见落地（本会话亲手改）：计划两处的选择器仍写 `/./`（`Loc.cell` 的 `match` 在定位那一步就过滤，空串匹配不到 ⇒ 三条「空 ⇒ 红」的臂造不出来），改成能定位空格的 `/.*/` · 补集门漏第四处豁免（`## Phase inventory` 的 P51 注册行 —— §6 第 7 项要把它改写成枚举，枚举第一项就是那个节名）· `#phaseTokens` 收窄到子句目标的交付项补上 · 无附注的 `hard` 子句改十格（`P3` 的第一条子句也在内） | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.17 | 2026-12-03 | 评审 6 的补落轮（`cdd:docs-fix`）：四条意见逐条核过树上字节与文档正文，两处已由 v0.16 亲手落地（选择器改成能定位空格的 `/.*/` · `#phaseTokens` 收窄到子句目标并补两条臂），另四处残留本版收敛 —— 「一格留空 ⇒ 红」的三条臂提进 Task 1 与 Task 2 的 Acceptance（原本只住在 Task 2 的 checkable 里，与自己的选择器相冲）· 补集门的 `awk` 真的把 P51 注册行排掉（原文写了四处豁免，表达式却仍让该行落在零命中那一侧，门永不绿），并把「三处历史登记之外」改回四处 · Task 5 的 Objective 与第 1 步同字改成「无附注的十格」 · 判据 4 第二半写明子句读取与第一半共用一份，不从附注里二次取号 | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.18 | 2026-12-03 | 评审 7 的全部意见落地（`cdd:docs-fix`）：`Walk` 联合的家改回 `packages/cdd-engine/src/docs/identity/types.ts`（`judging/types.ts` 在树上不存在，照它新建只会让 `graphEdge` 有两个类型家）· Task 4 补一步写死 `Status` 的**填法**（默认 `accepted`，只有整条裁定被推翻才写后两词 —— 「作废」命中的五行与标题含「形态」的 `D95` 都仍是 `accepted`），Acceptance 同批补上这条填法并写明闭值集门不替代它 · Task 5 在整表之前补一条相位小样（`P51` 自己那一行的 `Record` 链接先验一次链，零 finding 再由波次评审确认）· 补回 v0.15 的版本行 | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.19 | 2026-12-03 | 评审 8 的全部意见落地（本会话亲手改）：**行定位也要宽** —— 已交付的四条决策元素把 `Loc.row` 挂在「第一格以链接开头」上，非链接的 `#` 格会让整行不是决策行、整格锚点永不执行（上一轮的 `/.*/` 只改了格选择器）· 注册行门不能把 `Rejected approaches` 列进零命中（§6 第 7 项的枚举必须包含它，门只判「四处净减」不在）· 能力宣告住在 `## Phase inventory` 的 P49 行第 ⑧ 项（不是 Issue 行），门要读那一行 · 干净夹具的 `CLEAN_FILES` 要加两份记录文件 | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.20 | 2026-12-03 | 评审 8 的收敛轮（`cdd:docs-fix`）：四条意见由 v0.19 已改入正文，本版收敛三处残留 —— **行定位的放宽从 Task 1 移到 Task 2**（Task 1 已交付，未交付的字节改不进去；Task 2 的 `Files` 补 `registry.ts`，补一条带「空白 `#` 格」与「`见 [D1](…)`」两臂的步骤与对应验收行），Task 1 的验收句改成对交付字节成立的措辞（格选择器宽、行定位仍与值相关，放宽归 Task 2）· 注册行门删掉 `Rejected approaches` 与 `P49` 这两个零命中项（§6 第 7 项要那个节名作为枚举项留在行里），并补一条读 `## Phase inventory` 的 P49 行第 ⑧ 项的真门 · `CLEAN_FILES` 两份记录文件各点名（`p1.md` · `d1.md`） | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.21 | 2026-12-03 | 评审 9 的全部意见落地（本会话亲手改）：干净夹具要**三份**记录文件（`p1` · `p2` · `d1`）· `identity/__tests__/identity.test.ts` 进 Task 2 的 `Files`（`ChainPhase` 的 `toEqual` 会因多一个键失败）· 行定位放宽必须**排除表头行**（否则每份合法宪章多 4 条 finding）· `## Maintenance` 的「决策索引一项进」补上（只删不加会让清单与句子互相拆台）· 重排理由要**指回决策记录** · 决策表的行宽门改锚在 `[D`（旧锚在改写后零命中，门会在形状到位那一刻失效） | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.22 | 2026-12-03 | 评审 9 的收敛轮（`cdd:docs-fix`）：六条意见由 v0.21 已改入正文，本版收敛五处残留 —— 干净夹具的 `CLEAN_FILES` 逐个点名三条记录目标（三条都写成 repo-root 形式），并把 `phase-id-unique` 与 `crosslink` 两条反面臂改成从夹具自己的行构造（迁到子句文法后靠 `\| none \|` / `\| P1 \|` 旧字面替换会静默成空操作）· `identity/__tests__/identity.test.ts` 的 `toEqual` 随 `ChainPhase.recordCell` 同批补键，那条步骤的门同跑 `src/docs/identity`，验收同步 · 行定位的放宽只挂在三条**格**元素上（`Loc.row` 默认的 `tableBody` 守卫自己挡掉表头），`Decision row` 仍是表级定位，一个坏格恰好两条 finding · `## Maintenance` 的「决策索引一项进」补一条区间门 · 三段重排所覆盖的四格补一条读依赖格的门，验收同步 · 决策表行宽门改锚在身份 token 上（`\[?` 让改写前后的两种形态都命中） | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.23 | 2026-12-03 | 用户裁定把 **#594 并入本相位**：新增 **Task 7**（两条通路的纪律写进三份 skill，规格 §7），原 changeset 任务改为 **Task 8** 并依赖它 | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.24 | 2026-12-03 | 评审 10 的四条裁定全部落地（`cdd:docs-fix`）：**Task 6 改到已交付的整格占位形** —— 三处样例行逐字节是 `[DN](<docs/kairos/records/dN.md>)` 这类尖括号包住的整格，夹具 world 一条记录坐标都不登记（`read` 一律 `null` · `exists` 一律 `false`），并写成对臂（去掉尖括号 ⇒ `Decision index` 与相位两行各一条 `file-existence`），`RECORD_PATHS` 那一步删掉（常量已不在树上），套件计数改准 · **Task 8 的 `Consumes` 改成 Task 1–Task 7**，changeset 正文清单补上两条通路的纪律（§7 的 I2 正面规则与写权两半），验收改成对得上 Constraints 的枚举 · **净减读数的收口证据从 Task 6 改指 Task 8** · **Task 7 的 checkable 钉成逐字句** `The author writes the document; the fix round writes the dispositions.` 并钉在写权段里 | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.25 | 2026-12-03 | 评审 11 的三条裁定全部落地（`cdd:docs-fix`）：**Task 2** 的两处「`domain` 面不再判这一列」改成「只判空」—— 文法归读原始格的判据，`domain` 面在这一列保留恰好一条判定（这一格不为空），与 `registry.ts` 的已交付注释同句；判据 4 的第二条反面臂有了归属（相位行把依赖格写空 ⇒ 恰好一条 `domain`，相邻 `‖（no hard dependency）` 行零 finding；`identity/__tests__/identity.test.ts` 依赖格那条 `it` 补 `matchOf("Dependency cell").test("")`），验收的「一格留空 ⇒ 红」补齐到四个格并写明这一条靠 `^.+$` 加宽定位两半 · **Task 7** 的验证集补 `tests/self-review-obligations.test.ts`，并把「两半不得在写权子句内部开新的加粗子句起点」写成一步的约束（`clauseOf` 截到下一个 ` **大写`，加粗标签会把子句截短）· **Task 6** 的引擎级凭据改成扫 `identity/` 与 `judging/` 两个切片（`__tests__` 排除在外 —— 夹具里的记录路径是合法的，不排除则这条门永不会绿；同一条扫描下 `readdirSync` / `readFileSync` 也给一条臂） | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.26 | 2026-12-03 | 评审 12 的两条裁定（`cdd:docs-fix`）：**Task 2 的依赖格 pin** 改准 —— 已交付的是 `shapeOf("Dependency cell").test("") === false`（`^.+$` 不匹配空串 ⇒ 空即红），原句写的 `matchOf(...)` 为 `true` 那一条不在树上，且 `matchOf` 读的是 `/.*/` 选择器、只答得出 `true`，本版把「选择器宽度」这半写明无 pin；小样复验（把 `Dependency cell` 的 cell `match` 收成值形状之后 `src/docs/identity` 与 `src/docs/judging` 仍全绿）证明空依赖格这条断言没有夹具，故 Task 2 的步骤与验收改成「行为成立、臂未交付」，该臂连同它的两向验证记入明账、由编排器另开任务兑现 · **Task 8 的 `DependsOn` 缺 `Task 3`**：裁定要补这条边，但任务集与 `DependsOn` 属结构面、引擎在派发时快照并在收口比对，本轮的 `may.amend = content` 落不了它 —— 交回编排器回填，本轮据此记 BLOCKED | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.27 | 2026-12-03 | 结构面由编排器落（评审 12 的第 2 条）：Task 8 的 `DependsOn` 补 `Task 3` —— 按边求闭包原为 {1,2,4,5,6,7}，而 changeset 覆盖的正是 Task 3 的判据体与三份 skill。修复轮按写权拒改这一行（拒得对：`DependsOn` 是结构面），故本行记它的归属 | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.28 | 2026-12-03 | 评审 12 的重跑轮（`cdd:docs-fix`）：两条裁定逐条复核，各自在树上归位 —— 第 1 条的 pin 与明账在 v0.26（`shapeOf("Dependency cell").test("") === false` 才是「空即红」的凭据），第 2 条的 `DependsOn` 边由编排器在 v0.27 落在 Task 8。本版只收紧明账的措辞：空依赖格的成对臂归引擎源码面（`judging/__tests__/judging.test.ts`），计划侧记未闭合、不再挂在「另开任务」这句上，闭合以该臂两向实跑为准 | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.29 | 2026-12-03 | 结构面由编排器落：Task 6 与 Task 7 的 `DependsOn` 由 `Task 1` 改为 `Task 3` —— 它们原先与**已闭合的 Task 2** 同层，而波次门对「一个静态批次混着闭合与开启的任务」判 `mixed-batch`（一批作为单位闭合）。改后依赖是**真的**：两个任务都与 Task 3 改同一批文件（`docs/skeleton/` · 三份 skill） | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.30 | 2026-12-03 | 评审 13 的裁定落地（`cdd:docs-fix`）：**收口证据点名到文件与节** —— 它是相位记录 `docs/kairos/records/p51.md` 的 `## 结果与证据`，不是比喻；简称让落点消失过一次。Task 8 的 `#### Files` 补 `docs/kairos/records/p51.md`（原先只有 `.changeset/`，那截读数没有送达的写面），`Objective` · `Produces` · 第 2 步的 checkable 与 `Acceptance` 四处一律改写成「写进 `docs/kairos/records/p51.md` 的 `## 结果与证据`」；Task 1 最后一组步骤里指回 Task 8 的那半句同步点名同一节，免得再次落到无主之地 | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.31 | 2026-12-03 | 结构面由编排器落（第二次，`mixed-batch` 的同一根因）：Task 6 与 Task 7 的 `DependsOn` 由 `Task 3` 改为 **`Task 5`**。**这条依赖是结构性的、不是内容性的** —— 波次门拒绝「一个静态批次混着闭合与开启的任务」，而 Task 5 是最后一个已闭合的任务，两个开启的任务必须排在它之后才独占一层（`{6,7}` 然后是 `{8}`）。写进本行是因为下一个读它的人会问「skew 样例依赖相位语料？」—— 不，它依赖的是**批次的闭合单位** | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.32 | 2026-12-03 | 结构面由编排器落（评审 14）：Task 6 · Task 7 的 `DependsOn` 写成 **`Task 3, Task 5`** —— 两个理由不同、都要在图上：**Task 3 是内容依赖**（同一批文件：`skeleton.test.ts` · 三份 `SKILL.md`）· **Task 5 是结构依赖**（波次门要求开启的任务排在最后一个已闭合任务之后，否则该静态批次混着闭合与开启） | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.33 | 2026-12-03 | 评审 14 的裁定落地（`cdd:docs-fix`）：结构面已由编排器在 v0.32 落成 `DependsOn: Task 3, Task 5`，本版补内容面的那句话 —— Task 6 与 Task 7 的 `#### Consumes` 各点名 **`Task 3` 是真实的内容前置**（同批文件的字节由它写进树上：`docs/skeleton/__tests__/` 与 `SkeletonAssembler` 之于 Task 6，三份 `SKILL.md` 之于 Task 7）与 **`Task 5` 是批次闭合边**（最后一个已闭合任务之后，两个开启的任务才独占一层）。派发简报只带任务块时，这两句也读得到那条边的成因 | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.34 | 2026-12-03 | 分支评审 1 的两条裁定落地（`cdd:fix`）：**依赖格的括号模型收成一份** —— `DependencyClauses` 的切分器与读取器原先各持一份「哪对括号算括号」的模型（切分数两种宽度、读取只认全角），于是一个合法格会被读取器拒掉；抽一个私有深度判定（常量 `PAREN_DEPTH` + 函数 `#depthStep`），两半都只走它，宽度按裁定取**宽松那一支**（两种宽度都算括号，「括号一律全角」留在写作规则里），并补一组成对臂（附注里的 ASCII 括号对零拒绝 · 附注含 ASCII `(` 的整格零拒绝 · 任一宽度的右括号收尾同读一条子句 · 未闭合仍红 · 箭头形仍恰好一条红）· **空依赖格的臂交付** —— 成对臂落 `judging/__tests__/judging.test.ts`（空依赖格 ⇒ 恰好一条 `domain`，相邻 `‖（…）` 行零 finding）、宽度 pin 落 `identity/__tests__/identity.test.ts`（`matchOf("Dependency cell").test("")` 为 `true`），两向实跑读数（收成 `/^P\d+/` 时两条臂同时红、恢复 `/.*/` 时全绿）写进 `docs/kairos/records/p51.md` 的 `## 结果与证据`，明账由此闭合 | Oscaner M. · Claude（cdd:fix · 2026-12-03） |
| v0.35 | 2026-12-03 | 分支评审 2 的裁定落地（`cdd:fix`）：**判据 1 挂两张表** —— 相位清单的表头此前是一个声明形状而没有判定读它（`Phase inventory columns` 的定位是值形状的，迁移前的表头定位不到候选、也不上报），而解析器 `#phaseRows` 按**表头名**取 `Record` 与 `Dependency`，于是保留旧表头的宪章会静默关掉记录地址与依赖子句两面、契约照旧绿。Task 2 的判据 1 行改成两张表各一条（行宽臂 + 表头臂，相位表头七列），写明「按名取格要安全，前提是名字被判定」，并钉住两向：迁移前表头 ⇒ 恰好一条红并点名该行，恢复 ⇒ 绿；Task 1 的表头字节那一步点名由哪条臂判它；验收同步补这条承重臂 | Oscaner M. · Claude（cdd:fix · 2026-12-03） |
| v0.36 | 2026-12-03 | 评审 16 的三条裁定全部落地（`cdd:docs-fix`）：**Task 1 的表头枚举按它们是什么写**，不按「几个家」写 —— 列序的家只有一处（`Phase inventory columns` 的 `valuePattern`），其余是它的读法（`Loc.table` 的选择器 · `PHASE_INVENTORY_COLUMNS`），逐字节相同是那条 pin 判的事，常量同批绑进 pin，并写明它为什么还活着（规格 v0.38 §4.2 判据 1 的「仍未收」）；Task 2 判据 1 的表头臂改准成「判一份与声明逐字节相同、但仍是独立常量的序列」· **`AGENTS.md` 补进 Task 5 的 `Files`**（布局表那一行与语言政策那一句，归属写回它实际交付的那一波）· **Task 4 的 checkable 与验收改成按解析后的文件身份比**（同一文件的两种写法也算重），字符串去重降为辅助提示 | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.37 | 2026-12-03 | 分支评审 3 的两条裁定落地（`cdd:fix`）：**列序常量的 pin 补上** —— `identity/__tests__/identity.test.ts` 新增「binds both column-sequence constants to the columns their declarations spell」，从 `Decision index columns` 与 `Phase inventory columns` 的 `valuePattern` 取出列序列，与 `DECISION_INDEX_COLUMNS` · `PHASE_INVENTORY_COLUMNS` 逐字节比对（改任一侧即红，两向各实跑一次），Task 1 与 Task 2 的句子改成点名这条 pin，不再说「由那条 pin 绑在声明上」这种没有主的说法；该文件里的 `PHASE_HEADER` 也不再是表头的第二份字面量，改由常量拼出 · **收口证据 ⑨ 的复跑命令改回仓内可复跑的形式**（相位表那组的 `-t` 一行），不再指向 `.kairos` 下只在工作副本里存在的脚本 | Oscaner M. · Claude（cdd:fix · 2026-12-03） |
| v0.38 | 2026-12-03 | 评审 17 的裁定落地（`cdd:docs-fix`）：两张表的列序读法写成同形的三处，并把 pin 的覆盖面如实写开 —— 相位表三处各有断言看着，索引表的 `Loc.table` 选择器一条都没有（`matchOf("Decision index columns")` 全树零命中，漏改即零候选、静默不下判）。本波补齐两处：`identity/__tests__/identity.test.ts` 补一条与相位表同形的具名 pin（表头由 `DECISION_INDEX_COLUMNS` 拼出，与 `PHASE_HEADER` 同一构造）与一条一般性的臂（凡值形状是字面表头的表元素，其选择器必须接受自己声明的那一行，字面量取自声明）；后一条的规则写成 Constraints 的一条纪律，Task 1 的步骤与验收同步 | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.39 | 2026-12-03 | 分支评审 4 的两条裁定落地（`cdd:fix`）：**计划说的两条臂此前没有载体，本波补上** —— `identity/__tests__/identity.test.ts` 新增 `pins the index table's header line at both declaration sites, from its column constant`（表头由 `DECISION_INDEX_COLUMNS` 拼出，断言值形状与 `Loc.table` 选择器都接受它）与 `locates every declared header line's own table, on a fixture built from declarations`；后者的**枚举面派生自注册表** —— 凡选择器走 `table`、`valuePattern` 是一行字面表头的元素自动入列，夹具随声明拼出（父选择器点名的那一节须是该注册表自己的 `home: "section"` 元素，表头与分隔行取自声明），于是 `phase-spec` 注册表的 `Deviations columns` 也在内，手列三张（全在 `overall`）与纪律自己「registry 无关」的说法不再相左；Constraints 的那条纪律补写枚举面派生，Task 1 的步骤与验收点名能跑的那两条断言，两向各实跑一次（改索引表的 `Loc.table` 选择器字面 ⇒ 具名 pin 与一般性臂同红；改它的 `valuePattern` ⇒ 两条连同常量绑定那条红；改 `Deviations columns` 的选择器 ⇒ 只有一般性臂红，另两条全绿） | Oscaner M. · Claude（cdd:fix · 2026-12-03） |
| v0.40 | 2026-12-03 | 评审 18 的裁定落地（`cdd:docs-fix`）：Task 6 那条占位形的散文追平它自己的 checkable 与规格 §2.1 —— `SkeletonAssembler.#recordLink` 的 marker 原样进链接文字（`[DN]` 里仍是 `DN`），首字母小写只施加在目标路径的文件名上（`DN` → `dN.md`），整格包在一对尖括号里；按裁定不新增断言，字节由同一句的 checkable 判 | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.34 | 2026-12-03 | **交付（`cdd-close`）**：八个任务全部闭合 —— 波次 6 次（13 条 finding）· 分支 5 轮（7 条）· 计划 18 轮（80 条）。两处结构面由编排器落（Task 8 的 `DependsOn` 补 Task 3 · Task 6/7 的两条边：内容依赖 Task 3、结构依赖 Task 5）| Oscaner M. · Claude（kairos:cdd-close · 2026-12-03） |
