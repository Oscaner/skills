---
title: P56 overall → charter 改名 · 实现计划
doc-type: plan
date: 2026-12-08
slug: 2026-12-07-engine-doc-tooling-p56-design
base: develop
---

## Constraints

- **闭集只能一次改全** —— **这一相位之后**，`DOC_TYPE_VALUES` / `TARGET_TYPE_VALUES` 是字面 union 的唯一来源（`DocType = (typeof DOC_TYPE_VALUES)[number]`）；今天的树相反 —— 两个 union 手写、两个元组只是 `satisfies` 它们 —— 所以这一波的第一件事就是把形态翻过来。翻转之后，改成含 `charter` 的那一分钟起，全部编译点、夹具字符串、分支文件名、图源与 `schema get` 调用必须同批在树上，否则任何一道门都红。这不是可以拆波的选择，是类型系统的约束。
- **提交边界是波次，不是包** —— 一次提交可以同时落 `packages/cdd-engine/**`、`packages/kairos/**` 与 `scripts/**`（波 1 必然如此）；发布是收口时一次。
- **线格式三端同批** —— `INPUT_OVERALL` → `INPUT_CHARTER` 的 producer（引擎的单元表与提示字面）与 consumer（`scripts` 的两处 + 夹具 + 三份技能分支文件的副本）在同一个提交里；分期改的中间那一版，子代理会被指去读一个不存在的单元。
- **消费者面 purity** —— `packages/kairos/skills/**` 是 instruction document：不写程序史、不写相位号、不引引擎内部名。技能说读者能观察到的性质。
- **历史只增不改** —— 两份 `CHANGELOG.md` 里的 `overall` 不动；`docs/kairos/records/p56.md` 的注册链接与 `## 起因` 表是历史陈述，同样不动；`.changeset/` 加新条目，不改旧发布记录。
- **记录的写者只有一个** —— `docs/kairos/records/p56.md` 的 `## 散文残余` 由编排者在 W2 收口时做两件事：① 按锚定候选集写满清单；② **整段删掉该节自带的候选集推导**（连「本节唯一的写者」那行下的推导一起删，只留清单与首行 `candidate-anchor: b9d480e8`，候选集定义指向规格 §4 一行即可 —— 那一节的推导与 §4 有四处不同：① 它的减数写成「`docs/kairos/**` 整类」，而 §4 只排 `docs/kairos/{specs,plans,records}/**`（charter 不在减法里，由 §2.2 的表承接）· ③ 它多一句「消息字面量不在此列 —— 渲染给消费者的消息归散文面」，与 §1.5 相反（消息在名字面）· ⑤ 它多一类「已由 W1 改口的夹具字面量」，§4 不承载这一类 · 另有一处不在它的编号里：它没有版本锚，扫的是当天的工作树，而 §4 把成员固定在 `b9d480e8`。一份文档不能有两个候选集定义，所以那一节整段删掉，不是逐处改正）。两者都不在任何任务的写面内；实现轮的写权就是任务 `Files` 列出的路径。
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
- Modify: `docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md` —— 改 `doc-type:` 一行与它类型相关的自述（标题的 `Overall Spec` · `## Document scope` 的一处 `--type overall` 用法 · 闭集成员列表；`## Issue inventory` P56 行那个裸 `--type` 是保留的引用，不在这批里）；`## File paths` 行随目录移动归任务 3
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
- charter 的活字节**按类枚举改口，不数总数** —— **类型相关者随 W1**：front-matter 的 `doc-type: overall` · 标题的 `— Overall Spec` · `## Document scope` 的 `cdd review/fix --type overall` 用法 · 同一行里的 `*-overall.md → overall` 后缀映射与 `kairos 的 overall 变体` · Goal ② 的 `schema get <phase-spec|overall|plan>` 取值举例 · Non-goals 的 `DOC_TYPE_VALUES（overall · plan · phase-spec · single-spec）` 成员列表 · `Overall approval is not equivalent to any phase started` 的 GATE 行 · Maintenance 的 `回填本 overall` 一句；**自身的路径随 W3**（`## File paths` 的 `Overall` 行，归任务 3）；**历史引用明确留下、逐字不动 —— 单位是引用句，不是行** —— `## Constraints` 的 `P4（review-face overall 键）` · `## Issue inventory` 与 `## Phase inventory` 的 P56 两行 · `## Change history` 的 v6.1 行；**同一行上的活陈述随 W1** —— `## Constraints` 那一行的「引擎判不了 overall」是产品名，随替换测试改成 `charter`（同一行按句分属两波：引用句留、活句改） — checkable: `pnpm run validate` exit 0，且类型相关的每一行读作 `charter` / `--type charter` / 含 `charter` 的成员列表，四条引用句逐字未动、而 `## Constraints` 那一行的活句已读作 `charter` —— 判据是替换测试：产品名换成 `charter` 仍指同一件东西就改，过去相位的编号引用与已闭合的历史陈述就留。本清单按规格 §2.2 的表逐行对，九行各属其节：类型相关的活字随 W1、`## File paths` 那一行随 W3。理由：一份文档在教消费者一个升级后的 CLI 会拒绝的值，比代码里的同一个词更硬 —— 而 `docs/kairos/**` 不在任何探针的 scope 里，没有任务认领它就会连同全部绿灯一起留下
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
把机械面之外的 `overall` 逐句判完：判据是替换测试（换成 `charter` 是否仍指同一件东西），候选集是 `git grep -in overall b9d480e8 -- <scope>` 的行集减规格 §4 的五类，成员固定在分叉点 `b9d480e8`（本分支与 `develop` 的合并基），不随工作树变化 —— 本波每改一句，那一行就不再命中，所以按今天的工作树复算只剩被留下的行；本块分两件，各带自己的判据：**a 件 · 注释** —— 写面是 §4 减法剩下的注释行（剥注释即散文），逐行判、清单落记录；**b 件 · 消息与帮助字面量** —— 写面是一份枚举表（`invariants.ts` 的四个消息家 · `declare.ts` · `surface/words/words.ts#route.docType` · `docs/skeleton/assembler.ts` 的 `program: "<overall-slug>"` 占位串），四处家；`templates.ts` 在这一面是空集 —— 它今天没有一条把 `overall` 当文档类型词渲染的消息字面量，它的 `overall` 只有 `INPUT_OVERALL` 这一 token 面（随 W4）与行键、类型字面量（随 W1），所以它不进 b 件的表。改完由 ⑥ 在 W4 判，本波不声称零命中。两件的判据不同：a 件按锚定候选集逐行读（没有机械谓词的句子只能逐句判），b 件按枚举表逐处改（消息字面量没有「无主」的余地 —— 枚举表就是它的归属）。清单落那份记录的 `## 散文残余`（那一节只覆盖**注释**与技能散文 —— 消息字面量的判据是 ⑥ 的代码 token 层，不进清单），写者是编排者在 W2 收口时；本波产出的是**判断**，不是那个文件 —— 记录不在任何任务的写面内。

候选集里**不属于本块的成员按类点名，逐类指归属**，剩下的才是本块的写面：README 家族六份与 `AGENTS.md`（任务 4 的字节）· 图源 `docs/diagrams/src/**`（`architecture.*.json` 的根表随任务 3，`journey.*.json` 与 `next-loop.*.json` 的 `--type` 词表与交接词随任务 1）· 本程序的 charter 文档 `docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md`（类型相关的活字随任务 1，`## File paths` 行随任务 3，逐行归属即规格 §2.2 的那张表）· `package.json` 与 `.github/workflows/release.yml` 的 `schema get overall` 调用（随任务 1）· `packages/cdd-engine/vitest.config.ts` 的注释行 —— **属本块自己**，它是同一类散文句子，只是不住在 `src` 下，所以进本块的 `Files`。加上本块承接的候选行，这几类就是锚定集合落在 `src`、`packages/kairos/**`、`scripts/**` 之外的全部成员：没有一行既不进本块的写面、又不进上述某一类的归属，所以没有一行被留在无主处。

#### Files
- Other: `packages/cdd-engine/src/` —— 只改注释与消息字面量，代码 token 由任务 1 改
- Modify: `packages/cdd-engine/vitest.config.ts` —— 包根的一条注释（与 `src` 的注释同一类句子，只是不在 `src` 下；块外无主，所以由本块承接）
- Modify: `packages/kairos/skills/` —— 技能散文逐句判
- Modify: `packages/kairos/tests/` —— 测试文件的注释与退役技能名（这个 scope 不在任务 1 的名字面里）
- Modify: `scripts/` —— 注释行

#### Consumes
- 规格 §4 的候选集定义与替换测试判据
- 候选集锚点 `b9d480e8` —— 规格 §4 的减法读的那个提交，本块每一行都按它上面的行算，不按收口那天的工作树
- `docs/kairos/records/p56.md#量的读数` 的口径（读数不在此重算；那份记录是读取面，不是写面）

#### Produces
- **a 件** 散文候选集的逐行判定：每一行一句理由（改 / 留），交编排者回填那份记录的 `## 散文残余`（那一节只覆盖**注释**与技能散文；消息字面量的判据是 ⑥，不进清单）；候选集里不属于本块的每一类各有一次归属陈说（README 家族与 `AGENTS.md` · 图源 · 本程序的 charter 文档 · `package.json` 与 `.github/workflows/release.yml` 的 `schema get overall`），`packages/cdd-engine/vitest.config.ts` 的注释行归本块
- **b 件** 引擎消息与帮助字面量改口后的字节，外加技能散文改口后的字节
- 记录的一次删除指令：编排者在 W2 收口时写满清单，**并整段删掉该节自带的候选集推导**（那一节的推导与 §4 有四处不同：① 它的减数写成「`docs/kairos/**` 整类」，而 §4 只排 `docs/kairos/{specs,plans,records}/**` · ③ 它多一句「消息字面量不在此列 —— 渲染给消费者的消息归散文面」，与 §1.5 相反 · ⑤ 它多一类「已由 W1 改口的夹具字面量」，§4 不承载 · 另有一处不在它的编号里：它没有版本锚，扫的是当天的工作树，而 §4 把成员固定在 `b9d480e8`；这正是规格点名的第二定义）；本块交出的是判断与那句删除指令，不是记录本身

#### Steps
- **a 件 · 注释** —— 按锚点（`b9d480e8`）复算候选集 —— 读的是那个提交上的行，不是今天的工作树 —— 再按 §4 的五步减法逐行判，改产品名、留英文形容词 — checkable: 候选集的每一行都有一句理由（改 / 留），或一条归属（README 家族与 `AGENTS.md` → 任务 4 · 图源 → 任务 1 与任务 3 · 本程序的 charter 文档 → 任务 1 与任务 3 · `package.json` 与 `.github/workflows/release.yml` 的 `schema get overall` → 任务 1 · `vitest.config.ts` → 本块）；没有一行既不进候选集也不进某一类减数，也没有一行落在候选集里而既无理由又无归属
- **b 件 · 消息与帮助字面量** —— 枚举表（本件不声称零命中，由 ⑥ 在 W4 判）：`packages/cdd-engine/src/docs/judging/invariants.ts`（四个消息家 —— `LinkTargetShape` 那条 bare-relative-path 拒绝消息 · `SlugRefInvariant` 的两条 slug-ref 消息（一条说引用指不到 on-disk 的文档、一条给出 `slug:` 的写法）· `CrossDocChainInvariant#overallChain` 的 Phase-inventory 消息 · 同一类的 `#planChain` identity 消息（它枚举 `overall` / phase-spec / single-spec 三种 doc-type）；`#overallCrosslinks` 在这一面是空集 —— 它的四处该词全是代码 token（比较 · 注释 · 方法名 · `record(ctx, "overall")`），归 W1）· `packages/cdd-engine/src/surface/commands/declare.ts`（`--spec` 帮助与三条命令描述，由 `--help` 渲染）· `packages/cdd-engine/src/surface/words/words.ts#route.docType`（`doc-type: <overall|phase-spec|single-spec|plan>` 的拒绝消息，正文枚举合法值 —— 这一类里只按枚举表才命中的一处家，它不在任何「三份文件」的表里）· `packages/cdd-engine/src/surface/render/templates.ts`（**空集** —— 该文件今天没有一条把 `overall` 当文档类型词渲染的消息字面量；它的 `overall` 全在 `INPUT_OVERALL` 这一 token 面（`cell(...)` 与五行行内提示，随 W4）与行键、类型字面量里（`reviewShell("overall")` · `row("overall", …)` · `types: ["overall"]`，随 W1））· `packages/cdd-engine/src/docs/skeleton/assembler.ts` 的 `program: "<overall-slug>"`（`FRONT_MATTER_LINKS` 的占位串 —— 归本件，不归任务 1；任务 1 只收同文件的 `case "overall"` 代码 token） — checkable: `pnpm run validate` exit 0，且这些文件（`templates.ts` 之外）的 diff 只含注释与消息字面量（代码 token 那一层归任务 1）；`templates.ts` 不进这条判据 —— 它在 b 件是空集，而一条在零改动上照样判绿的 checkable 是假绿。`packages/cdd-engine/src/surface/words/words.ts#BoardWords#lines` 的键与值不在这份表里：它是手写字面量 union、**不能**从 `DocType` 派生（键里还有合并标签 `spec` 与节点词 `wave`），强制它同批改的是 `surface/render/board.ts#BoardView#labelOf` 的 `lines[kind]` 与同一函数里的 `kind === "overall"` 比较 —— 所以那一行归任务 1、不在本块的写面内，一个代码 token 只有一主。**这一类的判据是 ⑥**（`pnpm run check:retired-words` 的名字面），而探针到 W4 才落地 —— 所以本步只说「枚举表里的消息字面量已改」，不说「零命中」
- 技能散文逐句判：产品名改，英文形容词留 — checkable: `pnpm -C packages/kairos test` exit 0（含 skill-anatomy 的 heading 注册表）

#### Acceptance
- 散文候选集按锚点 `b9d480e8` 上的行逐行判定完毕：本块的每一行一句理由（改 / 留），不属于本块的成员逐类点名并指归属（README 家族与 `AGENTS.md` → 任务 4 · 图源 → 任务 1 与任务 3 · 本程序的 charter 文档 → 任务 1 与任务 3 · `package.json` 与 `.github/workflows/release.yml` 的 `schema get overall` → 任务 1；`vitest.config.ts` 的注释那一类归本块）；**W2 收口时**，编排者按本波判完的注释候选集写满 `docs/kairos/records/p56.md` 的 `## 散文残余`，首行写 `candidate-anchor: b9d480e8`，其后逐条按锚点上的行给结论，覆盖锚点全集（记录不在任何任务的 `Files` 里，写者是编排者）。探针转绿是 W4 的事、不是本波的验收条件 —— 消息字面量的红绿也由 ⑥ 在 W4 一并判
- **b 件**：枚举表里的消息与帮助字面量（`invariants.ts` 的四个消息家 · `declare.ts` · `surface/words/words.ts#route.docType` · `docs/skeleton/assembler.ts` 的 `program: "<overall-slug>"`）已改口，且这些文件（`templates.ts` 之外）的 diff 只含注释与消息字面量；`templates.ts` 在 b 件是空集，不进这条判据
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
- Modify: `packages/cdd-engine/src/docs/world.ts` · `packages/cdd-engine/src/docs/index.ts` · `packages/cdd-engine/src/docs/judging/closure.ts` · `packages/cdd-engine/src/docs/judging/invariants.ts` · `packages/cdd-engine/src/bin.ts` —— `roots.overalls` 的读取点，只改这一处属性名的读取；`closure.ts` 同时是 `DocRootPaths` 三键 interface 的家，那个属性名随根表同批
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts` · `packages/cdd-engine/src/docs/skeleton/__tests__/skeleton.test.ts` · `packages/cdd-engine/src/docs/identity/__tests__/identity.test.ts` · `packages/cdd-engine/src/run/advance/__tests__/advance.test.ts` · `packages/cdd-engine/src/run/advance/__tests__/reads.test.ts` · `packages/cdd-engine/src/run/dispatch/__tests__/dispatch.test.ts` —— `DocRootPaths` 的构造点与旧路径值的夹具：W1 时根键仍要求 `overalls`，改键即编译错误，所以只能由本波同批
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
- charter 的 `## File paths` 行随目录移动改口：路径改成 `charters/2026-10-10-engine-doc-tooling-charter.md`，同一行的 Artifact 标签 `Overall` 改成 `Charter` — checkable: `board --spec docs/kairos/charters/2026-10-10-engine-doc-tooling-charter.md` 找到 charter 并打印 `v6.1`，且该路径在 `git ls-files` 里。理由：一份文档指向一条已被删除的路径，比代码里的同一个词更硬 —— `docs/kairos/**` 不在任何探针的 scope 里，没有任务认领就会连同全部绿灯一起留下
- 图源的根表（`docs/kairos/{overalls,specs,plans}`）改词，然后 `pnpm run emit` — checkable: `pnpm run emit:check` 报 fresh，且渲染后的 HTML 里出现 `docs/kairos/charters`
- 技能散文与技能分支文件里指向旧路径的引用改口（活面指令，读者据此找文件） — checkable: 两条读数并写、都要无输出（exit 1）：`rg 'docs/kairos/overalls' packages/kairos/skills` 与 `rg '\*-overall\.md' packages/kairos/skills` —— 后者管后缀：只把目录名换成 `charters`、留着 `*-overall.md` 的那一半会让前者变绿，而 W3 之后树上没有任何 `*-<退役词>.md`（同一条路径读数的另一处自己要求为空），半改的那一半没有第二道门。**记录不进任何 checkable**：`docs/kairos/records/p56.md` 的注册链接与 `## 起因` 表里的旧路径是**历史陈述**（`## 起因` 那一行写的正是「目录根 overalls → charters」这件待改的事本身），要求它无输出等于改写历史，与 §2.2 的「明确不改」和 Constraints 的「历史只增不改」直接冲突 —— 记录的词由编排者在收口时按历史面处理，不在本波的写面内

#### Acceptance
- `pnpm run validate` exit 0
- `pnpm run emit:check` 报 fresh
- `node packages/cdd-engine/src/bin.ts board --spec docs/kairos/charters/2026-10-10-engine-doc-tooling-charter.md` 找到 charter 并打印 `v6.1`
- `git ls-files '*-overall.md'` 输出为空

#### DependsOn
1, 2

### Task 4: token 面与探针 —— 线格式三端同批，六条断言常驻

#### Objective
把 `INPUT_OVERALL` 改成 `INPUT_CHARTER`，三端同批：producer（引擎的单元表 + 三处 `cell(...)` + 五行行内提示）、consumer（`scripts/monitor-dispatch.ts` 的单元表与七处夹具、三份技能分支文件的 token 副本）。同时落 `check:retired-words` 的六条断言（①–⑤ 读命名源，⑥ 读代码 token 层、豁免 `RENAMED_TYPES` 自己的那一行），并把 engine 与 kairos 的同版本升级写进规格点名的三处与根 README 的那一句链。

#### Files
- Modify: `packages/cdd-engine/src/run/dispatch/values.ts`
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
- Create: `.changeset/p56-overall-to-charter.md`

#### Consumes
- 规格 §2.4 的三端清单与 §3.1 的六条断言与 §3.2 的「只读命名源」
- 规格 §2.4 的三个 lockstep 落点与根 README 的那一句链
- `packages/cdd-engine/src/run/dispatch/values.ts#PATH_CELLS` —— ④ 的源是整张表（十个单元，谓词是 `INPUT_<大写>` 缺席）；`anchor: "document"` 的子集是 `scripts/monitor-dispatch.ts` 派生消费者的规则（第 2 步），不是探针的源

#### Produces
- `values.ts#PATH_CELLS` 的单元 `INPUT_CHARTER` 与 `templates.ts` 的对应提示字面
- `scripts/lib/retired-words.ts` 的 `run()`（六条断言，接记录 · 文件名单 · scope 根三个参数）与包着它的 `scripts/run.ts` 子命令，加 `package.json#scripts` 的 `check:retired-words` 条目（并挂进 `validate` 链）
- lockstep 句的三个家（`packages/kairos/README.md` 的 `## Installation` · 其中文镜像 · `.changeset/README.md` 的第十条约束）与根 `README.md` 指向它的那一句链

#### Steps
- 引擎侧十处改词：`PATH_CELLS` 的单元 · `run/dispatch/values.ts` 的 composer 单元映射里那一格键名 `INPUT_OVERALL: DispatchValues.#inputOverall(...)`（同一行的 `#inputOverall` 是任务 1 改的标识符，这一格**键名**归本波）· 三处 `cell("INPUT_OVERALL", …)` · 五行行内提示（`fix` 行 · `may.amend` 行 · `docs-fix` 行 · `PROGRAM_CHARTER_CLAUSE` · `CODE_CRITERIA`）；判据是 `rg INPUT_OVERALL packages/cdd-engine/src` 无输出（exit 1），枚举只作指引 — checkable: `rg INPUT_OVERALL packages/cdd-engine/src` 无输出（exit 1）
- 消费者侧：`scripts/monitor-dispatch.ts#PATH_CELLS` 改成从引擎的 `PATH_CELLS` 取 `anchor: "document"` 的子集（那张表十项、document 三项；不是 `Object.keys` 的全部十项）、**七处夹具改词**（一件 `it` 标题 · 两条注释 · `token === "INPUT_OVERALL"` 的定向查格与紧邻的 `overall?.state` 断言 · `const OVERALL` 的夹具路径串 · `[PLAN, SPEC, OVERALL]` 的循环；声明名、局部量与路径串都按保持词位改）—— 规格 §2.4 的「四处」是 `INPUT_OVERALL` 的口径（只数 `INPUT_OVERALL` 那几行），本步的七处是整份文件的退役词口径，两个 scope，不是两个数；三份技能分支文件的 token 副本改词 — checkable: `pnpm run check:retired-words` exit 0（本波第 3 步新建的探针，scope 含 `scripts`；它一次判完这七处与引擎侧的十处，不靠一次手写的 `rg` 枚举）
- 新增探针（唯一调用名 `pnpm run check:retired-words`，实现在 `scripts/lib/retired-words.ts`，`scripts/run.ts` 的 `check-retired-words` 子命令只是它的薄入口）：①–⑤ 各读一个命名源（`DOC_TYPE_VALUES` · `TARGET_TYPE_VALUES` · `DOC_ROOT_KEYS` 的键与 `DOC_ROOT_SEGMENTS` 的值 · `values.ts#PATH_CELLS` 里以 `INPUT_` 开头的单元 · `git ls-files '*-<退役词>.md'`），⑥ 剥注释后扫 `packages/cdd-engine/src` 与 `scripts` 的代码 token 并为 0（豁免 `types.ts#RENAMED_TYPES` 的那一行） — checkable: `node scripts/run.ts check-retired-words` exit 0，且逐条注入按期望集 `{①…⑥}` 全红 —— ① ② ③ ④ 的红臂是往 `RENAMED_TYPES` 加一行 `plan: "phase-spec"`（记录的值同时撞两个闭集、两个根源与 `INPUT_PLAN`）；⑤ 的红臂是注入一个中性 slug 的 `docs/kairos/plans/…-plan.md` 文件名（今天的树上一个也没有，所以种子只动记录时它保持绿）—— ⑤ 的源是 `git ls-files` 这条**已跟踪文件**查询，所以 `scripts/lib/retired-words.ts` 的 `run()` 接三个注入面：记录 · 文件名单 · scope 根；⑤ 的红臂走**注入的文件名单**、不碰真实索引（照字面实现成一次 `git ls-files` 调用的人，要落这条红臂只能往真实索引里 `git add` 一个夹具），`scripts/run.ts` 的薄子命令传真实值（`git ls-files` 的结果）；⑥ 的红臂**从记录取值拼词**：测试读 `Object.keys(RENAMED_TYPES)` 拼出旧词，把一个 `const <旧词> = 1` 的临时文件连同它的 scope 根（一个临时目录）注入 ⑥ —— 测试自身不字面写旧词，规格 §3.1 已把这条形式写死：「为 ⑥ 提供红臂的测试从记录取值（`Object.keys(RENAMED_TYPES)`），不字面写旧词，所以它们不落进这一面」。⑥ 的 scope 含 `scripts`、谓词数的是字面量，而测试自己就住在 `scripts/__tests__/retired-words.test.ts` —— 一个手写且带类型标注的字面量落在被扫范围里，⑥ 会在自己的测试上永远红，本段头一条验收就永远不可能 exit 0。六条各要一次命中，不是「至少一条红」
- 在 `package.json#scripts` 加 `check:retired-words` 条目（`node scripts/run.ts check-retired-words`），并挂进 `validate` 链（与 `check:no-bare-functions` 并列） — checkable: `package.json#scripts` 里有 `check:retired-words` 条目，且 `validate` 的链上按名字引用它（两条结构性判定，读文件即可核）；`pnpm run check:retired-words` exit 0
- 各份 README 与 `AGENTS.md` 的 `overall` 逐处改口（engine README 的文档类型表 · `AGENTS.md` 的 layout 行、两处 `docs/kairos/overalls/…` 路径引用与 `docs/kairos/{overalls,specs,plans}` 那条花括号形式）—— **`AGENTS.md` 里的这个复数形有两种形状，读数要两条才看得全**。lockstep 句写在 `packages/kairos/README.md` 的 `## Installation` 与它的中文镜像 `packages/kairos/README.zh-CN.md`；根 `README.md` 的 `### What gets installed` 只回答「装什么」，所以它只加一句指向 kairos `## Installation` 的链，`README.zh-CN.md` 手写同一句链的镜像；`.changeset/README.md` 补第十条约束，并把该节**导语行**里的 `Six` 改成 `Ten`（`Six hard-won wiring constraints` 那一句；标题 `## Release wiring essentials (…)` 里没有数字。一句数字订正，不新增结构）；`AGENTS.md` 的 `six hard-won` 同批改成 `ten hard-won`（或改成不带数字的指针）—— 两份消费者面文档同批同数，一个说 Ten 一个说 six 正是让它们开始分家的那一刀，而 `AGENTS.md` 恰在本任务的 `Files` 里 — checkable: 词面 `rg -w overall README.md README.zh-CN.md packages/*/README*.md` 无输出（exit 1）；`AGENTS.md` 按路径读数判**两条并写**：`rg 'docs/kairos/overalls' AGENTS.md` 与 `rg 'overalls' AGENTS.md`，两条都要无输出（exit 1）—— 后者抓 `docs/kairos/{overalls,specs,plans}` 那条花括号展开里的裸复数：`overalls` 在那里不以子串 `docs/kairos/overalls` 出现，只判前者会让一条 W3 之后已不存在的路径留在消费者面上，而这条 checkable 自己报绿；README 家族的路径面也按同一条读数判一次：`rg 'docs/kairos/overalls' README.md README.zh-CN.md packages/*/README*.md` 无输出（exit 1）—— 那几份今天没有复数路径，所以它在本次是把守：下一份镜像若写回旧根，这条读数才红。`-w overall` 看不见复数路径（`s` 紧跟其后），所以 `AGENTS.md` 按路径读数判，与任务 3 的路径读数同形；两条套件各自**单独写、不互相声称包含**：`pnpm -C packages/kairos test` exit 0（`MIRROR_PAIRS` 住在 `packages/kairos/tests/presentation-surface.test.ts`，正是这条命令的项目）与 `pnpm exec vitest run scripts/__tests__/` exit 0（根项目只覆盖 `scripts/**/__tests__/**`，跑不到 `presentation-surface.test.ts`）
- 两个包各一条 minor changeset — checkable: `pnpm exec changeset status` 列出 cdd-engine 与 kairos 的 minor

#### Acceptance
- `pnpm run check:retired-words` exit 0 —— 六条断言的唯一出口，范围与排除由它内部给出，不由命令行现场发明
- `pnpm run validate` exit 0
- `pnpm run emit:check` 报 fresh
- 引擎侧：`rg -in overall packages/cdd-engine/src`（不分大小写，三种拼法 `Overall` · `OVERALL` · `overall` 同属一类）的残余只剩 `types.ts#RENAMED_TYPES` 的声明与任务 2 判为不改的注释，其余为 0（`INPUT_OVERALL` 与消息字面量已在前两步走完）—— 一条可读的判断；**不写**「全仓 `rg … 无输出」那种只能靠现场发明的排除集才变绿的验收
- 技能侧：`rg 'docs/kairos/overalls' packages/kairos/skills` 与 `rg '\*-overall\.md' packages/kairos/skills` 两条读数均无输出（exit 1）—— 目录名与后缀是两条读数，一条绿另一条仍红
- `AGENTS.md` 的两条路径读数（`rg 'docs/kairos/overalls' AGENTS.md` 与 `rg 'overalls' AGENTS.md`）均无输出，且 `pnpm -C packages/kairos test` exit 0（`MIRROR_PAIRS` 所在的项目）与 `pnpm exec vitest run scripts/__tests__/` exit 0 各自单独报绿
- `packages/kairos/README.md` 的 `## Installation` · 它的中文镜像 · `.changeset/README.md` 各有一句写死 engine 与 kairos 必须同版本升级，中英成对；根 `README.md` 与它的中文镜像各有一句指向 kairos `## Installation` 的链
- `.changeset/README.md` 导语行的数与 `AGENTS.md` 的 `hard-won` 那一句同批一致（两份文档把同一张列表读成十条）
- `pnpm exec changeset status` 列出两个包的 minor

#### DependsOn
1, 2, 3

### Task 5: cdd-spec-writer —— 把「断言的形状」升级成「断言的来源」

#### Objective
P56 的 161 条 findings 全部是命令可证的，所以规格线最贵的一类缺陷不是「写错了」，是「断言没有来源」：`claim shape` 三条（`pin` · `count` · `narrative`）规定了一句关于树的断言该**长什么样**，却没有规定它**怎么产生**。于是形似而无所出的句子可以过每一条现有规则。这一步把三条写作约定升级成一条产生规则，并把 `author-spec` 的读程序写成一步 census。**不新增节点、不改 heading** —— 全是既有节的正文句。

#### Files
- Modify: `packages/kairos/skills/cdd-spec-writer/SKILL.md`

#### Consumes
- `docs/kairos/records/p56-review-rounds.md` 的「决定性读数」与「缺的一句」两节（读数的唯一家；本任务引用它，不重写数字）
- `packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY` 的 heading 注册表（本任务不得新增 heading）

#### Produces
- `cdd-spec-writer` 的 `claim shape` 段新增一句 `Produce before you assert` 与其两处从句（`count` 的「列全或者不数」· `checkable` 的「给出让它红的输入」）
- `cdd-spec-writer#author-spec` 的 `Do` 新增一句 claims census

#### Steps
- 在 `state the condition, never a snapshot of today's tree` 那段前加一句英文 `Produce before you assert.`（四句：claim 的范围 · 命令是证人 · 附不上命令的断言是 snapshot · snapshot 两份文档都不收），不带任何引擎内部名 — checkable: `rg -c "Produce before you assert" packages/kairos/skills/cdd-spec-writer/SKILL.md` 输出 1
- `count` 那一条加一句「a total beside an enumeration you also write is the one number you cannot keep true — enumerate, or do not count」 — checkable: `rg -c "enumerate, or do not count" packages/kairos/skills/cdd-spec-writer/SKILL.md` 输出 1
- `narrative` 之后加一条 `checkable` 从句：「every checkable states the input that makes it red as well as the state that makes it green — a checkable whose red arm cannot be produced is not a criterion」 — checkable: `rg -c "red arm cannot be produced" packages/kairos/skills/cdd-spec-writer/SKILL.md` 输出 1
- `author-spec` 的 `Do` 加一步 census：「before the first review round, enumerate every claim the document makes about the tree — a symbol, a path, a count, a closed set's member, a file's existence — and attach to each the command that produced it; a claim with no command is either removed or rewritten as a condition」 — checkable: `rg -c "enumerate every claim the document makes about the tree" packages/kairos/skills/cdd-spec-writer/SKILL.md` 输出 1
- 跑消费者面两道门 — checkable: `pnpm -C packages/kairos test` exit 0（`skill-anatomy` 不因新增句子失败；`grep-sweep-regression` 的内部名计数仍为 0）

#### Acceptance
- `git diff --stat -- packages/kairos/skills/cdd-spec-writer/SKILL.md` 只有正文行增删，**没有 `^#` 行的增删**（`git diff -U0 … | rg '^[+-]#'` 输出为空）
- `pnpm -C packages/kairos test` exit 0
- `pnpm run validate` exit 0
- 新加的四句里不含任何引擎内部名（`grep-sweep-regression` 判之）

#### DependsOn
4

### Task 6: cdd-plan —— 读面的归属与同一条产生规则

#### Objective
计划线的两条规则缺在措辞里：一条 checkable 读到的字节可能不在任何波的 `Files` 里（P56 计划线为此付了四轮），而计划侧的读数同样没有「先跑再写」的来源规则。这一步把两条补进 `cdd-plan`，并把 census 写进 `author-plan`。同样**不新增节点、不改 heading**。

#### Files
- Modify: `packages/kairos/skills/cdd-plan/SKILL.md`

#### Consumes
- `docs/kairos/records/p56-review-rounds.md` 的「缺的一句」与「三句次高杠杆」
- `packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY` 的 heading 注册表

#### Produces
- `cdd-plan` 的 `Citations` 段新增两条：「every byte a reading reads must fall inside some wave's Files」与 `Produce before you assert` 同句
- `cdd-plan#author-plan` 的 `Do` 新增一句 claims census（计划侧版本）

#### Steps
- `Citations` 段加一条：「every byte a reading reads must fall inside some wave's `Files` — a reading that spans a surface no block owns cannot go green in the wave that owns it」 — checkable: `rg -c "a surface no block owns" packages/kairos/skills/cdd-plan/SKILL.md` 输出 1
- 同段加一条 `Produce before you assert` 的计划侧版本（读数先跑、命令是证人、附不上命令的读数不写） — checkable: `rg -c "Produce before you assert" packages/kairos/skills/cdd-plan/SKILL.md` 输出 1
- `author-plan` 的 `Do` 加一步 census：把每一处「树上的事实」列出来、逐条附产生它的命令 — checkable: `rg -c "attach to each the command that produced it" packages/kairos/skills/cdd-plan/SKILL.md` 输出至少 1
- 跑两道门 — checkable: `pnpm -C packages/kairos test` exit 0

#### Acceptance
- `git diff -U0 -- packages/kairos/skills/cdd-plan/SKILL.md | rg '^[+-]#'` 输出为空（无 heading 变更）
- `pnpm -C packages/kairos test` exit 0
- `pnpm run validate` exit 0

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
