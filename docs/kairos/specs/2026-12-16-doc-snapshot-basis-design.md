---
title: '文档记账不再看 git：三处文档读数以派发快照为基，跟踪与否一视同仁'
doc-type: single-spec
date: 2026-12-16
slug: '2026-12-16-doc-snapshot-basis'
author: 'kang'
issues: '#682'
---

## Background & root cause

`#682` 的问题是「如何让 cdd-engine 不再要求 `docs/kairos/**` 必须进 git 跟踪」。缺口必须收成一句话：**读面必须零 git 依赖，而记账面不得把「轮次对文档做了什么」量成 git 提交区间的差，必须量文档正文自己的事实。**

- **读面必须零 git 依赖**：正文、slug、`doc_hash`、`doc-drift` 都必须从文件系统读；`doc_hash` 的记录摘要按记录基准（新记录 sha1；读取按摘要宽度识别 sha1 / sha256），输入是文档投影正文（`docBodyOf`）。
- **记账面的三处文档读数必须只从正文得出**：`docGrowthOf`（capsule 的 `doc: +x/−y` 与 `committedWithoutReportOf` 形 ②）、`touchedDoc`（`#bindReviewed` 的第二状态）、`docRevisionsOf`（冻结块的两个版本）。基线以正文为基、不来自 git 提交：文档未跟踪时读数不得消失或恒为假，冻结检查也不得默默通过。
- **同源的一处**：形 ①（空日志尾 + `groupCommits > 0`）若在文档线上要求提交数存在，文档未被跟踪时这一形永不触。
- **与跟踪无关的盲点必须关闭**：已跟踪但未提交的文档编辑必须同样计入移动，冻结块检查必须同样看得到变化。
- **`tree-clean`** 语义不变：未跟踪且未 ignore 的文档判脏，被 ignore 的判净（与 `.kairos/` 同一机制）。

根因：**「轮次对文档做了什么」必须从文档自己的正文上量，而不是从 git 提交区间上量。** 换成正文为基，跟踪与否就不再进入判据；三处读数随之对跟踪与不跟踪给同一个答案。

## Design decisions

**D1 · 文档读数以正文为基：派发时快照，轮末对当前文件。** 每次派发必须把本轮绑定的文档正文快照进本轮 workspace（`.kairos/cdd/<slug>/…`，已在引擎自己的 ignore 区里）；轮末必须用「快照 ↔ 当前文件」的文本对比回答三处事实，三处都不问 git：

- `docGrowthOf` = `diff(快照, 当前正文)` 的行数与 `changedLines` —— capsule 的 `doc:` 格与形 ② 的同一个读数；
- `docRevisionsOf` =（快照，当前正文）—— 冻结块输出检查的两个面；
- `touchedDoc` = 快照 ≠ 当前正文 —— 绑定的第二状态；它解到**本轮**派发快照坐标，快照缺失 / 不可读时答声明的未测值 `null`（不折成 `false` / `true`）—— 它仍让 `#bindReviewed` 保留旧绑定并记 `WRITE_BACK_UNMEASURED` 软观察。

文档路径上的 `ls-tree` / `fileAt` / `pathsSince` 调用必须全部退掉。文本对比必须用 npm 包 `diff`（`kpdecker/jsdiff`，`diffLines`）—— 行级 diff、零运行时依赖；结果形状必须是 `PathDiff`（`added` · `removed` · `changedLines`，新侧 1-based 行号；文件头纯删除（新侧 start 0）归一到第 1 行）。

**被排除的两面不进 diff。** 对比的两端必须先过文档投影 `docBodyOf` —— 与 `doc_hash` / `doc-drift` 同一个正文：开头 YAML 头与 `## Change history` 寄存器被剔掉，否则只改寄存器也算「文档动了」，而身份摘要没有动。所以 `doc:` 格、`doc_hash`、冻结块三个面说同一个切片。`changedLines` 必须在回报前映回**原文的 1-based 行号**（`reachOf` 拿它与原文的 `spansOf` 行号对位）。

**D2 · 跟踪与不跟踪，行为统一。** 判据必须只看文档正文的事实，不看任何「是否被跟踪」。文档线的 `committedWithoutReportOf` 两形同一个基：

- 形 ② = 报了 `fixed N > 0` 而本文档的文本移动为 0；
- 形 ① = 日志尾为空（读到了、没有行）而本文档的文本移动不为 0（这一轮动了它的文档却没留下报告）。

文档线的 completion 事实包不得按提交判：`CompletionFacts#commits` 与 `FIX_ZERO_COMMITS` 软观察只在非文档线（wave / 代码轮）读提交数；文档线「这一轮动没动」由正文移动答（`fixed N > 0` 且移动 0 已是 hard 形 ②）。非文档线（wave / 代码轮）保持今天的操作数（组基线上的提交数）不变。

**D3 · 未提交的编辑与提交的编辑一个读数。** 因为读的是正文：已跟踪文档里「编辑了但没提交」的轮次，`doc:` 格必须测得到移动；冻结块检查必须看得到变化。未提交这一事实由下一跳的 `tree-clean` 判（脏树被拒），不进 `doc:` 的读数。

**D4 · ignore 标记归消费者。** 引擎不得向文档树写任何文件（`.kairos/.gitignore` 是引擎自有区的 keep-out 标记，`docs/kairos/` 不是）。要让文档不进跟踪，消费仓自己加 ignore 入口（`.gitignore` 里的 `docs/kairos/` 或 `.git/info/exclude`）；`tree-clean` 语义不变（未 ignore 的未跟踪文件计数为脏）。

**D5 · 其余不动。** `doc_hash` / `doc-drift`、slug 扫描、读面、ledger、`tree-clean`、代码仓库自己的提交计数与代码轮的操作数都不在写面内。`dispatchBase`（HEAD sha）只服务代码线：implement 的 `CommitsCriterion`、fix 的 `FIX_ZERO_COMMITS`、以及形 ① 的 `groupCommits`（`commitsSince(groupBase)`）；文档读数（`docGrowthOf` / `docRevisionsOf` / `touchedDoc`）的调用链与文档线的 completion 事实包都不读提交、不读 `dispatchBase`。文档历史不再进 git 是消费者的选择与代价（引擎不读文档历史）。

**D6 · `simple-git` 退役。** D1 之后 `GitClient` 的七种读法中三种退役（`diffOf` · `pathsSince` · `fileAt`），`topLevel` 的调用只允许来自测试；剩下的三条生产读各须是一条 git 命令 —— `isClean`（`git status --porcelain`，`tree-clean` 闸）· `head`（`git rev-parse HEAD`，`dispatchBase`）· `commitsSince`（`git log … base..HEAD`，代码线形 ①）。三条必须改走已有依赖 `execa`（`^10.2.1`），`simple-git` 从 `packages/cdd-engine/package.json#dependencies` 移除；答案形状与 fail-open 边界不变（照今天的实现 —— `git.ts` 的注释与 catch 分支：`isClean` 为 boolean、非仓回答 false；`head` 回答 sha 或 null、非仓与无提交回答 null；`commitsSince` 回答列表、缺 base 或不可读回答空表；`isClean` 三例已有夹具，`head` / `commitsSince` 的边界夹具由 A7 新增），不新增三态返回。git **读**接缝（`GitClient`，`env/vcs/git.ts`）保持唯一；`env/paths/root.ts#RepoRoot.of` 的仓库根解析（`git rev-parse --show-toplevel`）仍在 `git.ts` 之外，本期不动。

**D7 · 基线坐标是派发快照，不是提交 sha —— 文档 diff 不读 git log、不读 commit sha。** 文档 diff 的基线不得是一个提交 sha：只要 diff 还按 sha 取基线，它就仍绑在 git 的提交图谱上（文档未跟踪时两轮 HEAD 相同）。所以基线的坐标必须是**那次派发的快照**：

- **每轮派发留一份，按完整派发身份命名（`line` · `op` · `cycle` · `attempt`），并复用 `packages/cdd-engine/src/run/ledger/artifacts.ts#ArtifactIdentity.nameOf` 的既有 `line-op-cycle[-a<attempt>]` 命名规则，不新造命名法** —— `line` 取自账本行键 / frame key，不是轮次记录（轮次记录只有 `op` / `cycle` / `attempt`）。不按 HEAD sha 命名 —— 文档不进跟踪时两轮之间 HEAD 不变，按 sha 命名会互相覆盖；快照必须活在 `.kairos/cdd/<slug>/…` workspace 里，不覆盖、不清理（`reach:` 要读上一轮的）。
- **`base` 参数就是快照坐标，不是 sha**：`docGrowthOf` / `docRevisionsOf` 只认快照坐标；`AdvanceReads#earlierBaseOf` 答上一轮记录的**快照坐标**（不再是 `dispatchBase`）；哪一份基线的快照由派发身份解开 —— 文档读数处处不出现提交 sha。`dispatchBase`（HEAD sha）只服务代码线（见 D5）。
- **两个读者拿的是不同的基线**：本轮自己的 `docGrowthOf` / `docRevisionsOf` 解到**本轮**派发快照；wave brief 的 `reach:` 段（`AdvanceReads#reachOf`）解到**上一轮**派发快照 —— 范围仍是「上一轮基线 → 现在」。快照缺失 / 不可读各自答声明的 `absent` / `unreadable`，不静默折零。
- **wave 线的快照必须就是计划正文。** wave 派发（`--plan` 命名）必须把计划正文作为本轮文档（`frame.doc`）并快照它（过 `docBodyOf`）；brief 的 `reviewed`（task-only 投影 `taskBody(text, blocks, tasks)`）是一次投影 + 摘要绑定，不是 diff，不变；`doc:` 格与 `reach:` 段读的都是计划正文的 `docBodyOf` 快照切片（区别于 brief 的 `reviewed` 的 task-only 投影）—— `doc:` 用本轮快照、`reach:` 用上一轮快照。
- **冻结块检查的前提是 plan 线且冻结集非空（至少一个由已关闭 wave 行派生的冻结块）；wave 线与其余类型不执行冻结检查。** 冻结块的两个版本必须是（本轮快照，当前正文）。`frozenSetOf` 与 `FACE_ROWS` 的 `planFreeze` 面集都不变；`#frozenViolationsOf` 的两个版本不再来自提交 —— 未提交的也必须在改冻结块时查到（A10）。

## Acceptance

- **A1 · 未跟踪文档根下三处读数量得到** —— 夹具仓：文档根被消费者自己的 ignore 标记罩住（`docs/kairos/**` 不进跟踪），派发一轮 fix 改文档后，轮末：`doc:` 格是实测的 `range`（非 `absent` / 非 `unreadable`）且 `+added/−removed` 为真；`docRevisionsOf` 给出两个正文；`touchedDoc` 为真。判据锚走生产链（`Lifecycle` 的轮末判定读到的 `DocGrowthRead` / `DocRevisionsRead`），不是测试自己拼读数。冻结块夹具须取 plan 线且冻结集非空（至少一个由已关闭 wave 行派生的冻结块）。

- **A2 · 同一行为，跟踪与否答案相等** —— 两个只差「文档是否被跟踪」的夹具仓，同一轮同样的文档编辑得到同一份胶囊（`doc:` 格、轮状态与软观察）与同一个判定（`committedWithoutReportOf` 两形，含 `FIX_ZERO_COMMITS` 是否出现）与同一个 `next:`；判据是一条等式：两份读数逐字节相等（含软观察）。

- **A3 · 未提交的编辑也看得见** —— 已跟踪文档的夹具仓，fix 轮改了文档但未提交：`doc:` 移动实测不为 0（不再是 +0/−0）；冻结块在 plan 线且冻结集非空（至少一个由已关闭 wave 行派生的冻结块）的夹具里被改时，冻结输出检查报 hard `contract-violation`。未提交本身仍由下一跳 `tree-clean` 判。

- **A4 · 两形静默在文档线上同基** —— 形 ①：空日志尾 + 本文档移动 > 0 ⇒ 触（文档被跟踪与不被跟踪两个夹具都触）；形 ②：`fixed N > 0` + 本文档移动 = 0 ⇒ 触（两个夹具都触）。wave / 代码线仍读组基线上的提交数。

- **A5 · 引擎不写文档树；版本** —— 没有任何 `docs/kairos/**` 下的写面；`.kairos/` 内快照随 workspace 一起被 ignore；`@oscaner-skills/cdd-engine` 一条 `minor` changeset；`pnpm run validate` 出口 0。

- **A6 · 文本 diff 的读数与今天一致** —— 同一对**已过 `docBodyOf` 投影的正文**（改前 / 改后）经新 diff 得到 `PathDiff`，除两格外与今天 `GitClient#diffOf` 对同一对投影正文给出的 `added` · `removed` · `changedLines` 逐项相等：一是「文件头纯删除」（纯删除取洞所落的行；新侧 1-based；新侧 start 0 由规则归一到第 1 行 —— 今天答 0、新规则答 1，该格由规则显式定义），二是被排除的两面（开头 YAML 头与 `## Change history`）不计移动（由 A8 定义）。

- **A7 · `simple-git` 退役** —— `packages/cdd-engine/src/**` 零 `simple-git` import；`package.json#dependencies` 有 `diff` 无 `simple-git`；剩下三条 git 读（`isClean` · `head` · `commitsSince`）的答案形状与 fail-open 边界各有夹具（true/false 与非仓 false · sha/null 与无提交 null · 列表与缺 base / 不可读空表），且边界仍 fail-open 不抛。

- **A8 · 被排除的两面不算移动；行号映回原文** —— 只改开头 YAML 头或 `## Change history` 寄存器的文本对：`diff(snapshot, 当前正文)` 为 `+0/−0`（移动 0，且 `doc_hash` 同一份）；改正文时 `changedLines` 是**原文文件的 1-based 行号**（头与寄存器剔除后错位的行要映回去，拿 `#reachOf` 的原文 `spansOf` 对位验证）。

- **A9 · 基线坐标是快照，不是 sha（wave 线）** —— wave 线夹具：两轮共享同一 HEAD（文档不进跟踪时必然如此，代码也无提交）而文档各自改了。第二轮：`#reachOf` 的基线（`#earlierBaseOf` 答的是一个快照坐标，不是 sha）解到上一轮派发的快照 → `reach:` 量到「上一轮基线 → 现在」的差（不为零）；本轮 `docRevisionsOf` 的两个版本是本轮快照与当前正文（不是上一轮的）。另：文档读数的调用链上零 `commitsSince` / `pathsSince` / 提交 sha。

- **A10 · 冻结块检查在 plan 线上报 hard contract-violation** —— plan 线夹具（至少一个由已关闭 wave 行派生的冻结块）：本轮快照与该轮改后正文相比冻结块被改时，即便未提交也报 hard `contract-violation`；wave 线不执行冻结检查、不报此违例。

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
| 快照名只写 `line` · `cycle` · `attempt` | 同一线 review cycle 1 与 fix cycle 1 会撞名互相覆盖；派发身份含 `op`，且既有 `ArtifactIdentity.nameOf` 已定 `line-op-cycle[-a<attempt>]` |

## Constraints

- **快照住在引擎自己的 workspace**：`.kairos/cdd/<slug>/…`（已被 `.kairos/.gitignore` 罩住）；不向 `docs/kairos/**` 写任何文件。
- **基线可解**：每一份被记录过的文档基线都是一个完整派发身份的快照坐标（`line` · `op` · `cycle` · `attempt`，按 `ArtifactIdentity.nameOf` 规则），能解到那次派发的快照；不由 HEAD sha 代名，文档 diff 不读 git log / commit sha。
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
| v0.6 | 2026-12-16 | 评审回填：快照名改为完整派发身份（`line` · `op` · `cycle` · `attempt`，复用 `ArtifactIdentity.nameOf`，`line` 取自账本行键 / frame key）· D6 与 A7 改述答案形状与 fail-open 边界、删三分说法 · D6 收窄 git 读接缝并点名 `RepoRoot.of` · 背景 `doc_hash` 基准改写（新记录 sha1，按宽度识别）· A6 定义文件头纯删除归一到第 1 行 · D2 / D5 / A2 收口文档线 completion 事实包不读提交、含软观察 · D7 冻结检查前提写明 plan 线且冻结集非空，A3 / A9 夹具拆出 A10 · 全文改条件句 | kang |
| v0.7 | 2026-12-16 | 评审回填：A6 文本对限定为已过 `docBodyOf` 投影的正文，与 `diffOf` 的差异写成两格（文件头纯删除归一 + 被排除两面不计移动）· D7 改述 `doc:` 与 `reach:` 读同一份计划正文快照切片（本轮 / 上一轮不同基线）· D1 补 `touchedDoc` 坐标与缺失/不可读答 `null` · D6 改「照今天的实现」并写明夹具现状 · Background / D3 / A3 现在时机制句改为条件 | kang |
