---
title: '裁定是材料，不是值 —— rulings 去结构化与 parent-version 指针退役'
doc-type: phase-spec
date: 2026-12-01
slug: '2026-12-01-engine-doc-tooling-p47'
program: 2026-10-10-engine-doc-tooling
author: '[human] 裁定 · Claude（kairos:cdd-spec-writer · 2026-12-01）'
---

## Design

本相位治**同一种形态**两次：一个被保存下来的东西，它的唯一消费者是它自己那道判官，而那道判官会假红。

`*.rulings.json` 是一份**机器值**：引擎为它维持一个 305 行的值类、三条严格读、一个 id 集合的交叉检查——而引擎对它的实质需求只有**一个路径**（印给编排者的 trailing 措辞 + 交给 fix 轮 child 的 `INPUT_RULINGS`）与**一个身份**（`run/ledger/artifacts.ts#TAILS` 给的名字）。`parent-version` 是一根**指针**：文档头记下「写于父版本 vX」，唯一判官 `CrossDocChainInvariant#specChain` 检查这个 token 还在父表的血缘里——而父表会缩，文档不会动。

两处的修法都是**删除**，不是增补：把该是材料的东西交回材料（散文 `.md`，child 读它），把该不存的事实删掉（一个既无人读、又会被父表缩水打假红的指针）。

### 1. 裁定的身份退化

#### 1.1 引擎对裁定文件的需求只剩一个路径加一个身份

路径由两处携带，都不改契约：`run/advance/next.ts#NextRoutes.#fixRoute` 把 `requesting.rulings` 带进 `Route`，`surface/render/route.ts` 用它在 `next:` 行后拼 `Words#fixReadback`（「if a finding needs a ruling, record it at {path}」）；`run/dispatch/values.ts#DispatchValues` 的 `INPUT_RULINGS` 取 `ArtifactReads#read` 的 `path`，缺席照 P38 记 `none`。身份由 `run/ledger/artifacts.ts#TAILS` 一行给出：后缀从 `.rulings.json` 改为 `.rulings.md`，`ArtifactKind` 的 `"rulings"` 成员保留。

#### 1.2 裁定属于非 JSON 产物一类

它与 `-report.md` / `.log` 同族：摘要基准取**原字节**，不走 `docBodyOf`（那是带 front-matter 的文档的读法），文件**不带 front-matter**。`Rulings.read` 与它服务的 `ArtifactReads` 的 `rulings` 分支随之退：读面只回答**存在与路径**，不再回答内容。

#### 1.3 kind 保留，只改后缀

`"rulings"` 继续是一种 `ArtifactKind`：它给名字（`ArtifactIdentity` 渲染出的、带 `.c` 前缀与轮次号的闭合段）、给 `art:` 面的归因、给孤儿面（一个没被任何记录认领的 `.rulings.md` 会被列出来）。孤儿面是**名字的读者**，不是内容的判官——它不花代价，而它是唯一会告诉你「这份裁定属于一轮已经不存在的轮次」的东西。

### 2. `Rulings` 值类退休

#### 2.1 三条严格读随文件形态一起退

`run/ledger/rulings.ts` 的 `Rulings` 值类连同 `RulingRecord` / `RegradeRecord` / `RULING_VERDICTS` / `GRADES` 整条退休。它维持的三条检查——行完整、`rejected` 欠 probe、regrade 的 `from` 必须是上一轮的档——都不是引擎的行为判据，而是一份机器可读文件的自证形状；文件成散文后它们无处安放。

#### 2.2 id 交叉检查退休：它是同一事实的第三个守卫

`ArtifactReads#findingIdsOf` 从载体正文取 `findings[].id`，`Rulings.read` 用它拒收点名了「载体里不存在的 finding」的裁定。这条守卫要守的「这份裁定属于这一轮」已由两道既存事实覆盖：**文件名**带有那一轮自己的 cycle 段（`ArtifactIdentity` 渲染、不读），**载体摘要**由记录冻结（`run/ledger/reviewed.ts#RECORDED_BASIS`，sha1 之上的 `docBodyOf`）。三处守同一件事时，多的那一处只增加了唯一的失败模式——它能把整条线锁死：`review` 说先 fix，`fix` 说你的裁定点不到 finding。

#### 2.3 引擎保留的东西

存在性与路径。`INPUT_RULINGS` 的声明与 `none` 表示法（P38 · `{absent, requiredOn}` 两维）一字不改：散文之后 `Rulings.read` 的 `invalid` 一态消失，只剩**有**与**没有**——**存在但读不出**不再是一个状态，引擎不打开它（内容不归引擎读）；「`next:` 已点名但文件不在」继续是 `none`，不升为派发前拒绝——一轮 review 可以零裁定，「我没有要裁定的」与「我忘了写」对下一轮 child 的影响相同：没有裁定可读。

### 3. `id` 连根走

#### 3.1 一个没有生产者的声明

`run/dispatch/handoff.ts` 的 `FINDING` 架构把 `id` 声明为可选字符串，而三处注释断言它由引擎写：`findings[]` 的引用文案「The engine owns `id` (it rewrites the row number), so the child owes nothing there」、`RoundFinding#id` 的「The engine-written row number」、以及文件头部的「the engine-written `id` is a row number」。树上没有任何地方写它——载体由 child 写，引擎只读，`Handoff.findingsOf` 见到 `id` 就透传、见不到就留空。因此这个格的存在与否是 child 的偶然选择，而它决定了一条裁定能否被接受。

#### 3.2 旧载体里的 `id` 静默丢弃

`FINDING` 不再声明 `id`，`RoundFinding` 不再有该成员。旧载体带着 `id` 不被拒、不被读、不再出现在 `priorFindings` 交给 fix 轮的读面里——未声明的格由 materialize 面丢弃，这是既有的处置，不为这次另立一条。

#### 3.3 编排者失去了什么，以及为什么不算失去

名字。它原来要写 `F3`，唯一来源是自己读载体数到第三行——数错一位，裁定就绑到错的 finding 上，而 `Rulings.read` 照收（名字确实在集合里）。散文之后它写「第三条：…」，child 按顺序读；`next:` 的 trailing 措辞继续告诉它**在哪记**。这不是失去一个能力，是停止要求一次推断。

### 4. `parent-version` 整体退役

#### 4.1 机制：父表会缩，文档不会动

`…-p36-design.md` 的 `parent-version: v3.83` 在写下时是真的——该提交（`1aa5b585`）的宪章 `version:` 正是 v3.83，同批还有它的历史行。2026-11-18 的 `64fcf07b`（一次 overall 评审）以「把仅指针的历史行折进它们服务的决策行」为由删掉了九条历史行，v3.83 在其中。文档没变，父表少了一行，`cross-doc-chain` 于是报「the parent-version token v3.83 does not belong to the program's lineage」。**任何存档事实指向一张会缩的表，都有这个失败模式。**

#### 4.2 同批退的四处

`docs/identity/registry.ts#PHASE_SPEC` 里的 `parent-version` 元素（`presence: "optional"` · `refKind: "version-lineage"` · `skeleton: "omit"`，注释自陈「不发射是因为声明域 `^v\d+\.\d+$` 不容占位形」）· `docs/identity/doc-parse.ts` 的 parent token 解析及其类型 · `CrossDocChainInvariant#specChain` 整条臂（它只判这一件事：`programLink` 解析得到 → 判 token 属不属于该 program 的血缘）· 语料里带该键的那一行。

#### 4.3 保留与不新增

`CrossDocChainInvariant` 保留 `#overallChain`（相位已登记于父表）与 `#planChain`（计划有身份文档）两臂；`RefKind` 的 `version-lineage` 成员随唯一使用处退出。`registry.ts` 中引用 `parent-version:` 的那句 hint 文案同步改写（它原来教读者「用 `program:` 和 `parent-version:` 命名本程序」，后者不再存在）。

**不新增**「未声明 front-matter 键即红」的规则：加它会让任何消费者升一次版本就把自己的历史文档判红，而收益只是文件更整洁——正是内容判据禁的那一类。

#### 4.4 诚实的代价

丢掉「这份文档写于哪个父版本」这一真事实。它与 `date` + 父表历史行的日期**部分**可派生：同日多版本时无法定。而它今天没有任何工具读，唯一的判官会因父表缩水而假红——按 D105 的边界（可派生 ⟺ 事实仍在记录里），一个既无人读、又不稳的存档值，正确的处置是不存。

### 5. 语料两篇

#### 5.1 `…-p19-design.md` 补一节验收

该文档正文只有 `## Design` / `## Constraints` / `## Change history` 三节，而宪章 `## Phase inventory` 的 P19 行**有真实验收**（child spawn 环境携带 5m cache TTL 变量：claude 侧与 pi 侧各一 · 引擎 live face 零 cursor host · 发行面零 `.cursor-plugin` 产物）。回填一节照搬那一格的判据，**不改判、不新增**。若某条在正文语境里读不通，写成它当时的事实，而不是替它编一条新判据。

#### 5.2 `…-p44-design.md` 的重复版本号

两条 `v0.11` 同日：一条记六轮 phase-spec 评审整改（F1 · F2），一条记 closeout（八任务四波 · 分支终审 APPROVED 0 findings）。递增语法要求后一条是 `v0.12`——**改 closeout 那一行的版本号**，不合并两行（合并会吃掉一次读数）。派生版本（`docFacts` 取历史表最新行的数值序）随之从 v0.11 移到 v0.12，按 5.3 声明。

#### 5.3 读数移动要逐篇声明

`parent-version` 的 25 篇清行不移动任何派生版本；`…-p44-design.md` 的改名移动一份。落盘时把「哪一篇的派生版本从什么移到什么」写进当轮的测量产物，不写进规格（数字由测量轮产出）。

### Acceptance criteria

- `ArtifactIdentity` 渲染出的裁定名以 `.rulings.md` 结尾，且 `ArtifactReads#read` 对 `kind: "rulings"` 只回答存在与路径 —— 不读内容、不校 id
- 一份散文 `.rulings.md` + 一个**不带 `id`** 的 review 载体 ⇒ `cdd fix` 派发成功（今天被 `CDD_BLOCKED: artifact · rulings sidecar` 拒）
- 成对邻臂：同一份散文裁定配一个旧 `.rulings.json` 文件名 ⇒ 引擎不认出它，落孤儿面且**不静默通过**
- `FINDING` 架构里不再有 `id` 格，`RoundFinding` 不再有该成员，全仓 grep 「engine-written」零命中
- `Rulings` 值类与其记录类型在树上零引用；`run/ledger/rulings.ts` 不再作为值的家存在
- 语料零 `parent-version:` 行（今天不是零）；`…-p36-design.md` 的四条 block 规则全绿（今天红在 `cross-doc-chain`）
- `CrossDocChainInvariant` 只剩两臂，`#specChain` 与 `RefKind` 的 `version-lineage` 不在树上；消费者文档里残留的 `parent-version:` **不拒、不读、不报**
- `…-p19-design.md` 有 `## Acceptance criteria` 一节，其判据与宪章 P19 行的验收格一致（成对：正文比宪章多一条或改判一条即失败）
- `…-p44-design.md` 的两条历史行版本号不再相同，且 closeout 行在后、版本更大
- `pnpm run validate` exit 0 · `emit:check` 报告 fresh · 一条 `cdd-engine` **minor** changeset（后缀与一条拒收面是消费者可见变化，D74）

## Constraints

- **散文不带骨架**：`.rulings.md` 没有固定标题层级、没有必填段落。骨架一旦有形状就会被当成契约，而它恰恰不该是契约。
- **章史不恢复**：宪章 2026-11-18 折走的九条历史行是本相位的**动机**，不是待修项。删掉的记录是既成事实，恢复是「把历史改成我以为的样子」；本相位只改「谁还会去读它」。
- **不新增门**：本相位不新增任何判据。「未声明 front-matter 键即红」明确不做，理由见 4.3。
- **旧文件不迁移**：消费者工作区里的 `.rulings.json` 与文档里的 `parent-version:` 一律「留着自己烂，但不再被读」，不写迁移脚本、不做兼容回退。
- **写权**：本规格的正文由本会话的编排者写成；结构面（生成的节骨架）保持生成形态。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-01 | 首版：grilling 七裁定落定（Q1 kind 保留只改后缀 · Q2 改为 `parent-version` 整体退役 · Q3 closeout 改 v0.12 · Q4 缺席仍 `none` · Q5 不恢复被折走的章史 · Q6 语料删行且不新增拒绝规则 · Q7 p19 从宪章验收格回填） | [human] 裁定 · Claude（kairos:cdd-spec-writer · 2026-12-01） |