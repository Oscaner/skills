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
