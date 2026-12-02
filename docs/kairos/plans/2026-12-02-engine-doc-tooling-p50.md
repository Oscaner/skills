---
title: 'kairos 只剩一个上游：mattpocock 能力面逐个落位（P50 实施计划）'
doc-type: plan
date: 2026-12-02
slug: 2026-12-02-engine-doc-tooling-p50
base: develop
---

## Constraints

- 规格是唯一设计来源：`docs/kairos/specs/2026-12-02-engine-doc-tooling-p50-design.md`。本计划只给落点与步序，不复述设计理由；设计面的改动一律回规格改，不在这里另起一段论证（宪章 D110 的同一个读法）。
- **本计划的作者是本会话**（D110）：spec 与 plan 不交给只有 brief 的子进程。这条同时约束读者——要改设计面，改的是规格。
- **不新增任何评审判据**：`packages/cdd-engine/src/docs/judging/rules.ts` 的规则行零新增。本相位落的是接线（一个 dispatch 面、一个引用键）与技能正文（两个 writer 节点、`cdd-design` 的四处措辞）。
- **写作义务没有检查者**：三个借用想法与作者纪律都是读起来该是这样的义务。它们的执行面写成「节点里有那一条、且是 Do 的第一条」，由评审面读，不写成在文中找词。
- **计数写成枚举**（`count-is-not-identity`）：凡出现一组事物的地方点名成员，不写数字；既有的计数散文面（`channel-closure.guard.test.ts` 注释里那一句）同批删数。
- **一处改动一个提交**：任务之间不合并提交；`pnpm run validate` 是最终门，中间态不要求全绿——`process.test.ts` 与 `frame-assembly.test.ts` 的红点正是任务 1 的工作。
- **两个 changeset 各随它的包**：引擎面的随任务 1，技能面的随任务 2。两条都枚举、都不给计数；级别按 D74 判 minor。
- **波次**：三个任务的 `DependsOn` 全空且不共享文件 ⇒ 同一层，一波派发。波次评审判三份改动的并集，之后走 `cdd-dev` 的既有链（implement → review → fix → branch review → close）；相位闭合时回填宪章 P50 行的两格并把交付证据写进该行的验收列。
- 引擎命令走本地源码 `node packages/cdd-engine/src/bin.ts`，不是 `npx …@latest`。
- **语言政策**：`packages/kairos/skills/**` 为英文；`docs/kairos/**` 用中文；引擎侧标识符英文。

### Task 1: fix 面有行了 —— `DISPATCH.fix` 按 target 种类分两组

#### Objective
今天 fix 相位在 `dispatchSlotOf` 里落到最后一个 `return null`，而那条注释把「没有槽」当成 fix 面的定义。本任务给 fix 面一张与 review 同形的行集：code-fix 的成员指向诊断程序，docs-fix 的成员不带引用；并把那条被退休的理由在它的每个家里改口——包括测试面里断言它的三处。

#### Files
packages/cdd-engine/src/env/process/host.ts · packages/cdd-engine/src/run/dispatch/frame-assembly.ts · packages/cdd-engine/src/env/process/__tests__/process.test.ts · packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts · packages/cdd-engine/src/surface/commands/__tests__/channel-closure.guard.test.ts · .changeset/p50-fix-face-engine.md

#### Consumes
规格 §1 的总表 · §3 全部（行集形状、分组判据、取行路径、散文面点名、两条既有臂）· §6.1 的解析粒度（为什么安装表零改动）· `DISPATCH.review` 的现有形状与 `frame-assembly.ts` 的 `REVIEW_SLOTS` · `run/dispatch/values.ts#DispatchValues#roleOf` 对 `DOC_TYPE_VALUES` 的归属

#### Produces
`DISPATCH.fix`（按 `TargetType` 键住的行集，字面 union，与 `review` 同形）· `frame-assembly.ts` 的 `FIX_SLOTS` 域重钉 · `dispatchSlotOf` 对 `RoundPhase` 穷尽（落空的 `return null` 退场）· `REF_KEYS` 增 `mattpocock-skills:diagnosing-bugs` · `host.ts#DISPATCH` 与 `frame-assembly.ts#dispatchSlotOf` 两处注释改口 · `frame-assembly.test.ts` 三处（文件头注释 · fix 面 positional pin 的行内注释 · 把「没有槽」写进标题的测试标题）改口 · `process.test.ts` 的孤儿槽臂覆盖 fix 行 · `channel-closure.guard.test.ts` 的名册期望集加一名成员且注释删数 · 一条「六个键里只有 code-fix 那一组带引用」的 pin · 引擎 changeset

#### Steps
- 给 `host.ts` 的 `DispatchTable` 加 `fix` 面，键域写成 `TargetType` 的字面 union 并落在 `satisfies` 上。**「这一格是空的」用什么值表达是这一步的第一个决定**：不要用空串（与「忘了填」无从区分），用 `null` 或一个显式的闭集名，并让取行函数的返回类型说清它与「这个相位没有面」不是同一个答案 —— checkable: `pnpm exec tsc --noEmit -p packages/cdd-engine` 绿；把 `fix` 的任一键写成一个不是 `TargetType` 的词 ⇒ 同一个命令红
- `REF_KEYS` 加 `mattpocock-skills:diagnosing-bugs`，安装表零改动 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/env/process` 绿（ref 臂与解析臂都走 `REF_KEYS` 自己），且 `git diff --stat packages/cdd-engine/src/env/provision/plugins.ts` 为空
- `frame-assembly.ts` 加 `FIX_SLOTS`（与 `REVIEW_SLOTS` 逐字同形），`dispatchSlotOf` 改成对 `RoundPhase` 穷尽 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/dispatch` 绿；`node packages/cdd-engine/src/bin.ts fix --type phase-spec --round-id 0 --reviews /dev/null --dry-run` 的 `child:` 行不带引用前缀，把 `--type` 换成 `wave` 后带该技能的 per-harness 形（两次都只看 `child:` 那一行，不看其余输出）
- 五处改口，**退休的是理由不是行为**：`host.ts#DISPATCH` 的注释 · `frame-assembly.ts#dispatchSlotOf` 的注释 · `frame-assembly.test.ts` 的文件头 · 同一个文件里 fix 面 positional pin 的行内注释 · 同一个文件里那个测试标题。docs-fix 不带前缀的行为与断言都保留 —— checkable: `grep -rn "carries none\|resolves no dispatch slot\|no prefix on the fix face" packages/cdd-engine/src` 零命中，而 `pnpm -C packages/cdd-engine exec vitest run src/run/dispatch` 仍绿（行为未变）
- 两条既有臂扩面：`process.test.ts` 的孤儿槽臂覆盖 fix 行；`channel-closure.guard.test.ts` 的名册期望集加一名成员并删掉注释里的计数 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/env/process src/surface/commands` 绿；把 fix 行的引用换成一个 `REF_KEYS` 之外的键 ⇒ 第一条红（而 `skill-ref` 站点不因此红——它判命名空间，两臂判的不是同一件事）
- 加一条 pin：六个键里带引用的恰好是 code-fix 那一组。判法读 `DISPATCH.fix` 的键与值，不引入第二份分组表 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/dispatch` 绿；把 `phase-spec` 那一格填上一个键 ⇒ 该 pin 红
- 写 `.changeset/p50-fix-face-engine.md`（枚举：一个新的 dispatch 面 · 一个新引用键 · `dispatchSlotOf` 的相位穷尽 · 两条既有臂的覆盖扩面 · 五处改口）—— checkable: `pnpm exec changeset status` 列出该包与 minor 级别；正文里不出现数字（成对：把「五处」写回去 ⇒ 与本相位的 `count-is-not-identity` 相抵，评审面据此判）

#### Acceptance
`DISPATCH.fix` 存在且键域是 `TargetType` 的字面值；`wave` 与 `branch` 指向 `mattpocock-skills:diagnosing-bugs`，`DocType` 的成员不带引用 · `dispatchSlotOf` 的返回类型里再没有「落空」这一态——每个 `RoundPhase` 都有答案，docs-fix 的答案是那张表里的空格而不是「没有面」 · `REF_KEYS` 含新键且 `plugins.ts` 零改 · 「fix 面没有引用」在 `packages/cdd-engine/src/` 里零残座，docs-fix 不带前缀的断言仍在 · 成对：文档面填引用 ⇒ pin 红；键写错 ⇒ `satisfies` 处编译错；引用换成一个不在册的键 ⇒ 孤儿槽臂红而 `skill-ref` 不红

#### DependsOn
none

### Task 2: `author-spec` 与 `author-plan` —— 三个想法与作者纪律

#### Objective
把三个借来的想法与作者纪律落进两个 writer 节点的 Do，**不新开任何 `##` 节、不新开任何 `###` 节点**：一处是写验收前先点缝，两处在计划作者那一侧（任务大小、wide refactor 的 expand–contract）；作者纪律是这两处的第一条——spec 与 plan 由本会话写，不交给只有 brief 的子进程。

#### Files
packages/kairos/skills/cdd-spec-writer/SKILL.md · packages/kairos/skills/cdd-plan/SKILL.md · .changeset/p50-author-discipline-skills.md

#### Consumes
规格 §4.2（三个想法的落点与「为什么不开新节」）· §4.3（三者都不带判据）· §9（作者纪律的规则、理由与物证的形状）· 宪章 D110 · `packages/kairos/tests/skill-anatomy.test.ts` 的节与节点白名单

#### Produces
`cdd-spec-writer#author-spec` 的 Do：作者纪律（第一条）+ seam 段 · `cdd-plan#author-plan` 的 Do：作者纪律（第一条）+ `**Task sizing**` + `**Wide refactors**` · 技能 changeset

#### Steps
- `author-spec` 的 Do 开头加作者纪律：这份稿由本会话写，不交给一个只有 brief 的子进程；理由一句话、通用原则（brief 不是文档的一部分，转述的走样没有读者能看见）。位置是 Do 的第一条，不是附注 —— checkable: `sed -n "/^### \`author-spec\`/,/^### /p" packages/kairos/skills/cdd-spec-writer/SKILL.md` 的 `**Do**` 行里，这条纪律排在所有其它分句之前
- 同一个节点加 seam 段：写验收之前先点这一相位在哪测——优先既有缝、取能达到该行为的最高一道、缝集越小越好；用户确认走既有 approval gate，不新开一次确认；验收行点的是缝 —— checkable: 同一次读取里该节点含 seam 这一个词承载的要求（`grep -c seam` 在该节点段内非零），且 `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 绿
- `author-plan` 的 Do 开头放同一条作者纪律，**逐字同一条**（不写成第二个版本——两处措辞漂移就是两份纪律）—— checkable: 两个文件里这条纪律的那句话 `diff` 为空
- 同一个节点加 `**Task sizing**` 与 `**Wide refactors**` 两条，与节点里既有的粗体小面同形；wide refactor 的边只许用 `#### DependsOn` 表达，不新增 slot、不新增字段 —— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 绿（该测试还读节点的元素集，缺元素即红）；`grep -c "\*\*Task sizing\*\*\|\*\*Wide refactors\*\*" packages/kairos/skills/cdd-plan/SKILL.md` 为 2
- 确认结构面零变化：两个文件不出现相位号与程序史 —— checkable: `grep -nE "P[0-9]+|阶段|相位 [0-9]" packages/kairos/skills/cdd-spec-writer/SKILL.md packages/kairos/skills/cdd-plan/SKILL.md` 零命中
- 写 `.changeset/p50-author-discipline-skills.md`（枚举：两个 writer 节点的正文 · 一条作者纪律 · 三个借来的想法）—— checkable: `pnpm exec changeset status` 列出该包与 minor 级别；正文不出现数字

#### Acceptance
两个节点的 Do 第一条都是作者纪律，理由写成通用原则，不带相位号与程序史 · `author-spec` 含 seam 段；`author-plan` 含 `**Task sizing**` 与 `**Wide refactors**`，后者的边只用 `#### DependsOn` · 两个 `SKILL.md` 的 `##` 与 `###` 集合与相位前逐字相同（`skill-anatomy.test.ts` 全绿是执行面） · `rules.ts` 的规则行零新增（三个想法都不带判据） · 两个文件不出现相位号与程序史

#### DependsOn
none

### Task 3: `cdd-design` —— 收掉「delegated」作为可选安排

#### Objective
`cdd-design` 今天把「在这一会话里写」与「交给 delegated writer」并列成一种可选安排。作者纪律裁定之后那个并列不存在了：writer 是这个会话 import 的程序，不是它交出去的活。本任务收掉这个说法在该文件里的每一处，实质（design first · 零实现派发 · 流结束在 writer 流）一字不动。

#### Files
packages/kairos/skills/cdd-design/SKILL.md

#### Consumes
规格 §9.4 的 B 行与 §9.1 的规则 · 宪章 D110 · `cdd-design` 现有的 `run-cdd-spec` · `run-cdd-overall` · `I1` · `I3` 四处措辞

#### Produces
`run-cdd-spec` 与 `run-cdd-overall` 的正文：writer 写成「在本会话 import 的那个程序」· `I1` 的收尾与 `I3` 同批去掉那个说法，实质句不动

#### Steps
- 先按位置把这四处的现有说法读全，把 `delegated` 在这个文件里承担的**每一种**含义列出来——它们不一定同义，而裁决只针对「作为一种可选安排」那一种 —— checkable: `grep -c delegated packages/kairos/skills/cdd-design/SKILL.md` 的读数与读全后列出的处数相等（列不出就等于没读全，这一步不通过）
- 逐处改成「本会话 import 的程序」；`I1` 与 `I3` 的实质句保持不动 —— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 绿；`git diff` 的 hunk 只落在这四处
- 复核：这个文件里不再有把稿子交出去作为一种可选做法的说法，且 `run-cdd-spec` 仍指向 `cdd-spec-writer` 的自检程序 —— checkable: `grep -n "instead of delegated\|the delegated writer" packages/kairos/skills/cdd-design/SKILL.md` 零命中；同一次读取里 `cdd-spec-writer` 仍在 `run-cdd-spec` 段内

#### Acceptance
`delegated` 在该文件里不再作为「一种可选的安排」出现——四处都读过，改动逐处可指 · `I1` 的实质（design first · 零实现派发）与 `I3` 的实质（spec 批准即提交）逐字不变 · `run-cdd-spec` 仍把自检程序指向 `cdd-spec-writer` · 文件的 `##` 与 `###` 集合与相位前逐字相同

#### DependsOn
none

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-02 | 初稿（本会话写出，宪章 D110）：三个任务一层一波 —— ① fix 面有行了（`DISPATCH.fix` 按 target 种类分两组 · `dispatchSlotOf` 相位穷尽 · 新引用键 · 五处改口 · 两条臂扩面 · 一条 pin）② 两个 writer 节点的三个借用想法与作者纪律 ③ `cdd-design` 收掉 delegated 那个可选安排。`Steps` 每步带 `checkable:`；成对臂写在验收里 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-02） |
