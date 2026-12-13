---
title: '审批门只授权引擎指名的那一轮 —— 三条 orchestrator gate 的归属改写，与 `route` 拒绝行携带那个 `next:` 值'
doc-type: single-spec
date: 2026-12-12
slug: '2026-12-12-approval-gate-contract-design'
author: '[human] · pi · group/perch-orchestrator（cdd-design 设计会话 → cdd-spec-writer）'
issues: '#660'
---

## Background & root cause

**条件：** 一个 orchestrator 停下来向作者要批准时，那句话读起来只能有一种执行结果 —— dispatch **引擎 `next:` 指名的那一轮**；并且被拒绝的 dispatch 不需要再敲第二条命令才知道自己该dispatch 什么。今天两条都不成立。

**① 审批归属被写反了。** `packages/kairos/skills/cdd-dev/SKILL.md` 的 `Approval gate` 要求提交计划「together with the self-check conclusion that approved it」—— 把 author-side 自查段落说成一个**批准结论**。而同一批发行的另外两份文档说的是反面：`packages/kairos/skills/cdd-docs-review/SKILL.md` 写自查「grants no approval — the downstream review still has to happen」，`packages/kairos/skills/cdd-plan/SKILL.md` 的 author 节点写「this is a pre-commit self-check inside this flow, not a review round」。三段合起来教出的三段论是「自查通过 ⇒ 计划已批准 ⇒ 作者说了 ok ⇒ dispatch implement」—— 每一句都在技能文本里，不需要误读。

**② 停下的句子不给 resume。** `packages/kairos/skills/cdd-plan/SKILL.md` 与 `packages/kairos/skills/cdd-spec-writer/SKILL.md` 的 `Approval gate` 是同一句形（只差被写文档的名词：`plan` 对 `spec`）：停在「before the first NEXT-LOOP dispatch … dispatch only after an explicit approval」。那个循环只有名字，没有入口 —— resume 命令只出现在它停住去不到的 `NEXT-LOOP` 节点里。读者带着 ① 的「已批准」回到这里，就把那个空填成 `implement`。

**③ 拒绝行不印它要求的那一轮。** `packages/cdd-engine/src/surface/words/words.ts#WORDS.refusal.reasons` 的 `not-your-turn` 正文写「the request is not the step the route head names — the head is the only instruction, so dispatch exactly that round」，却不说是哪一轮。恢复要另跑一次 `cdd board` —— 一个说「dispatch exactly that round」的拒绝，要求一次额外查询才可执行。

**为什么这是根本原因而不是措辞卫生：** 引擎的 route 机器严格于描述它的散文，而 agent 读的是散文。一次误 dispatch 只是**症状**；病是「技能句子点名了一个引擎并不授予的状态」。这一族有记录可指：`docs/kairos/records/2026-12-11-cli-version-check-design.md` 的「Task 2 · 反读句的覆盖范围」—— 一条反读句声称能区分两格，而 tree 上那两格在可观察结果上不可区分；同文件的「Task 1 · 声明的写面与实际写面」是同一形的另一条（声明的写面比实际写面窄一条）。本规格收的是下一例，不是新造一族。

**带日期的读数（不作判据）：** 2026-12-12 · kairos 1.27.0 / cdd-engine 4.37.0 · `develop` 树上 ①②③ 与 front-matter 那一条（D5）全部仍在，`packages/kairos/skills/` 零 `user-invocable`。同一棵树上 `cdd board --spec <path>` 已经印出 `next: review --type single-spec --spec <path>` —— 即 D2 要指向的那个 `next:` 值今天已经存在，本规格不是新造一条读取面。

**上一期的账不牵动：** `docs/kairos/specs/2026-12-11-cli-version-check-design.md` 从 D1 起的全部裁定管的是 `--version` 的字节与外连面，与本规格零交集。

## Design decisions

**D1 · 审批权属于作者，授权的对象是 head 指名的那一轮。** 一次批准买的是**一次 dispatch**，不是「这份文档已终态」。文档在它的评审线闭合之前不是终态，所以把批准说成「计划已通过」就是把评审门当成可省的。author-side 自查在任何解释下都不授权 dispatch：它改文档、不留 carrier、不报状态（该段落的既有定义），它**不是** dispatch 的许可来源；路由由引擎判。这一条同时是 ① 的判决：`cdd-dev` 的 gate 删掉「that approved it」，改说这套东西是谁的批准、批准的对象是什么。**那句话还有第二个家：** `packages/kairos/README.md` 与 `README.zh-CN.md` 的同一句（「呈上产物连同批准它的自检结论」）也把它写成已批准的结论 —— 已发行、面向消费者，本期的散文面收它（Constraints 的 D6 条）。

**D2 · 一句 gate 契约，三段缺一不可。** 每条 `Approval gate` 段落必须读得出三件事：(a) **归属** —— 批准是作者的（它是这个流程里唯一能批准的人）；(b) **对象** —— 批准授权的是引擎 `next:` 印出的**那一轮**，不是文档的终态，也不是「继续」（续跑不是对象）；(c) **提名方式** —— 那一步由引擎的 `next:` 行给出（`cdd board --plan <path>` / `cdd board --spec <path>` 的 `next:` 值），散文**不键入被派发那一轮的命令字面量**——只读的 `cdd board` 可以点，它不是那个事实的家。

(c) 是这条契约的骨架：把命令敲进散文，就把「下一轮是哪一轮」这个事实放进第二个家，而它的家是引擎的 `next:` face —— 类型词或旗标一改，散文不会被任何东西拖着走。**空值不是许可：** `next:` 行不指名一个可派发的轮次时（`PreFlightContext` 的 `route` 格为 `null` 的那几格，枚举的唯一声明处是 A3）没有要授权的轮次，那句话不得把批准说成授权一次 dispatch。三份 orchestrator gate（`cdd-dev` · `cdd-plan` · `cdd-spec-writer`）同批按此改写：`cdd-plan` 与 `cdd-spec-writer` 是同一句形、只差名词的两份同一缺陷，留一份等于留下一次误 dispatch。

**D3 · `route` 拒绝行印出那个 hop 的 `next:` 值，且字节只由 `nextValue` 产出。** 那一条拒绝在正文之后增加一行 detail row，内容是那个 hop 的 `next:` 值：`packages/cdd-engine/src/surface/render/route.ts#RouteRenderer#nextValue` 是这条路**唯一**的产出点 —— board 的 `next:`、capsule 的 `next:`、任务腿拒绝行的内联 `next:`，与本条新增的行，都是同一个 `NextHop` 的同一份字节。装配分层是硬的：`run/` 侧只**携带**那个 hop（它与 `route` 格在 `packages/cdd-engine/src/run/advance/reads.ts#AdvanceReads#preflight` 的同一次装配里），**组装字节归 surface** —— 词表在 surface，run 层自己拼一行就等于造了第二个词表。 **承载格的类型是分层的：** gate 段的两个承载格（`PreFlightContext#nextHop` · `PreFlightVerdict#next`）按**不透明值**声明 —— 那个切片的 twin pin（`packages/cdd-engine/src/run/gate/__tests__/gate.test.ts#foreignEdges`）禁止 `run/gate` 命名 `run/advance` 的类型，收窄因此只发生在 surface 的唯一读取点；精确的类型让位于可判的分层，这是 deliberate 的取舍。 **范围只到 `route`，且范围按行枚举、不按原因词枚举：** 声明的七个结构行里 `route` 是唯一加这一行的，`plan-freeze` 只声明（它不判、不拒），其余五格 `tree-clean` · `in-flight` · `graph` · `plan-ledger` · `doc-contract` 与五个 station `no-host` · `carrier` · `dispatch-input` · `artifact` · `skill-ref` 都不加 —— 其中 `in-flight` 那一格产出两个原因词，`held` 与 `corrupt-record`，两个同归「不加」。判据不是原因词表，而是每一行正文自己写明的恢复语：说的是「去 dispatch 哪一轮」才加，说的是别的（脏树要清、持有者要接管、图要修、ledger 要记、文档要过、输入要补齐）就不加。

**D4 · 一条行形，两条面各自声明。** `route` 拒绝的那个 `next:` 值走 detail row（`  next: <值>`，与既有 detail rows 同缩进），因为它已经有一行 detail 通道；任务腿（`lineRefusalText`）的既有内联形 ` — <cause> · next: <值>` **不动** —— 两侧的**值**同源（D3），**形**各归各面。统一行形会跨通道搬字节，而任务腿那一行是消费面已发字节。**「detail row」在这里只有一种读法：** 那一行由 `packages/cdd-engine/src/surface/render/route.ts#RouteRenderer#refusalDetails` 从 verdict 携带的 hop 经 `nextValue` **追加**，不经 `PreFlightVerdict#details`。`details` 的成员同时是拒绝记录 `detail` 格的来源（`packages/cdd-engine/src/run/gate/preflight.ts#PreFlight#detailOf` 取首条），而 board 的 `refused:` 行逐字打印那一格 —— 塞进 `details` 会把一条 standing 拒绝的记录格从原因词换成那个 hop 的 `next:` 值，board 的字面量随之改；所以 `#detailOf` 的输入一格不动。

**D5 · `user-invocable: false` 落在两个被引擎 dispatch 的 skill 上。** `packages/kairos/skills/cdd-docs-review/SKILL.md` 与 `packages/kairos/skills/cdd-docs-fix/SKILL.md` 的 front-matter 加该字段：它们是 round，round 由引擎派发，不在用户的 `/` 菜单里。字段是 harness 提示而非引擎契约（Claude Code 读、pi 不读；引擎的声明面与 schema 都不读它，它不参与任何判定），因此**不立结构臂**：为一条显示事实造一个机制，代价大于它挡住的那一行菜单。残余风险显式接受 —— 将来新增一个 dispatch-round skill 可能漏掉该字段，构建不会红；后果只是菜单可见性，不是路由错判。

**D6 · 类的关闭方式是阅读，不是机制。** D2 的三段是本规格的声明处；三份 `SKILL.md` 各自**自包含**地实现它 —— 每个技能单独发行，跨 skill 的散文没有共享文件可放，所以复制是发行的形状而不是纪律的失败。**同族的一句也在本期散文面里（D3 的后果）：** `packages/kairos/skills/cdd-dev/SKILL.md` 的 Output contract 有一句把两个面分开 —— 拒绝面的 `next:` 是**单行 stderr 里的后缀**。D3 让 `route` 拒绝多出独立的一行 detail，这句的前提当场为假，而它是一句已发行、读者据此判断「去哪里找 next」的句子；留着它，本期就自己造出一个新实例（与 Background ③ 同形：一句点名了引擎不再授予的状态）。所以本期散文面收它，改写成两个面各自的行形 —— 任务腿的 `next:` 是单行里的内联后缀（` — <cause> · next: <值>`），`route` 拒绝的 `next:` 是缩进两空格的 detail 行；紧随其后的结论句（扫行首 `next:` 问的是 capsule 的问题）原样可留。任何改动 `Approval gate` 段落的会话按 D2 三问逐句读，判据留在阅读面，不写脚本：一句 gate 是否授权了引擎授予的那一轮，是句子语义，只有阅读能判。`AGENTS.md` 不加第二份副本 —— 一个规则两个家，漂移是两者之一。

**D7 · 判据不动。** `route` 行仍只比一对词：动词经 `packages/cdd-engine/src/run/advance/lifecycle.ts#Lifecycle.opOf` 折到 ledger 的 op 词表，目标只比 `type`。携带 hop 是为了**印**，不是为了放宽判；board 的 `next:` 与 `reason:` 字节不变，`RouteHead`（`packages/cdd-engine/src/run/gate/preflight.ts#RouteHead`）仍是「一对词」，不是渲染值 —— 它一旦变成渲染值，run 层就持有了词表。

**D8 · 消费者可见的触发面不变。** `cdd-dev` 仍在「a slug 的第一次 implement / review / fix dispatch 之前」停下，`cdd-plan` 与 `cdd-spec-writer` 仍在「第一次 NEXT-LOOP dispatch 之前」停下 —— 变的是**授权的对象**与**提名方式**（D1 · D2），不是什么时候停、停几次。

**D9 · 版本级是 minor。** 这是消费面散文与一条拒绝行 detail 的字节变化 —— 阶段与触发面不变（D8），变的是审批的对象与提名方式 —— 按 D74 的分级判据（版本跟方法论契约走）判 **minor**，`major` 不适用。

## Acceptance

**测试 seam 先定名。** 两个 seam 与一处不是 seam：

- **渲染 seam** —— `packages/cdd-engine/src/surface/render/` 下直接对一个携带 hop 的 `PreFlightVerdict` 调 `RouteRenderer#refusalBody` / `#refusalDetails`，断言 stderr 面的字节；不经真 dispatch、不占 in-flight 记录。A2 · A3 · A4 走这条 —— A4 只走它的一半：判据那一半由既有臂承担（见 A4 的 seam 格）。
- **装配 seam** —— 经 `packages/cdd-engine/src/run/advance/reads.ts#AdvanceReads#preflight(frame, holding)` 交出携带 hop 的 `PreFlightContext`，再由 surface 渲染（`refusalBody` / `refusalDetails`）：它钉的是**装配漏没漏**（真路径把那个 hop 交出去了），不是渲染器会不会拼。A1 走这条。
- **散文面不是 seam** —— 三份 gate 段落、`cdd-dev` 的 Output contract 那一句，以及 README 双语那一句都没有可判的机制面，B1 是**读回**，不是臂（D6；成员表见 Constraints 的 D6 条）。

| # | 验收 | seam |
|---|---|---|
| A1 | **违规臂 · 拒绝行印那个 `next:` 值**：要求的轮次是 `review`（`--type plan`），请求是 `implement --tasks 1` —— 正文照旧（`not-your-turn` 那一句原样保留），随后恰一行 `  next: <那个 hop 的 nextValue>`，且该行与**同一个 hop** 经 `nextValue` 的取值逐字节相等；断言的是「拒绝与它要求的指令在同一行输出里出现」，不是「有一个字符串在 stderr 里」 | 装配 seam：经 `AdvanceReads#preflight(frame, holding)` 的真实装配 → `refusalBody` + `refusalDetails` |
| A2 | **邻居臂 · 同轮放行**：head 与请求是同一对词（按 `Lifecycle.opOf` 折叠后的 `branch-review` ↔ `review` 也属同轮）→ 零拒绝、stderr 上零新字节；既有臂全绿即它成立 | 渲染 seam + 既有渲染臂 |
| A3 | **无 head 的邻居臂**：`PreFlightContext` 的 `route` 格为 `null`（`done` · `handoff` · `soft-cap` · 失败面）时 `route` 行不拒绝，故**不印** `next:` 行 —— 拒绝行不许多出一条空行或一个 `(none)` 退化值 | 渲染 seam：`PreFlightVerdict` 携带一个 hop 轴为 `null` 的 `NextHop`（四格各一格） |
| A4 | **携带 hop 不得放宽判据**：要求的轮次是 wave 的一次 review、请求是 branch 的一次 review → 仍然拒绝，且印出的 `next:` 值是 wave 的那一条 —— D7 由两处各钉一半，**两半各归一处**：「`type` 的比较照旧」由既有臂真判（同一对 mirror 上 `ok === false`、邻居 `ok === true`），因为渲染 seam 的 verdict 是手工构造的，拒绝是它的**输入**而非断言；「hop 只用来印」由渲染格承担（印出的值取自 hop 而非请求） | 渲染 seam：两个 mirror 各一格（印出的值取自 hop 而非请求）＋既有臂 `packages/cdd-engine/src/run/gate/__tests__/gate.test.ts`「compares the target's TYPE too — an op-only compare would admit the mirrors」（同一对 mirror，`ok === false`，邻居 `ok === true`） |
| A5 | **board 字节不变**：board 的 `next:` / `reason:` 行与本期之前逐字节相同（新增只在 `route` 拒绝面）—— 既有 board 渲染臂全绿即它成立 | 既有 board 臂 |
| A9 | **范围邻居臂 · 非 `route` 的结构腿拒绝零新字节**：dirty tree 的拒绝（`tree-clean` 行的 `dirty-tree`）正文与 detail 行逐字节同本期之前 —— 把这一行挂到整个结构腿上，会在这一格变红 | 渲染 seam：`gate: "tree-clean"` 的 verdict + 一个非 `null` 的 hop |
| A6 | **引擎套件**：`pnpm -C packages/cdd-engine exec vitest run` 退 0 | 既有门禁 |
| A7 | **kairos 套件**：两处 front-matter 加了 `user-invocable` 之后，`packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY.frontmatter` 那条规则仍判两个块可解析，标题注册表与节点语法不受影响（判它的守卫是 `packages/kairos/tests/skill-anatomy.test.ts#SkillAnatomyCheck.frontmatterProblem`）—— `pnpm -C packages/kairos exec vitest run` 退 0 | 既有门禁 |
| A8 | `pnpm run validate` 退 0（含 `emit:check` · `check:no-bare-functions` · `check:dist-smoke` · `version-sync`） | 既有门禁 |
| B1 | **读回（非臂）**：三份 `Approval gate` 段落按 D2 的 (a)(b)(c) 与那条空值句逐句读 —— 零句把授权给自查；每份都从引擎的 `next:` 行取那一步；零被派发那一轮的命令字面量（`cdd board` 这类只读调用可以点）；触发面与 D8 一致。另读 `cdd-dev` 的 Output contract 那一句：两个面各自的行形都在（任务腿内联后缀 · `route` 拒绝缩进 detail 行），且它不再把拒绝面的 `next:` 说成一概是单行内的后缀。另读 `packages/kairos/README.md` 与 `packages/kairos/README.zh-CN.md` 那一句：呈上的是产物，批准是作者的、授权的是 `cdd board` 印出的 `next:` 那一轮，自查不在批准链上，且两份镜像说的是同一件事。结果逐条留在本轮的读回名单里 | 阅读（D6），无 seam |

## Rejected approaches

| # | 做法 | 为什么死 |
|---|---|---|
| R1 | 逐句补丁：gate 散文里直接写 `review --type plan --plan <path>` | 把「下一轮是哪一轮」放进第二个家；类型词或旗标一改，散文不会被拖走（D2c），而契约面仍然没有任何东西要求下一位 gate 作者点命令 |
| R2 | 立 probe：断言每个 `Approval gate` 句子含一个命令 token | 可**不判而满足** —— 塞个 token 就过，是 channel 不是 rule；且训练作者为探针写作，而非为读者写作（D6） |
| R3 | 把批准记成引擎状态：未记录批准就拒绝 dispatch | 引擎派发的 child 没有人可问，闸门要么死锁要么被静默跳过；而且那处状态的唯一读者是闸门自己 —— 一台 bypass 机器（D1） |
| R4 | 把 gate 搬进 `cdd-docs-review` | 它是被 dispatch 的 round，没有人类可批准；这会把一个不存在的能力写进它的契约面（D1 · D5） |
| R5 | 为 `user-invocable` 立一条从派发表派生的结构臂 | 为一条**显示事实**造机制，还把 kairos 测试牵进引擎内部的派发表（D5） |
| R6 | 把两条拒绝面的行形统一成一种 | 会搬任务腿那行已发字节，跨通道夹带；值同源就够了，形各归各面（D4） |
| R7 | gate 改读 `--dry-run` 取那一轮，而不是 `cdd board` | dry-run 判的是「这一次 dispatch 会不会过」，需要在请求旁附参数，比一次只读 board 重；gate 要的是「下一轮是什么」，不是「这次能不能过」 |

## Constraints

- **散文语义不机制化（D6）。** 本期散文面是**三处**：三份 `Approval gate` 段落；`packages/kairos/skills/cdd-dev/SKILL.md` 的 Output contract 里那一句把两个 `next:` 面分开的话（D3 证伪了它的前提）；以及 `packages/kairos/README.md` 与它的 `README.zh-CN.md` 里那一句「呈上产物连同批准它的自检结论」（D1 证伪了它 —— 自查不授权 dispatch，批准是作者的、授权的是引擎印出的那一轮）。三处都没有臂，只有 B1 的读回。
- **字节面（D4）。** 四处本期零字节变化：board 的 `next:` / `reason:` 两行、`route` 拒绝的正文句（`not-your-turn` 的句子）、任务腿 `lineRefusalText` 的内联形，以及**拒绝记录的 `detail` 格与 board 的 `refused:` 行**（新行不经 `details`，故 `#detailOf` 的输入不动）；新增只有 `route` 拒绝面的那一行 detail。
- **值同源与分层（D3）。** 见 D3 —— 单产出点与 `run/` 只携带 hop 两条都在那里。
- **零模块级裸函数**（`pnpm run check:no-bare-functions`）：新增行为落在既有的 `RouteRenderer` 或既有类的成员上。
- **消费面纯度。** 本期散文面的句子（三份 `SKILL.md` 的 gate 段落、`cdd-dev` 的 Output contract 那一句、README 双语那一句）只点读者能敲的命令（`cdd board` 与它印出的 `next:` 值），零引擎内部名（`RouteHead` · `preflight` · `refusalDetails` 一类不得出现）。
- **自包含（D2）。** 每份 gate 段落、`cdd-dev` 的 Output contract 那一句与 README 双语那一句各自单独读得通 —— 它不引本规格、不引另外两份技能。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-12 | 设计会话收敛（grilling 八条裁定 · 目标 single-spec）：审批权归作者、授权对象是 head 指名的那一轮（D1）；一句 gate 契约三段 —— 归属 · 对象 · 由引擎 `next:` 提名且散文不键入命令（D2），三份 orchestrator gate 同批改写；`route` 拒绝行携带 head，值只由 `nextValue` 产出、run 只携带 hop（D3）；结构腿走 detail row、任务腿内联形不动（D4）；`user-invocable: false` 落两份 dispatch-round skill 且不立臂（D5）；类的关闭是阅读而非机制（D6）；`route` 判据与 board 字节不动（D7）；触发面不变（D8）；版本级 minor（D9）。普查广度取三条 gate 同批（`cdd-spec-writer` 与 `cdd-plan` 是同一句形、只差名词的第三份） | [human] · pi · group/perch-orchestrator |
| v0.2 | 2026-12-12 | 第 1 轮评审修复：D2(c) 与 B1 的禁令限定到**被派发那一轮**的命令字面量，与 Constraints 的「`cdd board` 可以点」不再互斥（D2(c) 是声明处，B1 指回它）；D2 的空值句改为「`next:` 行不指名一个可派发的轮次」，`route` 为 `null` 的枚举只留 A3 一处（补 `soft-cap` 与失败面两格）；根因段的「两次/第三份」换成 record 里可指的两条差异登记；上一期裁定范围不再写终止号（「从 D1 起的全部裁定」）；`head` 一词只留给 `RouteHead` 那一对词，渲染值一律写成「那个 hop 的 `next:` 值」（D3 · D4 · A1 · A4 · R7 与标题同步） | [human] · pi · group/perch-orchestrator |
| v0.3 | 2026-12-12 | 第 2 轮评审修复：seam 段从「三条」改为两个 seam 与一处不是 seam —— 删掉派发面黑盒 seam，新增装配 seam（经 `AdvanceReads#preflight` 交出携带 hop 的 `PreFlightContext`），A1 的 seam 列改用真实装配；A3 的 seam 列不再让 verdict 携带 `RouteHead`，改为携带 hop 轴为 `null` 的 `NextHop`，A 列的 `route` 写成 `PreFlightContext` 的 `route` 格、与 gate row 的 `route` 分开（D2 的空值句与 A3 同步改法）；D9 的「CDD 流程语义不变」换成「阶段与触发面不变（D8），变的是审批的对象与提名方式」 | [human] · pi · group/perch-orchestrator |
| v0.4 | 2026-12-12 | **backfill（plan 轮的设计回填）**：D3 的第二句「结构腿的拒绝」宽于它所要管的东西 —— 那一行只属于 `route` 那一条拒绝（恢复是「去 dispatch 哪一轮」），同属结构腿的其余行与五个 station 的恢复是各自正文已经写明的那句话；D3 补范围句，D4 · A5 · Constraints 的范围词同批收窄到 `route`，新增 A9（非 `route` 的结构腿拒绝零新字节）作邻居臂 | [human] · pi · group/perch-orchestrator |
| v0.5 | 2026-12-12 | 第 3 轮评审修复：D3 的范围句改按**行**枚举（`route` 是加这一行的唯一结构行，`plan-freeze` 只声明不拒，其余五个结构行与五个 station 不加），并点名 `in-flight` 行的两个原因词 `held` 与 `corrupt-record` 同归「不加」，判据是各自正文的恢复语而不是原因词表；D4 把「detail row」定死为 `refusalDetails` 从 hop 经 `nextValue` 追加、不经 `details`，故 `#detailOf` 的输入不动；Constraints 的字节面补第四处冻结（拒绝记录的 `detail` 格与 board 的 `refusal:` 行）；散文面扩到 `cdd-dev` 的 Output contract 那一句（本期 D3 证伪其「单行内后缀」前提），改写成两个面各自的行形，D6 · Constraints 的散文面清单 · 「散文面不是 seam」那条 · B1 的读回 · 消费面纯度同批覆盖 | [human] · pi · group/perch-orchestrator |
| v0.6 | 2026-12-12 | **backfill（plan 轮第二处设计回填）**：本期要收的那句「自查批准了产物」在消费者 README 里有第二个家（`packages/kairos/README.md` 与 `README.zh-CN.md` 各一句），而散文面只声明了技能文件 —— D1 点名这处归属，Constraints 的 D6 / 消费面纯度 / 自包含三条同批把散文面从两处扩到三处，B1 的读回随之覆盖双语那一句 | [human] · pi · group/perch-orchestrator |
| v0.7 | 2026-12-12 | 第 4 轮评审修复：board 的 standing 拒绝行名在两处（D4 · Constraints 的字节面）改回树上的 `refused:` —— `WORDS.refusal.token` 的值就是它，树上一行以旧名开头的 board 行都不存在，计划侧早已是这个名字（v0.5 的历史行按历史保留旧名，不判不改）；「散文面不是 seam」那一格的成员补成三族（补 README 双语那一句），与 Constraints 的 D6 条、消费面纯度、自包含三条同口径 —— 修复前 Acceptance 段只列两族，实现轮按它排 B1 的读回会漏掉 README | [human] · pi · group/perch-orchestrator |
| v0.8 | 2026-12-12 | **波 1 评审的文档回填**：D3 补「承载格的类型是分层的」一句 —— gate 段按不透明值声明（twin pin 禁止它命名 advance 段的类型），收窄只在 surface 的唯一读取点；这是 deliberate 的类型让位 | [human] · pi · group/perch-orchestrator |
| v0.9 | 2026-12-12 | 第 5 轮评审修复：A4 的 D7 归属改成「两处各钉一半」—— 渲染格是手工构造的 verdict，拒绝是它的输入，故「`type` 的比较照旧」由既有臂 `gate.test.ts`「compares the target's TYPE too — an op-only compare would admit the mirrors」真判，「hop 只用来印」归渲染格，seam 格同批点两个家（渲染 seam 前言随之写明 A4 只走一半）；D4 里指渲染值的「那句 head」改回本版本定死的拼写「那个 hop 的 `next:` 值」（v0.2 行按历史保留，不动） | [human] · pi · group/perch-orchestrator |
| v1.0 | 2026-12-12 | **交付**：分支 `feat/approval-gate-contract` 上三波全数落地 —— `route` 拒绝行印出它要求的那一轮（装配面一处 `PreFlightContext#nextHop` · 范围一处 `#refuse` 的 `gate === "route"` · 字节一处 `RouteRenderer#nextValue`）；三份 orchestrator gate 按 D2 三段改写、`cdd-dev` 的 Output contract 与 README 双语那一句同步、`cdd-docs-review` / `cdd-docs-fix` 声明 `user-invocable: false`；`minor` changeset 两包各一条。评审共十七轮（规格 5 · 计划 7 · 波 5 · 分支终审 1），分支终审 APPROVED 零发现；收口 `pnpm run validate` 退出 0（engine 1250 tests · typecheck ×3 · dist-smoke · version-sync · 零裸函数），读数、两处冻结差异与 B1 读回名单登记在 `docs/kairos/records/2026-12-12-approval-gate-contract.md` | [human] · pi · group/perch-orchestrator |
