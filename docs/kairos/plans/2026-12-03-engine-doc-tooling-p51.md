---
title: '章程索引化：决策与相位记录外置 · 依赖图退役（P51 实施计划）'
doc-type: plan
date: 2026-12-03
slug: 2026-12-03-engine-doc-tooling-p51-design
base: develop
---

## Constraints

- **先声明、后搬语料。** 声明面（Task 1）与判据面（Task 2）先落，语料回填（Task 4 · Task 5）后落 —— 没有行形状的格子上装不了任何判据，而回填本身要先修形状再搬内容（`D93` 一类跨行行并回一行、格内裸 `|` 转义）。
- **一条纪律顶三套机制**：索引行断言（身份 · 一句结论 · 状态 · 关系），记录文件承载理由与证据。不新增结构性章节。
- **判据只判结构**（行形状 · 路径解析 · 闭值集 · 身份存在）。哪句话进索引、哪句进记录是内容，不立门。
- **记录文件不是文档**：无 frontmatter · 无 slug · 无 doc-type；两类记录都住 `docs/kairos/records/`（与三个文档根并列），文件名由作者定。孤儿不判。
- **落地顺序**：`chainLinks` 的来源扩展先落，然后**先在一份小样上验链**（一条相位记录 + 一条决策记录），确认零 finding 之后再批量搬 —— 该面在语料上零命中，从未对真实文档跑过。
- **changeset 随交付**：`@oscaner-skills/cdd-engine` 与 `@oscaner-skills/kairos` 各一份 `minor`（D74：消费面可见的字节变化仍是 minor），正文含消费者宪章的迁移说明。
- `docs/kairos/**` 中文；`packages/kairos/skills/**` 与生成的骨架英文主源。不出现相位号与程序史。

### Task 1: 声明面 —— 五个元素退役 · 决策索引与两个记录格入册 · 新 refKind

#### Objective
把规格 §4.1 的声明面一次落齐：退役 `## Dependency graph` 与它的三个 graph 元素、退役 `overall` 的 `## Rejected approaches`；把 `### 设计决策留存` 变换为 `## Decision index`（列 · 行 · 身份 token · 状态格 · 记录格），给 `Phase inventory` 添 `记录` 格，改它的表头字面量；`RefKind` 加 `decision-id`；`DOC_FACES.overall` 删两条、补一条。

#### Files
packages/cdd-engine/src/docs/identity/

#### Consumes
规格 §1.1–§1.3 · §2.1 · §4.1 的元素清单与槽位要求

#### Produces
`OVERALL` 里五个元素消失、六个元素出现（索引列 · 索引行 · 身份 token · 状态格 · 两个记录格），`## Decision index` 的槽位紧随 `## Program charter`；`RefKind` 多一个成员；`DOC_FACES.overall` 的 face 行与元素面一一对上

#### Steps
- 退役五个元素，`## Decision index` 的元素槽位放在 `OVERALL` 数组里**紧随 `## Program charter`** 那一位（不追加到末尾、不照旧 facet 的槽位）—— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/identity` 绿；`node packages/cdd-engine/src/bin.ts schema get overall <repo-inner-target> --output skeleton` 生成的文档里没有 `## Dependency graph` 与 `## Rejected approaches`，且 `## Decision index` 出现在 `## Program charter` 之后
- 两个 `记录` 格**两半都声明**（`refKind: "markdown-link"` + 链接形状的 `valuePattern`），`状态` 格声明三种完整形态的析取；`Phase inventory columns` 的字面量改成 `| # | Phase | 结论 | Design spec | Implementation plan | 记录 | Dependency |` —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/identity` 绿；对既有宪章跑 `node packages/cdd-engine/src/bin.ts review --type overall --spec docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md --dry-run` 只在**预期的那几面**报红（旧表头与旧依赖格形），不出现「元素未被任何判据读到」
- `RefKind` 加 `decision-id`，`DOC_FACES.overall` 删 `## Dependency graph` 与 `## Rejected approaches` 两条、给 `## Decision index` 补一条 `face: "registration"` —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/identity` 绿；`node packages/cdd-engine/src/bin.ts schema get overall <repo-inner-target> --output skeleton` 之后 `docs/identity` 的 face 图 `gaps()` 为空

#### Acceptance
五个声明元素不再声明 · 六个新元素各在其位（索引节在 `## Program charter` 之后）· 两个 `记录` 格既有 `refKind` 又有 `valuePattern` · 状态格的形态集是析取 · `Phase inventory` 表头字节与规格 §2.1 同字 · `RefKind` 有 `decision-id` · `DOC_FACES.overall` 与新元素面一一对上且 `gaps()` 为空 · `docs/identity` 全绿

#### DependsOn
none

### Task 2: 判据面 —— 六条判据 · `chainLinks` 扩两处来源 · 同族豁免

#### Objective
落规格 §4.2 的六条判据，全部读**原始格文本**（形状从元素声明取，不走元素的选择器）；解析面把相位与决策的 `记录` 格接进既有 `chainLinks`，并让同族判据对记录链接豁免。

#### Files
packages/cdd-engine/src/docs/judging/

#### Consumes
Task 1 的元素声明（形状声明在元素上）· 规格 §4.2 的六条判据与各自的成对臂

#### Produces
六条判据各一条夹具红在反面；`chainLinks` 的来源由两格变四格；`SiblingScanInvariant` 不为记录链接报红

#### Steps
- 判据 1（行形状 + 表头）：照 `ChangeHistoryRowShapeInvariant` 的形状参数化到表名与列声明，读**原始行**，对 `## Decision index` 挂上 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/judging` 绿；夹具里删掉一格红一条、表头换一个列名红一条
- 判据 2（记录地址两半）· 判据 3（状态）· 判据 4 的第一半（依赖格语法）：三条都读原始格文本、形状从声明取 —— checkable: 夹具里非法状态值红、`superseded-by D<n>` 指向不存在编号红、依赖格落在子句文法外红、合法记录链接零 finding
- `chainLinks` 的来源加相位 `记录` 格与决策索引 `记录` 格（一处扩展，`LinkShapeInvariant` 与 `FileExistenceInvariant` 共用），同族判据对记录链接豁免 —— checkable: 夹具里记录链接指向不存在的文件红一条；指向根的子目录不红；一条合法记录链接在 `sibling-scan` 上零 finding
- 判据 5（身份列唯一）· 判据 6（一条裁定一个地址）照 `PhaseIdUniqueInvariant` / `TaskIdUniqueInvariant` 的形状挂上，`decision-id` 的可解析由既有 cross-link 面兑现 —— checkable: 夹具里两行同号红、两个决策指向同一文件红；`superseded-by` 的编号存在性判据不因编号重复而通过

#### Acceptance
六条判据各有反面臂且都读原始格文本 · `chainLinks` 认四个来源 · 合法记录链接零 finding（同族豁免生效）· 记录链接不得指向三个文档根的直系条目，指向子目录不判 · 判据 5 与判据 6 在夹具上各红一次 · `docs/judging` 全绿

#### DependsOn
Task 1

### Task 3: 骨架与消费面字节 —— 行模板 · 判据体三句 · 两个技能 · 双语 README · 骨架臂

#### Objective
把「同一套列语义」的第三份（骨架行模板）与它的消费面字节同批改准，并给骨架补一条臂：生成的 `overall` 骨架逐槽填满后，整份契约判它零 finding。

#### Files
packages/cdd-engine/src/docs/skeleton/ · packages/cdd-engine/src/docs/judging/criteria.ts · packages/kairos/skills/cdd-design/SKILL.md · packages/kairos/skills/cdd-spec-writer/SKILL.md · packages/cdd-engine/README.md · packages/cdd-engine/README.zh-CN.md

#### Consumes
Task 1 的列声明与表头字节 · 规格 §2.1 的「三份同批改」· §3.3(e)(f) 的消费面清单

#### Produces
骨架行模板发新列名与新依赖文法；`docCharterAxes` 的第 (1)(2)(3) 条按新形状改写、第 (5) 条原样保留；两个技能文件的同步清单各删一项、四处计数词改成点名清单；README 双语整句改准；一条骨架臂

#### Steps
- 改 `SkeletonAssembler.#phaseTable` 的行模板：`结论` 与 `记录` 两列、依赖格发子句文法；`## Decision index` 进骨架 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/skeleton` 绿；生成的骨架逐字节含新表头，且不含 `:::fill acceptance-criteria`
- 补骨架臂：把生成的 `overall` 骨架逐槽填满，让整份契约判它零 finding —— checkable: 该臂在 `pnpm -C packages/cdd-engine exec vitest run src/docs/skeleton` 里红一次（把门收紧到某一列的字节后）再绿回来
- 改 `docCharterAxes` 第 (1)(2)(3) 条，第 (5) 条不动；两个技能文件各删清单里的一项、四处 `four-table` 改成点名清单；README 双语那一整句按结论 / 记录地址 / 依赖格三处改准 —— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 绿；`grep -rc "four-table" packages/kairos/skills/` 零命中；`grep -n "Dependency graph" packages/cdd-engine/README.md packages/cdd-engine/README.zh-CN.md` 零命中

#### Acceptance
骨架行模板与列声明、宪章表三份同字 · 骨架臂存在且能红能绿 · 判据体第 (1)(2)(3) 条已改、第 (5) 条逐字不变 · 两个技能文件零 `four-table`、同步清单不再枚举依赖图 · README 双语整句改准且两份同形

#### DependsOn
Task 1

### Task 4: 语料回填 —— 决策（索引 + 记录）

#### Objective
先把决策表的行形状修成声明的形状，再把 `定案` 的长正文与 `落点` 搬进决策记录，索引只留一句断言、状态与记录地址。落一份小样验链，再批量搬。

#### Files
docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md · docs/kairos/records/

#### Consumes
Task 2 的六条判据（此时门已在位）· Task 3 的骨架臂 · 规格 §1.1 的逐格映射与例外面

#### Produces
宪章的 `### 设计决策留存` 变成 `## Decision index`，每条决策一份记录文件；小样先验链

#### Steps
- 先修形状：`D93` 一类被空行切断的行并回一行，格内裸 `|` 转义，13 行补齐到声明的列数 —— checkable: 判据 1 在宪章上零 finding
- 落一条小样：把一条决策的正文搬进 `docs/kairos/records/` 的一份文件，索引行挂 `记录` 链接 —— checkable: `node packages/cdd-engine/src/bin.ts review --type overall --spec docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md --dry-run` 在 `file-existence` 与 `sibling-scan` 上零 finding
- 批量搬：`定案` 只留粗体那一句（`D1` · `D4` · `D69` 三行由作者撰写一次索引断言）、其余正文进 `## 为什么`，`落点` 进 `## 落点`，状态默认 `accepted`、讲子项或理由作废的行仍是 `accepted` —— checkable: 判据 1 · 2 · 3 在宪章上零 finding；`docs/kairos/records/` 下每条索引行各有一份文件，无重复路径

#### Acceptance
索引表头与列声明同字 · 每条决策都有记录文件且路径唯一 · `定案` 每行一句断言 · 三行例外由作者撰写且记录里留原文 · 状态值全在建制内、`superseded-by` 目标均存在 · 判据 1 · 2 · 3 · 5 · 6 在宪章上零 finding

#### DependsOn
Task 1

### Task 5: 语料回填 —— 相位（依赖格 + 结论 + 记录 + 章节改写 + 注册行）

#### Objective
把相位行的 `Scope` / `Acceptance criteria` 换成 `结论` / `记录`，两列散文搬进相位记录；依赖格改子句文法（含 `P48` 的自相矛盾、`P39` 的两种产生式都不占、三组重排的理由）；删 `## Dependency graph` 整节并改准 `## Document scope` 与 `## Maintenance`；回填本相位自己的注册行。

#### Files
docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md · docs/kairos/records/

#### Consumes
Task 4 之后的行（同一份文档，串行）· 规格 §2.1 · §3.1–§3.4 · §6

#### Produces
相位表七列新语义；依赖图整节与执行序段消失；50 份相位记录；注册行里六处旧读数改准

#### Steps
- 依赖格逐行合并两处的字节：`P48` 按图写成 `depends-on P47（hard：…）`、`P39` 补 `‖`、`P4`–`P12` 与 `P41`–`P43` 的理由从被删的图行搬进格、三组重排（`P40` · `P41`–`P43` · `P44`）的理由补足 —— checkable: 判据 4 在宪章上零 finding；`grep -c "无硬依赖（" docs/kairos/overalls/*.md` 为 1（只剩回填后的合法形不算的话为 0）
- `Scope` → `结论`（一句）、`Acceptance criteria` → `记录`（地址格），两列散文搬进相位记录（`## 意图` / `## 结果与证据`），注册时写意图、收口时写证据 —— checkable: 判据 1 · 2 在宪章上零 finding；50 行相位各有一份记录文件
- 删 `## Dependency graph` 整节（含执行序段与 legend）、跨程序注记归决策记录；改准 `## Document scope`（三处节名 + 重排授权的新指称）与 `## Maintenance`（依赖图一项去掉、决策索引一项进）—— checkable: `grep -c "Dependency graph" docs/kairos/overalls/*.md` 的命中只落在 `## Change history` 与 `## Issue inventory` 的历史提及里
- 回填本相位自己的注册行六处旧读数（§6 的清单），并把生成的收口证据写进变更历史 —— checkable: 注册行里零 `44 → 39`、零 `同形`、零裸 `superseded`、零 `三个 writer`、零「理由进相位记录」

#### Acceptance
相位表七列新语义且逐字节表头匹配 · 依赖格全部落在子句文法内、理由逐字保留 · `## Dependency graph` 与执行序段消失 · `## Document scope` 与 `## Maintenance` 改准 · 50 份相位记录各被一行引用 · 注册行六处改准 · 六条判据在宪章上零 finding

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
- 写 `.changeset/p51-index-engine.md`（元素退役与新增 · 六条判据 · 骨架行模板 · 判据体三句 · 新 refKind）与 `.changeset/p51-index-skills.md`（两个技能文件的清单与计数词），正文各枚举清单、不写数，含一句消费者迁移说明 —— checkable: `pnpm exec changeset status` 列出两包与 minor 级别
- 跑全量门 —— checkable: `pnpm run validate` exit 0；`pnpm run emit:check` 报 fresh

#### Acceptance
两份 changeset 各点名一包、级别 minor、正文无计数且含迁移说明 · `pnpm run validate` exit 0 · `emit:check` fresh

#### DependsOn
Task 5

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-03 | 初稿（本会话撰写 · D110）：六个任务、五层依赖（声明面 → 判据面与骨架面并行 → 决策回填 → 相位回填 → changeset）。分层依据：判据面与骨架面都需要声明面先落，而两份语料回填改同一份文档必须串行；`chainLinks` 的来源扩展与骨架臂各自进它所在的任务。 | Oscaner M. · Claude（kairos:cdd-design · 2026-12-03） |
