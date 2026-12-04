---
title: '循环纪律的归属：接管接上 · 派发段的代价与账本（P52 实施计划）'
doc-type: plan
date: 2026-12-04
slug: 2026-12-04-engine-doc-tooling-p52-design
base: develop
---

## Constraints

- **接管不新建机制。** 树上已有 `InFlight.acquire` → `#takeOverStale()` → `Lock.discardCarrier()` → `acquire()` 这条链，缺的是 `Lifecycle.#dispatch` 把它接上。任何「在 `Lock` 上加一个 recovery 输入」或「在 gate 里清 carrier」的写法都超出本相位：前者绕不过 `discardCarrier()` 的两条规矩（本实例持锁时拒清 · 失败放行），后者把 gate 变成 carrier 的所有者。
- **授权送腿①，不送裸 flag。** `OccupyOptions.recover` 的注释写的是「the explicit takeover, threaded from the gate's authorization」—— 送 `Authority.takeover` 算出的 `aborted`，不送 `frame.recover`：`#takeOverStale()` 不判记录指向哪一轮，裸 flag 会清掉一条指别轮的陈旧记录。
- **全称必带触发点。** 一句写成「总是 / 一定」的话，先问它的触发点是什么：入账的触发点是 occupancy 返回 `ran`（被 harness abort 杀掉的轮什么都不返回）；「代价」的主语是 `CommandScope` 为 `dispatch` 的那三行（读命令与预览不取锁）。规格 v0.4 的五条评审意见里三条栽在这一条上。
- **一处承诺只许有一个家。** 「折进账本」这句作废的承诺在四处注释与一条测试注释里（`inflight.ts` 头 · `authority.ts` 头 leg① · `Takeover#aborted` doc · `Authority#abortAllowed` doc · `dispatch.test.ts` 的 abort-fold 注释），删一处比不删更坏。同一句话在 `run/ledger/ledger.ts` 的 `COUNTER_ZERO` 上留着反话 ——「这棵树一个计数都不递增」—— 本相位新增 `harnessAbortCount` 的写入者之后它必须改成真形，否则同一文件里一个人被精心删净、另一个人说着反话。
- **零残留门按被关住的那处的字面写。** 一个通用词干（`fold`）会把同词的其他正当用法一并算进去（`rounds` 旧形折叠 · 行键折叠 · 摘要折叠 · verb 折叠），门于是永远红、或逼人改与这条承诺无关的散文；每条门对应一处原句，再留一条反向臂证明词干本身不是判据。
- **checkable 必须动手之前是红的。** 一条门写完先跑一次：今天就已经绿的 checkable 不是证据 —— 它把交付物留给分支评审逐份读散文去发现。命中数写在同一步里，作为「本步之前为红」的凭据。一条门还要**分得开对与错两种实现**：错的那种必须让它红 —— 只判「做没做」而不判「做对没做对」的门，等于把交付物留给分支评审去读散文。
- **消费者面纯度。** 六份 SKILL.md 不出现相位号、程序史、被否方案的叙述；理由写成通用原则。不新增小节（`skill-anatomy` 的标题注册表会拒）。
- **两份 changeset 各写枚举，不写数。**

### Task 1: 引擎 · 把已有的接管接上 · 杀掉的轮不入账 · 作废承诺的五处

#### Objective
让 `--recover` 走到 `Lock.discardCarrier()`：`Lifecycle.#dispatch` 把 `Authority.takeover` 的腿①（`aborted`）送进 `occupy` 的 options；被杀的尝试**不入轮**（触发点是 occupancy 返回 `ran`，被杀的那次什么都不返回），其次数由 `harnessAbortCount` 记 —— 它今天有类型、有零值、有解析而**没有写入者**；同时删掉「收编被杀的那一轮」这条承诺的**全部五处**（它承诺的东西不存在：`Ledger#recordRound` 的唯一调用者是 `#book`），并在删掉的位置各留一句真形，连同 `COUNTER_ZERO` 上那句反话一起改写成真形。

#### Files
packages/cdd-engine/src/run/advance/lifecycle.ts · packages/cdd-engine/src/run/dispatch/inflight.ts · packages/cdd-engine/src/run/gate/authority.ts · packages/cdd-engine/src/run/ledger/ledger.ts · packages/cdd-engine/src/run/dispatch/__tests__/dispatch.test.ts · packages/cdd-engine/src/run/advance/__tests__/advance.test.ts · packages/cdd-engine/src/run/advance/__tests__/reads.test.ts · packages/cdd-engine/src/run/gate/__tests__/gate.test.ts

#### Consumes
规格 §1.1–§1.4 · `OccupyOptions.recover` 的注释 · `Authority.takeover` 的三条腿 · `Ledger#recordRound` 的唯一调用者 `#book`

#### Produces
`--recover` 带死记录 + carrier 时派发进行且 carrier 被清 · 被杀的那次不进账本（`waves` 不多一行）· `harnessAbortCount` 有写入点 · 五处作废承诺删净、删掉的位置各留一句真形（接管不记轮 · 入账只在 `ran`；`dispatch.test.ts` 的测试注释只删不留）

#### Steps
- `Lifecycle.#dispatch` 组 options 时带上腿①的授权，分两句落。① 在 `Lifecycle.advance` 的 `if (frame.recover)` 块内先收一个布尔：`const aborted = authorization.kind === "allowed" && authorization.aborted;` —— `authorization` 声明在块内、`#dispatch` 的调用点在块外，照抄会「Cannot find name」，而它的类型是联合（`blocked` 已被提前返回收窄，`structure` 支仍在），故必须显式收窄成一个布尔。② 把这个布尔（不是整个 `authorization`，也不在 `#dispatch` 里重算）传进 `#dispatch` 的入参，`#dispatch` 里只组 `occupy(record, body, { ending, ...(aborted ? { recover: true } : {}) })` —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/advance` 绿，且 `pnpm exec tsc --noEmit -p packages/cdd-engine` exit 0（套件经 esbuild 跑源码，类型错看不见，所以这一条不能推迟到全量闸）
- 对「没有返回 `ran` 的轮」记账：`harnessAbortCount` 的写入点在账本的那一次写上（`Ledger` 的单一写点），由腿①的接管触发；被杀的尝试**不写 wave 行** —— checkable: 新增臂「a killed attempt leaves no wave row and bumps the abort counter」，并保持既有臂「books `child-exit` for a non-zero exit and `completed` for a clean one」绿
- 删五处作废承诺，逐处点名：`run/dispatch/inflight.ts` 文件头 · `run/gate/authority.ts` 文件头的 leg① 段 · 同文件 `Takeover#aborted` 的 doc · 同文件 `Authority#abortAllowed` 的 doc · `run/dispatch/__tests__/dispatch.test.ts` 的 abort-fold 注释。`run/ledger/ledger.ts` 的 `COUNTER_ZERO` doc 不在这一行删，它改写真形（下一条）—— checkable: 五条字面门各 0，门只按被关住的那处的字面写 —— `grep -rn "folded into the ledger" packages/cdd-engine/src | wc -l` · `grep -rn "fold books the killed round" packages/cdd-engine/src | wc -l` · `grep -rn "and folded when it names the killed round" packages/cdd-engine/src | wc -l` · `grep -rn "never folded" packages/cdd-engine/src/run/gate/ | wc -l`（`run/dispatch/handoff.ts` 的 `missing is never folded` 是同词的另一处、不在五处名单内，所以这一条按 `run/gate/` 定域） · `grep -rn "abort fold" packages/cdd-engine/src | wc -l`；反向臂：`grep -rn "fold" packages/cdd-engine/src/run/ | grep -v __tests__ | wc -l` 仍大于 0（词干不是判据，今日它就不是 0）
- 成对臂：活持有者 + `--recover` 仍拒（既有臂「never crosses a live holder, whatever the flag says」不动）；死持有者 + carrier + 无 flag 仍拒且印 `--recover` 那句（落在 `run/gate/__tests__/gate.test.ts` 的 verdict 读数上 —— 它今日只有 `alive:false` 配 `recover:true` 的臂，缺无 flag 的那一条）；**判别臂**用同一份夹具的两半，夹具先让腿②（`AdvanceReads.reopenRequested`）成立 —— 腿②不成立时 `Authority.takeover` 答 `blocked`、`Lifecycle.advance` 在 `#dispatch` 之前返回，这条臂到不了派发：否定半句 —— 种一条**指别轮**的死记录（`slug` · `phase` · `cycle` · `attempt` 四条与本次派发全异）+ carrier，带 `--recover` 派发 ⇒ `AdvanceReads.stale` 答 false，`Authority.takeover` 的 `aborted` 为 false，`recover` 因此不进 `occupy` 的 options，本轮拒在 occupancy 的 `held` 上（不是 double-gap 那一行 —— 腿②成立时 `takeover` 答 `allowed`），记录与 carrier 都还在；正面半句 —— 同一夹具把记录的四条身份**全部**重种成本次派发（`slug` · `phase` · `cycle` · `attempt` 四条全等）⇒ 腿①成立、carrier 被清、记录被删、派发进行。只改 `cycle` / `attempt` 而留着外来的 `slug` / `phase` 时 `AdvanceReads.stale` 仍答 false（它要四条全等），正面半句永远不「放行」，这条臂于是分不开「送腿①」与「送裸 `frame.recover`」 —— 而两种写法只在这一对上分开：送裸 `frame.recover` 会把别人那一轮的记录与 carrier 一起清掉，「记录指向本轮」的每条场景则逐条同绿。死记录要靠种一份外来 pid 的 record 文件 + carrier，`run/advance/__tests__/advance.test.ts` 里引擎自己写下的那条记录 pid 取 `process.pid`（读成活）；手种的那条（`pid` 为 1、`startedAt: FIXED_NOW`）读成死 —— 判活性两个方向都种得出来，carrier 仍要另种。再补一条 `AdvanceReads.stale` 的身份臂（`run/advance/__tests__/reads.test.ts` 今日零处 `stale(`）：四条身份判据（`slug` · `phase` · `cycle` · `attempt`）任一不符即为 false —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/advance src/run/gate src/run/dispatch`
- 边界守卫（不是交付门：它今日已为 0，「动手之前是红的」不适用于它；它关的是 Acceptance 的「`Lock` 一个字节不动」）：`grep -rn "rmSync" packages/cdd-engine/src/run/ | grep -v __tests__ | wc -l` 为 0 —— 生产代码里 carrier 只由 `Lock.discardCarrier()` 清，在 `PreFlight` 或 `#takeOverStale` 旁边补一次 `rmSync` 的错法会让第 2、4 步的每一条行为臂照样绿。测试文件用 `rmSync` 清临时目录不在此列。
- 删掉的位置各留一句真形（删一处、补一处）：`run/gate/authority.ts` 的 leg① 头注与 `Takeover#aborted` 的 doc 在去掉 fold 分句后写出 —— 接管一条读成陈旧的记录、为这次派发放行、不替它记一轮，入账只发生在 occupancy 返 `ran` 的那一轮，被杀的次数留在 `harnessAbortCount` 上（leg① 头注里钉住 `the takeover books no round`）；`run/dispatch/inflight.ts` 文件头把 fold 那句换成 `the takeover clears the carrier and removes the record; it books no round`；`COUNTER_ZERO` 的 doc 换成真形 —— 本相位起 `harnessAbortCount` 由 `Ledger` 的单一写点递增，另三个计数仍原样透传（由 shipped engine 写）；`dispatch.test.ts` 的注释只删 fold 分句，测试注释不承担真形 —— checkable: `grep -c "the takeover books no round" packages/cdd-engine/src/run/gate/authority.ts` 为 1 · `grep -c "it books no round" packages/cdd-engine/src/run/dispatch/inflight.ts` 为 1（两条今日各 0）· `grep -rn "increments none" packages/cdd-engine/src | wc -l` 为 0，且 `harnessAbortCount` 的写点在第 2 步的臂里被断言过一次

#### Acceptance
`--recover` 在「死记录 + carrier」上放行，且**没有第二份 `rmSync`** —— carrier 只由 `Lock.discardCarrier()` 清，`Lock` 一个字节不动（第 5 步的边界守卫）· 被杀的尝试在 `waves` 里零行，`harnessAbortCount` 增一 · 五处作废承诺零命中、删掉的位置各有一句真形 · 活持有者照旧拒绝

#### DependsOn
none

### Task 2: 引擎 · 一个事实的答案必须一致（真派发拒面 + 预览）

#### Objective
同一个 `InFlight.inspect` 的状态被读不止一次（门一次 · 占位在 `held` 后一次 · 取锁失败再一次），而两个面今天把「记录已死」印成持有者身份句。把选字点改成按记录的活性选：`held` 只在记录读成活着时印；记录读成死时印那一行本来就有的 stale 形态（目标事实缺失走第四态）。不并成一次读 —— 并了之后拒面会印出门那一刻的记录，而另一个派发可能在两次读之间赢得锁。

#### Files
packages/cdd-engine/src/surface/render/preview.ts · packages/cdd-engine/src/surface/index.ts · packages/cdd-engine/src/surface/render/__tests__/render.test.ts · packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts

#### Consumes
规格 §1.5 · `IN_FLIGHT.lockHeld` / `IN_FLIGHT.held` / `IN_FLIGHT.stealable` / `IN_FLIGHT.targetGone` 的词表 · `Cli#heldReportOf` 的入参类型 `Extract<InFlightReading, {kind:"held"}>`

#### Produces
预览与真派发拒面对同一个状态给出同一句话 · 状态词表零改动

#### Steps
- `Preview.#lockValueOf` 不再无条件调 `inFlightLock(record)`：记录读成死时选 stale 那一族（`targetGone` 非空走第四态，否则 stale）。同文件 `Preview.#heldBlock` 的那行提示一并处置：`inFlightTakeoverHint` 在 `targetGone` 非空时返回的正是 `inFlightTargetGone`，改完之后两行会逐字节相同；所以选一个面 —— 第四态句子只由 `#lockValueOf` 的 `lock:` 行承载，`#heldBlock` 在记录读成死时不再 append 提示行（一行一个事实；`stale` 一支同理，不把「re-run with --recover」在 `lock:` 行与提示行各说一遍）—— checkable: 新臂「the preview says one thing about a dead record」—— 同一份输出里不再同时出现 `held by pid` 与 `the holding process is gone`，且第四态句子在该份输出里的出现次数为 1
- `Cli#heldReport` 与 `Cli#heldReportOf` 的 `inFlightHeld` 填充按同一判据收窄（`#reportHeld` 只是调 `#heldReport` 的一层，字段填充在 `#heldReport`；`#writeStructureBlocked` 自己一个字段也不填）；不带新词、不加字段。这条臂的唯一合法落点是 `surface/commands/__tests__/commands.test.ts` 的 `Harness` —— 它驱动 `Cli` 且能桩住 `run`，而 `#heldReport` / `#heldReportOf` 都是私有的；`run/gate/__tests__/gate.test.ts` 断言的是 verdict 读数（`holding.alive`），印出来的字节它看不到 —— checkable: 新臂「a stale holder's refusal names the state, not a holder」，形状为 `{kind:"held", alive:false, targetGone:[]}` 的 advance 结果，两个入口各取一次、各按自己那个读面断言 —— 真派发那条走 `Cli.#reportHeld` 的 stderr，断言含 stale 词（`checkedWords().inFlight.stale`）且不含身份句的标记 `is already in flight`（身份句是 `IN_FLIGHT.held`；stale 词本身就是 `stale holder — pid …`，所以「不含 `pid`」不可能成立、也不能当判据）；`--dry-run` 那条的 held 块由 `Cli.#reportPreview` 经 `Cli.#writeLines("stdout", …)` 印出，取 stdout，断言含 stale 词且不含身份句的标记 `held by pid`（身份句是 `IN_FLIGHT.lockHeld`）—— 预览的证据在 stdout，真派发的证据在 stderr，两面各判各的那一句
- 既有臂按新断言面改写，与第 1 步同批（不许留下一条断言旧形状的臂）：`surface/render/__tests__/render.test.ts` 的「renders the held block's three lock facts and the dead holder's hint」今日断言的正是第 1 步改掉的那两行 —— 它对 `dead` / `gone` 两个 `preview.heldBlock(…)` 读数各取提示行那一项来判 `stealable` / `targetGone`，第 1 步之后 record 读成死时不再 append 提示行、`lock:` 行改印 stale，这条臂必红 —— checkable: 改写后该臂判 `lock:` 行印 stale 与第四态句、提示行在该份输出里只出现一次，标题随断言改；`pnpm -C packages/cdd-engine exec vitest run src/surface src/run/gate` 全绿（`run/gate/__tests__/gate.test.ts` 一个字不动 —— 它只断言 verdict 读数、不断言印出来的字节，拒面的字节臂不落在那里），且 `grep -c "the dead holder's hint" packages/cdd-engine/src/surface/render/__tests__/render.test.ts` 为 0（按旧形状起的标题不再留在套件里）

#### Acceptance
记录读成死时，预览与真派发各自只印一句、且两句同义 · 词表零新增 · 活持有者仍印身份句

#### DependsOn
none

### Task 3: kairos · 六份派发段与三个环

#### Objective
六份 SKILL.md 的派发段各写三件事：**代价**（主语是 `CommandScope` 为 `dispatch` 的那三行，读命令与预览不在内）· **读法**（整份读一次、在任何别的命令碰它之前；查询不许是首次读）· 删掉旧的三串禁令（它们列举的是代理）。三个真正派发引擎轮的流程（`cdd-dev` · `cdd-plan` · `cdd-spec-writer`）另写两件：**账本按线**（wave / document / branch，读 `end.cause` 不读退出码；被杀的那次不入账）与**环的闭线条件**；写权的理由各写一句、只点引擎的答复 `doc-drift`，机制解释留在 `cdd-design` I2。

#### Files
packages/kairos/skills/cdd-dev/SKILL.md · packages/kairos/skills/cdd-plan/SKILL.md · packages/kairos/skills/cdd-spec-writer/SKILL.md · packages/kairos/skills/cdd-design/SKILL.md · packages/kairos/skills/cdd-close/SKILL.md · packages/kairos/skills/cdd-docs-review/SKILL.md

#### Consumes
规格 §2.1–§2.3 · §3.1–§3.2 · `CLI_COMMANDS` 的 `CommandScope` · 三份环退出句的既有字节

#### Produces
六份派发段各带代价与读法 · 三份带账本按线与闭线条件 · 三处写权只点 `doc-drift`

#### Steps
- 六份：把「Output filtering is forbidden — no piping to …」那串换成顺序规则（整份读一次在前、查询不是首次读）；把「同步跑的后果」写进派发义务那句，主语 = `CommandScope` 为 `dispatch` 的那三行（前台跑会被杀而不是变慢，abort 留下一条挡住下次派发的 in-flight 记录）—— checkable 只钉这两件事的字节，`dispatch` 这个到处都在的词不作证据，五条门本步之前各为红（今日 `no piping to` 六份各 1，另四条各 0，先跑一次记下）：`grep -c "no piping to" packages/kairos/skills/*/SKILL.md` 六份各 0 · `grep -c "a dispatch-scope command is killed, not slow" packages/kairos/skills/*/SKILL.md` 六份各 1 · `grep -c "read the whole output once" packages/kairos/skills/*/SKILL.md` 六份各 1 · `grep -c "the query may never be the first read" packages/kairos/skills/*/SKILL.md` 六份各 1 · `grep -c "blocks the next dispatch" packages/kairos/skills/*/SKILL.md` 六份各 1（先后三条正向门只关了「被杀而不是变慢」，代价的后半句 —— abort 留下一条挡住下一次派发的 in-flight 记录 —— 今日六份各 0；只写前半的正文让读者知道它会死，不知道下一次派发会被它挡住）
- 三份环（`cdd-dev` · `cdd-plan` · `cdd-spec-writer`）：环退出加闭线条件（无 blocker 的评审 + 修复落地 ⇒ 闭；返回过 blocker ⇒ 修复后一次确认性评审；由 `next:` 指路）。三份各写自己那句、不要求逐字相同，所以门钉的是这个条件的两个短语，今日六份各 0（本步之前先跑一次记下）：`grep -c "closes when a review returns no blocker" packages/kairos/skills/*/SKILL.md` 三份各 1、另三份各 0（无 blocker 即闭那一半）· `grep -c "one confirming review" packages/kairos/skills/*/SKILL.md` 三份各 1、另三份各 0（返回过 blocker 那一半）· `pnpm -C packages/kairos exec vitest run` 只作旁证（它关的是 `skill-anatomy` 的标题注册表 —— 今日就已 exit 0，当不了本步的交付证据），不作唯一判据
- 三份的账本句各按自己那条线写；`cdd-dev` 写两条（wave + branch，落在同一句里），另两份各写 document；两半都要落字 —— 「读 `end.cause` 不读退出码」与「被杀的那次不入账」。线的名字按共享短语钉，今日六份各 0（本步之前先跑一次记下）：`wave ledger` · `branch ledger` · `document ledger`。`grep -c` 按行计数、六份的派发段各是一行，一个总数分不开「写了两条」与「只写了一行」，所以门逐份判 —— checkable: `grep -c "wave ledger" packages/kairos/skills/cdd-dev/SKILL.md` 为 1 · `grep -c "branch ledger" packages/kairos/skills/cdd-dev/SKILL.md` 为 1 · `grep -cE "wave ledger.*branch ledger|branch ledger.*wave ledger" packages/kairos/skills/cdd-dev/SKILL.md` 为 1（两条线落在同一句）· `grep -c "document ledger" packages/kairos/skills/cdd-plan/SKILL.md` 为 1 · `grep -c "document ledger" packages/kairos/skills/cdd-spec-writer/SKILL.md` 为 1 · 三份各 1 处 `the killed attempt books no row`（今日 0）；反向门 —— 板面上有行的每一种线都有一份在记它：三份合并去重 `grep -ohE "wave ledger|branch ledger|document ledger" packages/kairos/skills/{cdd-dev,cdd-plan,cdd-spec-writer}/SKILL.md | sort -u` 逐字为 `branch ledger` · `document ledger` · `wave ledger` 三行，既不缺一条也不多一条。这三条门只钉线的名字与「被杀的那次不入账」，管的是一半；另一半「读那一行的 `end.cause`，不读退出码」要有自己的字节门，否则三句线名 + 一句 killed attempt 的字面能让每一步全绿而前半句零字节落地（`exit code` 当不了门：`never by exit code 0` 今日六份各 1，动手之前就绿）—— `grep -c "end.cause" packages/kairos/skills/{cdd-dev,cdd-plan,cdd-spec-writer}/SKILL.md` 三份各 1（今日六份各 0，是本步之前为红的凭据）。再加一条反向门 —— 不派发的三份不得获得账本句（写进去就是让它们说自己没有的东西）：`grep -cE "wave ledger|branch ledger|document ledger" packages/kairos/skills/{cdd-close,cdd-design,cdd-docs-review}/SKILL.md` 逐份为 0 —— 它不是交付门（今日已是 0，「动手之前是红的」不适用于它），判的是落笔之后仍为 0，关的是「顺手给不派发的三份补一句账本」这条错法
- 三处写权只点 `doc-drift`，不复述机制（机制在 `cdd-design` I2）：落在 `cdd-dev` I2 · `cdd-plan` I3 · `cdd-spec-writer` 派发段的 `**Write authority**` 半段，不在两处 I1 复述行 —— checkable 两条一起才关得住「只点答复、不复述机制」（`doc-drift` 今日三份各 0，`hands the same face back` 今日只有 `cdd-design` 一处）：`grep -c "doc-drift" packages/kairos/skills/{cdd-dev,cdd-plan,cdd-spec-writer}/SKILL.md` 三份各至少 1 · `grep -c "hands the same face back" packages/kairos/skills/*/SKILL.md` 逐份读，`cdd-design` 为 1、其余五份各 0

#### Acceptance
六份各写自己那句、无整段复制 · 三份带闭线与按线账本，账本句的两半（读 `end.cause` 不读退出码 · 被杀的那次不入账）各有字节门 · 不派发的三份不带账本句（写进去就是让它们说自己没有的东西）· `doc-drift` 的机制解释仍只有一个家 · `skill-anatomy` 与 kairos 全套绿

#### DependsOn
1, 2

### Task 4: 变更集与收口证据

#### Objective
两包各一条 changeset（`cdd-engine` minor · `kairos` minor），枚举而不写数；`docs/kairos/records/p52.md` 追加 `## 结果与证据`。

#### Files
.changeset/p52-recover-path.md · .changeset/p52-loop-disciplines.md · docs/kairos/records/p52.md

#### Consumes
Task 1–3 的交付 · 规格的 Acceptance criteria

#### Produces
两条 changeset · 记录的第二节

#### Steps
- 两条 changeset：引擎那条写 `--recover` 的接管接上、被杀不入账与计数、两处报告一致；kairos 那条写六份派发段与三项环纪律 —— checkable 按文件名判存在（两条文件今日都不存在，所以这两条动手之前是红的）：`ls .changeset/p52-*.md | wc -l` 为 2，且 `grep -c '^"@oscaner-skills/cdd-engine": minor' .changeset/p52-recover-path.md` 为 1、`grep -c '^"@oscaner-skills/kairos": minor' .changeset/p52-loop-disciplines.md` 为 1；`pnpm run changeset status` 只作「形状能读」的辅证（P51 的两条仍待消费，它今天就会说这两个包，当不了「存在」的证据），`pnpm exec vitest run scripts/__tests__/changeset-levels.test.ts` 绿
- `p52.md` 追加 `## 结果与证据`：逐条列规格 `### Acceptance criteria` 的条目，每条一行结论。条目以规格那一节为唯一来源 —— 不写数，也不手抄一份自己的清单。抽取口径写死到结构面上：**逐行取每条 `- ` bullet 行首的那一个反引号锚点** —— 行首 `- ` 之后紧跟一个反引号，取到下一个反引号为止（一条 bullet 一个；该节其余内联代码片段不算锚点，它们是被引用的名字，不是验收条目），边读边取、不抄、不数；记录里每个锚点写出恰一行，行首就是那个锚点 —— checkable: 两条一起判 —— 文件含该节，且从规格该节抽到的锚点数与记录里以锚点开头的那批行数相等；每个抽到的锚点在记录里恰出现一行（宽读会把该节每条内联代码片段都要求一行，与同一句的「不手抄一份自己的清单」正面冲突，所以口径只认 bullet 行首那一个）
- 全量闸 —— checkable: `pnpm run validate` exit 0

#### Acceptance
两条 changeset 均为 minor 且枚举不写数 · 记录第二节落地 · `pnpm run validate` exit 0

#### DependsOn
3

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-04 | 首版：四个任务（接管接上 · 一个事实一个答案 · 六份派发段与三个环 · 变更集），波次 {1,2} → {3} → {4} | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-04） |
| v0.2 | 2026-12-04 | 评审 1 的九条全部接受，共同形状是「门必须按字面钉、且在动手之前是红的」：Task 1 第 1 步改成块内收窄的布尔再送 `#dispatch` 并补 `tsc --noEmit` · 第 3 步词干门换上五条字面门（词干只留反向臂）· 新增「替换句」步（`Authority` leg① · `inflight.ts` 头 · `COUNTER_ZERO` 各留真形）· Task 2 第 1 步补 `Preview.#heldBlock` 提示行的处置与「第四态句只出现一次」的臂 · Task 3 第 1 步换成四条字节门、第 4 步补三份 `doc-drift` 的正向门 · Task 4 第 1 步改成按文件名判两条 changeset、第 2 步改成按规格 Acceptance 的成员逐条列（不写数）· Constraints 补「零残留门按字面写」与「checkable 先证明动手之前是红的」 | Oscaner M. · Claude Opus 5（kairos:cdd-plan plan-fix-1） |
| v0.3 | 2026-12-04 | 评审 2 的六条全部接受，共同形状是「门写得出来，但分不开对与错两种实现 —— 错的那种照样绿」：Task 1 第 4 步补判别臂（指别轮的陈旧记录 + carrier + `--recover` ⇒ 记录仍在、本轮被拒）与 `AdvanceReads.stale` 的四条身份臂、新增边界守卫步（`rmSync` 只扫生产代码，今日已绿，不作交付门）· Task 2 第 2 步把拒面臂落进 `commands.test.ts` 的 `Harness`、第 3 步改成按新断言面改写 `render.test.ts` 的既有臂 · Task 3 第 1 步补代价后半句的门、第 2 步把已绿的套件运行降为旁证并补两条闭线条件短语门、第 3 步把 `end.cause` 的计数门换成按线短语的逐份门与反向覆盖门 · Constraints 的「动手之前是红的」补上「还要分得开对与错两种实现」 | Oscaner M. · Claude Opus 5（kairos:cdd-plan plan-fix-2） |
| v0.4 | 2026-12-04 | 评审 3 的五条全部接受，共同形状是「断言与夹具自相矛盾，或一处验收的两半只有一半有门」：Task 1 第 4 步的判别臂改成同一夹具的两半（四条身份全异 ⇒ 拒在 occupancy 的 `held`；四条全等 ⇒ 放行），并写明腿②不成立时到不了派发 · Task 2 第 2 步的拒面断言改成「含 stale 词、不含身份句」，两个入口各按自己的读面判（真派发 stderr · 预览 stdout）· Task 3 第 3 步补 `end.cause` 的字节门与不派发的三份反向门、Acceptance 写出后者的含义 · Task 4 第 2 步把验收锚点的抽取口径定成窄读（bullet 行首那一个）并改成两步判 | Oscaner M. · Claude Opus 5（kairos:cdd-plan plan-fix-3） |
