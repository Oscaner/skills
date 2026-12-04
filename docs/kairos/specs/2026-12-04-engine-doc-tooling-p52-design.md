---
title: P52 — 循环纪律的归属（四条纪律上到每个 next-loop · 接管改判活性并改名 `--cutover`）
doc-type: phase-spec
date: 2026-12-04
slug: 2026-12-04-engine-doc-tooling-p52-design
program: 2026-10-10-engine-doc-tooling
author: "[human] · Claude Opus 5 (1M context)（kairos:cdd-design · grilling 裁定落文档）"
---

## Design

本相位只做两件事，而它们同形：**一条纪律或一个标志，承诺了一件它到不了的事。**

接管旗标（本相位把它改名为 `--cutover`）的说明书说「接住死掉的持有者」，而接管这条路在树上已经存在，断的是一根线 —— 派发组占位选项时不把已算出的授权送进去，于是清 carrier 的那一步永不执行，锁只能等 proper-lockfile 的十二小时。「后端派发」这条纪律只写了义务、没写**代价** —— 于是它被当成风格：同步跑一次 `review` 不是「慢一点」，是**被 abort**，而一次 abort 留下一条 in-flight 记录，挡住下一次派发。

第二件不是新题目。它是同一段散文（六份 skill 各一份）缺了那半句后果 —— 与接管断了一根线，是同一个病：**承诺与它落点的线之间断了一节。**

本相位**不做**第三件事，尽管它看起来属于同一族：「中断之后手工清哪三样残留」。那条因果是反的 —— 手工清之所以发生，是因为接管走不通；走得通的时候，编排者根本不会想到去手工清。**症状不是纪律**，修好因，症状自然消失。（既有的那三句「半成品工作树怎么处置」不在其中：它们说的是工作树，不由接管修，见 §5.1。）

### 1. 引擎：接管必须穿过锁 carrier
#### 1.1 W1 之前的那几个面

本节记的是本相位开工那一刻的树（W1 交付之前），不是交付之后的树：下面每一句都以那一刻为时态，节末那句才是交付之后的真形。

- 实测（W1 之前，不是读代码推的）：`dry-run + --recover` **过** —— gate 层的 `--recover` 是有效的；`真派发 + --recover` **拒** —— 拒语是 `held`，念的是已死的 pid，而同一份输出的 checked 行写 `stale holder`。这条拒语出自**真派发**那条路径（`surface/index.ts`）：`Cli.#reportHeld` 与 `Cli.#writeStructureBlocked` 都填 `IN_FLIGHT.held`，随后 `Cli.#writeChecked` 印 `in-flight: stale holder — … (re-run with --recover …)`。同一份输出里两句相反的话，来自**两次读**：拒语取占位自己被拒那一刻的那次读（`Lifecycle.#dispatch` 在 occupancy 答 `held` 之后重读 `InFlight.inspect`），checked 行取门的那次读（`Lifecycle.advance` 开头的那次 `InFlight.inspect`）—— 矛盾来自拒语的无条件，不是两个来源两个答案。
- **占位面**：接管在树上已经存在。`InFlight.acquire`（`run/dispatch/inflight.ts`）读它自己的内联形参 `{ readonly recover?: boolean }`，它读的那句注释写在 `OccupyOptions.recover` 上（「the explicit takeover, threaded from the gate's authorization」），`InFlight.occupy` 把同一个选项对象递下去 —— 为真时先跑 `InFlight.#takeOverStale()`（那里 `Lock.discardCarrier()` 清 carrier、并删掉那条陈旧记录），然后才取锁。W1 之前断线在一处：`Lifecycle.#dispatch`（`run/advance/lifecycle.ts`）组出的 options 只有 `{ ending }`，而 `occupy` 全仓只有这一个调用点 —— 于是那个 option 恒为 undefined，`#takeOverStale()` 永不执行，`Lock.acquire()` 撞上死持有者留下的 carrier 答 `held`。
- **授权面**：`Authority.takeover`（`run/gate/authority.ts`）的三条腿里，腿 ①（`aborted`）判的正是「in-flight gate 放行 ∧ 记录读成陈旧」，与 gate 的 `in-flight` 行同一个事实。它在 `Lifecycle.advance` 里算出来，却只用 `kind === "blocked"` 那一个分支 —— W1 之前 `aborted` 这个结果被丢掉。
- **锁面**：`Lock.acquire()` 没有 recovery 输入（`stale: 12h` · `update: 60s` · `retries: 0`，一次尝试）。carrier 的清除属于 `Lock.discardCarrier()`（`env/process/lock.ts`）—— 全文件唯一的那次 `rmSync(Lock.carrierOf(target))`，带两条 `Lock.release()` 没有的规矩：本实例持锁时拒清（句柄非空即早退），以及失败即放行。`Lock.release()` 只取句柄、`await unlock()`。在取锁路径上抄第二份 `rmSync` 会绕过这两条规矩 —— 尤其那条守卫：它挡的正是「把自己正持着的 carrier 删掉」。
- **词表面**：W1 之前 `Preview.heldBlock`（`surface/render/preview.ts`）用**同一个** `InFlightState` 印两行 —— `lock:` 行经 `inFlightLock(state.record)` → `IN_FLIGHT.lockHeld` **无条件**印记录里的 pid，下一行 `inFlightTakeoverHint(state.targetGone)` → `IN_FLIGHT.stealable` 说持有者已经不在。判活性的只有第二行；矛盾来自第一行的无条件，不是两个来源两个答案。
- **真形（W1 之后）**：接管授权随 `occupy` 送进 `InFlight.#takeOverStale()`（`Lifecycle.#dispatch` 组 options 时带上那份授权）；被杀的尝试不入轮，它的次数记在 `harnessAbortCount` 上；记录读成死时预览**不出** `lock:` 行、也不出接管提示行 —— 那个状态只由 `checked:` 的 `in-flight:` 行承载，可达的那一处真派发拒面（occupancy 的 hold）经 `Cli.#deadHolderReport` 印那一行本来就有的 stale 词（结构腿那条分支今天到不了，见 §1.5）。

#### 1.2 决策：接管改判活性，旗标改名为 `--cutover`

- **授权按「不是活着的持有者」。** 裁定之前 `AdvanceReads.stale()` 要求记录与本轮的四条身份全等（`slug` · `phase` · `cycle` · `attempt`），于是接管只认**同一条命令同一轮**的记录 —— 任何别轮留下的死记录永久占树，而它占着的理由与「持有者还活着」毫无关系。裁定：授权只看**记录读不读成「活着的持有者」**，不看它点的是哪一轮。**真形（W1 之后 · `85cde123` 已落地）**：`stale()` 已从 `run/advance/reads.ts` 消失，那一问拆成 `takeable()`（供授权）与 `namesThisRound()`（供计数）—— 四条身份判据于是只剩后者一个读者，前者只读记录的活性。
- **授权的三格与接管本来就有的三个收尾对齐。** `InFlight.#takeOverStale()` 今天已经认三个收尾：记录读成**死**（`dead`）· 记录**不可读**而 carrier 还在（`swept`）· **没有记录而 carrier 还在**（`swept`）。三者都可接管，因为三者说的是同一件事 —— 有一个陈旧的站位，而没有活着的持有者。没有记录也没有 carrier 时没有可接管的东西，接管请求照旧落 double-gap 那句「nothing to take over」。
- **实测（改名前一刻的字节）。** 夹具：`.kairos/cdd/in-flight.json` 站着一条点名**别轮**的死记录（`phase: review` · `cycle: 4` · `attempt: 1`，`pid` 取一个不存在的进程，夹具里写的是 `999999`）。复跑条件：工作树干净，那条夹具记录是树上唯一的 in-flight 记录。命令 `cdd implement --tasks 5 --recover --plan docs/kairos/plans/2026-12-04-engine-doc-tooling-p52.md` 的输出头两段逐字是 `cdd implement: cannot dispatch --recover — nothing to take over · nothing to reopen` 与 checked 面上的 `in-flight: stale holder — pid 999999 (re-run with --recover to take over)`（其余是既有的 checked 行：`tree-clean` · `graph` · `plan-ledger` 及其后的规则行）。同一份输出里两句相反的话：拒语说没有可接管的，`checked:` 行请消费者带旗标重跑去接管，而那条记录**谁也接管不了** —— 它不点名本轮，腿①读 `AdvanceReads.stale()` 答 `false`。
- **不可读记录那一格同样拿不到授权。** 一条不可读的 `in-flight.json` 加一个 `in-flight.json.lock/` 目录：带旗标时 gate 是放行的（`PreFlight` 的 in-flight 拒面只在无旗标时才拒 corrupt-locked），而裁定之前腿①答 `false`（`stale()` 要求记录读成 `held`），消费者于是拿到同一句「nothing to take over」—— 而 `InFlight.#takeOverStale()` 本来会在旗标下清掉 carrier 与记录。**真形（W1 之后 · `85cde123` 已落地）**：`takeable()` 对 `corrupt` 答 `true`，腿①成立，清 carrier 与记录那一步于是执行。
- **旗标改名 `--cutover`。** 名字要说出新语义：不是「恢复某个特定轮次」，是「把这条占位切过来」。旧拼法只在记录与历史文档里保留原样（它们是历史陈述，不是活指针）；本文里它剩下的每一处都是历史引用，扫描集与豁免集写在验收的 `名字` 一行。
- **身份降级。** 四条身份只回答**一个问题**：这次接管算不算本轮的 abort —— 它只决定 `harnessAbortCount`（是 ⇒ 加一；否 ⇒ 只接管、不计数），不决定入账（被杀的尝试没有行，§2.2）。它也不参与授权，于是随占位的选项进去的是两个具名输入：`authorized`（能否接管，即上面那条活性判据的答案）与 `booksAbort`（这次接管算不算本轮的 abort，即 `namesThisRound()` 的答案）；`InFlight` 只用前者决定接管、只用后者决定计数。一个布尔两头兼用会让「接管了别轮的死记录」也记一次 abort —— 账本从此把一次切占位记成一次本轮的尝试被杀。
- **活持有者的拒语只报「谁挡着」。** 活持有者的拒绝要能给消费者做判断：挡住它的那条命令、那个轮次、那个 slug，外加**判活性所需的事实** —— `IN_FLIGHT.held` 的 pid 与 startedAt 两格（模板里还有 uptime），不带任何关于能否接管的承诺；模板的既有格因此一格不缩。消费者据此**自己看它还活不活**；已死则 `--cutover` 直接接管。死记录那一句可以给出下一步（`re-run with --cutover to take over`）—— 那是事实之后的建议，不是对能否接管的承诺。轮次是 `cycle` 与 `attempt` 两格，而记录可能不点名任何轮次（两格皆 `null`）—— 那一格印声明过的缺省词 `none`（与 `wave: none` 同一族），不印 `null`。gate 结构腿的拒面读的是 `InFlightReading` 投影，所以这两格先进投影（`AdvanceReads.#inflightOf` 填，`run/gate/preflight.ts` 声明），否则只改词表的实现者在结构腿那一面拿不到轮次。
- 落点：`Lifecycle.#dispatch` 把活性授权与 `namesThisRound()` 的答案分别作为 `authorized` / `booksAbort` 送进 `occupy`；`Authority` 的腿①改成「记录不读成活着的持有者」而非「记录点名本轮」；`reads.ts` 把 `stale()` 拆成两问（`takeable()` 供授权 —— 记录读成死 · 记录不可读 · 无记录而 carrier 在，三格共同的形态是「有陈旧站位、没有活着的持有者」；`namesThisRound()` 供计数）；`InFlight.acquire` 只看 `authorized` 决定接管、只在接管落到 `dead` 且 `booksAbort` 时写 `#aborts()`（两格同真才是「本轮的尝试被杀」那一种）；`InFlightState` 的 `absent` 臂补一格 `locked`（carrier 在不在），由 `InFlight.inspect()` 填，判据读者是 `takeable()` —— 没有这一格，「无记录而 carrier 在」只剩「没有可接管的」一个形态；这一格同时进 gate 的投影 —— `InFlightReading` 的 `absent` 臂也带 `locked`，由 `AdvanceReads.#inflightOf` 从 `InFlightState` 投出：carrier 是已经存在的事实，投影里多一个事实（carrier 在不在）、词表多一个词（§5.3），而少了它，`checked:` 的 `in-flight:` 行只能对「无记录而 carrier 在」答 free，与同一份输出里紧跟着的拒语说相反的话（§1.5）；gate 对 absent 一律放行（`PreFlight.#inFlightRefusal` 的 absent 支答 null —— 它判不了这一格，也不该判，拒在占位），carrier 这一件由 `checked:` 行与占位的拒语一起说出；投影另补 `cycle` / `attempt` 两格，落在**持有者的 `held` 臂**上（同一个投影点从 `state.record` 填），否则只改词表的实现者在 gate 结构腿那一面拿不到轮次；`declare.ts` 的旗标改名；`words.ts` 的拒语改成「谁挡着」，并把词表里每一处旧拼法换成新拼法（`inFlight.held` 的轮次格 · `inFlight.stealable` · `inFlight.targetGone.takeover` · `inFlight.corruptLocked` · `inFlight.corruptUnlocked` · `checked.inFlight.stale` · `refusal.doubleGap`）；`Run.previewOf` 的预览路由多一格条件 —— 读面是 `carrier-only` 时走 held 面，于是 `would record:` 在这一格不印（§2.2 说的那条例外）。

#### 1.3 不动的那一条

- 活着的持有者，无论带不带 `--cutover`，一律拒绝。这条今天有臂（`gate.test.ts`「never crosses a live holder, whatever the flag says」），本相位不许它变。它与 §1.2 的授权是同一条边界的两侧：判的是记录的活性，不是旗标。
- `stale: 12h` 不许调小当作修复 —— 那是把窗口缩短，不是把路接上。

#### 1.4 为什么不在 gate 里清

- 窄的事实先摆正：`PreFlight.#refuse`（`run/gate/preflight.ts`）不写 ledger 单元 —— 那句注释说的正是这一件，并且把它写成机制而不是习惯（「nothing in this method writes a ledger cell, which is the mechanical form of "a refusal books no round"」）。这不是「gate 面不写文件」：gate 面有它自己唯一的副作用，`PreFlight.settle` 把被拒的 verdict 交给 `Refusal.write`（`run/gate/refusal.ts`），落一份 JSON 拒记录。
- 真的那条理由是所有权：carrier 是文件系统的事实，拥有它的对象是 `Lock`，清除它的唯一入口 `Lock.discardCarrier()`（`env/process/lock.ts`）带着 `Lock.release()` 没有的两条规矩 —— 本实例持锁时拒清、失败即放行。由 gate 再抄一份 `rmSync`，问题不是「只读面变成写者」，是 carrier 有了第二个主人，那两条规矩被绕过。

#### 1.5 同一个事实，读不止一次，答案必须一致

- 一个事实一个答案：记录读成**活着**时，预览的 `lock:` 行印持有者身份句（`IN_FLIGHT.lockHeld`），真派发的 `held` 拒面印 `IN_FLIGHT.held`。记录读成**死**时，每一面都只说那一句它在自己那一刻能说的话，谁也不念一个已死 pid 的持有者身份：预览**不出** `lock:` 行、也**不出**接管提示行（`inFlightTakeoverHint` 那句与 stale 词说的是同一件事，同一句印在两行里正是本相位要消的那对重复），该状态只由 `checked:` 的 `in-flight:` 行承载，在整份预览输出里恰出现一次；记录**缺席**而 carrier 在时同一条规矩 —— 没有持有者就没有身份行，预览在这一格也不出 `lock:` 行，它的状态只由 `checked:` 的 `carrier-only` 行承载（该格的路由见 §2.2）；可达的真派发拒面只有一处 —— occupancy 的 hold —— 它与预览的 held 块印那一行本来就有的 `stale` 状态词，两处同义，目标事实缺失时走 `IN_FLIGHT.targetGone` 的第四态。结构腿那一条是死支，按事实记下而不计入本式：`reason: "held"` 只由 `PreFlight.#inFlightRefusal` 产出且只挂 `gate: "in-flight"`，而 `Lifecycle.#refused` 对它答 `{ kind: "held" }`、从不答 blocked，所以 `Cli.#writeStructureBlocked` 的 `reason === "held"` 分支没有生产输入；按同一判据改它只是为了将来。
- 一个作者，各面各读一次：判活性的只有 `InFlight.inspect`（`run/dispatch/inflight.ts`）产出的那一份 `InFlightState`，没有第二个作者 —— 而这份状态被读**不止一次**，每次读的都是同一份记录：门在 `Lifecycle.advance` 开头读一次，占位在 `Lifecycle.#dispatch` 收到 `held` 之后重读一次（被拒的那一次因此报出被拒那一刻站着的记录），`InFlight.acquire` 在取锁失败时自己也重读一次（注释：「so the refusal names a holder instead of a mystery lock」）。
- 三处选字点：预览经 `Preview#heldBlock` 在 `InFlightState` 上选字（活态印 `lock:` 行，死态不印）；占位自己的 hold 经 `Cli.#heldReport` 在同一份 `InFlightState` 上选字；gate 的拒面经 `Cli.#heldReportOf` 在 `InFlightReading` 投影上选字（`run/gate/preflight.ts` 的类型；投影点 `AdvanceReads.#inflightOf` 在 `run/advance/reads.ts`，从那同一份状态投出；`Cli.#writeStructureBlocked` 只把它印出来）。每一处选的都是同一对 `alive` / `targetGone` 事实 —— 同一个事实被读不止一次，而两次读必须给出同一个答案。
- 要保的不是「只读一次」，是「每个面读它自己那一刻的状态，且每次读都出自那个作者」：把它们合并成一次读，被拒的那一面就会印出门那一刻的记录，而另一个派发在两次读之间赢得锁、写下自己的记录 —— 拒语于是报出上一个持有者的 pid 与 slug。也不在 `Lock` 上加一个判活性的读 —— 预览根本不取锁，那条读永远答不出「记录已死而 carrier 还在」。
- 要改的只是那几行的选字点：预览的块先在 `InFlightState` 上判死态（死态不印 `lock:` 行、不印提示行）；`Cli.#heldReport` 与 `Cli.#heldReportOf` 的 `inFlightHeld` 填充改为按那份投影的 `alive` / `targetGone` 选字（`Cli.#writeStructureBlocked` 自己一个字段也不填）；死态的 stale 词因此有三个填充点、却只有一个填充器 —— `Words#inFlightStale(pid)`（W1 之前的唯一现成填法是 `RouteRenderer#inFlightWord` 的 private static 分支；W1 之后那个分支只调 `Words#inFlightStale(pid)`）。既有状态词的字节一个也不动，三处印出的仍是模板本来的字节。

### 2. 派发段：两个事实
#### 2.1 代价写进那句义务

- 同步跑一次**派发级**命令（`implement` / `review` / `fix` —— 占住 in-flight 记录的那几个，`surface/commands/declare.ts#CLI_COMMANDS` 里 `CommandScope` 为 `dispatch` 的那三行）的后果不是慢，而是被 abort；而一次 abort 留下一条 in-flight 记录，挡住下一次派发（实测：一次会话三次）。读命令（`board` / `base` / `schema`）与 `init` 的预览不进这句：它们不取锁、不写记录，`--dry-run` 的注脚自己写着 no lock（`run/index.ts#Run.previewOf`），同步跑一秒就结束。
- 写下代价，是因为**只写义务不写代价的纪律会被当作风格违反** —— 今晚违反它的人读得懂那句义务，仍然违反。
- 落点：六份 skill 各自的派发段各写一句，不新增小节。
- **消费者形态**：主语在引擎里由 `CommandScope` 判，但**写进 skill 的是它可观察的形态** —— 三个会占住这棵树的动词（`implement` · `review` · `fix`），以及「读命令与 `--dry-run` 不在此列」。引擎源路径、注册表名、私有方法名不进随包正文：消费者装的是包，他没有 `packages/cdd-engine/src/`。这条是 `AGENTS.md` 的 consumer-surface purity 在派发段上的形态。

#### 2.2 账本写进那句终结契约

- 本相位开工时，那句话已经写着「终结契约 …… never by exit code 0」。它缺的不是**那看什么** —— 终结契约已经说出两个事实（工作树干净、目标动作完成）—— 缺的是这两个事实**记在哪一条行上**：一轮的完成是**它那条线**在账本里的行，不是退出码、也不是 carrier 是否存在。引擎的账本是 `Ledger` 写的那一份文档，板面那一行是它在板上的投影。**真形（波 2 · `703739cd` 已落地）**：派发引擎轮的三份 skill 各带那一句 `end.cause`，不派发的三份不带 —— 正是本节末那段落点分层。
- 触发点是 occupancy 的**返回**，不是「跑起来」：`Lifecycle.#dispatch` 里 `const occupancy = await this.#inflight.occupy(…)` 答 `held` 就提前返回，否则才走 `Lifecycle.#book`；而 `InFlight.occupy` 的异常臂在 `throw raw` 之前只放锁，被 harness abort 杀掉的那一轮什么都不返回。
- 于是账本有两条并列的事实：① occupancy 返回 `ran` 的轮**总是**入账 —— `Ledger.#recordRound` 的唯一调用者 `Lifecycle.#book` 无条件写它，变的从来不是有无，是那条记录的 `end.cause`：`EndedCause`（`run/ledger/ledger.ts`）的闭集，`completed`（child 跑到结束 —— 判断失败也是它）· `child-exit`（child 非零退出）· `spawn-failure`（没能起来）· `over-budget` · `stalled` · `signal`；② 被杀的尝试**没有行** —— 它没有返回，所以 `#book` 从未跑过，它的尝试留在 in-flight 记录里，次数留在 `harnessAbortCount` 上（§1.2）。两条不矛盾，合起来才是下面那句话。
- 于是那句纪律写成：**读那一行的 `end.cause`，不读进程的退出码 —— 有行才读得到；没有行的那一次是被杀，不是入账的反例。** 非零退出不等于这一轮缺席 —— 它是 `child-exit` 那一个 cause，还另外留下一条 hard 行；而干净的退出也不等于它做了工作，`completed` 只说明 child 正常结束。编排者读的是行（它的 verdict 与 end cause），不是退出码、也不是 carrier。
- 行按线分：`surface/render/board.ts` 的头注释把行写成一份分法 —— document 行带该线的 rounds，wave 行带任务范围与 rounds，branch 行带它的状态与 rounds。谁落哪条线由**是否派发引擎轮**定：`cdd-dev` 的 wave 轮落 wave 行，它自己路由的那一轮 branch review 落 branch 行；`cdd-spec-writer` 与 `cdd-plan` 的轮落 document 行；`cdd-design` 的轮由它派出的 writer 落、`cdd-docs-review` 跑的是被派发的那一轮，两份自己都不落行；`cdd-close` 不记任何引擎轮 —— 它在关线之前读的是 base 与工作树的状态，账本上没有它写的那一行。
- 读已记录的轮用 `cdd board --spec <path>`（或 `--plan <path>`）。派发命令（`implement` / `review` / `fix`，`surface/commands/declare.ts#CLI_COMMANDS` 里 `scope: "dispatch"` 的那三行）的 `--dry-run` 印 `would record: <row>.rounds += { op, cycle, attempt }`（`surface/render/preview.ts#Preview.#recordsOf`）—— 例外一种：预览走 held 面时这一行不印，而 `--dry-run` 在这一面选字的路由条件是「gate 是 in-flight **或** 读面是 `carrier-only`」（`run/index.ts#Run.previewOf`）—— 它是「会写」的承诺，树不认这句承诺时它就不该印；`init`（`scope: "preview"`，一次派发也不做）的 `--dry-run` 不记任何账本行，印的是它的步骤表，一步一行 `would run: <argv>`（`surface/render/init.ts#InitRenderer.preview`）。两种都只是预报，不是记录 —— 用处是零成本看将会做什么。
- 落点按是否派发分层：派发引擎轮的三份（`cdd-dev` · `cdd-spec-writer` · `cdd-plan`）各写自己那条线的版本；不派发的三份（`cdd-design` · `cdd-close` · `cdd-docs-review`）不写这条账本句 —— 写进去就是让它们说自己没有的东西。代价那一项仍是六份各一句（§2.1），六份都不是整段复制。

#### 2.3 读法：整份读一次，查询不是首次读

- 一轮的输出**整份读一次，在任何别的命令碰它之前**；此后可以对同一个文件查你需要的那一条。
- **查询不许是首次读。** 它挡的失败形态写出来：**一次被过滤的首次读，正是「这轮根本没跑」藏起来的方式** —— 决策取自剩下的那几行，而那几行永远说得出话。
- 旧的那串禁令（`tail` / `head` / `2>&1 |` / `EXIT=$?`）不再写：它列举的是代理，永远漏一项，而规则被习惯性违反而事实仍成立，说明的是规则写成了不可执行的形状。`EXIT=$?` 防的是「管道之后取退出码」，那属于**命令形态**、不属于读法 —— 六份今天没有别处写它，本相位也不在本段重复。

### 3. 循环：两个条件
#### 3.1 写权的理由

- 本相位开工时，那一句只写着「不得就地改」，住三个面：`cdd-dev` I2 · `cdd-plan` I3 · `cdd-spec-writer` 派发段的 `**Write authority**` 半段；缺的是**为什么**。
- **真形（波 2 · `703739cd` 已落地）**：三份各带一句点引擎的答复，主语各是它自己的文档 —— `cdd-dev` I2 的 `an in-place edit moves the document's digest off the version the review recorded` · `cdd-plan` I3 的同一句、把 `document's` 换成 `plan's` · `cdd-spec-writer` 的 `**Write authority**` 半段里的 `an in-place edit moves the spec's digest …`；三句都收在 `cdd-design` 的 Review Convergence 不变式上。
- 机制只留一个完整的家：`cdd-design` I2 已经载着整条因果 —— 就地改让文档的指纹离开评审记录下来的那一版，引擎答 `doc-drift` 并把同一个面原样递回来，抄近路的代价是一整轮且什么都没改。三份流程**不复述**这条链条，只加一句点引擎的答复：就地改让文档指纹离开那一版，引擎答 `doc-drift` 并把同一个面递回来。后果句留在 `cdd-design` I2，不在三份里各写一遍。
- 落点判据：住在**以「谁写」为主语的那条不变式行**里 —— `cdd-dev` I2 · `cdd-plan` I3；`cdd-spec-writer` 没有这样一条写权不变式行（那条规则骑在它的 I1 上），所以理由住它派发段的 `**Write authority**` 半段。不落在只复述规则的那一行（`cdd-plan` I1 与 `cdd-spec-writer` I1 各复述过一次）。

#### 3.2 闭线条件

- 环退出那句话今天写着 `until next is terminal`，没说**线什么时候闭**，也没说闭线之前还有没有一轮 fix。
- 条件按评审的判定分四态 —— 缺任何一态，「无 blocker ⇒ 闭线」就会把 ② 的「fix 之后才闭线」与 ③ 的「根本没有 fix 轮」混成一句，而 ④ 今天只写在 `cdd-design` I2 的 `doc-drift` 理由里，环退出那句不提它：

| 态 | 评审的判定 | `next:` 提示的下一步 | 线何时闭 |
| --- | --- | --- | --- |
| ① | 有 blocker | `fix` | fix 落地后 `next:` 提示**重审**，重审过了才闭 |
| ② | 有 warn、无 blocker | `fix` | fix 落地后 `next:` 提示**闭线、进下一阶段** |
| ③ | 既无 blocker 也无 warn | 不提 `fix` | **直接闭线、进下一阶段** —— 这一态没有 fix 轮 |
| ④ | next-loop 期间编排者自己就地改了文档 | 先要求**重审那份文档**（`doc-drift`） | 那一轮重审过了，再按 ①②③ 判 |

- 哪一种是下一个，仍由引擎的 `next:` 说 —— 一个 `next:` 点名又一次评审，是那句确认，不是「文档还不对」的判词。
- 四态是三份各自那一句的**条件**，不是副本：`cdd-dev` · `cdd-plan` · `cdd-spec-writer` 各写自己那条环的退出句，逐态写出下一步，主语是它自己的流程；`doc-drift` 那条因果仍住 `cdd-design` I2，三份只点名它。

### 4. 计划：后补任务只许 append
#### 4.1 层的划分是按当天的图重算的

- `cdd board` 的 wave 行是**今天的 DependsOn 图投影出的层**，台账记的是**当时那一波的键**。两处确实在比，但比的是**任务集**：`docs/judging/invariants.ts` 的 `LedgerTaskSetRule` 拿台账的 `recordedTasks` 对计划的 `planTasks`（撤掉一条已记录任务它就出声），`run/index.ts` 的 `Run.#waveRowsOf` 按任务集把计划的批次与台账行配对（配不上就按未派发渲染）。**批次序** —— 哪个波排在哪一层之前 —— 没有一处读，而「已闭的波被重排、被返包」正是批次序的事。
- 于是后补任务一旦加入更早的一层（`DependsOn: none`，或指向更早但非最后的任务），已闭的波就被重新包进一个新层，板面把已施工的波显示成 **current**。现场：台账 `1,2` · `3` · `4` 三波已闭，加 Task 5/6 之后板面显示 `W1 {1,2,6} ▶`。

#### 4.2 纪律与它为什么不是门

- 纪律：**追加的每一个任务，它的层必须严格晚于最后一个已记录波所在的层。** 宾语是**层**，不是边的目标身份 —— 层由依赖深度决定，所以「指向第几个任务」判不出这条纪律。追加的一组可以在组内成链，链从最后一个已记录波所在的那一层往后长；接在更早的层上则不行：那个任务落进那一层，与那里的已闭波合成新的一批，正是 §4.1 记下的现象。层的划分因此只往后长，已闭的波永不被返包；`DependsOn: none` 只属于首波。
- 这条既是必要的也是充分的：板面按批次配对，批次序不动就不返包，而批次序判的是层 —— 同一层里的两个任务派生出逐字节相同的批次，所以纪律只能写在层上，写在边的目标上就会把合规的一组判成违规。
- **它不是门，而理由是结构性的**：层判据只遍历**未闭的波**（`AdvanceReads` 把波键切成 `closedWaves` 与 `openWaves`，判据只看后者），
  于是「一个已经施工过的波被重新包进某个层」这件事，判据结构上看不到 —— 不是它判错了，是那个波根本不在它的输入里。
  **这条只能靠写作纪律。**
- 落点：`cdd-plan` 的一句（Task 9），写**原则**不写引擎判据的注册名（后者是内部名，不进消费者面），不新增小节。

### 5. 不写什么
#### 5.1 不写「清 in-flight 记录与 carrier」的说明

- 手工清的动因是接管走不通；修好之后编排者不会想到去清。§1.2 的授权盖住接管本来就有的三个收尾（死记录 · 不可读记录带 carrier · 只剩 carrier），所以「清 in-flight 记录与锁 carrier」不再有一格需要人做。一条为症状写的说明，会在因被修好之后变成一段没人需要的话，而它教的正是「绕过」。本相位不写的对象就这一件：**清 in-flight 记录与锁 carrier**（含它要落的那一行说明）。
- 不动的是既有的那三句：`WORDS.inFlight.recovery` 说的是**半成品工作树怎么处置**（先看工作树、提交能用的、丢掉坏的），`cdd-dev` 的 `implement-wave` Do 段逐字引用它，`packages/kairos/tests/recovery-wording.test.ts` 断言至少一份 SKILL.md 逐字引用这三句。本相位既不删那三句，也不动那条门。

#### 5.2 不加「哪些命令算派发级」的表

- 原句写的是「每个引擎命令都走后端派发」，`review` 明明在其中 —— 被违反的不是分类，是那句没有代价。
- 加一张表等于承认原句没用，而且表一定会过期（第四个抄本）。

#### 5.3 不动引擎的门与名册，状态词表只增点名的那一个

- 引擎改动是同一件事的几个落点：接管授权按活性送到已有的三个收尾 · 那一行的选字（一个事实一个答案）· 被杀一次的计数接上写入点（只在记录点名本轮时计）· 旗标改名 `--cutover` 的字节。不新增拒因、不动 `CDD_BLOCKED_GATES` 的名册 —— `InFlightReading` 的 `absent` 臂带上 carrier 这一格，是给既有事实（`InFlightState.absent.locked`）多一个读者。
- 状态词表只增**一个**词，且只增本规格点名的这一个：`InFlightWord` 的闭集里增一格 `carrier-only`，意义写死为**记录缺席而 carrier 仍在** —— 它说的事件既不是 `free`（`free` 说这棵树没有占位），也不是 `corrupt-locked` / `corrupt-unlocked`（那两格说记录在盘上读不出来）。它是验收 `引擎 · 无记录而 carrier 在` 要的那一句 `checked:` 行的唯一产出点：`PreFlight.#inFlightReading` 对 absent 一律答 `free`，`RouteRenderer.#inFlightWord` 逐格映射，没有这一格就没有第二个机制能印出一句不是 `free` 的话。

#### 5.4 不为散文形状立测试

- 六份 skill 的正文由既有的 skill 解剖与 grep 钉子看着，本相位不新增正则。

### Acceptance criteria

- `引擎 · 死记录带 carrier` — 持 `--cutover` 派发一条带 carrier 的死记录时：活性授权随占位选项送达 → `InFlight.#takeOverStale()` 落 `Lock.discardCarrier()` → 派发进行；记录点名本轮时那次 abort 计入 `harnessAbortCount`、账本不多记一轮，不点名本轮时只接管、`harnessAbortCount` 不变。不带旗标时仍拒。
- `引擎 · 不可读记录带 carrier` — 一条不可读的 `in-flight.json` 加一个 `in-flight.json.lock/` 目录：带 `--cutover` 时 gate 放行、腿①成立，`InFlight.#takeOverStale()` 清掉 carrier 与记录、派发进行，而 `harnessAbortCount` 不变（这是 sweep，不是本轮的尝试被杀）；不带旗标时仍印 corrupt-lock 那句，且改后照它重跑确实接管。
- `引擎 · 无记录而 carrier 在` — `.kairos/cdd/in-flight.json.lock/` 目录 + 没有 `in-flight.json` + 任一派发命令带 `--cutover` ⇒ 门放行、腿①成立、carrier 被清、派发进行，且 `harnessAbortCount` 不变（`namesThisRound()` 答否：这是一次 sweep，不是本轮的尝试被杀）；同一棵树不带旗标 ⇒ 仍拒，且判据是行为不是字节 —— 拒语那一句不读成 free，它说出「carrier 还在盘上、记录不在」这一件，并给出带旗标重跑这一步（这一路唯一的出路是接管），而同一份输出里说这棵树的另一句不得与它相反（同一棵树一个答案，§1.5）。拒面落在哪个模块、承哪一份状态，是实现的选择 —— 宿主不进这一行，它归计划的 Task 7：该任务今天的字面只写「引擎之外的措辞扫描」，`Files` 与 `Objective` 由编排者回填（`surface/index.ts` · `run/index.ts`（`Run.previewOf` 的路由条件） · `surface/render/preview.ts` 的 held 面 · `run/gate/preflight.ts` · `run/advance/lifecycle.ts` · `surface/words/words.ts` 进 `Files`，`Objective` 写明它不止是措辞扫描 —— 与 §1.2 的投影改动是同一批字节）。两个面共享的是 `checked:` 那一行，不是整份输出的判决：预览不取锁，而它在这一格的路由把它送到 held 面（路由条件与 `would record:` 的例外只在 §2.2 说一次），于是它的 `checked:` 行印 §5.3 点名的 `carrier-only` 词，说同一件事（carrier 还在盘上、记录不在，`--cutover` 是这一步），而 `would record:` 这一行不出现。判据读的是 `InFlightState.absent.locked`（`InFlight.inspect()` 填，`AdvanceReads.#inflightOf` 投进 `InFlightReading` 的 `absent` 臂）：`takeable()` 对「无记录而 carrier 在」答真，这一格少了它就只剩「没有可接管的」一个形态，验收与实现一起停在 double-gap 那句上。
- `引擎 · 折记承诺清零` — 改后 `packages/cdd-engine/src/run/gate/authority.ts` 与 `packages/cdd-engine/src/run/dispatch/` 里不再有一句「为被杀的一轮补记一条记录」（`fold` 的其余用法各有别的意思），而 `harnessAbortCount` 的写入点仍在。
- `引擎 · 死记录拒语` — 不带旗标的真派发只印一个答案，且那个答案是 stale（不是 `held` 念一个已死的 pid）：`CDD_BLOCKED: in-flight · stale holder — pid <pid> (re-run with --cutover to take over)`，checked 面同一个状态词。
- `引擎 · 活持有者` — 带 `--cutover` 仍拒；既有的「never crosses a live holder」臂不变。
- `引擎 · 预览一句一个答案` — 记录读成死而 carrier 在时，预览不出 `lock:` 行、不出接管提示行 —— 那个状态只出现在 `checked:` 的 `in-flight:` 行上，在整份输出里恰出现一次，不再同时说 `held` 与 `gone`；活记录时 `lock:` 行照旧印身份句。可达的真派发拒面（occupancy 的 hold）与预览的 held 块按同一判据选字、印同一句话，而每份读都出自同一个作者 `InFlight.inspect` —— 同一个事实被读不止一次，两份读必须给出同一个答案；结构腿那条分支是死支（§1.5），按同一判据改只为了将来，不计入本式；stale 词只有一个填充器；锁层不新增活性读；**没有记录而 carrier 在时，两面共享的是 `checked:` 那一行，不是整份判决** —— 预览不取锁、只预报门放行的那些面，它在这一格走 held 面（路由条件见 §2.2），它的 `checked:` 行与真派发的拒语说出同一个事实（carrier 还在盘上、记录不在，`--cutover` 是这一步），`would record:` 那一行因此不出现（形态与例外只在 §2.2 说一次），两份输出的判决因此可以不同。
- `六份 · 派发段` — 六份各带代价那一句；派发引擎轮的三份（`cdd-dev` · `cdd-spec-writer` · `cdd-plan`）另带账本那一句，写明读的是那一行的 `end.cause` 而不是退出码，且每句点名的线必须是这个 skill 真能记上的线 —— 板面上有行的每一种线（wave · document · branch）都得有记它的那份；不派发的三份不写账本句；六份字节不是整段复制。
- `六份 · 读法` — 各写顺序规则（整份读一次在前、查询不是首次读），且六份都不再出现那串禁令。
- `六份 · 恢复句不动` — `WORDS.inFlight.recovery` 三句逐字留在 skill 上，`packages/kairos/tests/recovery-wording.test.ts` 仍绿。
- `三份 · 环退出` — 各带闭线四态，措辞只写本流程的主语：有 blocker ⇒ `fix` 落地后重审 · 有 warn 无 blocker ⇒ `fix` 落地后闭线进下一阶段 · 既无 blocker 也无 warn ⇒ 直接闭线、没有 fix 轮 · next-loop 期间文档被就地改 ⇒ 先重审那份文档；三份不整段复制。
- `三份 · 写权的理由` — 住在以「谁写」为主语的那条脸：`cdd-dev` I2 · `cdd-plan` I3 · `cdd-spec-writer` 派发段的 `**Write authority**` 半段；不复述 `cdd-design` I2 的后果句。
- `计划 · 后补任务只许 append` — `cdd-plan` 的那一句写成性质：追加的每一个任务，它的层严格晚于最后一个已记录波所在的层。旧句按树点名 —— `cdd-plan` 今天的字面是 `whose DependsOn edges point only at already-closed tasks`（`last recorded task` 计数为 0，所以那一形不在 skill 里）—— 它被这句取代，不并排留着；计划 Task 9 的 `#### Acceptance` 里那一形（组内成链）与本节的性质句同宽，由编排者回填对齐（计划不在本轮的写权内）。理由按原则写 —— 记录与计划的比对判的是**任务集**（`docs/judging/invariants.ts` 的 `LedgerTaskSetRule` 拿台账的 `recordedTasks` 对计划的 `planTasks`；`run/index.ts` 的 `Run.#waveRowsOf` 按任务集把批次与台账行配对），而「层被重排、已闭的波被返包」是**批次序**的事，批次序没有一处判 —— 不点引擎判据的注册名。判据读批次与波键：`TaskGraph.batches()` 的批次序与台账的波键，不读边的目标身份。
- `变更集` — 两包各一条：`cdd-engine` minor（`--cutover` 的授权、拒语与旗标字节变化 —— 消费者可见的破坏性字节按 D74 仍是 minor）· `kairos` minor（消费者可见正文）。
- `六份 · 消费者形态` — 六份再不含引擎源路径 / 注册表名 / 私有方法名；一条 sweep 臂把它们钉在零（`packages/kairos/tests/grep-sweep-regression.test.ts`）。
- `引擎 · 接管别轮的记录` — 一条死记录（点名的是**别的**命令与轮次）+ `--cutover` ⇒ 派发进行、carrier 被清、记录被接管，且 `harnessAbortCount` 不变；同一夹具不带旗标 ⇒ 仍拒。
- `引擎 · 活持有者仍拒` — 带 `--cutover` 也拒，且拒语的字节面带着判活性所需的事实：挡着的命令、轮次与 slug，以及 `IN_FLIGHT.held` 的 pid 与 startedAt 两格（模板里还有 uptime）—— 消费者据此自己判活性，不靠一句承诺；记录不点名轮次时那一格印 `none`，不印 `null`。
- `名字` — `--cutover` 是 CLI 面上的唯一拼法。扫描集：旗标声明面（`packages/cdd-engine/src/surface/commands/declare.ts#CLI_COMMANDS` 的键名）· 引擎的生产者字面（`packages/cdd-engine/src/surface/words/words.ts#WORDS`）· 随包 skills 的正文 · 两份随包 README 的用法行（`packages/cdd-engine/README.md` 与 `packages/cdd-engine/README.zh-CN.md` —— 消费者照着打字的那两行）· 本文的规范正文。按历史保留、不进扫描集：本文的 `## Change history` 行 · §1.2 与验收行里改名前那一刻的实测引用 · §1.1 的「W1 之前」段 · 计划里已闭的任务块 · `packages/cdd-engine/src/surface/words/__tests__/words.guard.test.ts` 里记录旧名取代 `--steal-stale` 的那条钉子。
- `全量闸` — `pnpm run validate` exit 0。

## Rejected approaches

**① 把「中断之后清三样残留」写进 skill**（#591 的原始提案）。它要写的是**清 in-flight 记录与锁 carrier** 的步骤，而绕过的原因是接管走不通；修好之后，编排者不会想到手工清 —— 一句为症状写的说明，会在因被修好之后变成一段没人需要的话，而它教的正是「绕过」。本相位把因修掉，把那件说明从提案里删掉。既有的那三句「半成品工作树怎么处置」不属于这一条：它们说的是工作树，不是 in-flight 残留，原样不动。

**② 给「派发级」加一张命令清单。** 原句写的是「每个引擎命令都走后端派发」，`review` 明明在其中 —— 被违反的不是分类，是那句没有代价。加一张表等于承认原句没用，而且表一定会过期（第四个抄本）。

**③ 由 preflight 在 in-flight 行放行之后清 carrier。** carrier 属于 `Lock`，清除它的唯一入口 `Lock.discardCarrier()` 带着「本实例持锁时拒清 · 失败即放行」这两条规矩；gate 再抄一份 `rmSync`，问题不是把只读面变成写者（gate 面的副作用是 `PreFlight.settle` 交出的那份拒记录，`PreFlight.#refuse` 只是不写 ledger 单元），而是 carrier 有了第二个主人、绕过它自己的那两条规矩。

**④ 以「没有反证」为由保留那串输出禁令。** 要证的对象从来不是「过滤导致错判」—— 而是「过滤不会让一次没跑过的轮次看起来跑过」。一串禁令被习惯性违反而结论仍然成立，说明的是规则写成了不可执行的形状，不是人不行；一条不可执行的规则比没有规则更坏，它训练出「知道它、仍然违反它」。

## Constraints

- 引擎侧不新建机制，只把已有的接上：接管授权按活性穿过 `occupy` 到 `InFlight.#takeOverStale()` 的三个收尾 · 那一行按记录活性选字 · 被杀一次的计数接上写入点（只在记录点名本轮时计）· 旗标改名 `--cutover`。不新增拒因、不改 `CDD_BLOCKED_GATES` 的名册；状态词表只增本规格点名的 `carrier-only` 一格（§5.3）。
- `stale: 12h` 不许调小当作修复 —— 那是把窗口缩短，不是把路接上。
- 消费者面纯度：六份正文不出现相位号、程序史、被否方案的叙述；理由一律写成通用原则。
- 一条事实一个家：`held` 的判定只有一个作者（`InFlight.inspect` 读记录的活性）；预览、占位与 gate 的拒面读的都是它，各面读它自己那一刻的状态。
- 两份 changeset 各写枚举，不写数 —— 数会漂，成员集不会。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-04 | 首版：两件同形的事（`--recover` 穿不过锁 carrier · 派发段缺代价与账本）· 症状不立纪律 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-04） |
| v0.2 | 2026-12-04 | 评审 1 的九条全部接受：§1 按「接管已存在、断的是一根线」重写（授权随 `occupy` 送达 · `Lock` 一个字节不动 · 被杀尝试不入轮而 abort 计入 `harnessAbortCount`）· §1.5 收成两个面一个答案 · §2.2 账本按线写 · §2.3 读法改为顺序规则 · §3.1 写出落点判据 · §4.1 收窄到「清 in-flight 记录与 carrier」 | Oscaner M. · Claude Opus 5（kairos:cdd-spec-writer spec-fix-1） |
| v0.3 | 2026-12-04 | 评审 2 的四条全部接受：§2.2 的前提换掉（派发过的每一轮都入账，读的是那一行的 `end.cause` 而不是退出码）· §1.2 的折记删除名单补全到五个家并写出替换后的真形 · §1.5 改成一次读三处消费（拒面拿的是 gate 的投影，不是同一个类型）· §2.2 的按线分法改正（`cdd-dev` 兼落 wave 与 branch 行，`cdd-close` 不记轮）· §2 的落点按是否派发分层 | Oscaner M. · Claude Opus 5（kairos:cdd-spec-writer spec-fix-2） |
| v0.4 | 2026-12-04 | 评审 3 的五条全部接受，共同形状是「全称必须先问它的触发点」：§1.5 与 §1.1 改成「同一个事实读不止一次，两次读必须给出同一个答案」（一个作者 `InFlight.inspect`，各面各读自己那一刻的状态）· §1.4 与 Rejected ③ 的理由换成所有权（carrier 属 `Lock`，`PreFlight.#refuse` 只是不写 ledger 单元）· §2.1 代价句的主语收成占住 in-flight 的派发命令，读命令与预览排除 · §2.2 的 `--dry-run` 拆成 `would record:`（派发）与 `would run:`（`init`）· §2.2 的「一轮总是入账」撤成全称，改成两条并列事实（返回 `ran` 的轮入账 · 被杀的尝试没有行） | Oscaner M. · Claude Opus 5（kairos:cdd-spec-writer spec-fix-3） |
| v0.5 | 2026-12-04 | 评审 4 的三条（0 blocker）：§1.1 改成 **W1 之前**的状态，节末补交付之后的真形（授权随 `occupy` 送达 · 被杀的尝试不入轮 · 死记录的状态只由 `checked:` 的 `in-flight:` 行承载）· §1.5 的「唯一现成的填法」改成 W1 之前的读数（W1 之后那个唯一填充器是 `Words#inFlightStale(pid)`）· 本节补记 `e2d66838` 的那四行：裁定来自 W1 波评审 1 的 [2]（预览的死记录不出 `lock:` 行与提示行），不是规格评审 3。评审 4 的第三条（父章程 P52 的两格仍按四条登记）不在本轮的写权内，由编排者在同一次写入里回填 | Oscaner M. · Claude Opus 5（kairos:cdd-spec-writer spec-fix-4） |
| v0.6 | 2026-12-04 | 范围补一件：六份派发段的主语写成引擎可观察的形态（三个动词），引擎源路径与注册表名不进随包正文；验收补 `六份 · 消费者形态` + 一条 sweep 臂 | Oscaner M. · Claude（编排器 · 2026-12-04） |
| v0.7 | 2026-12-04 | **范围补一件（用户裁定 · 活体验收带出）**：接管授权从**身份**改成**活性**，旗标 `--recover` → `--cutover`，身份只决定折记与计数；拒语改成一件事 —— 报出挡着的命令与轮次，让消费者自己判活性 | Oscaner M. · Claude（编排器 · 2026-12-04） |
| v0.8 | 2026-12-04 | 用户裁定补 §4：后补任务只许 append（层按当天图重算，台账记当时的波键，两处无人校对）；并写明为什么判据抓不到 —— `closed-wave-fits-depends-on-layers` 判的是子集关系，重组后的层仍然装着旧波 | Oscaner M. · Claude（编排器 · 2026-12-04） |
| v0.9 | 2026-12-04 | 评审 5 的六条与一条用户裁定全部接受：授权改成「不是活着的持有者」并与接管的三个收尾对齐（补 corrupt 臂）· 占位选项收 `authorized` 与 `booksAbort` 两个具名输入 · 拒语的轮次格进 `InFlightReading` 投影、空轮次印 `none` · 本文的规范正文与标题扫净旧拼法，`名字` 写出扫描集与豁免集 · §3.2 立成闭线四态表 · §1.2 的「实测」改成可复跑的命令与完整句子。父章程 P52 两格仍按旧范围登记，由编排者的回填落地（v5.54），不在本轮写权内 | Oscaner M. · Claude Opus 5（kairos:cdd-spec-writer spec-fix-5） |
| v0.10 | 2026-12-04 | 评审 6 的五条（0 blocker）全接受，落地三件：验收补 `引擎 · 无记录而 carrier 在` 一行（可接管、不计数；判据读 `InFlightState.absent.locked`，投影不带这一格 —— gate 的两个读者不读它）· §1.2 的拒语全称收窄到活持有者，死记录那句是事实之后的建议 · 身份只回答一个问题（这次接管算不算本轮的 abort，不决定入账）。两份 changeset 的改写归计划 Task 7、父章程 P52 两格归编排者回填 v5.54，两者都在本轮写权之外 | Oscaner M. · Claude Opus 5（kairos:cdd-spec-writer spec-fix-6） |
| v0.11 | 2026-12-04 | 回填 §4.2（计划评审 12 的 [2]，我认领了却没做）：纪律改成「追加的一组只在尾部接上」，理由换成结构性真形 —— 层判据只遍历未闭的波，已闭的波不在它的输入里 | Oscaner M. · Claude（编排器 · 2026-12-04） |
| v0.12 | 2026-12-04 | 评审 7 的五条（1 blocker）全部接受：§4.2 删掉「或一个已闭节点」，纪律收成「至少一个节点指向最后一个已记录的任务，且一个节点也不接在更早的层上」，§4.1 的现象作理由 · 验收 `引擎 · 无记录而 carrier 在` 要求那格拒语不读成 free（取 `IN_FLIGHT.lockOnly` 的形，不新增状态词）· §1.2 不再写「三件事实」，`IN_FLIGHT.held` 的既有格一格不缩，验收 `活持有者仍拒` 要点名 pid 与 startedAt · §1.5 与预览验收改成一处可达的派发拒面加预览的 held 块，结构腿那条死支只作事实 · 验收 `名字` 的扫描集加上两份随包 README 的用法行 | Oscaner M. · Claude Opus 5（kairos:cdd-spec-writer spec-fix-7） |
| v0.13 | 2026-12-04 | 评审 8 的四条（1 blocker）全部接受，按裁定落笔：验收 `引擎 · 无记录而 carrier 在` 改成行为句 —— 拒语不读成 `free`、说出「carrier 在盘上、记录不在」、给出 `--cutover` 这一步，宿主方法不进这一行（住在计划的 `Files`），指名的 `IN_FLIGHT.lockOnly` 字节与「一字不改」撤掉，是否新增一个词不预设 · §1.2 落点句删掉宿主方法名，`absent.locked` 的判据读者只留 `takeable()`，`checked:` 那一行是否跟着说出这一件按验收定 · §4.2 的纪律改写成性质句（层严格晚于最后一个已记录波所在的层），删掉「至少一个节点指向最后一个已记录的任务」的形 · 验收补 `计划 · 后补任务只许 append`（判批次序与波键，不判边的目标） | Oscaner M. · Claude Opus 5（kairos:cdd-dev [P52] docs-fix 8 · 2026-12-04） |
| v0.14 | 2026-12-04 | 评审 9 的六条（2 blocker · 4 warn）全部接受，按裁定 [1]–[6] 落笔：§1.2 的「gate 的两个读者不读 `locked`」作废 —— `InFlightReading` 的 `absent` 臂也带 carrier 这一格（`AdvanceReads.#inflightOf` 从 `InFlightState` 投出），gate 对 absent 一律放行、这一件由 `checked:` 行与占位的拒语一起说出（既有事实多一个读者，§5.3 写明不新增状态词）；`cycle` / `attempt` 两格的主语写死在 `held` 臂 · 验收 `无记录而 carrier 在` 的写手归计划 Task 7 并与 `--dry-run` 同判 · §4.1 的理由换成真形（记录与计划的比对判任务集，批次序没有一处读）· 验收 `计划 · 后补任务只许 append` 的旧句按树点名 `whose DependsOn edges point only at already-closed tasks` · 验收 `预览一句一个答案` 覆盖无记录而 carrier 在的两面 · 父章程 `## Phase inventory` 的 P52 Scope 格补第四件（append-only），与计划 Task 7 `Files` / `Objective`、Task 9 `#### Acceptance` 三处同属轮外欠账，由编排者回填 | Oscaner M. · Claude Opus 5（kairos:cdd-dev [P52] docs-fix 9 · 2026-12-04） |
| v0.15 | 2026-12-04 | 评审 10 的三条（1 blocker · 2 warn）全部接受，按裁定 [1]–[3] 落笔：§5.3 改成「不新增拒因、不动名册，状态词表只增本规格点名的 `carrier-only` 一格」（记录缺席而 carrier 仍在，既不是 `free` 也不是不可读记录）· §1.2 的落点句换成「投影多一个事实 + 词表多一个词」· 验收 `无记录而 carrier 在` 删掉「是否需要一个新词由实现者定，本行不预设」，改为点名那一格 · 验收 `预览一句一个答案` 改成真形（两面共享的是 `checked:` 行，`would record:` 在「派发会被拒」的树上不出现）· §3.1 改过去时并点出三份各自的写权句 · Constraints 与 §1.5 的「状态词表一字不动」收窄到「既有词不动」（否则与新增的那一格相反） | Oscaner M. · Claude Opus 5（kairos:cdd-dev [P52] docs-fix 10 · 2026-12-04） |
| v0.16 | 2026-12-04 | 评审 11 的三条（0 blocker）全部接受，按裁定 [1]–[3] 落笔：§1.2 的两处改成裁定前的过去时并各补真形（`stale()` 已拆成 `takeable()` 与 `namesThisRound()`，`takeable()` 对 `corrupt` 答 `true`，`85cde123` 已落地）· §2.2 的账本欠句同改过去时 + 真形（派发引擎轮的三份各带 `end.cause`，波 2 · `703739cd`）· `would record:` 的形态与它的例外只在 §2.2 说一次，验收两行改成引用不复述 · 预览的路由条件从「gate 是 in-flight」扩成「gate 是 in-flight 或 读面是 `carrier-only`」（`run/index.ts#Run.previewOf`），这一格走 held 面，该状态只由 `checked:` 的 `carrier-only` 行承载，§1.5 补同一条「没有持有者就没有身份行」的规矩，`run/index.ts` 与 `surface/render/preview.ts` 补进计划 Task 7 回填的 `Files` | Oscaner M. · Claude Opus 5（kairos:cdd-dev [P52] docs-fix 11 · 2026-12-04） |
| v0.17 | 2026-12-04 | **交付（`cdd-close`）**：19 条验收全部落地（记录 `p52.md` 的锚点集与本节相等）；十任务、六波次、两次范围扩张（`--cutover` 与 append-only）| Oscaner M. · Claude（kairos:cdd-close · 2026-12-04） |
