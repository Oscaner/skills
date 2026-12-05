---
title: P54 — board 改版（读数面分层 · 相位表 · 被判决与被杀分开 · 卡点成段）
doc-type: phase-spec
date: 2026-12-05
slug: 2026-12-05-engine-doc-tooling-p54-design
program: 2026-10-10-engine-doc-tooling
author: "[human] · Claude Opus 5 (1M context)（kairos:cdd-design · grilling 十问落文档）"
---

## Design

board 是引擎的三个读数命令之一（另有 `base` 与 `schema`），它不改任何状态，回答的是运行状态那三问。它今天答不出，理由不是措辞：一个对每一行都印同一个回退值的列不是信息（相位 spec 自己的 `status:` 按 `P22`·`D75` 已退役，状态只该读章程 `## Phase inventory` 的两格），一个每行都从 W1 起算的波格是常数，一个截断在行尾的标题既不能纵向比对也不能被搜索，而「卡在哪」这一问今天没有**输出面** —— 原料就在载体里（载体内容与 severity），缺的只是一处印它的段。本相位把 board 从**记录的回声**改成**结论**：按读者分工、按三问分段、每格只有一个来源。

**一条核过的事实决定了整件事的边界**：今天没有任何 parser 读 board 的输出 —— 技能语料里只有一句话**提到** board 渲染什么（`cdd-plan/SKILL.md` 讲波层与 board 渲染的错位），没有一处**读它的输出**做判断；`cdd-dev` 读的是 implement / review / fix 的 `next:`，不是 board 的。所以三个契约行是**惯例**而不是契约 —— 形状该留，字节可改；也因此本相位不引入任何机器格式。

### 1. 读者与分层

#### 1.1 分工：契约行不动，人看的那片重做

- 三行机器面（`in-flight:` · `next:` · `reason:`）保留「前缀一词 + 一行」的形状：`next:` 的取值是 route 渲染，`reason:` 的取值是路由的理由词（这两者的取值与形状都不动），`in-flight:` 的取值是持有者句（形状不动，句内单元可增删）；只改它们周围的段 —— 三行的**在场**是下一条的事，不在这条里。
- 人看的那一片（相位行 / 轮次 token / artifact 行）按三问重做，判据是「扫一屏能不能答」，不是「记录是否完整」。
- **三行在两块板上都印，三档全印**：它们描述的是**树**（谁占着 · 一个下一跳 · 那个跳的理由词），不是某一行的读数，所以行族不随板变。节点板保持今天的位次（`in-flight:` 开事实块、`next:` 与 `reason:` 收在板尾）；程序板把三行一起印在它今天的 `next:` 位置上，次序 `in-flight:` · `next:` · `reason:`，其中 `in-flight:` 是树的持有者句。程序板的 `next:` 是程序终点字面（`done`，今天的字节不动），不是某个跳 —— 没有跳就没有理由词，所以它的 `reason:` 印那一处已经声明过的降级字面 `(none)`（`next:` 在无跳时印的同一个字），这一行在场是为了三行形状在两板上一致：读者按位置找它，不必记哪张板少一行。三行的在场与位次只在这里写一次，行族表逐档列一次。
- 契约行的形状之所以留：它是一个**惯例**，而惯例的价值在读者认得；它不是 parser 契约，所以内容可以改。

#### 1.2 验收轴：三问

- **跑到哪了** —— 由相位表的状态列与波进度答；一个未 Done 的相位要么在表里、要么在自己的 `planned` 行里，Done 的相位不进表，只被表尾那一行的 `done N` 计数覆盖 —— 明细读章程 `## Phase inventory` 的登记表（§2.3）。
- **卡在哪** —— 由 `stuck:` 段答；这一问今天没有输出面（原料在载体里：载体内容与 severity），`§4` 给它一个。
- **下一步是什么** —— 由 `next:` 行答，本相位不改它的取值。
- 三问按「有没有段」分成两类：**跑到哪了**与**下一步是什么**恒有段；**卡在哪**的段由事实决定 —— 没有卡点就没有 `stuck:` 段，而「没有卡点」由结论段的 `blockers:` 说出，不由缺段说出 —— 那一行有轮次且零条时印 `0`，一个轮次都没有时与相位行的 `findings` / `blockers` 同印 `—`（`0` 只对**有轮次**的行成立，这条通则只在 §2.5 写一次）；`blockers:` 与 `stuck:` 读同一行 —— **报告行**是唯一的选择器，只在 §4.1 定义一次，所以两处永远同源，不是「取到同一行时」才相等；报告行不是 `current:` 那一行时，结论段在读数后附行标签，一个数也能指认它是谁的（§1.3）。`standard` 及以上按「两段恒在 + 第三段按事实」计，不按「记录全在」计；`brief` 是显式降级，各档按哪张板印什么，以 §1.3 那一处定义为准。

#### 1.3 深度轴 `--detail`

- 一个新旗标 `--detail <brief|standard|full>`（默认 `standard`），一个轴一个名字：
  - `brief` —— 结论段是**一行**，拼法定死在这一处：`current: <短名 | —> · blockers: <§2.5 的 blockers 读数>`。**两格**各有来源：`current:` 取当前相位（它是**身份**，不承载读数），`blockers:` **逐字复用 §2.5 的 `blockers` 读数**、取 §4.1 那一处定义的**报告行** —— 那一格的字节域只在 §2.5 定义一次，这里不另给拼法；报告行有卡住的行时就是那一行，一行都没有时回退到 `current:` 那一行，所以 `brief` 不会在一棵卡住的树上印出「没有卡点」。报告行不是 `current:` 那一行时，读数后面附行标签（`blockers: 2 (overall)`），标签取值与 `stuck:` 的 `<row>` 同源（§4.1）；读数自己的字节按 §2.5 的分支 —— 有轮次且零条印 `0`、一个轮次都没有印 `—`（不是 `0`）、载体不可读印 `?`，与相位行的两格同一条通则；`next:` **不进结论段** —— 它只住它自己的契约行（`in-flight:` · `next:` · `reason:` 三行在两块板上都印，见 §1.1），所以 `brief` 的输出里 `next:` 恰好一行，一个人人有份的路由不会被印两遍。程序板再加表尾那一行 `done N · latest Pk`，节点板**不印 `done` 行** —— 它数的是章程两格皆 `✔` 的 Done 行，而节点板的行集里没有那一档。`current:` 在程序板上取**第一个未 Done 的相位**（报告行一个卡住的行都没有时回退到的就是这一行，见 §4.1；一个都没有时印 `—`），在节点板上就是被读的那份文档本身（`--plan` / `--spec <相位>` 都成立）；它是显式降级：行集由本节那张行族表定死 —— 哪一族在这一档出现、哪一族不出现只在表里说一次，这里不重述；这一档因此不答「跑到哪了」的明细；
  - `standard` —— `brief` 的全部，再加本档的段：两块板都先印**表头**（六格列名，§2.1）；程序板加**相位表**（相位行的轮次格在这里就印，段形按 §2.2 的 `<子行> <op> <cycle 数>`）；节点板加**本树那几行**（doc / wave / branch），其轮次列按 §2.5 印 cycle 段（`review 5 ✓` / `fix 5 (a3)`，节点板的行集里没有相位表）；artifact 只印**异常行**（`! misplaced` 连同它的两条续行 —— 今天的折叠默认面），健康轮与缺席 sidecar 都不印；
  - `full` —— `standard` 的全部，再加**全部观察行**（异常行与健康轮、缺席 sidecar 一并印），并按板加它装得下的 notes：**节点板**加 notes 的计数与正文（notes 挂在轮次 token 上，而 token 只在节点板展开），**程序板只加观察行**（相位行没有 token，notes 在那一层没有承载，见 §2.2 的四样不进表）；`full` 只加 notes 段与观察行，轮次的**主体**（op · cycle 数 · 判定）不因档位而变。
- 三档的**行集**按行族定死，一行的行族一份（表外没有第二个落点 —— `brief` 是「只保一屏」的那一档，`standard` 是默认面，`full` 是它在观察行上的展开）：

  | 行族 | `brief` | `standard` | `full` |
  | --- | --- | --- | --- |
  | 板头（`cdd board: <slug>`） | 印 | 印 | 印 |
  | 契约行（`in-flight:` · `next:` · `reason:`，两板） | 印 | 印 | 印 |
  | 结论段（`current:` · `blockers:`） | 印 | 印 | 印 |
  | `stuck:` 段（两板） | 不印 | 印 | 印 |
  | 表头（六格列名，两板） | 不印 | 印 | 印 |
  | 相位表（程序板，含 `unregistered` 行） | 不印 | 印：未 Done 的相位行与 `planned` 行 | 印 |
  | 节点板六列行（`overall` / `spec` / `plan` / `wave` / `branch`） | 不印 | 印 | 印 |
  | 事实块（`orphan` · `died:` · `blocked:` · refusal 行） | 不印 | 印 | 印 |
  | artifact 观察行 | 不印 | 只印异常行与它的两条续行 | 全部观察行 |
  | charter 行（程序板） | 不印 | 印 | 印 |
  | 图例 | 不印 | 印 | 印 |
  | 尾行 `done`（程序板独有 · 节点板不适用） | 印 | 印 | 印 |
  | 尾行 `missing:`（程序板独有 · 节点板不适用） | 不印 | 印 | 印 |

  `died:` 与 `blocked:` 两族因此落在 `standard` 就印的那一格：它们是「卡在哪」的一半，默认面看得见；`brief` 只留结论段那一个数，不印事实块。`in-flight:` 属契约行、不属事实块，所以它在 `brief` 也在场（两块板都印，§1.1） —— 事实块在本表里指 `orphan` · `died:` · `blocked:` · refusal 四种观察行。标着（程序板独有 · 节点板不适用）的两族在节点板上**不适用**，不是「不印」：`done` 与 `missing:` 数的都是章程 `## Phase inventory` 的登记表，而节点板的行集里没有那一档；`unregistered` 是相位表里的一行（§2.3 把它排在已登记行之后，按 rel 序），所以它归相位表那一族，不在节点板六列行里。
- `--notes` 与 `--artifacts` 退役（并入 `full`）。退役的理由与 D111 同源：散装布尔把「读者想看什么」变成读者必须记住的旗标，而深度是**一个**轴。
- `--plan` 与 `--spec` 不动 —— 它们选目标，不选深度，两者不共用一个轴。

### 2. 相位表

#### 2.1 形态：对齐的表

- 每个未 Done 的相位一行，列宽固定；**表头**一行 —— 六个英文列名 `phase` · `status` · `version/tasks/wave` · `rounds` · `findings` · `blockers` 定死在这一处（与 §2.5 的六列一一对应，不另立词，也不给第六个写法）。表头印出来是**六格对齐的列名**：一个名字占它那一列，格宽与列同，` · ` 只是本节行文里的分隔符、不进字节（一串 ` · ` 串起来的图例不是表头）。表头**在两块板上都印** —— `standard` 与 `full` 印、`brief` 不印（那一档没有表），这就是「常数不进表」唯一的落点；节点板六列行因此与相位表同吃这一行表头，`findings` 与 `blockers` 两格的数各有一个列名。行间可直接纵向比对（「哪几个相位评审最重」看得出来）。
- 今天那种「一行一句散文、标题截断在行尾」的形态退役：截断的散文既不能纵向比对，也不能被搜索。

#### 2.2 相位行的读数

- 相位行就是 §2.5 那套列里的一行，一格一列，不另立一套格：**行标签**（`P53`，读章程 `## Phase inventory` 登记行的 `#` 格，不派生；无登记行 → 印 `?`）· **状态**（章程 `Design spec` 与 `Implementation plan` 两格的读数按列序并排成 `✔/○`）· **版本 / 任务集 / 波**（相位行取波那一格，印 `wave <完成>/<总>` —— 两个数都是**任务口径**：`<完成>` 是该相位各 wave 行任务集里**已有通过轮**的任务条数，`<总>` 是这些任务集的成员总数（节点板 wave 行印的 `{1,2,3}` 因此有两个用途：它就是那个成员集，而它的大小就是这里的 `<总>`）；这一波的行有没有闭合不在这里回答，那由该 wave 行的状态格说（§2.5），两格不重叠 —— 一条被重开的波，它的任务仍可能条条都有通过轮）· **轮次**（按 `spec → plan → branch` 列序，每个子行印它自己的 op 段 —— 段形与单位只在 §2.5 定义一次，本行只多一个子行前缀：`spec review 1 ✓ · plan review 3 ✗`；`branch` 段只在该子行有轮次时出现、与 `blockers` 的取行集合同集；一个 cycle 一段，不按尝试展开）· **findings**（一格与 `轮次` **同集同序** —— 段是子行，按 `spec → plan → branch`，逐段是该子行全部轮的 graded findings 合计 —— `31/31`，该相位有 branch 轮时印三段 `31/31/14`，空段同样印 `—`）· **blockers**（一格）。相位行的状态格只装章程那两枚读数；分支的闭合格不另设格，它落在本板 branch 行自己的状态格（§2.5）。空段印 `—`：`轮次` 与 `findings` 的任一段没有读数（例如 spec 已写、plan 未开）就印 `—`（`spec review 1 ✓ · plan —` · `31/—`），`版本 / 任务集 / 波` 那一格在没有波时同样印 `—`（按 §2.5 的通则，这一格永远不省略），与 §2.3 的 `planned` 行同一个字、与 §4.2 的「缺位不印 0」同侧 —— 二选一之外没有第三种落笔（`plan 0` 把「没有 plan」说成一个零，`wave 0/0` 把「没有波」说成一个零）。
- 不进表的四样：`notes +M` 计数（child 自述条数，无决策价值；它的载体是轮次 token，而程序板不展开 token —— 这一层的去向见 §1.3 的 `full`）· 截断标题（章程的登记表是它的家）· `wave W1…`（每相位都从 W1 起，是常数而不是事实）· `title:` 这个词本身。
- `blockers` 取该相位行按 `spec → plan → branch` 列序**第一个有卡住那一轮的子行**（「卡住的那一轮」只在 §4.1 定义一处，与 `stuck:` 同一条规则）：review 轮给出该轮的阻断级条目数，`round-blocked` 的 fix 轮给出 `held by rulings`；三个子行都卡不住时，任一子行有轮次印 `0`、全无轮次印 `—`（`0` 只对**有轮次**的行成立，与同行的 `findings` 共用 §2.5 那一条通则）、任一子行载体不可读印 `?`。与 `stuck:` 段读同一子行、同一读数，两处只有一个数值。该值今天可得（`run/index.ts#Run.#roundOf` 拿的是完整 `RoundFinding[]`，只取了 `.length`），本相位把它按 `severity` 数出来而不是丢掉。

#### 2.3 只印未 Done 的相位

- 表的行集是**章程 `## Phase inventory` 的登记行与相位文档索引（`program:` 指向本 charter 的每份文档）的并集**，只印未 Done 的相位 —— 只由文档枚举时，「在册但没有文档」一个字节都出不来，§1.2 的「未 Done 的相位要么在表里、要么在自己的 `planned` 行里」也就落不了地。
- 行序：已登记的相位按**注册序**；有文档而无登记行的行（§2.4 的 `unregistered`）排在已登记的行之后、按 rel 序 —— 它没有 `#` 格，因此不参与注册序比较。
- 有登记行、树上没有这份文档的相位印一行 `planned`：短名取登记行的 `#` 格，状态印两枚（两格各自读数，逐格按 §2.4 —— `[Pending]` 与空不是一个字，逐格读数只在那里定义一次），其余**四格全印 `—`**（`版本 / 任务集 / 波` 这一格按 §2.5 的通则印 `—`、不省略 · `轮次` · `findings` · `blockers` —— 还没有轮次可数，而 `0` 会被读成「这一相位健康」；`findings` 与 `blockers` 对零轮次的行同印 `—`，正是 §2.5 那一条通则）。`missing` 优先（缺陷压过状态）：`planned` 只在两格都不写文件名（`[Pending]` / 空）时成立；格里有文件名而文件缺席的行只走 `missing:` 与它自己的状态读数，不叫 `planned`。
- 表尾一行 `done N · latest Pk`：`N` 是**章程 `## Phase inventory` 里两格皆 `✔` 的 Done 行**的条数，`latest Pk` 是这些行里注册序最后那一条的 `#` 格（hotfix 行是 Done 行，照样进这两格；`[Pending]` 行两格都不是 Done，不进）。这一行**不印区间**：Done 集合可以**有洞**（某相位被重开回 `[Pending]`、它之后的相位仍是 Done），区间在洞上没有来源，而且 `done 2 · P1…P3` 会被读成三条 —— 只给条数与最近一个身份，洞在内也成立。Done 集合**为空**时（一份刚注册、登记表里没有一条两格皆 `✔` 的行）这一行只印 `done 0` —— `·` 与 `latest Pk` 整段不出现（空集上 `latest Pk` 没有指称），而 `0` 就是「一条 Done 行都没有」这个读数；非空时维持上面的形。
- 理由：三问没有一问需要 Done 相位的轮次细节；跨全部相位的回顾读章程的登记表 —— 那才是那个问题的家。

#### 2.4 状态读章程格，两集合的差要能看见

- 相位枚举取**章程 `## Phase inventory` 的登记行与文档索引（`program:` 指向本 charter 的每份文档）的并集**（行序见 §2.3），**状态改读章程 `## Phase inventory` 的 `Design spec` 与 `Implementation plan` 两格**；相位 spec 自己的 `status:` 字段不再被读（该字段 P22·D75 已退役，今天每一行都是回退值）。
- **并集的两侧靠序数相认**：章程 `#` 格的数字与相位 slug 的 `-p<n>` 尾（允许 `-design` 后缀）互认 —— 这是本相位唯一允许的配对键。格里的文件名只用于 `missing` 的读数（「自称 Done 而文件不在树上」），不参与配对：按文件名认对应会让一份 `[Pending]` 的登记行连同它的文档同时落进 `planned` 与 `unregistered` 两行。于是 `[Pending]` 的登记行在有文档时**不**落 `unregistered`（按序数它就是同一行），而一份身份对不上任何登记行的文档才落 `unregistered`。
- 于是同一件事实只有一个来源：章程的登记格。代价明确接受 —— board 因此读**两份**文档（charter + 各相位 spec），而它已经在读后者。
- 三种形状各有落点，差集只收缺陷：**`planned`** —— 登记行在、树上没有这份文档：它进相位表（§2.3），不进差集（登记先于写作，这是正常未开状态）；**`unregistered`** —— 文档在树上、章程 `## Phase inventory` 的登记表**读得出来**而没有对应登记行（唯一无歧义的缺陷面）；**`missing`** —— 登记行两格里有文件名（`✔ Done（<文件> · <日期>）`）而那份文件不在树上，表尾印一行 `missing: P<n> (<file>)`，`<file>` 就是格里的那个名字。`missing` 优先于 `planned`：一格写了文件名而文件缺席的行不叫 `planned`（缺陷压过状态），它的状态读数照格里的字面印。
- **登记表读不出来时不判 `unregistered`**：`docs/identity/doc-parse.ts#OverallParser.#phaseRows` 在表头缺 `phase` 列或表缺行时给出空集，与一张空表不可分 —— 所以判据是「读得出来、该文档没有对应行」；读不出时四处缺字段只有 §4.2 第 2 项生效（状态列全 `?`、差集不印）。
- `[Pending]` 行与 hotfix 行都**不进差集**：`[Pending]` 是**这一步还没闭合**（文档可能已写、仍在评审），不是「文档还没写」—— 文档没有是 `planned` 那一格与 `missing` 的事；hotfix 行两格以 `✔ Done（hotfix` 起头，是章程 `## Phase inventory` 的登记约定承认的交付事实而不是文件名，既不进 `missing:` 也不被读成「有登记行无文档」。差集不隐藏：`missing` 与 `unregistered` 是两种不同的缺陷 —— 一个说登记行指的文件不在树上，一个说树上的文档没有登记。
- 状态格的读数不合成，一格两枚：两格按章程的列序（`Design spec` 在前、`Implementation plan` 在后）并排，中间一个 `/`。
- 逐格读数：格里是 `✔ Done（<文件名> · <日期>）` → `✔`；是 `[Pending]` → `○`；是空 → `?`（缺字段，不作判据）。
- 一格写了两个文件名 → 一行一项，逐项判，两枚读数仍按列序并排（一对多不是取第一个；这条一对多只在这里定义）。
- 任一格不可读 → 那一枚印 `?`；登记行缺失（`unregistered`，登记表读得出来而该文档没有对应行）→ 两枚都不印；登记表本身读不出来时 `unregistered` 不成立，按 §4.2 第 2 项整列印 `?`。

#### 2.5 节点板的行集 —— 与程序板同一套列语法

- 两张板共用**一套列**：**行标签** · **状态** · **版本 / 任务集 / 波** · **轮次** · **findings** · **blockers**。差的是行的来处（相位 vs 本树的文档与波），不是列的读法。
- **行标签**：程序板是相位短名；节点板是 `overall` / `spec` / `plan` / `wave W1` / `branch`。
- **状态**：相位行印章程两格的读数（与 §2.4 同一读法）；本树的 **wave 与 branch** 行印进度符号（`✔` / `▶` / `○`）—— 分支的闭合格就落在这里，不另设格；wave 行的这一格回答的是**这一波的行有没有闭合**（闭合 `✔` · 开着 `▶` · 未开 `○`），它的任务通过条数不在这里印 —— 那属于相位行的波那一格（§2.2），两格不重叠；**doc 行不派生这一格**（印 `—`）：「这一行跑到哪了」由 wave 行与 branch 行回答，doc 行回答的是「它被评审了几轮」，而今天能拿到的 `passed` 是「轮次完成了它的目标动作」，拿它喂 `✔` 正是 §3.3 要分开的那个双义。
- **版本 / 任务集 / 波**：一格按行种类取值 —— doc 行印登记的版本（`v0.8`），wave 行印它的任务集（`{1,2,3}`），相位行印 `wave <完成>/<总>`。波没有版本，硬塞一个版本位就是发明事实 —— 一格一个来源，**没有值就印 `—`，这一格永远不省略**：省略会让该行少一格，破坏 §2.1 承诺的行间纵向比对；而 `—` 只表示「这里没有值」，不发明零（与 §4.2 同侧）。
- **轮次**：单位只有一个 —— **轮（cycle）**。一格按声明的动词序印该子行的每个 op 一段：`op <该 op 的 cycle 数> [判定] [(a<n>)]`，判定与 `(a<n>)` 只描述该 op 的**最后一个 cycle** —— `review 5 ✓` 是这个 op 跑过五个 cycle、末次通过，`review 5 ✗` 是同五个 cycle、末次未通过，`fix 5 (a3)` 是这个 op 跑过五个 cycle 而末个 cycle 用了三次尝试，一次尝试就不带括注（`a1` 不出现）。一个 cycle 一段，不是一次尝试一段（#593 第 5 条抱怨的正是并列条目）；相位行的轮次格把同一套段按子行分开印（`spec` / `plan` / `branch`，见 §2.2），深度轴见 §1.3。
- **findings**：**按 `轮次` 的同集分段**（相位行 `spec → plan → branch`，见 §2.2；本板的行只有一个段），各段是该子行全部轮的 round 载体里 graded findings 的合计 —— 一段印一个数，不合成总数。逐段同一支判别式（与 §4.2 第 1 项同侧）：该段有任一载体读不到 → 印 `?`；**一个轮次都没有 → 印 `—`**；有轮次、全部可读且合计为零才印 `0`。这条「零轮次印 `—`、`0` 只对有轮次的行成立」的通则两格共用，下一格不重写。`notes` 的计数与正文都只在 `full` 出现（`standard` 与 `brief` 都不印），且只在本板上出现 —— 理由见 §1.3。
- **blockers**：这一格的字节域**只在这里定义一次** —— `<n | 0 | held by rulings | ? | —>`：该行**最后一次 review 轮**的载体里 `severity` 为阻断级的 findings 条数为 `n`（只有 review 轮判通过与否）；该行按 §4.1 卡住的那一轮是 `round-blocked` 的 fix 轮时印 `held by rulings`（该轮载体不产 findings，读数与 `stuck:` 段同值）；一次 review 轮都没有时，有别的轮次印 `0`、一个轮次都没有印 `—`（与上一格同一条通则）；载体不可读印 `?`。相位行取哪一个子行见 §2.2。与本板的 `stuck:` 段同读一条报告行（§4.1），那一行上两处只有一个数值；结论段的 `blockers:`（§1.3）读 §4.1 的**报告行** —— 有卡住的行时就是 `stuck:` 取到的那一行（这一格的读数原样搬过去），一行都没有时回退到 `current:` 那一行并读它的这一格；报告行不是 `current:` 那一行时，结论段在读数后附行标签。列名与结论段同拼法，正是为了它们是一个词一件事。
- **判定符号只在 review 族上出现，且由 findings 的严重度派生、不由 `targetAction` 判**：定义域是 `review` 与 `branch-review` 两个 op —— 该 op 最后一个 cycle 的载体里阻断级 findings 为零才是 `✓`，否则 `✗`；`implement` 与 `fix` 的段只印 `op <cycle 数>` 与尝试后缀，不印判定 —— 它们的载体不产 findings（§3.3），本相位不为它们发明一个假的判定。`RoundVerdict` 只有 `treeClean` 与 `targetAction` 两格，而 `targetAction` 是「本轮没有硬**违规**」（`run/advance/lifecycle.ts#Lifecycle.advance`），于是带阻断级 findings 的评审轮在它眼里仍是 `✓`；而结论在树上本就是派生的，不由任何一格读出。
- 同一个词在两块板上是同一个意思，而一个词只指一件事：`blockers` 只数卡点（本列与 §1.3 结论段同一读数），`blocked:` 只点判决不推进的轮次（§3.2 的树级那一行），两者不共用一个词；「两板只差行的来处」由此成立 —— 这是验收 `渲染 · 节点板列集` 在渲染侧的落点。

### 3. 轮次的语义

#### 3.1 被判决与被杀分开

- 轮次结束的七个 stop word 分成两族，一族一个词，**这个分法只住一处**：
  - `blocked:` —— `round-blocked` · `contract-violation`：轮次按规矩**判决**不推进，是被设计出来的结果，读者的反应是「继续」；
  - `died:` —— `child-exit` · `spawn-failure` · `over-budget` · `stalled` · `signal`：轮次**被中断**，读者的反应是「查」。
- `died:` 带恢复建议，`blocked:` 不带 —— 给一个正常流程附恢复建议，等于把判决说成事故。
- 建议住 words 层，形如 `cause → 一句话`，一张表一处：五个 died 词（`child-exit` · `spawn-failure` · `over-budget` · `stalled` · `signal`）各一句，`blocked:` 两词零建议。表是封闭的 —— `StopWord` 闭集里出现一个没有句子的词就是缺陷，而不是临时默写一句。
- 两族今天共用一个 `crashed:` 词、在 `crashed:` 行的同一行里并列出现，读者从词上分不出它属于哪一族（`CrashedRound` 只有 `op` / `cycle` / `attempt` / `cause` 四格，没有 severity）：这不是措辞问题，是**读者会被教成忽略整行**。

#### 3.2 每格点名它所属的行

- 树级观察的每一格带行标签：`wave W2 · fix 2` · `spec · fix 2` · `branch · review 1`。
- 两个投影不再共用一套编号：行内的判定符号只说本行 review 族最后一个 cycle，树级那段每格自己说清是谁的。今天 `spec` 行旁的 `fix 2` 可能是某个 wave 行的第 2 轮 fix —— 说谎的不是数字，是那个没有标签的列。
- 树级观察本身保留：它是**一个**事实（整棵树有几条），错的是它不说是谁的，所以不改成「只从本行派生」。
- 这一条落成两行：树级观察块拆成 `died:` 与 `blocked:` 各一行（§3.1 的两族各得一个词），各按 `(cycle, attempt)` 排序、每格带它所属的行标签。两行合起来仍是同一个事实块，不另立第二份推导；`crashed` 这个词连同它那一行一起退役。这两行属于 §1.3 行族表里的事实块，因此在 `standard` 就印 —— 它们是「卡在哪」的一半，不能被降级成只住 `full` 的附表；`brief` 不印（那一档只有结论段一个数）。

#### 3.3 计数语义

- `+N` 不再是轮次 token 的后缀：一个没有名字的数在读一遍之后仍然是零信息，所以数要有名字；而**具名**只住一处：`findings` 这一个词只出现在表头那一格（words 层的列名，§2.1 / §2.5 的第五列），**格内印裸数** —— 名字在一屏上出现一次，数在它下面那一列；`notes +M` 的计数不受影响（节点板的 `full` 下仍印，见下一条）。
- `notes +M` 的计数与正文都只在**节点板**的 `--detail full` 下印（`standard` 与 `brief` 都不印）；程序板上这一层没有承载 —— notes 挂在轮次 token 上，相位行没有 token，故程序板的 `full` 相对 `standard` 只多全部观察行（§1.3）。
- `✓` 不再兼表「完成」：完成用进度符号（`✔` / `▶` / `○`），判定用判定符号（`✓` / `✗`，只出现在 review 族的段上），图例逐符号说明 —— 今天 `✓+31` 里 31 是 findings 合计，而 `✓` 的含义是「轮次完成了它的目标动作」，两者被读成一个。
- fix 轮不产 findings 这件事在图例里说一次，不逐行解释：只有 fix 轮的行，`findings` 格因此印 `0`（有轮次、合计为零），不是 `—`（那是零轮次）。

### 4. 卡在哪

#### 4.1 `stuck:` 段

- 取该行**卡住的那一轮**：候选取两处 —— 该行最后一次 review 轮的载体里有阻断级 findings 时的那一轮，与该行最后一次 `round-blocked` 的 fix 轮；两处都在时取**更晚的那一个**：行内按 `(cycle, attempt, op)` 比 —— 同 cycle 同 attempt 上按**声明序** `review → branch-review → fix`，同一 cycle 的 fix 在 review 之后派发，所以同键上 fix 轮就是更晚的那一个，两个 op 的候选因此只有一个字节串。取到 review 轮 → 读它的载体，印一行 `stuck: <row> · <op> <cycle> · blockers <n>`（`<row>` 与 `<n>` 都是占位符，印出来的字节里只有英文词），下接至多三条续行 `  - <位置段> <摘要段>`（两段的拼法见下一条）；取到 fix 轮 → 印 `held by rulings` 而不印条数（该轮载体不产 findings）；两处都没有 → 段不印。`<row>` 按板取值：程序板是 `<短名>/<子行>`（`P55/plan`），节点板是子行本身（`overall` / `spec` / `plan` / `wave W1` / `branch`）—— 程序板先取相位、再取子行，行标签必须把两层都说出来，否则板面上这一行没有相位。
- **`stuck:` 取到的行就是报告行** —— `blockers:` 与 `stuck:` 都读它，这是本规格唯一的选择器，只在这里定义一次：取行时它就是「有卡住的那一轮的那一行」，一个卡住的行都没有时回退到 `current:` 那一行（程序板是第一个未 Done 的相位行、节点板是被读的文档本身），而 `stuck:` 段不印；`current:` 也不存在时（程序板全部相位 Done）报告行同样不存在 —— `blockers:` 印 `—`、`stuck:` 段不印。结论段（§1.3）读同一个报告行，所以两处永远同值；报告行不是 `current:` 那一行时结论段附行标签（`blockers: 2 (P55/plan)`）：一个数也要说得清是谁的。**「该行」永远是行内坐标**：不存在跨行最大，`(cycle, attempt)` 不跨行比较。节点板按 `overall → spec → plan → wave W1… → branch` 的显示序取**第一个卡住的行**，候选集是**显示序上全部带轮次的行**：`wave` 行有自己的轮次，它的载体键按任务集解析、`review` 轮的载体同样带 graded findings，所以它进候选集（§2.5 的 `blockers` 格对 wave 行照字节域读数 —— 把它排除，同一屏上这一格与 `stuck:` 就会报出两个值）；`overall` 行也进，因为 `cdd board --spec <相位>` 的首行就是它、它带自己的 `review` / `fix` 轮；两板取行是**同一句语义** —— 先取第一个卡住的行、再在该行内部取第一个卡住的子行，只换候选集的来处：程序板的候选集是**显示序上的全部相位行**（§2.3 的注册序，`unregistered` 的行排在已登记行之后），取第一个卡住的相位行，再在该行内部按 `spec → plan → branch` 取第一个卡住的子行 —— 卡点因此不会因为「先开的相位健康、后开的相位卡住」而落回 `current:`（那一屏上相位表里后一个相位的 `blockers` 格印着条数、而报告行印着前一个相位的 `0`，正是本规则要消灭的形状）；`current:` 只是回退时的那一行，不是搜索的边界。该行一个轮次都没有 → 段不印。
- 计数读 `RoundFinding.severity`，只数不清零；续行读载体自己的 `section` / `line` / `summary`，分两段拼：**位置段**是 `section`，`line` 有值时紧随 `:<n>`，**摘要段**是 `summary`，两段之间一个空格，冒号只属于 `line`、不单独出现。三支各有字节：位置与摘要都在 → `  - <section>:<line> <summary>`；缺位置（`section` 缺 · `line` 缺 · 两者都缺）→ 只印摘要 `  - <summary>`，冒号与它前面的半边一起消失；缺摘要 → 只印位置 `  - <section>[:<n>]`，行尾不留空格；两者都缺 → 这一行不出。
- 没有卡住的那一轮 → 该段不印（缺字段不是判据）。
- 这一段是本相位唯一的新事实源：它把已经在手的数据（载体内容 + severity）从「计数」变成「内容」。

#### 4.2 缺字段四处：读不到印 `?`，这一行不存在则留空

四处各有自己的字节：读不出来的印 `?`，这一行不存在的留空 —— 两个结论，不互相借用。

- **载体不可读** —— 该行的 `blockers`、`findings` 与 `notes` 计数都印 `?`；**不能印 0**，「读不到」与「零条」是两个结论 —— 「读不到」是路径空 · 不归主 · 摘要不匹配 · 解析失败四种，而读得到、只是 `findings` 与 `notes` 皆空的载体是零条，按 §2.5 印 `0`。
- **章程不可读 / 登记表解析不出** —— 状态列全印 `?`，并在 `stuck:` 位次上印一行说明；此时 §2.4 的 `unregistered` 不成立、差集不印 —— 「读不出登记表」与「表里没有这一行」是两个结论；不退回 spec 自己的 `status:`（退回就是第二个来源）。
- **登记行缺失**（`unregistered`，登记表读得出来而该文档没有对应行）—— 这一行不存在，所以**留空**：短名印 `?`（登记格读不到），状态两枚都不印（没有格可读）；行仍在相位枚举里、位次见 §2.3（「写了却没登记」由 §2.4 的差集呈现）。
- **一格两名**（一格写了两个文件名）—— 缺的是「一格一份」而不是读数：逐项判，两枚读数仍按列序并排（一对多只住 §2.4 那一条），所以它既不印 `?` 也不留空 —— 四处里只有这一处照样出读数。

### Acceptance criteria

- `渲染 · 深度轴` — `BoardDisplay` 由三档代替两个布尔；`--detail` 在 `declare.ts` 的 board 行声明，`--notes` 与 `--artifacts` 从其声明面退役；`--detail brief` 的输出不含相位表；brief 结论段按 §1.3 那一行的拼法逐格判（`current:` 有来源：程序板取第一个未 Done 的相位、一个都没有时印 `—`，节点板取被读文档本身；`blockers:` 取 §4.1 的**报告行**（有卡住的行时就是那一行，一行都没有时回退到 `current:` 那一行）、逐字复用 §2.5 的 `blockers` 读数，字节域只在 §2.5 定义，此处判它的三支 —— 载体不可读 → `blockers: ?`，有别的轮次而一次 review 轮都没有 → `blockers: 0`，报告行一个轮次都没有 → `blockers: —`（不是 `0`；节点板上就是一份零轮次的文档）；报告行不是 `current:` 那一行时读数后附行标签（臂：节点板上 `overall` 行卡住、被读文档健康 → `blockers: 2 (overall)`）；臂 = 节点板 `--detail standard` 印出本树那几行与 `stuck:` 段而不印相位表，程序板同一档印相位表与 `stuck:` 段，`--detail full` 在节点板上加 notes 的计数与正文、在程序板上相对 `standard` 只多全部观察行（notes 零出现），且 `--detail brief` 在一棵卡住的树上被整行判一次（结论段只有 `current:` 与 `blockers:` 两格同处一行，`next:` 不在这行里、它只以契约行的形式出现一次；两处读同一个报告行，所以 `blockers:` 与 `stuck:` 行的条数相等；报告行不是 `current:` 那一行时 `blockers:` 带行标签，读者仍能从这一行里指认那个数属于谁）。
- `渲染 · 三问` — `standard` 输出含两段恒在（状态与波进度、`next:`）与第三段按事实（有卡点才印 `stuck:` 段；没有卡点时该段零出现，卡点条数由结论段的 `blockers:` 说出 —— 那一行有轮次且零条印 `0`，一个轮次都没有印 `—`）；`brief` 是显式降级，行集按 §1.3 那张行族表判、且按板分开 —— 程序板只含板头、结论段、`in-flight:` / `next:` / `reason:` 三行契约面与表尾那一行 `done`，节点板只含板头、结论段与那三行契约面（`done` 行零出现，它的行集里没有那一档），两者都不印相位表、不印 `stuck:` 段、不印事实块与图例；三问各有一段由渲染夹具判，不由散文自述（臂：`--detail brief --plan` → `done` 零出现；`--detail brief --spec <charter>` → `done N · latest Pk` 出现；`--detail brief` 的每一次调用里以 `next:` 开头的行恰好一行、`in-flight:` 与 `reason:` 各在场（结论段不再印 `next:`），且两块板各自成立 —— 程序板的 `next:` 是程序终点字面 `done`、`reason:` 是 `(none)`，节点板两行都取树的 route 值、没有下一跳时同印 `(none)`，而 `died:` / `blocked:` / `orphan` 零出现 —— 同一棵树 `--detail standard` 上事实块在场、两族的行各按 §3.2 印；同一棵健康树（无阻断级 findings）`--detail standard` → 状态与波进度、`next:` 两段在场而 `stuck:` 零出现；同一棵树的结论段 `blockers:` 判三支（各自点名是哪张板）：没有卡住的行时报告行就是 `current:` 那一行，节点板取被读文档那一行、有轮次且零条 → `blockers: 0`，一份零轮次的文档 → `blockers: —`（不是 `0`），程序板没有卡住的行时报告行回退到第一个未 Done 的相位行、该行零轮次 → `blockers: —`；**`overall` 行卡住而被读文档健康**（报告行不是 `current:` 那一行）→ `blockers:` 带行标签（`blockers: 2 (overall)`）且 `stuck:` 段印 `overall`，两个读数同一条数；一棵评审刚交回阻断级 findings、fix 未开的树 → 结论段 `blockers:` 等于 `stuck:` 行的条数，而末轮 `targetAction` 仍为 true（夹具不按 `targetAction` 造）；最后一次 `round-blocked` 的是 fix 轮 → 两处同为 `held by rulings`）。
- `渲染 · 表` — 未 Done 的相位一行一个、列宽固定；行集是章程登记行与相位文档索引的并集，行序按 §2.3（已登记的按注册序，`unregistered` 的行排在其后按 rel 序，一条规则一条臂）；Done 的相位不进表，只被表尾那一行的 `done N` 计数覆盖（明细读章程 `## Phase inventory` 的登记表），那行同时给出条数与最近一个的身份。并集两侧靠序数（`#` 数字 ↔ slug 的 `-p<n>` 尾）相认；臂 = 一份 `[Pending]` 登记行 + 该相位的 spec 在树上 → 一行、无 `unregistered`，而一份身份对不上任何登记行的文档落 `unregistered`；表头臂 = 两块板上 `--detail standard` 与 `--detail full` 都印一行表头，六格逐格为 `phase` / `status` / `version/tasks/wave` / `rounds` / `findings` / `blockers`、每格占它那一列（不是一行 ` · ` 串起来的图例），`--detail brief` 上表头零出现。
- `渲染 · 相位行` — 相位行就是节点板那套列的一行、不另立一套格；表里不出现 notes 计数、不出现 `title:`、不出现 `wave W…` 字面；短名读章程登记行的 `#` 格（两臂：有登记行印 `P<n>` / 无登记行印 `?`）；`轮次` 一格按 `spec → plan → branch` 列序、每个子行印该子行自己的 op 段（形态与单位见 §2.5），`branch` 子行没有轮次就不出那一段（臂：`spec review 1 ✓ · plan review 3 ✗` / 同一相位有 branch 轮 → `spec review 1 ✓ · plan review 3 ✗ · branch review 1 ✓`），一个 cycle 一段、不按尝试展开；`findings` 一格与 `轮次` **同集同序**（`31/31`；该相位有 branch 轮时印三段 `31/31/14`；空段印 `—`）；`blockers` 一格取该相位行按 `spec → plan → branch` 第一个卡住的子行（review 轮为该轮载体里阻断级条目数，fix 轮判决时与 `stuck:` 段同为 `held by rulings`），与 `stuck:` 段读同一子行；空段印 `—`（臂：只有 spec 文档、plan 未开 → `spec review 1 ✓ · plan —` · `31/—` · `版本 / 任务集 / 波` 那一格印 `—`，不印 `plan 0` 也不印 `wave 0/0`、四格一格不少；分支子行最后一个 review cycle 未通过而 spec 与 plan 两子行的末轮都通过 → `轮次` 与 `findings` 都印三段（`spec review 1 ✓ · plan review 1 ✓ · branch review 3 ✗` · `31/31/14`），`blockers` 那个数在行内查得到出处）；`版本 / 任务集 / 波` 这一格按任务口径判（臂：一份相位 plan 两个波 —— W1 的任务集 `{1,2}` 两条都已有通过轮、而该波末轮以 `✗` 结束，W2 的任务集 `{3}` 未开 → 那一格逐字为 `wave 2/3`，同一屏上 W1 行的状态格仍印 `▶`、W2 行印 `○`，两格不重叠 —— 行闭合不影响这一格的两个数）。
- `事实 · 状态来源` — 相位状态取自章程 `ChainPhase` 的 `Design spec` 与 `Implementation plan` 两格（`doc-parse.ts#ChainPhase`），不读相位 spec 自己的 `status:`；两枚读数按列序用 `/` 并排、不合成，任一格不可读时那一枚为 `?`；逐格读数各一臂（Done 字面 → `✔` · `[Pending]` → `○` · 空 → `?` · 一格两名逐项判），并排再有两臂（`✔/○` · `○/○`）。
- `渲染 · 节点板列集` — 两板一套列（行标签 · 状态 · 版本 / 任务集 / 波 · 轮次 · findings · blockers），两板都要印那一行表头（六格列名，§2.1），节点板上 `findings` 与 `blockers` 两格因此各有列名 —— 名字由表头那一格承担，**格内是裸数**；相位行是这套列里的行，逐格读数见 §2.2；状态格按行种类取值（相位行印章程两枚，wave 与 branch 行印进度符号、分支的闭合格也在这一格，doc 行印 `—` 不派生）；相位行的状态格只装章程两枚，不装闭合格（臂：branch 已闭合而章程两格为 `✔/○` 时，相位行状态格仍是两枚，`▶` 只出现在 branch 行）；wave 行的版本位印任务集而不印版本；`blockers` 与 `stuck:` 读同一条报告行（§4.1）、两处只有一个数值（臂：评审刚交回 2 条阻断级 findings 而 fix 未开 → `blockers` 格 `2` 且 `stuck:` 印同数 / review 轮零阻断 → `blockers` 格 `0` 且 `stuck:` 零出现 / fix 轮 `round-blocked` → `held by rulings` / 一行一个轮次都没有 → `—` / 载体不可读 → `?`）；节点板的取行集合是显示序上全部带轮次的行 `overall → spec → plan → wave W1… → branch`、`wave` 行进（臂：`wave W3` 的 review 轮交回 2 条阻断级 findings 而 `spec` / `plan` / `branch` 健康 → `stuck:` 印 `wave W3`，该 wave 行的 `blockers` 格、结论段的读数与它同值；只有 `overall` 行卡住 → `stuck:` 印 `overall`，`overall` 行自己的 `blockers` 格与它同源同值，结论段的 `blockers:` 读同一个报告行（§4.1）因而同值、并附行标签 `(overall)` —— 不是被读文档那一行的读数）。
- `事实 · 两集合差` — 三种形状各有自己的呈现、都能在夹具里被造出来：有登记行无文档由相位表的一行（`planned`）说出，有文档无登记行由 `unregistered` 说出，登记行有名而文件不在树上由 `missing:` 说出。臂：① 一条两格 `[Pending]` 的登记行 + 树上没有对应文档 → 该相位在相位表里印一行（短名取 `#` 格、状态 `○/○`、`版本 / 任务集 / 波` · `轮次` · `findings` · `blockers` 四格全 `—`），`done N` 不计它，表尾不出现 `missing:`；② 同一夹具去掉登记行 → 该行短名印 `?`、状态两枚都不印、进 `unregistered` 并排在已登记行之后；③ 两格 `[Pending]` 的行**无论文档是否在树上**都不进差集；④ hotfix 行不进 `missing:`；⑤ 一条登记行有名而文档缺席时出现 `missing: P<n> (<那个名字>)` 且 N 与 `latest Pk` 取自章程 Done 行；⑥ 一份 `[Pending]` 登记行 + 该相位的 spec 在树上 → 相位表里仍是一行、无 `unregistered`（并集两侧靠序数相认）；⑦ 一条 `Design spec = ✔ Done（<file> · <date>）` + `Implementation plan = [Pending]`、而 `<file>` 已缺席的登记行 → 只走 `missing:` 与状态 `✔/○`，不叫 `planned`；⑧ 一条 `Design spec = [Pending]` + `Implementation plan` 空着的 `planned` 登记行 → 状态 `○/?`（空按 §2.4 印 `?`，不因「未闭合」落到 `○`）；⑨ 一份刚注册、`## Phase inventory` 每行两格都是 `[Pending]` 的章程（Done 集合为空）→ 表尾逐字为 `done 0`，不带 `·`、不带 `latest Pk`（空集上那一段没有指称）；⑩ P2 被重开回 `[Pending]` 而 P1 与 P3 两格仍 `✔`（Done 集合有洞）→ 表尾为 `done 2 · latest P3`：只有条数与最近一个身份、没有区间（区间在洞上会把两条读成三条）；一格两名的行逐项判后两枚仍按列序并排。
- `事实 · died 与 blocked` — 七个 stop word 的两族分法只住在一处（族判据与 `run/ledger/ledger.ts#Ledger.crashedOf` 同住一处），两族各有一个词；`crashed` 这个字不再出现在 board 的输出里；臂 = 两族混合的台账在默认档 `--detail standard` 上印两行（`died:` 与 `blocked:` 各一行、各按 `(cycle, attempt)` 排序、每格带行标签），`crashed` 零出现；同一棵树 `--detail brief` 上两行零出现（那一档只有结论段一个数），`--detail full` 上同样在场。
- `渲染 · died 带建议` — 五个 died 词（`child-exit` · `spawn-failure` · `over-budget` · `stalled` · `signal`）各有一句恢复建议；`blocked:` 两词同一条零建议臂；建议的家只在 words 层一处。
- `渲染 · 每格点名` — 树级每格含行标签，行内 token 不含别行的轮次；臂 = 同一 `op` 与 `cycle` 在两个不同行上各有一条时，两格可分辨。
- `渲染 · 计数` — `findings` 这一个列名只住一处（words 层的表头格）、格内印裸数，`notes` 不在 `standard` 出现；图例里说一次 fix 轮不产 findings；臂 = 一行的某一载体不可读时那一枚 `findings` 印 `?` 而不是 `0`；有轮次、全部可读且合计为零才印 `0`；一个轮次都没有的行 `findings` 与 `blockers` 两格同印 `—`（零轮次不是零条）；`findings` 与 `blockers` 是两个读数（前者按 `轮次` 的同集分段、逐段数该子行全部轮的 graded findings，后者只数最后一次 review 轮载体的 `severity: "blocker"`），臂 = 一个载体含一条 blocker 与两条 warn → `findings` 格 `3`、`blockers` 格 `1`。
- `渲染 · stuck` — 行内卡住的那一轮印条数与至多三条摘要（fix 轮 `round-blocked` 时印 `held by rulings`）；没有卡住的那一轮 → 该段整体不印；缺 `section` / `line` / `summary` 时三支字节各一臂（§4.1）：缺位置（`section` 缺 · `line` 缺 · 两者都缺）只印摘要、缺摘要只印位置、两者都缺则续行不出；取行规则两条各有一臂（节点板按 `overall → spec → plan → wave W1… → branch` 取第一个卡住的行 / 程序板按 §2.3 的显示序在**全部相位行**里取第一个卡住的相位行、再在该行内部按 `spec → plan → branch` 取第一个卡住的子行，与 §4.1 同一规则），且 `(cycle, attempt)` 不跨行比较；跨相位另有一臂：P54 两格 `[Pending]` 而其 spec / plan 的轮次全 `✓`、P55 两格 `[Pending]` 且 P55/plan 末轮 review 交回 2 条阻断级 findings → `stuck: P55/plan · review <n> · blockers 2`、结论段 `blockers: 2 (P55/plan)`、相位表 P55 行的 `blockers` 格同为 `2`（前一个相位健康不吞掉后一个相位的卡点，也不把报告行按回 `current:`）；触发规则另有一臂：评审刚交回 2 条阻断级 findings 而 fix 未开的树 → `blockers` 格 `2` 与 `stuck: <row> · review <n> · blockers 2`（该轮 `targetAction` 仍为 true，夹具不按 `targetAction` 造）；两处候选都在时取更晚那一臂（同键）：同 cycle 同 attempt 上一条阻断级 review 轮与一次 `round-blocked` 的 fix 轮并列 → 按 `(cycle, attempt, op)` 的声明序 fix 更晚 → `held by rulings` 胜出（不印 `blockers 2`）；行标签按板取值（臂：程序板是 `<短名>/<子行>`（`P55/plan`），节点板是子行本身（`plan`）；同一 `op` 与 `cycle` 在两个不同相位上各有一条时两行可分辨）。
- `渲染 · 缺字段印 ?` — 载体不可读印 `?` 而不是 `0`（两臂：可读 / 不可读）；章程不可读时状态列全 `?`、`stuck:` 位次印说明行、不退回 spec 自己的 `status:`，且 `unregistered` 零出现（臂：表头缺 `phase` 列的章程 + 一份相位文档 → 状态列全 `?`、`unregistered` 零出现）；无登记行时短名印 `?`、状态两枚都不印。
- `边界 · 零机器格式` — 全相位不新增 `--output json` 或任何机器面；board 的读者仍是人，理由写进规格而不是注释。
- `文档 · 消费面同步` — `--detail` 与两个退役旗标在声明面、README 与测试三处落点同批同步：① 两份 cdd-engine README（EN 与 zh）的 board usage 表行加上 `--detail <brief|standard|full>`，并同批重锚 `presentation-surface.test.ts#BOARD_USAGE_PINS` 的完全锚定正则（两个退役旗标在那两行本就没有，不必去改）；② 两个退役旗标（`--notes` / `--artifacts`）的退役落在声明面与闭包 —— `declare.ts#ARGV_CHANNEL` 与 `channel-closure.guard.test.ts` 的**第 1 腿**（命令行 × 通道行的闭包）：它的两条断言就是这一对的闭合（每个声明的键在通道里有行 · 每个非 program 通道行被某个命令声明 —— 两条合起来即孤儿检查，删一侧必红）；同文件另三腿读 `HOSTS` / `DISPATCH` / `REFS` / `PIPELINE_NEXT`，与这两个旗标无关，不必去改；③ 引擎侧 `surface/commands/__tests__/commands.test.ts` 的 display 断言与 `surface/render/__tests__/render.test.ts` 既有四条 `--notes` / `--artifacts` 臂按新三档改锚（note 的计数与正文都只在 `full` 出现、`standard` 与 `brief` 都不印 · 健康轮只在 `full` 下印（`prints the healthy round only under --artifacts`）· 缺席 sidecar 只在 `full` 下印（`prints an absent sidecar only under --artifacts`）· 无轮次的树上 `standard` 与 `full` 印同一个面（`prints no artifact row on a tree with no observation, switch or no switch`）），并点名「异常轮默认就印」那条臂（`prints an anomalous round by default, both continuation rows at the frozen bytes`）改锚到 `standard`，与 `full` 的全部观察行成对比。`--detail` 的三处（declare 声明 · README · 测试断言）同批落地。
- `测试 · fixture 对` — #593 的**五条**各有违反臂与邻臂（第 6 条「未提交的工作树版本标记」不在本相位范围：三问里没有一问需要它，而它要引入一次 git 读；该条在 issue 收口时留档，不由本相位交付）；`crashed:` 行里两族并列出现、词上无法区分，所以每条臂都靠自有夹具 —— 树上的行只是人手读的样本，不能当断言面（D101）。判定符号只出现在 review 族的段上（`implement` 与 `fix` 的段只印 cycle 数与尝试后缀），且第 5 条「重试归并」的字节在这里判：一个 op 跑过两个 cycle、末个 cycle 三次尝试 → 轮次格只有一段 `fix 2 (a3)`（不是三次尝试各占一段的并列条目）；邻臂 = 末个 cycle 两次尝试 → `fix 2 (a2)`，一次尝试不带括注（`fix 2`）；判定臂 = 同一行两个 review cycle、末次通过 → `review 2 ✓`、末次未通过 → `review 2 ✗`，而同一行的 `fix` 段在同一次调用里不带判定符号。`--detail full` 在两板上都额外加全部观察行，而 notes 的**计数与正文**只在节点板上加（程序板没有承载，见 §1.3），`standard` 与 `brief` 都不印 notes。

## Rejected approaches

- **逐条修词**（不重做行集与列集，只在现有行内照 #593 的建议逐条改词）—— 被拒的是这条路本身：表里占位的是常数与截断散文，改词不减少行数、密度不变。而 #593 的六条里有两条是结构性建议，本相位**采纳但换承载** —— 第 1 条「`crashed:` 拆成两行」落进 §3.1 / §3.2 的 `died:` / `blocked:` 两行，第 5 条「重试归并」落进 §2.5 的轮次格（单位是 cycle、一个 cycle 一段，段内给该 op 的 cycle 数与末个 cycle 的尝试数 `fix 5 (a3)`，不再一次尝试一段）；两条都不在原行内改词；第 6 条「未提交的工作树版本标记」不在范围（验收 `测试 · fixture 对` 已写明五条与第六条的去处）。一条被拒绝的路，它的死因必须是它真正的死因。
- **分层折叠 + 新开关**（默认一屏、`--all` 展开）—— 方向与 D111 相反：把「读者想看什么」变成需要记住的旗标，而 P50 刚以「一棵没有读者的旗标要删，不是要接线」退役了 `--round`。
- **统一按机器可解析重做** —— 人读的那一片会更难读；且今天零 parser，为一个不存在的读者设计格式，就是发明一个读者。分工而不统一才是本相位的选择。
- **相位表按状态分组**（Done 一段 · 进行中一段）—— 密度最高但跨相位比对消失，「哪几个相位评审最重」看不出来。
- **`--format json` 给未来读者留门** —— 见上，等有读者再加；那时格式的形状由那个读者定。
- **树级观察改为只从本行派生** —— 会丢掉「整棵树有几条」这个真实事实；错的是缺标签，不是这个事实的存在。

## Constraints

- 不改 ledger 的持久化 schema；`CrashedRound` 可加非持久字段（行标签与族），账本文件字节不动。
- 不改三行契约行的前缀词，也不改 `next:` / `reason:` 的取值（`next:` 的取值是 route 渲染、`reason:` 的是路由的理由词，两者都是引擎的 route 词）；没有下一跳时两行同印那一处已声明的降级字面 `(none)`，不新增词 —— 三行在两块板上都印是**在场**问题，不是取值问题。
- 显示面只**新增一个**旗标（`--detail`），其余为退役；一个轴一个名字。
- 一条事实一个来源：状态只读章程格；短名只读章程登记行的 `#` 格；`findings` 的名字只住 words 层。
- 不新增机械门、不新增文档字段；本相位不判散文，只判结构。
- 引擎输出英文，spec 与 plan 中文，README 双语三处同批同步。
- 引擎测试全绿作证；被重锚的旧断言按新形状改，不删除断言本身。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-05 | 初稿：grilling 十问的落笔（分工 · 三问轴 · 深度轴 · 表形态 · 五格 · 只印未 Done · 状态读章程格 · died/blocked 分族 · 每格点名 · 计数语义 · stuck 段） | [human] · Claude Opus 5（kairos:cdd-spec-writer · 2026-12-05） |
| v0.2 | 2026-12-05 | 补两处批准前的缺口：§2.5 节点板的行集（五列与程序板同一套语法，wave 行的版本位印任务集）· 三处字面量改英文（`done N · P1…Pk (latest Pk)` · `unregistered` · `missing: P<n> (<file>)`），与「引擎输出英文」的约束对齐；验收判据加一条（节点板列集 · blocked 与 stuck 同源） | [human] · Claude Opus 5（kairos:cdd-spec-writer · 2026-12-05） |
| v0.3 | 2026-12-05 | 评审 1 的十五条（3 blocker · 12 warn）全采纳，按裁定落笔：短名改读章程登记行的 `#` 格（`-p<n>` 尾派生退役）、状态格按列序并排两枚不做合成、`died:` 建议成 words 层的封闭表（五词各一句 · `blocked:` 零建议）· 两板一套列（状态格按行种类取值，分支闭合并入该格）· `blocked` 与 `stuck:` 同行取最后一次未通过轮（fix 轮印 `—` / `held by rulings`）· `stuck:` 的行选择是行内坐标、`(cycle, attempt)` 不跨行比较 · `brief` 写明为显式降级 · 一对多只住 §2.4，§4.2 第三项换成登记行缺失 · `in-flight:` 的取值改为持有者句 · 开篇与 Rejected 首条的实测数字改成条件句 · 消费面同步拆成 README usage 行与引擎侧断言两处落点、点名四条既有臂 · 夹具对的「零 `✗`」改为逐轮 token 的陈述 | [human] · Claude Opus 5（kairos:cdd-dev [P54] docs-fix 1 · 2026-12-05） |
| v0.4 | 2026-12-05 | 评审 2 的三条（3 warn · 0 blocker）全采纳，按裁定落笔：相位行收进 §2.5 那套六列 —— `轮次` 一格两段（`spec 5 · plan 5`）· `findings` 一格两枚按 spec→plan 列序 · `blocked` 一格取该相位行按 `spec → plan → branch` 第一个有未通过轮的子行，旧「五格」与 spec/plan 各带三格的九格说法退役（§2.2 · 验收 `渲染 · 相位行` · `渲染 · 节点板列集` 依同一条改写）· §3.1 与验收 `测试 · fixture 对` 换成工人可核的陈述（`crashed:` 行里两族并列、词上无法区分；树上的行只是人手读的样本，臂仍靠自有夹具）· 失败段的深度只由 §1.3 说一次：`standard` 就印，`full` 只额外加 notes 正文与 artifact 行，验收同一句。另按三条备注收紧字面：`died:` 的臂按集合点名而非给一个数 · 族判据的落点写成与 `crashedOf` 同住一处 · §2.5 状态格的自指改为指向 §2.4。 | [human] · Claude Opus 5（kairos:cdd-dev [P54] docs-fix 2 · 2026-12-05） |
| v0.5 | 2026-12-05 | 计划评审 4 的第 7 条回填：验收 `测试 · fixture 对` 的「六条」改成**五条** —— #593 的第 6 条（未提交的工作树版本标记）本相位从未设计，而计划把它写成了要交付的一对夹具；三问里没有一问需要它，且它要引入一次 git 读，故不在范围内，留档于 issue | [human] · Claude Opus 5（kairos:cdd-plan · backfill-design · 2026-12-05） |
| v0.6 | 2026-12-05 | 评审 3 的三条（3 warn · 0 blocker）全采纳，按裁定落笔：§1.3 三档各写一次 artifact 行的去向（`brief` 一行不印 · `standard` 只印异常行与它的续行 · `full` 印全部观察行）· 相位行 `轮次` 一格两段、有失败的段后附失败计数（`spec 5 ✗1`），逐条展开的失败段只住节点板（§2.2 · §2.5 · 验收 `渲染 · 相位行` 同批）· 树级观察块拆成 `died:` / `blocked:` 两行，各按 `(cycle, attempt)` 排序并带行标签，`crashed` 连同它那一行退役（§3.2 · 验收 `事实 · died 与 blocked` 补两族混合的臂）· 验收 `文档 · 消费面同步` 四条臂按新三档改锚，并点名异常轮那条臂 | [human] · Claude Opus 5（kairos:cdd-dev [P54] docs-fix 3 · 2026-12-05） |
| v0.7 | 2026-12-05 | 计划评审 5 的两条回填（编排者裁定 · 规格先落）：① §2.5 的 `state` 格 —— doc 行**不派生**（印 `—`），「跑到哪了」由 wave 与 branch 行回答，用 `passed` 喂 `✔` 正是 §3.3 要分开的双义；② §3.3 的 `findings` —— 不止「只住一处」，还**只出现一次**（`+N` 不再是轮次 token 的后缀，只以第五列出现，`notes +M` 的计数不受影响）；验收 `渲染 · 节点板列集` 同批 | [human] · Claude Opus 5（kairos:cdd-plan · backfill-design · 2026-12-05） |
| v0.8 | 2026-12-05 | 评审 4 的四条（1 blocker · 3 warn）全采纳，按裁定落笔：§2.4 两集合差拆成两条各有判据的读数 —— `unregistered`（文档在树上、章程无行）· `missing`（行自称 Done 而文件不在树上），`[Pending]` 与 hotfix 行不进差集，§2.3 的 `done N · P1…Pk` 写明取自章程 Done 行 · §2.5 / §3.3 / 验收 `文档 · 消费面同步` 统一为 `notes` 的计数与正文都只在 `full` 出现（`standard` 与 `brief` 都不印）· §4.2「载体不可读」改写成四种具名信号，`findings` 与 `notes` 皆空是零条印 `0` · §1.3 给「当前相位」一个来源（程序板取第一个未 Done 的相位、节点板取被读文档本身），验收 `渲染 · 深度轴` 与 `事实 · 两集合差` 同批 | [human] · Claude Opus 5（kairos:cdd-dev [P54] docs-fix 4 · 2026-12-05） |
| v0.9 | 2026-12-05 | 评审 5 的七条（1 blocker · 6 warn）全采纳，按裁定落笔：表的行集改成章程 `## Phase inventory` 登记行与相位文档索引的并集，在册而没有文档的相位印一行 `planned`（短名取 `#` 格、状态两枚各自读数、计数三格印 `—`），`unregistered` 的行排在已登记行之后按 rel 序 · `unregistered` 只在登记表读得出来且该文档缺行时成立，读不出时走 §4.2 第 2 项那套字节（状态列全 `?`、差集不印）· `[Pending]` 的释义改成「这一步还没闭合」，不再是「文档还没写」· §1.3 的 `full` 补上 notes 的计数，`brief` 按板分开（程序板带表尾 `done` 行、节点板不带）· §2.2 删去「分支的闭合格并入状态格」，闭合格只住 branch 行自己的状态格；验收 `渲染 · 三问` / `渲染 · 表` / `渲染 · 节点板列集` / `事实 · 两集合差` / `渲染 · 缺字段印 ?` 同批 | [human] · Claude Opus 5（kairos:cdd-dev [P54] docs-fix 5 · 2026-12-05） |
| v0.10 | 2026-12-05 | 评审 6 的八条（2 blocker · 6 warn）全采纳，按裁定落笔：三问拆成「两段恒在 + 第三段按事实」—— `stuck:` 的缺席由结论段的卡点条数 `0` 说出 · 三档按两张板各写一次（程序板的 `brief` = 结论段 + `done` 行 / `standard` = 上述 + 相位表 + `stuck:` / `full` = 上述 + notes 的计数与正文 + 全部观察行；节点板的 `brief` = 结论段 / `standard` = 上述 + 本树那几行 + `stuck:` / `full` 同上，轮次内容不因 `full` 而增）· 并集两侧靠序数相认（`#` 数字 ↔ slug 的 `-p<n>` 尾，格里的文件名只用于 `missing`）· `轮次` 与 `findings` 的空段印 `—` · `missing` 优先于 `planned`（缺陷压过状态）· 程序板的 `stuck:` 行标签是 `<短名>/<子行>`、节点板是子行本身 · 验收 ① 改成 `--detail` 进两份 cdd-engine README 的 usage 行并重锚 `BOARD_USAGE_PINS`，退役旗标改指声明面与闭包 · `findings` 走「任一载体读不到 → `?`」的判别式；验收 `渲染 · 三问` / `渲染 · 深度轴` / `渲染 · 表` / `渲染 · 相位行` / `事实 · 两集合差` / `渲染 · stuck` / `渲染 · 计数` / `文档 · 消费面同步` 同批 | [human] · Claude Opus 5（kairos:cdd-dev [P54] docs-fix 6 · 2026-12-05） |
| v0.11 | 2026-12-05 | 评审 7 的六条（2 blocker · 4 warn）全采纳，按裁定落笔：读数不再问 `targetAction` —— `blocked` 改成「该行最后一次 review 轮载体里阻断级 findings 的条数」（载体不可读印 `?`、一次 review 轮都没有时有别的轮次印 `0`、一个轮次都没有印 `—`），`stuck:` 的触发改成「该条数大于 0 → 印条数 + 至多三条摘要」或「最后一次 `round-blocked` 的是 fix 轮 → `held by rulings`」，其余不印，并写明「通过与否由 findings 的严重度派生」（§2.2 · §2.5 · §4.1）· 结论段定死一行 `current: … · blockers: … · next: …`，`blockers:` 与 `blocked` / `stuck:` 同源同值（§1.2 · §1.3 · 验收 `渲染 · 三问` / `渲染 · 深度轴`）· `planned` 行四格全 `—`，`0` 只对有轮次的行成立 · 相位行 `轮次` 有 branch 轮时印三段 · 节点板取行集合改成 `overall → spec → plan → branch`（`wave` 行不进）· 四处现在时的树断言改成条件句（`status:` 已退役所以状态只读章程两格 · 「卡在哪」缺的是输出面不是数据源 · `CrashedRound` 没有 severity · 删去「今天已经在读」）· 验收 `渲染 · 相位行` / `渲染 · 节点板列集` / `渲染 · 计数` / `渲染 · stuck` / `事实 · 两集合差` 同批 | [human] · Claude Opus 5（kairos:cdd-dev [P54] docs-fix 7 · 2026-12-05） |
| v0.12 | 2026-12-05 | 评审 8 的四条（2 blocker · 2 warn）全采纳，按裁定落笔：`版本 / 任务集 / 波` 这一格通则化 —— 没有值就印 `—`、**永远不省略**（省略会让该行少一格，破坏 §2.1 承诺的纵向比对；`—` 只表示「这里没有值」，不发明零），§2.2 的空段规则扩到这一格并删去 `wave 0/0` 的第三种落笔，§2.3 的 `planned` 括注改指同一条通则，验收 `渲染 · 相位行` 的「只有 spec、plan 未开」臂补上这一格的字面 · `blockers:` 的字节域只住 §2.5 的 `blocked` 一处（`n` · `0` · `held by rulings` · `?` · `—` 五支），§1.3 的拼法改成逐字复用该读数并点名取行，验收 `渲染 · 深度轴` 补两臂（载体不可读 → `?`、有轮次而无 review 轮 → `0`）· 验收 `测试 · fixture 对` 末句改成 `full` 额外加 notes 的计数与正文、以及全部观察行 · Rejected 首条写准死因：拒绝的是「不重做行集与列集、只在现有行内逐条改词」，#593 的拆 `crashed:` 与重试归并采纳但换承载（六列行集与两族两行），未提交标记不在范围 | [human] · Claude Opus 5（kairos:cdd-dev [P54] docs-fix 8 · 2026-12-05） |
| v0.13 | 2026-12-05 | 评审 9 的六条（2 blocker · 4 warn）全采纳，按裁定落笔：`findings` 与 `轮次` 同集同序 —— 相位行印 `spec → plan → branch` 三段（`31/31/14`），空段印 `—`，§2.5 的「一个数」改成「按 `轮次` 的同集分段、各段是该子行全部轮的 graded findings 合计」· 节点板的 `blockers:` 改成与 `current:` 取同一行（被读文档本身），`stuck:` 另按 §4.1 取第一个卡住的行、无卡点时不印段，零轮次的行 `findings` 与 `blockers` 同印 `—` 而不是 `0`（通则只在 §2.5 写一次，§1.2 · §2.2 · §2.3 只引用）· `full` 按板分开写：节点板加 notes 的计数与正文（token 只在这一板展开），程序板只加全部观察行（§1.3 · §3.3 · 验收 `渲染 · 深度轴` / `渲染 · 三问` / `测试 · fixture 对` / `文档 · 消费面同步` ③ 同批）· 列名 `blocked` 改成 `blockers`（与结论段同拼法），`blocked:` 只作树级那一行的词，§2.5 收尾句改成「一个词只指一件事」，验收 `渲染 · 相位行` / `渲染 · 计数` / `渲染 · stuck` / `渲染 · 节点板列集` / `事实 · 两集合差` 同批 · 验收 `文档 · 消费面同步` ② 收窄到 `channel-closure.guard.test.ts` 的第 1 腿（命令行 × 通道行的闭包），并写明另三腿读 `HOSTS` / `DISPATCH` / `REFS` / `PIPELINE_NEXT`、与本题无关 | [human] · Claude Opus 5（kairos:cdd-dev [P54] docs-fix 9 · 2026-12-05） |
| v0.14 | 2026-12-05 | 评审 10 的两条（1 blocker · 1 warn）全采纳，按裁定落笔：引入**报告行**这一个选择器、只在 §4.1 定义一次 —— `stuck:` 取到的行就是它，一行都没有时回退到 `current:` 那一行（程序板第一个未 Done 的相位行、节点板被读的文档本身），`current:` 只作身份、不承载读数；结论段的 `blockers:` 与 `stuck:` 都读报告行，报告行不是 `current:` 那一行时读数后附行标签（`blockers: 2 (overall)`），`brief` 因此不会在一棵卡住的树上印出「没有卡点」（§1.2 · §1.3 · §2.5 · §4.1 · 验收 `渲染 · 深度轴` / `渲染 · 三问` / `渲染 · 节点板列集` 同批，`渲染 · 三问` 补「`overall` 行卡住、被读文档健康」的臂）· §4.2 的标题改成「缺字段四处：读不到印 `?`，这一行不存在则留空」，并按四处逐项点名（载体不可读 · 章程不可读 · 登记行缺失 · 一格两名），§2.4 的「三处缺字段」同批改成四处 | [human] · Claude Opus 5（kairos:cdd-dev [P54] docs-fix 10 · 2026-12-05） |
| v0.15 | 2026-12-05 | 评审 11 的六条（3 blocker · 3 warn）全采纳，按裁定落笔：结论段去掉第三格 —— 只剩 `current:` 与 `blockers:` 两格，`next:` 只住它自己的契约行，`brief` = 结论段 + 三行契约面 +（程序板）`done` 那一行，同一份输出里 `next:` 恰好一行（§1.3 · 验收 `渲染 · 深度轴` / `渲染 · 三问`）· §1.3 补一张**行族 × 三档**表（板头 · 契约行 · 结论段 · 相位表与表头 · 节点板六列行 · 事实块 · artifact 观察行 · charter 行 · 图例 · 两条尾行），每族在 `brief` / `standard` / `full` 各一格：`died:` 与 `blocked:` 在 `standard` 就印、`brief` 不印事实块，`in-flight:` 归契约行因而 `brief` 也在场（§3.2 同批，验收 `事实 · died 与 blocked` 写明在哪一档判）· 报告行的候选集改成显示序上全部带轮次的行（`overall → spec → plan → wave W1… → branch`），`wave` 行不再被排除、被驳倒的理由删除（§4.1 · 验收 `渲染 · stuck` / `渲染 · 节点板列集` 补 wave 臂）· §2.3 的 `planned` 括注改指 §2.4 的逐格读数（`[Pending]` → `○`、空 → `?`），验收 `事实 · 两集合差` 补空格臂 · 三处 pin 补模块路径（`run/index.ts#Run.#roundOf` · `docs/identity/doc-parse.ts#OverallParser.#phaseRows` · `run/ledger/ledger.ts#Ledger.crashedOf`）· §2.1 定死表头六个英文列名（`phase · status · version/tasks/wave · rounds · findings · blockers`），`standard` 与 `full` 印、`brief` 不印，验收 `渲染 · 表` 补表头臂 | [human] · Claude Opus 5（kairos:cdd-dev [P54] docs-fix 11 · 2026-12-05） |
| v0.16 | 2026-12-05 | 评审 12 的五条（2 blocker · 3 warn）全采纳，按裁定落笔：程序板的报告行改成与节点板**同一句语义** —— 候选集是显示序上的**全部相位行**（注册序，`unregistered` 行排在其后），取第一个卡住的相位行、再在其内按 `spec → plan → branch` 取第一个卡住的子行，`current:` 只作回退，于是「前面的相位健康、后面的相位卡住」时 `stuck:` 与 `blockers:` 都不再落回 `current:`（§4.1 · §1.3 · §2.5），验收 `渲染 · stuck` 补跨相位的臂、`渲染 · 三问` 的 `blockers:` 臂写明报告行由回退得来 · 尾行 `done` 补空集写法：Done 集合为空只印 `done 0`、区间与括注整段不出现，验收 `事实 · 两集合差` 补空集臂（§2.3 同批）· 相位行的波那一格改成**任务口径**：`<完成>` 是该相位各 wave 任务集里已有通过轮的任务条数、`<总>` 是成员总数（`{1,2,3}` 因此有两个用途），波的行闭合由该 wave 行的状态格单独回答、两格不重叠，验收 `渲染 · 相位行` 补被重开那一波的臂（§2.2 · §2.5 同批）· 行族表补 `stuck:` 段一族（`brief` 不印 · `standard` 与 `full` 印），`standard` 句里对它的重复交代删除、`brief` 句只留行集的整体说明（§1.3）· 行族表把 `done` 与 `missing:` 标成程序板独有、节点板不适用，`unregistered` 归相位表那一族，节点板六列行不再自称含它（§1.3） | [human] · Claude Opus 5（kairos:cdd-dev [P54] docs-fix 12 · 2026-12-05） |
| v0.17 | 2026-12-05 | 评审 13 的七条（4 blocker · 3 warn）全采纳，按裁定落笔：`stuck:` 的比较键补上 op —— `(cycle, attempt, op)`，op 按声明序 `review → branch-review → fix`，同键上 fix 轮是更晚的那一个（§4.1，验收 `渲染 · stuck` 的同键臂）· 三行契约面在两块板上都印、三档全印：程序板在 `next:    done` 旁补 `in-flight:` 与 `reason:`（程序板的 `next:` 是程序终点、`reason:` 印 `(none)`），§1.1 与行族表同批 · 轮次格把同一 `(op, cycle)` 的尝试**归并成一段**，段内给最终判定与尝试数（`fix 17 ✗→✓ (a3)`），节点板不再为一次尝试开一段，验收 `测试 · fixture 对` 给出该字节与邻臂 · 表头成一族、两块板都印（`standard` 与 `full`），是**六格对齐的列名**、` · ` 只是行文分隔符，节点板 `findings` 与 `blockers` 两格因此各有列名（§2.1 · 行族表 · 验收 `渲染 · 表`）· `stuck:` 行去掉中文量词：`stuck: <row> · <op> <cycle> · <n> blocked`，验收两臂同批 · 表尾改成 `done N · latest Pk`，不印区间（Done 集合可以有洞），验收 `事实 · 两集合差` 补洞臂、空集臂的字面同批 | [human] · Claude Opus 5（kairos:cdd-dev [P54] docs-fix 13 · 2026-12-05） |
| v0.18 | 2026-12-05 | 评审 14 的七条（3 blocker · 4 warn）全采纳，按裁定落笔：`轮次` 一格的单位只有一个 —— 轮（cycle），每格按声明的动词序印该子行的每个 op 一段（`op <该 op 的 cycle 数> [判定] [(a<n>)]`，判定与括注只说该 op 最后一个 cycle），「成功的轮次合并成一个数」与逐尝试展开的失败段一并退役，示例统一成 `review 5 ✓` · `fix 5 (a3)`（§2.5 · §2.2 · §1.3 · 验收 `渲染 · 相位行` / `测试 · fixture 对`，夹具对补多 cycle 臂）· 判定符号写出定义域：只对 review 族（`review` / `branch-review`）适用、由该 op 末个 cycle 的阻断级 findings 派生，`implement` 与 `fix` 的段只印 cycle 数与尝试后缀（§2.5 · §3.2 · §3.3 同批）· `findings` 与 `blockers` 两格改回「名字由表头承担、格内裸数」，带名的臂删掉（§2.1 · §3.3 · 验收 `渲染 · 节点板列集` / `渲染 · 计数`）· `stuck:` 的量词从 `blocked` 换成 `blockers`（§4.1 · 验收 `渲染 · stuck` 同批）· 续行分位置段与摘要段，缺位置 / 缺摘要 / 两者都缺三支各有字节（§4.1 · 验收 `渲染 · stuck` 同批）· §1.2 的覆盖承诺改成「未 Done 的相位在表里或自己的 `planned` 行里、Done 的只被表尾 `done N` 计数覆盖」，§2.3 与验收 `渲染 · 表` 同批 · §1.3 的 `full` 末句改成只加 notes 段与观察行、轮次的主体（op · cycle 数 · 判定）不因档位而变 | [human] · Claude Opus 5（kairos:cdd-dev [P54] docs-fix 14 · 2026-12-05） |
