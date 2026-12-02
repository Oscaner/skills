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

判据的第二半同样重要：**撤 import 不等于自己重写一份文体。** 撤掉之后新增的每一条，都必须比被撤掉的那一条更薄——问句式、无检查者、指 id 不复述。若撤掉一份 200 行的上游文体，换回一份 200 行的自有文体，本相位就只是换了作者。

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

`docs/identity/skill-anatomy.ts#SELF_REVIEW_OBLIGATIONS` 今天八行，每行 `{ id, question, body }`。本相位增四条，**一律问句式、一句身、无检查者**：

| id | 它问的那件事 |
|---|---|
| `alternatives-before-design` | 写第一个设计之前，是否已陈述至少两个被否掉的方案与各自的失败原因？只有一个方案的初稿视为未发散 |
| `facets-before-filling` | 填之前，`Files` · `Steps` · `Acceptance` · `Consumes`/`Produces` 这四面是否已列全？ |
| `count-is-not-identity` | 这个数是不是在充当身份？能用类型或集合指代的地方不写个数；个数当身份禁，当转折允 |
| `one-todo-per-sentence` | 这句话里是不是塞了两个待办？ |

四条都不是新判据，而是**已有纪律在写作面的展开**：`count-is-not-identity` 是 `field-provenance` 第二半（「描述一组行或一个形状的注释就是那个形状的第二份副本」）在计数上的同一条；`alternatives-before-design` 是 `#558` 点名本会话失效过的那条护栏。

#### 2.2 不建第二份注册表

登记的候选六条里，**两条已经在册**：`tree-fact-checked-in-round`（「树的事实当轮核过」）与 `assertion-refutable-layer`（「不重复 spec」即 D107 的分界）。为分体裁而建第二份注册表，会在建成的当场复制两份判据——那正是 P48 `RUBRIC_RESTATEMENTS` 判据要禁的形态。

一张表也不因混体裁而不成立：`assertion-refutable-layer` 本身就是 spec/plan 的分界规则，这张表早就在判跨文档的事。

#### 2.3 节点与技能只点 id

四条新纪律的正文只住在注册表。消费面（`cdd-spec-writer` · `cdd-plan` · `cdd-design` 的相关节点、`cdd-docs-review` 的技能正文）**点 id，不复述正文**。唯一的机械面是既有那条「问句集合没漂」的 pin：它判登记集合，不判任何答案。

### 3. `## Rejected approaches`：第四个 presence 值

#### 3.1 `recommended` = 骨架发 · 判据不判 · 作者可删

今天骨架只发 `required` 的槽：`docs/identity/project.ts#Projector#projectDocSkeleton` 的谓词是 `presence !== "required" ⇒ continue`。于是「骨架把它发出来让人看见」与「引擎不强制它」今天不可兼得。

新增第四个 `Presence` 值 `recommended`（`docs/identity/types.ts#Presence`）：

- `#projectDocSkeleton` 的谓词收成「`required` 或 `recommended` 才发」
- `docs/judging/invariants.ts#PresenceInvariant` **零改动**——它本来就 `presence !== "required" ⇒ continue`
- `#assertConsumed` 的完整性不变量跟着 `slots` 走，无需改动

#### 3.2 进三类，不进 plan

「被否掉的方案」是**设计**的事，不是计划的事。按 `assertion-refutable-layer`：读设计即可反驳的住 spec；计划只给 spec 条件的实现落点。故 `phase-spec` · `single-spec` · `overall` 三类发出 `## Rejected approaches`；`plan` 不发。

节名不与 `single-spec` 已有的 `## Design decisions` 合并：前者是「没选的」，后者是「选了的」，两件事。

位置由登记顺序定（`section-order` 是既有判据）：三类骨架里它都在 `## Constraints` 之前 —— `phase-spec` 在 `## Design` 之后、`single-spec` 在 `## Acceptance` 之后、`overall` 在 `## Maintenance` 之前。

#### 3.3 它不被判空心，也不判未填

`HollowInvariant` 只判三处：overall 的三张表 · 任务块 · design 组。它不判任意 `##` 节。因此这一节既不被 `presence` 要求、也不被判空——**它存在的唯一效果是让作者看见有这个位置**。这与 D106（未填不是判据）一致：引擎保证形状，填与不填是作者的义务。

### 4. `cdd-close` 自持 Git 收尾菜单

#### 4.1 `finish?` 节点的四个选项

`finish?` 的 Do 换成我们自己的四选项：**merge**（本地合回 base，合完跑测试，绿了才删分支）· **PR**（推送 + 建 PR，正文的家见 4.3）· **keep**（什么也不做，用户自己处理）· **discard**（仅在用户**明确要求**时提供）。菜单本身与它的 gate 语义今天已经在 `cdd-close` 的字节里写着（`finish?` 的 Do 与 I3），缺的只是每项**怎么做**。

#### 4.2 上游 Step 2 与 Step 6 整块不进

上游的 Step 2（`GIT_DIR` / `GIT_COMMON` 探测、worktree 三态菜单）与 Step 6（worktree 清理）是一台**为 worktree 服务的机器**，而 `cdd-close` 的 I1 今天写着「不许 worktree」。撤 import 之后这台机器不进来，I1 的正文删去上游指称、结论保留：**不许 worktree 是我们自己的规矩，纯赚**。

于是菜单只有一个形态（正常仓），不再有 detached-HEAD 的降级变体。

#### 4.3 PR 正文的家交给 `mattpocock-skills:pr`，I2 拆半

I2 今天装两件事：**conventional commits / 无 attribution**，与 **PR 正文只用 `## Summary` + `## Test Plan`**。前半是我们的 Git 规矩、`pr` 不管；后半现在有主了。

- I2 收缩为 **Conventional Commits + No Attribution**
- PR 正文的家是 `mattpocock-skills:pr`（`## Summary` · `## Evidence` · `## Merge Danger`），`REF_KEYS` 增该键
- `## Merge Danger` 的 `Door` 在这个仓有意义：`feat → develop` 是双向门，`develop → main` 是单向门
- **失败面按分支存在**：菜单未被选 PR ⇒ 该引用解析不到也不阻断 `close-issues`

### 5. 撤 import 之后两个流的前段

#### 5.1 删两个 import 节点

`cdd-design` 的 `run-cdd-design-session` 与 `cdd-spec-writer` 的 `run-writing-spec-session` 的主体都只有一句「import 上游，让它 land 设计上下文」。两节点删除，`cdd-design` 的根由 `explore-context` 承接（它本来就在做侦察）；两个随行的 `Z1: BLOCKED upstream plugin missing` 终端与 Failure Modes 那一行同批删除。

D29 的 author-entry bootstrap pin 挂在 `author-spec` / `author-plan` 上（`docs/identity/skill-anatomy.ts#AnatomyAuthorBootstrap`），**与本条无交集**。

终端的增删不触碰 heading 白名单：`### ` 的严格白名单只登记节点名与四个公共节，删两个 `Z1` 终端与删一个节点都不改它。

#### 5.2 发散段落在 grilling 的入口，不另立节点

`alternatives-before-design` 是**会话里的动作**，不是流程里的节点：`cdd-design` 的 `run-grilling-session` 在其 Do 里加一句「进前沿之前先摆二至三个方案与各自死因」，点该 id，不复述其正文。`cdd-spec-writer` 被派发时设计已由上游会话落地，故其前段不需要这条。

#### 5.3 上游没有可替代的

调研五份 mattpocock 技能：`wayfinder`（跨会话 decision tickets 上 issue tracker）· `to-spec`（把当前对话综合成 spec **并发布到 issue tracker**，明确 no interview）· `research`（外部资料）· `grill-with-docs`（访谈 + 产 ADR/glossary）· `handoff`（压缩成交接文档）。**没有一份的职责是「land 设计上下文」**；最接近的 `to-spec` 与我们的 `cdd-spec-writer` 同位置，接进来就是本相位要治的竞争。故不接。

#### 5.4 `self-review` 改写成 import 节点：同一个形状，换一个所有者

**与 §5.1 不矛盾。** §5.1 删的是 import **上游文体技能**的节点；本条建的是 import **我们自己的程序**的节点。机制留用，对象换主人。

P48 把两个 writer 的 `self-review` 指向了 `kairos:cdd-docs-review`，但**节点形状没跟着换**：它仍是一个自持五问的节点，import 写在 Do 的最后一句、机械尾之后。于是执行者读完五问就停——**本相位就是如此**：五问跑完，程序没有 import。

这个缺陷能活过 P48，因为**那条 pin 读的是「在场」，而缺陷在「首要」**：`packages/kairos/tests/self-review-obligations.test.ts` 的 `SELF_REVIEW_IMPORTERS` 与 `nodeOf(…, "self-review")` 断言该节点里两个拼写的 import **都在**——它一直是绿的，而节点把那份 import 放在了从属位置。一条判「名字在不在」的 pin，不是一条判「动作是不是主体」的 pin。

两个 writer 里该节点因此对齐既有的三个 import 节点（`run-cdd-close-session` · `run-cdd-design-session` · `run-writing-spec-session`）：

| 面 | 改后 |
|---|---|
| 节点名 | `run-cdd-docs-review-session` —— **名字里带它 import 的技能**，这是 import 节点的识别特征 |
| **Do** | Import `/kairos:cdd-docs-review`（pi：`/skill:cdd-docs-review`） and run its author-side self-check mode; it lands the self-check verdict —— 再加本变体的补充 |
| **Read** | `nothing before the import` —— 与三个既有 import 节点同形 |
| **Exit** | verdict landed → `commit-spec` |
| **Fail** | 目标技能缺失 → `BLOCKED (install kairos — see the kairos README's installation table)`；原有的「需上游设计输入才可解的缺陷」保留为第二条 |

**五问不搬走**（P48 v5.28 已裁：类型特有——规格问「下游能不能不猜」，计划问「每步是否只决定一件事」，塞进技能会让技能长成互相打架的两半）。它们从「节点的主体」降为「本变体的补充」，仍逐字留在节点里。

改名牵动两处同名物，随同一次写入改准：`self-review-obligations.test.ts` 里那个名字字面，以及 `cdd-plan` 的同形节点。

**不新增判据**：判「指路句是不是主句」要读句子，而「在散文里找某个词」的规则被禁止——这条归评审面。

### 6. 站点、安装契约、可解析

#### 6.1 站点是五处，`description:` 在最前面

四份 `SKILL.md` 里 `superpowers` 的出现不止 Do 与 Fail。逐份实测：`cdd-close` 三处，`cdd-design` / `cdd-plan` / `cdd-spec-writer` 各四处（`cdd-close` 无独立 `Fail` 行，故四份不同形）。

而**四份的 `description:` 都带 import** —— 它是技能清单里**每次会话都进入上下文**的那一处（探针实测其措辞能左右模型对技能内容的回答；具体注入通道本相位不判，只判它随包发布）。撤 import 而不改它，等于在每个消费者的每个会话里留一句指向已撤技能的话，而那个技能已不在安装表里。故 6.1 的清单把 `description:` 放在第一位。

#### 6.2 `cdd init` 收成一条上游

`env/provision/plugins.ts` 的上游登记里，superpowers 那一项整块删除。消费者可见面随之变化，四处同批：两语 README 的安装表首句（「kairos 与它的两个上游」→ 一个）· `scripts/emit.ts` 的 marketplace 描述 · command help 的字节。

**这是消费者可见的安装契约变更**，按 D74 取 `kairos` minor 的下限，并在 changeset 正文写明迁移面（已装 superpowers 的消费者无需卸载，残留无害）。

#### 6.3 可解析：派发前拒绝 + 一次真派发

P48 实测：28 轮派发的前缀解析到空，全程**无红、无提示、无拒绝**——「名字在 prompt 里」不等于「程序被应用」。本相位删三个引用键并改安装契约，故这条缺陷必须在此收口，不留给 #559 的待决。

判据的操作定义采**安装坐标**：引擎不假装知道每个 harness 的技能发现根，但它知道自己把哪个包装到了哪里（`env/provision/plugins.ts` 的登记）。`REF_KEYS` 的每个键因此可被归到一个安装项上。

落地两条：

- **派发前的第十行 `checked:`**：它在 `run/gate/preflight.ts#PreFlightGateName` 的闭集里登记（`PRE_FLIGHT_GATE_NAMES` 是同一个集合的运行时同伴），与既有的 `no-host` · `carrier` · `dispatch-input` · `artifact` 同形；键解析不到安装项 ⇒ `refused: skill-ref`，派发不发生。`surface/render/route.ts#RouteRenderer#rowWord` 是对该闭集的**穷尽读**，故新加一行不命名它的词就编译不过——加行不能静默
- **一次真派发作验收臂**：`--dry-run` 不算——它从不派发子进程，只能印预览

### Acceptance criteria

- `packages/kairos/skills/*/SKILL.md` — 四份共零 `superpowers` 命中，**`description:` 在内**（成对：新引用 `mattpocock-skills:pr` 在册且可解析）
- `docs/identity/skill-anatomy.ts#SELF_REVIEW_OBLIGATIONS` — 十二行，问句集合 pin 绿（成对：删掉一行即红），四条新行在三个消费面各被指到 id 而不复述正文
- `docs/identity/types.ts#Presence` — `recommended` 在闭集里，且三类文档的骨架发出 `## Rejected approaches`（成对：`plan` 不发；把该节删掉 ⇒ 零拒绝）
- `docs/identity/project.ts#Projector` — 投影谓词发 `required` 与 `recommended`（成对：`conditional` 仍不发）
- `docs/judging/invariants.ts#PresenceInvariant` — 零改动即放过 `recommended`（成对：删掉一个 `required` 节仍红）
- `packages/kairos/skills/cdd-close/SKILL.md` — `finish?` 的四选项齐备；`git worktree` 与 `GIT_COMMON` 在该技能零命中；I1 的结论保留、上游指称零残留
- `packages/kairos/skills/cdd-close/SKILL.md` — I2 只剩提交规范与无 attribution（成对：PR 正文两节的字节零残留）
- `env/process/host.ts#REF_KEYS` — superpowers 三键零残留 · `mattpocock-skills:pr` 在册（成对：喂一个不存在的键 ⇒ 派发前 `refused: skill-ref`）
- `env/provision/plugins.ts` — superpowers 条目零残座（成对：缺该包的环境里 `cdd init` 仍成功，且只装 kairos 与 mattpocock-skills）
- `一次真派发` — 子进程的报告里读得到 `cdd-docs-review` 的程序痕迹（`--dry-run` 不算：它从不派发子进程）
- `packages/kairos/skills/cdd-design/SKILL.md` — `run-cdd-design-session` 与其 `Z1` 终端零残座，根由 `explore-context` 承接（成对：digraph 仍单根）
- `packages/kairos/skills/cdd-spec-writer/SKILL.md` — `run-writing-spec-session` 零残座，且 `author-spec` 的 D29 bootstrap 字面仍在
- `packages/kairos/skills/cdd-design/SKILL.md` — `run-grilling-session` 点 `alternatives-before-design` 的 id 而不复述其正文
- `packages/kairos/skills/{cdd-spec-writer,cdd-plan}/SKILL.md` — `self-review` 改名 `run-cdd-docs-review-session`，Do 以 import 起句、Read 为空、Fail 首条是 target-missing（成对：五问逐字仍在，作为本变体的补充）
- `packages/kairos/tests/self-review-obligations.test.ts` — 节点名字面与名单同批改准后仍绿（成对：把 import 从该节点删掉 ⇒ 红）
- `packages/kairos/README.md` 与 `.zh-CN.md` — 安装表首句只装一个上游（成对：两语一致）
- `pnpm run validate` — exit 0；changeset `kairos` minor 且正文写明迁移面

## Constraints

- **不新增任何门**（D102）：四条新纪律是无检查者的义务，唯一的机械面是既有的「问句集合没漂」
- **不为纪律建任何正则**：在散文里找某个词来确认语义主张的规则一律禁止（可被谎言满足，且收敛到被接受的措辞）
- **不动 `cdd-docs-review`**：三面判据 · 七类失败目录 · 十一问 · 八条义务的指路方式，本相位零改动
- **不改存量文档**：`docs/kairos/**` 的既有 spec / plan / overall 既不被判也不被回填；`## Rejected approaches` 只对**新写**的文档生效
- **#559 不在本相位**：mattpocock 深度结合只登记材料，本相位只接它的一条 `pr`
- **语言政策**：`packages/kairos/skills/**` 与生成的骨架为 English-primary；`docs/kairos/**` 的内部 spec 用中文
- **一条规则一个家**：四条纪律的正文只在 `SELF_REVIEW_OBLIGATIONS`；`cdd-close` 的菜单只在该技能；引用键只读 `REF_KEYS`

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-01 | 初稿：判据 · 四个 import 的处置（两处反转）· 注册表 8→12 · 第四个 presence 值 `recommended` · `cdd-close` 自持菜单与 I2 拆半 · 两个 import 节点删除 · 引用键可解析前置 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-01） |
| v0.2 | 2026-12-01 | `self-review` 改写成 import 节点（`run-cdd-docs-review-session`）：同一形状换所有者，五问降为本变体的补充 · `REF_KEYS` 的树事实改正为十二项 · `description:` 的去处收成「进入会话上下文」（注入通道不判）· §3.2 补节的登记位置 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-01） |
