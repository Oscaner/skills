---
title: '文档记账不再看 git：派发快照为基的三处文档读数 + simple-git 退役'
doc-type: plan
date: 2026-12-16
slug: '2026-12-16-doc-snapshot-basis'
base: develop
---

## Constraints

- **一律正文为基**：三处文档读数（`docGrowthOf` / `docRevisionsOf` / `touchedDoc`）与文档线的两形静默只从文档正文得出；文档 diff 不读 git log / commit sha / 是否被跟踪。
- **被排除的两面不进 diff**：对比两端先过 `packages/cdd-engine/src/docs/grammar/doc-body.ts#docBodyOf`；`docTextDiffOf` 只接两份**已投影正文**、内部不再投影（`docBodyOf` 不幂等，快照与当前正文各只投影一次）；`changedLines` 回报前经当前侧投影的 `lineOf` 映回原文 1-based 行号。
- **基线坐标是快照，不是 sha**：快照名按 `packages/cdd-engine/src/run/ledger/artifacts.ts#ArtifactIdentity.nameOf` 的 `line-op-cycle[-a<attempt>]` 规则（新 kind `snapshot`），按派发保留、不覆盖、不清理。
- **不向文档树写**：快照只落 `.kairos/cdd/<slug>/` 的 workspace（`Workspace#writeText` 面）；`docs/kairos/**` 无写面。
- **不造新词**：`doc:` 格、`contract-violation`、`committed without a report` 的行与词不变。
- **读面不改**：`doc_hash` / `doc-drift` / slug 扫描 / 正文读入口不变。
- **依赖表**：加 `diff`（`^9.0.0`，npm 包名 `diff`，仓库 `kpdecker/jsdiff`）· 去 `simple-git`；其余不动。
- **版本级**：`.changeset/doc-snapshot-basis.md` 一条 `minor`，只声明 `@oscaner-skills/cdd-engine`。

### Task 1: 快照为基的三处文档读数（`snapshot` kind · `docTextDiffOf` · `reads`）

#### Objective
给产物闭集添「快照」一种并按派发身份命名：在 `packages/cdd-engine/src/run/ledger/artifacts.ts` 的 `ArtifactKind` / `ARTIFACT_KINDS` 增 `snapshot`，`ArtifactIdentity.nameOf(round, "snapshot")` 返 `<stem>.base.md`，`TAILS` 增 `.base.md → snapshot`，`prescribedOf` 不含 `snapshot`（引擎写、不是子轮写）。快照名由只凭 frame 身份（line / op / cycle / attempt）派生的纯读 `snapshotNameOf(frame)` 给出，不读 `frame.doc`；派发时（`Lifecycle#land`）把本轮绑定文档（`frame.doc`）经 `docBodyOf` 投影后的正文写进 workspace 的该名，`#book` 同调 `snapshotNameOf(frame)` 取快照坐标。`packages/cdd-engine/src/docs/grammar/doc-body.ts` 增带映射的投影入口 `docBodyProjectionOf(content)` → `{ body, lineOf }`（`lineOf(bodyLine)` 把正文 1-based 行映回原文 1-based 行），`docBodyOf` 签名不变并委托给它（剔除规则仍一个家）。新建 `packages/cdd-engine/src/run/advance/doc-text-diff.ts` 的 `docTextDiffOf(beforeBody, afterBody)`：只接收两份**已投影正文**，内部不再投影，用新依赖 `diff` 的 `diffLines` 产出 `{ added, removed, changedLines }`，`changedLines` 为正文新侧 1-based 行号、文件头纯删除（新侧正文 start 0）归一到正文第 1 行；原文行号由调用方映射——`docGrowthOf` 的 before = 快照正文（已投影），after = 当前原文经一次 `docBodyProjectionOf` 的 `body`，用该次投影的 `lineOf` 把 `changedLines` 映回**当前原文** 1-based 行号；`docRevisionsOf` 两端同为投影正文。`AdvanceReads` 的 `docGrowthOf` / `docRevisionsOf` / `touchedDoc` 改由「基线快照 ↔ 当前文档正文」对比回答，四态先探存在（`this.#o.world.exists(rel)`，快照以 `#workspaceOf(frame).relOf(base)`、当前文档以 `paths.root.relativize(frame.doc)` 为 rel）再读正文：快照不存在 → `absent`、存在但 `readText` 失败 → `unreadable`、`touchedDoc` 答 `null`；当前文档不存在答空正文 —— 删除即变化：`docGrowthOf` 计删除、`docRevisionsOf` 当前侧 `""`、`touchedDoc` 为 `true`；存在却读不出来走 `unreadable` / `null`；`AdvanceReads#earlierBaseOf` 答上一轮轮次记录的快照坐标（由记录的 `op` / `cycle` / `attempt` 与行键重建身份，不读 `dispatchBase`）；`#reachOf` 的基线随之解到上一轮快照。加 `diff` 依赖与 lockfile、`.changeset/doc-snapshot-basis.md`（只声明 `@oscaner-skills/cdd-engine: minor`），以及 A1 / A6 / A8 / A9 的验收臂。

#### Files
- Modify: packages/cdd-engine/src/run/ledger/artifacts.ts
- Modify: packages/cdd-engine/src/docs/grammar/doc-body.ts
- Modify: packages/cdd-engine/src/run/advance/reads.ts
- Modify: packages/cdd-engine/src/run/advance/lifecycle.ts
- Create: packages/cdd-engine/src/run/advance/doc-text-diff.ts
- Modify: packages/cdd-engine/package.json
- Modify: pnpm-lock.yaml
- Test: packages/cdd-engine/src/docs/grammar/__tests__/grammar.test.ts
- Test: packages/cdd-engine/src/run/advance/__tests__/reads.test.ts
- Test: packages/cdd-engine/src/run/advance/__tests__/advance.test.ts
- Test: packages/cdd-engine/src/run/ledger/__tests__/ledger.test.ts
- Create: .changeset/doc-snapshot-basis.md

#### Consumes

**Spec anchor**

§Background

- 读面必须零 git 依赖（正文 / slug / `doc_hash` / `doc-drift` 都从文件系统读）

§D1

- 派发时快照本轮绑定文档正文进本轮 workspace
- 三处读数由「快照 ↔ 当前文件」的正文对比回答，不问 git
- docGrowthOf = diff(快照, 当前正文) 的行数与 changedLines
- docRevisionsOf =（快照，当前正文）
- touchedDoc = 快照 ≠ 当前正文；解本轮快照坐标；缺失 / 不可读答 null
- 文本对比用 npm 包 `diff`（`diffLines`）· 形状自持 `{ added, removed, changedLines }`（不从 `env/vcs/git.ts` 引 `PathDiff`）· 文件头纯删除归一到第 1 行
- 被排除的两面不进 diff：两端先过 `docBodyOf`
- changedLines 映回原文 1-based 行号
- 文档路径上的 `ls-tree` / `fileAt` / `pathsSince` 调用全部退掉

§D3

- 未提交与提交的编辑一个读数（`doc:` 格测得到移动；冻结块检查看得到变化）

§D4

- 引擎不得向文档树写任何文件；ignore 归消费者；`tree-clean` 语义不变

§D5

- 文档读数（`docGrowthOf` / `docRevisionsOf` / `touchedDoc`）的调用链不读提交、不读 `dispatchBase`
- `dispatchBase` 只服务代码线
- 其余不动：`doc_hash` / `doc-drift` / slug 扫描 / 读面 / ledger / `tree-clean` / 代码仓库自己的提交计数与代码轮的操作数

§D7

- 每轮派发留一份快照，按完整派发身份命名，复用 `ArtifactIdentity.nameOf` 规则，`line` 取自账本行键 / frame key
- 不按 HEAD sha 命名；快照活在 workspace 里、不覆盖、不清理
- `base` 参数就是快照坐标；`earlierBaseOf` 答上一轮快照坐标
- 本轮 `docGrowthOf` / `docRevisionsOf` 解本轮快照；`reach:` 解上一轮快照
- 快照缺失 / 不可读答 `absent` / `unreadable`
- wave 线的快照必须是计划正文（过 `docBodyOf`）；brief 的 `reviewed` 投影不变

§A1

- 未跟踪文档根下三处读数量得到（基线快照非 absent / 非 unreadable，读数走生产链）

§A6

- 同一对已过 `docBodyOf` 投影的正文，新 diff 与今天 `GitClient#diffOf` 除两格（文件头纯删除归一 · 被排除两面不计移动）外逐项相等；夹具以字面期望值钉住，不在运行时调 `GitClient#diffOf`

§A8

- 只改 YAML 头或 `## Change history` 得 `+0/−0`；改正文时 `changedLines` 是原文 1-based 行号

§A9

- 基线坐标是快照，不是 sha（wave 线：`reach:` 解上一轮快照；本轮 `docRevisionsOf` 解本轮快照；调用链零 `commitsSince` / `pathsSince` / 提交 sha）

§Constraints

- 一律正文为基
- 被排除的两面不进 diff · 行号映回原文
- 基线坐标是快照不是 sha
- 不向文档树写
- 不造新词
- 依赖表：加 `diff`
- 版本级：一条 `cdd-engine` `minor` changeset

**A symbol on the tree**

- `packages/cdd-engine/src/run/ledger/artifacts.ts#ArtifactKind` · `#ARTIFACT_KINDS` · `#ArtifactIdentity.nameOf` · `#TAILS` · `#prescribedOf`
- `packages/cdd-engine/src/docs/grammar/doc-body.ts#docBodyOf` · `#docBodyProjectionOf`（新投影入口；`docBodyOf` 签名不变、委托）
- `packages/cdd-engine/src/run/advance/doc-text-diff.ts#docTextDiffOf`（新建；自持 `{ added, removed, changedLines }` 形状，不从 `env/vcs/git.ts` 引 `PathDiff`）
- `packages/cdd-engine/src/run/advance/reads.ts#AdvanceReads#docGrowthOf` · `#docRevisionsOf` · `#touchedDoc` · `#snapshotOf` · `#snapshotNameOf` · `#reachOf` · `#earlierBaseOf` · `#brief` · `#materialsOf` · `#docText` · `#workspaceOf` · `#readRel` · `#recordsOf`
- `packages/cdd-engine/src/run/advance/lifecycle.ts#Lifecycle#land` · `#dispatch`；`DocGrowthRead` · `DocRevisionsRead`
- `packages/cdd-engine/src/env/workspace/workspace.ts#Workspace#writeText` · `#readText` · `#relOf`
- `packages/cdd-engine/src/docs/world.ts#DocWorld#exists`（存在性探针，不改读面）
- `packages/cdd-engine/src/run/advance/__tests__/reads.test.ts` 的夹具（`git(...)` · `write(...)` · `repo` · 记录调用的 git 替身）与 `packages/cdd-engine/src/run/ledger/__tests__/ledger.test.ts`
- `packages/cdd-engine/package.json#dependencies`

**A prior task's delivery**

- 无（`DependsOn: none`）

#### Produces
- `packages/cdd-engine/src/run/ledger/artifacts.ts#ARTIFACT_KINDS` 含 `snapshot`；`ArtifactIdentity.nameOf(round, "snapshot")` = `<line>-<op>-<cycle>[-a<attempt>].base.md`；`TAILS` 含 `.base.md → snapshot`；`prescribedOf` 不含 `snapshot`。
- `packages/cdd-engine/src/docs/grammar/doc-body.ts#docBodyProjectionOf(content)` → `{ body, lineOf }`；`docBodyOf` 签名不变、委托它。
- `packages/cdd-engine/src/run/advance/doc-text-diff.ts#docTextDiffOf(beforeBody, afterBody)` 收两份已投影正文、内部不再投影 → `{ added, removed, changedLines }`（`changedLines` 为正文新侧 1-based 行号，文件头纯删除归一正文第 1 行；原文行号由调用方经投影 `lineOf` 映回；自持形状，不从 `git.ts` 引 `PathDiff`）。
- `packages/cdd-engine/src/run/advance/reads.ts#AdvanceReads#snapshotNameOf(frame)`：只凭 frame 身份（line / op / cycle / attempt）派生的快照名纯读，不读 `frame.doc`；`#snapshotOf(frame)` 形状 `{ name, text } | { kind: "absent" }`（无 `frame.doc` 时 `absent`；`frame.doc` 非空而读失败时 `name` 照答、`text` 走声明的失败值 `null`，不把坐标降成 `absent`）。
- `AdvanceReads#docGrowthOf` / `#docRevisionsOf` / `#touchedDoc` 的快照基实现：先 `World#exists(rel)` 探存在定四态——快照不存在 `absent`、存在但读失败 `unreadable`（`touchedDoc` 为 `null`）；当前文档不存在答空正文、计删除（`touchedDoc` 为 `true`、`docRevisionsOf` 当前侧 `""`），存在但读失败走 `unreadable` / `null`；`docGrowthOf` 的 before 是快照正文、after 是 `docBodyProjectionOf(current).body`，`changedLines` 经该投影 `lineOf` 映回当前原文 1-based；`#earlierBaseOf` 答快照坐标。
- `packages/cdd-engine/package.json#dependencies` 的 `diff: ^9.0.0` 与更新过的 `pnpm-lock.yaml`；`.changeset/doc-snapshot-basis.md`。

#### Steps
- 产物闭集加 `snapshot` 种 — 在 `packages/cdd-engine/src/run/ledger/artifacts.ts` 的 `ArtifactKind` / `ARTIFACT_KINDS` 加 `snapshot`；`ArtifactIdentity.nameOf` 加 `snapshot` 分支返 `<stem>.base.md`；`TAILS` 加 `{ suffix: ".base.md", kind: "snapshot" }`；`prescribedOf` 不加 `snapshot` — checkable: `rg -n 'snapshot|base\.md' packages/cdd-engine/src/run/ledger/artifacts.ts` 的每一命中归入「kind 联合 / 常量表 / `nameOf` 分支 / `TAILS` 行」四类之一、未归类为空，且 `prescribedOf` 内无 `snapshot`；`ledger.test.ts` 加臂：`ArtifactIdentity.nameOf(round, "snapshot")` 经 `ArtifactIdentity.attribute` 解回同一 round 与 kind，且该名不出现在 `writeSetOf`；`pnpm -C packages/cdd-engine exec vitest run src/run/ledger/__tests__/ledger.test.ts` 全绿
- 带映射投影入口 — `packages/cdd-engine/src/docs/grammar/doc-body.ts` 增 `docBodyProjectionOf(content)` → `{ body, lineOf }`：`lineOf(bodyLine)` 把正文 1-based 行映回原文 1-based 行（剔除规则仍只在本文件、经既有 `namesChangeHistory` / `headFenceOf`）；`docBodyOf` 签名不变并委托给它 — checkable: `grammar.test.ts` 加臂：带 YAML 头与 `## Change history` 的文档 `docBodyOf(content) === docBodyProjectionOf(content).body` 且每正文行的 `lineOf` 映回原文对应 1-based 行；无两面时 `lineOf(n) === n`；`pnpm -C packages/cdd-engine exec vitest run src/docs/grammar/__tests__/grammar.test.ts` 全绿
- 新建 `doc-text-diff.ts#docTextDiffOf` — `packages/cdd-engine/src/run/advance/doc-text-diff.ts`：`docTextDiffOf(beforeBody, afterBody)` 只接两份**已投影正文**（内部不再投影，`docBodyOf` 不幂等，绝不二次投影）；`diffLines` 出分块，换算 `added` / `removed` 与新侧正文 1-based `changedLines`（文件头纯删除：新侧正文 start 0 归一到正文第 1 行）；返回的 `changedLines` 是**正文**行号，调用方用投影的 `lineOf` 映回当前原文 1-based 行号（`docGrowthOf` 用 `docBodyProjectionOf(current).lineOf`）；结果形状 `{ added, removed, changedLines }` 由本文件自持，不从 `env/vcs/git.ts` 引 `PathDiff` — checkable: `reads.test.ts` 加直接臂（两份已投影正文）与经 `docGrowthOf` 的原文臂 —— 只改 YAML 头或 `## Change history` 的原文对得 `+0/−0` 且 `changedLines` 空（A8）；改正文一行时 `changedLines` 是当前原文 1-based 行号（A8）；YAML 头之后正文首行为 `---`、后文再出现 `---` 的合法文档只投影一次，计数与映射行号正确（A8 夹具，钉住 `docBodyOf` 不幂等）；删正文第一行得该洞所落的原文行（不是 0）（A6 文件头格）；A6 夹具取**投影即自身**的原文对（无 YAML 头、无 `## Change history`，`docBodyOf(input) === input`），其余情形以字面期望值钉住与今天 `GitClient#diffOf` 对同一对投影正文的逐项相等（A6；不在运行时调 `GitClient#diffOf`）；`pnpm -C packages/cdd-engine exec vitest run src/run/advance/__tests__/reads.test.ts` 全绿
- 派发时写快照 — `AdvanceReads` 增只凭 frame 身份（line / op / cycle / attempt）派生快照名的纯读 `snapshotNameOf(frame)`（走 `ArtifactIdentity.nameOf(本轮身份, "snapshot")`，不读 `frame.doc`，也不读 HEAD sha），暴露在 `LifecycleReads` 上让 `#land` 与 `#book` 同调它取坐标；`snapshotOf(frame)` 形状 `{ name, text } | { kind: "absent" }`（无 `frame.doc` 时 `absent`；`frame.doc` 的原文经 `docBodyOf` 投影为 `text`；`frame.doc` 非空而读失败时 `name` 照答、`text` 走声明的失败值 `null`，不把坐标降成 `absent`）；`Lifecycle#land` 在子轮启动前把快照写进 workspace（doc 线不落 brief 也写；`text === null` 时不写快照文件；写失败走已有的 `write-failure`）；**写序定死**：同一次派发先写 brief（仅 wave 线有）再写快照，快照写失败返快照名 `<stem>.base.md`，brief 写失败仍返 brief 路径；为 `advance.test.ts` 的 `LifecycleReads` 假实现补 `snapshotOf` 与 `snapshotNameOf`（与真实现同形），并改写两支受影响的既有断言：`keeps the brief landing on the task face alone` 改为 doc 派发后 `writes.count === 1`（`brief` 仍为空串）、写面失败时 doc 派发返 `{ kind: "write-failure", target: <快照名> }`；`returns the write failure of the brief landing untouched` 按写序 brief 写失败仍返 `brief.md`，另加一支快照写失败返 `<stem>.base.md` — checkable: `reads.test.ts` / `advance.test.ts` 的夹具跑一次派发后 workspace 里有 `<stem>.base.md` 且内容等于绑定文档的 `docBodyOf` 投影，无绑定文档的轮次不落该文件；上述两支改写后的断言与新增快照写失败臂全绿；`pnpm -C packages/cdd-engine exec vitest run src/run/advance/__tests__/reads.test.ts src/run/advance/__tests__/advance.test.ts` 全绿；`pnpm -C packages/cdd-engine exec tsc --noEmit -p .` 退出 0
- 三处读数改快照基 — `docGrowthOf(frame, base)` / `docRevisionsOf(frame, base)` / `touchedDoc(frame, base)` 的 `base` 改认快照坐标（快照名；本轮坐标由 `snapshotNameOf(frame)` 取，`#earlierBaseOf` 由上一轮记录的 `op` / `cycle` / `attempt` 与行键重建身份、不读 `dispatchBase`）；无 `frame.doc` 或无 `base` 仍答 `absent`。裁决顺序定死：先探存在再读正文——快照 rel 取 `#workspaceOf(frame).relOf(base)`，`this.#o.world.exists(rel)` 为 false → `absent`（`touchedDoc` 为 `null`）；存在而 `readText` 失败 → `unreadable`（`touchedDoc` 为 `null`）；成功即快照正文（已投影，不再投影）。当前文档 rel 取 `this.#o.paths.root.relativize(frame.doc)`：`World#exists` 为 false → 当前正文取空串（删除即变化）：`docGrowthOf` 计删除（`docTextDiffOf(快照正文, "")`）、`docRevisionsOf` 当前侧 `""`、`touchedDoc` 为 `true`；存在而 `readText` 失败 → `unreadable` 与 `touchedDoc` 为 `null`；成功则当前原文只经一次 `docBodyProjectionOf(current)`：`docGrowthOf` 把 `docTextDiffOf(快照正文, proj.body)` 的 `changedLines` 经 `proj.lineOf` 映回当前原文 1-based 行号，`docRevisionsOf` 当前侧取 `proj.body`，`touchedDoc` 判 `proj.body !== 快照正文`。不改 `Workspace#readText` 的形状（「读面不改」仍成立）。生命周期里 `docGrowthOf` / `docRevisionsOf` 与 `#touchedOf` / `#frozenViolationsOf` 的调用改传快照坐标（`this.#reads.snapshotNameOf(frame)`，不是 `dispatch.base`）；文档路径上不再调用 `GitClient#diffOf` / `#fileAt` / `#pathsSince`，并删掉 `reads.test.ts` 对 `diffOf` / `fileAt` / `pathsSince` 的 stub override（三处读数已不读它们） — checkable: `rg -n '\.(diffOf|fileAt|pathsSince)\(' packages/cdd-engine/src --glob '!**/__tests__/**' --glob '!env/vcs/git.ts'` 无输出；`rg -n 'override async (diffOf|fileAt|pathsSince)' packages/cdd-engine/src/run/advance/__tests__/reads.test.ts` 无输出；`reads.test.ts` 加臂：被 ignore 的文档夹具上三处读数分别是实测 `range` / 两版正文 / `touched` 真（A1）；跟踪与不跟踪两个夹具的三处读数逐字节相等（A2 读数面）；只改 YAML 头或 `## Change history` 时 `touchedDoc` 为 `false` 且 `docRevisionsOf` 两版正文相等（A8 投影）；两轮共享同一 HEAD 而文档各改一次时第二轮 `reach:` 解上一轮快照（A9）且调用链零提交 / sha 读取；当前文档不存在（被删）时 `docGrowthOf` 计删除、`docRevisionsOf` 当前侧 `""`、`touchedDoc` 为 `true`，存在但读取失败走 `unreadable` / `null`，快照不存在走 `absent` / `null`（A1 删除格与四态）；`pnpm -C packages/cdd-engine exec vitest run src/run/advance/__tests__/reads.test.ts src/run/advance/__tests__/advance.test.ts` 全绿
- 加 `diff` 依赖 — `packages/cdd-engine/package.json#dependencies` 加 `"diff": "^9.0.0"`；跑 `pnpm install` 更新 `pnpm-lock.yaml`；`doc-text-diff.ts` 从 `diff` 导入 `diffLines` — checkable: `rg -n '"diff": "\^9\.0\.0"' packages/cdd-engine/package.json` 命中一处；`pnpm install --frozen-lockfile` 退出 0；`pnpm -C packages/cdd-engine exec tsc --noEmit -p .` 退出 0
- 新建 changeset — `.changeset/doc-snapshot-basis.md`，front-matter 只声明 `"@oscaner-skills/cdd-engine": minor`，正文写明三处文档读数改快照基（跟踪与否一视同仁） — checkable: `rg -n '"@oscaner-skills/cdd-engine": minor' .changeset/doc-snapshot-basis.md` 命中一处；`rg -n 'major|kairos' .changeset/doc-snapshot-basis.md` 无输出
- 收尾跑满门禁 — checkable: `pnpm run validate` exit 0（含 `emit:check` fresh 与 `check:dist-smoke`）

#### Acceptance
未跟踪文档根下三处读数量得到（`doc:` 为实测 `range`、`docRevisionsOf` 两版正文、`touchedDoc` 真）且跟踪与不跟踪两夹具读数相等（A1 · A2 读数面）；四态由 `World#exists` 先探存在定顺序：快照不存在 `absent` / 读失败 `unreadable`（`touchedDoc` `null`），当前文档不存在答空正文、计删除（`touchedDoc` 为 `true`、`docRevisionsOf` 当前侧 `""`），存在但读不出走 `unreadable` / `null`；`docTextDiffOf` 只收两份已投影正文、内部不再投影（`docBodyOf` 不幂等，快照与当前正文各只投影一次），`changedLines` 为正文行号并由 `docGrowthOf` 经当前投影 `lineOf` 映回当前原文 1-based 行号；对投影即自身的原文与今天 `GitClient#diffOf` 除「文件头纯删除归一」与「被排除两面不计移动」两格外逐项相等（A6），只改 YAML 头或 `## Change history` 得 `+0/−0`、改正文时 `changedLines` 是原文 1-based 行号（A8），正文首行为 `---`、后文再现 `---` 的合法文档只投影一次且计数行号正确；`#earlierBaseOf` 答快照坐标（非 sha）、两轮共享同一 HEAD 时第二轮 `reach:` 解上一轮快照（A9），文档路径上零 `diffOf` / `fileAt` / `pathsSince` 调用；`diff` 进依赖与 lockfile、changeset 只声明 `cdd-engine: minor`（A5 版本部分）；`pnpm run validate` exit 0。

#### DependsOn
none

### Task 2: 文档线的两形静默与 completion 事实包（判据面）

#### Objective
让文档线的判据只读正文移动：`Lifecycle#committedWithoutReportOf` 对文档线两形同基 —— 形 ② = 报了 `fixed N > 0` 而本文档文本移动为 0；形 ① = 日志尾为空而本文档文本移动不为 0（非文档线仍读组基线上的提交数）；`Lifecycle#completionFactsOf` 对文档线不再按提交判 —— `CompletionFacts#commits` 在文档线取 `null`（不取提交数），`FIX_ZERO_COMMITS` 软观察只在非文档线出；`#frozenViolationsOf` 的两版接任务 1 的 `docRevisionsOf`（本轮快照 ↔ 当前正文），plan 线且冻结集非空时未提交的冻结块改动也报 hard `contract-violation`。加 A2 / A3 / A4 / A10 的判据面验收臂。

#### Files
- Modify: packages/cdd-engine/src/run/advance/lifecycle.ts
- Modify: packages/cdd-engine/src/docs/judging/completion.ts
- Test: packages/cdd-engine/src/run/advance/__tests__/advance.test.ts
- Test: packages/cdd-engine/src/run/advance/__tests__/reads.test.ts
- Test: packages/cdd-engine/src/docs/judging/__tests__/criteria.test.ts

#### Consumes

**Spec anchor**

§D2

- 判据只看文档正文事实，不看是否被跟踪
- 形 ② = `fixed N > 0` 而本文档文本移动为 0
- 形 ① = 日志尾为空而本文档文本移动不为 0
- 文档线 completion 事实包不按提交判（`commits` 与 `FIX_ZERO_COMMITS` 只在非文档线）
- 非文档线保持组基线提交数

§D3

- 未提交的编辑与提交的编辑一个读数

§D5

- `dispatchBase` 只服务代码线（`CommitsCriterion` / `FIX_ZERO_COMMITS` / `groupCommits`）；文档线 completion 事实包不读提交、不读 `dispatchBase`

§D7

- 冻结块检查前提是 plan 线且冻结集非空；wave 线不执行冻结检查
- 冻结块的两版 =（本轮快照，当前正文）

§A2

- 跟踪与不跟踪的胶囊（含软观察）、判定与 `next:` 逐字节相等

§A3

- 未提交的编辑也看得见（`doc:` 移动不为 0；plan 线冻结 hard `contract-violation`）

§A4

- 两形静默在文档线上同基（两夹具都触）

§A10

- 冻结块检查在 plan 线上报 hard `contract-violation`；wave 线不执行

§Constraints

- 一律正文为基
- 不造新词
- 版本级（changeset 在任务 1）

**A symbol on the tree**

- `packages/cdd-engine/src/run/advance/lifecycle.ts#Lifecycle#committedWithoutReportOf` · `#completionFactsOf` · `#frozenViolationsOf` · `#frozenBlocksOf` · `#groupCommitsOf` · `#fixCountsOf` · `#touchedOf`
- `packages/cdd-engine/src/docs/judging/completion.ts#CompletionFacts` · `#DispositionsCriterion` · `#CommitsCriterion` · `FIX_ZERO_COMMITS`
- `packages/cdd-engine/src/run/advance/reads.ts#AdvanceReads#docGrowthOf` · `#docRevisionsOf`（任务 1 交付的快照基）
- `packages/cdd-engine/src/run/advance/__tests__/advance.test.ts` 的夹具、`packages/cdd-engine/src/run/advance/__tests__/reads.test.ts` 的生产链 `wired` booking 夹具与 `packages/cdd-engine/src/docs/judging/__tests__/criteria.test.ts`

**A prior task's delivery**

- 任务 1 交付的快照基读数：`docGrowthOf` / `docRevisionsOf` / `touchedDoc` 只读正文、`earlierBaseOf` 答快照坐标

#### Produces
- `Lifecycle#committedWithoutReportOf` 的文档线两形改读 growth 的文本移动（形 ①：日志尾空且移动 > 0；形 ②：移动 0 且 `fixed > 0`），非文档线仍读 `groupCommits`。
- `CompletionFacts#commits` 可空（`number | null`，文档线为 `null`）；`DispositionsCriterion` 的 `FIX_ZERO_COMMITS` 只在 `commits !== null && commits === 0` 出。
- 冻结块输出检查的两版来自任务 1 的 `docRevisionsOf`（plan 线 + 非空冻集时未提交也报 hard）。
- `reads.test.ts`（生产链 booking）的 A2 臂与 `advance.test.ts` / `criteria.test.ts` 的 A3 / A4 / A10 臂。

#### Steps
- `CompletionFacts#commits` 可空 — `packages/cdd-engine/src/docs/judging/completion.ts` 的 `CompletionFacts#commits` 类型改 `number | null`；`DispositionsCriterion` 的 `FIX_ZERO_COMMITS` 判 `facts.commits !== null && facts.commits === 0`；`CommitsCriterion` 只在非文档线被调用，`commits === null` 不得读成 0 —— 与 `groupBase === null` 走同一条已有的「未测基线」拒绝（不判「零提交」） — checkable: `rg -n 'commits: number|commits === 0|commits > 0' packages/cdd-engine/src/docs/judging/completion.ts` 每命中归入「类型 / 观察或拒绝条件」两类、无裸 `commits === 0` 漏判 null；`criteria.test.ts` 加臂：`commits: null` 时 `FIX_ZERO_COMMITS` 不出、`commits: 0` 时出，`CommitsCriterion` 在 `commits: null` 走未测基线拒绝而非零提交拒绝；`pnpm -C packages/cdd-engine exec vitest run src/docs/judging/__tests__/criteria.test.ts` 全绿
- `#completionFactsOf` 文档线不取提交 — 文档线（`TargetFaces.isDocShape(frame.type)`）不调 `#reads.groupBase(frame)`：`CompletionFacts#groupBase` 在文档线为 `null`、`commits` 填 `null` 且不调 `#reads.commits(...)`；`#book` 的 `groupCommits` 只在非文档线求值（`#groupCommitsOf` 在文档线不读 `groupBase`）；非文档线照旧读 `groupBase` 与 `commits(groupBase)` — checkable: 在 `packages/cdd-engine/src/run/advance/lifecycle.ts` 的 `#completionFactsOf` 方法体内 `rg -n 'isDocShape'` 命中至少一处（`rg` 限定到该方法体，不要求全文件其余命中都在该方法内）；A2 的软观察等式臂挂 `reads.test.ts` 的生产链 booking（与 Step 5 同一条臂，证明跟踪与不跟踪文档线夹具的软观察集合逐字节相等、`FIX_ZERO_COMMITS` 两边都不出）；`advance.test.ts` 新增夹具断言文档线的 completion / booking 不调 `commits` 与 `groupBase`，且事实包不含任何提交 sha；`pnpm -C packages/cdd-engine exec vitest run src/run/advance/__tests__/advance.test.ts` 全绿
- `committedWithoutReportOf` 文档线两形同基 — 文档线的树侧操作数改成本文档 growth 的文本移动：形 ①（日志尾空）判移动 > 0；形 ② 判移动 = 0 且 `fixed > 0`；非文档线仍读 `groupCommits` — checkable: `advance.test.ts` 的 A4 臂：空日志尾 + 本文档移动 > 0 在跟踪与不跟踪两夹具都触形 ①，`fixed N > 0` + 移动 0 在两夹具都触形 ②，wave 线形 ① 仍读组基线提交数；`pnpm -C packages/cdd-engine exec vitest run src/run/advance/__tests__/advance.test.ts` 全绿
- 冻结块检查接快照两版 — `#frozenViolationsOf` 的两版来自任务 1 的 `docRevisionsOf(frame, 快照坐标)`：plan 线且冻结集非空时，本轮快照与改后正文相比冻结块被改即报 hard `contract-violation`（未提交也报）；wave 线不执行（冻结集空、`planFreeze` 面为 false） — checkable: `advance.test.ts` 的 A10 臂：plan 线 + 已关闭 wave 行派生非空冻集，冻结块被改且未提交 → hard `contract-violation`；wave 线同改不报；`pnpm -C packages/cdd-engine exec vitest run src/run/advance/__tests__/advance.test.ts` 全绿
- A2 全量等式臂挂生产链 — 在 `reads.test.ts` 接线真实 `AdvanceReads` + `Lifecycle` 的 booking（同该文件的生产链 `wired` 夹具，不用 `advance.test.ts` 的全 stub `LifecycleReads`）：两个只差「文档是否被跟踪」的同一 temp 仓、同一轮同样的文档编辑，跑完整 booking（含软观察），胶囊（`doc:` 格、轮状态、软观察）、判定、`next:` 逐字节相等；`advance.test.ts` 的 stub 夹具不承载 A2 — checkable: `reads.test.ts` 的 A2 臂在跟踪夹具与 ignore 夹具各跑一遍并把两份 booking 读数（胶囊 / 判定 / `next:`）做逐字节相等断言；`pnpm -C packages/cdd-engine exec vitest run src/run/advance/__tests__/reads.test.ts src/run/advance/__tests__/advance.test.ts` 全绿
- 清理退役旧名注释 — `lifecycle.ts` 中提及 `GitClient.fileAt` / `diffOf` / `pathsSince` 等退役方法的注释清理，不留旧名 — checkable: `rg -n 'fileAt|diffOf|pathsSince|topLevel|PathDiff' packages/cdd-engine/src/run/advance/lifecycle.ts` 无输出
- 收尾跑满门禁 — checkable: `pnpm run validate` exit 0

#### Acceptance
形 ①（空日志尾 + 本文档移动 > 0）与形 ②（`fixed N > 0` + 移动 0）在文档线上跟踪与不跟踪两个夹具都触（A4），wave 线仍读组基线提交数；跟踪与不跟踪夹具的胶囊与判定逐字节相等、含软观察（`FIX_ZERO_COMMITS` 在文档线两边都不出）（A2，挂 `reads.test.ts` 生产链 booking）；未提交的文档编辑在 `doc:` 格实测不为 0，plan 线 + 非空冻集下冻结块被改（未提交）报 hard `contract-violation`、wave 线不报（A3 · A10）；`pnpm run validate` exit 0。

#### DependsOn
1

### Task 3: `simple-git` 退役（`GitClient` 走 `execa`）

#### Objective
`GitClient` 剩下的三条生产读（`isClean` · `head` · `commitsSince`）改走已有依赖 `execa`（`^10.2.1`），答案形状与 fail-open 边界不变（`isClean` boolean、非仓 false；`head` sha 或 null、非仓与无提交 null；`commitsSince` 列表、缺 base 或不可读空表），不新增三态返回；删掉任务 1 已无调用者的 `diffOf` · `pathsSince` · `fileAt` 与只被测试调用的 `topLevel`（`PathDiff` 类型随 `diffOf` 删）；`simple-git` 从 `packages/cdd-engine/package.json#dependencies` 移除并更新 `pnpm-lock.yaml`；`git.test.ts` 的夹具覆盖三条读的答案形状与边界（含今天没有的 `head` null 与 `commitsSince` 空表边界）。`env/paths/root.ts#RepoRoot.of` 的 `git rev-parse --show-toplevel` 仍在 `git.ts` 之外，不改。

#### Files
- Modify: packages/cdd-engine/src/env/vcs/git.ts
- Modify: packages/cdd-engine/package.json
- Modify: pnpm-lock.yaml
- Test: packages/cdd-engine/src/env/vcs/__tests__/git.test.ts

#### Consumes

**Spec anchor**

§Background

- 读面必须零 git 依赖（三条生产读仍从 git 取，但读面——正文 / slug / 摘要 / 漂移——不从 git 取）

§D6

- `diffOf` / `pathsSince` / `fileAt` 退役；`topLevel` 仅测试调用
- 三条生产读各是一条 git 命令：`isClean`（`git status --porcelain`）· `head`（`git rev-parse HEAD`）· `commitsSince`（`git log … base..HEAD`）
- 改走已有依赖 `execa`（`^10.2.1`）；`simple-git` 从 dependencies 移除
- 答案形状与 fail-open 边界不变（`isClean` boolean · `head` sha/null · `commitsSince` 列表）
- 不新增三态返回
- `GitClient` 保持唯一的 git 读接缝；`RepoRoot.of` 的仓库根解析在 `git.ts` 之外、本期不动

§A7

- 零 `simple-git` import；`dependencies` 有 `diff` 无 `simple-git`；三条读的答案形状与 fail-open 边界各有夹具

§Constraints

- 依赖表：去 `simple-git`；其余不动
- 版本级（changeset 在任务 1）

**A symbol on the tree**

- `packages/cdd-engine/src/env/vcs/git.ts#GitClient` · `#isClean` · `#head` · `#commitsSince` · `#topLevel` · `#diffOf` · `#pathsSince` · `#fileAt` · `PathDiff` · `GitCommit`
- `packages/cdd-engine/src/env/paths/root.ts#RepoRoot.of`（在 `git.ts` 之外，不改）
- `packages/cdd-engine/package.json#dependencies`（`simple-git` 行）· `pnpm-lock.yaml`
- `packages/cdd-engine/src/env/vcs/__tests__/git.test.ts` 的夹具

**A prior task's delivery**

- 任务 1 退掉了 `diffOf` / `pathsSince` / `fileAt` 的全部调用者（三处文档读数已改快照基）

#### Produces
- `packages/cdd-engine/src/env/vcs/git.ts#GitClient` 的三条读走 `execa`、无 `simple-git` import；`diffOf` · `pathsSince` · `fileAt` · `topLevel` · `PathDiff` 删除；`GitCommit` 保留（`commitsSince` 返回）。
- `packages/cdd-engine/package.json` 的 `dependencies` 无 `simple-git`；`pnpm-lock.yaml` 同步。
- `git.test.ts` 覆盖三条读的答案形状与 fail-open 边界。

#### Steps
- `GitClient` 三条读改 `execa` — 在 `packages/cdd-engine/src/env/vcs/git.ts` 用 `execa("git", [...])` 重写 `isClean`（`status --porcelain`：空输出 true；非仓 / 失败 false）· `head`（`rev-parse HEAD`：非仓与无提交 null）· `commitsSince`（`log … base..HEAD`：缺 base 或不可读 `[]`，正常解析出 sha + subject 列表）；异常全部 catch 不抛；删 `simple-git` import — checkable: `rg -n 'simple-git' packages/cdd-engine/src` 无输出；`rg -n 'execa' packages/cdd-engine/src/env/vcs/git.ts` 命中；`pnpm -C packages/cdd-engine exec vitest run src/env/vcs/__tests__/git.test.ts` 全绿
- 删除退役读法 — 删 `diffOf` · `pathsSince` · `fileAt` · `topLevel` 与 `PathDiff`（`GitCommit` 留）；删只属它们的私有面（`#diffOf` · `HUNK` 等）；报告列出调用者与旧名两侧计数：调用者计数为零（`reads.test.ts` 旧 stub 由任务 1 删除、`lifecycle.ts` 旧注释由任务 2 的清理步骤守），本写面（`git.ts`）旧名残留计数为零 — checkable: `rg -n 'diffOf|pathsSince|fileAt|topLevel|PathDiff' packages/cdd-engine/src/env/vcs/git.ts` 无输出（零旧名 reading 限定到本任务写面；`lifecycle.ts` 的旧名清理由任务 2 的 checkable 守）；`pnpm -C packages/cdd-engine exec tsc --noEmit -p .` 退出 0
- 卸依赖 — `packages/cdd-engine/package.json#dependencies` 删 `simple-git`；跑 `pnpm install` 更新 `pnpm-lock.yaml` — checkable: `rg -n 'simple-git' packages/cdd-engine/package.json` 无输出；`pnpm install --frozen-lockfile` 退出 0；`pnpm -C packages/cdd-engine exec vitest run src/env/vcs/__tests__/git.test.ts` 全绿
- 夹具补齐 — `git.test.ts` 覆盖 `isClean` 的 true/false/非仓 false，`head` 的 sha / 非仓 null / 无提交 null，`commitsSince` 的列表 / 缺 base 空表 / 不可读空表 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/env/vcs/__tests__/git.test.ts` 全绿；测试内无 `simple-git` import
- 收尾跑满门禁 — checkable: `pnpm run validate` exit 0

#### Acceptance
`packages/cdd-engine/src/**` 零 `simple-git` import、`packages/cdd-engine/package.json#dependencies` 无 `simple-git` 有 `diff`、`pnpm-lock.yaml` 同步且 `pnpm install --frozen-lockfile` 退出 0（A7）；三条读（`isClean` · `head` · `commitsSince`）的答案形状与 fail-open 边界各有夹具且不抛（A7）；本写面（`git.ts`）`diffOf` · `pathsSince` · `fileAt` · `topLevel` · `PathDiff` 不复存在（`lifecycle.ts` 的旧名注释由任务 2 清理）；`pnpm run validate` exit 0。

#### DependsOn
1

### Task 4: 本仓自己退出跟踪（第一个试验田）

#### Objective
把本仓（`Oscaner/skills`）自己做成规格 D4 的第一个消费仓：`.gitignore` 增一行 `docs/kairos/`，`git rm -r --cached docs/kairos` 把整树从 git 索引移除（文件留在磁盘、内容字节不动），一条 conventional commit 提交；然后验证引擎在「文档不被跟踪」的本仓上照常工作（`cdd check` · `cdd board` · `pnpm run validate`），并把第一手读数记进本轮报告；异常只登记 issue，不在本任务内改引擎。

#### Files
- Modify: .gitignore
- Other: docs/kairos/ — 仅从 git 索引整树移除（`git rm -r --cached`），文件字节不在写面

#### Consumes

**Spec anchor**

§D4

- 引擎不得向文档树写任何文件
- ignore 入口归消费者（`.gitignore` 里的 `docs/kairos/` 或 `.git/info/exclude`）
- `tree-clean` 语义不变

§A5

- 引擎不写文档树；`docs/kairos/**` 无写面

§Background

- 文档未跟踪时读数不得消失或恒为假，冻结检查也不得默默通过

§Constraints

- 不向文档树写

**A symbol on the tree**

- `.gitignore`（现有行 `.kairos` 等）· `docs/kairos/` 的现有跟踪集（`git ls-files docs/kairos`）
- `packages/cdd-engine/src/env/paths/doc-roots.ts#DOC_ROOT_SEGMENTS` · `#RECORD_ROOT_SEGMENT`（未跟踪后仍按文件系统读）
- `packages/cdd-engine/src/env/workspace/workspace.ts#WorkspaceRoot#ensure`（`.kairos/.gitignore` 的 keep-out 标记，不是文档根的）

**A prior task's delivery**

- 任务 2 与任务 3 的交付（快照基判据面与 `simple-git` 退役）—— 本任务在它们之后验证「文档不被跟踪时引擎照常工作」

#### Produces
- `.gitignore` 的一行 `docs/kairos/`。
- 索引里 `docs/kairos/**` 归零（`git ls-files docs/kairos` 空），磁盘文件仍在。
- 一条 conventional commit（只含这两类改动）。

#### Steps
- 加 ignore 行 — `.gitignore` 增一行 `docs/kairos/` — checkable: `rg -n '^docs/kairos/$' .gitignore` 命中一处；`git check-ignore -v --no-index docs/kairos/specs/2026-12-16-doc-snapshot-basis-design.md` 命中该行
- 整树移出索引 — `git rm -r --cached docs/kairos` — checkable: `git ls-files docs/kairos` 无输出；`test -f docs/kairos/specs/2026-12-16-doc-snapshot-basis-design.md` 为真（文件留盘）；`git status --porcelain` 非空且含 `docs/kairos/` 的暂存删除（`D  docs/kairos/…`）与未暂存的 `?? .gitignore`（此步应看到待提交的索引删除；clean 断言在 Step 3 提交之后）
- 提交 — 一条 conventional commit 提交（`.gitignore` + 索引删除） — checkable: `git show --stat HEAD` 含 `.gitignore` 与 `docs/kairos/` 的删除；`git status --porcelain` 空
- 验证引擎在未跟踪文档的本仓上照常工作 — checkable: `node packages/cdd-engine/src/bin.ts check --spec docs/kairos/specs/2026-12-16-doc-snapshot-basis-design.md` 退出 0（`cdd check: passed`）；`node packages/cdd-engine/src/bin.ts board --plan docs/kairos/plans/2026-12-16-doc-snapshot-basis.md` 输出含 `next:` 行；`pnpm run validate` 退出 0
- 记第一手读数 — 把本次试验读数（`git ls-files docs/kairos` 空 · 引擎命令照常 · 任何异常）写进本轮报告；异常登记 issue、不改引擎 — checkable: 报告里有该读数段；若登记了 issue，其号出现在报告内

#### Acceptance
`git ls-files docs/kairos` 空、`docs/kairos/specs/2026-12-16-doc-snapshot-basis-design.md` 仍在磁盘可读、`git status --porcelain` 空（由 `.gitignore` 的 `docs/kairos/` 一行罩住）；`cdd check --spec docs/kairos/specs/2026-12-16-doc-snapshot-basis-design.md` 退出 0、`cdd board --plan docs/kairos/plans/2026-12-16-doc-snapshot-basis.md` 输出 `next:` 行、`pnpm run validate` 退出 0；异常按「登记 issue、不改引擎」处置并记入本轮报告。

#### DependsOn
2,3

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-16 | 初稿：三任务两波 —— W1 {1} 快照 kind + `docTextDiffOf` + 三处快照基读数 + `diff` 依赖与 changeset；W2 {2,3} 判据面（两形静默 / completion 事实包 / 冻结块）与 `simple-git` 退役 | kang |
| v0.2 | 2026-12-16 | 评审回填：任务 1 补 `advance.test.ts` 假实现、形状自持、旧 stub 删除与当前侧过 `docBodyOf`；任务 2 补文档线 `groupBase` 与提交数零读、`CommitsCriterion` 的 null 语义、旧注释清理；任务 3 补旧名两侧计数；Constraints 加读面不改，Consumes 补 §Background / §D4 / §D5 其余不动 | kang |
| v0.3 | 2026-12-16 | 评审 2 回填：任务 1 增 `doc-body.ts#docBodyProjectionOf` 带行号映射投影入口并列入 Files 与 `grammar.test.ts`，`docTextDiffOf` 改收原文、A6 夹具取投影即自身的原文对，补当前文档不存在答空正文（计删除 / `touchedDoc` 真 / `docRevisionsOf` 当前侧空）与读取失败区分；任务 2 Step 2 的 `isDocShape` checkable 限定到 `#completionFactsOf` 方法体，旧注释清理守 `lifecycle.ts`；任务 3 零旧名 rg 收窄到 `git.ts` 写面 | kang |
| v0.4 | 2026-12-16 | 评审 3 回填：任务 1 `docTextDiffOf` 改只收两份已投影正文、行号由调用方经投影 `lineOf` 映回原文，四态先探 `World#exists` 定顺序，快照名做成 `snapshotNameOf(frame)` 纯读、`snapshotOf` 形状写明，写序先 brief 后快照并点名改写 `advance.test.ts` 两支断言、补正文首行 `---` 的 A8 夹具；任务 2 A2 全量等式臂改挂 `reads.test.ts` 生产链 booking、`reads.test.ts` 进 Files，stub 夹具不承载 A2 | kang |
| v0.5 | 2026-12-16 | 用户裁定追加 Task 4（本仓自己退出跟踪 —— 第一个试验田；DependsOn 2,3 → W3 {4}）：`.gitignore` 增一行 `docs/kairos/`、`git rm -r --cached docs/kairos`、引擎照常验证与第一手读数；异常只登记 issue、不改引擎 | kang |
| v0.6 | 2026-12-16 | 评审 4 回填：Task 4 Step 1 的 `git check-ignore` 加 `--no-index`（tracked 文件默认不报）；Step 2 的 `git status --porcelain` 改断言非空且含待提交的索引删除与未暂存 `.gitignore`，clean 断言只留 Step 3 与 Acceptance | kang |
