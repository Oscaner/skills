---
title: '版本提示：`cdd --version` 顺带问一次 latest（Plan）'
doc-type: plan
date: 2026-12-11
slug: 2026-12-11-cli-version-check-design
base: develop
---

## Constraints

- **字节契约只有派生式。** stdout 永远是 `packages/cdd-engine/package.json#version` 的值 + 一个换行；提示只进 stderr。任何臂不许用固定字节数当期望值（规格 D2 · A7）。
- **先写后查。** 版本字节在检查开始前已写出；检查的任何路径（挂住 · 抛错 · 落败）都不许扣住它、不许改退出码（规格 D3 · D7）。
- **两格闸门。** 只有 stderr 是终端且 `CDD_NO_UPDATE_CHECK` 未设或不为 `1` 时才发起检查；缺省值 `process.stderr.isTTY === true` 与 `process.env` 是生产路径，必须有臂钉住（规格 D4 · A10）。
- **两层、各一个所有者。** 传输层只报「拿到了什么原生回答」（`TransportAnswer` 闭值，永不 reject）；判读层是失败映射的唯一所有者（非 200 · JSON 坏 · 缺 `version` · `version` 不可解析 · 没拿到回应 → 沉默）。预算 `updateBudgetMs`（缺省 1500）在组合根处闭包给真传输，checker 的 race 是最终兜底（规格 D7 · D10）。
- **窄比较，不引依赖。** 两侧都是三段全数字 `x.y.z` 才比较；任一侧带预发布或 build metadata → 沉默；本地不可解析 → 沉默。不引入版本解析依赖（规格 D6）。
- **零外连默认面。** 任何臂都不实例化真传输（真网在测试里零调用），不睡真实超时；`registry` seam 一律替换（规格 D10 · Constraints）。
- **零模块级裸函数**（`pnpm run check:no-bare-functions`）：判读落在一个类上，传输是注入的函值，不写成模块级 `function`。
- **消费者面纯度。** `packages/cdd-engine/README.md` 的增补以规格 D12 为准（读者能观察到的两句），零引擎内部名；changeset 只发 `@oscaner-skills/cdd-engine`，判 `minor`（D74）。

### Task 1: 传输层与判读层，接线短路面

#### Objective
把「问一次 latest 并决定说不说」做成两层：`version-check.ts` 里 `TransportAnswer` 的闭值与判读用的 `VersionCheck` 类（窄比较 + 失败归类的唯一所有者 + 预算 race），`packages/cdd-engine/src/bin.ts` 上补四个 `BootSeams` 单元（`registry` · `stderrIsTTY` · `localVersion` · `updateBudgetMs`）与缺省，把 `Boot.#answerProgramFact` 的版本分支改成**先写版本、后做检查**（方法转 async），并在组合根处以同一个 `updateBudgetMs` 闭包构造唯一的真传输（`fetch` + `AbortController`）。

#### Files
- Create: packages/cdd-engine/src/surface/commands/version-check.ts
- Modify: packages/cdd-engine/src/surface/index.ts
- Modify: packages/cdd-engine/src/bin.ts
- Modify: packages/cdd-engine/src/__tests__/program-facts.test.ts

#### Consumes
- **规格锚**
  - D1 —— 只有版本形态去问
  - D2 · D3 —— 流与先写后查
  - D4 —— 两格闸门与两个缺省
  - D5 —— 有界、不缓存
  - D6 —— 窄比较
  - D7 —— 失败归类与退出码恒 0
  - D9 —— 端点字符串
  - D10 —— 两层与预算归属
  - D11 —— 外连面记账
  - A7 —— 既有 boot 面臂的字节契约（本任务改它所在文件，故它的注入与闸门同波落地）
  - 规格 Constraints 的零裸函数与消费者面纯度两条不在本任务（分别落 T1 的实现形制与 T3 的文档面）
- **树上符号**（只读）：`packages/cdd-engine/src/surface/commands/version-source.ts#VersionSource` · `packages/cdd-engine/src/surface/commands/projection.ts#CommandTreeBuilder#programHelpText` · `packages/cdd-engine/src/__tests__/program-facts.test.ts#Answer`（既有 boot 面 capture 类，本任务给它补注入）
- **前序交付**：上一期的短路面与 `VersionSource`

#### Produces
`packages/cdd-engine/src/surface/commands/version-check.ts#TransportAnswer`（`{kind:"response",status,body}` | `{kind:"unanswered",reason:"timeout"|"connection"}`）· `#VersionProbe`（`(url: string) => Promise<TransportAnswer>`）· `#VersionCheck`（`decide(local, answer)` 答「提示行或不提示」的闭值，窄比较与失败归类都在它内部）；`packages/cdd-engine/src/bin.ts#BootSeams` 的四个新单元及缺省；`Boot#answerProgramFact` 的版本分支先写后查；组合根处唯一的真传输（`Boot.main` 的版本分支内按次闭包构造，无模块级常量）；`packages/cdd-engine/src/__tests__/program-facts.test.ts#Answer.run` 的既有 boot 面臂显式注入探针替身与 `stderrIsTTY: false`（与版本分支同波）

#### Steps
- `version-check.ts`：`TransportAnswer` 与 `VersionProbe` 两个类型 + `VersionCheck` 类（`decide` 收本地版本串与 `TransportAnswer`，答 `{kind:"hint", newer: string} | {kind:"silent"}`；窄比较在类内一处分段实现，失败的四类与 `unanswered` 两格都答 `silent`） — checkable: `pnpm exec tsc --noEmit -p packages/cdd-engine` 退出 0；`rg -c 'class VersionCheck' packages/cdd-engine/src/surface/commands/version-check.ts` 为 1
- `surface/index.ts` 导出 `VersionCheck` 与两个类型（与 `VersionSource` 同款） — checkable: `rg -n 'VersionCheck' packages/cdd-engine/src/surface/index.ts` 命中一行；tsc 退出 0
- `bin.ts`：`BootSeams` 加四格（`registry` · `stderrIsTTY` · `localVersion` · `updateBudgetMs`），`main` 里给出缺省（`process.stderr.isTTY === true` · `process.env` · `VersionSource` 读 · `1500`），并把判中版本时的字节写**移到检查之前** — checkable: `rg -n 'updateBudgetMs|stderrIsTTY|localVersion|registry' packages/cdd-engine/src/bin.ts` 四格各有命中；tsc 退出 0
- `bin.ts`：`#answerProgramFact` 版本分支转 async —— 签名加一格 `#answerProgramFact(asked, streams, resolved)`（`resolved` 是 `Boot.main` 解析后的四个 seam 值），`Boot.main` 的 `asked !== null` 分支把解析后的四格传进去；先 `streams.stdout(\`${local}\n\`)`（`local` 取 `resolved.localVersion`，打印与比较共用这一次读），再 `await` 检查（只在该分支、只在闸门成立时），`hint` 时 `streams.stderr` 一行，任何失败静默；返回码仍恒 0 — checkable: `rg -n 'answerProgramFact' packages/cdd-engine/src/bin.ts` 恰两处命中（声明与唯一调用点）；`pnpm -C packages/cdd-engine exec vitest run src/__tests__/program-facts.test.ts src/surface/commands/__tests__/program-facts-declaration.test.ts` 退出 0（既有臂是这条改动的回归读数）
- `bin.ts`：组合根构造真传输 —— `fetch` + `AbortController`，在 `Boot.main` 的版本分支内**按次闭包构造**（`updateBudgetMs` 与 abort 界取解析后的同一个值，不在模块级建常量），使一次调用内的预算与连接界恒同值；非 200 与网络错误按 `TransportAnswer` 形态返回（映射仍在 checker） — checkable: `rg -n 'AbortController' packages/cdd-engine/src/bin.ts` 命中一处；`rg -c 'fetch(' packages/cdd-engine/src/bin.ts` 为 1
- 端点字符串只出现一次：checker 或传输的调用处持有 D9 的那一个串 — checkable: `rg -c 'registry.npmjs.org/@oscaner-skills%2fcdd-engine/latest' packages/cdd-engine/src -g '*.ts' -g '!**/__tests__/**'` 为 1

#### Acceptance
- `pnpm exec tsc --noEmit -p packages/cdd-engine` 退出 0；`pnpm -C packages/cdd-engine exec vitest run src/__tests__ src/surface` 退出 0。
- 字节契约不破的读数：既有 boot 面臂（`src/__tests__/program-facts.test.ts`，断言 stdout == `packages/cdd-engine/package.json#version` 的值 + 一个换行、`stderr === ""`）全绿，且这些臂与版本分支**同波**注入探针替身与 `stderrIsTTY: false` —— 不注入就在一台 TTY 开发机上走缺省闸门，提示行会让 `stderr === ""` 破裂并真打一次网（规格 A7 的那一格）。
- 两界同值：`AbortController` 只在 `Boot.main` 的版本分支内按次构造，与 checker 的 race 读解析后的同一个 `updateBudgetMs` —— 上面的 `rg -n 'AbortController'` 恰一处且不在模块级；`updateBudgetMs: 30` 这类注入因此同时缩短两个界。
- 端点单处：上面的 `rg -c` 为 1。

#### DependsOn
none

### Task 2: 十条臂

#### Objective
把规格的十条臂逐条落成 A1–A7 与 A9–A11：新文件 `version-check.test.ts` 载 A1–A6 与 A9 · A10 · A11。A7 的既有 boot 面臂注入（探针替身 + `stderrIsTTY: false`）已随 Task 1 落地，本任务对它只做回归读数。全部臂注入探针、不实例化真传输、不睡真实超时；**每格的环境也由文档给定** —— `hostEnv` 逐格注入，唯一不注入的那一格是 A10。

#### Files
- Create: packages/cdd-engine/src/__tests__/version-check.test.ts

#### Consumes
- **规格锚**：A1 · A2 · A3 · A4 · A5 · A6 · A7 · A9 · A10 · A11（A8 是 T3 的收口读数）· D4 的两格闸门（A6 开关 `1` · A11 开关 `0` · A10 两个缺省）· D6 的静默五类（相等 · 本地更新 · 预发布后缀 · build metadata 后缀 · 本地不可解析，各按规格 D6 的规则判；A3 七格）
- **前序交付**：Task 1 的 `VersionCheck` · 四个 seam · 先写后查 · `program-facts.test.ts` 的既有臂注入
- **树上符号**（只读）：`packages/cdd-engine/src/__tests__/program-facts.test.ts#Answer`（capture 类，本文件的 capture 类与它同形）

#### Produces
`version-check.test.ts` —— **每格的环境由文档给定**：除 A10 外每格显式注入 `hostEnv`（A1–A5 与 A9 为 `{}`，A6 为 `{ CDD_NO_UPDATE_CHECK: "1" }`，A11 为 `{ CDD_NO_UPDATE_CHECK: "0" }`），使这些臂不读跑测试那台机器的开关；A10 反过来不注入 `stderrIsTTY` 与 `hostEnv`，由臂内布置宿主。逐格：A1（非终端零外连：`stderrIsTTY: false` + `hostEnv: {}`）· A2（终端有更新，写死规格那一对：`localVersion: "4.36.0"` + 探针答 `body: "{\"version\":\"5.0.0\"}"`，`stderrIsTTY: true` + `hostEnv: {}`；第一处不同的一段是第一位，故这一格钉住「分段按数值比」而不是「每段都不小于」）· A3（无声的七格，逐格写死：相等（`localVersion` 走缺省、探针答同一个值）· 本地更新（`localVersion: "5.0.0"` + 探针答 `body: "{\"version\":\"4.36.0\"}"`）· 本地侧预发布（`localVersion: "4.36.0-beta.1"`）· `latest` 侧预发布（探针答 `body: "{\"version\":\"9.9.9-beta.1\"}"`）· 本地侧 build metadata（`localVersion: "4.36.0+sha"`）· `latest` 侧 build metadata（探针答 `body: "{\"version\":\"9.9.9+sha\"}"`）· 本地版本不可解析（`localVersion: "4.36"`），每格 `hostEnv: {}`；注入 `localVersion` 的四格（本地更新 · 本地侧预发布 · 本地侧 build metadata · 本地版本不可解析）另断言 stdout 恰是注入的那个串）· A4（有界且先写后查：`hostEnv: {}` + 小 `updateBudgetMs`，探针调用时记录 `Answer.out` 非空）· A5（失败六格，逐格一个 `TransportAnswer`：非 200（`{ kind: "response", status: 500, body: "" }`）· JSON 坏（`{ kind: "response", status: 200, body: "{" }`）· 缺 `version`（`{ kind: "response", status: 200, body: "{}" }`，替身若改答 `{"latest": "9.9.9"}` 这一形，这一格必须变红）· `version` 不可解析（`{ kind: "response", status: 200, body: "{\"version\":\"x.y\"}" }`）· 没拿到回应（`{ kind: "unanswered", reason: "timeout" }`）· 没拿到回应（`{ kind: "unanswered", reason: "connection" }`）；每条只断言 stderr 空与退出 0（分类是 checker 的内部事实），另加一条端点臂断言 checker 交给传输层的 `url`，每格 `hostEnv: {}`）· A6（开关 `1`：`hostEnv: { CDD_NO_UPDATE_CHECK: "1" }`，替身调用计数 0）· A9（`--help` 与无参零外连：`hostEnv: {}`）· A10（两个缺省：不注入 `stderrIsTTY` 与 `hostEnv`，臂内布置 `process.stderr.isTTY` 与 `process.env`，`finally` 复原；写死 `localVersion: "4.36.0"` + 探针答 `body: "{\"version\":\"5.0.0\"}"`，期望的那行不依赖仓内当前版本号）· A11（开关只认 `1`：`hostEnv: { CDD_NO_UPDATE_CHECK: "0" }` + `localVersion: "4.36.0"` + 探针答 `body: "{\"version\":\"5.0.0\"}"`（与 A2 同一对值），探针仍被调用、stderr 恰一行）

#### Steps
- 写 `version-check.test.ts` 的骨架：capture 类（本文件自持，与既有 `Answer` 同形）+ 探针替身（记录调用计数、收到的 `url`、调用时的 stdout 字节），每条臂一个 `main(argv, seams)` 调用，并落一行约定「每格的环境由文档给定」：A1–A5 与 A9 各注入 `hostEnv: {}`、A6 注入 `{ CDD_NO_UPDATE_CHECK: "1" }`、A11 注入 `{ CDD_NO_UPDATE_CHECK: "0" }`，A10 是唯一不注入 `stderrIsTTY` 与 `hostEnv` 的格 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/__tests__/version-check.test.ts` 退出 0
- A1/A6/A9 先落（零外连三格：非终端 · 开关 `1` · 帮助与无参形态），断言探针调用计数为 0 — checkable: 同上 vitest 退出 0
- A11 落（开关 `0` 仍查：`hostEnv: { CDD_NO_UPDATE_CHECK: "0" }` → 探针被调用且 stderr 恰一行；把闸门实现成「设了就一概不查」（`!== undefined`）或把 `"0"` 当真值读的实现，在这一格变红） — checkable: 同上，用例名含 `A11` 者全绿
- A2/A3 落（提示与七格无声：相等 · 本地更新 · 两侧预发布 · 两侧 build metadata · 本地不可解析；注入 `localVersion` 的四格（本地更新 · 本地侧预发布 · 本地侧 build metadata · 本地版本不可解析）同时断言 stdout 恰是注入串；逐格的值取 `Produces` 写死的那一对或那一个） — checkable: 同上列出用例名含 `A2` 与 `A3` 的用例并全绿（`vitest run --reporter=verbose` 的读数）
- A4/A5 落（永不 resolve 的探针 + 小预算；失败六格 + 端点臂断言收到的 `url`） — checkable: 同上，用例名含 `A4` 与 `A5` 者全绿
- A10 落（不注入两格，臂内 `Object.defineProperty(process.stderr, "isTTY", …)` 与 `process.env` 写入，`finally` 复原） — checkable: 同上，用例名含 `A10` 者全绿；`rg -c 'finally' packages/cdd-engine/src/__tests__/version-check.test.ts` 非零（复原不被忘掉）
- `program-facts.test.ts` 的注入已随 Task 1 落地，本任务只复核它仍全绿（不重复改该文件） — checkable: `pnpm -C packages/cdd-engine exec vitest run src/__tests__/program-facts.test.ts` 退出 0

#### Acceptance
- `pnpm -C packages/cdd-engine exec vitest run src/__tests__ src/surface` 退出 0；`pnpm exec tsc --noEmit -p packages/cdd-engine` 退出 0。
- 反读（每条臂都能红）：把「先写后查」改成「查完再写」→ A4 红；把闸门缺省读反（`=== false`）或 `hostEnv` 缺省写成 `{}` → A10 红；把开关判成「设了就一概不查」（`!== undefined`）→ A11 红，把 `"0"` 当真值读 → A11 红；把检查挂在入口而不是版本那一支 → A9 红；把窄比较放宽到预发布或 build metadata 后缀 → A3 的四格红；把本地版本判据放宽到两段 → A3 的「本地版本不可解析」格红；把比较读成「每段都不小于」而不是「第一处不同的一段决定」→ A2 红（`4.36.0` 对 `5.0.0` 会被判成不晚于而静默）；把判读字段读成 `latest`（端点替身答 `{"latest": "5.0.0"}`）→ A5 的「缺 `version`」格红（真实回应一律落进缺字段那一格）；把 A1–A5 或 A9 某一格的 `hostEnv: {}` 删掉、在一台导出 `CDD_NO_UPDATE_CHECK=1` 的宿主上跑同一文件 → 该格红（A2 的「stderr 恰一行」不成立 · A4/A5 的探针不被调用），同一份代码在无该变量的宿主上仍绿 —— 两次对照才说明这一格靠注入成立，不是靠宿主恰好干净。
- 零外连的读数：`rg -c 'fetch(' packages/cdd-engine/src/__tests__ -g '*.ts'` 为 0。

#### DependsOn
1

### Task 3: README 两句与 changeset

#### Objective
消费面与发布面：`packages/cdd-engine/README.md` 按规格 D12 补两句（有更新会往 stderr 打一行提示 · 可用 `CDD_NO_UPDATE_CHECK=1` 关掉）；`.changeset/` 落一条 `minor`，只发 `@oscaner-skills/cdd-engine`。

#### Files
- Modify: packages/cdd-engine/README.md
- Create: .changeset/version-hint.md

#### Consumes
- **规格锚**：D12（README 两句的唯一声明处）· A8（`pnpm run validate` 收口）
- **前序交付**：Task 1 · Task 2 的全部行为

#### Produces
README 的两句（唯一新增的消费者可见文字）；`.changeset/version-hint.md`（`@oscaner-skills/cdd-engine` · `minor`）

#### Steps
- README 在 `cdd --version` 那一句旁补两句：提示进 stderr · 开关名 — checkable: `rg -c 'CDD_NO_UPDATE_CHECK' packages/cdd-engine/README.md` 为 1；新增的提示句其原文在 README 里恰命中一行（`rg -c 'newer version' packages/cdd-engine/README.md` 为 1，句子的最终措辞以落笔为准，读数随句改）
- 写 `.changeset/version-hint.md`：`"@oscaner-skills/cdd-engine": minor`，说明写消费者可观察的变化（`--version` 在终端里会提示新版本、提示在 stderr、可关） — checkable: `rg -c '"@oscaner-skills/cdd-engine": minor' .changeset/version-hint.md` 为 1（文件未进索引也读得到）
- 收口读数 — checkable: `pnpm run validate` 退出 0

#### Acceptance
- `rg -n 'CDD_NO_UPDATE_CHECK' packages/cdd-engine/README.md` 恰一行，且该行与它的邻句不含引擎内部名（模块路径 · 类名）。
- `pnpm run validate` 退出 0 —— 本期收口的整读数。

#### DependsOn
2

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-11 | 依规格 v0.4 起草：三任务三波 —— 传输层与判读层 + 四 seam + 先写后查接线 → 九条臂（A1–A7 · A9 · A10）→ README 两句与 changeset | [human] · Claude Opus 5 |
| v0.2 | 2026-12-11 | 计划轮 1 修复（2 blocker / 2 warn 全部采纳）：Task 2 的臂集补 A11（开关只认 `1`：`hostEnv: { CDD_NO_UPDATE_CHECK: "0" }` 时探针仍被调用、stderr 恰一行），臂集因此满十条；A3 的无声集按规格改为七格（两侧预发布 · 两侧 build metadata · 本地不可解析，本地侧三格另断言 stdout 恰是注入串）；`program-facts.test.ts` 的注入从 Task 2 移入 Task 1 的 `Files`，既有 boot 面臂与版本分支同波注入探针替身与 `stderrIsTTY: false`；Task 1 写死 `#answerProgramFact(asked, streams, resolved)` 的签名与唯一调用点、真传输在 `Boot.main` 的版本分支内按次闭包构造（abort 界与 checker 预算同读一个 `updateBudgetMs`），并把两界同值写进验收；Task 3 的两条 checkable 换成能报出自己所指违规的读数（新增句原文 · changeset 的 `minor` 行），不再用今天已经为真的 `stderr` 计数与提交后才成立的索引查询；v0.1 行的臂计数改为它当时的那九条 | [human] · Claude Opus 5 |
| v0.3 | 2026-12-11 | 计划轮 2 修复（1 warn 采纳）：Task 2 补「每格的环境由文档给定」—— A1–A5 与 A9 各注入 `hostEnv: {}`（A3 的 `localVersion` 格同此）、A6 注入 `CDD_NO_UPDATE_CHECK: "1"`、A11 注入 `"0"`，A10 是唯一不注入 `stderrIsTTY` 与 `hostEnv` 的格（臂内布置宿主并在 `finally` 复原）；`Objective` · `Produces` 逐格与骨架步各落这一行约定，反读补「删掉某格的 `hostEnv: {}` 后在导出该开关的宿主上红」 | [human] · Claude Opus 5 |
| v0.4 | 2026-12-11 | 随规格 v0.6 回填一处的字段名：`## Constraints` 的判读层失败面由「缺 `latest` · `latest` 不可解析」改为「缺 `version` · `version` 不可解析」 | [human] · Claude Opus 5 |
| v0.5 | 2026-12-11 | 计划轮 3 修复（4 warn 采纳：1 · 2 · 4 按 `fix` 落，3 取差异登记、落点已在阶段记录）：Task 2 的 `Produces` 与 A2/A3 步逐格落规格 A2 · A3 · A5 · A10 · A11 的写死值（A2 与 A11 同一对 `4.36.0` 对 `5.0.0`；A3 七格各一值；A5 六格各一个 `TransportAnswer`；A10 同一对），替身应答一律落成清单的 `version` 字段；A3 的本地侧注入格由三格改为四格并点名「本地更新」；反读补「每段都不小于 → A2 红」与「判读字段读成 `latest` → A5 缺 `version` 格红」；`Consumes` 的「D6 的四类」改为静默五类并指回规格 D6 的类名表 | [human] · Claude Opus 5 |
