---
title: 'kairos 只剩一个上游：mattpocock 能力面逐个落位（P50 实施计划）'
doc-type: plan
date: 2026-12-02
slug: 2026-12-02-engine-doc-tooling-p50
base: develop
---

## Constraints

- 规格是唯一设计来源：`docs/kairos/specs/2026-12-02-engine-doc-tooling-p50-design.md`。本计划只给落点与步序，不复述设计理由。
- **本计划的作者是本会话**（宪章 D110）。这不是一句自我提醒，而是一条对读者的约束：任何人接手这份计划时若要改它的设计面，改的是规格，不是在这里另起一段论证。
- **不新增任何评审判据**：`packages/cdd-engine/src/docs/judging/rules.ts` 的规则行零新增。本相位落的是接线（一个 dispatch 面、一个引用键）与四处正文（三个 `SKILL.md` 节点与一处不变量收尾）。
- **写作义务没有检查者**：三个借用想法与作者纪律都是「读起来该是这样」的义务，不由机械臂判。它们的验收写成可由评审面读的形式（节点里有那一条、且是 Do 的第一条），不写成文中找词。
- **计数写成枚举**：`count-is-not-identity`。凡出现一组事物的地方点名成员，不写数字；既有的计数散文面（`channel-closure.guard.test.ts` 注释里的那一句）同批删数。
- **一处改动一个提交**：任务之间不合并提交；`pnpm run validate` 是最终门，中间态不要求全绿 —— `process.test.ts` 与 `frame-assembly.test.ts` 的红点正是任务 1 的工作。
- **两个 changeset 各随它的包**：引擎面的变更集随任务 1，技能面的随任务 2。两条都枚举、都不给计数；级别按 D74 判 minor。
- 引擎命令走本地源码 `node packages/cdd-engine/src/bin.ts`，不是 `npx …@latest`。
- **语言政策**：`packages/kairos/skills/**` 为英文；`docs/kairos/**` 用中文；引擎侧标识符英文。

### Task 1: fix 面有行了 —— `DISPATCH.fix` 按 target 种类分两组

#### Objective
今天 fix 相位在 `dispatchSlotOf` 里落到最后一个 `return null`，而那条注释把「没有槽」当成 fix 面的定义。本任务给 fix 面一张与 review 同形的行集：code-fix 的成员指向诊断程序，docs-fix 的成员不带引用；并把「fix 面没有引用」这条被退休的说法在它的每一个家里改口 —— 包括测试面里断言它的那三处。

#### Files
packages/cdd-engine/src/env/process/host.ts · packages/cdd-engine/src/run/dispatch/frame-assembly.ts · packages/cdd-engine/src/env/process/__tests__/process.test.ts · packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts · packages/cdd-engine/src/surface/commands/__tests__/channel-closure.guard.test.ts · .changeset/p50-fix-face-engine.md

#### Consumes
规格 §1 的总表 · §3 的全部（行集的形状、分组判据、取行路径、散文面点名、两条既有臂）· §6.1 的解析粒度（为什么安装表零改动）· `DISPATCH.review` 的现有形状与 `#REVIEW_SLOTS` · `run/dispatch/values.ts#DispatchValues#roleOf` 对 `DOC_TYPE_VALUES` 的归属

#### Produces
`DISPATCH.fix`（按 `TargetType` 键住的行集，字面 union，与 `review` 同形）· `frame-assembly.ts` 的 `FIX_SLOTS` 域重钉 · `dispatchSlotOf` 对 `RoundPhase` 穷尽（落空的 `return null` 退场）· `REF_KEYS` 增 `mattpocock-skills:diagnosing-bugs` · `host.ts#DISPATCH` 与 `frame-assembly.ts#dispatchSlotOf` 两处注释改口 · `frame-assembly.test.ts` 三处（文件头注释、fix 面 positional pin 的行内注释、测试标题）改口 · `process.test.ts` 的孤儿槽臂覆盖 fix 行 · `channel-closure.guard.test.ts` 的名册期望集与注释删数 · 一条「六个键里只有 code-fix 那一组带引用」的 pin · 引擎 changeset

#### Steps
1. `host.ts` 的 `DispatchTable` 加 `fix` 面，字面 union 写在 `satisfies` 上（写错键是编译错）。`DISPATCH.fix` 的 `wave` 与 `branch` 行填 `mattpocock-skills:diagnosing-bugs`，`DocType` 的成员填「无引用」的那种值 —— 用什么值表达「这一格是空的」是这一步要定的第一件事：**不要用空串**（它和「忘了填」无从区分），用 `null` 或一个显式的闭集名，并让 `dispatchSlotOf` 的返回类型说清它与「这个相位没有面」不是同一个答案。
2. `REF_KEYS` 加那一个键。安装表零改动 —— 命名空间已经有一行。
3. `frame-assembly.ts`：`FIX_SLOTS` = `DISPATCH.fix` 的域重钉（与 `#REVIEW_SLOTS` 逐字同形），`dispatchSlotOf` 改成对整个 `RoundPhase` 穷尽。跑 `node packages/cdd-engine/src/bin.ts` 的任一 dry-run，确认 docs-fix 的 prompt 与今天逐字相同、code-fix 的 prompt 以该技能的 per-harness 形起头。
4. 五处改口（退休的是**理由**不是行为）：`host.ts#DISPATCH` 的注释 · `frame-assembly.ts#dispatchSlotOf` 的注释 · `frame-assembly.test.ts` 的文件头 · 同一个文件里 fix 面 positional pin 的行内注释 · 同一个文件里那个把「没有槽」写进标题的测试标题。docs-fix 不带前缀的行为与断言都保留。
5. 两条既有臂扩面：`process.test.ts` 的「每个被派发的引用键都在册、表里没有孤儿槽」覆盖 fix 行；`channel-closure.guard.test.ts` 的 per-harness 名册期望集加一名成员，并把它注释里那句计数删掉（枚举在它旁边，数字是它的第二处）。
6. 加一条 pin：六个键里带引用的恰好是 code-fix 那一组 —— 判法读 `DISPATCH.fix` 的键与值，不引入第二份分组表。反向读一次：把 `phase-spec` 那一格填上一个键，pin 必须红。
7. `pnpm -C packages/cdd-engine exec vitest run` 三个测试面全绿；写 `.changeset/p50-fix-face-engine.md`（枚举：一个新的 dispatch 面 · 一个新引用键 · `dispatchSlotOf` 的相位穷尽 · 两条既有臂的覆盖扩面 · 五处改口）。

#### Acceptance
- `DISPATCH.fix` 存在，键域是 `TargetType` 的字面值；`wave` 与 `branch` 指向 `mattpocock-skills:diagnosing-bugs`，`DocType` 的成员不带引用。
- `dispatchSlotOf` 的返回类型里再没有「落空」这一态：每个 `RoundPhase` 都有答案，docs-fix 的答案是那张表里的空格，不是 `null` 这个「没有面」的答案。
- `REF_KEYS` 含那个新键；`env/provision/plugins.ts` 零改动（与规格 §6.1 的解析粒度一致）。
- 「fix 面没有引用」在 `packages/cdd-engine/src/` 里零残座 —— 按位置点名的那五处都不再有这个说法；docs-fix 不带前缀的断言仍在。
- 把 `DISPATCH.fix` 的任一文档面填上引用 ⇒ 那条 pin 红；把 `DISPATCH.fix` 的键换成一个不是 `TargetType` 的词 ⇒ `satisfies` 处编译错。
- 三条测试面全绿；`channel-closure.guard.test.ts` 的注释不再出现计数。

#### DependsOn
无（引擎面本相位不与技能面共享文件）

### Task 2: `author-spec` 与 `author-plan` —— 三个想法与作者纪律

#### Objective
把三个借来的想法与作者纪律落进两个 writer 节点的 Do，**不新开任何 `##` 节、不新开任何 `###` 节点**：一处是写验收前先点缝，两处在计划作者那一侧（任务大小、wide refactor 的 expand–contract）；作者纪律是这两处共用的第一条 —— spec 与 plan 由本会话写，不交给只有 brief 的子进程。

#### Files
packages/kairos/skills/cdd-spec-writer/SKILL.md · packages/kairos/skills/cdd-plan/SKILL.md · .changeset/p50-author-discipline-skills.md

#### Consumes
规格 §4.2（三个想法的落点与「为什么不开新节」）· §4.3（三者都不带判据）· §9（作者纪律的规则、理由与物证的形状）· 宪章 D110 · `packages/kairos/tests/skill-anatomy.test.ts` 的节与节点白名单

#### Produces
`cdd-spec-writer#author-spec` 的 Do：seam 段 + 作者纪律（第一条）· `cdd-plan#author-plan` 的 Do：`**Task sizing**` · `**Wide refactors**` + 作者纪律（第一条）· 技能 changeset

#### Steps
1. `author-spec` 的 Do 开头加作者纪律那一条：这份稿由本会话写，不交给一个只有 brief 的子进程；理由一句话、通用原则（brief 不是文档的一部分，转述的走样没有读者能看见）。**位置是 Do 的第一条**，不是附注。
2. 同一个节点加 seam 段：写验收之前先点这一相位在哪测 —— 优先用既有缝、取能达到该行为的最高一道、缝集越小越好；用户对这些缝的确认走既有的 approval gate，不新开一次确认；验收行点的是缝。
3. `author-plan` 的 Do 开头放同一条作者纪律（逐字同一条，不写成第二个版本 —— 两处措辞若漂移，下一次就是两份纪律）。
4. 同一个节点加 `**Task sizing**` 与 `**Wide refactors**` 两条，与节点里既有的粗体小面同形。wide refactor 的边只许用 `#### DependsOn` 表达；不新增 slot、不新增字段。
5. 确认节点与会话的结构面零变化：`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 全绿（新开一个 `##` 或 `###` 会逐份报 finding）。
6. 写 `.changeset/p50-author-discipline-skills.md`（枚举：两个 writer 节点的正文 · 一条作者纪律 · 三个借来的想法）。

#### Acceptance
- 两个节点的 Do 第一条都是作者纪律，理由写成通用原则，不带相位号与程序史。
- `author-spec` 的 Do 含 seam 段；`author-plan` 的 Do 含 `**Task sizing**` 与 `**Wide refactors**`；wide refactor 的边只用 `#### DependsOn`。
- 两个 `SKILL.md` 的 `##` 与 `###` 集合与相位前逐字相同（`skill-anatomy.test.ts` 全绿是这条的执行面）。
- `packages/cdd-engine/src/docs/judging/rules.ts` 的规则行零新增 —— 三个想法都不带判据。
- 两个文件都不出现相位号与程序史；出现即那条不再是指令文档。

#### DependsOn
无（与任务 1 不共享文件；与任务 3 不同文件）

### Task 3: `cdd-design` —— 收掉「delegated」作为可选安排

#### Objective
`cdd-design` 今天把「在这一会话里写」与「交给 delegated writer」并列成一种可选安排。作者纪律裁定之后，那个并列不存在了：writer 是**这个会话 import 的程序**，不是它交出去的活。本任务收掉这个说法在该文件里的每一处，实质（design first、零实现派发、流结束在 writer 流）一字不动。

#### Files
packages/kairos/skills/cdd-design/SKILL.md

#### Consumes
规格 §9.4 的 B 行与 §9.1 的规则 · 宪章 D110 · `cdd-design` 现有的 `run-cdd-spec` · `run-cdd-overall` · `I1` · `I3` 四处措辞

#### Produces
`run-cdd-spec` 与 `run-cdd-overall` 的正文：writer 写成「在本会话 import 的那个程序」· `I1` 的收尾仍说「流程结束在 writer 流、不结束在实现」但去掉 delegated 的说法 · `I3` 同批

#### Steps
1. 先按位置把这四处的现有说法读全（`run-cdd-spec` 的 Do 与 Read · `run-cdd-overall` · `I1` 收尾 · `I3`），把「delegated」在这个文件里承担的**每一种**含义列出来 —— 它们不一定同义，而裁决只针对「作为一种可选安排」那一种。
2. 逐处改成「本会话 import 的程序」；`I1` 与 `I3` 的实质句保持不动。
3. 复核：这个文件里不再有「把稿子交出去」作为一种可选做法的说法；`run-cdd-spec` 仍指向 `cdd-spec-writer` 的自检程序，漂移条款不丢。
4. `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 全绿。

#### Acceptance
- 「delegated」在该文件里不再作为「一种可选的安排」出现 —— 四处都读过，改动逐处可指。
- `I1` 的实质（design first · 零实现派发）与 `I3` 的实质（spec 批准即提交）逐字不变。
- `run-cdd-spec` 仍把自检程序指向 `cdd-spec-writer`。
- 文件的 `##` 与 `###` 集合与相位前逐字相同。

#### DependsOn
无（与任务 2 不同文件）

## Execution order

一波：任务 1 · 任务 2 · 任务 3（三者不共享文件，`DependsOn` 全空 ⇒ 同一层）。波次评审判三份改动的并集；之后走 `cdd-dev` 的既有链（implement → review → fix → branch review → close）。

相位闭合时回填宪章 P50 行的两格，并把交付证据写进该行的验收列。
