---
title: '文档门禁的轮内判点（cdd check）：fix 轮先过自己的门，再提交'
doc-type: single-spec
date: 2026-12-10
slug: '2026-12-10-doc-gate-check-design'
author: '[human] · Claude Opus 5（cdd-design 设计会话 → 独立单规格）'
issues: '#654'
---

## Background & root cause

**事件（#654 的实测链条）。** `cdd review --type charter` 出一轮 findings 后，派发 `cdd fix` 依裁定改文档；该轮收尾报 `APPROVED · fixed 13 · rejected 0`，退出 0，**且违规文档已提交**。下一次派发在派发前被拒，三条违规全部由该轮自己引入：`phase-inventory-row-shape` 的表头与行宽两条、`domain` 的一条（`Pending` 越出闭集）。

**判点只有一个。** `doc-contract` 的唯一执行处是 `packages/cdd-engine/src/run/gate/preflight.ts#PreFlight#docContract`，由 `Run#advance` 与 `Run#previewOf` 共用。轮末输出检查只判一项冻结（`packages/cdd-engine/src/run/advance/lifecycle.ts#Lifecycle#frozenViolationsOf`），没有任何轮末文档复判。于是违规由编辑者引入、由下一个派发者承担，且已经进入历史。

**#654 提的补救在轮内到不了判点。** `PreFlight#vet` 按序判 `tree-clean` → `in-flight` → … → `doc-contract`，第一处违规即拒。轮内跑 `cdd fix … --dry-run`：编辑完未提交撞 `dirty-tree`；提交后撞 `held` —— 持有者就是该轮自己的派发记录。本仓实测两次，两条读数都是本地记录（`.kairos/` 被 `.gitignore` 忽略，换一份检出无法复原）：`.kairos/cdd/2026-12-07-engine-doc-tooling-p56-design/phase-spec-fix-16-report.md` 写明两道门各拒一次并改为按单源复刻两条语法，同工作区的 `.kairos/cdd/2026-12-07-engine-doc-tooling-p56-design/plan-fix-4-report.md` 写明它以 `scratch/plan-fix-4/shape-scan.mjs` 复刻同一对语法。

**更根本的是：消费面已经在声称这个判点存在。** docs-fix band 的 `**Written shape:**` 行以「the round's close re-reads the document and blocks the advance on every violation this round adds」作为理由；声明面里 `packages/cdd-engine/src/docs/judging/rules.ts#RULE_REGISTRY` 的每一条 doc 行都带 `seat` 含 `close`，而 `close` 席位没有任何读者。散文与声明说的是同一件不存在的事。

**结论：缺的不是纪律，是一个轮内可执行的判点。** 纪律在 band 里已经写着（`cl:self-validate`）；不可执行的是被判的那件事。

## Design decisions

### D1 — 判点前移成一条只读命令 `cdd check`

命令走 `packages/cdd-engine/src/docs/index.ts#Documents#judge` 这**同一个**判据入口：不改规则表、不新增规则行、不新增严重度。它回答的问题与派发前的 `doc-contract` 行回答的是同一个问题，只是问得更早 —— 在编辑者提交之前。

**为什么是命令而不是技能节点。** 技能是指令文档，而这条路有两个消费者：派发的 docs-fix 轮，和「轮的能力把文档面留成只读、编排器手读该程序」的那一半（`packages/kairos/skills/cdd-docs-fix/SKILL.md` 头部的分工段）。两者共享的只有 band 与命令；一条只能靠子代理自律的纪律写进技能，等于把机械可执行的判定还原成散文义务。

### D2 — 目标由文档自己声明，不给 `--type`

被测文档的类型读它自己的 front matter（`doc-type:` 决定被判的类型，`slug:` 是它的身份），入口形态与 `board` 同形：`--spec` 定位文档面、`--plan` 定位计划面。

**树上的声明类型读取有几个调用点，各自带一条回退；判点一个都不继承。** 派发路径是「声明优先、旗标兜底」：`packages/cdd-engine/src/run/advance/reads.ts#AdvanceReads#docOf` 取它的声明类型读取器，取不到才退回派发请求的 `--type`，而门禁的面行（`packages/cdd-engine/src/run/gate/preflight.ts#FACE_ROWS`）按旗标的类型取行 —— 派发面并不落在纯声明路径上。`board` 读同一个声明（`packages/cdd-engine/src/bin.ts#Boot#boardTypeOf` 那个调用点），无声明时回退到 `plan`。`cdd check` 读同一份声明，**不回退**：它没有旗标可退，而任何默认类型都会让它判一套文档并未声明的规则 —— 这正是等式要排除的东西。它的答案不是裸 `null`，而是 D3 列出的那个闭值（声明的类型，或它落空的那一个理由）；拿不到声明类型时按 D3 的定义域退出 `2`，而不是落回一个默认类型。

**这条读取是一个类，今天有四个站点各写一份，本期把它抬成切片里的一个家。** 类的一句话是「文档文本 → 声明类型」：抽 front matter 的 `doc-type:`、对着 `DOC_TYPE_VALUES` 收窄、落空时答 D3 列出的那个闭值。枚举这个类的命令是：

```bash
grep -rn 'DOC_TYPE_VALUES as readonly string\[\]\|DOC_TYPE_VALUES).includes' packages/cdd-engine/src --include=*.ts | grep -v __tests__
```

它命中的四个站点是本类的全部实现：组合根 `packages/cdd-engine/src/bin.ts#Boot#docTypeOf`、组合根 `packages/cdd-engine/src/bin.ts#Boot#docFactsOf` 里那条内联窄化、`packages/cdd-engine/src/run/advance/reads.ts` 的私有声明类型读取器、切片内 `packages/cdd-engine/src/docs/world.ts` 的世界扫描。同一行命令里的另外两处不是本类：切片自己的类型守卫与 `run/dispatch/values.ts` 的判定都在**已经类型化**的值上做成员测试，不再从文本推类型。

四个站点都做不到被 `surface/commands/` 的 shell 直接复用（组合根是装配处，shell 反过来 import 它就成环）。因此规则本身抬进文档切片，由 `packages/cdd-engine/src/docs/index.ts` 这一个门导出，切片之外不再留实现；四个既有站点全部跟改成读它，切片内 `docs/world.ts` 也经同一个门，`cdd check` 是第五个读者。判点读的是这个家，不是组合根上的一个方法。

被复用的单点不是整段派发装配（装配要一帧派发请求：类型、目标、账本，而判点没有轮次），而是这几处：文档切片里那一个声明类型读取器（四个既有站点与判点读同一个入口，见约束 1）、文档切片里那一个判据输入入口（`JudgeInput` 的形状与 `taskLayers` 的接线，住 `packages/cdd-engine/src/docs/judging/judge.ts`、由 `packages/cdd-engine/src/docs/index.ts` 导出；`AdvanceReads` 的两个调用点与判点同调它），以及同一个任务图推导（三条的站点与红臂都在约束 1）。

两个目标旗标同时给出是用法拒绝（退出 `2`，点名两个旗标）：一次调用只答一份文档，而两条旗标定位两个面。这与 `board` 的先后取舍不同 —— `board` 的类型只是它众多行之一，挑错面的代价是一格读数；`cdd check` 的全部输出就是关于一份文档的一个结论，含糊的目标必须报出来，而不是替调用者挑一个。

手填 `--type` 等于给类型词开第二个手写的家，而类型词已经有唯一的家（`packages/cdd-engine/src/docs/identity/types.ts#DOC_TYPE_VALUES`）。

### D3 — 输出面与退出契约

- **自有面**，不借 `CDD_BLOCKED`：`surface/index.ts#CDD_BLOCKED_GATES` 那个锚说的是「这次派发被拒」，而 `cdd check` 说的是「这份文档还不合格」。两者混用，子代理会把「我该修文档」读成「本轮不该存在」。该命令打自己的行：逐条一条 finding 行，末行一条结论（结论行的字面住 `WORDS`，除退出码外不携带别的判定）；带 `skipWhenClosed` 的行被豁免时逐条打一行 `<行 id>: skipped (closed document)`（该词住 `WORDS` 的 `checked:` 组，见约束 4），不消失。
- **严重度按组出现，组内行不加前缀。** 先 block 组、后 warn 组，每组一个组标题行；finding 行本身不带严重度前缀，因此仍是与派发拒绝 `details` 逐字节相同的那一行（见下一条）。**一个组只在它有行时出现 —— 空组不印组标题**（warn-only 因此只有一个组标题）。组标题是给编辑者的读数，不是第二个判定。
- **一条行只有一个作者**：finding 行与派发拒绝的 `details` 是同一行字节（`kind@field: message`），因此它有一个产生者 —— 一个静态入口，`PreFlight#docContract` 与 `cdd check` 都调它，先例是 `packages/cdd-engine/src/docs/judging/task-graph.ts#TaskGraph#detailLine`（那里的图问题行已由门禁的 `details` 与契约行共用）。引擎不拼句；固定的词（结论行、豁免理由）住 `packages/cdd-engine/src/surface/words/words.ts#WORDS`，豁免理由复用 `checked:` 那一组既有词。
- **退出码** `0` = 没有 block 级 finding（可有 warn；计划面上还要没有任何图问题）· `1` = 有 block 级 finding，或计划面有图问题 · `2` = 用法错或没有可被判的文档。
- **等式而不是约定**：对一份**可读、front matter 声明了已知类型、且目标是单一份文档**的文档，`cdd check` 退出 0 ⟺ 同一文档在工作树不变的前提下不会被派发前的结构行拒；拒它的行随面而定 —— 非计划面是 `doc-contract` 一行（`graph` 不判它们），计划面是 `graph` 与 `doc-contract` 两行。等式成立是因为两边读同一个判据、同一份严重度挑选（只有 `severity === "block"` 拒），不是因为两条口径被同步维护；计划面的图问题由同一个作者出同一条行（见下一条），因此也不靠两张拼法对齐。warn 回显、不决定退出码：回显是给编辑者的读数，不是第二个判定。计划面在定义域内：它按 `plan` 判，并且带着层（约束 1），所以 `wave-width-at-most-three` 判它，而不是 yield —— **除非计划自己的任务块解析不了**（例如某个任务带两个 `#### Files`）：那时判点与派发同口径，**无层**判该计划，层规则 yield、印既有的 `no-plan-layers` 词（`info (plan layers: unavailable)`），绝不读成一格 pass；「把抛错接成 `null`」归 `TaskGraph#parse` 旁那个答 `null` 的入口所有（约束 1），判点读它，不裸调会抛的 parse。环状计划另是一格（下一条），它同样不印层读数。坏块计划自身的失败由文档切片既有的行报出（同一份坏块计划已有 `doc-syntax@#### Files` 的 block 行），退出码因此由那些行决定，不由层规则决定。
- **计划面读第二行：图问题由该命令自己报。** 一份计划在派发前的 `vet` 里先撞 `packages/cdd-engine/src/run/gate/preflight.ts#STRUCTURE_ROWS` 的 `graph` 行，`doc-contract` 排在它之后（次序 `tree-clean` · `in-flight` · `graph` · `plan-ledger` · `doc-contract` · `route` · `plan-freeze`）。等式只拿 `doc-contract` 写，就会把一份环状计划读成通过、而它在下一个派发上被拒 —— 正是本期要消掉的那种交接。因此计划面在该命令下判两样：`graph` 行会拒的那些图问题（缺边 · 缺 id · 自环 · 环），与 `doc-contract` 的规则行。**图问题的行由 `packages/cdd-engine/src/docs/judging/task-graph.ts#TaskGraph#detailLine` 这同一个作者产出**（`PreFlight#graph` 拒它时印的 `details` 也是它），不另起拼法；图问题不带严重度，任一图问题就拒，与 `graph` 行同口径，退出码因此多一条来源：任一 block 级 finding 或任一图问题 → `1`。**环状计划照树上的事实写死**：派发侧 `graph` 行先拒、文档判读根本不到该文档；判点侧先报图问题的行，`TaskGraph#batches()` 在环上取到的那部分分解**不进任何读数** —— 退 `1` 已由图问题给出，不把半截层当层，层规则照「任务块解析不了」那一格处理，缺席以既有的 `no-plan-layers` yield 行报出。
- **等式的定义域写死，不留空格**，退出 `2` 的状态各点名它拒绝的那个旗标、路径或类型：
  - 没有目标旗标 —— 该命令至少要一份文档；
  - 两个目标旗标同时给出（见 D2）；
  - 目标读不出 —— 路径不存在或不可读；
  - front matter 声明不了类型 —— 这一格是**声明读取器那个闭值**的三个理由之一，每一条各是一格退出 `2`，且退出 `2` 的行点名它拒绝的那个值或那份 front matter。**三个理由按读取器自己的行为定义，不按文档长什么样**：
    - `unparsable-front-matter` —— `packages/cdd-engine/src/docs/grammar/frontmatter.ts#frontmatterOf` 抛出（YAML 坏了）；
    - `unknown-value` —— 取到一个字符串值，而它不在 `DOC_TYPE_VALUES` 里；答案带着那个原值，因此退出 `2` 的行能直接点名它，不必重读文档头（重读会撞 D2 的单住处）；
    - `absent-line` —— 其余一切答 `null` 的情形，退出 `2` 的行写 `no usable doc-type: value` 并点出 `doc-type` 这个键名。今天落进这一格的有：没有 front matter 围栏；围栏里的块解析成非记录（一个裸标量或一个序列 —— `frontmatterOf` 答空头而不抛）；`doc-type:` 键在而值为空；值不是字符串（`FrontMatter#value` 对非字符串答 `null`）。这一格报的因此不是「行不在」，而是「没有一个可用的 `doc-type:` 值」。
- **`slug:` 缺席是一条 block finding，不是一格退出 `2`。** `slug` 在 `packages/cdd-engine/src/docs/identity/registry.ts` 里对四种文档类型都写着 `presence: "required"`，因此一份 `slug:` 缺席的文档被判出 `presence@slug` 的 block 行，`cdd check` 退 `1`，派发前的 `doc-contract` 同样拒它 —— 等式不受影响。该命令不走帧装配，这正是清单里没有一格「slug 专属的退出 `2`」的原因：slug 的失败就是一条普通 finding，不是定义域之外的调用。重复的 `slug:` 本轮没有跑过，规格不为它写一格。
- **派发路径与这些状态的关系要照实说。** 它不是「永远落不到」：派发没有「缺旗标」这一格（目标由请求给定），两条旗标同时给出是它的常态（wave 与 branch 行同时带计划与规格），目标读不出时它把那一行渲染成 `unreadable` 而不退出 `2`，而未知类型或无声明类型时它退回 `--type` —— 判的是旗标的面，不是文档声明的面。未知类型与无声明类型这两种因此被排除在等式定义域外：在它们上面，两条路径读的不是同一个类型。

### D4 — 纪律的住处：band 一句，clause 一处，技能一句指针

- **docs-fix band** 的 `**Written shape:**` 行改写（`packages/cdd-engine/src/surface/render/templates.ts#MODE_SHELLS`）：保留 `line-coordinate` / `live-arithmetic` 作为举例，把「close re-reads」这一句假理由换成指向 clause 的一句（这两条规则属于同一套被判的面，判它的是 clause 里那条命令），**不复述命令名**。
- **一个共享 clause**（一个新的 `cl:` partial，`templates.ts` 里一处文本）承载三件东西：命令名、调用形态、「退出 0 是唯一通过」。**每个承载它的 band 只多写自己的一句后果。**
  - **通过判据那半句随 clause 走**：clause 里「退出 0 是唯一通过」不止一句断言 —— 计划面上它同时覆盖任务图的边校验（`graph` 行会拒的那些图问题）与文档合同，其余文档面只有后者。这是判据的一部分，因此住在 clause 里，不由每个 band 各写一遍。
  - **调用形态按消费者写**：clause 拼的是消费者打的那一串 —— `npx -y @oscaner-skills/cdd-engine@latest check`，不是本仓源码路径（约束 3）。
  - **旗标以轮次上下文的格子名为占位符写出**：计划面 `--plan <INPUT_PLAN>` · 规格面 `--spec <INPUT_SPEC>` · charter 面 `--spec <INPUT_CHARTER>` —— 尖括号是占位，读者把该格子里的路径代入，shell 引号加在代入后的值上。**不写字面展开**：轮次的格子是 prompt 文本，不是导出的环境变量（派发子代理的环境里只有 host 注册表的缓存变量），照字面展开会传一个空目标，命令在第一次自检上就退 `2`。三个格子名与 D2 的两条旗标一一对上，band 不自行猜面，也不猜文档。
  - **承载它的 band 是五个**：docs-fix band，加上 review 的四个文档面（`plan` · `phase-spec` · `single-spec` · `charter`）。`wave` 与 `branch` 不承载：它们判的不是文档（`packages/cdd-engine/src/run/gate/preflight.ts#FACE_ROWS` 里 `docContract` 为假），clause 放进去就是一条指不到目标的纪律。review 的钉死行数因此只在四个文档面变化，两个代码面的行数不动。
  - **review 侧的后果句与它的严重度**：该命令的每一行就是本轮的一条 finding，严重度随该行 —— `warn` 行报 warn，`block` 行报 blocker；每一行的 `lens` 取 `consistency`（分支词表里对应「文档与引擎已渲染的合同是否一致」的那一面），节点取 `judge` —— 固定一个词，band 字节因此可钉，reviewer 不必逐行再挑。**review 轮通常只有 `warn` 行**：文档在派发时已过 `doc-contract`，一条 `block` 行说明文档在过门之后被改过，那一条仍是 blocker 级。review 只读，改文档不属于它。**计划面的后果句多写半句**：计划面上「退出 0」替 `graph` 与 `doc-contract` 两行说话（D3），不只后者 —— review 的 `plan` 类型与 docs-fix 的计划面各写这半句，其余文档面只写后者。
  - **与既有程序的分工**：`packages/kairos/skills/cdd-docs-review/SKILL.md` 的 I2 已定「引擎已渲染的判定不再复判」；该命令的行正是那次渲染，因此 reviewer 把它作为 finding 收进来，不重判它的结论。
- **`packages/kairos/skills/cdd-docs-fix/SKILL.md` 加一句指针**，服务于手读路径 —— 那一半没有 band。不加节点、不加不变量：程序仍是一次 pass 到 dispositions 为止。
- **同一条技能的头部句子同批改写（同一句假话的第二处）**：`**The division with the dispatch band.**` 段今天写着 band 渲染的是「what the close gate judges」，与 band 里的 `close re-reads` 是同一件不存在的事。改写为「band 渲染的是 clause 里那条命令所判的面」，指针句落在同段。

  **被禁的句子形状只有一种：把本轮自己的终检归给一个 close 或一个 gate，而不是归给 clause 里那条命令。** 三个退役串是这条形状的全部实例，`**Written shape:**` 行今天正是第三个串：

  **整类的清查只有这一行命令，写在这里，其余站点只指向它**（不是门：没有断言读它，读数由一轮全文阅读给出）：

  ```bash
  grep -rnE 'close[ -]gate|close re-reads|the gate judges' packages/kairos/skills packages/cdd-engine/src/surface/render/templates.ts
  ```

  返回空即整类退场；A5 与文末的一次性清查都引用这一行与这三个串，不各自再描述一遍；A5 的判据因此不是「不得出现 `gate` 这个裸词」，而是「这三个串零残留」。

### D5 — 门序与派发面零改动

`packages/cdd-engine/src/run/gate/preflight.ts#STRUCTURE_ROWS` · `#FACE_ROWS` · `PreFlight#vet` 的拒绝语义一律不动。`cdd check` 不新增门行、不 settle、不写 refusal 记录、不占 in-flight 记录、不消耗轮次 —— 它与 `board` 同类，是读。`--dry-run` 对它由 `packages/cdd-engine/src/surface/commands/declare.ts#SCOPE_ROWS` 从 `scope: "pure"` 派生为用法拒绝，不手写一条。

### D6 — 声明面的假话只修散文那一半（known defect）

`RULE_REGISTRY` 的 `seat` 列今天写着 `close`，没有任何读者读它：修它有两条路 —— 给判点加席位过滤（改变派发面判哪些行），或删列（收缩声明面），各自需要自己的决策与成对夹具，不并入本期。本期只修消费面那几句散文（band 的 `**Written shape:**` 行与技能头部的分工段），`seat` 列作为已知缺陷记入下方 Constraints 的 known-defect 段，不手改也不假装它是对的。

### D7 — 发布面：band 契约的版本，与命令清单的枚举

**band 的字节是一个契约，改它要连带两件事。** review 与 docs-fix 两个 band 的字节被 `PROMPT_VERSION` 封存并逐字节核对（`packages/cdd-engine/src/surface/render/__tests__/render.test.ts` 的封存臂：改字节不升版本即红），review 的每个类型还各有一个**钉死的行数**（同一文件的固定行数臂）。因此 D4 的 band 改动必须同批：升 `PROMPT_VERSION`、重封 `BAND_CONTRACT_SEALS`、重取四个文档面 review 类型的钉死行数（两个代码面不承载 clause，行数不动）。docs-fix band 不含该技能引用键那条既有臂保持不变（clause 里写的是命令，不是技能名）。

**命令清单的枚举站点由一条命令读出，不是手写清单。** 新行排在 `fix` 之后、`base` 之前（三个工作动词之后是读命令）。枚举这个类的命令是：

```bash
grep -rnE '(implement|review|fix)[^A-Za-z0-9_]{1,12}(review|fix|schema|base)[^A-Za-z0-9_]{1,12}(fix|schema|base|board)[^A-Za-z0-9_]{1,12}(schema|base|board|init)[^A-Za-z0-9_]{1,12}(board|init)' --include=*.md --include=*.ts --include=*.json . --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.kairos
```

它读的是把命令集写在**同一行**上的站点（分隔符不限定，所以 `/` · `·` · `|` 三种写法同读）；`.kairos` 排掉的是本仓自己的轮次工作区（历史，不是活站点），`.git` · `node_modules` 与 `dist` 不属于任何类。**两类站点它读不到，因为它们的枚举竖着写**：`packages/cdd-engine/README.md` 与 `README.zh-CN.md` 的 `## CLI` 表（一行一条命令），以及 `packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts` 的字符串数组。**还有一类站点它读不到：把读命令写成一个子集的句子。** 六份技能的 `**Invocation discipline**` 段把读命令写成手写的括号枚举 `(`board` · `base` · `schema`)`，只列「不占锁、不写记录」的读命令、不含三个工作动词，因此上面那条命令与两种竖写形态都不覆盖它。枚举这个子类的命令是：

```bash
grep -rnF '(`board` · `base` · `schema`)' packages/kairos/skills
```

读数：六个文件各一处 —— `cdd-close` · `cdd-design` · `cdd-dev` · `cdd-docs-review` · `cdd-plan` · `cdd-spec-writer` 的 `SKILL.md`。**处置一句话：`check` 是本期新增的读命令（D5），随本期在六处同批加入括号。** `check` 是消费者能打的词，不违约束 3；这六处编辑与 band、技能的改动同批，随既定的 kairos changeset 走，不另立发布项。这一类不设臂：没有断言读它，读数由收口段的一次性清查给出（读法与植入各记一行）。

下表因此是这条命令的读数加上两种竖写形态与一个子集形态，每行的「读数」格注明它属哪一半 —— 没有一行是凭记忆补的。

| 站点 | 形态 | 读数 | 覆盖它的臂 |
| --- | --- | --- | --- |
| `packages/cdd-engine/src/surface/commands/declare.ts` | `CliVerb` 的词行与声明行各一处注释 | 命令 | 行集臂 |
| `packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts` | 文件头注释 · 标题措辞 · 行集 | 竖写形态 | 本文件自测 |
| `packages/cdd-engine/src/surface/index.ts` | 词表一处（五个动词同一行，`base` 与 `schema` 各占一行）· 两处计数注释 | 命令 | 无 |
| `AGENTS.md`（`CLAUDE.md` 是它的符号链接，测试读后者） | 仓库布局的引擎行 | 命令 | 集合臂 + 计数措辞臂 |
| `packages/cdd-engine/README.md` 与 `README.zh-CN.md` | `## CLI` 表的一行 | 竖写形态 | 表格顺序臂 |
| `packages/kairos/README.md` 与 `README.zh-CN.md` | CLI 段的整串枚举 | 命令 | 全集臂 |
| 根 `README.md` 与 `README.zh-CN.md` | `cdd` CLI 那条的 `·` 串 | 命令 | 无 |
| `docs/diagrams/src/architecture.en.json` 与 `architecture.zh-CN.json` | Execution 段的枚举项；两份源各自的引擎节点 `tag` 还带一个计数 | 命令 | `emit:check` |
| `docs/kairos/charters/2026-10-10-engine-doc-tooling-charter.md` | Constraints 段「CLI 面的例外面按声明面读」那条括号里的手写枚举 | 命令 | 无（编排者 backfill） |
| 六份技能的 `**Invocation discipline**` 段（`cdd-close` · `cdd-design` · `cdd-dev` · `cdd-docs-review` · `cdd-plan` · `cdd-spec-writer` 的 `SKILL.md`） | 手写的读命令括号枚举 `(`board` · `base` · `schema`)` | 子集形态 | 无（收口段的一次性清查） |

**章程那一行的处置：编排者 backfill，单独一次提交。** 章程是活契约，那条括号是命令集的第二份手写陈述 —— 留它旧着不是选项。落法是把括号里的手写清单换成指向 `CLI_COMMANDS` 的说法并删掉清单，按章程自己的维护纪律单独一次提交，不混进本期的实现提交：章程是本规格的契约方，不在本规格的写面里。

**计数措辞整句退场，而不是把它改成下一个数。** `packages/kairos/tests/presentation-surface.test.ts` 今天既断言枚举又断言「seven-command」这类计数措辞，两者是同一事实的两份，下一次增删命令必漂一次；留下枚举作为身份，删除计数断言，与 `AGENTS.md` 的「shipped prose states members, never a count」一致。退场的范围是上表里每一处带计数措辞的站点，不只是那个测试。

**图源是 `emit` 的输入，因此本期 `emit` 有触发。** 图源里那句既枚举又计数的执行项（「引擎运行 … 条命令 —— implement · …」）两个毛病都要修：枚举加入 `check`，计数措辞删掉。计数措辞在两份源上各有一处 —— 英文源引擎节点的 `"tag": "7 commands"` 与中文源的 `"tag": "7 条命令"` —— 两处都换成不含数字的措辞，不是换成下一个数字。改完跑 `pnpm run emit`，把重新渲染的 HTML 与其余派生件一并提交。留着不改不是选项：那会让发布出去的图把命令数写死在一份清单之上。

发布级别按 D74 判 minor：方法论契约不变，新增的是一条读命令。

## Acceptance

**判据只判可观察的面。** 每一行给缝（既有文件里的哪条断言）与红臂（哪个字节被改回去它就红）。夹具全部自持：临时目录里的文档 fixture，不读本仓 `docs/kairos/**`（D101）。

| # | 判据 | 缝 | 红臂 |
|---|---|---|---|
| A1 | 新命令在声明面在位且与 shell 文件同集：`CLI_COMMANDS` 有该行、`scope` 为 `pure`，`surface/commands/` 的 shell 文件与行集双向一致；`--dry-run` 对该命令是用法拒绝，**由一条显式期望断言**（不是与派生集合比两边） —— 派生比较在两侧同步变化，会绿在它本该逮的任何改动上 | `packages/cdd-engine/src/__tests__/slice-invariants.test.ts` 的 shell↔行集双向臂 · `.../surface/commands/__tests__/commands.test.ts` 的行集臂与显式 `dry-run-scope` 期望 | 删掉 shell 文件 → 双向臂红；把 `scope` 改回 `dispatch` → 显式期望红（而派生的纯集合比较对此保持绿） |
| A2 | 类型由文档声明，且声明类型的读取只有一个家：该命令的声明行不取 `type` 键，`check --type <任意值>` 是用法拒绝；同一份夹具文档改它的 front matter `doc-type:` 会改变被判的规则集；「文档文本 → 声明类型」的读取器在文档切片之外为零，切片内的 `docs/world.ts` 也经 `docs/index.ts` 导出的那一个入口读它 —— 四个既有站点（组合根两处 · `AdvanceReads` · `world.ts`）与 `cdd check` 这第五个读者都读那个入口 | `packages/cdd-engine/src/__tests__/slice-invariants.test.ts` 的单住处形态扫描 · `.../surface/commands/__tests__/check.test.ts` 的 argv 臂与类型臂 | 在声明行加 `type` 键 → argv 臂红；把类型推断改回读旗标 → 类型臂红；把组合根或 `AdvanceReads` 的读取器改回自己窄化 `doc-type:` → 单住处臂红（切片之外又出现一份实现）；让 `Boot#docFactsOf` 自己窄化，或让 `docs/world.ts` 绕过那个入口 → 同一条臂红；让 `cdd check` 绕开 `docs/index.ts` 的门自己读 front matter → 同一条臂红（第五个读者不再读那个入口） |
| A3 | 退出臂与定义域：D3 的每种读数各取一次（block · 干净 · 缺目标旗标 · 双目标旗标 · 目标读不出 · `unknown-value` 带原值 · `absent-line` · `unparsable-front-matter`）；三个落空理由各按读取器行为取夹具 —— `unparsable-front-matter` 取坏 YAML，`unknown-value` 取闭集外的字符串，`absent-line` 取两份（没有 front matter 围栏的文档，与 `doc-type:` 键在而值为空）；block 臂另取一份 `slug:` 缺席的夹具 —— 它退 `1` 并打一条 `presence@slug` 的 block 行，不是定义域里的 `2`；block 夹具的输出**不含** `CDD_BLOCKED`，且逐条行与 `Finding` 的 `kind` / `field` / `message` 对上；输出形状各点名它出自 D3 的哪一句：严重度分组（D3「严重度按组出现，组内行不加前缀」—— block 组先、warn 组后，各一个组标题行，finding 行落在各自的组里）· **空组不印组标题**（同一条，warn-only 夹具只有一个组标题）· 豁免行逐条 `<行 id>: skipped (closed document)`（D3「自有面」那一条）· 结论行的字面取自 `WORDS`（同一条） | `check.test.ts` 的退出臂、定义域臂与输出面臂 | 把锚换成 `CDD_BLOCKED` → 输出面臂红；让缺旗标退回 `1` → 定义域臂红；让双旗标按先后挑一个而不是拒 → 双旗标臂红；把「无围栏」或「`doc-type:` 空值」报成 `unknown-value` → 声明类型臂红；把 `slug` 的 `presence` 放宽成可选 → slug 臂红（block 行消失）；把两组并成一组、去掉组标题 → 分组臂红；warn-only 夹具也印两个组标题 → 空组臂红 |
| A4 | **等式，逐份夹具加上一条豁免读数**：block 夹具 —— `cdd check` 退 `1` 且 `PreFlight#docContract` 在 `vet` 里拒，且拒绝的 `details` 与命令打出的 finding 行逐字节相等；**warn-only 夹具** —— 退 `0` 且 `vet` 不拒；干净夹具 —— 两边均过；**计划面夹具** —— 一份四个任务同波（超过三）的计划，`cdd check --plan` 退 `1` 且 `vet` 拒；**环状计划夹具** —— 一份两个任务互为 `DependsOn` 的计划（各有合法的 `#### Files`），`cdd check --plan` 退 `1`、输出含 `TaskGraph#detailLine` 形的图问题行、且不含任何层读数（只印 `no-plan-layers` 的 yield 行），`vet` 由 `graph` 行拒它；**坏块计划夹具** —— 同一份计划把保留段写两次（块语法断掉），判点不抛也不退 `2`，输出带 `no-plan-layers` 的 yield 行（`info (plan layers: unavailable)`）与切片自己的那条 `doc-syntax` block 行，`vet` 以同一条 `doc-syntax` 行拒它；同一份夹具另读一处：「计划文本 → 任务块，块语法坏时答 `null`」这个类的实现只有切片里那一个入口，帧装配 · `AdvanceReads` · 组合根三处读它而不各写一份 try/catch。再读一处：判据输入的装配只有切片里那一个入口 —— 枚举命令 `grep -rn 'taskLayers' packages/cdd-engine/src --include=*.ts | grep -v __tests__` 上，「接线」（把 `graph.batches()` 落进 `JudgeInput` 的那一处）只在 `packages/cdd-engine/src/docs/judging/judge.ts` 的那一个入口里；同一条命令读到的其余行都不是接线：`docs/judging/judge.ts` 的字段声明与 `JudgeContext` 的传递、`docs/judging/invariants.ts` 的字段与它的读者、`run/gate/preflight.ts` 的层可用性判定。`AdvanceReads` 的两个调用点与 `cdd check` 都调那个入口。另取一份已证关闭的文档：带 `skipWhenClosed` 的行逐条打出 `<行 id>: skipped (closed document)`，不读成 pass。这些夹具同树、依次各取两处读数；warn-only 那一份是重的：它让「把 warn 当 block」这类改动必然红，而只看 block 夹具的式子对此永远绿 | `check.test.ts` 的等式臂与豁免读数臂 · `packages/cdd-engine/src/__tests__/slice-invariants.test.ts` 的单住处扫描（第二处 `taskLayers:` 接线） | 让命令换一套严重度挑选 → warn-only 夹具的两读数分叉，等式臂红；让 `doc-contract` 不再只挑 `block` → 同一臂红；让计划面不进层 → 计划面夹具的两个读数分叉，等式臂红；对坏块计划裸调会抛的 parse 或退 `2` → 坏块臂红；让判点只判 `doc-contract` 不报图问题、或把环上的部分分解读成层 → 环状计划臂红；省掉 yield 行、或让层规则在无层时读成 pass → 同一条臂红；让帧装配、`AdvanceReads` 或组合根再写一份自己的 try/catch 提取（切片外出现第四份）→ 同一条臂红；让 `surface/commands/` 的 shell、`AdvanceReads` 或组合根另写一处 `{docKey, path, content, taskLayers}` 字面（切片之外出现第二处接线）→ 接线臂红；让一行自行拼字或自行改字 → 字节相等臂红；把豁免行当作绿 → 豁免读数臂红 |
| A5 | band 与 clause 在位，且契约版本同步：五个承载 clause 的 band（docs-fix，加 `plan` · `phase-spec` · `single-spec` · `charter` 四个 review 类型）各引同一个 clause 且各出现一次；`wave` 与 `branch` **不**含它；docs-fix band 的 `**Written shape:**` 行对 D4 那三个退役串（`close[ -]gate` · `close re-reads` · `the gate judges`）**零残留**，即不把本轮自己的终检归给 close 或 gate 而只指向 clause 里那条命令；每个承载 band 各带自己的后果句；clause 写的是消费者的调用形态（`npx -y @oscaner-skills/cdd-engine@latest check`，不是本仓源码路径），旗标以轮次上下文的格子名为占位符写出（计划面 `--plan <INPUT_PLAN>` · 规格面 `--spec <INPUT_SPEC>` · charter 面 `--spec <INPUT_CHARTER>`），不是字面 shell 展开（格子是 prompt 文本，不是导出的环境变量）；docs-fix band 仍不含该技能引用键 | `packages/cdd-engine/src/surface/render/__tests__/render.test.ts` 的封存臂 · 固定行数臂 · 引用键臂，再加一条在位臂（clause 在五个 band 各出现一次、在两个代码面为零）与一条三个退役串的零残留期望 | 改 band 字节不升 `PROMPT_VERSION` → 封存臂红；把三个退役串任一写回 → 零残留臂红；把 clause 加进 `wave` 或 `branch` → 零在位臂红；只改一个文档面的行数不重取 → 行数臂红；clause 把 `--plan` 配给 charter 面 → 旗标映射臂红；clause 写成本仓源码路径 → 调用形态臂红 |
| A6 | 技能两句均在位且零引擎内部名：`cdd-docs-fix/SKILL.md` 含一条指向该命令的句子；不含引擎源码路径、类名与成员名。既有的零残留臂只扫 `packages/kairos/skills/**`（**不动**），clause 那一半由**渲染面**新臂守：五个承载 band 的渲染文本对同一个形态零命中 —— 扫的是渲染器的产物，不是 `templates.ts` 的注释（注释里的内部名是引擎自己的家），因此新臂与封存臂 · 固定行数臂同排住在 `render.test.ts`（头部分工段的三个退役串由 D4 那一行 grep 的一次性清查读出，不设臂） | `packages/kairos/tests/grep-sweep-regression.test.ts` 的零残留臂 · `packages/cdd-engine/src/surface/render/__tests__/render.test.ts` 的 clause 渲染臂（与封存臂 · 固定行数臂同排） · `skill-anatomy.test.ts` 的标题白名单 | 在技能里写引擎内部名 → 零残留臂红；往 clause 里写一个引擎内部名 → clause 渲染臂红；新增一个标题 → 白名单臂红 |
| A7 | 命令清单的枚举站点全在：`presentation-surface.test.ts` 从 `CLI_COMMANDS` 取集合的断言绿，引擎行、两个引擎 README 的 `## CLI` 表、kairos README 对的 CLI 段与根 README 对的 CLI 条按声明顺序枚举新命令；图源的两个文件同批修好，`pnpm run emit` 跑过；章程 Constraints 段那条手写括号枚举按 D7 的处置换成指向 `CLI_COMMANDS` 的说法（编排者 backfill，单独一次提交）；六份技能的读命令括号同批加入 `check`（D7 的处置） | `packages/kairos/tests/presentation-surface.test.ts` 的引擎行臂、表格顺序臂与全集臂 · `pnpm run emit:check` | 任一枚举站点漏掉新命令 → 对应的臂红（根 README、图源与章程那一行无臂：章程按 D7 的 backfill 单独提交，其余由一次性清查读）；只改计数措辞不改枚举 → 那些臂仍绿，所以计数措辞的退场不归它们，它是一次性清查读数（下文）；改了图源不跑 `emit` → `emit:check` 红；六份技能的括号漏改一处 → 无臂，由收口段的一次性清查读出（读数与植入各记一行） |
| A8 | **判点不碰树也不碰轮次（约束 2）**：在一棵脏树上、且 in-flight 记录仍被持有（持有者是一份未收的派发）时，`cdd check` 照旧判并给出退出码 `0` / `1`；跑完 refusal 记录、账本与 in-flight 记录的字节与跑前一致 | `check.test.ts` 的脏树持有臂（逐字节比这几处记录） | 让命令先调 `PreFlight#vet` → 脏树夹具被 `tree-clean` 拒而不是得到 `0` / `1`，该臂红；让它 settle 或写 refusal 记录 → 字节比较臂红 |

`pnpm run validate` 退 0 是这一期的收尾读数；`pnpm run emit:check` 本期**有触发**（D7 改图源），因此 `pnpm run emit` 必须先跑过，重新渲染的 HTML 与其余派生件一并提交、然后 `emit:check` 报告 fresh。**三条一次性清查**（不是门，删掉一条断言不会被任何断言看见，因此它们由一轮全文阅读读出，读数与植入各记一行）：其一，D7 表里每一处计数措辞已退场；其二，`packages/kairos/skills/**` 与 `templates.ts` 里不再有把本轮终检归给 close 或 gate 的句子 —— 这条清查用 D4 给出的那一行 grep 把整类扫空，判据是那三个退役串（`close[ -]gate` · `close re-reads` · `the gate judges`）零残留，不是「`gate` 这个裸词不许出现」；其三，六份技能 `**Invocation discipline**` 段里的读命令括号都已含 `check` —— 用 D7 的子集枚举命令读出那六个文件，逐个读它的括号是否已加入 `check`，判据是六个命中全部改写完毕。

## Rejected approaches

| 方案 | 死因 |
|---|---|
| #654 原案：技能侧在 fix 轮内跑 `cdd fix … --dry-run` 作终验 | 轮内到不了判点：未提交撞 `tree-clean`、提交后撞 `in-flight`（持有者就是本轮）。两轮实测见 `.kairos/cdd/2026-12-07-engine-doc-tooling-p56-design/phase-spec-fix-16-report.md` 与同工作区的 `plan-fix-4-report.md`；`.kairos/` 被忽略，因此这两条是本地读数 |
| 引擎在轮末复判 `doc-contract`，违规判 hard（issue 否决过的 postflight，本次重新评估） | 它救不回那一轮：子代理已提交，轮末 blocked 之后仍要再派一次 fix，而那次仍被派发前的同一行拒 —— 省下的正是它要省下的那一轮。它比现状强的只有一点（坏状态不再以 `APPROVED` 出现），这一点由 D1 在提交前达成 |
| 把 `doc-contract` 在 `STRUCTURE_ROWS` 里提前 | 行序承载的是权威与基线，不是时机。`vet` 第一处违规即拒，挪前只改变「哪句话被说出口」：一棵既脏又有结构违规的树会只报结构违规。而 `tree-clean` 必须在最前，派发时的冻结声明以干净树为基线 |
| 折进 `board` 或 `schema get` | `schema get` 自述「discovery, zero enforcement」，把强制放进它名下与它的声明矛盾；`board` 一个命令答两个问题（进度面与门禁面），两个消费方的下一次改动会互相拉扯 |
| 给该命令一个 `--type` 旗标 | 类型词已有唯一的家；手填等于第二处手写的家，且与派发路径按文档自身声明推断的口径分叉 |
| 本期一并修 `seat` 列的 `close` 席位 | 修法只有两条（给判点加过滤 · 删列），各自改变派发面或声明面的含义，需要自己的决策与成对夹具；本期只修消费面那几句散文，列本身按 D6 记缺陷 |

## Constraints

**四条 governing constraint：**

1. **一个判点。** D1 与 D3 已陈述的事实（同一 `Documents#judge`、同一严重度挑选、等式）不再在这里重述；本约束只加 D1 / D2 没说的那一部分。

   **被判输入的装配住文档切片，和 `JudgeInput` 同一个文件。** `JudgeInput` 的形状与 `taskLayers` 的接线在 `packages/cdd-engine/src/docs/judging/judge.ts` 里写一次，由 `packages/cdd-engine/src/docs/index.ts` 这一个门导出成一个入口；`AdvanceReads` 的两个调用点（计划面文档与声明类型文档）跟改成调它，`cdd check` 是这第三个读者。**这条装配今天没有可复用的入口**：`AdvanceReads` 的 `#judgeInputOf` 是类内的 ECMAScript 私有静态、两个调用点也在该类内，而喂它的 `#docOf` 要先有一帧派发请求 —— `surface/commands/` 的 shell 既 import 不到它，也装不出那一帧，照原样留着只会逼 shell 自己写一份 `{docKey, path, content, taskLayers}` 字面，而那正是「只写一次」要排除的第二处接线。搬家与下文的声明类型读取、下段的块提取是同一套处理：规则抬进切片、由切片那一个门导出、既有站点全部跟改。**「不得有第二处类型推断」有一个被指的东西**：声明类型的读取（抽 `doc-type:`、对着 `DOC_TYPE_VALUES` 收窄、落空时答 D3 列出的那个闭值）住在文档切片、由 `packages/cdd-engine/src/docs/index.ts` 这一个门导出，切片之外没有实现；四个既有站点（组合根 `packages/cdd-engine/src/bin.ts#Boot#docTypeOf` · 组合根 `packages/cdd-engine/src/bin.ts#Boot#docFactsOf` · `packages/cdd-engine/src/run/advance/reads.ts` 的私有读取器 · 切片内 `packages/cdd-engine/src/docs/world.ts` 的世界扫描，枚举命令见 D2）都经它读，`cdd check` 是第五个读者。**计划面必须带层**：层的集合是同一个 `TaskGraph` 在同一个 task-block 提取上的分解（`packages/cdd-engine/src/docs/judging/task-graph.ts#TaskGraph#batches`）；派发面由帧给出那张图，判点由文档自己的任务块给出同一张图 —— 同一个类、**同一套语法**（两次解析、一套语法：判点解析的是它自己那份文本），不是第二套分解。

   **「提取失败答 `null`」是一个类，今天有三份私有实现，本期把它抬成一个家。** 类的一句话是「计划文本 → 任务块，块语法坏时答 `null`」。枚举这个类的命令是：

   ```bash
   grep -rn 'TaskBlocks.parse(' packages/cdd-engine/src --include=*.ts | grep -v __tests__
   ```

   它的读数分两组。**答 `null` 的那一组各写一份 try/catch**：组合根 `packages/cdd-engine/src/bin.ts#Boot#blocksOf`、`packages/cdd-engine/src/run/advance/reads.ts#AdvanceReads#blocksOf`、`packages/cdd-engine/src/run/advance/frame.ts#blocksOf`（模块私有、未导出，因此 `surface/commands/` 的 shell 读不到它）。**故意会抛的那一组不是本类**：`packages/cdd-engine/src/surface/render/brief.ts` 的渲染读取、`packages/cdd-engine/src/docs/judging/task-graph.ts#TaskGraph#parse` 本身、`packages/cdd-engine/src/run/advance/lifecycle.ts` 的冻结比较 —— 各自的失败归各自的调用方，判点不裸调它们；`reads.ts` 另有一处不带面参数的 `TaskBlocks.parse`，是那份冻结读取的前半段。

   **主人是 `TaskGraph#parse` 旁一个答 `null` 的入口**（同住 `packages/cdd-engine/src/docs/judging/task-graph.ts`，由 `packages/cdd-engine/src/docs/index.ts` 这一个门导出）：帧装配（`#graphOf` 再由它答不出图）、`AdvanceReads`、组合根与 `cdd check` 四处调用点都读它，三份私有 try/catch 随改退场。判点读同一处，绝不裸调会抛的 parse —— 否则同一份坏块计划在判点会抛、在派发面会 yield（D3 的那一格）。
2. **门是门，读是读。** 不新增门行、不改门序、不写 refusal 记录、不 settle、不占 in-flight、不消耗轮次；`cdd check` 与 `board` 同属读命令。`--dry-run` 在任何写入之前返回这条既有事实（`PreFlight#vet` 与 `#settle` 的分离）不变。
3. **消费面纯度。** band 与 clause 只写消费者能打的东西（命令 · 退出码 · 渲染行）；引擎内部名（模块路径、类名、成员名）一律不进 `packages/kairos/skills/**`。技能只加一句指针，不加标题、不加节点、不加不变量。
4. **读数不假。** 判点跑的是同一个 `Documents#judge`，因此它继承同一套豁免：一份已证关闭的文档跳过 `RULE_REGISTRY` 里带 `skipWhenClosed` 的行；计划面的层读数只在任务块解析不了、或计划的任务图有环时缺席，且缺席时以 yield（`no-plan-layers`）报出，`wave-width-at-most-three` 因此在其余情形判它。**豁免不是通过** —— 输出必须把这一读数说出来，逐条一行 `<行 id>: skipped (closed document)`，用 `WORDS` 里 `checked:` 那组既有词，不得让一条被跳过的行读成一格绿。

**每条 governing constraint 都有红臂：** 约束 1 由 A2 的类型臂与它那条单住处臂、A4 的判据输入接线臂与计划面（含环状计划）夹具守住，约束 2 由 A8，约束 3 由 A6，约束 4 由 A4 里豁免行的读数臂。

**另五条：**

- **known defect（D6）**：`RULE_REGISTRY` 的 `seat` 列写着 `close` 而无读者，本期不修。它是本期的根因之一（散文与声明说同一件不存在的事），因此写在这里而不是悄悄略过；修它需要自己的决策。
- **测试只测引擎，夹具自持（D101）**：全部夹具是临时目录里自造的文档，不判本仓 `docs/kairos/**`。每条判据的违规臂与邻居臂成对，不新增规则行，因此不新增规则夹具。
- **发布**：`.changeset/` 两条 —— `@oscaner-skills/cdd-engine` 与 `@oscaner-skills/kairos` 均判 minor（新增一条读命令 · band 与技能文本的可见变更）。`emit` **有**触发项：D7 的图源改动，跑 `pnpm run emit` 并提交派生件。
- **语言**：本文件中文；band、clause 与技能文本英文，无中文镜像。
- **归属**：本规格是独立单规格，不注册进任何 charter。`2026-10-10-engine-doc-tooling` 的两条缺口（整体契约门禁、骨架生成）均已交付且此后只作契约，本规格不在其 Goal 或 Non-goals 的任何一行里。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-10 | 初稿：D1–D7（只读判点 `cdd check` · 类型由文档声明 · 自有输出面与退出契约 · 纪律落 band 与共享 clause · 门序零改动 · `seat` 列记缺陷 · 发布与计数散文扫尾）与 A1–A7；否决 dry-run 终验、轮末复判、行序前移、折进既有读命令、`--type` 旗标与本期修列 | [human] · Claude Opus 5 |
| v0.2 | 2026-12-10 | 首轮评审的十条发现落地：计划面归入等式定义域并由同一 `TaskGraph` 给出层（D3 · 约束 1 · A4）；定义域补入双旗标与无 `doc-type:` 两格，`slug:` 声明为不在域内（D3 · A3）；D2 改写为「声明优先、旗标兜底」的实情与它的复用单点；D7 把枚举站点列成表、计入两对 README 与两个图源，`emit` 改为有触发；D4 把承载 clause 的 band 定为五个，给出调用形态、旗标映射、review 侧严重度与 I2 分工，并同一句假话的第二次落点（技能头部）同批改写；finding 行改为一处产生者（D3 · A4 字节相等臂）；约束每条各配红臂并新增 A8；两处本地记录按工作区文件引用 | [human] · Claude Opus 5 |
| v0.3 | 2026-12-10 | 次轮评审的七条发现落地：`slug:` 缺席改判为 `presence@slug` 的 block 行、退 `1`，A3 的该夹具移入 block 臂（D3 · A3）；整类清查只在 D4 写一行 grep，A6 去掉 `close gate` 红臂、只留引擎内部名形态扫描（D4 · A6）；约束 4 丢掉枚举、指向声明处；D7 点名两份图源各自的计数 `tag` 与不含数字的替换物；输出面补入严重度分组与组标题（D3 · A3）；review 侧 `lens` 定为 `consistency`、节点 `judge`（D4）；A5 补入调用形态与三对「符号 → 旗标」（A5） | [human] · Claude Opus 5 |
| v0.4 | 2026-12-10 | 次轮评审 finding 3 的修正裁定落地：声明类型的读取不再「复用组合根上的方法」，规则本身抬进文档切片、由 `docs/index.ts` 导出成一个家，组合根 · `AdvanceReads` · `cdd check` 三处调用点读同一个入口（D2 · 约束 1）；A2 补入「只有一处实现」的读数、它的缝与两条红臂 | [human] · Claude Opus 5 |
| v0.5 | 2026-12-10 | 第三轮评审的六条发现落地：坏块计划写一格 —— 无层判、层规则 yield 并印 `no-plan-layers`，「抛错接 `null`」归两条路径共读的那一次提取（D3 · 约束 1 · 约束 4 · A4）；clause 那一半改由渲染面新臂守，既有技能扫描不动（A6）；声明类型的读取改写成一个类与四个站点，`Boot#docFactsOf` 与 `docs/world.ts` 一并跟改、`cdd check` 是第五个读者（D2 · 约束 1 · A2）；读取器的答案改成闭值，三个落空理由在 D3 列一次、A3 补「front matter 不成立」一读（D2 · D3 · A3）；被禁的句子形状收成一条、三个退役串同串引用（D4 · A5 · 收口段）；空组不印标题 · 豁免行逐条 `<行 id>: skipped (closed document)` · 结论字面住 `WORDS` 三处行形状写进 D3（D3 · A3 · A4） | [human] · Claude Opus 5 |
| v0.6 | 2026-12-10 | 第四轮评审的五条发现落地：「计划文本 → 任务块，块语法坏时答 `null`」写成一个类、一条枚举命令与一个主人，帧装配 · `AdvanceReads` · 组合根与判点共读（D3 · 约束 1 · A4）；旗标改为格子名占位符并显式禁止字面 shell 展开（D4 · A5）；声明读取器的三个落空理由按读取器行为定义、`absent-line` 补齐四种输入（D3 · A3）；D7 的枚举由一条命令读出，章程那一行按编排者 backfill 处置（D7 · A7）；A3 的输出面改点名成员（A3） | [human] · Claude Opus 5 |
| v0.7 | 2026-12-10 | 规划会话的开场回填：D7 的站点表里章程那一行在第四轮修复中重复落了一次，且重复的那一行少一格（三格对四列的头）。删掉重复行，表的读数仍是那条枚举命令加两种竖写形态的结果。该表不受任何规则判形（`change-history-row-shape` 只判变更史），因此它静默通过了四轮评审的门 | [human] · Claude Opus 5 |
| v0.8 | 2026-12-10 | 第五轮评审的三条 warn 落地：D7 补入「读命令子集」这一类、它的枚举命令与六个站点，处置定为 `check` 同批加入六份技能的括号（随 kairos changeset，不设臂，收口段一次性清查），A7 与收口段相应读数（D7 · A7）；判据输入的装配从 `AdvanceReads` 的私有静态搬进文档切片、与 `JudgeInput` 同住 `docs/judging/judge.ts` 成一个导出入口，`AdvanceReads` 两个调用点与判点同调，A4 加第二处 `taskLayers:` 接线的红臂（D2 · 约束 1 · A4）；计划面在判点下多判 `graph` 行会拒的图问题、行由 `TaskGraph#detailLine` 产出，等式与退出码按面写死（计划面是 `graph` 与 `doc-contract` 两行），环状计划先报图问题且部分分解不进读数，A4 加环状计划夹具，D4 的 clause 与计划面后果句各补半句，约束 4 的层缺席补入环（D3 · D4 · 约束 4 · A4） | [human] · Claude Opus 5 |
| v0.9 | 2026-12-10 | **交付**：分支 `feat/doc-gate-check` 上九个任务六层全数落地 —— `cdd check` 只读判点（声明 · shell · 判读门 · 输出面 · 接线）、三次「一个家」抬升（声明类型窄化 · 计划块提取 · finding 行产生者）、共享 clause 进五个承载 band、六份技能的读命令括号与九个枚举站点、图源重渲染、changeset ×2（均 minor）、章程 CLI 行 backfill；六轮 wave review 与一轮分支终审（层扣留的图问题类修复）后 APPROVED，收口读数 `pnpm run validate` 退出 0，读数与差异登记在 `docs/kairos/records/2026-12-10-doc-gate-check-design.md` | [human] · Claude Opus 5 |
