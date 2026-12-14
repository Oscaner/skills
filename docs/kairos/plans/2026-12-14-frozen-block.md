---
title: '冻结块纪律：集合随指令值到达编排者，规则回到槽位'
doc-type: plan
date: 2026-12-15
slug: 2026-12-14-frozen-block
base: feat/frozen-block-discipline
---

## Constraints

- **不得倒转依赖方向**：`packages/cdd-engine/src/run/` 下的发运模块不 import `packages/cdd-engine/src/surface/` 下的任何模块。跨界的唯一两种合法形态 —— 在 `run` 侧声明一个一方法的端口由 `surface` 的对象结构化满足，或把成品字节在 `surface` 侧产出后传过去。（`__tests__` 下已有的跨界引用是既有形态，不在本约束内。）
- **渲染面零派生**：`packages/cdd-engine/src/surface/render/` 的任何模块都不读账本、时钟、文档或文件 —— 它只读它已经收到的值。
- **行名是一个值，只声明一次**：声明处是 gate 的行名表；其余每一处出现都读那个值，渲染面不写 `"plan-freeze"` 字面量。类型联合成员不构成声明。
- **块列表一种拼法**：`{…}` 的括号与连接只有一处产出。
- **消费面纯净**：两份 `SKILL.md` 的纪律正文只许点消费者能观察到的东西，不许点引擎源码路径、注册表名、类成员名、`#private` 方法。
- **记录无摘要**：`docs/kairos/records/**` 不获得任何 digest 或闸。

### Task 1: 派生从三处可达，集合随指令值传递（不印、不命名）

#### Objective
把冻结集的派生从「只吃 `FrameFacts` 的私有方法」变成一次 frame-free 的读（入参 = 文档文本 + 已闭合波次行），让 gate、派发面与 board 路径三处都调它，并把集合挂到「下一条指令」自己的值上 —— board 路径必须同时是生产者。本任务不印任何字节、不引入行名。

#### Files
- Modify: packages/cdd-engine/src/run/advance/reads.ts
- Modify: packages/cdd-engine/src/run/advance/next.ts
- Modify: packages/cdd-engine/src/run/index.ts
- Test: packages/cdd-engine/src/run/advance/__tests__/reads.test.ts
- Test: packages/cdd-engine/src/run/advance/__tests__/advance.test.ts

`bin.ts` 不在本任务的写面里：`AdvanceReads` 已持有 `pipeline` 与 `ledger`，集合由切片内的装配处填入，不需要新增构造参数。

#### Consumes
- 规格锚：§D1 条件 2（board 路径必须同时是生产者 —— 同一次派生既喂派发面、也喂那条指令值，不另算一份；「让同一次派生可从两处调用」的形态由计划选）· §D1 条件 1（值随指令走；四个渲染面只读它们已经收到的值，不读账本 · 时钟 · 文档 · 文件）· §D1 条件 4（不得倒转依赖方向 —— 本任务只碰 `run/` 内的模块，跨界不在本任务）· §D1「空集不印」的三个来源（该轮不是 doc-shape · 文档没有任务块 · 没有已闭合波次覆盖其中任何一块）· §D1.4 来源措辞（判据是「已派生的冻结集非空」，不是「目标文档声明了冻结块」）· §D1 不可读那一格（守卫记在 frame 组装处，本任务不另立判据）· §A1 主臂与配对臂所需的值
- 前序交付：无（`DependsOn: none`）
- 树上的符号：`AdvanceReads#frozenOf`（`packages/cdd-engine/src/run/advance/reads.ts:1441`，私有、只吃 `FrameFacts`，今日两个调用点是 `preflight()` `:481` 与 `dispatchFrame()` `:532`）· `AdvanceReads#hopOf`（`:1001`，只是 `Pipeline#hopOf(frame.pipeline)` 的转发，返回的 `NextHop` **不携带**该集合）· `PipelineInput` 今日四格（spec 类型 · spec 路径 · plan 路径 · graph —— 没有文档字节，`pipeline.ts` 头注释写「The plan is never read here … zero filesystem read」）· `NextHop`（`next.ts:205`）· board 的 `next` 行装配在 `run/index.ts#rowsOf`（`run/index.ts:1419` 的 `{ kind: "next", hop: this.#pipeline.hopOf(scene.pipeline) }`）· `Pipeline` 的构造点在 `packages/cdd-engine/src/bin.ts`

#### Produces
一次 frame-free 的派生读（入参 = 文档文本 + 已闭合波次行），以及指令值上的一个冻结集字段；两者都是本切片对外的门，实现模块不出门。

#### Steps
- 把派生抬成 frame-free 的读，gate 与派发面两处既有调用改从它取已闭合波次行 — checkable: `rg -n 'ledger\.waveLines\(\)' packages/cdd-engine/src/run/advance --glob '!**/__tests__/**'` 命中 1 行（今日 2 行：`reads.ts:1446` 的 `#frozenOf` 与 `:1499` 的 `#ledgerFactsOf`），改动后那一行在 `#ledgerFactsOf`；`rg -n 'frozenOf' packages/cdd-engine/src/run/advance/reads.ts` 的两个调用点行号随实现移动，但仍是 `preflight()` 与 `dispatchFrame()` 各一次（今日 `:481` · `:532`）
- 在指令值上增冻结集字段，由该值的组装处填入 — checkable: `git grep -n 'frozen' packages/cdd-engine/src/run/advance/next.ts` 只命中该字段与它的注释（今日 0 命中）；`git grep -c 'frozen' packages/cdd-engine/src/run/advance/pipeline.ts` 为 0 —— 集合由装配处传入，`pipeline.ts` 的「零文件读、不读计划」不变量不破
- 给 board 路径补生产者，接线在该派生已存在之后 — checkable: `rg -n 'kind: "next"' packages/cdd-engine/src/run/index.ts` 命中 2 行（类型联合 `:577` 与 `#rowsOf` 的装配行 `:1419`），判据在装配行：它把集合放进那条 hop 的值，且与 `preflight()` 同一处派生；`rg -n 'frozen' packages/cdd-engine/src/run/index.ts` 今日 2 命中皆注释（`:734` 的 `UNREADABLE_CARRIER` · `:743` 的 `NODE_CHARTER`），改动后 `#rowsOf` 的 `kind: "next"` 行命中
- 补夹具臂 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/advance/__tests__/reads.test.ts src/run/advance/__tests__/advance.test.ts` 三条臂：① 已闭合波次 × 任务块 ⇒ 集合非空（`reads.test.ts` 的值臂）· ② 账本没有已闭合波次 ⇒ 空集（`NextHop` 上该值缺席，对 §D1.4 的来源措辞）· ③ 走 board 装配路径的指令值携带该集合（`advance.test.ts` 的值层面臂；删掉生产者即红）

#### Acceptance
夹具计划（含任务块，账本里一条已闭合波次）走 board 的装配路径产出的指令值，其冻结集等于「已闭合波次的任务 id ∩ 计划的块 id」；账本没有已闭合波次时该集合为空 —— 判据是「已派生的冻结集非空」，不是「目标文档声明了冻结块」（§D1.4）。`preflight()` 交给 `checked:` 行的 `plan-freeze: {3, 7}` 与派发 prompt 的能力句逐字节不变（§A1 配对臂的邻居半边）。判据在值上，不在印出的行上。

#### DependsOn
none

### Task 2: `frozen-block` family 与它的载体、行名的值、三处收缩

#### Objective
在声明面登记 `frozen-block` family 及其载体集，把行名声明成一个值，给两份载体各写一条 `### Frozen block`，并把三处同一不变量的节点散文收缩成指针（每处写清保留什么、移出什么）。本任务不印任何字节。

#### Files
- Modify: packages/cdd-engine/src/docs/identity/skill-anatomy.ts
- Modify: packages/cdd-engine/src/run/gate/preflight.ts
- Modify: packages/kairos/skills/cdd-plan/SKILL.md
- Modify: packages/kairos/skills/cdd-dev/SKILL.md
- Test: packages/kairos/tests/skill-anatomy.test.ts

#### Consumes
- 规格锚：§D2（family 标题 `Frozen block` → `frozen-block` · 载体两份 `cdd-plan` 与 `cdd-dev`、`cdd-spec-writer` 不载 · 声明面在前、散文在后 · 载体集是臂读的那一格）· §D3 `Rule` 四段（形 a 闭包时刻 · 冻结单调 · 块是一整段连续字节；形 b 两条处置、没有第三条；形 c 派发声明的那份集合是一条裁定所能假定的全部；形 d 差异读者的两型路线）· §D3 `Reason`（记录是唯一能举证「曾与交付分歧」的东西）· §D3 `Authority`（`words:plan-freeze:`，带尾冒号，以未经编辑的方式入册）· §D5.2 记录读者两型 · 相位格那条受检的关系不能替指针那一型背书 · §D4 三处的保留半边（`author-plan`：三行形式 · 四种情形 · 记录目录在文档世界之外；两个 `NEXT-LOOP`：本节点自己的读面）与指针写法（点名纪律、不复述）· §A2 载体在场臂 + 收集面读 gate 已声明的行名 · §A2.4 普查口径与三类归类（排除 `__tests__` 29 处 · 不排除 48 处 · 其中 `__tests__` 内 19 处）· §A2.5 普查证据 · §A3 三字段逐字节相同（只允许加在臂 (c) 的 fixtures 上）· §A4 消费面纯净 · §A5 三处不再出现复述 · Constraints C6（`disciplineStage: "closed"` 保持）
- 前序交付：无（`DependsOn: none`）
- 树上的符号：`disciplineFamilies`（`packages/cdd-engine/src/docs/identity/skill-anatomy.ts:292`）· `authorityMembers`（`:319`）· `disciplineStage`（`:239`）· gate 的行名表（`packages/cdd-engine/src/run/gate/preflight.ts:93` 的 `StructureRow` · `:105` 的 `STRUCTURE_ROWS` · `:306` 的 payload 联合）· 收集面 `printedWordLabels`（`packages/kairos/tests/skill-anatomy.test.ts:358`）与它服务的 `SkillAnatomyCheck#authorityMemberProblem`（同行 `:877`）、臂 (b) `appliesToProblem` / 臂 (c) `familyEquality`（`:847`）

#### Produces
family 行 + 载体集字段（family → 必须携带它的技能列表）· gate 行名的**值声明**（供渲染面与收集面读）· 两份技能的 `### Frozen block` 纪律 · 一条载体在场臂 · 三处节点散文的保留半边与指针。

#### Steps
- 登记 family 行与载体集（`Frozen block` → `frozen-block`；载体 `cdd-plan` · `cdd-dev`），并保持 `disciplineStage: "closed"` — checkable: `node -e 'const m = await import("./packages/cdd-engine/src/docs/identity/skill-anatomy.ts"); const a = m.SKILL_ANATOMY; console.log(a.disciplineStage, a.disciplineFamilies["Frozen block"], [...a.disciplineCarriers["frozen-block"]].sort().join(","))'` 打印 `closed frozen-block cdd-dev,cdd-plan`（今日同一程序体打印 `closed undefined` —— `:239` 已是 `closed`，C6 只要求不被顺手改掉）
- 把行名声明成一个值，并让收集面读到那份声明 — checkable: `rg -c '"plan-freeze"' packages/cdd-engine/src/run/gate/preflight.ts` 为 **3** —— 一处值声明 + 两处类型联合成员（`| "plan-freeze";` 与 `kind: "plan-freeze";`，今日 `:100` · `:306`），后者不构成声明（Constraints 第三条），合规保留；今日该读数 8 行（`:100` · `:112` · `:306` · `:532` · `:599` · `:770` · `:773` · `:777`），其余六处改读那个值；arm (d) 对 `words:plan-freeze:` 绿；收集面是 `printedWordLabels` 读 gate 已声明的行名（新增读面），不是读渲染面印出的字面量
- 两份载体各写一条 `### Frozen block`，`Applies to` 只点本技能的节点 — `Rule` 按 §D3 的四段写（a 闭包时刻 · 冻结单调 · 块是一整段连续字节；b 两条处置、没有第三条；c 派发声明的那份集合是一条裁定所能假定的全部；d 差异读者的两型路线，按 §D5.2：有 charter 的程序是相位 `Record` 格那条**受检的关系**（目标文件必须存在），没有 charter 的程序是 `docs/kairos/records/<slug>.md` 与规格、计划之间的双向指针，相位格不能替指针那一型背书），`Reason` 写 §D3 那一句（记录是唯一能举证「曾与交付分歧」的东西），`Authority: words:plan-freeze:`（带尾冒号，与 `words:status:` 同形）— checkable: `rg -c '^### Frozen block' packages/kairos/skills/cdd-plan/SKILL.md packages/kairos/skills/cdd-dev/SKILL.md` 各 1；`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 通过 —— 臂 (c) `familyEquality` 比较三字段逐字节、臂 (b) `appliesToProblem` 判 `Applies to`；`diff <(awk '/^### Frozen block/{f=1;next} /^#{2,3} /{f=0} f' packages/kairos/skills/cdd-plan/SKILL.md | rg '^- \*\*(Rule|Reason|Authority)\*\*') <(awk '/^### Frozen block/{f=1;next} /^#{2,3} /{f=0} f' packages/kairos/skills/cdd-dev/SKILL.md | rg '^- \*\*(Rule|Reason|Authority)\*\*')` 无输出
- 三处各收缩成指针，每处写清保留与移出 — `cdd-plan` 的 `author-plan` `Do`：保留三行形式（`delivered-as:` / `planned:` / `built:`，一字段一行）· 四种情形（空 · 不变 · 一对多 · 缺字段）· 记录目录在文档世界之外，移出不变量与两条处置；`cdd-plan` 的 `NEXT-LOOP` `Do`：保留本节点怎么读引擎的 `next:` 面与文档面修复的指针，移出两条处置的枚举与「never brought into line with what was built」；`cdd-dev` 的 `NEXT-LOOP` `Exit`：保留本节点怎么读出下一步，移出处置枚举与「never by reopening the wave」；三处指针同形（点名 `Frozen block`，不复述）— checkable: 段外零复述 —— `awk '/^### Frozen block/{f=1;next} /^#{2,3} /{f=0} !f && /two dispositions and no third|never brought into line with what was built/{n++} END{print n+0}' packages/kairos/skills/cdd-plan/SKILL.md` 为 **0**（今日 2：`:37` 的 `author-plan` 与 `:73` 的 `NEXT-LOOP`）、对 `cdd-dev` 跑同一命令也把 `never by reopening the wave` 计入，为 **0**（今日 1：`:49`）；保留半边在场 —— `rg -c 'delivered-as' packages/kairos/skills/cdd-plan/SKILL.md` 与 `rg -c 'empty \(no difference\)|one-to-many|missing field' packages/kairos/skills/cdd-plan/SKILL.md` 均 ≥ 1（今日 `:37` 一 行含全部四格）
- 补载体在场臂 — checkable: 删掉 `cdd-dev` 的那条纪律后 `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 红，原树绿
- 做一次拼写普查（§A2.4 的口径、§A2.5 的证据）并把读数写进 disposition — checkable: `rg -n 'plan-freeze' packages/cdd-engine/src --glob '!**/__tests__/**' | wc -l` = 29 · 去掉排除 = 48 · 其中 `__tests__` 内 = 19（今日同读数 —— 改的是每一处的读法，不是出现的行数）；48 处逐处归三类（值声明 · 读它的引用 · 与它共用拼写的另一套词表），前两类改读值、第三类不改；`packages/cdd-engine/src/surface/render/route.ts` 里把该标签拼成字节的位置为 0（今日 2 处读写，Task 3 落地）
- 消费面纯净（§A4） — checkable: `pnpm -C packages/kairos exec vitest run tests/grep-sweep-regression.test.ts` 绿；新增纪律正文零引擎源码路径、零类成员名

#### Acceptance
臂 (a)(b)(c)(d) 全绿；载体在场臂在「删一份载体的条目」时红、在原树上绿；`disciplineStage` 仍为 `closed`；`preflight.ts` 的 `"plan-freeze"` 字面量为 3 行（一处值声明 + 两处类型联合成员）；三处节点散文的段外复述为零、`author-plan` 的四种情形与三行形式仍在场；普查的 29 / 48 / 19 与逐处归类写进 disposition；纪律正文零命中引擎源码路径与类成员名。

#### DependsOn
none

### Task 3: 四个渲染面印那一格，行名与拼法各一处

#### Objective
让四个渲染面把它们已经收到的集合印成行末的括号句，行名读 Task 2 声明的那个值，` except blocks {…}` 整句与块列表的 `{…}` 都由词层的同一处产出成品字节（跨依赖方向取「成品字节」型，见下第二步）；并给两个包各一条 `minor` changeset。

#### Files
- Modify: packages/cdd-engine/src/surface/render/route.ts
- Modify: packages/cdd-engine/src/surface/words/words.ts
- Modify: packages/cdd-engine/src/run/dispatch/values.ts
- Modify: packages/cdd-engine/src/run/advance/reads.ts
- Modify: packages/cdd-engine/src/bin.ts
- Test: packages/cdd-engine/src/run/advance/__tests__/advance.test.ts
- Create: .changeset/frozen-block-discipline.md

倒数第二个 `Modify`（`run/advance/reads.ts`）是 Task 1 的文件；`bin.ts` 不在任何任务的既有写面里，本任务只在它的 `Boot.wordingOf` 返回对象上增一格。本任务只需在 `#sceneOf` 增的那一格与 `Boot.wordingOf` 的那一格上写入；`reads.ts` 与 Task 1 不同波（T3 依赖 T1），共写合法，不留给读者自己推（同 `advance.test.ts` 的处置）。

#### Consumes
- 规格锚：§D1 条件 1（四个渲染面只读已经收到的值，不读账本 · 时钟 · 文档 · 文件 —— `route.ts` 头注释已立此禁）· §D1 条件 3（行名只声明一次且必须是值；渲染面既不写 `"plan-freeze"` 字面量，也不自己拼括号与列表）· §D1 条件 4（不得倒转依赖方向；本任务取「整句在词层产出成品字节」那一型 —— 端口那一型不在本任务写面内）· §D1 一处合成点与不新增入参（值由 `nextValue` 产出，`next: ` 前缀由各面的成对行加冠）· §D1 四位读者都印 · §D1 空集不印 · §A1 主臂（整行 `toEqual`，`toContain` 不再接受；集合没串进指令值时必须红）与配对臂 · §A1.4 `render.test.ts` 至多留一条 `nextValue` 的合成单元臂、不判串联 · §A2.5 手写块集合那半（`route.ts` 拼字节 0、派发槽不再自己拼块集合）· Constraints 第二条（渲染面零派生）· 第四条（块列表一种拼法）
- 前序交付：Task 1 的指令值字段（`NextHop` 上的冻结集）· Task 2 的行名值声明（供渲染面 import）
- 树上的符号：`RouteRenderer#nextValue` / `#capsuleRows` / `#boardPair` / `boardRows` / `refusalDetails` / `lineRefusalText`（`packages/cdd-engine/src/surface/render/route.ts`，`surface/index.ts` 只转发）· `Words#checkedPlanFreeze`（`packages/cdd-engine/src/surface/words/words.ts:1061`，今日只产 `{3, 7}`）· `FROZEN_BLOCKS` 槽（`packages/cdd-engine/src/run/dispatch/values.ts:258-259`，今日自己拼块集合）· `DispatchSceneFacts`（`values.ts:53`）与它的装配处 `reads.ts#sceneOf`（`:1424` 的 `frozenBlocks: frozen`）· 已在场的 `StationWording`（`reads.ts:137`，由 `bin.ts:658` 的 `Boot.wordingOf` 用一个已构造的 `Words` 实例填充）

#### Produces
四个渲染面的同一个括号句（`(plan-freeze: {3, 7})`）· `FROZEN_BLOCKS` 槽与行名共用的那一处拼法（块集合与尾缀的产出点只剩词层一处）。

#### Steps
- 在值的合成处接入括号句，读值上携带的集合，不新增入参 — checkable: `rg -c '"plan-freeze"' packages/cdd-engine/src/surface/render/route.ts` 为 **0**（今日 2 处：`:231` 的 `reading.kind === "plan-freeze"` 与 `:300` 的 `case "plan-freeze":`，两处改读 Task 2 声明的值）；`nextValue` 的签名零增参（`git diff` 里该函数首行不出现新形参）
- ` except blocks {…}` 整句由词层的同一处产出成品字节：词层那处今日只产 `{3, 7}`，此后连 ` except blocks` 那半一起产；`values.ts` 不再拼块集合，改为接收该字节；承载是 `DispatchSceneFacts` 增一格，由 `reads.ts#sceneOf` 填入，字节经已在场的 `StationWording` 接口传过去（`bin.ts#Boot.wordingOf` 里已有一个 `Words` 实例，只在该返回对象增一格 —— 不新增构造参数、不新开端口）。理由：这句是消费者可见的字节（子轮 prompt 里的能力句），而词层就是发运字节的家；端口那一型只把一个 `{…}` 搬过界、把那半句话留在 `run` 侧，反而让「一种拼法」分成两处 — checkable: `rg -n 'except blocks \{\$\{' packages/cdd-engine/src --glob '!**/__tests__/**'` 命中 1 行且落在 `packages/cdd-engine/src/surface/words/words.ts`（今日 1 行落在 `run/dispatch/values.ts:259`），`rg -c 'except blocks \{\$\{' packages/cdd-engine/src/run/dispatch/values.ts` 为 **0**；字节不变：`git show HEAD:packages/cdd-engine/src/run/dispatch/values.ts | rg -n 'except blocks \{\$\{'` 读到的拼法与词层那一行逐字相同（` except blocks {` + 列表 + `}`），且既有臂仍绿 —— `pnpm -C packages/cdd-engine exec vitest run src/run/dispatch/__tests__/dispatch.test.ts`（`:1325` 的 `frozenBlocks: [3, 7]` 臂逐字节断言那句能力句）
- 四个面同印，主臂只一条（§A1）：board 行 · capsule 行 · 两条 refusal 行都从同一个合成点拿值，集合不进指令值就四位全缺 —— 因此不单独构造 hop 去判，只写生产路径臂 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/advance/__tests__/advance.test.ts`；该臂从板命令自己的 `next:` 行出发，`toEqual` 一整行（既有文本 + 一个空格 + `(plan-freeze: {3, 7})`），`toContain` 不再接受；集合没被串进那条指令值、或板面没拿到它时必须红；配对臂去掉已闭合波次 ⇒ 整行与今日逐字节相同
- `render.test.ts` 至多补一条 `nextValue` 的合成单元臂，不判串联（§A1.4） — checkable: `rg -c 'nextValue\(' packages/cdd-engine/src/surface/render/__tests__/render.test.ts` 的增量 ≤ 1，且新增行里不出现 `{ kind: "next", hop: ` 这类自造板值（今日该文件 4 处板值字面量与 23 处把自造 `NextHop` 直接喂渲染面的调用 —— 主臂禁止的形态）
- 写 changeset — checkable: `git ls-files .changeset/frozen-block-discipline.md` 今日为空（`Create:` 的失败形是一个命中），落地后 `rg -c '"@oscaner-skills/(cdd-engine|kairos)": minor' .changeset/frozen-block-discipline.md` 命中 2 行

#### Acceptance
`pnpm run validate` 退出 0；`emit:check` fresh；board 命令在夹具计划上印出 `(plan-freeze: {…})`，在没有已闭合波次的计划上那一行与今日逐字节相同；`route.ts` 里 `"plan-freeze"` 字面量 0 处、` except blocks {` 的产出点 1 处且在词层、派发槽里 0 处；两位前序写面各被本任务写入一次（`reads.ts#sceneOf` 的单元格与 `bin.ts#Boot.wordingOf` 的一格），均在 Task 1 之后。

#### DependsOn
Task 1, Task 2

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-15 | 初稿：三任务两波 —— 派生与传递 · family 与收缩 · 印点与拼法；依赖 edges 让 T3 落在 T1 · T2 之后 | kang |
| v0.2 | 2026-12-15 | 第 1 轮计划评审七条全数落地（F1–F7）。F1 四条 checkable 的期望值重算：`preflight.ts` 的判据改为「值只声明一次」（字面量 8 → 3，两处类型联合成员合规保留）· `cdd-dev` 的 `never by reopening the wave` 收缩后为 0 · `route.ts` 的 `"plan-freeze"` 为 0 · 删掉「`surface/__tests__` 覆盖四个面」那条（归 §A1 主臂）。F2 `Task 1 · Consumes` 按树改写：`#frozenOf` 的调用点是 `preflight()` 与 `dispatchFrame()`，`hopOf` 只是转发、不携带集合，指令值一侧因 `PipelineInput` 无文档字节而无生产者；Objective 改为「从第三处（board 路径）调用」。F3 按裁定取「成品字节」型：` except blocks {…}` 由词层一处产出，经 `DispatchSceneFacts` 传给 `values.ts`，写进第二步并补 `Files` 与 `Consumes` 的落点。F4 三处收缩改为逐处并列保留与移出。F5 三处 `Consumes` 恢复「规格锚 / 前序交付 / 树上的符号」三段，13 条无落点成员各归一个任务。F6 五条不可执行的 checkable 给出命令与期望值（`node -e` 程序体 · `diff` 的两个文件名与段抽取 · `git show HEAD:` 取改动前 · `waveLines()` 的单处读数 · `#rowsOf` 的 `kind: "next"` 行）。F7 两处目录展开到模块级，`advance.test.ts` 在 Task 3 显式声明并写出波的后果。 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
