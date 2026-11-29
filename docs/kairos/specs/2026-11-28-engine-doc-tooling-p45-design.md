---
title: 引擎判据面与计划语法的「派生或不断言」
doc-type: phase-spec
version: v0.19
date: 2026-11-29
slug: 2026-11-28-engine-doc-tooling-p45-design
program: 2026-10-10-engine-doc-tooling
author: "[human] · Claude Opus 5（kairos:cdd-design → cdd-spec-writer · 2026-11-28 注册 · github#535 + #536 · D105）"
---

## Design

两条 issue 是同一条方法论的两次应用：**文档断言了一件引擎自己能派生的事实**。#535 断言的是一份被存了两次的版本号（front-matter 键与 `## Change history` 最新行），两条规则在两者不一致时阻断派单——而修复文案已经把引擎自己算出的值点名写出来，等于让人照抄一遍、单独提交、再重派。#536 断言的是逐模块的交付归属，而该断言只有代码落地后才能判，于是评审能廉价地抽任何一条、作者只能补他想到的那些，未验证池不因修轮而缩小（实测 61 轮不收敛）。

两处共用的判据根据已立为 D105：**记账面不阻断，可从记录面派生的值一律读时派生**。`docs/grammar/doc-body.ts#docBodyOf` 早已把 front-matter 头与 `## Change history` 整节排除在文档身份之外——写这两面不重开已评审的行；被判定为账本的同一片字节，不得反过来握住派单通道的否决权。

消费面：一处读面新增、两条规则退役、骨架少一个键、`single-create` 的声明面区分文件与切片、一句注释订正，以及一条随引擎发货的培训提示词订正——`surface/render/templates.ts` 里 `docs-fix` 轮那句「新历史行同一次编辑抬抬头 `version:`，两面永远一致」在新骨架下两边都不成立。**零新增门。**

### 1. 记账面不阻断（#535）
#### 1.1 版本读时派生
- 一份读面：`docs/grammar/lineage.ts` 的 `Lineage`——与 `docs/grammar/doc-body.ts` 同一先例，用 rank-2 段落的正规名定位 `## Change history`、不依赖词表；`Lineage.of(text).versionOf(declared)` 答「历史表最新行（数值序，`v0.10` 高于 `v0.9`），历史表无版本行时落抬头声明」
- 血缘行是**每一行正文行**，不论其格数：与表头格数不一致的行（硬折行的 cell）仍是血缘行，它的形状由 `change-history-row-shape` 单独报，不从版本读里被剔除——库存里最新历史行折行的文档（`docs/kairos/specs/2026-10-10-engine-doc-tooling-p24-design.md` · `docs/kairos/plans/2026-10-10-engine-doc-tooling-p24.md`）派生出的版本因此仍是它们抬头声明的那个值，不回落到更旧的一行；`versionOf` 读 cell-0 的方式与下面的 `versions` 逐字相同（cell-0 里任意位置的版本 token，`v1.2 (seeded)` 读出 `v1.2`），不是 `Invariant.lineageVersion` 的整格锚定
- 抬头 `version:` 今天的读面不止血缘那一处：`CrossDocChainInvariant.#parentLineage`（下一段同批迁移）与 `packages/cdd-engine/src/bin.ts#Boot.docFactsOf` 都在读它——后者把 `head.version` 直接填进 `DocFacts` 的版本格，于是「派生」在迁移前对无抬头键的文档恰是空值。两处同批改读派生值：文档的版本从此是寄存器的最新一条，不再是被存了两份的那个键；board 读这一格；账本记的是 `docBodyOf` 摘要，不记版本标签
- 派生值的两处契约注释同批改真，不留旧说法：`packages/cdd-engine/src/run/advance/frame.ts#DocFacts.version` 与 `packages/cdd-engine/src/run/index.ts#BoardDoc.version` 今天都写作「The declared `version:`」，后者还补了「or null when the document states none」。迁移后两处都答派生值——`## Change history` 最新行的版本（数值序），无版本行时落抬头声明，两者都没有时才为 null；无抬头键而有历史行的文档版本格非空，就是这条读法的实例。条件：两处注释点名的来源是寄存器的最新行，不是抬头键——哪一处仍把这一格称作「declared」，或仍把抬头键说成它的来源，哪一处就是 finding（① 判这一格的值，本条判它的散文）
- 判据族读它已解析好的表（`JudgeContext.parsed`），不新增第二次解析：同一节的读入口可以有两个（原文 / 已解析表），而**版本数值序只有一份实现**——`docs/grammar/lineage.ts#Lineage.rankOf` 拥有它，`Invariant.versionRank` 改为委托，不再自带一份 `major · minor` 的算式
- `CrossDocChainInvariant.#parentLineage` 同批收编：改用 `Lineage.of(content).versions`，不再自带 `RowSource` → `docTypeParsers.overall.parse` 的第三套血缘读。它的判词不变的**条件**写死为一条等价：`Lineage` 收的成员集必须与今天那个读面逐 token 相同——抬头 `version:` 的值（存在时）加上 `## Change history` 每一行 cell-0 里**任意位置**的版本 token，**不论该行的格数**（今天 `CrossDocChainInvariant.#parentLineage` 的读法：`row[0]?.match(/v\d+\.\d+/)` 是未锚定的搜索，`v1.2 (seeded)` 也收 `v1.2`）。这不是 `Invariant.membershipVersions` 的读法——它范围上确实不按表头宽度筛（`changeHistory(...).rows` 全取），但每一格走 `Invariant.lineageVersion`，那要求整格恰是一个版本 token（`^v\d+\.\d+$`），`v1.2 (seeded)` 这样的格会掉 token，按它实现就是判定改变。只有今天的 `#parentLineage` 是这条等价的基准。旧实现是这条等价的对账基准：新读面少收一个 token 就是判定改变，届时由迁移自己的臂（⑫）裁决，不靠这条句子代办

#### 1.2 两条较版本规则退役
- `change-history-latest-matches-front-matter` 与 `front-matter-version-in-lineage` 整条退役：规则表两行、两个 `Invariant` 类、夹具两格，以及只为后者存在的 `membershipVersions` 助手；同批还包括 `packages/cdd-engine/src/docs/judging/invariants.ts` 的模块头注释——它按名枚举整个 change-history 族，是这条名册的第二个家，两个 id 随类一起离开该文件
- 保留：`change-history-version-unique`（同一版本出现两次）· `change-history-newest-last`（行序单调）· `change-history-row-shape`（格数与表头一致）· `change-history-header-columns`（表头列名与声明一致）——它们判的是句子与顺序，不是两份副本的一致性
- 条件：这两个 id 不再产出任何 finding；`rules` 表里不再有它们，而被删的类不留下导出名

#### 1.3 键降为坐标
- 版本的家是 `## Change history` 的最新行（数值序，读法见 §1.1）；front-matter `version:` 键不再出现在新骨架里。新骨架只发一行历史，那里「首行」与「最新行」恰好同一行——那是巧合，不是规则
- 这是生成面的一格声明，不是 `presence` 放松的副产品：`RegistryElement` 新增 `skeleton: "emit" | "omit"`（缺省 `emit`），`docs/identity/registry.ts` 四处 `version` 元素写 `omit`；`docs/identity/project.ts#Projector.#frontmatterSlots` 读这一格决定是否投影该键——`parent-version` 今天那条硬编码跳过同批改写成同一格 `omit`，投影因此只有一个排除机制
- 机制注释与机制同批改真，不留旧说法：**全树没有一处机制注释仍把某个 front-matter 键的跳过说成一条硬编码的排除规则**。`parent-version` 今天的跳过被不止一处注释写成「sole / single / one explicit exclusion」这类规则句——那是把一处硬编码当成规则在陈述。改法统一：发不发一个 front-matter 键由该元素的 `skeleton` 格决定，`omit` 的行是 `parent-version` 与四处 `version`。站点由 plan 对着树枚举（D107），spec 只写条件——条件在新骨架落地后按「不剩旧说法」判，所以同义句再多出现一处时这次编辑仍然完好。下一相位的人会引这些句子当规范，所以它们是工作项，不是注释散文
- `docs/skeleton/assembler.ts#SkeletonAssembler.#frontmatterTruth` 同批删掉它的 `version` case：键不投影，真值也就不该有说明书
- `docs/identity/registry.ts` 四处 `version` 元素的 `presence` 仍由 `required` 放松为 `optional`，这是另一件事：不删元素，存量文档的抬头仍按 `^v\d+\.\d+$` 受 `domain` 判，新文档不强制
- 条件：四种文档（overall · plan · phase-spec · single-spec，即 `DOC_TYPE_VALUES` 的全集）的新旧骨架比对，**比的是 front-matter 块**——该块只少那一行 `version:`，其余前端字节全同；正文的槽文字另算（§2.3 改 `#### Files` 的标记文字 · §4.2 改验收条目的标记文字），它们不在这一格里判。新生成的文档过 `presence`，而它们的版本格仍非空（读自历史最新行）

### 2. 计划语法的所有权粒度（#536）
#### 2.1 通则
- **plan 只断言代码尚不存在时可判的事**：任务边界 · 波边 · 验收条件 · 冻结的消费面字节。逐模块的交付归属不在此列——它在实现轮给出、由波次评审对着真实 diff 判
- 该通则落 `cdd-plan` 的指导（消费者面）与计划骨架的填槽标记（骨架那一格是 §2.3 的 `#### Files` 槽，两处措辞同一份事实）；不落任何机检面

#### 2.2 `Consumes` / `Produces` 收到入口级
- 写切片的公开门与数据面常量，不写每个模块；`Produces` 的一条声明因此对应一个可被评审抽验的入口，而不是一份模块清单

#### 2.3 `Files` 允许切片形态
- 两类形态，各自一个 token：**文件**（不含尾 `/`）与**切片**（尾 `/` 且 `/` 前至少有一段，故单独的 `/` 不是切片）；精确路径保留给不许猜的入口：composition root · 被重新接线的配置 · pin 所在的那一个文件 · 名字本身即契约的文件
- **条件（成对可判）**：一个 `Files` token 只有在**行文自己把它当作声明**时才进声明集；两种形态共用这一条，切片不另立一条。条件只有这一句：不列排除面——枚举一类例外就是声称那份清单完备，而完备与否只有读者代码可判（D107），两端的实例由 ⑤ 的成对臂与 ⑥ 的合成夹具钉
- 锚点（一处机制名）：判定发生在 `SingleCreateInvariant#claimSets` 的准入；怎样认出一段在声明住 plan 的成对臂（D107），spec 只点这一处锚点
- 指导的家：`cdd-plan` 的 `### author-plan` 下加一条 bullet（既有形态），不新开节——节标题受 `skill-anatomy` 注册表严格管辖；引擎的计划骨架同批改，但**不加样例行**（§3.3 的非目标）：`#### Files` 仍只有那一个槽，改的是槽的标记文字——它点明两种形态
- 消费者的自评面同批改，义务留、断言删：`cdd-plan` 与 `cdd-spec-writer` 的 `### self-review` 把「零 `:::fill` 残留」收在同一 `- **Do**:` bullet 的尾句里，义务原样留着；删的是它括号里那句「否则 doc-contract 会替你标出来」——门的边界是形状而非填没填（D106），而那句话在实测面前也不成立：新生成的骨架自带填槽标记，文档门对它零 finding，于是残留从不被任何门读回。要判的因此是**文本**，臂也住在读 skill 字节的那套探针里：任一 skill 的 `### self-review` 里仍带着「doc-contract 会标出残留」这一类断言 ⇒ 那一个文件就是 finding；两处都读不到它 ⇒ 绿（验收 ⑲）
- 波次评审的 Scope 轴是一条工作项，不是一句注解：`docs/judging/criteria.ts#CRITERIA_BODIES` 的波次指导已经写明「每个改动文件必须落在 brief 的 `**Files:**` 表面内，**或可归因于计划 / 已评审意图**；一个不可归因的改动文件是候选 finding」——归因那一半原样留着，本相位不重写它。本相位引入的 delta 只有一处：brief 声明了切片 token 时，那个「表面」成为子树。指导里只加这一句 delta，不重写归因从句。成对：声明切片之下新增的文件 ⇒ 零 out-of-scope；不在任何声明切片之下、也不可归因于计划或已评审意图的新增文件 ⇒ 仍报 out-of-scope（验收 ⑮）
- 粗化的边界是「守一个不变式的切片」，不是任意目录

#### 2.4 `single-create` 的域写死为 token 同一性
- 它判的两件事都不需要代码存在：同一个 token 出现两个 `Create:`；`Create:` 晚于同一 token 的更早声明。这是计划**文本的自相矛盾**，且**只对声明段成立**（§2.3 的条件）
- 它**不判**的事，明确成 Non-goal：一个文件归哪一波创建——只有代码落地后才可判，故不建任何包含关系代数
- 域声明住规则类自己的 doc comment（与其余每条「它判什么」同址）与本 spec；`checked:` 行仍只由词表的三种结果词渲染

### 3. 措辞、消费面与非目标
#### 3.1 `doc-drift` 的注释订正
- 这句话是一族的，不是一处的：`the version its review bound` 出现在 `packages/cdd-engine/src/run/advance/pipeline.ts#Pipeline.#docDriftOf` 与 `Pipeline.#reopenedRoute`、`run/advance/frame.ts`（类注释 · 状态表注 · 收口注释）、`run/advance/line-phase.ts`（`reopenedAt` · 波线读 · `LinePhase.driftPairOf`）、`run/advance/line-rows.ts`、`run/advance/drift-station.ts`、`run/advance/lifecycle.ts`（波线的 reviewed version）与 `surface/render/brief.ts`；账本那半同族且最要紧——`run/ledger/ledger.ts#Ledger`（类注释把 `doc_hash` 记作 the version its LATEST review read，`Ledger.docDriftOf` 把漂移比较的两端都称作 version）与 `run/ledger/reviewed.ts#ReviewedIdentity`（the version a round reviewed）。这是**非穷尽的起点**，不是这条工作项的范围边界
- 比的是摘要，不是版本标签：记录的一端是文档行的 `doc_hash`——`docBodyOf` 的摘要，`run/advance/line-phase.ts#LinePhase.driftPairOf` 对两端都取它。写作 version 会让读者把「版本派生」误读成「漂移判定被削弱」
- 一次改一族：这一族措辞统一改成 digest，不留半族；不新增渲染面，不改任何判定
- 条件：注释点名的对象与代码比较的对象一致——全树没有一处文字把被评审过的正文摘要称作 version。条件是**全树**的，上一条的清单只是起点：清单外后发现的站点是一条 finding，不是范围外的发现。这条条件按**意思**判，不按某一行 `grep` 判：`pipeline.ts` 的 `Pipeline.#docDriftOf` 与 `Pipeline.#reopenedRoute`、`line-phase.ts` 的 `LinePhase.driftPairOf` 那几句都跨行折开，单行匹配看不见它们，而它们恰是最该改的几处
- 还有一处不是注释，是发货的提示词：`surface/render/templates.ts` 里 `docs-fix` 轮的固定条目写着「新加一行 `## Change history` 就要同一次编辑抬抬头 `version:`——抬头是血缘的最新数值版本，两面永远不会不一致」。键不再被比较之后这句话两半都不成立，而它正是每个 docs-fix 轮拿到的那份提示词。改写成新纪律：新加的一行历史行**就是**这一版；只有文档本身仍带抬头键时才顺带抬它（§3.3 让存量文档的键继续合法）

#### 3.2 board 与账本
- board 的版本格读派生值。条件是：文档的抬头与其历史表最新行相等 ⇒ 该格渲染的字节不变。存量文档正是这条条件的实例（§3.3 因此不回写它们的抬头），不是它的前提；新文档没有抬头键，派生不依赖它
- 账本记录的仍是对 `docBodyOf` 摘要：版本派生不触碰 `doc-drift` / `unchanged` 的任何一支

#### 3.3 Non-goals
- **不新增任何门，也不新增任何代理判据**（D102 / D103）：不设「任务数接近模块数」一类的相似度闸；重复判据仍由评审面承担
- **不把骨架做成填好的样本文档**：作者会留下样本文本；让填槽携带形状是更小的改动面
- **不建层级代数**：`single-create` 不判「切片内某文件归哪一波」，因为该问题只有代码可判；切片与文件是两个 token
- **有一处判定不在门里，而它今天也不在门里**：`Files` 粗化后，「早波只声明了切片、后波在切片内 `Create` 某文件」不被机检发现——这不是力度的下移：今天 `single-create` 就把 `PathShape.pathOf` 读不出的 token（含目录）整条丢弃，绿因为什么都没做（§2.4 已言）。创建权在切片那一行声明，而文件清单在代码不存在时本就不可判；该判定归波次评审的 Scope 轴与真实 diff
- 不改任何其它规则的语义、不改两棵树的结构、不动 `packages/kairos/skills/` 里与本相位无关的字节
- 不回写存量文档的抬头键：它们的 `version:` 留在原处（`presence` 放松后仍合法），删键只对新生成物生效
- 本相位自己的这份 spec 在退役落地前仍保留抬头的 `version:` 键，且抬头与历史表最新行保持相等——它要删的那条契约在翻面之前仍然活着，这是「记录不是宣言」的一处实例

### 4. 拒绝必须交付它已知的形状
#### 4.1 `presence` 报出声明形状
- 它手里有 `RegistryElement.valuePattern` 与声明的位置查询（`element.selector`，宿主节从 `selector.from` 给出），却只印 `missing required element: Acceptance entry`：作者只能猜。实测代价——本相位 spec 的初稿因**形状**被拒三次（标题层级 · 验收条目形状 · 历史行格数），每次都是猜的
- 形状是字段，宿主是一次小读：`valuePattern` 直接可取；宿主节要从 `selector.from` 的位置向上走，**落到最近的标题字面**——表行 / 表格的 `from` 是一个表位置，标题在它上面不止一跳，逐跳推算会漏，而一段散文的 `from` 就是标题本身；最近标题是两种形态同一段代码。这一读今天不存在，本相位要写它
- 修复文案带出声明形状与宿主：`missing required element: Acceptance entry — the declared shape is ^- \` under ### Acceptance criteria`（形状那一半就照 `valuePattern` 原样印，不再添「-prefixed」这类释义）
- 两格读不到也写明，不留第二种文案：`selector.from` 落到 `Loc.ROOT` 的元素没有标题可走（front-matter 元素如此，`Loc.taskField` · `Loc.taskStep` · `Loc.graphEdge` 同一缺省，故这一格按 `from === Loc.ROOT` 判、不按 `home` 判），报文只带声明形状；没有声明 `valuePattern` 的元素没有形状半，报文只带宿主节。⑩ 只覆盖「有形状 + 有标题宿主」那一格，另两格按这条判
- 这是**判据交付**，不是新判据：拒绝已经发生，改动只是让它可执行——与 #535 同一条方法论（机械面不得藏起它已知的东西），只是藏的是形状而非值。拒绝的触发面也因此不变：一条坏条目并排在合规条目之间仍然零 finding（`Acceptance entry` 的 locator 自己按形状筛行，`Loc.list` 只收以 `- ` 紧跟一个行内代码段开头的行，坏行从不成为 occurrence），本相位不放宽那个 locator 去让它红起来——形状混排的洞不属于本相位

#### 4.2 填槽自带形状
- 骨架的填槽把形状带在身上：验收条目发 `- \`:::fill subject\` — :::fill claim`，历史行照旧整行四列发出，节标题照旧生成的 rank。**填字不毁形**
- 不把骨架做成一份填好的样本文档：作者会留下样本文本，而填槽携带形状的改动面更小、可判性更强
- 多槽行与单槽行是同一形状：验收条目的 `subject` 与 `claim`、计划骨架的 `step-action` 与 `step-checkable`、历史行的整行四列，都不各有一套形状。这句说的是**生成面**：骨架发出的字面。**「这个槽填了没有」不在本相位判**——真值住在生成器（哪些字符属于模板行），判断面看不见那条边界，故填槽的残留**不判，也不立项**（D106）：填与不填是作者的义务，引擎只保证形状，残留因此既不是判据也不是待办；留下一条待办等于给它埋一颗种子

### 5. 断言住在能被反驳的那一层
#### 5.1 写作纪律
- 判据是「**反驳这条断言需要读什么**」：读**设计**就能反驳的（不变式 · 条件 · 消费面字节 · 失效形态 · 边界）住 spec；只有读**实现**才能反驳的（哪个符号 · 哪道过滤 · 什么顺序 · 哪个文件）住 plan，以符号级 pin 承载；当下的树不属任何文档（`narrative`）
- spec 可以点**一处机制作锚点**（让 plan 找得到它），点锚不等于有权描述它的算法
- 家是 `skill-anatomy.ts#SELF_REVIEW_OBLIGATIONS`（共享自检义务的唯一家），`cdd-spec-writer` 与 `cdd-plan` 各指过去一句——不复制第二份；指针句写「逐条应用全部登记项」，**不带规模数字**——加一条义务因此不改任何消费面。登记表自己的注释同样不带数字；旧数字今天写在哪些消费面，由 plan 对着树自己找，spec 不枚举
- **不建门**：任何「够不够概括」的机检都是代理（D103）；这条纪律由评审面执行，不由引擎执行

#### 5.2 审核纪律
- spec 的判据体（`docs/judging/criteria.ts` 的 spec 轴问句）增一条：**有没有一条断言只能读实现才能反驳？那是机制散文——收到锚点，或交给 plan**
- plan 侧已有 `Claimed→pin`（每条行为断言必须引用同地 pin）承接下半段，不新增轴

#### 5.3 本相位拿自己当第一个用例
- §2.3 / §2.4 已按这条纪律降级：切分顺序、过滤点与继承规则（含切片入场原先的标签半）全部移出 spec，只留条件与一处锚点；读者代码上的判定次序与成对臂住 plan。这是该纪律落地当轮的直接应用，也是它的第一份证据

### Acceptance criteria

- `version`（①）追加一条历史行而不抬抬头 ⇒ 派发零拒绝（改前被拒），`docFacts` 与 board 读历史表最新行（成对：把抬头抬到最新行 ⇒ 渲染字节不变）
- `Lineage`（②）历史表无版本行 ⇒ 版本读抬头声明（成对：有版本行时抬头被忽略）
- `rules`（③）两条规则零残座：规则表无其 id、无其导出类、夹具两格已删、`packages/cdd-engine/src/docs/judging/invariants.ts` 的模块头注释里也不再出现这两个 id（文本残留即红）；且 `change-history-version-unique` 与 `change-history-newest-last` 各自仍可红
- `presence`（④）骨架不再发 `version:` 键，注册表四处 `presence` 读作 `optional`，且四种文档（overall · plan · phase-spec · single-spec）的骨架 front-matter 块比对都只少那一行 `version:`（正文的槽文字变更不是这一格的一部分：另有一臂钉住 §2.3 与 §4.2 改写后的槽标记字面）；每个被跳过的键在其元素上带 `skeleton: "omit"`（`parent-version` 与四处 `version`）——跳过的理由写在元素上，不写在投影的代码里；新生成的这四种文档过 `presence` 且版本格非空；且全树没有一处机制注释仍把 front-matter 键的跳过写成硬编码排除规则（站点由 plan 对树枚举，spec 不点名计数）
- `single-create`（⑤）切片 token 进入判域（成对：准入今天把切片 token 判成非路径 ⇒ 零判；两种形态同一条条件，引文 token 两样都不进）；同一 token 双 `Create`（文件与切片各一臂）⇒ 报；早波声明切片 + 后波在切片内声明文件 ⇒ **零拒绝**（域外，成对：把后波改成同一切片 token 的 `Create` ⇒ 报）；`Create` 晚于同一 token 的更早声明 ⇒ 报。声明臂与引文臂只有两条边界：**行文自己把 token 当作声明** ⇒ 进声明集（`- Create: `a.ts` · `docs/adr/`` 里的切片 token 在后一任务再被 `Create:` ⇒ 报）；**行文把它标成引文** ⇒ 两样都不进（`- Create: `packages/engine/source/alpha.ts`（records in `docs/adr/`；its twin in `packages/engine/source/beta.ts`）` 在第二个任务里原样重现 ⇒ `docs/adr/` 与 `beta.ts` 上零判；今天读者把括号里的 `；` 切成一段裸 token 并给了 `Create:`，只因 `PathShape` 读不出切片路径才碰巧零，切片进域后它必须仍零）。续段与分隔符如何读数住 plan 的成对夹具，spec 不写第三句
- `Files`（⑥）切片语义用**合成夹具**判，不遍历 `docs/kairos/plans/**`：语料不是夹具——闭合文档会漂，spec 也不能把仓库自己的文档当测试输入（D101），对着存量计划的普查因此是一次性测量，不进门。夹具是一份同时带文件 token 与切片 token、并带两种引文形状（括号里整体挪出的引用、`·` 续段里自带一个不声明任何东西的标签的引用）的合成计划；测量面是引擎自己的读者（`FileDeclarations.of`，逐个 task block 读 `Files` 行），不是对原文行的 grep——尾 `/` 藏在行内代码段里，grep 看不见。条件不是「零拒绝」而是**同一份判据开与不开切片域跑出的 finding 集相同**：夹具上没有一个 token 因此多出一条 `single-create`。臂把准入闸收下的声明与被丢掉的引文·注记**分开列出**，数量由它自己印出，spec 不写这类数字（无人核对的数量在两次测量之间就腐坏） ⇒ 切片语义在本相位引入的域上等价于精确匹配
- `Consumes`（⑦）`Consumes`/`Produces` 只点入口的 plan 零新增机检面；计划骨架的填槽标记与 `cdd-plan` 的指导同批改准，两处措辞不各说一套
- `RULE_REGISTRY`（⑧）规则表行数只减不增：本相位净减两行，`single-create` 的切片面是同一条规则的读法扩张，不新增行
- `validate`（⑨）`pnpm run validate` exit 0；changeset：`cdd-engine` minor + `kairos` minor
- `presence`（⑩）夹具是**验收列表只带那一条**的 phase-spec，条目取无代码段开头的形状（形如本 spec 初稿的 `- ① …`）⇒ 拒，且报文含声明形状与宿主节；把它改成声明形状 ⇒ 零拒绝（成对）。邻臂记录的是实测形态而不是目标：同一条坏条目并排在合规条目之间 ⇒ 零 finding（理由见 §4.1 末条——locator 自己按形状筛行）
- `skeleton`（⑪）按新骨架逐槽填写得到的 phase-spec 一次过 `doc-contract`（成对：把一处填槽的形状改坏 ⇒ 拒）
- `Lineage`（⑫）`#parentLineage` 迁移的等价臂：父 overall 的 `## Change history` 有一行 cell-0 写作 `v1.2 (seeded)`、抬头版本的值不在表内 ⇒ 旧读面（`CrossDocChainInvariant.#parentLineage` 的未锚定 `row[0]` 搜索）与新读面 `Lineage.versions` 的成员集逐 token 相同，行格数不参与判定（成对：把 `versions` 实现成 `Invariant.lineageVersion` 的锚定读 ⇒ 少收 `v1.2`，臂红）

- `SELF_REVIEW_OBLIGATIONS`（⑬）登记表含「断言住在能被反驳的那一层」一条，两个 writer skill 各指过去。**条件：任何消费面都不得写出登记表的规模**——这是条件不是枚举（D107），旧数字写在哪些消费面由 plan 对着树自己找。成对臂：登记条目在（`packages/kairos/tests/skill-anatomy.test.ts` 的 id 表 pin 随登记表增长），且两个 skill 的指针句与登记表注释里没有一处写出规模 ⇒ 绿；条目加了而某个消费面仍写旧规模 ⇒ 那一个文件就是 finding。另两条臂各住一个探针：删掉该条 ⇒ id 表 pin 红；两个 skill 之一另写一份 ⇒ `packages/kairos/tests/self-review-obligations.test.ts` 的不复述 pin 红（那一半拿 `QUESTION_TITLES` 判，新条目的问句标题要先落进那份清单，它才可能变红）
- `criteria.ts`（⑭）spec 轴问句含该问句；拿一份「只能读实现才能反驳」的断言（形如本 spec v0.10 的切分顺序那段）送去 spec 评审 ⇒ 出 finding，改成条件 + 锚点 ⇒ 零 finding（成对）
- `CRITERIA_BODIES`（⑮）波次评审的 Scope 指导写明切片读法：一条只带切片 token 的 brief + 一份在该切片之下新增文件的 diff ⇒ 零 out-of-scope（成对：同一份 diff 另增一个不在任何声明切片之下、也不可归因于计划或已评审意图的文件 ⇒ 仍报 out-of-scope；指导里原有的归因从句逐句仍在，切片那句只是加在它旁边）
- `doc-drift`（⑯）注释族落成条件加见证：见证是一处仍把被评审过的正文摘要称作 version 的注释（`the version its review read` 一类，`run/ledger/ledger.ts#Ledger` 与 `run/ledger/reviewed.ts#ReviewedIdentity` 是清单里的两处）⇒ 记为 finding（成对：同一句改成 digest ⇒ 那一条不再成立）；条件按**意思**判而非某一行 `grep`——`Pipeline.#docDriftOf` / `Pipeline.#reopenedRoute` 与 `LinePhase.driftPairOf` 的几句跨行折开，单行匹配看不见它们。站点名册由 plan 对树枚举，§3.1 的清单只是起点，清单外后发现的站点同样是一条 finding
- `templates.ts`（⑰）`docs-fix` 轮的固定条目钉成一对：`packages/cdd-engine/src/surface/render/templates.ts` 的这一条里读不到「新加一行 `## Change history` 就要同一次编辑抬抬头 `version:`」（键已不被比较）且读得到「新加的那一行历史行就是这一版」⇒ 绿；两半缺一即 finding
- `DocFacts.version`（⑱）两处契约注释的散文臂：`packages/cdd-engine/src/run/advance/frame.ts#DocFacts.version` 与 `packages/cdd-engine/src/run/index.ts#BoardDoc.version` 都把这一格说成寄存器的最新行（`## Change history` 最新行的版本，数值序；无版本行时落抬头声明；两者都没有时才为 null）⇒ 绿；哪一处仍称作「declared」、或仍把抬头键说成它的来源 ⇒ 那一个文件就是 finding（成对：改写成派生读 ⇒ 该 finding 不再成立）；① 判这一格的值，本条判它的散文
- `self-review`（⑲）自评面的文本臂：`packages/kairos/skills/cdd-plan/SKILL.md` 与 `packages/kairos/skills/cdd-spec-writer/SKILL.md` 的 `### self-review` 都仍要求零 `:::fill` 残留（义务在），且两处都读不到「否则 doc-contract 会替你标出来」这一类断言 ⇒ 绿（成对：把那一句放回任一文件 ⇒ `packages/kairos/tests/skill-surface-consistency.test.ts` 的 skill 字节探针红，那一个文件即 finding）；条件按**意思**判，不按某一行 `grep` 判——换动词、折行或改写句式仍在陈述同一个断言时，那条断言依然成立

## Constraints

- 一处一读：版本数值序只此一份实现——`docs/grammar/lineage.ts#Lineage.rankOf`；`Invariant.versionRank` 委托它的排序，`CrossDocChainInvariant.#parentLineage` 委托 `Lineage` 的版本读（`versions`）而不是排序——排序只有 `rankOf` 一份，两份读入口（原文 / 已解析表）可以并存，第二套排序与第二套排序算式都不可以
- 不设代理：任何「像不像太多」的判断都不进门（D102 / D103）
- 折叠边界到不变式：粗化到「守一个不变式的切片」，不到任意目录；`Files` 的精确入口清单是本条的例外面，逐项可数
- 域按 token 同一性判：任何「甲包含乙所以同主」的推导都不进门——那是代理，不是派生（D103）
- 判据与记录分离：本相位只改判据与语法，不回写任何已闭合文档的结论面

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-11-29 | 首稿：记账面不阻断（版本读时派生 + 两条规则退役 + 键降为坐标）· 计划语法的所有权粒度（通则 + 入口级 Consumes/Produces + Files 切片形态 + single-create 切片所有权）· 措辞与 Non-goals | [human] · Claude Opus 5 |
| v0.2 | 2026-11-29 | 用户裁定两问：① 切片形态的指导落 `author-plan` 的既有 bullet（不新开节，节标题受注册表管辖），骨架例子同批；② `single-create` **不加前缀所有权**——「文件归哪一波创建」只有代码可判，与 P45 题面相反；规则收域到 token 同一性（同 token 双 `Create` · `Create` 晚于更早声明），切片与其内部文件是两个 token | [human] · Claude Opus 5 |
| v0.3 | 2026-11-29 | 用户第三问：**骨架能否让消费者少错**。查证：骨架本身已编码三处形状（`- \`:::fill …\`` · 四列历史行 · 生成的 rank），错在作者覆盖它而非骨架缺格。但两个真洞存在且同属 #535 一族：① `presence` 手里有 `valuePattern` 与宿主节却只印元素名，作者只能猜（本 spec 因形状被拒三次）；② 没有任何门把 `:::fill` 残留算作未填，一份满是填槽的文档能过 `presence`。新增第 4 组：拒绝交付声明形状 · 占位符算未填 · 填槽自带形状（零新增规则行） | [human] · Claude Opus 5 |
| v0.4 | 2026-11-29 | 评审一轮修复（docs-fix）：占位符谓词写死为「与骨架自身逐值比对」，引用不算槽（存量三根文档实测零拒绝）· 版本数值序收编到 `Lineage.rankOf` 且 `#parentLineage` 同批迁移 · 骨架键位改成元素上的 `skeleton` 一格声明 · `single-create` 的域声明改住规则类的 doc comment · `doc-drift` 措辞按族一次改 · 存量计划的切片声明改述为「仿真零新 finding」· 历史族补齐 `change-history-header-columns` · 去掉陈旧版本字面 · 补文件尾换行 | [human] · Claude Opus 5 |
| v0.5 | 2026-11-29 | 评审二轮修复（docs-fix）：残值判据改成「整值恰是一个 `:::fill` token」，落到 `presence` 的三条路径（抬头 · occurrence · task-field），骨架不参与判据 · `single-create` 的落点改名为判者的 `#claimSets` 闸，读者契约不变 · ⑪ 的见证改为当场生成的骨架，字面不写进 spec · 版本的家改述为历史最新行（数值序）· 文档类型按 `DOC_TYPE_VALUES` 的全集点名 · `docs-fix` 提示词里那条版本纪律同批改写 · §3.2 由存量快照改述为条件 · `doc-drift` 一族的条件按意思判，并补上 `Pipeline.#reopenedRoute` · §4.1 的宿主读改述为「最近的标题字面」 · `parent-version` 的硬编码跳过并入同一格 `omit` | [human] · Claude Opus 5 |
| v0.6 | 2026-11-29 | 评审三轮修复（docs-fix）：残值判据改成「抹掉占位 token 后没有字就算未填」，多槽行因此与单槽行同判，⑪ 与 §4.3 的交易对齐 · 判域按元素渲染值划，不按 `slot` 收窄，`ResolvedNode.bare` 不作读面（它整段切掉行内代码段）· 占位词表只认 `Invariant.isPlaceholder` 一份，不另印一套词法 · `#parentLineage` 迁移的判词不变写成对旧读面成员集的等价条件 · §2.3 与 §2.4 统一到「读者与 `PathShape` 都不动，区分住 `#claimSets`」 · ⑥ 改成「开与不开切片域 finding 集相同」并点明存量 `change-history-row-shape` 基线 · §4.1 补两格读不到的报文形态 | [human] · Claude Opus 5 |
| v0.7 | 2026-11-29 | **砍掉「占位符算未填」（评审轮一两轮共三条 blocker）**：谓词三次尝试三次被实测推翻——①与骨架按位比对（列表长度不同）②恰好剩一个标记（多槽行漏过）③擦除后残值无字母（生成器的槽行带字面词，`— checkable:` / `### Task 1:` 判成已填）。根因不是措辞：「这个槽填了没有」的真值住在生成器里（哪些字符是模板），判断面看不见那条边界。按本仓先例（`single-home` · `measure-literal`：形态可判、语义不可判则不上线），该判据撤出本相位，**改为单开 issue 承载三次推翻与全量测量**，并记一条候选设计（每个填槽在注册表声明自己的模板行）。保留 4.1（拒绝报出声明形状）与 4.2（填槽自带形状）。 | [human] · Claude Opus 5 |
| v0.8 | 2026-11-29 | 评审四轮修复（docs-fix）：§1.1 写全抬头键的读面（`CrossDocChainInvariant.#parentLineage` 与 `Boot.docFactsOf` 今天都读它），并把 `DocFacts.version` / `BoardDoc.version` 两处契约注释纳入迁移面 · 血缘等价改点名今天的未锚定读法（cell-0 任意位置的版本 token），删掉 `membershipVersions` 的误引 · §1.3 与 ④ 的骨架比对收窄到 front-matter 块，槽文字变更另立一臂 · §4.1 与 ⑩ 写死夹具（列表只带那一条）并记下混排零 finding 的边界 · §4.2 末条改成只谈生成形状，明写「填没填」不在本相位判 · 验收条目编号补洞（⑫ 改 ⑪） | [human] · Claude Opus 5 |
| v0.9 | 2026-11-29 | **v0.7 的处置由 D106 取代**：v0.7 记的是「撤出并以独立 issue 承载三次推翻与候选设计」，用户裁定更进一步——**不判，也不立项**。填与不填是作者的义务，引擎只保证形状；留下候选设计等于给它埋一颗种子。`:::fill` 残留从此在本相位里既不是判据也不是待办，仅剩 §4.2 的「填槽自带形状」（那是骨架的形态，不是判定）。 | [human] · Claude Opus 5 |
| v0.10 | 2026-11-29 | 评审五轮修复（docs-fix）：§2.3 / §2.4 的切片入场改成两半——尾 `/` 且 `/` 前非空（单独的 `/` 不是切片）+ 所在段自带标签，`FileDeclaration` 多交一格 `labelled`，无标签的引用段不再借动词（文件形态的同一误报是既有面，不在本相位修）；§2.3 记下存量普查里不命名切片的 9 个 token，⑥ 声明普查走修正后的判据；§2.4 的「文本自相矛盾」收窄到带标签的段；§4.2 末条改为 D106 的「不判，也不立项」；§3.1 把工作项清单写成非穷尽起点并补上账本与 `brief.ts` 的同一族措辞；补 ⑫ 的等价臂；`cdd-spec-writer` 的自评 bullet 与本相位同批订正；`Constraints` 与 §4.1 的两处读法写准 | [human] · Claude Opus 5 |
| v0.11 | 2026-11-29 | **降写法 D107（用户裁定 · 第 5 组新增）**：轮六的 blocker 第三次落在同一条切片准入规则上——根因是 spec 在写实现算法（切分顺序 · 过滤点 · 继承规则），而那条界线只在读者代码里可判。新增「断言住在能被反驳的那一层」：读设计可反驳的住 spec，读实现可反驳的住 plan（符号级 pin 承载）；spec 只点一处锚点。落点三处、零新增门：`SELF_REVIEW_OBLIGATIONS` 一条（共享义务的唯一家）+ 两个 skill 各指一句 + spec 判据体一条轴问句。§2.3/§2.4 当轮按它降级，作为第一次应用。另：`docs/kairos/WRITING.md` 经查从未存在（零文件 · 零 git 历史 · 零引用），而 issue #535 曾把它当依据引用——纪律写在消费者看不到的地方，既不会被执行，还会被引用成空权威。 | [human] · Claude Opus 5 |
| v0.12 | 2026-11-29 | 评审六轮修复（docs-fix · D107 落地）：§2.3 删去切片入场的标签半与切分/过滤点的描写，只留条件与一处锚点（`FileDeclaration.labelled` 随之消失），条件写成形态无关并点明不看分隔符的哪一侧；⑥ 的普查改成「收下的声明与被丢掉的引文分开列出、数量由臂自己印」，两个树测数字撤出 spec，测量面写死为引擎自己的读者；§2.3 的 Scope 轴变成工作项（`docs/judging/criteria.ts#CRITERIA_BODIES` 的波次指导写明切片读法并配成对臂，新验收 ⑮）；§1.3 把 `docs/identity/project.ts#DocSkeleton.frontmatter` 与 `#Projector.#frontmatterSlots` 两条机制注释纳入同一编辑；⑤ 的引用臂改写成实测拼写（`；` 两侧的引用切片、`·` 续段的声明、单独 `/`，并点明 token 边界是行内代码段）；④ 补上「被跳过的键在元素上带 `skeleton: "omit"`」；§2.4 的既有误报边界改成不承诺修复。 | [human] · Claude Opus 5 |
| v0.13 | 2026-11-29 | 评审七轮修复（docs-fix）：§1.1 写死血缘行的行集——每一行正文行都算、不论格数，`versionOf` 按 `versions` 的 cell-0 读法取 token（库存里最新历史行折行的两份 p24 文档因此仍派生抬头声明的版本）；§2.3 的机制 bullet 改述到闸上——丢弃发生在 `SingleCreateInvariant` 的准入，读者与 `PathShape` 的输出逐字节不变，闸内的切分与过滤点住 plan 的成对臂；§1.2 与 ③ 把 `docs/judging/invariants.ts` 的模块头注释纳入退役编辑，规则名册不留第二个家；随评注一并订正两处准确度：§4.1 的示例报文只印 `valuePattern` 原样（不添释义），⑬ 的两条臂各自点名所在探针文件。 | [human] · Claude Opus 5 |
| v0.14 | 2026-11-29 | 评审八轮修复（docs-fix）：F1 把登记表规模从消费面撤下——§5.1 与 ⑬ 写成条件「任何消费面都不得写出规模」，指针句与登记表注释都不带数字，成对臂＝条目在且无旧数字 / 条目加了仍写旧数字则那一个文件即 finding（旧数字站点由 plan 对树自找，不枚举）· F2 撤回 `PathShape.pathOf` 的冻结依据（实测它只有准入一个非测试调用方，`file-existence` / `link-shape` 走同族 `relOf` / `normalize`），§2.3 / §2.4 / ⑤ 改述为「准入区分文件 token 与切片 token、引文两样都不进」，`pathOf` 的处分住 plan · F3 修正波次 Scope 指导的引文（归因从句原样保留），§2.3 只加「表面成为子树」这一句 delta，⑮ 的红半加「不可归因」限定。 | [human] · Claude Opus 5 |
| v0.15 | 2026-11-29 | 评审九轮修复（docs-fix）：F1 `parent-version` 的机制注释不再点数——§1.3 与 ④ 改成条件「全树没有一处注释仍把键的跳过写成硬编码排除规则」，站点由 plan 对树枚举 · F2 引文的排除对两种形态同一条并认领后果——§2.3 / §2.4 / ⑤ 记下文件形态的既有误报随之停止上报（没有文档多出一条 finding，只有文档少掉一条错的），成对臂＝引文指到的文件 token 零 finding / 声明的切片 token 应报 · F3 撤回 `pathOf` 的调用方清单，§2.3 只留准入这一处锚点，接线住 plan · F4 ⑥ 的切片仿真改到合成夹具，不遍历语料（D101），等值条件保留 | [human] · Claude Opus 5 |
| v0.16 | 2026-11-29 | 评审十轮修复（docs-fix · 按裁定删而非增）：F1 §2.3 只留两件事——两种形态 + 一条准入条件（行文自己把 token 当作声明才进声明集；注释 · 引文 · 括号 · 依赖式 · 续写列表里指到别处的路径不算；两种形态共用），删去「不看 token 形状 / 不看分隔符哪一侧」那组判别句与重复描写丢弃点的两条 bullet；§2.4 只留两件判定事实与 Non-goal，删去描写丢弃点的锚点 bullet 与「文件形态既有误报随之停止上报」那段（实测裸续段今天就是声明，`；` 与 `·` 交出同一记录）；⑤ 的声明臂与引文臂改按「行文有没有把它标成引文」分——裸续段（`·` 与 `；` 各一臂）是声明，括号里的引用（括号内的 `；` 不切段）与自带不声明标签的续段是零判；⑥ 的两种引文形状改成括号与不声明标签，与 ⑤ 的裸续段可区分 · F2 §3.1 的两半各落一条验收：⑯ 注释族条件 + 见证（按意思判，清单外站点同样是 finding）· ⑰ `docs-fix` 条目不再教人抬一个没人比较的键，成对臂是替换它的那一行点名新加的历史行 | [human] · Claude Opus 5 |
| v0.17 | 2026-11-29 | 评审十一轮修复（docs-fix · 按裁定删而非增）：F1 §2.3 只留一句正向条件（行文自己把 token 当作声明才进声明集），删去排除面清单——枚举一类例外就是声称清单完备，而完备与否只有读者代码可判（D107）；⑤ 只留两条钉死的边界（声明的切片 token 进判域 · 引文 token 两样都不进），裸续段与分隔符的读数一并交给 plan 的成对夹具，spec 不写第三句；⑥ 的合成夹具继续带那种自带不声明标签的引文，被删的边界不退化为无人验证 · F2 §1.1 的契约注释对补上条件与见证，新增验收 ⑱ 把散文单独判：`packages/cdd-engine/src/run/advance/frame.ts#DocFacts.version` 与 `packages/cdd-engine/src/run/index.ts#BoardDoc.version` 仍称「declared」或仍把抬头键说成来源即那一个文件为 finding（① 判值，⑱ 判散文） | [human] · Claude Opus 5 |
| v0.18 | 2026-11-29 | 评审十二轮修复（docs-fix）：F1 §2.3 的自评面工作项补上它两个同类编辑已经有的臂——义务留、断言删写成条件，并新增验收 ⑲ 把这一对钉住：两个 skill 的 `### self-review` 都仍要求零 `:::fill` 残留，且两处都读不到「否则 doc-contract 会替你标出来」这一类断言 ⇒ 绿；任一文件仍带着那句 ⇒ 那一个文件即 finding（按**意思**判，不按单行 `grep` 判）。臂住在读 skill 字节的 kairos 探针 `packages/kairos/tests/skill-surface-consistency.test.ts` 里，不新增引擎门——断言在 skill 里，检查就住在守 skill 字节的那套套件 | [human] · Claude Opus 5 |
| v0.19 | 2026-11-29 | **交付行（2026-11-29 · cdd-close）**：本规格的全部十九条款项在十一任务中落地并通过分支终审。变更面：规则行 33→31 · 引擎测试 614→665 · 骨架不再发 `version:` 键 · 两条较副本规则退役 · `single-create` 准入认得切片 token · 波次 Scope 轴写明子树 · `SELF_REVIEW_OBLIGATIONS` 4→6。撤出两项（未填判据 · 前缀所有权）与三次修正（标签 ownership · 幽灵 token · 槽名斜杠）已记各行 | [human] · Claude Opus 5 |
