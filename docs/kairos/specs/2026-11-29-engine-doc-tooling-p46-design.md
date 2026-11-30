---
title: 记录必须说清它怎么结束
doc-type: phase-spec
date: 2026-11-30
slug: 2026-11-29-engine-doc-tooling-p46-design
program: 2026-10-10-engine-doc-tooling
author: "[human] · Claude Opus 5（kairos:cdd-design → cdd-spec-writer · 2026-11-29 注册 · github#459 + #548 + #549）"
---

## Design

一轮结束时引擎必须能回答一个问题：**这一轮是完成了，还是被中断了。** 今天它答不出，而三个面各自答错一种情形 —— 取证材料来自另一个项目实际写下的 708 条轮次记录与 709 份 round log。

- **`termination` 从未落盘。** `TerminationCause`（`over-budget` · `stalled` · `signal`）只活在 `run/dispatch/child.ts#Child` 与 `run/advance/lifecycle.ts#StepResult` 上，`run/ledger/ledger.ts#RoundRecord` 的持久化形状没有它：708 轮里 0 条。
- **死因是空的。** `Lifecycle` 把三条不同的失败都压成 `message: ""` 的 hard 违规 —— `round-blocked`、`child-exit`、终止因。全库 23 条违规里 4 条（17%）没有报文。
- **真凶在日志里。** 出事那一轮 246 字节的 round log 全文只有一行：`502: {"message":"…dial tcp: lookup …: no such host","type":"api_error"}`。日志持有答案，界面交出去的是另一件事 —— `surface/index.ts#reportCapsule` 在「非 failed 且无载体」时抛 `CAPSULE_READS_ABSENT`（「这个面没接线」），而 `failed` 由 `#failureStatus` 的**词表长度比较**判定。
- **锁不放。** 记录已落账（`targetAction: false` + 两条违规），in-flight 记录仍在，`--recover` 渲染出字面量 `cdd review: undefined`：`refusalBody` 返回的是一个没有 `gate` 的 verdict 的 `${verdict.gate}`。

共用的一条不变式：**一轮的结局必须是一个被记录的事实，不是一个能从两处推断出来的值。** 它派生出三条写作面约束 —— 缺席只能被报告、不能被推出；拒绝必须交付它已知的形状；派发者该等哪两个信号必须写下来。

消费面：轮次记录新增一列（旧记录不受影响）、三处空报文收敛、四条报告分支、崩溃记录覆盖 review 轮、存量计划的 `## Change history` 行形状（#549 的读数：引擎面 32 条 / 15 篇，文本面 51 行 —— 两个数的缝由 §4.1 定为第一件事）。**零新增门。**

### 1. 记录说清它怎么结束（#459 的引擎半边）
#### 1.1 一格穷尽闭集
- `RoundRecord` 新增 `readonly ended?: EndedCause`，`EndedCause = "completed" | "blocked" | "child-exit" | "over-budget" | "stalled" | "signal"`。六词只回答「怎么停下」，不回答「结论好不好」：`contract-violation` 不进 —— 那一轮跑完了、只是判定失败。
- 终止因在对外面上从 `StepResult` 与 `Child` 退场，读侧改用 `ended`；内存里三词仍由 `Child.causeOf` 产出，落盘只落 `ended`。
- **两格正交**：`ended` 记「怎么停下」，`verdict` 记「结论从哪来」。D53 的终止轮 promotion（草稿有效且至少一条 finding 时仍从 handoff 派生结论）因此不降级 `ended` —— 砍断的轮記 `over-budget`，哪怕它的结论有效。把砍断写成 `completed` 会抹掉操作员最需要的那条事实。
- **同轮可多因**：child 死亡且另有 `contract-violation` 违规时，`ended` 取「怎么停下」（`child-exit`），违规面照常保留 —— 两者不是同一个问题。
- 新记录必带 `ended`。写点唯一（轮次记录的构造处），输入是「派发结果的终止因 + 退出码 + 是否派发过」三件早已在场的事实。

#### 1.2 缺席即缺席
- 旧记录的 `ended` 键**不存在**：不派生、不迁移、不回填。类型是可选键，不是 `EndedCause | null` —— 缺席的两种拼法必然漂。
- 派生只对**新写**的记录发生。旧记录里已有的四个 cause 词按今天的读法继续可读，不进入 `ended`。
- 旧记录里的死词 `interrupted`（现树无写入点）不映射、不拒绝：读者不认它，与不认任何未声明的键一致。

#### 1.3 三处空报文收敛成一个读面
- 一处 `#endNoteOf(ended, log)` 供三条路径共用：`round-blocked`、`child-exit`、终止因。
- 报文取 round log 的**最后一条非空行**，截断 200 字符；`logPath` 一并进记录，调试靠它指向的全量。200 是「够认出来」，不是「够调试」。
- **零字节日志不得回到空报文**：一条什么都没写的日志，报文说的是这个事实（「这一轮没有留下任何输出」），而不是空串。现场确实有一份零字节日志（`tasks-30-review-1.log`）—— 通道开了、什么也没写，本身就是一条要报的事实。
- `ended: "blocked"` 记 `blocked`，不记 `completed` —— 那 10 条 `round-blocked` 的轮根本没派发，记完成是撒谎。

### 2. 失败必须被看见（#548）
#### 2.1 胶囊按 `ended` 穷尽，接线不变式收窄
- `surface/index.ts#reportCapsule` 按 `ended` 分四支：`completed` ⇒ 必须报载体坐标与跳；`blocked` ⇒ 报拒绝本体；`child-exit` ⇒ 报死因 + 日志尾 + `logPath`；`over-budget` / `stalled` / `signal` ⇒ 报砍断因 + 已用时长。
- `ended` **缺席**时打印缺席（不印死因、不印载体行），恒不再抛 `CAPSULE_READS_ABSENT`；该不变式的触发条件收窄为「`ended === "completed"` 且载体缺失」。
- `#failureStatus` 的词表长度比较退场 —— 把「死掉的 child」读成「没接线」的那一步正是本相位的病灶。

#### 2.2 崩溃记录覆盖 review 轮
- 现有 `crash-*.json` 只由 fix / implement 轮写出（`run/ledger/artifacts.ts` 的命名不变）；review 轮写同一形状。
- 新增 `logTail`（末尾 20 行，上限 4 KB）；`stderrTail` / `stdoutTail` 保留并降级为辅助 —— 对 pi 这类「错误走 stdout JSON 流」的 child，`stderrTail` 恒为 `child pi exited 1`。

#### 2.3 锁随 child 死亡释放
- child 死亡 ⇒ 释放 in-flight 记录（`run/gate/preflight.ts#PreFlight` 的读侧不变），并把这一轮记成 crashed 轮（现有 `#reject` 形状），**永不自动重试**。
- 与 #499 / #520 同一形状：锁存在的理由就是不自动重试，重派是人的决定。

### 3. 拒绝的形态必须穷尽
#### 3.1 `refusalBody` 的 `never` 检查
- `surface/render/route.ts#refusalBody` 对 `RefusalVerdict` 穷尽 `switch`，加 `never` 检查与一个不可能到达的分支：抛一条**带 cause** 的错误，绝不插值出字面量 `undefined`。
- 不给联合加 `unclassified` 变体 —— 那会把「漏了一个 case」变成合法的最终形态，与 `undefined` 同一类宽容。

#### 3.2 不可达臂靠越界构造成对测
- 运行期分支永不可达，因此测试直接构造一个 `as RefusalVerdict` 的伪造 verdict 喂进去，断言抛出的错**带 cause**、且输出里没有 `undefined`。
- 成对：合法的四类拒绝面输出逐字节不变。

### 4. 语料归一化（#549）
#### 4.1 测量由引擎读者给出
- 权威读数是 `doc-contract` 的 findings，不是文本扫描：文本面数竖线（51 行 / 15 篇），引擎读单元格（32 条）。缝的解释写进表：代码跨度里的 `|` 在文本面算列、在引擎里不算。
- 裁定表逐篇一行：路径 · 引擎 findings 数 · 派生版本 before → after · 是否移动。表住 spec，不住 PR 描述 —— 它是验收物，不是日志。

#### 4.2 转义内层竖线
- 修法是把 summary / author 文本里的内层 `|` 转义为 `\|`：读数一字不改，只修形状。
- 「最新行 ragged」的文档在修形后会让派生版本**跳到那一行的版本**（此前那一行不被读成血缘行）。这类文档逐篇声明并裁定：改形状与改读数是两件事，后者必须点名。

### 5. 派发契约的文档面（#459 的另一半）
#### 5.1 `Output contract` 进既有段
- `packages/kairos/skills/cdd-dev/SKILL.md` 的 `**Invocation discipline**` 段内追加一个 `**Output contract**` 子句：一轮的结束由两行宣布（`next:` 与 `CDD_BLOCKED`），引擎不打印 terminal status line，等第三行的派发者会等成「挂死」；「怎么结束的」是记录的事实，不是流的事实。
- 不新增 heading —— `packages/kairos/tests/skill-anatomy.test.ts` 的 registry 严格匹配，新增 heading 会红。

#### 5.2 排在 §1 之后
- 「是记录的事实」这句只在 `ended` 落盘之后为真。写作顺序因此是 §1 → §5，否则就是写下当轮未核的断言（D108）。

#### 5.3 Non-goals
- 不把「外层等什么」当引擎缺陷：c38–41 那五轮 `targetAction: true` · 零违规 · 载体已写，是真完成。
- 不为旧记录写任何兜底或迁移：缺席即缺席（§1.2）。
- 不退役 `stderrTail` / `stdoutTail`：别的 harness 依赖它们。
- 不新增规则行，不新增 skill heading。
- 不在本相位重新讨论写回判据（已由 P32 收口）与目标消失的释放（已由 #520 收口）。

### Acceptance criteria

- `ended` 六词闭集 —— 一条 `over-budget` 轮在 `progress.json` 上可读 `ended: "over-budget"`（改前该键不存在）
- 新记录必带 `ended` —— 一条 `round-blocked` 轮读 `"blocked"`，不读 `"completed"`
- 缺席不派生 —— 一条无 `ended` 键的记录仍可读、不被改写、不触发接线不变式
- 接线不变式收窄（成对）—— `ended: "completed"` 且载体缺失 ⇒ 必红；`ended: "child-exit"` 且载体缺失 ⇒ 不红
- 三处报文收敛 —— `round-blocked` / `child-exit` / 终止因的记录报文都非空
- 零字节日志有话说（成对）—— 一份零字节 round log 的记录报文仍非空，且它陈述的是「没有输出」而不是一个死因
- promotion 不降级 —— 一条被砍断但结论有效的轮 `ended` 仍为 `over-budget`（成对：`verdict` 面仍记 promotion）
- 同轮多因 —— `child-exit` 与 `contract-violation` 并存时，`ended` 为 `child-exit`、违规面两条都在
- 报文面不变（成对）—— `contract-violation` 的报文仍由它自己的读面给出
- 死因可读 —— `child-exit` 轮的 `message` 含日志末条非空行的前 200 字符
- 胶囊四支 —— `blocked` 报拒绝本体、不报载体；`child-exit` 报死因 + 日志尾 + `logPath`
- 词表比较退场 —— `#failureStatus` 零调用点
- 崩溃记录覆盖 —— review 轮崩溃记录与 fix 轮同形状，含 `logTail`
- tail 面不退役（成对）—— `stderrTail` / `stdoutTail` 仍在记录上
- `logTail` 上限 —— 末尾 20 行、≤ 4 KB
- 锁释放 —— child 死亡后 `--recover` 无需手工移动 in-flight 记录
- 不自动重试（成对）—— 同一 cycle 不出现第二条自动轮
- `undefined` 绝迹 —— 任何 refusal verdict 都不渲染出字面量 `undefined`
- 穷尽检查 —— 伪造 verdict 走不可达分支，抛出的错带 cause（改前渲染 `undefined`）
- 语料权威读数 —— 改写后 `doc-contract` findings 归零；表里 before 数与引擎读数一致
- 语料读数不变 —— 每篇改写后 `## Change history` 的读数（版本 / 日期 / 摘要 / 作者）逐字不变
- 派生版本移动被点名 —— 每篇 before → after 在表里，移动的各有裁定
- 文档面不新增 heading —— `skill-anatomy.test.ts` 绿，`cdd-dev/SKILL.md` 的 heading 集合不变
- 提交顺序 —— `ended` 落盘的提交先于 `SKILL.md` 的提交
- 消费面定级 —— `cdd-engine` minor（记录新增一列 + 报文变化）与 `kairos` minor（skill 文本）

## Constraints

- **缺席不是可派生的值**（本相位立）：派生要求事实已在记录里；旧记录的 `ended` 没有事实，推出来的是发明。兜底逻辑是未来的债。
- **D105 的边界**：可从记录面派生的值读时派生 —— 只适用于**事实已存在**的值，不适用于缺席。
- **D106 / D107 / D108 继续适用**：不建判据不存在的门；断言住在能被反驳的那一层（§1–§3 住 spec，符号与文件住 plan）；plan 的树事实当轮核。
- **语言面**：`packages/kairos/skills/**` 与生成的骨架是 English-primary，`docs/kairos/**` 是中文 —— `SKILL.md` 的新句子用英文，与同段其余子句一致。
- **不退役别人的面**：`stderrTail` / `stdoutTail` 对非 pi 的 child 仍有意义，本相位只做加法。
- **零新增门**：本相位不新增任何规则行。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-11-30 | 初稿 —— grilling 十四裁定落文：一格穷尽闭集 `ended`（六词、`contract-violation` 不进）· 缺席即缺席（旧记录不派生不回填）· 三处空报文收敛为一个读面 · 胶囊按 `ended` 四支且恒不再抛接线不变式 · 崩溃记录覆盖 review 轮并加 `logTail` · 锁随 child 死亡释放且不自动重试 · `refusalBody` 穷尽化（`never` + 带 cause 的抛错）· 不可达臂靠越界构造成对测 · 语料测量以引擎读者为权威、转义内层竖线、派生版本移动逐篇声明 · `Output contract` 进既有段且排在 §1 之后 | [human] · Claude Opus 5 |
| v0.2 | 2026-11-30 | 自评三修 —— **Q16 的裁定补回**：`ended` 与 `verdict` 两格正交，D53 终止轮 promotion 不降级 `ended`；**零字节目志**补上（现场真有一份，「取末条非空行」在无输出时又变空报文）；**同轮多因**写明（`child-exit` 与 `contract-violation` 并存时各归各位）。「终断因」统一为「终止因」。臂 22 → 25 | [human] · Claude Opus 5 |
