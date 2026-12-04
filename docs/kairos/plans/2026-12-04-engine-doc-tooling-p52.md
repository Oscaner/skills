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
让 `--recover` 走到 `Lock.discardCarrier()`：`Lifecycle.#dispatch` 把 `Authority.takeover` 的腿①（`aborted`）送进 `occupy` 的 options；被杀的尝试**不入轮**（触发点是 occupancy 返回 `ran`，被杀的那次什么都不返回），其次数由 `harnessAbortCount` 记 —— 它今天有类型、有零值、有解析而**没有写入者**，写入点落在接管那条路径上、子进程起来之前（被 abort 杀掉的那一轮不返回，入账从不跑，写在入账那一次上就永远记不上它接管掉的那一次）；同时删掉「收编被杀的那一轮」这条承诺的**全部五处**（它承诺的东西不存在：`Ledger#recordRound` 的唯一入账调用者是 `#book` —— `Run#recordRound` 是一处无人调用的透传，不构成第二个入账者），并在删掉的位置各留一句真形，连同 `COUNTER_ZERO` 上那句反话一起改写成真形。

#### Files
packages/cdd-engine/src/run/advance/lifecycle.ts · packages/cdd-engine/src/run/dispatch/inflight.ts · packages/cdd-engine/src/run/gate/authority.ts · packages/cdd-engine/src/run/ledger/ledger.ts · packages/cdd-engine/src/run/ledger/__tests__/ledger.test.ts · packages/cdd-engine/src/bin.ts · packages/cdd-engine/src/run/dispatch/__tests__/dispatch.test.ts · packages/cdd-engine/src/run/advance/__tests__/advance.test.ts · packages/cdd-engine/src/run/advance/__tests__/reads.test.ts · packages/cdd-engine/src/run/gate/__tests__/gate.test.ts

#### Consumes
规格 §1.1–§1.4 · `OccupyOptions.recover` 的注释 · `Authority.takeover` 的三条腿 · `Ledger#recordRound` 的唯一调用者 `#book`

#### Produces
`--recover` 带死记录 + carrier 时派发进行且 carrier 被清 · 被杀的那次不进账本（`waves` 不多一行；臂住在带账本的那套夹具里 —— 入账点是 `Lifecycle.#book`，`occupy` 看不见 `waves`）· `harnessAbortCount` 有写入点（有从磁盘读回的实体臂，`InFlight` 一侧另有写点旁证）· 五处作废承诺删净、删掉的位置各留一句真形（接管不记轮 · 入账只在 `ran`；`dispatch.test.ts` 的测试注释只删不留）

#### Steps
- `Lifecycle.#dispatch` 组 options 时带上腿①的授权，分两句落。① 在 `Lifecycle.advance` 的 `if (frame.recover)` 块**之前**声明 `let aborted = false;`，块内在 `authorization.kind === "blocked"` 的提前返回之后赋 `aborted = authorization.kind === "allowed" && authorization.aborted;` —— 块内 `const` 不行：`authorization` 声明在块内，而 `#dispatch` 的调用点（`Lifecycle.advance` 末尾的 `return this.#dispatch(…)`）在块外，照抄是「Cannot find name 'aborted'」；右值再用 `kind === "allowed"` 显式收窄成布尔（它读的是联合，`blocked` 已被提前返回收窄、`structure` 支仍在）。② 把这个布尔（不是整个 `authorization`；也不是 `frame.recover` —— 它在 `#dispatch` 里本就可见、还省一个入参，那是本步要分开的那种错实现；也不在 `#dispatch` 里重算）传进 `#dispatch` 的入参，`#dispatch` 里只组 `occupy(record, body, { ending, ...(aborted ? { recover: true } : {}) })` —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/advance` 绿，且 `pnpm exec tsc --noEmit -p packages/cdd-engine` exit 0（套件经 esbuild 跑源码，类型错看不见，所以这一条不能推迟到全量闸）
- 对「没有返回 `ran` 的轮」记账：`harnessAbortCount` 的写入点在**接管那条路径**上 —— `InFlight.acquire` 里 `#takeOverStale()` 返回之后、`#lock.acquire()` 之前，即清 carrier 与删记录的同一次、子进程还没起来 —— 不在 `Lifecycle.#book` 那次写上。规格 §1.2 把落点写成「账本那一次写」，那句的前半句就是这里的理由：被 abort 杀掉的轮不返回，`#book` 从不跑，与入账绑在一起就永远记不上被接管掉的那一次；本步按触发点落，规格那半句由编排者回填。写法：`#takeOverStale()` 的返回值要分开它今天能落的三种收尾 —— 记录读成**死**（真接管一条被杀掉的轮）· 记录不可读（`corrupt`，清残骸）· 无记录但 carrier 在（`absent` + 残留 carrier，清残骸）—— 计数**只挂第一种**：腿①已判过这条记录点名的就是本次派发，所以只有在它读成死的那一格才记一次被杀的尝试；另两种清的是残骸、不计数（`release()` 先删记录、再放锁，所以「无记录 + 残留 carrier」是一个合法状态，一次什么都没接管的 `--recover` 清的就是它 —— 记成 abort 就是替一次没有发生的被杀入账，而下一个读者会把 `harnessAbortCount` 当作「被杀了几次」）。`InFlight` 因此只在「记录读成死」那一格调一次注入的计数写点；`Ledger` 加一个公开方法走它自己的单一写点（读整份文档 → `harnessAbortCount` 递增一次 → `Ledger.#write`），不添第二个写点。`InFlightOptions` 因此多一个**必需**依赖（`aborts`，形状是一个方法），缺一个组装点就编译不过。组装点是两个静态方法、不是一处：`new InFlight` 在 `Boot.phaseRun`，`new Ledger` 在 `Boot.ledgerAt` —— 前者那个 `ledger` 在 `new InFlight` 之前就已构造，`aborts: () => ledger.…()` 闭得住。这个必需项落在五处对象字面量上：`bin.ts` 的 `Boot.phaseRun` · `dispatch.test.ts` 的 `fixture()` · 同文件 `startedAtOf` 那条臂的局部 `base`（它喂两条 `new InFlight`，靠 spread 取活性桩）· `advance.test.ts` · `reads.test.ts`；测试里的那四处各接一个记账 spy，spy 只作「写点被走到过」的旁证，不当实体证据。`Ledger` 自己那一格的实体臂另落 `run/ledger/__tests__/ledger.test.ts`：现存的两条计数器臂分别是读回保留与写回形状，都不经过这个新方法 —— 写一份 `engineSelfWrittenCount` 非零的文档、调新方法一次、从 `Ledger.read()` 与磁盘字节两侧各读一次，断言 `harnessAbortCount` 恰好加一、另三个计数与 `waves` 逐字节未动，钉住「同一写点」；缺这条臂，把计数写成常量、读错单元格、另起一次写覆盖 `engineSelfWrittenCount` 三种错实现照样全绿。计数那两条臂的夹具还要先开一格参数，否则它们读不到「死」：`fixture()` 的 `new InFlight` 把活性写死成 `live: async () => true`（`starts` 恒答 null），任何种下的记录因此读成活 —— `#takeOverStale()` 走「活持有者永不驱逐」的提前返回，`acquire` 答 `held`，计数停在零，前两条臂红而第 3、4 条照旧绿。所以 `fixture(opts)` 的参数加一格活性（默认 `async () => true`，种死记录的两条臂各传 `async () => false`），在默认值上参数化同一套夹具、不另造第二套；今日 `fixture()` 只收 `runner` 与 `reads`，而 `reads` 喂的是 `Child`，管不到 `InFlight` 的活性。被杀的尝试**不写 wave 行** 这条臂不住本套件、住 `advance.test.ts`：`dispatch.test.ts` 的夹具不带 `Ledger`，而 `occupy` 从不入账，入账点是 `Lifecycle.#book` —— 只有那个带 `fx.ledger` 的夹具看得见 `waves`。 —— checkable: 五条臂一起判（前四条住本套件，第五条住 `advance.test.ts`） ——「a takeover that completes the round bumps the abort count」读数为 1 ·「a takeover whose round is killed still bumps the abort count」（body 抛、`occupy` 的异常臂 `throw raw` ⇒ 仍为 1，不是 0；写入点若落回入账，这一条是唯一会红的那一处）·「no takeover leaves the abort count at zero」读数为 0 ·「a takeover with a carrier but no record sweeps and does not count」（只种 carrier、不种记录，`--recover` ⇒ 读数仍为 0；它关的是「凡清残骸都计数」这条错法）；「a killed attempt books no row in the `waves`」（种一条死记录 + carrier、`--recover` 派发前后各读一次 `fx.ledger.read()`，`waves` 逐字节相同 —— 被判掉的那一次没有行）；并保持既有臂「books `child-exit` for a non-zero exit and `completed` for a clean one」绿
- 删五处作废承诺，逐处点名：`run/dispatch/inflight.ts` 文件头 · `run/gate/authority.ts` 文件头的 leg① 段 · 同文件 `Takeover#aborted` 的 doc · 同文件 `Authority#abortAllowed` 的 doc · `run/dispatch/__tests__/dispatch.test.ts` 的 abort-fold 注释。`run/ledger/ledger.ts` 的 `COUNTER_ZERO` doc 不在这一行删，它改写真形（下一条）—— checkable: 五条字面门各 0，门只按被关住的那处的字面写 —— `grep -rn "folded into the ledger" packages/cdd-engine/src | wc -l` · `grep -rn "fold books the killed round" packages/cdd-engine/src | wc -l` · `grep -rn "and folded when it names the killed round" packages/cdd-engine/src | wc -l` · `grep -rn "never folded" packages/cdd-engine/src/run/gate/ | wc -l`（`run/dispatch/handoff.ts` 的 `missing is never folded` 是同词的另一处、不在五处名单内，所以这一条按 `run/gate/` 定域） · `grep -rn "abort fold" packages/cdd-engine/src | wc -l`；反向臂：`grep -rn "fold" packages/cdd-engine/src/run/ | grep -v __tests__ | wc -l` 仍大于 0（词干不是判据，今日它就不是 0）
- 成对臂：活持有者 + `--recover` 仍拒（既有臂「never crosses a live holder, whatever the flag says」不动）；死持有者 + carrier + 无 flag 仍拒且印 `--recover` 那句（落在 `run/gate/__tests__/gate.test.ts` 的 verdict 读数上 —— 它今日只有 `alive:false` 配 `recover:true` 的臂，缺无 flag 的那一条）；**判别臂分两处落、写明分工**（一处不许假装覆盖另一处）：① 身份半句由 `run/advance/__tests__/reads.test.ts` 判（真 `AdvanceReads`，该文件今日零处 `stale(`）—— `AdvanceReads.stale` 要四条身份（`slug` · `phase` · `cycle` · `attempt`）全等且记录读成死，四条各一条臂（全等 ⇒ true，每条单独不符 ⇒ false）；② 派发半句由 `run/advance/__tests__/advance.test.ts` 判，但那一套件的 `LifecycleReads` 是桩（`stale: () => false` · `reopenRequested: () => false` · `preflight` 桩必须与生产一样带上 `...(facts.recover ? { recover: true } : {})` —— 这是第三个桩格，与另两个并列），`Authority.takeover` 直接吃桩、记录的四条身份在那一套件里从不被读 —— 所以它只判「授权为真 ⇒ carrier 被清、派发进行；授权为假 ⇒ 不派发、记录与 carrier 都在」，两半的 `stale` 桩显式各给 `() => true` / `() => false`（`reopenRequested` 两半都 `() => true`：腿②不成立时 `Authority.takeover` 答 `blocked`、`Lifecycle.advance` 在 `#dispatch` 之前返回，这条臂到不了派发）。第三个桩格缺了会怎样要写进夹具注释：`PreFlight.#inFlightRefusal` 对死记录一律答 `held`，`Lifecycle.advance` 在 `#refused` 就返回，永远进不到 `if (frame.recover)` 那一块 —— 正负两半都停在门前，既不会红在「送裸 `frame.recover`」上，也不会红在它想判的那件事上。否定半句要用一条**指别轮**的死记录（`slug` · `phase` · `cycle` · `attempt` 四条与本次派发全异）+ carrier：`stale` 桩答 false ⇒ `aborted` 为 false ⇒ `recover` 不进 `occupy` 的 options，本轮拒在 occupancy 的 `held` 上（不是 double-gap 那一行 —— 腿②成立时 `takeover` 答 `allowed`），记录与 carrier 都还在；送裸 `frame.recover` 的错实现正好在这一半红（它会把别人那一轮的记录与 carrier 一起清掉），而「记录指向本轮」的每条场景逐条同绿 —— 所以两半合起来才是这条判别臂：身份半句关的是「`stale()` 不判四条」，派发半句关的是「`occupy` 收裸 flag」，任一处漏改都有一处红。死记录要靠种一份外来 pid 的 record 文件 + carrier，`run/advance/__tests__/advance.test.ts` 里引擎自己写下的那条记录 pid 取 `process.pid`（读成活）；手种的那条（`pid` 为 1、`startedAt: FIXED_NOW`）读成死 —— 判活性两个方向都种得出来，carrier 仍要另种。身份半句那四条臂按同一份 fixture 的四次重种写（只改一条、其余三条留等）—— checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/advance src/run/gate src/run/dispatch` 绿，且 `grep -c "facts.recover" packages/cdd-engine/src/run/advance/__tests__/advance.test.ts` 为 1（第三个桩格的字节凭据，今日 0）
- 边界守卫（不是交付门：它今日已为 0，「动手之前是红的」不适用于它；它关的是 Acceptance 的「`Lock` 一个字节不动」）：`grep -rn "rmSync" packages/cdd-engine/src/run/ | grep -v __tests__ | wc -l` 为 0 —— 生产代码里 carrier 只由 `Lock.discardCarrier()` 清，在 `PreFlight` 或 `#takeOverStale` 旁边补一次 `rmSync` 的错法会让第 2、4 步的每一条行为臂照样绿。测试文件用 `rmSync` 清临时目录不在此列。
- 删掉的位置各留一句真形（删一处、补一处）：`run/gate/authority.ts` 的 leg① 头注与 `Takeover#aborted` 的 doc 在去掉 fold 分句后写出 —— 接管一条读成陈旧的记录、为这次派发放行、不替它记一轮，入账只发生在 occupancy 返 `ran` 的那一轮，被杀的次数留在 `harnessAbortCount` 上（leg① 头注里钉住 `the takeover books no round`）；`run/dispatch/inflight.ts` 文件头把 fold 那句换成 `the takeover clears the carrier and removes the record; it books no round`；`COUNTER_ZERO` 的 doc 换成真形 —— 本相位起 `harnessAbortCount` 由 `Ledger` 的单一写点递增，另三个计数仍原样透传（由 shipped engine 写）；`dispatch.test.ts` 的注释只删 fold 分句，测试注释不承担真形 —— checkable: `grep -c "the takeover books no round" packages/cdd-engine/src/run/gate/authority.ts` 为 1 · `grep -c "it books no round" packages/cdd-engine/src/run/dispatch/inflight.ts` 为 1（两条今日各 0）· `grep -rn "increments none" packages/cdd-engine/src | wc -l` 为 0，且 `harnessAbortCount` 由第 2 步的实体臂从磁盘读回（`ledger.test.ts`：恰好加一、另三个计数不动），第 2 步的 spy 只作写点旁证

#### Acceptance
`--recover` 在「死记录 + carrier」上放行，且**没有第二份 `rmSync`** —— carrier 只由 `Lock.discardCarrier()` 清，`Lock` 一个字节不动（第 5 步的边界守卫）· 被杀的尝试在 `waves` 里零行（臂落在带 `fx.ledger` 的 `advance.test.ts` —— 入账点 `Lifecycle.#book` 才看得见 `waves`）；`harnessAbortCount` 在接管那条路径上增一（实体臂落在 `ledger.test.ts`，从 `Ledger.read()` 与磁盘字节两侧读回；`dispatch.test.ts` 的 spy 只作旁证） —— 接管后本轮跑完与被杀两半各一次，无接管为零，只有 carrier 的残骸也为零（这个数只数被杀的尝试，清残骸不入账） · 判别臂的两半分居 `reads.test.ts`（记录的四条身份）与 `advance.test.ts`（授权真假 ⇒ carrier 去留）· 五处作废承诺零命中、删掉的位置各有一句真形 · 活持有者照旧拒绝

#### DependsOn
none

### Task 2: 引擎 · 一个事实的答案必须一致（真派发拒面 + 预览）

#### Objective
同一个 `InFlight.inspect` 的状态被读不止一次（门一次 · 占位在 `held` 后一次 · 取锁失败再一次），而三个选字点今天把「记录已死」印成持有者身份句（预览的 `lock:` 行 · 结构腿的 `#heldReportOf` · occupancy 的 `#heldReport`）。把选字点改成按记录的活性选：身份句只在记录读成活着时印；记录读成死时不印身份句 —— 预览把状态交给 `checked:` 的 `in-flight:` 行（那一行本来就按 `stale` / 第四态选字），两个拒面印与它同一句的 stale 词（目标事实缺失走第四态）。不并成一次读 —— 并了之后拒面会印出门那一刻的记录，而另一个派发可能在两次读之间赢得锁。

#### Files
packages/cdd-engine/src/surface/render/preview.ts · packages/cdd-engine/src/surface/index.ts · packages/cdd-engine/src/surface/render/route.ts · packages/cdd-engine/src/surface/words/words.ts · packages/cdd-engine/src/surface/render/__tests__/render.test.ts · packages/cdd-engine/src/surface/words/__tests__/words.test.ts · packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts

#### Consumes
规格 §1.5 · `IN_FLIGHT.lockHeld` / `IN_FLIGHT.held` / `IN_FLIGHT.stealable` / `IN_FLIGHT.targetGone` 的词表 · `Cli#heldReportOf` 的入参类型 `Extract<InFlightReading, {kind:"held"}>`（带 `alive` / `targetGone` 两个字段）· `WORDS.checked.inFlight.stale` 的字面（引擎里唯一带 `{pid}` 的 stale 行）

#### Produces
预览的 `checked:` 行与两个真派发拒面对同一个状态给出同一句话 · stale 词只有一个填充器 · 状态词表零改动

#### Steps
- 预览面：`Preview.#heldBlock` 组行时先判这份 `InFlightState` 的死态 —— 记录读成**死**时，`lock:` 行（`#lockValueOf` 经 `inFlightLock` 印的持有者身份句）与 `inFlightTakeoverHint` 提示行**都不出**，状态留给 `checked:` 的 `in-flight:` 行（`RouteRenderer.#inFlightWord` 那一行本来就按 `stale` / 第四态选字；`Run.previewOf` 交出的 `state` 与 `checked` 出自门的那同一次读，两处不可能不一致）。一个事实一个家：预览整份输出里该状态恰出现一次。今日它在那份输出里出现两次（`lock:` 行念 `held by pid 42`、提示行念 `the holding process is gone`），先跑一次记下。规格 §1.5 写的是「记录读成死时，两个面都印 stale 状态词」；本步把预览那一面收窄成「不出 `lock:` 行、状态由 `checked:` 行印」—— 理由是同一句落在两行里就是这次要消的那对重复（照 §1.5 改 `lock:` 行后，它与提示行会逐字节相同），预览面那半句由编排者回填 —— checkable: 新臂「the preview says one thing about a dead record」，取法见第 2 步第 ③ 条 Cli 级 stdout：同一份输出里不再同时出现 `held by pid` 与 `the holding process is gone`，且 `checkedWords().inFlight.stale`（第四态时是 `inFlightTargetGone` 那一句）在该份输出里的出现次数为 1
- 两个真派发拒面各按同一判据选字：`Cli#heldReport`（occupancy 的 hold；`#reportHeld` 只是调它的一层，字段填充在 `#heldReport`）与 `Cli#heldReportOf`（结构腿的 `held` 拒面；`#writeStructureBlocked` 自己一个字段也不填）都读那份投影的 `alive` / `targetGone`：活着照旧 `inFlightHeld`，读成死时 `targetGone` 非空走第四态（`inFlightTargetGone`）、否则印 stale 那一行。**occupancy 的 hold 那条是规格 §1.5 与 `引擎 · 死记录拒语` 的主体**：不带 `--recover` 的死记录在 `PreFlight.#inFlightRefusal` 就被判成 `held`（`gate: "in-flight"`），`Lifecycle.#refused` 对 `gate === "in-flight"` 答 `{kind:"held"}`，`Cli#reportHeld` 调 `#heldReport` 印出 —— 它就是规格 §1.1 记下的症状路径，臂要落在这里。`#heldReportOf` 的 `reason:"held"` 支在生产里到不了：`reason:"held"` 只由 `#inFlightRefusal` 产出、且只挂 `gate:"in-flight"`，而 `#refused` 对 `gate === "in-flight"` 从不答 `blocked` —— 按同一判据改它是为了将来，不拿它当那条的主体，也不为它造一个 `#refused` 从不产出的桩形状（这个事实记在这里；删死支是另一件事，不在本相位）。不带新词、不加字段。stale 词的填充收成**一个**门面：`Words#inFlightStale(pid)`（今日唯一现成的填法是 `RouteRenderer.#inFlightWord` 的 private static 分支；`Words` 的公开填充器只有 held · takeoverHint · lock · targetGone 四个），三处走它 —— `#heldReport` · `#heldReportOf` · `RouteRenderer.#inFlightWord` 的 `stale` 支；词的字节一个不改。臂的唯一合法落点是 `surface/commands/__tests__/commands.test.ts` 的 `Harness`（它驱动 `Cli` 且能桩住 `run`，而两个填充器都是私有的；`run/gate/__tests__/gate.test.ts` 断的是 verdict 读数 `holding.alive`，印出来的字节它看不到）—— 三条臂（两个真派发拒面里只有 occupancy 可达，`#heldReportOf` 的 `held` 支今日不可达，不为它造一个 `#refused` 从不产出的桩）；死记录那两条按 `{kind:"held", alive:false, targetGone:[]}` 取：① **occupancy 的 hold**（`run.advance` 桩答 `{kind:"held", state:{kind:"held", record:{…, pid:42}, alive:false, targetGone:[]}, checked:[]}`）⇒ 拒面 stderr 含 stale 词、不含身份句 `is already in flight` —— 这条是规格 §1.5 的主体；② **同一夹具的活持有者**（只把 `alive` 换成 `true`）⇒ stderr 含 `IN_FLIGHT.held` 的首句 `a dispatch is already in flight`、不含 stale 词 —— 它与 ① 同夹具、一红一绿，才分得开「按活性选字」与「恒印 stale」两种实现（今日全树没有一条断言拒面字节含这一句的臂，只有词表模板与填充器臂；只测 ① 会让恒印 stale 全绿）；③ **预览**（`--dry-run`；`run.preview` 桩答 `{kind:"held", state:{kind:"held", record:{…, pid:42}, alive:false, targetGone:[]}, checked:[{row:"in-flight", reading:{kind:"in-flight", state:"stale", pid:42}}]}` —— `checked` 必须带上 in-flight 那一行，否则 stale 词一次也不出现、计数那半句无从判；held 块由 `Cli.#reportPreview` 经 `Cli.#writeLines("stdout", …)` 印出）⇒ 取 stdout，含 stale 词、不含 `held by pid`，且该状态恰出现一次 —— 预览的证据在 stdout，拒面的证据在 stderr，两面各判各的那一句。身份句的标记分别是 `IN_FLIGHT.held` 的 `is already in flight` 与 `IN_FLIGHT.lockHeld` 的 `held by pid`；stale 词本身就是 `stale holder — pid …`，所以「不含 `pid`」不可能成立、不能当判据 —— checkable: ① 与 ③ 各判含 stale 词且不含身份句（③ 另判该状态在该份输出里恰出现一次）、② 判含 `a dispatch is already in flight` 且不含 stale 词
- 既有臂按新断言面改写，与第 1 步同批（不许留下一条断言旧形状的臂）：`surface/render/__tests__/render.test.ts` 的「renders the held block's three lock facts and the dead holder's hint」今日对 `dead` / `gone` 两个 `preview.heldBlock(…)` 读数各取 `dead[2]` / `gone[2]` 判 `stealable` / `targetGone`，第 1 步之后死记录既不出 `lock:` 行也不出提示行，这条臂必红 —— 改写后它判：活持有者仍有 `lock:` 身份行；`checked: []` 时死态与第四态的块只剩 `header` 与恒印的 `checked:` 标题两行（`heldBlock` 末尾无条件拼 `checkedBlock`，而它恒先印 `checked:` 标题，按两行写；别顺手把 checked 块也压掉 —— 那会让该状态一次也不出现，第 2 步第 ③ 条的计数会红；这一处的判别力在「不印 `lock:` 与提示行」上，出现次数的判别在第 2 步第 ③ 条 Cli 级臂），标题随断言改 —— checkable: `pnpm -C packages/cdd-engine exec vitest run src/surface src/run/gate` 全绿（`run/gate/__tests__/gate.test.ts` 本任务不动 —— Task 1 第 4 步会往它加一条无 flag 的 verdict 臂；它只断言 verdict 读数、不断言印出来的字节，拒面的字节臂不落在那里）；`grep -c "the dead holder's hint" packages/cdd-engine/src/surface/render/__tests__/render.test.ts` 为 0（按旧形状起的标题不再留在套件里）；`grep -rn 'checked\.stale\.replace' packages/cdd-engine/src | wc -l` 为 0（今日 `route.ts` 一处，是本步唯一「动手之前是红的」填充门）；边界守卫（今日已为 0，不作交付门，关的是「三处各写一份填充」这条错法）：`grep -rn 'replace("{pid}"' packages/cdd-engine/src/surface/render/preview.ts packages/cdd-engine/src/surface/index.ts | wc -l` 为 0；且 `words.test.ts` 有一条填充器臂 —— `Words#inFlightStale(42)` 逐字节等于模板把 `{pid}` 填成 `42`（模板其余字节不动）

#### Acceptance
记录读成死时，预览那一行只由 `checked:` 行承载（该状态在该份输出里恰出现一次）、occupancy 的 hold 拒面印 stale 而不印身份句（规格 §1.5 的主体；`#heldReportOf` 的 `held` 支今日不可达，按同一判据改、不设臂）· stale 词只有一个填充器 · 词表零新增 · 活持有者仍印身份句（同一夹具的活臂与死臂成对）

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
- 六份：把「Output filtering is forbidden — no piping to …」那串换成顺序规则（整份读一次在前、查询不是首次读）；把「同步跑的后果」写进派发义务那句，主语 = `CommandScope` 为 `dispatch` 的那三行（前台跑会被杀而不是变慢，abort 留下一条挡住下次派发的 in-flight 记录）—— checkable 只钉这两件事的字节，`dispatch` 这个到处都在的词不作证据，五条门本步之前各为红（今日 `no piping to` 六份各 1，另四条各 0，先跑一次记下）：`grep -c "no piping to" packages/kairos/skills/*/SKILL.md` 六份各 0 · `grep -c "a dispatch-scope command is killed, not slow" packages/kairos/skills/*/SKILL.md` 六份各 1 · `grep -c "read the whole output once" packages/kairos/skills/*/SKILL.md` 六份各 1 · `grep -c "the query may never be the first read" packages/kairos/skills/*/SKILL.md` 六份各 1 · `grep -c "blocks the next dispatch" packages/kairos/skills/*/SKILL.md` 六份各 1（先后三条正向门只关了「被杀而不是变慢」，代价的后半句 —— abort 留下一条挡住下一次派发的 in-flight 记录 —— 今日六份各 0；只写前半的正文让读者知道它会死，不知道下一次派发会被它挡住）；另：改写派发段时不动 `cdd-dev` 的 `implement-wave` 逐字引用的那三句恢复句（`recovery-wording.test.ts` 守它们，由 Task 4 的全量闸跑到）—— 规格验收「六份 · 恢复句不动」由这一句认领
- 三份环（`cdd-dev` · `cdd-plan` · `cdd-spec-writer`）：环退出加闭线条件（无 blocker 的评审 + 修复落地 ⇒ 闭；返回过 blocker ⇒ 修复后一次确认性评审；由 `next:` 指路）。三份各写自己那句、不要求逐字相同，所以门钉的是这个条件的两个短语，今日六份各 0（本步之前先跑一次记下）：`grep -c "closes when a review returns no blocker" packages/kairos/skills/*/SKILL.md` 三份各 1、另三份各 0（无 blocker 即闭那一半）· `grep -c "one confirming review" packages/kairos/skills/*/SKILL.md` 三份各 1、另三份各 0（返回过 blocker 那一半）· `pnpm -C packages/kairos exec vitest run` 只作旁证（它关的是 `skill-anatomy` 的标题注册表 —— 今日就已 exit 0，当不了本步的交付证据），不作唯一判据
- 三份的账本句各按自己那条线写；`cdd-dev` 写两条（wave + branch，落在同一句里），另两份各写 document；两半都要落字 —— 「读 `end.cause` 不读退出码」与「被杀的那次不入账」。线的名字按共享短语钉，今日六份各 0（本步之前先跑一次记下）：`wave ledger` · `branch ledger` · `document ledger`。`grep -c` 按行计数、六份的派发段各是一行，一个总数分不开「写了两条」与「只写了一行」，所以门逐份判 —— checkable: `grep -c "wave ledger" packages/kairos/skills/cdd-dev/SKILL.md` 为 1 · `grep -c "branch ledger" packages/kairos/skills/cdd-dev/SKILL.md` 为 1 · `grep -cE "wave ledger.*branch ledger|branch ledger.*wave ledger" packages/kairos/skills/cdd-dev/SKILL.md` 为 1（两条线落在同一句）· `grep -c "document ledger" packages/kairos/skills/cdd-plan/SKILL.md` 为 1 · `grep -c "document ledger" packages/kairos/skills/cdd-spec-writer/SKILL.md` 为 1 · 三份各 1 处 `the killed attempt books no row`（今日 0）；反向门 —— 板面上有行的每一种线都有一份在记它：三份合并去重 `grep -ohE "wave ledger|branch ledger|document ledger" packages/kairos/skills/{cdd-dev,cdd-plan,cdd-spec-writer}/SKILL.md | sort -u` 逐字为 `branch ledger` · `document ledger` · `wave ledger` 三行，既不缺一条也不多一条。这三条门只钉线的名字与「被杀的那次不入账」，管的是一半；另一半「读那一行的 `end.cause`，不读退出码」要有自己的字节门，否则三句线名 + 一句 killed attempt 的字面能让每一步全绿而前半句零字节落地（`exit code` 当不了门：`never by exit code 0` 今日六份各 1，动手之前就绿）—— `grep -c "end.cause" packages/kairos/skills/{cdd-dev,cdd-plan,cdd-spec-writer}/SKILL.md` 三份各 1（今日六份各 0，是本步之前为红的凭据）。再加一条反向门 —— 不派发的三份不得获得账本句（写进去就是让它们说自己没有的东西）：`grep -cE "wave ledger|branch ledger|document ledger" packages/kairos/skills/{cdd-close,cdd-design,cdd-docs-review}/SKILL.md` 逐份为 0 —— 它不是交付门（今日已是 0，「动手之前是红的」不适用于它），判的是落笔之后仍为 0，关的是「顺手给不派发的三份补一句账本」这条错法
- 三处写权点 `doc-drift` 与「同一个面递回来」，不复述后果句（后果句 `the shortcut costs a round and changes nothing` 只有一个家 —— `cdd-design` I2，机制解释也在那里）：落在 `cdd-dev` I2 · `cdd-plan` I3 · `cdd-spec-writer` 派发段的 `**Write authority**` 半段，不在两处 I1 复述行 —— checkable 两条一起才关得住「只点答复、不复述后果」（`doc-drift` 今日三份各 0，后果句今日只有 `cdd-design` 一处）：`grep -c "doc-drift" packages/kairos/skills/{cdd-dev,cdd-plan,cdd-spec-writer}/SKILL.md` 三份各至少 1 · `grep -c "the shortcut costs a round and changes nothing" packages/kairos/skills/*/SKILL.md` 逐份读，`cdd-design` 为 1、其余五份各 0 —— 这条门钉的是后果句，不是 `hands the same face back` 那串字面：规格 §3.1 要三份写下的正是「引擎答 `doc-drift` 并把同一个面递回来」，拿那串字面当门会把照规格写下的那句判红；`cdd-design` 那处是既有原句，不参与这条门

#### Acceptance
六份各写自己那句、无整段复制 · 三份带闭线与按线账本，账本句的两半（读 `end.cause` 不读退出码 · 被杀的那次不入账）各有字节门 · 不派发的三份不带账本句（写进去就是让它们说自己没有的东西）· `doc-drift` 的机制解释仍只有一个家 · `skill-anatomy` 与 kairos 全套绿

#### DependsOn
1, 2

### Task 4: 变更集与收口证据

#### Objective
两包各一条 changeset（`cdd-engine` minor · `kairos` minor），枚举而不写数；`docs/kairos/records/p52.md` 追加 `## 结果与证据`，并把 `## 意图` ② 里那条已被删掉的承诺改成「被删掉 + 为什么」。

#### Files
.changeset/p52-recover-path.md · .changeset/p52-loop-disciplines.md · docs/kairos/records/p52.md

#### Consumes
Task 1–3 的交付 · 规格的 Acceptance criteria

#### Produces
两条 changeset · 记录的第二节与 `## 意图` ② 的更正

#### Steps
- 两条 changeset：引擎那条写 `--recover` 的接管接上、被杀不入账与计数、两处报告一致；kairos 那条写六份派发段与三项环纪律 —— checkable 按文件名判存在（两条文件今日都不存在，所以这两条动手之前是红的）：`ls .changeset/p52-*.md | wc -l` 为 2，且 `grep -c '^"@oscaner-skills/cdd-engine": minor' .changeset/p52-recover-path.md` 为 1、`grep -c '^"@oscaner-skills/kairos": minor' .changeset/p52-loop-disciplines.md` 为 1；`pnpm run changeset status` 只作「形状能读」的辅证（P51 的两条仍待消费，它今天就会说这两个包，当不了「存在」的证据），`pnpm exec vitest run scripts/__tests__/changeset-levels.test.ts` 绿
- `p52.md` 追加 `## 结果与证据`：逐条列规格 `### Acceptance criteria` 的条目，每条一行结论。条目以规格那一节为唯一来源 —— 不写数，也不手抄一份自己的清单。抽取口径写死到结构面上：**逐行取每条 `- ` bullet 行首的那一个反引号锚点** —— 行首 `- ` 之后紧跟一个反引号，取到下一个反引号为止（一条 bullet 一个；该节其余内联代码片段不算锚点，它们是被引用的名字，不是验收条目），边读边取、不抄、不数；记录里每个锚点写出恰一行，行首就是那个锚点 —— checkable: 两条一起判 —— 文件含该节，且从规格该节抽到的锚点数与记录里以锚点开头的那批行数相等；每个抽到的锚点在记录里恰出现一行（宽读会把该节每条内联代码片段都要求一行，与同一句的「不手抄一份自己的清单」正面冲突，所以口径只认 bullet 行首那一个）
- `docs/kairos/records/p52.md` 的 `## 意图` ② 那半句改成它今天的事实：三样残留那一条**被删掉**，并写上为什么 —— `--recover` 走通之后编排者不会想到手工清，症状不是纪律（规格 §4.1 与 Rejected ①）。理由必须坐在那半句里，不能只靠 `## 结果与证据`：那一节只回规格的验收锚点，不另立一条、不补一行，读者从这两节本该读得出「被否了」还是「没做」，缺这一句两种读法都成立，而记录里没有一句能分开它们 —— checkable: `grep -c "Rejected ①" docs/kairos/records/p52.md` 为 1，且第 2 步的锚点判据仍成立（每个抽到的锚点在记录里恰一行，窄读口径不变）
- 全量闸 —— checkable: `pnpm run validate` exit 0

#### Acceptance
两条 changeset 均为 minor 且枚举不写数 · 记录第二节落地，且 `## 意图` ② 读出「被删掉 + 为什么」 · `pnpm run validate` exit 0

#### DependsOn
3

### Task 5: 消费者面纯度 · 六份去内部名 · 一条 sweep 臂

#### Objective
六份 SKILL.md 的派发段今天各带一处引擎内部名（`surface/commands/declare.ts#CLI_COMMANDS` · `CommandScope`），
而消费者装的是包、没有 `packages/cdd-engine/src/`。把主语换成它可观察的形态 —— 三个会占住这棵树的动词
（`implement` · `review` · `fix`）与「读命令与 `--dry-run` 不在此列」；再加一条 sweep 臂把引擎源路径钉在随包正文的零，
并在 `AGENTS.md` 那条 purity 规矩末尾补一句「它由哪条臂看着」。

#### Files
packages/kairos/skills/cdd-dev/SKILL.md · packages/kairos/skills/cdd-plan/SKILL.md · packages/kairos/skills/cdd-spec-writer/SKILL.md · packages/kairos/skills/cdd-design/SKILL.md · packages/kairos/skills/cdd-close/SKILL.md · packages/kairos/skills/cdd-docs-review/SKILL.md · packages/kairos/tests/grep-sweep-regression.test.ts · AGENTS.md · docs/kairos/records/p52.md

#### Consumes
规格 §2.1 的「消费者形态」条 · 规格验收 `六份 · 消费者形态` · `AGENTS.md` 的 consumer-surface purity · 既有的 `grep-sweep-regression.test.ts` 词表式扫法

#### Produces
六份零引擎内部名 · 一条按路径形状的 sweep 臂 · `AGENTS.md` 那一句门声明 · 记录里的对应证据行

#### Steps
- 六份：把 `surface/commands/declare.ts#CLI_COMMANDS` 与 `CommandScope` 换成可观察形态（三个动词 + 读命令与预览不在此列）。**动手之前先记红**：`grep -c "declare\.ts" packages/kairos/skills/*/SKILL.md` 今日六份各 1 —— checkable: 落笔后同一命令六份各 0
- sweep 臂：在 `packages/kairos/tests/grep-sweep-regression.test.ts` 加一条**按形状**的扫法 —— `grep -rnoE "surface/[a-z/]+\.ts|run/[a-z/]+\.ts|src/[a-z/]+\.ts|CLI_COMMANDS|CommandScope" packages/kairos/skills/ --include=*.md` 的命中数 = 0。**动手之前先记红**：今日命中 12（六份 × 2 个词）—— checkable: `pnpm -C packages/kairos exec vitest run tests/grep-sweep-regression.test.ts` 绿，且把它改回旧文本时该臂红（两向实跑一次）
- `AGENTS.md`：在那条 purity 规矩末尾补一句门声明（「由 `packages/kairos/tests/grep-sweep-regression.test.ts` 的按形状扫法钉在零」）—— checkable: `grep -c "sweep-regression" AGENTS.md` ≥ 1
- `docs/kairos/records/p52.md` 的 `## 结果与证据` 补一条，对上规格的验收 `六份 · 消费者形态` —— checkable: 记录里以该锚点开头的一行存在。**不写数**：锚点集的相等判定由 Task 8 的末步做（那是最后一条改动，早一步判就会过期）

#### Acceptance
六份零引擎内部名 · sweep 臂两向实跑（旧文本红、新文本绿）· `AGENTS.md` 的门声明落地 · 记录的锚点数与规格相等 · `pnpm -C packages/kairos exec vitest run` 与 `pnpm run validate` 绿

#### DependsOn
4

### Task 6: 接管改判活性 · `--recover` → `--cutover`（引擎侧）

#### Objective
把授权的判据从**身份**换成**活性**：一条死记录（无论它点名的是哪条命令、哪一轮）都可以被接管；身份只回答「折记与计数算不算本轮」。旗标改名 `--cutover`，拒语改成只报事实（谁挡着：命令 · 轮次 · slug），让消费者自己判活性。

#### Files
packages/cdd-engine/src/run/advance/reads.ts · packages/cdd-engine/src/run/gate/authority.ts · packages/cdd-engine/src/run/gate/preflight.ts · packages/cdd-engine/src/run/dispatch/inflight.ts · packages/cdd-engine/src/surface/commands/declare.ts · packages/cdd-engine/src/surface/words/words.ts · packages/cdd-engine/src/surface/render/route.ts · packages/cdd-engine/src/run/advance/lifecycle.ts · 对应 __tests__

#### Consumes
规格 §1.2 的新决策 · `AdvanceReads.stale()` 的四条合取 · `Authority.abortAllowed` 的入参 · `WORDS.inFlight` 的各句

#### Produces
`--cutover` 接管任何死记录 · 身份只决定计数 · 拒语报事实不承诺 · 引擎源里 `recover` 零命中（`cutover` 取而代之）

#### Steps
- `reads.ts`：把 `stale()` 拆成两问 —— `dead(holding)`（`kind==="held" && !alive`，供授权）与 `namesThisRound(frame, holding)`（四条全等，供折记与计数）。**动手前先记红**：`grep -c "record.slug === frame.slug" packages/cdd-engine/src/run/advance/reads.ts` 今日 1；落笔后同一个合取只在 `namesThisRound` 里 —— checkable: `grep -c "namesThisRound" packages/cdd-engine/src --include=*.ts -r | wc -l` ≥ 2（定义 + 调用）
- `authority.ts`：`abortAllowed` 的入参从 `{verdict, stale}` 改成 `{verdict, dead}`，语义注释同步改；腿①的授权 = 门放行 ∧ 死。**动手前先记红**：`grep -c "stale: boolean" packages/cdd-engine/src/run/gate/authority.ts` 今日 1 —— checkable: 落笔后 0，且 `grep -c "dead: boolean" ...` = 1
- 旗标改名：`declare.ts` 的 `recover` → `cutover`（`--cutover`）；`lifecycle.ts` / `inflight.ts` / 三个 command 的 `requestOf` 同步改名。**动手前先记红**：`grep -rc "recover" packages/cdd-engine/src --include=*.ts | grep -v ":0" | wc -l` 今日 18 文件 —— checkable: 落笔后引擎源（非测试）里 `grep -rn "recover" packages/cdd-engine/src --include=*.ts | grep -v __tests__ | wc -l` = 0
- 拒语：`words.ts` 的 `IN_FLIGHT.held` 与 `stealable` 改成报事实（命令 · 轮次 · slug），不写「re-run with --recover」这类承诺；`route.ts` 的填充同步 —— checkable: `grep -c "re-run with --recover" packages/cdd-engine/src | wc -l` = 0（今日 ≥1）
- 臂：①死记录指别轮 + `--cutover` ⇒ 接管且派发进行；②同一夹具不带旗标 ⇒ 拒；③活持有者 + `--cutover` ⇒ 拒且拒语点名命令与轮次；④计数只在 `namesThisRound` 为真时 +1 —— checkable: `pnpm -C packages/cdd-engine exec vitest run` 与 `pnpm exec tsc --noEmit -p packages/cdd-engine` 全绿

#### Acceptance
`--cutover` 能接管任何死记录（含指别轮的）· 活持有者照旧拒绝且拒语报事实 · 引擎源零 `recover` · 计数只在指名本轮时 +1 · 全套绿

#### DependsOn
4

### Task 7: 名字与措辞的扫描（引擎之外）

#### Objective
引擎之外还有 `--recover` 的活站点：六份 skill（5 处）· 内部文档（20 份）· README（1 处）。把它们换成 `--cutover`，并把每一处**承诺**改成**事实**（谁挡着）。记录与历史文档**不回溯改** —— 它们是历史陈述。

#### Files
packages/kairos/skills/（5 处）· docs/kairos/specs · docs/kairos/plans · docs/kairos/overalls（活文档）· packages/cdd-engine/README.md · **.changeset/p52-recover-path.md · .changeset/p52-loop-disciplines.md**（仍按 v0.6 语义写的两处）· docs/kairos/records/p52.md（证据行）

#### Consumes
Task 6 落地的新名字与拒语 · 规格 §1.2 的措辞要求

#### Produces
引擎之外零 `--recover` 活站点 · 每处只报事实

#### Steps
- 六份 skill 的 5 处：`--recover` → `--cutover`，并把「re-run with --recover」这类承诺改成「拒语报出挡着的命令与轮次；已死则 `--cutover` 接管」。**动手前先记红**：`grep -rc "recover" packages/kairos/skills/*/SKILL.md | grep -v ":0" | wc -l` 今日 3 —— checkable: 落笔后 0
- 两份 changeset：`p52-recover-path.md` 仍把 `--recover` 当旗标并明写「a stale record naming another round is not swept」—— 那是本相位推翻的判定。按 `--cutover` 与「别轮的死记录也接管」重写，枚举不写数。**动手前先记红**：`grep -c "naming another round is not swept" .changeset/p52-recover-path.md` 今日 1 —— checkable: 落笔后 0
- 内部活文档与 README：同上。**动手前先记红**：`grep -rl "recover" docs/kairos/specs docs/kairos/plans docs/kairos/overalls packages/cdd-engine/README.md | wc -l` 今日 21 —— checkable: 落笔后 0（`docs/kairos/records/` 与历史行不动）
- `docs/kairos/records/p52.md` 补证据：`--cutover` 的起因是那条死记录（`cdd implement --tasks 5 --recover` ⇒ `cannot dispatch --recover`）—— checkable: 记录里含该拒语原文

#### Acceptance
引擎之外零活站点 · 记录不动 · 措辞只报事实 · `pnpm run validate` 绿

#### DependsOn
6

### Task 8: 闭线四态（三份环退出）

#### Objective
三份环退出的那句今天只写了两态（无 blocker ⇒ 闭线；有 blocker ⇒ 一次确认性评审），把**「零 finding ⇒ 没有 fix 轮、直接闭线」**与**「只有 warn ⇒ fix 之后才闭线」**混成一句。按四态重写：① 有 blocker ⇒ fix ⇒ 重审 ② 只有 warn ⇒ fix ⇒ 闭线 ③ 零 finding ⇒ 直接闭线（无 fix 轮）④ next-loop 里编排器自己改了文档 ⇒ `doc-drift` ⇒ 先重审那份文档。

#### Files
packages/kairos/skills/cdd-dev/SKILL.md · packages/kairos/skills/cdd-plan/SKILL.md · packages/kairos/skills/cdd-spec-writer/SKILL.md · docs/kairos/records/p52.md

#### Consumes
规格 §3.2 的四行表 · 引擎的 `routeOf`（blocker-carrying fix ⇒ re-review hop；clean round ⇒ null）· 三份既有的环退出句

#### Produces
三份各写四态 · 记录补齐锚点集的相等

#### Steps
- 三份的环退出按四态重写，各写自己那句（不整段复制）。**动手前先记红**：`grep -c "no fix round" packages/kairos/skills/*/SKILL.md` 今日 0 —— checkable: 落笔后三份各 1（③ 的「没有 fix 轮」是四态里最容易被省掉的一格）
- ④ 进环退出那句：`doc-drift` 在 next-loop 里先要求重审那份文档。**动手前先记红**：`grep -c "doc-drift" packages/kairos/skills/*/SKILL.md` 今日 `cdd-design` 1、其余 0 —— checkable: 落笔后三份各 ≥1
- `docs/kairos/records/p52.md`：**最后一条改动**，做锚点集的相等判定 —— 记录 `## 结果与证据` 的锚点集与规格 `### Acceptance criteria` 的锚点集相等（不写数，判集合）—— checkable: 两边取 `^- \`([^\`]+)\`` 的集合相等

#### Acceptance
三份各四态 · ③ 的「没有 fix 轮」写出来 · ④ 的 doc-drift 写进环退出 · 记录锚点集与规格相等 · `pnpm -C packages/kairos exec vitest run` 绿

#### DependsOn
7

### Task 9: `cdd-plan` 的一条纪律 —— 后补任务只许 append

#### Objective
把这一轮的现场写成 `cdd-plan` 的一条纪律：**一个在某波已记录之后才补上的任务，只能依赖最后一个已记录的任务**，不许 `DependsOn: none`，也不许指向更早但非最后的任务。理由不是风格 —— 层的划分是按今天的图重算的，而后补任务一旦加入更早的一层，**已闭的波就被重新包进一个新层**：`cdd board` 于是把已施工的波显示成 current（本轮现场：台账记着 `1,2` · `3` · `4` 三波，板面显示 `W1 {1,2,6} ▶`）。

#### Files
packages/kairos/skills/cdd-plan/SKILL.md

#### Consumes
规格 §3.3 · 本轮的现场（`progress.json` 的三条波键 vs 板面的三个层）

#### Produces
`cdd-plan` 的一条纪律：append-only 的依赖

#### Steps
- `cdd-plan` 的 `size?`/`write-authority` 侧补一句（落在它已有的那一面，不新增小节）：后补任务依赖最后一个已记录任务；`DependsOn: none` 留给首波的任务。**动手前先记红**：`grep -c "last recorded task" packages/kairos/skills/cdd-plan/SKILL.md` 今日 0 —— checkable: 落笔后 1
- 同一句要写明**为什么判据抓不到**：`closed-wave-fits-depends-on-layers` 判的是「已闭的波是否**装进**某个层」，而重组后的层仍然装着它（子集关系成立）—— 所以这条只能靠写作纪律，不能靠门。

#### Acceptance
`cdd-plan` 有一句 append-only 的纪律 · 同句写明门抓不到的理由 · `pnpm -C packages/kairos exec vitest run` 绿

#### DependsOn
8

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
