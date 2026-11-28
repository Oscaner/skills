---
title: 引擎判据面与计划语法的「派生或不断言」
doc-type: phase-spec
version: v0.3
date: 2026-11-29
slug: 2026-11-28-engine-doc-tooling-p45-design
program: 2026-10-10-engine-doc-tooling
author: "[human] · Claude Opus 5（kairos:cdd-design → cdd-spec-writer · 2026-11-28 注册 · github#535 + #536 · D105）"
---

## Design

两条 issue 是同一条方法论的两次应用：**文档断言了一件引擎自己能派生的事实**。#535 断言的是一份被存了两次的版本号（front-matter 键与 `## Change history` 最新行），两条规则在两者不一致时阻断派单——而修复文案已经把引擎自己算出的值点名写出来，等于让人照抄一遍、单独提交、再重派。#536 断言的是逐模块的交付归属，而该断言只有代码落地后才能判，于是评审能廉价地抽任何一条、作者只能补他想到的那些，未验证池不因修轮而缩小（实测 61 轮不收敛）。

两处共用的判据根据已立为 D105：**记账面不阻断，可从记录面派生的值一律读时派生**。`docs/grammar/doc-body.ts#docBodyOf` 早已把 front-matter 头与 `## Change history` 整节排除在文档身份之外——写这两面不重开已评审的行；被判定为账本的同一片字节，不得反过来握住派单通道的否决权。

消费面：一处读面新增、两条规则退役、骨架少一个键、`single-create` 的声明面区分文件与切片、一句注释订正。**零新增门。**

### 1. 记账面不阻断（#535）
#### 1.1 版本读时派生
- 一份读面：`docs/grammar/lineage.ts` 的 `Lineage`——与 `docs/grammar/doc-body.ts` 同一先例，用 rank-2 段落的正规名定位 `## Change history`、不依赖词表；`Lineage.of(text).versionOf(declared)` 答「历史表最新行（数值序，`v0.10` 高于 `v0.9`），历史表无版本行时落抬头声明」
- 消费该读的只有 `docFacts` 的版本格（board 与账本的同一份事实）：文档的版本从此是寄存器的最新一条，不再是被存了两份的那个键
- 判据族仍读它已解析好的表（`JudgeContext.parsed`），不新增第二次解析：同一节的读入口可以有两个（原文 / 已解析表），版本**比较**只此一处

#### 1.2 两条较版本规则退役
- `change-history-latest-matches-front-matter` 与 `front-matter-version-in-lineage` 整条退役：规则表两行、两个 `Invariant` 类、夹具两格，以及只为后者存在的 `membershipVersions` 助手
- 保留：`change-history-version-unique`（同一版本出现两次）· `change-history-newest-last`（行序单调）· `change-history-row-shape`（格数与表头一致）——它们判的是句子与顺序，不是两份副本的一致性
- 条件：这两个 id 不再产出任何 finding；`rules` 表里不再有它们，而被删的类不留下导出名

#### 1.3 键降为坐标
- 骨架不再发 front-matter `version:` 键（版本的家是 `## Change history` 首行 `v0.1`，骨架照旧发它）
- `docs/identity/registry.ts` 四处 `version` 元素的 `presence` 由 `required` 放松为 `optional`：不删元素（存量文档的抬头仍按 `^v\d+\.\d+$` 受 `domain` 判，新文档不强制）
- 条件：新生成的 spec / plan / overall 过 `presence`，而它们的版本格仍非空（读自历史首行）

### 2. 计划语法的所有权粒度（#536）
#### 2.1 通则
- **plan 只断言代码尚不存在时可判的事**：任务边界 · 波边 · 验收条件 · 冻结的消费面字节。逐模块的交付归属不在此列——它在实现轮给出、由波次评审对着真实 diff 判
- 该通则落 `cdd-plan` 的指导（消费者面）与计划骨架的例子；不落任何机检面

#### 2.2 `Consumes` / `Produces` 收到入口级
- 写切片的公开门与数据面常量，不写每个模块；`Produces` 的一条声明因此对应一个可被评审抽验的入口，而不是一份模块清单

#### 2.3 `Files` 允许切片形态
- 尾 `/` 的 token 命名一个切片（目录/切片段）；不带尾 `/` 的 token 仍是文件
- 精确路径保留给不许猜的入口：composition root · 被重新接线的配置 · pin 所在的那一个文件 · 名字本身即契约的文件
- 读面的分工写死：`FileDeclarations`（`Files` 行的读者）长出文件/切片的区分，`PathShape.pathOf` **不动**——它答的是「这是一个可跟随的文件坐标吗」，`file-existence` 与 `link-shape` 靠它；把目录塞进它会让那两条规则把目录当文件
- 指导的家：`cdd-plan` 的 `### author-plan` 下加一条 bullet（既有形态：Constraints / Dependencies / Citations …），不新开节——节标题受 `skill-anatomy` 注册表严格管辖；引擎的计划骨架例子同批改，两处措辞只有一份事实
- 波次评审的 Scope 轴照旧可判：它拿 `**Files:**` 当表面，切片 token 之下的一切在域内、之外的一切在域外，成对的越界臂因此仍然存在
- 粗化的边界是「守一个不变式的切片」，不是任意目录

#### 2.4 `single-create` 的域写死为 token 同一性
- 它判的两件事**都不需要代码存在**：同一个 token 出现两个 `Create:`；`Create:` 晚于同一 token 的更早声明。这是计划**文本的自相矛盾**，不是对树的断言
- 它**不判**的事，明确成 Non-goal：一个文件归哪一波创建。这条只有代码落地后才可判（实现轮在自己的边界里发现文件集），故不建任何包含关系代数——切片与其内部文件是两个 token、两份声明
- 因此只需要一件事：`FileDeclarations`（`Files` 行的读者）能认出切片 token（尾 `/`），否则切片行会静默落在域外；`PathShape.pathOf` 仍不动
- 域声明要能被读到：该规则的 `checked:` 行/文案说明它判 token 同一性，不判归属

### 3. 措辞、消费面与非目标
#### 3.1 `doc-drift` 的注释订正
- `src/run/advance/pipeline.ts#docDriftOf` 的注释把比较对象写作 "the version its review bound"，实际比的是正文摘要（`line-phase.ts#driftPairOf` 对 `docBodyOf` 的结果取摘要）；改为 digest
- 条件：注释点名的对象与代码比较的对象一致——这条误称会让读者把「版本派生」误读成「漂移判定被削弱」的问题

#### 3.2 board 与账本
- board 的版本格读派生值；存量文档的抬头与历史表最新行全数一致（测量方式：逐篇比对 front-matter 与寄存器，零处不等），故渲染字节不变
- 账本记录的仍是对 `docBodyOf` 摘要：版本派生不触碰 `doc-drift` / `unchanged` 的任何一支

#### 3.3 Non-goals
- **不新增任何门，也不新增任何代理判据**（D102 / D103）：不设「任务数接近模块数」一类的相似度闸；重复判据仍由评审面承担
- **不把骨架做成填好的样本文档**：作者会留下样本文本；让填槽携带形状是更小的改动面
- **不建层级代数**：`single-create` 不判「切片内某文件归哪一波」，因为该问题只有代码可判；切片与文件是两个 token
- **接受一处机检力下移**：`Files` 粗化后，「早波只声明了切片、后波在切片内 `Create` 某文件」不再被机检发现——创建权已在切片那一行声明，而文件清单在代码不存在时本就不可判。该判定归波次评审的 Scope 轴与真实 diff
- 不改任何其它规则的语义、不改两棵树的结构、不动 `packages/kairos/skills/` 里与本相位无关的字节
- 不回写存量文档的抬头键：它们的 `version:` 留在原处（`presence` 放松后仍合法），删键只对新生成物生效
- 本相位自己的这份 spec 仍带 `version: v0.1`——它要删的那条契约在翻面之前仍然活着，这是「记录不是宣言」的一处实例

### 4. 拒绝必须交付它已知的形状
#### 4.1 `presence` 报出声明形状
- 它手里有 `element.valuePattern` 与宿主节，却只印 `missing required element: Acceptance entry`：作者只能猜。实测代价——本相位 spec 的初稿因**形状**被拒三次（标题层级 · 验收条目形状 · 历史行格数），每次都是猜的
- 修复文案带出声明形状与宿主：`missing required element: Acceptance entry — the declared shape is ^- \`-prefixed under ### Acceptance criteria`
- 这是**判据交付**，不是新判据：拒绝已经发生，改动只是让它可执行——与 #535 同一条方法论（机械面不得藏起它已知的东西），只是藏的是形状而非值

#### 4.2 占位符算未填
- 仍持有 `:::fill` 的槽按**未填**判：同一条 `presence`，不新增规则行。今天一份满是填槽的文档能过 `presence`，因为 `- \`:::fill acceptance-entry\`` 恰好满足 `^- \``
- 后果：骨架的填槽在填好之前一直算缺，作者拿到的第一份拒绝就是「还有几处没填」，而不是拖到 review 轮才暴露
- 措辞上如实：这**不是**「文档还没写完」这条新判据，是把「有值」判对

#### 4.3 填槽自带形状
- 骨架的填槽把形状带在身上：验收条目发 `- \`:::fill subject\` — :::fill claim`，历史行照旧整行四列发出，节标题照旧生成的 rank。**填字不毁形**
- 不把骨架做成一份填好的样本文档：作者会留下样本文本，而填槽携带形状的改动面更小、可判性更强

### Acceptance criteria

- `version`（①）追加一条历史行而不抬抬头 ⇒ 派发零拒绝（改前被拒），`docFacts` 与 board 读历史表最新行（成对：把抬头抬到最新行 ⇒ 渲染字节不变）
- `Lineage`（②）历史表无版本行 ⇒ 版本读抬头声明（成对：有版本行时抬头被忽略）
- `rules`（③）两条规则零残座：规则表无其 id、无其导出类、夹具两格已删；且 `change-history-version-unique` 与 `change-history-newest-last` 各自仍可红
- `presence`（④）骨架不再发 `version:` 键，注册表四处 `presence` 读作 `optional`；新生成的三种文档过 `presence` 且版本格非空
- `single-create`（⑤）切片 token 进入判域（成对：改前判成非路径 ⇒ 零判）；同一 token 双 `Create`（文件与切片各一臂）⇒ 报；早波声明切片 + 后波在切片内声明文件 ⇒ **零拒绝**（域外，成对：把后波改成同一切片 token 的 `Create` ⇒ 报）；`Create` 晚于同一 token 的更早声明 ⇒ 报
- `Files`（⑥）存量文档的目录形态零处（测量方式：扫 plans 的 `Files` 行尾 `/`，零命中）⇒ 切片语义对它们等价于精确匹配，全量 `doc-contract` 零拒绝
- `Consumes`（⑦）`Consumes`/`Produces` 只点入口的 plan 零新增机检面；计划骨架的例子与 `cdd-plan` 的指导同批改准，两处措辞不各说一套
- `RULE_REGISTRY`（⑧）规则表行数只减不增：本相位净减两行，`single-create` 的切片面是同一条规则的读法扩张，不新增行
- `validate`（⑨）`pnpm run validate` exit 0；changeset：`cdd-engine` minor + `kairos` minor
- `presence`（⑩）拿一条无代码段开头的验收条目（形如本 spec 初稿的 `- ① …`）⇒ 拒，且报文含声明形状与宿主节；改成声明形状 ⇒ 零拒绝（成对）
- `:::fill`（⑪）留一处未填的槽 ⇒ 该元素计为未填并被拒；填好 ⇒ 零拒绝（成对；同一条规则，规则行数不变）
- `skeleton`（⑫）按新骨架逐槽填写得到的 phase-spec 一次过 `doc-contract`（成对：把一处填槽的形状改坏 ⇒ 拒）
## Constraints

- 一处一读：版本的血缘读只此一份实现；两份读入口（原文 / 已解析表）可以并存，第二套版本比较不可以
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