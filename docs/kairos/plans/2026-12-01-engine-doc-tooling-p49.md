---
title: 'kairos 自己拥有文档写作纪律（P49 实施计划）'
doc-type: plan
date: 2026-12-01
slug: 2026-12-01-engine-doc-tooling-p49
base: develop
---

## Constraints

- 规格是唯一设计来源：`docs/kairos/specs/2026-12-01-engine-doc-tooling-p49-design.md`。本计划只给落点与步序，不复述设计理由
- **不新增任何门**（D102）：四条纪律的机械面只有既有三条臂（id 数组 · `QUESTION_TITLES` · 义务块双向等长），它们判集合不判答案；「正文零复述」没有机械面
- **`cdd-docs-review` 只动指路清单与五处「eight」读数**：三面判据 · 七类失败目录 · 十一问 · 两种模式 · 三条负面逐字不动（diff 为空是验收）
- **不改存量文档**：`docs/kairos/**` 既有 spec / plan / overall 既不被判也不回填
- **语言政策**：`packages/kairos/skills/**` 与 `SELF_REVIEW_OBLIGATIONS` 的 `body` 为英文；`docs/kairos/**` 用中文
- **提交纪律**：每个任务独立成提交；`pnpm run validate` 是最终门，中间态不要求全绿——技能面与引擎面的红点正是本相位的工作
- 引擎命令走本地源码 `node packages/cdd-engine/src/bin.ts`，不是 `npx …@latest`

### Task 1: 引擎的声明面 —— 注册表 8 → 12、第四个 presence 值、三类骨架的 `## Rejected approaches`

#### Objective
两件同属「引擎对文档形状的声明」的事一次落：注册表长到十二行并把它名下三个读者改准；`Presence` 增第四值 `recommended`，使「骨架发出来让人看见」与「判据不强制」可以并存，并让三类文档的骨架各发一节 `## Rejected approaches`。

#### Files
packages/cdd-engine/src/docs/identity/skill-anatomy.ts · packages/cdd-engine/src/docs/identity/types.ts · packages/cdd-engine/src/docs/identity/project.ts · packages/cdd-engine/src/docs/identity/registry.ts · packages/cdd-engine/src/docs/skeleton/assembler.ts · packages/cdd-engine/src/docs/identity/__tests__/ · packages/cdd-engine/src/docs/skeleton/__tests__/ · packages/cdd-engine/src/docs/judging/__tests__/ · packages/kairos/tests/skill-anatomy.test.ts · packages/kairos/tests/self-review-obligations.test.ts · packages/kairos/skills/cdd-docs-review/SKILL.md

#### Consumes
`SELF_REVIEW_OBLIGATIONS` 的既有八行 · `Presence` 的三值闭集 · `Projector#projectDocSkeleton` 的发射谓词 · 三类文档在 `registry.ts` 的节序列 · `SkeletonAssembler` 的逐类节序

#### Produces
- 十二行注册表：新 id 为 `alternatives-before-design` · `facets-before-filling` · `count-is-not-identity` · `one-todo-per-sentence`，`question` 取规格 §2.1 第一栏、`body` 取第二栏英文原文
- `Presence = "required" | "optional" | "conditional" | "recommended"`；`#projectDocSkeleton` 的谓词为「`required` 或 `recommended` 才发」
- `registry.ts` 的 `overall` / `phase-spec` / `single-spec` 各一节 `## Rejected approaches`（`presence: "recommended"`，位置按规格 §3.2 的邻居表：`overall` 在 `## Boundary rules` 与 `## Constraints` 之间 · `phase-spec` 在 `## Design` 与 `## Constraints` 之间 · `single-spec` 在 `## Acceptance` 与 `## Constraints` 之间）；`plan` 不加
- `SkeletonAssembler` 的逐类节序按同一位置插入该节，体为一行 `:::fill`
- `packages/kairos/tests/skill-anatomy.test.ts` 的 id 相等臂十二项；`self-review-obligations.test.ts` 的 `QUESTION_TITLES` 十二项，三条断言名不再声明个数
- `packages/kairos/skills/cdd-docs-review/SKILL.md` 的义务指路清单十二条（**指路，不是正文**），加五处「eight」读数改准：`description:` 行 · **Dispatch round** 段 · **Author-side self-check** 段 · **The self-check obligations** 段首 · invariant I1 一句；三面判据 · 七类失败目录 · 十一问 · 两种模式 · 三条负面逐字不动

#### Steps
- 按规格 §2.1 逐行写入四条新行 —— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` **此时必红**，其 `toEqual` 的失败信息把注册表的十二个 id 逐个印出、四个新 id 在其中（这条臂住在 `packages/kairos/tests/skill-anatomy.test.ts` 的 id 相等读里；引擎的 `src/docs/identity` 切片全场不提 `SELF_REVIEW_OBLIGATIONS`，跑它绿了也不证明注册表被验过）
- 把 `skill-anatomy.test.ts` 的 id 数组期待改成十二项（顺序同注册表）· `QUESTION_TITLES` 补到十二项（文案逐字取 `question`）· 三条断言名去个数 —— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts tests/self-review-obligations.test.ts` 绿（id 相等臂与 `QUESTION_TITLES` 相等臂同批转绿），且 `grep -c eight packages/kairos/tests/self-review-obligations.test.ts` 为 0
- `Presence` 加第四值，`#projectDocSkeleton` 谓词收成「`required` 或 `recommended`」—— checkable: `tsc --noEmit` 绿；`conditional` 的槽仍不被发出（成对臂在 `skeleton/__tests__`）
- `registry.ts` 三类按邻居表插入该节，`plan` 不加 —— checkable: 三类骨架的节序读出该节在指定邻居之间，`plan` 的骨架不含它
- `SkeletonAssembler` 的逐类节序插入该节、体为一行 `:::fill` —— checkable: `node packages/cdd-engine/src/bin.ts schema get phase-spec --output skeleton /tmp/p.md` 后 `/tmp/p.md` 含 `## Rejected approaches` 与紧随的一行 `:::fill`
- 成对臂：整节删掉 ⇒ `cdd review` 对同一文档零拒绝；删掉一个 `required` 节 ⇒ 仍红 —— checkable: 两条臂在 `judging/__tests__` 上绿
- 指路清单补四条 id —— checkable: `pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` 的双向等长臂绿
- 五处「eight」读数改准 —— checkable: `grep -c eight packages/kairos/skills/cdd-docs-review/SKILL.md` 为 0
- 复核该文件未动面 —— checkable: `git diff` 的 hunk 只落在指路清单与那五处，三面判据与失败目录的字节 diff 为空
- 跑 docs 四切片 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs` 绿

#### Acceptance
十二行在册 · 三条读者臂同批绿 · `recommended` 在闭集且三类骨架发出该节（`plan` 不发）· `presence` 判据零改动即放过它 · 整节删掉零拒绝（成对：删一个 `required` 节仍红；临时删一行注册表 ⇒ 两条相等臂同时红） · 义务指路清单十二条与注册表双向等长，五处读数不再写八，判据面与失败目录字节零变化

#### DependsOn
none

### Task 2: 引用键、安装坐标与派发前可解析

#### Objective
superpowers 从引用键与安装契约里整块退场、`mattpocock-skills:pr` 入册；派发前多一个 `skill-ref` 站点，解析不到的键走 `refused:` 而不是静默派发；站点计数的散文不再写个数。

#### Files
packages/cdd-engine/src/env/process/host.ts · packages/cdd-engine/src/env/provision/plugins.ts · packages/cdd-engine/src/run/gate/preflight.ts · packages/cdd-engine/src/run/gate/__tests__/gate.test.ts · packages/cdd-engine/src/surface/render/route.ts · packages/cdd-engine/src/surface/words/words.ts · packages/cdd-engine/src/surface/words/__tests__/words.test.ts · packages/cdd-engine/src/run/advance/reads.ts · packages/cdd-engine/src/run/advance/next.ts · packages/cdd-engine/src/run/advance/lifecycle.ts · packages/cdd-engine/src/run/index.ts

#### Consumes
`REF_KEYS` 十二项 · `PreFlightGateName` 的闭集与 `PRE_FLIGHT_GATE_NAMES` · `ProvisionStep` 的安装登记 · `RouteRenderer#rowWord` 的穷尽读 · `rowsOf` 的逐面行集

#### Produces
- `REF_KEYS`：superpowers 三键不在，`mattpocock-skills:pr` 在册
- `env/provision/plugins.ts`：superpowers 条目整块删除（不是注释掉）
- `PreFlightGateName` 的新成员 `skill-ref`，其词由 `Words#refusalRow` 给出
- 一个「引用键 → 安装项」的解析面：每个 `REF_KEYS` 键归属一个安装登记项，解析不到 ⇒ `refused: skill-ref`
- 站点计数的散文不再出现个数（`the four (pre-)dispatch stations` 一族与逐面行数）

#### Steps
- `REF_KEYS` 删三键、加 `mattpocock-skills:pr` —— checkable: `grep -c "superpowers:" packages/cdd-engine/src/env/process/host.ts` 为 0 且该常量含 `mattpocock-skills:pr`
- `plugins.ts` 的 superpowers 条目整块删除 —— checkable: `grep -c superpowers packages/cdd-engine/src/env/provision/plugins.ts` 为 0
- `skill-ref` 以**站点行**入册（规格 §6.3 的「与既有的 `no-host` · `carrier` · `dispatch-input` · `artifact` 同形」只容这一读法）：`run/gate/preflight.ts#RowStation` 联合与 `ROW_STATIONS` 各加一项，`surface/words/words.ts#RefusalWords.stations` 给它一个词，`surface/render/route.ts#RouteRenderer#rowWord` 的穷尽读跟上；它**不**走 `PreFlightReason`，也**不**以结构行身份拒绝 —— checkable: `pnpm -C packages/cdd-engine exec tsc --noEmit` 绿，且 `PreFlight.isStation("skill-ref")` 为 true、`PRE_FLIGHT_GATE_NAMES` 含它（成对：走结构行读法 ⇒ 它落在逐段串行的结构遍里、不随站点一次判定，而这条读法红）
- `rowsOf` 的逐面行集把 `skill-ref` 放进去 —— checkable: `--dry-run` 的 `checked:` 面在文档派发上印出 `skill-ref`
- 解析面：键归属安装项，解析不到 ⇒ `refused: skill-ref` 的 verdict —— checkable: 把某个键临时改成 `kairos:no-such-skill`，派发被拒且报文含 `skill-ref`；恢复后绿
- 删站点计数的散文（那一族说法与逐面行数） —— checkable: `grep -rn "four.*station" packages/cdd-engine/src` 与 `grep -rn "plan dispatch nine" packages/cdd-engine/src` 均无输出（射程等于事实的范围：`the four stations` · `four station rows` · `all four stations down` · `the four refusal stations` 同一族，臂不挑其中最易绿的一支拼写；成对臂是 `PRE_FLIGHT_GATE_NAMES` 的成员枚举仍完整）
- **一次真派发（探针，不是 review 轮）**：以 `/skill:cdd-docs-review` 派发一次，问「同一事实的第二处是哪几类」—— checkable: 孩子的回答同时含 `bilingual README pair` 与 `doc comment`；`--dry-run` 不算（它从不派发子进程）
- 跑引擎套件 —— checkable: `pnpm -C packages/cdd-engine exec vitest run` 绿

#### Acceptance
三键零残座 · `pr` 在册 · `skill-ref` 是闭集成员且可红（喂不存在的键 ⇒ 拒）· `skill-ref` 是 `ROW_STATIONS` 成员而非结构行（`PreFlight.isStation` 为真，随其余站点一次判定）· 计数拼写按 `four.*station` 全族与 `plan dispatch nine` 两支分别零命中，而成员枚举仍完整 · 探针派发的回答含两个正文独有 token · `tsc` 与引擎套件绿

#### DependsOn
none

### Task 3: 三个 import 节点删除（技能面）

#### Objective
三个流的前段不再 import 上游文体技能：各删一个 import 节点、其 `Z1` 终端与 Failure Modes 行，把承接节点改到「自己生产下游要读的东西」，并把发散护栏落在 `cdd-design` 的 grilling 入口一句。

#### Files
packages/kairos/skills/cdd-design/SKILL.md · packages/kairos/skills/cdd-spec-writer/SKILL.md · packages/kairos/skills/cdd-plan/SKILL.md

#### Consumes
规格 §5.1 的三行落点表 · §5.2 的护栏落点 · `docs/identity/skill-anatomy.ts#AnatomyAuthorBootstrap`（`author-spec` / `author-plan` 的 bootstrap 字面，本任务不碰）

#### Produces
- `cdd-design`：根为 `explore-context`；`run-cdd-design-session` 与其 `Z1`、Failure Modes 行零残座；`run-grilling-session` 的 Do 加一句点 `alternatives-before-design` 的 id（不复述其正文）
- `cdd-spec-writer`：根为 `author-spec`，**Read** 为「本次会话落地的设计决策 + the target's structural contract（phase-spec/overall 变体另读父 overall）」，**Do** 首句改为 from the design decisions landed in this session 并**承接「目标即会话参数」那半句**（三种 target 各选 schema target、scope gates 与 handoff——这句随被删节点一起消失就再无处安放），**Fail** 首句改为设计决策不可用或写错
- `cdd-plan`：根为 `backfill-design`，它自己起草草稿并把草稿对回设计，**Read** 不再指 landed plan draft
- 三份各零 `superpowers` 命中，digraph 各自单根

#### Steps
- `cdd-design`：删节点与其 `Z1`、Failure Modes 行，digraph 根改 `explore-context`；给 `run-grilling-session` 加护栏那一句 —— checkable: 该文件零 `superpowers`，mermaid 首行为 `A[explore-context]`，且 Do 里出现 `alternatives-before-design` 这个 id
- `cdd-spec-writer`：删节点与其 `Z1`、Failure Modes 行，`author-spec` 的 Read/Do/Fail 三字段按 Produces 改写 —— checkable: 该文件零 `superpowers`，且 `author-spec` 的 Do / Read / Fail 三个字段内按大小写不敏感零 `session output`（该字段族里三处：Do 一处小写，Read 与 Fail 各一处大写——只查小写会漏两处）（**臂只罩本任务改的那三个字段**：`self-review` 的 Read 里那一处属 Task 4，文件级的零命中因此归第二波，不在这里）
- `author-spec` 的 Do 承接「目标即会话参数」半句 —— checkable: 该 Do 里出现 `session parameter`，且 `single-spec` · `phase-spec` · `overall` 三个 target 词都在这一句里（成对：半句随节点消失 ⇒ 整个流不再说明三种变体按什么选出来）
- `cdd-plan`：删节点与其 `Z1`、Failure Modes 行，`backfill-design` 吸收草稿（Do 四步 · Read 两条）—— checkable: 该文件零 `superpowers` 且零 `landed plan draft`
- 三份形检查 —— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 绿（节点标签与 `###` 标题双向绑定）

#### Acceptance
三份零 `superpowers` · 三个 digraph 单根且无 `Z1` · 没有节点声明一个无人生产的输入 · `author-spec` 的 Do 承接「目标即会话参数」（三种 target 各选 schema target / scope gates / handoff）· `alternatives-before-design` 只以 id 出现在 grilling 入口（成对：任一节点的 Read 点名一个前序已删节点的产物 ⇒ 本任务未完成；`author-spec` 的 Do 只说 from the design decisions 而不接那半句 ⇒ 该变体选择规则无家）

#### DependsOn
none

### Task 4: `run-cdd-docs-review-session` —— 同一个形状，换一个所有者

#### Objective
两份 writer 的 `self-review` 改写成 import 节点：节点名带它 import 的技能、Do 以 import 起句、Read 为空、Fail 首条是目标缺失；五问与**机械尾**逐字留作本变体的补充。

#### Files
packages/kairos/skills/cdd-spec-writer/SKILL.md · packages/kairos/skills/cdd-plan/SKILL.md · packages/kairos/tests/self-review-obligations.test.ts

#### Consumes
Task 3 之后的两份节点链 · `self-review-obligations.test.ts` 的 `SELF_REVIEW_IMPORTERS` 与 `nodeOf(…, "self-review")`

#### Produces
- 两份文件各三处同名物改准：digraph 矩形标签 · 前一节点的 **Exit** 目标 · `###` 标题
- 节点 `run-cdd-docs-review-session`：Do（import 起句 + 五问与机械尾作补充）· Read（`nothing before the import`）· Exit（→ `commit-spec` / `commit-plan`）· Fail（目标技能缺失 → BLOCKED，第二条是需设计输入才可解的缺陷）
- 测试侧的节点名字面同批改准
- 三个适用面指针（规格 §2.3 的表逐行读出，**只点 id，不复述正文**）：`author-spec` 的 Do 与 `author-plan` 的 Do 各点 `facets-before-filling` · `one-todo-per-sentence` · `count-is-not-identity`——两个写作节点各一次；`cdd-docs-review` 的义务清单是 id 的清单面，不抵这三个指针
- 文件级零 `session output` 归本任务：`self-review` 的 Read（`the written spec document + the session output it was authored from`）是 Task 3 的臂够不着的那一处，随本任务退场

#### Steps
- 逐份改三处同名物（标签 · 前一节点 Exit · 标题）—— checkable: anatomy 的双向绑定臂绿，且 `grep -c "self-review" packages/kairos/skills/cdd-spec-writer/SKILL.md` 为 0（标题与标签都已换名）
- 改 Do 为 import 起句，把五问**与机械尾**写在本变体的补充里 —— checkable: Do 的第一个字节是 import 的 ref；`:::fill` 与 angle-bracket 两类机械尾字面仍在节点内
- 改 Read / Exit / Fail 三字段 —— checkable: Read 恰为 `nothing before the import`；Fail 首条含 `BLOCKED (install kairos`
- 改 `self-review-obligations.test.ts` 的节点名字面与名单 —— checkable: `pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` 绿
- 两份 writer 的写作节点各点三个 id（`facets-before-filling` · `one-todo-per-sentence` · `count-is-not-identity`），一句一次、不进节点标题、不抄任一条的 `body` —— checkable: 三个 id 在 `author-spec` 与 `author-plan` 各自的 Do 里各出现一次，且三者的 `body` 字面在两份文件里零命中（**可判的只有前半**：`QUESTION_TITLES` 比的是标题，正文零复述归评审面）
- 文件级残留收口（本任务持有最后一处）—— checkable: `grep -ci 'session output' packages/kairos/skills/cdd-spec-writer/SKILL.md` 为 0
- 成对自检：把标签漏改一处 —— checkable: `dangling node without a ### node definition` 或 `orphan ### section` 红；补回后绿

#### Acceptance
两份各一个 `run-cdd-docs-review-session`，三处同名物齐 · 五问与机械尾逐字在册 · 两个写作节点各点三个新 id 一次，且三条 `body` 零复述 · `cdd-spec-writer` 全文件按大小写不敏感零 `session output` · 测试绿（成对：漏改标签 ⇒ anatomy 两臂逐份红；漏改 Exit ⇒ 作者节点路由到不存在的名字；把 import 从该节点删掉 ⇒ 义务块臂红；任一份漏点某个 id ⇒ 该 id 的适用面在 §2.3 的表里空一行）

#### DependsOn
Task 3

### Task 5: `cdd-close` 自持 Git 收尾菜单

#### Objective
`cdd-close` 不再 import 上游：`finish?` 换成自己的四选项与严格 typed-discard 门，前置由 `run-cdd-close-session` 自己拥有，I1 删上游指称保留结论，I2 收缩为提交规范，PR 正文的家交给 `mattpocock-skills:pr`。

#### Files
packages/kairos/skills/cdd-close/SKILL.md

#### Consumes
Task 2 落地的 `REF_KEYS` 与 `mattpocock-skills:pr` · 规格 §4.1–§4.3

#### Produces
- `finish?` 的 Do：merge / PR / keep / discard 四项各带做法；严格 typed-discard 门（字面 `discard`、大小写敏感、前后无空白、三次未给 ⇒ `Z2`）
- `run-cdd-close-session`：自持两个前置（验测试 → 读 base），不再以 import 起句
- I1：结论保留（不许 worktree），上游指称删除；I2：只剩 conventional commits + 无 attribution
- PR 分支点 `mattpocock-skills:pr`，**失败面按分支成对存在**：选中 PR 而环境里没有该插件 ⇒ 该分支报出可读的缺失、`close-issues` 仍可达；未选 PR ⇒ 整条收尾流程不因该引用受任何影响。这一对**不**由 Task 2 的 `skill-ref` 站点承载——本技能 inline 跑被 import 的流程、不经过派发，没有站点替它拒
- 该技能 `upstream` 零命中（五处，**其中两处大写**：intro 那句 · `Z1` 终端 · Do 里那句 `Upstream steps are not restated here` · I1 的 upstream worktree detection block · Failure Modes 表行 `Upstream superpowers plugin missing`），同批**文件级零 `superpowers`**（`description:` 在内——它随 import 一起退场，不是留一句指向已撤插件的安装指引）

#### Steps
- 写 `finish?` 四选项与 typed-discard 门 —— checkable: 四词齐备，且非字面 `discard` 不落 discard 分支的判据在字节里
- 改 `run-cdd-close-session` 的 Do 为自己拥有两个前置（验测试 → 读 base），删其 `Z1` 终端 —— checkable: 该节点 Do 不以 import 起句，digraph 里 `Z1` 零残座
- 删「Upstream superpowers plugin missing」那一行 Failure Modes（它原先挂在上一步的 Do 改写上，而那里唯一的 checkable 管不到它，因此单列一步）—— checkable: 该表行字面零命中
- 改 I1（删指称留结论）与 I2（只留提交规范）—— checkable: I1 里 `upstream` 零命中而 `No Worktrees` 仍在；I2 里 `## Test Plan` 零命中
- PR 分支点 `mattpocock-skills:pr`，并把两半失败面都写成节点内的句子（缺插件 ⇒ 可读的缺失且 `close-issues` 仍可达；未选 PR ⇒ 不受影响）—— checkable: 该 ref 在文件内出现一次，且两种情形的句子都在，`close-issues` 的 Do 不因它改变
- 改 `description:` 的指称 —— checkable: `grep -c superpowers packages/kairos/skills/cdd-close/SKILL.md` 为 0
- 残留收口 —— checkable: `grep -in upstream packages/kairos/skills/cdd-close/SKILL.md` 无输出（大小写不敏感才看得见那两处大写），且 `grep -c superpowers packages/kairos/skills/cdd-close/SKILL.md` 为 0
- 跑 kairos 套件 —— checkable: `pnpm -C packages/kairos exec vitest run` 绿

#### Acceptance
`upstream` 按大小写不敏感零命中（五处逐处消失，两处大写在内）· 文件级零 `superpowers`（`description:` 在内）· `git worktree` 与 `GIT_COMMON` 仍零命中（同值臂，只证今天也没有）· 四选项齐备 · typed-discard 成对臂 · `## Test Plan` 零残留 · `pr` ref 在册 · PR 面两半各自成立（成对：缺插件且选中 PR ⇒ 可读缺失而 `close-issues` 仍可达；未选 PR ⇒ 收尾不受该引用影响），且两半都不由 `skill-ref` 承载

#### DependsOn
Task 2

### Task 6: 消费面六个面与两条 changeset

#### Objective
安装契约的事实落到它每一个消费面，同一页上的兄弟语句一起改准；两个包各有一条 changeset，因为没被点名的包不发版。

#### Files
README.md · README.zh-CN.md · packages/kairos/README.md · packages/kairos/README.zh-CN.md · AGENTS.md · docs/diagrams/src/architecture.en.json · docs/diagrams/src/architecture.zh-CN.json · scripts/emit.ts · .changeset/

#### Consumes
Task 2 的 `plugins.ts` 退场与 Task 5 的 `cdd-close` 改动 · 规格 §6.2 的六面清单

#### Produces
- `packages/kairos/README.md` 与 `.zh-CN.md`：安装表首句只装一个上游 · 表内 superpowers 行各删 · 「the first three rows below」改前两行 · `--include-recommends` 那句的 `core three` 改 `core two`（zh 同步）
- 根 `README.md` 与 `README.zh-CN.md`：首句不写插件个数 · 表内 superpowers 行各删
- `AGENTS.md`：上游那句收窄为一个上游、一个引用家族
- 图源 `architecture.{en,zh-CN}.json` 的 `sublabel` 只列一个上游，`pnpm run emit` 重生 HTML
- `scripts/emit.ts` 的 marketplace 描述同批改准
- `.changeset/` 两条：`cdd-engine` minor 与 `kairos` minor，正文各写自己的面与迁移面

#### Steps
- 逐面改 kairos README 两语四件（首句 · 行数指面句 · 表行 · `core three`） —— checkable: `grep -c '^| superpowers |' packages/kairos/README.md` 与 `packages/kairos/README.zh-CN.md` 各为 0，且四件逐件读出（首句只写一个上游 · 指面句指前两行 · 表行零 · `core three` 改 `core two`），同页一致与两语一致各自成立；共存段的 `/superpowers:*` 是语法说明，**不在本臂射程**（两语各保留），所以这条臂不是文件级零 `superpowers`
- 改根 README 两语两件（首句活计数 · 表行）—— checkable: 两语一致且该页零 superpowers 表行
- 改 `AGENTS.md` 那一句 —— checkable: 该句不再把 superpowers 列为上游
- 改图源两语的 `sublabel` 并重生 —— checkable: `pnpm run emit` 后 `pnpm run emit:check` 绿
- 改 `scripts/emit.ts` 的 marketplace 描述 —— checkable: `emit:check` 绿（`.claude-plugin` 与 `marketplace/source.json` 由其派生）
- 写两条 changeset —— checkable: `.changeset/` 下两条各点名一个包，`pnpm run validate` 的 version-sync 一步绿

#### Acceptance
六面逐面改准 · 同页一致与两语一致各自成立 · 两条 README 臂同形（kairos 与根各为「表行零命中 + 逐件读出」，都不是文件级零 `superpowers`——共存段的语法示例留在两语里）· `emit:check` fresh · 两条 changeset 各点名一个包（成对：只写 `kairos` 一条 ⇒ 红，`cdd-engine` 的字节变了却没有账）

#### DependsOn
Task 2 · Task 5

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-01 | 七任务三波（波宽 3 / 3 / 1，由 `DependsOn` 派生）：引擎的声明面（注册表 8→12 + 第四个 presence 值 + 三类骨架的 `## Rejected approaches`）· 引用键与派发前可解析 · 三个 import 节点删除 · `run-cdd-docs-review-session` 改写 · `cdd-close` 自持菜单 · `cdd-docs-review` 指路清单 · 消费面六面与两条 changeset | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
| v0.2 | 2026-12-01 | 评审 r1 九条全部落稿：三个适用面指针归 Task 4（`author-spec` / `author-plan` 的 Do 各点三个 id）· Task 3 的 `session output` 臂收窄到它改的三个字段，文件级那条归 Task 4 · Task 5 的残留臂改为 `upstream` 大小写不敏感五处零命中加文件级零 `superpowers`，Failure Modes 表行单列一步 · Task 2 的计数臂换成 `four.*station` 全族 · Task 1 第一步换成会红在注册表上的 id 相等臂 · Task 5 的 PR 面补齐两半并声明不由 `skill-ref` 承载 · Task 3 补「目标即会话参数」的承接与其臂 · Task 7 的 kairos README 臂改为表行零命中加四件逐件 · `skill-ref` 钉为站点行 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
| v0.3 | 2026-12-01 | **编排者的结构面改动（计划评审 r2 的 B1）**：Task 6（`cdd-docs-review` 的指路清单 8 → 12）整块并入 Task 1，消费面任务重编号 7 → 6，波宽由 3/3/1 变为 3/2/1。理由：`self-review-obligations.test.ts` 同时持有 `QUESTION_TITLES` 的相等臂与 `obligationIdsOf` 的缺失/长度臂，注册表加四行会让它红，而唯一能让它绿的改动在 `cdd-docs-review` 那份文件里——于是 Task 1 在波 1 声称的绿、与 Task 4 / Task 5 在波 2 声称的绿，都压在一个波 2 才交付的任务上。**注册表与它的每一个读者必须在同一次提交里动** | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
