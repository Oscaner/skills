# @oscaner-skills/cdd-engine

> 🔗 **Mirror 同步声明**：本文件（`README.zh-CN.md`）是英文源 [README.md](README.md) 的同步中文 **mirror**——顶层章节集合逐条一致，节点按位置一一对应；本文为对外宣讲面的中文口径，语义以英文源为准。**同步时间戳**：2026-12-24。

[English](README.md) | [中文](README.zh-CN.md)

`cdd` CLI——kairos `cdd-dev` 技能背后的任务运行器、文档与分支评审器、harness 派发器。以独立包发布，使引擎（`cdd`）可单独安装与驱动。

## 包定位

引擎掌管的是「一个阶段不该被指望记住」的那些机制：针对计划文件运行 CDD 工作流的 implement / review / fix 轮次，通过内嵌的 harness 注册表把每一轮派发给宿主 harness CLI，裁定该轮的终态判定、把它登记成记录，并依据证据而非子进程退出码推演下一个去向。它还读写 `base` 产物并渲染进度看板。它被 [kairos 插件](https://www.npmjs.com/package/@oscaner-skills/kairos)的 `cdd-dev` 技能消费，也可直接从终端使用。

## 安装

需要 Node.js `>= 24`（CLI 通过原生类型擦除直接运行其 TypeScript 入口）。

```bash
# 全局 CLI（提供 `cdd` 二进制）
npm install -g @oscaner-skills/cdd-engine

# 或作为依赖
npm install @oscaner-skills/cdd-engine
```

## CLI

全局选项：`--dry-run`——预览下一步派发及其期望的产物，对 repo 零写入、不消耗轮次（wave · branch · spec · plan 的工作命令与 init）。

| 子命令 | 用法 | 用途 |
|--------|------|------|
| `spec` | `cdd spec check <path>` · `cdd spec review <path>` · `cdd spec fix <path> [--reviews <path>]` · `cdd spec board <path>` · `cdd spec schema [target]` | 判定、评审、修复、看板渲染或脚手架一份 spec 文档 |
| `plan` | `cdd plan check <path>` · `cdd plan review <path>` · `cdd plan fix <path> [--reviews <path>]` · `cdd plan board <path>` · `cdd plan schema [target]` · `cdd plan base get <path>` · `cdd plan base set <path> --base <branch> --source <source> [--force]` | 判定、评审、修复、看板渲染或脚手架一份 plan 文档，并读写它的 `base.json` 产物 |
| `decision` | `cdd decision land <path>` · `cdd decision check <path>` · `cdd decision board <path>` · `cdd decision schema [target]` | 落定一条决策记录——先判定文档，再把它整文件的 digest 冻结进 `.kairos/decisions.json`——并读它的 check、board 或 schema 面 |
| `wave` | `cdd wave implement --tasks <ids> --plan <path>` · `cdd wave review [--tasks <ids>] --plan <path>` · `cdd wave fix [--tasks <ids>] --plan <path> [--reviews <path>]` | 在 wave 组上运行一个工作回合——implement、review 或 fix |
| `branch` | `cdd branch review --plan <path>` · `cdd branch fix --plan <path> --reviews <path>` | 在分支树上运行一个工作回合——review 或 fix |
| `prune` | `cdd prune` | 扫描过期文档与阶段工作区供退役（只读：无轮次、无锁、无记录、无删除选项） |
| `init` | `cdd init --harness=<claude\|pi> [--update] [--include-recommends]` | 为指定 harness 安装或更新 kairos 插件集（与 repo 无关，三流继承） |

用 `cdd <group> <leaf> --help` 查看某命令的完整选项列表（例如 `cdd wave review --help` 会点名 `--tasks` / `--plan` / `--cutover`）。`cdd --version` 打印已安装引擎的版本——与 `cdd --help` 一样，它在任何命令运行之前作答，在任何目录下都成立，包括不是仓库的目录。在终端里，若发布了更新的版本，它还会在版本行之后往 stderr 打一行，点名那个版本。设 `CDD_NO_UPDATE_CHECK=1` 可关掉这条提示。

### 评审判据

两个代码面与两个文档面各读它那个组选中的 type file，随 `kairos` 插件发布：代码面读 `kairos:cdd-code-review`（它的 entry 加 `types/wave.md` · `types/branch.md`），文档面读 `kairos:cdd-docs-review`。

| 分组 | 判据所在 |
|------------------|----------|
| `wave`、`branch`（节点形状） | 已装 `kairos:cdd-code-review` 的 `types/wave.md` · `types/branch.md` |
| `plan`（计划文档） | 已装 `kairos:cdd-docs-review` 的 `types/plan.md` |
| `spec`（spec 文档） | `types/spec.md` |

每份评审 prompt 只带目标类型与指向判据之家的指针，不带该类型的判据散文、它的校准、节点顺序与 lens 词——那几样住在该轮所派发程序的 type file 里（代码面是 `kairos:cdd-code-review`，文档面是 `kairos:cdd-docs-review`）；名字就是全部的选择器：轮次上下文的 `TARGET_TYPE` 格、type file 名与 procedure 的 type file 是同一个字符串，没有需要对齐的映射表。每份 type file 开头点名它服务的类型，于是版本不配对时读起来是「缺一份 type file」，而不是「文档通过了」。本包与 `@oscaner-skills/kairos` 同批升级：引擎新于已装插件时，评审面拿到的是程序指针与 type file 名，别的判据一样没有。

### 决策记录

`cdd decision land <path>` 判定一条 `decision` 文档，并把它的整文件 digest 写进 `.kairos/decisions.json`；`cdd decision check <path>` 把已落定的记录与账本比对，`cdd decision board <path>` 渲染该记录的冻结面。决策记录是有自己 schema 与骨架（`cdd decision schema --output skeleton <target>`）的 doc-type，没有评审或修复回合——`decision` 组没有 `review` 或 `fix` 叶子。文档根 `docs/kairos/` 与 `.kairos/` 都不进 git，所以冻结是同工作副本内的防误改，不是防篡改；在 tracked arm 上，git 自身就是背书。

### fix 的逐条处置


fix 轮逐条回答请求方 review 载体的 finding：每条 finding 一条处置，键取该 finding 在请求方载体 `findings` 数组里的一基序号（`"1"`、`"2"`、…），或它的 `summary` 原文，值为 `{ "status": "fixed" | "rejected", "reason"?: "…" }`（`rejected` 必须带理由）。该映射走本轮 work 载体的 `dispositions` 槽。一行只盖一条 finding：两条 finding 解到同一行——同一段 `summary`，或一条 `summary` 恰好拼成另一条的序号——则两条都不盖，判据拒收并点名那一对。槽缺失、键集与输入集不等、键不属于输入集、请求方载体不可读、`rejected` 缺理由——任一即判该轮失败。请求方 review 载体除在其 `notes` 追加裁定行外保持只读；其 `findings` 永不改写。

### 波内任务上限


一波至多三个任务（`MAX_TASKS_PER_WAVE`），形态是硬门，带两条具名拒绝：派生出的开放波宽于上限即 `wave-too-wide`，`--tasks` 点名多于上限即 `too-many-tasks`；两者都点名越界的任务 id。引擎绝不切块、截断或重排波次——修法在计划的形状：把多出的任务用 `DependsOn` 串成链，依赖层自然变窄。计划评审会把同一形状报成 `wave-width-at-most-three`，故缺陷在首次派发之前就可见。部分闭合的批次可能让派生 frontier 跨两层变宽；该形状吃到同一条 `wave-too-wide` 拒绝，而不是被悄悄裁剪。

### 每轮日志


三个派发动词（`implement` / `review` / `fix`）一律把子进程的 stdout 与 stderr 落进该轮自己的 append 日志文件——`.kairos/cdd/<slug>/logs/<stem>.log`——且从不回显到引擎自身的输出面。文件名取该轮的 report stem，故重派带 `-a{attempt}` 后缀，绝不覆盖首次 attempt 的日志。`--dry-run` 不派发，故不落日志。一轮自身被拒或被杀时，stderr 上那条 `CDD_BLOCKED` 行点名该轮的日志路径：诊断一轮只需打开一个文件，而不必从外部读 `ps`。pre-flight 拒绝（dirty tree · in-flight · doc-contract）不点名日志——那一轮根本没派发。

真正派发出去的一轮还会把交给子进程的 prompt 字节记到 `.kairos/cdd/<slug>/prompts/<stem>.md`，与它的 `logs/<stem>.log` 共用同一个 report stem。文件内容逐字节等于子进程收到的 prompt positional——没有标题、元信息或其他换行。同 stem 的记录已存在时，既有文件保留原字节，新记录落 `<stem>.<n>.md`（最小整数 n ≥ 2）。只有真正派发才写 prompt 记录：`--dry-run`、空 prompt、无宿主、门禁拒绝与 in-flight `held` 都不写、也不创建 `prompts/` 目录。写失败是 fail-open：派发照常继续，退出码、轮次记录与胶囊路由不变，不额外打印 stderr 行，而缺失的 prompt 文件也无法区分历史轮次与写失败。派发命令带宿主的会话抑制 flag——claude 用 `--no-session-persistence`、pi 用 `--no-session`——故派发出去的会话不在宿主 session store 留下 transcript。

### 复审收敛


收敛只由 findings 的档位决定——出现任一 blocker 就把线推回 fix 再重审，只有 warn 则修完即收口、不进重审，零 findings 即通过。


### 轮次判定

下一步由引擎而非编排器决定，且只依据证据决定：

- **每次派发都以判定收尾。** 即便被阻断或超时，轮次也会登记记录，所以“这一轮什么都没做”永远是显式记录，而非沉默的缺席。
- **完成与否按动词各自的判据裁定，绝不看子进程退出码。** `implement` 必须留下提交，`review` 必须留下能通过校验的 findings 载体，`fix` 必须回应请求里的每一条发现。
- **下一个去向是推演出来的，并连同其原因一起打印。** 每次运行以 `next:` 行收尾，紧接着是它的原因行，而 `cdd plan board <path>` 会把同一个判定渲染成进度看板。

## 迁移

文档身份即 front-matter 的 `slug:` 键。这退役了「按文件名推演文档身份」：属于 **major breaking** 变更，且**零双读**——旧键不再被读取，旧入口形也不再被接受。

- **board 入口改为文档路径**：`cdd spec board <path>` / `cdd plan board <path>` / `cdd decision board <path>` 以位置参取本组文档的路径，每个组渲染自己那份文档的看板。
- **分组以所取的文档命名**：退役的 `round` · `inspect` · `base` · `schema` 四个组名一并消失，旧形一律按 unknown command 失败：implement / review / fix 住在 `wave` 与 `branch`（两个作用域组）以及 `spec` / `plan`（两个文档组）里，`check` / `board` / `schema` 在三个文档组各有入口，`base` 并入 `plan`。
- **身份是声明出来的，不是推演出来的**：文档由 front-matter 所写的 `slug:` 定位，文件名不承载任何身份含义。旧路径键不再被读取（留着是惰性的，不报错）；plan 经「与它同 slug 的身份文档」解析——它计划的那份 spec——而 spec 或决策记录自身即链根。
- **按 run 的工作区随键走**：`.kairos/cdd/<slug>/` 目录以 plan 文档的 `slug:` 为键。遗留在旧键命名下的目录**不复用**——没有 run 会续用或迁移它。但报告会话的台账扫描仍会读其记录，故在不再需要那段历史时手动删除。

### 旧拼写的裁定 sidecar

fix 派发只从一个 sidecar 读编排者的裁定，其名字携带被评审那一轮的 cycle：`<line>-<op>-<n>.c<N>.rulings.md`，与被它回答的 review 载体同目录。这个 sidecar 是散文：引擎只回答它是否存在、路径在哪，对内容不持任何意见——不规定键集，不校验 schema，不比对 finding 归属。

按退役拼写写下的 sidecar——`<line>-<op>-<n>.rulings.json`，或紧邻的上一版引擎渲染的 `<line>-<op>-<n>.c<N>.rulings.json`——归不到任何 kind：名字语法的 `.json` 分支把它读成一个没有轮次坐标的 draft 茎，于是它什么都归因不上。但什么都不会停：它只以一条无名观察露面，fix 派发会印出 `INPUT_RULINGS: none`。不改名的 sidecar 因此再也不会被读到——那一轮就在没有它的情形下跑完。引擎从不移动、也不改写产物，故改名是你手工执行的一次性动作：

```sh
# 把两种退役拼写的 sidecar 都改到散文名 <line>-<op>-<n>.c<N>.rulings.md 上：
# 名字自带的 .c<N> 标签就是 <N>；没有标签时从旁边的终稿载体取。
find .kairos/cdd -mindepth 2 -maxdepth 2 -name '*.rulings.json' -type f | sort |
while IFS= read -r side; do
  target=""
  stem=${side%.rulings.json}
  case "$stem" in
    *.c[0-9]*) target="${stem}.rulings.md" ;;      # 上一版引擎自己的拼写
    *) dir=$(dirname "$stem"); base=$(basename "$stem")
       carrier=$(find "$dir" -maxdepth 1 -name "$base.c[0-9]*.json" \
         ! -name '*.rulings.json' | sort | head -n 1)
       [ -n "$carrier" ] && target="${carrier%.json}.rulings.md" ;;
  esac
  [ -n "$target" ] || continue
  [ -e "$target" ] && continue                    # 绝不覆盖已改名的 sidecar
  mv -n "$side" "$target"
done
```

两处列举都用 `find` 而不用 shell 的 glob，因为两种 shell 对「未匹配的 glob」处理相反：`bash` 与 `sh` 把它当字面量留着，而 `zsh`（macOS 的默认 shell）会因此中止整个循环。用 glob 的写法于是会从第一份「有退役拼写、旁边没有终稿载体」的 sidecar 起什么也不改，只多印一行滚过去就不再出现的报错。

**改名后必须复判。** 引擎不再把 sidecar 与任何东西比对，所以下游不会再告诉你它写的内容是否仍然成立。用 `--dry-run` 跑同一条派发，确认 `INPUT_RULINGS` 点名的是改名后的文件而不是 `none`，再把散文对着它回答的 findings 读一遍：内容对不对归编排器修，引擎只报路径。

## 开发说明

包位于 [Oscaner/skills](https://github.com/Oscaner/skills) monorepo 的 `packages/cdd-engine`（TypeScript，`tsc -p tsconfig.build.json` 发布构建，vitest 测试；测试与源码同地放置于 `src/**/__tests__/**/*.test.ts`）。

```bash
node packages/cdd-engine/src/bin.ts plan schema # 从工作树源面直接调用引擎（Node ≥22.18 原生类型剥离）
pnpm --filter @oscaner-skills/cdd-engine test       # 运行引擎测试套件
pnpm --filter @oscaner-skills/cdd-engine build      # tsc 构建发布产物 dist/bin.js
```

仓库开发期间引擎须从源面直调（`node packages/cdd-engine/src/bin.ts`）——绝不要经全局安装或链接，可能过期。仓库自身的约定（门禁、生成文件、提交纪律）见 [`AGENTS.md`](../../AGENTS.md)。

### i18n

交互消息由发布包 `dist/` 旁的 JSON 目录 `locales/<locale>.json` 加载——每个 locale 一份文件，每份都是把消息键映射到 ICU 消息串的 JSON 对象。loader 依自身模块 URL（`../../locales/`）解析根，因此在 `src/` 与 `dist/` 下都落在同一个包根目录上。

候选顺序：包自身的 `locales/` 根（当前仅一个候选）。根缺失或不可读时，loader 逐一报告尝试过的候选路径。

## 许可

MIT
