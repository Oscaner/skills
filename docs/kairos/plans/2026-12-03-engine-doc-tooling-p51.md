---
title: '章程索引化：决策与相位记录外置 · 依赖图退役（P51 实施计划）'
doc-type: plan
date: 2026-12-03
slug: 2026-12-03-engine-doc-tooling-p51-design
base: develop
---

## Constraints

- **先声明、后搬语料。** 声明面与判据面先落，语料回填后落 —— 没有行形状的格子上装不了任何判据，而回填本身要先修形状再搬内容。
- **退役一个元素必须同批删掉骨架对它的发射**：`SkeletonAssembler#assertConsumed` 对「probe 名不在已注册槽位集里」是当场 throw，所以声明与骨架发射不能分在两波。
- **一条纪律顶三套机制**：索引行断言（身份 · 一句结论 · 状态 · 关系），记录文件承载理由与证据。不新增结构性章节。
- **判据只判结构**（行形状 · 路径解析 · 闭值集 · 身份存在）。哪句话进索引、哪句进记录是内容，不立门。
- **记录文件不是文档**：无 frontmatter · 无 slug · 无 doc-type；两类记录都住 `docs/kairos/records/`（与三个文档根并列），文件名由作者定。孤儿不判。
- **`chainLinks` 的来源扩展先落**，然后**先在一份小样上验链**（一条相位记录 + 一条决策记录），确认零 finding 之后再批量搬 —— 该面在语料上零命中，从未对真实文档跑过。
- **语料面的 checkable 一律写成字节谓词**（`grep` / `awk` / 文件存在），不写 `cdd review --dry-run` —— 本相位的 implement 轮自己持有锁，preview 在飞行中逐行 `skipped`、零 finding，用它当门是空判。判由波次评审做。
- **changeset 随交付**：`@oscaner-skills/cdd-engine` 与 `@oscaner-skills/kairos` 各一份 `minor`（D74），正文含消费者宪章的迁移说明。
- `docs/kairos/**` 中文；`packages/kairos/skills/**` 与生成的骨架英文主源。不出现相位号与程序史。

### Task 1: 声明面与骨架的移除侧 —— 五个元素退役 · 索引与记录格入册 · 新 refKind

#### Objective
把规格 §4.1 的声明面一次落齐，并在**同一波**里删掉骨架对被退役元素的发射（否则 `#assertConsumed` 当场 throw）：退役 `## Dependency graph` 与三个 graph 元素、退役 `overall` 的 `## Rejected approaches`；`### 设计决策留存` 变换为 `## Decision index`（列 `#` / `决策` / `定案` / `状态` —— **决策侧没有独立的 `记录` 列**，地址住 `#` 格的链接里；`#` 格与相位 `记录` 格各两半（**宽定位 `/./` + 整格锚点的链接形状**，由 `domain` 面判）、状态格是三词闭值集（同样宽定位 + 锚点）、元素 `home: "section"` + 整格锚点标题，`presence: recommended`），`Phase inventory` 添 `记录` 格并改表头字面量；`DOC_FACES.overall` 删两条、补一条。

#### Files
packages/cdd-engine/src/docs/identity/ · packages/cdd-engine/src/docs/skeleton/

#### Consumes
规格 §1.1–§1.3 · §2.1 · §4.1 的元素清单与槽位要求 · `SkeletonAssembler` 的 probe 与 `TRUTH_LINES`

#### Produces
`OVERALL` 里五个元素消失、六个元素出现（索引列 · 索引行 · 身份 token · 状态格 · 两个记录格），索引节的槽位紧随 `## Program charter`；`DOC_FACES.overall` 与新元素面一一对上；骨架不再发射那两节、不再 probe 那些锚点

#### Steps
- 退役五个元素；`## Decision index` 的元素声明含列 · 行 · 身份 token · 状态格 · 记录格，且 `presence: "recommended"`（理由写进元素注释：`projectDocSkeleton` 只为 required 与 recommended 生成槽，而 `#assertConsumed` 对未注册的槽位当场 throw —— 「optional」与「让骨架发射这一节」互斥；required 会拒绝每一份早于本相位的消费者宪章）—— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/identity` 绿
- 决策 `#` 格与相位 `记录` 格各**两半都声明**（`refKind: "markdown-link"` + 链接形状的 `valuePattern`），`状态` 格声明三个词的析取（`accepted|superseded|deprecated`）；`Phase inventory columns` 的字面量改成 `| # | Phase | 结论 | Design spec | Implementation plan | 记录 | Dependency |` —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/identity` 绿；**生成的骨架**里该表头逐字节出现（不 grep 源文件 —— `valuePattern` 是正则，每个管道在源文件里是转义形，裸管道字面量在那里一次都不出现）
- 同批删掉骨架的发射侧：`#renderOverall` 里那两节、`#dependencyGraph`、它 probe 的两个锚点、`TRUTH_LINES` 里随之作废的行 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/skeleton` 绿；`grep -c "Dependency graph\|Rejected approaches" packages/cdd-engine/src/docs/skeleton/` 为零
- `Dependency cell` 的**声明改写**同批做（规格 §3.1 · §4.1 指定它是子句文法的唯一家）：`valuePattern` 换成 §3.1 的子句文法、`selector` 只作定位不再承担形状判定 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/identity` 绿；退役的箭头文法在 `docs/identity/registry.ts` 的 `valuePattern` 里零命中
- 两个面同批登记，否则新表在引擎里是半接入的：解析器的表记录（`## Decision index` 进 `parsed.tables`，判据 1 的数据来源）与 `OVERALL_TABLE_NAMES`（`HollowInvariant#tableHollow` 只走这份清单 —— 不登记则新表成为唯一「在席但零数据行」不报的表）—— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/identity src/docs/judging` 绿
- `DOC_FACES.overall` 删两条、给 `## Decision index` 补一条 `face: "registration"`（**不动 `RefKind`**：规格 v0.17 撤掉了 `decision-id` —— `RefKind` 是标签联合，`phase-id` 的存在判定住在 `CrosslinkInvariant`，不是 refKind）—— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/identity` 绿；`node packages/cdd-engine/src/bin.ts schema get overall /tmp/p51-skeleton.md --output skeleton` 退出码 0（不 throw），且产物里没有 `## Dependency graph` 与 `## Rejected approaches` 两节。目标写成一次性的仓外路径：`--output skeleton` 是**真写**，指到宪章本体会把母宪章换成骨架

#### Acceptance
五个声明元素不再声明 · 六个新元素各在其位且索引节 `presence: recommended` · 决策 `#` 格与相位 `记录` 格各既有 `refKind` 又有 `valuePattern` · 状态格是三个词的闭值集 · `Dependency cell` 的声明换成子句文法、退役的箭头文法在声明里零命中 · `Phase inventory` 表头字节与规格 §2.1 同字 · `RefKind` 的成员集不变 · `DOC_FACES.overall` 与新元素面一一对上 · 解析器有 `## Decision index` 的表记录、`OVERALL_TABLE_NAMES` 有它 · 骨架不再发射那两节、不再 probe 它们、`docs/skeleton/` 里零命中那两个节名 · `docs/identity` 与 `docs/skeleton` 全绿

#### DependsOn
none

### Task 2: 判据面 —— 六条判据 · `chainLinks` 扩两处来源 · 同族豁免 · 文档根直系禁令

#### Objective
落规格 §4.2 的六条判据，全部读**原始格文本**（形状从元素声明取、不走元素的选择器）；解析面把相位与决策的 `记录` 格接进既有 `chainLinks` 并让同族判据对记录链接豁免；「记录不得是三个文档根的直系条目」另有一条判据（同族与存在两条都放它过去）。

#### Files
packages/cdd-engine/src/docs/judging/invariants.ts · packages/cdd-engine/src/docs/judging/shape-rules.ts · packages/cdd-engine/src/docs/judging/rules.ts · packages/cdd-engine/src/docs/judging/__tests__/ · packages/cdd-engine/src/docs/identity/doc-parse.ts（解析面：`ChainPhase.recordCell` 与 `OverallParser.tables` 的新表项落在这里）

#### Consumes
Task 1 的元素声明（形状声明在元素上）· 规格 §4.2 的六条判据与各自的成对臂

#### Produces
六条判据各一条夹具红在反面；`chainLinks` 的来源由两格变四格；`SiblingScanInvariant` 不为记录链接报红；直系条目禁令有机制而不是一句陈述

#### Steps
- 判据 2 的形状半 · 判据 3（状态）：走 §4.1 的第一类 —— 元素声明整格锚点的形状、选择器与值无关，由**既有 `DomainInvariant`** 判，不另起读原始格的机制 —— checkable: 夹具里 `记录` 格写成「见第 1 卷」红一条、状态值 `accepted（旧）` 红一条（锚点生效）
- 判据 1（行形状 + 表头）：照 `ChangeHistoryRowShapeInvariant` 的形状参数化到表名与列声明，读**解析器的表记录**（`ctx.parsed.tables["Decision index"]` —— 它把被空行切断的续段并回同一条；不是 `MarkdownDocument.tables()` 的逐段视图），挂到 `## Decision index`；表头逐字节判四列（`#` · `决策` · `定案` · `状态`）；节缺席时不红 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/judging` 绿；夹具里删掉一格红一条、表头换一个列名红一条、整节缺席零 finding
- 判据 4 的第一半（依赖格语法）：走 §4.1 的第二类 —— 自由文本上的文法 declarable 不了，由一条读原始格的判据判，元素 `valuePattern` 降为定位 `^.+$`，且 **`domain` 面不再判这一列**（否则今天的箭头格会与判据 4 各报一条） —— checkable: 夹具里 一个不在三词闭值集里的状态值红一条（`superseded` 单独出现是**合法值**；没有第四种形态、没有存在半）；依赖格落在子句文法外红一条；一条合法 `depends-on P<n>（hard：<附注含 · >）` 零拒绝（回填产出的正是这种形，按 ` · ` 全局切分就会写坏它）
- 解析面先补数据：`ChainPhase` 加 `recordCell`、`OverallParser.tables` 认 `## Decision index`（否则 `chainLinks` 读不到那两格）；再把两处 `记录` 格接进 `chainLinks`（一处扩展，`LinkShapeInvariant` 与 `FileExistenceInvariant` 共用），并给每条链接带来处（哪一格）以便同族判据豁免记录链接 —— checkable: 夹具里记录链接指向不存在的文件红一条、合法记录链接在 `sibling-scan` 上零 finding、指向根的子目录不红
- 直系条目禁令另立一条：`记录` 格的解析目标若**直接躺在** `docs/kairos/{overalls,specs,plans}/` 下即红（同族与存在两条都不拦它）；判据 5（身份列唯一）· 判据 6（一条裁定一个地址）照 `PhaseIdUniqueInvariant` / `TaskIdUniqueInvariant` 的形状挂上 —— checkable: 夹具里直系条目红一条；两行同号红；两个决策指向同一文件红；`superseded-by` 的编号存在性不因编号重复而通过

#### Acceptance
六条判据 + 直系条目禁令各有反面臂且都读原始格文本 · `chainLinks` 认四个来源 · 合法记录链接零 finding · 直系条目红、子目录不红 · 索引节缺席时不红 · `docs/judging` 全绿

#### DependsOn
Task 1

### Task 3: 骨架的新增侧与消费面字节 —— 行模板 · 索引节 · 判据体三句 · 两个技能 · 双语 README · 写作纪律 · 骨架臂

#### Objective
把「同一套列语义」的第三份（骨架行模板）与索引节的新增侧落进骨架；改准判据体与 README 双语；把「一行断言、文件解释」这条纪律写进三个 writer 面；给骨架补一条臂：生成的 `overall` 骨架逐槽填满后，整份契约判它零 finding。

#### Files
packages/cdd-engine/src/docs/skeleton/ · packages/cdd-engine/src/docs/judging/criteria.ts · packages/kairos/skills/cdd-design/SKILL.md · packages/kairos/skills/cdd-spec-writer/SKILL.md · packages/kairos/skills/cdd-plan/SKILL.md · packages/cdd-engine/README.md · packages/cdd-engine/README.zh-CN.md

#### Consumes
Task 1 的列声明与表头字节 · 规格 §2.1「三份同批改」· §3.3(e)(f) 的消费面清单 · §5 的写作纪律

#### Produces
骨架行模板发新列名与新依赖文法、索引节出现在 `## Program charter` 之后；`docCharterAxes` 第 (1)(2)(3) 条按新形状改写、第 (5) 条逐字不动；两个技能文件的同步清单各删一项、四处计数词（含一处大写 `Four-table`）改成点名清单；README 双语整句改准；三个 writer 面写上同一条纪律；一条骨架臂

#### Steps
- 旧锚点 `### 设计决策留存` 的 face 行**保留**（legacy 声明），改名成 `## Decision index` 靠写作纪律不靠门 —— 否则旧宪章会靠祖先继承落成 `decision` 面、其下每行 `line-coordinate` 报红即被拒，与取 `recommended` 的理由矛盾
- 改 `SkeletonAssembler.#phaseTable` 的行模板（`结论` 与 `记录` 两列、依赖格发子句文法），并让索引节出现在 `## Program charter` 之后 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/skeleton` 绿；生成的骨架逐字节含新表头，不含 `:::fill acceptance-criteria`；节序里 `## Decision index` 紧随 `## Program charter`
- 补骨架臂：生成的 `overall` 骨架逐槽填满后，整份契约判它零 finding —— checkable: 该臂在把某一列的字节收紧一次后红、恢复后绿
- 改 `docCharterAxes` 第 (1)(2)(3) 条（第 (5) 条不动）；两个技能文件各删清单里的一项、**四处**计数词改成点名清单（其中一处是大写开头）；README 双语那一整句按结论 / 记录地址 / 依赖格三处改准 —— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 绿；`pnpm -C packages/cdd-engine exec vitest run src/docs/judging/__tests__/criteria.test.ts` 绿；`grep -c "Dependency graph" packages/cdd-engine/src/docs/judging/criteria.ts` 为 0；`grep -ric "four-table" packages/kairos/skills/ | grep -v ":0"` 零行；`grep -ic "dependency graph\|依赖图" packages/cdd-engine/README.md packages/cdd-engine/README.zh-CN.md | grep -v ":0"` 零行（那一整句在 README 里是小写的 `the dependency graph` 与中文「依赖图」，大写形态今天零命中，按大写判是空判）
- 三个 writer 面写「一行断言、文件解释」这条纪律（`cdd-spec-writer` · `cdd-plan` 两个文件的正文 + `cdd-design` 的 `run-cdd-spec` / `run-cdd-charter` 两个节点），不新增结构性章节 —— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 绿；**有命中的文件数**（不是命中行数）为三 —— `grep -rl "one line asserts, the record explains" packages/kairos/skills/ | wc -l` 为 3（英文写法由本步钉住；一处节点写两遍仍只算一个文件）

#### Acceptance
骨架行模板与列声明、宪章表三份同字 · 索引节在骨架里的位置正确 · 骨架臂存在且能红能绿 · 判据体第 (1)(2)(3) 条已改、第 (5) 条逐字不变 · 两个技能文件零 `four-table`（含大写）· README 双语整句改准且两份同形 · 三个 writer 面都持那条纪律且不新增结构章节

#### DependsOn
Task 1

### Task 4: 语料回填 —— 决策（索引 + 记录）

#### Objective
先把决策表的行形状修成声明的形状，再把 `定案` 的长正文与 `落点` 搬进决策记录，索引只留一句断言、状态与记录地址。落一份小样验链，再批量搬。

#### Files
docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md · docs/kairos/records/

#### Consumes
Task 2 的六条判据与直系条目禁令（此时门已在位）· 规格 §1.1 的逐格映射与例外面

#### Produces
宪章的 `### 设计决策留存` 变成 `## Decision index`，每条决策一份记录文件；小样先验链

#### Steps
- 先修形状：`D93` 一类被空行切断的行并回一行、格内裸 `|` 转义、行补齐到声明的列数 —— checkable: `awk -F'|' '/^\\| D[0-9]+ \\|/{print NF-2}' docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md | sort -u` 只输出 `5`
- 落一条小样：把一条决策的正文搬进 `docs/kairos/records/` 的一份文件，索引行挂 `记录` 链接；**零 finding 的确认交给这一波的波次评审**（implement 轮持锁时 `--dry-run` 是 held 预览，不能自证）—— checkable: 该记录文件存在；`grep -c 'records/' docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md` 至少为 1；记录文件里零 `slug:` 与零 `doc-type:`
- 批量搬：`定案` 只留粗体那一句（`D1` · `D4` · `D69` 由作者撰写一次索引断言）、其余正文进 `## 为什么`，`落点` 进 `## 落点`，`#` 格改成 `[D101](<记录路径>)`（标记即地址，没有独立的 `记录` 列）、状态取三个词之一（默认 `accepted`，讲子项或理由作废的行仍是 `accepted`） —— checkable: 索引行 `#` 格里的链接目标两两不同（`awk` 取列后 `sort | uniq -d` 为空）；`docs/kairos/records/` 下每份决策记录都含 `## 为什么` 与 `## 落点`；索引里 `#` 格带链接的行数等于记录文件数

#### Acceptance
索引表头与列声明同字 · 每条决策都有记录文件且路径唯一（地址住 `#` 格的链接） · `定案` 每行一句断言 · 三行例外由作者撰写且记录里留原文 · 状态值全在三个词的闭值集内 · 决策表的行格数与声明一致

#### DependsOn
Task 1

### Task 5: 语料回填 —— 相位（依赖格 + 结论 + 记录 + 章节改写 + 注册行）

#### Objective
把相位行的 `Scope` / `Acceptance criteria` 换成 `结论` / `记录`，两列散文搬进相位记录；依赖格逐行合并两处的字节（含 `P48` 的自相矛盾 · `P39` 的两种产生式都不占 · `P1`/`P2` 的跨程序格 · 三组重排的理由）；删 `## Dependency graph` 整节并改准 `## Document scope` 与 `## Maintenance`；回填本相位自己的注册行（§6 的清单逐项）。

#### Files
docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md · docs/kairos/records/

#### Consumes
Task 4 之后的行（同一份文档，串行）· 规格 §2.1 · §3.1–§3.4 · §6

#### Produces
相位表七列新语义；依赖图整节与执行序段消失；每行相位一份记录；注册行的旧读数逐项改准（§6 的清单）

#### Steps
- 依赖格逐行合并：`P48` 按图写成 `depends-on P47（hard：…）`、`P39` 补 `‖`、`P1`/`P2` 的跨程序格改成 `‖` 并在附注指向 D8、`P4`–`P12` 与 `P41`–`P43` 的理由从被删的图行搬进格、三组重排（`P40` · `P41`–`P43` · `P44`）的理由补足 —— checkable: `grep -c "无硬依赖（" docs/kairos/overalls/*.md` 为 0；`grep -c -- "->(" docs/kairos/overalls/*.md` 为 0；依赖格非空率等于行数
- `Scope` → `结论`（一句）、`Acceptance criteria` → `记录`（地址格），两列散文搬进相位记录（`## 意图` / `## 结果与证据`）—— checkable: **按节定界**的 `awk`（从 `## Phase inventory` 行起、到下一个 `## ` 行止）取每行格数、`sort -u` 只输出 `7` —— 不定界会把 `## Issue inventory` 的行（同样以 `| P<n> |` 开头）算进来，门永不成立；表头逐字节等于 `| # | Phase | 结论 | Design spec | Implementation plan | 记录 | Dependency |`（`grep -c` 为 1 —— 行宽门对表头不生效）；每行相位的 `记录` 列都指向一个存在的文件（行数等于记录数）
- 删 `## Dependency graph` 整节（含执行序段与 legend），跨程序注记归决策记录；改准 `## Document scope`（三处节名 + 重排授权的新指称）与 `## Maintenance`（依赖图一项去掉、决策索引一项进）—— checkable: `grep -c "Dependency graph\|执行序" docs/kairos/overalls/*.md` 的命中只落在 `## Change history` 与 `## Issue inventory` 的历史提及里；`grep -c "五表" docs/kairos/overalls/*.md` 为 0 或与新清单同字
- 回填本相位注册行，**§6 的清单逐项**：净减读数改成「从 `declaredRegistries` 现读」· 「`记录` 格复用既有 `markdown-link`」改成「装的是既有判据，语料零命中；`Design spec` 格保持 `refKind: none`」· 「状态闭值集且 `superseded` 必带 `superseded-by`」改成三个闭值集的词（`accepted` · `superseded` · `deprecated`，无后缀无编号）· 「三个 writer」改点名集合 · 「被否方案进决策记录」改成并进决策记录的 `## 被否的方案`（本仓零迁移）· 「理由进相位记录」改成「理由留在依赖格内；相位记录不设 `## 依赖` 节」· 「四处净减」改成枚举不写数 · 「四条判据」改成「§4.2 的每条判据」· `8/50` 的比法删数（改成条件 + 复跑方式）· `3%` 的重合率删数 —— checkable: `awk '/^\| P51 \|/' docs/kairos/overalls/*.md | grep -c '44 → 39\|同形\|今天的形状\|复用既有\|必带\|三个 writer\|被否方案进\|理由进相位记录\|四处净减\|四条判据\|8/50\|3%'` 为 0。门只读两行 P51 注册行（`## Issue inventory` 一行 + `## Phase inventory` 一行）：`## Change history` 与 `## Issue inventory` 的历史提及按记录保留，指到整份文档的同一个 grep 永远不为 0

#### Acceptance
相位表七列新语义且逐字节表头匹配 · 依赖格全部落在子句文法内、理由逐字保留 · `P1` / `P2` 的格是 `‖（<annotation>）` 且附注指向决策记录 D8 · `## Dependency graph` 与执行序段消失 · `## Document scope` 与 `## Maintenance` 改准 · 每行相位各有一份记录且路径唯一 · 注册行的旧读数逐项改准 · 六条判据与直系条目禁令在宪章上零 finding（由波次评审判）

#### DependsOn
Task 4

### Task 6: changeset 与全量验证

#### Objective
两包各一份 `minor` changeset，正文写清消费者旧宪章怎么写才算合规；跑全量门。

#### Files
.changeset/

#### Consumes
Task 1–Task 5 的全部改动

#### Produces
两份 changeset；`pnpm run validate` exit 0；`emit:check` fresh

#### Steps
- 写 `.changeset/p51-index-engine.md`（元素退役与新增 · 六条判据与直系条目禁令 · 骨架移除与新增两侧 · 判据体三句 · 新 refKind）与 `.changeset/p51-index-skills.md`（两个技能文件的清单与计数词 · 三个 writer 面的纪律），正文各枚举清单、不写数，含消费者迁移说明 —— checkable: `pnpm exec changeset status` 列出两包与 minor 级别
- 跑全量门 —— checkable: `pnpm run validate` exit 0；`pnpm run emit:check` 报 fresh

#### Acceptance
两份 changeset 各点名一包、级别 minor、正文无计数且含迁移说明 · `pnpm run validate` exit 0 · `emit:check` fresh

#### DependsOn
Task 5

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-03 | 初稿（本会话撰写 · D110）：六个任务、五层依赖。 | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.2 | 2026-12-03 | 评审 1 的全部意见落地（本会话亲手改，结构有变）：**骨架的移除侧并入 Task 1**（退役元素必须同批删掉骨架对它的发射，否则 `#assertConsumed` 当场 throw），新增侧留在 Task 3 · **语料 checkable 全部改成字节谓词**（`--dry-run` 在本相位的 implement 轮里是 held 预览、逐行 skipped，用它当门是空判） · `four-table` 的门改成大小写不敏感（第四处是大写开头） · Task 3 补 `cdd-plan/SKILL.md` 与三个 writer 面的写作纪律 · Task 5 的注册行回填改成 §6 的十项并扩 checkable · 相位记录数去掉计数、改成「行数等于记录数」 · `无硬依赖（` 的门改成目标 0 · Task 2 补判据 2 两半的反面臂与**直系条目禁令的独立机制**（同族与存在两条都放它过去） · Task 1 钉住索引节 `presence: optional`、判据 1 补「节缺席时不红」 | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.3 | 2026-12-03 | 评审 1 的签收轮：十一条意见在 v0.2 已全部改对，本轮只补四处被自身改法带坏的判据与一处验收读回 —— Task 1 的骨架 checkable 把目标从母章章本改成一次性的仓外路径（`--output skeleton` 是真写，指到章章会把它换成骨架） · Task 2 的 `Files` 从目录收紧到四个具体文件（不再与 Task 3 的 `criteria.ts` 重叠） · Task 3 的 README 门改成大小写不敏感并带上中文「依赖图」（原门的大写形态今天零命中，是空判） · Task 5 第 4 步补齐 §6 里原先没主的那一项（被否方案并进决策记录的 `## 被否的方案`）并把门收窄到两行 P51 注册行（`## Change history` 的历史提及按记录保留） · Task 5 的 Acceptance 补 `P1` / `P2` 附注指向 D8 的按行读回 | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.4 | 2026-12-03 | 评审 2 的全部意见落地（本会话亲手改）：行宽门**按节定界** + 表头逐字节门 · 表头 grep 改判**生成物** · `presence` 由 `optional` 改 `recommended`（骨架只为 required/recommended 生成槽，未注册槽位 throw）· `Dependency cell` 的声明改写补进 Task 1 · `chainLinks` 的数据面补进 Task 2 · 小样的零 finding 交给波次评审 · 判据体与纪律的门改准 · 注册行门补「同形」那一半 · 判据 4 补绿臂 | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.5 | 2026-12-03 | 跟规格 v0.17：撤掉 `RefKind` 的 `decision-id`（存在性改由一条判据读状态格查索引列），Task 1 的 `RefKind` 步骤与验收同步去掉它；判据 3 的反面臂写明它是**一条判据**而不是 refKind | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.6 | 2026-12-03 | 评审 2 的签收轮（十条意见在 v0.4 已全部改对，本轮只核与签收，不重写已正确的段落）：两处残留同步补上 —— Task 1 的 Objective 仍写 `presence: optional`，与第 1 步和验收矛盾，改成 `recommended`；Task 2 的 `Files` 补上 `doc-parse.ts`（解析面 `ChainPhase.recordCell` 与 `OverallParser.tables` 的落点，不补则该步改到波次 `Files` 之外的文档）。Task 1 的 Objective 与 Produces 里残留的 `decision-id` 表述按 v0.5 一并删掉，`RefKind` 的成员集因此全篇一致 | Oscaner M. · Claude（cdd:docs-fix · 2026-12-03） |
| v0.7 | 2026-12-03 | 跟规格 v0.19：决策侧**标记即地址**（`#` 格是链接，取消独立的 `记录` 列），Task 1 与 Task 4 同步；状态收成三个闭值集的词，判据 3 删掉「从状态格里解析编号」那条臂 | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.8 | 2026-12-03 | 跟规格 v0.20：Task 1 补「解析器表记录 + `OVERALL_TABLE_NAMES` 同批登记」（否则新表半接入，且成为唯一「在席但零数据行」不报的表）；判据 1 写死读解析器的表记录、表头四列；判据 3 明确没有存在半；Task 5 的注册行回填补五列那一处 | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
| v0.9 | 2026-12-03 | 跟规格 v0.22：判据的机制按**形状的种类**分三路写清（闭值集 ⇒ 宽定位 + 锚点由 `domain` 判 · 自由文本文法 ⇒ 一条读原始格的判据 · 跨格事实 ⇒ 读原始行/列）；元素 `home: "section"` + 整格锚点标题；旧锚点的 face 行保留并写明理由 | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
