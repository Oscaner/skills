# 2026-12-11-cli-version-check-design · 版本提示（`cdd --version` 顺带问一次 latest）— 记录

> 判据只有一个来源：规格 `docs/kairos/specs/2026-12-11-cli-version-check-design.md` 与计划 `docs/kairos/plans/2026-12-11-cli-version-check.md`。本文件是交付的差异登记，不是第二套判据。

## 交付读数（截至波 1）

- **Task 1**（`0bd4c46d`）：`packages/cdd-engine/src/surface/commands/version-check.ts` —— `TransportAnswer` 闭值与 `VersionCheck` 判读层（失败归类唯一所有者 · 窄比较 · 预算 race）；`bin.ts` 四个 `BootSeams` 单元与缺省、`Boot#answerProgramFact` 转 async 并**先写版本后检查**、组合根按次闭包构造真传输（`fetch` + `AbortController`，界=同一 `updateBudgetMs`）；既有 boot 面臂与版本分支同波注入探针与 `stderrIsTTY: false`。
- **端点与比较语义回填**（`09c9f068`）：规格 v0.6 —— `/latest` 答的是清单（顶层 `version`）而非 packument；D6 的操作句改为「第一处不同的一段决定」。
- **判别输入与五类静默**（`b0ba8fa3`）：规格 v0.7 —— A2 / A3 写死正反两侧的版本对；D6 的静默枚举写成五类（相等 · 本地更新 · 预发布后缀 · build metadata 后缀 · 本地不可解析）。

## 差异登记

### Task 1 · 声明的写面与实际写面

```
delivered-as: 1
planned: 四条声明路径 —— version-check.ts · surface/index.ts · bin.ts · program-facts.test.ts
built: 五条 —— 另有 packages/cdd-engine/src/__tests__/slice-invariants.test.ts：新建的非 shell 模块必须进它的 NON_SHELL_MODULES 闭合名单，否则那一条守卫按壳集比对 CLI_COMMANDS 时会红。改动正确（守卫绿，33 条用例过），只是计划的 Files 没声明它
```

这条差额的落点在这里而不是追加任务：活已干完且正确，追加任务只会让一个已满足的验收再交一次。

### Task 2 · 反读句的覆盖范围

```
delivered-as: 2
planned: 删掉 A1–A5 或 A9 任一格注入的 hostEnv: {}，在导出 CDD_NO_UPDATE_CHECK=1 的宿主上那一格变红
built: A2 · A3 · A4 · A5 四格确实变红；A1 与 A9 不会 —— 它们的期望本来就是「探针零调用」，而一个被宿主关上的闸门正是零调用，两者在可观察结果上不可区分。反读句把这条不可区分写成了可区分
```

### Task 3 · 声明的写面与实际写面

```
delivered-as: 3
planned: 两条声明路径 —— packages/cdd-engine/README.md · .changeset/version-hint.md
built: 三条 —— 另有 packages/cdd-engine/README.zh-CN.md：仓库的语言政策要求双语 README 成对同步，上一期加进英文 README 的 cdd --version 句也缺在这一侧，波 3 的评审把它一次补齐。改得对，计划没声明它
```

两个块都已冻结，所以两条发现按差异登记，块的正文不回改。

## 收口读数

- **Task 2**（`45a8765c` · 修复 `e7fadd30`）：十一条臂 —— 非终端零外连 · 终端有更新 · 静默七格 · 有界且先写后查 · 失败矩阵与端点 · 开关 · 既有字节契约 · 闸门只认版本形态 · 两个缺省 · 开关只认 `1`；失败矩阵每格带 `probe.urls` 证据，证明答案路径被走过。
- **Task 3**（`14e94838` · 修复 `67339553`）：README 双语两句与 `minor` changeset；中文镜像同时补回上一期欠的 `cdd --version` 句。
- **分支终审**：两条 warn 都是冻结块上的差异（反读句的覆盖范围 · 中文镜像未声明），按纪律记录，块正文不回改。
- **收口**：`pnpm run validate` 退出 0；规格变更史到 v0.8（交付行）。
