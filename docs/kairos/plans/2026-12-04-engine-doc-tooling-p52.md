---
title: '循环纪律的归属：接管接上 · 派发段的代价与账本（P52 实施计划）'
doc-type: plan
date: 2026-12-04
slug: 2026-12-04-engine-doc-tooling-p52-design
base: develop
---

## Constraints

- **接管不新建机制。** 树上已有 `InFlight.acquire` → `#takeOverStale()` → `Lock.discardCarrier()` → `acquire()` 这条链，缺的是 `Lifecycle.#dispatch` 把它接上。任何「在 `Lock` 上加一个 recovery 输入」或「在 gate 里清 carrier」的写法都超出本相位：前者绕不过 `discardCarrier()` 的两条规矩（本实例持锁时拒清 · 失败放行），后者把 gate 变成 carrier 的所有者。
- **授权由两个具名输入承担，不由请求旗标承担。** `occupy` 收的是两格具名答案 —— `authorized`（活性授权：这条记录不读成活着的持有者）与 `booksAbort`（身份：这条记录点的是不是本轮）—— 不把请求旗标 `frame.cutover` 当授权送进去：请求说不了活性，只有门算出来的授权能。这条取代 v0.1 的写法「送 `Authority.takeover` 算出的 `aborted`、不送 `frame.recover`，因为 `#takeOverStale()` 不判记录指向哪一轮」—— 那句把「一条指别轮的陈旧记录不许被清」当成理由写着，而本相位正是要推翻它：别轮的**死**记录可以被接管，身份只回答 `booksAbort`，不决定授权。
- **全称必带触发点。** 一句写成「总是 / 一定」的话，先问它的触发点是什么：入账的触发点是 occupancy 返回 `ran`（被 harness abort 杀掉的轮什么都不返回）；「代价」的主语是 `CommandScope` 为 `dispatch` 的那三行（读命令与预览不取锁）。规格 v0.4 的五条评审意见里三条栽在这一条上。
- **一处承诺只许有一个家。** 「折进账本」这句作废的承诺在四处注释与一条测试注释里（`inflight.ts` 头 · `authority.ts` 头 leg① · `Takeover#aborted` doc · `Authority#abortAllowed` doc · `dispatch.test.ts` 的 abort-fold 注释），删一处比不删更坏。同一句话在 `run/ledger/ledger.ts` 的 `COUNTER_ZERO` 上留着反话 ——「这棵树一个计数都不递增」—— 本相位新增 `harnessAbortCount` 的写入者之后它必须改成真形，否则同一文件里一个人被精心删净、另一个人说着反话。
- **零残留门按被关住的那处的字面写。** 一个通用词干（`fold`）会把同词的其他正当用法一并算进去（`rounds` 旧形折叠 · 行键折叠 · 摘要折叠 · verb 折叠），门于是永远红、或逼人改与这条承诺无关的散文；每条门对应一处原句，再留一条反向臂证明词干本身不是判据。
- **checkable 必须动手之前是红的。** 一条门写完先跑一次：今天就已经绿的 checkable 不是证据 —— 它把交付物留给分支评审逐份读散文去发现。命中数写在同一步里，作为「本步之前为红」的凭据。一条门还要**分得开对与错两种实现**：错的那种必须让它红 —— 只判「做没做」而不判「做对没做对」的门，等于把交付物留给分支评审去读散文。已闭块的 checkable 一律写成**当时的读数**（「本波动手前：N」+「本步交付后：N」），此后不作可重跑的门：重跑已闭块的门会红，这不是回归 —— 后继任务合法退役掉的字节（改名 · 纯净化）正是其中最常见的两处。
- **消费者面纯度。** 六份 SKILL.md 不出现相位号、程序史、被否方案的叙述；理由写成通用原则。不新增小节（`skill-anatomy` 的标题注册表会拒）。
- **两份 changeset 各写枚举，不写数。**

### Task 1: 引擎 · 把已有的接管接上 · 杀掉的轮不入账 · 作废承诺的五处

#### Objective

**已交付**（波 `1,2`：implement · review · fix 三面都已 completed）。本块里写成 `本波动手前：N` 的读数是那一波动手时的值，不是今天的树；已经落地的结论按过去时读。

让 `--recover` 走到 `Lock.discardCarrier()`：`Lifecycle.#dispatch` 把 `Authority.takeover` 的腿①（`aborted`）送进 `occupy` 的 options；被杀的尝试**不入轮**（触发点是 occupancy 返回 `ran`，被杀的那次什么都不返回），其次数由 `harnessAbortCount` 记 —— 它今天有类型、有零值、有解析而**没有写入者**，写入点落在接管那条路径上、子进程起来之前（被 abort 杀掉的那一轮不返回，入账从不跑，写在入账那一次上就永远记不上它接管掉的那一次）；同时删掉「收编被杀的那一轮」这条承诺的**全部五处**（它承诺的东西不存在：`Ledger#recordRound` 的唯一入账调用者是 `#book` —— `Run#recordRound` 是一处无人调用的透传，不构成第二个入账者），并在删掉的位置各留一句真形，连同 `COUNTER_ZERO` 上那句反话一起改写成真形。

#### Files
packages/cdd-engine/src/run/advance/lifecycle.ts · packages/cdd-engine/src/run/dispatch/inflight.ts · packages/cdd-engine/src/run/gate/authority.ts · packages/cdd-engine/src/run/ledger/ledger.ts · packages/cdd-engine/src/run/ledger/__tests__/ledger.test.ts · packages/cdd-engine/src/bin.ts · packages/cdd-engine/src/run/dispatch/__tests__/dispatch.test.ts · packages/cdd-engine/src/run/advance/__tests__/advance.test.ts · packages/cdd-engine/src/run/advance/__tests__/reads.test.ts · packages/cdd-engine/src/run/gate/__tests__/gate.test.ts

#### Consumes
规格 §1.1–§1.4 · `OccupyOptions.recover` 的注释 · `Authority.takeover` 的三条腿 · `Ledger#recordRound` 的唯一调用者 `#book`

#### Produces
`--recover` 带死记录 + carrier 时派发进行且 carrier 被清 · 被杀的那次不进账本（`waves` 不多一行；臂住在带账本的那套夹具里 —— 入账点是 `Lifecycle.#book`，`occupy` 看不见 `waves`）· `harnessAbortCount` 有写入点（有从磁盘读回的实体臂，`InFlight` 一侧另有写点旁证）· 五处作废承诺删净、删掉的位置各留一句真形（接管不记轮 · 入账只在 `ran`；`dispatch.test.ts` 的测试注释只删不留）

#### Steps
- `Lifecycle.#dispatch` 组 options 时带上腿①的授权，分两句落。① 在 `Lifecycle.advance` 的 `if (frame.recover)` 块**之前**声明 `let aborted = false;`，块内在 `authorization.kind === "blocked"` 的提前返回之后赋 `aborted = authorization.kind === "allowed" && authorization.aborted;` —— 块内 `const` 不行：`authorization` 声明在块内，而 `#dispatch` 的调用点（`Lifecycle.advance` 末尾的 `return this.#dispatch(…)`）在块外，照抄是「Cannot find name 'aborted'」；右值再用 `kind === "allowed"` 显式收窄成布尔（它读的是联合，`blocked` 已被提前返回收窄、`structure` 支仍在）。② 把这个布尔（不是整个 `authorization`；也不是 `frame.recover` —— 它在 `#dispatch` 里本就可见、还省一个入参，那是本步要分开的那种错实现；也不在 `#dispatch` 里重算）传进 `#dispatch` 的入参，`#dispatch` 里只组 `occupy(record, body, { ending, ...(aborted ? { recover: true } : {}) })` —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/advance` 绿，且 `pnpm exec tsc --noEmit -p packages/cdd-engine` exit 0（套件经 esbuild 跑源码，类型错看不见，所以这一条不能推迟到全量闸）
- 对「没有返回 `ran` 的轮」记账：`harnessAbortCount` 的写入点在**接管那条路径**上 —— `InFlight.acquire` 里 `#takeOverStale()` 返回之后、`#lock.acquire()` 之前，即清 carrier 与删记录的同一次、子进程还没起来 —— 不在 `Lifecycle.#book` 那次写上。被 abort 杀掉的轮不返回，`#book` 从不跑，与入账绑在一起就永远记不上被接管掉的那一次 —— 本步因此按触发点落；规格那一半已由编排者回填，见规格 §1.2 的落点行（`InFlight.acquire` 只在接管落到 `dead` 且 `booksAbort` 时写 `#aborts()`）。写法：`#takeOverStale()` 的返回值要分开它今天能落的三种收尾 —— 记录读成**死**（真接管一条被杀掉的轮）· 记录不可读（`corrupt`，清残骸）· 无记录但 carrier 在（`absent` + 残留 carrier，清残骸）—— 计数**只挂第一种**：腿①已判过这条记录点名的就是本次派发，所以只有在它读成死的那一格才记一次被杀的尝试；另两种清的是残骸、不计数（`release()` 先删记录、再放锁，所以「无记录 + 残留 carrier」是一个合法状态，一次什么都没接管的 `--recover` 清的就是它 —— 记成 abort 就是替一次没有发生的被杀入账，而下一个读者会把 `harnessAbortCount` 当作「被杀了几次」）。`InFlight` 因此只在「记录读成死」那一格调一次注入的计数写点；`Ledger` 加一个公开方法走它自己的单一写点（读整份文档 → `harnessAbortCount` 递增一次 → `Ledger.#write`），不添第二个写点。`InFlightOptions` 因此多一个**必需**依赖（`aborts`，形状是一个方法），缺一个组装点就编译不过。组装点是两个静态方法、不是一处：`new InFlight` 在 `Boot.phaseRun`，`new Ledger` 在 `Boot.ledgerAt` —— 前者那个 `ledger` 在 `new InFlight` 之前就已构造，`aborts: () => ledger.…()` 闭得住。这个必需项落在五处对象字面量上：`bin.ts` 的 `Boot.phaseRun` · `dispatch.test.ts` 的 `fixture()` · 同文件 `startedAtOf` 那条臂的局部 `base`（它喂两条 `new InFlight`，靠 spread 取活性桩）· `advance.test.ts` · `reads.test.ts`；测试里的那四处各接一个记账 spy，spy 只作「写点被走到过」的旁证，不当实体证据。`Ledger` 自己那一格的实体臂另落 `run/ledger/__tests__/ledger.test.ts`：现存的两条计数器臂分别是读回保留与写回形状，都不经过这个新方法 —— 写一份 `engineSelfWrittenCount` 非零的文档、调新方法一次、从 `Ledger.read()` 与磁盘字节两侧各读一次，断言 `harnessAbortCount` 恰好加一、另三个计数与 `waves` 逐字节未动，钉住「同一写点」；缺这条臂，把计数写成常量、读错单元格、另起一次写覆盖 `engineSelfWrittenCount` 三种错实现照样全绿。计数那两条臂的夹具还要先开一格参数，否则它们读不到「死」：`fixture()` 的 `new InFlight` 把活性写死成 `live: async () => true`（`starts` 恒答 null），任何种下的记录因此读成活 —— `#takeOverStale()` 走「活持有者永不驱逐」的提前返回，`acquire` 答 `held`，计数停在零，前两条臂红而第 3、4 条照旧绿。所以 `fixture(opts)` 的参数加一格活性（默认 `async () => true`，种死记录的两条臂各传 `async () => false`），在默认值上参数化同一套夹具、不另造第二套；本波动手前 `fixture()` 只收 `runner` 与 `reads`，而 `reads` 喂的是 `Child`，管不到 `InFlight` 的活性。被杀的尝试**不写 wave 行** 这条臂不住本套件、住 `advance.test.ts`：`dispatch.test.ts` 的夹具不带 `Ledger`，而 `occupy` 从不入账，入账点是 `Lifecycle.#book` —— 只有那个带 `fx.ledger` 的夹具看得见 `waves`。 —— checkable: 五条臂一起判（前四条住本套件，第五条住 `advance.test.ts`） ——「a takeover that completes the round bumps the abort count」读数为 1 ·「a takeover whose round is killed still bumps the abort count」（body 抛、`occupy` 的异常臂 `throw raw` ⇒ 仍为 1，不是 0；写入点若落回入账，这一条是唯一会红的那一处）·「no takeover leaves the abort count at zero」读数为 0 ·「a takeover with a carrier but no record sweeps and does not count」（只种 carrier、不种记录，`--recover` ⇒ 读数仍为 0；它关的是「凡清残骸都计数」这条错法）；「a killed attempt books no row in the `waves`」（种一条死记录 + carrier、`--recover` 派发前后各读一次 `fx.ledger.read()`，`waves` 逐字节相同 —— 被判掉的那一次没有行）；并保持既有臂「books `child-exit` for a non-zero exit and `completed` for a clean one」绿
- 删五处作废承诺，逐处点名：`run/dispatch/inflight.ts` 文件头 · `run/gate/authority.ts` 文件头的 leg① 段 · 同文件 `Takeover#aborted` 的 doc · 同文件 `Authority#abortAllowed` 的 doc · `run/dispatch/__tests__/dispatch.test.ts` 的 abort-fold 注释。`run/ledger/ledger.ts` 的 `COUNTER_ZERO` doc 不在这一行删，它改写真形（下一条）—— checkable: 五条字面门各 0，门只按被关住的那处的字面写 —— `grep -rn "folded into the ledger" packages/cdd-engine/src | wc -l` · `grep -rn "fold books the killed round" packages/cdd-engine/src | wc -l` · `grep -rn "and folded when it names the killed round" packages/cdd-engine/src | wc -l` · `grep -rn "never folded" packages/cdd-engine/src/run/gate/ | wc -l`（`run/dispatch/handoff.ts` 的 `missing is never folded` 是同词的另一处、不在五处名单内，所以这一条按 `run/gate/` 定域） · `grep -rn "abort fold" packages/cdd-engine/src | wc -l`；反向臂：`grep -rn "fold" packages/cdd-engine/src/run/ | grep -v __tests__ | wc -l` 仍大于 0（词干不是判据，本波动手前它就不是 0）
- 成对臂：活持有者 + `--recover` 仍拒（既有臂「never crosses a live holder, whatever the flag says」不动）；死持有者 + carrier + 无 flag 仍拒且印 `--recover` 那句（落在 `run/gate/__tests__/gate.test.ts` 的 verdict 读数上 —— 它本波动手前只有 `alive:false` 配 `recover:true` 的臂，缺无 flag 的那一条）；**判别臂分两处落、写明分工**（一处不许假装覆盖另一处）：① 身份半句由 `run/advance/__tests__/reads.test.ts` 判（真 `AdvanceReads`，该文件本波动手前零处 `stale(`）—— `AdvanceReads.stale` 要四条身份（`slug` · `phase` · `cycle` · `attempt`）全等且记录读成死，四条各一条臂（全等 ⇒ true，每条单独不符 ⇒ false）；② 派发半句由 `run/advance/__tests__/advance.test.ts` 判，但那一套件的 `LifecycleReads` 是桩（`stale: () => false` · `reopenRequested: () => false` · `preflight` 桩必须与生产一样带上 `...(facts.recover ? { recover: true } : {})` —— 这是第三个桩格，与另两个并列），`Authority.takeover` 直接吃桩、记录的四条身份在那一套件里从不被读 —— 所以它只判「授权为真 ⇒ carrier 被清、派发进行；授权为假 ⇒ 不派发、记录与 carrier 都在」，两半的 `stale` 桩显式各给 `() => true` / `() => false`（`reopenRequested` 两半都 `() => true`：腿②不成立时 `Authority.takeover` 答 `blocked`、`Lifecycle.advance` 在 `#dispatch` 之前返回，这条臂到不了派发）。第三个桩格缺了会怎样要写进夹具注释：`PreFlight.#inFlightRefusal` 对死记录一律答 `held`，`Lifecycle.advance` 在 `#refused` 就返回，永远进不到 `if (frame.recover)` 那一块 —— 正负两半都停在门前，既不会红在「送裸 `frame.recover`」上，也不会红在它想判的那件事上。否定半句要用一条**指别轮**的死记录（`slug` · `phase` · `cycle` · `attempt` 四条与本次派发全异）+ carrier：`stale` 桩答 false ⇒ `aborted` 为 false ⇒ `recover` 不进 `occupy` 的 options，本轮拒在 occupancy 的 `held` 上（不是 double-gap 那一行 —— 腿②成立时 `takeover` 答 `allowed`），记录与 carrier 都还在；送裸 `frame.recover` 的错实现正好在这一半红（它会把别人那一轮的记录与 carrier 一起清掉），而「记录指向本轮」的每条场景逐条同绿 —— 所以两半合起来才是这条判别臂：身份半句关的是「`stale()` 不判四条」，派发半句关的是「`occupy` 收裸 flag」，任一处漏改都有一处红。死记录要靠种一份外来 pid 的 record 文件 + carrier，`run/advance/__tests__/advance.test.ts` 里引擎自己写下的那条记录 pid 取 `process.pid`（读成活）；手种的那条（`pid` 为 1、`startedAt: FIXED_NOW`）读成死 —— 判活性两个方向都种得出来，carrier 仍要另种。身份半句那四条臂按同一份 fixture 的四次重种写（只改一条、其余三条留等）—— checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/advance src/run/gate src/run/dispatch` 绿，且 `grep -c "facts.recover" packages/cdd-engine/src/run/advance/__tests__/advance.test.ts` 为 1（第三个桩格的字节凭据 —— **当时的读数**：本波动手前 0，本步交付后 1；那一格后来由 Task 6 第 2 步按同一个桩改名成 `facts.cutover`，重跑本步的门会红，这不是回归）
- 边界守卫（不是交付门：它本波动手前已为 0，「动手之前是红的」不适用于它；它关的是 Acceptance 的「`Lock` 一个字节不动」）：`grep -rn "rmSync" packages/cdd-engine/src/run/ | grep -v __tests__ | wc -l` 为 0 —— 生产代码里 carrier 只由 `Lock.discardCarrier()` 清，在 `PreFlight` 或 `#takeOverStale` 旁边补一次 `rmSync` 的错法会让第 2、4 步的每一条行为臂照样绿。测试文件用 `rmSync` 清临时目录不在此列。
- 删掉的位置各留一句真形（删一处、补一处）：`run/gate/authority.ts` 的 leg① 头注与 `Takeover#aborted` 的 doc 在去掉 fold 分句后写出 —— 接管一条读成陈旧的记录、为这次派发放行、不替它记一轮，入账只发生在 occupancy 返 `ran` 的那一轮，被杀的次数留在 `harnessAbortCount` 上（leg① 头注里钉住 `the takeover books no round`）；`run/dispatch/inflight.ts` 文件头把 fold 那句换成 `the takeover clears the carrier and removes the record; it books no round`；`COUNTER_ZERO` 的 doc 换成真形 —— 本相位起 `harnessAbortCount` 由 `Ledger` 的单一写点递增，另三个计数仍原样透传（由 shipped engine 写）；`dispatch.test.ts` 的注释只删 fold 分句，测试注释不承担真形 —— checkable: `grep -c "the takeover books no round" packages/cdd-engine/src/run/gate/authority.ts` 为 1 · `grep -c "it books no round" packages/cdd-engine/src/run/dispatch/inflight.ts` 为 1（本波动手前两条各 0）· `grep -rn "increments none" packages/cdd-engine/src | wc -l` 为 0，且 `harnessAbortCount` 由第 2 步的实体臂从磁盘读回（`ledger.test.ts`：恰好加一、另三个计数不动），第 2 步的 spy 只作写点旁证

#### Acceptance
`--recover` 在「死记录 + carrier」上放行，且**没有第二份 `rmSync`** —— carrier 只由 `Lock.discardCarrier()` 清，`Lock` 一个字节不动（第 5 步的边界守卫）· 被杀的尝试在 `waves` 里零行（臂落在带 `fx.ledger` 的 `advance.test.ts` —— 入账点 `Lifecycle.#book` 才看得见 `waves`）；`harnessAbortCount` 在接管那条路径上增一（实体臂落在 `ledger.test.ts`，从 `Ledger.read()` 与磁盘字节两侧读回；`dispatch.test.ts` 的 spy 只作旁证） —— 接管后本轮跑完与被杀两半各一次，无接管为零，只有 carrier 的残骸也为零（这个数只数被杀的尝试，清残骸不入账） · 判别臂的两半分居 `reads.test.ts`（记录的四条身份）与 `advance.test.ts`（授权真假 ⇒ carrier 去留）· 五处作废承诺零命中、删掉的位置各有一句真形 · 活持有者照旧拒绝

#### DependsOn
none

### Task 2: 引擎 · 一个事实的答案必须一致（真派发拒面 + 预览）

#### Objective

**已交付**（波 `1,2`：implement · review · fix 三面都已 completed）。本块里写成 `本波动手前：N` 的读数是那一波动手时的值，不是今天的树；已经落地的结论按过去时读。

同一个 `InFlight.inspect` 的状态被读不止一次（门一次 · 占位在 `held` 后一次 · 取锁失败再一次），而三个选字点今天把「记录已死」印成持有者身份句（预览的 `lock:` 行 · 结构腿的 `#heldReportOf` · occupancy 的 `#heldReport`）。把选字点改成按记录的活性选：身份句只在记录读成活着时印；记录读成死时不印身份句 —— 预览把状态交给 `checked:` 的 `in-flight:` 行（那一行本来就按 `stale` / 第四态选字），两个拒面印与它同一句的 stale 词（目标事实缺失走第四态）。不并成一次读 —— 并了之后拒面会印出门那一刻的记录，而另一个派发可能在两次读之间赢得锁。

#### Files
packages/cdd-engine/src/surface/render/preview.ts · packages/cdd-engine/src/surface/index.ts · packages/cdd-engine/src/surface/render/route.ts · packages/cdd-engine/src/surface/words/words.ts · packages/cdd-engine/src/surface/render/__tests__/render.test.ts · packages/cdd-engine/src/surface/words/__tests__/words.test.ts · packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts

#### Consumes
规格 §1.5 · `IN_FLIGHT.lockHeld` / `IN_FLIGHT.held` / `IN_FLIGHT.stealable` / `IN_FLIGHT.targetGone` 的词表 · `Cli#heldReportOf` 的入参类型 `Extract<InFlightReading, {kind:"held"}>`（带 `alive` / `targetGone` 两个字段）· `WORDS.checked.inFlight.stale` 的字面（引擎里唯一带 `{pid}` 的 stale 行）

#### Produces
预览的 `checked:` 行与两个真派发拒面对同一个状态给出同一句话 · stale 词只有一个填充器 · 状态词表零改动

#### Steps
- 预览面：`Preview.#heldBlock` 组行时先判这份 `InFlightState` 的死态 —— 记录读成**死**时，`lock:` 行（`#lockValueOf` 经 `inFlightLock` 印的持有者身份句）与 `inFlightTakeoverHint` 提示行**都不出**，状态留给 `checked:` 的 `in-flight:` 行（`RouteRenderer.#inFlightWord` 那一行本来就按 `stale` / 第四态选字；`Run.previewOf` 交出的 `state` 与 `checked` 出自门的那同一次读，两处不可能不一致）。一个事实一个家：预览整份输出里该状态恰出现一次。本波动手前它在那份输出里出现两次（`lock:` 行念 `held by pid 42`、提示行念 `the holding process is gone`），先跑一次记下。规格 §1.5 的这一半已由编排者回填成「预览不出 `lock:` 行、也不出接管提示行，该状态只由 `checked:` 的 `in-flight:` 行承载」—— 收窄的理由是同一句落在两行里就是这次要消的那对重复（照原样改 `lock:` 行，它与提示行会逐字节相同）—— checkable: 新臂「the preview says one thing about a dead record」，取法见第 2 步第 ③ 条 Cli 级 stdout：同一份输出里不再同时出现 `held by pid` 与 `the holding process is gone`，且 `checkedWords().inFlight.stale`（第四态时是 `inFlightTargetGone` 那一句）在该份输出里的出现次数为 1
- 两个真派发拒面各按同一判据选字：`Cli#heldReport`（occupancy 的 hold；`#reportHeld` 只是调它的一层，字段填充在 `#heldReport`）与 `Cli#heldReportOf`（结构腿的 `held` 拒面；`#writeStructureBlocked` 自己一个字段也不填）都读那份投影的 `alive` / `targetGone`：活着照旧 `inFlightHeld`，读成死时 `targetGone` 非空走第四态（`inFlightTargetGone`）、否则印 stale 那一行。**occupancy 的 hold 那条是规格 §1.5 与 `引擎 · 死记录拒语` 的主体**：不带 `--recover` 的死记录在 `PreFlight.#inFlightRefusal` 就被判成 `held`（`gate: "in-flight"`），`Lifecycle.#refused` 对 `gate === "in-flight"` 答 `{kind:"held"}`，`Cli#reportHeld` 调 `#heldReport` 印出 —— 它就是规格 §1.1 记下的症状路径，臂要落在这里。`#heldReportOf` 的 `reason:"held"` 支在生产里到不了：`reason:"held"` 只由 `#inFlightRefusal` 产出、且只挂 `gate:"in-flight"`，而 `#refused` 对 `gate === "in-flight"` 从不答 `blocked` —— 按同一判据改它是为了将来，不拿它当那条的主体，也不为它造一个 `#refused` 从不产出的桩形状（这个事实记在这里；删死支是另一件事，不在本相位）。不带新词、不加字段。stale 词的填充收成**一个**门面：`Words#inFlightStale(pid)`（本波动手前唯一现成的填法是 `RouteRenderer.#inFlightWord` 的 private static 分支；`Words` 的公开填充器只有 held · takeoverHint · lock · targetGone 四个），三处走它 —— `#heldReport` · `#heldReportOf` · `RouteRenderer.#inFlightWord` 的 `stale` 支；词的字节一个不改。臂的唯一合法落点是 `surface/commands/__tests__/commands.test.ts` 的 `Harness`（它驱动 `Cli` 且能桩住 `run`，而两个填充器都是私有的；`run/gate/__tests__/gate.test.ts` 断的是 verdict 读数 `holding.alive`，印出来的字节它看不到）—— 三条臂（两个真派发拒面里只有 occupancy 可达，`#heldReportOf` 的 `held` 支本波动手前不可达，不为它造一个 `#refused` 从不产出的桩）；死记录那两条按 `{kind:"held", alive:false, targetGone:[]}` 取：① **occupancy 的 hold**（`run.advance` 桩答 `{kind:"held", state:{kind:"held", record:{…, pid:42}, alive:false, targetGone:[]}, checked:[]}`）⇒ 拒面 stderr 含 stale 词、不含身份句 `is already in flight` —— 这条是规格 §1.5 的主体；② **同一夹具的活持有者**（只把 `alive` 换成 `true`）⇒ stderr 含 `IN_FLIGHT.held` 的首句 `a dispatch is already in flight`、不含 stale 词 —— 它与 ① 同夹具、一红一绿，才分得开「按活性选字」与「恒印 stale」两种实现（本波动手前全树没有一条断言拒面字节含这一句的臂，只有词表模板与填充器臂；只测 ① 会让恒印 stale 全绿）；③ **预览**（`--dry-run`；`run.preview` 桩答 `{kind:"held", state:{kind:"held", record:{…, pid:42}, alive:false, targetGone:[]}, checked:[{row:"in-flight", reading:{kind:"in-flight", state:"stale", pid:42}}]}` —— `checked` 必须带上 in-flight 那一行，否则 stale 词一次也不出现、计数那半句无从判；held 块由 `Cli.#reportPreview` 经 `Cli.#writeLines("stdout", …)` 印出）⇒ 取 stdout，含 stale 词、不含 `held by pid`，且该状态恰出现一次 —— 预览的证据在 stdout，拒面的证据在 stderr，两面各判各的那一句。身份句的标记分别是 `IN_FLIGHT.held` 的 `is already in flight` 与 `IN_FLIGHT.lockHeld` 的 `held by pid`；stale 词本身就是 `stale holder — pid …`，所以「不含 `pid`」不可能成立、不能当判据 —— checkable: ① 与 ③ 各判含 stale 词且不含身份句（③ 另判该状态在该份输出里恰出现一次）、② 判含 `a dispatch is already in flight` 且不含 stale 词
- 既有臂按新断言面改写，与第 1 步同批（不许留下一条断言旧形状的臂）：`surface/render/__tests__/render.test.ts` 的「renders the held block's three lock facts and the dead holder's hint」本波动手前对 `dead` / `gone` 两个 `preview.heldBlock(…)` 读数各取 `dead[2]` / `gone[2]` 判 `stealable` / `targetGone`，第 1 步之后死记录既不出 `lock:` 行也不出提示行，这条臂必红 —— 改写后它判：活持有者仍有 `lock:` 身份行；`checked: []` 时死态与第四态的块只剩 `header` 与恒印的 `checked:` 标题两行（`heldBlock` 末尾无条件拼 `checkedBlock`，而它恒先印 `checked:` 标题，按两行写；别顺手把 checked 块也压掉 —— 那会让该状态一次也不出现，第 2 步第 ③ 条的计数会红；这一处的判别力在「不印 `lock:` 与提示行」上，出现次数的判别在第 2 步第 ③ 条 Cli 级臂），标题随断言改 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/surface src/run/gate` 全绿（`run/gate/__tests__/gate.test.ts` 本任务不动 —— Task 1 第 4 步会往它加一条无 flag 的 verdict 臂；它只断言 verdict 读数、不断言印出来的字节，拒面的字节臂不落在那里）；`grep -c "the dead holder's hint" packages/cdd-engine/src/surface/render/__tests__/render.test.ts` 为 0（按旧形状起的标题不再留在套件里）；`grep -rn 'checked\.stale\.replace' packages/cdd-engine/src | wc -l` 为 0（本波动手前 `route.ts` 一处，是本步唯一「动手之前是红的」填充门）；边界守卫（本波动手前已为 0，不作交付门，关的是「三处各写一份填充」这条错法）：`grep -rn 'replace("{pid}"' packages/cdd-engine/src/surface/render/preview.ts packages/cdd-engine/src/surface/index.ts | wc -l` 为 0；且 `words.test.ts` 有一条填充器臂 —— `Words#inFlightStale(42)` 逐字节等于模板把 `{pid}` 填成 `42`（模板其余字节不动）

#### Acceptance
记录读成死时，预览那一行只由 `checked:` 行承载（该状态在该份输出里恰出现一次）、occupancy 的 hold 拒面印 stale 而不印身份句（规格 §1.5 的主体；`#heldReportOf` 的 `held` 支本波动手前不可达，按同一判据改、不设臂）· stale 词只有一个填充器 · 词表零新增 · 活持有者仍印身份句（同一夹具的活臂与死臂成对）

#### DependsOn
none

### Task 3: kairos · 六份派发段与三个环

#### Objective

**已交付**（波 `3`：implement · review 已 completed，这一波没有 fix 面）。本块里写成 `本波动手前：N` 的读数是那一波动手时的值，不是今天的树；已经落地的结论按过去时读。

六份 SKILL.md 的派发段各写三件事：**代价**（主语是 `CommandScope` 为 `dispatch` 的那三行，读命令与预览不在内）· **读法**（整份读一次、在任何别的命令碰它之前；查询不许是首次读）· 删掉旧的三串禁令（它们列举的是代理）。三个真正派发引擎轮的流程（`cdd-dev` · `cdd-plan` · `cdd-spec-writer`）另写两件：**账本按线**（wave / document / branch，读 `end.cause` 不读退出码；被杀的那次不入账）与**环的闭线条件**；写权的理由各写一句、只点引擎的答复 `doc-drift`，机制解释留在 `cdd-design` I2。

#### Files
packages/kairos/skills/cdd-dev/SKILL.md · packages/kairos/skills/cdd-plan/SKILL.md · packages/kairos/skills/cdd-spec-writer/SKILL.md · packages/kairos/skills/cdd-design/SKILL.md · packages/kairos/skills/cdd-close/SKILL.md · packages/kairos/skills/cdd-docs-review/SKILL.md

#### Consumes
规格 §2.1–§2.3 · §3.1–§3.2 · `CLI_COMMANDS` 的 `CommandScope` · 三份环退出句的既有字节

#### Produces
六份派发段各带代价与读法 · 三份带账本按线与闭线条件 · 三处写权只点 `doc-drift`

#### Steps
- 六份：把「Output filtering is forbidden — no piping to …」那串换成顺序规则（整份读一次在前、查询不是首次读）；把「同步跑的后果」写进派发义务那句，主语 = `CommandScope` 为 `dispatch` 的那三行（前台跑会被杀而不是变慢，abort 留下一条挡住下次派发的 in-flight 记录）—— checkable 只钉这两件事的字节，`dispatch` 这个到处都在的词不作证据，五条门本步之前各为红（本波动手前 `no piping to` 六份各 1，另四条各 0，先跑一次记下）：`grep -c "no piping to" packages/kairos/skills/*/SKILL.md` 六份各 0 · `grep -c "a dispatch-scope command is killed, not slow" packages/kairos/skills/*/SKILL.md` 六份各 1（**当时的读数**：本波动手前 0，本步交付后 1；Task 5 第 1 步按消费者形态把主语换成三个动词，今天的字节是 `so one of those three is killed, not slow` —— 重跑本步的门会红，这不是回归） · `grep -c "read the whole output once" packages/kairos/skills/*/SKILL.md` 六份各 1 · `grep -c "the query may never be the first read" packages/kairos/skills/*/SKILL.md` 六份各 1 · `grep -c "blocks the next dispatch" packages/kairos/skills/*/SKILL.md` 六份各 1（先后三条正向门只关了「被杀而不是变慢」，代价的后半句 —— abort 留下一条挡住下一次派发的 in-flight 记录 —— 本波动手前六份各 0；只写前半的正文让读者知道它会死，不知道下一次派发会被它挡住）；另：改写派发段时不动 `cdd-dev` 的 `implement-wave` 逐字引用的那三句恢复句（`recovery-wording.test.ts` 守它们，由 Task 4 的全量闸跑到）—— 规格验收「六份 · 恢复句不动」由这一句认领
- 三份环（`cdd-dev` · `cdd-plan` · `cdd-spec-writer`）：环退出加闭线条件（无 blocker 的评审 + 修复落地 ⇒ 闭；返回过 blocker ⇒ 修复后一次确认性评审；由 `next:` 指路）。三份各写自己那句、不要求逐字相同，所以门钉的是这个条件的两个短语。**两条都是当时的读数**（本波动手前六份各 0，本步交付后三份各 1、另三份各 0），此后不作可重跑的门；本步只认领**确认性评审**那一半 —— 无 blocker 即闭那一半已由 Task 8 第 1 步按四态重写取代（那句两态字节今天六份各 0，它被 `a warn-only round closes after its fix` 与 `no fix round` 两句拆成二、三两态），重跑本步的门会红，这不是回归：`grep -c "closes when a review returns no blocker" packages/kairos/skills/*/SKILL.md`（无 blocker 即闭那一半的当时读数）· `grep -c "one confirming review" packages/kairos/skills/*/SKILL.md`（返回过 blocker 那一半，今天的读数仍成立：三份各 1、另三份各 0）· `pnpm -C packages/kairos exec vitest run` 只作旁证（它关的是 `skill-anatomy` 的标题注册表 —— 本波动手前就已 exit 0，当不了本步的交付证据），不作唯一判据
- 三份的账本句各按自己那条线写；`cdd-dev` 写两条（wave + branch，落在同一句里），另两份各写 document；两半都要落字 —— 「读 `end.cause` 不读退出码」与「被杀的那次不入账」。线的名字按共享短语钉，本波动手前六份各 0（本步之前先跑一次记下）：`wave ledger` · `branch ledger` · `document ledger`。`grep -c` 按行计数、六份的派发段各是一行，一个总数分不开「写了两条」与「只写了一行」，所以门逐份判 —— checkable: `grep -c "wave ledger" packages/kairos/skills/cdd-dev/SKILL.md` 为 1 · `grep -c "branch ledger" packages/kairos/skills/cdd-dev/SKILL.md` 为 1 · `grep -cE "wave ledger.*branch ledger|branch ledger.*wave ledger" packages/kairos/skills/cdd-dev/SKILL.md` 为 1（两条线落在同一句）· `grep -c "document ledger" packages/kairos/skills/cdd-plan/SKILL.md` 为 1 · `grep -c "document ledger" packages/kairos/skills/cdd-spec-writer/SKILL.md` 为 1 · 三份各 1 处 `the killed attempt books no row`（本波动手前 0）；反向门 —— 板面上有行的每一种线都有一份在记它：三份合并去重 `grep -ohE "wave ledger|branch ledger|document ledger" packages/kairos/skills/{cdd-dev,cdd-plan,cdd-spec-writer}/SKILL.md | sort -u` 逐字为 `branch ledger` · `document ledger` · `wave ledger` 三行，既不缺一条也不多一条。这三条门只钉线的名字与「被杀的那次不入账」，管的是一半；另一半「读那一行的 `end.cause`，不读退出码」要有自己的字节门，否则三句线名 + 一句 killed attempt 的字面能让每一步全绿而前半句零字节落地（`exit code` 当不了门：`never by exit code 0` 本波动手前六份各 1，动手之前就绿）—— `grep -c "end.cause" packages/kairos/skills/{cdd-dev,cdd-plan,cdd-spec-writer}/SKILL.md` 三份各 1（本波动手前六份各 0，是本步之前为红的凭据）。再加一条反向门 —— 不派发的三份不得获得账本句（写进去就是让它们说自己没有的东西）：`grep -cE "wave ledger|branch ledger|document ledger" packages/kairos/skills/{cdd-close,cdd-design,cdd-docs-review}/SKILL.md` 逐份为 0 —— 它不是交付门（本波动手前已是 0，「动手之前是红的」不适用于它），判的是落笔之后仍为 0，关的是「顺手给不派发的三份补一句账本」这条错法
- 三处写权点 `doc-drift` 与「同一个面递回来」，不复述后果句（后果句 `the shortcut costs a round and changes nothing` 只有一个家 —— `cdd-design` I2，机制解释也在那里）：落在 `cdd-dev` I2 · `cdd-plan` I3 · `cdd-spec-writer` 派发段的 `**Write authority**` 半段，不在两处 I1 复述行 —— checkable 两条一起才关得住「只点答复、不复述后果」（`doc-drift` 本波动手前三份各 0，后果句本波动手前只有 `cdd-design` 一处）：`grep -c "doc-drift" packages/kairos/skills/{cdd-dev,cdd-plan,cdd-spec-writer}/SKILL.md` 三份各至少 1 · `grep -c "the shortcut costs a round and changes nothing" packages/kairos/skills/*/SKILL.md` 逐份读，`cdd-design` 为 1、其余五份各 0 —— 这条门钉的是后果句，不是 `hands the same face back` 那串字面：规格 §3.1 要三份写下的正是「引擎答 `doc-drift` 并把同一个面递回来」，拿那串字面当门会把照规格写下的那句判红；`cdd-design` 那处是既有原句，不参与这条门

#### Acceptance
六份各写自己那句、无整段复制 · 三份带闭线与按线账本，账本句的两半（读 `end.cause` 不读退出码 · 被杀的那次不入账）各有字节门 · 不派发的三份不带账本句（写进去就是让它们说自己没有的东西）· `doc-drift` 的机制解释仍只有一个家 · `skill-anatomy` 与 kairos 全套绿

#### DependsOn
1, 2

### Task 4: 变更集与收口证据

#### Objective

**已交付**（波 `4`：implement · review · fix 三面都已 completed）。本块里写成 `本波动手前：N` 的读数是那一波动手时的值，不是今天的树；已经落地的结论按过去时读。

两包各一条 changeset（`cdd-engine` minor · `kairos` minor），枚举而不写数；`docs/kairos/records/p52.md` 追加 `## 结果与证据`，并把 `## 意图` ② 里那条已被删掉的承诺改成「被删掉 + 为什么」。

#### Files
.changeset/p52-recover-path.md · .changeset/p52-loop-disciplines.md · docs/kairos/records/p52.md

#### Consumes
Task 1–3 的交付 · 规格的 Acceptance criteria

#### Produces
两条 changeset · 记录的第二节与 `## 意图` ② 的更正

#### Steps
- 两条 changeset：引擎那条写 `--recover` 的接管接上、被杀不入账与计数、两处报告一致；kairos 那条写六份派发段与三项环纪律 —— checkable 按文件名判存在（本波（`4`）动手前两份文件都不存在，所以这两条动手之前是红的；该波已闭，两份都在树上）：`ls .changeset/p52-*.md | wc -l` 为 2，且 `grep -c '^"@oscaner-skills/cdd-engine": minor' .changeset/p52-recover-path.md` 为 1、`grep -c '^"@oscaner-skills/kairos": minor' .changeset/p52-loop-disciplines.md` 为 1；`pnpm run changeset status` 只作「形状能读」的辅证（P51 的两条仍待消费，它今天就会说这两个包，当不了「存在」的证据），`pnpm exec vitest run scripts/__tests__/changeset-levels.test.ts` 绿
- `p52.md` 追加 `## 结果与证据`：逐条列规格 `### Acceptance criteria` 的条目，每条一行结论。条目以规格那一节为唯一来源 —— 不写数，也不手抄一份自己的清单。抽取口径写死到结构面上：**逐行取每条 `- ` bullet 行首的那一个反引号锚点** —— 行首 `- ` 之后紧跟一个反引号，取到下一个反引号为止（一条 bullet 一个；该节其余内联代码片段不算锚点，它们是被引用的名字，不是验收条目），边读边取、不抄、不数；记录里每个锚点写出恰一行，行首就是那个锚点 —— checkable: 文件含该节，且本步写下的每个锚点在记录里恰出现一行、行首就是它（宽读会把该节每条内联代码片段都要求一行，与同一句的「不手抄一份自己的清单」正面冲突，所以口径只认 bullet 行首那一个）。**锚点集的相等判定不落在本步**：它与 Task 5 的 Acceptance 同形，只住 Task 8 的末步（那是最后一条改动），在那里两侧取同一口径判集合相等 —— 落在此处这条门在它自己的步上永远绿不了，因为那些锚点里有一部分属于当时还没入库的 Task 5–9，而唯一能提前让它变绿的修法（先把记录行重排、把缺的行补齐）正是 Task 8 末步的写入面，提前做就与「最后一条改动」冲突
- `docs/kairos/records/p52.md` 的 `## 意图` ② 那半句改成它今天的事实：三样残留那一条**被删掉**，并写上为什么 —— `--recover` 走通之后编排者不会想到手工清，症状不是纪律（规格「不写什么」那一节里「不写『清 in-flight 记录与 carrier』的说明」那条，与 Rejected ①；按**标题**引用、不按编号 —— 编号是位置的第二份副本，规格一动它就指错节）。理由必须坐在那半句里，不能只靠 `## 结果与证据`：那一节只回规格的验收锚点，不另立一条、不补一行，读者从这两节本该读得出「被否了」还是「没做」，缺这一句两种读法都成立，而记录里没有一句能分开它们 —— checkable: `grep -c "Rejected ①" docs/kairos/records/p52.md` 为 1，且第 2 步的锚点判据仍成立（每个抽到的锚点在记录里恰一行，窄读口径不变）
- 全量闸 —— checkable: `pnpm run validate` exit 0

#### Acceptance
两条 changeset 均为 minor 且枚举不写数 · 记录第二节落地，且 `## 意图` ② 读出「被删掉 + 为什么」 · `pnpm run validate` exit 0

#### DependsOn
3

### Task 5: 消费者面纯度 · 六份去内部名 · 一条 sweep 臂

#### Objective

**已交付**（波 `5,6`：implement · review · fix 三面都已 completed）。本块里写成 `本波动手前：N` 的读数是那一波动手时的值，不是今天的树；已经落地的结论按过去时读。

六份 SKILL.md 的派发段本波动手前各带一处引擎内部名（`surface/commands/declare.ts#CLI_COMMANDS` · `CommandScope`），
而消费者装的是包、没有 `packages/cdd-engine/src/`。把主语换成它可观察的形态 —— 三个会占住这棵树的动词
（`implement` · `review` · `fix`）与「读命令与 `--dry-run` 不在此列」；再加一条 sweep 臂把规格那一行点名的三类内部名（引擎源路径 · 注册表名 · 私有成员名）都钉在随包正文的零，
并在 `AGENTS.md` 那条 purity 规矩末尾补一句「它由哪条臂看着」。

#### Files
packages/kairos/skills/cdd-dev/SKILL.md · packages/kairos/skills/cdd-plan/SKILL.md · packages/kairos/skills/cdd-spec-writer/SKILL.md · packages/kairos/skills/cdd-design/SKILL.md · packages/kairos/skills/cdd-close/SKILL.md · packages/kairos/skills/cdd-docs-review/SKILL.md · packages/kairos/tests/grep-sweep-regression.test.ts · AGENTS.md · docs/kairos/records/p52.md

#### Consumes
规格 §2.1 的「消费者形态」条 · 规格验收 `六份 · 消费者形态` · `AGENTS.md` 的 consumer-surface purity · 既有的 `grep-sweep-regression.test.ts` 词表式扫法

#### Produces
六份零引擎内部名 · 一条按形状的 sweep 臂，三类内部名各有一类（源路径与注册名是交付门，私有成员名是本波动手前已 0 的前向守卫）· `AGENTS.md` 那一句门声明 · 记录里的对应证据行

#### Steps
- 六份：把 `surface/commands/declare.ts#CLI_COMMANDS` 与 `CommandScope` 换成可观察形态（三个动词 + 读命令与预览不在此列）。**动手之前先记红**：`grep -c "declare\.ts" packages/kairos/skills/*/SKILL.md` 本波动手前：六份各 1 —— checkable: 落笔后同一命令六份各 0
- sweep 臂：在 `packages/kairos/tests/grep-sweep-regression.test.ts` 加一条**按形状**的扫法 —— 源路径与注册名一支 `grep -rnoE "(surface|run|env|docs)/[-a-z0-9/_]+\.ts|src/[-a-z0-9/_]+\.ts|CLI_COMMANDS|CommandScope" packages/kairos/skills/ --include=*.md` 的命中数 = 0。形状按引擎源的**四个切片**写全（`surface` · `run` · `env` · `docs` —— 只钉三个前缀时，「引擎源路径钉在零」这句话只钉住了三分之二），字符类按引擎自己的文件名取形（连字符的是多数：`docs/grammar/doc-body.ts` · `env/process/child-runner.ts`；`[a-z/]` 让 `env/` 与 `docs/` 里所有连字符文件漏掉），`src/` 那一支留给没有切片归属的两个根文件（`bin.ts` · `entry-guard.ts`）。**动手之前先记红**：本波动手前命中非零 —— 每份 skill 各三处（`surface/commands/declare.ts` · `CLI_COMMANDS` · `CommandScope`），故按形状的扫法本波动手前是红的；本步不记具名总数（树一动它就过期），只记「> 0」。第三类**先取树定形、不猜正则**：消费者没有 `packages/cdd-engine/src/`，所以「引擎类名 + `#` 成员标记」写进正文（`Cli#heldReport` 这一族）同样是内部名，而它是规格那一行点名的三类里的第三种 —— 前两类的臂不看它，它在本波动手前是空集；取树：`grep -rnoE '[A-Za-z][A-Za-z0-9]*#[a-z][A-Za-z0-9]*' packages/kairos/skills --include=*.md` 本波动手前为 0，所以这一条是**前向守卫**，不是交付门（交付门是前两类），落笔后仍记为 0。形状**只收 `#` 一支**：点号形态在散文里与文件名、产品名不可区分（`README.md` · `SKILL.md` · `Node.js` 各命中一条），而前向守卫一旦对正当散文叫红，下一个人会去削弱它而不是去读它 —— 裸的 `Type.member` 因此不覆盖。近邻样本按两向写进自检：四个切片各一条源路径（含 `env/process/lock.ts` 与 `docs/grammar/doc-body.ts`）· `src/entry-guard.ts` · 两个注册名 · `Cli#heldReport` 必中；三个动词 · `--dry-run` · 上面那三个文件名必不中；臂的正则按实现当时的树形写、两向实跑证明它分得开：把 `docs/grammar/doc-body.ts` 与 `Cli#heldReport` 写进任一份 SKILL.md ⇒ 该臂红（两个形状各一次），删回 ⇒ 绿；把 `README.md` · `SKILL.md` · `Node.js` 写进去 ⇒ 仍绿（旧形状在这里是四条命中） —— checkable: `pnpm -C packages/kairos exec vitest run tests/grep-sweep-regression.test.ts` 绿，前两类把它改回旧文本时该臂红（两向实跑一次），第三类按同一次注入判红、删回判绿
- `AGENTS.md`：在那条 purity 规矩末尾补一句门声明（「由 `packages/kairos/tests/grep-sweep-regression.test.ts` 的按形状扫法钉在零」）—— checkable: `grep -c "sweep-regression" AGENTS.md` ≥ 1
- `docs/kairos/records/p52.md` 的 `## 结果与证据` 补一条，对上规格的验收 `六份 · 消费者形态` —— checkable: 记录里以该锚点开头的一行存在。**不写数**：锚点集的相等判定由 Task 8 的末步做（那是最后一条改动，早一步判就会过期）

#### Acceptance
六份零引擎内部名 · sweep 臂覆盖规格点名的三类（前两类两向实跑：旧文本红、新文本绿；第三类是今天已 0 的前向守卫，注入一次判红）· `AGENTS.md` 的门声明落地 · 记录里以 `六份 · 消费者形态` 开头的一行存在（**不写数** —— 锚点集的相等判定留给 Task 8 的末步，那是最晚一条改动，早一步判就会过期）· `pnpm -C packages/kairos exec vitest run` 与 `pnpm run validate` 绿

#### DependsOn
4

### Task 6: 接管改判活性 · `--recover` → `--cutover`（引擎侧）

#### Objective

**已交付**（波 `5,6`：implement · review · fix 三面都已 completed）。本块里写成 `本波动手前：N` 的读数是那一波动手时的值，不是今天的树；已经落地的结论按过去时读。

把授权的判据从**身份**换成**活性**：一条死记录（无论它点名的是哪条命令、哪一轮）都可以被接管；身份只回答一个问题 —— 这次接管算不算本轮的 abort（`booksAbort`），它决定计数、不决定授权。旗标改名 `--cutover`，拒语改成只报事实（谁挡着：命令 · 轮次 · slug），让消费者自己判活性。

#### Files
packages/cdd-engine/src/run/advance/reads.ts · packages/cdd-engine/src/run/advance/frame.ts · packages/cdd-engine/src/run/advance/lifecycle.ts · packages/cdd-engine/src/run/gate/authority.ts · packages/cdd-engine/src/run/gate/preflight.ts · packages/cdd-engine/src/run/dispatch/inflight.ts · packages/cdd-engine/src/surface/commands/declare.ts · packages/cdd-engine/src/surface/commands/implement.ts · packages/cdd-engine/src/surface/commands/review.ts · packages/cdd-engine/src/surface/commands/fix.ts · packages/cdd-engine/src/surface/words/words.ts · packages/cdd-engine/src/surface/render/route.ts · packages/cdd-engine/src/surface/index.ts · packages/cdd-engine/src/run/advance/__tests__/reads.test.ts · packages/cdd-engine/src/run/advance/__tests__/advance.test.ts · packages/cdd-engine/src/run/dispatch/__tests__/dispatch.test.ts · packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts · packages/cdd-engine/src/run/gate/__tests__/gate.test.ts · packages/cdd-engine/src/surface/words/__tests__/words.test.ts · packages/cdd-engine/src/surface/words/__tests__/words.guard.test.ts · packages/cdd-engine/src/surface/render/__tests__/render.test.ts · packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts —— 末三份与本任务的生产改动**同批改**（正字钉、字节断言与类型字面一起走），不是「顺手修」

#### Consumes
规格 §1.2 的新决策 · `AdvanceReads.stale()` 的四条合取 · `InFlightState` 的三态（`held` 的 `alive` · `corrupt` 的 `locked` · `absent`）· `Authority.abortAllowed` 的入参 · `InFlightReading` 投影（gate 的持有者读面）· `WORDS.inFlight` 的各句

#### Produces
`--cutover` 接管任何死记录（死 · 不可读带 carrier · 只剩 carrier 三格）· 身份只决定计数（`booksAbort`）· 拒语报事实不承诺 · 引擎源里旗标拼法与选项键零命中，而 `recovery` 三句一字不动（它们说的是工作树的处置，不是旗标）

#### Steps
- `reads.ts` 与状态的第三态：把 `stale()` 拆成两问 —— `takeable(holding)` 供授权，答真当且仅当「有陈旧站位、没有活着的持有者」三格之一：记录读成死（`kind === "held" && !alive`）· 记录不可读（`kind === "corrupt"`）· 无记录而 carrier 在（`kind === "absent" && locked`）；`namesThisRound(frame, holding)` 供计数（`slug` · `phase` · `cycle` · `attempt` 四条全等，同一个合取只留在它里面）。`InFlightState` 的 `absent` 臂补一格 `locked`，由 `InFlight.inspect()` 用 `existsSync(Lock.carrierOf(this.path()))` 填 —— 读者只有 `takeable()`；gate 的两个读者（`PreFlight.#inFlightRefusal` 对 absent 放行、`PreFlight.#inFlightReading` 印 free）不读它 —— 所以 `InFlightReading` 的 `absent` 臂在本波落地时不带这一格；规格在 `引擎 · 无记录而 carrier 在` 那一行之后补上了这一个事实的第二个读者，那一格由 Task 7 的第 1 步补，本步不改那一臂。两条验收因此各有写手：`引擎 · 不可读记录带 carrier` 与 `引擎 · 无记录而 carrier 在`（臂在最后一步）。**动手前先记红**：`grep -rn "takeable" packages/cdd-engine/src --include=*.ts | wc -l` 本波动手前：0，`grep -c 'kind: "absent", locked' packages/cdd-engine/src/run/dispatch/inflight.ts` 本波动手前：0（absent 臂裸答，无 `locked`）—— checkable: `takeable` 的命中 ≥ 2（定义 + 调用），且 `grep -c 'kind: "absent", locked' packages/cdd-engine/src/run/dispatch/inflight.ts` 为 1。**不设「`{ kind: "absent" }` 为 0」这条字面门**：`InFlight.#readRecord()` 自己那个私有的 `RecordRead` 联合留着同一个字面，它是另一个类型、不该长 `locked` —— 要它归零只能改本相位不碰的接管判据，于是那条门永远绿不了。「三格都能接管」判在**行为臂**上（末步 ① ⑤ ⑥ 各一条），字面不作判据。补 `locked` 的站点**不猜枚举、先取树**：跑 `pnpm exec tsc --noEmit -p packages/cdd-engine` 与 `pnpm -C packages/cdd-engine exec vitest run`，把每一处缺 `locked` 的红点列出来再逐处补 —— 已知的有 `run/advance/__tests__/advance.test.ts`（把 `{ kind: "absent" }` 当 `InFlightState` 传，编译错）· `run/advance/__tests__/reads.test.ts` 的 `preflight` 调用（同形，编译错）· `run/dispatch/__tests__/dispatch.test.ts` 的「answers absent with nothing on disk」（`toEqual({ kind: "absent" })` 断言 `inspect()`，`tsc` 看不见它、只有套件红，所以它只能由运行取到）· `surface/render/__tests__/render.test.ts` 与 `surface/commands/__tests__/commands.test.ts` 按旧投影写的字面；这一格是必需项，不补编译不过
- 授权面与它的持票人同批改（改名只落一处会 `tsc` 报错，而另外几处正是本步最容易漏的）：`abortAllowed` 的入参从 `{verdict, stale}` 改成 `{verdict, takeable}`；`Authority.takeover` 的 facts 格 `readonly stale: boolean` 改成 `readonly takeable: boolean`；唯一调用点在 `Lifecycle.advance` 的 `if (frame.cutover)` 块内（**不在** `#dispatch` 里 —— 那里只收到布尔，没有这次读），由 `#reads.stale(frame, holding)` 改成 `takeable(...)`；接缝 `LifecycleReads` 的那一格与 `advance.test.ts` / `reads.test.ts` 的桩格同批改。语义注释一起改：这一格只说「记录不读成活着的持有者」，说「算不算本轮的 abort」的是另一格 `booksAbort` —— 两个意思不许再挤在一个名字里，否则下一个读者会把 `aborted` 读成「本轮的尝试被杀」。**动手前先记红**：`grep -c "stale: boolean" packages/cdd-engine/src/run/gate/authority.ts` 本波动手前非零（`abortAllowed` 的入参一格 · `Takeover` 的 facts 格）；`grep -c "stale:" packages/cdd-engine/src/run/advance/lifecycle.ts` 本波动手前非零（接缝那一格 · 唯一调用点那一格）—— checkable: 两条都落笔后为 0，两格都以 `takeable: boolean` 声明
- 旗标改名：`declare.ts` 的 `recover` → `cutover`（`flag: "--cutover"`）；同文件另有三行的 `keys: [{ key: "recover" }]`（`dispatch` 的三个命令各一行）按**键名**引用它，与 `flag` 同批改名 —— 只改 `flag` 串、留下键名时，`surface/commands/projection.ts` 的 `#bindOptions` 从 `CHANNEL_TABLE[declared.key]` 取不到行就静默跳过，`--cutover` 根本不注册（消费者拿到 `unknown option`）；而本步的旗标拼法门要求 `recover` 后紧跟 `:`，`"recover" }` 不命中、`tsc` 也看不见 —— 这三处唯一的探测器是 `surface/commands/__tests__/commands.test.ts` 的「carries every declared key in the channel and every non-program channel row on a command」，它必须绿；`frame.ts` 的三处（`FrameFacts` 的 `recover?` · 解析后的那一格 · `request.recover === true` 的那次赋值）与 `run/dispatch/__tests__/frame-assembly.test.ts` 里 `frameOf()` 的 `FrameFacts` 字面（`recover: false` → `cutover: false`；它是 `tsc` 必红的点，不在本步点名就只能在编译错误里被发现）与 `inflight.ts` 的选项、`lifecycle.ts` 的送达、三个 command 的 `requestOf`、`reads.ts` 里 preflight 桩的展开同批改名；`preflight.ts` 的两格同步：`PreFlightContext.recover`（`PreFlight.#inFlightRefusal` 读的那一格）与 `#inFlightRefusal(state, recover)` 的形参 —— 只改形参不改 `PreFlightContext.recover`，本步那条旗标拼法门就剩它一处。门只钉**旗标拼法与选项键**，不钉词干：`recovery` / `recovered` / `recoverable` 说的是工作树的处置与判定的字形 —— `WORDS.inFlight.recovery` 的三句是 §5.1 明令冻结的字节（`recovery-wording.test.ts` 钉着六份 skill 逐字引用），把它们算进判据，正确实现反而红。**动手前先记红**：`grep -rnE --include=*.ts '("--recover"|recover\??:)' packages/cdd-engine/src | grep -v __tests__ | wc -l` 本波动手前非零（旗标声明 · 三个 command · 选项键 · `frame.ts` 三处 · 接缝）—— checkable: 同一条命令落笔后为 0；`grep -c 'key: "recover"' packages/cdd-engine/src/surface/commands/declare.ts` 为 0（本波动手前：3，是键名口径「本步之前为红」的凭据），且上面那条 declared-key 臂绿；`grep -c "recovery" packages/cdd-engine/src/surface/words/words.ts` 与改动前逐字相同（三句恢复句不动）；同批改 `surface/words/__tests__/words.guard.test.ts` 的那组正字钉（`stealable` · `corruptLocked` · `corruptUnlocked` · `checked.inFlight.stale` · `inFlightTargetGone` 五个词行各一条 `toContain`）—— 它钉的是**当前拼法**，词走它跟着走，改成 `--cutover`；旧拼法**不并入** `GUARD_BAN_WORDS`（那张表按被淘汰的机制立族，这次是改名不是淘汰；旧拼法的零命中由本步与第 8 步的旗标拼法门管）。`surface/render/__tests__/render.test.ts` 里 `cannot dispatch --recover` 那条字节断言钉的是 `refusal.doubleGap` 的空格句，随词一起走
- 拒语：`words.ts` 的七个词位逐个改成 `--cutover` 并报事实 —— `inFlight.held` 的轮次格（`cycle` · `attempt`，空轮次印声明过的缺省词 `none`）· `inFlight.stealable` · `inFlight.targetGone.takeover` · `inFlight.corruptLocked` · `inFlight.corruptUnlocked` · `checked.inFlight.stale` · `refusal.doubleGap`；`route.ts` 的填充同步（`inFlightTargetGone` 走 `targetGone.takeover`，`refusalBody` 的 `gate === undefined` 支走 `doubleGap` —— 这两处本波动手前各印一个旧拼法，漏掉就让消费者被告知去跑一个并不解析的旗标）。不猜数量：**动手前先跑** `grep -n "recover" packages/cdd-engine/src/surface/words/words.ts`，把命中逐处抄进本步的 checkable 记录，并逐处判它是「改成 `--cutover`」还是「属于冻结的 `recovery` 三句 / `recovered` 字形、不动」；落笔后同一条命令的每一处命中都必须落在两类判定之一里，旧拼法一处不留 —— checkable: 清单逐项对上（多出的、少掉的、留下的旧拼法都算红），且 `grep -c -- "--recover" packages/cdd-engine/src/surface/words/words.ts` 为 0（本波动手前非零）、`grep -c "recovery" packages/cdd-engine/src/surface/words/words.ts` 与改动前相同
- 占位的两个具名输入：`OccupyOptions` / `InFlightOptions` 与 `InFlight.acquire` 的选项从 `{ recover?: boolean }` 改成 `{ authorized: boolean; booksAbort: boolean }`，`InFlight.occupy` 递下去的那份对象同批改，`#takeOverStale()` 的三个收尾不变；判据分开 —— `acquire` 只看 `authorized` 决定接管，`#aborts()` 只在 `authorized && booksAbort && (await this.#takeOverStale()) === "dead"` 时写（`booksAbort` 只有 `AdvanceReads.namesThisRound(frame, holding)` 的答案能填，`InFlight` 拿不到 frame）；`Lifecycle.advance` 各算一格、并排送进 `#dispatch`：腿①按活性答 `authorized`，`booksAbort` 由 `#reads.namesThisRound(frame, holding)` 算出 —— 这一读必须落在 `advance` 里，因为 `holding` 在 `#dispatch` 里不在作用域内（`#dispatch` 只收到两个布尔，自己不读记录）。本波动手前树上这一格也没有 —— `acquire` 的判据是单个布尔的合取，`InFlight` 因此没有「算不算本轮」这个概念，臂 ④ 在树上一格也没有。两格都是**必需**项，所以既有的 `acquire(…)` 无选项调用（`dispatch.test.ts` 四处，其中一处把记录 spread 开再传）要同批带上 `{ authorized, booksAbort }` —— 同样先跑 `tsc` 取到红点再逐处补，不靠「几处」这个数猜。**动手前先记红**：`grep -rn "booksAbort" packages/cdd-engine/src --include=*.ts | wc -l` 本波动手前：0 —— checkable: 同一命令落笔后 ≥ 3（声明 · 入参 · 使用），且 `grep -c "booksAbort" packages/cdd-engine/src/run/dispatch/inflight.ts` ≥ 2、`grep -c "booksAbort" packages/cdd-engine/src/run/advance/lifecycle.ts` ≥ 1
- 轮次格与它的缺省词：`InFlightReading` 的 `held` 臂加 `cycle` / `attempt` 两格（本波动手前只有 pid/command/startedAt/wave/slug），由 `AdvanceReads.#inflightOf` 从 `state.record` 填；`Words#inFlightHeld` 的入参带上这两格，`IN_FLIGHT.held` 模板加 `{cycle}` / `{attempt}` 两个槽，两格都按 `?? "none"` 填 —— 记录可以不点名任何轮次（两格皆 `null`），那一格印声明过的缺省词 `none`（与 `wave: none` 同一族），不印 `null`；两个填充器 `Cli#heldReport`（occupancy 的 hold）与 `Cli#heldReportOf`（结构腿的 `held` 拒面）把这两格传下去，宿主是 `surface/index.ts`（`#heldReport` 的 state 支与 `#heldReportOf` 的投影支）。**动手前先记红**：`grep -cE 'cycle: \{cycle\}' packages/cdd-engine/src/surface/words/words.ts` 与 `grep -c 'state.record.cycle' packages/cdd-engine/src/run/advance/reads.ts` 本波动手前各 0（字形表里那条 `c{cycle}·a{attempt}` 是另一条线的坐标，不是持有者报告 —— 门因此钉 `cycle: {cycle}` 这个槽，不钉 `{cycle}` 本身，否则动手前就是绿的）—— checkable: 四个槽各一处 —— `words.ts` 含 `cycle: {cycle}` 与 `attempt: {attempt}`，`reads.ts` 含 `cycle: state.record.cycle` 与 `attempt: state.record.attempt`；且 `facts.cycle ?? "none"` 与 `facts.attempt ?? "none"` 在 `words.ts` 各一处（空轮次的词是 `none`，不是 `null`）；同批改 `surface/render/__tests__/render.test.ts` 里按旧投影写的 `held` 字面（补 `cycle` / `attempt`），与本任务的生产改动同批 —— 不许等 `tsc` 报出来再回头补；`surface/words/__tests__/words.test.ts` 的两处也同批：`inFlightHeld` 那条臂的夹具与它那条逐字节期望都补上 `cycle` / `attempt` 两格（不补编译不过），`inFlightTakeoverHint` 那条 `toContain("--recover")` 的正向钉改成 `--cutover`（它钉的是当前拼法，词走它跟着走）
- 生产注释里旧拼法的收口（旗标名落定之后的一次 sweep，与第 3 步同一个口径）：引擎源里没有一条步骤或门碰得到**注释** —— 改完之后 CLI 只认 `--cutover`，而六处生产注释仍写着旧拼法，其中两处在判定接管的那个文件 `run/gate/authority.ts`（文件抬头与 leg① 段），另四处是 `run/dispatch/inflight.ts` 的文件头 · `run/advance/lifecycle.ts` · `run/advance/reads.ts` · `surface/render/route.ts`。逐条改或删，不把旧拼法留在注释里：下一个读这些文件的人会拿一个不再解析的旗标去试。还有三处注释点的是**被改名的标识符**而不是旗标拼法，旗标口径扫不到、也必须进写入面：`run/advance/lifecycle.ts` 的那句（「never the bare `frame.recover`」，并把腿①写成「judges which round the stale record names」—— 那句理由正是 §1.2 推翻的判定，不许只换名，要改成「授权只看活性，身份只决定 `booksAbort`」）· `run/dispatch/inflight.ts` 的「the caller threads in as `recover`」（随第 5 步的两个具名输入改成 `authorized` / `booksAbort`）· `run/gate/preflight.ts` 的「passes only under `recover`」。口子因此有两层：旗标拼法，与注释行里的裸标识符（`frame.recover` · `as recover` 这一族）—— 两层都不数词干（`recovery` / `recovered` 说的是工作树的处置，一字不动）。**动手前先记红**：`grep -rn --include='*.ts' -- '--recover' packages/cdd-engine/src | grep -v __tests__ | wc -l` 本波动手前：13（其中六处是生产注释，另七处是旗标声明与词位，由第 3、4 步处置）；标识符口径 `grep -rn --include='*.ts' -E 'frame\.recover|\brecover\b' packages/cdd-engine/src | grep -v __tests__ | grep -E '^[^:]+:[0-9]+: *(//|\*)'` 本波动手前九行命中（六处旗标注释 + 上面点名的那三处）—— checkable: 落笔后前一条命令为 0、标识符口径也为 0，且 `recovery` 三句仍在
- 臂：①死记录指别轮 + `--cutover` ⇒ 接管且派发进行（`引擎 · 接管别轮的记录`）；②同一夹具不带旗标 ⇒ 拒；③活持有者 + `--cutover` ⇒ 拒，且拒语报出命令 · 轮次 · slug（`引擎 · 活持有者仍拒`）；④计数只在 `authorized && booksAbort` 时 +1（`namesThisRound` 为真）；⑤不可读记录 + carrier ⇒ 接管、`harnessAbortCount` 不变（`引擎 · 不可读记录带 carrier`）；⑥只有 carrier 而没有记录 ⇒ 接管、计数不变，同一棵树不带旗标仍拒（`引擎 · 无记录而 carrier 在`）。⑤⑥ 本波动手前是腿①答 `false` 的两格（`stale()` 要求记录读成 `held`、且四条身份全等），所以它们同时是「`takeable()` 认三格」这条的判别臂：只做第一格的实现让这两条红。checkable: `pnpm -C packages/cdd-engine exec vitest run` 与 `pnpm exec tsc --noEmit -p packages/cdd-engine` 全绿

#### Acceptance
`--cutover` 能接管任何死记录（含指别轮的 · 含不可读记录带 carrier · 含只剩 carrier）· 活持有者照旧拒绝且拒语报事实（命令 · 轮次 · slug）· 引擎源里旗标拼法与选项键零命中，`recovery` 三句一字不动 · 计数只在指名本轮时 +1（`authorized` 与 `booksAbort` 各占一格，不挤在一个布尔里）· 全套绿

#### DependsOn
4

### Task 7: 名字与措辞的扫描（引擎之外），与「记录缺席而 carrier 在」那一格

#### Objective

**已交付**（波 `7,8`：四处改名与措辞扫描都已落地 —— 六份 skill 的派发段 · 两份 changeset · 规格正文与两份 README 的活站点 · 记录里那两行证据）。**未交付**：`carrier-only` 那一批引擎侧字节（第 1 步）—— 规格把那一格指给本任务，但本任务所在的波已在台账里闭线，而 `WaveGate` 只接一个派生批次的**未闭成员**（请求的 id 集与该批次的 `open` 逐格相等），一条全闭的批次因此不会被重新派发：这批字节今天没有一个可派的持有者，落它需要一个层严格晚于最后一个已记录波的新任务（append-only，见 Task 9 的纪律），而新增任务属结构面。本句只承认这个事实，不让这一块读成落地。本块里写成 `本波动手前：N` 的读数是那一波动手时的值，不是今天的树；已经落地的结论按过去时读。

本任务有两半，**不止是措辞扫描** —— 规格验收 `引擎 · 无记录而 carrier 在` 把那一格的宿主指给本任务，而本块的 `Objective` 与 `Files` 早先只写「引擎之外的措辞扫描」，于是那批字节没有任何任务持有它。

第一半（引擎之外）：引擎之外还有 `--recover` 的活站点，按类别点名：六份 skill 的派发段 · 本相位规格的规范正文 · 两份消费者 README（`packages/cdd-engine/README.md` 与 `packages/cdd-engine/README.zh-CN.md`）的用法行 · 两份 changeset 里仍按旧判定写下的那两处 · 图表源里 journey 叙述的那一句（`docs/diagrams/src/journey.en.json` 与 `journey.zh-CN.json` 各一句「`--recover` is the only takeover」）。把它们换成 `--cutover`，并把每一处**承诺**改成**事实**（谁挡着）。图表只改 JSON 源、HTML 由 `pnpm run emit` 重渲染 —— 手改渲染产物是禁止的。记录与历史陈述**不回溯改** —— 同一份文档里的历史行也必须留着旧拼法，那正是它作为历史的意义。

第二半（引擎侧，第 1 步）：记录缺席而 carrier 在的那一格要能被说出来 —— `InFlightWord` 的闭集增一格 `carrier-only`（意义写死：记录缺席而 carrier 仍在；既不是 `free`，也不是读不出内容的记录）、`InFlightReading` 的 `absent` 臂带上 `locked` 并由 `AdvanceReads.#inflightOf` 投出、`PreFlight.#inFlightReading` 对 `absent` 且 `locked` 答这一格而不是 `free`、`RouteRenderer.#inFlightWord` 把它映射到词表新增的 `carrierOnly`、`Run.previewOf` 的路由条件加上「读面是 `carrier-only`」、预览的 held 面在这一格不出 `lock:` 行（没有持有者就没有身份行）因而 `would record:` 不印、`Cli.#heldReport` 在真派发拒面上不再把这棵树说成 `free`。

#### Files
packages/kairos/skills/cdd-dev/SKILL.md · packages/kairos/skills/cdd-plan/SKILL.md · packages/kairos/skills/cdd-spec-writer/SKILL.md · packages/kairos/skills/cdd-design/SKILL.md · packages/kairos/skills/cdd-close/SKILL.md · packages/kairos/skills/cdd-docs-review/SKILL.md（各只改派发段）· packages/cdd-engine/README.md 与 packages/cdd-engine/README.zh-CN.md（两份的用法行同批 —— README family 的中英两份必须同步，只扫英文会把这一对拆开）· docs/kairos/specs/2026-12-04-engine-doc-tooling-p52-design.md（规范正文）· docs/kairos/plans/2026-12-04-engine-doc-tooling-p52.md（本计划里尚未封存、且不是改名指令本身的那几处）· .changeset/p52-recover-path.md · .changeset/p52-loop-disciplines.md（仍按 v0.6 语义写的两处）· docs/kairos/records/p52.md（证据行）· docs/diagrams/src/journey.en.json · docs/diagrams/src/journey.zh-CN.json（各一句「`--recover` is the only takeover」；HTML 由 `pnpm run emit` 重渲染，不手改）· packages/cdd-engine/src/run/gate/preflight.ts · packages/cdd-engine/src/run/advance/reads.ts · packages/cdd-engine/src/run/advance/lifecycle.ts · packages/cdd-engine/src/surface/words/words.ts · packages/cdd-engine/src/surface/render/route.ts · packages/cdd-engine/src/surface/render/preview.ts · packages/cdd-engine/src/surface/index.ts · packages/cdd-engine/src/run/index.ts（第 1 步的落点，按符号点名：`InFlightWord` · `InFlightReading` · `PreFlight.#inFlightReading` · `AdvanceReads.#inflightOf` · `Lifecycle.#dispatch` 那一份透传 · `CheckedWords.inFlight` · `RouteRenderer.#inFlightWord` · `Preview.heldBlock` · `Cli.#heldReport` · `Run.previewOf`）· packages/cdd-engine/src/run/gate/__tests__/gate.test.ts · packages/cdd-engine/src/surface/render/__tests__/render.test.ts · packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts（同一落的叶臂）—— 写入面就是这里逐个点名的文件，没有「活文档」这种概括；`docs/kairos/{specs,plans,overalls}` 里其余 `--recover` 命中（动手时实测 136 处）全部是已闭相位的决定与章程的历史陈述，本相位不回溯改

#### Consumes
Task 6 落地的新名字与拒语 · 规格 §1.2 的措辞要求 · 规格 §1.5 的「没有持有者就没有身份行」· §2.2 的预览路由与 `would record:` 例外 · §5.3 的那一格状态词

#### Produces
引擎之外活站点零命中（扫描集与豁免集见第 4 步）· 每处只报事实 · 记录缺席而 carrier 在的那一格由 `checked:` 行说出（`carrier-only`），预览在这一格不出 `lock:` 行与 `would record:`，真派发的拒面说同一件事而不说 `free`

#### Steps
- **记录缺席而 carrier 在的那一格**（规格 §5.3 · §1.5 · §2.2 · 验收 `引擎 · 无记录而 carrier 在`）：本步是引擎侧字节，与本块其余几步的措辞扫描不是同一件。逐处一个符号，不抄行号：① `run/gate/preflight.ts` 的 `InFlightWord` 闭集增一格 `carrier-only`（意义写死为「记录缺席而 carrier 仍在」—— 既不是 `free`，也不是读不出内容的记录），`PreFlight.#inFlightReading` 对 `absent` 且 `locked` 答这一格、其余仍答 `free`；同文件 `InFlightReading` 的 `absent` 臂带上 `locked: boolean`。② `run/advance/reads.ts` 的 `AdvanceReads.#inflightOf` 把 `InFlightState.absent.locked` 投进那一臂（它今天对 absent 答裸的一份）。③ `surface/words/words.ts` 的 `CheckedWords.inFlight` 增 `carrierOnly` 一格（词表闭集跟着走，模板写出「carrier 还在盘上、记录不在」并给出 `--cutover` 这一步），`surface/render/route.ts` 的 `RouteRenderer.#inFlightWord` 逐格映射到它。④ 两个读面各按这一格选字：`surface/index.ts` 的 `Cli.#heldReport` 在 `absent` 且 `locked` 时不再答 `free`（它今天对 absent 一律答 free，而同一份输出里紧跟着的正是那次拒 —— 拒语把这棵树说成 free，就是这一格要消的那句话）；`surface/render/preview.ts` 的 `Preview.heldBlock` 把 `absent` 且 `locked` 与死记录同判（没有持有者就没有身份行，不出 `lock:` 行）；`run/index.ts` 的 `Run.previewOf` 路由条件加上「读面是 `carrier-only`」（它今天只在 gate 那一条腿上是 in-flight 时走 held 面），于是这一格的 `would record:` 不印。`run/advance/lifecycle.ts` 的 `Lifecycle.#dispatch` 是这一格的第三个读者 —— 它在 occupancy 答 `held` 之后重读那份状态并原样交出，本步只确认那条路径带得上新的一格（补 `locked` 之后 `tsc` 会把任何按旧形状写的地方报出来），并把注释里把 `absent` 写成「这棵树没有占位」的句子改成真形。

  **动手前先记红**（落笔前逐条为 0，先跑一次记下）：`grep -c "carrier-only" packages/cdd-engine/src/run/gate/preflight.ts` · `grep -c "carrier-only" packages/cdd-engine/src/run/index.ts` · `grep -c "carrierOnly" packages/cdd-engine/src/surface/words/words.ts` · `grep -c 'kind === "absent" && state.locked' packages/cdd-engine/src/surface/render/preview.ts` · `grep -c 'kind: "absent", locked: state.locked' packages/cdd-engine/src/run/advance/reads.ts`。

  checkable: 上面五条落笔后逐条非零（一条门对一个符号，不判总数），且 `pnpm exec tsc --noEmit -p packages/cdd-engine` exit 0 —— 闭集多一格后，`RouteRenderer.#inFlightWord` 的兜底分支会静默吃掉新成员：**第一处红在臂上，不在 `tsc`**（判 `checkedWords().inFlight.carrierOnly` 逐字出现的那条臂住在 `surface/commands/__tests__/commands.test.ts`，本步那五条符号门一条也不碰 `surface/render/route.ts`；`tsc` 只算闭集与词表类型那一半的红点）。

  行为臂分四处，各自判它看得见的那一面：`run/gate/__tests__/gate.test.ts` 判 checked 读面（`absent` 且 carrier 在 ⇒ `carrier-only`；同一夹具把 carrier 目录删掉 ⇒ `free` —— 这一对才是判别臂：恒答 `carrier-only` 的在第二格红，恒答 `free` 的在第一格红）；`surface/render/__tests__/render.test.ts` 判 `Preview.heldBlock`（`absent` 且 `locked` 上不出 `lock:` 行，`absent` 且无 carrier 时照旧印 free 那一行 —— 第二格钉住「不是凡缺席都当成没有身份」）；`surface/commands/__tests__/commands.test.ts` 从 Cli 两侧各判一句：`--dry-run` 在这一格走 held 面，stdout 含词表的 `checkedWords().inFlight.carrierOnly` 逐字、不含 `would record:`、不含 `lock:` 行，该词在这份输出里恰出现一次；同一夹具不带 `--dry-run` 的真派发 ⇒ stderr 含同一个词、不含词表 `free` 那一句；`pnpm -C packages/cdd-engine exec vitest run` 与 `pnpm exec tsc --noEmit -p packages/cdd-engine` 全绿。

  记录的 `引擎 · 无记录而 carrier 在` 那一行已经写着这一格的词与 `would record:` 的例外 —— 本步是把那句断言变成事实的那批字节，不是再写一遍证据；那一行的结论句本步不动。
- 六份 skill 的派发段：**本步已交付**（波 `7`）—— 派发段由 `--recover` 改成 `--cutover`，并把「re-run with --recover」这类承诺改成「拒语报出挡着的命令与轮次；已死则 `--cutover` 接管」。当时的读数：`grep -rn -- '--recover' packages/kairos/skills | wc -l` 那时 1（`cdd-dev` 的派发段），其余五份那时 0；今天为 0 —— 门只钉**旗标拼法**（两横），不数 `recover` 这个子串：`recovered` / `recovers` / `recovery` 的散文说的是工作树的处置与失败行的措辞（`cdd-docs-review` 的 Failure Modes 表头也有一格叫 `recovery`），不是旗标；其中 `cdd-dev` 的恢复引文还是 `recovery-wording.test.ts` 钉着的冻结字节 —— 按子串数的门在三份上永远是红的，要它变 0 只能改写与旗标无关的散文，而那与规格 §5.1 与验收 `六份 · 恢复句不动` 正面冲突 —— checkable: 同一条命令落笔后为 0（今天已是 0：这条门此后是回归守卫，不是交付门）
- 两份 changeset：**本步已交付**（波 `7`）。`p52-recover-path.md` 那时仍把 `--recover` 当旗标并明写「a stale record naming another round is not swept」—— 那是本相位推翻的判定。按 `--cutover` 与「别轮的死记录也接管」重写，枚举不写数。当时的读数：`grep -c "naming another round is not swept" .changeset/p52-recover-path.md` 那时 1，今天 0 —— checkable: 落笔后 0（此后是回归守卫）
- 规格正文、README 与两份 changeset：**本步已交付**（波 `7`）。门落到**具名活站点**，不按文件级零（Files 里逐个点名的文件就是写入面的全部，这里只说各自的活站点）—— 文件级 `= 0` 与同一句的「历史行不动」互相排斥（历史行里必须留着旧拼法，而那正是它作为历史的意义），一个按文件计数的门只能逼人回写历史。扫描集：`packages/kairos/skills/*/SKILL.md` 正文 · `packages/cdd-engine/README.md` 的用法行 · `packages/cdd-engine/README.zh-CN.md` 的用法行 · 本相位规格 `docs/kairos/specs/2026-12-04-engine-doc-tooling-p52-design.md` 的规范正文 · 两份 changeset · `docs/diagrams/src/journey.en.json` 与 `docs/diagrams/src/journey.zh-CN.json` 的旁白句。改完两份 JSON 之后跑 `pnpm run emit`：`journey.*.html` 从同一份 JSON 重渲染，漏了它下游的 `emit:check`（`pnpm run validate` 的一环）会红。豁免集（写在同一步里，不进判据）：`## Change history` 里以 `| v` 开头的行 · 规格 §1.1 的「W1 之前」段 · §1.2 的「改名前一刻的字节」那条实测 · 验收 `名字` 一行里按历史保留的引用 · `docs/kairos/records/` 整个目录 · 本计划自身（它是这次改名的指令，源侧必须写出旧拼法，且已闭的任务块是历史）。扫法：`grep -rn -- "--recover" packages/kairos/skills packages/cdd-engine/README.md packages/cdd-engine/README.zh-CN.md docs/diagrams/src/journey.en.json docs/diagrams/src/journey.zh-CN.json docs/kairos/specs/2026-12-04-engine-doc-tooling-p52-design.md .changeset/p52-recover-path.md .changeset/p52-loop-disciplines.md | grep -v '^[^:]*:[0-9]*:| v'` 的每一处命中都要落在豁免集里；当时的读数：该命令在扫描集上非零，今天命中集合只含豁免集里的那几处 —— checkable: 落笔后同一命令的命中集合只含豁免集里的那几处（逐处判，不判总数；此后是回归守卫）
- `docs/kairos/records/p52.md` 补证据：**本步已交付**（波 `7,8`）。**当时**的实测是改名之前那一刻：命令 `cdd implement --tasks 5 --recover` 印 `cannot dispatch --recover`（旧拼法，历史事实，记录不回溯改）—— 把这条起因写进已有的 `引擎 · 死记录拒语` 那一行的结论里；那一行的**验收字节**是它自己的另一句（本步 checkable 判的就是它）：`CDD_BLOCKED: in-flight · stale holder — pid <pid> (re-run with --cutover to take over)` —— 不带旗标的真派发印 stale、不印 `held` 念一个已死的 pid。`cannot dispatch --cutover` 属 double-gap 那一面（它住在 `surface/words/words.ts`，结构腿过了而没有任何腿成立时印），**不是**这条锚点的验收字节，也不写进这一行 —— 同一夹具改名之后带旗标是直接接管，这一句在那里不会出现。**不开新 bullet** —— 记录的 `## 结果与证据` 要参与锚点集的相等判定，多一行就多一个锚点、等值当场红；行形是先 `- ` 再一个反引号包住锚点、随后 `— 结论`（由 Task 8 的最后一步统一重排）。当时的读数：`grep -c "re-run with --cutover to take over" docs/kairos/records/p52.md` 那时 0，`grep -c "cannot dispatch --recover" docs/kairos/records/p52.md` 那时 0；今天两半各为自己那一句 —— checkable: 落笔后两半各判自己那一句 —— 验收那一句 `re-run with --cutover to take over` 为 1（那条验收自己的字节），历史那一句 `cannot dispatch --recover` 至少 1（当时的事实，旧拼法）；`cannot dispatch --cutover` 不作本步的门（写进去就是记一次在这条夹具上不可能发生的输出）

#### Acceptance
引擎之外活站点零命中（扫描集与豁免集见第 4 步）· 记录不回溯改，只在 `引擎 · 死记录拒语` 那一行的结论里补起因实测 · 措辞只报事实 · 记录缺席而 carrier 在的那一格：`checked:` 行印 `carrier-only`、真派发拒面说同一件事而不说 `free`、预览这一格不出 `lock:` 行与 `would record:`，两侧改动各带一格反向臂（carrier 不在时仍答 `free`；`absent` 不是「凡缺席都没有身份行」）· `pnpm run validate` 绿

#### DependsOn
6

### Task 8: 闭线四态（三份环退出）

#### Objective

**已交付**（波 `8`：四态、④ 与记录的行形 —— ② 的 `a warn-only round closes after its fix` 与 ③ 的 `no fix round` 三份各一处，旧两态句三份各 0，④ 的 `doc-drift` 落在环退出那一行，记录的锚点行与规格锚点集相等）。**待落地**：主句（`next:` 是唯一指令、照它字面走、不推导）与随之那句禁令 —— 三份的 `follow the next line literally` 本波动手前各 0。本块里写成 `本波动手前：N` 的读数是那一波动手时的值，不是今天的树；已经落地的结论按过去时读。

三份环退出的那句在波 `8` 之前只写了两态，**且把四态写成了「编排者自己算下一个是什么」的形状** —— 引擎本来就会自行推导并给出 `next:`，四态写进 skill 的目的是让编排者**认出**眼前属于哪一种（不惊讶、不质疑），核心义务只有一个：**照 `next:` 的字面执行，不推导**。四态已按此重写（① 有 blocker ⇒ fix ⇒ 重审 ② 只有 warn ⇒ fix ⇒ 闭线 ③ 零 finding ⇒ 直接闭线（无 fix 轮）④ next-loop 里编排器自己改了文档 ⇒ `doc-drift` ⇒ 先重审那份文档）；**还差的是主句本身** —— 四态今日读起来仍是「引擎会推出其一」的语境，而「`next:` 是唯一指令」这句没有一处字节。

#### Files
packages/kairos/skills/cdd-dev/SKILL.md · packages/kairos/skills/cdd-plan/SKILL.md · packages/kairos/skills/cdd-spec-writer/SKILL.md · docs/kairos/records/p52.md

#### Consumes
规格 §3.2 的四行表 · 引擎的 `NextRoutes.routeOf`（blocker-carrying fix ⇒ re-review hop；干净轮走 `#close(readyBatch)`，答 `next-wave`（带下一批 id）或 `done`；`null` 只属 `status === "BLOCKED"`）· `NextRoutes.hopOf`（闭线类在那里答 `null`，那才是「引擎不再要一轮」这个事实的家）· 三份既有的环退出句

#### Produces
三份各写四态与④（**已交付**，波 `8`）· 三份各一句主句（`next:` 是唯一指令、照它走、不推导）与一句禁令（**待落地**）· 记录的行形是锚点行、锚点集与规格相等（**已交付**，波 `8`）

#### Steps
- 三份的环退出重写：**主句在前**（`next:` 是唯一指令、照它字面走、不推导），四态退为「引擎会推出其一」的语境，禁令一句（不许因「预期应当闭线」越过 `next:` 点名的那一步，也不许因「预期还要重审」多跑一轮）；各写自己那句，不整段复制。**本步只差主句这一半**：四态与④由波 `8` 落地，今天的读数是 `grep -c "no fix round" packages/kairos/skills/*/SKILL.md` 三份各 1、`grep -c "a warn-only round closes after its fix"` 三份各 1、反向门 `grep -c "closes when a review returns no blocker"` 三份各 0 —— 这三条在波 `8` 之前分别是 0 · 0 · 1，落笔后即今天的样子，所以它们此后是**回归守卫**，不作本步的交付门（② 的「只有 warn ⇒ fix 落地后闭线、进下一阶段」与 ③ 的「没有 fix 轮」仍各钉一句：它们才分得开「fix 落地后才闭」与「没有 fix 轮」两种闭线，旧两态句「把 ② 与 ③ 混成一句」正是被这两条一起拆掉的形状）。**动手前先记红**：下面五条字面门本波动手前三份各 0（先跑一次记下）—— checkable: 交付物定义里的三句各有一条自己的字面、禁令那半句也有一条，落笔后三份各 1，因为门只钉主句一条时，写进去的正文可以缺「唯一指令」与「不推导」两半、并整句省掉禁令而仍然全绿：`grep -c "the only instruction" packages/kairos/skills/*/SKILL.md`（`next:` 是唯一指令那一句）· `grep -c "follow the next line literally" packages/kairos/skills/*/SKILL.md`（照它字面走那一句 —— **判「四态归谁管」的是这一条**，只判四态里的某一态会漏掉它）· `grep -c "never derive the next state" packages/kairos/skills/*/SKILL.md`（不推导那一句）· `grep -c "never step ahead of the line" packages/kairos/skills/*/SKILL.md` 与 `grep -c "never run an extra round" packages/kairos/skills/*/SKILL.md`（禁令的两半：越过 `next:` 点名的那一步 · 多跑一轮）；并保持上面三条回归守卫各自的读数不变
- ④ 进**环退出那一行**，不另起一句（那三行已经写着 `the engine's next: names which of the two is next`，④ 只是第三种指路；另起一句会造出第二个「环什么时候闭」的家）：`doc-drift` 在 next-loop 期间要求先重审那份文档。门必须取**环退出那一行**的切片，先在它上面筛：`grep -- '^- \*\*Exit\*\*:' <file> | grep 'until next is terminal' | grep -c 'doc-drift'`（本波动手前三份各 0）。环退出那一行改写之后仍保留 `until next is terminal` 这个锚词，门押在它上面 —— 押 `self-loop` 时，改写顺手去掉这个附带词就让门反而红，而那一行本来就该由 `until next is terminal` identify。三份的 Exit 行各有多条，只取全部 Exit 行的切片时，把 ④ 写进另外一条 Exit 行也照样绿 —— 它分不开「④ 进了环退出那一行」与「④ 落在门旁边那一行」。也不拿文件级计数当门：`doc-drift` 本波动手前三份里各非零，但它全部住在写权那一面（Task 3 第 4 步写进去的），那个计数动手之前就是绿的。**本步已交付**（波 `8`）：当时的读数是那条两步叠筛的命令在三份各 0（环退出那一行当时都带 `until next is terminal`，一处也不带 `doc-drift`），今天三份各含一处 —— checkable: 同一个两步叠筛的切片里同时含 `doc-drift` 与 `until next is terminal`，三份各一处（此后是回归守卫）
- `docs/kairos/records/p52.md` 的行形与缺的锚点 —— **本步已交付**（波 `8`），当时它是最后一条改动：`## 结果与证据` 的每一行重排成「`- ` + 反引号包住的锚点 + `— 结论`」（波 `8` 之前是 `锚点 — 落地：…` 的裸行，行首无 `- `、锚点无背引号，所以「行首 `- ` 加一对反引号包住锚点」这个口径在记录那一侧一条也抽不到），缺的行按写手补齐：`引擎 · 不可读记录带 carrier` 与 `引擎 · 无记录而 carrier 在` 取 Task 6 的 ⑤⑥ 两条臂 · `引擎 · 接管别轮的记录` 取 Task 6 的 ① · `引擎 · 活持有者仍拒` 取 Task 6 的 ③（**另起一行**，与规格锚点逐字相同）；记录里已有的 `引擎 · 活持有者` 那一行**锚点名不变**，只改它后面的结论句 —— 规格把这两条各算一个验收锚点（前者：带 `--cutover` 仍拒、既有臂不变；后者：拒语报出命令 · 轮次 · slug），拿改名替代补齐会让记录侧少一条，本步的等值门当场红 · `名字` 取 Task 6 第 3 步与 Task 7 的改名与扫描交付 · `六份 · 消费者形态` 取 Task 5。`三份 · 环退出` 那一行的结论句同批改：它在波 `8` 之前是两态版（无 blocker ⇒ 修复落地后闭线 · 返回过 blocker ⇒ 修复之后一次确认性的评审），正是规格「闭线条件」那一节立四态表要拆掉的「把 ② 与 ③ 混成一格」的写法 —— 第 1 步落地后三份 skill 有四态，而记录仍说两态，本步的等值门只判锚点名、不判结论句。按四态重写，与三份 skill 的写法同义：有 blocker ⇒ fix 之后重审 · 只有 warn ⇒ fix 落地后闭线、进下一阶段 · 零 finding ⇒ 直接闭线、没有 fix 轮（这一格的落笔字节是 `no fix round`）· next-loop 期间自己就地改了文档 ⇒ 先重审那份文档。锚点名与行形不变，结论句自己带一条门：`grep -c '三份 · 环退出.*no fix round' docs/kairos/records/p52.md` 本步之前为 0 —— checkable: 落笔后为 1（只写 ①②④ 的重写让第 1 步与本步其余门全绿，而缺的正是规格说会把 ② 与 ③ 混成一句的那一格）。同一行里那处规格坐标一并改成按**标题**引用：`## 意图` ② 当时写着「（规格 §4.1 与 Rejected ①）」，而那条决定的家已不是 §4.1（§4 现在是「计划：后补任务只许 append」）—— 按**标题**写成「规格『不写什么』那一节里『不写『清 in-flight 记录与 carrier』的说明』那条」，编号是位置的第二份副本，规格一动它就指错节。做完之后判集合相等 —— checkable: 两侧取同一口径（`^- ` + 反引号包住的锚点）的集合相等（不写数、不手抄一份自己的清单；今天为真，此后是回归守卫 —— 规格若再动它的 `### Acceptance criteria`，这一条是唯一会红的地方）

#### Acceptance
三份各有**主句**（`next:` 是唯一指令、照它走、不推导 —— 这是四态归谁管的那一句；**待落地**）· 三份各四态，且逐态各有一条字节门（**已交付**，波 `8` —— ② 的「只有 warn ⇒ fix 落地后闭线、进下一阶段」与 ③ 的「没有 fix 轮」各钉一句，① 的确认性评审由 Task 3 的门看着）· ④ 的 doc-drift 写进环退出那一行（**已交付**）· 记录锚点集与规格相等（**已交付**）· `pnpm -C packages/kairos exec vitest run` 绿

#### DependsOn
7

### Task 9: `cdd-plan` 的一条纪律 —— 后补任务只许 append

#### Objective
把这一轮的现场写成 `cdd-plan` 的一条纪律：**追加的每一个任务，它的层必须严格晚于最后一个已记录波所在的层。** 宾语是**层**，不是边的目标身份 —— 层由依赖深度决定，「指向第几个任务」判不出这条纪律，而写在边的目标上就会把合规的一组判成违规（本计划自己的 `T7←6` · `T8←7` · `T9←8` 是组内成链，三个任务的层逐个更晚，合规）。追加的一组可以在组内成链，链从最后一个已记录波所在的那一层往后长；`DependsOn: none` 只属于首波。理由不是风格 —— 层的划分是按今天的图重算的，而后补任务一旦加入更早的一层，**已闭的波就被重新包进一个新层**：`cdd board` 于是把已施工的波显示成 current（本轮现场：台账记着 `1,2` · `3` · `4` 三波，板面显示 `W1 {1,2,6} ▶`）。

#### Files
packages/kairos/skills/cdd-plan/SKILL.md

#### Consumes
规格「计划：后补任务只许 append」那一节（纪律与它为什么不是门）· 本轮的现场（`progress.json` 的三条波键 vs 板面的三个层）

#### Produces
`cdd-plan` 的一条纪律：追加任务的层严格晚于最后一个已记录波所在的层（append-only 写在**层**上，不写在边的目标身份上）

#### Steps
- `cdd-plan` 的 `size?`/`write-authority` 侧**先读那一面已有的那一句，再落笔**：同一面的 **Appending work** 一条今天写着「…whose `DependsOn` edges point only at already-closed tasks, so the engine derives a fresh dispatch wave for them…」，它与这条纪律相反 —— 指向任一已闭任务并不派生新波，指向更早的那个正是把已闭的波重新包进一个新层（Task 9 Objective 记的现场）—— 所以本步**改这一句**，不在它旁边补第二句：把边目标那一形换成**层的性质**，即 `every appended task's layer lands strictly later than the last recorded wave's layer`，并写出后半句「其余可以在这一组内部成链」（`grep -c "chain inside the appended group" packages/kairos/skills/cdd-plan/SKILL.md` 今日 0）—— 只写前半句，下一个作者会把一条串行的追加链压进同一层；`DependsOn: none` 留给首波的任务，同句尾部的「不重写已闭任务的内容」那半句原样保留；不新增小节。**动手前先记红**：`grep -c "strictly later than the last recorded wave" packages/kairos/skills/cdd-plan/SKILL.md` 今日 0、`grep -c "chain inside the appended group" packages/kairos/skills/cdd-plan/SKILL.md` 今日 0 —— checkable: 落笔后层性质那一句为 1、`chain inside the appended group` 为 1、`point only at already-closed tasks` 为 0（本波动手前三者分别是 0 · 0 · 1；三条一起才分得开「改掉那一句」「在旁边补一句」与「只写前半句」）。

  **反向臂**（门要分得开对与错两种实现）：把落笔的那一句换成边目标那一形（`point only at already-closed tasks`，或把宾语写成边的那句「至少一个节点指向最后一个已记录的任务」）—— 层性质那条门当场红，换回来 ⇒ 绿。反向臂只能是这一形：规格「计划：后补任务只许 append」那一节写明这条纪律不能是机械门 —— 层判据只遍历还有未闭任务的波，一条全闭的波在它那里已结清、不再被重读，于是「一条追加任务的边指到更早的层」这件事判据结构上看不到；把反向臂写在计划夹具上，红的是判据看得见的那一半，而这条纪律要关的正是它看不见的那一半。

  规格同一节的两半（「后补任务只依赖最后一个已记录的任务」这条过窄的判据，与「重组后的层仍然装着它、所以判据照旧通过」那条把判据的读面说错的机制理由）**已由编排者回填，规格现在写的就是层的性质** —— 本任务与之对齐，不再写「同形」那种以边为主语的形状。按**标题**引用：「计划：后补任务只许 append」那一节的「纪律与它为什么不是门」那一段；规格不在本任务的写入面，本步不碰它
- 同一句要写明**为什么没有一条机械判据会拦下这件事** —— 按原则写，**不点引擎内部的规则 id 与模块路径**（消费者面纯度：`cdd-plan` 的读者装的是包，那一串他无从解析，`AGENTS.md` 的 purity 规矩逐字禁它）。真形是：那条层判据只读**还有未闭任务的波**，一条全闭的波在它那里已结清、不再被重读 —— 于是「已闭的波被重新包进一个新层」它结构上看不到，只能靠写作纪律；落笔的字面**带宾语「层」**：`no mechanical rule rereads a closed wave's layer` —— 不带宾语的全称被树反驳（记录与计划的比对每判都读含已闭波的那批已记录任务，撤掉一条已记录任务它就出声），所以「没有任何一条机械判据会重读一个已闭波」这句话读大了；要立的理由只到「层」为止，而「层」正是那条层判据的读面。这半句同样要有字节门，否则 Acceptance 两半只有一半被钉住（写下了 append-only、没写理由，门全绿）：**动手前先记红**：`grep -c "no mechanical rule rereads a closed wave's layer" packages/kairos/skills/cdd-plan/SKILL.md` 今日 0，`grep -c "closed-wave-fits-depends-on-layers" packages/kairos/skills/cdd-plan/SKILL.md` 今日 0 —— checkable: 落笔后原则句为 1、规则 id 仍为 0（那个 id 是引擎判断规则的注册名与实现类的 `name`，写进随包正文就是本相位自己的纯度规矩当场不成立）

#### Acceptance
`cdd-plan` 只有一句 append-only 的纪律，写成**层的性质**（追加的每一个任务，它的层严格晚于最后一个已记录波所在的层；追加的一组可以在组内成链）· 旧的那句「point only at already-closed tasks」被改掉，不是并排留着；宾语是层、不是边的目标身份 —— 反向臂证明这一形分得开对与错两种写法 · 同句写明门抓不到的理由（写成原则，不点引擎的规则 id） · `pnpm -C packages/kairos exec vitest run` 绿

#### DependsOn
8

### Task 10: `carrier-only` —— 一个缺席而 carrier 仍在的格，与它的那一句话

#### Objective
规格 §5.3 与验收 `引擎 · 无记录而 carrier 在` 要的那批引擎侧字节**没有可派发的持有者**：Task 7 已被标成已交付、它那一波已闭线，默认派发路径走完 `{8}` 就进 `{9}`，永远不会回到 `{7}`。本任务持有它：`InFlightReading` 的 `absent` 臂带上 carrier 这一格 · 词表增第七个词 `carrier-only`（意义写死为「记录缺席而 carrier 仍在」）· 预览的路由条件多一格（`carrier-only` 走 held 面，于是 `would record:` 不再出现）· `#heldReport` 把两种字分开（活持有者按判活性所需的事实印 · 死记录印 `stale holder — pid …` 加 `--cutover` 这一步）。

#### Files
packages/cdd-engine/src/run/gate/preflight.ts · packages/cdd-engine/src/run/advance/reads.ts · packages/cdd-engine/src/run/advance/lifecycle.ts · packages/cdd-engine/src/surface/words/words.ts · packages/cdd-engine/src/surface/render/route.ts · packages/cdd-engine/src/surface/render/preview.ts · packages/cdd-engine/src/surface/index.ts · packages/cdd-engine/src/run/index.ts · 对应 __tests__（preflight · words.guard · render · commands · advance）

#### Consumes
规格 §1.2（absent 带 carrier）· §1.5（一个事实的答案一致）· §2.2（`--dry-run` 的形态与例外）· §5.3（第七个词点名 `carrier-only`）· 验收 `引擎 · 无记录而 carrier 在` 与 `引擎 · 预览一句一个答案`

#### Produces
`carrier-only` 一格与它的那句话 · 预览在同一棵树上不再印 `would record:` · `#heldReport` 的两种字

#### Steps
- `InFlightReading` 的 `absent` 臂带 `locked`（投影多一个读者，不加状态词）；词表增 `carrier-only`。**动手前先记红**：`grep -rc "carrier-only" packages/cdd-engine/src --include=*.ts | grep -v ":0" | wc -l` 今日 0 —— checkable: 落笔后 ≥1，且 `InFlightWord` 的闭集**成员集**（不数常量）从六到七
- `RouteRenderer.#inFlightWord` 的 if 链补这一格；**兜底分支不加类型收窄**会让新成员静默落进 `targetGone` —— 臂要能证明它走的是自己那一支（不是 `tsc`）—— checkable: 新臂「`carrier-only` 印它自己那句，不印 `targetGone`」
- 预览路由：`Run.previewOf` 的条件从「gate 是 in-flight」扩成「gate 是 in-flight **或** 读面是 `carrier-only`」—— checkable: 新臂「absent + carrier 的树上，预览不出 `would record:`，`checked:` 行不是 `free`」
- `#heldReport` 两种字分开：活持有者按判活性所需的事实（命令 · 轮次 · slug · pid · startedAt）· 死记录印 `stale holder — pid …` 加 `--cutover` —— checkable: 两条臂各一条（活/死各一），且死记录那条**不含**命令与轮次

#### Acceptance
第七个词在类型上与臂上都成立 · 预览在那一格不出 `would record:` · 两种字各归其位 · `pnpm -C packages/cdd-engine exec vitest run` 与 `pnpm exec tsc --noEmit -p packages/cdd-engine` 全绿

#### DependsOn
9

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-04 | 首版：四个任务（接管接上 · 一个事实一个答案 · 六份派发段与三个环 · 变更集），波次 {1,2} → {3} → {4} | Oscaner M. · Claude（kairos:cdd-plan · 2026-12-04） |
| v0.2 | 2026-12-04 | 评审 1 的九条全部接受，共同形状是「门必须按字面钉、且在动手之前是红的」：Task 1 第 1 步改成块内收窄的布尔再送 `#dispatch` 并补 `tsc --noEmit` · 第 3 步词干门换上五条字面门（词干只留反向臂）· 新增「替换句」步（`Authority` leg① · `inflight.ts` 头 · `COUNTER_ZERO` 各留真形）· Task 2 第 1 步补 `Preview.#heldBlock` 提示行的处置与「第四态句只出现一次」的臂 · Task 3 第 1 步换成四条字节门、第 4 步补三份 `doc-drift` 的正向门 · Task 4 第 1 步改成按文件名判两条 changeset、第 2 步改成按规格 Acceptance 的成员逐条列（不写数）· Constraints 补「零残留门按字面写」与「checkable 先证明动手之前是红的」 | Oscaner M. · Claude Opus 5（kairos:cdd-plan plan-fix-1） |
| v0.3 | 2026-12-04 | 评审 2 的六条全部接受，共同形状是「门写得出来，但分不开对与错两种实现 —— 错的那种照样绿」：Task 1 第 4 步补判别臂（指别轮的陈旧记录 + carrier + `--recover` ⇒ 记录仍在、本轮被拒）与 `AdvanceReads.stale` 的四条身份臂、新增边界守卫步（`rmSync` 只扫生产代码，今日已绿，不作交付门）· Task 2 第 2 步把拒面臂落进 `commands.test.ts` 的 `Harness`、第 3 步改成按新断言面改写 `render.test.ts` 的既有臂 · Task 3 第 1 步补代价后半句的门、第 2 步把已绿的套件运行降为旁证并补两条闭线条件短语门、第 3 步把 `end.cause` 的计数门换成按线短语的逐份门与反向覆盖门 · Constraints 的「动手之前是红的」补上「还要分得开对与错两种实现」 | Oscaner M. · Claude Opus 5（kairos:cdd-plan plan-fix-2） |
| v0.4 | 2026-12-04 | 评审 3 的五条全部接受，共同形状是「断言与夹具自相矛盾，或一处验收的两半只有一半有门」：Task 1 第 4 步的判别臂改成同一夹具的两半（四条身份全异 ⇒ 拒在 occupancy 的 `held`；四条全等 ⇒ 放行），并写明腿②不成立时到不了派发 · Task 2 第 2 步的拒面断言改成「含 stale 词、不含身份句」，两个入口各按自己的读面判（真派发 stderr · 预览 stdout）· Task 3 第 3 步补 `end.cause` 的字节门与不派发的三份反向门、Acceptance 写出后者的含义 · Task 4 第 2 步把验收锚点的抽取口径定成窄读（bullet 行首那一个）并改成两步判 | Oscaner M. · Claude Opus 5（kairos:cdd-plan plan-fix-3） |
| v0.5 | 2026-12-04 | 评审 4 的七条全部接受（1 blocker · 6 warn），共同形状是「规格要的那句话没有一个门碰得到，或一句话在计划里自相矛盾」：Task 1 第 1 步的 `aborted` 上提到 `if (frame.recover)` 块外（块内 `const` 会让块外的调用处「Cannot find name」）· 第 2 步把 `harnessAbortCount` 的写入点从入账移到接管路径（`#takeOverStale()` 之后、子进程之前）并给三条臂，同句写明与规格 §1.2 的偏差 · 第 4 步的判别臂分两处（`reads.test.ts` 判记录的四条身份，`advance.test.ts` 用桩判授权真假 ⇒ carrier 去留）· Task 2 第 1 步把预览改成「死记录不出 `lock:` 行与提示行，状态只由 `checked:` 行承载」· 第 2 步补结构腿 `#heldReportOf` 那条臂（规格的主体）并把 stale 词收成一个 `Words#inFlightStale` 填充器、三处各一条臂 · Task 4 把记录 `## 意图` ② 改成「被删掉 + 为什么」 | Oscaner M. · Claude Opus 5（kairos:cdd-plan plan-fix-4） |
| v0.6 | 2026-12-04 | 评审 5 的五条全部接受（1 blocker · 4 warn），并撤回评审 4 的 [1] 与据它的裁定：Task 2 第 2 步的主语改回 occupancy 的 `#reportHeld` → `#heldReport`（无 flag 的死记录经 `#refused` 的 in-flight 支答 `held`，那是规格 §1.5 的消费面），`#heldReportOf` 的 held 支作为「生产里不可达」的事实记下、删掉结构腿那条桩臂，并补一条同夹具的活持有者臂（一红一绿，把按活性选字与恒印 stale 分开）· 第 3 步按恒印的 `checked:` 标题写成两行 · Task 1 第 2 步给 `harnessAbortCount` 一个定义域（只计记录读成死的那一格，另两格清残骸不计数）并补 carrier-only 的臂 · 第 4 步点名第三个桩格（`preflight` 桩带上 `facts.recover`）并写出缺它的后果 · Task 3 第 4 步第二条门改钉后果句、第 1 步认领「恢复句不动」 · Objective 的 recordRound 一句补上透传入口 | Oscaner M. · Claude Opus 5（kairos:cdd-plan plan-fix-5） |
| v0.7 | 2026-12-04 | 评审 6 的三条全部接受（3 warn），共同形状是「臂放进了看不见该事实的夹具」：Task 1 第 2 步把 `fixture()` 的活性桩参数化（默认活的，种死记录的两条臂各传死的，不另造第二套夹具），组装点按树形改写成两个静态方法（`Boot.phaseRun` 的 `new InFlight` · `Boot.ledgerAt` 的 `new Ledger`）加五处对象字面量，`dispatch.test.ts` 的组装点点成 `fixture()` 与 `base` 两处 · 新增 `ledger.test.ts` 的实体臂（调新方法一次、从 `Ledger.read()` 与磁盘两侧读回，`harnessAbortCount` 恰好加一、另三个计数与 `waves` 不动），spy 降为写点旁证，Files 补该文件 · 「被杀的那次在 `waves` 里零行」的臂搬到带 `fx.ledger` 的 `advance.test.ts`，并点明入账点是 `Lifecycle.#book` · 评审附注顺带收两处：Task 2 第 3 步的 `gate.test.ts` 改成「本任务不动」（Task 1 第 4 步会往它加一条 verdict 臂）、Task 1 第 2 步的组装点按树形写实 | Oscaner M. · Claude Opus 5（kairos:cdd-plan plan-fix-6） |
| v0.8 | 2026-12-04 | 加 Task 5：消费者面纯度（六份去引擎内部名 · sweep 臂 · `AGENTS.md` 门声明 · 记录证据行），dependsOn 3 | Oscaner M. · Claude（编排器 · 2026-12-04） |
| v0.9 | 2026-12-04 | 加 Task 6（接管改判活性 + `--cutover`）与 Task 7（引擎之外的名字与措辞扫描，dependsOn 6）：并入本相位的用户裁定 | Oscaner M. · Claude（编排器 · 2026-12-04） |
| v0.10 | 2026-12-04 | Task 5 的「13 对 13」是硬编码的计数（v0.7 之后已过期）—— 改成「本步只判自己那一条，集合相等留给最后一条改动的步」 | Oscaner M. · Claude（编排器 · 2026-12-04） |
| v0.11 | 2026-12-04 | 加 Task 8（闭线四态，dependsOn 7）：三份环退出按用户裁定的四态重写，并把记录锚点集的相等判定移到它（最后一条改动） | Oscaner M. · Claude（编排器 · 2026-12-04） |
| v0.12 | 2026-12-04 | 用户裁定：板面把已闭的波显示成 current，根因是后补任务重写了层（`DependsOn: none` / 指向更早任务）。Task 5、6 改指 4（append-only），并加 Task 9 把这条纪律写进 `cdd-plan` | Oscaner M. · Claude（编排器 · 2026-12-04） |
| v0.13 | 2026-12-04 | Task 7 纳入两份 changeset（它们仍按 v0.6 语义写）并加一步 | Oscaner M. · Claude（编排器 · 2026-12-04） |
| v0.14 | 2026-12-04 | 评审 7 的十条全部接受（5 blocker · 5 warn），共同形状是「门数的东西不是它该判的东西」：Task 6 第 3 步的门从词干收窄到旗标拼法与选项键（`recovery` 三句是 §5.1 冻结的字节、不动）、Files 补 `run/advance/frame.ts` 与 `surface/index.ts` 并逐份点名测试 · 第 4 步按 §1.2 的七个词位列全并改成清单对清单 · 新增两个具名输入 `authorized` / `booksAbort` 的一步 · 第 1 步的授权判据换成三格的 `notLive()`、`absent` 臂补 `locked` · 臂补不可读记录与只剩 carrier 两条 · 第 2 步点明改名的三个持票人、接缝与桩格 · 新增轮次格进投影与 `none` 缺省词的一步 · Task 7 的 after 门收窄到具名活站点并写出豁免集、记录证据并入既有锚点行 · Task 8 的门改取 Exit 行切片（文件级计数动手前就绿）· 记录行形重排成锚点行、缺的六行各自指定写手 · Task 5 与 Task 6 的「动手前」读数改成非零并写清含不含 `__tests__` | Oscaner M. · Claude Opus 5（kairos:cdd-plan plan-fix-7） |
| v0.15 | 2026-12-04 | 评审 8 的九条全部接受（3 blocker · 6 warn），共同形状是「门数子串、口径未定义、地图差三处」：Task 7 第 1 步的门收窄到旗标拼法 `--recover`，`recovery` 一族是冻结散文、一字不动 · Task 7 的写入面逐个文件点名，并写明三个目录里其余命中属已闭相位、不回溯 · Task 6 第 1 步删掉永远绿不了的 `{ kind: "absent" }` 字面门，三格改判在行为臂上 · Files 补三份测试并写明同批改 · 第 2 步把 `#reads.stale` 的调用点定在 `Lifecycle.advance`、第 3 步补 `PreFlightContext.recover`、第 5 步把 `booksAbort` 的来源读放进拿得到 `holding` 的 `advance` · 新增一步收口六处生产注释里的旧拼法 · Task 8 的门切到环退出那一行 · 第 3 步不许改记录里的锚点名，`引擎 · 活持有者仍拒` 另起一行 · Task 9 的第二半补一条门 | Oscaner M. · Claude Opus 5（kairos:cdd-plan plan-fix-8） |
| v0.16 | 2026-12-04 | 评审 9 的八条全部接受（1 blocker · 7 warn），共同形状是「计划用现在时写着本相位已经改掉的世界，或改名的写入面漏了活站点」：Task 7 的 Files 与第 3 步扫描集补 `README.zh-CN.md` 与两份 journey JSON（HTML 由 `pnpm run emit` 重渲染，不手改）· Task 6 的 `absent` 字面一步不再写「凡…一律」，改成先跑 `tsc` 与 `vitest` 取红点再逐处补（点名三处，另两份旧投影测试）· 两个具名输入那一步补四处 `acquire(record)` · 轮次格那一步补 `words.test.ts` 的两处 · Constraints 第 2 条改写成两个具名输入 `authorized` / `booksAbort`，并写明它取代 v0.1 的那句 · Task 8 的四态改写加一条反向门（旧两态句三份各 0），④ 的门改押 `until next is terminal` · Task 1–4 各加交付标记，读数一律写成 `本波动手前：N` · `notLive()` 统一回规格的 `takeable()` · Task 9 先读 `cdd-plan` 同面那句并改掉它，加反向门 | Oscaner M. · Claude Opus 5（kairos:cdd-plan plan-fix-9） |
| v0.17 | 2026-12-04 | 评审 10 的七条全部接受（7 warn），共同形状是「改名与纪律的写入面、门都漏了同一件事的第三种形态」：Task 6 第 3 步把 `declare.ts` 三个命令的 `keys: [{ key: "recover" }]` 收进写入面并加键名口径门（落笔后 0），点名 `commands.test.ts` 的 declared-key 臂是这三处唯一的探测器 · 第 8 步的扫描集补**标识符口径**并收进三处点着 `frame.recover` / `recover` 的注释，其中 `lifecycle.ts` 那句腿①旧理由改成真形（授权只看活性）· Task 5 的 Acceptance 删掉与自身第 4 步冲突的集合相等那一格，sweep 臂补规格点名的第三类（私有成员名；前向守卫、两向实跑）· Task 8 第 1 步补 ② 的字节门（只有 warn ⇒ fix 落地后闭线）并进 Acceptance，第 3 步认领记录里那处按编号的规格引用改按标题 · Task 9 的纪律改成「追加的一组只在图的尾部接上：至少一个节点指最后一个已记录任务，其余可在组内成链」，同句写明规格 §4.2 由编排者回填 | Oscaner M. · Claude Opus 5（kairos:cdd-plan plan-fix-10） |
| v0.18 | 2026-12-04 | 波 5,6 评审 1 的两条 warn 全部接受，共同形状是「一条臂自称覆盖的范围，宽于或窄于它实际钉住的形状」：Task 5 第 2 步的源路径形状收全引擎的四个切片（`env/` 与 `docs/` 原先不在形状里，验收 `六份 · 消费者形态` 说「引擎源路径钉在零」而实际只钉住三分之二），字符类按引擎自己的文件名取形（连字符是多数，`docs/grammar/doc-body.ts` 在 `[a-z/]` 下是零命中），`src/` 一支留给没有切片归属的 `bin.ts` 与 `entry-guard.ts` · 成员标记只收 `#` 一支（点号形态在散文里与 `README.md` · `SKILL.md` · `Node.js` 不可区分，前向守卫对正当散文叫红就会被削弱），近邻样本按两向写进自检（四个切片的源路径、`src/entry-guard.ts`、两个注册名与 `Cli#heldReport` 必中；三个动词、`--dry-run` 与三个文件名必不中） | Oscaner M. · Claude Opus 5（kairos:cdd-dev fix-1） |
| v0.19 | 2026-12-04 | 评审 11 的六条全部接受（1 blocker · 5 warn），共同形状是「本相位自己的纯度规矩抓到了本相位的一个任务」：Task 9 第 2 步不再把引擎判断规则的注册 id 写进随包正文（消费者无从解析那串，`AGENTS.md` 的 purity 规矩逐字禁它），理由改按原则写真形 —— 那条层判据只读还有未闭任务的波，全闭的波在那里已结清而不再被重读，所以「已闭的波被重新包进一个新层」它结构上看不到；门钉原则句 `no mechanical rule rereads a closed wave` 为 1、注册 id 仍为 0 · Task 5 与 Task 6 各补一行 `**已交付**`（波 5,6 三面已 completed），块内读数一律写成 `本波动手前：N`，两处 Objective 的现在时改成过去时 · Task 6 的 Files 补 `run/dispatch/__tests__/frame-assembly.test.ts`，第 3 步点名 `frameOf()` 的 `FrameFacts` 字面随批改名（`tsc` 必红的点） · Task 1 第 2 步与 Task 2 第 1 步的「规格那半句由编排者回填」改成过去时（规格已同形，见 §1.2 落点行与 §1.5） · Task 7 第 4 步的起因按当时的事实写（旧拼法两半），checkable 改判该锚点自己的验收字节（`re-run with --cutover to take over`），`cannot dispatch --cutover` 归 double-gap 那一面、不作本锚点的门 | Oscaner M. · Claude Opus 5（kairos:cdd-plan plan-fix-11） |
| v0.20 | 2026-12-04 | 评审 12 的五条全部接受（5 warn），共同形状是「编号与全称各漂了一次，回填的欠账留在设计来源里」：Task 9 的 Consumes 不再按编号引一个不存在的 `§3.3`，改成按标题引「计划：后补任务只许 append」那一节 · 第 1 步的规格半句改成「已由编排者回填」（过窄的判据句与说错读面的机制理由两半一起），并写明回填后组内成链 · 第 2 步的落笔字面补回宾语「层」（`no mechanical rule rereads a closed wave's layer`），因为不带宾语的全称被记录与计划的比对反驳 · Task 8 第 3 步把记录 `三份 · 环退出` 那一行的结论句按四态重写（零 finding 那一格的落笔字节是 `no fix round`），并给该行一条自己的门 · Task 4 第 2 步删掉等值判定那一半，本步只判自己写下的锚点各有行，集合相等只住 Task 8 的末步 | Oscaner M. · Claude Opus 5（kairos:cdd-plan plan-fix-12） |
| v0.21 | 2026-12-04 | **用户裁定**：四态是引擎的推导，编排者的义务是照 `next:` 字面执行 —— Task 8 改成主句在前、四态退为语境、禁令一句；门钉主句字节 | Oscaner M. · Claude（编排器 · 2026-12-04） |
| v0.22 | 2026-12-04 | 评审 13 的五条（2 blocker · 3 warn）全部接受，按裁定 [1]–[5] 落笔：Task 7 的 `Objective` 与 `Files` 回填规格指给它的那批引擎侧字节（`InFlightWord` 增 `carrier-only` · `InFlightReading.absent` 带 `locked` 并由 `#inflightOf` 投出 · `Run.previewOf` 的路由条件 · 两个读面按这一格选字），并补 `**已交付**`（波 `7,8`）与当时的读数，第 1 步前新增交付步 · Task 6 第 1 步那句「`absent` 臂不带 `locked`」改成它今天的事实（那一格由 Task 7 补）· Task 8 补 `**已交付**`（波 `8`：四态 · ④ 与记录行形），`Objective` / 第 1 步 / 第 3 步 / `Acceptance` 分清已交付与待做（主句与禁令）· Task 9 的 `Objective` / `Steps` / `Acceptance` 从边的目标身份改成层的性质，门改钉性质句的字面并加反向臂，并写明反向臂为什么不能落在计划夹具上 | Oscaner M. · Claude Opus 5（kairos:cdd-plan plan-fix-13） |
| v0.23 | 2026-12-04 | 评审 14 的六条（1 blocker · 5 warn）按裁定 [1]–[6] 落笔：[2] Task 3 第 2 步的两条闭线门改成**当时的读数**（本波动手前 / 本步交付后），本步只认领确认性评审那一半，无 blocker 即闭那一半写明由 Task 8 第 1 步的四态重写取代 · [3] Task 1 第 4 步与 Task 3 第 1 步同样标成当时的读数，Constraints 补一条「已闭块的 checkable 写成当时的读数 —— 重跑已闭块的门会红，这不是回归」· [4] Task 8 第 1 步的门按交付物补齐（三句各一条字面 + 禁令的越过 / 多跑两半）· [5] Task 8 的 `Consumes` 按树写（`NextRoutes.routeOf` 的干净轮答 `next-wave` / `done`，`null` 只属 `status === "BLOCKED"`；闭线类的事实家是 `NextRoutes.hopOf`）· [6] Task 7 第 1 步删掉「`tsc` 是第一处红点」，改成兜底分支静默吃掉新成员、第一处红在臂上 · [1] 的 `carrier-only` 持有者需要一个新任务（结构面），本轮不动 Task id 集与任何 `DependsOn`，Task 7 的那半句改成它今天的事实（一条全闭的批次不会被重新派发），新任务的形状留给编排者 append | Oscaner M. · Claude Opus 5（kairos:cdd-plan plan-fix-14） |
| v0.24 | 2026-12-04 | **编排器加 Task 10（结构面）**：`carrier-only` 那批引擎字节从 Task 7 的「待落地」搬出、独立持有（Task 7 那一波已闭线，默认派发不会再回去）。来源：计划评审 14 的 blocker，其修法被 fix 轮按写权 BLOCKED —— 结构面归编排器 | Oscaner M. · Claude（编排器 · 2026-12-04） |
