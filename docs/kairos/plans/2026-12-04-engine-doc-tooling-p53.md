---
title: '评审面的分辨率与分支：判据离场 · 按类型分支 · 义务注册表退役（P53 实施计划）'
doc-type: plan
date: 2026-12-05
slug: 2026-12-04-engine-doc-tooling-p53-design
base: develop
---

## Constraints

- **语义面零机械化。** 本相位不新增任何机械门。新增的只能是结构事实（随包文件、标题登记、纯净扫的覆盖），且它们不判断任何一句话的真假。任何一条「用正则判一段散文对不对」的步骤都超出本相位。
- **一条判据贯穿全相位：谁读它。** 一个 id 配存在的条件是有引用者且引用能解析到一处定义；一份「读者只有那份对账」的散文退役，因为对账不是在守约束，它是在替代约束。反例同样成立：`SKILL_ANATOMY` 的标题表**不动**，它判的是结构。
- **一处事实一处家。** 类型专属的判断散文只在它的分支文件里；共享的严重度校准片留在引擎并留在 prompt 里（它对代码面同样生效，搬走会造五份）；唯一的显式多家是 `spec` kind 服务两个目标 —— 散文住 `phase-spec.md`，`single-spec.md` 指向它只写差量。
- **代码面不动。** `wave` / `branch` 的 shell 行内容、四行 `question`、`LensQuestions.of()` 的代码面臂全部保留。任何需要改动它们才能成立的步骤，方向就已经错了。
- **一个步骤能挂在既有节点上时，不要为它画节点。** 「读该类型的分支文件」挂进 `read-target` 的 Do/Read，不新增 digraph 节点 —— 于是 `### \`node\`` 四节不变，anatomy 的节点定义断言对象不变，`growthBoundary` 的两个数不抬。
- **本相位不改变任何一轮的通过条件。** 判据换家，判定权不动：轮次的通过仍由引擎从 findings carrier 推导。
- **判据的家离开引擎包，引入版本耦合。** `kairos` 对 `cdd-engine` 无依赖声明，消费者面上引擎以 latest 取用、技能是本机已装的那一版。处置：发布说明写明同批升级；每份分支文件在开头自述它服务的类型。

### Task 1: 引擎 · 派发面只留轮次的信封

#### Objective
文档面的评审 prompt 不再携带该类型的判据，只携带类型与共享的严重度校准；固定帧那句 review 子句从共享行移到按类型的 shell 行，代码面字节不动。

#### Files
packages/cdd-engine/src/surface/render/templates.ts · packages/cdd-engine/src/surface/render/__tests__/render.test.ts · scripts/__tests__/monitor-dispatch.test.ts（`PROMPT_VERSION` 抬升的连带：两个合成 fixture 从 `TEMPLATE_PROMPT.$version` 读版本，不写死旧号）

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §1.1 — `**Lens labels:**` 整行离场，lens 词表此后只住该类型的分支文件
- 规格 §1.1 — `**Criteria — <type>:**` 行不删、瘦成只带共享的严重度校准片
- 规格 §1.1 — 落点是既有的按类型记录项，不是新机制也不新造判据出口
- 规格 §1.1 — 「值变空、于是那一行自动消失」这条路不存在：只折叠 layout 的那处与对 fixed 零过滤的那处都不参与
- 规格 §1.1 — review 子句从共享帧移进按类型的片段：文档面换掉指「below」的措辞，代码面保留今天的字节
- 规格 §1.1 — `PROMPT_VERSION` 同批抬一次，六个 band 的版本 token 一起换
- 规格 §1.1 — prompt 的其余每一格都留下且它们的身份不变
- 规格 §1.1 — 代码面两个 shell 行的内容不动，其 prompt 的 delta 只有版本 token 那一格
- 规格 §1.3 — prompt 不携带任何类型专属的判据拼法，只携带类型与那一片跨类型共享校准
- 规格 §1.3 — 反转之后这句陈述更强，旧形态不留
- 规格 Constraints — 代码面不动：`wave` / `branch` 的 prompt 字节与它们的 procedure 都不在范围内
- 规格 Constraints — 共享校准片一个家，随 prompt 送出，不被搬进分支文件

**树上符号（不进入 `U`）**

- `packages/cdd-engine/src/surface/render/templates.ts` 的 `REVIEW_SHELLS` · `REVIEW_FRAME` · `PROMPT_VERSION` · `reviewShell` —— 改动落在这四处声明上

#### Produces
四个文档面的 shell 行：无 `**Lens labels:**` · 判据行只承载共享校准 · review 子句按类型落在自己的 shell 行；`PROMPT_VERSION` 抬一次；代码面两个 shell 行内容不变（它们渲染出的 band 只在 `$version` 那一行与落笔前不同）。

#### Steps
- 文档面的 shell 行不产出 `**Lens labels:**`，判据行只拼共享校准片 —— checkable: 两臂各判渲染结果（不判源码字面）—— 四个文档面经渲染器产出的 band 不含 `**Lens labels:**`；`wave` / `branch` 的 shell 行数组与落笔前逐字节相同，且它们渲染出的 band 除首行 `$version` token 外与落笔前逐字节相同（同一次运行内对照）
- 把那句 `**review:** review the criteria below …` 从 `REVIEW_FRAME` 移到按类型的 shell 行：文档面一条（判据在 procedure 为该类型的那一支里）、代码面保留现行句 —— checkable: `REVIEW_SHELLS.wave` 与 `REVIEW_SHELLS.branch` 的 shell 行与落笔前逐字节相同，两个 band 渲染出的结果只在首行 `$version` token 上不同（同一次运行内对照）
- 把 `templates.ts` 的**两处**注释反转成「prompt 只携带类型与跨类型共享校准，类型专属判据住在 procedure 为该类型的那一支」：`reviewShell` 的 doc comment（旧形态的判据词是「the only place that spelling lives」）与模块头那段「两个目标之间的差异由判据表派生」的叙述（旧形态含 lens 词表与编号列表的括注）—— checkable: 三句各一条臂，且都按它们在那棵树上的真实行形判 —— 「the only place that spelling lives」与「lens label set」各 `grep -c` 落笔前非零、落笔后为 0；模块头那句在两行上折行（`… is DERIVED from the` 与 `//     judging slice's criteria table`），它的臂取两形之一：按折行拼起来再判（`perl -0777` 跨行匹配 `DERIVED from the` 加注释前缀加 `judging slice's criteria table`），或按两句各判一次（`DERIVED from the` 到行末 · `judging slice's criteria table`）—— 两形落笔前都命中、落笔后都为 0；而把整句写成一条单行 `grep` 对它在改动前即为 0，那一形不能充当这条臂 —— 三句里没有任何一句以一条改动前就为 0 的臂充当验收
- `PROMPT_VERSION` 抬一次 —— checkable: `templates.ts` 的 `PROMPT_VERSION` 为 28，且 `$version` 的读取路径（该常量与经 `row(...)` 取它的六个 band）上旧值零命中；`scripts/__tests__/monitor-dispatch.test.ts` 里那两个合成 fixture 字面量与 `strayVersion` 那条臂**在射程内**都必须改：版本一到 28，写死的旧号会让「重复本 band 的号是冗余」这条断言变成「不同的号 = 坏 band」，于是 fixture 与那条臂都从 `TEMPLATE_PROMPT.$version` 读版本，数字不回落到字面量
- 重钉 `render.test.ts`：per-type band 行数臂随 band 收窄重算；`**Lens labels:**` 的文档面不含 / 代码面含由 step 1 建的那条臂承担，它是这一轮唯一的**落笔前红**新臂 —— 判据行没有离场、只余共享校准，所以 `toContain("**Criteria — <type>:**")` 那条两头都绿，它只作「判据行仍在」的守值 —— checkable: 改动前只有 per-type band 行数与 `**Lens labels:**` 文档面那条会红，含入断言今天即绿且落笔后仍绿；改动后同一次运行全绿

#### Acceptance
四个文档面的 prompt 不再含 lens 标签行、不含该类型的判据散文与编号列表；「文档面不含 lens 行」由一条判渲染结果的臂断言，不只由 band 行数间接覆盖；共享校准仍在一行里；代码面两个 shell 行逐字节不变，其渲染出的 band 与落笔前只差 `$version` 那一行；`PROMPT_VERSION` 已抬且六个 shell 同值；`templates.ts` 的模块头不再陈述「差异由判据表派生」。

#### DependsOn
none

### Task 2: 引擎 · 判据表只剩代码面

#### Objective
判据表的文档面 body 与文档面那 11 行退役，访问器对文档 kind 给出具名拒绝而不是空串或 TypeError；`reviewKindOf` 与 `board.ts` 的两个读者原样保留。

#### Files
packages/cdd-engine/src/docs/judging/criteria.ts · packages/cdd-engine/src/docs/index.ts · packages/cdd-engine/src/docs/judging/__tests__/criteria.test.ts · packages/kairos/tests/claim-shapes.test.ts（`docNarrativeAxes` 与两份文档面 body 删除的连带：模块头把第三家写成现在时）

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §1.2 — 三份文档面 body 与文档面那 11 行 `LENS_QUESTIONS` 退役；共享的严重度校准片不退役
- 规格 §1.2 — 四格写全：空的不是合法态 · 未变的是两个代码面 kind · `spec` 这一 kind 一对多服务两个目标且 `reviewKindOf` 保留 · 记录缺字段是文档面的故意缺席且访问器说出为什么
- 规格 §1.2 — `CRITERIA_BODIES` 收窄成只声明两个代码面 kind 的 `Partial`（不删键、不留空串），`bodyOf` 对文档面 kind 具名拒绝，`textOf` 与 `Documents#criteriaOf` 收窄到同一键集
- 规格 §1.2 — lens 表三格：`REVIEW_KINDS` 这个零读者数组退役（`Partial<Record<ReviewKind, string>>` 的域是同文件声明的 `ReviewKind` 类型）· 文档 kind 的空 lens 集是合法态 · `blockOf` 的入参收窄到两个代码面 kind
- 规格 §1.2 — 保留的部分与它们的读者：`RUBRIC` 的枚举值 · 代码面的四行 `question` · `reviewKindOf` 与 `board.ts` 的两个读者
- 规格 §1.2 — `textOf` 对文档面不再产生字节：它拒绝，而不是产出空字节
- 规格 §1.3 — `LensQuestionRow` 的既有注释推到它的结论：文档面连身份也交出去
- 规格 §1.4 — 文档面的 `id` 退役，因为它今天没有读者
- 规格 §1.4 — `lens` 降为形状字段：carrier 里仍是必填字符串，引擎不持闭词表
- 规格 Constraints — 既有消费者形态不破：`--type` 的四个文档词、round context 的格子名、handoff schema 的字段名与必填性都不变

**树上符号（不进入 `U`）**

- `packages/cdd-engine/src/docs/judging/criteria.ts` 的 `CRITERIA_BODIES` · `bodyOf` · `textOf` · `blockOf` · `LENS_QUESTIONS` —— 收窄与具名拒绝落在这些声明上
- `packages/cdd-engine/src/docs/judging/criteria.ts` 的 `docNarrativeAxes` · `docCharterAxes` · `CLOSED_WAVE_DISCIPLINE` —— 两个 body 合成函数与闭合波次纪律片，读者只有被退役的那三份文档面 body，因此随它们一起离场；`docs/index.ts` 里 `CLOSED_WAVE_DISCIPLINE` 的再导出由 Task 3 同批摘除（那一处的导出面归它）
- `packages/kairos/tests/claim-shapes.test.ts` 的模块头 —— 它把第三家（文档评审判据）写成现在时，随两份文档面 body 的删除同批对齐

#### Produces
`CRITERIA_BODIES` 的类型收成代码面两键；三份文档面 body 与随它们失去读者的两个声明（`docNarrativeAxes` · `docCharterAxes` 两个合成函数与 `CLOSED_WAVE_DISCIPLINE`）一并离场；`bodyOf` 对文档 kind 抛出**具名**拒绝（说出判据住在 procedure 的哪一支）；`blockOf` 的入参收窄到代码面；`Documents#criteriaOf` 与 `textOf` 收窄到同一键集；`LensQuestions` 的代码面四行与 `of()` 不动。

#### Steps
- 退役三份文档面 body，连同随它们失去读者的两个声明：`docNarrativeAxes` 与 `docCharterAxes` 这两个合成函数随各自那份 body 一起删除，`CLOSED_WAVE_DISCIPLINE` 同批删除 —— 它的唯一读者就是被删的 `spec` / `plan` body，留下它就是留下闭合波次纪律在引擎里的第二份副本（分支文件已是它的家）；`CRITERIA_BODIES` 收成 `Partial`，只声明 `wave` / `branch` —— checkable: `tsc -p packages/cdd-engine` 对删除的三个键零报错，且对代码面两个键仍完整；`grep -n "docNarrativeAxes\|docCharterAxes\|CLOSED_WAVE_DISCIPLINE" packages/cdd-engine/src/docs/judging/criteria.ts` 落笔后为 0
- `bodyOf` 对文档 kind 抛具名拒绝 —— checkable: 一条臂断言 `bodyOf("plan")` 抛出的消息里点名 procedure 的分支，而不是 `blank` 或 TypeError（`bodyOf` 是收文档 kind 的唯一访问器；`textOf` 收窄之后 `textOf("plan")` 是 `tsc` 错，不是运行期抛出）
- `blockOf` 收窄到代码面 —— checkable: 签名收窄后文档 kind 在类型层即被 `tsc` 拒绝，且调用点没有 `as` 断言；「文档 kind 不打印空串」那一臂由 `bodyOf("plan")` 的具名拒绝承担，不再硬跑五个 kind
- `Documents#criteriaOf` 与 `textOf` 收窄到同一键集 —— checkable: 把一个文档 kind 传给 `criteriaOf` 是 `tsc` 错，不是运行期拒绝
- 重钉 `criteria.test.ts`：删除文档 kind 的 `textOf` 投影臂；今天的空白守卫臂（`empty.textOf("plan")`）由这一步移交 —— 改成代码面 kind 的空白 body 或改调 `bodyOf("plan")`，否则收窄之后它是 `tsc` 阶段的错而没有一条步骤拥有；`answers every kind` 那条按 kind 拆成两臂 —— checkable: `grep -c 'textOf("plan")' packages/cdd-engine/src/docs/judging/__tests__/criteria.test.ts` 落笔后为 0；`pnpm run typecheck` exit 0；代码面两个 kind 的 `rows.length > 0` 且每行问句非空；文档面三个 kind 的 `forKind` 返回空列表（合法态）；落笔前按 kind 二分必红，落笔后两臂各绿
- 改写 `criteria.ts` 的模块头：删掉「每个 kind 的 body 由 prompt 折进 `**Criteria — <type>:**` 行」与「body 逐 KIND 声明、两个 spec 形目标共享 `spec` body」这两句，换成「只有代码面两个 kind 有 body；文档 kind 的判据住在 procedure 为该类型的那一支，prompt 只带跨类型共享校准」—— checkable: 该文件头里 `folds this file's body` 与 `declared per KIND, not per target` 落笔后零命中

#### Acceptance
判据表不再有文档面的 body 与行；`reviewKindOf` 与其两个板面读者未改；三个文档 kind 的访问路径给出具名拒绝；`criteriaOf` 与 `textOf` 同键集；代码面四行与 `of()` 与落笔前逐字节相同；该文件的模块头不再陈述旧世界的拼法（prompt 折叠 body · body 逐 kind 声明）。

#### DependsOn
none

### Task 3: 引擎 · 义务注册表退役，引用改成单向解析

#### Objective
`SELF_REVIEW_OBLIGATIONS` 从契约面移除、内部桶的再导出同批去掉，以它为对象的三条臂退役；引用面继续被机械判，但由两向等值改为单向（被引用的 id 必须能在 procedure 的定义块里解析）。

#### Files
packages/cdd-engine/src/docs/identity/skill-anatomy.ts · packages/cdd-engine/src/docs/index.ts · packages/kairos/tests/self-review-obligations.test.ts · packages/kairos/tests/skill-anatomy.test.ts（id 钉面的家：注册表的十二条 id 由这一块断言，引擎侧没有第二份）

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §1.4 — 判据：一个 id 配存在的条件是有引用者，且引用能解析到一处定义
- 规格 §1.4 — 十二个自检义务的 id 被随包技能点名，因此定义必须有一处活的落点，即 procedure 自己那份清单
- 规格 §1.4 — `SELF_REVIEW_OBLIGATIONS` 与 procedure 的 id 列表是同一事实的两份副本，引擎那份退役而 procedure 那份留作定义家
- 规格 §1.4 — `SKILL_ANATOMY` 的标题登记表不受此判，它比对的是结构
- 规格 §1.4 — 引用面继续被机械判，而两侧都在技能侧（含 `cdd-design` 在 `run-grilling-session` 里点名 `alternatives-before-design`）
- 规格 §1.4 — 方向是单向的：凡被点名的 id 必须在定义块里解析得到，不要求等式
- 规格 §Acceptance criteria — 「引擎 · 义务注册表退役」：注册表从契约面移除、内部桶的再导出同批去掉、以它为对象的测试与 `skill-anatomy` 里钉 id 序列的那条断言一并退役，`cdd` 入口与它发布的 `bin` 映射不变，一次 minor（D74）
- 规格 Constraints — 一处事实一处家：rubric 单家守卫的扫描根从 `SKILL.md` 扩到 `branches/`，它读的是随包文件集合，不判散文

**树上符号（不进入 `U`）**

- `packages/cdd-engine/src/docs/identity/skill-anatomy.ts` 的 `SELF_REVIEW_OBLIGATIONS` 与 `growthBoundary`
- `packages/kairos/tests/self-review-obligations.test.ts` 与 `packages/kairos/tests/skill-anatomy.test.ts` —— 退役臂与保留臂的落点

**规格之外的输入（不进入 `U`）**

- 章程 P53 行第 ④ 项 —— 章程行，不是规格锚点：它登记了本次退役是本相位的第四个增量
- 评审 2 的 W9 —— 前序评审发现，不是规格锚点：它给出「该导出到不了任何消费者」这条实测

#### Produces
契约面不再有声明的义务表，桶里随之少掉两个导出（注册表与 `CLOSED_WAVE_DISCIPLINE`）；procedure 的 id 块成为定义的唯一家；一条单向检查（引用侧 `cdd-plan` · `cdd-spec-writer` · `cdd-design` 的每个 id 都能在 procedure 的定义块里解析）；十一问那一整块 describe 与 `DOC_FACE_COUNT` 同批退役；以该注册表为对象的三条臂与 `skill-anatomy.test.ts` 那一块里的两条 id 断言同批退役（growth boundary 三条保留）；rubric 单家守卫的扫描根扩到 `branches/`。

#### Steps
- 移除契约面的注册表与桶里的再导出 —— 离开内部桶的是**两个**导出，不是一个：注册表，与 `CLOSED_WAVE_DISCIPLINE`（Task 2 已删掉它在 `criteria.ts` 的声明，它的读者随两份文档面 body 离世；`docs/index.ts` 的再导出在这里同批摘除，留下它就是一处指向不存在之物的导出）—— checkable: `grep -rn "SELF_REVIEW_OBLIGATIONS" packages/cdd-engine/src` 与 `packages/kairos/tests` 落笔后为 0；`grep -rn "CLOSED_WAVE_DISCIPLINE" packages/cdd-engine/src` 与 `packages/kairos/tests` 落笔后同样为 0
- 切 `packages/kairos/tests/skill-anatomy.test.ts` 的那一块：删掉 `SELF_REVIEW_OBLIGATIONS` 的 import 与以它为对象的两条断言（id 数组等式 · 逐行的 question/body 遍历），**保留**同一块里 growth-boundary 三条断言（`nodeLimit` · `edgeLimit` · `crossings` 为空，Constraints 明写保持原样），并把块标题改写成它此后实际断言的事（这次退役没有移动 growth boundary 或 crossing registry）—— 不留一个描述不存在之物的标题 —— checkable: `grep -c "SELF_REVIEW_OBLIGATIONS" packages/kairos/tests/skill-anatomy.test.ts` 落笔后为 0；`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 绿，且 `growthBoundary` 的三条断言仍在同一次运行里绿
- 退役 `the pinned title list is the register's` 与 `no shipped SKILL.md restates a self-review question` 两块 —— checkable: 这两个 describe 标题在 `packages/kairos/tests/self-review-obligations.test.ts` 上落笔后零命中
- id 块改锚成单向 `cited ⊆ defined` —— checkable: `cdd-design` · `cdd-plan` · `cdd-spec-writer` 的 id 全集必须能在 procedure 的定义块里解析；一条**植入违例**的臂（把一个未被 procedure 定义的 id 塞进引用侧）必须红；长度等式臂（`lists every registered id, so a dropped row is named rather than absorbed`）退役，两向等值不许以并存方式留下
- 退役 `P48 — the document-face questions are the procedure's, one block of eleven` 整个 describe 块与 `DOC_FACE_COUNT` —— checkable: 三条臂（`lists eleven entries, numbered 1 to 11 in order` · `keys every entry by a registered document id, and registers none the block omits` · `carries a question body in every entry`）与 `DOC_FACE_COUNT` 在 `packages/kairos/tests/self-review-obligations.test.ts` 上落笔后零命中；`documentQuestionIds()` 随 `keys every entry` 失去读者
- 删掉 `carrying("SELF_REVIEW_OBLIGATIONS")` 那条 —— 该臂在本任务的时刻是**绿的**（procedure 直到 Task 4 才不再点名该符号），它退役的理由是它的对象连同注册表一起离场，而不是它变红；「procedure 里零处引擎内部符号」由 Task 4 的验收承担 —— checkable: 该臂在 `packages/kairos/tests/self-review-obligations.test.ts` 上落笔后零命中，且它原来的位置由 step 4 的单向检查接住（引用侧每个 id 都能在该文件那一臂里解析）
- rubric 单家守卫的扫描根从六份 `skills/<name>/SKILL.md` 扩到 `packages/kairos/skills/*/branches/*.md` —— checkable: 把该守卫读的文件集合列出来，四份分支文件在列；往 `branches/plan.md` 植入 `declared acceptance gate` 必红，移除后绿
- 确认 `LensQuestions.of()` 的代码面臂未被误删 —— checkable: `grep -c "LENS_QUESTIONS.of(" packages/cdd-engine/src/docs/judging/__tests__/criteria.test.ts` 落笔后仍为 2（今日计数为 2；`LensQuestions.of()` 的类名拼法零命中）

#### Acceptance
契约面与桶里再无那两个导出（注册表与 `CLOSED_WAVE_DISCIPLINE`）；procedure 的 id 块是唯一的定义家且不再点名任何引擎内部符号；单向检查存在且带违例臂；十一问块与 `DOC_FACE_COUNT` 同批退役；rubric 守卫的扫描根含四份分支文件；代码面的 `of()` 臂仍在。

#### DependsOn
none

### Task 4: procedure · 入口只留共享词汇，指称改指向自己的分支

#### Objective
procedure 的 SKILL.md 不再把判据指向派发 prompt 的 body，也不再数问句；它把「该类型走哪些面」交给自己的分支文件，并保留两种模式、三个面、七形目录、十二义务、invariants 与 digraph。

#### Files
packages/kairos/skills/cdd-docs-review/SKILL.md · packages/kairos/tests/self-review-obligations.test.ts（分工轴的那条臂的落点：两处严重度来源只指 prompt 的共享校准，lens 词只在各类型的分支文件里声明）

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §2.1 — digraph 增加类型分支但不加节点：`read-target` 的 `Do` 与 `Read` 各扩一句「procedure 为该类型的那一支」
- 规格 §2.1 — 分支选择器不是新机制：`TARGET_TYPE` 已是 round context 的格子
- 规格 §2.1 — 文件名即类型：`branches/` 下与该类型同名的文件里没有任何映射表
- 规格 §2.3 — procedure 自己的指称同批改指该类型的分支文件，两处严重度来源仍指 prompt 那一片共享校准
- 规格 §2.3 — SKILL.md 保留的只有真正跨类型的共享词汇与入口
- 规格 §2.4 — 原句同时是守门人与缺陷：四种类型被迫共用一个顺序
- 规格 §2.4 — 改写之后的承诺：轮次上下文点名类型，procedure 按类型分支，加一个面要改它所属的那条分支、加一个类型要加一条分支
- 规格 §2.4 — I6 收窄为只留「no second vocabulary」那半句，不与正文重复陈述面表
- 规格 §2.5 — front-matter 的 `description` 不再给问句的数量，改为按分支说
- 规格 §2.5 — 正文里那个数同批消失，验收以整份文件上该词的零命中判
- 规格 Constraints — 既有消费者形态不破：`--type` 的四个文档词与 round context 的格子名不变

**树上符号（不进入 `U`）**

- `packages/kairos/skills/cdd-docs-review/SKILL.md` —— 指称与承诺反转的落点；`SKILL_ANATOMY` 的标题登记与 digraph 的节点数、边数都不动

**前序任务交付（不进入 `U`）**

- Task 5 · Task 6 · Task 7 移交给出的四份分支文件 —— `read-target` 要读的那一支必须在树上，指称才解析得到

**规格之外的输入（不进入 `U`）**

- 评审 2 的 W7 —— 前序评审发现，不是规格锚点：「十一问」这个数是正文四处加 front-matter 一处
- 评审 1 的 B4 —— 前序评审发现，不是规格锚点：七处悬空指称的清单

#### Produces
七处指称按 5 + 2 改写（五处改指该类型的分支文件，两处严重度来源改指 prompt 的共享校准）；五处「十一问」的数删除（正文四处 + front-matter `description` 一处）；`Named, never listed` 整句反转；I1 与 I6 按新承诺改写且不重复陈述同一件事；description 不再给问句数量；`read-target` 的 Do/Read 增加「读该类型的那一支」。

#### Steps
- 七处指称逐处改写，拆成 5 + 2 —— checkable: 五处改指该类型的分支文件；两处严重度来源（`Dispatch round` 的 severity 来源与 `carry` 的 severity 来源）改写为指名 prompt 上那片共享校准，且一条臂断言这两处不带分支路径；`grep -c "Criteria —" packages/kairos/skills/cdd-docs-review/SKILL.md` 落笔后为 0
- 五处「十一问」的数删除（正文四处 + front-matter `description` 一处，规格 §2.5 把后者与前者分开说），问题块整体离场 —— checkable: `grep -c "eleven" packages/kairos/skills/cdd-docs-review/SKILL.md` 落笔后为 0（整份文件零命中，不按处数对账）
- `read-target` 的 Do/Read 加「读 procedure 为该类型的那一支」 —— checkable: 该节仍带齐 Do / Read / Exit / Fail 四要素（anatomy 的断言绿）
- `Named, never listed` 整句按新承诺反转，I1 与 I6 改写 —— checkable: `grep -c "needs no edit here" packages/kairos/skills/cdd-docs-review/SKILL.md` 落笔后为 0；新形态（点名类型 · 按类型分支 · 加面要改它所属的分支）在场；「面表由谁持有」这句话在文件里只出现一次

#### Acceptance
procedure 里零处引擎内部符号、零处「十一问」的数、零处指向 prompt body 的指称；两处严重度来源仍指 prompt 的共享校准；`Named, never listed` 以新形态存在；共享词汇与 digraph 完整；`read-target` 的 Do / Read 点名 `branches/<TARGET_TYPE>.md`（文件名即类型，没有映射表），digraph 保持四个 rect 与十一条边不动。

#### DependsOn
5, 6, 7

### Task 5: branches/phase-spec.md · branches/single-spec.md · 两个 spec 目标共用一支

#### Objective
`spec` kind 的判断散文、lens 词表、节点顺序与每个节点的 `Exit` 落在这一支；`single-spec` 指向它并只写差量（没有 `resolution check` 这一项，因为它的下游直接是实现面）。

#### Files
packages/kairos/skills/cdd-docs-review/branches/phase-spec.md · packages/kairos/skills/cdd-docs-review/branches/single-spec.md

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §2.2 — `phase-spec` 的五个节点与每个节点的 `Exit` 写在它自己的分支文件里
- 规格 §2.2 — `single-spec` 的节点链是 `phase-spec` 的真子集，恰好少一个节点（`resolution check`），`single-spec.md` 只写这一项差量
- 规格 §2.2 — 四支的节点名是计划要落的字节，按规格的表逐节点落地
- 规格 §2.2 — 面映射与节点分工：`advance face` 是 contract-conformance 面 · `carrier sweep` 是 world 面 · `whole-doc self-read` 是 self-consistency 面 · `resolution check` 只在 `phase-spec` 支出现
- 规格 §2.2 — 失败形态与缓解：分支文件是本 procedure 自己的产品，随包发布、进纯净扫、文件名即选择器
- 规格 §2.3 — 一支文件的内容规则是四样：判据散文 · lens 词表 · 节点顺序与 `Exit` · 枚举义务形状
- 规格 §2.3 — 判据散文逐句搬而不重写，`词#词` 指针一律重锚成「路径加 section 名」的文字形式
- 规格 §2.3 — 退役 body 里除十一问以外的实质判据必须落地，否则它们搬走即消失而每一格验收仍会全绿
- 规格 §2.3 — 一支文件不复述共享词汇，也不复述共享的严重度校准片
- 规格 §4.1 — 先枚举再判断：句子编号与三态结论，清单留在该轮的 report
- 规格 §4.2 — 每支的 `Exit` 是结论形态；`phase-spec` 支的 `Exit` 是载体清单的逐条结论与每条带参数读数的代入结果；这些 `Exit` 不是门

**树上符号（不进入 `U`）**

- `packages/cdd-engine/src/docs/judging/criteria.ts` 退役前的 `spec` body（`docNarrativeAxes` 合成的那一份）—— 逐句对照的源

**前序任务交付（不进入 `U`）**

- Task 2 移交给出的判据表退役 —— 退役下来的 `spec` body 是这一支的散文源

#### Produces
两份分支文件：`phase-spec` 五节点（advance face · carrier sweep · reading evaluation · whole-doc self-read · resolution check），`single-spec` 四节点并指向 `phase-spec.md` 写差量；两份都自述它服务的类型并声明它用的 lens 词；两份都逐句承接被退役 body 里属于本支的判据散文（六族逐族点名，哪族与本支无关就写明为什么无关）；两份都写明本支的枚举义务形状（句子编号 · 三态结论 · 清单留在该轮 report）。

#### Steps
- 写 `phase-spec.md`：自述头 + lens 词表 + 五节点，每节点带 Do/Exit —— checkable: 每个节点的 `Exit` 都写成结论形态并由支文件自足声明（规格 §2.2 把它写在它自己的分支文件里）；只有支的最后一个节点（`resolution check`）的 `Exit` 要指回规格 §4.2 里 `phase-spec` 支那一句（载体清单的逐条结论与每条带参数读数的代入结果；该结论由 carrier sweep 算出、由末节点收口），且涉及集合比较的 `Exit` 都要求两侧成员数
- 逐句承接被退役 body 里属于本支的判据散文 —— checkable: 六族（URC 的单轮与 lens 标记 · 双证据 · `Claimed→pin` · 现在时拒收 · 程序一致性 · 闭合波次纪律）在支文件里各至少指得到一处（与本支无关的族写明为什么无关），并与 `packages/cdd-engine/src/docs/judging/criteria.ts` 退役前的对应句逐句对照
- 写明本支的枚举义务形状 —— checkable: 支文件里三态词（`核过` / `红` / `未核`）与 `report` 一词在位
- 写 `single-spec.md`：指向 `phase-spec.md`，只写差量（一项：没有 `resolution check`）—— checkable: 差量条目数为 1（不是 2），且它点名的被指向文件存在
- 两份的散文过消费者面规则 —— checkable: 纯净扫（member 形与引擎路径形）在 `packages/kairos/skills/` 上仍为 0 命中
- 声明 lens 词 —— checkable: 每份文件里出现的 lens 词集合等于它自己声明的词表

#### Acceptance
两个目标各有可执行的判定顺序；`Exit` 是结论形态并附两侧成员数；六族齐备，缺一即可见；枚举义务形状在位；差量只有一项；纯净扫零命中；每份自述类型。

#### DependsOn
2

### Task 6: branches/plan.md · 映射优先

#### Objective
计划的评审以集合差开始，而不是以阅读理解开始：先报读数集与任务归属并集的成员数与差集，再看写面，再看与规格的字面对齐，最后看时态标记。

#### Files
packages/kairos/skills/cdd-docs-review/branches/plan.md

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §2.2 — `plan` 支的节点顺序是映射优先：先算读数集与任务归属并集的差集，再看写面，再看与规格的字面对齐，最后看时态标记
- 规格 §2.2 — 四支的节点名是计划要落的字节，按规格的表逐节点落地
- 规格 §2.2 — 公共词汇零新增：`plan` 带来它自己的面
- 规格 §2.3 — 一支文件的内容规则是四样：判据散文 · lens 词表 · 节点顺序与 `Exit` · 枚举义务形状
- 规格 §2.3 — 判据散文逐句搬而不重写，`词#词` 指针一律重锚成「路径加 section 名」的文字形式
- 规格 §2.3 — 退役 body 里除十一问以外的实质判据必须落地，否则它们搬走即消失而每一格验收仍会全绿
- 规格 §2.3 — 一支文件不复述共享词汇，也不复述共享的严重度校准片
- 规格 §3.3 — 载体由计划的 `Files` 按类点名，不逐句承诺
- 规格 §3.3 — 不新增 `Covers:` 字段：`Files` 与 `Consumes` 都是 `presence: required`，新增必填字段会让既有计划整批变红
- 规格 §3.3 — `Consumes` 混装三种输入是这条纪律的起因：混着的时候「读数集减归属并集」无定义
- 规格 §4.1 — 先枚举再判断：句子编号与三态结论，清单留在该轮的 report
- 规格 §4.2 — `plan` 支的 `Exit` 是报出读数集与归属并集的两侧成员数以及差集；只写「差集为空」的结论无法被下一轮反驳，一组两侧的数可以；这些 `Exit` 不是门
- 规格 §Acceptance criteria — 「计划 · Consumes 纪律」：规格锚点按集合重述为可算差集的形态，纪律落在 plan 支的节点里，没有新增文档字段，也没有新增门

**树上符号（不进入 `U`）**

- `packages/cdd-engine/src/docs/judging/criteria.ts` 退役前 `CRITERIA_BODIES` 的 `plan` 项 —— 本支散文的源

**前序任务交付（不进入 `U`）**

- Task 2 移交给出的判据表退役 —— 退役下来的 `plan` body 是这一支的散文源

#### Produces
一份分支文件：四节点（mapping sweep · write-surface sweep · spec-literal sweep · marker sweep），每节点带 Do/Exit，映射节点的 `Exit` 要求两侧成员数；逐句承接被退役 body 里属于本支的判据散文（六族逐族点名，哪族与本支无关就写明为什么无关）；写明本支的枚举义务形状（句子编号 · 三态结论 · 清单留在该轮 report）。

#### Steps
- 写自述头与 lens 词表 —— checkable: 四个 lens 词（completeness · decomposition · buildability · 以及 marker 用的那一个）与四节点一一对应
- 写 mapping sweep：`R` 与 `U` 的定义 + 差集的报法 —— checkable: 该节点的 `Exit` 里出现「两侧成员数」，且写清 `U` 从哪里取（各任务的 `Consumes` 里的规格锚点）
- 写 mapping sweep 的**上游纪律**：`Consumes` 里的规格锚点按集合重述、与树上符号与前序任务交付分开列 —— checkable: 该段明文写出三种输入各自的写法，且不含任何新增的文档字段或门（规格验收 `计划 · Consumes 纪律`）
- 逐句承接被退役 body 里属于本支的判据散文 —— checkable: 六族（URC 的单轮与 lens 标记 · 双证据 · `Claimed→pin` · 现在时拒收 · 程序一致性 · 闭合波次纪律）在支文件里各至少指得到一处（与本支无关的族写明为什么无关），并与 `packages/cdd-engine/src/docs/judging/criteria.ts` 退役前的对应句逐句对照
- 写明本支的枚举义务形状 —— checkable: 支文件里三态词（`核过` / `红` / `未核`）与 `report` 一词在位
- 写另三节点 —— checkable: 每个 `Exit` 都写成结论形态并由支文件自足声明（规格 §2.2 的家）；只有支的最后一个节点（`marker sweep`）的 `Exit` 指回规格 §4.2 里 `plan` 支那一句（读数集与归属并集的两侧成员数与差集；该结论由 mapping sweep 算出、由末节点收口），且它要求两侧成员数
- 纯净扫与自述类型 —— checkable: 零命中；文件头点名 `plan`

#### Acceptance
映射节点排第一且其 `Exit` 要求两侧成员数；四节点的面映射明确；六族齐备，缺一即可见；枚举义务形状在位；不含任何新增的文档字段或门。

#### DependsOn
2

### Task 7: branches/overall.md · 五个判据面

#### Objective
章程的评审按它自己的五个面走，每个面有自己的 `Exit`，与 spec 支的顺序不共享。

#### Files
packages/kairos/skills/cdd-docs-review/branches/overall.md

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §2.2 — `overall` 支的五个节点各对应一个判据面，顺序与 spec 支不共享
- 规格 §2.2 — 四支的节点名是计划要落的字节，按规格的表逐节点落地
- 规格 §2.2 — 公共词汇零新增：`overall` 带来它自己的面
- 规格 §2.2 — 失败形态与缓解：分支文件随包发布、进纯净扫、文件名即选择器
- 规格 §2.3 — 一支文件的内容规则是四样：判据散文 · lens 词表 · 节点顺序与 `Exit` · 枚举义务形状
- 规格 §2.3 — 判据散文逐句搬而不重写，`词#词` 指针一律重锚成「路径加 section 名」的文字形式
- 规格 §2.3 — 退役 body 里除十一问以外的实质判据必须落地，否则它们搬走即消失而每一格验收仍会全绿
- 规格 §2.3 — 一支文件不复述共享词汇，也不复述共享的严重度校准片
- 规格 §4.1 — 先枚举再判断：句子编号与三态结论，清单留在该轮的 report
- 规格 §4.2 — `Exit` 是结论形态，凡涉及集合比较的都要求两侧成员数；这些 `Exit` 不是门

**树上符号（不进入 `U`）**

- `packages/cdd-engine/src/docs/judging/criteria.ts` 退役前的 `overall` body（`docCharterAxes` 合成的那一份）—— 逐句对照的源

**前序任务交付（不进入 `U`）**

- Task 2 移交给出的判据表退役 —— 退役下来的 `overall` body 是这一支的散文源

#### Produces
一份分支文件：五节点（scope · inventory · dependency · acceptance · boundary），各自 `Exit`；逐句承接被退役 body 里属于本支的判据散文（六族逐族点名，哪族与本支无关就写明为什么无关）；写明本支的枚举义务形状（句子编号 · 三态结论 · 清单留在该轮 report）。

#### Steps
- 写自述头与 lens 词表 —— checkable: 五个 lens 词与五节点一一对应，且与引擎退役前的词表逐词相同
- 写五个 `Exit` —— checkable: 每个 `Exit` 是一件可判的事（「非目标逐条可过滤」而不是「范围清晰」）
- 逐句承接被退役 body 里属于本支的判据散文 —— checkable: 六族（URC 的单轮与 lens 标记 · 双证据 · `Claimed→pin` · 现在时拒收 · 程序一致性 · 闭合波次纪律）在支文件里各至少指得到一处（与本支无关的族写明为什么无关），并与 `packages/cdd-engine/src/docs/judging/criteria.ts` 退役前的对应句逐句对照
- 写明本支的枚举义务形状 —— checkable: 支文件里三态词（`核过` / `红` / `未核`）与 `report` 一词在位
- 纯净扫与自述类型 —— checkable: 零命中；文件头点名 `overall`

#### Acceptance
五节点齐备且顺序与 spec 支不同；每个 `Exit` 可判；六族齐备，缺一即可见；枚举义务形状在位；不含新增字段。

#### DependsOn
2

### Task 8: 收口 · 记录、章程与两份 changeset

#### Objective
把这一相位的交付记进记录与章程，并按 D74 出两份 minor changeset。

#### Files
docs/kairos/records/p53.md · docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md · .changeset/p53-criteria-leave.md · .changeset/p53-review-branches.md · packages/cdd-engine/README.md · packages/cdd-engine/README.zh-CN.md

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §Acceptance criteria — 记录抽出的锚点集与规格那十四行锚点集相等，两侧成员数都要报
- 规格 §Acceptance criteria — 「边界 · 配对升级」：发布说明写明两个包同批升级 · 每份分支文件自述它服务的类型 · 引擎侧不留任何判据退路
- 规格 §3.3 — 载体由计划的 `Files` 按类点名，不逐句承诺
- 规格 §3.3 — 不新增 `Covers:` 字段
- 规格 §3.3 — `Consumes` 混装三种输入是这条纪律的起因，混着时差集无定义 —— 本任务拥有这次重述
- 规格 Constraints — 判据的家离开引擎包引入一处版本耦合，处置有两条且缺一不可

**树上符号（不进入 `U`）**

- `docs/kairos/records/p53.md` 与 `docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md` 的 `## Change history` —— 回填落点
- `packages/cdd-engine/README.md` 与 `packages/cdd-engine/README.zh-CN.md` 的「Review criteria」/「评审判据」节 —— 判据节的落点

**前序任务交付（不进入 `U`）**

- Task 1 … Task 7 移交给出的全部改动 —— 收口对的是同一波已落地的东西

**规格之外的输入（不进入 `U`）**

- 章程 P53 行 —— 章程行，不是规格锚点：两格 `✔ Done` 与一条历史行落在它身上

#### Produces
记录的 `## 结果与证据` 与规格锚点集相等；章程 P53 两格 `✔ Done` 与一条历史行；两份引擎 README 的判据节改成「四个文档面各读它那一支」；两份 changeset 各自枚举、不计数；八个任务的 `Consumes` 按本相位交付的 `Consumes` 纪律重述（规格锚点写成「该节加它陈述的要求」，另两类输入各在自己的标头下）。

#### Steps
- 记录逐条回填 —— checkable: 记录抽出的锚点集与规格 `### Acceptance criteria` 的锚点集**相等**（两侧成员数都要报）；章程 v5.57 登记的那条「结构可机械化，内容不可」纪律在记录的对应项里写明它随 P53 的登记提交 `495aa6c1` 落进 `AGENTS.md`，早于本计划，因此不在本波的写面里
- 把八个任务的 `Consumes` 按本相位交付的 `Consumes` 纪律重述 —— 规格锚点写成「该节 + 它陈述的要求，一行一条」，树上符号写成「路径加符号」，前序任务交付写成「任务加它移交什么」，而纪律未定义的两类（章程行 · 前序评审发现）在各自的标头下写清它是哪一类输入且不进入 `U` —— checkable: 八个任务里没有哪一条规格锚点只是一串裸节名（每一条都带着它点名的该节陈述的要求），三类标头各自在场；这次重述的主人就是本任务（它做收口与对账），而它不改任何文档字段、不新增门
- 章程两格与历史行 —— 把 P53 行的 `Design spec` 与 `Implementation plan` 两格填成 `✔ Done`，并在 `## Change history` 追加本相位的版本行；这两件都是文件字节，不经过任何门 —— checkable: 直接读章程，P53 行那两格的值是 `✔ Done` 而不是 `[Pending]` / `Pending`，且 `## Change history` 里本相位的收口行（`v5.59` · `P53 收口`）在表里出现一次 —— 判实质不判位置：收口行之后再有评审修复行（如 `v5.60` · `v5.61`）是合法的，这条臂不读「最后一行」，因此重跑不会读到别人的行，也不会按字面再造一条收口行。章程的 `review --type overall --spec docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md --dry-run` **不在本任务里跑**：每个 review / fix 轮都占着树上唯一的在飞记录，该命令对本轮恒以 `in-flight: held` 结束，`presence` 也随之 skip（同 phase-spec fix 轮与 `plan-fix-1` 记录过的限制）—— 它是编排器在两次派发之间的验证，不是任务的一步
- 两份 changeset —— checkable: `pnpm run changeset status` 列出两个包；两份都无数字，且其中一份的正文写明**两个包同批升级**（判据的家已离开引擎包）
- 两份引擎 README 的「Review criteria」/「评审判据」节同批改写 —— 四个文档面的判据住在 procedure 为该类型的那一支（`branches/<TARGET_TYPE>.md`），引擎侧只剩共享校准与轮次的机械，代码面那一行仍写四轴 —— checkable: 两份 README 的该节逐类型点名它那一支的判据文件（四个文档类型各有一条 `branches/` 路径，`single-spec` 的差量指向它自己的支），代码面那一条仍写四轴；`Each review target selects one criteria body` / `每个评审目标各选一份判据体` 在两份文件上零命中 —— 判的是「每个文档类型的判据在 README 里指得到它那一支」这件要求，不判某个占位字符串的字节
- 全量闸 —— checkable: `pnpm run validate` exit 0

#### Acceptance
记录与规格锚点集相等；章程两格已回填；两份引擎 README 的判据节不再声称「每个目标各选一份判据体」；两份 minor changeset 存在；八个任务的 `Consumes` 按纪律重述（无裸节名，两类规格之外的输入各归标头）；全量闸绿。

#### DependsOn
1, 2, 3, 4, 5, 6, 7

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-05 | 初稿：八个任务分四波 —— 派发面与判据表同波（改字节与改钉面同时落地）· 三份分支文件一波 · 义务退役与 procedure 改写一波 · 收口一波 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-05） |
| v0.2 | 2026-12-05 | 计划评审 1 的全部 13 条裁定逐条落笔（零驳回）：分支文件逐句承接六族判据散文并写明枚举义务形状（T5/T6/T7）· 七处指称拆成 5 + 2，两处严重度来源仍指 prompt 的共享校准（T4）· 十一问块与 `DOC_FACE_COUNT` 的退役移进 T3，id 块改锚成单向，长度等式臂退役 · rubric 单家守卫的扫描根扩到 `branches/`（T3）· `Named, never listed` 整句反转（T4）· `Documents#criteriaOf` 进 T2 的 `Files` 并与 `textOf` 同键集 · `answers every kind` 按 kind 拆两臂 · `blockOf` 只留类型层拒绝 · 五条 checkable 与树对齐（lens 行的两臂 · `PROMPT_VERSION` 读取路径 · `LENS_QUESTIONS.of(` 计数 · 分支路径只进 `read-target` 的 Do 散文） | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-05） |
| v0.3 | 2026-12-05 | 计划评审 2 的全部 8 条裁定逐条落笔（零驳回）：T3 的 `Files` 删掉引擎侧不存在的测试路径，并把 `packages/kairos/tests/skill-anatomy.test.ts` 那一块怎么切写进步骤（删注册表断言 · 保留 growth-boundary 三条 · 改写块标题）· 具名拒绝的臂改调 `bodyOf("plan")`，`criteria.test.ts` 的空白守卫臂点名给 T2 的步骤 · 「代码面字节不变」按规格 §1.1 改成 shell 行不变、渲染只差 `$version` 这一格（T1 的两条步骤与 Acceptance）· T1 重钉步骤只把 per-type band 行数与 `Lens labels` 文档面那条写成落笔前红臂，含入断言降为守值 · T8 的收口 checkable 写全 `--spec` 并注明在飞限制 · T5 与 T6 的 `Exit` 改成支文件自足、只有支级末节点指回规格 §4.2 · T4 的「十一问」按五处写（正文四处加 front-matter 一处）· `templates.ts` 与 `criteria.ts` 的模块头各归其任务改写并带 checkable | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-05） |
| v0.4 | 2026-12-05 | 计划评审 3 的全部 4 条裁定逐条落笔（零驳回）：T4 的 `Consumes` 补 §2.1、T6 的补 §3.3，差集只剩两个定义节 · T3 step 5 的 before-state 改正 —— 该臂在本任务的时刻是绿的，退役理由是它的对象离场而非它变红 · T8 step 2 的 checkable 改成直读章程字节（两格 `✔ Done` 与末尾新历史行），章程的 `review --dry-run` 明写归编排器在两次派发之间跑 | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-05） |
| v0.5 | 2026-12-05 | 分支评审 1 的 W4 落笔（裁定接受）：三个无主改动按类补进 `Files` —— `scripts/__tests__/monitor-dispatch.test.ts` 进 T1（`PROMPT_VERSION` 抬升的连带）· `packages/kairos/tests/claim-shapes.test.ts` 进 T2（`docNarrativeAxes` 删除的连带）· `AGENTS.md` 进 T8（章程 v5.57 登记的那条「结构可机械化，内容不可」纪律的落地）· T1 step 4 那句「不在射程内」按事实改掉：两个合成 fixture 与 `strayVersion` 臂都改读 `TEMPLATE_PROMPT.$version`，写死旧号会让「不同的号 = 坏 band」变成真的断言 · T8 补两份引擎 README 的判据节改写（B1），`Produces` 与 `Acceptance` 同步 | Oscaner M. · Claude（kairos:cdd-dev · 2026-12-05） |
| v0.6 | 2026-12-05 | 计划评审 4 的全部 4 条裁定逐条落笔（零驳回，全为 warn）：W1 T1 step 3 的第三条臂改为折行感知的读法（模块头那句在两行上折行，单行 `grep` 对它在改动前即为 0，不能充当验收），另两句各留一条真臂 · W2 T8 step 4 的 checkable 改判要求 —— 四个文档类型各自的判据分支在两份 README 里被点名，不再判某个占位字符串的字节 · W3 T8 的 `Files` 去掉 `AGENTS.md`（那条纪律随 P53 的登记提交落地，早于本计划，归属写进记录的对应项）· W4 八个任务的 `Consumes` 按本相位交付的 `Consumes` 纪律重述：规格锚点写成「该节 + 它陈述的要求，一行一条」，树上符号与前序任务交付各归其标头，章程行与前序评审发现写明是规格之外的输入且不进入 `U`，这次重述的主人写进 T8 | Oscaner M. · Claude（kairos:cdd-dev · 2026-12-05） |
| v0.7 | 2026-12-05 | 分支评审 2 的 W4 与 W1 连带落笔（裁定接受）：T5 的标题改点名它真正交付的两份文件（`branches/phase-spec.md` · `branches/single-spec.md`），不留 `branches/spec.md` 这个按 kind 命名、既不存在也不该存在的假路径 · T2 的 §1.2 lens 三格首格改成 `REVIEW_KINDS` 退役（域是 `ReviewKind` 类型），与规格 v0.7 同批 | Oscaner M. · Claude（kairos:cdd-dev · 2026-12-05） |
| v0.8 | 2026-12-05 | 计划评审 5 的全部 2 条裁定逐条落笔（零驳回，全为 warn）：W1 T2 step 1 点名随三份文档面 body 一起失去读者的两个声明 —— 两个 body 合成函数 `docNarrativeAxes` 与 `docCharterAxes`，以及 `CLOSED_WAVE_DISCIPLINE`（唯一读者就是被删的 `spec` / `plan` body），并加一条按文件判的 grep 臂 · T3 step 1 补第二个导出的臂（`CLOSED_WAVE_DISCIPLINE` 在 `packages/cdd-engine/src` 与 kairos 测试上零命中），与规格锚点「离开内部桶的是两个导出」对齐，`Produces` 与 `Acceptance` 同步 · W2 T8 的收口 checkable 改判实质 —— 本相位的收口行在 `## Change history` 里出现一次且 P53 两格为 `✔ Done`，不判它是最后一行（其后的评审修复行是合法的，不该被读成收口缺失，也不该引出第二条收口行） | Oscaner M. · Claude（kairos:cdd-dev · 2026-12-05） |
