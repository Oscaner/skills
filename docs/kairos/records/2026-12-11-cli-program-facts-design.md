# 2026-12-11-cli-program-facts-design · CLI 的两个 program 事实（cdd --version 与任何目录可答的帮助）— 记录

> 判据只有一个来源：规格 `docs/kairos/specs/2026-12-11-cli-program-facts-design.md` 与计划 `docs/kairos/plans/2026-12-11-cli-program-facts.md`。本文件是交付的差异登记，不是第二套判据。

## 交付读数（截至波 2）

- **Task 1**（`296262b0` · 修复 `89607743`）：`ARGV_CHANNEL` 的 `version` 行（`--version` · `-V` · `scope: "program"`）· `VersionSource`（上溯三层读 `package.json#version`）· `CommandTreeBuilder` 的 `.version()` 三参（拼写、别名、help 行都从行派生）· `#normalizeExit` 的 `commander.version → 0` · afterAll 成员派生。
- **Task 2**（`e83947bc`）：`Boot#main` 第一句的判序短路面 —— ① 首位 `--help`/`-h`（无论尾随）→ ② 版本任意位置 → ③ 裸 `help` → ④ 无参数 → ⑤ 交回 parse，扫描在 `--` 处停止；帮助与无参数打 parse 面所走的那一次组装。
- **文档回填**（`60ac8ef8`）：规格 D4/D5/D6 与计划 Task 2 的句子改指 `outputHelp()` 捕获块与它的所有者；两份文档的变更史各到 v0.3。
- **结构回填**（本提交）：计划追加 Task 4 承载 `CommandTreeBuilder#programHelpText()` 的所有者收束（`DependsOn: 2`）。

## 差异登记

### Task 1 · `.version()` 的参数个数

```
delivered-as: 1
planned: 一参注册 —— `this.program.version(new VersionSource().current())`
built: 三参注册 —— `this.program.version(值, 从行派生的 flags, 行的 help)`；一参会让 commander 用它自己的 `-V, --version` 与 `output the version number`，正是 C2 禁止的第二种拼写
```

### Task 1 · 投影改动面的 rg 读数

```
delivered-as: 1
planned: `rg -n 'version' projection.ts` 命中两处（构造函数与跳过名单）
built: 十处命中 —— import · 三行注释 · `#NATIVE_PROGRAM_KEYS` 声明 · `versionRow` · 三参调用 · 另一行注释；两处意图落点都在十处之中，`checkable` 里那个数是计划的预测而不是命令的输出
```
