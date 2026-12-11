---
title: 'CLI 的两个 program 事实：--version 与任何目录可答的帮助（Plan）'
doc-type: plan
date: 2026-12-11
slug: 2026-12-11-cli-program-facts-design
base: develop
---

## Constraints

- **判序是判据，不是实现细节。** 短路面按固定次序判：① 首位 `--help`/`-h`（无论尾随）→ ② 版本（`--version`/`-V`）任意位置 → ③ 裸 `help` → ④ 无参数 → ⑤ 交回 parse；扫描在 `--` 处停止，`--` 之后的词不参与判序（规格 D4）。`cdd help <cmd>` 与 `cdd <cmd> --help` 一律交回 parse（规格 D1 的不对称）。
- **声明驱动。** 拼写、别名、成员表全部读 `packages/cdd-engine/src/surface/commands/declare.ts#ARGV_CHANNEL`；`bin.ts` 不新增任何 flag 字面量（`rg -n -- '--version' packages/cdd-engine/src/bin.ts` 零命中是本计划的读数，规格根因三禁的正是第二种拼写）。
- **版本单源。** 运行时读 `packages/cdd-engine/package.json#version`，一次相对解析：从落点文件上溯三层到包根（`commands` → `surface` → `src` → 包根）。`packages/cdd-engine/tsconfig.build.json` 的 `rootDir: src` · `outDir: dist` 使 `dist` 镜像 `src` 的树，故同一条解析在两棵树上各答其包根；`packages/cdd-engine/src` 下该版本串零出现；读失败走 entry 既有 catch —— `cdd: <msg>` 到 stderr、exit 1、消息点名读不到的路径（规格 D2）。
- **退出码表只加一行。** `packages/cdd-engine/src/surface/index.ts#Cli#normalizeExit` 补 `commander.version → 0`；其余分支与既有语义（`0 help · 2 usage · 1 failure`）一律不动（规格 D7）。
- **无参数的路由面不变。** 流（stderr）· 退出码（2）· 派生来源（parse 面所走的那一次组装，D6）仓内不变；帮助块的内容随 D7（Options 区 `-V, --version` 行）与 D8（afterAll 成员派生）变化（规格 D5，按评审轮 1 裁定 1 改写后的面）。
- **帮助字节零第二份。** 短路只造纯声明的 `packages/cdd-engine/src/surface/commands/projection.ts#CommandTreeBuilder`，打它的 `programHelpText()` 整块（捕获的 `outputHelp()`，parse 面的同一次组装 —— `helpInformation()` 裸值少 423 字节）；不写第二份帮助文本（规格 D6）。afterAll 的 program-flags 行改为从 `ARGV_CHANNEL` 的 `scope: "program"` 行集派生成员，手写成员表删除（规格 D8）。
- **零模块级裸函数**（`pnpm run check:no-bare-functions`）：短路面落在 `Boot` 的成员上，版本读落在一个类上，不写成模块级 `function`。
- **消费面与发布面。** `packages/cdd-engine/README.md` 只加一句读者可观察的事实（`cdd --version`），零引擎内部名；changeset 只发 `@oscaner-skills/cdd-engine`，判 `minor`（D74：消费者可见字节新增）。kairos 零改动。
- **夹具自持。** 非 git 目录夹具在 `os.tmpdir()` 下临时自造（`mkdtemp`），不依赖、不读本仓任何状态（D101）。
- **两条规格锚不逐任务挂（D10 · D12）。** D10「断言」没有自己的成员 —— 它的成员就是 Acceptance 的行本身，已按落点锚在各任务（A1–A9），属结构性满足，故不单独挂锚；D12「非目标」无工作成员，其边界由本段复述，故不挂锚。

### Task 1: 声明面与投影的 version 行

#### Objective
把版本的三个落点一次落齐：`ARGV_CHANNEL` 的 `version` 行（拼写 · `-V` 别名 · `scope: "program"` · help 行）；一个运行时读 `package.json#version` 的 `VersionSource`（一个类，方法读一次，失败抛带路径的错）；投影挂 commander 原生 `.version()`（跳过格与 `help` 行同款）；`#normalizeExit` 补 `commander.version → 0`；afterAll 的 program-flags 行改为从声明派生成员、手写成员表删除。执行路径的两条共享两个源（规格 D7）：本任务落 parse 面与显示面，短路面（Task 2）读同一行与同一个 `VersionSource`。

#### Files
- Modify: packages/cdd-engine/src/surface/commands/declare.ts
- Create: packages/cdd-engine/src/surface/commands/version-source.ts
- Modify: packages/cdd-engine/src/surface/commands/projection.ts
- Modify: packages/cdd-engine/src/surface/index.ts
- Test: packages/cdd-engine/src/surface/commands/__tests__/program-facts-declaration.test.ts

#### Consumes
- **规格锚**
  - D2 —— 版本源运行时读，失败点名路径
  - D3 —— `version` 行的四格与 `help` 行同款
  - D7 —— 退出码表补 `commander.version → 0`，两条路径共享两个源
  - D8 —— afterAll 成员从 program-scope 行集派生
  - D9 —— 裸版本号加一个换行、零装饰（A7 读的就是这串字节）
  - A3 · A4 · A7 · A8 —— 本任务的四条臂
  - C1 **版本单一源** —— 运行时读 `package.json#version`，不新增任何版本落点
  - C2 **声明驱动** —— 本任务的拼写、别名与成员表全部读 `ARGV_CHANNEL`
  - C3 **零模块级裸函数** —— 版本读落在一个类上，不写成模块级 `function`
- **树上符号**（只读）：`packages/cdd-engine/src/surface/commands/projection.ts#CommandTreeBuilder` · `#CommandTreeBuilder#bindProgramScopes` · `packages/cdd-engine/src/surface/index.ts#Cli#normalizeExit`
- **前序交付**：none

#### Produces
`packages/cdd-engine/src/surface/commands/declare.ts#ARGV_CHANNEL` 的 `version` 行；`version-source.ts#VersionSource`（一个类，`current()` 读 `new URL("../../../package.json", import.meta.url)`，三层是 `commands/` → `surface/` → `src/` → 包根，答 `string`，读不到抛 `Error`、消息含那个路径）；`CommandTreeBuilder` 构造函数挂 `.version(new VersionSource().current())`；`#normalizeExit` 的 `commander.version` 分支；afterAll 成员派生（成员 = 每个 `scope: "program"` 行的 `flag` 拼写，逗号连接，测试同式读出）

#### Steps
- `declare.ts` 增 `version` 行：`--version` · `-V` 别名 · `type: "bool"` · `values: []` · `scope: "program"` · help 行文本 — checkable: `rg -c '"--version"' packages/cdd-engine/src/surface/commands/declare.ts` 非零；`pnpm exec tsc --noEmit -p packages/cdd-engine` 退出 0
- 写 `version-source.ts`：类 + `current()` 方法，相对 `import.meta.url` 解析 `../../../package.json`（从 `commands/` 上溯三层到包根；`dist/surface/commands/` 与它同深），JSON 读 `version` 字段；读不到或字段缺失 → 抛 `Error`，消息含解析出的路径 — checkable: `pnpm exec tsc --noEmit -p packages/cdd-engine` 退出 0；测试夹具造一个坏目录（缺文件 / 缺字段）各一条红臂；另有一条层级读数 —— 以 `fileURLToPath` 断言该类解析出的路径就是这个包的 `package.json`，层级不靠眼数
- `projection.ts`：构造函数挂 `this.program.version(new VersionSource().current())`；`#bindProgramScopes` 的跳过名单在 `help` 旁加 `version`（commander 自带，重注册会双打） — checkable: `rg -n 'version' packages/cdd-engine/src/surface/commands/projection.ts` 命中构造函数与跳过名单两处；tsc 退出 0
- `projection.ts`：afterAll 的 program-flags 行改为派生 —— 遍历 `CHANNEL_TABLE` 取 `scope === "program"` 的行、按声明序拼 `flag` 拼写，前缀句式保持「program flags (accepted at any position): …」；手写成员表删除 — checkable: `! rg -q 'dry-run \(implement/review/fix/init\)' packages/cdd-engine/src/surface/commands/projection.ts` 退出 0
- `surface/index.ts`：`#normalizeExit` 在 `commander.helpDisplayed` 分支旁加 `if (raw.code === "commander.version") return 0;` — checkable: `rg -n 'commander.version' packages/cdd-engine/src/surface/index.ts` 一处命中；tsc 退出 0
- 写 `program-facts-declaration.test.ts`，四组臂：**A7** 以直接调用者身份 `await new Cli().run(["--version"])`，断言退出 0 且捕获的 stdout 等于 `VersionSource` 读值加换行（钉退出码表行）；**A8** 断言 `CommandTreeBuilder#programHelpText()` 的 afterAll 行成员 == 从 `ARGV_CHANNEL` 读出的 `scope: "program"` 行集的 `flag` 拼写全集（两侧都派生，测试不手打清单）；**A3** 以 `VersionSource` 的读值为针，扫 `packages/cdd-engine/src` 全部 `.ts`（测试目录除外）断言该串零出现；**A4** 断言 `ARGV_CHANNEL.version` 行在册且带 `-V` 别名与 `scope: "program"` — checkable: `pnpm -C packages/cdd-engine exec vitest run src/surface/commands/__tests__/program-facts-declaration.test.ts` 退出 0

#### Acceptance
- `pnpm -C packages/cdd-engine exec vitest run src/surface/commands` 退出 0；`pnpm exec tsc --noEmit -p packages/cdd-engine` 退出 0。
- A7 的红绿两读：退出码表行删掉 → A7 臂红（经 `main` 不可达的那条路径，只有直接调用者钉得住）；`.version()` 摘掉 → A7 与 A8 同时红（Options 区行消失）。
- A8 的反读：把成员表改回手写（哪怕内容正确）→ A8 红 —— 派生被钉死，手写表不能复活。
- A3 的反读：在任一 src 文件里落一个版本字面量 → A3 红。

#### DependsOn
none

### Task 2: Boot 的 program-fact 短路面

#### Objective
`Boot#main` 的**第一句**（构造 clock/`Env` 之前）落判序：读 `ARGV_CHANNEL` 的 `help`/`version` 行拼写（`bin.ts` 零新增字面量），按约束 1 的 ①→⑤ 判，扫描在 `--` 处停止；判中即答：版本 → `VersionSource` 读值打 stdout、exit 0；帮助（①③）→ `CommandTreeBuilder#programHelpText()` 交出的整块（parse 面所走的同一次组装）打 stdout、exit 0；无参数（④）→ 同一块帮助打 stderr、exit 2；⑤ 交回正常 parse。短路面不是 parser：`cdd help <cmd>` 与 `cdd <cmd> --help` 的节点事实不经它（规格 D1/D4/D6）。

**落点在 `main` 里而不是 entry 块里**：测试经导出的 `main` 命中它（先例 `packages/cdd-engine/src/__tests__/writers.test.ts` 的 `main(["board", "--help"])` + capture helper）。

#### Files
- Modify: packages/cdd-engine/src/bin.ts
- Test: packages/cdd-engine/src/__tests__/program-facts.test.ts

#### Consumes
- **规格锚**
  - D1 —— 三形态与节点不对称
  - D4 —— 判序与 `--` 停止（含规格侧的 `--` 扫描边界格）
  - D5 —— 无参数的路由面
  - D6 —— 短路只造纯声明的 `CommandTreeBuilder`、打它的 `programHelpText()` 整块（parse 面的同一次组装），不写第二份帮助文本
  - D9 —— 裸版本号加一个换行、零装饰（A1 与 A2 读的就是这串字节）
  - A1 · A2 · A5 · A9 —— 本任务的四条臂（A9 是 `--` 分隔符格）
  - C2 **声明驱动** —— 判序的拼写与别名全部读 `ARGV_CHANNEL`，`bin.ts` 零新增字面量
  - C3 **零模块级裸函数** —— 判序落在 `Boot` 的成员上，不写成模块级 `function`
  - C5 **不新增加载面** —— 短路复用组合根上已有的 `CommandTreeBuilder`，不建第二棵树
- **前序交付**：Task 1 的 `ARGV_CHANNEL.version` 行 · `VersionSource` · `CommandTreeBuilder` 的 `.version()` 与 afterAll 派生
- **树上符号**（只读）：`packages/cdd-engine/src/bin.ts#Boot#main` · `BootSeams` 的 `io` 面（`TextStreams` 已带两个流；今天 `main` 只读 `stderr`，本任务把 `stdout` 也接上，默认写 `process.stdout`，测试注入 capture）

#### Produces
`Boot#main` 首句的判序方法（`Boot` 的私有静态成员，读声明、不写字面量）；帮助/版本/无参数三个答案的写出（经 `seams.io` 的两个流）；`bin.ts` 上 flag 拼写零字面量的读数成立

#### Steps
- `Boot` 增私有静态判序方法：入参 argv，返回 `null`（交回 parse）或一个闭值（`{ kind: "version" } | { kind: "program-help" } | { kind: "no-args" }`）；内部按 ① 首位 `help.flag`/`help.alias` → ② `version.flag`/`version.alias` 任意位置（扫描在裸 `--` 处停止）→ ③ argv 恰为 `["help"]` → ④ argv 为空 的次序判 — checkable: `! rg -q -- '--version' packages/cdd-engine/src/bin.ts` 退出 0；tsc 退出 0
- `Boot#main` 第一句接它：判中 → 版本打 `seams.io.stdout`（`VersionSource` 读值 + `\n`，exit 0）；帮助打 `seams.io.stdout`（`CommandTreeBuilder#programHelpText()`，exit 0）；无参数打 `seams.io.stderr`（同一块帮助，exit 2）；判空 → 继续今天的全部装配，一行不改 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/__tests__` 退出 0（既有 boot 级臂全绿是「一行不改」的读数）
- 写 `program-facts.test.ts`：**A1** `main(["--version"])` → exit 0、stdout 单行 == 测试时读的 `package.json#version`（派生，不手打）；**A2** `mkdtemp` 造非 git 临时目录、`process.chdir` 进去：`--version` · `["--help"]` · `["help"]` 三者 exit 0 且字节正确，`main([])` → exit 2 且 stderr 是 program 帮助块（跑完 `chdir` 回原目录）；**A5** `main(["check", "--version"])` → 版本字节（`check` 不跑）；`main(["review", "--help"])` → review 节点帮助首行；**`--` 格** `main(["--", "--version"])` → 交回 parse，按 parse 面的表答 usage 错误（exit 2、stderr 有 `error:` 前缀） — checkable: `pnpm -C packages/cdd-engine exec vitest run src/__tests__/program-facts.test.ts` 退出 0
- 判序的邻居臂：`main(["--help", "--version"])` → 帮助块；`main(["--version", "--help"])` → 版本字节（判序 ① 在 ② 前） — checkable: 同上一条 vitest 退出 0

#### Acceptance
- `pnpm -C packages/cdd-engine exec vitest run src/__tests__` 与 `src/surface` 退出 0；`pnpm exec tsc --noEmit -p packages/cdd-engine` 退出 0。
- A2 的反读是本计划的主读数：把短路面从 `Boot#main` 第一句挪到 `Cli#run`（或删掉）→ A2 的全部臂红（回到今天的 `RepoRoot.of` 失败）。
- 既有行为零漂移的反读：`main(["board", "--help"])` 等既有 boot 级臂的字节与退出码和今天一致（`writers.test.ts` 及同套件全绿承载它）。
- `! rg -q -- '--version' packages/cdd-engine/src/bin.ts` 退出 0（拼写零字面量，A4 的短路面半边）。

#### DependsOn
1

### Task 3: README 一句与 changeset

#### Objective
消费面与发布面：`packages/cdd-engine/README.md` 在既有 `cdd <command> --help` 一句旁补 `cdd --version`（读者可观察的事实，零引擎内部名）；`.changeset/` 落一条 `minor`，只发 `@oscaner-skills/cdd-engine`。

#### Files
- Modify: packages/cdd-engine/README.md
- Create: .changeset/cli-program-facts.md

#### Consumes
- **规格锚**
  - D11 —— 文档与发布面（README 一句 · changeset minor · kairos 零改动）
  - A6 —— 门禁不动（`pnpm run validate` 退出 0，本任务 Acceptance 承载）
  - C4 **消费者面纯度** —— README 只加一句读者可观察的事实，零引擎内部名
- **前序交付**：Task 1 · Task 2 的全部行为（README 那句陈述的正是它们）

#### Produces
README 的 `cdd --version` 一句（唯一新增的消费者可见文字）；`.changeset/cli-program-facts.md`（`@oscaner-skills/cdd-engine` · `minor` · 一段消费者可读的变更说明）

#### Steps
- README 在 `cdd <command> --help` 所在句的紧邻处补一句 `cdd --version`，不新增标题、不列命令清单 — checkable: `rg -c -- '--version' packages/cdd-engine/README.md` 为 1
- 写 `.changeset/cli-program-facts.md`：`"@oscaner-skills/cdd-engine": minor`，说明写消费者可观察的变化（新增 `--version`，帮助与版本在任何目录可答） — checkable: `git ls-files .changeset/cli-program-facts.md` 命中；`pnpm run validate` 退出 0（changeset 面不破 `version-sync` 与 emit 门）

#### Acceptance
- `rg -n -- '--version' packages/cdd-engine/README.md` 恰一行，且该行不含引擎内部名（模块路径 · 类名）。
- `pnpm run validate` 退出 0 —— 本计划收口的整读数：根套件 · kairos 套件 · 引擎套件 · emit fresh · typecheck ×3 · dist-smoke · version-sync · no-bare-functions。

#### DependsOn
2

### Task 4: 帮助块的所有者收成一个

#### Objective
把帮助块的捕获收成 `packages/cdd-engine/src/surface/commands/projection.ts#CommandTreeBuilder#programHelpText()` 一个所有者（`configureOutput` 捕获 + `outputHelp()` + join 的那一次组装），`Boot#programHelp` 与两个套件的本地 `programHelp()` 全部改读它 —— 三份独立捕获降为一。这是规格 D6 第二半（v0.3）要求成立的条件：短路面打印 parse 面所走的那一次组装，而该组装在树上只有一个所有者。

#### Files
- Modify: packages/cdd-engine/src/surface/commands/projection.ts
- Modify: packages/cdd-engine/src/bin.ts
- Modify: packages/cdd-engine/src/__tests__/program-facts.test.ts
- Modify: packages/cdd-engine/src/surface/commands/__tests__/program-facts-declaration.test.ts

#### Consumes
- **规格锚**
  - D6 的第二半（v0.3）—— 组装的唯一所有者，短路与 parse 两面读同一次组装
  - A2 · A8 —— 两条臂随之收紧为等值断言
- **前序交付**：Task 1 的 `CommandTreeBuilder` 改动（`.version()` 与 afterAll 派生）· Task 2 的 `Boot#programHelp` 捕获（三份副本由此存在）
- **树上符号**（只读）：`packages/cdd-engine/src/bin.ts#Boot#programHelp`

#### Produces
`CommandTreeBuilder#programHelpText()` —— 一个所有者，答捕获的整块（含 `Examples:` 与 program-flags 行）；`Boot#programHelp` 与两个套件的本地捕获删除，四处全部改读它

#### Steps
- `projection.ts` 加 `programHelpText()`：`configureOutput` 捕获 + `outputHelp()` + join，答整块 — checkable: `rg -c 'programHelpText' packages/cdd-engine/src/surface/commands/projection.ts` 非零；`pnpm exec tsc --noEmit -p packages/cdd-engine` 退出 0
- `Boot#programHelp` 连同它那段点名捕获的注释一并删除，`main` 里打帮助的 `program-help`/`no-args` 分支改读 `new CommandTreeBuilder().programHelpText()` — checkable: `rg -c 'configureOutput' packages/cdd-engine/src/bin.ts` 为 0；`rg -c 'outputHelp' packages/cdd-engine/src/bin.ts` 为 0
- 两个套件删除本地 `programHelp()`，改读 `new CommandTreeBuilder().programHelpText()` — checkable: `rg -c 'configureOutput' packages/cdd-engine/src/__tests__/program-facts.test.ts packages/cdd-engine/src/surface/commands/__tests__/program-facts-declaration.test.ts` 各为 0
- 臂收紧：A2 的短路面 stdout 与 `programHelpText()` 的返回值等值；故障注入（所有者答空串）红 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/__tests__/program-facts.test.ts src/surface/commands/__tests__/program-facts-declaration.test.ts` 退出 0

#### Acceptance
- `pnpm -C packages/cdd-engine exec vitest run src/__tests__ src/surface/commands` 退出 0；`pnpm exec tsc --noEmit -p packages/cdd-engine` 退出 0。
- 反读：`rg -n 'outputHelp' packages/cdd-engine/src -g '*.ts' -g '!**/surface/commands/projection.ts'` 零命中 —— 帮助块的一次组装只剩所有者一份，三份独立捕获都在本任务的写面内。读数是帮助块的那次组装（捕获 + `outputHelp()`），不是 `configureOutput` 这条命令本身：`packages/cdd-engine/src/surface/index.ts#Cli#wireOutput` 把每个节点的输出接到注入的两个流上，那是流接线、与帮助块的捕获无关，正确构建下它照旧留在树上。
- 两面等值的读数：`cdd --help` 与 parse 面帮助请求的 stdout 逐字节相同（A2 收紧后的臂承载它）。

#### DependsOn
2

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-11 | 依规格 v0.1 起草：三任务三波 —— 声明面与投影（version 行 · VersionSource · 退出码行 · afterAll 派生）→ Boot 短路面（判序 + `--` 停止 + 无参数路由）→ README 与 changeset | [human] · Claude Opus 5 |
| v0.2 | 2026-12-11 | 计划评审轮 1 修复：`VersionSource` 的相对解析按实际落点改为上溯三层（`commands` → `surface` → `src` → 包根），Constraints 的层级括注改写为对落点的陈述并补一条层级读数；三任务的规格锚补齐 —— Task 1 加 D9 · C1 · C2 · C3，Task 2 加 D6 · D9 · A9 · C2 · C3 · C5（D4 锚上的「裁定」编号改为指向规格侧的 `--` 边界格，避开与本轮裁定 2 的歧义），Task 3 加 A6 · C4；D10 · D12 不挂锚的理由写进 Constraints | [human] · Claude Opus 5 |
| v0.3 | 2026-12-11 | 回填 Task 2 的帮助面（波 2 review 发现 1）：帮助块经 `CommandTreeBuilder#programHelpText()` 交出，是 `outputHelp()` 的整块捕获而非 `helpInformation()` 裸值；Objective · Steps · Consumes-D6 与 Constraints 同批改口 | [human] · Claude Opus 5 |
| v0.4 | 2026-12-11 | 依 plan 重评轮 3 的两个 blocker 与两个 warn 分配处置：追加 Task 4 承载 `CommandTreeBuilder#programHelpText()` 的所有者收束（结构面 · 编排者写权 · `DependsOn: 2`）；Constraints 的路由面衍射来源由 fix 轮改指 D6 的组装；Task 1 的两处冻结块差异（`.version()` 的参数个数 · rg 读数的行数预测）记入相位记录 | [human] · Claude Opus 5 |
| v0.5 | 2026-12-11 | 落 v0.4 预告的那次就地改：Constraints「无参数的路由面不变」的派生来源由 `program.helpInformation()` 改指 D6 的组装（parse 面所走的那一次组装），与「帮助字节零第二份」一条及规格 D5 同源；冻结块一字节未动 | [human] · Claude Opus 5 |
| v0.6 | 2026-12-11 | 计划评审轮 4 修复：Task 4 的反读臂由 `configureOutput` 收窄到帮助块的那次组装 `outputHelp` —— 原命令把 `Cli#wireOutput` 的流接线一并算作副本，正确构建下也非零，臂与同块 Step 2 一并对齐（`Boot#programHelp` 删除、`main` 里打帮助的分支改读所有者） | [human] · Claude Opus 5 |
