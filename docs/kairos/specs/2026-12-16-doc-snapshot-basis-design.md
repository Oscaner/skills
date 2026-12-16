---
title: '文档记账不再看 git：三处文档读数以派发快照为基，跟踪与否一视同仁'
doc-type: single-spec
date: 2026-12-16
slug: '2026-12-16-doc-snapshot-basis'
author: 'kang'
issues: '#682'
---

## Background & root cause

`#682` 的问题是「如何让 cdd-engine 不再要求 `docs/kairos/**` 必须进 git 跟踪」。逐处核过树之后，缺口收成一句话：**读面零 git 依赖，记账面的三处文档读数却把「轮次对文档做了什么」量成了 git 提交区间的差。**

- **读面（零 git）**：正文来自文件系统（`packages/cdd-engine/src/env/workspace/workspace.ts#Workspace#readText`）；slug 扫描是 `readdirSync`（`packages/cdd-engine/src/env/paths/slug-index.ts`）；`doc_hash` 是文档投影正文的 sha256（`packages/cdd-engine/src/run/ledger/reviewed.ts#ReviewedIdentity`，输入是 `docs/grammar/doc-body.ts#docBodyOf`）；`doc-drift` 是记录摘要对文件系统当前正文（`packages/cdd-engine/src/run/advance/line-phase.ts`）。
- **记账面三处（要跟踪）**：
  - `AdvanceReads#docGrowthOf`（`packages/cdd-engine/src/run/advance/reads.ts`）→ `GitClient#diffOf(base, doc)`：capsule 的 `doc: +x/−y` 读数与 `Lifecycle#committedWithoutReportOf` 形 ②；`diffOf` 先 `ls-tree HEAD -- doc` —— 未跟踪即 `null` ⇒ `unreadable` ⇒ 该格消失、形 ② 静默。
  - `AdvanceReads#touchedDoc`（同文件）→ `GitClient#pathsSince(base)`：`#bindReviewed` 的第二状态（未完成的 fix 是否绑它生产出的摘要）；未跟踪 ⇒ 恒 `false`。
  - `AdvanceReads#docRevisionsOf`（同文件）→ `GitClient#fileAt(base)` / `fileAt("HEAD")` → `Lifecycle#frozenViolationsOf`：冻结块两个版本；未跟踪 ⇒ 两端 `absent` ⇒ `#sameFace(absent, absent)` = true ⇒ **冻结检查默默通过**。
- **同源的一处**：`committedWithoutReportOf` 形 ①（空日志尾 + `groupCommits > 0`）在文档线上也读提交数 —— 未跟踪文档的仓里文档轮没有东西可提交，形 ① 永远不触。
- **两个与跟踪无关的当下缺陷**：已跟踪的文档「编辑了但未提交」在 `base..HEAD` 里同样是 +0/−0 —— 形 ② 把未提交的编辑读成「没动」；冻结检查比的是两个提交版本，也同样看不见未提交的编辑。
- **`tree-clean`**（`packages/cdd-engine/src/run/gate/preflight.ts#PreFlight#treeClean` → `GitClient#isClean`）对未跟踪且未 ignore 的文档判脏；被 ignore 的看不到 ⇒ 干净 —— 与 `.kairos/` 同一机制（`workspace.ts#WorkspaceRoot#ensure` 发 `.kairos/.gitignore` 一个 `*`）。

根因：**「轮次对文档做了什么」这个事实，引擎今天是从 git 提交区间上量出来的，而不是从文档自己的正文上量的。** 换成正文为基，跟踪与否就不再进入判据；三处读数随之对跟踪与不跟踪给同一个答案。

## Design decisions

**D1 · 文档读数以正文为基：派发时快照，轮末对当前文件。** 每次派发把本轮绑定的文档正文（`frame.doc`）快照进本轮 workspace（`.kairos/cdd/<slug>/…`，已在引擎自己的 ignore 区里）；轮末用「快照 ↔ 当前文件」的文本对比回答三处事实，三处都不再问 git：

- `AdvanceReads#docGrowthOf` = `diff(快照, 当前正文)` 的行数与 `changedLines` —— capsule 的 `doc:` 格与形 ② 的同一个读数；
- `AdvanceReads#docRevisionsOf` =（快照，当前正文）—— 冻结块输出检查的两个面；
- `AdvanceReads#touchedDoc` = 快照 ≠ 当前正文 —— 绑定的第二状态。

一处机制替掉三处 git 读：文档路径上的 `ls-tree` / `fileAt` / `pathsSince` 调用全部退掉。文本对比用 npm 包 `diff`（仓库 `kpdecker/jsdiff`，`diffLines`）—— 行级 diff、零运行时依赖；结果的形状仍是 `PathDiff`（`added` · `removed` · `changedLines`，新侧 1-based 行号）。

**被排除的两面不进 diff。** 对比的两端先过文档投影 `docs/grammar/doc-body.ts#docBodyOf` —— 与 `doc_hash` / `doc-drift` 同一个正文：开头 YAML 头与 `## Change history` 寄存器被剔掉（今天 git 版 growth 比的是原文全文，只改寄存器也算「文档动了」，而身份摘要并没有动 —— 同一个文档两个「移动」的定义）。所以 `doc:` 格、`doc_hash`、冻结块三个面说的是同一个切片。`changedLines` 回报前映回**原文的 1-based 行号**（`AdvanceReads#reachOf` 拿它与原文的 `ReferenceTable.spansOf(docText(frame))` 行号对位）。

**D2 · 跟踪与不跟踪，行为统一。** 判据只看文档正文的事实，不看任何「是否被跟踪」。`Lifecycle#committedWithoutReportOf` 的两形对文档线同一个基：

- 形 ② = 报了 `fixed N > 0` 而本文档的文本移动为 0；
- 形 ① = 日志尾为空（读到了、没有行）而本文档的文本移动不为 0（这一轮动了它的文档却没留下报告）。

非文档线（wave / 代码轮）保持今天的操作数（组基线上的提交数）不变。

**D3 · 未提交的编辑与提交的编辑一个读数。** 因为读的是正文：已跟踪文档里「编辑了但没提交」的轮次，`doc:` 格测得到移动；冻结块检查也看得到变化（把今天的盲点关掉）。未提交这一事实由下一跳的 `tree-clean` 判（与今天一样：脏树被拒），不进 `doc:` 的读数。

**D4 · ignore 标记归消费者。** 引擎不向文档树写任何文件（`.kairos/.gitignore` 是引擎自有区的 keep-out 标记，`docs/kairos/` 不是）。要让文档不进跟踪，消费仓自己加 ignore 入口（`.gitignore` 里的 `docs/kairos/` 或 `.git/info/exclude`）；`tree-clean` 语义不变（未 ignore 的未跟踪文件计数为脏）。

**D5 · 其余不动。** `doc_hash` / `doc-drift`、slug 扫描、读面、ledger、`tree-clean`、代码仓库自己的提交计数（`dispatchBase` 的 sha 只留给代码线的形 ① `commitsSince(groupBase)`）与代码轮的操作数都不在写面内。文档历史不再进 git 是消费者的选择与代价（引擎不读文档历史）。

**D6 · `simple-git` 退役。** D1 之后 `GitClient` 的七种读法有三种退役（`diffOf` · `pathsSince` · `fileAt`），`topLevel` 只有测试调用；剩下的三条生产读各是一条 git 命令 —— `isClean`（`git status --porcelain`，`tree-clean` 闸）· `head`（`git rev-parse HEAD`，`dispatchBase`）· `commitsSince`（`git log … base..HEAD`，代码线形 ①）。三条改走已有依赖 `execa`（`^10.2.1`），`simple-git` 从 `packages/cdd-engine/package.json#dependencies` 移除；三分约定（可读空值 / 读不出 / 空）与 fail-open 边界不变，`env/vcs/git.ts` 仍是唯一一处 git 接缝。

**D7 · 基线坐标是派发快照，不是提交 sha —— 文档 diff 不读 git log、不读 commit sha。** `docGrowthOf(frame, base)` / `docRevisionsOf(frame, base)` 的 `base` 参数今天是一个提交 sha（轮次记录里的 `dispatchBase`）。只要 diff 还按 sha 取基线，它就仍绑在 git 的提交图谱上（未跟踪时那份 sha 甚至两轮不动）。所以基线的坐标是**那次派发的快照**：

- **每轮派发留一份，按派发身份命名（轮次的 line / cycle / attempt，轮次记录里已有），不按 HEAD sha 命名** —— 文档不进跟踪时两轮之间 HEAD 不变，按 sha 命名会互相覆盖；快照活在 `.kairos/cdd/<slug>/…` workspace 里，不覆盖、不清理（`reach:` 要读上前一轮的）。
- **`base` 参数就是快照坐标，不是 sha**：`docGrowthOf` / `docRevisionsOf` 只认快照坐标；`AdvanceReads#earlierBaseOf` 答上一轮记录的**快照坐标**（不再是 `dispatchBase`）；哪一份基线的快照由派发身份解开 —— 文档读数处处不出现提交 sha。`dispatchBase`（HEAD sha）只留给代码仓库自己的提交计数（`commitsSince(groupBase)`，wave / 代码线的形 ①），文档路径不读它。
- **两个读者拿的是不同的基线**：本轮自己的 `docGrowthOf` / `docRevisionsOf` 解到**本轮**派发快照；wave brief 的 `reach:` 段（`AdvanceReads#reachOf`）解到**上一轮**派发快照 —— 范围仍是「上一轮基线 → 现在」。快照缺失 / 不可读各自答声明的 `absent` / `unreadable`，不静默折零。
- **wave 线的快照就是计划正文。** wave 派发（`--plan` 命名）的 `frame.doc` 就是计划（`run/advance/frame.ts#Frame#judgedDocOf`），快照取计划正文（过 `docBodyOf`）；brief 的 `reviewed`（task-only 投影 `taskBody(text, blocks, tasks)`）是一次投影 + 摘要绑定，不是 diff，不变；`doc:` 格、`reach:` 段、冻结块检查读的是同一份计划快照。
- **冻结块的两个版本就是（本轮快照，当前正文）。** `frozenSetOf`（计划类型且由计划正文 + 账本 wave 行派生）与 `FACE_ROWS` 的 `planFreeze` 面集都不变；`#frozenViolationsOf` 的两个版本不再来自提交 —— 未提交也能改冻结块现在一样查到（A3）。

## Acceptance

- **A1 · 未跟踪文档根下三处读数量得到** —— 夹具仓：文档根被消费者自己的 ignore 标记罩住（`docs/kairos/**` 不进跟踪），派发一轮 fix 改文档后，轮末：`doc:` 格是实测的 `range`（非 `absent` / 非 `unreadable`）且 `+added/−removed` 为真；`docRevisionsOf` 给出两个正文；`touchedDoc` 为真。判据锚走生产链（`Lifecycle` 的轮末判定读到的 `DocGrowthRead` / `DocRevisionsRead`），不是测试自己拼读数。

- **A2 · 同一行为，跟踪与否答案相等** —— 两个只差「文档是否被跟踪」的夹具仓，同一轮同样的文档编辑得到同一份胶囊（`doc:` 格与轮状态）与同一个判定（`committedWithoutReportOf` 两形）与同一个 `next:`；判据是一条等式：两份读数逐字节相等。

- **A3 · 未提交的编辑也看得见** —— 已跟踪文档的夹具仓，fix 轮改了文档但未提交：`doc:` 移动实测不为 0（不再是 +0/−0）；冻结块被改时冻结输出检查报 hard `contract-violation`（今天两端同 `HEAD` 会放行）。未提交本身仍由下一跳 `tree-clean` 判。

- **A4 · 两形静默在文档线上同基** —— 形 ①：空日志尾 + 本文档移动 > 0 ⇒ 触（文档被跟踪与不被跟踪两个夹具都触）；形 ②：`fixed N > 0` + 本文档移动 = 0 ⇒ 触（两个夹具都触）。wave / 代码线仍读组基线上的提交数。

- **A5 · 引擎不写文档树；版本** —— 没有任何 `docs/kairos/**` 下的写面；`.kairos/` 内快照随 workspace 一起被 ignore；`@oscaner-skills/cdd-engine` 一条 `minor` changeset；`pnpm run validate` 出口 0。

- **A6 · 文本 diff 的读数与今天一致** —— 同一对文本（改前 / 改后）经新 diff 得到 `PathDiff` 与今天 `GitClient#diffOf` 对同一对文本给出的 `added` · `removed` · `changedLines` 逐项相等（纯删除取洞所落的行；新侧 1-based）。

- **A7 · `simple-git` 退役** —— `packages/cdd-engine/src/**` 零 `simple-git` import；`package.json#dependencies` 有 `diff` 无 `simple-git`；剩下三条 git 读（`isClean` · `head` · `commitsSince`）的三分答案（可读空值 / 读不出 / 空）各有夹具，且边界仍 fail-open 不抛。

- **A8 · 被排除的两面不算移动；行号映回原文** —— 只改开头 YAML 头或 `## Change history` 寄存器的文本对：`diff(snapshot, 当前正文)` 为 `+0/−0`（移动 0，且 `doc_hash` 同一份）；改正文时 `changedLines` 是**原文文件的 1-based 行号**（头与寄存器剔除后错位的行要映回去，拿 `#reachOf` 的原文 `spansOf` 对位验证）。

- **A9 · 基线坐标是快照，不是 sha** —— 夹具：两轮共享同一 HEAD（文档不进跟踪时必然如此，代码也无提交）而文档各自改了。第二轮：`#reachOf` 的基线（`#earlierBaseOf` 答的是一个快照坐标，不是 sha）解到上一轮派发的快照 → `reach:` 量到「上一轮基线 → 现在」的差（不为零）；本轮 `docRevisionsOf` 的两个版本是本轮快照与当前正文（不是上一轮的）；冻结块在该轮被改（即便未提交）时报 hard `contract-violation`。另：文档读数的调用链上零 `commitsSince` / `pathsSince` / 提交 sha。

## Rejected approaches

| 驳回 | 理由 |
|---|---|
| 不改，文档必须被跟踪 | `#682` 问的是「有没有一种改法让它退掉」；正文为基的读数证明了有 —— 而且它同时关掉「未提交编辑看不见」这个与跟踪无关的盲点 |
| 只把「未跟踪」显式化（`unreadable` 变成声明读数） | 换壳不换基：`doc:` 永远测不到、冻结检查永远默默过；判据仍依赖跟踪 |
| 跟踪时走 git、未跟踪时退回快照（两路并存） | 两路必然分叉：同一轮「编辑未提交」在跟踪仓记 `contract-violation`、在未跟踪仓不记；「是否被跟踪」本身成了判据，正是本期要退掉的前提 |
| 引擎在文档根写 `.gitignore`（`*`） | 引擎向用户的文档树写文件；`.kairos/.gitignore` 是引擎自有区的 keep-out 标记，文档根不归引擎写。ignore 入口归消费者（D4） |
| 可配置 docs root / 树外存储 | 是「路径」与「存储」的另一个问题，不是「跟踪」；本期只回答跟踪（issue 问题 2 的 (a)） |
| 正文也改从 git 读（`git show HEAD:path`） | 把读面也绑到跟踪上，且照样看不见未提交的编辑 —— 方向相反 |
| npm 包 `jsdiff` 或 `fast-diff` 作 diff 库 | 前者是另一个无关的包（`diff objects`，v1.1.1，2022 后未更新；`kpdecker/jsdiff` 的发布名是 `diff`）；后者是字符级、最后更新 2023 —— 行级与行号仍要自己叠一层 |
| 不引依赖：`git diff --no-index` 跑临时文件 | 写临时文件、靠子进程，且把 git 留在正要与它脱钩的文档记账路径上；`diff` 零运行时依赖，形状仍是 `PathDiff` |
| 快照按 HEAD sha 命名 / 只留一份「当前基线」 | 文档不进跟踪时两轮共享同一个 HEAD：按 sha 命名会以后盖前，`#reachOf` 的上一轮基线解不到；只留一份会把 wave brief 的上一轮基线与本轮基线混成一份 |

## Constraints

- **快照住在引擎自己的 workspace**：`.kairos/cdd/<slug>/…`（已被 `.kairos/.gitignore` 罩住）；不向 `docs/kairos/**` 写任何文件。
- **基线可解**：每一份被记录过的文档基线都是一个快照坐标（派发身份），能解到那次派发的快照；不由 HEAD sha 代名，文档 diff 不读 git log / commit sha。
- **读面不改**：`doc_hash` / `doc-drift` / slug 扫描 / 正文读入口。
- **一律正文为基**：三处文档读数与文档线的两形静默都不看「是否被跟踪」，也不看提交。
- **不造新词**：`doc:` 格、`contract-violation`、`committed without a report` 的行与词不变。
- **依赖表**：加一条 `diff`（`kpdecker/jsdiff`）· 去一条 `simple-git`；其余依赖不动。
- **版本级**：`@oscaner-skills/cdd-engine` 一条 `minor`；方法论契约不变。
- **陈述条件，放置归计划**：快照文件的名字与落点、文本 diff 的做法、具体方法签名归计划 —— 那里读得到树。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-16 | 初稿：诊断收成「记账把轮次对文档做的事量成了提交区间」· D1 派发快照为基、三处读数据此 · D2 文档线两形静默同基、跟踪与否一视同仁 · D3 未提交编辑也看得见 · D4 ignore 归消费者 · D5 其余不动 · A1–A5 · 六条驳回 | kang |
| v0.2 | 2026-12-16 | 设计会话回填：D1 点名文本 diff 用 npm 包 `diff`（`kpdecker/jsdiff`）· 新增 D6 `simple-git` 退役（剩三条读走 `execa`）· 新增 A6 读数与今天一致 · A7 退役 · 驳回加两行 · 约束加依赖表 | kang |
| v0.3 | 2026-12-16 | 回填：D1 增「被排除的两面不进 diff」（两端先过 `docBodyOf`，与 `doc_hash` 同一切片；`changedLines` 映回原文 1-based 行号供 `#reachOf` 对位）· 新增 A8 | kang |
| v0.4 | 2026-12-16 | 回填：D7 基线是派发快照（按派发保留、不按 HEAD sha 命名；wave brief `reach:` 解上一轮基线；`reviewed` 投影不变；冻结块两版 = 本轮快照与当前正文）· 新增 A9 · 驳回加「按 sha 命名」一行 · 约束加「基线可解」 | kang |
| v0.5 | 2026-12-16 | 回填：D7 收紧为「基线坐标是快照坐标，不是提交 sha —— 文档 diff 不读 git log / 不读 commit sha」（`base` 只认快照坐标、`earlierBaseOf` 答快照坐标、`dispatchBase` 只留给代码线的提交计数）· A9 加「零 commitsSince / pathsSince / 提交 sha」 · D5 限定 dispatchBase 归属 · 约束「基线可解」改写 | kang |
