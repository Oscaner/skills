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
- **记录的写者只有一个** —— `docs/kairos/records/p56.md` 的 `## 散文残余` 由编排者在 W2 收口时写满，不在任何任务的写面内；实现轮的写权就是任务 `Files` 列出的路径。
- **探针只有一个调用名** —— `pnpm run check:retired-words`（`package.json#scripts` 的条目）是唯一的调用名，实现在 `scripts/run.ts check-retired-words` 子命令。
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
- Modify: `packages/cdd-engine/src/docs/identity/__tests__/identity.test.ts` · `packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts` · `packages/cdd-engine/src/run/advance/__tests__/advance.test.ts` —— 四条新臂的宿主
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts` · `packages/cdd-engine/src/docs/skeleton/__tests__/skeleton.test.ts` · `packages/cdd-engine/src/__tests__/phase-order.test.ts` · `packages/cdd-engine/src/__tests__/smoke.integration.test.ts` · `packages/cdd-engine/src/run/advance/__tests__/reads.test.ts` —— 另外五份夹具字符串
- Create: `packages/kairos/skills/cdd-docs-review/branches/charter.md`
- Delete: `packages/kairos/skills/cdd-docs-review/branches/overall.md`
- Modify: `docs/diagrams/src/`
- Modify: `package.json` —— `check:dist-smoke` 的两次 `schema get`
- Modify: `.github/workflows/release.yml` —— 发布前置门的第三次 `schema get`
- Modify: `docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md` —— 只改 `doc-type:` 一行；目录与文件名的移动归任务 3
- Modify: `scripts/__tests__/journey-twin.test.ts`

#### Consumes
- 规格 §1.3 的成员集样本表（哪一处是编译错误、哪一处是静默漂移）
- 规格 §1.4 的六→五折叠映射与 §1.1 的 `RENAMED_TYPES` 值域（`Readonly<Record<string, DocType>>`）
- 规格 §1.2 的五形态派生表与 §1.5 的名字面判据（先剥注释、再判代码 token；scope 是 `packages/cdd-engine/src`）
- 规格 §2.1 的三格拒绝面与 §2.2 的 `doc-type:` 集（doc world 的那一份与六份夹具）
- `packages/cdd-engine/src/docs/identity/types.ts#DOC_TYPE_VALUES` 与 `#TARGET_TYPE_VALUES` —— 改写的入口

#### Produces
- `types.ts#DocType` / `#TargetType` —— 从元组派生，各只有一条右式
- `types.ts#RENAMED_TYPES` —— 一行 `overall: "charter"`，退役词唯一的手写处
- `criteria.ts#ReviewKind` —— `Exclude<TargetType, "phase-spec" | "single-spec"> | "spec"`
- 四条新臂：`DeclaredRegistries` 的闭集外键 · `SCHEMA_PRIMARY_KEYS` 的取值 · `REQUIRED_GROUPS` 的双向取值 · board 的 charter 行取 program seat

#### Steps
- 交换两个元组的成员（`overall` → `charter`），把两个 union 改成从元组派生，删掉 `DocType` 的 `Exclude` 右式、保留 `DOC_TYPE_VALUES satisfies readonly TargetType[]` — checkable: `pnpm exec tsc --noEmit -p packages/cdd-engine` 在补齐编译点后 exit 0，且 `types.ts` 里 `DocType` 只出现一条赋值右式
- `ReviewKind` 改折叠派生，`REVIEW_CODE_KINDS` / `CodeReviewKind` / `isCodeReviewKind` 零改动（它们只含 `wave` / `branch`） — checkable: `criteria.ts#ReviewKind` 是派生式，`REVIEW_CODE_KINDS` 的 diff 为空
- 逐处编译点改词：`types.ts#DeclaredRegistries` 改 `Readonly<Record<DocType, ElementRegistry>>`（键集从闭集派生、与 `DOC_FACES` 一样不可写）；`surface/commands/declare.ts#SCHEMA_TYPE_KEYS` 手改写 `charter`（保留 `phaseSpec` 别名）；同文件 `#REQUIRED_GROUPS` 内层键保持 `string` 只改词；`docs/judging/closure.ts#IDENTITY_DOC_TYPES` 改 `new Set(DOC_TYPE_VALUES.filter((type) => type !== "plan"))`；`env/process/host.ts#SLOT_WORDS` 改词 — checkable: `tsc` 对每一处都不再报错，且五处逐处写出守它的东西 —— `DeclaredRegistries` 由下一条新建的 `// @ts-expect-error` 臂守 · `SCHEMA_TYPE_KEYS` 由 `SCHEMA_PRIMARY_KEYS` 的取值断言守 · `REQUIRED_GROUPS` 由双向取值断言守 · `IDENTITY_DOC_TYPES` 由派生本身保证（取值与闭集同一表达式求出，没有第二条手写清单）· `SLOT_WORDS` 由两张派发表的行键与 `run/dispatch/frame-assembly.ts#REVIEW_SLOTS` / `#FIX_SLOTS` 的类型面赋值守
- 四条缺的臂各写一次，各自一条断言：`docs/identity/__tests__/identity.test.ts` 加一个闭集外没有的键的 `// @ts-expect-error` · `surface/commands/__tests__/commands.test.ts` 断言 `SCHEMA_PRIMARY_KEYS` 的成员等于 `DOC_TYPE_VALUES` · 同文件断言 `REQUIRED_GROUPS` 的内层键都在 `TARGET_TYPE_VALUES` 里且 `review` 与 `fix` 两行各覆盖全部目标类型 · `run/advance/__tests__/advance.test.ts` 把 `charterSeat` 夹具改成**非空** seat（有 rounds），再断言 board 的 charter 行取的就是 program seat — checkable: 四条臂在 `--type charter` 的改名态下红、改名后绿（`pnpm -C packages/cdd-engine exec vitest run src/docs/identity src/surface/commands src/run/advance` exit 0）
- `run/index.ts#Run#docLinesOf` 的 `word: "overall"` 与 `Run` 里 `line.word === "overall"` 两处活字面量改词 — checkable: `cdd board` 的 program 行仍取 program seat（不是节点台账）
- 删 `packages/cdd-engine/src/run/ledger/identity.ts#DOC_LINE_WORDS`（零读者） — checkable: `rg DOC_LINE_WORDS packages/cdd-engine/src` 无输出（exit 1）；规格与本计划以这个标识符为论述对象，它们仍在是正常的，不进判据
- 代码 token 改词：带前后缀的内部标识符按**保持词位**的替换（`Overall` → `Charter` · `OVERALL` → `CHARTER` · `overall` → `charter`，不重命名、不重排），**加裸词四类** —— `run/dispatch/values.ts` 的 `identity.type === "overall"` 比较操作数 · `run/index.ts` 的 `scene.type !== "overall"` 比较与 `line: "overall"` 字面量 · `bin.ts` 的 `ledger.rounds("overall")` / `carrierPathOf("overall", …)` / `observedArtifacts(["overall"])` · `run/advance/frame.ts#FrameScene` 的 `overall` 成员名 · `run/ledger/artifacts.ts#LINE_WORDS` 正则里 `overall` 那一支 —— **除** `INPUT_OVERALL` 单元（属任务 4）与渲染给消费者的消息字面量（属任务 2） — checkable: `rg -n overall packages/cdd-engine/src`（子串，`-w` 看不见 `INPUT_OVERALL`，因为 `_` 是词字符）的残余行逐行归入四类 —— `types.ts#RENAMED_TYPES` 的声明 · `INPUT_OVERALL` 单元（任务 4）· 渲染给消费者的消息字面量（任务 2）· 尚未逐句判过的注释（任务 2）—— 除这四类之外为 0；这是一条**可读的判断**，不是一个靠现场发明的排除集变绿的机械零。同批还要读三类在场者：引擎内**全部** `__tests__` 随闭集改口，不只有本任务点名的宿主机（`surface/render/__tests__/render.test.ts` 的 `for (const type of […, "overall"] as const)` 与 `docRow("overall")` 一类字面量、`docs/judging/__tests__/criteria.test.ts` 的 `reviewKindOf("overall")` 是编译错误，不是断言红；同一文件里 `Object.keys(counts)` 对 `TARGET_TYPE_VALUES` 的键集断言随元组改口）；改名成员的调用点按符号逐处读 —— `docs/judging/rules.ts` 的 `docTypes` 单元 · `docs/skeleton/assembler.ts` 的 `case "overall"` · `docs/identity/project.ts` 的 `#registries` 成员 · `run/advance/reads.ts` 的 `overallLink` · `run/advance/target-faces.ts` 与 `run/gate/preflight.ts` 的 `TargetType` 键表 · `run/advance/next.ts` 的 `Exclude<PipelineKey, …>` · `surface/render/preview.ts` 与 `surface/render/board.ts` 的 kind 比较 · `surface/words/words.ts#BoardWords#lines` 的键与值；根路径名 `roots.overalls` / `DocRootPaths` 不属本波，归任务 3
- `--type` 通道拒绝退役词并**命名新词**，取值从 `RENAMED_TYPES` 读出；hook 落在 `declare.ts#ARGV_CHANNEL.type` 那一行，不是共享的 `VALUE_SHAPES.enum` 形状 — checkable: `cdd review --type overall --dry-run` 印 `did you mean "charter"`；`cdd board --detail overall` 仍印 `must be one of brief | standard | full`
- 四张布局表（`env/process/host.ts#DISPATCH.review` · `#DISPATCH.fix` · `surface/render/templates.ts#REVIEW_VARIANTS` · `#REVIEW_SHELLS`）的行键随闭集改 — checkable: 四处对象字面量的键集与 `TARGET_TYPE_VALUES` 相同，`tsc` exit 0
- 六份夹具字符串与 charter 的 `doc-type: overall` → `charter` — checkable: `git grep -l 'doc-type: overall'` 只命中两份 CHANGELOG 与本相位自己的文档
- `branches/overall.md` 改名成 `branches/charter.md`（内容不变，标题词随类型词）。`packages/kairos/tests/self-review-obligations.test.ts` 不在本任务的 `Files` 里，因为它从 `DOC_TYPE_VALUES` 派生分支清单（`packages/kairos/tests/self-review-obligations.test.ts` 用 `DOC_TYPE_VALUES.map` 对上分支目录的 `<type>.md`）：分支文件随类型词改名之后，它自己无需改动 — checkable: `cdd-docs-review` 的分支文件集与 `DOC_TYPE_VALUES` 一一对应，`pnpm -C packages/kairos test` exit 0
- 图源的 `--type` 词表与流水线交接词改词，然后 `pnpm run emit` — checkable: `pnpm run emit:check` 报 fresh
- `journey-twin.test.ts` 的 `TYPE_WORDS` 改读引擎的 `TARGET_TYPE_VALUES`、删掉 `targetUnion()` 的正则腿、三处反向注入夹具改词 — checkable: `pnpm exec vitest run scripts/__tests__/journey-twin.test.ts` exit 0
- `check:dist-smoke` 的两次 `schema get overall` 与 `.github/workflows/release.yml` 的第三次改成 `charter` — checkable: `pnpm run check:dist-smoke` exit 0

#### Acceptance
- `pnpm run validate` exit 0（root · kairos · engine · tsc ×3 · dist-smoke · version-sync · no-bare-functions）
- `pnpm run emit:check` 报 fresh
- `node packages/cdd-engine/src/bin.ts board --spec docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md` 的 doc 行词是 `charter`
- `node packages/cdd-engine/src/bin.ts review --type charter --dry-run` 退出非零并印 `--spec required when --type charter`（无 `--spec` 时条件必填组未静默失效）
- `node packages/cdd-engine/src/bin.ts board --detail overall` 仍印 `must be one of brief | standard | full`（提示没有渗到别的 enum 通道）
- `git diff --stat` 显示 `packages/cdd-engine/CHANGELOG.md` 与 `packages/kairos/CHANGELOG.md` 为空

#### DependsOn
none

### Task 2: 散文本面 —— 注释与消息字面量逐句判

#### Objective
把机械面之外的 `overall` 逐句判完：判据是替换测试（换成 `charter` 是否仍指同一件东西），候选集是 `git grep -in overall` 的行集减规格 §4 的五类。这一波的范围是**注释**与**渲染给消费者的消息**——两者按语法分开（剥注释得代码 token，注释即散文），不按「消息 / 非消息」分（那没有机械谓词）。清单落那份记录的 `## 散文残余`，写者是编排者在 W2 收口时；本波产出的是**判断**，不是那个文件 —— 记录不在任何任务的写面内。

#### Files
- Other: `packages/cdd-engine/src/` —— 只改注释与消息字面量，代码 token 由任务 1 改
- Modify: `packages/kairos/skills/` —— 技能散文逐句判
- Modify: `packages/kairos/tests/` —— 测试文件的注释与退役技能名（这个 scope 不在任务 1 的名字面里）
- Modify: `scripts/` —— 注释行

#### Consumes
- 规格 §4 的候选集定义与替换测试判据
- `docs/kairos/records/p56.md#量的读数` 的口径（读数不在此重算；那份记录是读取面，不是写面）

#### Produces
- 散文候选集的逐行判定：每一行一句理由（改 / 留），交编排者回填那份记录的 `## 散文残余`
- 引擎消息字面量与技能散文改口后的字节

#### Steps
- 按 §4 的五步减法定出候选集，逐行判，改产品名、留英文形容词 — checkable: 逐行判定覆盖 `git grep -in overall` 减五类后的全集，每一行有一句理由（改 / 留），且没有一行既不进候选集也不进某一类减数
- 引擎的渲染消息（`docs/judging/invariants.ts` 的 `LinkTargetShape` 与 `#planChain` 拒绝消息正文里的旧 token 与旧类型名列表）改词 — checkable: `rg 'docs/kairos/overalls|overall / phase-spec' packages/cdd-engine/src` 无输出（exit 1）
- 技能散文逐句判：产品名改，英文形容词留 — checkable: `pnpm -C packages/kairos test` exit 0（含 skill-anatomy 的 heading 注册表）

#### Acceptance
- 散文候选集逐行判定完毕（每一行一句理由）；探针 `check:retired-words` 转绿之后，编排者按同一候选集写满那份记录的 `## 散文残余`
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
- Create: `docs/kairos/charters/2026-10-10-engine-doc-tooling-charter.md`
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
- 改 `DOC_ROOT_KEYS` / `DOC_ROOT_SEGMENTS` 与 `roots` 的属性名，全部读取点同批（`world.ts` · `closure.ts` 的 `DocRootPaths` 属性 · `invariants.ts` · `docs/index.ts` · `bin.ts`），并同批改六个夹具里的 `overalls:` 键与旧路径值（键在 `judging.test.ts` · `skeleton.test.ts` · `identity.test.ts`，旧路径值另在 `advance.test.ts` · `reads.test.ts` · `dispatch.test.ts`） — checkable: `rg 'roots\.overalls|DOC_ROOT_SEGMENTS\.overalls' packages/cdd-engine/src packages/kairos/skills` 无输出（exit 1），且 `rg -n 'overalls:' packages/cdd-engine/src` 无输出（exit 1）；规格、本计划与那份记录以它为题，仍在是正常的，不进判据
- `git mv docs/kairos/overalls docs/kairos/charters`，文件改名为 `…-charter.md` — checkable: `git ls-files '*-overall.md'` 为空（exit 0 且无输出）
- 图源的根表（`docs/kairos/{overalls,specs,plans}`）改词，然后 `pnpm run emit` — checkable: `pnpm run emit:check` 报 fresh，且渲染后的 HTML 里出现 `docs/kairos/charters`
- 技能散文与技能分支文件里指向旧路径的引用改口（活面指令，读者据此找文件） — checkable: `rg 'docs/kairos/overalls' packages/kairos/skills` 无输出（exit 1）。**记录不进任何 checkable**：`docs/kairos/records/p56.md` 的注册链接与 `## 起因` 表里的旧路径是**历史陈述**（`## 起因` 那一行写的正是「目录根 overalls → charters」这件待改的事本身），要求它无输出等于改写历史，与 §2.2 的「明确不改」和 Constraints 的「历史只增不改」直接冲突 —— 记录的词由编排者在收口时按历史面处理，不在本波的写面内

#### Acceptance
- `pnpm run validate` exit 0
- `pnpm run emit:check` 报 fresh
- `node packages/cdd-engine/src/bin.ts board --spec docs/kairos/charters/2026-10-10-engine-doc-tooling-charter.md` 找到 charter 并打印 `v6.1`
- `git ls-files '*-overall.md'` 输出为空

#### DependsOn
1, 2

### Task 4: token 面与探针 —— 线格式三端同批，六条断言常驻

#### Objective
把 `INPUT_OVERALL` 改成 `INPUT_CHARTER`，三端同批：producer（引擎的单元表 + 三处 `cell(...)` + 五行行内提示）、consumer（`scripts/monitor-dispatch.ts` 的单元表与四处夹具、三份技能分支文件的 token 副本）。同时落 `check:retired-words` 的六条断言（①–⑤ 读命名源，⑥ 读代码 token 层、豁免 `RENAMED_TYPES` 自己的那一行），并把 engine 与 kairos 的同版本升级写进规格点名的三处与根 README 的那一句链。

#### Files
- Modify: `packages/cdd-engine/src/run/dispatch/values.ts`
- Modify: `packages/cdd-engine/src/surface/render/templates.ts`
- Modify: `scripts/monitor-dispatch.ts`
- Modify: `scripts/__tests__/monitor-dispatch.test.ts`
- Modify: `packages/kairos/skills/cdd-docs-review/branches/`
- Modify: `scripts/run.ts`
- Create: `scripts/__tests__/retired-words.test.ts`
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
- `packages/cdd-engine/src/run/dispatch/values.ts#PATH_CELLS` 的十项，其中 `anchor: "document"` 的子集是三项

#### Produces
- `values.ts#PATH_CELLS` 的单元 `INPUT_CHARTER` 与 `templates.ts` 的对应提示字面
- `scripts/run.ts check-retired-words` 子命令与 `package.json#scripts` 的 `check:retired-words` 条目（并挂进 `validate` 链）
- lockstep 句的三个家（`packages/kairos/README.md` 的 `## Installation` · 其中文镜像 · `.changeset/README.md` 的第十条约束）与根 `README.md` 指向它的那一句链

#### Steps
- 引擎侧十处改词：`PATH_CELLS` 的单元 · `run/dispatch/values.ts` 的 composer 单元映射里那一格键名 `INPUT_OVERALL: DispatchValues.#inputOverall(...)`（同一行的 `#inputOverall` 是任务 1 改的标识符，这一格**键名**归本波）· 三处 `cell("INPUT_OVERALL", …)` · 五行行内提示（`fix` 行 · `may.amend` 行 · `docs-fix` 行 · `PROGRAM_CHARTER_CLAUSE` · `CODE_CRITERIA`）；判据是 `rg INPUT_OVERALL packages/cdd-engine/src` 无输出（exit 1），枚举只作指引 — checkable: `rg INPUT_OVERALL packages/cdd-engine/src` 无输出（exit 1）
- 消费者侧：`scripts/monitor-dispatch.ts#PATH_CELLS` 改成从引擎的 `PATH_CELLS` 取 `anchor: "document"` 的子集（那张表十项、document 三项；不是 `Object.keys` 的全部十项）、四处夹具改词、三份技能分支文件的 token 副本改词 — checkable: `rg INPUT_OVERALL scripts packages/kairos/skills` 无输出（exit 1）
- 新增探针（唯一调用名 `pnpm run check:retired-words`，实现在 `scripts/run.ts` 的 `check-retired-words` 子命令）：①–⑤ 各读一个命名源（`DOC_TYPE_VALUES` · `TARGET_TYPE_VALUES` · `DOC_ROOT_KEYS` 与 `DOC_ROOT_SEGMENTS` · `PATH_CELLS` 的 document 子集 · `git ls-files '*-<退役词>.md'`），⑥ 剥注释后扫 `packages/cdd-engine/src` 与 `scripts` 的代码 token 并为 0（豁免 `types.ts#RENAMED_TYPES` 的那一行） — checkable: `node scripts/run.ts check-retired-words` exit 0，且给 `RENAMED_TYPES` 加一行 `plan: "phase-spec"` 时 ①–⑤ 全红（⑤ 与 ⑥ 的红臂靠注入的 `…-plan.md` 文件名与含退役词代码 token 的夹具）
- 在 `package.json#scripts` 加 `check:retired-words` 条目（`node scripts/run.ts check-retired-words`），并挂进 `validate` 链（与 `check:no-bare-functions` 并列） — checkable: `pnpm run check:retired-words` exit 0；从 `validate` 链里删掉它后 `pnpm run validate` 仍绿而单独跑它红 —— 它确实在链上
- 各份 README 与 `AGENTS.md` 的 `overall` 逐处改口（engine README 的文档类型表 · `AGENTS.md` 的 layout 行与纪律引用）。lockstep 句写在 `packages/kairos/README.md` 的 `## Installation` 与它的中文镜像 `packages/kairos/README.zh-CN.md`；根 `README.md` 的 `### What gets installed` 只回答「装什么」，所以它只加一句指向 kairos `## Installation` 的链，`README.zh-CN.md` 手写同一句链的镜像；`.changeset/README.md` 补第十条约束，并把该节**导语行**里的 `Six` 改成 `Ten`（`Six hard-won wiring constraints` 那一句；标题 `## Release wiring essentials (…)` 里没有数字。一句数字订正，不新增结构） — checkable: `rg -w overall README.md README.zh-CN.md packages/*/README*.md AGENTS.md` 无输出（exit 1），且 `pnpm exec vitest run scripts/__tests__/` exit 0（含 `presentation-surface.test.ts` 的 `MIRROR_PAIRS`）
- 两个包各一条 minor changeset — checkable: `pnpm exec changeset status` 列出 cdd-engine 与 kairos 的 minor

#### Acceptance
- `pnpm run check:retired-words` exit 0 —— 六条断言的唯一出口，范围与排除由它内部给出，不由命令行现场发明
- `pnpm run validate` exit 0
- `pnpm run emit:check` 报 fresh
- 引擎侧：`rg -n overall packages/cdd-engine/src` 的残余只剩 `types.ts#RENAMED_TYPES` 的声明与任务 2 判为不改的注释，其余为 0（`INPUT_OVERALL` 与消息字面量已在前两步走完）—— 一条可读的判断；**不写**「全仓 `rg … 无输出」那种只能靠现场发明的排除集才变绿的验收
- 技能侧：`rg 'docs/kairos/overalls' packages/kairos/skills` 无输出（exit 1）
- `packages/kairos/README.md` 的 `## Installation` · 它的中文镜像 · `.changeset/README.md` 各有一句写死 engine 与 kairos 必须同版本升级，中英成对；根 `README.md` 与它的中文镜像各有一句指向 kairos `## Installation` 的链
- `pnpm exec changeset status` 列出两个包的 minor

#### DependsOn
1, 2, 3

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-08 | 初稿：四波按面切（类型词 · 散文 · 路径根 · token 与探针），波 1 承担闭集的一次改全 | Claude Opus 5（编排者） |
| v0.2 | 2026-12-08 | 计划评审轮 1 的十三条 findings 全数采纳：验收不再用全仓 `rg`（探针出口加有范围的命令，第四条验收只判引擎与技能两个点名 scope）· 记录的旧路径判为历史陈述、Task 3 的 checkable 收窄到 `packages/kairos/skills` 且记录写进 Constraints 一处 · 裸词四类代码 token 归 Task 1 并点名校验残余三类 · 四条缺的臂由 Task 1 新建一步落齐 · 记录从三个任务的 `Files` / `Produces` / `Acceptance` 全部撤出 · lockstep 句按规格三处落点加根 README 一句链 · 验收的 `--spec` 删掉、tsc 改成仓里既有的形式 · 三波写面按任务收窄到点名的文件、`self-review-obligations.test.ts` 撤出并写明无需改动 · 两个数改对（`PATH_CELLS` 十项、changeset 第十条并订正标题）· 探针统一成 `check:retired-words` 并补 `package.json#scripts` 一步 · Task 2 与 Task 4 的验收补 `emit:check` · `Consumes` 补 §1.2 §1.5 §2.1 §2.2 与 Task 3 的 §2.3 | Claude Opus 5（docs-fix 轮） |
| v0.3 | 2026-12-08 | 计划评审轮 2 的十条 findings 全数采纳：任务 1 的写面回到 `packages/cdd-engine/src/` 整棵子树（十一处生产文件与九个带 token 的夹具由此承接），步骤 8 补「引擎内全部 `__tests__` 随闭集改口」与改名成员的调用点清单 · 任务 3 补六个 `DocRootPaths` 构造点夹具，第 1 步的 checkable 收窄到 `packages/cdd-engine/src` 与 `packages/kairos/skills` · 步骤 8 的残余分四类（加「尚未逐句判过的注释」）并删掉「其余为 0」 · 步骤 6 的 `rg DOC_LINE_WORDS` 收窄到 `packages/cdd-engine/src` · `.changeset/README.md` 的 `Six` 在导语行、不在标题 · `DeclaredRegistries` 补回 `Readonly` · 引擎侧 token 面是十处（补 composer 映射的键名一格）· Constraints 第一句改成「这一相位之后」的条件句 | Claude Opus 5（docs-fix 轮） |
