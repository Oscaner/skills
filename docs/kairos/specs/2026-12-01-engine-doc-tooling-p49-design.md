---
title: 'kairos 自己拥有文档写作纪律（P49 · 撤上游文体 · 一份注册表 · 一条上游）'
doc-type: phase-spec
date: 2026-12-01
slug: 2026-12-01-engine-doc-tooling-p49
program: 2026-10-10-engine-doc-tooling
author: Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-01）
---

## Design

判据一句话：**一个上游 import 只有在不与引擎的可生成骨架争同一个位置时才可留。** 一份可生成的骨架优于一份被描述的形状——前者可判、可漂移检测，后者只能靠读。本相位撤掉三个与之争位的 import，把它们真正值钱的东西搬进我们自己的一处注册表，并把 superpowers 从安装契约里整块删除。

判据的第二半同样重要：**撤 import 不等于自己重写一份文体。** 撤掉之后新增的每一条，都必须比被撤掉的那一条更薄——命令式一句、无检查者、指 id 不复述。若撤掉一份 200 行的上游文体，换回一份 200 行的自有文体，本相位就只是换了作者。

### 1. 四个 import 的处置

#### 1.1 被撤的是「教文体」的那两个半

`superpowers:brainstorming` 在 `cdd-spec-writer` 与 `cdd-design` 各被 import 一次，`superpowers:writing-plans` 在 `cdd-plan` 被 import 一次。三者都在教一件事：**一份文档长什么样、按什么顺序长**。而引擎对同一件事已有可生成的答案——`docs/identity/registry.ts` 的登记表派生出骨架，`skeleton get` 发出来，`cdd-spec-writer` 的 `author-spec` 节点明写「structure stays as generated」。同一个位置上有两个作者，其中一个只能被判失。

`mattpocock-skills:grilling` 不被撤：它教的是**对抗式收敛**（一问一答、决策树、前沿），既不产文档也不定形状，与骨架不争位。

#### 1.2 `finishing-a-development-branch` 按判据本可留，按用户裁定撤

核其实体：它是 **Git 流程**——验测试 → 探环境 → 摆菜单 → 执行 → 清理。它不教文档文体，按 1.1 的判据不与骨架争位，**本可留**。

用户裁定撤，理由是「少一个上游更干净」。这个理由比判据更上位：判据判的是「能不能留」，而依赖拓扑是另一个问题——**一条上游比「一条上游加一个只为一件事存在的第二上游」更容易被消费者信任**。于是本相位第一次让 kairos 自己拥有 Git 收尾菜单（§4），并让 superpowers 从安装契约里整块消失（§6.2）。

#### 1.3 撤完之后的上游是一条

`env/process/host.ts#REF_KEYS` 今天登记十二项：superpowers 三个、mattpocock 三个、kairos 自己的技能各一。撤完之后 superpowers 侧零键，mattpocock 侧三个（`implement` · `code-review` · `grilling`）加本相位新增的一个（`pr`，§4.3），kairos 侧无一变化。

**kairos 从此只依赖一条上游。** 这句话不是修辞：`env/provision/plugins.ts` 的上游登记表里，superpowers 那一项整块删除（不是注释掉），`cdd init` 只装 kairos 与 mattpocock-skills。

### 2. 一份注册表，8 → 12 行

#### 2.1 四条新纪律

`docs/identity/skill-anatomy.ts#SELF_REVIEW_OBLIGATIONS` 今天八行，每行 `{ id, question, body }`。本相位增四条，**命令式一句、至多一句后果、无检查者**：

| id | `question`（短标题，与既有八行同形） | `body`（英文，命令式一句 + 至多一句后果，逐字） |
|---|---|---|
| `alternatives-before-design` | `Alternatives before design` | `State at least two rejected approaches and why each one fails before you write the first design — a first draft carrying a single approach counts as undiverged.` |
| `facets-before-filling` | `Facets before filling` | ``List all four faces before filling any of them: `Files`, `Steps`, `Acceptance`, and `Consumes`/`Produces`.`` |
| `count-is-not-identity` | `A count is not an identity` | `Do not write a count where a type or a set can name the same fact — a count as a step in the sentence is allowed, a count as the identity of the thing is not.` |
| `one-todo-per-sentence` | `One todo per sentence` | `Split a sentence that carries two todos — a reader acting on it can only finish one of them.` |

两栏各归其字段：第一栏是注册表的 `question`（短标题，与既有八行走同一形状），第二栏是 `body`，逐字照上表写。**两栏都是英文**——这个字段住在 `packages/cdd-engine/src/docs/identity/skill-anatomy.ts`、由 `docs/index.ts` 再导出并随包发布，既有八行是英文命令句，它不属于 `docs/kairos/**` 的内部中文材料，中文只在本节充当理由。**「命令式一句 + 至多一句后果」是既有八行的形状**（`Run the command and read its whole output before claiming completion — …`），注册表里没有「一问」那一栏。**后果半句是故意保留的**——它是护栏，不是装饰：`counts as undiverged` 正是 #558 记下的失效点，删掉它，这条纪律就只剩一个没有判据的命令。

四条都不是新判据，而是**已有纪律在写作面的展开**：`count-is-not-identity` 是 `field-provenance` 第二半（「描述一组行或一个形状的注释就是那个形状的第二份副本」）在计数上的同一条；`alternatives-before-design` 是 `#558` 点名本会话失效过的那条护栏。

#### 2.2 不建第二份注册表

登记的候选六条里，**两条已经在册**：`tree-fact-checked-in-round`（「树的事实当轮核过」）与 `assertion-refutable-layer`（「不重复 spec」即 D107 的分界）。为分体裁而建第二份注册表，会在建成的当场复制两份判据——那正是 P48 `RUBRIC_RESTATEMENTS` 判据要禁的形态。

一张表也不因混体裁而不成立：`assertion-refutable-layer` 本身就是 spec/plan 的分界规则，这张表早就在判跨文档的事。

#### 2.3 节点与技能只点 id

四条新纪律的正文只住在注册表。消费面**点 id，不复述正文**。机械面按**臂**逐条点名，不写成一句总数——注册表加行会红的臂落在两个文件：

- **id 数组 pin**（`packages/kairos/tests/skill-anatomy.test.ts`）：注册表的 id 集合按相等比对，加一行即红
- **`question` 集合 pin**（`packages/kairos/tests/self-review-obligations.test.ts` 的 `QUESTION_TITLES`）：它是注册表 `question` 字段的一份手抄清单，相等臂在注册表加行时先红——四条新 `question` 标题（§2.1 表的第一栏，逐字）因此必须与注册表同批写进这份清单
- **义务块 pin**（既有 · `packages/kairos/tests/self-review-obligations.test.ts` 的模块级箭头常量 `obligationIdsOf`——**它不是 `SkillSurface` 的成员**，该类只有 `of` · `text` · `carrying` · `clauseOf`；消费它的是 `describe("P48 — the registered ids …")` 下两个 `it`）：把 `cdd-docs-review` 的义务指路清单与注册表**双向按长度**比对（`missing` / `extra` 两条集合臂，加一条从 `SELF_REVIEW_OBLIGATIONS.length` 派生的长度臂）——注册表加行而不改该文件，当场红

同一文件的**断言名**里也写着旧的个数，而它们一条都不会红：长度臂从 `SELF_REVIEW_OBLIGATIONS.length` 派生，两条集合臂只比集合、不读标题——于是注册表加行之后，那几行仍被写着「eight」的名字检查着：

- `describe("P48 — the eight ids the procedure lists are the registry's, both ways")`
- `it("lists the eight registered ids, and no id the registry does not know")`
- `it("lists eight ids, so a dropped row is named rather than absorbed")`

这些名字同批改成不写个数（`the registered ids`），或以 `SELF_REVIEW_OBLIGATIONS.length` 派生：它们不改判据，只改自己被验对象的名字，而名字是消费者读得到的那一面。

**「正文有没有被抄进技能」没有机械面**：`QUESTION_TITLES` 比的是 `question` 标题（§2.1 的两栏已把两者分开，`body` 不进这份清单），把某条 id 的 `body` 抄到指路点不会让任何一条臂红；而在散文里找某个词来判语义的规则本相位一律不建（D102）。这一半是评审面的事，由 `cdd-docs-review` 的三面判据读。于是本条的纪律分两半：**id 出现在指路点**是机械可判的一半，**正文零复述**是写作纪律。

于是 `cdd-docs-review` 的义务指路清单从八条增到十二条（**指路，不是正文**——正文仍只在 `SELF_REVIEW_OBLIGATIONS`），连带五处「eight」读数同批**删数，不改数**（照 §6.3：同一行已枚举身份，数只是它的第二处）：`description:` 行 · **Dispatch round** 段 · **Author-side self-check** 段 · **The self-check obligations** 段的段首 · invariant I1 那一句。指路清单十二条仍是那个身份的枚举面，测量是成对的两条（`grep -cE '\b(eight\|twelve)\b'` 为 0，且该清单仍十二条）。三面判据 · 七类失败目录 · 十一问 · 两种模式 · 三条负面**逐字零改动**。

四个 id 的适用面不齐，**不要求每个 id 在每个面都出现**：

| id | 除注册表正文外，在哪一处被点到 |
|---|---|
| `alternatives-before-design` | `cdd-design` 的 `run-grilling-session`（设计流入口） |
| `facets-before-filling` | `cdd-spec-writer` 与 `cdd-plan` 的写作节点 |
| `one-todo-per-sentence` | `cdd-spec-writer` 与 `cdd-plan` 的写作节点 |
| `count-is-not-identity` | 写文档的两个 writer（`cdd-spec-writer` · `cdd-plan`） |

十二个 id 同时出现在 `cdd-docs-review` 的义务指路清单里——那是 id 的清单面，不是正文的第二份。

### 3. `## Rejected approaches`：第四个 presence 值

#### 3.1 `recommended` = 骨架发 · 判据不判 · 作者可删

今天骨架只发 `required` 的槽：`docs/identity/project.ts#Projector#projectDocSkeleton` 的谓词是 `presence !== "required" ⇒ continue`。于是「骨架把它发出来让人看见」与「引擎不强制它」今天不可兼得。

新增第四个 `Presence` 值 `recommended`（`docs/identity/types.ts#Presence`）：

- `#projectDocSkeleton` 的谓词收成「`required` 或 `recommended` 才发」
- `docs/judging/invariants.ts#PresenceInvariant` **零改动**——它本来就 `presence !== "required" ⇒ continue`
- `#assertConsumed` 的完整性不变量跟着 `slots` 走，无需改动

本节的增量是引擎能力面增量，已由编排者在父程序（`docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md`）P49 行的第 ⑧ 项登记，含两处消费者可见：`schema get <type> --output skeleton` 多一节 · `schema get <type> --output json` 的每格描述里出现该取值。此处只引用该入册项，不重述其内容。

#### 3.2 进三类，不进 plan

「被否掉的方案」是**设计**的事，不是计划的事。按 `assertion-refutable-layer`：读设计即可反驳的住 spec；计划只给 spec 条件的实现落点。故 `phase-spec` · `single-spec` · `overall` 三类发出 `## Rejected approaches`；`plan` 不发。

节名不与 `single-spec` 已有的 `## Design decisions` 合并：前者是「没选的」，后者是「选了的」，两件事。

位置由登记顺序定（`section-order` 是既有判据）。三类逐类写死邻居，不用相对句——`overall` 的登记序里 `## Constraints` 在 `## Maintenance` 之前，一句「在 Maintenance 之前」会同时容下两个位置：

| doc type | 前一个邻居 | 后一个邻居 |
|---|---|---|
| `overall` | `## Boundary rules` | `## Constraints` |
| `phase-spec` | `## Design` | `## Constraints` |
| `single-spec` | `## Acceptance` | `## Constraints` |

`plan` 不发该节，故无行。

#### 3.3 它不被判空心，也不判未填

骨架对该节的发法与其余节同形：一节标题 + 一行 `:::fill`（槽名住登记表，与其他槽同一处）。由此产生三条行为，三条都是既有机制的自然结果，不是新增判据：

- 作者填了 ⇒ 绿
- 作者整节删掉 ⇒ 绿（`recommended` 不判 presence）
- 作者留着 `:::fill` 不动 ⇒ **被两个 writer 的 `run-cdd-docs-review-session` 机械尾拦下**（残留占位标记），**不是**被这一节的 presence 判据判红——没有判据读这一节

第三条界定了「可选」的确切含义：可选的是**这一节的内容**，不是那个占位标记；作者只需整节删除，不必为满足占位而编造一个被否掉的方案。

`HollowInvariant` 只判三处：overall 的三张表 · 任务块 · design 组。它不判任意 `##` 节。因此这一节既不被 `presence` 要求、也不被判空——**它存在的唯一效果是让作者看见有这个位置**。这与 D106（未填不是判据）一致：引擎保证形状，填与不填是作者的义务。

### 4. `cdd-close` 自持 Git 收尾菜单

#### 4.1 `finish?` 节点的四个选项

`finish?` 的 Do 换成我们自己的四选项：**merge**（本地合回 base，合完跑测试，绿了才删分支）· **PR**（推送 + 建 PR，正文的家见 4.3）· **keep**（什么也不做，用户自己处理）· **discard**（仅在用户**明确要求**时提供）。菜单本身与它的 gate 语义今天已经在 `cdd-close` 的字节里写着（`finish?` 的 Do 与 I3），缺的只是每项**怎么做**。

严格 typed-discard 门原样保留，并写成验收成对臂：字面 `discard`（大小写敏感、前后无空白）才落 discard 分支；任何其他输入回到菜单且**不重置**它的呈现计数；第三次仍未给 ⇒ 既有 `Z2((BLOCKED: menu exhausted))` 终端。四个选项落地时这条判据的字节仍在——它是本相位唯一会因误判而毁掉一个分支的入口。

#### 4.2 上游 Step 2 与 Step 6 整块不进

上游的 Step 2（`GIT_DIR` / `GIT_COMMON` 探测、worktree 三态菜单）与 Step 6（worktree 清理）是一台**为 worktree 服务的机器**，而 `cdd-close` 的 I1 今天写着「不许 worktree」。撤 import 之后这台机器不进来，I1 的正文删去上游指称、结论保留：**不许 worktree 是我们自己的规矩，纯赚**。

于是菜单只有一个形态（正常仓），不再有 detached-HEAD 的降级变体。

要删的是**指称**，不是一个命令字面：这个技能今天从未拼过 `git worktree` 或 `GIT_COMMON`——那台机器一直住在本相位删掉的 import 里——所以一条 `git worktree` 零命中的臂对相位前后同值，判不了任何事。能判的那条读 `upstream` 在该技能的零命中：今天的落点是 intro 那句「the imported upstream flow decides merge / PR / keep / discard」· `Z1((BLOCKED: upstream plugin missing))` 终端 · `run-cdd-close-session` 的 Do 里「**Upstream steps are not restated here.**」· I1 的「skip the upstream worktree detection block and its cleanup」·「Upstream superpowers plugin missing」Failure Modes 行，本相位后逐处消失。`git worktree` 与 `GIT_COMMON` 的零命中**保留，但降为前向护栏**：它们防的是那台机器被重新 import 进来，防不了「今天也是零」这件事。

`run-cdd-close-session` **保留**：它的前置（验测试 → 读 base）是一步真实动作，而 `closeout-backfill` 在它之后跑。Do 改写为**自己拥有**那两个前置，不再以 import 起句；`Z1((BLOCKED: upstream plugin missing))` 终端与「Upstream superpowers plugin missing」Failure Modes 行同批删除。

终端集合的这一变化已在父程序 P49 行的第 ③ 项裁定（宪章 v5.35）：`cdd-close` 的 digraph 是 `Z1` · `Z2((BLOCKED: menu exhausted))` · `K((APPROVED))` 三个终端，删 `Z1` 后剩两个，其余节点集不变。本节只引用该裁定，不重述其内容。

#### 4.3 PR 正文的家交给 `mattpocock-skills:pr`，I2 拆半

I2 今天装两件事：**conventional commits / 无 attribution**，与 **PR 正文只用 `## Summary` + `## Test Plan`**。前半是我们的 Git 规矩、`pr` 不管；后半现在有主了。

- I2 收缩为 **Conventional Commits + No Attribution**
- PR 正文的家是 `mattpocock-skills:pr`（`## Summary` · `## Evidence` · `## Merge Danger`），`REF_KEYS` 增该键
- `## Merge Danger` 的 `Door` 在这个仓有意义：`feat → develop` 是双向门，`develop → main` 是单向门
- **失败面按分支存在**（成对臂，验收见下）：缺 `mattpocock-skills` 的环境里菜单选中 PR ⇒ 该分支报出可读的缺失；菜单未选 PR ⇒ 整条收尾流程不因该引用受任何影响，`close-issues` 照常走完
- **引用形与仓里其余上游引用一致**：这个键被引擎当成 import 那一类（它在 `REF_KEYS` 里、由派发前的 `skill-ref` 站点解析），所以散文也必须用一个**动词**带出它，不能用一个介词（`authored under` 可被读成「以它的风格」，而「风格」正是本相位撤掉上游的理由）。要发布的整句是一个 code span、逐字如下——键带前导斜杠（与仓里其余上游引用同形），括号里的方言注记属于这句，与 `Import `/kairos:cdd-docs-review`（pi：/skill:cdd-docs-review）` 同形：`` author its body by importing `/mattpocock-skills:pr`（pi：/skill:pr） and following that template ``。**同一个动词，不建节点**：import 节点的形状只为「整个节点就是那次 import」而设，而 `finish?` 是四选项菜单加自己的门。**在 `packages/kairos/skills/**` 的上游引用里，`pr` 是唯一一个「坐在一个站的一项动作的正文里」而不是「一个节点的整个动作」的那一个**，所以这条形只有它能试出来：`run-grilling-session` 的 Do 里那处 `import `/mattpocock-skills:grilling`` 按 §5.4 的字段法同样不是 import 节点（名字不带技能、Read 不是 `nothing before the import`），但那处 import 就是那个节点的整个动作，而 PR 只是 `finish?` 四选项里的一项

### 5. 撤 import 之后三个流的前段

#### 5.1 删三个 import 节点

树上有**三处** import 上游文体技能，不是两处。三处的主体都是「import 上游，让它 land 设计上下文」，逐处写清删除后的落点：

| 技能 | 被删的节点 | 落点 |
|---|---|---|
| `cdd-design` | `run-cdd-design-session` | 根由 `explore-context` 承接——它本来就在做侦察，侦察出的上下文就是它下游要读的东西 |
| `cdd-spec-writer` | `run-writing-spec-session` | 根由 `author-spec` 承接：**Read** 只替换 `session output` 那一条子句、其余原样保留——新值为 `the design decisions landed in this session + the target's structural contract (phase-spec/overall variants also read the parent overall)`（前半的来处：派发时来自 `cdd-design` 的 grilling，独立调用时来自用户请求本身），**Do** 首句由「from the session output」改为「from the design decisions landed in this session」，**Fail** 首句由「Session output unusable」改为「the landed design decisions unusable or write error → BLOCKED (missing design input)」——节点的失败面必须与它的 **Read** 指同一个东西，而它今天点名的 `session output` 由本相位删掉的那个节点生产，别处不再有；Read/正文一致的另半个理由：本节点的 Do 仍要走「Per the target variant」那张表、在 phase-spec 变体上读父 overall 的四张表，所以 `the target's structural contract` 与父 overall 那半句随 `session output` 一起走就把输入面拓宽成了只剩一件；并承接目标即会话参数那半句（它选 schema target、scope gates 与 handoff） |
| `cdd-plan` | `run-cdd-plan-session` | 根由 `backfill-design` 承接，并**吸收那份草稿**：**Do** 改为「读批准的规格 → 起草计划 → 把草稿对回设计 → 有实质漂移就先回填设计」，**Read** 改为「批准的规格 + 本次会话落地的设计决策」；`author-plan` 不动 |

删掉节点不能留下一个没人生产的输入：三个流的根**各自生产**它下游要读的东西——`explore-context` 侦察出的上下文、`author-spec` 从本次会话设计决策写出的规格、`backfill-design` 自己起草的计划草稿——没有一个根只消费上游产物。

「目标即会话参数」这句话必须有家：`author-spec` 的 Do 里已经有「Per the target variant」的分支表（single-spec / phase-spec / overall 各自的落点与四条同步），参数的家本来就在那里；删掉节点不能让这句话跟着消失，否则整个流不再说明三种 spec 变体是怎么选出来的。

三处随行的 `Z1((BLOCKED: upstream plugin missing))` 终端与三条「Upstream superpowers plugin missing」Failure Modes 表行同批删除；三个 digraph 各自仍单根（根换到承接节点）。

D29 的 author-entry bootstrap pin 挂在 `author-spec` / `author-plan` 上（`docs/identity/skill-anatomy.ts#AnatomyAuthorBootstrap`），**与本条无交集**。

终端的增删不触碰 heading 白名单：`### ` 的严格白名单只登记节点名与四个公共节，删三个 `Z1` 终端与删三个节点都不改它。

#### 5.2 发散段落在 grilling 的入口，不另立节点

`alternatives-before-design` 是**会话里的动作**，不是流程里的节点：`cdd-design` 的 `run-grilling-session` 在其 Do 里加一句「进前沿之前先摆二至三个方案与各自死因」，点该 id，不复述其正文。`cdd-spec-writer` 被派发时设计已由上游会话落地，故其前段不需要这条。

#### 5.3 上游没有可替代的

调研五份 mattpocock 技能：`wayfinder`（跨会话 decision tickets 上 issue tracker）· `to-spec`（把当前对话综合成 spec **并发布到 issue tracker**，明确 no interview）· `research`（外部资料）· `grill-with-docs`（访谈 + 产 ADR/glossary）· `handoff`（压缩成交接文档）。**没有一份的职责是「land 设计上下文」**；最接近的 `to-spec` 与我们的 `cdd-spec-writer` 同位置，接进来就是本相位要治的竞争。故不接。

#### 5.4 `self-review` 改写成 import 节点：同一个形状，换一个所有者

**与 §5.1 不矛盾。** §5.1 删的是 import **上游文体技能**的节点；本条建的是 import **我们自己的程序**的节点。机制留用，对象换主人。

P48 把两个 writer 的 `self-review` 指向了 `kairos:cdd-docs-review`，但**节点形状没跟着换**：它仍是一个自持五问的节点，import 写在 Do 的最后一句、机械尾之后。于是执行者读完五问就停——**本相位就是如此**：五问跑完，程序没有 import。

这个缺陷能活过 P48，因为**那条 pin 读的是「在场」，而缺陷在「首要」**：`packages/kairos/tests/self-review-obligations.test.ts` 的 `SELF_REVIEW_IMPORTERS` 与 `nodeOf(…, "self-review")` 断言该节点里两个拼写的 import **都在**——它一直是绿的，而节点把那份 import 放在了从属位置。一条判「名字在不在」的 pin，不是一条判「动作是不是主体」的 pin。

两个 writer 里该节点因此按 **import 节点的形状**自持——形状按字段判，**不按既有节点的个数判**：§5.1 删的是 `run-cdd-design-session` · `run-writing-spec-session` · `run-cdd-plan-session` 三个上游文体 import 节点，§4.2 让 `run-cdd-close-session` 由 import 起句改成自持，本相位之后每个 writer 里以 import 起句的节点只剩这一个。

四个字段逐条落到本节点：

| 面 | 改后 |
|---|---|
| 节点名 | `run-cdd-docs-review-session` —— **名字里带它 import 的技能**，这是 import 节点的识别特征 |
| **Do** | Import `/kairos:cdd-docs-review`（pi：`/skill:cdd-docs-review`） and run its author-side self-check mode; it lands the self-check verdict —— 再加本变体的补充：五问与机械尾 |
| **Read** | `nothing before the import` —— 本字段的形态，不依某个既有节点取例 |
| **Exit** | verdict landed → `commit-spec` |
| **Fail** | 目标技能缺失 → `BLOCKED (install kairos — see the kairos README's installation table)`；原有的「需上游设计输入才可解的缺陷」保留为第二条 |

**五问不搬走**（P48 v5.28 已裁：类型特有——规格问「下游能不能不猜」，计划问「每步是否只决定一件事」，塞进技能会让技能长成互相打架的两半）。它们从「节点的主体」降为「本变体的补充」，仍逐字留在节点里。

**「本变体的补充」是两半，不是一半：五问与机械尾。** 机械尾是既有那一条——零残留 `:::fill` 标记、链接锚点之外零尖括号字面——同样逐字留在节点里、同样排在 import 之后。少了它，§3.3 的第三条行为就没有落点（作者留着 `:::fill` 不动 ⇒ 由两个 writer 的这个尾拦下），而全仓没有第二个判据读残留占位：doc-contract 只判形状不判填（D106），`ResidueInvariant` 只判 `conditional` 家的槽。

改名面按**字段**点名，两份文件同形，随同一次写入改准：

| 文件 | 三处同名物（按字段） |
|---|---|
| `cdd-spec-writer` | digraph 的矩形标签 `S[self-review]` · `author-spec` 的 **Exit** 目标 `self-review` · `### ` 标题 `self-review` |
| `cdd-plan` | digraph 的矩形标签 `S[self-review]` · `author-plan` 的 **Exit** 目标 `self-review` · `### ` 标题 `self-review` |

漏改各有机械后果：漏改标签 ⇒ `packages/kairos/tests/skill-anatomy.test.ts` 的 anatomy 检查逐份红两条臂（`dangling node without a ### node definition` 与 `orphan ### section with no digraph node`）；漏改 **Exit** ⇒ 该 writer 的作者节点路由到一个不再存在的名字。测试侧那一处是 `packages/kairos/tests/self-review-obligations.test.ts` 的节点名字面——`SELF_REVIEW_IMPORTERS` 名单与 `nodeOf(…, "self-review")` 的第二个实参——同批改准后仍绿。

**不新增判据**：判「指路句是不是主句」要读句子，而「在散文里找某个词」的规则被禁止——这条归评审面。

### 6. 站点、安装契约、可解析

#### 6.1 站点按种类枚举，`description:` 在最前面

四份 `SKILL.md` 里 `superpowers` 的出现不止 Do 与 Fail。清单按**种类**枚举，不写总数：`description:` · **Do** · **Fail** · Failure Modes 表行。逐份实测：`cdd-close` 三处，`cdd-design` / `cdd-plan` / `cdd-spec-writer` 各四处（`cdd-close` 无独立 `Fail` 行，故四份不同形）。

digraph 里的 `Z1((BLOCKED: upstream plugin missing))` 终端**不含该字面**，因此不在这份清单里：它随 §4.2 与 §5.1 一并删除，两份清单不重叠。

而**四份的 `description:` 都带 import** —— 它是技能清单里**每次会话都进入上下文**的那一处（探针实测其措辞能左右模型对技能内容的回答；具体注入通道本相位不判，只判它随包发布）。撤 import 而不改它，等于在每个消费者的每个会话里留一句指向已撤技能的话，而那个技能已不在安装表里。故 6.1 的清单把 `description:` 放在第一位。

#### 6.2 `cdd init` 收成一条上游

`env/provision/plugins.ts` 的上游登记里，superpowers 那一项整块删除。同一个事实在消费面上各有一处，逐面枚举、同批改准：

- **`packages/kairos/README.md` 与 `.zh-CN.md`**：安装表首句（「kairos 与它的两个上游」→ 一个）· 表内 `| superpowers | … |` 行两语各删 · 按行数指面的那句「the first three rows below are that install contract」→ 前两行（zh「下表前三行」同改）· 推荐档说明里 `--include-recommends` 那句「installs them beside the core three」（zh「会把它们连同核心三行一起装上」）→ `core two`（zh「核心两行」）。最后一处是同页的第三个说法，漏掉它，收口后的页面就一边把安装契约写成两行、一边说推荐档装在核心三行旁边。而推荐档那一句「The six rows after them」/「其后六行」**不改**：删掉的那一行不在推荐档里，故那个数不动
- **根 `README.md` 与 `README.zh-CN.md`**：首句那条活计数「`cdd init` installs three plugins」改写为不写个数（zh「按序安装三个插件」同改）· 表内 `| **superpowers** | Upstream — obra/superpowers |` 行两语各删
- **`AGENTS.md`**：上游那句从两个上游、两个引用家族收窄为一个上游、一个引用家族
- **图源 `docs/diagrams/src/architecture.en.json` 与 `architecture.zh-CN.json`**：上游节点的 `"sublabel": "superpowers · mattpocock"` 重标为一个上游，并由 `pnpm run emit` 同批重生 HTML——`emit:check` 是这道门
- **`scripts/emit.ts`** 的 marketplace 描述

`init` 的 help 字节不在该清单里，且不随本相位变：`surface/commands/declare.ts#CLI_COMMANDS` 的 `init` 行只声明「install or update the kairos plugin set for a harness」（无计数、无上游名），它声明的旗标（`--harness` · `--update` · `--include-recommends`）同样不含二者；一次运行印出的步数由 `InitRenderer#summaryOf` 从收到的 `ProvisionStep` 派生，删掉 superpowers 行后这个数自行跟随，无需手改。

同一事实的每一处必须同批改准：只改首句而留下表行，同一页相邻两行自相矛盾；只删表行而不改指面句，那句话指向的仍是已删的行；只改图源而不重生，发布出去的页面仍画着两个上游。

**同页一致与两语一致是两条臂，不能互相代替。** 同一页上凡出现这个计数的语句，收口后要么都不写个数、要么写同一个——而两语一致判的是 en 与 zh 两份镜像彼此相符，两份镜像完全可以一起写错同一个数（这一处就是：两语都写三，所以它们彼此一致，却都与上表不一致）。

**这是消费者可见的安装契约变更，而它的字节落在两个包里**；按 D74 各取 minor 的下限，changeset 正文各写自己的面与迁移面（已装 superpowers 的消费者无需卸载，残留无害）：

- `cdd-engine` **minor** —— 安装契约本体与已登记的能力面增量：`env/provision/plugins.ts` 的 superpowers 行退场 · `env/process/host.ts#REF_KEYS` 的三键退场与 `mattpocock-skills:pr` 入册 · `docs/identity/types.ts#Presence` 的第四值 `recommended` 与其骨架投影 · `run/gate/preflight.ts` 的 `skill-ref` 站点
- `kairos` **minor** —— 技能流面：四份 `SKILL.md` 的节点删除与 `run-cdd-docs-review-session` 改写 · 四份 `description:` · `cdd-close` 的自持菜单 · 安装表 · `cdd-dev` 的第七行不变量

没被点名的包不发版：只写 `kairos` 一条，上面那些引擎字节变化与能力面增量就一个版本都不出。

#### 6.3 可解析：派发前拒绝 + 探针派发

P48 实测：28 轮派发的前缀解析到空，全程**无红、无提示、无拒绝**——「名字在 prompt 里」不等于「程序被应用」。本相位删三个引用键并改安装契约，故这条缺陷必须在此收口，不留给 #559 的待决。

判据的操作定义采**安装坐标**：引擎不假装知道每个 harness 的技能发现根，但它知道自己把哪个包装到了哪里（`env/provision/plugins.ts` 的登记）。`REF_KEYS` 的每个键因此可被归到一个安装项上。

落地如下：

- **新增一个 `checked:` 站点 `skill-ref`**：它在 `run/gate/preflight.ts#PreFlightGateName` 的闭集里登记（`PRE_FLIGHT_GATE_NAMES` 是同一个集合的运行时同伴），与既有的 `no-host` · `carrier` · `dispatch-input` · `artifact` 同形；键解析不到安装项 ⇒ `refused: skill-ref`，派发不发生。`surface/render/route.ts#RouteRenderer#rowWord` 是对该闭集的**穷尽读**，故新加一行不命名它的词就编译不过——加行不能静默。`checked:` 的行集由 `run/gate/preflight.ts#rowsOf` 逐面派生（plan 派发、wave、branch 与文档派发各不相同），故这里只写站点身份，不写序数也不写总数
- **散文面的站点计数同批删除，不是把「四」改成「五」**：`PreFlightGateName` 是 union 加一个运行时数组，`RouteRenderer#rowWord` 的穷尽读只保证**新值必须被命名**，不保证**旧计数必须被改**——引擎里「the four (pre-)dispatch stations」这一族说法分散在 `run/gate/preflight.ts`（含它的不变量头与 `vet` 的文档）、`run/advance/reads.ts`、`run/advance/next.ts`、`run/advance/lifecycle.ts`、`run/index.ts`、`surface/words/words.ts`、`run/gate/__tests__/gate.test.ts` 与 `surface/words/__tests__/words.test.ts`，`pnpm run validate` 全绿也读不到它们。改法是**删数**：这些句子的同一行已经枚举了成员（`no-host` · `carrier` · `dispatch-input` · `artifact`），数在那里只是身份的重复；逐面的行数拼写（`a plan dispatch nine` 一族）同为活计数、没有面派生——`rowsOf` 才是那个从面派生的生产者，散文不抄它。这是本相位 `count-is-not-identity` 的第一次自我应用
- **静态臂**：派发前印出 `skill-ref` 且该键已解析；未解析的键 ⇒ `refused: skill-ref`，派发不发生（其成对臂即 `REF_KEYS` 那条「喂一个不存在的键」）
- **动态臂（探针派发，不是 review 轮）**：以 `/skill:` 前缀对 `cdd-docs-review` 派发一次，问题只可能由该技能的正文作答——问「同一事实的第二处是哪几类」；答案须同时含 `bilingual README pair` 与 `doc comment` 两个正文独有 token（该技能的 `description:` 不含它们）。只看文本命中即判，不看它有没有自称用了哪个技能。`--dry-run` 不算：它从不派发子进程，只能印预览

### 7. 新纪律：需求先落文档，再落树（`cdd-dev` 的 I7）

这条纪律的裁定由父程序持有：决策 **D109**（判据 · 面域 · 落成什么 · 读者 · 落点 · 为什么它必须是纪律而不是提示）与它的历史行。**一条规则一个家**：裁定住 D109，本节只持有 D109 承载不了的那半——§7.1 的「为什么它落在 I4 与 I5 之间那一格」（D109 的判据句答「是什么」，它那句 why 答「为什么不能只写进技能」，都不答这一格为什么是一条独立的不变量、而不是给回填添第三类、也不是流程上的又一个节点）· §7.2 每一行违规形状的**为什么可判**与判它要读什么（D109 的读者行点的是面，不是读法）· §7.3 要发布的那一整行英文正文（消费面字节，裁定是材料）· §7.4 相位重开之后的证据重落 · 本节自己的验收。两处在同一件事上读起来不一致时**以 D109 为准**，「为什么」这一半也在射程内——§7.1 只展开位置并逐条指向 D109，不复制它的理由；只有 §7.2 的读法与 §7.4 的证据重落是 D109 不载的那半。账与工作分工也不同：裁定与历史行由父程序的回填承接（编排者落），计划与它的派发波次承本节的工作。

#### 7.1 它落在 I4 与 I5 之间那一格

`cdd-dev` 已有 I1–I6。其中 I5（Mid-Flight Backfill）管的是**文档**的回填时机（立即落地 · 独立提交 · 干净后再续 · 续上时带内审计），I4（No Controller Bypass）管的是**控制流**不许手写。**两者之间空着一格**：一条**用户在相位进行中提出的需求**属于哪一类？

它既不能挂进 I5，也不能挂进 I4。I5 的四步序管的是**一次文档回填怎么落地**，四步都在文档已经改完之后——补一步「先有文档」改不了这件事，因为这里要判的是**树与文档谁先动**，那一步在回填开始之前。I4 管的是实现必须经派发，而这条需求要的是一句顺序（先写文档），不是又一道控制流：它连一次派发都还没有。

**为什么这件事必须是纪律而不是一句提示，D109 已经写好**——先改树的提交让本该判它的那一轮没有 diff 可读，而没有被任何一轮判过的改动，与没人写过的改动无从区分。本节不复制那段理由，只补位置这一半：它坐在 I4 与 I5 之间，是两条都够不到的那一格——不是给回填添第三类，也不是流程上的又一个节点。

于是它只能作一条独立的不变量立住，并带一条可判的形状：**需求先住进 spec 与 plan，树只经由 `next:` 派生的一批派发而变。**

#### 7.2 判据是可判的形状，不是态度

这一条之所以能写成不变量，是因为它判的是**先后**，不是意图：

| 违规的形状 | 为什么可判 | 谁读 |
|---|---|---|
| 先改树、后补文档（文档的组与任务里那件事的提交，晚于动过 `Files` 面路径的提交） | 顺序在提交图上是可见的 | plan / spec 评审（读者行见 D109）；本节只补读法：`git log --follow` 该文档，并列出动过 `Files` 面各路径的提交——比「组与任务出现的那一次提交」与「那些路径最后一次被动的提交」，前者晚于后者即为违规；行里引了 sha 时，同一次比较再加上那条 sha |
| 需求改了树而 spec 没有对应的组／条目，或 plan 没有对应的任务 | spec 的正文里找不到这件事而树上有它的字节；那一批派发的 `Files` 面里没有那个文件 | 分支终审读树对文档，plan / spec 评审读 `Files` 面与 spec 的组（读者行见 D109） |

成对的正形：**一份需求进来 ⇒ spec 多一段或一条、plan 多一个任务（或既有任务的一条验收）⇒ implement 轮产出那个 diff ⇒ 波次评审判它。** 四步的顺序本身就是判据。

正形那一步的读者是**波次评审**——它读的是派发出的 diff。违规形状按构造不产出波次，所以表里每一行各自点名读它的那一面，波次评审只读正形那一步。

#### 7.3 它落在 `cdd-dev` 的不变量表里

新增一行（英文，与既有六行同形）。下面引的是**单元格正文**；id 住在表的第一格，换进表时补上 `| I7 | ` 前缀：

> **Requirement lands in the documents first** — a requirement the user adds or adjusts, whether the phase is in flight or already closed, never enters the tree directly: it is written into the current phase's spec (the design face) and plan (a new task, or the acceptance of an existing one), and the tree changes only through the wave a `next:`-derived dispatch produces. A commit that changes shipped surface for a user-raised requirement before those two documents have said it violates this invariant: that change has no wave to judge it, and where the face is already closed no round reads it either — and a change no round judged is indistinguishable from one nobody wrote.

The row therefore reads `| I7 | **Requirement lands in the documents first** — … |`, the shape the existing six keep: the id in the first cell, only the name in bold.

**不写相位号、不写程序历史**：`packages/kairos/skills/**` 是消费面，理由只能以通用原理陈述。

#### 7.4 已经闭合的相位

本相位自己就是这个难例：两条需求都在两格 `✔ Done` 之后才进来（收口后的第 76 条 finding、以及本节所在的这条纪律）。所以这一格的面域、落成形态与读者都在 D109 里写死，读者不必猜：**见 D109**，本节不另立第二份。本节只补 D109 没有的那半——相位重开之后的**证据重落**：两份文档一变，`doc-drift` 重开文档面、此后与别的改动同路（那是 D109 的路由）；而相位在两格仍写 `✔ Done` 时，收口要把证据重新落一次——本次改动之前的证据早于它，替它作不了证。

### Acceptance criteria

- `packages/kairos/skills/*/SKILL.md` — 四份共零 `superpowers` 命中，**`description:` 在内**（成对：新引用 `mattpocock-skills:pr` 在册且可解析）
- `docs/identity/skill-anatomy.ts#SELF_REVIEW_OBLIGATIONS` — 十二行，`question` 集合 pin 绿（成对：删掉一行即红）
- `packages/kairos/tests/self-review-obligations.test.ts` — 断言名不再写个数：`the eight registered ids` 一族改成 `the registered ids`，或以 `SELF_REVIEW_OBLIGATIONS.length` 派生（成对：把长度臂改成字面 `8` 去「对齐标题」⇒ 掉一行时不再红，本条不许这种对齐）
- `packages/kairos/skills/cdd-docs-review/SKILL.md` — 义务指路清单十二条，与注册表双向等长（成对：给注册表加一行而不改本文件 ⇒ `obligationIdsOf` 的 missing/extra 与长度两条臂同时红）
- `packages/kairos/skills/cdd-docs-review/SKILL.md` — 该文件的 diff 只落在指路清单与五处「eight」读数的**删数**（`description:` · **Dispatch round** · **Author-side self-check** · **The self-check obligations** 段首 · invariant I1 一句），删法照 §6.3（同一行已枚举身份，数只是它的第二处）；三面判据 · 七类失败目录 · 十一问 · 两种模式 · 三条负面的字节 diff 为空（成对：那五处删数后 `grep -c eight` 与 `grep -c twelve` 各为 0 而指路清单仍十二条、判据面与失败目录的字节零变化）
- 四条新纪律各至少一处被点到 id，适用面按 §2.3 的表逐行读出（成对：注册表加一行而不改 `packages/kairos/tests/skill-anatomy.test.ts` 与 `QUESTION_TITLES` ⇒ 两条相等臂同时红）。正文零复述没有机械臂，归评审面读
- `docs/identity/types.ts#Presence` — `recommended` 在闭集里，且三类文档的骨架发出 `## Rejected approaches`，发的是「节标题 + 一行 `:::fill`」（成对：`plan` 不发；整节删掉 ⇒ 零拒绝；留着 `:::fill` 不动 ⇒ 被两个 writer 的 `run-cdd-docs-review-session` 机械尾拦下，而 presence 判据不读这一节）
- `docs/identity/project.ts#Projector` — 投影谓词发 `required` 与 `recommended`（成对：`conditional` 仍不发）
- `docs/judging/invariants.ts#PresenceInvariant` — 零改动即放过 `recommended`（成对：删掉一个 `required` 节仍红）
- `packages/kairos/skills/cdd-close/SKILL.md` — `finish?` 的四选项齐备；`upstream` 在该技能零命中——intro 那句 · `Z1` 终端 · `run-cdd-close-session` 的 Do 里那句 · I1 的正文 ·「Upstream superpowers plugin missing」表行逐处消失（成对：这几处先按今天的树读出来，收口后逐处零命中，而 I1 的结论「不许 worktree」仍在）；`git worktree` 与 `GIT_COMMON` 的零命中同时保留，但标为**同值臂**——今天已是零，只防那台机器被重新 import，判不了相位前后
- `packages/kairos/skills/cdd-close/SKILL.md` — 严格 typed-discard 门仍在：字面 `discard`（大小写敏感、前后无空白）才落 discard 分支，其他输入回菜单且不重置计数，第三次 ⇒ 既有 `Z2((BLOCKED: menu exhausted))`（成对：非用户明确要求的 discard ⇒ 拒）
- `packages/kairos/skills/cdd-close/SKILL.md` — `run-cdd-close-session` 的 Do 不再以 import 起句，两个前置（验测试 → 读 base）由它自己拥有，`Z1` 终端与该 Failure Modes 行零残座（成对：两个 `run-cdd-docs-review-session` 的 Do 仍以 import 起句、Read 为 `nothing before the import`）
- `packages/kairos/skills/cdd-close/SKILL.md` — I2 只剩提交规范与无 attribution（成对：PR 正文两节的字节零残留）
- `packages/kairos/skills/cdd-close/SKILL.md` — 缺 `mattpocock-skills` 的环境里菜单选中 PR ⇒ 该分支报出可读的缺失，且 `close-issues` 照常走完（成对：菜单未选 PR ⇒ 整条收尾流程不因该引用受任何影响）
- `env/process/host.ts#REF_KEYS` — superpowers 三键零残留 · `mattpocock-skills:pr` 在册（成对：喂一个不存在的键 ⇒ 派发前 `refused: skill-ref`）
- `env/provision/plugins.ts` — superpowers 条目零残座（成对：缺该包的环境里 `cdd init` 仍成功，且只装 kairos 与 mattpocock-skills）
- **静态臂** — 派发前的 `checked:` 印出 `skill-ref` 且已解析（成对：未解析的键 ⇒ `refused: skill-ref`，派发不发生）
- `packages/cdd-engine/src` 的源码里，站点计数的那些拼写**字面零命中**：`grep -rn "the four.*station" packages/cdd-engine/src` 与 `grep -rn "plan dispatch nine" packages/cdd-engine/src` 各自无输出（成对：`run/gate/preflight.ts#PRE_FLIGHT_GATE_NAMES` 的成员枚举仍完整，`no-host` · `carrier` · `dispatch-input` · `artifact` · `skill-ref` 逐个在册，且 `surface/render/route.ts#RouteRenderer#rowWord` 对每个成员都有词）
- **动态臂** — 一次 `/skill:cdd-docs-review` 探针派发（不是 review 轮，`--dry-run` 不算：它从不派发子进程），问「同一事实的第二处是哪几类」，答案同时含 `bilingual README pair` 与 `doc comment` 两个正文独有 token；只看文本命中，不看它是否自称用了该技能
- `packages/kairos/skills/cdd-design/SKILL.md` — `run-cdd-design-session` 与其 `Z1` 终端零残座，根由 `explore-context` 承接（成对：digraph 仍单根）
- `packages/kairos/skills/cdd-spec-writer/SKILL.md` — `run-writing-spec-session` 零残座，`author-spec` 的 Do 首句承接「目标即会话参数」且不再写「from the session output」，Read 为 `the design decisions landed in this session + the target's structural contract (phase-spec/overall variants also read the parent overall)`，即只 `session output` 一条子句退场，Fail 首句不再点名 `session output`、改指设计决策不可用或写错，D29 bootstrap 字面仍在（成对：该节点不读任何无人生产的输入 · 它的 Read 覆盖 Do 要读的每一处（含父 overall 那张表）· 它的失败面与它的 Read 指同一个东西）
- `packages/kairos/skills/cdd-plan/SKILL.md` — `run-cdd-plan-session` 与其 `Z1` 终端零残座，根为 `backfill-design`，它自己起草计划草稿并在其后回填设计，Read 不再指一个无人产出的 landed plan draft（成对：digraph 仍单根）
- 三处随行的 `Z1((BLOCKED: upstream plugin missing))` 终端与三条「Upstream superpowers plugin missing」Failure Modes 行同批删除（`cdd-design` · `cdd-spec-writer` · `cdd-plan`）（成对：四份 `SKILL.md` 零 `superpowers` 命中即为其结果）
- `packages/kairos/skills/cdd-design/SKILL.md` — `run-grilling-session` 点 `alternatives-before-design` 的 id 而不复述其正文
- `packages/kairos/skills/{cdd-spec-writer,cdd-plan}/SKILL.md` — `self-review` 逐份改名为 `run-cdd-docs-review-session`，三处同名物同批改准（digraph 矩形标签 · `author-spec` / `author-plan` 的 **Exit** 目标 · `### ` 标题），Do 以 import 起句、Read 为空、Fail 首条是 target-missing（成对：漏改标签 ⇒ anatomy 的 dangling / orphan 两臂逐份红；漏改 **Exit** ⇒ 作者节点路由到不存在的名字；五问与机械尾逐字仍在，作为本变体的补充）
- `packages/kairos/tests/self-review-obligations.test.ts` — 节点名字面与名单同批改准后仍绿（成对：把 import 从该节点删掉 ⇒ 红）
- `packages/kairos/README.md` 与 `.zh-CN.md` — 安装表首句只装一个上游 · 表内 superpowers 行两语各删 · 「the first three rows below」改为前两行 · `--include-recommends` 那句的 `core three` 改为 `core two`（zh「核心三行」→「核心两行」），推荐档那句的六行不变（成对两条臂：**同页一致**——同一页上凡出现该计数的语句，收口后要么都不写个数、要么写同一个，只改前两处而留下第三处 ⇒ 红；**两语一致**——en 与 zh 两语同改。两条臂分开，因为两语一致判的是镜像，两份镜像可以一起写错同一个数）
- `README.md` 与 `README.zh-CN.md` — 安装表首句不写插件个数 · 表内 superpowers 行两语各删（成对：两语一致）
- `AGENTS.md` — 上游那句只登记一个上游、一个引用家族（成对：`superpowers` 的引用面不再出现在该句）
- `docs/diagrams/src/architecture.{en,zh-CN}.json` — 上游节点的 `sublabel` 只列一个上游；`pnpm run emit` 同批重生 HTML 后 `pnpm run emit:check` 绿（成对：两语同批）
- `pnpm run validate` — exit 0；changeset **两条**，各点名一个包——`cdd-engine` minor（`env/provision/plugins.ts` 的 superpowers 行 · `env/process/host.ts#REF_KEYS` 三键 · `docs/identity/types.ts#Presence` 第四值与其投影 · `run/gate/preflight.ts` 的 `skill-ref` 站点）与 `kairos` minor（技能流面与四份 `description:` · `cdd-close` 自持菜单 · 安装表 · `cdd-dev` 的第七行不变量），正文各写明迁移面（成对：只写 `kairos` 一条 ⇒ 红，`cdd-engine` 的字节变了却没有账；第七行不变量在 kairos changeset 里零命中 ⇒ 一条消费面没有账）

- `packages/kairos/skills/cdd-dev/SKILL.md` — `## Invariants` 恰七行，该行读作 `| I7 | **Requirement lands in the documents first** — … |`：id 在首格、加粗的只有名字，正文与 §7.3 引的单元格正文逐字一致（成对：写成一句提示而不进表 ⇒ 表仍六行，本条不成立；该行含相位号或程序历史 ⇒ 消费面纯净被破坏）。这条纪律的账落在父程序的 **D109** 与本规格的历史行上，本节不自述它的裁定

- `packages/kairos/skills/cdd-close/SKILL.md` — PR 选项的正文逐字含 `` author its body by importing `/mattpocock-skills:pr`（pi：/skill:pr） and following that template ``（一个 code span，字节与 §4.3 给的整句相同），`authored under` 零命中；其余三处第一方引用仍是 `Import` 起句（成对：把 `mattpocock-skills:grilling` 那处改成介词形 ⇒ 该形被破坏，由评审读出）

## Constraints

- **不新增任何门**（D102）：四条新纪律是无检查者的义务；机械面只有既有的三条臂——`packages/kairos/tests/skill-anatomy.test.ts` 的 id 数组、`QUESTION_TITLES` 的 `question` 集合、`cdd-docs-review` 的义务指路清单与注册表双向等长——它们判集合，不判任何答案。正文零复述没有机械面，归评审面读
- **不为纪律建任何正则**：在散文里找某个词来确认语义主张的规则一律禁止（可被谎言满足，且收敛到被接受的措辞）
- **`cdd-docs-review` 只有一处随本相位变**：义务 id 的**指路清单**从八条增到十二条（指路，不是正文；正文只在 `SELF_REVIEW_OBLIGATIONS`），连带 `description:` · **Dispatch round** 段 · **Author-side self-check** 段 · 义务块段首 · invariant I1 这五处的「eight」读数同批**删数**（§6.3 的同一读法，不改数）；三面判据 · 七类失败目录 · 十一问 · 两种模式 · 三条负面**逐字零改动**
- **不改其它相位的存量文档**：本程序里除本相位之外的既有 spec / plan / overall 既不被判也不被回填；`## Rejected approaches` 只对**新写**的文档生效。**本相位自己的 spec 与 plan 不在这一条的射程内**——相位重开时它们就是需求要落进去的那两份文档，面域与落成形态见 D109，§7 只补「为什么」与读法
- **#559 不在本相位**：mattpocock 深度结合只登记材料，本相位只接它的一条 `pr`
- **语言政策**：`packages/kairos/skills/**`、生成的骨架与 `docs/identity/skill-anatomy.ts` 的注册表字段（`question` · `body`，随 `cdd-engine` 发布）为 English-primary；`docs/kairos/**` 的内部 spec 用中文
- **注册表的四条 `body` 逐字入字段**：§2.1 表第二栏是英文原文，实现与计划不再选语言；`question` 仍是短标题，`body` 仍是命令式一句加至多一句后果
- **一条规则一个家**：四条纪律的正文只在 `SELF_REVIEW_OBLIGATIONS`；`cdd-close` 的菜单只在该技能；引用键只读 `REF_KEYS`

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-01 | 初稿：判据 · 四个 import 的处置（两处反转）· 注册表 8→12 · 第四个 presence 值 `recommended` · `cdd-close` 自持菜单与 I2 拆半 · 两个 import 节点删除 · 引用键可解析前置 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-01） |
| v0.2 | 2026-12-01 | `self-review` 改写成 import 节点（`run-cdd-docs-review-session`）：同一形状换所有者，五问降为本变体的补充 · `REF_KEYS` 的树事实改正为十二项 · `description:` 的去处收成「进入会话上下文」（注入通道不判）· §3.2 补节的登记位置 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-01） |
| v0.3 | 2026-12-01 | 评审 r1 十条全部落稿：`cdd-docs-review` 只动义务指路清单（八增到十二）且机械面改写为两条成对臂 · 删除清单改为三处 import 节点（补 `cdd-plan` 的 `run-cdd-plan-session`，根由 `backfill-design` 承接）· 「目标即会话参数」搬进 `author-spec` 的 Do 首句 · `run-cdd-close-session` 保留并自持两个前置 · `## Rejected approaches` 逐类写死邻居、骨架体写成一节标题加一行 `:::fill` 及三条行为 · 能力面增量引父程序 P49 行第 ⑧ 项 · 四条 id 改按 (id × 面) 适用表 · 补严格 typed-discard 与 README 表行两条验收成对臂 · 站点改按种类枚举 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-01） |
| v0.4 | 2026-12-01 | 评审 r2 七条全部落稿：§5.1 三个流的根各自生产下游要读的输入（`author-spec` 的 Read/Do 改写，`backfill-design` 吸收并自己起草计划草稿，删掉「与 `explore-context` 同形」那句）· §6.2 安装契约扩成六个消费面（补根 README 两语、`AGENTS.md`、图源 `sublabel` 与 `pnpm run emit` 重生）· §2.3 机械面按臂点名并声明「正文零复述没有机械面」· §6.3 去掉行序数、只写站点身份 `skill-ref` · §4.2 引用父程序 P49 行 ③ 的终端裁定（宪章 v5.35）· §4.3 补分支局部失败面的成对臂 · 「一次真派发」拆成静态臂与探针动态臂 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-01） |
| v0.5 | 2026-12-01 | 评审 r3 四条全部落稿：§6.2 与验收末条改为**两条 changeset、各点名一个包**——`cdd-engine` minor 承安装契约本体与已登记的能力面增量，`kairos` minor 承技能流面，正文各写迁移面，成对臂是只写 `kairos` 一条即红 · §6.2 删掉「command help 的字节」一面，与父程序 P49 验收 ⑥ 对齐：`init` 的 help 字节与本相位无关，印出的步数是 `InitRenderer#summaryOf` 的派生值 · §5.4 的 import 节点改按节点名枚举（§5.1 删三个上游文体节点 · §4.2 让 `run-cdd-close-session` 自持 · 每个 writer 只剩一个以 import 起句的节点）· §5.4 的改名面按字段点名，两份文件各三处（digraph 矩形标签 · 作者节点的 **Exit** 目标 · 节点标题）加测试的节点名字面，§3.3 与 `presence` 验收里的旧名换成 `run-cdd-docs-review-session` | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-01） |
| v0.6 | 2026-12-01 | 派发前按 `cdd-docs-review` 的 author-side 模式自审（八条义务，非五问）：抓到两处三轮补丁的接缝——① §5.4 把 import 节点的四个字段写了两遍（清单一遍、表一遍），删清单留表；② §3.3 与一条验收把「留着占位标记」写成**红**，而没有任何判据读这一节，改成「被两个 writer 的 `run-cdd-docs-review-session` 机械尾拦下，presence 判据不读这一节」 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-01） |
| v0.7 | 2026-12-01 | 评审 r4 五条全部落稿：① §6.2 的 kairos README 面补上同页第三个计数说法（`--include-recommends` 那句的 `core three` 改为 `core two`），并新增一条「同页一致」成对臂与「两语一致」分开——两语一致判的是镜像，镜像可以一起写错同一个数 · ② §5.4 的「本变体的补充」写成两半：五问与机械尾，Do 行与验收格同批改口 · ③④ §2.1 的四条改为两栏表（`question` 短标题 · `body` 一问至多一句后果），形状声明从「一句身」改为「至多一句后果」，并写明后果半句故意保留、是 #558 记下的护栏；§2.3 的 `QUESTION_TITLES` 由此有了逐字来源，而「正文零机械面」仍真 · ⑤ §5.1 的 `author-spec` 补上 **Fail** 字段：不再点名本相位删掉的 `session output`，失败面与 Read 同指 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-01） |
| v0.8 | 2026-12-01 | 评审 r5 五条全部落稿：① §6.3 新增散文面站点计数的普查——`skill-ref` 入集后，引擎里「the four (pre-)dispatch stations」一族与逐面行数拼写同批**删数**而非改数（同一行已枚举成员，`rowsOf` 才是从面派生的生产者），验收是引擎源码里那些拼写字面零命中，成对臂是 `PRE_FLIGHT_GATE_NAMES` 的成员枚举完整 · ② §2.3 补上 `self-review-obligations.test.ts` 那几条写着「eight」的断言名（长度臂从 `SELF_REVIEW_OBLIGATIONS.length` 派生，永不红），改成不写个数或从长度派生 · ③ §4.2 的 worktree 臂换成 `upstream` 零命中——`git worktree` 与 `GIT_COMMON` 今天就是零，同值臂只能当重新 import 的前向护栏 · ④ §5.1 的 `author-spec` Read 只替换 `session output` 那一条子句，`the target's structural contract` 与父 overall 半句随行保留（Do 仍在读父 overall 的四张表）· ⑤ §2.1 四条新纪律的 `body` 改为英文逐字给定（字段随 `cdd-engine` 发布，与既有八行同形），形状声明改为「命令式一句 + 至多一句后果」，语言政策点名 `docs/identity/skill-anatomy.ts` | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-01） |
| v0.11 | 2026-12-02 | **交付（`cdd-close`）**：六任务三波 + 追加 Task 7 全闭合 · 分支终审第三次 0 findings · `pnpm run validate` exit 0（root 77 · kairos 133 · engine 761）· 规格线 5 轮 31 条（6B）· 计划线 8 轮 35 条（7B · 4 次 `doc-drift`）· 波次 4 轮 4 条 · 分支 3 轮 5 条 · 全相位 75 条 `rejected 0` | Oscaner M. · Claude（kairos:cdd-close · 2026-12-02） |
| v0.12 | 2026-12-02 | **收口后的第 76 条 finding（用户提出 · 非评审轮）**：`cdd-close` 的 PR 选项缺 `Import` 动词形——仓里其余上游引用都带它。修复由 **Task 8** 承接（同一个动词，不建节点；裸提交已撤销）。此条与前 75 条不同类：前 75 条是「同一事实的第二个说法」，这一条是「同一句法的第二种动词」，没有任何臂读它。`pnpm run validate` 复跑 exit 0（root 77 · kairos 133 · engine 761） | Oscaner M. · Claude（kairos:cdd-close · 2026-12-02） |
| v0.13 | 2026-12-02 | **用户新增需求（相位进行中）**：`cdd-dev` 补 **I7 — 需求先落文档，再落树**。I4 管控制流、I5 管文档回填，两者之间空着「用户提出的需求」：它落进树的那一刻没有任何一轮评审见过它。§7 给判据（先后的可判形状）与逐字正文；`packages/kairos/skills/**` 是消费面，故正文只用通用原理，不带相位号与程序历史 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-02） |
| v0.14 | 2026-12-02 | **规格评审 r6 六条全部落稿**（其中 W1 的裁定已由编排者先落在父程序：决策 **D109** · P49 行第 ⑨ 项 · 历史行 v5.39）：§7 开头增一句只指路 D109 的账句，并写清账与工作的分工——裁定与历史行走父程序回填，计划与波次承工作 · 新增 §7.4「已经闭合的相位」：`mid-phase` 与已闭合同域且两格 `✔ Done` 之后进来的需求重开相位 · spec 先 plan 后 · 落成 `## Design` 下的一个组而不是一行 `## Change history`（v0.12 那一行写了修复而无设计面，因此不算写进设计面）· `doc-drift` 重开文档面且收口要重新落证据 · §7.2 的表增「谁读」列：plan / spec 评审读文档对顺序，分支终审读树对文档，并写清波次评审只读正形那一步 · §7.1 与 §7.3 的机制主张同批收窄为「这次改动没有一波可以判它，已闭合的面上没有任何一轮会判它」，随包正文的面域同批写到「相位进行中或已闭合」 · §7.3 只引单元格正文并写明 id 住首格，验收格改成整行读法 · kairos changeset 增第七行不变量的 bullet，§6.2 与验收格的枚举同批补上（计划侧 Task 9 的同形改正由编排者回填） | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-02） |
| v0.15 | 2026-12-02 | **计划评审 r9 的 W1 —— 一条需求没有设计面**：Task 8 承接「PR 引用的动词形」，而规格的 `## Design` 从未写过这个决定（只在 v0.12 的历史行里），而 §7.4 恰好把那种行点名为「树先动、文档后补」的自供。补 §4.3 的设计条款（引用形必须用一个动词带出；`REF_KEYS` 里唯一不是 import 节点的那个引用）与一条验收。这是 D109/I7 在它自己被违反时的第一次纠正 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-02） |
| v0.16 | 2026-12-02 | **规格评审 r7 五条全部落稿**：D109 成为 §7 的唯一家——开头改写为「本节只持有 D109 承载不了的那半」（`§7.1` 的为什么 · `§7.2` 的为什么可判与读法 · `§7.3` 的正文 · `§7.4` 的证据重落 · 本节验收），`§7.4` 的面域 bullet 收成一句指路 · `§7.2` 第一行的读者换成真正能读到它的那一个（`git log` 对着文档的历史行：一行引了哪些 sha、那些 sha 是否早于写下这一行的提交），`Files` 面与 spec 的组那一格移回第二行（它判的本来就是「文档里没有这件事」）· §4.3 删掉「`REF_KEYS` 里唯一不是 import 节点」这个树事实（`run-grilling-session` 同样不是 import 节点，而那正是反臂用它的理由），改为「唯一坐在一个站的一项动作的正文里的上游引用」· §4.3 与验收格给出同一个 code span 的整句，并写明键带前导斜杠、方言注记属于这句 · Constraints 收窄为「其它相位的存量文档」，本相位自己的 spec / plan 随相位重开（面域见 D109） | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-02） |
| v0.17 | 2026-12-02 | **分支终审 r5 的唯一一条 warn 落稿**（`rejected 0`）：同一份设计来源对同一类读数持两套处理——§2.3、它的验收条目与不变量块仍规定把「eight」读数改准（且写作「四处」），而 §6.3 与已交付的树都说「删数，不改数」。三处同批改成 §6.3 的读法，并把「四处」改成**五处**逐个枚举（`description:` · **Dispatch round** · **Author-side self-check** · 义务块段首 · invariant I1）；指路清单十二条仍是那个身份的枚举面，测量臂仍是计划的成对（`grep -c eight` 与 `grep -c twelve` 各为 0 · 该清单十二条） | Oscaner M. · Claude（kairos:cdd-dev · 2026-12-02） |
| v0.18 | 2026-12-02 | **规格评审 r8 三条 warn 全部落稿**（`rejected 0`）：三条同属一类——指路指错了地方。① §7 开头的归属图改真：D109 连「为什么它必须是纪律而不是提示」一并承载，§7.1 只展开位置（I4 与 I5 之间那一格，不是给回填添第三类、也不是流程上的又一个节点）并逐条指向 D109，分歧条款随之把「为什么」这一半收回射程 · ② §7.2 第一行的读改成按提交比，不再挂在被引的 sha 上（`git log --follow` 该文档与动过 `Files` 面各路径的提交，比「组与任务出现的那一次」与「那些路径最后一次被动的提交」；行里引了 sha 时同一次比较再加上它） · ③ §2.3 的义务块 pin 从 `SkillSurface#obligationIdsOf`（`SkillSurface` 没有这个成员）改到同文件模块级的箭头常量 `obligationIdsOf`，并点名 `describe("P48 — the registered ids …")` 下两个 `it` 才是消费者 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-02） |
| v0.19 | 2026-12-02 | **第二次交付（`cdd-close`）**：10 轮评审 + 8 轮修复；新增 §7（新纪律的设计面）与 §4.3 的引用形条款；Task 8 / Task 9 全闭合；分支终审 5 轮。全相位 30 轮 · 100 条（13B）· `rejected 0`。`pnpm run validate` exit 0 | Oscaner M. · Claude（kairos:cdd-close · 2026-12-02） |
