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
packages/cdd-engine/src/docs/identity/skill-anatomy.ts · packages/cdd-engine/src/docs/identity/types.ts · packages/cdd-engine/src/docs/identity/project.ts · packages/cdd-engine/src/docs/identity/registry.ts · packages/cdd-engine/src/docs/skeleton/assembler.ts · packages/cdd-engine/src/docs/identity/__tests__/ · packages/cdd-engine/src/docs/skeleton/__tests__/ · packages/cdd-engine/src/docs/judging/__tests__/ · packages/kairos/tests/skill-anatomy.test.ts · packages/kairos/tests/self-review-obligations.test.ts

#### Consumes
`SELF_REVIEW_OBLIGATIONS` 的既有八行 · `Presence` 的三值闭集 · `Projector#projectDocSkeleton` 的发射谓词 · 三类文档在 `registry.ts` 的节序列 · `SkeletonAssembler` 的逐类节序

#### Produces
- 十二行注册表：新 id 为 `alternatives-before-design` · `facets-before-filling` · `count-is-not-identity` · `one-todo-per-sentence`，`question` 取规格 §2.1 第一栏、`body` 取第二栏英文原文
- `Presence = "required" | "optional" | "conditional" | "recommended"`；`#projectDocSkeleton` 的谓词为「`required` 或 `recommended` 才发」
- `registry.ts` 的 `overall` / `phase-spec` / `single-spec` 各一节 `## Rejected approaches`（`presence: "recommended"`，位置按规格 §3.2 的邻居表：`overall` 在 `## Boundary rules` 与 `## Constraints` 之间 · `phase-spec` 在 `## Design` 与 `## Constraints` 之间 · `single-spec` 在 `## Acceptance` 与 `## Constraints` 之间）；`plan` 不加
- `SkeletonAssembler` 的逐类节序按同一位置插入该节，体为一行 `:::fill`
- `packages/kairos/tests/skill-anatomy.test.ts` 的 id 相等臂十二项；`self-review-obligations.test.ts` 的 `QUESTION_TITLES` 十二项，三条断言名不再声明个数

#### Steps
- 按规格 §2.1 逐行写入四条新行 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/identity` 的失败信息读出 `SELF_REVIEW_OBLIGATIONS.length` 为 12 且四个新 id 在册
- 把 `skill-anatomy.test.ts` 的 id 数组期待改成十二项（顺序同注册表）· `QUESTION_TITLES` 补到十二项（文案逐字取 `question`）· 三条断言名去个数 —— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts tests/self-review-obligations.test.ts` 绿，且 `grep -c eight packages/kairos/tests/self-review-obligations.test.ts` 为 0
- `Presence` 加第四值，`#projectDocSkeleton` 谓词收成「`required` 或 `recommended`」—— checkable: `tsc --noEmit` 绿；`conditional` 的槽仍不被发出（成对臂在 `skeleton/__tests__`）
- `registry.ts` 三类按邻居表插入该节，`plan` 不加 —— checkable: 三类骨架的节序读出该节在指定邻居之间，`plan` 的骨架不含它
- `SkeletonAssembler` 的逐类节序插入该节、体为一行 `:::fill` —— checkable: `node packages/cdd-engine/src/bin.ts schema get phase-spec --output skeleton /tmp/p.md` 后 `/tmp/p.md` 含 `## Rejected approaches` 与紧随的一行 `:::fill`
- 成对臂：整节删掉 ⇒ `cdd review` 对同一文档零拒绝；删掉一个 `required` 节 ⇒ 仍红 —— checkable: 两条臂在 `judging/__tests__` 上绿
- 跑 docs 四切片 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs` 绿

#### Acceptance
十二行在册 · 三条读者臂同批绿 · `recommended` 在闭集且三类骨架发出该节（`plan` 不发）· `presence` 判据零改动即放过它 · 整节删掉零拒绝（成对：删一个 `required` 节仍红；临时删一行注册表 ⇒ 两条相等臂同时红）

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
- `skill-ref` 加入闭集（按既有形状选结构行或站点行），并在 `Words#refusalRow` 给它一个词 —— checkable: `pnpm -C packages/cdd-engine exec tsc --noEmit` 绿（`rowWord` 的穷尽读不允许新值不被命名）
- `rowsOf` 的逐面行集把 `skill-ref` 放进去 —— checkable: `--dry-run` 的 `checked:` 面在文档派发上印出 `skill-ref`
- 解析面：键归属安装项，解析不到 ⇒ `refused: skill-ref` 的 verdict —— checkable: 把某个键临时改成 `kairos:no-such-skill`，派发被拒且报文含 `skill-ref`；恢复后绿
- 删站点计数的散文（八个文件里那一族说法与逐面行数） —— checkable: `grep -rn "four pre-dispatch station" packages/cdd-engine/src` 与 `grep -rn "plan dispatch nine" packages/cdd-engine/src` 均无输出
- **一次真派发（探针，不是 review 轮）**：以 `/skill:cdd-docs-review` 派发一次，问「同一事实的第二处是哪几类」—— checkable: 孩子的回答同时含 `bilingual README pair` 与 `doc comment`；`--dry-run` 不算（它从不派发子进程）
- 跑引擎套件 —— checkable: `pnpm -C packages/cdd-engine exec vitest run` 绿

#### Acceptance
三键零残座 · `pr` 在册 · `skill-ref` 是闭集成员且可红（喂不存在的键 ⇒ 拒）· 计数拼写字面零命中 · 探针派发的回答含两个正文独有 token · `tsc` 与引擎套件绿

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
- `cdd-spec-writer`：根为 `author-spec`，**Read** 为「本次会话落地的设计决策 + the target's structural contract（phase-spec/overall 变体另读父 overall）」，**Do** 首句不再说 from the session output，**Fail** 首句改为设计决策不可用或写错
- `cdd-plan`：根为 `backfill-design`，它自己起草草稿并把草稿对回设计，**Read** 不再指 landed plan draft
- 三份各零 `superpowers` 命中，digraph 各自单根

#### Steps
- `cdd-design`：删节点与其 `Z1`、Failure Modes 行，digraph 根改 `explore-context`；给 `run-grilling-session` 加护栏那一句 —— checkable: 该文件零 `superpowers`，mermaid 首行为 `A[explore-context]`，且 Do 里出现 `alternatives-before-design` 这个 id
- `cdd-spec-writer`：删节点与其 `Z1`、Failure Modes 行，`author-spec` 的 Read/Do/Fail 三字段按 Produces 改写 —— checkable: 该文件零 `superpowers` 且零 `session output`
- `cdd-plan`：删节点与其 `Z1`、Failure Modes 行，`backfill-design` 吸收草稿（Do 四步 · Read 两条）—— checkable: 该文件零 `superpowers` 且零 `landed plan draft`
- 三份形检查 —— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 绿（节点标签与 `###` 标题双向绑定）

#### Acceptance
三份零 `superpowers` · 三个 digraph 单根且无 `Z1` · 没有节点声明一个无人生产的输入 · `alternatives-before-design` 只以 id 出现在 grilling 入口（成对：任一节点的 Read 点名一个前序已删节点的产物 ⇒ 本任务未完成）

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

#### Steps
- 逐份改三处同名物（标签 · 前一节点 Exit · 标题）—— checkable: anatomy 的双向绑定臂绿，且 `grep -c "self-review" packages/kairos/skills/cdd-spec-writer/SKILL.md` 为 0（标题与标签都已换名）
- 改 Do 为 import 起句，把五问**与机械尾**写在本变体的补充里 —— checkable: Do 的第一个字节是 import 的 ref；`:::fill` 与 angle-bracket 两类机械尾字面仍在节点内
- 改 Read / Exit / Fail 三字段 —— checkable: Read 恰为 `nothing before the import`；Fail 首条含 `BLOCKED (install kairos`
- 改 `self-review-obligations.test.ts` 的节点名字面与名单 —— checkable: `pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` 绿
- 成对自检：把标签漏改一处 —— checkable: `dangling node without a ### node definition` 或 `orphan ### section` 红；补回后绿

#### Acceptance
两份各一个 `run-cdd-docs-review-session`，三处同名物齐 · 五问与机械尾逐字在册 · 测试绿（成对：漏改标签 ⇒ anatomy 两臂逐份红；漏改 Exit ⇒ 作者节点路由到不存在的名字；把 import 从该节点删掉 ⇒ 义务块臂红）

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
- PR 分支点 `mattpocock-skills:pr`，失败面按分支存在（未选 PR ⇒ 不阻断 `close-issues`）
- 该技能 `upstream` 零命中（今天三处：intro 那句 · `Z1` 终端 · I1 正文），加「Upstream superpowers plugin missing」表行

#### Steps
- 写 `finish?` 四选项与 typed-discard 门 —— checkable: 四词齐备，且非字面 `discard` 不落 discard 分支的判据在字节里
- 改 `run-cdd-close-session` 的 Do 为自己拥有两个前置，删其 `Z1` 终端与 Failure Modes 行 —— checkable: 该节点 Do 不以 import 起句
- 改 I1（删指称留结论）与 I2（只留提交规范）—— checkable: I1 里 `upstream` 零命中而 `No Worktrees` 仍在；I2 里 `## Test Plan` 零命中
- PR 分支点 `mattpocock-skills:pr`，并把「未选 PR ⇒ 不阻断 `close-issues`」写成节点内的一句 —— checkable: 该 ref 在文件内出现一次，且 `close-issues` 的 Do 不因它改变
- 改 `description:` 的指称 —— checkable: `grep -c upstream packages/kairos/skills/cdd-close/SKILL.md` 为 0
- 跑 kairos 套件 —— checkable: `pnpm -C packages/kairos exec vitest run` 绿

#### Acceptance
`upstream` 零命中（今天 3）· `git worktree` 与 `GIT_COMMON` 仍零命中（同值臂，只证今天也没有）· 四选项齐备 · typed-discard 成对臂 · `## Test Plan` 零残留 · `pr` ref 在册

#### DependsOn
Task 2

### Task 6: `cdd-docs-review` 的义务指路清单 8 → 12

#### Objective
注册表长到十二行，而这份程序是它的指路面：清单与五处「eight」读数同批改准，其余字节一字不动。

#### Files
packages/kairos/skills/cdd-docs-review/SKILL.md

#### Consumes
Task 1 的十二行注册表 · `self-review-obligations.test.ts#obligationIdsOf`（双向按长度比对）

#### Produces
- 义务指路清单十二条（指路，不是正文）
- 五处「eight」读数改准：`description:` 行 · **Dispatch round** 段 · **Author-side self-check** 段 · **The self-check obligations** 段首 · invariant I1 一句
- 三面判据 · 七类失败目录 · 十一问 · 两种模式 · 三条负面逐字不动

#### Steps
- 指路清单补四条 id —— checkable: `pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` 的双向等长臂绿
- 五处读数改准 —— checkable: `grep -c eight packages/kairos/skills/cdd-docs-review/SKILL.md` 为 0
- 复核未动面 —— checkable: `git diff` 的 hunk 只落在指路清单与那五处；三面判据与失败目录的字节 diff 为空

#### Acceptance
十二条与注册表双向等长 · 五处读数不再写八 · 判据面与失败目录字节零变化（成对：注册表加一行而不改本文件 ⇒ 该臂红）

#### DependsOn
Task 1

### Task 7: 消费面六个面与两条 changeset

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
- 逐面改 kairos README 两语四件（首句 · 行数指面句 · 表行 · `core three`） —— checkable: 两语同一页上该计数的语句彼此一致，且 `grep -c superpowers packages/kairos/README.md` 为 0
- 改根 README 两语两件（首句活计数 · 表行）—— checkable: 两语一致且该页零 superpowers 表行
- 改 `AGENTS.md` 那一句 —— checkable: 该句不再把 superpowers 列为上游
- 改图源两语的 `sublabel` 并重生 —— checkable: `pnpm run emit` 后 `pnpm run emit:check` 绿
- 改 `scripts/emit.ts` 的 marketplace 描述 —— checkable: `emit:check` 绿（`.claude-plugin` 与 `marketplace/source.json` 由其派生）
- 写两条 changeset —— checkable: `.changeset/` 下两条各点名一个包，`pnpm run validate` 的 version-sync 一步绿

#### Acceptance
六面逐面改准 · 同页一致与两语一致各自成立 · `emit:check` fresh · 两条 changeset 各点名一个包（成对：只写 `kairos` 一条 ⇒ 红，`cdd-engine` 的字节变了却没有账）

#### DependsOn
Task 2 · Task 5

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-01 | 七任务三波（波宽 3 / 3 / 1，由 `DependsOn` 派生）：引擎的声明面（注册表 8→12 + 第四个 presence 值 + 三类骨架的 `## Rejected approaches`）· 引用键与派发前可解析 · 三个 import 节点删除 · `run-cdd-docs-review-session` 改写 · `cdd-close` 自持菜单 · `cdd-docs-review` 指路清单 · 消费面六面与两条 changeset | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-01） |
