---
title: '文档门禁的轮内判点（cdd check）：fix 轮先过自己的门，再提交'
doc-type: single-spec
date: 2026-12-10
slug: '2026-12-10-doc-gate-check-design'
author: '[human] · Claude Opus 5（cdd-design 设计会话 → 独立单规格）'
issues: '#654'
---

## Background & root cause

**事件（#654 的实测链条）。** `cdd review --type charter` 出一轮 findings 后，派发 `cdd fix` 依裁定改文档；该轮收尾报 `APPROVED · fixed 13 · rejected 0`，退出 0，**且违规文档已提交**。下一次派发在派发前被拒，三条违规全部由该轮自己引入：`phase-inventory-row-shape` 的表头与行宽两条、`domain` 的一条（`Pending` 越出闭集）。

**判点只有一个。** `doc-contract` 的唯一执行处是 `packages/cdd-engine/src/run/gate/preflight.ts#PreFlight#docContract`，由 `Run#advance` 与 `Run#previewOf` 共用。轮末输出检查只判一项冻结（`packages/cdd-engine/src/run/advance/lifecycle.ts#Lifecycle#frozenViolationsOf`），没有任何轮末文档复判。于是违规由编辑者引入、由下一个派发者承担，且已经进入历史。

**#654 提的补救在轮内到不了判点。** `PreFlight#vet` 按序判 `tree-clean` → `in-flight` → … → `doc-contract`，第一处违规即拒。轮内跑 `cdd fix … --dry-run`：编辑完未提交撞 `dirty-tree`；提交后撞 `held` —— 持有者就是该轮自己的派发记录。本仓已实测两次：`phase-spec-fix-16` 的记录写明两道门各拒一次，`plan-fix-4` 的记录写明它改为手工复刻语法。

**更根本的是：消费面已经在声称这个判点存在。** docs-fix band 的 `**Written shape:**` 行以「the round's close re-reads the document and blocks the advance on every violation this round adds」作为理由；声明面里 `packages/cdd-engine/src/docs/judging/rules.ts#RULE_REGISTRY` 的每一条 doc 行都带 `seat` 含 `close`，而 `close` 席位没有任何读者。散文与声明说的是同一件不存在的事。

**结论：缺的不是纪律，是一个轮内可执行的判点。** 纪律在 band 里已经写着（`cl:self-validate`）；不可执行的是被判的那件事。

## Design decisions

### D1 — 判点前移成一条只读命令 `cdd check`

命令走 `packages/cdd-engine/src/docs/index.ts#Documents#judge` 这**同一个**判据入口：不改规则表、不新增规则行、不新增严重度。它回答的问题与派发前的 `doc-contract` 行回答的是同一个问题，只是问得更早 —— 在编辑者提交之前。

**为什么是命令而不是技能节点。** 技能是指令文档，而这条路有两个消费者：派发的 docs-fix 轮，和「轮的能力把文档面留成只读、编排器手读该程序」的那一半（`packages/kairos/skills/cdd-docs-fix/SKILL.md` 头部的分工段）。两者共享的只有 band 与命令；一条只能靠子代理自律的纪律写进技能，等于把机械可执行的判定还原成散文义务。

### D2 — 目标由文档自己声明，不给 `--type`

被测文档的类型读它自己的 front matter（`doc-type:` 决定被判的类型，`slug:` 是它的身份），入口形态与 `board` 同形：`--spec` 定位文档面、`--plan` 定位计划面。派发路径今天就是这样推断的（`packages/cdd-engine/src/run/advance/reads.ts#AdvanceReads` 的类型推断与被判输入的装配），`cdd check` 复用同一处装配，而不是第二种推断。手填 `--type` 等于给类型词开第二个手写的家，而类型词已经有唯一的家（`packages/cdd-engine/src/docs/identity/types.ts#DOC_TYPE_VALUES`）。

### D3 — 输出面与退出契约

- **自有面**，不借 `CDD_BLOCKED`：`surface/index.ts#CDD_BLOCKED_GATES` 那个锚说的是「这次派发被拒」，而 `cdd check` 说的是「这份文档还不合格」。两者混用，子代理会把「我该修文档」读成「本轮不该存在」。该命令打自己的行：逐条 `kind@field: message`（与派发拒绝的 `details` 同一拼法，同一份 `Finding` 字段），末行一条结论；这些字面住在 `packages/cdd-engine/src/surface/words/words.ts#WORDS`，引擎不拼句。
- **退出码** `0` = 没有 block 级 finding（可有 warn）· `1` = 有 block 级 finding · `2` = 用法错。
- **等式而不是约定**：对一份**可读且 front matter 声明了已知类型**的文档，`cdd check` 退出 0 ⟺ 同一文档在工作树不变的前提下不会被派发前的 `doc-contract` 拒。等式成立是因为两边读同一个判据、同一份严重度挑选（只有 `severity === "block"` 拒），不是因为两条口径被同步维护。warn 回显、不决定退出码：回显是给编辑者的读数，不是第二个判定。
- **等式的定义域写死，不留空格**：没有目标旗标、目标读不出、front matter 声明了未知类型 —— 这三种状态退出 `2` 并点名那个路径或那个类型：此时没有可被判的文档，问题没被问出来。派发路径永远不会落到这三种状态（帧装配在此之前就把它答成读失败），所以等式只在它能成立的定义域上被声明。

### D4 — 纪律的住处：band 一句，clause 一处，技能一句指针

- **docs-fix band** 的 `**Written shape:**` 行改写（`packages/cdd-engine/src/surface/render/templates.ts#MODE_SHELLS`）：保留 `line-coordinate` / `live-arithmetic` 作为举例，把「close re-reads」这一句假理由换成指向 clause 的一句（这两条规则属于同一套被判的面，判它的是 clause 里那条命令），**不复述命令名**。
- **一个共享 clause** 承载命令名与它的读法（命令名只在这里出现一次）；**两个 band 各自的后果各写一句**：docs-fix = 提交前修完，违规绝不作为 finding 上报；review = 规则行就是本轮的一条 finding（review 只读，改文档不属于它）。
- **`packages/kairos/skills/cdd-docs-fix/SKILL.md` 加一句指针**，服务于手读路径 —— 那一半没有 band。不加节点、不加不变量：程序仍是一次 pass 到 dispositions 为止。

### D5 — 门序与派发面零改动

`packages/cdd-engine/src/run/gate/preflight.ts#STRUCTURE_ROWS` · `#FACE_ROWS` · `PreFlight#vet` 的拒绝语义一律不动。`cdd check` 不新增门行、不 settle、不写 refusal 记录、不占 in-flight 记录、不消耗轮次 —— 它与 `board` 同类，是读。`--dry-run` 对它由 `packages/cdd-engine/src/surface/commands/declare.ts#SCOPE_ROWS` 从 `scope: "pure"` 派生为用法拒绝，不手写一条。

### D6 — 声明面的假话只修散文那一半（known defect）

`RULE_REGISTRY` 的 `seat` 列今天写着 `close`，没有任何读者读它：修它有两条路 —— 给判点加席位过滤（改变派发面判哪些行），或删列（收缩声明面），各自需要自己的决策与成对夹具，不并入本期。本期只修 band 里那句散文，`seat` 列作为已知缺陷记入下方 Constraints 的 known-defect 段，不手改也不假装它是对的。

### D7 — 发布面：band 契约的版本，与命令清单的计数措辞

**band 的字节是一个契约，改它要连带两件事。** review 与 docs-fix 两个 band 的字节被 `PROMPT_VERSION` 封存并逐字节核对（`packages/cdd-engine/src/surface/render/__tests__/render.test.ts` 的封存臂：改字节不升版本即红），review 的每个类型还各有一个**钉死的行数**（同一文件的固定行数臂）。因此 D4 的两次 band 改动必须同批：升 `PROMPT_VERSION`、重封 `BAND_CONTRACT_SEALS`、更新 review 各类型的钉死行数。docs-fix band 不含该技能引用键那条既有臂保持不变（clause 里写的是命令，不是技能名）。

**命令清单是一处枚举，计数措辞是它的第二份陈述。** 新行排在 `fix` 之后、`base` 之前（三个工作动词之后是读命令），于是 `packages/cdd-engine/src/surface/commands/declare.ts` 的两处注释、`packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts` 的行集与标题措辞、`packages/cdd-engine/src/surface/index.ts` 的注释、`AGENTS.md`（`CLAUDE.md` 是它的符号链接，测试读的是后者的引擎行）、`packages/cdd-engine/README.md` 及其中文孪生的 CLI 参考清单同批加入该命令。**计数措辞整句退场**，而不是把它改成下一个数：`packages/kairos/tests/presentation-surface.test.ts` 今天既断言枚举又断言「seven-command」这个数，两者是同一事实的两份，下一次增删命令必漂一次；留下枚举作为身份，删除计数断言，与 `AGENTS.md` 的「shipped prose states members, never a count」一致。发布级别按 D74 判 minor：方法论契约不变，新增的是一条读命令。

## Acceptance

**判据只判可观察的面。** 每一行给缝（既有文件里的哪条断言）与红臂（哪个字节被改回去它就红）。夹具全部自持：临时目录里的文档 fixture，不读本仓 `docs/kairos/**`（D101）。

| # | 判据 | 缝 | 红臂 |
|---|---|---|---|
| A1 | 新命令在声明面在位且与 shell 文件同集：`CLI_COMMANDS` 有该行、`scope` 为 `pure`，`surface/commands/` 的 shell 文件与行集双向一致；`--dry-run` 对该命令是用法拒绝，**由一条显式期望断言**（不是与派生集合比两边） —— 派生比较在两侧同步变化，会绿在它本该逮的任何改动上 | `packages/cdd-engine/src/__tests__/slice-invariants.test.ts` 的 shell↔行集双向臂 · `.../surface/commands/__tests__/commands.test.ts` 的行集臂与显式 `dry-run-scope` 期望 | 删掉 shell 文件 → 双向臂红；把 `scope` 改回 `dispatch` → 显式期望红（而派生的纯集合比较对此保持绿） |
| A2 | 类型由文档声明：该命令的声明行不取 `type` 键，`check --type <任意值>` 是用法拒绝；同一份夹具文档改它的 front matter `doc-type:` 会改变被判的规则集 | `.../surface/commands/__tests__/check.test.ts` 的 argv 臂与类型臂 | 在声明行加 `type` 键 → argv 臂红；把类型推断改回读旗标 → 类型臂红 |
| A3 | 退出臂与定义域：D3 的五个退出单元各取一次读数（block · 干净 · 缺目标旗标 · 目标读不出 · 未知 `doc-type:`）；block 夹具的输出**不含** `CDD_BLOCKED`，且逐条行与 `Finding` 的 `kind` / `field` / `message` 对上 | `check.test.ts` 的五条退出臂与输出面臂 | 把锚换成 `CDD_BLOCKED` → 输出面臂红；让缺目标旗标退回 `1` → 定义域臂红 |
| A4 | **等式，三份夹具**：block 夹具 —— `cdd check` 退 `1` 且 `PreFlight#docContract` 在 `vet` 里拒；**warn-only 夹具** —— 退 `0` 且 `vet` 不拒；干净夹具 —— 两边均过。三份夹具同树、依次各取两处读数；warn-only 那一份是重的：它让「把 warn 当 block」这类改动必然红，而只看 block 夹具的式子对此永远绿 | `check.test.ts` 的等式臂 | 让命令换一套严重度挑选 → warn-only 夹具的两读数分叉，等式臂红；让 `doc-contract` 不再只挑 `block` → 同一臂红 |
| A5 | band 与 clause 在位，且契约版本同步：两个 band 各引同一个 clause（命令名与「退出 0 是唯一通过」句在那里、各 band 只出现一次）；docs-fix band 的 `**Written shape:**` 行**不含** `close re-reads`；两个后果句各在自己的 band 里；docs-fix band 仍不含该技能引用键 | `packages/cdd-engine/src/surface/render/__tests__/render.test.ts` 的封存臂 · 固定行数臂 · 引用键臂，再加一条在位臂（clause 在两个 band 各出现一次） | 改 band 字节不升 `PROMPT_VERSION` → 封存臂红；把 `close re-reads` 写回 → 在位臂红；只改一个 band 的行数不重取 → 行数臂红 |
| A6 | 技能指针在位且零引擎内部名：`cdd-docs-fix/SKILL.md` 含一条指向该命令的句子，且不含引擎源码路径、类名与成员名 | `packages/kairos/tests/grep-sweep-regression.test.ts` 的零残留臂 · `skill-anatomy.test.ts` 的标题白名单 | 在技能里写引擎内部名 → 零残留臂红；新增一个标题 → 白名单臂红 |
| A7 | 命令清单一处枚举：`presentation-surface.test.ts` 从 `CLI_COMMANDS` 取集合的断言绿，引擎行与 README 家族的 CLI 参考清单按声明顺序枚举新命令 | `packages/kairos/tests/presentation-surface.test.ts` 的引擎行臂（集合断言）与枚举臂 | 引擎行漏掉新命令 → 集合断言红；只改计数措辞不改枚举 → 该臂仍绿，所以计数措辞的退场不归这条臂，它是一次性清查读数（下文） |

`pnpm run validate` 退 0 是这一期的收尾读数；`pnpm run emit:check` 本期无触发（不改任何 manifest、版本行或图源）。**一条一次性清查**（不是门）：`presentation-surface.test.ts` 与引擎行里不再有计数措辞 —— 删掉一条断言不会被任何断言看见，因此它由一轮全文阅读读出，读数与植入各记一行。

## Rejected approaches

| 方案 | 死因 |
|---|---|
| #654 原案：技能侧在 fix 轮内跑 `cdd fix … --dry-run` 作终验 | 轮内到不了判点：未提交撞 `tree-clean`、提交后撞 `in-flight`（持有者就是本轮）。本仓已有两轮记录实测（`phase-spec-fix-16` · `plan-fix-4`），后者因此改为手工复刻语法 |
| 引擎在轮末复判 `doc-contract`，违规判 hard（issue 否决过的 postflight，本次重新评估） | 它救不回那一轮：子代理已提交，轮末 blocked 之后仍要再派一次 fix，而那次仍被派发前的同一行拒 —— 省下的正是它要省下的那一轮。它比现状强的只有一点（坏状态不再以 `APPROVED` 出现），这一点由 D1 在提交前达成 |
| 把 `doc-contract` 在 `STRUCTURE_ROWS` 里提前 | 行序承载的是权威与基线，不是时机。`vet` 第一处违规即拒，挪前只改变「哪句话被说出口」：一棵既脏又有结构违规的树会只报结构违规。而 `tree-clean` 必须在最前，派发时的冻结声明以干净树为基线 |
| 折进 `board` 或 `schema get` | `schema get` 自述「discovery, zero enforcement」，把强制放进它名下与它的声明矛盾；`board` 一个命令答两个问题（进度面与门禁面），两个消费方的下一次改动会互相拉扯 |
| 给该命令一个 `--type` 旗标 | 类型词已有唯一的家；手填等于第二处手写的家，且与派发路径按文档自身声明推断的口径分叉 |
| 本期一并修 `seat` 列的 `close` 席位 | 修法只有两条（给判点加过滤 · 删列），各自改变派发面或声明面的含义，需要自己的决策与成对夹具；本期只修消费面那句散文，列本身按 D6 记缺陷 |

## Constraints

**四条 governing constraint：**

1. **一个判点。** D1 与 D3 已陈述的事实（同一 `Documents#judge`、同一严重度挑选、等式）不再在这里重述；本约束只加 D1 / D2 没说的那一部分：被判输入的装配必须复用 `AdvanceReads` 的那一处（声明类型 · 内容 · 计划面在无图时 `taskLayers` 缺席），不得有第二处类型推断；也不得自建规则表。
2. **门是门，读是读。** 不新增门行、不改门序、不写 refusal 记录、不 settle、不占 in-flight、不消耗轮次；`cdd check` 与 `board` 同属读命令。`--dry-run` 在任何写入之前返回这条既有事实（`PreFlight#vet` 与 `#settle` 的分离）不变。
3. **消费面纯度。** band 与 clause 只写消费者能打的东西（命令 · 退出码 · 渲染行）；引擎内部名（模块路径、类名、成员名）一律不进 `packages/kairos/skills/**`。技能只加一句指针，不加标题、不加节点、不加不变量。
4. **读数不假。** 计划面在 `cdd check` 下没有图，`wave-width-at-most-three` 这一行因此 yield，而 yield 不等于 pass —— 读数必须说出这件事，不得让一个 yield 读成一格绿。

**另五条：**

- **known defect（D6）**：`RULE_REGISTRY` 的 `seat` 列写着 `close` 而无读者，本期不修。它是本期的根因之一（散文与声明说同一件不存在的事），因此写在这里而不是悄悄略过；修它需要自己的决策。
- **测试只测引擎，夹具自持（D101）**：全部夹具是临时目录里自造的文档，不判本仓 `docs/kairos/**`。每条判据的违规臂与邻居臂成对，不新增规则行，因此不新增规则夹具。
- **发布**：`.changeset/` 两条 —— `@oscaner-skills/cdd-engine` 与 `@oscaner-skills/kairos` 均判 minor（新增一条读命令 · band 与技能文本的可见变更）。`emit` 无触发项。
- **语言**：本文件中文；band、clause 与技能文本英文，无中文镜像。
- **归属**：本规格是独立单规格，不注册进任何 charter。`2026-10-10-engine-doc-tooling` 的两条缺口（整体契约门禁、骨架生成）均已交付且此后只作契约，本规格不在其 Goal 或 Non-goals 的任何一行里。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-10 | 初稿：D1–D7（只读判点 `cdd check` · 类型由文档声明 · 自有输出面与退出契约 · 纪律落 band 与共享 clause · 门序零改动 · `seat` 列记缺陷 · 发布与计数散文扫尾）与 A1–A7；否决 dry-run 终验、轮末复判、行序前移、折进既有读命令、`--type` 旗标与本期修列 | [human] · Claude Opus 5 |
