---
title: '版本提示：cdd --version 顺带问一次 latest，不阻断、不吵脚本'
doc-type: single-spec
date: 2026-12-11
slug: '2026-12-11-cli-version-check-design'
author: '[human] · Claude Opus 5（cdd-design 设计会话 → 独立单规格）'
issues: 'none（用户直述请求，无 issue）'
---

## Background & root cause

**条件：** 读 `cdd --version` 的人必须能当场知道**自己是不是最新的引擎**，而且这条能力不能改变脚本读到的字节、不能拖慢脚本、不能在断网时拦住版本打印。今天两个都不成立：

- `cdd --version` 只答本地版本 —— 要知道最新版，读者得自己再去敲 `npm view`；
- 引擎**自己**今天**零 HTTP 面**（命令面没有自己的网络请求面）：两个子进程 seam 是 `packages/cdd-engine/src/env/process/child-runner.ts#ChildRunner`（派发面）与 `packages/cdd-engine/src/env/provision/init.ts#StepRunner`（`cdd init` 的安装步骤，经 `packages/cdd-engine/src/env/provision/plugins.ts#PLUGINS` 驱动 `claude plugin marketplace add` / `pi install` 而出网）—— 两条外连都由子进程里的别人代做，都不在版本打印那条路上，所以「问一次 registry」对那条路是一条新增的能力，不是既有能力的开关。

**为什么「不阻断」必须是结构性的，而不是许愿：** 一次 `GET registry.npmjs.org/@oscaner-skills%2fcdd-engine/latest` 在本机的一次读数是 **0.56–0.60 s**（本机一次读数，不作判据：臂不许打真网，轮内无法复现）；而黑洞网络下没有响应，代价是 TCP 连接超时量级（数十秒）。所以「先检查、再打印」或不设界的等待，在任何一本机上都会把一次版本号回答变成一次可感知的等待，在断网机器上则变成一次挂起 —— 这正是本规格要挡的失败。写这份规格时本机的 `cdd --version` 读到 `4.36.0\n`（七个字节）—— **一次带日期的读数，不是判据**：字节面唯一的判据是「`packages/cdd-engine/package.json#version` 的值 + 一个换行」（A7），版本位数一变它跟着变。

**上一期规格的账要收窄。** `docs/kairos/specs/2026-12-11-cli-program-facts-design.md` 的 D4 把短路面写成「落在 `Boot#main` 的**第一句**（构造 clock/env 之前）」，D6 写这条短路「零 `Env` 依赖」；本规格在该短路面里加一次**有界、被人闸门住**的外连，所以那两句按**本规格 D11** 收窄，而不是被删掉。

## Design decisions

**D1 · 谁去问。** 只有用户显式打 `--version`（短路面的版本形态）才发起检查。其他命令（`board` · `implement` · `review` · `check` …）一次都不问 —— 成本绑在显式意图上，别的命令一秒都不变慢。

**D2 · 提示写在哪个流。** stdout 永远是 **`packages/cdd-engine/package.json#version` 的值 + 一个换行** —— 裸版本号那一行，位数怎么变都成立，本期改动不许在它上面加、减、换任何一个字节。「有更新的版本」这一行只进 **stderr**。判据是「谁能读它」：版本号是机器的接口（`cut` · `sort -V` · 脚本取值），提示是人的接口。两者分流，任何既有脚本的行为零变化。

**D3 · 时序：先打印，后检查。** 版本字节在检查**开始之前**就已经写到 stdout。挂住的检查、没答到的探针、任何失败都不能够扣住版本号 —— 这是「不阻断正常打印」的最强形态：用户看到的那一行版本号从不等待网络。

**D4 · 两格闸门。** 检查只在**两格同时成立**时发起：stderr **是终端**（有人在这里看），且环境变量 `CDD_NO_UPDATE_CHECK` **未设或不为 `1`**。TTY 判的是「有没有人看」，开关判的是「允不允许外连」—— 两件不同的事。脚本、管道、CI（stderr 非终端）走今天那条纯快路径：零外连、零延迟、零新字节。

**D5 · 有界等待，不缓存。** 一次 · 不延后 · 不缓存 · 有界的检查：**无论网络形态，等待上限 1.5 s**（`updateBudgetMs` 的缺省值，见 A4），这是一条无条件的硬上界，不依赖任何本机读数成立。超时不重试、不留缓存、不影响任何后续调用。缓存是 v2 的候选，不在本规格。

**D6 · 比较的语义。** 只在 **npm 的 `latest` 严格晚于本地版本**时提示，判据是**窄比较，不是版本解析器**：两侧都是三段全数字 `x.y.z` 时才逐段按数值比较，**第一处不同的一段决定**：那一段 `latest` 更大即「严格晚于」，更小即「不晚于」（不是「每段都不小于」—— `4.36.0` 对 `5.0.0` 是晚于，`5.0.0` 对 `4.36.0` 是不晚于）；任一侧带预发布后缀（`-beta.1`）或 build metadata（`+sha`）→ **沉默**；本地版本不可解析（同一窄规则判它不是一个三段全数字的串）→ 沉默。于是相等、本地更新（develop 上未发布的版本）、预发布后缀、build metadata 后缀、本地不可解析五类全部沉默（两个后缀类各按「任一侧」一条规则管两侧，A3 因此各拆成两条臂）；「第一处不同的一段决定」的两侧判别由 A2 与 A3 的「本地更新」格承载。这段比较手写，不引 semver 依赖 —— 本仓没有版本解析依赖，一条提示不值一个新依赖，窄规则同时是总函数。

**D7 · 失败面：沉默，且退出码恒 0。** 没拿到回应（超时 · 连接错误）与拿到了回应却判读不通过（非 200 · JSON 坏 · 缺字段 · `version` 字段在场但不可解析）—— 一律**什么也不多打**。归类归 checker，D10 把这一层写成唯一的所有者：传输层只报「拿到了什么原生回答」，它不认 HTTP 语义。`--version` 的退出码答的是「问到了没有」，不是「该不该升级」，所以它永远是 0。

**D8 · 只比引擎自己。** 比对对象是 `@oscaner-skills/cdd-engine` 的 npm `latest`；kairos 的版本归各 harness 自己管（插件装在哪、harness 怎么认版本，是另一件事）。发布面的锁步纪律不是 CLI 事实。

**D9 · 端点。** 直连 `https://registry.npmjs.org/@oscaner-skills%2fcdd-engine/latest` —— 这个端点答的是**该版本的清单本身**（约 2 KB，顶层 `version` 字段），**不是**带 `dist-tags` 的 packument，所以判读读的字段是 `version` 而不是 `latest`（写错的代价是「缺字段」格吞掉每一次真实回应，提示永不出现）。v1 不读用户 `.npmrc`、不继承 pnpm/npm 的 registry 配置 —— 读它是另一件事（配置优先级、镜像、缓存策略），而且会让同一条命令在不同机器上答不同答案。镜像用户在提示上得到沉默，那是 D7 的失败面，不是缺陷。

**D10 · 探针与判读是两层，测试零真实网络。** 传输与判读分开，各自只有一个所有者：

- **传输层（探针）** —— `VersionProbe = (url: string) => Promise<TransportAnswer>`，一个注入的异步能力，**永不 reject**，失败经判别值携带，与既有的 `packages/cdd-engine/src/env/process/child-runner.ts#ChildOutcome` 同款 fail-open 形制（两条失败路径会让 race 的预算与 promise 的拒绝分成两套，而 A4 要钉的正是那一格）。`TransportAnswer` 是闭值：`{ kind: "response", status: number, body: string }`（拿到了一次 HTTP 回应，不管几分）· `{ kind: "unanswered", reason: "timeout" | "connection" }`（没拿到回应）。传输层不认 HTTP 语义：它不知道 200 是什么意思，也不解析 body。
- **判读层（checker）** —— `response` 由 checker 归类，而 checker 是这层映射唯一的所有者：200、body 能解析、`version` 在场且按 D6 的窄规则可解析，才走 D6 的比较去决定提示；非 200 · JSON 坏 · 缺 `version` · `version` 不可解析，以及 `unanswered` 的两格，一律沉默（D7 的失败面归这一层）。**预算归 checker 持有**：`updateBudgetMs`（缺省 1.5 s）由 checker 与探针 race —— `Boot#main` 本就是 async，不冲突；这个 race 是**最终兜底**：传输层若因任何原因不返回，checker 的 deadline 照样到期；race 落败的探针结果**丢弃**，不影响已写出的版本字节与退出码。「永不回答」由一条返回永不 resolve 的 promise 的替身表达。
- **真传输层** —— `fetch` + **它自己的** `AbortController` 定界，是本变更唯一的出网代码，且是**缺省实现**：它在组合根处以**同一个 `updateBudgetMs`**（缺省 1500）闭包构造，abort 界与 checker 的预算同值，因此一个被丢弃的连接在传输层就断了，不必等 checker 的兜底。任何一条臂都不实例化它，臂一律替换 `registry`（见 `## Acceptance` 的 seam 段落）。

判据与臂在 A4/A5 逐条给出；任何一条臂都不许打真网。

**D11 · 外连面的记账。** 上一期 D4 的「落在 `Boot#main` 的第一句（构造 clock/env 之前）」与 D6 的「零 `Env` 依赖」收窄为：**零仓库 I/O**不变（不构造 `Env`、不读工作树、不认 git），**新增一次有界且被人闸门住的外连**（D4 的两格 + D5 的 1.5 s）。这条收窄写进本期规格，上一期那两句文句不回改 —— 它们是那期交付时的判据，本规格是它们的后续。

**D12 · 发布与文档面。** `@oscaner-skills/cdd-engine` 判 `minor`（D74：消费者可见字节新增，方法论契约不变）。`packages/cdd-engine/README.md` 在 `cdd --version` 那一句旁补**两句**：①「有更新的版本时会往 stderr 打一行提示」②「可用 `CDD_NO_UPDATE_CHECK=1` 关掉」。这两句的唯一声明处是本条，`## Constraints` 只指回来，不自己再数一遍。

**D13 · 非目标。** 不缓存；别的命令不问；不比 kairos；不读 `.npmrc`/镜像；只告诉不自动升级；不发明新的命令动词；不改任何退出码。

## Acceptance

**测试 seam 先定名：** 主 seam 是 boot 级 —— `packages/cdd-engine/src/__tests__/` 里经 `packages/cdd-engine/src/bin.ts` 导出的 `main(argv, seams)` 调用，以各测试文件内的 capture 类读两个流的字节（boot 面是 `packages/cdd-engine/src/__tests__/program-facts.test.ts#Answer`，parse 面是 `packages/cdd-engine/src/surface/commands/__tests__/program-facts-declaration.test.ts#Captured`；没有共享 helper 模块，也不为一条臂新造一个）。`BootSeams` 上点名四个新单元：`registry?: VersionProbe`（D10 的传输层探针；**缺省是唯一的真实传输** —— `fetch` + 以 `updateBudgetMs` 闭包构造的 `AbortController` 定界，臂一律替换它）· `stderrIsTTY?: boolean`（缺省 `process.stderr.isTTY === true`）· `localVersion?: string`（**这次调用唯一的本地版本读**：打印与比较共用它，缺省经 `packages/cdd-engine/src/surface/commands/version-source.ts#VersionSource` 读，注入时打印点也读注入值，故 A2 与 A3 的注入格同时断言 stdout）· `updateBudgetMs?: number`（缺省 `1500`）。`TextStreams` 不动：TTY 是**流宿主**的性质而不是 writer 的性质，塞进 `TextStreams` 会让每个既有 capture 替身都得补一格。环境变量经既有的 `seams.hostEnv` 注入，它的缺省是 `process.env`（与 `stderrIsTTY` 的缺省同款：生产路径就是不给这一格）；A1–A5 与 A9 各注入 `hostEnv: {}`（或只注入与开关无关的键），A6 与 A11 各自注入开关本身（`"1"` 与 `"0"` 两格），使这些臂的环境由文档说了算、不读跑测试那台机器的开关；A10 反过来**不注入**这两格 —— 它布置宿主来钉住两个缺省，那一格才是生产路径。臂不读真网、不依赖本机 registry 可达性。

| # | 验收 | seam |
|---|---|---|
| A1 | **非终端零外连**：stderr 非 TTY 时，`main(["--version"])` 的 stdout 仍是 `packages/cdd-engine/package.json#version` 的值 + 一个换行（A7 的派生式）、stderr 为空，**注入的探针从未被调用** | `stderrIsTTY: false` + `hostEnv: {}` + 探针替身 |
| A2 | **终端且有更新（跨主次段判别）**：TTY + 探针答 `5.0.0` 时 stderr 恰一行且含 `5.0.0`，stdout 恰是注入的 `localVersion` + 一个换行（与无提示时逐字节相同）—— 臂写死 `localVersion: "4.36.0"`，第一处不同的一段是第一位，把比较读成「每段都不小于」的实现在这一格静默而变红；真实版本源那条路由 A1 与 A7 钉住 | `stderrIsTTY: true` + `hostEnv: {}` + `localVersion: "4.36.0"` + 探针答 `body: "{\"version\":\"5.0.0\"}"` |
| A3 | **无声的七条臂**（D6 的五类各一条，其中两个后缀类各按两侧各占一条臂，共七条）：相等（探针答与本地同值）· 本地更新（`localVersion: "5.0.0"` · `body: "{\"version\":\"4.36.0\"}"`）· 本地侧预发布（`localVersion: "4.36.0-beta.1"`）· `latest` 侧预发布（`body: "{\"version\":\"9.9.9-beta.1\"}"`）· 本地侧 build metadata（`localVersion: "4.36.0+sha"`）· `latest` 侧 build metadata（`body: "{\"version\":\"9.9.9+sha\"}"`）· 本地版本不可解析（`localVersion: "4.36"`）—— stderr 皆空、退出 0；注入 `localVersion` 的四格同时断言 stdout 恰是注入的那个串（字节契约在这一路仍被钉住） | `stderrIsTTY: true` + `hostEnv: {}` + 探针；四个注入 `localVersion` 的格 |
| A4 | **有界，且先写后查**：探针永不回答时，`main(["--version"])` 在预算内返回（臂注入小的 `updateBudgetMs`，不睡 1.5 s），stderr 空、退出 0；**探针替身在被调用那一刻记录 `Answer.out` 已非空** —— 这一格就是「版本字节已先写出」的观测点：「先打印后检查」与「检查完再打印」在它上面结果不同 | `stderrIsTTY: true` + `hostEnv: {}` + 永不 resolve 的探针（调用时记录 `Answer.out` 已非空）+ `updateBudgetMs` |
| A5 | **失败矩阵与端点**：逐格各一条臂 —— 非 200（`{ kind: "response", status: 500, body: "" }`）· JSON 坏（`{ kind: "response", status: 200, body: "{" }`）· 缺 `version`（`{ kind: "response", status: 200, body: "{}" }`）· `version` 不可解析（`{ kind: "response", status: 200, body: "{\"version\":\"x.y\"}" }`）· 没拿到回应两格（`{ kind: "unanswered", reason: "timeout" }` 与 `reason: "connection"`）—— 每条臂只断言 stderr 空与退出 0（分类是 checker 的内部事实，臂钉的是它的可观察结果）；另一条端点臂断言 checker 交给传输层的 `url` 恰是 D9 写死的那一个字符串 | `stderrIsTTY: true` + `hostEnv: {}` + 逐格的 `TransportAnswer`；端点臂用记录收到 `url` 的探针替身 |
| A6 | **开关生效**：TTY + `CDD_NO_UPDATE_CHECK=1` 时探针从未被调用 —— 断言的是**替身的调用计数为 0**，不是「stderr 空」（探针被调用并答「无新版」时 stderr 也空，那一格分不出这两件事） | `stderrIsTTY: true` + `hostEnv` 注入开关 + 探针替身（记调用计数） |
| A7 | **上一期的字节契约不破**：既有 boot 面臂（`packages/cdd-engine/src/__tests__/program-facts.test.ts`，经 `Answer.run` → `main(argv, { io })`，断言 stdout 是 `packages/cdd-engine/package.json#version` 的值 + 一个换行、`stderr === ""`）全绿，该臂随之注入探针替身与 `stderrIsTTY: false`（不注入则它在一台 TTY 本机上走默认闸门、打真网，而 CI 里 stderr 非终端仍绿 —— 缺陷只在开发机现形）；parse 面臂（`packages/cdd-engine/src/surface/commands/__tests__/program-facts-declaration.test.ts`，经 `Captured.cli.run`）不走本变更那条路，不动 | 既有臂 + 探针替身 + `stderrIsTTY: false` |
| A8 | `pnpm run validate` 退出 0 | 仓库既有门禁链 |
| A9 | **闸门只认版本形态**：闸门全开（TTY · 无开关）时，`main(["--help"])` 与无参形态都不外连 —— 帮助块照常打印，**探针替身调用计数为 0**；把检查挂在「问 program fact」的入口而不是版本那一支的实现，在这一格变红 | `stderrIsTTY: true` + `hostEnv: {}` + 记调用计数的探针替身 |
| A10 | **两个缺省就是生产路径**：臂不给 `stderrIsTTY`、不给 `hostEnv`，改为臂内布置宿主 —— `Object.defineProperty(process.stderr, "isTTY", { value: true, configurable: true })` 与向 `process.env` 写入固定宿主（不含 `CDD_NO_UPDATE_CHECK`；用后在 `finally` 复原）—— 并注入既记录调用、又答 `5.0.0` 的探针，另注入 `localVersion: "4.36.0"` 使期望的那行提示不依赖仓内当前版本号；断言探针被调用、stderr 恰一行。把任一缺省读反（`=== false` · `{}`）的实现，在这一格变红 | 不注入 `stderrIsTTY` 与 `hostEnv`；臂自布置 `process.stderr.isTTY` 与 `process.env` + `localVersion: "4.36.0"` + 探针替身答 `body: "{\"version\":\"5.0.0\"}"` |
| A11 | **开关只认 `1` 这个值**：TTY + `CDD_NO_UPDATE_CHECK=0` 时探针**仍被调用**、stderr 恰一行（`localVersion: "4.36.0"` · `body: "{\"version\":\"5.0.0\"}"`，与 A2 同一对值）—— D4 的闸门只看「未设或不为 `1`」，把「设了就一概不查」（`env.CDD_NO_UPDATE_CHECK !== undefined`）或把 `"0"` 当真值读的实现，在这一格变红 | `stderrIsTTY: true` + `hostEnv: { CDD_NO_UPDATE_CHECK: "0" }` + `localVersion: "4.36.0"` + 探针替身（记调用计数，答 `body: "{\"version\":\"5.0.0\"}"`） |

## Rejected approaches

| # | 做法 | 为什么死 |
|---|---|---|
| R1 | 提示也写 stdout | 断掉所有读 `$(cdd --version)` 的脚本，且与上一期 D9 的裸字节判据直接冲突（D2） |
| R2 | 同步 fetch 不设界 | 0.56 s 是乐观值；黑洞网络下就是数十秒挂起 —— 正是本需求要挡的「阻断正常打印」（D3/D5） |
| R3 | 先检查、拿到结果再打印版本 | 把版本号的可用性押在网络可达性上（D3） |
| R4 | 缓存上次检查结果 | 冷安装什么也不说，且引入「缓存何时写、写哪里、过期怎么算」一整套状态机；v1 不做（D5） |
| R5 | 别的命令也顺带检查（后台 notifier） | 让每次派发都等网络（D1） |
| R6 | 连 kairos 一起比 | 插件装在哪、harness 怎么认版本，是各 harness 的事；CLI 只认自己（D8） |
| R7 | 读 `.npmrc` / 镜像 | 配置优先级、镜像、缓存是一整套；且同一命令在不同机器答不同答案（D9） |
| R8 | 本地更新时也提一句 | 开发树上永远多余；`latest > local` 之外一律沉默是更窄也更对的规则（D6） |

## Constraints

- **版本字节单一契约**：stdout 那一行（`packages/cdd-engine/package.json#version` 的值 + 一个换行）的形状由上一期的臂钉住，本期的任何改动不得触碰它；提示只走 stderr。
- **退出码不变**：`--version` 恒 0；检查的任何失败路径都不许影响它。
- **零外连默认面**：脚本、管道、CI 的调用路径上探针一次都不被调用（A1 钉住它）；`CDD_NO_UPDATE_CHECK=1` 是「绝不外连」的唯一开关。
- **零模块级裸函数**（`pnpm run check:no-bare-functions`）：检查落在一个类或既有类的成员上，探针是一个注入的函值实现。
- **测试零真实网络**：所有臂替换 `registry`（真传输从不被实例化），不依赖 registry 可达性，不睡真实超时。
- **消费者面纯度**：`packages/cdd-engine/README.md` 的增补以 D12 为准（读者能观察到的两句），零引擎内部名。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-11 | 设计会话收敛：只有显式 `--version` 且 stderr 是终端、且未设 `CDD_NO_UPDATE_CHECK` 时才向 npmjs 问一次 latest，1.5 s 有界，提示只进 stderr，退出码恒 0，失败一律沉默；上一期 D4 的「落在 `Boot#main` 的第一句（构造 clock/env 之前）」与 D6 的「零 `Env` 依赖」按本规格 D11 收窄为「零仓库 I/O + 一次被闸门住的外连」 | [human] · Claude Opus 5 |
| v0.2 | 2026-12-11 | 评审轮 1 修复（2 blocker / 5 warn 全部按裁定采纳）：探针改写为注入的异步能力 `VersionProbe = (request) => Promise<VersionVerdict>`（闭值判别 `answer` / `unanswered` · 永不 reject · 预算归 checker 持有并 race），D5 的「同步」改为「一次 · 不延后 · 不缓存 · 有界」；`BootSeams` 点名四个新单元 `registry` · `stderrIsTTY` · `localVersion` · `updateBudgetMs`，`TextStreams` 不动；Background 的「零网络面」改为「命令面零网络面」并点名两个子进程 seam（`ChildRunner` 派发 · `StepRunner` 出网）；0.56–0.60 s 标为本机一次读数、不作判据，D5 的 1.5 s 改为无条件上界；D6 写死窄比较（三段全数字才比 · 预发布与 build metadata 沉默 · 不引 semver），`latest` 不可解析并入 D7 失败面；A3 静默集改为 D6 的四格，A5 补 `latest` 不可解析臂，A7 与 seam 段落点名既有臂与 capture 类的路径；上一期被引文句改指其 D4「落在 `Boot#main` 的第一句」与 D6「零 `Env` 依赖」，「D11」写明是「本规格 D11」 | [human] · Claude Opus 5 |
| v0.3 | 2026-12-11 | 评审轮 2 修复（1 blocker / 3 warn 全部按裁定采纳；发现 1 与 2 合并为一条裁定）：D10 的两值 `VersionVerdict` 拆成两层 —— 传输层 `VersionProbe = (url: string) => Promise<TransportAnswer>`（闭值 `response` 与 `unanswered`，永不 reject；真传输是唯一外连代码、缺省实现、任何臂都不实例化）与判读层 checker（失败映射的唯一所有者：非 200 · JSON 坏 · 缺 `version` · `version` 不可解析 · 没拿到回应 → 沉默）；D7 的失败面按层归属；A5 改为逐格注入一个 `TransportAnswer` 并新增一条端点臂（`url` 恰为 D9 写死的串）；seam 段落写死 `localVersion` 是这次调用唯一的本地版本读（打印与比较共用，A3 的注入格同时断言 stdout）、`hostEnv` 缺省 `process.env` 且 A1–A5 各注入 `hostEnv: {}`、`registry` 的缺省说明（唯一的真实传输，臂一律替换）；Constraints 的零真实网络一句随之改写 | [human] · Claude Opus 5 |
| v0.4 | 2026-12-11 | 评审轮 3 修复（6 warn 全部按裁定采纳；裁定 1 · 3 · 5 写死了方向）：字节判据全文只留派生式（`packages/cdd-engine/package.json#version` 的值 + 一个换行），`4.36.0` 的七字节降为 Background 里一次带日期的读数并明标「不是判据」，D2 · D3 · A1 · A2 · A7 · Constraints 同改；A4 的 seam 写明探针替身在被调用那一刻记录 `Answer.out` 已非空（「先写后查」的观测点），A6 补探针替身并把断言改成替身调用计数为 0；D12 是 README 增补的唯一声明处（补两句并指名），Constraints 只指回 D12、不再自己数；D10 写死真传输层在组合根处以同一个 `updateBudgetMs` 闭包构造 `AbortController`、checker 的 race 只作最终兜底、落败结果丢弃；A3 的预发布格拆成本地侧与 `latest` 侧两条臂（无声集改称五格）；新增 A9（闸门只认版本形态：`--help` 与无参形态零外连）与 A10（两个缺省由臂布置宿主 —— 缺省格才是生产路径） | [human] · Claude Opus 5 |
| v0.5 | 2026-12-11 | 评审轮 3 复核（同一轮重跑）：六条发现已在 v0.4 的字节里落地，`check --spec` 两种形态各退出 0；本轮补齐 F4 那一类剩下的具名缺口 —— D4 闸门的第三格（`CDD_NO_UPDATE_CHECK` 设为非 `1` 的值仍须检查，新增 A11：断言探针仍被调用、stderr 恰一行），D6 的 build metadata 按两侧各补一格（A3 的无声集改为七条臂、本地版本注入格增至三格），D6 的两侧规则句与 seam 段落的 `hostEnv` 注入面随之点名 A11 | [human] · Claude Opus 5 |
| v0.6 | 2026-12-11 | **端点与比较语义回填**（波 1 评审的两条 blocker）：D9 写明 `/latest` 端点答的是该版本的**清单**（顶层 `version`，约 2 KB），不是带 `dist-tags` 的 packument，所以判读读 `version`；D7 · D10 · A3 · A5 的字段名同批改；D6 的操作句由「每段都不小于」改为「第一处不同的一段决定」—— 前者把 `4.36.0 → 5.0.0` 判成不晚于 | [human] · Claude Opus 5 |
| v0.7 | 2026-12-11 | 评审轮 4 修复（2 warn 全部按裁定采纳）：D6 的静默枚举改为五个类名（相等 · 本地更新 · 预发布后缀 · build metadata 后缀 · 本地不可解析），类名表只在此一处、A3 的括注指回来；A2 与 A3 的「本地更新」格各写死一侧的判别输入（本地 `4.36.0` × `latest` `5.0.0` 出提示；本地 `5.0.0` × `latest` `4.36.0` 沉默），断言提示的 A10 与 A11 同样写死这一对值（期望的那行不再随仓内当前版本号漂移），使「第一处不同的一段决定」在正反两侧都有臂；seam 段落随之写明 A2 与 A3 的注入格各断言 stdout 恰是注入串 | [human] · Claude Opus 5 |
| v0.8 | 2026-12-11 | **交付**：分支 `feat/cli-version-check` 上三波全数落地 —— 传输层/判读层分家（`version-check.ts`：判读读清单的 `version`、第一处不同的一段决定比较、失败归类唯一所有者）· 四个 `BootSeams` 单元与缺省 · `Boot#answerProgramFact` 先写版本后检查（async）· 组合根按次闭包构造真传输（`fetch` + `AbortController`，界与 checker 同一 `updateBudgetMs`）· 十一条臂（A1–A7 · A9–A11，失败矩阵每格带 `probe.urls` 证据）· README 双语两句 + `minor` changeset；评审共九轮（含两次 doc-drift 重评与一轮分支终审）后 APPROVED，收口 `pnpm run validate` 退出 0，读数与三处差异登记在 `docs/kairos/records/2026-12-11-cli-version-check-design.md` | [human] · Claude Opus 5 |