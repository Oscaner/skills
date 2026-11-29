---
title: 'P45 · 派生或不断言：版本读时派生 · 记账面不阻断 · 所有权粒度 · 拒绝交付形状 · 断言分层'
doc-type: plan
version: v0.1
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
- **既有误报同批收口**（spec §2.3 · 轮九 F2 裁定）：引文冒充声明的**两种形态**共用同一条准入条件；文件形态的假阳性随之消失（判定只减不增，不会有文档新增 finding）。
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
- `Lineage`：`of(content)` 交出血缘读；`versions` 是**每一个**首格为锚定版本 token（`^v\d+\.\d+$`）的正文行，**不论行格宽**（spec §1.1 · 轮七 F1 裁定：语料里恰有宽度不齐的最新行，按表头宽度筛会让派生值在那两篇上静默回落到陈旧抬头）；`latest` 按**数值序**取最新；`versionOf(declared)` = `latest ?? declared`；`rankOf(version)` 是**全仓唯一的数值排序实现**（今日 `Invariant.versionRank` 改为委托它）

#### Steps
- 建 `Lineage`，三段读面齐全（`versions` · `latest` · `versionOf`）— checkable: 空寄存器时 `latest === null`、`versionOf(x) === x`
- `versions` 收全部锚定版本行，不按表头宽度过滤 — checkable: 一条 3 格的 `v0.2` 行与一条 4 格的 `v0.1` 行同在一表时，`versions` 收两条
- `latest` 按数值序而非行序或字典序 — checkable: `v0.9` 与 `v0.10` 并存时 `latest === "v0.10"`
- 从 `docs/index.ts` 导出该读 — checkable: 包外可 `import { Lineage } from ".../docs/index.ts"`

#### Acceptance
- `docs/grammar/__tests__/lineage.test.ts` 覆盖 spec ②的成对臂：无版本行 ⇒ 落抬头；有版本行 ⇒ 抬头被忽略
- 数值序成对臂：`v0.9` / `v0.10` 同表 ⇒ `latest === "v0.10"`（字典序会错）
- 格宽不成对臂：宽度不齐的最新行走沿 `versions` 收进（spec §1.1 的裁定点，红臂=按宽度筛）
- 锚定成对臂：`| spec v0.4 |` 这类散文中提及的 token 不入 `versions`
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

#### Consumes
- `docs/identity/types.ts#RegistryElement`（新增 `skeleton` 格）· `docs/identity/project.ts#Projector#frontmatterSlots` · `docs/skeleton/assembler.ts#SkeletonAssembler#frontmatterTruth`

#### Produces
- `RegistryElement.skeleton: "emit" | "omit"`（缺省 `emit`）；四处 `version` 元素写 `omit`，其 `presence` 由 `required` 放松为 `optional`
- `Projector#frontmatterSlots` 读该格（不再靠硬编码跳过 `parent-version`）；`SkeletonAssembler#frontmatterTruth` 丢掉 `version` 分支
- `project.ts` 两处陈述该机制的注释同批改真（轮六 F4：陈述规则的注释是工作项）

#### Steps
- 新增 `skeleton` 格并给四处 `version` 写 `omit` — checkable: 生成器不再为该键取值
- `presence` 四处放松为 `optional` — checkable: 一份新骨架文档不带 `version:` 仍过 `presence`
- `Projector#frontmatterSlots` 改读 `skeleton` 格 — checkable: 三种骨架各少且仅少 `version:` 一行（逐字节 diff 成对）
- `#frontmatterTruth` 删 `version` 分支 — checkable: 该函数无 `version` 分支
- 两处机制注释改真 — checkable: 两处不再陈述「硬编码跳过 `parent-version`」

#### Acceptance
- spec ④的成对臂：四种文档类型的骨架各少**且仅少** `version:` 一行，其余字节全同
- 新生成的 spec / plan / overall / single-spec 四种骨架均过 `presence`
- 版本格非空：新文档的 board 版本读历史首行 `v0.1`（与 Task 3 合起来证）
- 存量文档的抬头键不回写、仍合法

#### DependsOn
none

### Task 3: 拒绝交付声明的形状

#### Objective
`presence` 的拒绝从「你缺了 `Acceptance entry`」变成「它该长这样，住在那一节」——它手里有 `valuePattern` 与 `selector`，却一个字都没印（spec §4.1）。这是判据交付，不是新判据。

#### Files
- Modify: `packages/cdd-engine/src/docs/judging/invariants.ts`
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts`

#### Consumes
- `docs/identity/types.ts#RegistryElement`（`valuePattern` · `selector`）· `docs/judging/invariants.ts#PresenceInvariant`

#### Produces
- `presence` 的修复文案带出声明形状与宿主节；宿主节由 `selector.from` 向上取**最近的标题字面**（表行的 `from` 是表位置，逐跳推算会漏；散文的 `from` 就是标题本身）
- 两格读不到时各自的文案：`from === Loc.ROOT` 的（front-matter 元素与 `Loc.taskField` / `Loc.taskStep` / `Loc.graphEdge`）只带形状；无 `valuePattern` 的只带宿主
- 触发面不变：`Loc.list` 仍按形状筛行，混排的坏条目不因此变红（spec §4.1 末条）

#### Steps
- 修复文案拼接形状与宿主 — checkable: 一条无代码段开头的验收条目被拒时，报文含 `^- `` 与该节标题
- `Loc.ROOT` 分支只带形状 — checkable: front-matter 元素缺失的报文不含宿主节
- 无 `valuePattern` 分支只带宿主 — checkable: 该类报文不含形状
- 触发面不动 — checkable: 合规条目夹一条坏条目的夹具照旧零 finding

#### Acceptance
- spec ⑩的成对臂：只有那一条坏条目的 phase-spec 被拒且报文含形状+宿主；改成声明形状 ⇒ 零拒绝
- 邻臂保持：坏条目混排 ⇒ 零 finding（实测形态，非目标）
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
- 保留：`change-history-version-unique` · `change-history-newest-last` · `change-history-row-shape`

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
`Files` 允许切片形态（spec §2.3），而判者的准入闸今天把读不出文件坐标的 token 整条丢掉——切片行会静默落在域外、规则绿因为什么都没做。本任务把准入条件做出来：**行文自己把它当作声明**的 token 才进声明集，注释/引文/括号/依赖式里的路径一律不进，两种形态共用这一条（轮九 F2 裁定：文件的既有假阳性随之消失）。

#### Files
- Modify: `packages/cdd-engine/src/docs/judging/invariants.ts`
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts`

#### Consumes
- 今日 `FileDeclarations`（逐 token 交出，形状过滤是判据的事）· 今日准入闸 `PathShape.pathOf(...) === null` 那一句

#### Produces
- 准入条件：一个 `Files` token 进声明集当且仅当所在语句在声明它；形态两类——文件（无尾 `/`）与切片（尾 `/` 且前缀非空，故单独的 `/` 不是切片）
- `FileDeclarations` 与 `PathShape` 的契约不变；切片读法与切分顺序住本任务的实现，配成对夹具
- 域声明住 `SingleCreateInvariant` 的类注释（不新开渲染面）

#### Steps
- 准入认得切片 token — checkable: `- Create: docs/adr/` 进入声明集
- 引文不进 — checkable: `- Create: x.ts（记录见 docs/adr/）` 与 `- Create: x.ts · docs/adr/` 的后者都不产生第二份声明
- 同 token 双 `Create` 仍报 — checkable: 两个任务都 `Create: docs/adr/` ⇒ 一条 finding
- `Create` 晚于同一 token 的更早声明仍报 — checkable: 成对夹具红
- 不建包含关系 — checkable: 早波声明切片 + 后波在其内声明文件 ⇒ 零 finding

#### Acceptance
- spec ⑤的成对臂：切片 token 进入判域（改前判成非路径 ⇒ 零判）；同 token 双 `Create` 报；切片内文件另起 `Create` 零拒绝；`Create` 晚于更早声明报
- 引文两种形态的零拒绝臂（文件与切片各一）
- 存量计划的模拟（测量面=引擎读者）：本判据在这些计划上**零新增 finding**
- 规则表行数不增

#### DependsOn
4

### Task 7: 消费者面（波次指导 · 作者指导 · 自评面 · 探针）

#### Objective
三处消费者面同批改准，避免「引擎改了、指导还在教旧写法」（spec §2.3 · §3.1）：波次评审的 Scope 轴要点明切片之下的域；`cdd-plan` 的 `author-plan` 长出 `Files` 粒度一条；两个 writer skill 的自评面删掉那句已被实测推翻的「否则 doc-contract 会替你标出来」。

#### Files
- Modify: `packages/cdd-engine/src/docs/judging/criteria.ts`
- Modify: `packages/kairos/skills/cdd-plan/SKILL.md`
- Modify: `packages/kairos/skills/cdd-spec-writer/SKILL.md`
- Create: `packages/kairos/tests/skill-surface-consistency.test.ts`

#### Consumes
- `criteria.ts#CRITERIA_BODIES` 的 wave 轴；两个 skill 的 `### self-review` 与 `### author-plan`

#### Produces
- wave 轴补一句切片读法（**只补 delta**：表面为切片时为子树形；声明之外的文件仍是 finding）
- `cdd-plan` 的 `author-plan` 一条 bullet：`Files` 可写切片（尾 `/`）或精确路径，精确路径留给不许猜的入口
- 两个 skill 的自评面删除「`:::fill` 残留会被 doc-contract 标出」的括号（D106：门的边界是形状，不是填没填）
- `skill-surface-consistency.test.ts` 探针：两个 skill 的自评面都不含该断言（成对：加回去 ⇒ 红）

#### Steps
- wave 轴补 delta — checkable: 轴问句仍含「声明之外的文件是 finding」
- `author-plan` 加 bullet — checkable: 该节含切片形态与精确入口两句
- 两个 skill 删括号 — checkable: 两处都不再声称门会标出残留
- 探针断言两侧同真 — checkable: 任一 skill 重新写回 ⇒ 探针红

#### Acceptance
- spec ⑦的成对臂：`Consumes`/`Produces` 只点入口的 plan 零新增机检面；骨架槽的标记文字与讲解同批
- 探针两臂：现状绿；注入旧句 ⇒ 红
- kairos 套件全绿（`skill-anatomy` 不因新 bullet 变红）

#### DependsOn
6

### Task 8: 填槽自带形状

#### Objective
骨架的填槽把形状带在身上，使「按槽填写」不会毁形（spec §4.2）：验收条目发两个槽、`Files` 槽的标记文字点明两种形态。不把骨架做成填好的样本文档。

#### Files
- Modify: `packages/cdd-engine/src/docs/skeleton/assembler.ts`
- Modify: `packages/cdd-engine/src/docs/skeleton/__tests__/assembler.test.ts`

#### Consumes
- Task 2 的骨架改动；今日 `:::fill acceptance-entry` 与 `:::fill file-paths` 两个槽

#### Produces
- 验收条目发 `- \`:::fill subject\` — :::fill claim`（形状在行内）
- `#### Files` 槽的标记文字点明两种形态（一个文件 token，或一个尾 `/` 的切片 token），不加样例行
- 历史行仍整行四列发出；节标题仍为生成的 rank

#### Steps
- 验收条目改成双槽 — checkable: 生成的骨架该行以 `- \`` 开头且含两个填槽
- `Files` 槽标记文字点明两形 — checkable: 该槽文字含「文件 token」与「尾 `/` 的切片 token」两种说法
- 不加样例行 — checkable: `#### Files` 仍只有一行槽

#### Acceptance
- spec ⑪的成对臂：按新骨架逐槽填写得到的 phase-spec 一次过 `doc-contract`；把一处填槽的形状改坏 ⇒ 拒
- 四种骨架的 `presence` 全绿
- 骨架的既有字节断言（历史行四列 · 标题 rank）不变

#### DependsOn
2

### Task 9: 断言分层落地（`SELF_REVIEW_OBLIGATIONS` · spec 轴问句）

#### Objective
把 D107 落成两处可执行的纪律（spec §5）：写作侧是共享自检义务表的一条，审核侧是 spec 轴的一条问句。零新增门。

#### Files
- Modify: `packages/cdd-engine/src/docs/identity/skill-anatomy.ts`
- Modify: `packages/cdd-engine/src/docs/judging/criteria.ts`
- Modify: `packages/kairos/skills/cdd-plan/SKILL.md`
- Modify: `packages/kairos/skills/cdd-spec-writer/SKILL.md`
- Modify: `packages/kairos/tests/skill-anatomy.test.ts`

#### Consumes
- `SELF_REVIEW_OBLIGATIONS`（共享义务的唯一家）· `CRITERIA_BODIES` 的 spec 轴 · 两个 skill 的 `### self-review`

#### Produces
- `SELF_REVIEW_OBLIGATIONS` 增一条：断言住在能被反驳的那一层（读设计可反驳的住 spec；读实现可反驳的住 plan，以符号级 pin 承载；spec 只点一处锚点）
- spec 轴增一条问句：有没有一条断言只能读实现才能反驳
- 两个 skill 的 self-review 指过去（各一句，不复制正文）——消费面**不写**登记表规模的数字（spec §5 · 轮九 F1 裁定）

#### Steps
- 登记表加一条 — checkable: 该表长度 +1 且新条正文只有条件句
- spec 轴加问句 — checkable: `CRITERIA_BODIES.spec` 含该问句
- 两个 skill 各指一句 — checkable: 两处都不复述正文
- 消费面零旧数字 — checkable: 两个 skill 不再写「四条自检义务」一类计数

#### Acceptance
- spec ⑬的成对臂：登记表含该条且两个 skill 指过去；删掉该条 ⇒ kairos 探针红；任一 skill 另写一份原文 ⇒ 同一探针红
- spec ⑭的成对臂：一份「只能读实现才能反驳」的断言在 spec 评审中出 finding；改成条件 + 锚点 ⇒ 零 finding
- `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 绿

#### DependsOn
7

### Task 10: 陈述被取代机制的注释与固定条目改真

#### Objective
三处**陈述旧机制**的字节同批改真（spec §1.1 工作项 · §3.1 · 臂 ⑯⑰⑱）：被评审正文摘要的注释族不再把它称作 version；`docs-fix` 轮的固定条目不再教「同一次编辑抬抬头」；两处契约注释把版本格说成寄存器的最新行。陈述规则的注释是工作项，不是旁注——留着旧说法等于给下一个读代码的人一份错的地图。

#### Files
- Modify: `packages/cdd-engine/src/run/advance/pipeline.ts`
- Modify: `packages/cdd-engine/src/run/advance/line-phase.ts`
- Modify: `packages/cdd-engine/src/run/ledger/ledger.ts`
- Modify: `packages/cdd-engine/src/run/ledger/reviewed.ts`
- Modify: `packages/cdd-engine/src/run/advance/frame.ts`
- Modify: `packages/cdd-engine/src/run/index.ts`
- Modify: `packages/cdd-engine/src/surface/render/templates.ts`

#### Consumes
- spec §3.1 的条件与见证（`run/ledger/ledger.ts#Ledger` 与 `run/ledger/reviewed.ts#ReviewedIdentity` 是清单里的两处）；`templates.ts` 的 `docs-fix` 固定条目；`frame.ts#DocFacts.version` 与 `run/index.ts#BoardDoc.version` 的契约注释

#### Produces
- 注释族：凡把**被评审过的正文摘要**称作 version 的散文改成 digest（条件按**意思**判，不按某一行 grep——原句会跨行折行，单行 grep 看不见）
- `templates.ts` 的 `docs-fix` 条目：删掉「抬抬头 `version:`」，写明「新加的那一行历史行就是这一版」
- 两处契约注释：版本格 = 寄存器的最新行（数值序；无版本行时落抬头声明；两者都无时为 null）
- 本任务**不改判定语义**：只改散文与固定条目

#### Steps
- 注释族改称 digest — checkable: 见证两处（`ledger.ts#Ledger` · `reviewed.ts#ReviewedIdentity`）的散文读不到「version its review bound/read」一类说法
- `templates.ts` 条目两半齐 — checkable: 读不到抬抬头、读得到「那一行历史行就是这一版」
- 两处契约注释改真 — checkable: 都不再把该格称作 declared、都不再把抬头键说成来源

#### Acceptance
- spec ⑯的成对臂：一处仍称 version 的注释 ⇒ finding；同一句改成 digest ⇒ 不成立（条件按意思判，不以单行 grep 为证）
- spec ⑰的成对臂：`templates.ts` 那一条读不到抬抬头、且读得到新口径 ⇒ 绿；缺一半即 finding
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
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts`

#### Consumes
- 前九个任务的交付面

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
- spec ⑥：本相位触碰的判据面上零新 finding（测量面=引擎读者，不写树测数字）

#### DependsOn
5, 8, 9, 10

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-11-29 | 首稿：11 任务 / 8 波。注释与固定条目改真单列一任务（覆盖臂 ⑯⑰⑱，首稿曾漏）；探针路径对齐 spec ⑲ 的声明；派生读 → 骨架删键 → 拒绝交付形状（三支并行起步）；两条规则退役与血缘读迁移；准入认切片；消费者面与探针；填槽自带形状；断言分层；changesets 与全量验证 | [human] · Claude Opus 5 |