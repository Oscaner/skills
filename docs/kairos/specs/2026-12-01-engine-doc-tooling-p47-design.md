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

同一批里还有三处注释把旧后缀当例子写出来：`run/ledger/artifacts.ts#TAILS` 的文件头（与尾串表同址，随表改）、`run/ledger/ledger.ts#observedArtifacts` 的孤儿面句、`docs/judging/shape-rules.ts#pathOf` 的后缀例子。后两处所说的性质改名后仍成立——孤儿面照旧认名字、后缀照旧不是路径——但例子里的名字是旧的，同批换掉。

#### 1.2 散文裁定不被引擎摘要

要成立的条件：**引擎不摘要求裁定文件的字节**。全 `src/` 只有两个摘要器——`run/ledger/reviewed.ts#ReviewedIdentity.hashOf`（对文档与 brief，基准是 `RECORDED_BASIS`，读法 `docBodyOf`）与 `run/ledger/carrier-line.ts#CarrierLine.digestOf`（对载体 payload 的 sha256）。`-report.md` · `.log` · 裁定三者都不被摘要，也不存在一个「非 JSON 产物」的摘要族可以挂进去。

因此这里没有摘要基准要选，也没有 `docBodyOf` 的读法问题：不做这件事，就不会有这件事的问题。文件不带 front-matter 的理由同样不在摘要，而在读面——`Rulings.read` 与它服务的 `ArtifactReads` 的 `rulings` 分支随之退：读面不再回答内容，所以也没有一个抬头会被谁读到。读面留下的是另一种字节事实（载体摘要的比对），它不属于内容，见 §2.3。

#### 1.3 kind 保留，只改后缀

`"rulings"` 继续是一种 `ArtifactKind`：它给名字（`ArtifactIdentity` 渲染出的、带 `.c` 前缀与轮次号的闭合段）、给 `art:` 面的归因、给**孤儿面上的一道分界**。这道分界比第一版写的窄，且方向相反，两侧都要写清：

- **被记账的 review 轮**：`Ledger#observedArtifacts` 对该轮的载体推一条 `kind: "rulings"` 观测（载体解析得到时），板面 `art:` 块的归因正是从这条观测印出来的——载体腿判 `invalid`（答的不是任何载体 / 字节不匹配）时它印理由行，§2.3 的「板面 `art:` 块的 invalid 理由行不会变成死面」靠的就是它。
- **没有任何轮次认领的渲染名**：既不进观测集，也不落孤儿面。`Ledger#orphanHandoffs` 只放行 `draft` / `final` 两类，其余可归因的名字（`report` · `log` · 渲染出的 `.rulings.md`）是板面自己的附件；只有**归不到任何 kind 的名字**才落第一层并被列出，而退役的 `.rulings.json` 拼写正是这一类。

两侧合起来才是原话：「a rendered sidecar no record claims is neither an observed round nor an orphan」——限定词管的是**无人认领**的那一份，被记账的那一份是观测。只写一侧就又是两个说法，而这个句子在 §2.3 还有读者。

所以保留 kind 买的不是「陈旧侧车会出现在孤儿面上」，而是它的反面：**新旧两个拼写落在这条分界的两侧**——旧的会被看见，新的不会被当成异常。孤儿面仍是**名字的读者**，不是内容的判官。

### 2. `Rulings` 值类退休

#### 2.1 逐格断言的严格读随文件形态一起退

`run/ledger/rulings.ts` 的 `Rulings` 值类连同 `RulingRecord` / `RegradeRecord` / `RULING_VERDICTS` / `GRADES` 整条退休。它机械把门的分两层：`Rulings.read` 先判整文件，再把每一行交给 `#rulingOf` / `#valueRefusal` 与两个值断言（`#assertRuling` / `#assertRegrade`）逐格判。两层都要列——漏一层就是把几道门记成无声消失：

- **整文件的形状**：可解析为 JSON · 顶层是对象 · 无未知顶层键（`Rulings.read` 的 `TOP_KEYS` 只认 `carrier` / `rulings`）· `carrier` 键在场时须等于本载体名（`#carrierRefusal`）· 必须有 `rulings` 数组。
- **行的形状**：一条裁定是 JSON 对象 · 无未知键 · `finding` 与 `id` 两种拼写只承载一个。
- **闭集与类型**：`verdict` 在 `RULING_VERDICTS` 内，`probe` / `at` / `by` 是有则字符串。
- **`finding` / `ruling` 非空**由值断言 `#assertRuling` 判，不在上一层的 schema 读里。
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

同一张账还记着 §2.1 的整文件一层：散文之后没有任何面检查裁定文件的形状（可解析、顶层是对象、无未知顶层键、`carrier` 归属、`rulings` 数组在场），一份写坏的文件由读到它的编排者与下一轮 child 自己发现，引擎不报。

#### 2.3 引擎保留的东西

存在性与路径，外加载体字节的比对。`invalid` 有两个来源，本相位只退其中一个，两腿要分家写清：

**内容腿随散文退。** `Rulings.read` 的 schema 拒收（形状、闭集、欠 probe、regrade 两端、id 交叉检查）整条不在树上；`ArtifactReads` 不再读裁定文件的正文，于是「文件在、内容读不出」不再是引擎的一个状态——内容不归引擎读，引擎不打开它。

**载体腿继续。** `ArtifactReads` 的 `#judgeSidecar` 仍先取载体、仍用 `CarrierLine.read` 比对 `RoundRecord#carrierDigest`，两个拒收理由照旧：裁定答的不是任何载体（`carrier` 引用缺席），与载体字节不匹配。`ArtifactRead` 的四态（`ok` / `absent` / `misplaced` / `invalid`）因此一个不少，`invalid` 只剩这一条腿——板面 `art:` 块的 invalid 理由行不会变成死面。`ok` 臂不再携带 `RulingRecord` 数组（该类型随值类退），`read` 的 `carrier` 参数对 `rulings` 这一 kind 仍然必填，因为要比的那份字节只有调用方知道。

`INPUT_RULINGS` 的声明与 `none` 表示法（P38 · `{absent, requiredOn}` 两维）一字不改；「`next:` 已点名但文件不在」继续是 `none`，不升为派发前拒绝——一轮 review 可以零裁定，「我没有要裁定的」与「我忘了写」对下一轮 child 的影响相同：没有裁定可读。

#### 2.4 组装点同批退，`progress.json` 的两格留着不读

`Rulings` 不是孤立的值类：`run/ledger/ledger.ts#Ledger` 的 `recordRuling` / `recordRegrade` / `rulingsOf` 三个成员以它为入参与返回值，`LedgerRow.rulings` / `LedgerRow.regrades` 两格把两类记录持久化在 `progress.json` 的行里。**三个成员与值类同批退**——留一个恒返空值的 `rulingsOf` 只是把死代码换个名字。

两格相反：**留在文件里，不再读**。这是宪章 ⑤ 的原词（不派生、不回填、不 fallback），也是「旧文件不迁移」在记录面的同一处置。`Ledger#withRow` 的写回按旧行铺开，所以两格在一次写回后仍在、值不变，成为无主的历史数据：没有任何面读它，也没有任何面删它。验收因此不说「零引用」，说**类型声明与值类不在树上**——具名的类型与那个类消失，文件里的旧格不被任何人碰。

### 3. `id` 连根走

#### 3.1 一个没有生产者的声明

`run/dispatch/handoff.ts` 的 `FINDING` 架构把 `id` 声明为可选字符串，而三处注释断言它由引擎写：`findings[]` 的引用文案「The engine owns `id` (it rewrites the row number), so the child owes nothing there」、`RoundFinding#id` 的「The engine-written row number」、以及文件头部的「the engine-written `id` is a row number」。树上没有任何地方写它——载体由 child 写，引擎只读，`Handoff.findingsOf` 见到 `id` 就透传、见不到就留空。因此这个格的存在与否是 child 的偶然选择，而它决定了一条裁定能否被接受。

#### 3.2 旧载体里的 `id` 静默丢弃

`FINDING` 不再声明 `id`，`RoundFinding` 不再有该成员，`docs/judging/completion.ts#RequestedFinding` 的 `id` 同批退：§3.4 把键契约换成配对谓词之后它既无生产者也无读者，留着就是一格没人写、三句散文宣称引擎在写它。随它退的散文都在同一个文件里——`RequestedFinding` 的抬头句（「the engine-written id (absent on a carrier older than the id column)」）、`RequestedFinding#id` 的成员注释、`DispositionsCriterion.keyOf` 的配对句（「the engine-written id, else the summary」）；`run/ledger/artifact-reads.ts#findingIdsOf` 的头注释随该方法在 §2.2 退役，不另处置。

旧载体带着 `id` 不被拒、不被读、不再出现在 `priorFindings` 交给 fix 轮的读面里——未声明的格由 materialize 面丢弃，这是既有的处置，不为这次另立一条。

#### 3.3 编排者失去了什么，以及为什么不算失去

名字。它原来要写 `F3`，唯一来源是自己读载体数到第三行——数错一位，裁定就绑到错的 finding 上，而 `Rulings.read` 照收（名字确实在集合里）。散文之后它写「第三条：…」，child 按顺序读；`next:` 的 trailing 措辞继续告诉它**在哪记**。这不是失去一个能力，是停止要求一次推断。

#### 3.4 这个名字的其余读者

`id` 不只是载体里的一格：dispositions 的**键契约**架在它上面。退 `id` 就得逐站给答案。

**配对规则只有一条。** 给定一条 finding 与 dispositions 表的键集，该 finding 的配对键是它的**一基序号**（`1` 到 `n`，序号即它在请求方载体 `findings` 数组里的位置），**或**它自己的 summary 原文：两者都中就取序号，只中一个就取中的那个，都不中即该 finding 没有配上。规则是一个谓词、输入是「(finding, 键集)」，所以它看得见整张表——`keyOf` 只见一条 finding，因此它不再单独决定配对；`DispositionsCriterion.judge` 的覆盖比对与 `DispositionsCriterion.summaryOf` 的计数共用同一条谓词。

- `surface/render/templates.ts` 的两处 `**Dispositions:**` 段（`fix` 与 `docs-fix` 两轮的 prompt，同一句话）逐字要求「keyed by its `id` exactly as the requesting carrier prints it」。按配对规则改写：键是该 finding 在请求方载体 `findings` 数组里的**一基序号**，或它的 summary 原文。
- 同一文件的两处 `**Rulings:**` 段（同样在 `fix` 与 `docs-fix` 模板里）逐字写「each ruling answers one finding id」。散文裁定之后没有 id 可指，这句改成按**与 `**Dispositions:**` 同一条配对键**指称一条 finding：该 finding 的**一基序号**或它的 **summary 原文**（与上面那条配对谓词同一个 `(finding, 键集)` 规则），`section` 只用于消歧、**不作键**。编排者写「第三条：…」正是序号那一支，child 按同一条规则把它对回请求；两段提示词因此用一份词汇，而不是在序号、`section` + `summary`、`section` / `line` 之间各说一套。
- `docs/judging/completion.ts#DispositionsCriterion.keyOf` 今天是「id 否则 summary」的单点判定，改成上面那条谓词的一个读法。`FIX_LEGACY_INPUT` 的触发随之改成**本轮至少一条 finding 靠 summary 配上**；它今天那句「the requesting review carrier carries no finding id」是关于一个已退休的格的话，与触发条件同批改掉。
- `run/advance/lifecycle.ts#Lifecycle` 的 `#pairedBySummary` 今天的事实是「载体一个 id 都没有」；ids 退休后它恒真，每轮都记一条 no-op 观察。改成「至少一条 finding 是靠 summary 配上的」——同一句话，读的是 dispositions 的键与载体的事实，而不是一个不再存在的格。它经 `#capsuleOf` 落进胶囊的 `dispositionCounts`，由 `surface/words/words.ts` 的 `FIX_DISPOSITIONS_SUMMARY` 渲染成 `fixed {fixed} · rejected {rejected}`：判据、摘要、观察三线同源，一份按 summary 键的表给出的计数因此不会与它自己的覆盖判定脱节。
- `run/dispatch/handoff.ts#Handoff` 的 `#downgradeReference` 用 id 收窄多行匹配。改成按载体携带的 `section` / `line` 两格收窄，比较面写死成一条可判的谓词：当前行两格都缺 ⇒ 宽匹配（取 `matches[0]`）；否则只比较它携带的那些格——候选缺同一格即不中，两格俱在则须两格俱同。**收窄集为空 ⇒ 退回宽匹配取 `matches[0]`**，与树上 `narrowed` 为空时的处置相同。第二支只说哪些候选不中，所以空集这一句是它自己的落点：缺了它，同一份合法载体就有两个可见结论（退回宽集打降档标记，或读作无参照不打标记），胶囊的 `regradeNote` 与板面标记随之两样。「只带一格」在 `RoundFinding` 上是合法载体行，因此参照行为何有唯一答案，盖的就是这条回退——不是一句断言。
- 旧载体里以 `F1` 为键的 dispositions **不再被认**：不双轨、不做兼容回退，与本相位「旧文件不迁移」同一处置。它读作 `missing` / `unknown` 而被拒——可见的拒收面，列进迁移面，不静默通过。

### 4. `parent-version` 整体退役

#### 4.1 机制：父表会缩，文档不会动

`…-p36-design.md` 的 `parent-version: v3.83` 在写下时是真的——该提交（`1aa5b585`）的宪章 `version:` 正是 v3.83，同批还有它的历史行。2026-11-18 的 `64fcf07b`（一次 overall 评审）以「把仅指针的历史行折进它们服务的决策行」为由删掉了九条历史行，v3.83 在其中。文档没变，父表少了一行，`cross-doc-chain` 于是报「the parent-version token v3.83 does not belong to the program's lineage」。**任何存档事实指向一张会缩的表，都有这个失败模式。**

#### 4.2 同批退的四处

`docs/identity/registry.ts#PHASE_SPEC` 里的 `parent-version` 元素（`presence: "optional"` · `refKind: "version-lineage"` · `skeleton: "omit"`，注释自陈「不发射是因为声明域 `^v\d+\.\d+$` 不容占位形」）· `docs/identity/doc-parse.ts` 的 `ChainRoot#parentTokens` 与 `PhaseSpecParser#parse` 对 `parent-version:` 的读取以及它的类型 · `CrossDocChainInvariant#specChain` 整条臂（它只判这一件事：`programLink` 解析得到 → 判 token 属不属于该 program 的血缘）· 语料里带该键的那一行。

#### 4.3 保留与不新增

`CrossDocChainInvariant` 保留 `#overallChain`（相位已登记于父表）与 `#planChain`（计划有身份文档）两臂；`#specChain` 与它专用的 `#parentLineage` 同批退。

`RefKind` 的 `version-lineage` 成员**保留**：`registry.ts` 里还有十余处登记表元素声明它（`version` 抬头 · Change history 行 · Version token · Backfill clause 等），退 `parent-version` 只拿走其中一个使用者。成员是声明面的事实，删它要在其余每一行上把 `refKind` 改写成 `none` 才通得过类型检查，换来的是零行为变化——投影里少一格、无人判它。

`registry.ts` 里没有引 `parent-version:` 的散文提示，只有两处注释，而**两处都随元素改**：文件头的键清单拿 `version` / `parent-version` 当举例说明「每个被跳过的键在自己那一行写明理由」，`docs/identity/types.ts` 的 `skeleton?: "emit" | "omit"` 同句同形、举的还是这两个键。元素退掉后这两处仍在教读者去找一行不再存在的 `parent-version`，所以它们是退役清单的一部分，不是余波；同批把举例换成仍存活的两型。「不发射」的理由那一处随元素一起退。树里唯一教作者写这个键的散文在 `docs/judging/invariants.ts#PhaseDesignSpecIsPhaseSpecInvariant` 的建议句（「…with program: and parent-version: naming this program」），随本节同批把该键从句中删掉——否则它教的是一个不再声明的键。

**不新增**「未声明 front-matter 键即红」的规则：加它会让任何消费者升一次版本就把自己的历史文档判红，而收益只是文件更整洁——正是内容判据禁的那一类。

#### 4.4 诚实的代价

丢掉「这份文档写于哪个父版本」这一真事实。它与 `date` + 父表历史行的日期**部分**可派生：同日多版本时无法定。而它今天没有任何工具读，唯一的判官会因父表缩水而假红——按 D105 的边界（可派生 ⟺ 事实仍在记录里），一个既无人读、又不稳的存档值，正确的处置是不存。

### 5. 语料两篇

#### 5.1 `…-p19-design.md` 的验收条目形状

该文档自首提交 `e78dedd6` 起就带 `### Acceptance criteria`，它住在 `## Design` 之下、`## Constraints` 之前。判据与宪章 `## Phase inventory` 的 P19 行内容一一对应，只是分组不同：宪章把 claude 与 pi 的 TTL 合成一条，把正文的「回归」一条拆成 vitest · typecheck · validate。今天红的是**条目形状**：`PHASE_SPEC` 声明的 `Acceptance entry` 要求每条以「连字符 + 空格 + 反引号引出的坐标」起头，而已有八条都以 `- **` 加粗条目名起头。

本相位只动形状，两条腿：

- **形状**：八条按 `` - `<坐标>` — <判据> `` 重排，坐标是那条判据在树上能指到的落点。
- **内容**：不改判、不新增、不删。判据的文本一字不动，条目之间的次序不动。

宪章 P19 行今天已与正文逐条一致——P19 行缺的「零分支」一条由编排者在本次派发前回填——因此成对臂两向都成立：多一条、少一条、改判一条即失败。

#### 5.2 `…-p44-design.md` 的重复版本号

两条 `v0.11` 同日：一条记六轮 phase-spec 评审整改（F1 · F2），一条记 closeout（八任务四波 · 分支终审 APPROVED 0 findings）。递增语法要求后一条是 `v0.12`——**改 closeout 那一行的版本号**，不合并两行（合并会吃掉一次读数）。派生版本（`docFacts` 取历史表最新行的数值序）随之从 v0.11 移到 v0.12，按 5.3 声明。

#### 5.3 读数移动要逐篇声明

`parent-version` 的 25 篇清行不移动任何派生版本；`…-p44-design.md` 的改名移动一份。落盘时把「哪一篇的派生版本从什么移到什么」写进当轮的测量产物，不写进规格（数字由测量轮产出）。

### Acceptance criteria

- `ArtifactIdentity#nameOf` 的 `rulings` 分支与 `run/ledger/artifacts.ts#TAILS` 的尾串同字，渲染出的裁定名以 `.rulings.md` 结尾（成对：只改其中一处即红）；`ArtifactReads#read` 对 `kind: "rulings"` 不再读内容、不校 id（`Rulings.read` 退场），读面仍是 `ok` / `absent` / `misplaced` / `invalid` 四态，其中 `invalid` 只剩**载体腿**——`#judgeSidecar` 的 `CarrierLine` 比对（裁定答的不是任何载体 / 载体字节不匹配），板面 `art:` 块的 invalid 理由行因此不变成死面
- 成对两名：同一份散文裁定写进旧名 `…c<N>.rulings.json` ⇒ 今天被 `artifact` 站拒（`CDD_BLOCKED: artifact · rulings sidecar`）；写进 `…c<N>.rulings.md` ⇒ 落地后 `cdd fix` 派发成功。放进新名的「今天红」不存在，别按它写基线 pin
- 成对邻臂：同一份散文裁定配一个旧 `.rulings.json` 文件名 ⇒ 引擎不认出它，落孤儿面且**不静默通过**
- dispositions 的键契约：一份按 `findings` 序号（`1` 到 `n`）键的表 ⇒ 判据 `done` 且不记 `FIX_LEGACY_INPUT`；一份按 summary 键的表 ⇒ 仍 `done`，`FIX_LEGACY_INPUT` 记的是「本轮至少一条 finding 靠 summary 配上」而不是「载体没有 id」，且同一张表经 `summaryOf` 给出的 `fixed` / `rejected` 两数等于表内两类的行数（判据与摘要共用一条配对谓词，一份表不会判 `done` 而摘要打出零）；一份按 `F1` 键的表 ⇒ 读作 `missing` / `unknown` 而被拒
- `FINDING` 架构里不再有 `id` 格，`RoundFinding` 与 `docs/judging/completion.ts#RequestedFinding` 不再有该成员；「engine-written」的记账是两份集合，不是一句话——**必须零命中**的是 `run/dispatch/handoff.ts` 的三处 finding-id 注释、`docs/judging/completion.ts` 的 `RequestedFinding` 抬头句 · `RequestedFinding#id` 成员注释 · `DispositionsCriterion.keyOf` 配对句、以及 `run/ledger/artifact-reads.ts#findingIdsOf` 的头注释（随方法退役）；**点名保留**的是 `run/dispatch/values.ts` 的 brief 路径与 `env/workspace/workspace.ts` 的引擎自写产物两处真话，不动。`surface/render/templates.ts` 的 `fix` 与 `docs-fix` 两个模板里，`**Dispositions:**` 段按序号或 summary 键、`**Rulings:**` 段按与 dispositions 同一条配对键指称 finding（一基序号或 summary 原文，`section` 只消歧不作键），两段都不再出现「finding id」（grep 「finding id」在该文件零命中）
- `Rulings` 值类、`RulingRecord` / `RegradeRecord` / `RULING_VERDICTS` / `GRADES` 与 `Ledger#recordRuling` / `#recordRegrade` / `#rulingsOf` 同批退：类型声明与值类不在树上。`LedgerRow.rulings` / `regrades` 两格**留且不读** —— 一条带两格的旧行经一次写回后两格仍在、值不变、不派生
- 语料零 `parent-version:` 行（今天不是零）；`…-p36-design.md` 的四条 block 规则全绿（今天红在 `cross-doc-chain`）
- `CrossDocChainInvariant` 只剩两臂（`#overallChain` / `#planChain`），`#specChain` 与 `#parentLineage` 不在树上；`PHASE_SPEC` 里没有 `parent-version` 元素，而 `RefKind` 的 `version-lineage` 成员**仍在**（其余登记表元素还在用它）；消费者文档里残留的 `parent-version:` **不拒、不读、不报**
- `…-p19-design.md` 的 `### Acceptance criteria` 条目一律以「连字符 + 空格 + 反引号引出的坐标」起头（即 `Acceptance entry` 声明的形状，今天八条全是 `- **` 起头）；条目文本与其判据一字不动，且与宪章 P19 行的验收格内容一一对应（成对两向：正文有而宪章无一条、或两处对同一条给出不同判据即失败；两处分组不同不算失败——宪章的「零分支」一条已回填，今天两处内容即一致）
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
| v0.3 | 2026-12-01 | phase-spec 评审次轮整改（七条 findings 全采纳 · 一条 blocker 五条 warn 一条宪章回填）：§5.1 的前提改正——p19 自首提交起就有 `### Acceptance criteria`，红的是条目形状而验收改名 `###` · §3.4 的键契约改成一条配对谓词（(finding, 键集) ⇒ 一基序号或 summary，判据与 `summaryOf` 共用），补 `**Rulings:**` 两处 prompt 句与第六个站点 `summaryOf` → 胶囊计数，`FIX_LEGACY_INPUT` 的触发与句子同批改 · §2.3 把 `invalid` 两腿分家（内容腿随散文退、载体腿继续，读面四态不减）并收窄验收第 1 条 · §2.1 补整文件的形状五条并归进 §2.2 的诚实损失 · §4.3 的「两处注释」改成两处都随元素改（`registry.ts` 键清单与 `types.ts` 的 `skeleton` 同句举例） · 宪章 P47 行的论据与验收成对臂由编排者在派发前回填 | [human] 裁定 · Claude（kairos:cdd-spec-writer · 2026-12-01） |
| v0.4 | 2026-12-01 | phase-spec 评审三轮整改（五条 findings 全采纳 · 五条 warn，其中 W2 / W4 已由编排者在派发前回填宪章 `ed97387f` / v5.23）：§3.2 的退役清单补第三处 `id` 声明 `docs/judging/completion.ts#RequestedFinding` 与它同文件的三处散文（抬头句 · 成员注释 · `keyOf` 配对句），并说明 `findingIdsOf` 的头注释随方法退 · 验收的「engine-written」记账改成两份集合——必须零命中的站点逐个点名，点名保留的两处真话（`run/dispatch/values.ts` 的 brief 路径 · `env/workspace/workspace.ts` 的引擎自写产物）不动 · §3.4 删掉把首轮整改靶子挪到 `**Rulings:**` 句上的末句（树上该句从不提 dispositions，也不出现 review / fix） · §3.4 的 `#downgradeReference` 收窄比较面写成可判谓词（两格都缺 ⇒ 宽匹配；否则只比携带的格，候选缺同一格即不中，两格俱在须两格俱同） · notes 级三处顺手落定（§1.1 补上三处仍以旧后缀举例的注释同批换掉 · §2.1 把 `finding` / `ruling` 的非空归回值断言 `#assertRuling`，不再并入 schema 读 · §4.2 补 `ChainRoot#parentTokens` 与 `PhaseSpecParser#parse` 两个符号） | [human] 裁定 · Claude（kairos:cdd-spec-writer · 2026-12-01） |
| v0.5 | 2026-12-01 | 编排者回填（P47 波次 2 的 finding #2）：§1.3 的第三格原写「未被认领的 `.rulings.md` 会被列在孤儿面上」，与树相反——`orphanHandoffs` 只放行 `draft` / `final`，一个可归因的渲染名既不进观测也不进孤儿面；只有归不到 kind 的退役拼写才落第一层。同一句假话在本相位里出现过三次（本规格 §1.3 · T4 的步骤句 · `ledger.ts#observedArtifacts` 的 docstring），代码与两份 docstring 先说真话，**规格是唯一的例外**。 | [human] 裁定 · Claude（kairos:cdd-dev · 2026-12-01） |
| v0.6 | 2026-12-01 | phase-spec 评审四轮整改（三条 warn 全采纳，裁定三条皆 fixed）：§1.3 把限定词写回去并把两侧分开写清——`Ledger#observedArtifacts` 对被记账的 review 轮推一条 `kind: "rulings"` 观测、载体腿判 `invalid` 时板面 `art:` 块印理由行，只有**无人认领**的渲染名才既不进观测也不落孤儿面（上一版删掉限定词，修出来的话在正常情形下为假，并与同段的归因句及 §2.3 互相矛盾）· §3.4 的 `**Rulings:**` 段钉一条指称约定：与 dispositions 同一条配对键（一基序号或 summary 原文），`section` 只消歧不作键，验收格引用同一措辞 · §3.4 的 `#downgradeReference` 补上收窄集为空时退回宽匹配取 `matches[0]`（与树上同一处置），并把「唯一答案」的依据换成这条回退 | Oscaner M. · Claude（kairos:cdd-spec-writer [P47] docs-fix round 4 · 2026-12-01） |
| v0.7 | 2026-12-01 | **交付行（cdd-close）**：本规格的十一组条款在三波五任务里全部落地，分支线 `closed-line` 收口。**两次实现反向修正规格**：§1.3 的第三格（孤儿面的分界）由评审两次改正 —— 第一次我回填时把「未被认领」的限定词丢了，第二次才是真话；§3.4 的裁定指称口径由分支终审钉成一基序号或 summary、`section` 只消歧。**规格是这一相位里唯一一处「假话源头」**：同一句错话在规格 §1.3、T4 的步骤句与 `ledger.ts` 的 docstring 三处出现，而代码与两份 docstring 先说真话。评审成本：4 轮 24 条。 | [human] 裁定 · Claude（kairos:cdd-close · 2026-12-01） |
