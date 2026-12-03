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
- **不新增任何评审判据**：`packages/cdd-engine/src/docs/judging/rules.ts` 的规则行零新增。本相位落的是接线（一个 dispatch 面、一个引用键）· 技能正文（`cdd-spec-writer#author-spec` · `cdd-plan#author-plan` 两个 writer 节点，以及 `cdd-design` 的 `run-cdd-spec` · `run-cdd-charter` · `I1` · `I3`）· `--round` 的三面退役（`declare.ts` 的通道行与 `review` 键集两侧同删，外加两份随包 README 的选项举例）· `host.ts` 的类型面收拢（`DispatchTable` 的键域由一个常量元组派生）与 `frame-assembly.ts` 两条对账的角色注释。
- **写作义务没有检查者**：三个借用想法、作者纪律与 `cdd-design` 的 `delegated` 收口都是读起来该是这样的义务。执行面按各自真正落的位置写，不合成一句，也不写成在文中找词：
  - `**Write authority**` 的收紧 —— 规则在每份文件里只有一个陈述，位置在 `**Invocation discipline**` 段；评审面读「只有一个陈述」与「那段外没有第二个陈述」。
  - 三个借来的想法（`author-spec` 的 seam 段 · `author-plan` 的 `**Task sizing**` 与 `**Wide refactors**`）—— 落在两个 `author-*` 节点的正文里，**不规定位置**（规格 §4.2 只要求落在节点正文里）；评审面读「节点里有它」。
  - `delegated` 说法的收口 —— `cdd-design` 的 `run-cdd-spec` · `run-cdd-charter` · `I1` · `I3` 按位置点名，逐处可指。
- **计数写成枚举**（`count-is-not-identity`）：凡出现一组事物的地方点名成员，不写数字；既有的计数散文面（`channel-closure.guard.test.ts` 的注释）同批重写成推导全集的形状，删数是它的副产品。
- **一处改动一个提交**：任务之间不合并提交；`pnpm run validate` 是最终门，中间态不要求全绿——`process.test.ts` 与 `frame-assembly.test.ts` 的红点正是任务 1 的工作。
- **changeset 随交付**：每条交付随它自己声明的那份改动落地，正文各枚举清单、不给计数，级别按 D74 判 minor —— fix 面那份枚举 `DISPATCH` 的 fix 面 · `REF_KEYS` 的新键 · `dispatchSlotOf` 的相位穷尽 · 既有臂的覆盖扩面 · 改口的那几处注释与测试标题；`--round` 那份枚举三面 —— 被删的两侧 · 解析面那一半（携带该旗标的调用从静默忽略变成 usage 拒绝）· 发布面那一半（两份随包 README 的选项举例里都不再有它，两语同形）；技能面正文那份枚举两个 writer 的 `**Write authority**` 收紧 · 三个借来的想法 · `cdd-design` 的 `delegated` 收口；类型面那份由 Task 4 自己声明（枚举 `DispatchTable` 的键域收成一处 · 两条对账的名字与注释 · 零 import 未变），本汇总不复述它 —— 一条交付一份账，一个家。份数由任务切分决定，本计划不点它的数 —— 同包条目的合并由 `changeset version` 负责，它们是各自的账，不是同一条账的两处。
- **波次**：`DependsOn` 派生出**两层** —— {1,2,3} 与 {4}（Task 4 依赖 Task 1：同一对文件，且 fix 面必须先存在）。层宽 3 / 1，都在 `MAX_TASKS_PER_WAVE` 之内；实际派发批次是 3 + 1 —— Task 1–3 已交付，Task 4 是它自己的一批。层与批都由 `TaskGraph#batches()` 派生（派发与波宽门读同一次分解），说成两件事，但不说成两个值。
- 引擎命令走本地源码 `node packages/cdd-engine/src/bin.ts`，不是 `npx …@latest`。
- **语言政策**：`packages/kairos/skills/**` 为英文；`docs/kairos/**` 用中文；引擎侧标识符英文。

### Task 1: fix 面有行了 —— `DISPATCH.fix` 按 target 种类分两组

#### Objective
今天 fix 相位在 `dispatchSlotOf` 里落到最后一个 `return null`，而那条注释把「没有槽」当成 fix 面的定义。本任务给 fix 面一张按 `TargetType` 键住的行集：code-fix 的成员指向诊断程序，docs-fix 的成员不带引用。**「与 review 同形」指的是域的写法**——一张 `Readonly<Record<TargetType, …>>`、键域是字面 union、落在 `satisfies` 上——**不是行类型相同**：fix 行有它自己的值类型，因为它的两组里有一组本来就不带引用。并把那条被退休的理由在它的每个家里改口——`host.ts#DISPATCH` 的注释 · `frame-assembly.ts#dispatchSlotOf` 的注释 · `frame-assembly.ts#skillRefOf` 的文档注释（它是 `dispatchSlotOf` 唯一的调用者，随它的穷尽一起窄化）· `frame-assembly.test.ts` 的文件头注释 · 同一个文件里 fix 面 positional pin 的行内注释 · 同一个文件里那个测试标题。

#### Files
packages/cdd-engine/src/env/process/host.ts · packages/cdd-engine/src/run/dispatch/frame-assembly.ts · packages/cdd-engine/src/env/process/__tests__/process.test.ts · packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts · packages/cdd-engine/src/surface/commands/__tests__/channel-closure.guard.test.ts · .changeset/p50-fix-face-engine.md

#### Consumes
规格 §1 的总表 · §3 全部（行集形状、分组判据、取行路径、散文面点名、两条既有臂）· §6.1 的解析粒度（为什么安装表零改动）· `DISPATCH.review` 的现有形状与 `frame-assembly.ts` 的 `REVIEW_SLOTS` · `run/dispatch/values.ts#DispatchValues.#roleOf` 对 `DOC_TYPE_VALUES` 的归属

#### Produces
`DISPATCH.fix`（按 `TargetType` 键住的行集，字面 union，域的写法与 `review` 同形而行类型不同）· `frame-assembly.ts` 的 `FIX_SLOTS` 域重钉 · `dispatchSlotOf` 对 `RoundPhase` 穷尽（落空的 `return null` 退场）· `REF_KEYS` 增 `mattpocock-skills:diagnosing-bugs` · `host.ts#DISPATCH` · `frame-assembly.ts#dispatchSlotOf` 与 `frame-assembly.ts#skillRefOf` 的注释改口（后者是前者的唯一调用者，返回类型一窄，它的注释就是残座）· `frame-assembly.test.ts` 的文件头注释 · fix 面 positional pin 的行内注释 · 把「没有槽」写进标题的那个测试标题，同批改口 · `process.test.ts` 的孤儿槽臂覆盖 fix 行 · `channel-closure.guard.test.ts` 的名册期望集加一名成员且注释重写成完整推导 · 一条「`TargetType` 的键里只有 code-fix 那一组带引用」的 pin · 引擎 changeset

#### Steps
- 给 `host.ts` 的 `DispatchTable` 加 `fix` 面，键域写成 `TargetType` 的字面 union 并落在 `satisfies` 上。**「这一格是空的」用什么值表达是这一步的第一个决定**：不要用空串（与「忘了填」无从区分），用一个带判别词的闭集 —— `{ kind: "ref", ref }` 与 `{ kind: "none" }` —— 于是「这一格是空的」是一个值，与「这个相位没有面」不是同一个答案。**为什么不能沿用 `ReviewDispatchRow`**：那种值类型只装得下「有引用」，而 fix 面的两组里有一组本来就没有；装不下的类型会把人推回空串，而空串正是上一条禁掉的那个值 —— checkable: `pnpm exec tsc --noEmit -p packages/cdd-engine` 绿；把 `fix` 的任一键写成一个不是 `TargetType` 的词 ⇒ 同一个命令红
- `REF_KEYS` 加 `mattpocock-skills:diagnosing-bugs`，安装表零改动 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/env/process src/env/provision` 绿。**这一步点的是「键解析得到安装行」，所以它得跑管这件事的那条臂**：`src/env/process` 的臂只从键派生 `REFS`，一个命名空间写错的键在那里照样绿；按 `REF_KEYS` 逐键取安装行、并以 `PluginRoster.unresolved(REF_KEYS)` 收口的那条臂住在 `packages/cdd-engine/src/env/provision/__tests__/provision.test.ts`，所以过滤器扩到 `src/env/provision` —— 且 `git diff --stat packages/cdd-engine/src/env/provision/plugins.ts` 为空
- `frame-assembly.ts` 加 `FIX_SLOTS`（域的写法与 `REVIEW_SLOTS` 同形：一张 `Readonly<Record<TargetType, …>>`、键域是字面 union、落在 `satisfies` 上；行类型是第 1 步那个带判别词的值类型），`dispatchSlotOf` 改成对 `RoundPhase` 穷尽 —— 同一个文件里的 `skillRefOf` 是它**唯一的调用者**，随它的穷尽一起窄化（`slot === null` 那一支换成对闭集的直接取值），它的文档注释同步改口，这是第 4 步门里第六句字面量的位置 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/dispatch` 绿；`frame-assembly.test.ts` 现有的 ref 臂扩成同一个 positional pin 读两个 frame —— `wave` 的 code-fix prompt 以该技能的 per-harness 形起头（`REFS[DISPATCH.fix.wave.ref][host]`），`phase-spec` 的 docs-fix prompt 与 band 的字节相等、不带前缀；成对：把 fix 行的引用摘掉 ⇒ 第一条红。**这条成对臂读测试面，不读 CLI 预览**：`cdd fix --dry-run` 不是跑不对，是**跑不了** —— `fix` 的旗标集里没有轮号旗标（`ARGV_CHANNEL` 里的轮号旗标叫 `--round`，且不在 `fix` 声明的键集里），`--type phase-spec` 缺 `--spec`、`--type wave` 缺 `--plan` 与 `--tasks` 都在派发前被拒；即便补齐，`--dry-run` 在轮次在飞时答的是 held 块，`child:` 行根本不存在，而这一步的执行者正是飞行中的 implement 轮本身。写下来是为了不让下一个执行者再试一次。
- 改口的位置逐个点名，**退休的是理由不是行为**：`host.ts#DISPATCH` 的注释 · `frame-assembly.ts#dispatchSlotOf` 的注释 · `frame-assembly.ts#skillRefOf` 的文档注释 · `frame-assembly.test.ts` 的文件头 · 同一个文件里 fix 面 positional pin 的行内注释 · 同一个文件里那个测试标题。docs-fix 不带前缀的行为与断言都保留 —— checkable: `grep -rnF -e "The fix face carries no" -e "the fix face carries none" -e "a face with no slot (fix) carries no prefix" -e "The fix face resolves no dispatch slot" -e "carries no prefix on the fix face" -e "frame resolves no slot" packages/cdd-engine/src/env/process/host.ts packages/cdd-engine/src/run/dispatch/frame-assembly.ts packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts` 零命中，而 `pnpm -C packages/cdd-engine exec vitest run src/run/dispatch` 仍绿（行为未变）。**门按它要关的那一句字面量取，不按公共词根取、也不按整句取**：词根是别人的措辞 —— `carries no` 在这个仓到处都是（`surface/render/route.ts` · `docs/grammar/markdown-document.ts` · `run/ledger/ledger.ts` 等等，多数与 fix 面无关），按它取门，改口的那几处落完仍会红在别人的注释上，让它绿只剩越界改别人文件或删掉这条门两条路；按整句取又会栽在另一侧 —— `host.ts#DISPATCH` 的那一句在树里折成两行，整句 grep 永远零命中、门永远绿。所以每一处取**它自己那一行上的**字面量，判法只读承载它们的三个文件。第六句在 `frame-assembly.ts#skillRefOf` 的文档注释里（「or null when the frame resolves no slot」），它随第 3 步的窄化一起改口。**一个函数的注释是它行为的陈述**，所以行为一变、注释就是残座 —— 而残座只在「按位置点名」的门里看得见：按词根取的门看不见它，按标签取的门也看不见它
- 既有臂随新行扩面：`process.test.ts` 的孤儿槽臂覆盖 fix 行；`channel-closure.guard.test.ts` 的名册期望集加一名成员，**那段注释重写成推导全集的形状** —— implement 面一个引用 · review 六行解析出两个引用 · fix 面的 code 组一个引用 —— 删数是它的副产品，只删数会留下一个说得通却少一名成员的推导，那是比数字更坏的残座 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/env/process src/surface/commands` 绿；把 fix 行的引用换成一个 `REF_KEYS` 之外的键（替换键保留已安装的命名空间，例如 `mattpocock-skills:not-a-skill`）⇒ 第一条红（而 `skill-ref` 站点不因此红——它判命名空间，两臂判的不是同一件事）
- 加一条 pin：`TargetType` 的键里带引用的恰好是 code-fix 那一组。判法读 `DISPATCH.fix` 的键与值，不引入第二份分组表 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/dispatch` 绿；把 `phase-spec` 那一格填上一个键 ⇒ 该 pin 红
- 写 `.changeset/p50-fix-face-engine.md`（枚举：一个新的 dispatch 面 · 一个新引用键 · `dispatchSlotOf` 的相位穷尽 · 既有臂的覆盖扩面 · 改口的那几处注释与测试标题）—— checkable: `pnpm exec changeset status` 列出该包与 minor 级别；正文里不出现数字（成对：把「五处」写回去 ⇒ 与本相位的 `count-is-not-identity` 相抵，评审面据此判）

#### Acceptance
`DISPATCH.fix` 存在且键域是 `TargetType` 的字面值；`wave` 与 `branch` 指向 `mattpocock-skills:diagnosing-bugs`，`DocType` 的成员不带引用 · `dispatchSlotOf` 的返回类型里再没有「落空」这一态——每个 `RoundPhase` 都有答案，docs-fix 的答案是那张表里的空格而不是「没有面」 · `REF_KEYS` 含新键，且 `mattpocock-skills:diagnosing-bugs` 解析到已有的 `mattpocock-skills` 安装行（`PluginRoster.unresolved(REF_KEYS)` 为空，读它的那条臂在 `packages/cdd-engine/src/env/provision/__tests__/provision.test.ts`），`packages/cdd-engine/src/env/provision/plugins.ts` 零改 · `DISPATCH.review` 的六行与它们的两个引用（`mattpocock-skills:code-review` · `kairos:cdd-docs-review`）逐字不动（成对：把 review 面并进 fix 行集 ⇒ 该条红；`git diff` 在该处为空是这条的执行面） · 「fix 面没有引用」在 `packages/cdd-engine/src/` 里零残座，docs-fix 不带前缀的断言仍在 · 成对：文档面填引用 ⇒ pin 红；键写错 ⇒ `satisfies` 处编译错；引用换成一个不在册的键 ⇒ 孤儿槽臂红而 `skill-ref` 不红

#### DependsOn
none

### Task 2: 三份技能正文 —— 收紧一处措辞 · 三个借来的想法 · 收掉 `delegated`

#### Objective
三份 `SKILL.md` 的散文面，一次落完（同一件事的三个读者，合起来仍是一个上下文窗口）：① 两个 writer 的 `**Invocation discipline**` 段里 `**Write authority**` 那一句**收紧**（收紧，不是新增 —— 这条规则在这两个文件里各自已经有一个家）；② 三个借来的想法进两个 `author-*` 节点，**不新开任何 `##` 节、不新开任何 `###` 节点**；③ `cdd-design` 收掉把「交给 delegated writer」当作可选安排的每一处说法。

**实施序与规格 §9.4 同向：先修矛盾（③），再收紧措辞（①）** —— 三块落进同一个原子提交，中间态不可发布，所以这里的序不改变交付的形状，它改变的是同一棵树里同时可见的那两句：只改措辞，就会让「绝不交给只有 brief 的子进程」与 `cdd-design` 里「或者把稿子交出去」并排站着，而那正是规格给这条序的理由。合并改变了交付的形状，不改变做的顺序。

#### Files
packages/kairos/skills/cdd-spec-writer/SKILL.md · packages/kairos/skills/cdd-plan/SKILL.md · packages/kairos/skills/cdd-design/SKILL.md · .changeset/p50-skills-prose.md

#### Consumes
规格 §4.2（三个想法的落点与「为什么不开新节」）· §4.3（三者都不带判据）· §9.4（落点按文件切 · 规则陈述与合规断言的分界 · 节点名的实况）· §9.1 的规则 · 宪章 D110 · `packages/kairos/tests/skill-anatomy.test.ts` 的节与节点白名单

#### Produces
`cdd-design` 的 `run-cdd-spec` · `run-cdd-charter` · `I1` · `I3` 四处去掉那个说法（先落，见本节 Objective 的实施序）· 两个文件的 `**Write authority**` 各收紧成一句（措辞逐字同一条）· `cdd-spec-writer#author-spec` 的 Do：seam 段 · `cdd-plan#author-plan` 的 Do：`**Task sizing**` + `**Wide refactors**` · `kairos` 的 changeset（枚举两个 writer 的 `**Write authority**` 收紧 · 三个借来的想法 · `cdd-design` 的 `delegated` 收口）

#### Steps
- `cdd-design`：先把四个位置的现有说法读全，把 `delegated` 在这个文件里承担的**每一种**含义列出来 —— 它们不一定同义：两处节点正文说的是「谁来写」，`I1` 与 `I3` 说的是「流程结束在哪」，而裁决只针对前者把「交出去」当成可选安排那一种 —— checkable: `grep -c delegated packages/kairos/skills/cdd-design/SKILL.md` 的读数与列出后的处数相等（列不出就等于没读全）
- 逐处改：`run-cdd-spec` 与 `run-cdd-charter` 的 Do 把 writer 写成「在本会话 import 的那个程序」，而 `run-cdd-spec` 里那句自检指路仍保留 `cdd-docs-review` —— 改的是称呼，不是程序名；`I1` 与 `I3` 的收尾只改称呼，实质一字不动 —— checkable: `grep -ic delegated packages/kairos/skills/cdd-design/SKILL.md` 答 0 —— 读的是这个词在该文件里的**每一处**（不区分大小写），不是两种拼法：规格 §9.4 要的是「这个说法在该文件的每一处都收掉」，而只把两个小写拼法写进模式会漏掉句首大写的 `The delegated writer`（今天它随同一行上的 `instead of delegated` 一起被命中，所以这个洞在树上还看不见）；`git diff` 的 hunk 只落在这四处。**这一步先做**：矛盾不先收掉，下一步的收紧就只是在同一棵树里再加一句更硬的话
- 读全两处再改：两个 writer 文件的 `**Invocation discipline**` 段里，`**Write authority**` 是这条规则的陈述，approval gate 那句「this document was written by the orchestrator in this session」是合规断言 —— 两者不是同一个言语行为，前者收紧、后者留着 —— checkable: **按段取句，不点标签总数** —— `awk 'BEGIN{RS="\n\n"} /^\*\*Invocation discipline\*\*/'` 取到的那一段里，`grep -c "Write authority"` 各答 1、`grep -c "written by the orchestrator in this session"` 各答 1；`cdd-plan` 的 `author-plan` 节点里另有一句 `- **Write authority** —`（中途裁定的改写权，Plan write authority (I3)），它在段外、是**另一条规则**，不读进这个数。**粗体标签是形状，不是身份**：两条规则可以共用一个标签，所以任何「按标签计数」的门都会在一份正确的实现上红，或者绿得毫无意义 —— 这与 `count-is-not-identity` 是同一句话落在形状层
- 收紧 `**Write authority**`：把「never handed wholesale」换成点名**实际发生的形态**的说法 —— 交给一个**只有 brief 的子进程**也算，理由一句话、通用原则（裁定的理由住在会话里，而 brief 不是文档的一部分，转述的走样没有任何读者能看见）。位置不动，不新增句子 —— checkable: 两个文件里那一句 `diff` 为空；同一段内取句的读法仍各答 1（这个标签在 `cdd-plan` 的文件总数不是判据，不去读它）；这条规则的第二个陈述在 `**Invocation discipline**` 段外零处 —— `author-plan` 的 `- **Write authority** —` 小面是另一条规则，不算
- `author-spec` 加 seam 段：写验收之前先点这一相位在哪测 —— 优先既有缝、取能达到该行为的最高一道、缝集越小越好；用户确认走既有 approval gate，不新开一次确认；验收行点的是缝 —— checkable: 该节点段内 `grep -c seam` 非零，且 `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 绿
- `author-plan` 加 `**Task sizing**` 与 `**Wide refactors**` 两条，与节点里既有的粗体小面同形；wide refactor 的边只许用 `#### DependsOn` 表达，不新增 slot、不新增字段 —— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 绿；`grep -c "\*\*Task sizing\*\*\|\*\*Wide refactors\*\*" packages/kairos/skills/cdd-plan/SKILL.md` 为 2
- 确认结构面零变化：三份文件的 `##` 与 `###` 集合不变，且不出现相位号与程序史 —— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 绿；`grep -nE "P[0-9]+|相位 [0-9]" packages/kairos/skills/cdd-spec-writer/SKILL.md packages/kairos/skills/cdd-plan/SKILL.md packages/kairos/skills/cdd-design/SKILL.md` 零命中
- 写 `.changeset/p50-skills-prose.md`（枚举：两处 `Write authority` 的收紧 · 三个借来的写法 · `cdd-design` 四处措辞）—— checkable: `pnpm exec changeset status` 列出该包与 minor 级别；正文不出现数字

#### Acceptance
这条纪律在两个 writer 文件里各只有一个**规则的陈述**（`**Invocation discipline**` 段内的 `**Write authority**` 那一句），逐字同一条、点名「只有 brief 的子进程」这个形态 · approval gate 那句作为**合规断言**留着，不算第二个陈述（成对：这条规则的第二个陈述在 `Invocation discipline` 段外出现 ⇒ 红；`author-plan` 节点的 `- **Write authority** —` 小面是另一条规则、不算第二个陈述；把门那句删掉 ⇒ 批准动作失去凭据，同样不算通过） · `author-spec` 含 seam 段；`author-plan` 含 `**Task sizing**` 与 `**Wide refactors**`，后者的边只用 `#### DependsOn` · `delegated` 在 `cdd-design` 里零处（不区分大小写，按词本身读，不按拼法读），改动逐处可指，而 `I1` 的实质（design first · 零实现派发）与 `I3` 的实质（spec 批准即提交）逐字不变 · `run-cdd-spec` 仍 import `/kairos:cdd-spec-writer`（写稿的那个程序），而它的自检那一句仍指向 `/kairos:cdd-docs-review` —— 与规格 §9.4 的成对臂同字 · 三份文件的 `##` 与 `###` 集合与相位前逐字相同 · `rules.ts` 的规则行零新增（三个想法都不带判据） · 三份文件都不出现相位号与程序史

#### DependsOn
none

### Task 3: `--round` 退役 —— 一棵没有读者的旗标

#### Objective
`--round` 今天进 `cdd review --help`，声称是「the review/fix round number」，而轮号与 attempt 都由账本派生，引擎里没有任何一处读它；`fix` 也没有声明它。本任务删掉它两侧的声明，并把发布面上还举着它的那两句举例换掉。这是本相位唯一的减法，而它的消费面是三面（渲染 · 解析 · 发布），每面各少一件 —— 一条旗标的读者不止「用它的代码」，还有「描述它的文档」，而后者是这个仓里最没有臂的一类面。

#### Files
packages/cdd-engine/src/surface/commands/declare.ts · packages/cdd-engine/README.md · packages/cdd-engine/README.zh-CN.md · .changeset/p50-round-flag-engine.md

#### Consumes
规格 §10 的全部（它是什么 · 没有读者 · 为什么不该有读者 · 三件随记 · 落点与成对臂）· §10.5 的三面（渲染 · 解析 · 发布）与「发布面没有字节臂、只能按位置点名」的边界 · 宪章 D111

#### Produces
`ARGV_CHANNEL` 少一行 · `review` 的键集少一条 · `cdd review --help` 少一行 · 两份随包 README 的选项举例不再举它（两语同形，接位的是仍被声明的键 `ARGV_CHANNEL.recover`）· 引擎 changeset（枚举三面：被删的两侧 · 解析面那一半 · 发布面那一半）

#### Steps
- 先确认它真的没有读者，把读数写进提交信息（不是写进文档）：`round` 作为键名在非测试源码里只沿着两个读者点 —— `ARGV_CHANNEL` 的通道行与 `review` 键集那一条，测试面零命中；通道行的键名不带引号、值也不是一个带引号的 `round`，所以普查按两个模式各取一处，不按一个 `"round"` 字面量取（按它取只会读到键集那一侧，读数就少了一侧）。同时确认轮号与 attempt 的来源是 `Frame` 的 `#roundOf` 与 `run/advance/frame.ts#FrameLines.attemptOf`（接口上的公开只读成员）—— checkable: `grep -c 'round: { flag: "--round"' packages/cdd-engine/src/surface/commands/declare.ts` 答 1（通道行）；`grep -c '{ key: "round" }' packages/cdd-engine/src/surface/commands/declare.ts` 答 1（键集）；`grep -c "attemptOf" packages/cdd-engine/src/run/advance/frame.ts` 非零
- 两侧同删：`ARGV_CHANNEL` 的那一行与 `review` 键集里的那一条 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/surface/commands` 绿（`channel-closure` 的闭包臂在两侧同删后仍闭合）；`node packages/cdd-engine/src/bin.ts review --help` 的输出里零 `--round` 行，而 `--type` 与 `--dry-run` 仍在；解析面同批落 —— `node packages/cdd-engine/src/bin.ts review --type wave --plan docs/kairos/plans/2026-12-02-engine-doc-tooling-p50.md --tasks 1 --round 3` 以 exit 2 拒收，错误信息点出 `unknown option '--round'`（带全必需旗标：缺必需旗标时先报的是缺那个，未知旗标那句轮不到；今天同形的未知旗标答的就是这一句）
- 改发布面那两句：`packages/cdd-engine/README.md` 与 `packages/cdd-engine/README.zh-CN.md` 里那句「用 `cdd <command> --help` 查看某命令的完整选项列表（例如 `cdd review --tasks` / `--spec` / `--plan` / `--round`）」把 `--round` 换成仍被声明的键（`ARGV_CHANNEL.recover` 在册，`cdd review` 的键集里也带着它）—— 只换举例里的那一个键，两份同批改，其余举例与句子逐字不动 —— checkable: `grep -n -- "--round" packages/cdd-engine/README.md packages/cdd-engine/README.zh-CN.md` 零命中；`grep -c -- "--recover" packages/cdd-engine/README.md packages/cdd-engine/README.zh-CN.md` 各答 1；成对：只改英文那一侧 ⇒ 中文那份仍命中 `--round`，两语不再同形。**这一面没有字节臂**（README 的选项举例没有 pin），所以它只能按位置点名 —— 那个串在两份 README 里只出现在这一句，所以读数唯一；而两语是一对，只改一侧就是漂移
- 反向读一次，证明这条臂真的管着这件事：只删键集那一侧（把通道行留回去）⇒ 闭包臂必红；恢复原状再只删通道那一侧 ⇒ 同一条臂必红 —— checkable: 两次红都看见，然后两侧同删回到绿（这一对是既有臂的证明，不新写臂）
- 写 `.changeset/p50-round-flag-engine.md`（枚举三面：被删的两侧（`ARGV_CHANNEL` 的一行与 `review` 键集的一条）· 解析面那一半（携带该旗标的调用从静默忽略变成 usage 拒绝）· 发布面那一半（两份随包 README 的选项举例里都不再有它，两语同形））—— checkable: `pnpm exec changeset status` 列出该包与 minor 级别；正文不出现数字

#### Acceptance
`ARGV_CHANNEL` 与任何命令的键集里都不再有 `round` · `cdd review --help` 不再印出那一行，其它旗标不因此消失 · 两侧同删后 `channel-closure` 的闭包臂绿，而只删一侧必红（两次都验过） · 发布面：两份随包 README 的选项举例里都不再有它，两语同形，接位的键在 `ARGV_CHANNEL` 里被声明（成对：只改一语的举例 ⇒ 两语不再同形；其它选项举例仍在） · changeset 一份，枚举三面（被删的两侧 · 解析面那一半 · 发布面那一半），不带数字 · 一个携带该旗标的调用在相位之后以非零退出、错误信息点出 `--round` 这个选项名 —— 渲染面与解析面各一件：那一行没了，同一个调用从被接受变成被拒绝 · **不新增任何判据**（本相位不为「声明了但没有读者」立门）

#### DependsOn
none

### Task 4: `TargetType` 的成员在类型面只有一个来源，两条对账各说各的角色

#### Objective
`env/process/host.ts` 是零 import 的叶子，于是它把 `TargetType` 的成员（`phase-spec` · `single-spec` · `plan` · `overall` · `wave` · `branch`）在 `DispatchTable` 的两个面上各拼了一遍 —— 同一个事实在**类型面**有两个家（两个接口面各拼一遍）。本任务在不动那条叶子性质的前提下把**类型面**收成一次：一个常量元组派生一个并集类型，`DispatchTable` 的两个面都按它键住。**值面不是第三个家**：`as const` 要的就是字面量键，`DISPATCH` 的两行仍各写原词，而它正是 `satisfies DispatchTable` 检查的那一侧（少一行、多一行、拼错一个词都在那里红）——「收成一处」说的是类型，不是值。同批把 `run/dispatch/frame-assembly.ts` 的两条对账在名字与注释上说清是**对账**，不是第二份数据。**它依赖 Task 1，且是真依赖**：本任务改的 `host.ts` 与 `frame-assembly.ts` 正是 Task 1 改的同一对文件，而「把目标词的键域收成一处」在 fix 面存在之前没有意义（收的是两个面的拼法）—— 同一层就是对同一文件的双写。

#### Files
packages/cdd-engine/src/env/process/host.ts · packages/cdd-engine/src/run/dispatch/frame-assembly.ts · .changeset/p50-dispatch-words-engine.md

#### Consumes
规格 §11 的全部（三个名字的现状 · 零 import 的根因 · 两条裁定 · §11.4 的三向表 · §11.5 被否的两条路）

#### Produces
`host.ts` 的一个常量元组 + 由它派生的并集类型；`DispatchTable` 的两个面按它键住；该文件仍零 import · `frame-assembly.ts` 的两条对账各一行、带规范类型标注、名字与注释说清角色 · 引擎 changeset

#### Steps
- 在 `host.ts` 里立 `TargetType` 成员那个常量元组并派生类型，把 `DispatchTable.review` 与 `.fix` 的键域换成它。值那一份 `as const satisfies DispatchTable` 保留 —— 它看住的是「每一行都在、且没有多出来的行」—— checkable: `pnpm exec tsc --noEmit -p packages/cdd-engine` 绿；`grep -c "phase-spec\|single-spec" packages/cdd-engine/src/env/process/host.ts` 的读数只来自那个元组与值（把元组里改一个词、值里保留原词 ⇒ 同一个命令在 `satisfies` 处红）
- 确认那条叶子性质没被顺手破坏 —— checkable: `grep -cE "^import" packages/cdd-engine/src/env/process/host.ts` 为 0
- 把 `frame-assembly.ts` 的两条对账收成「名字 + 一行类型标注 + 一句角色注释」：它们是对账（每个键住的面一条），不是第二份数据；注释里写清它管得住的那一向（`TargetType` 加了词而表没加）与它管不住的那一向（词汇少一个词，两边都过），并写明它换到的是报错的位置而不是覆盖 —— checkable: `pnpm run typecheck` 绿；两条赋值各带 `Readonly<Record<TargetType, …>>` 的标注。**「对账换的是位置」这句要按顺序做一遍才算验过，且每一步都自带使它可观察的前提**：① 给 `TargetType` 加一个词而不动那两张表 ⇒ `pnpm exec tsc --noEmit -p packages/cdd-engine` 在带标注的那一行报 missing property；② 同一条件（那个词仍不在表里）下把这一条的 `Readonly<Record<TargetType, …>>` 标注去掉、改成直接索引 ⇒ 同一个错退到 `dispatchSlotOf` 里 `REVIEW_SLOTS[frame.type]` 那一处（属性不存在、索引不到）；③ 两处都复原 ⇒ 同一个命令绿。只做第 ② 步而词汇不变则两边都不报（`SlotWord` 覆盖 `TargetType`，索引合法）—— 单变量的读数复现不出来，这三处读数是那条结论的唯一证据，要写进提交信息。两条注释与这条读数说的是同一件事（位置，不是覆盖）：写成覆盖即与它相抵，评审面据此判
- 跑三个面 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/env src/run/dispatch` 绿
- 写 `.changeset/p50-dispatch-words-engine.md`（枚举：`DispatchTable` 的键域收成一处 · 两条对账的名字与注释 · 零 import 未变）—— checkable: `pnpm exec changeset status` 列出该包与 minor 级别；正文不出现数字

#### Acceptance
`DispatchTable` 的两个面都按一个常量元组派生的并集键住 —— `TargetType` 的成员作为类型的来源只写一次 —— 而值面是字面量、由 `satisfies DispatchTable` 对着那一处检查，且该文件零 import · 两条对账各一行、带规范类型标注、角色在名字与注释里说清，且注释点出它抓不到的那一向（不把对账写成覆盖） · 成对（**按「谁多了谁少了」写，不按「会不会红」写**）：元组改一个词而值里保留原词 ⇒ `satisfies DispatchTable` 处**多余属性**的红；元组**删**一个词而值保留原行 ⇒ 每个面各**多**一行（同一个红）；元组**加**一个词而值保留原行 ⇒ 每个面各**缺**一行；`TargetType` 加一个词而不动表 ⇒ 带标注的那一行在表处报 missing property，同一条件下再把它那条标注去掉 ⇒ 同一个错退到 `dispatchSlotOf` 的索引处（读数写进提交信息） · **这一格是清单副本，设计来源在规格**：方向的设计来源是规格 `§11` 的类型面验收格（`env/process/host.ts#DispatchTable` 的键域那一格），本计划照着写一遍只是为了让只读 brief 的实施者自己读得出方向；**两者不一致时以规格为准**，回改的是本计划这一行，而不是规格（判据同前：方向由「谁多了谁少了」写，不由「会不会红」写） · 不新增任何运行期判据（对账的臂是 `pnpm run typecheck`）

#### DependsOn
Task 1


## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-02 | 初稿（本会话写出，宪章 D110）：三个任务一层一波 —— ① fix 面有行了（`DISPATCH.fix` 按 target 种类分两组 · `dispatchSlotOf` 相位穷尽 · 新引用键 · 五处改口 · 两条臂扩面 · 一条 pin）② 两个 writer 节点的三个借用想法与作者纪律 ③ `cdd-design` 收掉 delegated 那个可选安排。`Steps` 每步带 `checkable:`；成对臂写在验收里 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-02） |
| v0.2 | 2026-12-02 | 评审第一轮的意见全部落进正文：Task 1 第 3 步的 CLI 成对臂改成 `frame-assembly.test.ts` 的 ref 臂（并写明 `cdd fix --dry-run` 跑不出 `child:` 行）· 零残座门按主干取并点名 `host.ts` 的原话 · `FIX_SLOTS` 的「同形」收窄成域的写法（fix 行自带带判别词的值类型）· review 六行不变进验收 · `channel-closure.guard.test.ts` 的注释重写成推导全集 · 既有臂的成对条件补上命名空间 · Task 3 的第二个 writer 节点改成 `run-cdd-charter`、规格 §9.4 的同一处错名走 backfill · 两个 `kairos` changeset 各随它的任务 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-02） |
| v0.3 | 2026-12-02 | **Task 4 追加（用户裁定 · 并入本相位）**：`--round` 退役 —— 一棵没有读者的旗标（规格 §10）。`Files` 只有 `declare.ts` 与一条 engine changeset，与前三任务不共享文件 ⇒ `DependsOn` 空。同批改正两处约束：**依赖层是一层，派发批次是 3 + 1**（波宽上限 `MAX_TASKS_PER_WAVE`，层与批不合并叙述）；changeset 改成**四条各随它的任务**（原先整包一份会漏 Task 4 那一份账）。第 3 步要求先做两次反向读再同删 —— 既有 `channel-closure` 闭包臂的证明，不新写臂 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-02） |
| v0.4 | 2026-12-02 | 规格 v0.5（§9.4 换了落点形状）后按它回填：**Task 2 从「新增第一条作者纪律」改成「收紧已有的 `**Write authority**` 一句」** —— 那条规则在两个技能里各自已经有一个家，本节原计划要加第三句；同批把 approval gate 那句定性为**合规断言**（不是规则的第二个陈述）并写进两行验收的范围，第 1 步改成「读全再改」（两处都在，且能说清各自是什么）。宪章 D110 的落点列同步回填（收紧那句，不是三处节点措辞）| Oscaner M. · Claude（kairos:cdd-plan · 2026-12-02） |
| v0.5 | 2026-12-02 | 两处形状修正（都由门与规格回灌逼出来）：① **四个任务并成三个** —— 旧 Task 3（`cdd-design` 的 delegated 措辞）并入旧 Task 2，因为 `wave-width-at-most-three` 红在「四个任务同层」上（真实的层宽上限是三），而把 Task 4 挂一个假依赖会换掉这条门的意义；合并后的 Task 2 是三份技能正文的一次落完。② **历史行按版本排序**（`change-history-newest-last` 红：修复轮把 v0.2 写在了 v0.1 之前）。同批把两处已过时的树事实改准：Task 3 第 1 步的 attempt 读者写成 `run/advance/frame.ts#FrameLines.attemptOf`（`Lines` 与 `#attemptOf` 都不存在），并删掉旧 Task 3 里那句「规格 §9.4 仍写着错名」（规格 v0.5 已改）| Oscaner M. · Claude（kairos:cdd-plan · 2026-12-02） |
| v0.6 | 2026-12-02 | 计划评审第二轮的一条 blocker 与四条 warn 全部落进正文：① 零残座门改成按它要关的那几句字面量取、只读承载它们的三个文件 —— 按公共词根取会红在别人文件的注释上，按整句取又会因 `host.ts#DISPATCH` 的注释折行而永远绿 ② Task 3 第 1 步的普查换成两个模式各取一处（通道行的键名不带引号，一个 `"round"` 字面量只读到键集那一侧）③ Constraints 的波次说明回到 Task 1 · Task 2 · Task 3 一层一批，并写下层与批同由 `TaskGraph#batches()` 派生、派发与波宽门读同一次分解 ④ changeset 账改成随交付叙述，并把 `--round` 那份自己的引擎账补进 Constraints ⑤ 写作义务的执行面按各自真实落的位置分成三条，不再合成「Do 的第一条」。同批把 Task 3 的解析面那一半对齐规格（携带 `--round` 的调用转为 usage 拒绝），写进它那份 changeset 的枚举与验收 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-02） |
| v0.7 | 2026-12-02 | 计划评审第三轮的一条 blocker 与三条 warn 落进正文：① 「两个文件 `grep -c "Write authority"` 各为 1」改成**按段取句** —— `cdd-plan` 里这个标签带在两处，另一处在 `author-plan` 的 Do 里（中途裁定的改写权，Plan write authority (I3)），是**另一条规则**；门与验收改为只读 `**Invocation discipline**` 段内的那一句，并写下判据句「粗体标签是形状，不是身份」② 验收把 `run-cdd-spec` 的写稿与自检拆成两句：仍 import `cdd-spec-writer`，而自检那一句仍指向 `cdd-docs-review`（与规格 §9.4 的成对臂同字）③ 第六处残座点名进第 3、4 步：`frame-assembly.ts#skillRefOf` 是 `dispatchSlotOf` 唯一的调用者，随它的穷尽一起窄化、注释同步改口，门读六句字面量 ④ `delegated` 的门换成读该词的**每一处**（不区分大小写）并要求零命中 —— 原先两个小写拼法漏掉句首大写的 `The delegated writer` | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-02） |
| v0.8 | 2026-12-02 | 计划评审第四轮的三条 warn 全部落进正文：① `--round` 的第三个消费面是**发布面** —— Task 3 的 `Files` 加两份随包 README，`Produces`、新增的一步与验收各带一件，那份 changeset 的枚举从两面改成三面（渲染 · 解析 · 发布），Constraints 的 changeset 账同批改齐 ② Task 2 写下替代裁定并让步序跟上：三块仍落进同一个原子提交，但实施序与规格 §9.4 同向（先修 `cdd-design` 的矛盾，再收紧 `**Write authority**`），`Steps` 与 `Produces` 按此重排 ③ Task 1 第 2 步的 checkable 改跑 `src/env/provision`（`PluginRoster` 的解析臂住在 `provision.test.ts`），「解析臂」不再写成 `src/env/process` 的事；验收补上「解析到已有的 `mattpocock-skills` 安装行（`PluginRoster.unresolved(REF_KEYS)` 为空）」 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-02） |
| v0.9 | 2026-12-02 | **交付（`cdd-close`）**：三任务一批（engine fix 面 · 三份技能正文 · `--round` 退役），波次评审 0 条、分支评审 0 条；计划 4 轮评审 19 条（4B）。`pnpm run validate` exit 0（engine 761 → 763）| Oscaner M. · Claude（kairos:cdd-close · 2026-12-02） |
| v0.10 | 2026-12-02 | **Task 4 追加（用户提问带出的要求 · 交付后并入本相位）**：六个目标词只拼一次、两条对账各说各的角色（规格 §11）。`Files` 是 `host.ts` 与 `frame-assembly.ts` —— 与 Task 1 各出现一次，故层仍一层、批次是它自己的一批。第 3 步要求把「去掉类型标注之后报错位置会从表退到 `dispatchSlotOf`」**肉眼确认一次并写进提交信息**：那是这条对账唯一独占的东西（位置），而它不是一条能自动判的臂 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-02） |
| v0.11 | 2026-12-02 | `wave-width-at-most-three` 红在「四个任务同层」上（`DependsOn` 层 {1,2,3,4} 超过三）。改的是**结构面**（编排器的写权限）：Task 4 的 `DependsOn` 从 `none` 改成 `Task 1` —— 而这是**真依赖**，不是为过门凑的：Task 4 改的 `host.ts` 与 `frame-assembly.ts` 正是 Task 1 改的同一对文件，且「把六个目标词的键域收成一处」在 fix 面存在之前没有意义；同一层就是对同一文件的双写。层因此是 {1,2,3} · {4}（层宽 3 / 1），派发批次 3 + 1。v0.10 那句「层仍是一层」是错的，同批改写 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-02） |
| v0.12 | 2026-12-02 | `graph` 红：`self-loop@T4` —— `DependsOn` 块里我把理由写成了散文，而理由里点了 `Task 4`，解析器按 `Task <n>` 取边，于是任务 4 依赖自己。**`DependsOn` 块只放引用**（`Task 1`），理由搬进 `Objective`。这一条是形状教训：一个由解析器读的格，正文里的每个 `Task <n>` 都是一条边 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-02） |
| v0.13 | 2026-12-02 | 计划评审第五轮的一条 blocker 与三条 warn 全部落进正文：① Task 4 的标题、Objective 与验收第一格按规格 v0.12 改准 —— 收成一处的只有**类型面**，值面是刻意的字面量、正是 `satisfies DispatchTable` 检查的那一侧；成员按 `TargetType` 点名而不写计数，不再声称它们只拼一处 ② 删掉验收里那一格指向冻结规格的「三向表与被否路线都在正文里」，把它真正要的那件事搬进第 3 步的 checkable —— 对账的注释点出它抓不到的那一向，不许写成覆盖 ③ Constraints 的变更清单补上 `--round` 三面与类型面收拢，changeset 账改成随交付叙述（类型面那份由 Task 4 自己声明，汇总不复述） ④ 第 3 步与验收里「位置会移动」那一读法改成一条带前提的顺序实验：加词于词汇 ⇒ 表处报；同条件下再去掉标注 ⇒ 同一个错退到索引处；复原 | Oscaner M. · Claude（kairos:cdd-dev · 2026-12-02） |
| v0.14 | 2026-12-02 | 波次评审（Task 4）第 1 轮的裁定 3 由编排器回填：验收行的成对臂原来写「元组删词 ⇒ 两个面各缺一行」—— **方向反了**（删词让每个面各**多**一行，加词才**缺**一行）。改成按「谁多了谁少了」写四个方向，并写上那条判据句：一条成对臂的方向必须由「谁多了谁少了」写，不能由「会不会红」写（本相位在 `channel-closure` 的假绿态上已栽过一次同类）| Oscaner M. · Claude（kairos:cdd-plan · 2026-12-02） |
| v0.15 | 2026-12-02 | 计划评审第七轮的唯一一条 warn 按裁定落进正文：Task 4 验收里的成对臂**保留**「谁多了谁少了」的读数（它现在的方向是对的），并补上**优先级条款** —— 这一格是**清单副本**，方向的设计来源是规格 `§11` 的类型面验收格（`env/process/host.ts#DispatchTable` 的键域那一格，规格 v0.13 已按同一判据改准），**两者不一致时以规格为准**，回改的是本计划这一行。理由：「清单副本 + 明确优先级」与「两处各自独立地断言」不是一件事 —— 后者会漂，前者漂了有判据；而只读 brief 的实施者仍需自己读得出方向 | Oscaner M. · Claude（kairos:cdd-dev · 2026-12-02） |
| v0.16 | 2026-12-02 | **第二次交付（`cdd-close`）**：Task 4（六个目标词的类型来源收成一处 · 两条对账各说角色）单独一批，波次评审 3 条 + 修复 3/3；计划本段 7 轮 24 条。成对臂改成按「谁多了谁少了」写四向，并加优先级条款（清单副本以规格为准）| Oscaner M. · Claude（kairos:cdd-close · 2026-12-02） |
