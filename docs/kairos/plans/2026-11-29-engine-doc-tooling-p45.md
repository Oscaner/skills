---
title: 'P45 · 派生或不断言：版本读时派生 · 记账面不阻断 · 所有权粒度 · 拒绝交付形状 · 断言分层'
doc-type: plan
version: v0.10
date: 2026-11-29
slug: '2026-11-28-engine-doc-tooling-p45-design'
base: develop
---

## Constraints

- **记账面不阻断**（D105 · spec §1）：front-matter 与 `## Change history` 是账本，不是内容；任何规则不得让它们的偏差阻断派单。可从记录面派生的值（版本 · 血缘成员）一律读时派生，禁止存两份。
- **未填不判**（D106 · spec §3.3）：填与不填是作者的义务；引擎只保证形状。`:::fill` 残留**不判、不立项**，不留候选设计。
- **断言分层**（D107 · spec §5）：本计划可以写符号、过滤点、文件；**spec 不允许**。任何一步在实现时发现 spec 在描述实现，回填 spec 而不是加注释。
- **不新增门**（D102/D103 · spec §3.3）：不设「任务数接近模块数」「够不够概括」一类代理判据；形状规则的净行数只减不增。
- **域按 token 同一性判**（spec §2.4）：`single-create` 不判「切片内某文件归哪一波」，不建包含关系代数。
- **引文不声明**（spec §2.3 · ⑤ · v0.16 裁定）：括号里的引用与自带不声明标签的续段共用同一条准入条件（零判）；裸续段（`·` 与 `；`）是**声明**——今天读者就把动词带过去，故没有可退役的误报，⑤ 的声明臂即这条拼写。
- **一处一读**（spec §1.1）：数值排序只有一处实现；判断族沿用已解析表，不新增第二次解析。

### Task 1: `docs/grammar` 的血缘读

#### Objective
新增文档自己字节上的血缘读：一段读面回答「这份文档的历史表声明了哪些版本、最新的是哪一个」，与 `doc-body.ts` 同一先例——rank-2 段落按正规名定位 `## Change history`、不依赖词表；历史表无版本行时落回抬头声明。这是一切派生的唯一来源（spec §1.1）。

#### Files
- Create: `packages/cdd-engine/src/docs/grammar/lineage.ts`
- Create: `packages/cdd-engine/src/docs/grammar/__tests__/lineage.test.ts`
- Modify: `packages/cdd-engine/src/docs/index.ts`

#### Consumes
- `docs/grammar/markdown-tree.ts#MarkdownTree`（等值于今日 `doc-body.ts` 用的那一段段读面）：`sections()` · `document.tables()`

#### Produces
- `Lineage`：`of(content)` 交出血缘读；`versions` 是**每一个** cell-0 里**任意位置**带版本 token 的正文行——**未锚定**，故 `| v1.2 (seeded) |` 读出 `v1.2`，首格没有 token 的行不贡献（spec §1.1：这条读法与今日 `CrossDocChainInvariant.#parentLineage` 的 `row[0]` 搜索逐 token 相同，不是 `Invariant.lineageVersion` 的整格锚定）；同时**不论行格宽**（轮七 F1 裁定：语料里恰有宽度不齐的最新行，按表头宽度筛会让派生值在那两篇上静默回落到陈旧抬头）；`latest` 按**数值序**取最新；`versionOf(declared)` = `latest ?? declared`；`rankOf(version)` 是**全仓唯一的数值排序实现**（今日 `Invariant.versionRank` 改为委托它）

#### Steps
- 建 `Lineage`，三段读面齐全（`versions` · `latest` · `versionOf`）— checkable: 空寄存器时 `latest === null`、`versionOf(x) === x`
- `versions` 收全部带 token 的行（cell-0 未锚定匹配），不按表头宽度过滤 — checkable: 一条 3 格的 `v0.2` 行与一条 4 格的 `v0.1` 行同在一表时，`versions` 收两条
- `latest` 按数值序而非行序或字典序 — checkable: `v0.9` 与 `v0.10` 并存时 `latest === "v0.10"`
- 从 `docs/index.ts` 导出该读 — checkable: 包外可 `import { Lineage } from ".../docs/index.ts"`

#### Acceptance
- `docs/grammar/__tests__/lineage.test.ts` 覆盖 spec ②的成对臂：无版本行 ⇒ 落抬头；有版本行 ⇒ 抬头被忽略
- 数值序成对臂：`v0.9` / `v0.10` 同表 ⇒ `latest === "v0.10"`（字典序会错）
- 格宽不成对臂：宽度不齐的最新行走沿 `versions` 收进（spec §1.1 的裁定点，红臂=按宽度筛）
- 未锚定成对臂：`| spec v0.4 |` 这类行**入** `versions` 且读出 `v0.4`、`| v1.2 (seeded) |` 读出 `v1.2`，而 cell-0 里没有版本 token 的行一条都不入——成员集与今日 `#parentLineage` 逐 token 相同（spec ⑫ 的等价条件；红臂=整格锚定读法）
- `pnpm -C packages/cdd-engine exec vitest run src/docs/grammar` 绿

#### DependsOn
none

### Task 2: 骨架不再发 `version:` 键

#### Objective
把「生成的文档带哪些 head 键」变成一条声明过的生成器事实，并用它撤掉 `version:` 键——版本的家搬到历史表（spec §1.3）。`presence` 的四处 `version` 声明同时放松为 `optional`：存量文档的抬头仍按形态受 `domain` 判，新文档不强制。

#### Files
- Modify: `packages/cdd-engine/src/docs/identity/types.ts`
- Modify: `packages/cdd-engine/src/docs/identity/registry.ts`
- Modify: `packages/cdd-engine/src/docs/identity/project.ts`
- Modify: `packages/cdd-engine/src/docs/skeleton/assembler.ts`
- Modify: `packages/cdd-engine/src/docs/identity/__tests__/identity.test.ts`

#### Consumes
- `docs/identity/types.ts#RegistryElement`（新增 `skeleton` 格）· `docs/identity/project.ts#Projector#deriveRegistry`（派生链 `DerivedElement`）· `docs/identity/project.ts#Projector#frontmatterSlots` · `docs/skeleton/assembler.ts#SkeletonAssembler#frontmatterTruth`

#### Produces
- `RegistryElement.skeleton?: "emit" | "omit"`——**可选**格，读处一律 `?? "emit"`；四处 `version` 元素与 `parent-version` 元素写 `omit`（spec ④：跳过的理由写在元素上），四处 `version` 的 `presence` 由 `required` 放松为 `optional`
- 四处 `satisfies readonly Required<RegistryElement>[]` 子句收窄为 `Required<Omit<RegistryElement, "skeleton">>`：`Required<>` 会把可选格变成必填，不收窄就得给每个元素字面量补一个 `emit`，而那正好与「缺省 `emit`」相反
- 派生链带着该格：`project.ts` 的 `DerivedElement` 新增 `skeleton`，`#deriveElement` 透传、`#deriveRegistry` 交出的元素因此仍带该格——`#frontmatterSlots` 迭代的是派生注册表而非声明注册表，格掉在这一跳等于没读
- `Projector#frontmatterSlots` 读该格（不再靠硬编码跳过 `parent-version`，硬编码跳过与格读法同批落地）；`SkeletonAssembler#frontmatterTruth` 丢掉 `version` 分支
- `project.ts` 里**每一处**陈述该机制的注释同批改真：条件是全树不再把 front-matter 键的跳过陈述成硬编码的排除规则，站点由实现对着树枚举、不写计数（轮六 F4 与本轮 F6：陈述规则的注释是工作项）

#### Steps
- 新增 `skeleton` 格并给四处 `version` 与 `parent-version` 写 `omit` — checkable: 四个注册表数组上只有这些元素带 `skeleton: "omit"`、其余元素字面量一个 `skeleton:` 都不写，`pnpm exec tsc --noEmit -p packages/cdd-engine` 仍 exit 0（子句收窄后可选格不必逐个补写），删掉硬编码跳过后四种骨架仍能组出
- 该格穿过派生链 — checkable: `DerivedElement` 带 `skeleton`、`#deriveElement` 透传；把透传删掉其余不动 ⇒ `version:` 行回到四种骨架里，故端到端读到的确是这一格（臂证明行为，不是字段存在）
- `presence` 四处放松为 `optional` — checkable: 一份新骨架文档不带 `version:` 仍过 `presence`
- `Projector#frontmatterSlots` 改读 `skeleton` 格，旧硬编码跳过同批删除 — checkable: 四种骨架（`DOC_TYPE_VALUES` 的全集）的 front-matter 块各少且仅少 `version:` 一行（块内逐字节 diff 成对）
- `#frontmatterTruth` 删 `version` 分支 — checkable: 该函数无 `version` 分支
- 机制注释改真 — checkable: `project.ts` 里读不到一处把 front-matter 键的跳过陈述成硬编码排除规则的注释

#### Acceptance
- spec ④的成对臂：四种文档类型的骨架**比 front-matter 块**——该块少**且仅少** `version:` 一行，块内其余前端字节全同；正文的槽文字不在这一格里判（`#### Files` 的标记文字与验收条目的标记文字归 Task 8 自己的臂，本臂不冻结它们）
- 新生成的 spec / plan / overall / single-spec 四种骨架均过 `presence`
- 版本格非空：新文档的 board 版本读历史首行 `v0.1`（与 Task 4 合起来证——那一格的接线归 Task 4，本任务只造出历史行）
- 上述臂住本任务 Files 里的 `identity.test.ts`，按 `DOC_TYPE_VALUES` 逐型陈述；该文件不在 Task 8 的 Files 里，故 W2 的槽改造不落在它上面——比对因此只能是 front-matter 块，不能是整份骨架的金本
- 存量文档的抬头键不回写、仍合法

#### DependsOn
none

### Task 3: 拒绝交付声明的形状

#### Objective
`presence` 的拒绝从「你缺了 `Acceptance entry`」变成「它该长这样，住在那一节」——它手里有 `valuePattern` 与 `selector`，却一个字都没印（spec §4.1）。这是判据交付，不是新判据。三处报文站点同批改真：前两处缺字，第三处（`PresenceInvariant#taskFieldPresence`）教了一个填不满的填法。

#### Files
- Modify: `packages/cdd-engine/src/docs/judging/invariants.ts`
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts`

#### Consumes
- `docs/identity/types.ts#RegistryElement`（`valuePattern` · `selector`）· `docs/judging/invariants.ts#PresenceInvariant`

#### Produces
- `presence` 的修复文案带出声明形状与宿主节；宿主节由 `selector.from` 向上取**最近的标题字面**（表行的 `from` 是表位置，逐跳推算会漏；散文的 `from` 就是标题本身）
- 两格读不到时各自的文案：`from === Loc.ROOT` 的（front-matter 元素与 `Loc.taskField` / `Loc.taskStep` / `Loc.graphEdge`）只带形状；无 `valuePattern` 的只带宿主
- `PresenceInvariant#taskFieldPresence` 的 task-field 分支走同一条拼接：它今天印 `add the - **${key}**: line to ### Task ${id}:`，而带 `#### ` 标题的块，节集只由标题读出，那条 bullet 永远填不满它
- 触发面不变：`Loc.list` 仍按形状筛行，混排的坏条目不因此变红（spec §4.1 末条）

#### Steps
- 修复文案拼接形状与宿主 — checkable: 一条无代码段开头的验收条目被拒时，报文含 `^- `` 与该节标题
- `Loc.ROOT` 分支只带形状 — checkable: front-matter 元素缺失的报文不含宿主节
- 无 `valuePattern` 分支只带宿主 — checkable: 该类报文不含形状
- `#taskFieldPresence` 分支按同一规则拼接 — checkable: 该分支的报文带声明的 `valuePattern`，宿主取最近的 `#### ` 标题字面，不再出现 `- **${key}**:` 的填法提示
- heading-shape 块缺一个保留节 — checkable: 报文带形状、不含宿主节（与 `Loc.ROOT` 分支同一条规则），且照旧写 `- **Steps**:` 一行改不回绿
- 触发面不动 — checkable: 合规条目夹一条坏条目的夹具照旧零 finding

#### Acceptance
- spec ⑩的成对臂：只有那一条坏条目的 phase-spec 被拒且报文含形状+宿主；改成声明形状 ⇒ 零拒绝
- 邻臂保持：坏条目混排 ⇒ 零 finding（实测形态，非目标）
- 第三处站点臂：一份 heading-shape 的 plan 块（`#### Objective` 等齐备、缺一个保留节）被拒时报文带该元素的 `valuePattern`、不含宿主节——与 `Loc.ROOT` 分支同一条判据；补上那一行 `- **Steps**:` 而不补标题 ⇒ 仍拒（填法提示不再把人送回回环）
- 既有 `presence` 夹具全绿

#### DependsOn
none

### Task 4: `docFacts` 读派生值 · 两条较版本规则退役

#### Objective
把版本派生的读面接到唯一消费者（board 与账本的同一份事实），并整条退役两条「两份副本较一致性」的规则及其随行（spec §1.1 · §1.2）。

#### Files
- Modify: `packages/cdd-engine/src/bin.ts`
- Modify: `packages/cdd-engine/src/docs/judging/invariants.ts`
- Modify: `packages/cdd-engine/src/docs/judging/rules.ts`
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts`
- Create: `packages/cdd-engine/src/__tests__/derived-version.test.ts`

#### Consumes
- Task 1 的 `Lineage`；`bin.ts#Boot.docFactsOf`；`docs/judging/invariants.ts` 的两条规则与其夹具

#### Produces
- `Boot.docFactsOf` 的版本格 = `Lineage.of(text).versionOf(head.version)`
- 退役：`change-history-latest-matches-front-matter` · `front-matter-version-in-lineage` 两条规则行、两个类、夹具两格、只为后者存在的 `membershipVersions` 助手
- 模块头注释（`invariants.ts` 12–13 行的族名册）同批改真——陈述规则的注释是工作项（轮七 F3）
- 保留：`change-history-version-unique` · `change-history-newest-last` · `change-history-row-shape` · `change-history-header-columns`（表头列名与声明一致）——它们判的是句子与顺序，不是两份副本的一致性

#### Steps
- 版本格改派生 — checkable: 抬头 `v0.52` + 历史行到 `v0.53` 的文档，事实读到 `v0.53`
- 删两条规则行与两个类 — checkable: 规则表内无其 id、包内无其导出名
- 删 `membershipVersions` — checkable: 该名字零命中
- 头注释改真 — checkable: 名册不再含两个已退役 id
- 补 wiring pin — checkable: 把版本格改回 `head.version` ⇒ 该 pin 红

#### Acceptance
- spec ①的成对臂：追加历史行不抬抬头 ⇒ 派发零拒绝（改前被拒）；board 与事实读最新行
- spec ③的成对臂：两条规则零残座，且 `change-history-version-unique` 与 `change-history-newest-last` 各自仍可红（后者是保留排序机器的那一条）
- 全量引擎套件绿

#### DependsOn
1

### Task 5: `#parentLineage` 迁到血缘读

#### Objective
同一份事实不再有两个读面：`CrossDocChainInvariant.#parentLineage` 的成员集改由 Task 1 的血缘读给出，判定不变（spec §1.1 的等价条件）。

#### Files
- Modify: `packages/cdd-engine/src/docs/judging/invariants.ts`
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts`

#### Consumes
- Task 1 的 `Lineage`；今日 `#parentLineage` 的读法（抬头值 ∪ 每条历史行的 cell-0，未锚定、不论格宽）

#### Produces
- `#parentLineage` 的成员集 = `Lineage.versions` ∪ 抬头值（若存在），逐 token 与今日相同

#### Steps
- 迁移读面 — checkable: 该方法的 code span 里不再有 `new RowSource(...)` 的第二套解析
- `Invariant.versionRank` 改为委托 `Lineage.rankOf` — checkable: 全仓数值排序实现只此一处

#### Acceptance
- spec ⑫的成对臂：一行 cell-0 写作 `v1.2 (seeded)`、抬头版本不在表内 ⇒ 新旧成员集逐 token 相同；把 `versions` 实现成锚定读 ⇒ 少收 `v1.2`，臂红
- `cross-doc-chain` 既有夹具全绿

#### DependsOn
1

### Task 6: `single-create` 的准入认得切片 token

#### Objective
`Files` 允许切片形态（spec §2.3），而判者的准入闸今天把读不出文件坐标的 token 整条丢掉——切片行会静默落在域外、规则绿因为什么都没做。本任务把准入条件做出来：**行文自己把它当作声明**的 token 才进声明集，注释/引文/括号/依赖式里的路径一律不进，两种形态共用这一条；裸续段（`·` 与 `；`）是声明，段自带一个不声明任何东西的标签（`测试` / `Tests:` / `Note:`）时它拥有其后续段并交给它们 `claim: "none"`，括号里的引用（括号内的 `；` 不切段）不声明（spec ⑤ 的两条边界，v0.16 裁定）。

#### Files
- Modify: `packages/cdd-engine/src/docs/judging/invariants.ts`
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts`

#### Consumes
- 今日 `FileDeclarations`（逐 token 交出，形状过滤是判据的事）· 今日准入闸 `PathShape.pathOf(...) === null` 那一句

#### Produces
- 准入条件：一个 `Files` token 进声明集当且仅当所在语句在声明它；形态两类——文件（无尾 `/`）与切片（尾 `/` 且前缀非空，故单独的 `/` 不是切片）
- `FileDeclarations` 与 `PathShape` 的契约不变；切片读法与切分顺序住本任务的实现，配成对夹具
- 排除住准入，不往读者搬：读者的每条路径记录照旧交出，两种引文形态同一条答案（token 交出 · `claim: "none"` · 动词面 `other`），声明与否由 `SingleCreateInvariant#claimSets` 判——`run/advance/frame.ts#emptyFilesOf` 的 `.length === 0` 是同一读者的第二个消费方，故读者不会因为认出一条引文而少交记录
- 段自带标签即**拥有**其后续段——词汇表只决定这条标签的 claim，不决定它的所有权：`测试` / `Tests:` / `Note:` 一类不声明标签的续段一律交给 `claim: "none"`，绝不接过三个段之前的 `Create:`（测试清单不是一次创建）
- 裸续段（自身不带标签）沿用最后一个带标签的段，仍是声明；括号整体挪出的引用既不声明自己的 token，也不接过续段的标签
- 域声明住 `SingleCreateInvariant` 的类注释（不新开渲染面）

#### Steps
- 准入认得切片 token — checkable: `- Create: docs/adr/` 进入声明集
- 裸续段是声明 — checkable: `- Create: ``a.ts`` · `docs/adr/`` 里的切片 token 在后一任务再被 `Create:` ⇒ 报（`；` 续段同臂）
- 自带不声明标签的续段不承袭声明 — checkable: `- Create: ``a.ts`` · 测试 ``t1.test.ts`` · ``t2.test.ts`` 的测试两条路径 `claim: "none"`（`Tests:` 拼写同臂），后一任务再 `Create: ``t2.test.ts`` ⇒ 零 finding；`- Create: ``a.ts`` · Note: see the ADR · ``docs/adr/`` 同臂 ⇒ 零 finding（段自带标签就拥有其后续段，词汇表只决定 claim）
- 引文不进 — checkable: `- Create: `packages/engine/source/alpha.ts`（records in `docs/adr/`；its twin in `packages/engine/source/beta.ts`）` 与自带一个不声明任何东西的标签的续段都不产生第二份声明；读者对两种形态给同一条答案，故一条只有引文的 `Files` 行仍是非空声明（`frame.ts#emptyFilesOf` 的 `.length === 0` 不收它）
- 读者不自造 token — checkable: `- **Files**: (`a.ts`)` 与 `- (`a.ts`)` 各读出恰好一条记录（路径 `a.ts` · `claim: "none"`），没有哪条记录的路径是括号被丢下后剩下的引号串；`- Create: `a.ts` (`b.ts`)` 里 `a.ts` 保 `create`、`b.ts` 取 `claim: "none"`；标签自身带括号的行（``- Modify (diagram evidence): `a.json` · `b.json` ``）仍读到声明标签，两条路径都进声明集
- 同 token 双 `Create` 仍报 — checkable: 两个任务都 `Create: docs/adr/` ⇒ 一条 finding
- `Create` 晚于同一 token 的更早声明仍报 — checkable: 成对夹具红
- 不建包含关系 — checkable: 早波声明切片 + 后波在其内声明文件 ⇒ 零 finding

#### Acceptance
- spec ⑤的成对臂：切片 token 进入判域（改前判成非路径 ⇒ 零判）；同 token 双 `Create` 报；切片内文件另起 `Create` 零拒绝；`Create` 晚于更早声明报；裸续段（不带自己的标签）仍是声明（`·` 与 `；` 各一臂）；自带不声明标签的续段（合成夹具，`测试` / `Tests:` / `Note:`）不承袭任何声明 ⇒ 零 finding（`·` 与 `；` 各一臂）
- 引文两种形态的零拒绝臂（文件与切片各一）
- 第二个消费方的臂：只有引文的 `Files` 行（括号与不声明标签各一）⇒ `emptyFileTasks` 不收该任务（读者契约不变、排除住准入），同时 `single-create` 不数那条引文
- spec ⑥的等价臂：一份合成计划夹具（同时带文件 token 与切片 token，并带两种引文形状：括号里整体挪出的引用、`·` 续段里自带不声明标签的引用）跑两遍同一判据——切片域开与不开，`single-create` 的 finding **集**相同；臂自己印出准入收下的声明与被丢掉的引文，数字不由文档写定。不遍历 `docs/kairos/plans/**`：语料不是夹具（D101），对存量计划的普查是一次性测量，不进 Acceptance
- 规则表行数不增
- 切片读法的三条拒绝各一臂（零 finding 行）：`/` · `<slug>/` · `docs//` 各自被两个任务 `Create:` ⇒ 无 finding，故类注释写下的域边界有可执行的后盾

#### DependsOn
4

### Task 7: 消费者面（波次指导 · 作者指导 · 自评面 · 探针）

#### Objective
三处消费者面同批改准，避免「引擎改了、指导还在教旧写法」（spec §2.3 · §3.1）：波次评审的 Scope 轴要点明切片之下的域；`cdd-plan` 的 `author-plan` 长出两条——`Files` 的粒度与 `Consumes`/`Produces` 的入口级纪律；两个 writer skill 的自评面删掉那句已被实测推翻的「否则 doc-contract 会替你标出来」。

#### Files
- Modify: `packages/cdd-engine/src/docs/judging/criteria.ts`
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/criteria.test.ts`
- Modify: `packages/kairos/skills/cdd-plan/SKILL.md`
- Modify: `packages/kairos/skills/cdd-spec-writer/SKILL.md`
- Modify: `packages/kairos/tests/skill-surface-consistency.test.ts`

#### Consumes
- `criteria.ts#CRITERIA_BODIES` 的 wave 轴与 `criteria.test.ts` 既有的 pin 形态；两个 skill 的 `### self-review` 与 `### author-plan`

#### Produces
- wave 轴补一句切片读法（**只补 delta**）：`CRITERIA_BODIES.wave` 今天带的那句归因从句逐字留着——「every changed file must fall within the wave brief's file surface (`**Files:**` seams) or be attributable to the plan / reviewed intent; an unattributable changed file is a candidate finding」；切片那句只加在它旁边，两条读法同时成立——brief 声明了切片 token 时，那个「表面」成为子树
- `cdd-plan` 的 `author-plan` 落 spec §2.1 的通则：plan 只断言代码尚不存在时可判的事——任务边界 · 波边 · 验收条件 · 冻结的消费面字节；逐模块的交付归属不在此列，它在实现轮给出、由波次评审对着真实 diff 判
- 同一节另两条 bullet：一条写 `Files` 可写切片（尾 `/`）或精确路径，并在同一句点明粗化的边界——切片是守一个不变式的那一段，不是任意目录，故精确路径留给不许猜的入口（组合根 · 重接的配置 · pin 自己的文件 · 名字即契约的文件）；一条写 `Consumes`/`Produces` 收到入口级——写切片的公开门与数据面常量，不写每个模块（§2.2；指导与骨架那格说同一份事实）
- 两个 skill 的 `### self-review` 删掉 `- **Do**:` 尾句括号里的字面句「cheap hygiene the doc-contract gate would otherwise flag」，而该尾句的义务半（zero leftover `:::fill` markers）原样留着（D106：门的边界是形状，不是填没填）
- `skill-surface-consistency.test.ts` **既有**探针族（header 行 ⑭/⑮/⑯/⑰）新增一条：逐个 skill 读整份 `SKILL.md`，断言该文件里**不含**字面句「cheap hygiene the doc-contract gate would otherwise flag」，两臂各自成对象（把该句加回任一份 ⇒ 只那一侧红）；钉的是这句括号的字节，不是 `doc-contract` 这个词——`cdd-spec-writer/SKILL.md` 的 `author-spec` 节点里有一句正当的「the docs-lane doc-contract gate asserts the version-lineage on every reviewed spec」，本任务不动它，探针也不得因它变红；该文件既有探针原样留着，新探针加入它们的对照族

#### Steps
- wave 轴补 delta — checkable: `CRITERIA_BODIES.wave` 里那句归因从句逐字仍在（`or be attributable to the plan / reviewed intent; an unattributable changed file is a candidate finding`），切片那句写在它旁边、点明 brief 声明切片 token 时表面成为子树
- 两半在 `criteria.test.ts` 各自成臂 — checkable: 删掉切片那句 ⇒ 红；把归因从句改写（例如删去 `an unattributable changed file is a candidate finding` 半句）⇒ 红——两条断言互不覆盖，故「只补 delta」是机检的
- `author-plan` 落 §2.1 的通则 — checkable: 该节有一句把 plan 的断言面限定在代码尚不存在时可判的范围（任务边界 · 波边 · 验收条件 · 冻结的消费面字节），并写明逐模块的交付归属不在此列、留给实现轮与波次评审的真实 diff
- `author-plan` 加 `Files` 与 `Consumes`/`Produces` 两条 bullet — checkable: 该节以**英文**写出切片形态与精确入口两句，并含一句英文的「写切片的公开门与数据面常量，不写每个模块」，以及一句英文的粒度边界——切片是守一个不变式的那一段、不是任意目录——检查串取该 skill 自己的英文措辞（消费者面 English-primary，中文只住 `docs/kairos/**`）
- 两个 skill 删括号 — checkable: 两个 `SKILL.md` 都读不到字面句「cheap hygiene the doc-contract gate would otherwise flag」，而「zero leftover `:::fill` markers」那半句仍在
- 探针断言两侧同真 — checkable: 把该字面句加回 `cdd-plan/SKILL.md` 或 `cdd-spec-writer/SKILL.md` 任一份 ⇒ 只那一侧红、另一侧仍绿；`author-spec` 节点里那句正当的 `doc-contract` 句子不动探针

#### Acceptance
- spec ⑮的成对臂：一条只带切片 token 的 brief + 一份在该切片之下新增文件的 diff ⇒ 零 out-of-scope；同一份 diff 另增一个既不在任何声明切片之下、也不可归因于计划或已评审意图的文件 ⇒ 仍报 out-of-scope——指导里原有的归因从句逐句仍在，切片那句只加在它旁边，两条读法同时成立
- spec ⑦的成对臂：`Consumes`/`Produces` 只点入口的 plan 零新增机检面；骨架槽的标记文字与讲解同批
- 探针两臂：本轮删掉之后两份 `SKILL.md` 都读不到那句括号（编辑前**两份都带着它**，绿的是编辑后的状态，不是现状）；把该字面句放回任一份 ⇒ 那一侧红。`cdd-spec-writer/SKILL.md` 的 `author-spec` 那句正当的 `doc-contract` 句子不随本次编辑变动
- kairos 套件全绿（`skill-anatomy` 不因新 bullet 变红）

#### DependsOn
6

### Task 8: 填槽自带形状

#### Objective
骨架的填槽把形状带在身上，使「按槽填写」不会毁形（spec §4.2）：验收条目发两个槽、`Files` 槽的标记文字点明两种形态。不把骨架做成填好的样本文档。

#### Files
- Modify: `packages/cdd-engine/src/docs/skeleton/assembler.ts`
- Modify: `packages/cdd-engine/src/docs/skeleton/__tests__/skeleton.test.ts`

#### Consumes
- Task 2 的骨架改动；今日 `:::fill acceptance-entry` 与 `:::fill file-paths` 两个槽

#### Produces
- 验收条目发 `- \`:::fill subject\` — :::fill claim`（形状在行内）
- `#### Files` 槽的标记文字点明两种形态（一个文件 token，或一个尾 `/` 的切片 token），且 `/` 坐在占位符**里面**（`:::fill file-path-or-slice-dir/`）——作者要替换的就是带斜杠的整个 token，不加样例行、不加槽旁散文（填槽会替换整行，散文只能留下来成为它所描述的那个 token）
- 历史行仍整行四列发出；节标题仍为生成的 rank

#### Steps
- 验收条目改成双槽 — checkable: 生成的骨架该行以 `- \`` 开头且含两个填槽
- `Files` 槽标记文字点明两形 — checkable: 该槽整行等于 `:::fill file-path-or-slice-dir/`（英文，与骨架其余字节同一语言；语句 pin 住整行，故任何槽旁散文或删掉斜杠的拼写都红），`#### Files` 仍只有一行槽
- 不加样例行 — checkable: `#### Files` 仍只有一行槽，且该槽的 `/` 在占位符内部——填槽值（如 `docs/adr/`）替换整行后仍是被读者认成切片的 token

#### Acceptance
- spec ⑪的成对臂：按新骨架逐槽填写得到的 phase-spec 一次过 `doc-contract`；把一处填槽的形状改坏 ⇒ 拒
- 四种骨架的 `presence` 全绿
- 骨架的既有字节断言（历史行四列 · 标题 rank）不变

#### DependsOn
2

### Task 9: 两条纪律落地（D107 断言分层 · D108 plan 必核 · spec 轴问句）

#### Objective
把 D107 与 D108 落成可执行的纪律（spec §5 · 宪章 D108）：写作侧是共享自检义务表的**两条**——D107「断言住在能被反驳的那一层」与 D108「树的事实当轮核过一次，凭记忆写下的视为未写」；审核侧是 spec 轴的一条问句。零新增门。

#### Files
- Modify: `packages/cdd-engine/src/docs/identity/skill-anatomy.ts`
- Modify: `packages/cdd-engine/src/docs/judging/criteria.ts`
- Modify: `packages/kairos/skills/cdd-plan/SKILL.md`
- Modify: `packages/kairos/skills/cdd-spec-writer/SKILL.md`
- Modify: `packages/kairos/tests/skill-anatomy.test.ts`
- Modify: `packages/kairos/tests/self-review-obligations.test.ts`

#### Consumes
- `SELF_REVIEW_OBLIGATIONS`（共享义务的唯一家）· `CRITERIA_BODIES` 的 spec 轴 · 两个 skill 的 `### self-review`

#### Produces
- `SELF_REVIEW_OBLIGATIONS` 增**两条**：① 断言住在能被反驳的那一层（读设计可反驳的住 spec；读实现可反驳的住 plan，以符号级 pin 承载；spec 只点一处锚点）；② 树的事实当轮核过一次——路径是否存在 · 某文件里有几处 · 某个方法读什么 · 某条规则今天判不判；凭记忆写下的树事实视为未写（D108）
- spec 轴增一条问句：有没有一条断言只能读实现才能反驳
- 两个 skill 的 self-review 指过去（各一句，不复制正文）——消费面**不写**登记表规模的数字（spec §5 · 轮九 F1 裁定）；登记表自己的注释（接口注释与 `SELF_REVIEW_OBLIGATIONS` 头注释）同批去掉规模数字——条件覆盖登记表与两处消费面（spec ⑬）

#### Steps
- 登记表加两条 — checkable: 该表长度 +2，两条正文都是条件句（不含计数、不含站点枚举）
- spec 轴加问句 — checkable: `CRITERIA_BODIES.spec` 含该问句
- 两个 skill 各指一句 — checkable: 两处都不复述正文
- 新条目的问句标题落进 `self-review-obligations.test.ts` 的 `QUESTION_TITLES` — checkable: 该清单含新问句，故任一 skill 复述它 ⇒ 不复述 pin 红（spec ⑬ 的前提：那一半按清单判，标题不进清单就永不发红）
- 消费面零旧数字 — checkable: 两个 skill 的指针句与 `skill-anatomy.ts` 里陈述规模的注释（接口注释与 `SELF_REVIEW_OBLIGATIONS` 头注释）都不再写「四条」一类计数

#### Acceptance
- spec ⑬的成对臂：登记表含 D107 与 D108 两条且两个 skill 各指过去；删掉该条 ⇒ `skill-anatomy.test.ts` 的 id 表 pin 红；任一 skill 另写一份原文 ⇒ `self-review-obligations.test.ts` 的不复述 pin 红（它按 `QUESTION_TITLES` 判，新问句标题先落进那份清单才可能变红）；两处指针句与登记表注释都不写规模
- spec ⑭的成对臂：一份「只能读实现才能反驳」的断言在 spec 评审中出 finding；改成条件 + 锚点 ⇒ 零 finding
- `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 绿

#### DependsOn
7

### Task 10: 陈述被取代机制的注释与固定条目改真

#### Objective
陈述旧机制的字节按**条件**同批改真（spec §1.1 工作项 · §3.1 · 臂 ⑯⑰⑱）：全树没有一处注释仍把被评审正文摘要称作 version（§3.1 的清单只是起点，不在清单里的站点仍是 finding）；`docs-fix` 轮的固定条目不再教「同一次编辑抬抬头」；两处契约注释把版本格说成寄存器的最新行。陈述规则的注释是工作项，不是旁注——留着旧说法等于给下一个读代码的人一份错的地图。

#### Files
- Modify: `packages/cdd-engine/src/run/advance/pipeline.ts`
- Modify: `packages/cdd-engine/src/run/advance/line-phase.ts`
- Modify: `packages/cdd-engine/src/run/advance/line-rows.ts`
- Modify: `packages/cdd-engine/src/run/advance/drift-station.ts`
- Modify: `packages/cdd-engine/src/run/advance/lifecycle.ts`
- Modify: `packages/cdd-engine/src/run/advance/reads.ts`
- Modify: `packages/cdd-engine/src/run/ledger/ledger.ts`
- Modify: `packages/cdd-engine/src/run/ledger/reviewed.ts`
- Modify: `packages/cdd-engine/src/run/advance/frame.ts`
- Modify: `packages/cdd-engine/src/run/index.ts`
- Modify: `packages/cdd-engine/src/run/ledger/__tests__/ledger.test.ts`
- Modify: `packages/cdd-engine/src/run/advance/__tests__/advance.test.ts`
- Modify: `packages/cdd-engine/src/surface/render/brief.ts`
- Modify: `packages/cdd-engine/src/surface/render/templates.ts`
- Modify: `packages/cdd-engine/src/surface/render/__tests__/render.test.ts`
- Modify: `packages/cdd-engine/src/surface/index.ts`
- Modify: `packages/cdd-engine/src/bin.ts`

#### Consumes
- spec §3.1 的条件与见证（`run/ledger/ledger.ts#Ledger` 与 `run/ledger/reviewed.ts#ReviewedIdentity` 是清单里的两处）；`templates.ts` 的 `docs-fix` 固定条目；`frame.ts#DocFacts.version` 与 `run/index.ts#BoardDoc.version` 的契约注释

#### Produces
- 注释族：凡把**被评审过的正文摘要**称作 version 的散文改成 digest（条件按**意思**判，不按某一行 grep——原句会跨行折行，单行 grep 看不见）
- 同族的测试站点一并改到 digest：`run/ledger/__tests__/ledger.test.ts` 的模块头 · `run/advance/__tests__/advance.test.ts` 的模块头与两处用例注释 · `surface/render/__tests__/render.test.ts` 的一条用例标题——⑯ 的条件是全树的，见证在清单之外也在本任务的域内
- `templates.ts` 的 `docs-fix` 条目：删掉「同一次编辑抬抬头 `version:`」，写明「新加的那一行历史行就是这一版」；仍带抬头键的文档才顺带抬它，不带的文档不动它（spec §3.3 让存量文档的键继续合法）
- 两处契约注释：版本格 = 寄存器的最新行（数值序；无版本行时落抬头声明；两者都无时为 null）
- 本任务**不改判定语义**：只改散文与固定条目

#### Steps
- 注释族改称 digest — checkable: 见证两处（`ledger.ts#Ledger` · `reviewed.ts#ReviewedIdentity`）的散文读不到「version its review bound/read」一类说法；同族其余站点（`pipeline.ts#Pipeline` · `line-phase.ts#LinePhase` · `line-rows.ts` · `drift-station.ts` · `lifecycle.ts` · `reads.ts#AdvanceReads#docText` · `frame.ts` · `brief.ts`）一并按意思改到 digest——`reads.ts` 那处是 `lifecycle.ts` 的孪生句（「the review line's version binding」），主语同为被评审正文摘要；三份测试文件的散文与用例标题同批改到 digest（`ledger.test.ts` · `advance.test.ts` · `render.test.ts`）
- `templates.ts` 条目两半齐 — checkable: 读不到「同一次编辑抬抬头」，读得到「新加的那一行历史行就是这一版」，也读得到「仍带抬头键时才顺带抬它」
- 两处契约注释改真 — checkable: 都不再把该格称作 declared、都不再把抬头键说成来源

#### Acceptance
- spec ⑯的成对臂：一处仍称 version 的注释 ⇒ finding；同一句改成 digest ⇒ 不成立（条件按意思判，不以单行 grep 为证；测试文件里的散文与用例标题同样是见证）
- spec ⑰的成对臂：`templates.ts` 那一条两半齐 ⇒ 绿——读得到「新加的那一行历史行就是这一版」，也读得到「仍带抬头键时才顺带抬它」；写成无条件抬抬头，或缺了哪一半，即 finding
- spec ⑱的成对臂：两处契约注释都说「寄存器最新行」⇒ 绿；哪一处仍称 declared ⇒ 那个文件即 finding
- 引擎套件绿（散文改动不影响任何判定）

#### DependsOn
4

### Task 11: changesets 与全量验证

#### Objective
本相位收口：两包各一条 changeset，全量验证绿（spec ⑨）。

#### Files
- Create: `.changeset/p45-derive-doc-version.md`
- Create: `.changeset/p45-claim-granularity.md`

#### Consumes
- 本相位每个先行任务的交付面

#### Produces
- `cdd-engine` minor（版本改派生 + 规则退役 + 骨架改形 + 准入认切片 + 拒绝交付形状）
- `kairos` minor（两个 writer skill 的指导与自评面 · 新探针）
- 两条 changeset 各一份，依赖方向写明

#### Steps
- 落两条 changeset — checkable: 各一行包名 + 级别 + 一段说明
- 全量验证 — checkable: `pnpm run validate` exit 0
- 生成物一致 — checkable: `pnpm run emit:check` fresh
- 规则表净减 — checkable: 规则表行数比相位起始少 2

#### Acceptance
- spec ⑨：`pnpm run validate` exit 0，changeset 两包齐备
- spec ⑧：`RULE_REGISTRY` 行数只减不增（净 −2）

#### DependsOn
5, 8, 9, 10

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-11-29 | 首稿：11 任务 / 8 波。注释与固定条目改真单列一任务（覆盖臂 ⑯⑰⑱，首稿曾漏）；探针路径对齐 spec ⑲ 的声明；派生读 → 骨架删键 → 拒绝交付形状（三支并行起步）；两条规则退役与血缘读迁移；准入认切片；消费者面与探针；填槽自带形状；断言分层；changesets 与全量验证 | [human] · Claude Opus 5 |
| v0.2 | 2026-11-29 | 评审一轮修复（docs-fix，按裁定改）：Task 1 的 `versions` 改成 cell-0 **未锚定**读（`v1.2 (seeded)` 读出 `v1.2`，成员集与今日 `#parentLineage` 逐 token 相同），成对臂随之翻面 · Task 2 给 `parent-version` 同批写 `skeleton: "omit"`、机制注释改按全树条件判而不写计数、骨架比对按 `DOC_TYPE_VALUES` 的全集，新增 `identity.test.ts` 承载骨架臂 · Task 6 恢复 spec ⑤ 的拆分（裸续段是声明，括号与自带不声明标签的续段是引文），Acceptance 改回合成夹具的开/关切片域等价臂，语料普查退出验收 · Task 7 的探针改成 `Modify` 既有文件（既有的四类探针原样留着），`author-plan` 补 `Consumes`/`Produces` 入口级一条 · Task 8 的测试路径改 `skeleton.test.ts` · Task 9 补 `self-review-obligations.test.ts` 与 `QUESTION_TITLES` 一步，登记表注释同批去规模 · Task 10 的 Files 补 `line-rows` / `drift-station` / `lifecycle` / `brief`，Objective 改按全树条件写 | [human] · Claude Opus 5 |
| v0.3 | 2026-11-29 | 评审二轮修复（docs-fix，按裁定改）：Task 2 的字节臂按 spec §1.3 收窄成 **front-matter 块**比对（正文槽文字归 Task 8 自己的臂），并声明 Task 8 不碰 `identity.test.ts` · Task 3 的三处报文站点齐备（occurrence · `Loc.ROOT` · `#taskFieldPresence`），补 heading-shape 缺节的拒绝臂 · Task 4 的保留清单补 `change-history-header-columns` · Task 10 的 `docs-fix` 条目两半齐（历史行即这一版，仍带抬头键才顺带抬它），Files 补三份仍带该族的测试文件 · Task 11 删去语料普查那一行验收，与无步骤落地的 `judging.test.ts` 改动 | [human] · Claude Opus 5 |
| v0.4 | 2026-11-29 | 用户裁定立 D108 后的 backfill：Task 9 由「D107 落地」扩为「两条纪律落地」，登记表增两条（D107 断言分层 · D108 plan 必核），两个 skill 各指一句，spec 轴问句不变。结构面（任务 id 集与 DependsOn 集）不动。 | [human] · Claude Opus 5 |
| v0.5 | 2026-11-29 | 评审三轮修复（docs-fix，按裁定改）：Task 2 把 `skeleton` 声明为**可选**格并在读处 `?? "emit"`，指名派生链透传（`DerivedElement` / `#deriveElement` / `#deriveRegistry`）与四个 `satisfies` 子句收窄为 `Required<Omit<RegistryElement, "skeleton">>`，新增「格穿过派生链」一步，格臂证明的是投影端到端读到它 · Task 10 的 Files 与站点表补 `run/advance/reads.ts#AdvanceReads#docText`（`lifecycle.ts` 的孪生句，⑯ 的见证在清单之外） · Task 7 给 spec §2.1 的通则单独一处落地与单独一条 checkable，与 §2.2 的入口级纪律分开 · Task 7 与 Task 8 命名字面量的 checkable 改取消费者面自己的语言（英文），中文只住 `docs/kairos/**` | [human] · Claude Opus 5 |
| v0.6 | 2026-11-29 | 评审四轮修复（docs-fix，按裁定改）：Task 7 的 wave 轴 Produces 改成**引用实测字节**——`CRITERIA_BODIES.wave` 的归因从句逐字留着，切片那句只加在旁边，两条读法同时成立（轮四 F1：按记忆改写那句会删掉 spec ⑮ 红臂依赖的豁免）；该 delta 在 `criteria.test.ts` 里两半各自成臂，文件补进 Task 7 的 Files，⑮ 的成对臂在三处进 Acceptance · Task 7 的 skill 字节探针改按既有整文件扫的形状，**指名被钉的字面句**「cheap hygiene the doc-contract gate would otherwise flag」并在两个文件上各自成臂（轮四 F2：按 `doc-contract` 词钉会因 `cdd-spec-writer` 的 `author-spec` 正当句永远绿不了，那句本任务不动） | [human] · Claude Opus 5 |
| v0.7 | 2026-11-29 | 评审五轮修复（docs-fix，按裁定改）：Task 7 的 `author-plan` 粒度 bullet 补上粗化边界——切片是守一个不变式的那一段，不是任意目录，故精确路径留给不许猜的入口（组合根 · 重接的配置 · pin 自己的文件 · 名字即契约的文件），该边界另成一款进 Step 4 的 checkable（轮五 F1：spec §2.3 的边界原本没有任何任务承载） · Task 7 的探针验收行改成描述编辑**之后**的状态并点名编辑前两份 `SKILL.md` 都带着那句括号，删去把绿写成既有状态的那句误陈述（轮五 F2） · Task 11 的 `Consumes` 去掉任务计数、改说本相位每个先行任务的交付面，使 Task 10 的交付（digest 注释族与 `docs-fix` 提示改写）落在清扫面内（轮五 F3） | [human] · Claude Opus 5 |
| v0.8 | 2026-11-29 | 分支评审一轮修复（fix，按裁定改）：Task 6 的引文改成**一条读者规则覆盖两种形态**——括号里的引用与自带不声明标签的续段一律交回 token（`claim: "none"` · 动词面 `other`），括号里的文本作为所在段的引文交出、它的引号不再落进段文字（改前 `- **Files**: (`a.ts`)` 读出路径 `` `` `` 的自造 token），标签自身带括号的行（`Modify (diagram evidence):`）不夺标签；新增「读者不自造 token」一 step，类注释与 `#segmentsOf` 注释同批改述这条单一规则；第二个消费方的臂补上括号形态 | [human] · Claude Opus 5 |
| v0.9 | 2026-11-29 | 分支评审二轮修复（fix，按裁定改）：Task 6 的标签所有权改回「段自带标签即拥有其续段」——词汇表只决定 claim、不决定所有权，故 `测试` / `Tests:` / `Note:` 的后续段一律 `claim: "none"`，p21 task 7 的测试清单不再被读成第二个 `Create:`，plan 的成对夹具补分组拼写一条（`·` 与 `；` 各一臂） · Task 8 的 `#### Files` 槽改成 `:::fill file-path-or-slice-dir/`，斜杠坐在占位符内部——作者要替换的就是带斜杠的整个 token，骨架臂 pin 整行 | [human] · Claude Opus 5 |
| v0.10 | 2026-11-29 | **交付行（2026-11-29 · cdd-close）**：十一个任务全部闭合（T1–T11），六波实现 + 波次评审 7 轮 9 条 + 分支终审 3 轮 4 条，`fix` 轮 `rejected 0`。五十一提交 / 44 文件 / +2585−325。changesets：`cdd-engine` minor + `kairos` minor | [human] · Claude Opus 5 |
