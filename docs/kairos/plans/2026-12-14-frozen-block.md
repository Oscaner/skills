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

### Task 1: 派生从两处可达，集合随指令值传递（不印、不命名）

#### Objective
把冻结集的派生从「只吃 `FrameFacts` 的私有方法」变成两处都能调用的一次派生，并把集合挂到「下一条指令」自己的值上 —— board 路径必须同时是生产者。本任务不印任何字节、不引入行名。

#### Files
- Modify: packages/cdd-engine/src/run/advance/
- Modify: packages/cdd-engine/src/run/index.ts
- Modify: packages/cdd-engine/src/bin.ts
- Test: packages/cdd-engine/src/run/advance/__tests__/

#### Consumes
`AdvanceReads` 的冻结块派生（今日只经 `AdvanceReads#hopOf` 可达，入参是 `FrameFacts`）· `PipelineInput` 今日携带的四格（spec 类型 · spec 路径 · plan 路径 · graph）· `Pipeline` 的构造点在 `packages/cdd-engine/src/bin.ts`。

#### Produces
一次 frame-free 的派生读（入参 = 文档文本 + 已闭合波次行），以及指令值上的一个冻结集字段；两者都是本切片对外的门，实现模块不出门。

#### Steps
- 把派生抬成 frame-free 的读，并让派发面与 board 路径都调它 — checkable: `rg -n "closedWave|waveLines" packages/cdd-engine/src/run/advance/` 命中的派生只有一处，且两个调用点都在其中
- 在指令值上增冻结集字段，由该值的组装处填入 — checkable: `git grep -n "frozen" packages/cdd-engine/src/run/advance/next.ts` 只命中该字段与它的注释
- 给 board 路径补生产者，接线在 `AdvanceReads` 已存在之后 — checkable: `git grep -n "frozen" packages/cdd-engine/src/run/index.ts` 命中 board 行的装配处，`git grep -n "AdvanceReads" packages/cdd-engine/src/bin.ts` 的接线位置在它构造之后
- 补夹具臂：已闭合波次 × 任务块 ⇒ 集合非空；没有已闭合波次 ⇒ 空集 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/advance/__tests__/` 两条臂一绿一红（删掉生产者即红）

#### Acceptance
夹具计划（含任务块，账本里一条已闭合波次）走 board 的装配路径产出的指令值，其冻结集等于「已闭合波次的任务 id ∩ 计划的块 id」；账本没有已闭合波次时该集合为空。判据在值上，不在印出的行上。

#### DependsOn
none

### Task 2: `frozen-block` family 与它的载体、行名的值、三处收缩

#### Objective
在声明面登记 `frozen-block` family 及其载体集，把行名声明成一个值，给两份载体各写一条 `### Frozen block`，并把三处复述同一不变量的节点散文收缩成指针。本任务不印任何字节。

#### Files
- Modify: packages/cdd-engine/src/docs/identity/skill-anatomy.ts
- Modify: packages/cdd-engine/src/run/gate/preflight.ts
- Modify: packages/kairos/skills/cdd-plan/SKILL.md
- Modify: packages/kairos/skills/cdd-dev/SKILL.md
- Test: packages/kairos/tests/skill-anatomy.test.ts

#### Consumes
`disciplineFamilies` 的行集（标题 → family）· `authorityMembers.words` 的派生规则（引擎开始印出的标签以未经编辑的方式入册）· gate 的行名表。

#### Produces
family 行 + 载体集字段（family → 必须携带它的技能列表）· gate 行名的**值声明**（供渲染面与收集面读）· 两份技能的 `### Frozen block` 纪律 · 一条载体在场臂。

#### Steps
- 登记 family 行与载体集 — checkable: `node -e` 读 `disciplineFamilies` 与载体集，两处都含 `frozen-block` / 两份技能的 slug
- 把行名声明成一个值，并让收集面读到那份声明 — checkable: arm (d) 对 `words:plan-freeze:` 绿；`rg -c '"plan-freeze"' packages/cdd-engine/src/run/gate/preflight.ts` 为 1；收集面是 `packages/kairos/tests/skill-anatomy.test.ts#printedWordLabels` 读 gate 已声明的行名，不是读渲染面印出的字面量
- 两份载体各写一条纪律，`Rule` · `Reason` · `Authority` 三字段逐字节相同 — checkable: arm (c) 绿；`diff` 两处块体为空
- 三处收缩成指针：`cdd-plan` 的 `author-plan` 段与 `NEXT-LOOP` 的 `Do`、`cdd-dev` 的 `NEXT-LOOP` 的 `Exit` — checkable: `git grep -c 'two dispositions and no third' packages/kairos/skills/cdd-plan/SKILL.md` 为 1（纪律本身），`git grep -c 'never by reopening the wave' packages/kairos/skills/cdd-dev/SKILL.md` 为 1
- 补载体在场臂 — checkable: 删掉 `cdd-dev` 的那条纪律后臂红，未删时绿

#### Acceptance
臂 (a)(b)(c)(d) 全绿；载体在场臂在「删一份载体的条目」时红、在原树上绿；纪律正文零命中引擎源码路径与类成员名。

#### DependsOn
none

### Task 3: 四个渲染面印那一格，行名与拼法各一处

#### Objective
让四个渲染面把它们已经收到的集合印成行末的括号句，行名读 Task 2 声明的那个值，块列表的 `{…}` 走同一处产出；并给两个包各一条 `minor` changeset。

#### Files
- Modify: packages/cdd-engine/src/surface/
- Modify: packages/cdd-engine/src/run/dispatch/values.ts
- Create: .changeset/frozen-block-discipline.md

#### Consumes
Task 1 的指令值字段 · Task 2 的行名值声明 · 词层现成的块列表拼法。

#### Produces
四个渲染面的同一个括号句（`(plan-freeze: {3, 7})`）· `FROZEN_BLOCKS` 槽与行名共用的那一处拼法。

#### Steps
- 在值的合成处接入括号句，读值上的集合，不新增入参 — checkable: `git grep -n "plan-freeze" packages/cdd-engine/src/surface/render/route.ts` 只命中读行名值的那一行
- `FROZEN_BLOCKS` 槽改为走同一处拼法，字节不变 — checkable: 该槽产出的字符串与改动前逐字节相同（既有臂仍绿）
- 四个面同印：board 行 · capsule 行 · 两条 refusal 行 — checkable: `rg -c "plan-freeze:" packages/cdd-engine/src/surface/__tests__/` 覆盖四处
- 生产路径臂：board 命令自己的 `next:` 行 — checkable: 串不进集合时该臂红；没有已闭合波次时整行与今日逐字节相同
- 写 changeset — checkable: `git ls-files .changeset/frozen-block-discipline.md` 今日为空（`Create:` 的失败形是一个命中），落地后文件内两包各一条 `minor`

#### Acceptance
`pnpm run validate` 退出 0；`emit:check` fresh；board 命令在夹具计划上印出 `(plan-freeze: {…})`，在没有已闭合波次的计划上那一行与今日逐字节相同。

#### DependsOn
Task 1, Task 2

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-15 | 初稿：三任务两波 —— 派生与传递 · family 与收缩 · 印点与拼法；依赖 edges 让 T3 落在 T1 · T2 之后 | kang |
