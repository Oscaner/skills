---
title: P57 判定规则面的散文/结构边界 · 实现计划
doc-type: plan
date: 2026-12-11
slug: 2026-12-11-engine-doc-tooling-p57-design
base: develop
---

## Constraints

- **波次是一条链，不是一张网** —— 引擎侧七块里六块都改 `docs/judging/invariants.ts`，同一波的两个任务不得共写一个文件，所以本计划的波沿一条直线排（1 → 2 → 3 → 4 → 5 → 6 → 7）。把两块并进一波会造出一个"两个执行者改同一个 1500 行文件"的冲突，而这正是 `single-create` 的邻居规则要拦的形状；链是这里唯一合法的排法。
- **每个字节归它被类型强制改的那一波** —— 删一行声明会连带编译器红在 `create:` 构造器上（两条规则行与它们的实现类互相点名），删一个类型会连带红在它的键域上（`DOC_FACES` 的 `Record<DocType, …>`）。这类连带改属同一波，不得拆到下一条链节。
- **退役的判据是"没有活读者"，不是"已经旧了"** —— 一波删完一个声明，读数必须判到零；留下无读者的导出就是 §1.2 点名的那个缺陷，而 `tsc` 不会替你报它（两个 tsconfig 都没开 `noUnusedLocals`）。
- **pin 写在路径与符号上，从不写行号** —— 本计划自己受它交付的纪律约束；`<path>#<SYMBOL>` 与 `<path>#<Class>#<member>` 是唯一两种写法。
- **技能散文是 instruction document** —— 只写读者能观察到的性质，不写相位号、不写引擎内部名、不写程序史。
- **历史只增不改** —— charter 的 `## Change history` 与两份 `CHANGELOG.md` 不动；`docs/kairos/records/p57.md` 由编排者在收口时新建，不在任何任务的写面内。
- **级别 minor（D74）** —— 一条 changeset，覆盖两个包；方法论未变。
- **`docs/kairos/**` 的回填义务为零** —— 语料里没有一处 `path:line`，也没有一处"数 − 数 = 数"；退役前它保护的是一个从未出现的写法，退役后没有需要改的既有文档。

### Task 1: 坐标降为视线 —— 一处 erasure、两个读取点

#### Objective
`path:firstLine-lastLine` 从"一个判据"降成"一段被剥掉的字节"。三件事：`PathForm` 只留 `path`（坐标字段没有任何读者）；`PathShape#pathOf` 仍然回答"这个 token 是不是一个位置"，只是不再把坐标带出来；坐标的剥离成为**它自己的一处 erasure**（`PathShape#stripCoordinate`），只在 `SingleCreateInvariant` 读它时使用 —— 读者不剥，`FileDeclaration#path` 的文档契约仍是 "as written"。

**剥离不能复用 `PathShape#normalize`。** `normalize` 剥尾部 `/`，而 slice 形态（`docs/adr/`）正是靠那个 `/` 才被 `#sliceOf` 认出来；复用会让每一种 slice 声明整体失明，而两条以文件 token 为对象的夹具都不会红。所以剥离与 `normalize` 是两处 erasure，各自只在需要它的地方被调用。

#### Files
- Modify: `packages/cdd-engine/src/docs/judging/shape-rules.ts` —— `PathForm` 只剩 `path`；`#pathOf` 的 token 语法跳过 `:N` 与 `:N-M`；新增 `PathShape#stripCoordinate`
- Modify: `packages/cdd-engine/src/docs/judging/invariants.ts` —— 只改 `SingleCreateInvariant` 的两处：准入（`#admits` 收到的 token）与 claim 键（`#claimSets` 建 map 用的键）
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts` —— 坐标与 slice 两类夹具

#### Consumes
- 规格 §1.1（四条交付条件 · 剥离而非拒绝 · 为什么这个判据没有正确调用方）
- `packages/cdd-engine/src/docs/judging/invariants.ts#FileDeclaration#path` 的文档契约（"the shape filter is the judgment's, not the reader's"）

#### Produces
- `packages/cdd-engine/src/docs/judging/shape-rules.ts#PathForm`（只剩 `path`）
- `packages/cdd-engine/src/docs/judging/shape-rules.ts#PathShape#stripCoordinate`
- `packages/cdd-engine/src/docs/judging/shape-rules.ts#PathShape#pathOf`（坐标不出现）

#### Steps
- `PathForm` 删掉 `firstLine` / `lastLine`，`#pathOf` 的 token 语法在匹配后丢掉坐标尾 — checkable: `rg -n 'firstLine|lastLine' packages/cdd-engine/src` 无输出（exit 1），且 `pnpm exec tsc --noEmit -p packages/cdd-engine` exit 0
- 新增 `PathShape#stripCoordinate`：剥 `:N` 与 `:N-M`，其余字节原样（`./`、尾部 `/`、`#` 成员段都不动） — checkable: 夹具四条 —— `a.ts:41` → `a.ts` · `a.ts:41-57` → `a.ts` · `docs/adr/` → `docs/adr/` · `@scope/pkg@1.3.0` → 原文
- `SingleCreateInvariant` 的准入与 claim 键都改成读 `stripCoordinate(token)` 之后的值，读者（`FileDeclarations#ofLine`）的写面不变 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/judging/__tests__/judging.test.ts` exit 0
- 加一条"带行号与不带行号落在同一 claim 键"的夹具：任务 1 写 `- Modify: a.ts:41`、任务 2 写 `- Create: a.ts` — checkable: 该夹具产出一条 finding（先声明后创建臂照常），且删掉 `stripCoordinate` 的调用后同一条夹具变红
- 加一条 slice 夹具：同一路径两条 `- Create: docs/adr/` — checkable: 产出一条 finding（两条 `Create:` 落在同一键上），且 `docs/adr/` 与 `docs/adr/x.ts` 是两个不同的键

#### Acceptance
- `rg -n 'firstLine|lastLine' packages/cdd-engine/src` 无输出（exit 1）—— 坐标字段在树上零残留
- 夹具 `- Modify: a.ts:41` + `- Create: a.ts` 产出一条 finding；夹具两条 `- Create: docs/adr/` 产出一条 finding —— 剥离与 slice 准入同时成立
- `pnpm -C packages/cdd-engine exec vitest run src/docs/judging/__tests__/judging.test.ts` exit 0；`pnpm exec tsc --noEmit -p packages/cdd-engine` exit 0

#### DependsOn
none

### Task 2: 两条形门与它们独占的 slice 退场

#### Objective
`line-coordinate` 与 `live-arithmetic` 两条规则行、它们的两个实现、两张模式表，以及**只为它们存在**的整条行走面一并从树上删掉：`ProseLines` · `ProseWalk` · `ProseFace` · `ProseFace#gaps` · `ProseLine` · `ProseLineRecord`，加上面表 `DOC_FACES` · `FaceMap` · `DocFace` · `DocFaceEntry` · `FaceRow` · `HEADING_ANCHOR` 与 `docs/index.ts` 的那几个导出。

三处沉默的载体同批退场，它们是这一块最容易被漏掉的部分：`surface/render/templates.ts#MODE_SHELLS` 里把两条规则讲给子代理听的「Written shape」句子（门删了而 prompt 还在教）；`docs/judging/invariants.ts` 的模块头注释里那两条规则名（同一句话写在代码散文里）；`surface/commands/__tests__/check.test.ts` 里一条**合成的** `rowOf("line-coordinate")` —— 它的 id 是手打字符串、从不查 `RULE_REGISTRY`，删了规则它照样绿。删掉的字符串没有编译器会为它报红，所以每一处都要有自己的整词零读。

#### Files
- Modify: `packages/cdd-engine/src/docs/judging/rules.ts` —— 删两条行声明
- Modify: `packages/cdd-engine/src/docs/judging/invariants.ts` —— 删两个实现、两张模式表、五个行走面名字、模块头那两句
- Modify: `packages/cdd-engine/src/docs/identity/registry.ts` —— 删 `DOC_FACES` · `FaceMap` · `FaceRow` · `HEADING_ANCHOR`
- Modify: `packages/cdd-engine/src/docs/identity/types.ts` —— 删 `DocFace` · `DocFaceEntry`
- Modify: `packages/cdd-engine/src/docs/index.ts` —— 删对应导出（`ProseLine` · `FaceMap` · `DOC_FACES` · `DocFace` 一族）
- Modify: `packages/cdd-engine/src/surface/render/templates.ts` —— `MODE_SHELLS` 的「Written shape」句子
- Modify: `packages/cdd-engine/src/surface/render/__tests__/render.test.ts` —— 断言 prompt 含两个规则名的臂
- Modify: `packages/cdd-engine/src/surface/commands/__tests__/check.test.ts` —— 合成行取一个活着的 id
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts` —— 两条规则的夹具与面表夹具
- Modify: `packages/cdd-engine/src/docs/identity/__tests__/identity.test.ts` —— 面表与 `DocFaceEntry` 一族

#### Consumes
- 规格 §1.2（退役清单是一个整体 · 三处沉默载体 · `gaps` 不搬家 · 禁令）

#### Produces
- 一个不含两条规则、不含行走面、不含面表的 `docs/` 切片
- `docs/judging/invariants.ts` 的模块头：doc-scope 家族清单里不再出现两条规则名

#### Steps
- 删 `rules.ts` 的两条行声明与 `invariants.ts` 的两个实现、两张模式表 — checkable: `rg -n 'LineCoordinateInvariant|LiveArithmeticInvariant|LINE_COORDINATES|LIVE_ARITHMETIC' packages/cdd-engine/src` 无输出（exit 1），`pnpm exec tsc --noEmit -p packages/cdd-engine` exit 0
- 删五个行走面名字与 `ProseLine` 的公开门导出 — checkable: `rg -n 'ProseLines|ProseWalk|ProseFace|ProseLineRecord' packages/cdd-engine/src` 无输出（exit 1），`rg -n 'ProseLine\b' packages/cdd-engine/src` 无输出（exit 1）
- 删面表与它的两条声明类型、`HEADING_ANCHOR` 与 `docs/index.ts` 的导出 — checkable: `rg -n 'DOC_FACES|FaceMap|DocFaceEntry|FaceRow|HEADING_ANCHOR' packages/cdd-engine/src` 无输出（exit 1）
- `MODE_SHELLS` 的「Written shape」句子整句删掉，`render.test.ts` 里断言它含两个规则名的臂反成整词零读 — checkable: `rg -n 'line-coordinate|live-arithmetic' packages/cdd-engine/src` 无输出（exit 1）
- `check.test.ts` 的合成行改用一个仍然活着的规则 id（例如 `change-history-date-shape`），那句 `skipped (closed document)` 的断言保持不变 — checkable: `rg -n 'line-coordinate|live-arithmetic' packages/cdd-engine/src/surface` 无输出（exit 1），且该测试文件的 yield 断言仍通过
- 模块头注释里两条规则名从 doc-scope 家族清单删掉 — checkable: `rg -n 'line-coordinate|live-arithmetic' packages/cdd-engine/src/docs/judging/invariants.ts` 无输出（exit 1）

#### Acceptance
- `rg -n 'line-coordinate|live-arithmetic' packages/cdd-engine/src` 无输出（exit 1）—— 两条规则 id 在引擎源码里零残留（含合成夹具与模块头）
- `rg -n 'ProseLines|ProseWalk|ProseFace|ProseLineRecord|ProseLine\b' packages/cdd-engine/src` 无输出（exit 1）
- `rg -n 'DOC_FACES|FaceMap|DocFace|DocFaceEntry|FaceRow|HEADING_ANCHOR' packages/cdd-engine/src` 无输出（exit 1）
- `node packages/cdd-engine/src/bin.ts check --spec docs/kairos/specs/2026-12-11-engine-doc-tooling-p57-design.md` 的 checked 面不再出现 `line-coordinate` / `live-arithmetic` 两行，且没有替代行
- `pnpm -C packages/cdd-engine exec vitest run src/docs/judging/__tests__/judging.test.ts src/docs/identity/__tests__/identity.test.ts src/surface/commands/__tests__/check.test.ts src/surface/render/__tests__/render.test.ts` exit 0；`pnpm exec tsc --noEmit -p packages/cdd-engine` exit 0

#### DependsOn
1

### Task 3: `declared-section` —— 结构判决接住零候选臂

#### Objective
面表退役带走了它的零候选臂：`#ProseFace#gaps` 报"这个 heading 没有声明 face"，面表不在，这个 formulation 也就没有了。它接住的**结构**判决不能一起丢 —— 一条 `## ` 标题必须是该 doc-type 的声明面登记过的 section，以及正文不得出现在第一个 `## ` 之前。

新规则 `declared-section`（实现 `DeclaredSectionInvariant`），`id` 与 `name` 是同一个字面量。**"已声明"用解析面自己的回答者**：`docs/identity/doc-parse.ts#DocParser#declaredSection` 与 `#headingMatches` —— 有 `valuePattern` 就按它测，否则字面或以前缀开头的标题，与 `presence` 的 occurrence 读同一个口径。`SectionOrderInvariant#registryAnchorFor` 是另一件读法（对已声明 anchor 它的前缀支不可达），本规则不沿用它，也不假装两者给同一个答案。

行四格照它的结构邻居写全（`presence` / `section-order`）：`docTypes: "all"` · `severity: "block"` · `seat: ["dispatch", "close"]` · `skipWhenClosed: false` —— 最后一项是"closed 文档仍被这条规则判"的事实，也正是"checked 面少两条行且无替代行"那条验收成立的前提。

#### Files
- Modify: `packages/cdd-engine/src/docs/judging/invariants.ts` —— `DeclaredSectionInvariant`
- Modify: `packages/cdd-engine/src/docs/judging/rules.ts` —— `declared-section` 一行
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts` —— 违规臂 · 邻居臂 · 零候选生产者臂

#### Consumes
- 规格 §2.1（四格 · 定位器 · 两个落位）、§2.2（为什么它不是重建散文门）
- `packages/cdd-engine/src/docs/identity/doc-parse.ts#DocParser#declaredSection`

#### Produces
- `packages/cdd-engine/src/docs/judging/invariants.ts#DeclaredSectionInvariant`
- `RULE_REGISTRY` 的 `declared-section` 行（四格)

#### Steps
- 写 `DeclaredSectionInvariant`：候选集从 `declaredRegistries` 的 `## ` anchor 集算出；正文落位从树的 heading 节点读（围栏里的 `## ` 样本不算结构） — checkable: 一条夹具在正文第一个 heading 之前放一行 → 一条 finding；同一夹具删掉那行 → 零
- 写违规臂与邻居臂：未声明的 `## Foo` → 一条；已声明的 `## Goal` → 零 — checkable: 两条夹具各自的期望成立
- 写零候选生产者臂：候选集由声明面派生，不手写计数 — checkable: 换一份注入的 registry 集合，规则报的 heading 集随之变（夹具注入一份少了某个 anchor 的注册表）
- 加 `rules.ts` 一行，四格写全 — checkable: `rg -n 'declared-section' packages/cdd-engine/src/docs/judging/rules.ts` 有输出，且该行的 `skipWhenClosed` 是 `false`

#### Acceptance
- 违规臂一条 · 邻居臂零条 · 正文落位一条 · 零候选生产者随注入的声明面变化 —— 四条夹具各自的期望成立
- `check` 的 checked 面出现 `declared-section` 一行，`line-coordinate` / `live-arithmetic` 两行不再出现
- `pnpm -C packages/cdd-engine exec vitest run src/docs/judging/__tests__/judging.test.ts` exit 0

#### DependsOn
2

### Task 4: 依赖面一个读者 —— crosslink、语法读者、图腿

#### Objective
`DependsOn` 这个表面今天有两个读者：`CrosslinkInvariant#dependsOnOf` 对每一行扫出所有整数，`docs/grammar/task-blocks.ts#TaskBlocks#dependsOnOf` 只读第一个非空行、并把 `（…）` 尾当散文剥掉。一句 `DependsOn: 3（理由见 #42）` 于是有两个答案。

交付把一个读者留给这个表面：crosslink 走语法读者，前者删除；**语法读者读该字段下的每一条 `DependsOn id` 值行**（注册表按值行声明了这个元素），每行各自剥散文尾、按分隔符切 token、取并集。这会**给图腿新增边** —— `TaskBlocks#cycles`、`TaskGraph#depsOf` 与 `LintPass` 的缺边提示都从同一个方法取边，它们随之看见第二个 id 行；这是本块要说明并验收的行为变化，不是副作用。

#### Files
- Modify: `packages/cdd-engine/src/docs/judging/invariants.ts` —— `CrosslinkInvariant` 改走语法读者，删 `#dependsOnOf`
- Modify: `packages/cdd-engine/src/docs/grammar/task-blocks.ts` —— `TaskBlocks#dependsOnOf` 读全部值行
- Modify: `packages/cdd-engine/src/docs/judging/task-graph.ts` —— 边集随语法读者扩到多值行
- Modify: `packages/cdd-engine/src/docs/judging/lint.ts` —— 缺边提示读同一组已声明边
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts` —— 三条 `DependsOn` 夹具 + 图腿逐条断言
- Modify: `packages/cdd-engine/src/docs/grammar/__tests__/task-blocks.test.ts` —— 语法读者的多值行夹具

#### Consumes
- 规格 §3.1（一表面一读者 · 声明值域是每一条值行 · 图腿新增边的后果 · 三条条件）

#### Produces
- `packages/cdd-engine/src/docs/grammar/task-blocks.ts#TaskBlocks#dependsOnOf`（唯一读者，读全部值行）
- 一个不再有第二个 `DependsOn` 读者的判据面

#### Steps
- 语法读者改成读该字段下每一条 `DependsOn id` 值行、各剥散文尾、取并集 — checkable: 夹具 `1` 一行 + `99` 一行 → 两个 id 都在
- crosslink 改走 `TaskBlocks#dependsOnOf`，删 `CrosslinkInvariant#dependsOnOf` — checkable: `rg -n '#dependsOnOf' packages/cdd-engine/src/docs/judging/invariants.ts` 无输出（exit 1）
- 图腿（`cycles` · `TaskGraph#depsOf` · `LintPass` 的缺边提示）确认读的是同一个方法 — checkable: 同一夹具上逐条断言四个输出（`TaskBlocks#dependsOnOf` 两个 id · `TaskGraph#depsOf` 两个 id · 两块互相依赖时 `cycles` 读出这一对 · `LintPass` 的缺边提示读同一组），各条断言自己的输出
- 三条判据夹具：`3（理由见 #42）` 零 · `3, 42` 且 `42` 未声明一条 · `1` 一行 + 未声明 `99` 一行一条 — checkable: 三条各自的期望成立

#### Acceptance
- `DependsOn: 3（理由见 #42）` 零 finding；`DependsOn: 3, 42`（`42` 未声明）一条；`1` 一行 + `99` 一行（`99` 未声明）一条 —— 判据不退，只换读者
- 第二个 id 行确实是一条边：`TaskBlocks#dependsOnOf` · `TaskGraph#depsOf` · `cycles` · `LintPass` 四个输出各自断言，不以"与某条判据一致"背书
- `rg -n 'CrosslinkInvariant#dependsOnOf' packages/cdd-engine/src` 无输出（exit 1）
- `pnpm -C packages/cdd-engine exec vitest run src/docs/judging/__tests__/judging.test.ts src/docs/grammar/__tests__` exit 0

#### DependsOn
3

### Task 5: 两处散文词进声明面 —— 依赖格与 `Files` 的 label

#### Objective
两个判断今天从代码里的字面词读出来：`DependencyClauses` 的 class 集（`hard` · `satisfied`）与 head 字面（`depends-on` · `‖`），以及 `FileDeclarations` 的 claim 別名（`add` · `新建` · `修改` · `modified`）。前者让一个中文 class 写法被拒，后者让 `创建:` 落进 `other` → claim 为 `none` → 一个 `创建:` 行与同一路径的 `Create:` 行互不相见。

两处各给一条声明行，**行声明在 `docs/identity/registry.ts` 的声明面里**（与 `declaredRegistries` 并列），判据读它 —— **不经过 `Translator`**：那个 canonicalize 是全文子串改写，把 `add` 当识别别名会让 `padding` 变成 `pcreateing`，也会改写中文散文里的「修改」。`LocalizedWord` 的形也载不住 `add` / `modified`（英文拼写，没有 locale 列）。

`Files` 的 label 行是**一行两列**：`拼写 → verb` 与 `拼写 → claim`（`Add:` 的 verb 是 `other`、claim 是 `create`，一列载不住两个事实）。词表外的 label 由读者回一个带比较词的 `outside` 判别式，消费者据此印一条 finding。`other` / `Other` 是 claim 列的别名，主张 `none` —— 语料里四条既有的 `Other:` 行不会变红。`PAREN_DEPTH` **不进声明面**：它接受全角与半角两套括号、什么也不拒，不是判定词，留作代码表并写一句理由。

#### Files
- Modify: `packages/cdd-engine/src/docs/judging/invariants.ts` —— `DependencyClauses` 读声明；`FileDeclarations` 的 verb/claim 读声明，删 `VERBS` / `CREATE_LABELS` / `MODIFY_LABELS`；`FileClaim` 增 `outside` 判别式；`SingleCreateInvariant` 印词表外的 label
- Modify: `packages/cdd-engine/src/docs/identity/registry.ts` —— 两组声明行（依赖格的 head · class；`Files` label 的 verb · claim）
- Modify: `packages/cdd-engine/src/docs/index.ts` —— 新判别式的导出
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts` —— 六条夹具
- Modify: `packages/cdd-engine/src/docs/identity/__tests__/identity.test.ts` —— 声明行本身的成员表读法

#### Consumes
- 规格 §3.2（三样东西 · 为什么不进 `Translator` · `PAREN_DEPTH` 的例外 · annotation 仍是自由文本）、§3.3（两列 · `outside` 判别式 · `other` 别名 · `创建:` 与 `Create:` 同判）

#### Produces
- `docs/identity/registry.ts` 的两组声明行（依赖格词表 · `Files` label 词表）
- `FileClaim` 的 `outside` 判别式（带比较词）
- `DependencyClauses` 与 `FileDeclarations` 的声明读取

#### Steps
- 依赖格的 head 字面与 class 集进声明行，`DependencyClauses` 读它；`PAREN_DEPTH` 留作代码表并写一句"它不拒任何写法" — checkable: 一条夹具用本地化的 class 写法 → accepted；一条越界 clause → 仍拒
- `Files` label 的两列声明行，`FileDeclarations#verbOf` / `#claimOf` 读它，三个字面集合删掉 — checkable: `rg -n 'CREATE_LABELS|MODIFY_LABELS|VERBS' packages/cdd-engine/src/docs/judging/invariants.ts` 无输出（exit 1）
- `FileClaim` 增 `outside` 判别式（带上比较词），`SingleCreateInvariant` 据此印一条 `Files` finding，同一标签只印一次 — checkable: `Foo: x` 的夹具印一行，两个 `Foo:` 行只印一行
- 六条夹具：本地化 class accepted · 越界 clause 拒 · `Add: x` 的 verb 是 `other` 且 claim 是 `create` · `创建:` 与 `Create:` 同判 · `Other: x` 零 finding · 词表外的 label 一条 finding — checkable: 六条各自的期望成立

#### Acceptance
- `创建: x` 与 `Create: x` 主张同一件事（同一夹具上两条 `Create:` 仍拒）；`Add: x` 的 verb 是 `other`、claim 是 `create`
- `Other: x` 零 finding（语料里四条既有行不会变红）；词表外的 `Foo: x` 一条 finding，同一标签只印一次
- 依赖格的本地化 class 写法 accepted，越界 clause 仍拒；`PAREN_DEPTH` 仍是代码表且带那句理由
- `rg -n 'CREATE_LABELS|MODIFY_LABELS' packages/cdd-engine/src` 无输出（exit 1）
- `pnpm -C packages/cdd-engine exec vitest run src/docs/judging/__tests__/judging.test.ts src/docs/identity/__tests__/identity.test.ts` exit 0

#### DependsOn
4

### Task 6: placeholder 的豁免来源换成声明

#### Objective
`Invariant#isPlaceholder` 用四个字面串关掉九个面（空值 · `Pending` / `[Pending]` · `<…>` 链接占位 · `:::fill`）。交付后它的判定依据是声明，不是字面词：front-matter 槽读 `docs/identity/project.ts#Projector#skeleton` 的既有槽分类，链接目标与 slug 值读同一份声明。

两条边界必须写死：**空值恒豁免** —— 它不是一个词，是缺席；"缺"归 `presence`，不归词表，所以它不在声明面上占一行。**表格格的占位形留在各 cell 自己的 `valuePattern` 里**（已经声明过、不改）：`DomainInvariant` 的表格支从不读 `isPlaceholder`，`Dependency cell` 的 `^.+$` 就是"空即缺陷"的守卫 —— 空掉会同时滑过值域与格子文法两半。

#### Files
- Modify: `packages/cdd-engine/src/docs/judging/invariants.ts` —— `Invariant#isPlaceholder` 与它的 9 处调用点
- Modify: `packages/cdd-engine/src/docs/identity/registry.ts` —— 链接目标与 slug 值的占位形声明（front-matter 槽已由 `skeleton` 声明）
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts` —— 三条夹具
- Modify: `packages/cdd-engine/src/docs/identity/__tests__/identity.test.ts` —— 槽分类的读法

#### Consumes
- 规格 §3.4（四个字面串的去向 · 空值不搬 · 表格格留在 `valuePattern` · `DomainInvariant#skeletonFills` 的既有作用域）

#### Produces
- `packages/cdd-engine/src/docs/judging/invariants.ts#Invariant#isPlaceholder`（读声明）
- 链接目标与 slug 值的占位形声明行

#### Steps
- `#isPlaceholder` 改成读声明（槽分类 + 链接目标 + slug 值），四个字面串删掉 — checkable: `rg -n '"Pending"|\[Pending\]' packages/cdd-engine/src/docs/judging/invariants.ts` 无输出（exit 1）
- 保留空值恒豁免，并在源码注释里写明它的理由 — checkable: 一条空格夹具 → 无 finding
- 三条夹具：`[Pending](<pending>)` 仍豁免 · 真值格里手写的 `Pending` 报一条 · 空值恒豁免 — checkable: 三条各自的期望成立
- 格子占位形留在 `valuePattern`（不改），确认 `Dependency cell` 的 `^.+$` 仍在 — checkable: 空格夹具产出一条 `domain` finding（空掉仍被判）

#### Acceptance
- `[Pending](<pending>)` 仍豁免；真值格里的手写 `Pending` 报一条；空值恒豁免；空 `Dependency cell` 仍是一条 `domain` finding
- `rg -n '"Pending"|\[Pending\]' packages/cdd-engine/src/docs/judging/invariants.ts` 无输出（exit 1）
- `pnpm -C packages/cdd-engine exec vitest run src/docs/judging/__tests__/judging.test.ts src/docs/identity/__tests__/identity.test.ts` exit 0

#### DependsOn
5

### Task 7: 消费面与收尾 —— 四个 branch、两个 writer、`AGENTS.md`、charter 与发布

#### Objective
引擎侧的判据换完之后，消费面必须同批改口，否则表面自相矛盾：门没了、作者被告知不许写坐标、评审照旧报 finding。四份 branch 各写自己文档类型的坐标分档（`spec` 一档同时管 `phase-spec` 与 `single-spec`），两个 writer 的 claim-shape 三行 bullet **保持逐字节相同**（孪生臂测的是"两个 writer 说同一件事"），只去掉退役规则名的 backtick；按类型分档的判据落在 branch 与各 writer 的非 claim-shape 散文里（含 `cdd-plan` 的 Citations bullet）。`AGENTS.md` 的"line coordinates"短语收窄，否则下一个读者引它重建这两行。

收尾同批：本程序 charter 的两个预存红（`change-history` 七行补第四格 `author`、Phase 的 Record 格写整格链接）、一条 minor changeset、`emit:check` 与 `validate`。

#### Files
- Modify: `packages/kairos/skills/cdd-docs-review/branches/` —— 四个 branch 各写本类型的分档
- Modify: `packages/kairos/skills/cdd-spec-writer/SKILL.md` —— `pin` 与 `narrative` 两行（去规则名 backtick，保留"避免"）
- Modify: `packages/kairos/skills/cdd-plan/SKILL.md` —— `pin` · `narrative` · `Citations` 三处（放开坐标，pin 仍是默认）
- Modify: `packages/kairos/tests/` —— claim-shape 的孪生臂与映射臂、branch 读法、skill 解剖面
- Modify: `AGENTS.md` —— "line coordinates" 那个短语
- Modify: `docs/kairos/charters/2026-10-10-engine-doc-tooling-charter.md` —— 七行 change-history 补第四格、P56 的 Record 格去 `✔ `
- Create: `.changeset/p57-prose-structure-boundary.md`

#### Consumes
- 规格 §1.3（按文档类型与动词分档 · 四个 branch · 主文件只留指针）、§Constraints（八个站点 · `AGENTS.md` 的短语 · charter 两个预存红 · minor）
- charter 的 P57 Phase 行 ①–⑤ 与 `v6.12` 行（登记先于实现）

#### Produces
- 四份 branch 各自的坐标分档；两个 writer 的 claim-shape 三行仍逐字节相同
- `AGENTS.md` 里一个不再邀请重建形门的短语
- 一条 minor changeset；charter 的 `check --spec` 转绿

#### Steps
- 四个 branch 各写本类型的分档，`spec` 那一档同时落 `phase-spec.md` 与 `single-spec.md` — checkable: `rg -c 'coordinate' packages/kairos/skills/cdd-docs-review/branches/*.md` 四个文件各有一条以上（读数读的是四个文件都写了这一面，不读某一句话的拼写），且 `rg -n 'line-coordinate' packages/kairos/skills` 无输出（exit 1）
- 两个 writer 的 claim-shape 三行 bullet 去掉规则名 backtick、**逐字节相同**；分档落到 `cdd-plan` 的 `Citations` bullet 与两份 writer 的非 claim-shape 散文 — checkable: `pnpm -C packages/kairos exec vitest run tests/claim-shapes.test.ts` exit 0
- `AGENTS.md` 的 "line coordinates" 短语收窄成"骨架的坐标"或删掉 — checkable: `rg -n 'line coordinates' AGENTS.md` 无输出（exit 1）
- charter 的七行 change-history 补第四格 `author`、P56 的 Record 格写成整格链接 — checkable: `node packages/cdd-engine/src/bin.ts check --spec docs/kairos/charters/2026-10-10-engine-doc-tooling-charter.md` exit 0
- 写一条 minor changeset，覆盖两个包的消费面变化 — checkable: `pnpm exec vitest run scripts/__tests__/changeset-levels.test.ts` exit 0
- 全门 — checkable: `pnpm run validate` exit 0，且 `pnpm run emit:check` 报 fresh

#### Acceptance
- 四份 branch 各表达本类型的分档（`spec` 一档同时管 `phase-spec` 与 `single-spec`），主 `SKILL.md` 只留指针；`rg -n 'line-coordinate' packages/kairos/skills` 无输出（exit 1）
- 两个 writer 的 claim-shape 三行逐字节相同；`pnpm -C packages/kairos exec vitest run tests/claim-shapes.test.ts` exit 0
- `rg -n 'line coordinates' AGENTS.md` 无输出（exit 1）
- `check --spec docs/kairos/charters/2026-10-10-engine-doc-tooling-charter.md` exit 0 —— 父 charter 的两个预存红恢复
- 一条 **minor** changeset（`scripts/__tests__/changeset-levels.test.ts` exit 0）
- `pnpm run validate` exit 0；`pnpm run emit:check` 报 fresh

#### DependsOn
6

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-11 | 初稿：七块沿一条链排（坐标 · 两条门与 slice · `declared-section` · 依赖面 · 两个词表 · placeholder · 消费面与收尾）。链是约束不是选择 —— 引擎侧六块都改 `docs/judging/invariants.ts`，同波两个任务不得共写一个文件 | 编排者（cdd-plan） |
