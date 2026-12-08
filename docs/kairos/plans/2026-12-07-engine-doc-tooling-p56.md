---
title: P56 overall → charter 改名 · 实现计划
doc-type: plan
date: 2026-12-08
slug: 2026-12-07-engine-doc-tooling-p56-design
base: develop
---

## Constraints

- **闭集只能一次改全** —— **这一相位之后**，`DOC_TYPE_VALUES` / `TARGET_TYPE_VALUES` 是字面 union 的唯一来源（`DocType = (typeof DOC_TYPE_VALUES)[number]`）；**本相位之前**的树相反 —— 两个 union 手写、两个元组只是 `satisfies` 它们 —— W1 已把形态翻过来（元组是源、union 是它的像）。这条约束描述的是**为什么它们必须一次改全**，不是今天的样子：改成含 `charter` 的那一分钟起，全部编译点、夹具字符串、分支文件名、图源与 `schema get` 调用必须同批在树上，否则任何一道门都红。这不是可以拆波的选择，是类型系统的约束。
- **提交边界是波次，不是包** —— 一次提交可以同时落 `packages/cdd-engine/**`、`packages/kairos/**` 与 `scripts/**`（波 1 必然如此）；发布是收口时一次。
- **线格式两端同批** —— `INPUT_OVERALL` → `INPUT_CHARTER` 的 producer（引擎侧的四处声明：`values.ts#PATH_CELLS` 的单元 · 同一个文件 composer 那一格的键名 · `templates.ts` 的三处 `cell(...)` · 五行行内提示字面）与 consumer（`scripts` 的两处 + 夹具 + 三份技能分支文件的副本）在同一个提交里；分期改的中间那一版，子代理会被指去读一个不存在的单元。规格 §2.4 的清单只有这两端 —— 任务 2 已冻结的块里有两处仍按旧措辞「三端同批」指向本条，读到即读本条。
- **消费者面 purity** —— `packages/kairos/skills/**` 是 instruction document：不写程序史、不写相位号、不引引擎内部名。技能说读者能观察到的性质。
- **历史只增不改** —— 两份 `CHANGELOG.md` 里的 `overall` 不动；`docs/kairos/records/p56.md` 的注册链接与 `## 起因` 表是历史陈述，同样不动；`.changeset/` 加新条目，不改旧发布记录。
- **记录不在任何任务的写面内** —— `docs/kairos/records/p56.md` 的实现轮写面不存在：实现轮的写权就是任务 `Files` 列出的路径。规格 v0.28 撤掉探针时，记录里那节逐句清单（`## 散文残余`）与 `## 裁定` 的 R14 随它一起退出 —— 它们以退役词为论述对象，属设计、不属历史；记录里 `## W2 的差异` 留的是波次差异，不是那句清单。散文面的判据住在规格 **§3**（替换测试，加一条按 token 枚举的可复算减法：`git grep -in overall b9d480e8` 的行集减本相位文档与生成物），§4 是波次表；清单若要重建，先给一个新的载体，别把它写回一份以退役词为论述对象的记录 —— 任务 2 的 `Produces` 与验收仍指向那一节，那是它的冻结块字节，差异落记录（见下一条的 ③）。
- **收口时编排者自落** —— 三项都不在任何任务的 `Files` 里，实现轮也不碰记录与 charter：① 规格 `IDENTITY_DOC_TYPES` 那一行留给编排者的 charter-only slug 臂（plan 的 `slug:` 与 charter 同名、索引干净时 `#planChain` 不产生 finding）—— 落点是记录新增的一节，不是计划的新任务，也不进本任务的 `Files`；② 规格 §2 点名的 charter 三行（`## Phase inventory` 的 P56 行范围句 · `## Issue inventory` 的 P56 行里 v6.1 那半句 · `### Cross-cutting` 的「语义契约」括注）随 charter 的下一次版本 bump 回填；③ 冻结块（任务 1 · 任务 2 · 任务 4 的 `Consumes`）里的 spec 锚在 v0.28–v0.30 的节号重排后失指 —— §1.4 · §1.5 · §3.1 · §3.2 不存在，§1.3 与 §4 被按别的内容命名（§1.3 是内部标识符的替换规则、§4 是波次表；成员集样本表在 §1.1、候选集定义在 §3）—— 冻结块不改，每个受影响的块在记录里各记一节差异（`delivered-as` / `planned` / `built`，与 `## W1 的差异` 到 `## W4 的差异` 同形），W2 那一节另记 `## 散文残余` 已随探针退出。
- **探针只有一个调用名** —— `pnpm run check:retired-words`（`package.json#scripts` 的条目）是唯一的调用名；实现体在 `scripts/lib/retired-words.ts`，`scripts/run.ts check-retired-words` 子命令只是它的薄入口。
- **级别 minor（D74）** —— 两个包各一条 changeset。

### Task 1: 类型词一次改全 —— 两个元组、全部编译点、名字面

#### Objective
把「文档类型词」的家收成一个：`DOC_TYPE_VALUES` 与 `TARGET_TYPE_VALUES` 是两个唯一手写的元组，`DocType` / `TargetType` 从它们派生（`(typeof …)[number]`），`DOC_TYPE_VALUES satisfies readonly TargetType[]` 判子集；`ReviewKind` 收成 `TargetType` 的折叠派生。同一次改动落全部编译点、代码 token 的**全部形态**（带前后缀的内部标识符，以及裸词的四类：比较操作数 · 成员名 · 字符串字面量 · 正则分支）、六份夹具字符串、分支文件名、图源与三处 `schema get overall` —— 闭集在类型系统里不可分，这一相位的第一波承担它。读数与复算命令见那份记录的 `## 量的读数`，本计划不重算。

#### Files
- Modify: `packages/cdd-engine/src/` —— 整棵子树：闭集改全时 `docs/` `run/` `surface/` `env/` 的生产文件与全部 `__tests__` 都在写面内；下面几行只是点名承载新臂与主要编译点的宿主，不是写面的边界
- Modify: `packages/cdd-engine/src/docs/identity/types.ts` · `packages/cdd-engine/src/docs/identity/registry.ts` · `packages/cdd-engine/src/docs/identity/doc-parse.ts`
- Modify: `packages/cdd-engine/src/docs/judging/criteria.ts` · `packages/cdd-engine/src/docs/judging/closure.ts` · `packages/cdd-engine/src/docs/judging/invariants.ts`
- Modify: `packages/cdd-engine/src/run/index.ts` · `packages/cdd-engine/src/run/dispatch/values.ts` · `packages/cdd-engine/src/run/advance/frame.ts` · `packages/cdd-engine/src/run/ledger/identity.ts` · `packages/cdd-engine/src/run/ledger/artifacts.ts`
- Modify: `packages/cdd-engine/src/surface/commands/declare.ts` · `packages/cdd-engine/src/surface/render/templates.ts`
- Modify: `packages/cdd-engine/src/env/process/host.ts` —— `SLOT_WORDS` 与它当键域的两张派发表
- Modify: `packages/cdd-engine/src/bin.ts` —— 三处裸词字面量
- Modify: `packages/cdd-engine/src/docs/identity/__tests__/identity.test.ts` · `packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts` · `packages/cdd-engine/src/run/advance/__tests__/advance.test.ts` —— `identity.test.ts` 与 `advance.test.ts` 各是一条新臂的宿主，`commands.test.ts` 是**四条 §2.1 臂与两条取值断言臂**的宿主
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts` · `packages/cdd-engine/src/docs/skeleton/__tests__/skeleton.test.ts` · `packages/cdd-engine/src/__tests__/phase-order.test.ts` · `packages/cdd-engine/src/__tests__/smoke.integration.test.ts` · `packages/cdd-engine/src/run/advance/__tests__/reads.test.ts` —— 另外五份夹具字符串
- Create: `packages/kairos/skills/cdd-docs-review/branches/charter.md`
- Delete: `packages/kairos/skills/cdd-docs-review/branches/overall.md`
- Modify: `docs/diagrams/src/`
- Modify: `package.json` —— `check:dist-smoke` 的两次 `schema get`
- Modify: `.github/workflows/release.yml` —— 发布前置门的第三次 `schema get`
- Modify: `docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md` —— 类型相关的活字节**按规格 §2.2 的表**逐行落地：表里 `## File paths` 那一行随目录移动归任务 3，其余每一行随本任务；`## Issue inventory` P56 行那个裸 `--type` 是保留的引用，不在任何一批里。那张表是唯一的成员清单 —— 本行不复述成员、也不数行数
- Modify: `scripts/__tests__/journey-twin.test.ts`

#### Consumes
- 规格 §1.3 的成员集样本表（哪一处是编译错误、哪一处是静默漂移）
- 规格 §1.4 的六→五折叠映射与 §1.1 的 `RENAMED_TYPES` 值域（`Readonly<Record<string, DocType>>`）
- 规格 §1.2 的五形态派生表与 §1.5 的名字面判据（先剥注释、再判代码 token；scope 是 `packages/cdd-engine/src` 与 `scripts` 两个 —— 与 §3.1 的 ⑥ 同句；本块在 `scripts` 的那一个片是 `scripts/__tests__/journey-twin.test.ts` 的 `TYPE_WORDS` 与反向注入夹具）
- 规格 §2.1 的三格拒绝面与 §2.2 的 `doc-type:` 集（doc world 的那一份与六份夹具）
- `packages/cdd-engine/src/docs/identity/types.ts#DOC_TYPE_VALUES` 与 `#TARGET_TYPE_VALUES` —— 改写的入口

#### Produces
- `types.ts#DocType` / `#TargetType` —— 从元组派生，各只有一条右式
- `types.ts#RENAMED_TYPES` —— 一行 `overall: "charter"`，退役词唯一的手写处
- `criteria.ts#ReviewKind` —— `Exclude<TargetType, "phase-spec" | "single-spec"> | "spec"`
- 四条新臂：`DeclaredRegistries` 的闭集外键 · `SCHEMA_PRIMARY_KEYS` 的取值 · `REQUIRED_GROUPS` 的双向取值 · board 的 charter 行取 program seat

#### Steps
- 交换两个元组的成员（`overall` → `charter`），把两个元组改成唯一手写源 —— `DocType` 与 `TargetType` 各改成 `(typeof DOC_TYPE_VALUES)[number]` / `(typeof TARGET_TYPE_VALUES)[number]`，各自只留一条赋值右式，并保留 `DOC_TYPE_VALUES satisfies readonly TargetType[]` 作为子集判据 — checkable: `pnpm exec tsc --noEmit -p packages/cdd-engine` 在补齐编译点后 exit 0，且 `types.ts` 里 `DocType` 只出现一条赋值右式
- `ReviewKind` 改折叠派生，`REVIEW_CODE_KINDS` / `CodeReviewKind` / `isCodeReviewKind` 零改动（它们只含 `wave` / `branch`） — checkable: `criteria.ts#ReviewKind` 是派生式，`REVIEW_CODE_KINDS` 的 diff 为空
- 逐处编译点改词：`types.ts#DeclaredRegistries` 改 `Readonly<Record<DocType, ElementRegistry>>`（键集从闭集派生、与 `DOC_FACES` 一样不可写）；`surface/commands/declare.ts#SCHEMA_TYPE_KEYS` 手改写 `charter`（保留 `phaseSpec` 别名）；同文件 `#REQUIRED_GROUPS` 内层键保持 `string` 只改词；`docs/judging/closure.ts#IDENTITY_DOC_TYPES` 改 `new Set(DOC_TYPE_VALUES.filter((type) => type !== "plan"))`；`env/process/host.ts#SLOT_WORDS` 改词 — checkable: `tsc` 对每一处都不再报错，且五处逐处写出守它的东西 —— `DeclaredRegistries` 由下一条新建的 `// @ts-expect-error` 臂守 · `SCHEMA_TYPE_KEYS` 由 `SCHEMA_PRIMARY_KEYS` 的取值断言守 · `REQUIRED_GROUPS` 由双向取值断言守 · `IDENTITY_DOC_TYPES` 由派生本身保证（取值与闭集同一表达式求出，没有第二条手写清单）· `SLOT_WORDS` 由两张派发表的行键与 `run/dispatch/frame-assembly.ts#REVIEW_SLOTS` / `#FIX_SLOTS` 的类型面赋值守
- 四条缺的臂各写一次，各自一条断言：`docs/identity/__tests__/identity.test.ts` 加一个闭集外没有的键的 `// @ts-expect-error` · `surface/commands/__tests__/commands.test.ts` 断言 `SCHEMA_PRIMARY_KEYS` 的成员等于 `DOC_TYPE_VALUES` · 同文件断言 `REQUIRED_GROUPS` 的内层键都在 `TARGET_TYPE_VALUES` 里且 `review` 与 `fix` 两行各覆盖全部目标类型 · `run/advance/__tests__/advance.test.ts` 把 `charterSeat` 夹具改成**非空** seat（有 rounds），再断言 board 的 charter 行取的就是 program seat — checkable: 四条臂在 `--type charter` 的改名态下红、改名后绿（`pnpm -C packages/cdd-engine exec vitest run src/docs/identity src/surface/commands src/run/advance` exit 0）
- `run/index.ts#Run#docLinesOf` 的 `word: "overall"` 与 `Run` 里 `line.word === "overall"` 两处活字面量改词 — checkable: `cdd board` 的 program 行仍取 program seat（不是节点台账）
- 删 `packages/cdd-engine/src/run/ledger/identity.ts#DOC_LINE_WORDS`（零读者） — checkable: `pnpm exec tsc --noEmit -p packages/cdd-engine` exit 0 —— 一个零读者的常量删掉之后没有第二条编译面依赖它（规格与本计划以这个标识符为论述对象，那是论述，不是读者）；「零命中」这类读数本身不做判据
- 代码 token 改词：带前后缀的内部标识符按**保持词位**的替换（`Overall` → `Charter` · `OVERALL` → `CHARTER` · `overall` → `charter`，不重命名、不重排），**加裸词四类** —— `run/dispatch/values.ts` 的 `identity.type === "overall"` 比较操作数 · `run/index.ts` 的 `scene.type !== "overall"` 比较与 `line: "overall"` 字面量 · `bin.ts` 的 `ledger.rounds("overall")` / `carrierPathOf("overall", …)` / `observedArtifacts(["overall"])` · `run/advance/frame.ts#FrameScene` 的 `overall` 成员名 · `run/ledger/artifacts.ts#LINE_WORDS` 正则里 `overall` 那一支 —— **除** `INPUT_OVERALL` 单元（属任务 4）与消息字面量（归任务 2 的 **b 件**，即那份枚举表 —— 不是归 `a` 件里按 §4 减法剩下的候选集）；**由闭集类型强制的行词表不在那个例外里** —— `surface/words/words.ts#BoardWords#lines` 的键与值归本波：它是手写字面量 union（键里除三种拼法外还有合并标签 `spec` 与节点词 `wave`），**不能**从 `DocType` 派生，强制它同批改的是三处读取点 —— `surface/render/board.ts#BoardView#labelOf` 的 `lines[kind]`（`kind` 由派生后的 `ReviewKind` 收窄）· 同一函数里的 `kind === "overall"` 比较（这两处都经 `kind` 收窄）· 同文件 `BoardView#programStuckOf` 里 `this.#words.boardWords().lines.overall` 的**直接键读**（不经 `kind`，键是字面量 union，一改名 `.overall` 就报错） —— 留到 W2 则本波的 `tsc` 红 — 这一波不判「某名字零命中」：`INPUT_OVERALL`、旧文档根与复数形在 W1 收口时仍在树上（它们分属任务 4 与任务 3），所以残余**按类列出、不写一个总数**，且读数**不分大小写** —— 三种拼法（`Overall` · `OVERALL` · `overall`）同属「代码 token 改词」那一条规则，残余按 ⑥ 的谓词（含大写形态）复算、不按裸词复算：编译器不是这次改名的唯一裁判 —— `OverallParsed` · `OverallParser` · `OVERALL_BODY` 这类标识符不会报编译错，但它们是同一个词的另一种拼法，而 ⑥ 会看见它们。一个 token 的归属由「它是不是这个词」决定，不由「会不会红」决定 —— `rg -in overall packages/cdd-engine/src`（子串，`-w` 看不见 `INPUT_OVERALL`，因为 `_` 是词字符）的每一行归入五类：`types.ts#RENAMED_TYPES` 的声明 · `INPUT_OVERALL` 单元（任务 4）· 渲染给消费者的消息字面量（任务 2）· 尚未逐句判过的注释（任务 2）· **根路径名（任务 3；`scripts/**` 的成员归任务 4 —— 夹具与脚本，不是引擎的根读取点；`packages/kairos/tests/**` 的成员归任务 2 —— 注释与退役技能名，属散文面）**——`DOC_ROOT_KEYS` / `DOC_ROOT_SEGMENTS` 的值、`DocRootPaths` 的属性、每一处 `roots.overalls` 读取点、夹具里的 `overalls:` 键与 `docs/kairos/overalls/…` 路径串；`scripts/**` 里的成员（夹具路径串与脚本）归任务 4，`packages/kairos/tests/**` 里的成员归任务 2；那个测试目录今天没有根路径名成员 —— 这一项写的是归属的完整，不是因为今天有成员 — checkable: `pnpm run validate` exit 0，与三条具名行为：`board --spec docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md` 的 doc 行词是 `charter` · `cdd review --type charter --dry-run`（无 `--spec`）印 `--spec required when --type charter` · `cdd board --detail overall` 仍印 `must be one of brief | standard | full`。零命中的唯一出口是本波之外的探针 `pnpm run check:retired-words`（任务 4），范围、排除与剥注释由它内部给出。同批还要读三类在场者：引擎内**全部** `__tests__` 随闭集改口，不只有本任务点名的宿主机（`surface/render/__tests__/render.test.ts` 的 `for (const type of […, "overall"] as const)` 与 `docRow("overall")` 一类字面量、`docs/judging/__tests__/criteria.test.ts` 的 `reviewKindOf("overall")` 是编译错误，不是断言红；同一文件里 `Object.keys(counts)` 对 `TARGET_TYPE_VALUES` 的键集断言随元组改口）；改名成员的调用点按符号逐处读 —— `docs/judging/rules.ts` 的 `docTypes` 单元 · `docs/skeleton/assembler.ts` 的 `case "overall"` · `docs/identity/project.ts` 的 `#registries` 成员 · `run/advance/reads.ts` 的 `overallLink` · `run/advance/target-faces.ts` 与 `run/gate/preflight.ts` 的 `TargetType` 键表 · `run/advance/next.ts` 的 `Exclude<PipelineKey, …>` · `surface/render/preview.ts` 与 `surface/render/board.ts` 的 kind 比较，以及 `board.ts#BoardView#programStuckOf` 对 `lines.overall` 的直接键读 · `surface/words/words.ts#BoardWords#lines` 的键与值；根路径名 `roots.overalls` / `DocRootPaths` 不属本波，归任务 3
- `--type` 通道拒绝退役词并**命名新词**，取值从 `RENAMED_TYPES` 读出；hook 落在 `declare.ts#ARGV_CHANNEL.type` 那一行，不是共享的 `VALUE_SHAPES.enum` 形状 — checkable: `cdd review --type overall --dry-run` 印 `did you mean "charter"`；`cdd board --detail overall` 仍印 `must be one of brief | standard | full`
- 在 `surface/commands/__tests__/commands.test.ts` 写四个 `it`，把 §2.1 的三格与 `--type` 的乱词格钉成回归臂：`--type` 帮助行渲染出的取值列表含 `charter` 且不含退役词（取值由 `declare.ts#TYPE_VALUES` 渲染，不是一张手写清单）· 退役词的拒绝文本印 `did you mean "charter"`，且提示的取值从 `RENAMED_TYPES` 读出而不是一个字面串 · 非 `--type` 通道不变 —— `cdd board --detail overall` 仍印 `must be one of brief | standard | full` · `cdd review --type nope --dry-run`（在册之外的乱词，与 `--type overalls` 的复数笔误同一格）仍印 `must be one of …` 且**不印** did-you-mean —— 提示只挂在「取值是记录里的退役词」上，不挂在「取值不在 `row.values` 里」上 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/surface/commands` exit 0，且四条各钉在自己的字节上 —— 三格钉渲染文本（帮助行的列表与拒绝文本同由闭集或记录渲染，闭集一改两者同时跟随，所以下一条改名或 `VALUE_SHAPES` 的一次重构不会静默地把提示丢掉），乱词那一格钉**拒绝消息的形状**（`must be one of …` 出现、did-you-mean 缺席）。那一格为什么必须自有一条：`commands.test.ts` 今天零命中 `must be one of`，而一个把提示挂在「取值不在 `row.values` 里」上的实现会同时通过另三格 —— 规格 §2.1 的 pin 因此是四个
- 四张布局表（`env/process/host.ts#DISPATCH.review` · `#DISPATCH.fix` · `surface/render/templates.ts#REVIEW_VARIANTS` · `#REVIEW_SHELLS`）的行键随闭集改 — checkable: 四处对象字面量的键集与 `TARGET_TYPE_VALUES` 相同，`tsc` exit 0
- 六份夹具字符串与 charter 的 `doc-type: overall` → `charter` — checkable: `pnpm -C packages/cdd-engine exec vitest run` exit 0（六份夹具的 `doc-type:` 由 `docs/world.ts#scan` 按 `DOC_TYPE_VALUES` 判，旧词被计入 discarded 而不是报错，所以判据是套件、不是一次 `git grep`），且 `board --spec docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md` 的 doc 行词是 `charter`
- charter 的活字节**按类枚举改口，不数总数** —— **类型相关者随 W1**：front-matter 的 `doc-type: overall` · 标题的 `— Overall Spec` · `## Document scope` 的 `cdd review/fix --type overall` 用法 · 同一行里的 `*-overall.md → overall` 后缀映射与 `kairos 的 overall 变体` · Goal ② 的 `schema get <phase-spec|overall|plan>` 取值举例 · Non-goals 的 `DOC_TYPE_VALUES（overall · plan · phase-spec · single-spec）` 成员列表 · `Overall approval is not equivalent to any phase started` 的 GATE 行 · Maintenance 的 `回填本 overall` 一句；**自身的路径随 W3**（`## File paths` 的 `Overall` 行，归任务 3）；**历史引用明确留下、逐字不动 —— 单位是引用句，不是行** —— `## Constraints` 的 `P4（review-face overall 键）` · `## Issue inventory` 与 `## Phase inventory` 的 P56 两行 · `## Change history` 的 v6.1 行；**同一行上的活陈述随 W1** —— `## Constraints` 那一行的「引擎判不了 overall」是产品名，随替换测试改成 `charter`（同一行按句分属两波：引用句留、活句改） — checkable: `pnpm run validate` exit 0，且类型相关的每一行读作 `charter` / `--type charter` / 含 `charter` 的成员列表，四条引用句逐字未动、而 `## Constraints` 那一行的活句已读作 `charter` —— 判据是替换测试：产品名换成 `charter` 仍指同一件东西就改，过去相位的编号引用与已闭合的历史陈述就留。本清单按规格 §2.2 的表逐行对应（表里 `## File paths` 那一行随 W3、其余随 W1 —— 表是唯一的成员清单，行数只在表上数一次），引用单位是**引用句**：类型相关的活字与 `## Constraints` 那一条的活句随 W1、`## File paths` 那一行随 W3。理由：一份文档在教消费者一个升级后的 CLI 会拒绝的值，比代码里的同一个词更硬 —— 而 `docs/kairos/**` 不在任何探针的 scope 里，没有任务认领它就会连同全部绿灯一起留下
- `branches/overall.md` 改名成 `branches/charter.md`，**并同批改正文两处**：首行的 `# overall branch` 标题 · `serves the target type` 那句里的自述词（`overall` → `charter`）；同批读一遍校准指针那一句，确认它不含类型词、无需改动。理由：那两处编辑不是可选的 —— 首行与 `serves the target type` 那句**正是派生测试断的字节**：`packages/kairos/tests/self-review-obligations.test.ts` 迭代 `DOC_TYPE_VALUES`，逐份分支文件断言首行等于 `# <type> branch`、开头含 `serves the target type` 那一句，不改则 `pnpm -C packages/kairos test` 红，而 `pnpm run validate` 跑它；校准指针那一句不含类型词，不改。`packages/kairos/tests/self-review-obligations.test.ts` 不在本任务的 `Files` 里，因为它从 `DOC_TYPE_VALUES` 派生分支清单（`packages/kairos/tests/self-review-obligations.test.ts` 用 `DOC_TYPE_VALUES.map` 对上分支目录的 `<type>.md`）：分支文件随类型词改名之后，它自己无需改动 — checkable: `cdd-docs-review` 的分支文件集与 `DOC_TYPE_VALUES` 一一对应，`pnpm -C packages/kairos test` exit 0
- 图源的 `--type` 词表与流水线交接词改词，然后 `pnpm run emit` — checkable: `pnpm run emit:check` 报 fresh
- `journey-twin.test.ts` 的 `TYPE_WORDS` 改读引擎的 `TARGET_TYPE_VALUES`、删掉 `targetUnion()` 的正则腿、三处反向注入夹具改词 — checkable: `pnpm exec vitest run scripts/__tests__/journey-twin.test.ts` exit 0
- `check:dist-smoke` 的两次 `schema get overall` 与 `.github/workflows/release.yml` 的第三次改成 `charter` — checkable: `pnpm run check:dist-smoke` exit 0

#### Acceptance
- `pnpm run validate` exit 0（root · kairos · engine · tsc ×3 · dist-smoke · version-sync · no-bare-functions）
- `pnpm run emit:check` 报 fresh
- `node packages/cdd-engine/src/bin.ts board --spec docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md` 的 doc 行词是 `charter`
- `node packages/cdd-engine/src/bin.ts review --type charter --dry-run` 退出非零并印 `--spec required when --type charter`（无 `--spec` 时条件必填组未静默失效）
- `node packages/cdd-engine/src/bin.ts board --detail overall` 仍印 `must be one of brief | standard | full`（提示没有渗到别的 enum 通道）
- `surface/commands/__tests__/commands.test.ts` 的四个 `it` 钉住 §2.1 的三格与 `--type` 的乱词格（帮助行的取值列表 · 拒绝文本与它的取值来源 · `--type nope` 与 `--type overalls` 仍印 `must be one of …` 且不印 did-you-mean · 非 `--type` 通道不变）：`pnpm -C packages/cdd-engine exec vitest run src/surface/commands` exit 0
- `git diff --stat` 显示 `packages/cdd-engine/CHANGELOG.md` 与 `packages/kairos/CHANGELOG.md` 为空

#### DependsOn
none

### Task 2: 散文本面 —— 注释与消息字面量逐句判

#### Objective
把机械面之外的 `overall` 逐句判完：判据是替换测试（换成 `charter` 是否仍指同一件东西），候选集是 `git grep -in overall b9d480e8 -- <scope>` 的行集减规格 §4 的五类，成员固定在分叉点 `b9d480e8`（本分支与 `develop` 的合并基），不随工作树变化 —— 本波每改一句，那一行就不再命中，所以按今天的工作树复算只剩被留下的行；本块分两件，各带自己的判据：**a 件 · 注释** —— 写面是 §4 减法剩下的注释行（剥注释即散文），逐行判、清单落记录；**b 件 · 消息与帮助字面量** —— 写面是一份枚举表（`invariants.ts` 的四个消息家 · `declare.ts` · `surface/words/words.ts#route.docType` · `docs/skeleton/assembler.ts` 的 `program: "<overall-slug>"` 占位串），四处家，b 件另有 `packages/cdd-engine/src/surface/render/templates.ts` 的两条短语 —— 五行行内提示里嵌着 `the overall line`（docs-fix 那一行）与 `the overall review`（`CODE_CRITERIA`），两处都把 `overall` 当文档类型词渲染给消费者，所以它们属 b 件；同一行里的 `INPUT_OVERALL` token 随 W4，行键与类型字面量随 W1。**同一行可以按字节范围分属两波** —— 两波改的是同一行里**不同的字节**（W2 改短语、W4 改 token），先后有序（W2 在前、W4 在后），各自一个提交；这与「一个 token 只能一主」不冲突：那条管的是**同一个字节**。**这条通则判的是字节，不是文件** —— 它不止于 `templates.ts` 的两条短语：`packages/kairos/skills/cdd-docs-review/branches/` 的三份分支文件里，落在候选集里的四处带 `INPUT_OVERALL` 的行（`phase-spec.md` 的「Judge it against its parent charter at `INPUT_OVERALL` — the overall its `program:` names」 · `plan.md` 的「hands that charter in at `INPUT_OVERALL`」与同句末尾的第二个 `INPUT_OVERALL` · `single-spec.md` 的「carries no `program:` front-matter and no `INPUT_OVERALL`」以及它 Program-conformance 一条里的同一个否定陈述）处置在**「token」那一类：归 W4**（这一处是 token，不是散文）—— 替换测试对 token 也答「改」，那个答案**不构成**「本波改它」的理由：token 的归属由 producer 的单元表定，不由这一行的语义定。`phase-spec.md` 那一行里另有一个散文产品名 `the overall`，那一个字节归本波（改成 `the charter`）；`plan.md` 与 `single-spec.md` 的那三处只有 token，本波在它们上面不落任何字节。这一格不能自己改的理由就写在 `## Constraints` 的「线格式三端同批」：本波若把消费者端的 token 单独落一版，技能说 `INPUT_CHARTER`、帧里仍发 `INPUT_OVERALL`，任何落在 W3 或 W4 内的派发都会把子代理指去一个不存在的单元 —— 正是那一行点名的静默失败中间态。改完由 ⑥ 在 W4 判，本波不声称零命中。两件的判据不同：a 件按锚定候选集逐行读（没有机械谓词的句子只能逐句判），b 件按枚举表逐处改（消息字面量没有「无主」的余地 —— 枚举表就是它的归属）。清单落那份记录的 `## 散文残余`（那一节覆盖**注释** · 技能散文与**退役身份字面量**三类 —— 消息字面量的判据是 ⑥ 的代码 token 层，不进清单），写者是编排者在 W2 收口时；本波产出的是**判断**，不是那个文件 —— 记录不在任何任务的写面内。

候选集里**不属于本块的成员按类点名，逐类指归属**，剩下的才是本块的写面：README 家族六份与 `AGENTS.md`（任务 4 的字节）· 图源 `docs/diagrams/src/**`（`architecture.*.json` 的根表随任务 3，`journey.*.json` 与 `next-loop.*.json` 的 `--type` 词表与交接词随任务 1）· 本程序的 charter 文档 `docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md`（类型相关的活字随任务 1，`## File paths` 行随任务 3，逐行归属即规格 §2.2 的那张表）· `package.json` 与 `.github/workflows/release.yml` 的 `schema get overall` 调用（随任务 1）· `packages/kairos/skills/cdd-docs-review/branches/` 三份分支文件里的 `INPUT_OVERALL` 副本（那一层字节 → 任务 4；同一行里的散文仍归本块，按 Objective 的通则分字节）· `packages/cdd-engine/vitest.config.ts` 的注释行 —— **属本块自己**，它是同一类散文句子，只是不住在 `src` 下，所以进本块的 `Files`。加上本块承接的候选行，这几类就是锚定集合落在 `src`、`packages/kairos/**`、`scripts/**` 之外的全部成员：没有一行既不进本块的写面、又不进上述某一类的归属，所以没有一行被留在无主处。本块的每一行按字节类处置，第 3 步那张**字节类表**是唯一的处置表（表是穷的，不按轮次补格）；其中 `packages/kairos/skills/cdd-design/SKILL.md` 的 `Read` 一条与 `packages/kairos/skills/cdd-spec-writer/SKILL.md` 的 `Do` 一条各带一个产品名字节与一个旧路径字节，是本波与任务 3 之间**唯一要拆开的两行**。

#### Files
- Other: `packages/cdd-engine/src/` —— 只改注释与消息字面量，代码 token 由任务 1 改
- Modify: `packages/cdd-engine/vitest.config.ts` —— 包根的一条注释（与 `src` 的注释同一类句子，只是不在 `src` 下；块外无主，所以由本块承接）
- Modify: `packages/kairos/skills/` —— 技能散文逐句判
- Modify: `packages/kairos/tests/` —— 测试文件的注释与退役身份字面量：`packages/kairos/tests/presentation-surface.test.ts#OLD_KAIROS_SKILL_NAMES` 的 `writing-overall-spec` 是那张退役身份禁令表的成员，按第 3 步的第三类判「留」（不改名，理由见那一类）；这个 scope 不在任务 1 的名字面里
- Modify: `scripts/` —— 注释行

#### Consumes
- 规格 §4 的候选集定义与替换测试判据
- 候选集锚点 `b9d480e8` —— 规格 §4 的减法读的那个提交，本块每一行都按它上面的行算，不按收口那天的工作树
- `docs/kairos/records/p56.md#量的读数` 的口径（读数不在此重算；那份记录是读取面，不是写面）

#### Produces
- **a 件** 散文候选集的逐行判定：每一行一句理由（改 / 留），交编排者回填那份记录的 `## 散文残余`（那一节覆盖**注释** · 技能散文 · 退役身份字面量三类；消息字面量的判据是 ⑥，不进清单）；候选集里不属于本块的每一类各有一次归属陈说（README 家族与 `AGENTS.md` · 图源 · 本程序的 charter 文档 · `package.json` 与 `.github/workflows/release.yml` 的 `schema get overall` · `branches/` 的 `INPUT_OVERALL` 副本），`packages/cdd-engine/vitest.config.ts` 的注释行归本块
- **b 件** 引擎消息与帮助字面量改口后的字节，外加技能散文改口后的字节
- 记录的一次删除指令：编排者在 W2 收口时写满清单，**并整段删掉该节自带的候选集推导**（那一节的推导与 §4 有四处不同：① 它的减数写成「`docs/kairos/**` 整类」，而 §4 只排 `docs/kairos/{specs,plans,records}/**` · ③ 它多一句「消息字面量不在此列 —— 渲染给消费者的消息归散文面」，与 §1.5 相反 · ⑤ 它多一类「已由 W1 改口的夹具字面量」，§4 不承载 · 另有一处不在它的编号里：它没有版本锚，扫的是当天的工作树，而 §4 把成员固定在 `b9d480e8`；这正是规格点名的第二定义）；本块交出的是判断与那句删除指令，不是记录本身

#### Steps
- **a 件 · 注释** —— 按锚点（`b9d480e8`）复算候选集 —— 读的是那个提交上的行，不是今天的工作树 —— 再按 §4 的五步减法逐行判，按第 3 步的字节类表逐条给处置（改产品名、留英文形容词，退役身份字面量照样同表判、同进记录 —— `packages/kairos/tests/presentation-surface.test.ts#OLD_KAIROS_SKILL_NAMES` 的 `writing-overall-spec` 就属这一类，结论「留」） — checkable: 候选集的每一行都有一句理由（改 / 留），或一条归属（README 家族与 `AGENTS.md` → 任务 4 · 图源 → 任务 1 与任务 3 · 本程序的 charter 文档 → 任务 1 与任务 3 · `package.json` 与 `.github/workflows/release.yml` 的 `schema get overall` → 任务 1 · `branches/` 的 `INPUT_OVERALL` 副本 → 任务 4 · `vitest.config.ts` → 本块）；没有一行既不进候选集也不进某一类减数，也没有一行落在候选集里而既无理由又无归属
- **b 件 · 消息与帮助字面量** —— 枚举表（本件不声称零命中，由 ⑥ 在 W4 判）：`packages/cdd-engine/src/docs/judging/invariants.ts`（四个消息家 —— `LinkTargetShape` 那条 bare-relative-path 拒绝消息 · `SlugRefInvariant` 的两条 slug-ref 消息（一条说引用指不到 on-disk 的文档、一条给出 `slug:` 的写法）· `CrossDocChainInvariant#overallChain` 的 Phase-inventory 消息 · 同一类的 `#planChain` identity 消息（它枚举 `overall` / phase-spec / single-spec 三种 doc-type）；`#overallCrosslinks` 在这一面没有消息字面量 —— 它的四处里**三处是代码 token**（比较 · 方法名 · `record(ctx, "overall")`）归 W1，**一处是注释**（`/** The overall's in-doc reference surfaces… */` 那一行）归 a 件的候选集；**一行里可以同时有 token 与注释** —— 分属两波的是字节，不是行）· `packages/cdd-engine/src/surface/commands/declare.ts`（`--spec` 帮助与三条命令描述，由 `--help` 渲染）· `packages/cdd-engine/src/surface/words/words.ts#route.docType`（`doc-type: <overall|phase-spec|single-spec|plan>` 的拒绝消息，正文枚举合法值 —— 这一类里只按枚举表才命中的一处家，它不在任何「三份文件」的表里）· `packages/cdd-engine/src/surface/render/templates.ts`（**两条短语** —— 五行行内提示里嵌着 `the overall line`（docs-fix 那一行）与 `the overall review`（`CODE_CRITERIA`），两处都把 `overall` 当文档类型词渲染给消费者；同文件其余字节各有主人：`cell(...)` 与那五行提示里的 `INPUT_OVERALL` token 随 W4 · `reviewShell("overall")` · `row("overall", …)` · `types: ["overall"]` 随 W1）· `packages/cdd-engine/src/docs/skeleton/assembler.ts` 的 `program: "<overall-slug>"`（`FRONT_MATTER_LINKS` 的占位串 —— 归本件，不归任务 1；任务 1 只收同文件的 `case "overall"` 代码 token） — checkable: `pnpm run validate` exit 0，且这些文件的 diff 只含注释、消息字面量与那两条短语（代码 token 那一层归任务 1）；`templates.ts` 的 diff 只有那两条短语 —— 同一条提示行里 W2 改短语、W4 改 token，所以本步它既不能是空 diff（短语要改），也不能出现 `INPUT_OVERALL` 那一格的键改动，而一条在零改动上照样判绿的 checkable 是假绿。`packages/cdd-engine/src/surface/words/words.ts#BoardWords#lines` 的键与值不在这份表里：它是手写字面量 union、**不能**从 `DocType` 派生（键里还有合并标签 `spec` 与节点词 `wave`），强制它同批改的是 `surface/render/board.ts#BoardView#labelOf` 的 `lines[kind]` 与同一函数里的 `kind === "overall"` 比较 —— 所以那一行归任务 1、不在本块的写面内，一个代码 token 只有一主。**这一类的判据是 ⑥**（`pnpm run check:retired-words` 的名字面），而探针到 W4 才落地 —— 所以本步只说「枚举表里的消息字面量已改」，不说「零命中」
- 技能散文与退役身份字面量逐句判 —— 处置按**字节类**一次列尽，一格一类，不按轮次补格：**产品名**（改，本波；判据：替换测试，换成 `charter` 仍指同一件东西）· **英文形容词**（留；判据：替换测试，换成 `charter` 就不指同一件东西）· **历史陈述与退役身份**（留；判据：它指的是**过去** —— 已闭合的相位编号 · 已退役的名字，改名会让它指一个从未存在过的东西；本类点名 `packages/kairos/tests/presentation-surface.test.ts#OLD_KAIROS_SKILL_NAMES` 的 `writing-overall-spec` —— 同文件的注释自述 retired kairos skill identities，pin 要求 claim 面只引现行的 `cdd-*` 名，而改成 `writing-charter-spec` 会让那张禁令表去禁一个从未存在过的名字、真正的历史身份不再被禁，结论「留」）· **token**（归 W4；判据：线格式的两端同批、一个提交 —— `packages/kairos/skills/cdd-docs-review/branches/` 那四处 `INPUT_OVERALL` 落这一类，本波在它们上面不落字节，理由见 `## Constraints` 的「线格式三端同批」）· **路径**（归 W3；判据：目录由任务 3 的 `git mv` 移动，路径字节随移动同批 —— 本波改它会把技能指令指向一个尚未存在的目录）。这张表是**穷的**：遇到放不进其中一类的字节，是分类错了，不是表缺一格 —— 下一轮若还想加第六格，先回来改这张表，不在任务里补一格。**拆行**：`packages/kairos/skills/cdd-design/SKILL.md` 的 `Read` 一条（「parent overall（`docs/kairos/overalls/*-overall.md`）」）与 `packages/kairos/skills/cdd-spec-writer/SKILL.md` 的 `Do` 一条（「`overall` lands in `docs/kairos/overalls/`」）各带**两个字节** —— 产品名那半随本波（本波在这两行上只改那半），路径那半归 W3；这两行是本波与任务 3 之间**唯一要拆开的行**，任务 3 的 `Files` 与第 5 步把路径那半归给自己。`phase-spec.md` 那一行是本波与任务 4 之间的拆行：`the overall` 随本波改成 `the charter`，token 不动；`plan.md` 与 `single-spec.md` 的那三处只有 token，本波在它们上面不落任何字节 — checkable: `pnpm -C packages/kairos test` exit 0（含 skill-anatomy 的 heading 注册表）；`packages/kairos/skills/cdd-docs-review/branches/` 的 diff 里没有 `INPUT_OVERALL` 那几处的字节改动；两处技能行本波只改产品名那半 —— 判据是 `rg 'docs/kairos/overalls' packages/kairos/skills` 在本波之后**仍有输出**（路径那半归 W3，它转空是任务 3 第 5 步的读数）

#### Acceptance
- 散文候选集按锚点 `b9d480e8` 上的行逐行判定完毕：本块的每一行一句理由（改 / 留），不属于本块的成员逐类点名并指归属（README 家族与 `AGENTS.md` → 任务 4 · 图源 → 任务 1 与任务 3 · 本程序的 charter 文档 → 任务 1 与任务 3 · `package.json` 与 `.github/workflows/release.yml` 的 `schema get overall` → 任务 1 · `branches/` 的 `INPUT_OVERALL` 副本 → 任务 4；`vitest.config.ts` 的注释那一类归本块）；**W2 收口时**，编排者按**锚点候选集**（`git grep -in overall b9d480e8 -- <scope>` **减 §4 的五类**）写满 `docs/kairos/records/p56.md` 的 `## 散文残余`，首行写 `candidate-anchor: b9d480e8`，其后逐条按锚点上的行给结论；那一节覆盖**注释 · 技能散文 · 退役身份字面量**三类（退役身份这一类点名 `packages/kairos/tests/presentation-surface.test.ts#OLD_KAIROS_SKILL_NAMES` 的 `writing-overall-spec`，结论「留」），**不含** token（token 归 W4，见本任务 Objective 的通则）—— 本相位只有两个集合：**锚点行集**（`git grep` 未减的那个）与**锚点候选集**（减 §4 的五类），这条验收判的是后者（记录不在任何任务的 `Files` 里，写者是编排者）。探针转绿是 W4 的事、不是本波的验收条件 —— 消息字面量的红绿也由 ⑥ 在 W4 一并判
- **b 件**：枚举表里的消息与帮助字面量（`invariants.ts` 的四个消息家 · `declare.ts` · `surface/words/words.ts#route.docType` · `docs/skeleton/assembler.ts` 的 `program: "<overall-slug>"` · `templates.ts` 的 `the overall line` 与 `the overall review` 两条短语）已改口，且这些文件的 diff 只含注释、消息字面量与那两条短语；`templates.ts` 的 diff 只有这两条短语 —— 同一行里的 `INPUT_OVERALL` token 由 W4 改，两波改的是不同的字节
- **W2 收口时**，编排者同批**整段删掉** `## 散文残余` 自带的候选集推导，只留清单与首行 `candidate-anchor: b9d480e8`（那一节的推导与 §4 有四处不同：① 它的减数写成「`docs/kairos/**` 整类」，而 §4 只排 `docs/kairos/{specs,plans,records}/**` · ③ 它多一句「消息字面量不在此列 —— 渲染给消费者的消息归散文面」，与 §1.5 相反 · ⑤ 它多一类「已由 W1 改口的夹具字面量」 · 另有一处不在它的编号里：它没有版本锚，扫的是当天的工作树，而 §4 把成员固定在 `b9d480e8`）；删掉而不是逐处改正，因为一份文档不能有两个候选集定义
- `pnpm run validate` exit 0
- `pnpm run emit:check` 报 fresh
- 两份 `CHANGELOG.md` 的 diff 为空

#### DependsOn
1

### Task 3: 路径根 —— 目录改成 charters，文件名后缀随批

#### Objective
把路径面改成 `charters`：`DOC_ROOT_KEYS` 的成员 `overalls` → `charters`、`DOC_ROOT_SEGMENTS` 的值 → `docs/kairos/charters`、`roots.overalls` 的属性名与全部读取点同批改口；目录用 `git mv` 移动，文件名后缀 `-overall.md` → `-charter.md`。后缀是可选项（身份住 `slug:`），改的理由是面的一致。

#### Files
- Modify: `packages/cdd-engine/src/env/paths/doc-roots.ts`
- Modify: `packages/cdd-engine/src/docs/world.ts` · `packages/cdd-engine/src/docs/index.ts` · `packages/cdd-engine/src/docs/judging/closure.ts` · `packages/cdd-engine/src/docs/judging/invariants.ts` · `packages/cdd-engine/src/bin.ts` —— `roots.overalls` 的读取点，**并同批改这两份文件里命名旧目录名或旧文件名后缀的注释字节**：`closure.ts#docRootNamesOf` 注释里的 `overalls/specs/plans`，与 `invariants.ts#LinkTargetShape` 形状注释里的 `docs/kairos/overalls/…-overall.md` —— `git mv` 之后不改，它们就在教一条已不存在的路径；`closure.ts` 同时是 `DocRootPaths` 三键 interface 的家，那个属性名随根表同批
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts` · `packages/cdd-engine/src/docs/skeleton/__tests__/skeleton.test.ts` · `packages/cdd-engine/src/docs/identity/__tests__/identity.test.ts` · `packages/cdd-engine/src/run/advance/__tests__/advance.test.ts` · `packages/cdd-engine/src/run/advance/__tests__/reads.test.ts` · `packages/cdd-engine/src/run/dispatch/__tests__/dispatch.test.ts` —— `DocRootPaths` 的构造点与旧路径值的夹具：W1 时根键仍要求 `overalls`，改键即编译错误，所以只能由本波同批
- Modify: `packages/cdd-engine/src/docs/judging/shape-rules.ts` —— `PathShape#isPattern` 与 `PathShape#pathOf` 的路径文法注释：它们把 `*-overall.md` · `-overall.md` · `docs/kairos/specs/<slug>-overall.md` 举成路径的例子，而树上一个这样的后缀都不再存在；这三处（连同上面 `closure.ts` / `invariants.ts` 的两处注释）就是那份记录 `## 散文残余` 标 `归属` 的路径字节行
- Modify: `docs/diagrams/src/` —— 图源的根表
- Create: `docs/kairos/charters/2026-10-10-engine-doc-tooling-charter.md` —— `git mv` 的落点，同批改它 `## File paths` 行（路径与 Artifact 标签）
- Delete: `docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md`
- Modify: `packages/kairos/skills/` —— 指向旧路径的活面指令

#### Consumes
- 规格 §2.3 的目录根与后缀改名
- `packages/cdd-engine/src/env/paths/doc-roots.ts#DOC_ROOT_KEYS` 与 `#DOC_ROOT_SEGMENTS`
- `packages/cdd-engine/src/docs/world.ts#DocWorld` 的三个根扫描

#### Produces
- `doc-roots.ts#DOC_ROOT_KEYS` 的成员 `charters` 与对应的段值
- `docs/kairos/charters/` 目录与 `*-charter.md` 后缀

#### Steps
- 改 `DOC_ROOT_KEYS` / `DOC_ROOT_SEGMENTS` 与 `roots` 的属性名，全部读取点同批（`world.ts` · `closure.ts` 的 `DocRootPaths` 属性 · `invariants.ts` · `docs/index.ts` · `bin.ts`），并同批改六个夹具里的**三种形状**：`overalls:` 键（`judging.test.ts` · `skeleton.test.ts` · `identity.test.ts`）· 旧路径值（另在 `advance.test.ts` · `reads.test.ts` · `dispatch.test.ts`）· `["overalls", "specs", "plans"]` 这条根名数组（`advance.test.ts` 的临时仓库夹具建的正是文档根目录；前两条读数都看不见它，而改名后夹具的树里没有 `docs/kairos/charters/`） — checkable: `pnpm run validate` exit 0 —— `roots.overalls` 是 `DocRootPaths` 的属性，漏改的读取点是编译错误；那条无类型的根名数组由引擎套件判（改名后夹具的树缺 `docs/kairos/charters/`，`pnpm -C packages/cdd-engine exec vitest run` 红）。零命中的读数不在这里做判据：旧词在 W3 收口时仍出现在本计划、规格与那份记录里，那是论述
- `git mv docs/kairos/overalls docs/kairos/charters`，文件改名为 `…-charter.md` — checkable: `git ls-files '*-overall.md'` 为空（exit 0 且无输出）
- charter 的 `## File paths` 行随目录移动改口：路径改成 `charters/2026-10-10-engine-doc-tooling-charter.md`，同一行的 Artifact 标签 `Overall` 改成 `Charter` — checkable: `board --spec docs/kairos/charters/2026-10-10-engine-doc-tooling-charter.md` 找到 charter 并打印它 `## Change history` **最后一行**的版本号（读到什么就是什么，不写死一个数 —— charter 没有独立的 `version:` 字段，版本由变更历史的最后一行给出；一个由别处推出的值不在判据里写死它，写死了，别处一追加就让这条判据不可能成立），且该路径在 `git ls-files` 里。理由：一份文档指向一条已被删除的路径，比代码里的同一个词更硬 —— `docs/kairos/**` 不在任何探针的 scope 里，没有任务认领就会连同全部绿灯一起留下
- 图源的根表（`docs/kairos/{overalls,specs,plans}`）改词，然后 `pnpm run emit` — checkable: 两条并写 —— ① `pnpm run emit:check` 报 fresh；② 渲染后的 HTML 里出现 **`docs/kairos/{charters,specs,plans}`**，花括号形态，与手写源同形（`docs/diagrams/architecture.{en,zh-CN}.html` 各只承载一处 `docs/kairos/`，就是这张根表；渲染逐字复现源的那一格）。**不要找 `docs/kairos/charters`** —— 换词之后那一串被花括号隔开，在树上的任何形态里都不存在，照它去找只会把一次正确的改动判成红
- 技能散文与技能分支文件里指向旧路径的引用改口（活面指令，读者据此找文件） — checkable: 两条读数并写、都要无输出（exit 1）：`rg 'docs/kairos/overalls' packages/kairos/skills` 与 `rg '\*-overall\.md' packages/kairos/skills` —— 后者管后缀：只把目录名换成 `charters`、留着 `*-overall.md` 的那一半会让前者变绿，而 W3 之后树上没有任何 `*-<退役词>.md`（同一条路径读数的另一处自己要求为空），半改的那一半没有第二道门。**记录不进任何 checkable**：`docs/kairos/records/p56.md` 的注册链接与 `## 起因` 表里的旧路径是**历史陈述**（`## 起因` 那一行写的正是「目录根 overalls → charters」这件待改的事本身），要求它无输出等于改写历史，与 §2.2 的「明确不改」和 Constraints 的「历史只增不改」直接冲突 —— 记录的词由编排者在收口时按历史面处理，不在本波的写面内
- 引擎注释里命名旧目录名或旧文件名后缀的字节逐处改口 —— 它们命名的都是**目录名或文件名后缀**，`git mv` 之后不改，它们就在教一条已不存在的路径与一个已不存在的后缀：`closure.ts#docRootNamesOf` 注释里的 `overalls/specs/plans` · `invariants.ts#LinkTargetShape` 形状注释里的 `docs/kairos/overalls/…-overall.md` · `shape-rules.ts#PathShape#isPattern` 与 `shape-rules.ts#PathShape#pathOf` 注释里的 `*-overall.md` / `-overall.md` / `docs/kairos/specs/<slug>-overall.md`。这也是那份记录把这几行标 `归属` 而非判「改」的原因：它们的判断早已给出，缺的只是本波的写面 — checkable: `rg -n 'overalls|-overall\.md' packages/cdd-engine/src` 无输出（exit 1）—— 一条会动的读数：本波改完它才可能为空，改名之前它命中的每一行都落在本任务 `Files` 里。这条读数覆盖**目录名与后缀**两者；`*` 是散文里的通配符，不是文件名字符，读数里不能要求它 —— 旧谓词的第二支要求一个字面的 `*` 紧贴 `-`，所以在 `shape-rules.ts` 里只命中 `PathShape#isPattern` 那个举成例子的 `*-overall.md`，看不见 `PathShape#pathOf` 那条注释里的 `-overall.md` 与 `docs/kairos/specs/<slug>-overall.md`；删掉那个例子、留着那两条注释的树照样判绿 —— 第一支（`overalls`）本来就命得中目录名的每一行，缺的从来不是它

#### Acceptance
- `pnpm run validate` exit 0
- `pnpm run emit:check` 报 fresh
- `node packages/cdd-engine/src/bin.ts board --spec docs/kairos/charters/2026-10-10-engine-doc-tooling-charter.md` 找到 charter 并打印它 `## Change history` 最后一行的版本号（不写死）
- `git ls-files '*-overall.md'` 输出为空
- `rg -n 'overalls|-overall\.md' packages/cdd-engine/src` 无输出（exit 1）—— 引擎侧再没有一条注释教旧目录名或旧后缀（这条读数覆盖目录名与后缀两者；`*` 是散文里的通配符，不是文件名字符，谓词里不能要求它）

#### DependsOn
1, 2

### Task 4: token 面与探针 —— 线格式两端同批，六条断言常驻

#### Objective
把 `INPUT_OVERALL` 改成 `INPUT_CHARTER`，两端同批：producer（引擎侧的四处声明 —— 单元表 · composer 那一格的键名 · 三处 `cell(...)` · 五行行内提示）与 consumer（`scripts/monitor-dispatch.ts` 的单元表与夹具、三份技能分支文件的 token 副本；夹具那一批逐处列在第 2 步，本处不另写一个数）。同时落 `check:retired-words` 的六条断言（①–⑤ 读命名源；⑥ 读代码 token 层，豁免**一处声明** —— 退役词的账 `types.ts#RENAMED_TYPES`，见第 3 步），并把 engine 与 kairos 的同版本升级写进规格点名的三处与根 README 的那一句链。

#### Files
- Modify: `packages/cdd-engine/src/run/dispatch/values.ts`
- Modify: `packages/cdd-engine/src/docs/identity/__tests__/identity.test.ts` —— 只动 `RETIRED_HEADER_WORDS` 那一处声明，**改那条臂、让它从记录派生**（见第 3 步）：派生之后该文件里不留退役词字面量，⑥ 的豁免因此仍只有一处；不是给这个文件开第二处豁免。它的 `<charter-slug>` 夹具头已在 W2 落地，不再改
- Modify: `packages/cdd-engine/src/surface/render/templates.ts`
- Modify: `scripts/monitor-dispatch.ts`
- Modify: `scripts/__tests__/monitor-dispatch.test.ts`
- Modify: `packages/kairos/skills/cdd-docs-review/branches/`
- Create: `scripts/lib/retired-words.ts` —— 六条断言与剥注释的扫描器（纯函数 + 一个 `run()`），探针的实现体，测试与子命令都只走它
- Modify: `scripts/run.ts` —— 只留一个薄子命令，调那个模块；本文件的模块求值时会跑一遍 CLI，所以它不当实现的家
- Create: `scripts/__tests__/retired-words.test.ts` —— import `scripts/lib/retired-words.ts`，不 import `scripts/run.ts`（后者 import 即跑 CLI 并把 `process.exitCode` 写成 2，根套件随之报错）
- Modify: `package.json`
- Modify: `README.md`
- Modify: `README.zh-CN.md`
- Modify: `packages/kairos/README.md`
- Modify: `packages/kairos/README.zh-CN.md`
- Modify: `packages/cdd-engine/README.md`
- Modify: `packages/cdd-engine/README.zh-CN.md`
- Modify: `AGENTS.md`
- Modify: `.changeset/README.md`
- Modify: `.github/workflows/pr-validate.yml`
- Modify: `.changeset/p56-charter-engine.md`
- Modify: `.changeset/p56-charter-kairos.md`

#### Consumes
- 规格 §2.4 的两端清单（引擎侧四处声明 · consumer 两组）与 §3.1 的六条断言与 §3.2 的「只读命名源」
- 规格 §2.4 的三个 lockstep 落点与根 README 的那一句链
- `packages/cdd-engine/src/run/dispatch/values.ts#PATH_CELLS` —— ④ 的源是整张表（十个单元，谓词是 `INPUT_<大写>` 缺席）；`anchor: "document"` 的子集是 `scripts/monitor-dispatch.ts` 派生消费者的规则（第 2 步），不是探针的源

#### Produces
- `values.ts#PATH_CELLS` 的单元 `INPUT_CHARTER` 与 `templates.ts` 的对应提示字面
- `scripts/lib/retired-words.ts` 的 `run()`（六条断言，接记录 · 文件名单 · scope 根三个参数）与包着它的 `scripts/run.ts` 子命令，加 `package.json#scripts` 的 `check:retired-words` 条目（并挂进 `validate` 链与 PR 门的 `retired-words` job —— 同一批完成集里，两条链各有一处）
- `.github/workflows/pr-validate.yml` 的 `retired-words` job 与文件头那条 `check → job` 列表上的同名一行（与 `no-bare-functions` 同形：`uses: ./.github/actions/validate` + `command: pnpm run check:retired-words`）—— 只挂 `validate` 链的探针在 CI 里从不执行，这个 job 是它在 CI 里的唯一执行点
- lockstep 句的三个家（`packages/kairos/README.md` 的 `## Installation` · 其中文镜像 · `.changeset/README.md` 的第十条约束）与根 `README.md` 指向它的那一句链

#### Steps
- 引擎侧十处改词：`PATH_CELLS` 的单元 · `run/dispatch/values.ts` 的 composer 单元映射里那一格键名 `INPUT_OVERALL: DispatchValues.#inputCharter(...)`（`#inputCharter` 已由 W1 改；本波只改这一格的**键名**）· 三处 `cell("INPUT_OVERALL", …)` · 五行行内提示（`fix` 行 · `may.amend` 行 · `docs-fix` 行 · `PROGRAM_CHARTER_CLAUSE` · `CODE_CRITERIA`）；这十处与规格 §2.4 的十处是同一个集合 —— 定义它的那一节是唯一清单，本步只按它落地；`templates.ts` 的两条短语（`the overall line` · `the overall review`）已在 W2 改完，本步改的是同一行里的 token；判据是 `rg INPUT_OVERALL packages/cdd-engine/src` 无输出（exit 1），枚举只作指引 — checkable: `rg INPUT_OVERALL packages/cdd-engine/src` 无输出（exit 1）
- 消费者侧：`scripts/monitor-dispatch.ts#PATH_CELLS` 改成从引擎的 `PATH_CELLS` 取 `anchor: "document"` 的子集（那张表十项、document 三项；不是 `Object.keys` 的全部十项）、**九处夹具改词**（其中两处是**标识符**、归 W1 却未随 W1 落地，由本波补：`const OVERALL` 与 `const overall`；另外七处是 token 与散文：一件 `it` 标题 · 两条注释 · `token === "INPUT_OVERALL"` 的定向查格与紧邻的 `overall?.state` 断言 · `const OVERALL` 的夹具路径串 · `[PLAN, SPEC, OVERALL]` 的循环；声明名、局部量与路径串都按保持词位改）—— 规格 §2.4 的「四处」是 `INPUT_OVERALL` 的口径（只数 `INPUT_OVERALL` 那几行），本步的九处是整份文件的退役词口径，两个 scope，不是两个数；三份技能分支文件的 token 副本改词 — checkable: `rg -in overall scripts packages/kairos/skills` 的残余只剩任务 2 判为「留」的那一份有限清单 —— `scripts` 一侧本步之后零命中（那批夹具与 `PATH_CELLS` 是这一面最后一批退役词），`packages/kairos/skills` 一侧只剩任务 2 逐句判后留下的行，逐行写在记录的 `## 散文残余` 里（一行一句理由，判的是每行有归属，不写总数）；本步不声称零命中 —— 零命中的唯一出口是下一小步的探针
- 新增探针（唯一调用名 `pnpm run check:retired-words`，实现在 `scripts/lib/retired-words.ts`，`scripts/run.ts` 的 `check-retired-words` 子命令只是它的薄入口）：①–⑤ 各读一个命名源（`DOC_TYPE_VALUES` · `TARGET_TYPE_VALUES` · `DOC_ROOT_KEYS` 的键与 `DOC_ROOT_SEGMENTS` 的值 · `values.ts#PATH_CELLS` 里以 `INPUT_` 开头的单元 · `git ls-files '*-<退役词>.md'`），⑥ 剥注释后扫 `packages/cdd-engine/src` 与 `scripts` 的代码 token 并为 0 —— 豁免是**一处声明**，即 `types.ts#RENAMED_TYPES` 那条声明本身（退役词的账），它与规格的三句话一致：是声明的文件 + 符号，不是一张允许清单。`identity/__tests__/identity.test.ts` 的 `RETIRED_HEADER_WORDS` **不在豁免里**：那条臂改成从记录派生 —— 遍历 `Object.keys(RENAMED_TYPES)` 逐词构造 `/退役词 (assumption|updated)/i`，两个后缀是列头自己的英文词、不是退役词，所以派生之后该文件里退役词的字面量为 0，⑥ 在这一面上仍只剩一处豁免。本波在那个文件上只动这一处声明，并在同处加两条断言：派生出的正则仍抓住旧表头（正例）、不误伤新表头（反例）—— 派生一旦静默失效，这两条先红，而不是让 ⑥ 自己把一条报废的臂读成绿 — checkable: `node scripts/run.ts check-retired-words` exit 0，且逐条注入按期望集 `{①…⑥}` 全红 —— ① ② ③ ④ 的红臂是往 `RENAMED_TYPES` 加一行 `plan: "phase-spec"`（记录的值同时撞两个闭集、两个根源与 `INPUT_PLAN`）；⑤ 的红臂是注入一个中性 slug 的 `docs/kairos/plans/…-plan.md` 文件名（今天的树上一个也没有，所以种子只动记录时它保持绿）—— ⑤ 的源是 `git ls-files` 这条**已跟踪文件**查询，所以 `scripts/lib/retired-words.ts` 的 `run()` 接三个注入面：记录 · 文件名单 · scope 根；⑤ 的红臂走**注入的文件名单**、不碰真实索引（照字面实现成一次 `git ls-files` 调用的人，要落这条红臂只能往真实索引里 `git add` 一个夹具），`scripts/run.ts` 的薄子命令传真实值（`git ls-files` 的结果）；⑥ 的红臂**从记录取值拼词**：测试读 `Object.keys(RENAMED_TYPES)` 拼出旧词，把一个 `const <旧词> = 1` 的临时文件连同它的 scope 根（一个临时目录）注入 ⑥ —— 测试自身不字面写旧词，规格 §3.1 已把这条形式写死：「为 ⑥ 提供红臂的测试从记录取值（`Object.keys(RENAMED_TYPES)`），不字面写旧词，所以它们不落进这一面」。⑥ 的 scope 含 `scripts`、谓词数的是字面量，而测试自己就住在 `scripts/__tests__/retired-words.test.ts` —— 一个手写且带类型标注的字面量落在被扫范围里，⑥ 会在自己的测试上永远红，本段头一条验收就永远不可能 exit 0。六条各要一次命中，不是「至少一条红」
- 在 `package.json#scripts` 加 `check:retired-words` 条目（`node scripts/run.ts check-retired-words`），挂进 `validate` 链（与 `check:no-bare-functions` 并列），**并且挂进 PR 门**：`.github/workflows/pr-validate.yml` 是**一个检查一个 job 的矩阵**、从不调用 `pnpm run validate`，所以只挂 `validate` 的探针**在 CI 里从不执行** —— 加一个 `retired-words` job（与 `no-bare-functions` 同形：`uses: ./.github/actions/validate` + `command: pnpm run check:retired-words`），并把它写进文件头那条 `check → job` 列表（无编号：一行一项检查，指向承载它的 job）。**`Files` 里的一行不是写面，是「这一波声明了它」；写面是它被一条读数判过** —— `pr-validate.yml` 在这条理由上出现两次：列进 `Files` 只是声明，下面三条读数才让它成为这一波的写面 — checkable: `package.json#scripts` 里有 `check:retired-words` 条目，且 `validate` 的链上按名字引用它（两条结构性判定，读文件即可核）；`.github/workflows/pr-validate.yml` 三条读数，与那个文件里的三处字节一一对应：① `rg -n '^  retired-words:$' .github/workflows/pr-validate.yml` 有输出（job 键在）；② `rg -n 'command: pnpm run check:retired-words' .github/workflows/pr-validate.yml` 有输出（那个 job 的 `command:` 指向唯一调用名）；③ 文件头那段 `check → job` 列表与 `jobs:` 的键集互相覆盖 —— 表里提到的每一项检查都有一个 job 承载，文件里每个 job 都在表里有一行；③ 判的是那两段的关系，通读一遍即可，不由一条正则代劳。`pnpm run check:retired-words` 可执行（不再报 `Missing script`），它是否 exit 0 由下一步判
- 跑探针出口：`pnpm run check:retired-words` 是**本波唯一的零命中出口** —— ①–⑥ 六条断言全在这里收口，前面各步的读数只是各自的残余判断，只有这一条判「零」。它必须晚于前两步：实现模块与 `package.json#scripts` 的条目在前两步才落地，更早的位置上这条命令不存在（`pnpm run` 报 `Missing script`），执行者只能把一条不存在的判据写成「已通过」 — checkable: `pnpm run check:retired-words` exit 0（范围、排除与剥注释由探针内部给出，不由命令行现场发明）
- 各份 README 与 `AGENTS.md` 的 `overall` 逐处改口（engine README 的文档类型表 · `AGENTS.md` 的 layout 行、两处 `docs/kairos/overalls/…` 路径引用与 `docs/kairos/{overalls,specs,plans}` 那条花括号形式）—— **`AGENTS.md` 里的 `overall` 落在四行上：layout 行、两处带文件名的 `docs/kairos/overalls/…` 引用、花括号根表。两处路径引用的每一行在目录名与文件名后缀上各带一个 `overall` 字节，所以一条读数要同时覆盖这两种拼法 —— 只读复数形的读数命得中目录名，看不见同一行上的后缀**。lockstep 句写在 `packages/kairos/README.md` 的 `## Installation` 与它的中文镜像 `packages/kairos/README.zh-CN.md`；根 `README.md` 的 `### What gets installed` 只回答「装什么」，所以它只加一句指向 kairos `## Installation` 的链，`README.zh-CN.md` 手写同一句链的镜像；`.changeset/README.md` 补第十条约束，并把该节**导语行**里的 `Six` 改成 `Ten`（`Six hard-won wiring constraints` 那一句；标题 `## Release wiring essentials (…)` 里没有数字。一句数字订正，不新增结构）；`AGENTS.md` 的 `six hard-won` 同批改成 `ten hard-won`（或改成不带数字的指针）—— 两份消费者面文档同批同数，一个说 Ten 一个说 six 正是让它们开始分家的那一刀，而 `AGENTS.md` 恰在本任务的 `Files` 里 — checkable: 词面 `rg -w overall README.md README.zh-CN.md packages/*/README*.md` 无输出（exit 1）；`AGENTS.md` 按路径读数判**一条并集谓词**：`rg -n 'overalls|-overall\.md' AGENTS.md` 无输出（exit 1）—— 要覆盖的形态写进同一个正则，而不是写两条各覆盖一半的读数。`overalls` 支抓 layout 行、两处带文件名的 `docs/kairos/overalls/…` 引用，以及 `docs/kairos/{overalls,specs,plans}` 那条花括号展开里的裸复数 —— `overalls` 在花括号形态里不以子串 `docs/kairos/overalls` 出现，这就是复数支存在的理由；`-overall\.md` 支抓同一对路径引用上的**文件名后缀** —— 一个只改目录就收手的执行者留下的正是 `docs/kairos/charters/2026-10-10-engine-doc-tooling-overall.md` 这个后缀，任何只读复数形的读数都看不见它；README 家族的路径面也按同一条读数判一次：`rg 'docs/kairos/overalls' README.md README.zh-CN.md packages/*/README*.md` 无输出（exit 1）—— 那几份今天没有复数路径，所以它在本次是把守：下一份镜像若写回旧根，这条读数才红。`-w overall` 看不见复数路径（`s` 紧跟其后），所以 `AGENTS.md` 按路径读数判，与任务 3 的路径读数同形；两条套件各自**单独写、不互相声称包含**：`pnpm -C packages/kairos test` exit 0（`MIRROR_PAIRS` 住在 `packages/kairos/tests/presentation-surface.test.ts`，正是这条命令的项目）与 `pnpm exec vitest run scripts/__tests__/` exit 0（根项目只覆盖 `scripts/**/__tests__/**`，跑不到 `presentation-surface.test.ts`）
- 两条 changeset **已经在 W1 落地**，本波**补它们的迁移段**、不新建：引擎那条要写清**两个包内迁移**已完成 —— 目录 `docs/kairos/overalls/` → `charters/` 与文件名后缀 `-overall.md` → `-charter.md`（W3 落地，`5102170f`），以及 `## Deviations` 表头的迁移（W1 落地）；kairos 那条写明技能侧引用已改口。原始两条只写了类型词与人名，**根与后缀的迁移没有声明**：`.changeset/p56-charter-engine.md`（`@oscaner-skills/cdd-engine`: minor）与 `.changeset/p56-charter-kairos.md`（`@oscaner-skills/kairos`: minor）各按自己的包声明 `minor`，本相位不在 `.changeset/` 里留第三条 — checkable: `pnpm exec changeset status` 同时列出 cdd-engine 与 kairos 的 minor，且 `ls .changeset/p56-*.md` 只印这两条路径

#### Acceptance
- `pnpm run check:retired-words` exit 0 —— 六条断言的唯一出口，范围与排除由它内部给出，不由命令行现场发明
- `.github/workflows/pr-validate.yml` 有 `retired-words` job，且文件头那段 `check → job` 列表与 `jobs:` 的键集互相覆盖（表里每一项检查都有 job 承载，每个 job 都在表里有一行）—— 只挂 `validate` 链的那一版在 CI 里从不执行探针
- `pnpm run validate` exit 0
- `pnpm run emit:check` 报 fresh
- 引擎侧：`rg -in overall packages/cdd-engine/src`（不分大小写，三种拼法 `Overall` · `OVERALL` · `overall` 同属一类）的残余只剩一处声明 —— `types.ts#RENAMED_TYPES`（退役词的账）；`identity/__tests__/identity.test.ts` 的 `RETIRED_HEADER_WORDS` 改成从 `Object.keys(RENAMED_TYPES)` 派生之后，该文件里不再有退役词的字面量，剩下的是两个列头词（`assumption` / `updated`），不在这条读数的范围里；那份记录在 `packages/cdd-engine/src` 里没有一条判「留」的行，所以「任务 2 判为不改的注释」不构成第二类残余（`INPUT_OVERALL` 与消息字面量已在前两步走完）—— 一条可读的判断；**不写**「全仓 `rg … 无输出」那种只能靠现场发明的排除集才变绿的验收
- 技能侧：`rg 'docs/kairos/overalls' packages/kairos/skills` 与 `rg '\*-overall\.md' packages/kairos/skills` 两条读数均无输出（exit 1）—— 目录名与后缀是两条读数，一条绿另一条仍红
- `AGENTS.md` 的路径读数（`rg -n 'overalls|-overall\.md' AGENTS.md`，一条并集谓词的两支：目录名与文件名后缀）无输出，且 `pnpm -C packages/kairos test` exit 0（`MIRROR_PAIRS` 所在的项目）与 `pnpm exec vitest run scripts/__tests__/` exit 0 各自单独报绿
- `packages/kairos/README.md` 的 `## Installation` · 它的中文镜像 · `.changeset/README.md` 各有一句写死 engine 与 kairos 必须同版本升级，中英成对；根 `README.md` 与它的中文镜像各有一句指向 kairos `## Installation` 的链
- `.changeset/README.md` 导语行的数与 `AGENTS.md` 的 `hard-won` 那一句同批一致（两份文档把同一张列表读成十条）
- 本相位在 `.changeset/` 里只有两条 changeset（`.changeset/p56-charter-engine.md` 与 `.changeset/p56-charter-kairos.md`），各按自己的包声明 `minor`，`pnpm exec changeset status` 同时列出两个包

#### DependsOn
1, 2, 3

### Task 5: 退役探针与提示 —— 两件撤回的交付物从活面退场

#### Objective
规格 v0.28 撤回了探针与 did-you-mean：**一条「这个旧的词不许再出现」的判据，本身就是一份关于它存在过的告知** —— 历史退役，源码里不留碑。这一步把两件交付物从树上删净：`check:retired-words`（实现 · 测试 · 子命令 · `package.json` 条目 · `validate` 链 · PR 门的 job 与文件头那一行）与 `RENAMED_TYPES`（连同 `--type overall` 的 did-you-mean 与从记录派生出来的那几条臂）。**删完之后，两件撤回的交付物在活面上不留引用**；那个词本身只剩任务 2 的字节类表判为「留」的两类 —— **历史陈述**（`packages/kairos/tests/presentation-surface.test.ts` 里已闭合相位的注册注释）与**退役身份**（同文件 `#OLD_KAIROS_SKILL_NAMES` 的 `writing-overall-spec`：改名会让禁令表去禁一个从未存在过的名字），外加 `packages/cdd-engine/vitest.config.ts` 那行测试运行记忆注释（同属历史陈述）。把它们改成 `charter` 与本块的目标相反 —— 它们不是零出现的缺口，是这一块交付口径的边界。

#### Files
- Delete: `scripts/lib/retired-words.ts`
- Delete: `scripts/__tests__/retired-words.test.ts`
- Modify: `scripts/run.ts`
- Modify: `package.json`
- Modify: `.github/workflows/pr-validate.yml`
- Modify: `AGENTS.md`
- Modify: `packages/cdd-engine/src/docs/identity/types.ts`
- Modify: `packages/cdd-engine/src/docs/identity/__tests__/identity.test.ts`
- Modify: `packages/cdd-engine/src/surface/commands/declare.ts`
- Modify: `packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts`
- Modify: `.changeset/p56-charter-engine.md`
- Modify: `.changeset/p56-charter-kairos.md`

#### Consumes
- 规格 §1.1 的 `RENAMED_TYPES` 账（退役词唯一的手写声明，本块删的就是它）与 §1.3 的守卫账（今天由探针的代码 token 那一层守门；本块之后没有任何东西替内部标识符守门 —— v0.28 的代价）
- 规格 §2.1 的「不给提示」（本块落地之后 `--type overall` 与任何乱词印同一条 `must be one of …`）
- 记录 `docs/kairos/records/p56.md` 的 `## 探针的退役`

#### Produces
- 一个不含探针、不含 `RENAMED_TYPES`、不含 did-you-mean 的树
- `AGENTS.md` 的导航与验证面同批退场：`## Layout and package boundaries` 的 `scripts/` 行 · `## Commands` 的链与 job 句 · `### Focused verification` 的探针一行

#### Steps
- 删 `scripts/lib/retired-words.ts` 与它的测试；删 `scripts/run.ts` 的 `check-retired-words` 子命令 — checkable: `rg -c 'check-retired-words' scripts/` 无输出（exit 1）
- 删 `package.json#scripts` 的 `check:retired-words` 条目与它在 `validate` 链上的位置 — checkable: `rg -c 'check:retired-words' package.json` 无输出（exit 1）
- 删 `.github/workflows/pr-validate.yml` 的 `retired-words` job 与文件头那条 `check → job` 列表上的同名一行 — checkable: `rg -c 'retired-words' .github/workflows/pr-validate.yml` 无输出（exit 1）
- `AGENTS.md` 的三处字节随命令一起退场（它是探针的一处消费者字节载体，此前无任务认领）：`## Layout and package boundaries` 的 `scripts/` 行去掉 `run.ts` 动词表里的 `check-retired-words` 与 `lib/` 括注里的 `lib/retired-words.ts`；`## Commands` 那句链去掉 `check:retired-words` 一环，并把同句「those same nine commands」那个数改成与链成员数相同的数（数读 `package.json#scripts.validate`，不写死）；`### Focused verification` 删掉 `pnpm run check:retired-words` 那一行。其余字节不动：任务 4 已把 `AGENTS.md` 的 `overall` / `overalls` 改口完毕，本步不重开那一面 — checkable: `rg -n 'retired-words' AGENTS.md` 无输出（exit 1），且 `## Commands` 那句里的数与 `package.json#scripts.validate` 的成员数一致（两处都读，不靠一条正则代劳）
- 删 `packages/cdd-engine/src/docs/identity/types.ts#RENAMED_TYPES`，连同两个测试文件里从它派生的每一处 —— 按站点删、不按条数删：`docs/identity/__tests__/identity.test.ts` 删掉那条 import 与 `RETIRED_HEADER_WORDS` 的派生，删掉只有它才存在的两条 `it`（`derives a pattern that still catches the old header…` 与 `does not catch the current header…`），并去掉 `publishes the declared header verbatim…` 与 `locates the header it spells…` 两条里的 `not.toMatch(word)` 循环；保留前者的「投影的 `pattern` 等于声明的 `valuePattern`」与 `presence` 断言、后者的 `selector.walk` 与「选择器命中它自己拼出的表头」断言。`surface/commands/__tests__/commands.test.ts` 删掉 `Object.entries(RENAMED_TYPES)` 那一对常量与 `rejects the retired word by naming its replacement…` · `keeps the domain byte for a word the record does not carry…` 两条 `it`，去掉帮助行那条 `not.toContain(retiredWord)`，并把 `leaves every other enum channel on its own domain byte…` 改成用字面 `nope` 打 `--detail` — checkable: `rg -c 'RENAMED_TYPES' packages/` 无输出（exit 1），`pnpm exec tsc --noEmit -p packages/cdd-engine` exit 0
- 削掉提示面，连同它那棵没有读者的旗标（D111「一棵没有读者的旗标要删」）：`surface/commands/declare.ts#VALUE_SHAPES.enum` 删掉 `if (row.hintsRenames === true) { … }` 那个分支、`readonly hintsRenames?: boolean` 的声明与它那段 doc comment、`ARGV_CHANNEL.type` 那一行的 `hintsRenames: true`；保留同一 `parse` 里的 `must be one of ${row.values.join(" | ")}` —— 它就是撤回之后的整个行为。`commands.test.ts` 里凡是主演 `did you mean` 的那句断言随提示一起删（含另一条 `it` 末尾的 `not.toContain("did you mean")` —— 断言一个字节缺席的臂，自己就是那个字节），其余通道只判它自己的域字节 — checkable: `rg -n 'hintsRenames' packages scripts` 无输出（exit 1），`rg -c 'did you mean' packages/` 无输出（exit 1）
- 两条 changeset 删掉探针与提示的字节：引擎那条的**开篇句**去掉 `--type overall` 的「refusal that names its replacement」半句（句子保留类型词、`doc-type` 取值与 board 行 —— 撤的是提示，不是改名本身），并删掉「`RENAMED_TYPES` 是退役词唯一手写家」那一句；kairos 那条同批核一遍 —— 它只点名分支文件名与派发单元，今天没有同样的半句 — checkable: `rg -c 'retired-words|did-you-mean|RENAMED|names its replacement' .changeset/` 无输出（exit 1）

#### Acceptance
- `pnpm run validate` exit 0（三套件 · tsc ×3 · dist-smoke · version-sync）
- `pnpm run emit:check` 报 fresh
- `rg -c 'check:retired-words|RENAMED_TYPES|did you mean' packages scripts .github package.json .changeset AGENTS.md` 无输出（exit 1）—— 两件撤回的交付物在活面上零引用
- `rg -n 'retired-words' AGENTS.md` 无输出（exit 1），且 `AGENTS.md` 的 `## Commands` 那句里的数与 `package.json#scripts.validate` 的成员数一致
- PR 门的 `jobs:` 键集与 `package.json#scripts.validate` 的链成员一一对应（探针的 job 与它的链位同批退场）
- 那个词在活面上剩下的只有任务 2 判为「留」的历史陈述与退役身份（`presentation-surface.test.ts` 的已闭合相位注册注释与 `#OLD_KAIROS_SKILL_NAMES` 的 `writing-overall-spec` · `vitest.config.ts` 的测试运行记忆注释）—— 这是一条阅读，不是读数：它们留着是合法终态

#### DependsOn
4

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-08 | 初稿：四波按面切（类型词 · 散文 · 路径根 · token 与探针），波 1 承担闭集的一次改全 | Claude Opus 5（编排者） |
| v0.2 | 2026-12-08 | 计划评审轮 1 的十三条 findings 全数采纳：验收不再用全仓 `rg`（探针出口加有范围的命令，第四条验收只判引擎与技能两个点名 scope）· 记录的旧路径判为历史陈述、Task 3 的 checkable 收窄到 `packages/kairos/skills` 且记录写进 Constraints 一处 · 裸词四类代码 token 归 Task 1 并点名校验残余三类 · 四条缺的臂由 Task 1 新建一步落齐 · 记录从三个任务的 `Files` / `Produces` / `Acceptance` 全部撤出 · lockstep 句按规格三处落点加根 README 一句链 · 验收的 `--spec` 删掉、tsc 改成仓里既有的形式 · 三波写面按任务收窄到点名的文件、`self-review-obligations.test.ts` 撤出并写明无需改动 · 两个数改对（`PATH_CELLS` 十项、changeset 第十条并订正标题）· 探针统一成 `check:retired-words` 并补 `package.json#scripts` 一步 · Task 2 与 Task 4 的验收补 `emit:check` · `Consumes` 补 §1.2 §1.5 §2.1 §2.2 与 Task 3 的 §2.3 | Claude Opus 5（docs-fix 轮） |
| v0.3 | 2026-12-08 | 计划评审轮 2 的十条 findings 全数采纳：任务 1 的写面回到 `packages/cdd-engine/src/` 整棵子树（十一处生产文件与九个带 token 的夹具由此承接），步骤 8 补「引擎内全部 `__tests__` 随闭集改口」与改名成员的调用点清单 · 任务 3 补六个 `DocRootPaths` 构造点夹具，第 1 步的 checkable 收窄到 `packages/cdd-engine/src` 与 `packages/kairos/skills` · 步骤 8 的残余分四类（加「尚未逐句判过的注释」）并删掉「其余为 0」 · 步骤 6 的 `rg DOC_LINE_WORDS` 收窄到 `packages/cdd-engine/src` · `.changeset/README.md` 的 `Six` 在导语行、不在标题 · `DeclaredRegistries` 补回 `Readonly` · 引擎侧 token 面是十处（补 composer 映射的键名一格）· Constraints 第一句改成「这一相位之后」的条件句 | Claude Opus 5（docs-fix 轮） |
| v0.4 | 2026-12-08 | 计划评审轮 3 的十条 findings 全数采纳，并先立全篇规则：任务 1–3 的 checkable 只写 `validate` · 具名行为 · 文件面三种，零命中的唯一出口是任务 4 的探针。任务 1 的残余改成五类（末类「根路径名，归任务 3」）并不再写总数 · 任务 2 的消息读数换成四份具名文件表、判据交给 ⑥、记录只覆盖注释 · 任务 4 的探针种子改逐条注入、期望集写全 `{①…⑥}` · charter 自身的活陈述按类型面归任务 1、按路径面归任务 3 · `AGENTS.md` 的读数改用路径形态 · 任务 3 的夹具枚举加上根名数组这一形状 · 任务 4 的夹具六处写全且 checkable 交给探针 · 记录的写回固定到 W2 收口 · 分支改名同批改正文三处 | Claude Opus 5（docs-fix 轮） |
| v0.5 | 2026-12-08 | 计划评审轮 4 的九条 findings 全数采纳（9 条里无 rejected，其中两条的规格事实由编排者按 `backfill-design` 先回填到 v0.12）：任务 2 的候选集补一句成员分类与逐类归属（README 家族与 `AGENTS.md` → 任务 4 · 图源 → 任务 1 与任务 3 · `vitest.config.ts` 的注释归本块并进 `Files`），Objective 与验收的「覆盖全集」改成「本块每一行有理由、三类有归属」· 任务 1 新增一步在 `commands.test.ts` 写三个 `it` 钉住 §2.1 的三格（帮助行取值列表 · 拒绝文本与它的取值来源 · 非 `--type` 通道不变），`Files` 的注文改成「三条 §2.1 臂与两条取值断言臂的宿主」，验收增加一条 · charter 的活字节改成按类枚举（类型相关随 W1 · 自身路径随 W3 · 四条历史引用明确留下并带替换测试判据）· ⑥ 的红臂改成从 `Object.keys(RENAMED_TYPES)` 拼词再注入临时 scope 根，删掉手写字面量的例子 · 分支文件改成两处并同批确认校准指针不含类型词 · `AGENTS.md` 的读数补 `rg 'overalls' AGENTS.md` 一条以抓花括号形式 · `MIRROR_PAIRS` 交给 `pnpm -C packages/kairos test`、根 vitest 单独写且不再声称含它 · 第 1 步删掉 `Exclude` 残留 · `Consumes` 的 §1.5 scope 写成 `packages/cdd-engine/src` 与 `scripts` 两个 | Claude Opus 5（docs-fix 轮） |
| v0.6 | 2026-12-08 | 计划评审轮 5 的八条 findings 全数采纳（3 blocker · 5 warn，无 rejected）：任务 2 的候选集写成锚定形式 —— `Objective` · `Consumes` · 第 1 步与首条验收都读分叉点 `b9d480e8`，记录的 `## 散文残余` 首行写 `candidate-anchor: b9d480e8` 并按锚点上的行覆盖全集 · 探针补一个可 import 的实现模块 `scripts/lib/retired-words.ts`（`Files` · `Produces` · 第 3 步 · `Constraints` 同步），`scripts/run.ts` 只留薄子命令，测试 import 模块而非 `run.ts` · ④ 的源回到整张 `values.ts#PATH_CELLS`（谓词是 `INPUT_<大写>` 缺席），`anchor: "document"` 的文档子集只留在第 2 步的消费者派生规则里 · 第 4 步的 checkable 换成两条结构性判定（`package.json#scripts` 有该条目 · `validate` 链按名字引用它） · 第 11 步的理由重写：派生测试判的是分支文件正文的首行与 `serves the target type` 一句，所以那两处编辑不可省 · 第 2 步的夹具计数改成七处并写明与规格 §2.4「四处」的两个 scope · 残余第 5 类的 `scripts/**` 与 `packages/kairos/tests/**` 成员改指任务 4 · 第 12 步的类表补 `doc-type: overall`，与规格 §2.2 的九行表逐行对应 | Claude Opus 5（docs-fix 轮） |
| v0.7 | 2026-12-08 | 计划评审轮 6 的 4 条 findings 全数采纳（3 blocker · 1 warn，无 rejected），并按裁定先立归属规则 —— 一个字节归编译器强制它改的那一波：任务 2 的候选集分类补上本程序的 charter 文档与 `package.json` / `.github/workflows/release.yml` 的 `schema get overall` 两处归属，并写明这就是 `src`、`packages/kairos/**`、`scripts/**` 之外的全部非自身成员（`Objective` · `Produces` · 第 1 步 checkable · 验收同步） · 任务 1 第 12 步的保留单位从行改成引用句，`## Constraints` 同行的活句「引擎判不了 overall」列入类型面随 W1 改成 `charter`，checkable 改成「四条引用句逐字未动、同行活句已改」 · `surface/words/words.ts#BoardWords#lines` 的键与值归任务 1，第 8 步的排除句写明由闭集类型强制的行词表不在那个例外里，任务 2 第 2 步的文件表删掉 `words.ts` 并写清理由（闭集强制、不在本块写面） · 残余第 5 类里 `packages/kairos/tests/**` 的成员改指任务 2（注释与退役技能名，属散文面），并补一句该目录今天没有根路径名成员 —— 这一项写的是归属的完整 | Claude Opus 5（docs-fix 轮） |
| v0.8 | 2026-12-08 | 计划评审轮 7 的 8 条 findings 全数采纳（3 blocker · 5 warn，无 rejected），并按裁定先补规则 0 的反面（一个字节没有任何波认领）：任务 1 的残余读数改成 `rg -in overall`（不分大小写），三种拼法同属「代码 token 改词」，编译器不强制改名的标识符（类名 · 无标注夹具标识符）照样归 W1，并补一句归属由「它是不是这个词」决定 · 任务 2 内部切成两件：**a 件 · 注释** 走锚定候选集逐行判，**b 件 · 消息与帮助字面量** 走枚举表并由 ⑥ 在 W4 判，枚举表补 `surface/words/words.ts#route.docType` 与 `docs/skeleton/assembler.ts` 的 `program: "<overall-slug>"`（后者明确归 b 件） · `BoardWords#lines` 的两句互相否定的话合成一句，机制按树写成手写字面量 union + `BoardView#labelOf` 的两处强制 · 记录的写者那条改成两句：写满清单 **并删掉该节自带的候选集推导**，验收与 `Produces` 各补一条 · `.changeset/README.md` 的 `Six` 与 `AGENTS.md` 的 `six` 同批订正，验收补一条同数 · 任务 3 与任务 4 的技能侧读数各补后缀一条（`rg '\*-overall\.md' packages/kairos/skills` 无输出） · ⑤ 的红臂写明走 `run()` 的**注入文件名单**，不碰真实索引 · `--type nope` 补第四个 `it` 与对应验收 | Claude Opus 5（docs-fix 轮） |
| v0.9 | 2026-12-08 | 计划评审轮 8 的 7 条 findings 全数采纳（1 blocker · 6 warn，无 rejected），规格侧的两处事实已由编排者按 `backfill-design` 回填到 v0.15：任务 2 的 b 件 `invariants.ts` 一项改成四个消息家（`LinkTargetShape` 的 bare-relative-path 消息 · `SlugRefInvariant` 的两条 slug-ref 消息 · `#overallChain` 的 Phase-inventory 消息 · `#planChain` 的 identity 消息）并写明 `#overallCrosslinks` 在这一面是空集 · 同一张表的 `templates.ts` 一项改成空集（它的 `overall` 只在 `INPUT_OVERALL` 的 token 面与行键、类型字面量里），b 件的家数、两处 checkable 与验收同步收口 · 记录那节的理由句在三处改成规格 v0.15 的四处不同（① 减数宽一档 · ③ 多一句与 §1.5 相反的消息子句 · ⑤ 多一类 · 无版本锚），并写明那一节整段删掉而非逐处改正 · 任务 1 两处「三条」改成四条，第四格钉拒绝消息的形状并写明它为何必须自有一条 · `BoardWords#lines` 的强制面改成三处（补 `BoardView#programStuckOf` 的 `lines.overall` 直接键读）· charter 的 `--type overall` 记成 `## Document scope` 的一处，第 12 步的逐行对应改成按 §2.2 的表逐行对 | Claude Opus 5（docs-fix 轮） |
| v0.10 | 2026-12-08 | **追加两个任务**（层 5，`DependsOn: 4` —— 严格晚于最后一波）：T5 把 `cdd-spec-writer` 的「断言形状」升级成「断言来源」（`Produce before you assert` · `count` 的「列全或者不数」· `checkable` 的红臂 · `author-spec` 的 claims census），T6 把 `cdd-plan` 的读面归属与同一条产生规则补上。两条都不新增节点、不改 heading。触发者是 `docs/kairos/records/p56-review-rounds.md` 的归因：161 条 findings 全部命令可证，缺的是「怎么产生断言」而不是「用什么形状写」。 | Claude Opus 5（编排者） |
| v0.11 | 2026-12-08 | **撤回 T5 与 T6**：§6 整块撤出本相位，两块技能措辞任务随之撤出，计划回到四波四个任务。撤回的理由与去向写在规格的 **v0.21** 行（撤回）与 **v0.22** · **v0.23** 两行（回填），以及 `docs/kairos/records/p56-review-rounds.md`。 | Claude Opus 5（编排者） |
| v0.12 | 2026-12-08 | 计划评审轮 10 的七条 findings 全数采纳（2 blocker · 5 warn，无 rejected；第 5、7 条的规格侧已由编排者按 `backfill-design` 回填到 v0.22 / v0.23，计划这两条只向规格对齐）：b 件的 `templates.ts` 由空集改成两条短语（`the overall line` · `the overall review`）并写明同一行可按字节范围分属两波（W2 改短语、W4 改 token） · 任务 3 的两处版本号判据改成读 charter 变更历史的最后一行，不再写死 `v6.1` · `#overallCrosslinks` 的四处改成三处代码 token 加一处注释（注释归 a 件的候选集） · 任务 4 第 2 步的 checkable 改成 `scripts` 与 `packages/kairos/skills` 的有限残余读数，探针出口在 `package.json` 条目之后新增一步并写明它是本波唯一的零命中出口 · 引擎侧十处写明与规格 §2.4 同集合 · v0.11 行的撤回指针改指规格 v0.21（连 v0.22 / v0.23 两行回填） · 第 12 步的清单改成与规格 §2.2 十行表逐行对应、单位为引用句 | Claude Opus 5（docs-fix 轮） |
| v0.13 | 2026-12-08 | 计划评审轮 11 的两条 findings 全数采纳（1 blocker · 1 warn，无 rejected）：轮 10 只给 `templates.ts` 写的那条「同一行按字节范围分属两波」升为一条通则写进任务 2 的 `Objective`（判的是字节，不是文件），并给散文判别加**第三格「归 W4」**—— `branches/` 那四处 `INPUT_OVERALL` 副本逐处点名进这一格，`phase-spec.md` 同一行里的 `the overall` 仍随本波改成 `the charter`，通则回指 `## Constraints` 的「线格式三端同批」说明这一格为何不能自己改；第 3 步同步加格，候选集归属句、`Produces`、第 1 步与验收的归属列各补一次「`branches/` 的 `INPUT_OVERALL` 副本 → 任务 4」 · 任务 2 验收的覆盖面收成一个集合：判的是**锚点候选集**（`git grep` 行集减 §4 的五类），那一节覆盖注释与技能散文两类、不含 token，「注释候选集」与「锚点全集」两个说法删掉，并写明本相位只有**锚点行集**与**锚点候选集**两个集合 | Claude Opus 5（docs-fix 轮） |
| v0.14 | 2026-12-08 | 计划评审轮 12 的三条 findings 全数采纳（3 warn · 无 rejected），并按裁定先把散文处置从「逐轮补出来的枚举」改成一张**有穷的字节类表**（产品名 ⇒ 改 · 英文形容词 ⇒ 留 · 历史陈述与退役身份 ⇒ 留 · token ⇒ 归 W4 · 路径 ⇒ 归 W3），表下写明它是穷的、放不进去是分类错了不是表缺一格：任务 2 第 3 步按这张表重写，并点名 `packages/kairos/skills/cdd-design/SKILL.md` 的 `Read` 一条与 `packages/kairos/skills/cdd-spec-writer/SKILL.md` 的 `Do` 一条 —— 两行各带一个产品名字节（随 W2）与一个旧路径字节（归 W3），是本波与任务 3 之间唯一要拆开的两行，Objective 小节与第 3 步的 checkable 同批写明本波只改产品名那半 · 任务 2 补「历史陈述与退役身份 ⇒ 留」一类并点名 `packages/kairos/tests/presentation-surface.test.ts#OLD_KAIROS_SKILL_NAMES` 的 `writing-overall-spec`（改成 `writing-charter-spec` 会让禁令表去禁一个从未存在过的名字），记录的覆盖面随之从「注释与技能散文」扩成三类（Objective 小节 · `Files` · `Produces` · 第 1 步 · 验收同步）· 任务 1 的 `Files` 不再给 charter 活字节写成员括号，改成指向规格 §2.2 的表（表是唯一的成员清单，本行不复述成员、不数行数），第 12 步在同一处只保留「表里 `## File paths` 那一行随 W3、其余随 W1」 | Claude Opus 5（docs-fix 轮） |
| v0.15 | 2026-12-08 | **W2 波评审轮 1 的计划侧处置**：T4 第 2 步的 `scripts/__tests__/monitor-dispatch.test.ts` 从**七处**改成**九处** —— 其中 `const OVERALL` 与 `const overall` 两处是 §1.5 的**名字面**代码 token，规格 §5 把名字面排给 W1，而 W1 未动它们；本波补上并写明它们为什么在这里（W1 的块已冻结，而 T4 的 `Files` 已含该文件）。 | Claude Opus 5（编排者） |
| v0.16 | 2026-12-08 | 计划评审轮 13 的七条 findings 全数采纳（2 blocker · 5 warn，无 rejected），七条同一个病：计划写的是它落笔那天的树，而 W1 与 W2 已经跑过。任务 3 的写面补上记录标 `归属` 的路径字节 —— `closure.ts#docRootNamesOf` 的注释 · `invariants.ts#LinkTargetShape` 的形状注释 · `shape-rules.ts#PathShape` 的路径文法注释，`Files` 补 `shape-rules.ts` 并新加一步逐处点名、给出一条会动的零读数，验收同步 · ⑥ 的豁免从一处声明改成两类声明（`types.ts#RENAMED_TYPES` 的账与 `identity.test.ts#RETIRED_HEADER_WORDS` 的哨兵），任务 4 的 `Files` 补那个测试，引擎侧残余验收删掉「任务 2 判为不改的注释」那半 · 线格式改成两端同批（按规格 §2.4 的两端清单），并写明任务 2 已冻结的块里两处仍按旧措辞指向本条 · `## Constraints` 第一条改成「本相位之前」的条件句，W1 的翻转写成已完成 · 任务 4 第 1 步改引树上的 `#inputCharter` · changeset 不再新建（W1 已落两条），最后一步改成核两条已存在的 · 任务 4 `Objective` 的夹具数不再与第 2 步各写一个，改为指第 2 步 | Claude Opus 5（docs-fix 轮） |
| v0.17 | 2026-12-08 | 计划评审轮 14 的三条 findings 全数采纳（1 blocker · 2 warn，无 rejected），并按裁定先认一件事：上一轮裁定 2 用「扩豁免」解决了症状，代价是让一条判据多出一个允许清单的形状。任务 3 第 4 步的读数改成花括号形态 —— `docs/kairos/{charters,specs,plans}`，与手写源同形，并写明 `docs/kairos/charters` 在树上任何形态里都不存在、照它去找会把正确的改动判成红 · ⑥ 的豁免回到**一处声明**（`types.ts#RENAMED_TYPES`）：`identity/__tests__/identity.test.ts#RETIRED_HEADER_WORDS` 改成从 `Object.keys(RENAMED_TYPES)` 派生、文件里不留退役词字面量，并加一正一反两条断言，规格不回填（它的三句话是对的，错的是那条臂），任务 4 的引擎侧残余验收与 `Objective` 同批改回一处 · 计划被删掉的 `v0.10` 行原样放回，撤回仍是 `v0.11` —— 被撤回的是产物，不是它的账 | Claude Opus 5（docs-fix 轮） |
| v0.18 | 2026-12-08 | 计划评审轮 15 的两条 findings 全数采纳（2 warn · 无 rejected），两条都按裁定改写落法：任务 3 第 6 步与验收的零读数去掉字面的 `\*` —— 改成 `rg -n 'overalls\|-overall\.md' packages/cdd-engine/src`，并写明这条读数覆盖目录名与后缀两者、`*` 是散文里的通配符不是文件名字符，带上 `\*` 的谓词只看得到 `PathShape#isPattern` 一处、看不见 `PathShape#pathOf` 那条注释（删了一处、留下两处的树照样判绿）· 裁定 2：charter 的 `v6.2` 行已在 `552863eb` 原样放回，计划侧不改 —— 它引用的那句规格现在成立；本行同批记下那条规则：一条「已回填」的句子，必须在写下它的同一批提交里有一条它指向的改动，否则它是承诺，不是记录 | Claude Opus 5（docs-fix 轮） |
| v0.19 | 2026-12-08 | 计划评审轮 15 的第二次尝试（第一次改的字节已由编排者单独提交，本轮派发基线已含它）：本轮只改第一次尝试那句理由里的一处事实错误 —— 它说旧读数「只看得到 `shape-rules.ts#PathShape#isPattern` 那一处」，而旧读数的第一支（`overalls`）本来就命得中 `closure.ts#docRootNamesOf` 与 `invariants.ts#LinkTargetShape` 的目录名行；盲的是第二支。改成「第二支要求一个字面的星号紧贴 `-`，所以只命中 `PathShape#isPattern` 那个举成例子的后缀」，同句补上第一支命得中目录名行。两处读数的谓词与验收行逐字未动 | Claude Opus 5（docs-fix 轮） |
| v0.20 | 2026-12-08 | **W3 波评审轮 1 的计划侧处置**：T4 的 `Files` 补上两条 changeset（它们此前**不在任何任务的写面里**），第 7 步从「只核」改成「**补迁移段**」—— 引擎那条要声明目录与后缀的迁移（W3 落地）与 `## Deviations` 表头的迁移（W1 落地）。原始两条只写了类型词，根与后缀的迁移无声落地。 | Claude Opus 5（编排者） |
| v0.21 | 2026-12-08 | 计划评审轮 16 的一条 finding 采纳（0 blocker · 1 warn，无 rejected）：T4 第 6 步与验收的 `AGENTS.md` 读数从两条各覆盖一半的读数（`rg 'docs/kairos/overalls' AGENTS.md` 与 `rg 'overalls' AGENTS.md`）收成**一条并集谓词**（同一个正则里放 `overalls` 与 `-overall\.md` 两支，与任务 3 那一行同形；命令原文写在 T4 第 6 步的 checkable 里） —— 两条旧读数都不含文件名后缀：一个只改目录就收手的执行者留下 `docs/kairos/charters/2026-10-10-engine-doc-tooling-overall.md`，两条都 exit 1，而这条 checkable 自己报绿。第 6 步的工作项同批写明 `AGENTS.md` 的四处出现（layout 行 · 两处带文件名的路径引用 · 花括号根表），并写明复数支存在的理由就是花括号形态里 `overalls` 不以 `docs/kairos/overalls` 出现。**两条都不含某个形态的读数，不是「两条读数」，是一条读数的两半** —— 第 15 轮在任务 3 上判过同一族（字面的 `\*` 看不见 `-overall.md`），第 16 轮在任务 4 上再犯，两次都是「谓词比它声称的窄」；并集谓词是这一族唯一的解：把要覆盖的形态写进同一个正则，而不是写两条各覆盖一半的读数。 | Claude Opus 5（docs-fix 轮） |
| v0.22 | 2026-12-08 | 计划评审轮 16 的第二次尝试（第一次改的字节已由编排者提交为 `6f5a210b`，本轮派发基线已含它）：本轮复核并集谓词的两支落在今日树上的读法 —— 谓词命中四行（layout 行 · 两处带文件名的路径引用 · 花括号根表），在模拟「只改目录就收手」的树上则由文件名后缀那一支命中那两处路径引用，两支都用得上，a1 的落点成立。本轮只改第一次尝试那句理由里的一处事实错误：它写 `overall`「有四处出现、落在四行上」，而两处路径引用的每一行在目录名与文件名后缀上各带一个 `overall` 字节 —— 四行是真的、四处出现是假的；改成按行说四行，并写明每一行带两个拼法，理由才和它守护的那条读数对得上。谓词原文与验收行逐字未动 | Claude Opus 5（docs-fix 轮） |
| v0.23 | 2026-12-08 | **W4 波评审轮 1 的计划侧处置**：T4 的 `Files` 加 `.github/workflows/pr-validate.yml`，并把「挂进 PR 门」写进探针那一步 —— PR 门是**一个检查一个 job 的矩阵**，从不调用 `pnpm run validate`，所以只挂 `validate` 链的探针**在 CI 里从不执行**。 | Claude Opus 5（编排者） |
| v0.24 | 2026-12-08 | 计划评审轮 17 的一条 finding 采纳（0 blocker · 1 warn，无 rejected）：T4 第 4 步的 `checkable` 补三条读数、与 `.github/workflows/pr-validate.yml` 里的三处字节一一对应（`retired-words` job 键 · 它的 `command:` 指向唯一调用名 · 文件头那条 `check → job` 列表与 `jobs:` 键集互相覆盖），`Acceptance` 补同一行读数，`Produces` 补那条 job 与列表行 —— 此前那个文件只在 `Files` 里被声明，`package.json` 的两条事实在改动前就已成立，执行者加完条目即可收工、workflow 不动。同时把「编号表」改成它真正的形状（一段无编号的 `check → job` 列表）。并记下这一节的理由：`Files` 里的一行不是写面，写面是它被一条读数判过 | Claude Opus 5（docs-fix 轮） |
| v0.25 | 2026-12-08 | **P56 闭合**：四波全部落地（W1 `3de76bd4` · W2 `b9b3ebba` · W3 `5102170f` · W4 `7f2efa38`→`f9044591`），分支评审 1 轮 3 findings 落地。`pnpm run validate` exit 0 · `emit:check` fresh · `check:retired-words` 0。**计划线的终态**。 | Claude Opus 5（编排者） |
| v0.26 | 2026-12-08 | **追加 T5**（层 5，`DependsOn: 4`）：规格 v0.28 撤回探针与提示，于是计划加一块把它们从树上删净 —— 删完之后那个词在活面零出现，只剩提交历史。 | Claude Opus 5（编排者） |
| v0.27 | 2026-12-08 | 计划评审轮 18 的九条 findings 全数采纳（1 blocker · 8 warn，无 rejected）：`AGENTS.md` 作为探针的消费者字节载体补进任务 5 的 `Files` 并自成一步（`scripts/` 行 · `validate` 链与 job 句 · `Focused verification` 一行），零读数扩到它 · 两个测试文件的臂按站点点名，不再写「两条」 · `declare.ts` 的 `hintsRenames` 旗标连同它的 doc comment 与行上那格 `true` 一起删（D111） · changeset 开篇句的「refusal that names its replacement」半句进第 7 步的工作项与读数 · `rg -c` 的观察改成「无输出（exit 1）」—— 无命中时它什么都不印，六步原来写的是它印不出的那个数 · `## Constraints` 的「记录的写者只有一个」重述为「记录不在任何任务的写面内」，编排者收口要自落的三项（`#planChain` 的 charter-slug 臂差异 · charter 三行随 bump 回填 · 冻结块锚失指的差异节）写进下一条新约束 · 冻结块的 `Consumes` 里 §1.4 / §1.5 / §3.1 / §3.2 失指与 §1.3 / §4 错名一并记在那里（v0.28–v0.30 的节号重排所致，冻结块不改） · Task 5 的标题与 Objective 的「那个词在活面零出现」改成本块能交付的口径 —— 只剩任务 2 判为「留」的历史陈述与退役身份，`v0.26` 行保留原文（历史只增不改），订正记在本行 | Claude Opus 5（docs-fix 轮） |
