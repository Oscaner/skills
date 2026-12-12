---
title: P57 判定规则面的散文/结构边界 · 实现计划
doc-type: plan
date: 2026-12-11
slug: 2026-12-11-engine-doc-tooling-p57-design
base: develop
---

## Constraints

- **波次是一条链，不是一张网** —— 引擎侧除消费面那一块之外的每一项都改 `packages/cdd-engine/src/docs/judging/invariants.ts`，同一波的两个任务不得共写一个文件，所以本计划的波沿 `DependsOn` 排成一条直线：链上有哪几块、块与块的先后，从任务表里各任务的 `DependsOn` 读，不在这里另手打一份数与一条箭头（手打的那一份在追加一个任务的那天就过期了）。两个执行者在同一个模块上并排写，冲突是机械的 —— 一次合并冲突、一次返工，而 `packages/cdd-engine/src/docs/judging/rules.ts#RULE_REGISTRY` 上没有一行读它：`wave-width-at-most-three` 读任务数、`single-create` 读 `Files` 的创建声明、`dangling-task-ref` 读悬空 id、`depends-on-cycle` 读 `DependsOn` 边，「两个任务写了同一个文件」没有一行读（这是本计划写作时对这四行的读数：一行读 co-write 的规则加进注册表，这句话就变）。这条纪律的家是一条写作规则，不是一条门 —— `packages/kairos/skills/cdd-plan/SKILL.md` 的 Citations bullet（「两个任务沿一条波不共写一个文件」）；链是这里唯一合法的排法。
- **每个字节归它被类型强制改的那一波** —— 一行声明与它的实现类互相点名，而两个方向不对称：删掉实现，编译器红在那一行的 `create:` 构造器上（`docs/judging/rules.ts#RULE_REGISTRY` 的 `create: () => new …`）；删掉那一行声明，实现类只是没人引用，`tsc` 不报它（两个 tsconfig 都没开 `noUnusedLocals`，见下一条）—— 所以「编译器替你抓住半途而废」只对前一个方向成立，反方向靠这一章点名的那几条整词零读。删一个类型会连带红在它的键域上（`packages/cdd-engine/src/docs/identity/types.ts#DeclaredRegistries` 是 `Readonly<Record<DocType, ElementRegistry>>`）。这类连带改属同一波，不得拆到下一条链节。
- **退役的判据是"没有活读者"，不是"已经旧了"** —— 一波删完一个声明，读数必须判到零；留下无读者的导出就是 §1.2 点名的那个缺陷，而 `tsc` 不会替你报它（两个 tsconfig 都没开 `noUnusedLocals`）。
- **pin 写在路径与符号上，从不写行号** —— 本计划自己受它交付的纪律约束；`<path>#<SYMBOL>` 与 `<path>#<Class>#<member>` 是唯一两种写法。
- **技能散文是 instruction document** —— 只写读者能观察到的性质，不写相位号、不写引擎内部名、不写程序史。
- **历史只增不改 —— 既有行一字不动，行只追加** —— 两半分开说：**既有行**不删、不改写；**新行**照常追加，追加不是例外。charter 的 `## Maintenance` 要求三表随每 phase 回填（Change history 的版本行逐 phase 追加、Phase inventory 的状态格与依赖格），P57 的那几行因此由编排者在收口时追加，属于合法的那一半。两份 `CHANGELOG.md` 不动，`docs/kairos/records/p57.md` 由编排者在收口时新建、不在任何任务的写面内。本相位**改写**既有行的唯一入口是规格 `## Constraints` 登记的两处结构修复（charter 的七行 change-history 补第四格 `author`、P56 的 Record 格去 `✔ `）—— 它们只补外形、不改写任何断言，是 Task 7 的写面与验收。
- **级别 minor（D74）** —— 一条 changeset，覆盖两个包；方法论未变。
- **`docs/kairos/**` 的回填义务为零** —— 这是一条条件，不是一句普查：本波不要求任何既有文档回填，因为退役的两条规则判的正是本波在删的写法，退役后没有下一份文档要跟着改；语料里确有 `path:line` 形状的引用（本规格与本计划的夹具），它们说的是机制，不在本波的写面上。"数 − 数 = 数"那一半是一条读数：`grep -rnE '[0-9]+[[:space:]]*[−–-][[:space:]]*[0-9]+[[:space:]]*=[[:space:]]*[0-9]+' docs/kairos` 零命中（exit 1）。

### Task 1: 坐标降为视线 —— 一处 erasure、两个读取点

#### Objective
`path:firstLine-lastLine` 从"一个判据"降成"一段被剥掉的字节"。三件事：`PathForm` 只留 `path`（坐标字段没有任何读者）；`PathShape#pathOf` 仍然回答"这个 token 是不是一个位置"，只是不再把坐标带出来；坐标的剥离成为**它自己的一处 erasure**（`PathShape#stripCoordinate`），**由 `FileDeclarations#ofLine` 在写入 `FileDeclaration.path` 时用一次** —— 准入与 claim 键读的是同一个字段，`SingleCreateInvariant` 不再自己剥。

**字段的契约随剥离一起改口。** 今天的注释把剥离划给判据（"as written —— shape filter 是判据的事，不是读者的事"），而上面那条条件让 `#ofLine` 成为唯一剥坐标的地方，两者不能并存。交付后注释写它真正的契约：token 是写入 `normalize` **之前**的原文，只少了坐标后缀 —— 「as written, minus the coordinate」；读者既不声称自己原样传递，也不承担 `normalize` 的两件事。一个消费方若想从 `path` 恢复坐标，它读不到。

**剥离不能复用 `PathShape#normalize`。** `normalize` 剥尾部 `/`，而 slice 形态（`docs/adr/`）正是靠那个 `/` 才被 `#sliceOf` 认出来；复用会让每一种 slice 声明整体失明，而两条以文件 token 为对象的夹具都不会红。所以剥离与 `normalize` 是两处 erasure，各自只在需要它的地方被调用。

#### Files
- Modify: `packages/cdd-engine/src/docs/judging/shape-rules.ts` —— `PathForm` 只剩 `path`；`#pathOf` 的 token 语法跳过 `:N` 与 `:N-M`；新增 `PathShape#stripCoordinate`
- Modify: `packages/cdd-engine/src/docs/judging/invariants.ts` —— `FileDeclarations#ofLine` 写入剥过坐标的 token、`FileDeclaration#path` 的注释改成 "as written, minus the coordinate"；`SingleCreateInvariant` 的准入与 claim 键读同一个字段，本类里不再出现剥离调用
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts` —— 坐标与 slice 两类夹具

#### Consumes
- 规格 §1.1（四条交付条件 —— 含第四条：`#ofLine` 写剥过的 token、准入与 claim 键读同一个 token · 剥离而非拒绝 · 为什么这个判据没有正确调用方）
- 规格 §1.1 的字段契约改口（"as written, minus the coordinate"；消费方读不到坐标）
- `packages/cdd-engine/src/docs/judging/invariants.ts#FileDeclaration#path`（本波改写它的注释：契约从「判据剥」改成「读者剥一次」）

#### Produces
- `packages/cdd-engine/src/docs/judging/shape-rules.ts#PathForm`（只剩 `path`）
- `packages/cdd-engine/src/docs/judging/shape-rules.ts#PathShape#stripCoordinate`
- `packages/cdd-engine/src/docs/judging/shape-rules.ts#PathShape#pathOf`（坐标不出现）
- `packages/cdd-engine/src/docs/judging/invariants.ts#FileDeclaration#path`（契约读作 "as written, minus the coordinate"）

#### Steps
- `PathForm` 删掉 `firstLine` / `lastLine`，`#pathOf` 的 token 语法在匹配后丢掉坐标尾 — checkable: `rg -n 'firstLine|lastLine' packages/cdd-engine/src` 无输出（exit 1），且 `pnpm exec tsc --noEmit -p packages/cdd-engine` exit 0
- 新增 `PathShape#stripCoordinate`：剥 `:N` 与 `:N-M`，其余字节原样（`./`、尾部 `/`、`#` 成员段都不动） — checkable: 夹具四条 —— `a.ts:41` → `a.ts` · `a.ts:41-57` → `a.ts` · `docs/adr/` → `docs/adr/` · `@scope/pkg@1.3.0` → 原文
- `FileDeclarations#ofLine` 写进 `FileDeclaration.path` 的 token 走 `stripCoordinate`、不经过 `normalize`；`SingleCreateInvariant` 的准入与 claim 键都读这个字段，本类里不再出现剥离调用 — checkable: 坐标夹具（`- Modify: a.ts:41` 与 `- Create: a.ts`）产出一条 finding；把 `#ofLine` 的那次剥离去掉，同一条夹具变红（两个键分开）
- `FileDeclaration#path` 的注释改写成它的真正契约：写入 `normalize` 之前的原文、只少了坐标后缀，读者既不声称原样传递、也不承担 `normalize` 的两件事 — checkable: `rg -n 'the shape filter is the judgment' packages/cdd-engine/src` 无输出（exit 1），且 `rg -n 'as written, minus the coordinate' packages/cdd-engine/src/docs/judging/invariants.ts` 有输出
- 加一条"带行号与不带行号落在同一 claim 键"的夹具：任务 1 写 `- Modify: a.ts:41`、任务 2 写 `- Create: a.ts` — checkable: 该夹具产出一条 finding（先声明后创建臂照常），且删掉 `stripCoordinate` 的调用后同一条夹具变红
- 加一条 slice 夹具：同一路径两条 `- Create: docs/adr/` — checkable: 产出一条 finding（两条 `Create:` 落在同一键上），且 `docs/adr/` 与 `docs/adr/x.ts` 是两个不同的键

#### Acceptance
- `rg -n 'firstLine|lastLine' packages/cdd-engine/src` 无输出（exit 1）—— 坐标字段在树上零残留
- `FileDeclaration#path` 的注释读作 "as written, minus the coordinate"，`the shape filter is the judgment` 零命中 —— 字段的契约与本波的分工（读者剥一次）一致
- 夹具 `- Modify: a.ts:41` + `- Create: a.ts` 产出一条 finding；夹具两条 `- Create: docs/adr/` 产出一条 finding —— 剥离与 slice 准入同时成立
- `pnpm -C packages/cdd-engine exec vitest run src/docs/judging/__tests__/judging.test.ts` exit 0；`pnpm exec tsc --noEmit -p packages/cdd-engine` exit 0

#### DependsOn
none

### Task 2: 两条形门与它们独占的 slice 退场

#### Objective
`line-coordinate` 与 `live-arithmetic` 两条规则行、它们的两个实现、两张模式表，以及**只为它们存在**的整条行走面一并从树上删掉：`ProseLines` · `ProseWalk` · `ProseFace` · `ProseFace#gaps` · `ProseLine` · `ProseLineRecord`，加上面表 `DOC_FACES` · `FaceMap` · `DocFace` · `DocFaceEntry` · `FaceRow` · `HEADING_ANCHOR` 与 `docs/index.ts` 的那几个导出。

三处沉默的载体同批退场，它们是这一块最容易被漏掉的部分：`surface/render/templates.ts#MODE_SHELLS` 里把两条规则讲给子代理听的「Written shape」句子（门删了而 prompt 还在教）；`docs/judging/invariants.ts` 的模块头注释里那两条规则名（同一句话写在代码散文里）；`surface/commands/__tests__/check.test.ts` 里一条**合成的** `rowOf("line-coordinate")` —— 它的 id 是手打字符串、从不查 `RULE_REGISTRY`，删了规则它照样绿。删掉的字符串没有编译器为它报红，所以每一处都要有自己的零读：`MODE_SHELLS` 与 docs-fix band 上那条臂写成零读、针从零件拼出；模块头那一处直接读名；合成行改取一条活着的 id 之后，两条退役 id 的零读由 (b) 在 `RULE_REGISTRY` 的 id 集上做，也针从零件拼出。

#### Files
- Modify: `packages/cdd-engine/src/docs/judging/rules.ts` —— 删两条行声明
- Modify: `packages/cdd-engine/src/docs/judging/invariants.ts` —— 删两个实现、两张模式表、五个行走面名字、模块头那两句
- Modify: `packages/cdd-engine/src/docs/identity/registry.ts` —— 删 `DOC_FACES` · `FaceMap` · `FaceRow` · `HEADING_ANCHOR`
- Modify: `packages/cdd-engine/src/docs/identity/types.ts` —— 删 `DocFace` · `DocFaceEntry`
- Modify: `packages/cdd-engine/src/docs/index.ts` —— 删对应导出（`ProseLine` · `FaceMap` · `DOC_FACES` · `DocFace` 一族）
- Modify: `packages/cdd-engine/src/surface/render/templates.ts` —— `MODE_SHELLS` 的「Written shape」句子
- Modify: `packages/cdd-engine/src/surface/render/__tests__/render.test.ts` —— 断言 prompt 含两个规则名的臂反成零读，针从零件拼出
- Modify: `packages/cdd-engine/src/surface/commands/__tests__/check.test.ts` —— 合成行取一个活着的 id
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts` —— 两条规则的夹具与面表夹具；以及那条判「非 plan 文档的任务形附录由普通行判」的臂（它经 `rowOf("line-coordinate")` 取一条本波要删的行）：本波摘掉它注入的那半，Task 3 在 `declared-section` 落成之后把它改指过去
- Modify: `packages/cdd-engine/src/docs/identity/__tests__/identity.test.ts` —— 面表与 `DocFaceEntry` 一族的删除，退役名那句「falling through to `line-coordinate`」的注释改口，加上退役清单的逐名**整词**零读臂（同文件 `Scan` 的整词变体，读面是它本来就跳过的生产源扫面；`#filesUsing` 是 `includes` 子串读，拿它当读法会把既有邻居 `run/gate/preflight.ts#FaceRows` 与散文里的 `gaps` 读成残留）；`gaps` 那一条读成员形 `ProseFace.gaps` / `#gaps`

#### Consumes
- 规格 §1.2（退役清单是一个整体 · 三处沉默载体 · `gaps` 不搬家 · 禁令）

#### Produces
- 一个不含两条规则、不含行走面、不含面表的 `docs/` 切片
- `docs/judging/invariants.ts` 的模块头：doc-scope 家族清单里不再出现两条规则名

#### Steps
- 删 `rules.ts` 的两条行声明与 `invariants.ts` 的两个实现、两张模式表 — checkable: `rg -n 'LineCoordinateInvariant|LiveArithmeticInvariant|LINE_COORDINATES|LIVE_ARITHMETIC' packages/cdd-engine/src --glob '!**/__tests__/**'` 无输出（exit 1），`pnpm exec tsc --noEmit -p packages/cdd-engine` exit 0
- 删五个行走面名字与 `ProseLine` 的公开门导出 — checkable: `rg -n 'ProseLines|ProseWalk|ProseFace|ProseLineRecord' packages/cdd-engine/src --glob '!**/__tests__/**'` 无输出（exit 1），`rg -n 'ProseLine\b' packages/cdd-engine/src --glob '!**/__tests__/**'` 无输出（exit 1）
- 删面表与它的两条声明类型、`HEADING_ANCHOR` 与 `docs/index.ts` 的导出 — checkable: `rg -nw 'DOC_FACES|FaceMap|DocFace|DocFaceEntry|FaceRow|HEADING_ANCHOR' packages/cdd-engine/src --glob '!**/__tests__/**'` 无输出（exit 1）—— 读法是整词：`run/gate/preflight.ts` 的 `FaceRows` 是既有邻居，子串读会把它报成残留、整词读不会命它，而它不在本节的写面上
- `judging.test.ts` 里那条判「非 plan 文档的任务形附录由普通行判」的臂只摘掉注入的半边，不删整条臂：它的 `rowOf("line-coordinate")` 取的是本波要删的行，而 `rowOf` 在该 id 不在表里时抛 `the fixture names an unknown doc rule`，所以留着就是一处红。第一半（整份 judgment 的 `kinds` 不含 `doc-syntax`）原样保留，第二半随 Task 3 的 `declared-section` 改指回来 —— 附录夹具的 `## Appendix — an example block` · `### Task 1: an example` 与两个 `#### Objective` 都是 charter 声明面上没有的位置，`declared-section` 因此在这份夹具上报，`length > 0` 与「所有 kind 是同一个 id」两项断言在那一波原样成立，夹具的字一个字不必动。**删掉整条臂、或者在 Task 3 不把第二半补回，都不是一条绿路**：这条臂证明的是普通行真的走进了非 plan 文档里的任务形附录，而不是一条 refusal 替它们答，而 §1.2 的退役清单没有退役这条覆盖 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/judging/__tests__/judging.test.ts` exit 0，且该文件里 `kinds` 不含 `doc-syntax` 那条断言仍在；Task 3 之后同一条臂的注入行是 `declared-section` 且 `length > 0` 再次成立
- `MODE_SHELLS` 的「Written shape」句子整句删掉，`render.test.ts` 里断言它含两个规则名的臂**反成整词零读、不是删掉**，针从零件拼出（`["line", "coordinate"].join("-")` 这一形，与 `check.test.ts` 的 (b) 同形）—— 一个被删掉的字符串字面没有编译器为它报红，句子就还能被悄悄加回来；同批把 `identity.test.ts` 里那句把 section 的散文说成「falling through to `line-coordinate`」的注释改掉（它描述退役**前**的行为，留着就是一处活着的退役名） — checkable: `rg -n 'line-coordinate|live-arithmetic' packages/cdd-engine/src` 无输出（exit 1）—— 这一条**不带** `__tests__` 排除：它的两处针（`render.test.ts` 与 `check.test.ts` 的 (b)）都从零件拼出，所以整树没有一处需要豁免文件
- `check.test.ts` 的合成行改用一个仍然活着的规则 id（例如 `change-history-date-shape`），那句 `skipped (closed document)` 的断言保持不变 — checkable: `rg -n 'line-coordinate|live-arithmetic' packages/cdd-engine/src/surface` 无输出（exit 1），且该测试文件的 yield 断言仍通过
- 在同一个测试文件里把那条断言加厚成两条：(a) 活着的行在闭档文档上让位（`change-history-date-shape: skipped (closed document)`）、在开档文档上不让位 —— 这是合成行能证明的全部，`surfaceOf` 注入 `ruleRows`，那条臂看不见注册表；(b) 「两条退役 id 不再有任何行」读在 `RULE_REGISTRY` 的 id 集上（`docs/judging/rules.ts#RULE_REGISTRY` 里两条 id 零命中），不读在注入的夹具上，针从零件拼出（`["line", "coordinate"].join("-")` 这一形）—— 所以整树那条零读不必为它开例外 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/surface/commands/__tests__/check.test.ts` exit 0；在 `rules.ts` 里重新加回一条退役 id 的行声明后（b）变红
- 模块头注释里两条规则名从 doc-scope 家族清单删掉 — checkable: `rg -n 'line-coordinate|live-arithmetic' packages/cdd-engine/src/docs/judging/invariants.ts` 无输出（exit 1）
- 在 `identity.test.ts` 把 §1.2 的退役清单落成逐名**整词**零读臂。**读面是 `Scan` 同一次行走的生产源扫面**（`Scan#walk` 已经在跳过 `__tests__` 目录）：臂自己的字面针写在这个测试文件里，因此落在扫面之外 —— 这不是一条豁免而是一条分工：扫面判「生产源里还有没有这个名字」，臂判「这个名字又回来了就红」。所以本任务里扫整树的那几条 `rg` 带上同一个排除（`--glob '!**/__tests__/**'`），而两条规则 id 的那条整树读（本节验收第一条）**不带**排除，因为它的两处针都从零件拼出。删掉一条臂不是一条绿路：那几条 `rg` 只读生产源，臂是这些名字在 `__tests__` 里唯一的读法，而本节验收第四条要求这些臂在树上 —— 两半各判一半：少一半，另一半就没有被读的对象。读法不能是 `Scan#filesUsing` 的 `includes` —— 它是子串读，交付后仍会命中两处不是退役目标的东西：`FaceRow` 命中 `packages/cdd-engine/src/run/gate/preflight.ts#FaceRows`（同文件的 `FACE_ROWS` 也在），`gaps` 命中 `docs/judging/completion.ts` 的「DIFFERENT gaps」与 `docs/judging/invariants.ts` 的「face gaps」·「without gaps or duplicates」；而 `preflight.ts` 与这两处散文都不在任何任务的 `Files` 上，臂于是红在一个本波不许碰的文件上。子串读还把 `DocFace` 塌进 `DocFaceEntry`、把 `ProseLine` 塌进 `ProseLines` / `ProseLineRecord`，正是本节禁的「一个名字替另一个站岗」。所以每名一条带词边界的读（同文件 `Scan` 的整词变体）：`DOC_FACES` · `FaceMap` · `DocFace` · `DocFaceEntry` · `FaceRow` · `HEADING_ANCHOR` · `ProseLine` · `ProseLineRecord` · `ProseLines` · `ProseWalk` · `ProseFace` 各一条，`LineCoordinateInvariant` · `LiveArithmeticInvariant` · `LINE_COORDINATES` · `LIVE_ARITHMETIC` 四条同批，`gaps` 那一臂读成员形 `ProseFace.gaps` / `#gaps`（裸词在读半页散文里活着，不是残留），再加 `docs/index.ts` 的 `ProseLine` 导出；`run/gate/preflight.ts#FaceRows` 是既有邻居：留在树上、不进任何任务的 `Files`、整词读不命中它；`tsc --noEmit` 是它旁边那条读（它红在残留的读者上，读不到残留的声明）— checkable: `rg -nw 'DOC_FACES|FaceMap|DocFace|DocFaceEntry|FaceRow|HEADING_ANCHOR' packages/cdd-engine/src --glob '!**/__tests__/**'` 与 `rg -n 'ProseFace\.gaps|#gaps' packages/cdd-engine/src --glob '!**/__tests__/**'` 各无输出（exit 1），`pnpm -C packages/cdd-engine exec vitest run src/docs/identity/__tests__/identity.test.ts` exit 0；在 `registry.ts` 重新导出一个 `FaceMap` 后那一条臂变红

#### Acceptance
- `rg -n 'line-coordinate|live-arithmetic' packages/cdd-engine/src` 无输出（exit 1）—— 两条规则 id 在引擎源码里零残留（含合成夹具与模块头）
- `rg -nw 'ProseLines|ProseWalk|ProseFace|ProseLineRecord|ProseLine' packages/cdd-engine/src --glob '!**/__tests__/**'` 无输出（exit 1）—— 整词读：`ProseLine` 不替 `ProseLines` / `ProseLineRecord` 站岗；`__tests__` 排除是 `Scan#walk` 那条生产源扫面本身，臂的字面针正是它排除的那一片（见本任务最后一条步骤）
- `rg -nw 'DOC_FACES|FaceMap|DocFace|DocFaceEntry|FaceRow|HEADING_ANCHOR' packages/cdd-engine/src --glob '!**/__tests__/**'` 无输出（exit 1）—— 整词读：`run/gate/preflight.ts#FaceRows` 是既有邻居，子串读会把它算成残留，它留在树上，也不在任何任务的 `Files` 上；`__tests__` 排除的理由与上一条相同
- 退役清单在 `packages/cdd-engine/src/docs/identity/__tests__/identity.test.ts` 上有逐名整词零读臂，不只是一次性 `rg`：重新导出一个退役名字会让该套件变红；这些臂不是那几条 `rg` 的备胎，删掉任一条就让这一条验收不成立；`gaps` 那一臂读成员形 `ProseFace.gaps` / `#gaps`，裸词 `gaps` 在 `completion.ts` 与 `invariants.ts` 的散文里活着
- 闭档面两条读：`check.test.ts` 的合成行进一次闭档、一次开档 —— 活着的行在闭档文档上让位（`change-history-date-shape: skipped (closed document)`）、在开档文档上不让位；「两条退役 id 不再有任何行」读在 `RULE_REGISTRY` 的 id 集上，不读在注入的夹具上（`surfaceOf` 注入 `ruleRows`，那条臂看不见注册表），针从零件拼出，所以整树那条 `rg` 不必为它开例外。两条行不在表里之后，跳过行就失去来源：任何一次 `check` 都印不出 `line-coordinate: skipped (closed document)`。`check` 的面只印 finding、跳过行与图 issue —— 一条判过且干净的规则不留行，所以那行 `cdd check: passed` 与退出码都不回答"哪条规则跑过"，那条事实在下一个任务的 every-row 面上读
- `pnpm -C packages/cdd-engine exec vitest run src/docs/judging/__tests__/judging.test.ts src/docs/identity/__tests__/identity.test.ts src/surface/commands/__tests__/check.test.ts src/surface/render/__tests__/render.test.ts` exit 0；`pnpm exec tsc --noEmit -p packages/cdd-engine` exit 0
- 附录臂在本波之后仍存在，它的注入行在 Task 3 落到 `declared-section` 上（`length > 0`、所有 kind 同一个 id）；本波摘掉的那半不换成任何别的行 —— 一条不报的注入行会让这条臂证明相反的结论

#### DependsOn
1

### Task 3: `declared-section` —— 结构判决接住零候选臂

#### Objective
面表退役带走了它的零候选臂：`#ProseFace#gaps` 报"这个 heading 没有声明 face"，面表不在，这个 formulation 也就没有了。它接住的**结构**判决不能一起丢 —— 一段标题结构必须是该 doc-type 的声明面认领过的 section（任何层级），以及正文不得出现在第一个 `## ` 之前。

新规则 `declared-section`（实现 `DeclaredSectionInvariant`），`id` 与 `name` 是同一个字面量。**“已声明”用解析面自己的回答者**：`docs/identity/doc-parse.ts#DocParser#declaredSection` 遍历声明面里 `walk: "heading"` 的那些位置，逐个交给 `DocParser#headingMatches` 测它自己的 `match` —— 一个 `RegExp` 按字面测这个 heading，一个字符串接受它自身以及以它开头的 heading（`## Constraints` 这个位置因此接受 `## Constraints and caveats`）；`valuePattern` 在这条路径上一次也不读，那两支在 `#sectionConforms` 里，只服务表段定位。`sectionsOf` 正是用这个回答者决定哪些 rank-2 heading 是 section。两者今天一个私有、一个 `protected static`，而 `DeclaredSectionInvariant` 是另一个模块里 `Invariant` 的子类，两个都读不到 —— 所以本波把这一对比较提成 `doc-parse.ts` 上一个可达的读法（同一模块里一个静态成员），`sectionsOf` 与新规则各读它一次；规则里不再出现第二份比较。**"已声明"是一个析取：这个 heading 自己被一个已声明位置接受，或它的某个祖先被接受。** 规格 §2.1 与 §2.2 写的正是这两半 —— 一个已声明 `## ` 之下的 `### ` heading 上这条规则沉默（祖先认领它），而拼写合不合声明形是 `domain` 的面，不是这一条的。所以那个共用读法答的是这个析取，不是「这个 heading 自己匹不匹配」：只读 heading 自身，`## Constraints` 之下的每一个 `### ` 都会变成一条 block finding，而退役的 `#ProseFace#gaps` 从不这样判（`FaceMap.roleIn` 继承祖先的 role，一个子 heading 落在被认领的 section 里就是被认领的）。谓词因此一个 heading 一次调用，祖先链就是它答第二半的输入：这个 heading 与它的每一个祖先各做一次 `match` + `from` 配对 —— 该节点被某个 `walk: "heading"` 位置的 `match` 认下，且它自己的祖先前缀到达那个位置的 `from`。

**"已声明"还带位置自带的 `from` 一格。** 一个位置接受一个 heading 要两件事同时成立：`DocParser#headingMatches` 按 `match` 认它，且这个 heading 的祖先链到达该位置的 `from`（`from: "root"` 恒满足 —— `sectionsOf` 的候选全在文档根下，它的答案因此不变）。只读 `match` 会放过一整个落位：`docs/identity/registry.ts` 的 `Constraint delta sub-heading` 一行 `match` 是 `/^### /`、`from` 是 `## Constraints`，单读 `match` 就接受**任何** `### ` heading —— plan 正文开头一个 `### Foo` 于是答「已声明」，而退役的 `line-coordinate` 交付前在那一行上报过一条。所以共用读法的入参里带上这个 heading 的祖先链。`SectionOrderInvariant#registryAnchorFor` 是另一件读法（对已声明 anchor 它的前缀支不可达），本规则不沿用它，也不假装两者给同一个答案。

**这个读法以 `ElementRegistry` 为参数。** 它读的是「这份 registry 集合里，`walk: "heading"` 的位置接不接受这个 heading」，所以 registry 集合是它的输入而不是它对模块常量的隐式依赖：生产路径上新规则喂给它 `this.registry(ctx)`（`Invariant#registry`，即 `declaredRegistries[ctx.docKey]`），夹具直接喂一份自己造的集合。这个读法是一个**谓词**，不是一份候选集：它问「这份 registry 认领过这个 heading 或它的某个祖先没有」，答是或否 —— 与它今天在 `DocParser#declaredSection` 上的形一致，只多一个 registry 实参与一条祖先链。

**被判的集合与判定用的注册表是两件东西。** 候选集由树派生，不由声明面派生：前半的候选是**文档自己的 heading 节点（任何层级）**（`docs/grammar/markdown-tree.ts#MarkdownTree#headings`），后半的候选是**第一个 `## ` 之前的正文块**（那片 block 节点整体算一个落位）；围栏代码块里引用的 `## ` 样本是散文，不是结构。从声明面的 `## ` 级 anchor 列算候选集是一个恒真的写法 —— 每个已声明 anchor 都被它自己接受，未声明的 heading 根本进不了候选，违规臂因此永远跑不出来，那条规则交付的是一行判不出东西的声明。声明面在这条规则里只做一件事：提供谓词的 registry 入参。

**哪一句动了。** 步骤 1 的候选集来源从 `this.registry(ctx)` 的 anchor 列改回树 —— 前半是文档自己的 heading 节点，后半是第一个 `## ` 之前的正文块；谓词的 registry 实参仍是 `this.registry(ctx)`，两件事分开。步骤 5 的零候选臂不再声称 `Judge` 层有一个元素 registry 的注入面 —— `JudgeOptions` 只注入规则表，`Judge#contextOf` 的 `registries` 取自常量，所以 `judgeOver` 收到的是规则行而不是 registry 集合。臂因此分两半读：谓词直接调用（喂一份夹具集合），候选集读规则取它的那一处（树），都不经过 `Judge`。

行四格照它的结构邻居写全（`presence` / `section-order`）：`docTypes: "all"` · `severity: "block"` · `seat: ["dispatch", "close"]` · `skipWhenClosed: false` —— 最后一项是"closed 文档仍被这条规则判"的事实：闭档文档上它仍给出自己的读数，而这条读数只留在 every-row 面（dispatch 预览的 `checked:` 块）上，`check` 不印它。

#### Files
- Modify: `packages/cdd-engine/src/docs/judging/invariants.ts` —— `DeclaredSectionInvariant`
- Modify: `packages/cdd-engine/src/docs/judging/rules.ts` —— `declared-section` 一行
- Modify: `packages/cdd-engine/src/docs/identity/doc-parse.ts` —— 把 `#declaredSection` / `#headingMatches` 的那对比较提成一个可达、共用的读法，它以 `ElementRegistry` 为参数、并带上 heading 的祖先链（析取的祖先半边与 `from` 那一格都读它）
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts` —— 违规臂 · 邻居臂（逐条规则） · `from` 那一格的 `plan` 夹具 · 零候选生产者臂 · every-row 臂（`ruleRows` 加 `skipReasonOf`） · 附录臂的注入行改指本规则

#### Consumes
- 规格 §2.1（四格 · 定位器 · 两个落位）、§2.2（为什么它不是重建散文门）
- `packages/cdd-engine/src/docs/identity/doc-parse.ts#DocParser#declaredSection` 与 `#headingMatches`（今天两个都不可达，本波提成共用的一个读法）

#### Produces
- `packages/cdd-engine/src/docs/judging/invariants.ts#DeclaredSectionInvariant`
- `packages/cdd-engine/src/docs/identity/doc-parse.ts` 上一个由 `sectionsOf` 与新规则共用的“这个 heading 认领过没有”谓词（签名 `(registry, heading, ancestors) => boolean`：一份 `ElementRegistry`、一个 heading 与它的祖先链；它答的是析取 —— 这个 heading 或它的某个祖先被这份集合认领过没有，不是模块常量，也不是候选集）
- `RULE_REGISTRY` 的 `declared-section` 行（四格)

#### Steps
- 写 `DeclaredSectionInvariant`：候选集从树上算 —— 前半是文档自己的 heading 节点（任何层级），后半是第一个 `## ` 之前的正文块（围栏里的 `## ` 样本不算结构）；每个候选 heading 交给那个以 `ElementRegistry` 为参数的谓词问一次，谓词的 registry 实参是 `this.registry(ctx)`（生产路径上它正是 `declaredRegistries[ctx.docKey]`），候选集不从它算 — checkable: 一条夹具在正文第一个 `## ` 之前放一行 → 一条 finding；同一夹具删掉那行 → 零；开头放一个未声明的 `## Foo` 的夹具 → 一条
- 把解析面的回答者提成共用的一个读法：`#declaredSection` 与 `#headingMatches` 的那对比较成为 `doc-parse.ts` 上一个可达的静态成员，签名是 `(registry: ElementRegistry, heading: string, ancestors) => boolean`，`sectionsOf`（空祖先链）与 `DeclaredSectionInvariant`（该 heading 的祖先链）各调它一次，谓词自己答析取（一个 heading 一次调用，祖先链是它答第二半的输入） — checkable: 一份带 `## Constraints and caveats` 的 phase-spec 夹具上两者同答（`sectionsOf` 把它归给 `## Constraints`，新规则对它沉默）；把规则里的调用换成一处本地等值比较，同一夹具变红
- 写违规臂与邻居臂：未声明的 `## Foo` → 一条；落在第一个 `## ` 之前、没有任何已声明祖先的 `### Foo` → 一条（层级不决定这条判决）；邻居臂用同一份 phase-spec 夹具上的 `## Design`（`declaredRegistries` 在 `## ` 一级登记过它，位置是字面 `## Design`，`#headingMatches` 因此按字面接受它；`valuePattern` 是精确形，`domain` 也与它同答）— checkable: 三条夹具各自的期望成立，且邻居臂所在的那份夹具在 `## Design` 上零 finding。`from` 那一格**另用一份 `plan` 夹具读**，不在这份 phase-spec 上读：`Constraint delta sub-heading`（`match: /^### /`、`from: ## Constraints`）是 `plan` 的声明；plan 夹具两读：正文开头一个 `### Foo` → 一条（没有任何已声明祖先，下面也没有正文 —— 退役的 `line-coordinate` 交付前在同一处报的正是一条；单读 `match` 不读 `from` 会把它错当已声明），同一个 `### Foo` 落在 `## Constraints` 之下 → 零，但这一读是**邻居臂，不是析取的证明**：`Constraint delta sub-heading` 自己就接受它（`/^### /` 认这个 heading 本身，祖先链又到达它的 `from`），所以一个只问 heading 自身、不问祖先的实现同样沉默 —— plan 的声明面上没有一条 `### ` 级位置能在 `## Constraints` 之下把析取隔离出来，`/^### /` 接受那个 section 下的每一个 `### `。析取的祖先半边由同一份 phase-spec 夹具上的一读隔离：已声明的 `## Design` 之下的一个 `### Foo` 沉默（那里没有任何位置认它本身 —— `### N. group heading` 的 `/^### \d+\. /` 与 `#### N.M item heading` 的 `/^#### \d+\.\d+ /` 都不匹配 `### Foo` —— 只有祖先 `## Design` 认领它，只读 heading 自身的实现会在那里报一条），这是 §2.2 写的第二半。`### Goal` 是 charter 声明面上的位置（`plan` 与 phase-spec 的声明面上都没有它），对 `from` 那一格没有读数，所以这一格拿 `### Foo` 读、不拿它读 — checkable: plan 夹具两读各自的期望成立（`from` 那一读一条、`## Constraints` 之下那一条邻居臂零条），phase-spec 夹具上 `## Design` 之下的 `### Foo` 零 finding、而只读 heading 自身的实现会把它报成一条，且 `### Goal` 不出现在任何一份夹具里
- 把附录臂的注入行改指 `declared-section`（Task 2 摘掉的那一半从这里回来）：附录夹具的 `## Appendix — an example block` · `### Task 1: an example` 与两个 `#### Objective` 在这份 charter 的声明面上都没有位置，所以单行 registry 下的 `length > 0` 与「所有 kind 是 `declared-section`」两项断言原样成立。**不补回这一半不是绿路**：它证明的是普通行真的走进了非 plan 文档里的任务形附录，而不是一条 refusal 替它们答，而退役的两条规则带走了同一个证明 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/judging/__tests__/judging.test.ts` exit 0，且该臂的 `length > 0` 与所有 kind 同一个 id 两项断言都在；把 `## Appendix — an example block` 改成 `## Constraints` 后这条臂变红（已声明位置认领它）
- 写前置 heading 臂：`## Constraints and caveats` 上三条规则各答各的 —— `declared-section` 沉默（`## Constraints` 这个位置接受它及其前缀）、`section-order` 沉默（它不落在 `valuePattern` 认出的顺序序列里）、`domain` 报一条 block（`valuePattern` 是精确的 `^## Constraints$`）— checkable: 同一夹具上逐条断言三个输出（不以“整篇沉默”背书）
- 写零候选生产者臂：候选集由树派生、判定用的注册表由声明面注入，两件事分开读，不手写计数 —— 臂分两半。（a）谓词半边：直接调用 `doc-parse.ts` 上那个读法，先拿一份完整的夹具集合问 `## Design`（答 `true`），再从同一份集合里删掉 `## Design` 那个 anchor 问同一个 heading（答 `false`）—— 同一份集合换一份声明面就换一次回答。（b）候选集半边：读规则取候选集的那一处，它的输入是树的 heading 节点，不是 registry 的 anchor 列 —— 把同一份夹具文档里的那个 `## Foo` 删掉，候选集跟着少一个（违规臂从一条变零），而谓词的 registry 集合一个字也没动。两半都不经过 `Judge`，那里没有元素 registry 的注入面 — checkable: 两次调用在同一份夹具上给出两个相反的答案；把规则取候选集的那一处改回 `this.registry(ctx)` 的 anchor 列后，`## Foo` 那条违规臂变红（候选集里只剩已声明的 anchor，谓词对每一个都答 `true`）；把谓词的 registry 实参改回模块常量后（a）的两个答案塌成同一个
- 加 `rules.ts` 一行，四格写全 — checkable: `rg -n 'declared-section' packages/cdd-engine/src/docs/judging/rules.ts` 有输出，且该行的 `skipWhenClosed` 是 `false`
- 写 every-row 臂：`judging.test.ts` 从 `docs/index.ts#Documents#ruleRows()` 取出 `declared-section` 那一行，用 `docs/judging/reading.ts#skipReasonOf` 在一份闭档文档上断言它答 `null`（`skipWhenClosed: false` 的事实），所以 dispatch 预览的 `checked:` 块上这一行读 `passed`；`check` 不在这个面上，它只印 finding、跳过行与图 issue — checkable: 该臂 exit 0，且把那一行的 `skipWhenClosed` 改成 `true` 后同一条臂变红（`skipReasonOf` 答 `closed-document`）

#### Acceptance
- 违规臂（phase-spec 夹具）：未声明的 `## Foo` 一条 · 第一个 `## ` 之前的正文一条 · 第一个 `## ` 之前、没有任何已声明祖先的 `### Foo` 一条 —— 判的集合是树，不是声明面；零候选生产者分两半读：同一个 heading 在完整 registry 集合上答 `true`、在同一集合少了那个 anchor 后答 `false`（谓词直接调用，不经过 `Judge`），而候选集随夹具文档的 heading 节点增减（删掉 `## Foo` 后违规臂归零，registry 集合不动）
- 邻居臂逐条规则（同一份 phase-spec 夹具）：`## Design`（`## ` 层已声明）上 `declared-section` 零条；一个已声明 `## `（`## Design`）之下的 `### ` heading 上它同样沉默（祖先认领它）；`## Constraints and caveats` 上 `declared-section` 沉默而 `domain` 报一条 block，两条规则不给相反答案，也不写成对整份夹具的整体沉默断言
- 解析面的共用读法：`sectionsOf` 与 `DeclaredSectionInvariant` 在 `## Constraints and caveats` 上同答 —— 两者能同答的范围是 rank-2 heading（`sectionsOf` 读 `tree.sections()`，只到 rank-2），`## Constraints and caveats` 就是这一格上的读点；一个 `### ` 级的 heading 它没有答案，所以 `from` 那一格不由「两者同答」证明，它由下一条的 `from` 那一读证明（析取那一半由同一份 phase-spec 夹具上 `## Design` 之下的 `### Foo` 证明）
- `from` 那一格（`plan` 夹具）：正文开头一个 `### Foo` 一条 finding —— 这一读判 `from`：`Constraint delta sub-heading` 的 `match` 是 `/^### /`，单读 `match`、不看祖先链到达哪一格，会把它错当已声明。同一个 `### Foo` 落在 `## Constraints` 之下零条，但那是**邻居臂**（那个 section 之下的 `### ` 一律被 `Constraint delta sub-heading` 认下，沉默照常成立），不是析取的证明 —— 认下它的是那个位置自己的 `match`，只读 heading 自身的实现同样沉默。析取那一半因此由同一份 phase-spec 夹具上 `## Design` 之下的 `### Foo` 判：那里没有位置认它本身，只有祖先认领它，只读 heading 自身的实现会报一条 —— 两半各有一读，一读只判一半
- 附录臂改指后仍成立：非 plan 文档的任务形附录（`## Appendix — an example block` · `### Task 1: an example` · 两个 `#### Objective`）在单行 registry 上产出的每一条 kind 都是 `declared-section`，且至少一条 —— 普通行走进了这份附录，不是一条 refusal 替它们答
- every-row 面：dispatch 预览的 `checked:` 块（`run/gate/preflight.ts#PreFlight#ruleRows` 造行、`surface/render/route.ts#RouteRenderer#checkedBlock` 印行），或直接读 `docs/index.ts#Documents#ruleRows` 加 `docs/judging/reading.ts#skipReasonOf`，在干净文档上有 `declared-section` 一行且读数是 `passed` —— 判过的规则只在这个面上留行；`check` 只印 finding、跳过行与图 issue，一条干净的规则在它上面不留行，所以 `check` 既不是这条事实的读面，也不能当作"这条规则跑过"的证据
- `pnpm -C packages/cdd-engine exec vitest run src/docs/judging/__tests__/judging.test.ts` exit 0

#### DependsOn
2

### Task 4: 依赖面一个读者 —— crosslink、语法读者、图腿

#### Objective
`DependsOn` 这个表面今天有两个读者：`CrosslinkInvariant#dependsOnOf` 对每一行扫出所有整数，`docs/grammar/task-blocks.ts#TaskBlocks#dependsOnOf` 只读第一个非空行、并把 `（…）` 尾当散文剥掉。一句 `DependsOn: 3（理由见 #42）` 于是有两个答案。

交付把一个读者留给这个表面：crosslink 走语法读者，前者删除；**语法读者读该字段下的每一条 `DependsOn id` 值行**（注册表按值行声明了这个元素），每行各自剥散文尾、按分隔符切 token、取并集。这会**给图腿新增边** —— `TaskBlocks#cycles`、`TaskGraph#depsOf` 与 `LintPass` 的缺边提示都从同一个方法取边，它们随之看见第二个 id 行；这是本块要说明并验收的行为变化，不是副作用。**两个图腿文件不改一个字节**：`docs/judging/task-graph.ts#TaskGraph#edgeOf` 与 `docs/judging/lint.ts#LintPass#declaredEdgesOf` 都经 `blocks.dependsOnOf` 取边，语法读者一宽，三条腿自动同宽 —— 它们的验收是步骤里那四条逐条断言，不是一处编辑；为它们改一行注释只会给这一波添两个没有读数的写面。

#### Files
- Modify: `packages/cdd-engine/src/docs/judging/invariants.ts` —— `CrosslinkInvariant` 改走语法读者，删 `#dependsOnOf`
- Modify: `packages/cdd-engine/src/docs/grammar/task-blocks.ts` —— `TaskBlocks#dependsOnOf` 读全部值行
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts` —— 三条 `DependsOn` 夹具 + 图腿逐条断言
- Modify: `packages/cdd-engine/src/docs/grammar/__tests__/grammar.test.ts` —— 语法读者的多值行夹具（`TaskBlocks` 的夹具已经住在这个文件里，不新开一个只装一条夹具的套件）

#### Consumes
- 规格 §3.1（一表面一读者 · 声明值域是每一条值行 · 图腿新增边的后果 · 三条条件）

#### Produces
- `packages/cdd-engine/src/docs/grammar/task-blocks.ts#TaskBlocks#dependsOnOf`（唯一读者，读全部值行）
- 一个不再有第二个 `DependsOn` 读者的判据面

#### Steps
- 语法读者改成读该字段下每一条 `DependsOn id` 值行、各剥散文尾、取并集 — checkable: 夹具 `1` 一行 + `99` 一行 → 两个 id 都在
- crosslink 改走 `TaskBlocks#dependsOnOf`，删 `CrosslinkInvariant#dependsOnOf`；路线点名：`#planCrosslinks` 拿不到现成的 `TaskBlocks` 实例（判据上下文里没有这个实例 —— `JudgeContext#tree` 是 `MarkdownTree`，`TaskBlock[]` 是解析记录的 `PlanParsed#taskBlocks`、由 `invariants.ts#Invariant#tasks` 读出来），所以它在 `ctx.tree` 上取一次 `TaskBlocks.of(ctx.tree, "plan")`、对每个 block 调一次 `dependsOnOf` —— 一次取、不是一块一次重解析；同时把 `#tasks` 的注释收窄到它仍然为真的那一半（`tasks(ctx)` 自己不第二次解析树），复解析因此是这一处写明的代价，不是一处隐形的即兴 — checkable: `rg -n '#dependsOnOf' packages/cdd-engine/src/docs/judging/invariants.ts` 无输出（exit 1），且 `rg -n 'TaskBlocks\.of' packages/cdd-engine/src/docs/judging/invariants.ts` 有输出（新路线在树上）
- 图腿（`cycles` · `TaskGraph#depsOf` · `LintPass` 的缺边提示）确认读的是同一个方法 — checkable: 同一夹具上逐条断言四个输出（`TaskBlocks#dependsOnOf` 两个 id · `TaskGraph#depsOf` 两个 id · 两块互相依赖时 `cycles` 读出这一对 · `LintPass` 的缺边提示读同一组），各条断言自己的输出
- 三条判据夹具：`3（理由见 #42）` 零 · `3, 42` 且 `42` 未声明一条 · `1` 一行 + 未声明 `99` 一行一条 — checkable: 三条各自的期望成立

#### Acceptance
- `DependsOn: 3（理由见 #42）` 零 finding；`DependsOn: 3, 42`（`42` 未声明）一条；`1` 一行 + `99` 一行（`99` 未声明）一条 —— 判据不退，只换读者
- 第二个 id 行确实是一条边：`TaskBlocks#dependsOnOf` · `TaskGraph#depsOf` · `cycles` · `LintPass` 四个输出各自断言，不以"与某条判据一致"背书
- `packages/cdd-engine/src/docs/judging/task-graph.ts` 与 `packages/cdd-engine/src/docs/judging/lint.ts` 零字节变化 —— `git diff --stat … -- <path>` 对两条路径为空；边集变宽是语法读者的后果，不是两处编辑的后果
- crosslink 的路线是一处 `TaskBlocks.of(ctx.tree, "plan")`（判据侧的 `JudgeContext` 没有别的实例，`PlanParsed#taskBlocks` 是数组不是实例），`invariants.ts#Invariant#tasks` 的注释只覆盖它自己的提取 —— 无新字段加到解析记录上，`doc-parse.ts` 因此不在本任务的 `Files` 里
- `rg -n 'CrosslinkInvariant\.#dependsOnOf|static #dependsOnOf' packages/cdd-engine/src` 无输出（exit 1）—— 树上那个成员写点号（调用 `CrosslinkInvariant.#dependsOnOf`、声明 `static #dependsOnOf`），`CrosslinkInvariant#dependsOnOf` 这种 `#` 连写的形态今天就不命中，所以这条验收读 alternation，不读一个空转的形态
- `pnpm -C packages/cdd-engine exec vitest run src/docs/judging/__tests__/judging.test.ts src/docs/grammar/__tests__` exit 0

#### DependsOn
3

### Task 5: 两处散文词进声明面 —— 依赖格与 `Files` 的 label

#### Objective
两个判断今天从代码里的字面词读出来：`DependencyClauses` 的公开 `static readonly CLASSES`（`hard` · `satisfied`）与私有 `#headOf` 的两个 head 字面（`depends-on` · `‖`），以及 `FileDeclarations` 的 claim 別名（`add` · `新建` · `修改` · `modified`）。前者让一个中文 class 写法被拒，后者让 `创建:` 落进 `other` → claim 为 `none` → 一个 `创建:` 行与同一路径的 `Create:` 行互不相见。

两处各给一条声明行，**行声明在 `docs/identity/registry.ts` 的声明面里**（与 `declaredRegistries` 并列），判据读它 —— **不经过 `Translator`**：那个 canonicalize 是全文子串改写，把 `add` 当识别别名会让 `padding` 变成 `pcreateing`，也会改写中文散文里的「修改」。`LocalizedWord` 的形也载不住 `add` / `modified`（英文拼写，没有 locale 列）。

**依赖格这一处的退役按符号点名，不按措辞改写。** 公开成员 `DependencyClauses.CLASSES` 删掉（它是 §1.2 点名的那种无读者的公开导出形状，`tsc` 不会替你报它），`#classAndAnnotationHold` 改读声明行；私有 `#headOf` 的两个 head 字面换成声明行的读法，`#headOf` 仍私有、`DependencyClause.kind` 那个判别式不动 —— `"depends-on" | "none"` 是识别结果的类型，不是判定用的字面词。

`Files` 的 label 行是**一行两列**：`拼写 → verb` 与 `拼写 → claim`（`Add:` 的 verb 是 `other`、claim 是 `create`，一列载不住两个事实）。词表外的 label 由读者回一个带比较词的 `outside` 判别式，消费者据此印一条 finding。`other` / `Other` 在 claim 列上是同一个词的两种写法，不是两行：**一行**拼写 `other` 认领 `none`，`Other` 经小写归一落到它（`#labelWordOf` 先把拼写小写再查行）；写成第二行就有一行永远查不到，那正是 §1.2 禁的死声明 —— 语料里四条既有的 `Other:` 行因此不会变红。`PAREN_DEPTH` **不进声明面**：它接受全角与半角两套括号、什么也不拒，不是判定词，留作代码表并写一句理由。

#### Files
- Modify: `packages/cdd-engine/src/docs/judging/invariants.ts` —— `DependencyClauses` 读声明，删公开的 `DependencyClauses.CLASSES`，`#headOf` 的两个 head 字面换成声明行的读法（`#headOf` 仍私有、`DependencyClause.kind` 不动）；`FileDeclarations` 的 verb/claim 读声明，删 `VERBS` / `CREATE_LABELS` / `MODIFY_LABELS`；`FileClaim` 增 `outside` 判别式；`SingleCreateInvariant` 印词表外的 label
- Modify: `packages/cdd-engine/src/docs/identity/registry.ts` —— 两组声明行（依赖格的 head · class；`Files` label 的 verb · claim）
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts` —— 夹具一组（含词表外 label 与它的裸续行）
- Modify: `packages/cdd-engine/src/docs/identity/__tests__/identity.test.ts` —— 声明行本身的成员表读法（行键不重复 · 每行读回自己那列的值 · 两列的成员集各自与引擎自己的闭类型 `FileVerb` / `FileClaim` 对齐：期望值是一份被 `tsc` 逼着穷尽的字面记录，测试不在运行期读任何文档散文），外加三条排除臂（不进 `localeRows` · 全文 `canonicalize` 不改写散文 · `src/docs/**` 对 `src/surface` 的 import 零命中，第三条要一个从 `src/docs` 出发、目标解到 `ENGINE_ROOT/src/surface` 的新读者）

#### Consumes
- 规格 §3.2（两样东西 · 为什么不进 `Translator` · `PAREN_DEPTH` 的例外 · annotation 仍是自由文本）、§3.3（两列 · `outside` 判别式 · `other` 别名 · `创建:` 与 `Create:` 同判）

#### Produces
- `docs/identity/registry.ts` 的两组声明行（依赖格词表 · `Files` label 词表）
- `FileClaim` 的 `outside` 判别式 —— 带比较词的标签变体 `{ kind: "outside"; word: string }`，不是一个字面成员（`Record<FileClaim, …>` 的键域只收 `string | number | symbol`，一个对象成员会让那份记录连编译都过不了）；加宽一个既有导出联合，`docs/index.ts` 已经导出 `FileClaim`，所以不新增第二处导出，这一行不进任何任务的 `Files`
- `DependencyClauses` 与 `FileDeclarations` 的声明读取

#### Steps
- 依赖格的 head 字面与 class 集进声明行，`DependencyClauses` 读它，两样都按符号退役：公开成员 `CLASSES` 删掉（`#classAndAnnotationHold` 改读声明行），私有 `#headOf` 的两个 head 字面换成声明行的读法；`PAREN_DEPTH` 留作代码表并写一句"它不拒任何写法" — checkable: `rg -n 'static readonly CLASSES' packages/cdd-engine/src/docs/judging/invariants.ts` 无输出（exit 1）· `rg -n '"hard"|"satisfied"' packages/cdd-engine/src/docs/judging/invariants.ts` 无输出（exit 1）—— 引号形只落在判定字面词上，同一文件建议散文里不带引号的 `hard|satisfied` 不是判定词、因此不在读数里 · `rg -n 'head === "‖"|/\^depends-on' packages/cdd-engine/src/docs/judging/invariants.ts` 无输出（exit 1）—— `#headOf` 体内不再留着那两个 head 字面
- `Files` label 的两列声明行，`FileDeclarations#verbOf` / `#claimOf` 读它，三个字面集合删掉 — checkable: `rg -n 'CREATE_LABELS|MODIFY_LABELS|VERBS' packages/cdd-engine/src/docs/judging/invariants.ts` 无输出（exit 1）
- `FileClaim` 增 `outside` 判别式 —— 标签变体 `{ kind: "outside"; word: string }`，比较词随变体带上来，不是 `FileClaim` 的字面成员之一；`SingleCreateInvariant` 据此印一条 `Files` finding，同一标签只印一次。`#claimSets` 读到 `outside` 时两件事分开做：**该行不主张任何路径**（与 `none` 同一处理 —— 不参与准入，也不进任何 claim 键），同时**在该 label 的拼写上印一次 finding**，去重键是那个词；而且**词表外的 label 也不把 claim 传给裸续行** —— `outside` 是读者答的判决而不是一个 claim，续行按 `none` 记 — checkable: `Foo: x` 的夹具印一行、两个 `Foo:` 行只印一行，且 `Foo: x` 后跟一条裸续行的第二个路径 → 那个路径零 claim（续行按 `none` 记）
- 八条夹具：本地化 class accepted · 本地化 head 写法答 `depends-on` 并带出它的目标 · 越界 clause 拒 · `Add: x` 的 verb 是 `other` 且 claim 是 `create` · `创建:` 与 `Create:` 同判 · `Other: x` 零 finding · 词表外的 label 一条 finding（同一词两行只一条） · 词表外 label 后跟一条裸续行的第二个路径零 claim — checkable: 八条各自的期望成立
- `identity.test.ts` 写声明行本身的成员表读法，三件事：行键（拼写）互不重复，两条行不同时认领一个拼写；每一行的拼写在它那一列的消费者上读回该行声明的值（verb 列走 `FileDeclarations#verbOf`、claim 列走 `#claimOf`，依赖格的 head 与 class 走 `DependencyClauses` 的那两个读法）；行集合与引擎自己的闭类型对齐：verb 列声明的拼写恰好覆盖 `FileVerb` 的四个动词（`other` 是兜底，不占一行 —— 它由一条未登记的拼写读成 `other` 来验），claim 列覆盖 `FileClaim` 的**字面半边**，一份 `Record<Exclude<FileClaim, { kind: "outside" }>, …>` 需五格：四个动词（`create` · `modify` · `test` · `delete`）各一格，`none` 那格写 `["other"]` —— 声明面上认领它的是拼写 `other` 那一行，`Other` 经小写归一落到同一个词，不写第二行。`outside` **不是一格**：它是 `FileClaim` 上那个带比较词的标签变体，而 `Record` 的键域只收 `string | number | symbol`，所以键域取 `Exclude<FileClaim, { kind: "outside" }>` —— 把变体留在键域里，整份记录就是一条 TS2344，连编译都过不了；它答的是「这个词不在词表里」，按定义没有任何一行声明认领它，所以它的答案由那条 `Foo: x` 的夹具证明，夹具同时读那个比较词（finding 印出的 `<label>` 与去重键都从它来），不由一行声明证明。`Other: x` 那条夹具是归一的读法：拼写 `other` 那一行同时认领 `Other` 与 `other` 两个写法。四个别名行各答它今天主张的 claim。期望值是一份写在测试里的 `Record<FileVerb, …>` / `Record<Exclude<FileClaim, { kind: "outside" }>, …>` 字面记录：字面半边多一个成员 `tsc` 就红，所以它既不是手抄的清单，也不是对散文的运行时读 —— §3.3 是这份声明的作者出处，测试一次也不读 `docs/kairos/**` — checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/identity/__tests__/identity.test.ts` exit 0，`rg -n 'p57-design' packages/cdd-engine/src` 无输出（exit 1）；五个变异各点红它一条：两条行共用一个拼写 · `#claimOf` 改读 verb 列（`Add: x` 的 claim 读成 `other`） · 删掉拼写 `other` 那一行（`none` 那格的期望是 `["other"]`，少一行就红） · 从 `FileVerb` 删掉一个动词成员（`Record<FileVerb, …>` 少了那一项，`pnpm exec tsc --noEmit -p packages/cdd-engine` 红） · 从 `FileClaim` 删掉 `outside` 变体（`#claimOf` 的 `outside` 分支回一个不再是 `FileClaim` 的值、`#claimSets` 读不到 `.kind`，`tsc` 红）
- `identity.test.ts` 加三条排除臂（声明行不进 `DocumentsOptions#localeRows` 的别名字典、`RowSource.read` 的全文 `canonicalize` 不改写正文里的同形字、`src/docs/**` 对 `src/surface` 的 import 零命中）—— 第三条不能复用同文件的 `SpecifierScan`：它把两端都解在 `DOCS_ROOT` 下（`from` 与 `to` 各是 `path.join(DOCS_ROOT, …)`），`new SpecifierScan("identity").reaches("surface")` 因此指向一个不存在的 `src/docs/surface`、按构造恒为零，交付的是一条连自己要判的违规都看不见的臂；这一条另写一个读者，`from` 扫 `packages/cdd-engine/src/docs` 的非测试模块，`to` 解到 `packages/cdd-engine/src/surface` — checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/identity/__tests__/identity.test.ts` exit 0；把声明行接进 `localeRows` 后第一条臂变红，在 `packages/cdd-engine/src/docs/identity/` 下任一非测试模块加一行 `import { WORDS } from "../../surface/words/words.ts";` 后第三条臂变红

#### Acceptance
- `创建: x` 与 `Create: x` 主张同一件事（同一夹具上两条 `Create:` 仍拒）；`Add: x` 的 verb 是 `other`、claim 是 `create`
- `Other: x` 零 finding（语料里四条既有行不会变红）；词表外的 `Foo: x` 一条 finding，同一标签只印一次；该行不主张任何路径，它后面的裸续行按 `none` 记（续行的路径不被它主张）
- 声明行不进 `Translator` 的别名字典（`DocumentsOptions#localeRows` 原样），散文里的同形字经 `canonicalize` 后一字不变，`packages/cdd-engine/src/docs` 对 `surface/` 的 import 零命中 —— 三条排除各有一条套件臂，第三条的读者把目标解到 `packages/cdd-engine/src/surface`（不是 `DOCS_ROOT` 的兄弟），一条 `docs/identity` 下指向 `src/surface` 的 import 点红它
- 声明行上有一条成员表读法：行键不重复、每行读回自己那列的值、两列的成员集各自与引擎自己的闭类型（`FileVerb` / `FileClaim`）对齐 —— claim 列那份记录有**五格**：四个动词各一格、`none` 写 `["other"]`（`Other` 经小写归一落到这一行，声明面上不写第二行）；`outside` 不在键域里 —— 它是 `FileClaim` 上带比较词的标签变体，而 `Record` 的键域只收 `string | number | symbol`，所以键域取 `Exclude<FileClaim, { kind: "outside" }>`，它的答案（含那个比较词）由 `Foo: x` 的夹具给；期望值是一份被 `tsc` 逼着穷尽的字面记录，它不读 `docs/kairos/**`，§3.3 只是作者的出处；五个变异各点红一条（共用拼写 · `#claimOf` 读 verb 列 · 删掉拼写 `other` 那一行 · 从 `FileVerb` 删一个成员 · 从 `FileClaim` 删 `outside` 变体 —— `#claimOf` 的回值不再是 `FileClaim`，`tsc` 红）
- `FileClaim` 加宽 `outside` 判别式不新增第二处导出（`docs/index.ts` 已经导出它），所以没有一行 `Files` 声明只为导出而存在
- 依赖格的本地化 class 写法 accepted，越界 clause 仍拒；本地化 head 写法答 `depends-on` 并带出它的目标（head 词表与 class 词表同有一个「来源是声明行」的臂）；`PAREN_DEPTH` 仍是代码表且带那句理由
- 依赖格的两样判定字面词各有退役读：`rg -n 'static readonly CLASSES' packages/cdd-engine/src/docs/judging/invariants.ts` · `rg -n '"hard"|"satisfied"' packages/cdd-engine/src/docs/judging/invariants.ts` · `rg -n 'head === "‖"|/\^depends-on' packages/cdd-engine/src/docs/judging/invariants.ts` 三者皆无输出（exit 1）—— 公开的 class 集不在树上，`#headOf` 体内不再比较 head 字面；`DependencyClause.kind` 的 `"depends-on" | "none"` 判别式仍在（识别结果的类型，不是判定词）
- `rg -n 'CREATE_LABELS|MODIFY_LABELS' packages/cdd-engine/src` 无输出（exit 1）
- `pnpm -C packages/cdd-engine exec vitest run src/docs/judging/__tests__/judging.test.ts src/docs/identity/__tests__/identity.test.ts` exit 0

#### DependsOn
4

### Task 6: placeholder 的豁免来源换成声明

#### Objective
`Invariant#isPlaceholder` 用四个字面串关掉九个面（空值 · `Pending` / `[Pending]` · `<…>` 链接占位 · `:::fill`）。交付后它的判定依据是声明，不是字面词：链接目标与 slug 值读同一份声明（三条占位形行：`<…>` · `Pending` / `[Pending]` · `:::fill` 前缀），front-matter 槽那一支的豁免得由调用点的槽分类（`docs/identity/project.ts#Projector#skeleton`，本身从声明格算出来）放行，本方法自己不读槽分类。

两条边界必须写死：**空值恒豁免** —— 它不是一个词，是缺席；"缺"归 `presence`，不归词表，所以它不在声明面上占一行。**表格格的占位形留在各 cell 自己的 `valuePattern` 里**（已经声明过、不改）：`DomainInvariant` 的表格支从不读 `isPlaceholder`，`Dependency cell` 的 `^.+$` 就是"空即缺陷"的守卫 —— 空掉会同时滑过值域与格子文法两半。

**签名不动，doc-type 的差异落在调用点。** 声明行按**占位形**三条登记（`<…>` 链接占位 · `Pending` / `[Pending]` · `:::fill` 前缀），不带 doc-type 键 —— 行的是形，不是面；`Invariant#isPlaceholder` 保持 `(target: string)`，它的调用点零改动，三个面（链接目标 · slug 值 · front-matter 槽的填充值）读同一组声明行。**第三行是今天那第三支的家**：`:::fill <slot>` 写在链接目标或 slug 值上今天豁免、交付后仍豁免（`Pending` / `[Pending]` 同理），所以这一波没有一行行为变化要判 —— 反过来，若把这一支退役而不加行，两个读面上的豁免会静默消失，而计划、规格与验收都没有一行判它。§3.4 的「按 doc-type 登记」因此落在既有的一处：front-matter 那一支的豁免条件由调用点的 `DomainInvariant#skeletonFills(ctx, anchor)` 判，而 `ctx.skeleton` 本身就是按 doc-type 投出来的 `Projector#skeleton` 面 —— 一个 doc-type 需要的不同占位形落在它的槽分类上，不从 `#isPlaceholder` 的签名里过。槽分类不是这个方法的输入：它只答「这个值是不是占位形」，doc-type 的差异由上游那个布尔定。

#### Files
- Modify: `packages/cdd-engine/src/docs/judging/invariants.ts` —— `Invariant#isPlaceholder` 的判定依据换成声明（签名不变，调用点零改动）
- Modify: `packages/cdd-engine/src/docs/identity/registry.ts` —— 三条占位形声明行（`<…>` 链接占位 · `Pending` / `[Pending]` · `:::fill` 前缀），与 `declaredRegistries` 并列；front-matter 槽的槽分类已由 `skeleton` 声明
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts` —— 三条夹具
- Modify: `packages/cdd-engine/src/docs/identity/__tests__/identity.test.ts` —— 槽分类的读法

#### Consumes
- 规格 §3.4（四个字面串的去向 · 空值不搬 · 表格格留在 `valuePattern` · `DomainInvariant#skeletonFills` 的既有作用域）

#### Produces
- `packages/cdd-engine/src/docs/judging/invariants.ts#Invariant#isPlaceholder`（读声明）
- 三条占位形声明行（`<…>` 链接占位 · `Pending` / `[Pending]` · `:::fill` 前缀），`#isPlaceholder` 的三个面读同一组

#### Steps
- `#isPlaceholder` 的其余三支各改成读自己那一行声明（`<…>` · `Pending` / `[Pending]` · `:::fill` 前缀，三个面读同一组行），四个字面串删掉；front-matter 那一支的豁免条件仍由调用点的 `#skeletonFills` 读 `Projector#skeleton` 判 —— 本方法不读槽分类、不收 doc-type 键 — checkable: `rg -n '"Pending"|\[Pending\]' packages/cdd-engine/src/docs/judging/invariants.ts` 无输出（exit 1）· `rg -nF '^<[^>]+>$' packages/cdd-engine/src/docs/judging/invariants.ts` 无输出（exit 1）· `rg -nF '^:::fill' packages/cdd-engine/src/docs/judging/invariants.ts` 无输出（exit 1）—— 三条零读各判的是「那一支的字面测试不在」，不是「那个词已进声明面」—— 后者由步骤 3 的三条改声明臂判（三支各一条）；`:::fill` 在同一份文件的散文里还活着，所以读落在带 `^` 锚的测试行上，不是裸词上；三支各有自己的零读，且 `rg -n 'isPlaceholder\([^)]*,' packages/cdd-engine/src/docs/judging/invariants.ts` 无输出（exit 1）—— 每个调用点仍只传一个实参
- 保留空值恒豁免，并在源码注释里写明它的理由 —— checkable: 一条空 front-matter 槽的夹具 → 无 finding。这条臂的落位是**读 `#isPlaceholder` 的那几个面**（空 front-matter 槽 · 空链目标 · 空 slug 值），不是空 `Dependency cell`：那一格是格子占位形那一步的反面形状（`^.+$` 要它报），同一份「空格夹具」两处期望相反，职责按读面分
- 三条夹具：`[Pending](<pending>)` 仍豁免 · 真值格里手写的 `Pending` 报一条 · 空值在空值豁免那一步列出的那几个面上恒豁免 — checkable: 三条各自的期望成立；再加**三条改声明**的臂（不是第四条夹具，三支各一条）：删掉 `<…>` 那一行，同一个 `<foo>` 值从豁免变成一条 finding；删掉 `Pending` / `[Pending]` 那一行，同一个 `Pending` 链接目标从豁免变成一条 finding；删掉 `:::fill` 那一行，写在链接目标或 slug 值上的同一个 `:::fill <slot>` 值从豁免变成一条 finding —— 三支的来源因此各自可判，不是靠「正则仍在、夹具仍绿」背书
- 格子占位形留在 `valuePattern`（不改），确认 `Dependency cell` 的 `^.+$` 仍在 —— checkable: 空 `Dependency cell` 夹具产出一条 `domain` finding（空掉仍被判）；它与空值豁免那一步的夹具是两个面，不能互相充数
- `identity.test.ts` 读槽分类本身：`Projector#skeleton` 的 front-matter 槽格是由声明格算出来的（`home` · `refKind` · `valuePattern`），不靠一条自己的规则 —— 臂改一格声明（把一个 slug-ref 键的 `refKind` 改掉），同一键的槽类跟着变；并读 `#skeletonFills` 只认 `link` / `content` 两类，其余槽类不进豁免 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/docs/identity/__tests__/identity.test.ts` exit 0；把槽类改成一个手写的字面表（不再从声明算）后，同一变异不再让槽类跟着变

#### Acceptance
- `[Pending](<pending>)` 仍豁免；真值格里的手写 `Pending` 报一条；空值在读 `#isPlaceholder` 的面上豁免（front-matter 槽 · 链目标 · slug 值）；空 `Dependency cell` 仍是一条 `domain` finding —— 两个面，两条夹具
- `#isPlaceholder` 的签名仍是 `(target: string)`（调用点不传第二个实参），声明行不带 doc-type 键 —— per-doc-type 的那一半落在调用点的槽分类上，而不是这个方法的参数里
- 槽分类有一条声明驱动的读法：改一格声明（`refKind` · `valuePattern` · `home`）后同一键的槽类跟着变，而 `#skeletonFills` 只认 `link` / `content` 两类 —— 豁免面的 doc-type 差异由声明格算出来，不由一条零散规则定
- `rg -n '"Pending"|\[Pending\]' packages/cdd-engine/src/docs/judging/invariants.ts` 无输出（exit 1）
- `<…>` · `Pending` / `[Pending]` · `:::fill` 三支各有自己的一行声明，三条零读（`rg -nF '^<[^>]+>$'` · `rg -n '"Pending"|\[Pending\]'` · `rg -nF '^:::fill'` 均落 `packages/cdd-engine/src/docs/judging/invariants.ts`）各自无输出（exit 1），而它们判的只是「那一支的字面测试不在」，不判「那个词已进声明面」；后半由三条**改声明**臂判：删掉任一行后同一个值在同一个读面上从豁免变一条 finding，`<…>` · `Pending` 链接目标 · `:::fill <slot>` 三行各一条
- `pnpm -C packages/cdd-engine exec vitest run src/docs/judging/__tests__/judging.test.ts src/docs/identity/__tests__/identity.test.ts` exit 0

#### DependsOn
5

### Task 7: 消费面与收尾 —— 四个 branch、两个 writer、`AGENTS.md`、charter 与发布

#### Objective
引擎侧的判据换完之后，消费面必须同批改口，否则表面自相矛盾：门没了、作者被告知不许写坐标、评审照旧报 finding。三个 branch 各写自己文档类型的坐标分档（`spec` 一档的措辞住在 `phase-spec.md`，`single-spec.md` 按自己那组行键指向它），两个 writer 的 claim-shape 三行 bullet **保持逐字节相同**（孪生臂测的是"两个 writer 说同一件事"），`pin` / `narrative` 两行末尾那段退役规则名的括注连两边括号一起删掉 —— 只去 backtick 会把 `(line-coordinate)` 留成散文里的退役名，交付后的 `rg -n 'line-coordinate' packages/kairos/skills` 因此仍红；按类型分档的判据落在 branch 与各 writer 的非 claim-shape 散文里（含 `cdd-plan` 的 Citations bullet）。两份 writer 的 `narrative` bullet 本身也是一句无条件的拒绝 —— plan 的活是工作项、从不是一个散文 `path:line` —— `Citations` 放开坐标之后它与同一份文件里的说法相反，所以它随两条 branch 的家族句同批收窄，两份 writer 里仍逐字节相同。`AGENTS.md` 的"line coordinates"短语收窄，否则下一个读者引它重建这两行。

**§1.3 的每一条读法在这一波各有一个落点，一个分档句盖不住它们：** 分档本身落三个 branch 各自的那张表（`plan.md` · `phase-spec.md` · `charter.md`），`single-spec.md` 写一组同键的行指向 `phase-spec.md` 那张表（一行一条判据，见步骤）；**存在性按动词判**（`Create:` 路径已在树上即 blocker，`Modify:` / `Delete:` / `Test:` 路径不在树上即 blocker）只落 `branches/plan.md`，因为只有 plan 的 `Files` 行带动词；**符号不在即 blocker**（与文档类型无关 —— 那是 pin 的失败）与**区间漂移的两条处置**（本轮本来就在改这份文档 → warn 进 carrier，欠一条 disposition；本轮只读过 → 报告里一条 observation，不进 carrier）落四个 branch 各自的 pin 面（`single-spec.md` 那一组行指向 `phase-spec.md`，与它自己那条纪律一致），因为每一档都会碰到一个要跟的指针；**`Create:` 行上的区间不判**落 plan 那一档，紧挨存在性那一条；**charter / record 一档**在 `branches/charter.md` 里写明 record 没有自己的 branch 文件。主 `SKILL.md` 不改一个字节：它今天只写「读 `branches/<TARGET_TYPE>.md`」，分档因此只有 branch 一个家。

**分档不废止 `Present tense is refused` 家族，只把它收窄。** `branches/plan.md` 与 `branches/phase-spec.md` 今天各有一句无条件的「never a prose `path:line`」，两份 writer 的 `narrative` bullet 是同一句话的第三与第四个落点（那两句今天逐字节相同，孪生臂读的正是这一份），而同一份文件的步骤把一张允许视线、且从不判准确性的分档表写进去 —— 家族句与分档表原样并存，交付的 branch 就对同一个问题给出两个答案：分档表说 plan 可以带一条视线，家族说 plan 从不许一个散文坐标；读它的一轮会把一条合法视线报成拒绕，或者删掉分档表允许的那一行。同一份 `branches/plan.md` 的 `marker sweep` 节点已经给了收窄后的形（从不是工作项的替代），本波把四处收到那个形上（两条 branch 的家族句 · 两份 writer 的 `narrative`，后两处仍逐字节相同）：坐标不是工作项的替代、也不是断言；作为视线，plan 允许、spec 出现即由 docs-fix 删。收窄的是这几条 bullet，分档不搬进它们；分档表是这句话的落地，不是它的废止。

收尾同批：本程序 charter 的两个预存红（`change-history` 七行补第四格 `author`、Phase 的 Record 格写整格链接）、一条 minor changeset、`emit:check` 与 `validate`。

#### Files
- Modify: `packages/kairos/skills/cdd-docs-review/branches/plan.md` —— plan 一档（允许、可选、只作视线）＋ 存在性按动词判 ＋ `Create:` 行上的区间不判 ＋ `Present tense is refused` 家族的收窄（坐标不是工作项的替代、也不是断言）
- Modify: `packages/kairos/skills/cdd-docs-review/branches/phase-spec.md` —— spec 一档（写作时避免，出现即一条写作观察，由 docs-fix 删）＋ `Present tense is refused` 家族的收窄（观察到的坐标由 docs-fix 删，不是一道拒绝）
- Modify: `packages/kairos/skills/cdd-docs-review/branches/single-spec.md` —— 与 `phase-spec.md` 同一条纪律（`spec` 一档管两个类型；措辞的家只在 `phase-spec.md`，本文件写一组同键的行指向那张表，不写第二份表）
- Modify: `packages/kairos/skills/cdd-docs-review/branches/charter.md` —— charter / record 一档（不写；record 没有 branch 文件，这一档在这里说）
- Modify: `packages/kairos/skills/cdd-spec-writer/SKILL.md` —— `pin` 与 `narrative` 两行（删掉末尾那段规则名括注，含括号；"避免"那句保留；`narrative` 里那句无条件「never a prose `path:line`」收窄成与 branch 家族同形的有条件说法，与 `cdd-plan` 里那一行逐字节相同）
- Modify: `packages/kairos/skills/cdd-plan/SKILL.md` —— `pin` · `narrative` · `Citations` 三处（`pin` 与 `narrative` 末尾的规则名括注同批删掉；`narrative` 那句无条件拒绝收窄成与 branch 家族同形的有条件说法，与 `cdd-spec-writer` 里那一行逐字节相同 —— 收窄的是这条 bullet，不是把分档搬进它；`Citations` 放开坐标，pin 仍是默认）
- Modify: `packages/kairos/tests/claim-shapes.test.ts` —— 孪生臂与映射臂（`RULE_IDS_BY_SHAPE` 的 `pin` / `narrative` 两项改成空集），以及**两处**陈述同一份映射的散文随表改写：`RULE_IDS_BY_SHAPE` 上方那段注释，与模块头 arm 清单里 `mapping` 那一句（它今天写着 `pin` → one、`count` → none、`narrative` → one；两个集合空掉之后那句仍是同一问题的第二个答案，而它在这两处之外，任何一步都碰不到它）
- Modify: `packages/kairos/tests/self-review-obligations.test.ts` —— 分档与漂移处置的断言，加在既有「每个 branch 在自己的首段声明它服务的类型」那条臂旁边（这个套件已经在读 `branches/*.md`）；臂读那张表的在场与行键集合，不读措辞，并读 `single-spec.md` 指向表的行键与 `phase-spec.md` 分档表的行键相同
- Modify: `AGENTS.md` —— "line coordinates" 那个短语
- Modify: `docs/kairos/charters/2026-10-10-engine-doc-tooling-charter.md` —— 七行 change-history 补第四格、P56 的 Record 格去 `✔ `
- Create: `.changeset/p57-prose-structure-boundary.md` —— 正文覆盖两个包的消费面变化，并按已登记的规格 §3.2 与 charter `v6.13` 行写明 Task 8 的引擎侧消费面变化（`Translator` · `LocalizedWord` · `RowSource` · `CanonicalDocument` 四个导出与 `DocumentsOptions#localeRows` 入参退役）：那条 changeset 在第 7 波写下、第 8 波只交付它已经写的字节，不回改它

#### Consumes
- 规格 §1.3（按文档类型与动词分档 · 四个 branch · 存在性按动词 · 符号缺失与区间漂移的两条处置 · 主文件只留指针）、§Constraints（charter 两个预存红 · minor）—— §1.3 的「`spec` 一档同时管 `phase-spec` 与 `single-spec`」在本波落成两次：两条 branch 都写同一条纪律，`single-spec.md` 按它自己的「不是第二个家」把它写成指向表（行键同一组，措辞住在 `phase-spec.md`）
- charter 的 P57 Phase 行 ①–⑤ 与 `v6.12` 行（登记先于实现）—— 同一个 Phase 行的 ⑥（骨架单语）由 Task 8 读，本任务只读到 ⑤
- 本计划自己的普查（规格 §Constraints 未登记、这一波自己收的两个落点）：`packages/kairos/skills/cdd-docs-review/branches/` 的四个 branch 文件、两份 writer 的 `SKILL.md`、`packages/kairos/tests/claim-shapes.test.ts#RULE_IDS_BY_SHAPE`，以及 `AGENTS.md` 里「Structure can be mechanized; content cannot」那条 bullet 的 "line coordinates" 一词（它今天在结构可机械化的清单里，会邀请下一个读者引它重建这两行）

#### Produces
- 三个 branch 的分档表（`plan.md` · `phase-spec.md` · `charter.md`）与 `single-spec.md` 指向表的同键行、存在性按动词的判法与漂移的两条处置；两个 writer 的 claim-shape 三行仍逐字节相同
- 四处 `Present tense is refused` 家族落点收到有条件形，与分档表同答（坐标不是工作项的替代、不是断言；plan 允许视线、spec 出现即删）：两条 branch 的家族句加两份 writer 的 `narrative`，后两处逐字节相同
- `AGENTS.md` 里一个不再邀请重建形门的短语
- `packages/kairos/tests/claim-shapes.test.ts#RULE_IDS_BY_SHAPE`：`pin` / `narrative` 两项空集，以及陈述同一份映射的两处散文随表改写 —— 它上方那段 shape → 规则 id 的注释，与模块头 arm 清单的 `mapping` 那一句（三项俱空，没有一句还说某个 shape 解析到退役 id）
- 两条套件臂：分档与漂移（`packages/kairos/tests/self-review-obligations.test.ts`）· 孪生与映射（`packages/kairos/tests/claim-shapes.test.ts`）；主文件那一半是一条读法（`SKILL.md` 零字节变化），不是一条臂
- 一条 minor changeset，正文同时登记 Task 8 的消费面变化（四个导出的删除与 `localeRows` 入参退役）；charter 的 `check --spec` 转绿

#### Steps
- 三个 branch 各写本类型的分档（`plan.md` · `phase-spec.md` · `charter.md`），record 没有 branch 文件这一句落 `charter.md`；分档写成一张**表**，一行一条判据（列：判的事 · 本类型的档位 · 处置落在哪里），断言只读这张表的在场与行键集合 —— 与同文件 `lensWordsOf` 读 lens 表首列的读法同形：表在、行键齐即绿，删掉一行即红。**`single-spec.md` 不写第二张表**：它的「No sentence of this file is a second home」把 `spec` 一档的措辞留在 `phase-spec.md`，而两个类型共用同一档，copy 那些行就会得到一张与那边逐字相同的表，正是它自己要删的那份副本 —— 所以本文件写一张与它自己 lens 表同形的指向表：首列是同一组行键，第二列写「措辞在 `phase-spec.md`」，臂读的行键集合因此逐份可比，句子的家只有一个。措辞、句子数、"coordinate" 这个词都不读：钉一个词的臂换个措辞就误红、把别处抄来的一段散文换个写法就绿，两条都是本波要关掉的通道 — checkable: `pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` exit 0，删掉任一份 branch 表里的一行后同一条臂变红（含 `single-spec.md` 的指向表），把表外的一句散文改写一遍后它仍是绿的
- 两个 `Present tense is refused` 家族随同收窄，两个 writer 的 `narrative` bullet 一并：`branches/plan.md` · `branches/phase-spec.md` 里那句无条件的「never a prose `path:line`」与两份 writer 的 `narrative` 一并改成与 `marker sweep` 同形的有条件说法 —— 坐标从不是工作项的替代、也从不是断言，作为视线在 plan 允许、在 spec 出现即由 docs-fix 删；两份 writer 那一句在两边逐字节相同（孪生臂读的是同一句），收窄的是这条 bullet、分档不搬进它；同一步说明分档表是这句话的落地而不是废止 — checkable: 四处的家族句与同文件（两条 branch）或同族文件（两份 writer）逐句对读，不再对同一个问题给出相反答案（把任一处改回无条件的拒绝，那个分歧就重现，而分档表那一条臂仍是绿的）
- `branches/plan.md` 写存在性按动词判（`Create:` 已在树上即 blocker，`Modify:` / `Delete:` / `Test:` 不在树上即 blocker）与 `Create:` 行上的区间不判；三个 branch 各自的 pin 面写符号不在即 blocker（与类型无关）与漂移的两条处置（本轮在改 → warn 进 carrier；本轮只读过 → 报告里一条 observation），`single-spec.md` 的同一组行指过去 —— 这几件事各是上一步那张表里的一行 — checkable: 同一条臂扩到这两件事后 exit 0，且删掉 `plan.md` 表里存在性那一行后它变红
- 主 `SKILL.md` 零改动（它已经只是指针，分档只住在 branch 文件里）：这一半是一条读法，不是一条新臂 —— 入口的结构由 `packages/kairos/tests/skill-anatomy.test.ts` 那两条既有读法（heading 注册表 · frontmatter）把着，那个文件因此零字节变化；而"这段散文是不是抄来的分档"是内容判断，机械臂要么钉一个词（换个措辞就绿了，那条臂就成了通道）要么误红一句合法措辞；branch 那一半能上臂，是因为它有一张表可读，主文件没有 — checkable: `git diff --stat -- packages/kairos/skills/cdd-docs-review/SKILL.md packages/kairos/tests/skill-anatomy.test.ts` 为空
- 两个 writer 的 claim-shape 三行 bullet 删掉末尾那段规则名括注（连两边括号一起去，不是只去 backtick）、**逐字节相同**；`narrative` 那一句同时按上一步收窄，两份 writer 里仍逐字节相同；分档落到 `cdd-plan` 的 `Citations` bullet 与两份 writer 的非 claim-shape 散文；同一步把陈述同一份映射的**两处**散文随表改写：`packages/kairos/tests/claim-shapes.test.ts#RULE_IDS_BY_SHAPE` 上方那段注释（它今天写着 `narrative` 解析到 `line-coordinate`）与模块头 arm 清单里 `mapping` 那一句（它今天写着 `pin` → one、`count` → none、`narrative` → one）—— 本步把 `pin` / `narrative` 两项都改成空集，两处于是都成了表已经不再说的话（表读的是集合本身、本步的 `rg` 只扫 `packages/kairos/skills`，两处都不读它）；改写后的两处说三个 shape 都解析到一个固定的集合，而那个集合对 `pin` 与 `narrative` 已是空集 — checkable: `pnpm -C packages/kairos exec vitest run tests/claim-shapes.test.ts` exit 0，`rg -n 'line-coordinate' packages/kairos/tests/claim-shapes.test.ts` 无输出（exit 1）—— 退役 id 在这个文件里三处一起归零（`RULE_IDS_BY_SHAPE` 上方那段注释，与表里的 `pin` / `narrative` 两项）；`rg -n 'pin. → one|narrative. → one' packages/kairos/tests/claim-shapes.test.ts` 只作补充读（它只命中模块头那一句，覆盖不全，因此不拿来当零读）—— 两份 writer 的 `narrative` 仍是同一句这一半由孪生臂读（逐字节），收窄后那一句说什么由步骤 2 的家族句对读承担；不另钉 `never a prose` 这个词：收窄后的句子可以合法地不含它，钉它就要求把那个词硬塞回去
- `AGENTS.md` 的 "line coordinates" 短语收窄成"骨架的坐标"或删掉 — checkable: `rg -n 'line coordinates' AGENTS.md` 无输出（exit 1）
- charter 的七行 change-history 补第四格 `author`、P56 的 Record 格写成整格链接 — checkable: `node packages/cdd-engine/src/bin.ts check --spec docs/kairos/charters/2026-10-10-engine-doc-tooling-charter.md` exit 0
- 写一条 minor changeset，覆盖两个包的消费面变化 —— 正文按已登记的 charter `v6.13` 行与规格 §3.2 文，并点名 Task 8 删掉的四个导出与 `localeRows` 入参（登记先于实现：第 7 波写下这段正文时第 8 波还没落，措辞不依赖它的代码）；Task 8 不再动这个文件 — checkable: `pnpm exec vitest run scripts/__tests__/changeset-levels.test.ts` exit 0，且 `rg -n 'Translator|localeRows' .changeset/p57-prose-structure-boundary.md` 有输出（引擎侧消费面变化在正文里）
- 全门 — checkable: `pnpm run validate` exit 0，且 `pnpm run emit:check` 报 fresh

#### Acceptance
- 三个 branch 各表达本类型的分档（`spec` 一档的措辞只在 `phase-spec.md`；`single-spec.md` 的指向表行键与它相同；record 没有 branch 文件这一句在 `charter.md`），断言加在 `packages/kairos/tests/self-review-obligations.test.ts` 既有那条 branch 臂旁边：`pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` exit 0；`rg -n 'line-coordinate' packages/kairos/skills` 无输出（exit 1）
- 四处的 `Present tense is refused` 家族与分档表同答，而两份 writer 的 `narrative` 是同一句：坐标不是工作项的替代、不是断言；plan 允许视线、spec 出现即由 docs-fix 删 —— 两条 branch 的家族句与同文件分档表逐句对读、两份 writer 的 `narrative` 互读，没有相反答案，而这个答案就是 `marker sweep` 节点那句已经写的形
- 三份 branch 的分档是一张表（一行一判据），`single-spec.md` 只写指向表、不写第二份副本；臂读的是表的在场与行键集合，不读措辞 —— 删掉一行它变红，把表外散文换个说法它仍是绿的
- §1.3 的其余读法各有落点：`branches/plan.md` 的存在性按动词判与 `Create:` 行不判；三个 branch 的 pin 面的符号缺失与漂移两条处置 —— 都是各自表里的行，都在这同一条臂上，删掉任一行它就变红
- 主 `SKILL.md` 只留指针 —— `git diff --stat` 对 `packages/kairos/skills/cdd-docs-review/SKILL.md` 与 `packages/kairos/tests/skill-anatomy.test.ts` 皆为空（入口的结构由那两条既有读法把着，这一半不加新臂），分档只住在 branch 文件里
- 两个 writer 的 claim-shape 三行逐字节相同；`pnpm -C packages/kairos exec vitest run tests/claim-shapes.test.ts` exit 0；`packages/kairos/tests/claim-shapes.test.ts#RULE_IDS_BY_SHAPE` 上方的注释与模块头 arm 清单的 `mapping` 那一句都不再说任何 shape 解析到某个规则 id（`rg -n 'line-coordinate' packages/kairos/tests/claim-shapes.test.ts` 无输出（exit 1）—— 三处一起归零：`RULE_IDS_BY_SHAPE` 上方那段注释与表里的 `pin` / `narrative` 两项；`pin. → one` 那一串只命中模块头那一句，作补充读且不拿它当覆盖；两处与表逐句对读 —— 这是一条读法，不是一条臂：注释的措辞没有可读的结构）
- `rg -n 'line coordinates' AGENTS.md` 无输出（exit 1）
- `check --spec docs/kairos/charters/2026-10-10-engine-doc-tooling-charter.md` exit 0 —— 父 charter 的两个预存红恢复
- 一条 **minor** changeset（`scripts/__tests__/changeset-levels.test.ts` exit 0），正文里同时读到引擎侧消费面变化（`rg -n 'Translator|localeRows' .changeset/p57-prose-structure-boundary.md` 有输出）—— 四个导出的删除与一个入参的退役是消费面会读到的公告，不由级别门代为验收
- `pnpm run validate` exit 0；`pnpm run emit:check` 报 fresh

#### DependsOn
6

### Task 8: 骨架单语 —— 退役 locale 路径与词表别名

#### Objective
骨架与它的词表只有一种语言：英文。系统不提供任何 locale 的识别或渲染路径 —— 这是本相位第四条不变式（词表进声明面）的语言面：词表搬家是为了**一个家**，不是为了语言。

要退役的是一条**尽头没有读者的链**，四处各自都能证明自己无读者：`docs/index.ts#DocumentsOptions#localeRows` 在生产路径上永不上传（`?? []`）；`docs/identity/translate.ts#Translator#canonicalize` 因此没有一行可换，`RowSource` 的整篇归一化是空转；`Translator#localize` 零调用点；它的产物 `docs/judging/invariants.ts#JudgeContext#text` 自 §1.2 删掉行走面之后已无读者。同一裁定也撤掉本相位刚落的六个中文拼写（`硬` · `已满足` · `依赖` · `新建` · `创建` · `修改` —— 前两个是 class 行的别名，`依赖` 是 head 行的别名，后三个是 label 行的拼写）：它们不是"同一 claim 的英文拼写"（那是 `add` · `modified` · `Other`），而是另一种语言的写法，按本裁定应被拒。

#### Files
- Delete: `packages/cdd-engine/src/docs/identity/translate.ts`
- Modify: `packages/cdd-engine/src/docs/judging/judge.ts` —— `RowSource` 整类退役：`contextOf` 的拆分直接调 `grammar/frontmatter.ts#frontmatterOf`，拆分结果的类型随 `RowSource` 一起删除（不改名搬进本文件）；`text` 与 `translator` 两个字段的传参删掉，`contextOf` 与那个翻译注入点旁「row source 先解析 head、再整篇归一」的注释随机制改口（归一这一步没了，只剩一次 front-matter 拆分）
- Modify: `packages/cdd-engine/src/docs/judging/invariants.ts` —— 删 `JudgeContext#text` 与 `#translator`（连同它们那两段「canonicalized BODY text」与「the SAME canonicalize seam」注释）；`DependencyClauses` 的声明行读法去掉别名归一（`#classOf` 不再读 `aliases`）；`DependencyCellGrammarInvariant` 与 `Files` label 读者两处「绝不经过 translator 的 `canonicalize`」的散文改写成退役后的理由（词表只在它自己的槽上读，没有全文识别层）
- Modify: `packages/cdd-engine/src/docs/identity/registry.ts` —— `DependencyWordRow` 的 `aliases` 列退役；六个中文拼写删掉（`DependencyHeadRow` 上的 `依赖` 与 class / label 行上的五个）；label 声明行只留英文成员；文件头那句「translator's `canonicalize`」与 `## Change history` facet 上方那句「judge's canonicalize row-source」改口（词表只在它自己的槽上归一，没有全文识别层）
- Modify: `packages/cdd-engine/src/docs/index.ts` —— 删 `Translator` · `LocalizedWord` · `RowSource` · `CanonicalDocument` · `localeRows` 的导出与入参（含 `localeRows` 选项上那段「the row source canonicalizes」的注释）
- Modify: `packages/cdd-engine/src/docs/identity/__tests__/identity.test.ts` —— 删 translator 一族断言（`canonicalize` / `localize` 与 `RowSource` 的几条臂），补零读；**退役层在別处载体上的四处指称各有处置**（它们不是 translate 的断言，是別的臂与模块头对那个层的指称，删、改、留是三种不同的处置）：模块头 arm 清单的「the three exclusions」收成一条（留 `docs/` 对 `surface/` 的 import 零命中，T5 那两条排除臂随 `Translator` 退役）· spelling 回读臂里那句「can hand it to the translator as a `LocalizedWord`」的注释改口（只说记录的形不带 `en` 词、不带 locale 列）·「keeps the declared rows out of the translator's alias table」整条退役或改写成「声明行不是识别行」的纯结构读（它的一半断言读的是 `index.ts` 的 `localeRows` 接线，那处接线随入参一起消失）·「leaves the prose bytes of every declared spelling unchanged」整条退役（两个断言都构造 `RowSource` / `Translator`，主体已不存在）；`wordTables()` 去掉 `aliases` 展平（只读 `canonical` 与 label 的 `spelling`），per-row 的两条 `aliases` 循环收成单拼写；`CLAIM_ROWS` 的 `create` / `modify` 两格改成英文闭集（`create: ["create", "add"]` · `modify: ["modify", "modified"]`）
- Modify: `packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts` —— `新建:` / `创建:` / `修改:` 反转为词表外 finding；「accepts a localized class spelling」那条 `硬` 臂反转（期望从 `[]` 变成 `["dependency-cell-grammar"]`）；「reads a localized head spelling and carries its target to the crosslink」的两条断言同样反转（`依赖 P2（…）` 是一条 `dependency-cell-grammar` finding），target 读法的邻居臂改用规范拼写 `depends-on P9（…）`；`Translator` 的 import 与 `JudgeOptions#translator` 那条构造入参（`translator: new Translator([])`）随第 1 步的入参删除同批去掉
- Modify: `AGENTS.md` —— 语言纪律补一句骨架单语

#### Consumes
- 规格 §3.2（一个家 · 骨架单语 · **一行一个 canonical 词、没有别名列** —— `DependencyWordRow#aliases` 退役的出处）· §3.3（英文闭集成员）· §Constraints（骨架单语那条约束）
- 父 charter 的 P57 Phase 行 ⑥ 与 `v6.13` 行（登记先于实现）：W5 期间的两条口头裁定 —— 骨架按英文主语言判 · `Translator` 整删 —— 已在那里登记，本任务按登记交付，而 T7 读同一行的 ①–⑤

#### Produces
- 一个不含 `Translator` · `LocalizedWord` · `RowSource` · `CanonicalDocument` · `localeRows` · `canonicalize` · `JudgeContext#text` 的 docs 面
- 一组只含英文成员的判据词表声明行
- `AGENTS.md` 的一句语言纪律

#### Steps
- 删 `translate.ts` 整类（`Translator` · `LocalizedWord` · `CanonicalDocument` · `RowSource` 四名连同 `canonicalize` 与 `localize` 两个成员一起走）；`RowSource` 拆 front matter 的那一步搬成 `grammar/frontmatter.ts#frontmatterOf` 的直接调用，`Judge` 的 `#translator` 入参删掉，拆分结果的类型随 `RowSource` 一起删除、不改名搬进 `judge.ts` — checkable: `rg -nw 'Translator|LocalizedWord|RowSource|CanonicalDocument|localeRows' packages/cdd-engine/src` 无输出（exit 1），且 `pnpm exec tsc --noEmit -p packages/cdd-engine` exit 0
- 删 `JudgeContext#text` 与 `#translator`，连同它们那两段注释 — checkable: `rg -n 'canonicalized BODY text' packages/cdd-engine/src/docs/judging/invariants.ts` 无输出（exit 1）；活着的同名邻居另有一条读：`rg -n 'readonly text: string;' packages/cdd-engine/src/docs/judging/invariants.ts` 恰好命中两处 —— `DependencyClause#text`（`DependencyCellGrammarInvariant#evaluate` 的 finding 消息读它）与 `Files` 读者 `#segmentsOf` 返回值里内联的一对，两处都不动
- 删 `DependencyWordRow#aliases` 与六个中文拼写（`依赖` 在 head 行，`硬` · `已满足` 在 class 行，`新建` · `创建` · `修改` 在 label 行）；label 声明行只留 `create` · `modify` · `test` · `delete` · `other` · `add` · `modified` — checkable: `rg -n '硬|已满足|依赖|新建|创建|修改' packages/cdd-engine/src/docs/identity/registry.ts` 无输出（exit 1）
- `新建:` / `创建:` / `修改:` 的夹具反转为一条 `label outside the declared vocabulary` finding；`硬：…` 与 `依赖 P2（…）` 两条反转为一条 `dependency-cell-grammar` finding；`Add:` 与 `Other:` 的期望保持，`Create:` 那条规范行不动 — checkable: 这五条夹具各自的期望成立（`Add: x` 仍 `verb: other` / `claim: create`，`Other: x` 仍零 finding）
- 退役名在散文里的载体一并改口 —— registry 与 invariants 各两处（前者文件头与 `## Change history` facet 上方，后者 `DependencyCellGrammarInvariant` 与 `Files` label 读者）：这些句子今天指着一个不再存在的层，留着就是一份沉默的旧答案；改写后的句子说词表只在它自己的槽上归一、没有全文识别层，不说「绝不经过 translator」。`judge.ts` 里 `contextOf` 旁几处随第 1 步的机制改口；两个测试文件的载体同批处置（`identity.test.ts` 的四处与 `judging.test.ts` 的两处，逐处见 `Files`）—— 这一类的扫面是 `rg -n 'translator|Translator|canonicaliz(e|es)\b|LocalizedWord' packages/cdd-engine/src --glob '**/__tests__/**'`，今天 20 条（两个文件），交付后 0 条 — checkable: `rg -ni 'translator|canonicaliz(e|es)\b' packages/cdd-engine/src` 无输出（exit 1）—— 末字的 `\b` 是必要的：`canonicalized` 在 `grammar/task-blocks.ts#cycles` 里是另一个意思，它留着
- `AGENTS.md` 的语言纪律补一句：引擎与技能层的骨架词只有英文，无 locale 路径 —— 这一句住进既有的 `**Language policy.**` 那条 bullet，不进「Structure can be mechanized; content cannot」那张清单 — checkable: 位置与在场读，不读措辞：`rg -n '^- \*\*Language policy\.\*\*' AGENTS.md` 有输出（那条 bullet 仍在），句子的落点由 `git diff -U0 -- AGENTS.md` 的单个 hunk 证明（只动这一条 bullet）；新句子的拼写不读 —— 一条措辞读换个说法就误红，与本任务步骤 5 那条扫描的纪律相反
- 全门 — checkable: `pnpm run validate` exit 0 且 `pnpm run emit:check` 报 fresh

#### Acceptance
- `rg -nw 'Translator|LocalizedWord|RowSource|CanonicalDocument|localeRows' packages/cdd-engine/src` 无输出（exit 1），且 `rg -ni 'translator|canonicaliz(e|es)\b' packages/cdd-engine/src` 无输出（exit 1）—— 规格 §3.2 的六名齐了：前一条读覆盖其中五名，`canonicalize` 归后一条，它同时钉住 `translator` 这个散文载体（散文里没有一处还指着那个层）；测试面在同一个扫面里，四处臂名/注释载体与两处 import/入参载体逐处列在 `Files` 上（`--glob '**/__tests__/**'` 那一面今天 20 条）
- `JudgeContext#text` 与 `#translator` 零读取（`rg -n 'canonicalized BODY text' packages/cdd-engine/src/docs/judging/invariants.ts` 无输出，而 `readonly text: string;` 仍恰好命中 `DependencyClause#text` 与 `#segmentsOf` 内联的那一对）；`docs/` 对 `surface/` 的 import 仍零命中
- `硬：…` 与 `依赖 P2（…）` 各是一条 `dependency-cell-grammar` finding（head 行的 `依赖` 已退役，规范拼写 `depends-on P2（…）` 仍带出它的 target）；`新建: x` / `创建: x` / `修改: x` 是词表外 finding；`Add: x` 仍 `verb: other` / `claim: create`；`Other: x` 仍零 finding；两条 `Create:` 仍拒
- `packages/kairos/skills/**` 下零 `.zh-CN.md`；README 家族三份与架构图的 zh-CN 源与产物不动
- `pnpm run validate` exit 0；`pnpm run emit:check` 报 fresh

#### DependsOn
7

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-11 | 初稿：七块沿一条链排（坐标 · 两条门与 slice · `declared-section` · 依赖面 · 两个词表 · placeholder · 消费面与收尾）。链是约束不是选择 —— 引擎侧六块都改 `docs/judging/invariants.ts`，同波两个任务不得共写一个文件 | 编排者（cdd-plan） |
| v0.2 | 2026-12-11 | 计划评审轮 1 的十二条 findings 全数落定（3 blocker · 9 warn，无 rejected）：坐标剥离收到 `FileDeclarations#ofLine` 一处、`FileDeclaration#path` 的契约改成 as written, minus the coordinate · `declared-section` 的邻居臂改到 `## ` 层已声明的 `## Design`，补 `## Constraints and caveats` 的三条逐规则断言，解析面回答者的提升进 Files · Task 4 的 `Modify:` 换成 `grammar.test.ts`，两个图腿文件改成零字节变化 · Constraints 第一条改成机械冲突加写作纪律的家 · Task 7 按 §1.3 的每一条读法拆步、写面点名到文件、`rg -c` 换成 branch 臂、`Consumes` 的两个无出处条款改成本计划自己的普查 · Task 2 与 Task 5 的 `check.test.ts` 臂与 `identity.test.ts` 三条排除臂各有一个步骤 | perch-orchestrator（docs-fix 轮 1） |
| v0.3 | 2026-12-11 | 计划评审轮 2 的六条 findings 全数落定（1 blocker · 5 warn，无 rejected）：Task 3 的 `#declaredSection` / `#headingMatches` 机制改写回树读的样子（测 `match` 而非 `valuePattern`，后者属 `#sectionConforms`）· Task 2 补一条把 §1.2 退役清单落成 `identity.test.ts` 逐名零读臂的步骤与验收 · Constraints 的语料普查换成条件（`path:line` 形态在语料里存在，回填义务为零是条件不是读数）· Constraints 的判据缺席句锚到 `rules.ts#RULE_REGISTRY` 并写成条件 · Task 4 的验收改读点号形态的 alternation（`#` 连写的形态今天就不命中）· Task 7 撤回主 `SKILL.md` 的那条零读臂，改写成零字节变化的读法（内容判断不进机械门） | perch-orchestrator（docs-fix 轮 2） |
| v0.4 | 2026-12-11 | 计划评审轮 3 的五条 findings 全数落定（1 blocker · 4 warn，无 rejected）：Task 2 的退役零读臂从子串读改成整词读，`gaps` 那一条改读成员形，既有的 `run/gate/preflight.ts#FaceRows` 标成不动的邻居（子串读会把它和散文里的 `gaps` 读成残留，而它不在任何任务的 `Files` 上）· Task 2 的 `rg` 验收一律加 `-w` · Task 5 的 `Consumes` anchor 从三样改回两样（`PAREN_DEPTH` 在例外里）· Task 5 的第三条排除臂点名自己的读者（`src/docs` 到 `src/surface`），并补一条点红它的变异读 · Task 7 的两个 writer 改成删掉规则名括注而不是只去 backtick，否则那条 `rg` 验收仍红 · Task 7 的分档写成一张表，臂只读表的在场与行键集合，不读措辞 | perch-orchestrator（docs-fix 轮 3） |
| v0.5 | 2026-12-11 | 计划评审轮 4 的五条 findings 全数落定（2 blocker · 3 warn，无 rejected）：Task 7 把两个 `Present tense is refused` 家族加进写面与步骤，并把它们收窄到与 `marker sweep` 同形（坐标不是工作项的替代与断言；分档表是落地而不是废止）· Task 7 的分档改口：措辞的家只在 `phase-spec.md`，`single-spec.md` 写一组同键的指向表而不是第二份副本，臂读行键集合 · Task 3 的候选集改从 `this.registry(ctx)` 读，那个共用读法以 `ElementRegistry` 为参数，零候选臂直接调用它而不声称 `Judge` 层有元素 registry 的注入面 · Task 5 删掉只为导出而存在的那一行（`FileClaim` 已在 `docs/index.ts` 导出）并补上声明行的成员表读法与三个变异 · Task 6 把签名与 doc-type 的分工写死：声明行不带 doc-type 键，`#isPlaceholder` 签名不变，per-doc-type 的那一半落在调用点的槽分类，并为 `identity.test.ts` 的槽分类行补上它的声明驱动读法 | perch-orchestrator（docs-fix 轮 4） |
| v0.6 | 2026-12-11 | 计划评审轮 5 的四条 findings 全数落定（2 blocker · 2 warn，无 rejected）：Task 5 的成员表读法改从引擎自己的闭类型 `FileVerb` / `FileClaim` 取期望值（`Record` 穷尽了 `tsc` 才绿），测试不再在运行期读规格 §3.3 的散文，§3.3 退回作者出处 · Task 3 的共用读法定成谓词一种形（`(registry, heading) => boolean`），零候选臂写成同一个 heading 换一份声明面换一次回答 · Task 3 的 every-row 断言从 `check` 搬到 `ruleRows` 加 `skipReasonOf`（`check` 只印 finding、跳过行与图 issue，一条干净规则不留行）· Task 7 把两个 writer 的 `narrative` bullet 与两条 branch 的家族句同批收窄，四处同答且两份 writer 逐字节相同 | perch-orchestrator（docs-fix 轮 5） |
| v0.7 | 2026-12-11 | 计划评审轮 6 的六条 findings 全数落定（2 blocker · 4 warn，无 rejected）：`declared-section` 的被判集合从声明面的 anchor 列改回树（前半是文档自己的 heading 节点，后半是第一个 `## ` 之前的正文块），声明面只留谓词的 registry 入参，共用读法带上 heading 的祖先链读 `from` 那一格，零候选臂分两半读（谓词换一份 registry 换一次回答、候选集随树的 heading 节点增减）· Constraints 的「历史只增不改」收窄到它的真实内容，charter 的两处结构修复登记成唯一例外 · Task 2 的闭档面拆成「活行让位」与「`RULE_REGISTRY` 的 id 集零命中」（针从零件拼出），注入的夹具不再替注册表站岗 · Task 5 的成员表读法写成六格（声明面认领的五个值 + `outside` 写 `[]`），补上第五个变异 · Task 4 的 crosslink 路线点名到 `TaskBlocks.of(ctx.tree, "plan")` 与 `#tasks` 注释的收窄 · Task 6 的空格夹具按读面分工，两处相反的期望不再共用一个名词 | perch-orchestrator（docs-fix 轮 6） |
| v0.8 | 2026-12-11 | 计划评审轮 7 的五条 findings 全数落定（2 blocker · 3 warn，无 rejected）：Task 2 把「针落在扫面里」这一整类关掉 —— 退役名的整树 `rg` 带上 `Scan#walk` 已在用的 `__tests__` 排除（`--glob '!**/__tests__/**'`），`render.test.ts` 与 `check.test.ts` 的 (b) 两处针从零件拼出，所以两条规则 id 的整树读不带任何排除，而 `identity.test.ts` 里那句「falling through to `line-coordinate`」的注释同批改口（它正是那条不带排除的读里活着的退役名）· Task 3 的 `from` 那一格搬到 `plan` 夹具（phase-spec 在 `## Constraints` 之下没有 heading 位置，`Constraint delta sub-heading` 是 plan 的声明），`sectionsOf` 同答臂只留 rank-2 的 `## Constraints and caveats` 一格，`### Goal` 点明是 charter 的位置、不读 `from` · Constraints 的「历史只增不改」分出两半（既有行不动、新行只追加，charter `## Maintenance` 的每 phase 版本行是追加的那一半而不是例外），改写既有行的唯一入口仍是规格登记的两处结构修复 · Constraints 的连带方向改成实现 → `create:` 构造器，并写明反方向只能靠整词零读 · Task 7 的 `RULE_IDS_BY_SHAPE` 上方那段注释进写面与步骤（三项俱空） | perch-orchestrator（docs-fix 轮 7） |
| v0.9 | 2026-12-11 | 计划评审轮 8 的三条 findings 全数落定（2 blocker · 1 warn，无 rejected）：Task 2 把那条判「非 plan 文档的任务形附录由普通行判」的臂点进 `Files` 与步骤，本波只摘掉它注入的那半（`rowOf("line-coordinate")` 取的是本波要删的行），Task 3 在 `declared-section` 落成后改指过去，两处都写明删掉整条臂或在 Task 3 不补回都不是绿路 · Task 3 把「已声明」恢复成规格 §2.1 的析取（这个 heading 被一个已声明位置接受、或它的某个祖先被接受），谓词自己答这个析取、一个 heading 一次调用，补上 §2.2 那条「已声明 `## ` 之下的 `### ` heading 沉默」的邻居臂，并撤回 v0.8 里「phase-spec 在 `## Constraints` 之下没有 heading 位置」与「`### Foo` 落在那里仍是一条」两句（`## Constraints` 是那个类型自己声明的 `## ` 位置，祖先认领它） · Task 5 的 claim 列改成一行拼写 `other` 认领 `none`（`Other` 经小写归一落到它，第二行永远查不到），`none` 那格写 `["other"]`，`Other` 那一行的变异换成删掉 `other` 那一行 | perch-orchestrator（docs-fix 轮 8） |
| v0.10 | 2026-12-11 | 计划评审轮 9 的四条 findings：三条落定、一条被驳（2 blocker · 2 warn，1 rejected）。Task 5 把 claim 列的成员表记录从 `Record<FileClaim, …>` 六格改成 `Record<Exclude<FileClaim, { kind: "outside" }>, …>` 五格 —— `outside` 是带比较词的标签变体而不是第六个字面成员，变体留在键域里整份记录就是 TS2344，它的答案（含那个比较词）由 `Foo: x` 的夹具证明，第五个变异随之改成「删掉变体 → `#claimOf` 的回值不再是 `FileClaim`」，`Produces` 与步骤 3 同批写出变体形 · Task 3 把 plan 夹具的 `## Constraints` 之下那条读降为邻居臂（`Constraint delta sub-heading` 自己就接受它，只读 heading 自身的实现同样沉默），析取那一半改由 phase-spec 夹具上 `## Design` 之下的 `### Foo` 隔离，两半各有一读 · Task 7 把 `claim-shapes.test.ts` 的映射散文从一处改成两处（`RULE_IDS_BY_SHAPE` 上方注释 + 模块头 arm 清单的 `mapping` 那一句），步骤与验收同批给出 `pin. → one` 的零读 · Task 3 的第一条 blocker（`declared-section` 只读 `walk: "heading"` 会让每份 plan 的七个 `####` 字段各报一条、语料 21–63 条）被驳：本计划的「已声明」是含祖先链的析取，语料九份 plan 与四份 phase-spec 在该读法下都是零候选，`CLEAN.plan` 的七个字段由 `### Task 1:` 认领 | 编排者（docs-fix 轮 9） |
| v0.11 | 2026-12-11 | 计划评审轮 10 的四条 findings 全数落定（4 warn，无 blocker，无 rejected）：Task 5 把 §3.2 的两样判定字面词按符号写进写面与步骤 —— 公开的 `DependencyClauses.CLASSES` 删掉、私有 `#headOf` 的两个 head 字面换成声明行的读法（`#headOf` 仍私有、`DependencyClause.kind` 不动），各给一条退役读（`static readonly CLASSES` · 引号形的 `"hard"` / `"satisfied"` · `head === "‖"` 与 `/\^depends-on`），并补一条本地化 head 的夹具（答 `depends-on` 并带出它的目标），夹具清单因此是八条 · Task 6 给 `#isPlaceholder` 的另两支各自一条零读（`rg -nF '^<[^>]+>$'` 与 `rg -nF '^:::fill'`，都落在带 `^` 锚的测试行上而不是散文里的裸词）加一条改声明的臂（删掉链接目标那一行的占位形 → 同一个 `<foo>` 值从豁免变一条 finding）· Task 7 的映射读从 `pin. → one\|narrative. → one`（只命中模块头那一句）换成退役 id 在这个文件里的整份零读 `rg -n 'line-coordinate' packages/kairos/tests/claim-shapes.test.ts`，三处（注释与两个表项）一起归零 · Task 4 把 `ctx.tree` 那个括号改对（`JudgeContext#tree` 是 `MarkdownTree`；`TaskBlock[]` 是 `PlanParsed#taskBlocks`、由 `Invariant#tasks` 读出），与同一任务 `Acceptance` 的说法一致 | 编排者（docs-fix 轮 10） |
| v0.12 | 2026-12-11 | **追加 T8（层 8，`DependsOn: 7`）**：W5 实现期间的两条口头裁定把「骨架单语」登记为本相位第六面 —— 骨架与它的词表只有英文、系统不提供 locale 路径。要退役的是一条尽头没有读者的链：`localeRows` 生产永不上传 · `canonicalize` 无行可换 · `localize` 零调用点 · `JudgeContext#text` 自 W2 删掉行走面后无读者；同时撤掉 W5 落的五行语言别名，`创建:` / `修改:` 反转为词表外 finding。规格回填为 `v0.14`，charter 为 `v6.13`。 | 编排者（cdd-dev） |
| v0.13 | 2026-12-11 | 计划评审轮 11 的八条 findings 全数落定（3 blocker · 5 warn，无 rejected）：T8 的 `JudgeContext#text` 零读收窄到被退役字段自己的声明（`canonicalized BODY text`），并为活着的邻居补一条「`readonly text: string;` 恰好两处」的期望（`DependencyClause#text` 与 `#segmentsOf` 内联的一对）· 六名零读补齐 `RowSource` 与 `CanonicalDocument`，`index.ts` 的删除清单同批补齐，拆分结果的类型随 `RowSource` 删除而不是改名搬进 `judge.ts` · 中文拼写从五个改成六个（补 head 行的 `依赖`），两条 `依赖` 夹具反转为词表外 clause · 步骤 4 对 `修改:` 的双写收成一句（`Add:` / `Other:` 保持、`新建:` / `创建:` / `修改:` 反转）· Constraints 的链与计数不再手打（从 `DependsOn` 读），键域例子从已退役的 `DOC_FACES` 换成 `DeclaredRegistries` · T8 的两个测试行点名 `wordTables()` 的 `aliases` 展平、`CLAIM_ROWS` 的两格与 `硬` 臂 · T8 的 `Consumes` 指向 charter 的 ⑥ 与 `v6.13` 行而不是一次无落点的口头裁定 · 整词 `canonicalize` 的零读换成散文零读（`translator` 与 `canonicaliz(e`+`es)` 的整词），并把 registry 与 invariants 各两处、`judge.ts` 与 `index.ts` 的散文载体点进 `Files` 与一条步骤 | 编排者（docs-fix 轮 11） |
| v0.14 | 2026-12-11 | 计划评审轮 12 的六条 findings 全数落定（6 warn，无 blocker，无 rejected）：T6 的 `:::fill` 支补上它自己的声明家 —— 声明行改成三条占位形（`<…>` · `Pending` / `[Pending]` · `:::fill` 前缀），三个面读同一组，豁免面行为不变，三支各配一条改声明臂，三条零读改口成只判「那一支的字面测试不在」 · T8 的 `Files` 点名退役层在 `identity.test.ts` 与 `judging.test.ts` 的六处指称与各自处置（模块头排除清单收成一条 · 回读臂的注释改口 · 两条排除臂退役 · import 与构造入参随删除同批走），并给出 `--glob '**/__tests__/**'` 的扫面（今天 20 条） · T7 步骤 5 的 `never a prose` 措辞读删掉（孪生臂判逐字节相同、家族句对读判说什么） · T8 的 `AGENTS.md` 措辞读换成在场与位置读 · changeset 的正文义务归 T7：四个导出与 `localeRows` 入参的退役由第 7 波写进正文、第 8 波不回改，T7 步骤与验收各补一条正文读 · T8 的 `Consumes` 删掉无出处的 §3.4，改锚 §3.2 的「一行一个 canonical 词、没有别名列」 | 编排者（docs-fix 轮 12） |
| v0.15 | 2026-12-11 | **计划线闭合**：八波全部 ✔（W1 `5554b1e6` · W2 `c78056ff`→`6361c714` · W3 `bfe50227`→`09faec95` · W4 `239b7a3c`→`657b6cd6`→`be8f2ffd` · W5 `ad671860`→`9d9cc52e` · W6 `e2b00455`→`a8a3f11e` · W7 `596ab475` · W8 `5ce1f131`→`81d107f4`），分支 `9e744f41`→`c0ed4bb7` 已闭。`pnpm run validate` exit 0 · `emit:check` fresh。交付记录与六处差异见 `docs/kairos/records/p57.md`。 | 编排者（cdd-close） |
