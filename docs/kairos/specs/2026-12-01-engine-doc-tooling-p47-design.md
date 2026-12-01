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

`*.rulings.json` 是一份**机器值**：引擎为它维持一个专门的值类、一份逐格断言的严格读、一个 id 集合的交叉检查——而引擎对它的实质需求只有**一个路径**（印给编排者的 trailing 措辞 + 交给 fix 轮 child 的 `INPUT_RULINGS`）与**一个身份**（`run/ledger/artifacts.ts#TAILS` 与 `ArtifactIdentity#nameOf` 共守的那一份名字规则）。`parent-version` 是一根**指针**：文档头记下「写于父版本 vX」，唯一判官 `CrossDocChainInvariant#specChain` 检查这个 token 还在父表的血缘里——而父表会缩，文档不会动。

两处的修法都是**删除**，不是增补：把该是材料的东西交回材料（散文 `.md`，child 读它），把该不存的事实删掉（一个既无人读、又会被父表缩水打假红的指针）。

### 1. 裁定的身份退化

#### 1.1 引擎对裁定文件的需求只剩一个路径加一个身份

路径由两处携带，都不改契约：`run/advance/next.ts#NextRoutes` 的 `#fixRoute` 把 `requesting.rulings` 带进 `Route`，`surface/render/route.ts` 用它在 `next:` 行后拼 `surface/words/words.ts#WORDS` 的 `route.fixReadback`（「if a finding needs a ruling, record it at {path}」，槽位替换由 `Words#fixReadbackWord` 承担）；`run/dispatch/values.ts#DispatchValues` 的 `INPUT_RULINGS` 取 `ArtifactReads#read` 的 `path`，缺席照 P38 记 `none`。

**身份有两个家，两处必须同字**：`run/ledger/artifacts.ts#TAILS` 的尾串表（反解——一个磁盘名归哪个 kind）与 `ArtifactIdentity#nameOf` 的 `case "rulings"`（正解——一个 kind 渲染成哪个名）。后缀从 `.rulings.json` 改为 `.rulings.md`，两处同批改，`ArtifactKind` 的 `"rulings"` 成员保留。

这是一条要成立的条件，不是一个实现细节。只改尾串表而 `nameOf` 仍渲染旧名，`ArtifactReads#read` 就对一份命名正确的散文答 `misplaced`（名字认得出、身份对得上、渲染名不是那一个），`artifact` 站以「the round's `{kind}` sidecar sits off its rendered name」拒派发，唯一的出路是让操作者把文件改回旧名——正是本相位要删掉的那个名字。

#### 1.2 散文裁定不被引擎摘要

要成立的条件：**引擎不摘要求裁定文件的字节**。全 `src/` 只有两个摘要器——`run/ledger/reviewed.ts#ReviewedIdentity.hashOf`（对文档与 brief，基准是 `RECORDED_BASIS`，读法 `docBodyOf`）与 `run/ledger/carrier-line.ts#CarrierLine.digestOf`（对载体 payload 的 sha256）。`-report.md` · `.log` · 裁定三者都不被摘要，也不存在一个「非 JSON 产物」的摘要族可以挂进去。

因此这里没有摘要基准要选，也没有 `docBodyOf` 的读法问题：不做这件事，就不会有这件事的问题。文件不带 front-matter 的理由同样不在摘要，而在读面——`Rulings.read` 与它服务的 `ArtifactReads` 的 `rulings` 分支随之退：读面只回答**存在与路径**，不再回答内容，所以也没有一个抬头会被谁读到。

#### 1.3 kind 保留，只改后缀

`"rulings"` 继续是一种 `ArtifactKind`：它给名字（`ArtifactIdentity` 渲染出的、带 `.c` 前缀与轮次号的闭合段）、给 `art:` 面的归因、给孤儿面（一个没被任何记录认领的 `.rulings.md` 会被列出来）。孤儿面是**名字的读者**，不是内容的判官——它不花代价，而它是唯一会告诉你「这份裁定属于一轮已经不存在的轮次」的东西。

### 2. `Rulings` 值类退休

#### 2.1 逐格断言的严格读随文件形态一起退

`run/ledger/rulings.ts` 的 `Rulings` 值类连同 `RulingRecord` / `RegradeRecord` / `RULING_VERDICTS` / `GRADES` 整条退休。它机械把门的是这些，按 `Rulings.read`（`#rulingOf` 与 `#valueRefusal`）与两个值断言（`#assertRuling` / `#assertRegrade`）的实际检查逐条列出：

- **行的形状**：一条裁定是 JSON 对象 · 无未知键 · `finding` 与 `id` 两种拼写只承载一个 · `finding` / `ruling` 是非空字符串。
- **闭集与类型**：`verdict` 在 `RULING_VERDICTS` 内，`probe` / `at` / `by` 是有则字符串。
- **`rejected` 欠 probe**：`rejected` 而 `probe` 为空即拒。
- **regrade 两端在 `GRADES` 内**，且 `from` 与 `to` 不同。
- **regrade 的 reason 非空**。
- **点名的 finding 属于载体的 id 集合**——§2.2 退掉的那一条。

「regrade 的 `from` 必须是上一轮的档」今天**没有**机械面：`Rulings` 不认识「上一轮」，它只判两端都在词表内且不相等。把这条算进退役清单，等于把一句散文义务记成了一道门。

文件成散文后这些检查无处安放，而它们守的都不是引擎的行为判据，是一份机器可读文件的自证形状。宪章 ⑥ 对两处义务的裁定落在正文：**`rejected` 欠 probe** 降为散文材料里的一句写作要求（一份拒收裁定必须写清它拒的是什么以及依据），**无 checker**——内容不可机检，宁缺不伪装成门；**reason 非空**与**两端不同**同样只剩写作纪律，由读到它的编排者与下一轮 child 把关。做 probe 与不做 probe 的裁定在引擎眼里同形，这是本相位要付的价，记在 §2.2 那张账上。

#### 2.2 id 交叉检查退休：散文之后内容面没有判官

`ArtifactReads#findingIdsOf` 从载体正文取 `findings[].id`，`Rulings.read` 用它拒收点名了「载体里不存在的 finding」的裁定。它判的是**内容成员资格**：一个字符串是否属于另一份文件里的一组字符串。裁定成散文之后引擎不读它的内容，内容面因此没有判官——这不是「同一事实的第三个副本」，而是**引擎没有资格判的那一类问题**。§3 让 `id` 连根走之后 `findingIdsOf` 连输入都不再有：载体里没有 id 集合可收集。

载体字节的冻结是另一件事，它继续在：`run/ledger/carrier-line.ts#CarrierLine.digestOf` 的 payload sha256 与 `RoundRecord#carrierDigest` 比对，`ArtifactReads` 的侧车读在 schema 之前就离开（载体不匹配时它不判裁定）。那不是 `ReviewedIdentity` 的 `RECORDED_BASIS`——后者是 sha1 之上 `docBodyOf` 的审阅摘要，对象是文档与 brief，与本文件无关。

**诚实的损失**（宪章 ⑥ 的同一张账）：一份散文裁定把引用写错（点一条载体里不存在的 finding），零信号——没有任何面报它。文件名绑轮次判的是「这份文件属于哪一轮」，载体摘要判的是「这是不是那一轮的字节」，两者都不判内容的指向。今天的这道守卫能把整条线锁死（`review` 说先 fix，`fix` 说你的裁定点不到 finding），退它是对的；代价要记账，不要假装它已被覆盖。

#### 2.3 引擎保留的东西

存在性与路径。`INPUT_RULINGS` 的声明与 `none` 表示法（P38 · `{absent, requiredOn}` 两维）一字不改：散文之后 `Rulings.read` 的 `invalid` 一态消失，只剩**有**与**没有**——**存在但读不出**不再是一个状态，引擎不打开它（内容不归引擎读）；「`next:` 已点名但文件不在」继续是 `none`，不升为派发前拒绝——一轮 review 可以零裁定，「我没有要裁定的」与「我忘了写」对下一轮 child 的影响相同：没有裁定可读。

#### 2.4 组装点同批退，`progress.json` 的两格留着不读

`Rulings` 不是孤立的值类：`run/ledger/ledger.ts#Ledger` 的 `recordRuling` / `recordRegrade` / `rulingsOf` 三个成员以它为入参与返回值，`LedgerRow.rulings` / `LedgerRow.regrades` 两格把两类记录持久化在 `progress.json` 的行里。**三个成员与值类同批退**——留一个恒返空值的 `rulingsOf` 只是把死代码换个名字。

两格相反：**留在文件里，不再读**。这是宪章 ⑤ 的原词（不派生、不回填、不 fallback），也是「旧文件不迁移」在记录面的同一处置。`Ledger#withRow` 的写回按旧行铺开，所以两格在一次写回后仍在、值不变，成为无主的历史数据：没有任何面读它，也没有任何面删它。验收因此不说「零引用」，说**类型声明与值类不在树上**——具名的类型与那个类消失，文件里的旧格不被任何人碰。

### 3. `id` 连根走

#### 3.1 一个没有生产者的声明

`run/dispatch/handoff.ts` 的 `FINDING` 架构把 `id` 声明为可选字符串，而三处注释断言它由引擎写：`findings[]` 的引用文案「The engine owns `id` (it rewrites the row number), so the child owes nothing there」、`RoundFinding#id` 的「The engine-written row number」、以及文件头部的「the engine-written `id` is a row number」。树上没有任何地方写它——载体由 child 写，引擎只读，`Handoff.findingsOf` 见到 `id` 就透传、见不到就留空。因此这个格的存在与否是 child 的偶然选择，而它决定了一条裁定能否被接受。

#### 3.2 旧载体里的 `id` 静默丢弃

`FINDING` 不再声明 `id`，`RoundFinding` 不再有该成员。旧载体带着 `id` 不被拒、不被读、不再出现在 `priorFindings` 交给 fix 轮的读面里——未声明的格由 materialize 面丢弃，这是既有的处置，不为这次另立一条。

#### 3.3 编排者失去了什么，以及为什么不算失去

名字。它原来要写 `F3`，唯一来源是自己读载体数到第三行——数错一位，裁定就绑到错的 finding 上，而 `Rulings.read` 照收（名字确实在集合里）。散文之后它写「第三条：…」，child 按顺序读；`next:` 的 trailing 措辞继续告诉它**在哪记**。这不是失去一个能力，是停止要求一次推断。

#### 3.4 这个名字还有五个读者

`id` 不只是载体里的一格：dispositions 的**键契约**架在它上面。树上有五个站点，退 `id` 就得逐站给答案。

- `surface/render/templates.ts` 的两处 `**Dispositions:**` 段（review 与 fix 两轮的 prompt，同一句话）逐字要求「keyed by its `id` exactly as the requesting carrier prints it」。**替身约定**：键改成 finding 在请求方载体的 `findings` 数组里的**一基序号**（`1` 到 `n`），prompt 按此改写。
- `docs/judging/completion.ts#DispositionsCriterion.keyOf` 今天是「id 否则 summary」。改成读序号；summary 作**回退**保留——一份按 summary 键的表仍然完成本轮，`FIX_LEGACY_INPUT` 记下这次退回。
- `run/advance/lifecycle.ts#Lifecycle` 的 `#pairedBySummary` 今天的事实是「载体一个 id 都没有」；ids 退休后它恒真，每轮都记一条 no-op 观察。改成「没有任何序号键命中，配对退回了 summary」——同一句话，读的是 dispositions 的键而不是载体。
- `run/dispatch/handoff.ts#Handoff` 的 `#downgradeReference` 用 id 收窄多行匹配。改成按 `section` + `line` 收窄（两格都在 `RoundFinding` 上，是载体携带的事实）；两格都缺的行退回宽匹配，与今天的 `narrowed` 空集分支同义。
- 旧载体里以 `F1` 为键的 dispositions **不再被认**：不双轨、不做兼容回退，与本相位「旧文件不迁移」同一处置。它读作 `missing` / `unknown` 而被拒——可见的拒收面，列进迁移面，不静默通过。

### 4. `parent-version` 整体退役

#### 4.1 机制：父表会缩，文档不会动

`…-p36-design.md` 的 `parent-version: v3.83` 在写下时是真的——该提交（`1aa5b585`）的宪章 `version:` 正是 v3.83，同批还有它的历史行。2026-11-18 的 `64fcf07b`（一次 overall 评审）以「把仅指针的历史行折进它们服务的决策行」为由删掉了九条历史行，v3.83 在其中。文档没变，父表少了一行，`cross-doc-chain` 于是报「the parent-version token v3.83 does not belong to the program's lineage」。**任何存档事实指向一张会缩的表，都有这个失败模式。**

#### 4.2 同批退的四处

`docs/identity/registry.ts#PHASE_SPEC` 里的 `parent-version` 元素（`presence: "optional"` · `refKind: "version-lineage"` · `skeleton: "omit"`，注释自陈「不发射是因为声明域 `^v\d+\.\d+$` 不容占位形」）· `docs/identity/doc-parse.ts` 的 parent token 解析及其类型 · `CrossDocChainInvariant#specChain` 整条臂（它只判这一件事：`programLink` 解析得到 → 判 token 属不属于该 program 的血缘）· 语料里带该键的那一行。

#### 4.3 保留与不新增

`CrossDocChainInvariant` 保留 `#overallChain`（相位已登记于父表）与 `#planChain`（计划有身份文档）两臂；`#specChain` 与它专用的 `#parentLineage` 同批退。

`RefKind` 的 `version-lineage` 成员**保留**：`registry.ts` 里还有十余处登记表元素声明它（`version` 抬头 · Change history 行 · Version token · Backfill clause 等），退 `parent-version` 只拿走其中一个使用者。成员是声明面的事实，删它要在其余每一行上把 `refKind` 改写成 `none` 才通得过类型检查，换来的是零行为变化——投影里少一格、无人判它。

`registry.ts` 里没有引 `parent-version:` 的散文提示，只有两处注释：键清单与「不发射」的理由，后者随元素一起退。树里唯一教作者写这个键的散文在 `docs/judging/invariants.ts#PhaseDesignSpecIsPhaseSpecInvariant` 的建议句（「…with program: and parent-version: naming this program」），随本节同批把该键从句中删掉——否则它教的是一个不再声明的键。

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

- `ArtifactIdentity#nameOf` 的 `rulings` 分支与 `run/ledger/artifacts.ts#TAILS` 的尾串同字，渲染出的裁定名以 `.rulings.md` 结尾（成对：只改其中一处即红）；`ArtifactReads#read` 对 `kind: "rulings"` 只回答存在与路径 —— 不读内容、不校 id
- 成对两名：同一份散文裁定写进旧名 `…c<N>.rulings.json` ⇒ 今天被 `artifact` 站拒（`CDD_BLOCKED: artifact · rulings sidecar`）；写进 `…c<N>.rulings.md` ⇒ 落地后 `cdd fix` 派发成功。放进新名的「今天红」不存在，别按它写基线 pin
- 成对邻臂：同一份散文裁定配一个旧 `.rulings.json` 文件名 ⇒ 引擎不认出它，落孤儿面且**不静默通过**
- dispositions 的键契约：一份按 `findings` 序号（`1` 到 `n`）键的表 ⇒ 判据 `done` 且不记 `FIX_LEGACY_INPUT`；一份按 summary 键的表 ⇒ 仍 `done`，`FIX_LEGACY_INPUT` 记的是「退回 summary 配对」而不是「载体没有 id」；一份按 `F1` 键的表 ⇒ 读作 `missing` / `unknown` 而被拒
- `FINDING` 架构里不再有 `id` 格，`RoundFinding` 不再有该成员，`run/dispatch/handoff.ts` 的三处 finding-id 注释随之退（grep 「engine-written」在该文件零命中——`run/dispatch/values.ts` 的 brief 路径与 `env/workspace/workspace.ts` 的引擎自写产物两处是真话，不动）
- `Rulings` 值类、`RulingRecord` / `RegradeRecord` / `RULING_VERDICTS` / `GRADES` 与 `Ledger#recordRuling` / `#recordRegrade` / `#rulingsOf` 同批退：类型声明与值类不在树上。`LedgerRow.rulings` / `regrades` 两格**留且不读** —— 一条带两格的旧行经一次写回后两格仍在、值不变、不派生
- 语料零 `parent-version:` 行（今天不是零）；`…-p36-design.md` 的四条 block 规则全绿（今天红在 `cross-doc-chain`）
- `CrossDocChainInvariant` 只剩两臂（`#overallChain` / `#planChain`），`#specChain` 与 `#parentLineage` 不在树上；`PHASE_SPEC` 里没有 `parent-version` 元素，而 `RefKind` 的 `version-lineage` 成员**仍在**（其余登记表元素还在用它）；消费者文档里残留的 `parent-version:` **不拒、不读、不报**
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
| v0.2 | 2026-12-01 | phase-spec 评审首轮整改（九条 findings 全采纳 · 一条 blocker 八条 warn）：§3.4 补 dispositions 的五个站点与序号键替身（`F1` 键不再被认）· §1.1 点名名字规则的两个家（`TAILS` 与 `nameOf` 必须同字）· §2.2 换成真理由（散文之后引擎不读内容，内容面无判官）并把「指向写错零信号」记进诚实的损失 · §4.3 改为只退 `parent-version` 元素、`RefKind` 的 `version-lineage` 保留、去掉不存在的 hint 并点名树上真实的建议句 · §2 点名 `Ledger` 三成员同批退、两格留着不读 · §2.1 按实际机械检查重列并把 probe 义务落成写作纪律 · §1.2 改成「引擎不摘要求裁定字节」的条件 · 验收第 2 条改成成对两名、第 4 条 grep 收到 `handoff.ts`、第 7 条下调为「`PHASE_SPEC` 无该元素」 | [human] 裁定 · Claude（kairos:cdd-spec-writer · 2026-12-01） |
