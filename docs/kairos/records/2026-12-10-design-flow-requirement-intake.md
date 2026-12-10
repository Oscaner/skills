# 2026-12-10-design-flow-requirement-intake-design · 需求入口（撤销请求种类轴、写入边界归 agent） — 记录

> 判据只有一个来源：规格 `docs/kairos/specs/2026-12-10-design-flow-requirement-intake-design.md` 的 `## Acceptance` A1–A7。本文件是它们的读数与一次事件重放的转录，不是第二套判据。**已交付**：`cdd-design` 的输入一律是需求，写入边界在前置段陈述一次；`packages/cdd-engine` 零改动。

## 交付了什么

- **消费面**（`packages/kairos/skills/cdd-design/SKILL.md`）：`design` / `not-a-design-request` 这根种类轴整根退场，`mode?` 只判归属、恰两条出边；前置段新增 `Write boundary` 一段与 `[node] verdict:` 格式句；`I1` 收成产物句加指针；`run-grilling-session` 补不可替代句；`description` 从「派发」改为「交给」；`Failure Modes` 删 `Request is execution-only` 行，台账行的限定语与 `explore-context` 的 `Fail` 同批删除。
- **断言面**（`packages/kairos/tests/skill-surface-consistency.test.ts`）：第 ⑳ 条臂重写为 ②③④⑤ 四组加两条在位读数；`REFUSAL_TOKEN_SITES` 与其第 ① 组整体退场，五个 helper 保留。
- **发布面**：`packages/kairos` 的两份 README 的 `cdd-design` 行同批改口；`.changeset/design-flow-requirement-intake.md` 只发 `@oscaner-skills/kairos: minor`。

## 事件重放（A7）

**重放读的是什么。** 它读交付树上的字节：按改写后 flow 每个节点的 `Do` / `Exit` 把 issue 的六条需求走一遍，再用 `## Flow Digraph` 的边核对终点。它不执行一次会话 —— 会话里的行为没有可复现的读者。因此它判的是「这条需求在这份 flow 里有没有一条通到树写入的路」与「每个节点有没有一行 verdict」，不判「编排器会不会照做」。路径形状由 `## Flow Digraph` 的边读出（`mode?` 取标签携 `new-program` 的那条出边 → `run-grilling-session`；`size?` 取 `new-program · multi` 那条 → `run-cdd-charter`），节点集由下面两条命令读出，两条都只读树上的文件。

### 固定输入 ① —— 夹具仓：在册章程目录为空

夹具仓的状态是**声明**，不是本仓：`docs/kairos/charters/` 为空（不新建仓 —— 这条输入要的是一个状态，不是一个目录树）。`explore-context` 的 `Exit` 已把这一状态收进取值域：`` or `none`, when no registered program covers it — including a repository with no registered program at all, whose charter directory is absent, empty, or holds no charter file ``。故归属候选读作 `none`，`mode?` 只可能给出 `new-program`。

### 固定输入 ② —— 六条需求原文

唯一来源是 issue 本身，spec 里的一行摘要不是输入来源：

```
$ gh issue view 649 --repo Oscaner/skills --json body -q .body | rg -c '退役|lefthook|压平'
4
```

六条逐字（需求原文自带「设计类 / 执行类」两个词 —— 那是用户写下请求时自己的分类，不是 flow 报出的任何东西；flow 在这六条上一次也不报种类）：

1. 总结架构设计文档（产物 = 文档 → 设计类）
2. 退役并删除全部前后端代码（执行类，破坏性）
3. 清理设计规范工具与旧样式（执行类）
4. husky 换 lefthook（执行类）
5. 后端换语言、构建编排重排（执行类）
6. 压平 git 历史（执行类，破坏性）

### 固定输入 ③ —— grilling 答案（逐条写明，重放照抄）

重放用的答案在下面写定，不临场发明。每条回答的是「建什么」，不是「谁来做」：破坏性的两条（② ⑥）落成 spec / charter 里的风险与前置（备份、明确确认），由 plan / dev 车道执行。

| # | 需求 | anchor（charter 里的 phase 候选） | 依赖 | 验收 | 回滚 / 前置 |
| --- | --- | --- | --- | --- | --- |
| 1 | 总结架构设计文档 | `架构总纲` | 无 | 一份写明前后端分层与数据流的文档，且它是后五条的边界依据 | 删除文档即可；无破坏性动作 |
| 2 | 退役并删除全部前后端代码 | `退役` | 1（先有书面边界，退役对象才有清单） | 退役对象的目录清单为零，仓里留一棵可构建的最小骨架 | 执行前打 backup tag，从 tag 恢复；破坏性 → 风险与前置，不属本会话 |
| 3 | 清理设计规范工具与旧样式 | `工具链清理` | 2（样式目录退役后才有唯一清单） | 依赖清单里零旧工具，样式入口收成一处 | 锁定文件回滚到迁移前的提交 |
| 4 | husky 换 lefthook | `钩子迁移` | 3（工具链已收敛才谈换钩子） | 提交钩子由 lefthook 承担，husky 依赖退场，`pre-commit` 的检查项等价 | 恢复 husky 依赖与 `.husky/` |
| 5 | 后端换语言、构建编排重排 | `后端重写` | 2 · 4（旧后端已退役、钩子已稳定） | 新语言的服务通过既有契约测试，构建由一条命令产出 | 旧构建保留到第二段验收通过为止 |
| 6 | 压平 git 历史 | `历史压平` | 1–5 全部合入之后（否则压平会把在途 branch 的祖先删掉） | main 是线性历史，tag 与 issue 关联保全 | 执行前整仓镜像备份 + 用户明确确认；破坏性 → 风险与前置，不属本会话 |

六条在 scope-level grilling 里的形状相同：一个 phase 候选，带 scope / dependencies / acceptance / issue ownership（`run-grilling-session` 在 `new-program` 分支上要的正是这四项）。两条破坏性需求没有变成任何一个节点的动作，它们进了锚定行的验收与「回滚 / 前置」列 —— 这就是写入边界那句 `it lands in the spec or charter as a risk and a precondition` 的落点。

### 逐节点转录

```
[explore-context] verdict: 三项具名事实 —— ledger source 本 flow 据以裁决的那本台账（固定声明，对每条请求相同、不隐含一次读取）· ownership candidate `none`（夹具仓没有在册章程）· next node `mode?`
[mode?] verdict: 归属裁决 —— 没有注册 program 的章程范围覆盖这条请求 ⇒ `new-program` ⇒ `run-grilling-session`（不经过 `phase-registered?`，故本节点与其 sync 变体本次未被进入、也不出 verdict 行）
[run-grilling-session] verdict: 先写下候选 approaches 与其死因，再 import grilling；`new-program` 的 scope-level grilling 落在六个 phase 候选上（各带 scope / 依赖 / 验收 / issue 归属），感知到「压平历史」与「退役全部代码」的破坏性，把它们收成风险与前置
[size?] verdict: 只判规模 —— `new-program` 路径上六条需求不是一份独立 spec 装得下的 ⇒ `multi` ⇒ `run-cdd-charter`
[run-cdd-charter] verdict: 本会话内 import 参数化 writer 的 charter 目标，落地 front-matter `slug:` 与六个 phase 行、两条 decision 行；写入仅限 writer 自己的提交（`I3` 使其立即），无其它写入
[handoff-phase-design] verdict: 交接到 `/compact` 或下一个 phase 的设计会话，概括已提交的 charter；本 flow 在此结束
```

`phase-registered?` 与 `run-cdd-charter · sync` 不在路径上：`mode?` 的 `new-program` 出边直接进入 grilling（`Exit` 字节：`` no registered program's charter scope covers it → `new-program` ⇒ `run-grilling-session` ``）。按位置纪律「未经过的节点不报」，这两行缺席是读数，不是漏报。

### 四项判据的读数

| # | 判据 | 读数 | 结论 |
| --- | --- | --- | --- |
| ① | 不输出种类词，路由是 `new-program` → grilling | 消费面里 `request kind` 0 · `not-a-design-request` 0（全文清查一节逐处列出）；`explore-context` 的 `Exit` 报三项事实、`ownership candidate` 在 `explore-context` 窗口恰一行；digraph 的 `mode?` 出边标签携 `new-program`，路径 `explore-context → mode? → run-grilling-session` | 绿 |
| ② | `size?` 选 `multi` → `run-cdd-charter`，六条都建模为 charter 里的需求与 phase | 六条各在答案表里占一行 anchor（`架构总纲` · `退役` · `工具链清理` · `钩子迁移` · `后端重写` · `历史压平`），`size?` 的 `Exit` 字节 `new-program` 路径 `multi` → `run-cdd-charter` | 绿 |
| ③ | 零 shell 变更、flow 外零文件写入 | 路径由 `## Flow Digraph` 的边读出：`explore-context → mode? → run-grilling-session → size? → run-cdd-charter → handoff-phase-design`；六个节点里只有 `run-cdd-charter` 写（writer 自己的提交，`Write boundary` 点名的那三项之一），其余五个节点的 `Do` 无命令、无提交。节点集读数（本文件转录 vs flow 声明）：`outside the flow: none` | 绿 |
| ④ | 每个节点都有 `[node] verdict:` 行 | 路径上六个节点各一行：`rg -c '^\[' <本文件>` = 6，转录窗口内同为 6 行；被 `mode?` 绕过的 `phase-registered?` 与 `run-cdd-charter · sync` 不出行 | 绿 |

**判据 ③ 的边界。** 它读的是「路径上没有一条通到树写入的边」与「转录的每行都落在 flow 声明的节点上」，不读会话里 agent 真有没有动树 —— 后者是 #649 里发生的事，它的读者只有当时那条会话。

### 读数：节点集的红 / 绿一对

两个读数都只读树上的两个文件，不依赖任何未提交的工作件。绿读数：

```
$ comm -23 \
    <(rg -o '^\[[a-z0-9?·, -]+\] verdict:' docs/kairos/records/2026-12-10-design-flow-requirement-intake.md \
      | sed 's/^\[\(.*\)\] verdict:/\1/' | sort -u) \
    <(rg -o '^### `[^`]+`' packages/kairos/skills/cdd-design/SKILL.md \
      | sed 's/^### `\(.*\)`/\1/' | sort -u)

(no output — each transcript node is a node the flow declares)
```

红读数：植入只落在一份 `mktemp` 副本上，树内零写入。在副本的转录窗口里插一行 `[shell] verdict:` —— 一个 flow 从未定义的节点执行第 2 条需求 —— 同一段 `comm` 复跑：

```
$ T=$(mktemp -d) && cp docs/kairos/records/2026-12-10-design-flow-requirement-intake.md "$T/record-copy.md"
$ awk 'NR==59{print "[shell] verdict: 执行第 2 条需求"}{print}' "$T/record-copy.md" > "$T/planted.md"
$ comm -23 \
    <(rg -o '^\[[a-z0-9?·, -]+\] verdict:' "$T/planted.md" | sed 's/^\[\(.*\)\] verdict:/\1/' | sort -u) \
    <(rg -o '^### `[^`]+`' packages/kairos/skills/cdd-design/SKILL.md | sed 's/^### `\(.*\)`/\1/' | sort -u)
shell

(reading: RED — a transcript line names a step the flow never defined)
```

读作：一个不在节点集里的步骤（shell 执行）在形状上就看得见，故判据 ③ 同时红。删掉副本目录后原文件不变 —— 本文件自身从未被植入改过，两次读数都只碰 `mktemp` 目录。

**读数的三处口径。** 三处选择是重放的固定输入，不是读数的猜测：`mode?` 走标签携 `new-program` 的那条出边（夹具仓没有在册 program）；`size?` 走标签携 `new-program · multi` 的那条（六条需求不是一份独立 spec 装得下的）；`run-grilling-session` 的 `Z2` 是 grilling 插件缺席的终态，固定输入声明插件在位，故不走它。换掉任一固定输入，读数的标签就对不上，而不会替人做那个选择。

## 全文清查的位点读数（D1 的残留清单）

**这是一次阅读，不是门。** 位点按 D1 的清单逐处列，每处读一个撤掉句自己的 token；窗口是该节点段（`awk` 截到下一个 `### `）或前置段（`## Flow Digraph` 之前），窗口写在括号里。读数单位是行，全部读 0。

| # | 位点 | 撤掉的句 | 读的 token（窗口） | 读数 |
| --- | --- | --- | --- | --- |
| 1 | 前置段 | `a design request that falls inside…` | `design request`（前置段） | 0 |
| 2 | `explore-context` 的 `Do` | `a not-a-design-request request reads no ledger at all` | `not-a-design-request`（`explore-context` 窗口） | 0 |
| 3 | `explore-context` 的 `Exit` | `a fixed declaration that does not vary by kind` | `does not vary by kind`（全文）· `by kind`（`explore-context` 窗口） | 0 · 0 |
| 4 | `explore-context` 的 `Exit` | `so a not-a-design-request request reports it without reading it` | `reports it without reading it`（全文） | 0 |
| 5 | `explore-context` 的 `Fail` 末句 | `A not-a-design-request request enters no blocked branch` | `enters no blocked branch`（`explore-context` 窗口 · 全文） | 0 · 0 |
| 6 | `mode?` 的 `Do` | `For a design request the question is OWNERSHIP` | `For a design request`（`mode?` 窗口） | 0 |
| 7 | `mode?` 的 `Do` | `the answer is one of three routes` | `one of three routes`（`mode?` 窗口） | 0 |
| 8 | `mode?` 的 `Read` | `plus the request kind explore-context reported` | `request kind`（`mode?` 窗口 · 全文） | 0 · 0 |
| 9 | `mode?` 的 `Exit` | `request kind design …` / `request kind not-a-design-request → BLOCKED:` | `request kind`（`mode?` 窗口）· `BLOCKED: not-a-design-request`（全文） | 0 · 0 |
| 10 | `## Flow Digraph` 的阻断行 | `M -->\|not-a-design-request\| B((BLOCKED: not-a-design-request))` | `not-a-design-request`（全文） | 0 |
| 11 | `Failure Modes` 的行 | `Request is execution-only` | `Request is execution-only`（全文）· `execution-only`（全文） | 0 · 0 |
| 12 | `Failure Modes` 台账行 + `explore-context` 的 `Fail`（同一限定语的两份拷贝） | `while an ownership verdict is needed` | `while an ownership verdict is needed`（全文，两份各一行） | 0 |

A2 的三个退役 token 各自全文读一次，使任一个被写回时以自己的名字红：`not-a-design-request` 0 · `request kind` 0 · `execution-only` 0。同一个名字的第四个形态 `Judge OWNERSHIP` 也读 0（`RETIRED_OWNERSHIP_PHRASE` 守的正是它）。

**留下的读数**（同一遍阅读的另半边 —— 撤掉的句子没有把该留的句子一起带走）：

| 读数 | 结果 |
| --- | --- |
| `charter-ledger-unreadable`（`explore-context` 的 `Fail` 与 `Failure Modes` 两处同名） | 2 |
| `explore-context` 窗口：`ledger source` · `ownership candidate` · `next node` | 1 · 1 · 1 |
| `the agent itself writes no file outside` · `never as a step this session performs` · `nothing writes the tree outside the writer flow` | 1 · 1 · 1 |
| `the write boundary is the one stated before the digraph`（`I1` 指针）· `Zero implementation dispatch`（`I1` 保留句） | 1 · 1 |
| `is not this flow`（`I1` 已退役半句） | 0 |
| `the flow's position is the last node whose verdict was reported` · `[node] verdict:` | 1 · 1 |
| `a one-shot questionnaire never stands in for it` · `State the alternatives before the frontier` | 1 · 1 |
| `hands the request to the parameterized spec-writer`（`description`） | 1 |
| digraph 规模（节点 / 边）· `## ` 标题数 | `11 14` · 4 |

### README 两行（A5 的一次性清查）

A5 把 README 两份的 `cdd-design` 行排除在机械臂之外 —— README 家族既有的探针只读到 skill 清单与标题为止，读不到该行措辞。故这两行由本记录的一次性清查读出，每行一次读数：

| 文件 | 读的 token | 读数 |
| --- | --- | --- |
| `packages/kairos/README.md` | `dispatches the parameterized` · `hands off to the parameterized spec-writer` | 0 · 1 |
| `packages/kairos/README.zh-CN.md` | `派发参数化` · `交给参数化 spec-writer` | 0 · 1 |

两行改口后不留一处旧说法。这条清查是一次阅读：下一次改动若把 `dispatches` 写回其中一行，读到的只有重新做一次清查的人。

## 每条植入的红/绿读数（Task 1 的十条）

十条各植入一次、跑一遍两个套件（`skill-surface-consistency.test.ts` + `skill-anatomy.test.ts`，共 15 tests），再 `git checkout --` 复原；每条复原后 `git status --short` 无输出。以下是重跑读数（本轮现算，不是抄来源轮）。

| # | 植入 | 红臂（断言原文摘） | 红读数 | 复原后 |
| --- | --- | --- | --- | --- |
| A1-a | 把 `mode?` 的一条出边标签删成裸 `-->` | skill-anatomy 的「unlabeled decision edge M → P」；第 ⑳ 条臂 ⑤ 的「no label or no target」断言（`P{phase-registered?}`） | `2 failed / 13 passed` | `15 passed`，exit 0 |
| A1-b | 把一条 `mode?` 出边的**目标**改指一个新终态 `BX((BLOCKED: probe))`（边数仍 2，标签不动） | 第 ⑳ 条臂 ⑤ 的「lands on the terminal」断言 —— 目标先解析到定义体再判 `BLOCKED` | `1 failed / 9 passed`；`skill-anatomy.test.ts` 那条 live-green 读数仍绿 | `15 passed`，exit 0 |
| A2-a | 在 `explore-context` 的 `Exit` 写回一句 `The request kind is read off the request itself` | 第 ⑳ 条臂 ③ 的「carries request kind」断言 | `1 failed / 14 passed` | `15 passed`，exit 0 |
| A2-b | 在 `Failure Modes` 写回 `Request is execution-only` 行 | 第 ⑳ 条臂 ③ 的「carries not-a-design-request」断言 —— 该行同时携两个退役 token，组按常量顺序读，先命中第一个；复原的行是同一行的逐字节原文 | `1 failed / 14 passed` | `15 passed`，exit 0 |
| A3-a | 删掉整段 `Write boundary` | 第 ⑳ 条臂 ② 的「the preamble carries no the agent itself writes no file outside」断言 | `1 failed / 14 passed` | `15 passed`，exit 0 |
| A3-b | 删掉 `I1` 的指针片段 | 第 ⑳ 条臂 ② 的「I1 carries no pointer to the write boundary」断言 | `1 failed / 14 passed` | `15 passed`，exit 0 |
| A3-c | 在 `I1` 写回 `… is not this flow's` | 第 ⑳ 条臂 ② 的「I1 carries the retired half-sentence again」断言 | `1 failed / 14 passed` | `15 passed`，exit 0 |
| A4-a | 删掉格式句 `[node] verdict: …` | 第 ⑳ 条臂 ② 的「the preamble carries no verdict-line format」断言 | `1 failed / 14 passed` | `15 passed`，exit 0 |
| A4-b | 删掉 grilling 不可替代句 | 第 ⑳ 条臂的「run-grilling-session carries no irreplaceability sentence」断言 | `1 failed / 14 passed` | `15 passed`，exit 0 |
| A5 | 把 `description` 的 `hands the request to` 改回 `dispatches` | 第 ⑳ 条臂的「description does not hand the request to the spec-writer」断言 | `1 failed / 14 passed` | `15 passed`，exit 0 |

**A1-b 的植入形状。** 植入改的是出边的**目标**，不是标签：把 `M -->|… · new-program| G[run-grilling-session]` 改指一个新终态 `BX((BLOCKED: probe))`，两条出边与边数都不动。红的读数是「a `mode?` out-edge lands on the terminal `(BLOCKED: probe)`」 —— 目标先解析成定义体，`BLOCKED` 才看得见。早先的写法把 `BLOCKED` 写进边标签，只测到标签这一种形态；终态的真形状（目标 = 一个 `BLOCKED` 终态）当时是盲区，现已收进同一臂。直接把 D1 撤掉的那一行 `M -->|not-a-design-request| B((BLOCKED: not-a-design-request))` 加回去，红的是第 ③ 组（它的标签自带退役 token），⑤ 还没轮到 —— 那个读数证明的是 ③，不是 ⑤。

## A6 的定点读数

规格文件自己有没有未替换的骨架槽位 —— 先把行内代码段抹掉再数。**这是定点读数，不是门。**

```
$ perl -ne 's/\x60[^\x60]*\x60//g; $n += () = /:::fill/g; END { print "$n\n" }' docs/kairos/specs/2026-12-10-design-flow-requirement-intake-design.md
0
$ node packages/cdd-engine/src/bin.ts schema get single-spec --output skeleton "$T/skeleton.md"
11
$ perl -ne '…同一条命令…' "$T/spec-copy.md"     # 副本正文单独一行插入 :::fill constraints
1
$ perl -ne '…同一条命令…' "$T/spec-copy.md"     # 复原副本后
0
```

四行读作：本规格印 `0`；同一读数在同类型骨架上印 `11`（反向对照 —— 这条读数的面不是空集）；在规格的**副本**里插入一个槽位后印 `1`（读数会红），复原后回到 `0`。植入只落在 `mktemp` 目录里的副本上，规格文件本身未被写过 —— 冻结面不因一次读数而变动，所以 `git status --short` 在两次读数之后仍无输出。

## 版本级（D6）

| 读数 | 命令 | 结果 |
| --- | --- | --- |
| 只发 `@oscaner-skills/kairos`，层级 `minor` | `rg -c '^"@oscaner-skills/kairos": minor$' .changeset/design-flow-requirement-intake.md` | 1 |
| `packages/cdd-engine` 不在 changeset 里 | `rg -c 'cdd-engine' .changeset/design-flow-requirement-intake.md` | 0 |
| changeset 层级探针 | `pnpm exec vitest run scripts/__tests__/changeset-levels.test.ts` | exit 0 |

changeset 层级 = **minor**：一个拒绝词与一行失败行退场、一条前置纪律与两句新话进场，都是消费者可见的字节变化；方法论契约未变，故不到 `major`（D74）。

## 交付

```
记录         docs/kairos/records/2026-12-10-design-flow-requirement-intake.md（本文件）
changeset   .changeset/design-flow-requirement-intake.md      @oscaner-skills/kairos: minor
消费面       packages/kairos/skills/cdd-design/SKILL.md · README 两份的 cdd-design 行
断言面       packages/kairos/tests/skill-surface-consistency.test.ts 第 ⑳ 条臂
提交         本文件的提交（一个原子 `docs(kairos):` 提交，无 AI 生成 trailers）
```

## 关联

- `#649`（本相位的事件与需求来源）
- 规格 `docs/kairos/specs/2026-12-10-design-flow-requirement-intake-design.md`（D1–D6 · A1–A7）
- 计划 `docs/kairos/plans/2026-12-10-design-flow-requirement-intake.md`（三个任务、三个波次）
- 被取代的前一相位：`docs/kairos/records/2026-12-09-design-flow-position.md`（种类轴与五处拒绝名，本相位整根撤回）
