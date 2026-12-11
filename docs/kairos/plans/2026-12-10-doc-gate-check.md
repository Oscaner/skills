---
title: '文档门禁的轮内判点：`cdd check` 的落地（Plan）'
doc-type: plan
date: 2026-12-10
slug: 2026-12-10-doc-gate-check-design
base: develop
---

## Constraints

- **一个判据。** 新命令必须调 `packages/cdd-engine/src/docs/index.ts#Documents#judge`；不自建规则表、不挑第二套严重度。`doc-contract` 只挑 `severity === "block"`，新命令照同一口径。
- **门是门，读是读。** `packages/cdd-engine/src/run/gate/preflight.ts#STRUCTURE_ROWS` · `#FACE_ROWS` · `PreFlight#vet` 的判定与拒绝语义一律不动；新命令不新增门行、不写 refusal 记录、不 settle、不占 in-flight、不消耗轮次。`--dry-run` 对它由 `declare.ts#SCOPE_ROWS` 从 `scope: "pure"` 派生为用法拒绝，不手写一行。
- **一个主人。** 声明类型的窄化（抽 `doc-type:` · 对着 `DOC_TYPE_VALUES` 收窄 · 落空答理由）与计划块提取（计划文本 → 任务块 · 语法坏时答 `null`）各只有一个实现，住 `packages/cdd-engine/src/docs/`；切片之外的调用点全部改读它，不留第三份。
- **消费面纯度。** band 与 clause 只写消费者能打的东西（命令 · 占位符 · 退出码）；引擎内部名（模块路径 · 类名 · 成员名）不进 `packages/kairos/skills/**`，也不进 clause 的文本。`cdd-docs-fix/SKILL.md` 只加一句指针，不加标题、不加节点、不加不变量。
- **契约原子移动。** `packages/cdd-engine/src/surface/render/templates.ts#PROMPT_VERSION` 的推进、`packages/cdd-engine/src/surface/render/__tests__/render.test.ts#BAND_CONTRACT_SEALS` 的重封与四个文档面 review 的钉死行数同批、同一提交，不留半封状态。
- **图源是 emit 输入。** `docs/diagrams/src/architecture.en.json` 与 `architecture.zh-CN.json` 一旦改，`pnpm run emit` 必须跑过并提交重渲染的 HTML；`emit:check` 是那条读数的门。
- **章程那一行是编排者 backfill，不在本计划的任务里。** `docs/kairos/charters/2026-10-10-engine-doc-tooling-charter.md` 的 Constraints 段括号里那份手写枚举换成指向 `CLI_COMMANDS` 的说法、删掉清单，**单独一次提交**，不混进实现提交（章程是本规格的契约方，不在这份计划的写面里）。
- **known defect 保留。** `packages/cdd-engine/src/docs/judging/rules.ts#RULE_REGISTRY` 的 `seat` 列写着 `close` 而无读者，本期不动它；规格 D6 记了这条，任何一个任务都不为自己顺手改它而扩大写面。
- **发布级别。** 两条 changeset，`@oscaner-skills/cdd-engine` 与 `@oscaner-skills/kairos` 均判 `minor`（D74：方法论契约不变，新增的是一条读命令）。
- **夹具自持（D101）。** 测试里的文档夹具在临时目录自造，不读本仓 `docs/kairos/**`。

### Task 1: 声明类型的读取收成一个家

#### Objective
把「文档文本 → 声明类型」这条窄化抬进 `packages/cdd-engine/src/docs/`，由 `docs/index.ts` 一个门导出；它的答案是**闭值**：声明的类型，或落空的理由（`absent-line` · `unknown-value` 带原值 · `unparsable-front-matter`）。切片外三处调用点全部改读它 —— `bin.ts#Boot#docTypeOf`、`bin.ts#Boot#docFactsOf` 的内联窄化、`run/advance/reads.ts#AdvanceReads` 的私有读取器；切片内的 `docs/world.ts` 也经同一个门。

**调用点逐一点名。** `bin.ts#Boot#docTypeOf` 的调用点是 `Boot#planOfSlug` · `Boot#boardTypeOf`（`?? "plan"` 回退）· `Boot#phaseBoards` · `Boot#docClassOf`，它对外保留今天的 `DocType | null` 形状；`bin.ts#Boot#docFactsOf` 的调用点是 `Boot#phaseRun` · `Boot#frameOf` 与 `packages/cdd-engine/src/__tests__/derived-version.test.ts`（一个本任务的改动能把它带红的读面，因此它在跑面里）；`run/advance/reads.ts#AdvanceReads` 的私有读取器 `#declaredTypeOf` 只有一个调用点 —— 同类的 `#docOf`（`#judgeInputOf` 不读类型，`#planLedgerOf` 那一处把字面量 `plan` 交给它）。

**这条臂的主语是「文档文本的窄化」。** 门下另外有一处 `DOC_TYPE_VALUES` 成员检验（`packages/cdd-engine/src/docs/index.ts#Documents#registryOf` 校验调用者交来的类型词），它是不同主语、有自己的句子，不进本任务的形态臂；把两件事混进一条计数臂，臂就会在一个不归它管的改动上红。

#### Files
- Create: packages/cdd-engine/src/docs/identity/declared-type.ts
- Modify: packages/cdd-engine/src/docs/index.ts
- Modify: packages/cdd-engine/src/docs/world.ts
- Modify: packages/cdd-engine/src/bin.ts
- Modify: packages/cdd-engine/src/run/advance/reads.ts
- Create: packages/cdd-engine/src/docs/identity/__tests__/declared-type.test.ts
- Modify: packages/cdd-engine/src/__tests__/slice-invariants.test.ts

#### Consumes
- **规格锚**
  - D2 —— 声明类型的读取是一个类，四个既有站点全部跟改，判点是第五个读者
  - D3 —— 读取器答闭值；三个落空理由按读取器自己的行为定义，不按文档长什么样
  - 约束 1 —— 规则抬进文档切片，由 `docs/index.ts` 一个门导出，切片之外没有实现
  - A2 —— 类型臂与单住处臂
- **树上符号**（只读）：`packages/cdd-engine/src/docs/grammar/frontmatter.ts#frontmatterOf` · `packages/cdd-engine/src/docs/identity/types.ts#DOC_TYPE_VALUES`
- **前序交付**：none

#### Produces
`packages/cdd-engine/src/docs/identity/declared-type.ts#declaredTypeOf` —— 一个 **arrow const**（`export const declaredTypeOf = …`，形制先例 `packages/cdd-engine/src/docs/grammar/frontmatter.ts#frontmatterOf`：同为无状态的纯读），不写成 `export function`（`check:no-bare-functions` 的 `function` 关键字面）；返回闭值（类型，或 `reason` 加 `raw`）；`docs/index.ts` 那一个门上的同名导出；切片外的三个调用点与 `docs/world.ts` 的读取全部经它；`slice-invariants.test.ts` 的单住处扫描（`docs/` 之外全部非测试 `.ts` 上 `DOC_TYPE_VALUES` 的窄化为零，允许清单点名 `run/dispatch/values.ts`）

#### Steps
- 写 `declared-type.ts`：读 `frontmatterOf`，`doc-type:` 存在且是字符串、在闭集内 → 答那个类型；字符串但在闭集外 → `{ reason: "unknown-value", raw }`；`frontmatterOf` 抛出 → `{ reason: "unparsable-front-matter" }`；其余（无围栏 · 无该键 · 空值 · 非字符串）→ `{ reason: "absent-line" }` — checkable: `pnpm exec tsc --noEmit -p packages/cdd-engine` 退出 0，且新测试文件里三条理由各一条用例
- `docs/index.ts` 加 export，`docs/world.ts` 的内联窄化改读它 — checkable: `! rg -q 'DOC_TYPE_VALUES as readonly string\[\]\).includes' packages/cdd-engine/src/docs/world.ts` 退出 0
- `bin.ts` 两处跟改：`Boot#docTypeOf` 收成对入口的一次投影（保留它今天对外的 `DocType | null` 形状），`Boot#docFactsOf` 的内联窄化改读入口 — checkable: `! rg -q 'DOC_TYPE_VALUES as readonly string\[\]\).includes' packages/cdd-engine/src/bin.ts` 退出 0
- `AdvanceReads` 的私有读取器 `#declaredTypeOf` 删除，其唯一调用点 `#docOf` 改读 `docs/index.ts` 的导出 — checkable: `! rg -q '#declaredTypeOf' packages/cdd-engine/src/run/advance/reads.ts` 退出 0
- `slice-invariants.test.ts` 加形态臂：窄化 idiom（`DOC_TYPE_VALUES` 的成员检验）按 A2 的口径扫**切片外**——`packages/cdd-engine/src` 下 `docs/` 之外的全部非测试 `.ts` 上零命中，允许清单点名 `run/dispatch/values.ts`（它窄化的是调用者交来的 `TargetType` 词，不是文档文本，因此切片外还有它一处是期望值）；`docs/identity/declared-type.ts` 上非零。臂不具名三个文件：在 `surface/` 或 `run/` 下另加一个读取器，它就落进这个集合 — checkable: `rg -l 'DOC_TYPE_VALUES as readonly string\[\]\).includes' packages/cdd-engine/src -g '*.ts' -g '!**/__tests__/**' -g '!**/docs/**'` 的文件集只余 `packages/cdd-engine/src/run/dispatch/values.ts`，`rg -c 'DOC_TYPE_VALUES' packages/cdd-engine/src/docs/identity/declared-type.ts` 非零；`pnpm -C packages/cdd-engine exec vitest run src/__tests__/slice-invariants.test.ts` 退出 0

#### Acceptance
- `pnpm -C packages/cdd-engine exec vitest run src/docs src/__tests__/slice-invariants.test.ts src/__tests__/derived-version.test.ts` 退出 0；`pnpm exec tsc --noEmit -p packages/cdd-engine` 退出 0。这两条合起来是「三处调用点与切片内的那一处都读同一个门」的编译与形态双重读数：把任一站点改回本地窄化，单住处臂红；把入口的返回类型改回裸 `null`，`declared-type.test.ts` 里「未知值带原值」那条红。
- 判组的等价读数：`bin.ts#Boot#docTypeOf` 在调用点上的可观察行为不变 —— 现有调用（`Boot#boardTypeOf` 的 `?? "plan"` 回退 · `Boot#docClassOf` 的 `?? "blocked"` 回退）不改语义。
- 派发面的等价读数：`AdvanceReads#docOf` 保持今天的判定次序 —— 声明优先、`frame.type` 兜底；私有读取器删除后，那个落空答复（闭值里的 `reason`）在该处落回 `frame.type`，与今天的 `?? frame.type` 等价，派发面按旗标取的判组因此不变。

#### DependsOn
none

### Task 2: 计划块提取收成一个主人

#### Objective
把「计划文本 → 任务块，块语法坏时答 `null`」收成 `packages/cdd-engine/src/docs/judging/` 里一个答 `null` 的入口（住 `#TaskGraph#parse` 旁边）；`run/advance/frame.ts` 的模块私有 `blocksOf`、`AdvanceReads#blocksOf`、`bin.ts#Boot#blocksOf` 三份 try/catch 提取都改读它。会抛的 `TaskGraph#parse` 与 `BriefRenderer#blocksOf` 保持原状 —— 它们的调用方已在自己那一层接住。

**调用点逐一点名。** `bin.ts#Boot#blocksOf` 的调用点是 `bin.ts#Boot#projectionOf`；`AdvanceReads#blocksOf` 的调用点是 `AdvanceReads#brief` 与 `AdvanceReads#planTasks`；`run/advance/frame.ts` 的模块私有 `blocksOf` 是帧装配里 `graphOf` 的唯一上游（`Frame#of` 的计划面）。三处之外的调用点都读会抛的 parse 或 `BriefRenderer`，不在本任务的改面上。

#### Files
- Modify: packages/cdd-engine/src/docs/judging/task-graph.ts
- Modify: packages/cdd-engine/src/docs/index.ts
- Modify: packages/cdd-engine/src/run/advance/frame.ts
- Modify: packages/cdd-engine/src/run/advance/reads.ts
- Modify: packages/cdd-engine/src/bin.ts
- Test: packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts
- Modify: packages/cdd-engine/src/__tests__/slice-invariants.test.ts

#### Consumes
- **规格锚**
  - 约束 1 —— 「提取失败答 `null`」是一个类，三份私有实现抬成一个家；主人是 `TaskGraph#parse` 旁一个答 `null` 的入口
  - D3 —— 坏块计划上判点不抛：无层判、层规则 yield 并印层 yield 行（`info (plan layers: unavailable)`，不是理由键那串）
  - A4 —— 切片之外出现第四份 try/catch 提取时的红臂
- **树上符号**（只读）：`packages/cdd-engine/src/docs/judging/task-graph.ts#TaskGraph`（`#parse` 与 `#batches`）· 任务块文法
- **前序交付**：none

#### Produces
`packages/cdd-engine/src/docs/judging/task-graph.ts#TaskGraph` 上一个答 `null` 的静态入口，经 `docs/index.ts` 导出；三处调用点改读它；形态臂扩展为「该提取在 `docs/judging/` 之外为零」，并自带允许清单

#### Steps
- 在 `TaskGraph` 旁加答 `null` 的提取入口：语法坏 → `null`，否则返回任务块 — checkable: 新增用例覆盖一条坏块计划（同节重复的 `#### Files`）印 `null`，与一条正常计划
- `frame.ts` 的模块私有 `blocksOf` 删除、改读入口；`AdvanceReads` 的私有 `blocksOf` **删除**，不收成投影（那个名字一留下，本条 checkable 就对它红）；`Boot#blocksOf` 是公开静态，可以留作对入口的投影 — checkable: `! rg -q 'static #blocksOf|^const blocksOf = ' packages/cdd-engine/src/run/advance/frame.ts packages/cdd-engine/src/run/advance/reads.ts` 退出 0
- 形态臂扩展：`TaskBlocks.parse` 的 try/catch 在 `packages/cdd-engine/src/docs/judging/` 之外只剩调用方自己的抛出处理，且**臂自带允许清单**。那条枚举命令的读数逐行归入主人组、归零组与允许清单：`docs/judging/` 之下的位点归主人（`task-graph.ts#TaskGraph#parse` 与入口自己那一次调用），不计入归零组；答 `null` 的三处（`bin.ts#Boot#blocksOf` · `run/advance/reads.ts#AdvanceReads#blocksOf` · `run/advance/frame.ts` 的模块私有提取）归零；故意会抛的留在清单上，臂不得对它们红（`surface/render/brief.ts` 的渲染读取 · `run/advance/lifecycle.ts` 的冻结比较 · `run/advance/reads.ts` 不带面参数的那一处冻结读取） — checkable: `rg -n 'TaskBlocks.parse\(' packages/cdd-engine/src -g '*.ts' -g '!**/__tests__/**'` 的每一行都能指认它属于三组中的哪一组（`docs/judging/` 之下 · 归零的三处 · 允许清单），且 `pnpm -C packages/cdd-engine exec vitest run src/__tests__/slice-invariants.test.ts` 退出 0
- 行为等价读数：新用例直接读提取入口 —— 一份同节重复 `#### Files` 的坏块计划答 `null`、一份正常计划答任务块 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/judging` 退出 0

#### Acceptance
- `pnpm -C packages/cdd-engine exec vitest run src/docs src/run src/__tests__` 退出 0；`pnpm exec tsc --noEmit -p packages/cdd-engine` 退出 0。红臂：让任一调用点在自己的 try/catch 里重建提取 → 形态臂红；让入口在坏块上抛出而非答 `null` → 新用例红；让 `brief.ts` · `lifecycle.ts` 或 `reads.ts` 的冻结读被改写成同一入口 → 允许清单外的改写由那三处的读者红，本形态臂不代它们判定。
- **层读数在坏块上仍与派发一致**：坏块计划的 `layersAvailable` 为假、层规则 yield —— 这条读数由 Task 6 的等式臂在检查侧复读一次，本任务只保证提取的答案一致。

#### DependsOn
1

### Task 3: discovery 面 —— 声明行、shell 与判据入口

#### Objective
`cdd check` 的命令面落地：`declare.ts` 的命令行（`scope: "pure"`，键 `spec` 与 `plan`，排在 `fix` 之后 `base` 之前）、`surface/commands/check.ts` 的 shell、组合根的接线、以及判点读的判据入口 —— 判据输入的装配（`docKey` · `path` · `content` · 计划面的 `taskLayers` 接线）住文档切片里 `JudgeInput` 旁边的一个导出入口（规格 D2 · 约束 1），`AdvanceReads` 的两个调用点跟改，判点是第三个读者；计划面同时判图问题（`TaskGraph` 的边问题，行走 `#detailLine`）与规则行。旗标解析：恰好一个目标旗标，两者都给出或缺都是用法拒绝。

**判点住文档切片，shell 直拿 `documents`（先例是 `surface/index.ts` 里 `SchemaCommand` 那条接线）。** 判点不进 `bin.ts#Boot#needsRun`、不占 `run/index.ts#Run`：那条路径要一帧派发请求，而判点没有轮次。

**读、装配、判是一个门，shell 自己不读文件。** `surface/index.ts#CommandEntries` 只交出 `documents` 与 `relative`；`Documents` 今天的公开读面是 `parse(target)`（答树，不答原文），`#readText` 是私有的，而判据输入要 `content`、「目标读不出」要那次读的失败值。因此 `Documents` 上加一个公开方法把三步收成一个门 —— 读目标 → 装配 → 判 —— 内部用既有的私有读与装配入口，答一个闭值（判出：`docKey` · findings · `closed` · `layersAvailable` · 计划面的图问题行（`TaskGraph#detailLine` 的形）；或目标读不出；或声明类型那个闭值的理由）；`CommandEntries` 不加第二个注入。`docs/` 的交接计数臂（`slice-invariants.test.ts` 那条「一个入口每个模块一行交接，交接行不多于模块数」）照新模块与新交接行重读一次。

**图与层都在那一个门里成形，shell 因此不读盘也不建图。** 计划面上门用 Task 2 那个答 `null` 的提取从目标原文建图、`validate()` 出边问题、`#detailLine` 出那几行、`batches()` 出层；提取答 `null`（块语法坏）与图上成环（部分分解）两种情形下 `layersAvailable` 为假 —— 环上的半截层因此喂不进 `taskLayers`，而图问题行与层 yield 行两条读数是同一个闭值里的两个格子。

**豁免行与层 yield 行也各有同一个家。** 门禁今天在 `run/gate/preflight.ts#PreFlight` 的私有判定里决定这两个读数（`closed && skipWhenClosed` → `closed-document`；层不可得且规则是层规则 → `no-plan-layers`），判点若自己再判一遍就是第二份。抬法：文档切片收一个纯判定入口，回答那两个理由键（或 `null`），`PreFlight#docReadingOf` 的这两条分支与判点都调它；`no-doc-target` · `doc-not-judged` · `unreadable-doc` 三格留在门禁那层（它们是门面的状态，不是文档的事实），层规则的 id 随判定搬进切片、`preflight.ts` 改 import。印出来的字是 `WORDS.checked.skipped` 的值（`info (plan layers: unavailable)` · `skipped (closed document)`），不是理由键本身。

**组合根的三处事实决定 `cdd check` 是否真的到达它的 shell，逐一处点名。** 其一，`packages/cdd-engine/src/bin.ts#Boot#main` 的 `gateApplies` 今天对 `--spec` 目标先跑身份门（`board` 是唯一豁免），slug 缺席、重名或目标读不出时它印 blocked 站词并退 1 —— 判点不依赖 slug（规格 D3），因此 `check` 与 `board` 同批豁免：slug 缺席的文档照常进命令、以 `presence@slug` 的 block 行退 1。其二，`packages/cdd-engine/src/surface/index.ts` 的 `#wireActions` 按命令名手工挂 shell、`#dispatch` 的 `default:` 建 `InitCommand`，因此 `check` 在 `#wireActions` 与 `#dispatch` 各加一行、一个 `case`，否则未接线的 `check` 跑成 init。其三，`Documents` 由 `surface/index.ts` 的 `#need("documents")` 交出（`SchemaCommand` 的既有口），shell 经它取切片那个门。

**退出码在计划面上盖两行**：任一 block finding 或任一图问题 → `1`；环状计划上取到的部分分解不进任何读数（退 1 已由图问题给出，不把半截层当层）。

**退出 `2` 的字节由命令自己的 outcome 行给出，不走用法面的封闭表。** 缺目标旗标 · 双目标旗标 · 目标读不出 · 声明读取器落空（`unknown-value` 带原值 · `unparsable-front-matter` · `absent-line` 点名 `doc-type`）各是该命令自己的一条行加退出码。先例是 `init` 那条臂：`CliOutcome` 的一个成员自带渲染好的行与 `exitCode`（`{ kind: 'check', lines, exitCode }` 一类），`surface/index.ts#report` 用一个 `case` 报告它，与 `case "init"` 同形。**不要把 `schema get` 的 `missing-target` 引作先例**：它不是自携带的值面 —— `surface/render/usage.ts#USAGE_BYTES` 里 `missing-target` 正是那张封闭表的一行（映射到 `missing-skeleton-target`），跟它走就落回 `usage.ts`。因此 `USAGE_BYTES` 不新增行，该文件不进任何任务的 Files；check 的用法类字面（缺目标 · 双目标 · 目标读不出 · 三个声明理由）住 `WORDS`。`CliOutcome` 的新成员声明在 `packages/cdd-engine/src/surface/commands/declare.ts`（那道联合就写在那里），`surface/index.ts` 只持报告臂。

#### Files
- Modify: packages/cdd-engine/src/surface/commands/declare.ts
- Create: packages/cdd-engine/src/surface/commands/check.ts
- Modify: packages/cdd-engine/src/surface/index.ts
- Modify: packages/cdd-engine/src/surface/words/words.ts
- Modify: packages/cdd-engine/src/docs/judging/judge.ts
- Create: packages/cdd-engine/src/docs/judging/reading.ts
- Modify: packages/cdd-engine/src/docs/index.ts
- Modify: packages/cdd-engine/src/run/gate/preflight.ts
- Modify: packages/cdd-engine/src/run/advance/reads.ts
- Modify: packages/cdd-engine/src/bin.ts
- Modify: packages/cdd-engine/src/__tests__/slice-invariants.test.ts
- Create: packages/cdd-engine/src/surface/commands/__tests__/check.test.ts
- Modify: packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts

#### Consumes
- **规格锚**
  - D1 —— 判点是一条只读命令，走同一个 `Documents#judge`
  - D2 —— 目标由文档自己声明，不给 `--type`；恰好一个目标旗标，双旗标是用法拒绝
  - D3 —— 自有面与退出契约：严重度分组、空组不印标题、豁免行、结论行住 `WORDS`、计划面读第二行（图问题）
  - D5 —— 门是门、读是读：不新增门行、不 settle、不写 refusal、不占 in-flight
  - D7 —— 新行排在 `fix` 之后、`base` 之前
  - A1 —— 声明面在位与一条**显式** `dry-run-scope` 期望（不是与派生集合比两边）
  - A2 —— argv 臂与类型臂
  - A3 —— 退出臂、定义域臂与输出面臂
  - A8 —— 不占锁的读数
  - 约束 1 —— 判据输入的装配住文档切片，由 `docs/index.ts` 导出
  - 约束 2 —— `cdd check` 与 `board` 同属读命令
  - 约束 4 —— 豁免不是通过，逐条打行
- **树上符号**（只读）：`docs/index.ts#Documents#judge` · `docs/judging/judge.ts#JudgeInput` · `run/gate/preflight.ts#PreFlight#docReadingOf` · `surface/words/words.ts#WORDS` 的 `checked:` 组 · `surface/commands/declare.ts#ARGV_CHANNEL` · `#SCOPE_ROWS` · `#CLI_COMMANDS` · `surface/index.ts` 的 `#wireActions` · `#dispatch` · `#need("documents")` · `bin.ts#Boot#main` 的 `gateApplies` · `Boot#needsRun` · `docs/judging/task-graph.ts#TaskGraph#detailLine`
- **前序交付**：`docs/identity/declared-type.ts#declaredTypeOf`（Task 1）· `TaskGraph` 的答 `null` 提取（Task 2）· `docs/judging/judging-line.ts` 的行产生者（Task 4）

#### Produces
`surface/commands/declare.ts#CLI_COMMANDS` 上的 `check` 行与 `CliVerb` 的成员，同文件两处计数注释的措辞退场；`surface/commands/check.ts#CheckCommand`（一个 shell，三动作：读旗标 · 调那个读盘门 · 交 reporter）；`docs/index.ts#Documents#judgeTarget` —— 一个公开方法把三步收成一个门：读目标 → 装配 → 判（内部用私有读与装配入口，不占 `Run`），闭值带上计划面的图问题行（`#detailLine` 的形）与 `layersAvailable`（环上与坏块上为假）；文档切片那个判据入口（一次 `JudgeInput` 装配 + 一次判，`taskLayers` 接线只写一次）；`docs/judging/reading.ts#skipReasonOf` 那个答豁免 / 层 yield 理由键的纯判定入口与它的 `docs/index.ts` 导出，`PreFlight#docReadingOf` 的这两条分支改读它；`declare.ts` 上的 `CliOutcome` `check` 成员与 `surface/index.ts` 的报告臂、`#wireActions` 与 `#dispatch` 的 `check` 行；`words.ts` 的 `check` 词组（组标题 · 结论行 · 用法行）与两个 yield 字面；`check.test.ts` 的退出臂 · 定义域臂 · 输出面臂 · A8 的脏树与 in-flight 持有臂（逐字节比 refusal 记录 · 账本 · in-flight 记录）与那份夹具构造器（一个 `mkdtemp` 位点，Task 6 复用）；`commands.test.ts` 的显式 `dry-run-scope` 期望；`slice-invariants.test.ts` 的单接线形态臂

#### Steps
- `declare.ts` 加行与词：`scope: "pure"`、`keys: [{ key: "spec" }, { key: "plan" }]`、`example` 一条；`CliVerb` 加成员；同一文件两处计数注释（`/** The seven subcommand words — the command face. */` 与 `/** The seven subcommand declarations. */`）改成不计数、点名成员的措辞 — checkable: `rg -c 'name: "check"' packages/cdd-engine/src/surface/commands/declare.ts` 印出 1，且 `! rg -q -i 'seven' packages/cdd-engine/src/surface/commands/declare.ts` 退出 0
- shell 落地：读旗标 → 解析「恰好一个目标」→ 调判据入口 → 交给 reporter；两 flag 都给出或缺、以及 `--type`（声明行不取该键）→ 用法拒绝并点名 — checkable: `check.test.ts` 的「双旗标」·「无旗标」·「`--type` 多给一个」三用例各断言退出 2；`! rg -q 'dry-run' packages/cdd-engine/src/surface/commands/check.ts` 退出 0（`--dry-run` 的拒绝由 `SCOPE_ROWS` 派生，不在 shell 里写），且 `! rg -q 'check-' packages/cdd-engine/src/surface/render/usage.ts` 退出 0（退出 `2` 的行由该命令自己的 outcome 给，那张按理由种类封闭的表不新增行）
- 装配入口搬家：`docs/judging/judge.ts` 里 `JudgeInput` 旁边加导出的装配入口（四个字段一次成形，`taskLayers` 接线只写一次），`docs/index.ts` 导出它，`AdvanceReads#judgeInputOf` 的两个调用点跟改 — checkable: `! rg -q '#judgeInputOf' packages/cdd-engine/src/run/advance/reads.ts` 退出 0，且 `rg -n 'taskLayers:' packages/cdd-engine/src -g '*.ts' -g '!**/__tests__/**'` 逐行读，接线只落在新入口一处
- 判点入口：`Documents` 上加 `#judgeTarget` 那个公开门（读目标 → 装配 → 判，内部用私有读与装配入口，答闭值）；计划面在同一个门里建图（Task 2 那个答 `null` 的提取 · `validate()` · `#detailLine` 的行 · `batches()` 的层），图问题行与 `layersAvailable` 一并进闭值，坏块与环上都不把半截层交给 `taskLayers`；shell 只调它、把闭值交给 reporter；不 writer、不 settle、不碰 in-flight — checkable: `! rg -q 'settle|refusal|inflight' packages/cdd-engine/src/surface/commands/check.ts` 退出 0（新文件，整文件读即写面）；`! rg -q 'readText|readFileSync|TaskGraph|TaskBlocks|batches' packages/cdd-engine/src/surface/commands/check.ts` 退出 0（shell 自己不读盘、不建图，读与建图都在那一个门里）；`pnpm -C packages/cdd-engine exec vitest run src/__tests__/slice-invariants.test.ts` 退出 0（`docs/#Documents` 的交接计数臂跟着新模块与新交接行重读）
- 两个读数的判定收家：`docs/judging/reading.ts` 加 `skipReasonOf` 那个纯判定入口（答 `closed-document` / `no-plan-layers` / `null`），`docs/index.ts` 导出它，`PreFlight#docReadingOf` 的两条分支改读它（`no-doc-target` · `doc-not-judged` · `unreadable-doc` 三格留在门禁那层），层规则的 id 与它一同搬进切片、`preflight.ts` 改 import（门序与拒绝语义不变，约束 2 仍成立）；判点的豁免行与层 yield 行同调它 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/gate` 退出 0（门禁既有的 `checked:` 期望行不动即为证）；`rg -n 'no-plan-layers|closed-document' packages/cdd-engine/src -g '*.ts' -g '!**/__tests__/**'` 的读数**按非注释行计**（命中行正文不以 `//` · `*` · `/*` 起首，与 `slice-invariants.test.ts#isCommentLine` 同一形态；散文里提到这两个词的注释不算命中），非注释命中除 `words.ts` 那一张表与 `run/gate/` 的区间类型外只在 `docs/judging/reading.ts`
- 输出面：自有 `cdd check:` 面，block 组先、warn 组后，空组不印标题，finding 行**调 Task 4 的那个产生者**（不自行拼字）因而与派发拒绝的 `details` 逐字节同形；豁免行逐条 `<行 id>: skipped (closed document)`、层 yield 行 `info (plan layers: unavailable)`，两条的字面都取 `WORDS.checked.skipped` 的值（不印理由键）；结论行字面住 `WORDS` — checkable: `check.test.ts` 的断言「输出不含 `CDD_BLOCKED`」「组标题只在有行时出现」；`! rg -q 'kind}@\$\{finding\.field' packages/cdd-engine/src/surface/commands/check.ts` 退出 0
- 组合根接线：`bin.ts#Boot#main` 的 `gateApplies` 把 `check` 与 `board` 同批豁免；`surface/index.ts` 的 `#wireActions` 挂 `check`、`#dispatch` 加 `case`；判点不进 `Boot#needsRun` — checkable: `check.test.ts` 的 slug 缺席夹具经 `bin.ts#Boot#main`（带 `io` 缝；夹具根就是该调用的 `cwd`，或走构建产物那条 smoke 的 `cwd`）取读数 —— 身份门在 `Boot#main` 里，`Cli.run` 到不了它，因此 `Cli.run` 不能作那条臂的缝；断言 stdout 带 `presence@slug` 的 block 行、两条流都不带 blocked 站位词（`WORDS` 的 `station("blocked")` 值 —— 退出码在豁免与拒绝两条路上同为 `1`，分不开它们）；目标读不出经同一个门取退出 2；且 `rg -n 'needsRun' -A2 packages/cdd-engine/src/bin.ts` 的成员表不含 `check`
- A1 与 A2 的显式期望：`commands.test.ts` 里写一条 `dry-run-scope` 的显式期望（`check --dry-run` 是用法拒绝，不由派生集合比较得出）；`check.test.ts` 加 argv 臂（声明行不带 `type` 键）与类型臂（同一份夹具改它的 front matter `doc-type:` 会改变被判的规则集） — checkable: 把 `scope` 改回 `dispatch` 时显式期望红（而派生集合比较对它保持绿）；把类型读回旗标时类型臂红
- A3 的域内夹具补全：夹具构造器写在本文件（一个 `mkdtemp` 位点），Task 6 复用而不另建；`unparsable-front-matter` 取坏 YAML；`absent-line` 取两份（没有 front matter 围栏的文档，与 `doc-type:` 键在而值为空）；`slug:` 缺席的夹具退 1 并打 `presence@slug` 的 block 行；warn-only 夹具只有一个组标题 — checkable: 各用例的断言点名它取自 D3 的哪一句；`rg -c 'mkdtemp' packages/cdd-engine/src/surface/commands/__tests__/check.test.ts` 印出 1；`pnpm -C packages/cdd-engine exec vitest run src/surface/commands/__tests__/check.test.ts` 退出 0
- A8 的不占锁读数落成臂：在 Task 3 那份构造器上添两格（一棵有未提交改动的脏树 · 一份仍被一份未收派发持有的 in-flight 记录），命令以那个临时根为 `cwd` 在其中照旧判、给出 `0` 或 `1`，并在跑前跑后逐字节比 refusal 记录 · 账本 · in-flight 记录；红臂是把命令先接 `run/gate/preflight.ts#PreFlight#vet` —— 脏树夹具随即得到 `tree-clean` 的拒绝，拿不到 `0` 或 `1` — checkable: `pnpm -C packages/cdd-engine exec vitest run src/surface/commands/__tests__/check.test.ts` 退出 0，且 `rg -c 'mkdtemp' packages/cdd-engine/src/surface/commands/__tests__/check.test.ts` 仍印出 1（两格添在同一份构造器上，没有第二个位点）
- `commands.test.ts` 的行集与纯命令集跟改；`slice-invariants.test.ts` 加单接线形态臂（`taskLayers:` 接线只在文档切片那个入口，写回 `AdvanceReads` 时红） — checkable: `pnpm -C packages/cdd-engine exec vitest run src/surface/commands/__tests__/commands.test.ts src/__tests__/slice-invariants.test.ts` 退出 0

#### Acceptance
- `pnpm -C packages/cdd-engine exec vitest run src/surface src/run src/__tests__/slice-invariants.test.ts` 退出 0；`pnpm exec tsc --noEmit -p packages/cdd-engine` 退出 0。
- 两个新读数的红臂各取一次：把 shell 里的豁免行改印理由键而不是 `WORDS` 的字面 → `check.test.ts` 的豁免臂红；让 `PreFlight#docReadingOf` 改回自己判那两条分支（而不是读 `docs/judging/reading.ts`）→ 判读的单住处读数红。
- 域内读数逐格各取一次：block 夹具退 1 · 干净夹具退 0 · 缺旗标退 2 · 双旗标退 2 · `--type` 多给退 2 · 目标读不出退 2 · `unknown-value` 退 2 并点名原值 · `absent-line` 的两份夹具各退 2 并点名 `doc-type` · `unparsable-front-matter` 退 2 · `slug:` 缺席退 1 并打 `presence@slug`。
- **不占锁的读数（A8）**：一份脏树上、in-flight 记录仍被持有时，命令照旧判并给出 0 或 1；跑完 refusal 记录、账本与 in-flight 记录的字节与跑前一致。红臂：让命令先调 `PreFlight#vet` → 脏树夹具得到 `tree-clean` 的拒绝而不是 0 或 1。

#### DependsOn
1, 2, 4

### Task 4: finding 行只有一个产生者

#### Objective
`packages/cdd-engine/src/run/gate/preflight.ts#PreFlight#docContract` 的 `details` 与 `cdd check` 的 finding 行是同一行字节（`kind@field: message`），因此只有一个产生者：一个静态入口，两处都调它。先例是 `packages/cdd-engine/src/docs/judging/task-graph.ts#TaskGraph#detailLine`。门禁的拒绝面因此不新增字节，只换拼法来源。

**`#planLedger` 的 `details` 不在本任务的改面上。** 它印的是 `packages/cdd-engine/src/docs/index.ts#Documents#judgeLedger` 在计划与账本一致性上判出的报文，与 `#docContract` 的文档合同报文不是同一族，而规格 D3 只锚 `#docContract`；同一个模板字面因此在 `packages/cdd-engine/src/run/gate/preflight.ts` 里留有第二处命中（`#planLedger` 那一行），那是期望值，不是缺陷。

**本任务先于 Task 3 落地。** 产生者先存在，shell 的输出面从一开始就调它 —— 否则 Task 3 会先建一个本任务要删的第二作者。shell 那一侧的调用因此是本任务交付的契约在 Task 3 被执行，本任务不写 `surface/commands/`；字节相等臂归 Task 6（它是两处都有之后的等式读数）。

#### Files
- Create: packages/cdd-engine/src/docs/judging/judging-line.ts
- Modify: packages/cdd-engine/src/docs/index.ts
- Modify: packages/cdd-engine/src/run/gate/preflight.ts

#### Consumes
- **规格锚**
  - D3 —— 一条行只有一个作者：`PreFlight#docContract` 与 `cdd check` 都调同一个静态入口
  - A4 —— 拒绝的 `details` 与命令打出的 finding 行逐字节相等
- **树上符号**（只读）：`packages/cdd-engine/src/docs/judging/criteria.ts#Finding`（字段只读）· `TaskGraph#detailLine`（形制先例）
- **前序交付**：none（Task 1 的声明类型入口与本任务的形制无关）

#### Produces
`packages/cdd-engine/src/docs/judging/judging-line.ts` 上的一个行产生者，经 `docs/index.ts` 导出；`#docContract` 的 `details` 改读它；本任务不写 `gate.test.ts`（它的既有期望行不动就是那条读数，字节相等臂归 Task 6）

#### Steps
- 抽出产生者（`<kind>@<field>: <message>` 一行），`#docContract` 改调它；`#planLedger` 的 `details` 不跟改 — checkable: `rg -c 'kind}@\$\{finding\.field' packages/cdd-engine/src/run/gate/preflight.ts` 印出 1（剩下的那一处在 `#planLedger`，是期望值而非缺陷），且 `pnpm -C packages/cdd-engine exec vitest run src/run/gate` 退出 0
- `gate.test.ts` 不写一行：它既有的期望行不动，作为「门禁的拒绝面不新增字节」的读数（本任务只跑它） — checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/gate/__tests__/gate.test.ts` 退出 0
- 红臂落成用例注释：Task 3 的 shell 或本产生者任一处改回自行拼字 → Task 6 的字节相等臂红

#### Acceptance
- `pnpm -C packages/cdd-engine exec vitest run src/run/gate` 退出 0；`pnpm exec tsc --noEmit -p packages/cdd-engine` 退出 0。
- 两条读数：门禁的 `details` 文本不变（既有 `gate.test.ts` 的期望行不动即为证）；产生者的形制与 `TaskGraph#detailLine` 同排（一行、无严重度前缀）。

#### DependsOn
1, 2

### Task 5: band 与 clause —— 五个承载面，一次契约移动

#### Objective
`packages/cdd-engine/src/surface/render/templates.ts` 里新增一个共享 clause（命令名 · 消费者调用形态 · 三个占位符映射 · 退出 0 是唯一通过 · 计划面那半句），由 docs-fix band 与四个文档面 review band 承载，`wave` 与 `branch` 不承载；每个承载 band 各写自己的一句后果，review 侧另写「行即 finding」那一句；docs-fix band 的 `**Written shape:**` 行删掉 `close re-reads` 与 `the gate judges` 两处假理由并指向 clause、不复述命令名；同一提交把 `PROMPT_VERSION` 推进、重封 `BAND_CONTRACT_SEALS`、重取四个文档面 review 的钉死行数。

#### Files
- Modify: packages/cdd-engine/src/surface/render/templates.ts
- Modify: packages/cdd-engine/src/surface/render/__tests__/render.test.ts

#### Consumes
- **规格锚**
  - D4 —— 一个共享 clause 的三件事与计划面那半句；承载它的五个 band；review 侧后果句与它的严重度、`lens`、节点；旗标以格子名为占位符、不写字面展开；调用形态按消费者写；三个退役串与那一行 grep
  - D7 —— band 的字节是一个契约：改它同批升 `PROMPT_VERSION`、重封 `BAND_CONTRACT_SEALS`、重取四个文档面的钉死行数
  - A5 —— 在位臂 · 三个退役串的零残留期望 · 旗标映射臂 · 调用形态臂
- **树上符号**（只读后改写）：`templates.ts#CLAUSES` · `#MODE_SHELLS` · `#REVIEW_TAIL` · `#DOCUMENT_CRITERIA` · `#PROMPT_VERSION` · `packages/cdd-engine/src/surface/render/__tests__/render.test.ts#BAND_CONTRACT_SEALS`
- **前序交付**：none

#### Produces
一条新 `cl:` partial；五个承载 band 各引一次且各带自己的一句后果；review 侧「行即 finding」句（`warn` 行报 warn · `block` 行报 blocker · `lens` 取 `consistency` · 节点取 `judge`）；计划面的那半句（退出 0 替 `graph` 与 `doc-contract` 两行说话）**只住 clause 一处**，band 不复述；`PROMPT_VERSION` 的新值与其重封条目；四个文档面 review 的钉死行数；`render.test.ts` 的在位臂（五个承载面各一次、两个代码面为零）· 旗标映射臂 · 调用形态臂 · 三个退役串的零残留期望 · 渲染面的内部名零残留臂

#### Steps
- 写 clause 文本：消费者的调用形态（`npx -y @oscaner-skills/cdd-engine@latest check`）、三个占位符映射（`--plan <INPUT_PLAN>` · `--spec <INPUT_SPEC>` · `--spec <INPUT_CHARTER>`，并写明代入格子值、不是字面 shell 展开）、「退出 0 是唯一通过」，以及计划面那半句（退出 0 同时替 `graph` 与 `doc-contract` 两行说话，其余文档面只有后者）—— 新 clause 在 `CLAUSES` 表里声明一次（键 `cl:<key>`），五个承载 band 各以一行 `- {{> cl:<key>}}` 引用，不把 clause 文本直接写进 band — checkable: `render.test.ts` 的在位臂读出「clause 出现在五个承载 band 各一次，`wave` 与 `branch` 为零」；旗标映射臂读出 charter 面配的是 `--spec <INPUT_CHARTER>` 而非 `--plan`；调用形态臂读出 clause 里是消费者那串、不含本仓源码路径
- 每个承载 band 写自己的一句后果：四个 review 文档面写「该命令的每一行就是本轮的一条 finding，严重度随该行」并钉 `lens` 与节点；docs-fix band 写它自己那一句。**计划面那半句只在 clause 里**（step 1 已一句话写全两种面），任何 band 都不复述也不各自分面写 —— docs-fix band 是一个单一 band 行、没有按型变体，模板语言也没有条件分支，因此「docs-fix 的计划面」不是一个能载自己句子的面 — checkable: 在位臂读每个承载 band 各带一句后果；把 clause 里的计划面那半句删掉 → clause 在位臂红；把计划面那半句写进 docs-fix band → 它对 charter / spec 面也说错，该臂红
- docs-fix 的 `**Written shape:**` 行改写：保留两条 prose 规则作举例，`close re-reads` 与 `the gate judges` 同批退场，指向 clause — checkable: `grep -rnE 'close[ -]gate|close re-reads|the gate judges' packages/cdd-engine/src/surface/render/templates.ts` 返回空（`packages/kairos/skills` 一侧的 `close gate` 要等 T7 改写，整类三串的清查归 T7 step 1）
- 升 `PROMPT_VERSION`、重封 `BAND_CONTRACT_SEALS`（住 `render.test.ts`）、重取四个文档面 review 的钉死行数 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/surface/render/__tests__/render.test.ts` 退出 0
- 渲染面的内部名零残留臂：对五个承载 band 的渲染文本扫源码路径与 `Class#member` 形状 — checkable: 该臂在 clause 写入一个引擎内部名时红（用例内自带注入副本）
- 三个退役串的零残留期望进 `render.test.ts`：对 docs-fix band 的渲染文本断言三个串零命中 — checkable: 把任一个串写回 `templates.ts` 时该期望红

#### Acceptance
- `pnpm -C packages/cdd-engine exec vitest run src/surface/render src/run/dispatch` 退出 0。后半的 `frame-assembly.test.ts` 展开臂读同一张 clause 表：shell 命名的每个 clause 都必须在列，且骑着一条 `- ` 引用行 —— 新 clause 因此不能只写进承载 band 的文本。
- 读数各一次：封存臂绿（版本与字节同批移动）· 五个承载面各以 `- {{> cl:<key>}}` 引用一次 · 两个代码面为零 · 三个退役串零残留 · 旗标映射逐个对上 · 调用形态不含源码路径。红臂：改 band 字节不升版本 → 封存臂红；把 clause 加进 `wave` → 零在位臂红；`--plan` 配给 charter 面 → 旗标映射臂红；clause 写成本仓源码路径 → 调用形态臂红；把 `the gate judges` 写回 Written-shape 行 → 零残留期望红。

#### DependsOn
none

### Task 6: 等式臂 —— 判点与门禁是同一个判断

#### Objective
把 A4 的等式落成可跑的臂：同一份夹具上，`cdd check` 的退出码与 `PreFlight` 的拒绝与否一致（计划面读 `vet` 的 `graph` 与 `doc-contract` 两行，其余面读 `doc-contract`）；block 夹具的两处行字节相等；warn-only 夹具两边都过；计划面一份宽波次夹具两边都拒；一份环状计划退 1、输出**同时**带图问题行与层 yield 行、不带层读数；一份坏块计划**两边都拒** —— 切片自己的 `doc-syntax` block 行就是拒的理由，层规则同时 yield 并印层 yield 行（`info (plan layers: unavailable)`）；一份已证关闭的文档打出豁免行。单接线的形态臂归 Task 3，本任务只读行为。

#### Files
- Modify: packages/cdd-engine/src/surface/commands/__tests__/check.test.ts

#### Consumes
- **规格锚**
  - D3 —— 等式与它的定义域；计划面读第二行；环状计划与坏块计划各一格
  - A4 —— 逐份夹具的两处读数、字节相等臂与豁免读数臂
  - 约束 1 —— 判据输入只有一个接线处（形态由 Task 3 的臂读，本任务只消费它）
  - 约束 4 —— 豁免不是通过
- **树上符号**（只读）：`run/gate/preflight.ts#PreFlight`（`#vet` 与 `#docContract`）
- **前序交付**：`check.ts#CheckCommand`（Task 3）· `docs/judging/judging-line.ts` 的产生者（Task 4）· `check.test.ts` 的那份夹具构造器（Task 3，本任务复用）

#### Produces
等式臂（六份夹具各取两处读数 · 一处字节相等 · 一处环读数 · 一处 yield 读数 · 一处豁免读数）；夹具构造器**复用 Task 3 那一份**（一个 `mkdtemp` 位点，本任务只往里添自己的几份计划夹具，不新建第二个构造器）；字节相等臂住 `check.test.ts`

#### Steps
- 夹具构造器：在 Task 3 那一份上添本任务多要的计划夹具 —— 宽波次计划 · 环状计划 · 坏块计划 —— 与一份已关闭文档（临时目录里写，不读本仓 `docs/kairos/**`） — checkable: 构造器被多个用例共用，`rg -c 'mkdtemp' packages/cdd-engine/src/surface/commands/__tests__/check.test.ts` 印出 1（第二份构造器一出现就印出 2）
- 等式臂：每份夹具依次取命令退出码与 `PreFlight#vet` 的读数 —— 计划面取 `graph` 与 `doc-contract` 两行，其余面取 `doc-contract` 一行；字节相等在 block 夹具上比 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/surface/commands/__tests__/check.test.ts` 退出 0
- warn-only 臂专门断言：命令退 0 且门禁不拒 — checkable: 把命令的严重度口径改成「warn 也算拒」时该臂红（用例注释写明注入点）
- 坏块计划臂：同一份计划把保留段写两次（块语法断掉）；命令退 `1` —— 拒它的是切片自己的 `doc-syntax@#### Files` block 行，层规则同时 yield 并印层 yield 行（`info (plan layers: unavailable)`），`vet` 在同一 `doc-syntax` 行上拒它（两边都拒），绝不退回 `2` — checkable: 该用例断言输出含 `doc-syntax` 的 block 行与 `info (plan layers: unavailable)` 这行字面，且命令退出码与 `vet` 的拒绝一致
- 环状计划臂：命令退 `1`、输出含图问题行（`#detailLine` 的形）**与**层 yield 行（`info (plan layers: unavailable)`），且不含任何层读数（`wave-width-at-most-three` 那一行不出现） — checkable: 该用例断言输出既含 `detailLine` 的行形又含 `info (plan layers: unavailable)`，且层读数行缺席
- 豁免臂：已关闭文档的豁免行逐条打 `<行 id>: skipped (closed document)` — checkable: 该用例断言行集与规则表里带 `skipWhenClosed` 的行一一对上

#### Acceptance
- `pnpm -C packages/cdd-engine exec vitest run src/surface src/run/gate` 退出 0。
- 红臂各有注入点：命令换严重度口径 → warn-only 臂红；门禁不再只挑 block → 同一臂红；计划面不进层 → 宽波次臂红；任一处自行拼字 → 字节相等臂红；豁免行当作绿 → 豁免臂红；把环状计划的层 yield 行拿掉、或把坏块计划接成 `2` → 那两条臂红；拿理由键当印刷字面（印 `no-plan-layers` 而非 `info (plan layers: unavailable)`）→ 两条 yield 读数一起红。

#### DependsOn
3, 4

### Task 7: 技能侧的一句话与头部改写

#### Objective
`packages/kairos/skills/cdd-docs-fix/SKILL.md` 加一句指向该命令的指针（手读路径需要它），并把头部 `**The division with the dispatch band.**` 段里「the band renders what the close gate judges」这半句改成指向 clause 里那条命令。不加标题、不加节点、不加不变量。

**这里不设机械臂。** 规格 v0.3 已把 `close gate` 那一类的机械臂撤掉（散文不设门），A6 的缝清单只有 `grep-sweep-regression.test.ts` · `render.test.ts` 的 clause 渲染臂与 `skill-anatomy.test.ts` 的标题白名单，`skill-surface-consistency.test.ts` 不在其中 —— 它是一组编号的 token 规则，加一条散文在位臂就成了本仓禁的那类门。头部改写与指针句各由读数读一次：D4 那一行 grep 的整类清查（三个退役串零残留）与本任务的两条 `rg`。

#### Files
- Modify: packages/kairos/skills/cdd-docs-fix/SKILL.md

#### Consumes
- **规格锚**
  - D4 —— 技能加一句指针；头部同一句假话同批改写；被禁的句子形状只有一种；三个退役串由 D4 那一行 grep 一次性清查
  - A6 —— 技能两句在位且零引擎内部名；三个缝
  - 约束 3 —— 技能只写消费者能打的东西
- **树上符号**（只读）：`packages/cdd-engine/src/surface/render/templates.ts` 的 clause 文本（Task 5 的交付）
- **前序交付**：clause 文本（Task 5）

#### Produces
技能里的一句指针 + 一句头部改写；两条 `rg` 读数；不新增测试文件

#### Steps
- 头部段落改写：判点归 clause 里那条命令 — checkable: `! rg -q 'close[ -]gate' packages/kairos/skills packages/cdd-engine/src/surface/render/templates.ts` 退出 0，且 D4 那行 grep（`close[ -]gate|close re-reads|the gate judges`）返回空
- 加指针句（点名命令与「退出 0 是唯一通过」，不写引擎内部名） — checkable: `rg -c 'cdd-engine@latest check' packages/kairos/skills/cdd-docs-fix/SKILL.md` 印出 1
- 零内部名读数：技能里不出现源码路径、类名与成员名 — checkable: `pnpm -C packages/kairos exec vitest run tests/grep-sweep-regression.test.ts` 退出 0（既有臂，本任务不改它）

#### Acceptance
- `pnpm -C packages/kairos exec vitest run` 退出 0（该套件需要 pi 二进制）。
- 三条读数：`rg -c` 印出 1；D4 那行 grep 返回空；`grep-sweep-regression.test.ts` 保持绿。红臂：把 `close gate` 写回头部 → D4 那行 grep 命中（下一次收口清查读出）；删掉指针 → `rg -c` 印出 0；在技能里写一个引擎内部名 → `grep-sweep-regression.test.ts` 的既有臂红。

#### DependsOn
5

### Task 8: 枚举站点的扫尾与图源

#### Objective
按规格 D7 的枚举站点表与它的子集形态一次改完：命令集的枚举加入 `check`，六份技能的读命令括号同批加 `check`，计数措辞整句退场（不改成下一个数），两份图源同时改并跑 `pnpm run emit` 提交重渲染的 HTML。章程那一行不在本任务里（编排者 backfill）。

#### Files
- Modify: AGENTS.md
- Modify: README.md
- Modify: README.zh-CN.md
- Modify: packages/cdd-engine/README.md
- Modify: packages/cdd-engine/README.zh-CN.md
- Modify: packages/kairos/README.md
- Modify: packages/kairos/README.zh-CN.md
- Modify: docs/diagrams/src/architecture.en.json
- Modify: docs/diagrams/src/architecture.zh-CN.json
- Modify: docs/diagrams/architecture.en.html
- Modify: docs/diagrams/architecture.zh-CN.html
- Modify: packages/cdd-engine/src/surface/index.ts
- Modify: packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts
- Modify: packages/kairos/tests/presentation-surface.test.ts
- Modify: packages/kairos/skills/cdd-close/SKILL.md
- Modify: packages/kairos/skills/cdd-design/SKILL.md
- Modify: packages/kairos/skills/cdd-dev/SKILL.md
- Modify: packages/kairos/skills/cdd-docs-review/SKILL.md
- Modify: packages/kairos/skills/cdd-plan/SKILL.md
- Modify: packages/kairos/skills/cdd-spec-writer/SKILL.md

#### Consumes
- **规格锚**
  - D7 —— 枚举站点表（每条注明属哪一半）、竖写形态与子集形态、计数措辞整句退场、图源是 emit 的输入、章程那一行由编排者 backfill、发布级别
  - A7 —— 枚举站点臂、表格顺序臂、全集臂与 `emit:check`
- **树上符号**（只读）：`surface/commands/declare.ts#CLI_COMMANDS`（Task 3 后的顺序：`check` 在 `fix` 之后 `base` 之前）
- **前序交付**：`check` 行（Task 3）

#### Produces
prose 面各站点的枚举与措辞；两份图源的执行项与引擎节点 `tag`（去掉数字）；重渲染的两份 diagram HTML；`presentation-surface.test.ts` 里退场的计数断言

#### Steps
- 各 prose 面（`AGENTS.md` · 根 README 对 · 两个包的 README 对）的枚举加入新命令（按声明顺序），计数措辞整句删除；规格 D7 那条枚举命令的读数**排除章程那一行**（章程 Constraints 段那条手写括号枚举归编排者的单独 backfill，不在本任务的收口读数里；它换成指向 `CLI_COMMANDS` 的说法后不再是一个枚举站点） — checkable: 改后重跑规格 D7 那条枚举命令，其输出排除章程那一行后**为空**（旧形状整类退场：任一站点漏改 `check`，那一行就仍是命中）；且在后列站点清单上跑 `fix[^A-Za-z0-9_]{1,12}check` 的间距 grep，逐处命中 —— `AGENTS.md` · `README.md` · `README.zh-CN.md` · `packages/kairos/README.md` · `packages/kairos/README.zh-CN.md` · `docs/diagrams/src/architecture.en.json` · `docs/diagrams/src/architecture.zh-CN.json` · `packages/cdd-engine/src/surface/commands/declare.ts` · `packages/cdd-engine/src/surface/index.ts`（清单用显式路径给出：整树跑那条 grep 会被与命令集无关的句子命中，读数因此不靠文件集相同来判；后两处的 `check` 由 Task 3 落成员，本步只读它，本步自己改的是 prose 面与两份图源）；且 `! rg -q 'seven-command|seven commands|7 条命令|7 commands' AGENTS.md packages/kairos/README.md packages/kairos/README.zh-CN.md packages/cdd-engine/README.md packages/cdd-engine/README.zh-CN.md docs/diagrams/src` 退出 0
- `surface/index.ts` 的两处计数注释、`commands.test.ts` 的标题与头注释、以及 `surface/commands/declare.ts` 的两处计数注释（Task 3 已改写，本步只做零残留复读）跟改 — checkable: `! rg -q -i 'seven' packages/cdd-engine/src/surface/index.ts packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts packages/cdd-engine/src/surface/commands/declare.ts` 退出 0
- 两份图源改枚举与 `tag`：枚举格保留「无计数的谓语 + 一字 em dash + 按声明序的名单」这一形（` — ` 落在首个名之前），替换物是去计数的措辞、名序不动；`tag` 去掉数字；跑 `pnpm run emit` — checkable: `pnpm run emit:check` 退出 0，且 `pnpm exec vitest run scripts/__tests__/diagrams.test.ts` 退出 0（该既有臂按 ` · ` 槽位数定位枚举格、要求首个名之前有一字 em dash、并与 `CLI_COMMANDS` 同序比对 —— `emit:check` 对它无话）
- 六份技能的读命令括号同批加 `check`（规格 D7 的子集形态清单，随 kairos changeset） — checkable: `grep -rnF '(`board` · `base` · `schema`)' packages/kairos/skills` 零命中（旧形式退场），且 `grep -rnF '(`board` · `base` · `schema` · `check`)' packages/kairos/skills` 命中只在六份 SKILL.md 上
- `presentation-surface.test.ts` 的计数断言删除、集合断言保留 — checkable: `pnpm -C packages/kairos exec vitest run tests/presentation-surface.test.ts` 退出 0

#### Acceptance
- 收口读数收为本任务自己拥有的臂：`pnpm run emit:check` 退出 0 · `pnpm -C packages/kairos exec vitest run tests/presentation-surface.test.ts` 退出 0 · `pnpm exec vitest run scripts/__tests__/diagrams.test.ts` 退出 0 · 枚举命令与计数措辞的两条 `rg` 读数各取一次。**整树的 `pnpm run validate` 不归本任务**：它是收口清查的读数，由编排者在 dev 车道的分支终审之前跑一次；本任务因此不与 Task 6 同层，`DependsOn` 不动。
- 红臂：漏一个 README 站点 → `presentation-surface` 的对应臂红；改图源不跑 emit → `emit:check` 红；把枚举格的 em dash 连计数一起删掉 → `scripts/__tests__/diagrams.test.ts` 的既有臂红，而 `emit:check` 对它保持绿。

#### DependsOn
3

### Task 9: 发布声明

#### Objective
两条 changeset：`@oscaner-skills/cdd-engine` 与 `@oscaner-skills/kairos` 各判 `minor`，理由写进正文（新增一条读命令 · band 与技能文本的可见变更）。

#### Files
- Create: .changeset/doc-gate-check-engine.md
- Create: .changeset/doc-gate-check-kairos.md

#### Consumes
- **规格锚**
  - D7 —— 发布级别按 D74 判 `minor`（方法论契约不变，新增的是一条读命令）
  - 约束「发布」—— 两条 changeset，`emit` 本期有触发项
- **树上符号**（只读）：`.changeset/README.md`
- **前序交付**：none

#### Produces
两条 changeset 条目，`minor` 级别

#### Steps
- 写两条 changeset，正文说明新增的读命令与 band/技能文本的可见变更 — checkable: `pnpm exec vitest run scripts/__tests__/changeset-levels.test.ts` 退出 0
- 反向读数：把任一条改成 `major` → 该臂红

#### Acceptance
- 根套件退出 0（`pnpm exec vitest run` 覆盖 `scripts/**/__tests__/**`）。
- 一条读数：`.changeset/` 下新增两条，级别均为 `minor`。

#### DependsOn
8

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-10 | 初稿：九个任务的分解（声明类型收家 · 计划块提取收主人 · 命令面 · finding 行单一产生者 · band 与 clause · 等式臂 · 技能指针 · 枚举扫尾 · changeset）；依赖成链，每层的宽度都在 `wave-width-at-most-three` 之内 | [human] · Claude Opus 5 |
| v0.2 | 2026-12-10 | 按第五轮 spec 评审的三条裁定回填：判据输入的装配搬进文档切片住 `JudgeInput` 旁边（T3 · T6 单接线臂）；计划面加判图问题、行走 `#detailLine`、等式指涉面写明两行（T3 · T6 环状夹具）；六份技能的读命令括号入扫尾清单（T8） | [human] · Claude Opus 5 |
| v0.3 | 2026-12-10 | 首轮计划评审的十四条发现落地：T5 补齐 band 内容（每个承载 band 的后果句 · review 侧的严重度与 `lens`/节点句 · 计划面半句 · 旗标映射臂与调用形态臂）与三个退役串的同一条 grep（T5）；判点与 `board` 同批豁免身份门、入口住文档切片直拿 `documents`、`#wireActions` 与 `#dispatch` 各加一行（T3）；缺的路径补进属主任务的 Files、T7 的散文零残留臂整条删除（T4 · T3 · T8 · T7）；T4 先于 T3、依赖随之收窄、字节相等臂只在 T6；T3 的域内夹具与 A1–A3 的臂补全、计数措辞退场（T3 · T8）；`BAND_CONTRACT_SEALS` 重锚到 `render.test.ts`、`declaredTypeOf` 定为 arrow const 且三理由 · 门下成员检验补钉 · 调用点清单与允许清单进各任务 · 跑面补 `derived-version.test.ts`（T1 · T2 · T5）；Consumes 拆成规格锚 · 树上符号 · 前序交付三栏 | [human] · docs-fix 轮 1 |
| v0.4 | 2026-12-10 | 第二轮计划评审的六条发现逐条处置：T4 把 `#planLedger` 的 `details` 划在改面外、checkable 改为印出 1（2 之一）；T5 的退役串 grep 收窄到 `templates.ts`、clause 以既有 `- {{> cl:<key>}}` 形态声明一次并由五个承载 band 引用、跑面加 `src/run/dispatch`（2 之二 · 5）；T8 的枚举读数排除章程那一行、图源格子钉死「无计数谓语 + 一字 em dash + 声明序名单」并加 `diagrams.test.ts` 读数（2 之三 · 3）；T3 的退出 `2` 字节由命令自己的 outcome 给、`usage.ts` 不进 Files、`CliOutcome` 成员归 `declare.ts`（4）；T1 改写为 `#declaredTypeOf` 的唯一调用点 `#docOf`，跑面补 `frame.type` 兜底（6）。第 1 条（T4 的 `DependsOn` 改为 `1, 2`）属结构面，本轮不动它，交编排者按裁定回填 | [human] · docs-fix 轮 2 |
| v0.5 | 2026-12-10 | 结构面回填（编排者，fix 轮 capability 之外）：T4 的 `#### DependsOn` 收为 `1, 2` —— 第二轮评审的 blocker 裁定，消除 T2 与 T4 同层共写 `docs/index.ts` 的一波；层变为 {1,5} {2,7} {4} {3} {6,8} {9}，每层宽度仍在 `wave-width-at-most-three` 之内 | [human] · Claude Opus 5 |
| v0.6 | 2026-12-10 | 第三轮计划评审的八条发现逐条处置：T6 的坏块与环状两格按 spec 与树改向 —— 坏块两边都拒（拒它的是切片自己的 `doc-syntax` block 行）、环状同时带图问题行与层 yield 行、断言改读印刷字面（1）；豁免行与层 yield 行的判定抬进文档切片一个纯判定入口、`PreFlight` 与判点共读，T3 的步骤与 Produces 补上这两个读数（2）；`Documents` 上加一个「读目标 → 装配 → 判」的公开门、`CommandEntries` 不加第二个注入、`docs/` 的交接计数臂重读（3）；退出 `2` 的先例改成 `init` 臂、`schema get` 的 `missing-target` 不再引（它是 `USAGE_BYTES` 的一行）（4）；计划面半句只住 clause、T5 删去那个不存在的 docs-fix 计划面与对应红臂（5）；夹具构造器归 T3、字节相等臂落 `check.test.ts`、`gate.test.ts` 从 T4 与 T6 的 Files 退场（6）；T8 的 Acceptance 收窄到它自己拥有的臂、整树 `validate` 归收口清查、`DependsOn` 不动（7）；`AdvanceReads#blocksOf` 删除而不是投影、枚举读数加主人组（8）。第 7 条的结构面未动 | [human] · docs-fix 轮 3 |
| v0.7 | 2026-12-10 | 第四轮计划评审的三条发现逐条处置：A8 从不占锁的读数归 T3（脏树 + in-flight 持有 + refusal 记录 · 账本 · in-flight 记录的逐字节比成一个 Step，进 T3 的 Produces；T6 的 Consumes 删掉它）（1）；`Documents#judgeTarget` 的闭值补两格 —— 计划面的图问题行与「环上抑制部分层」的层可得性，判读门用 T2 的答 `null` 提取建图并验边、壳不读盘也不建图（2）；四条 checkable 改成能看见它所判改动的形状：T8 的枚举读数改钉改后形状（旧形状退空 + 章程行外为空 + 站点清单上的间距 grep）、T3 的判读读数按非注释行计、slug 缺席夹具的缝改 `Boot#main` 并断言站位词、T1 的单住处臂改扫切片外全部非测试 `.ts` 并带允许清单（3） | [human] · docs-fix 轮 4 |
