---
title: 'Review-convergence（评审循环的纯收敛）'
doc-type: single-spec
date: 2026-12-08
slug: 2026-12-08-review-convergence-design
author: '[human] · Claude Opus 5（cdd-design 元层裁定 → 独立单规格）'
issues: '（无 —— 由设计会话直接裁定，无外部登记）'
---

## Background & root cause

**问题**：把 `doc-drift` 与用户裁定排除之后，评审—修复循环仍不收敛。每一轮都成立，每一轮都没有新输入。

**读数来源**：P56 两条评审线的承运者留在 `.kairos/cdd/2026-12-07-engine-doc-tooling-p56-design/`，是一组 `*-review-*.json`，每份带 `findings` 数组。复算命令：

```bash
python3 -c "import json,glob;f=glob.glob('.kairos/cdd/2026-12-07-engine-doc-tooling-p56-design/*-review-*.json');print(len(f),sum(len(json.load(open(p)).get('findings',[])) for p in f))"
```

它同时印承运者份数与 `findings` 总数。下面每一条读数都从这个命令出发。

**根因只有一条**：一个事实在文档里被抄成几份，评审每轮报其中一份，修复改那一份，其余各份留到下一轮。四类被 `summary` 措辞指认的事实，各自的形态与缺的那一句列在 `docs/kairos/records/p56-review-rounds.md` 的 `## 归因：四类，各有一个「缺的措辞」` 表里；那份记录的 `## 决定性读数` 另有「证据形态 × 条数」表，给出每条 finding 的证据形态。归簇本身是**判断**（`summary` 首段措辞 + 逐条读），不是数；可复算的只有上面那一条命令。

**读数分两节** —— 与本文 `## Acceptance` 规定的记录规则同形。**实测**只写复算命令与它直接印出的数：上面那条命令印出承运者的份数与 `findings` 的总数。**判断**写明归簇的方法与抽样方式，并声明它是判断：

- 归簇方法：逐条读 `findings` 的 `summary` 首段，按它指认的事实形态归簇，再把同簇条目按 `section` 字段落到节上；样本是全部条目，不是抽样。
- 读数一：落在「已被评过的节」上的条数，规格线高于计划线；一节的重访次数最高者在十余轮里持续出现。
- 读数二：存在若干轮，其全部 `findings` 都落在已被评过的节上 —— 这些轮里没有任何新地面被踩到。
- 读数三：计划线在末段出现每轮条数回升，回升段的 `findings` 逐条读后归到同一个动作 —— 撤回一批已写的内容。

**为什么现有规则够不到**：`cdd-spec-writer` 与 `cdd-plan` 的 `claim shape` 三条（`pin` · `count` · `narrative`）规定一句关于树的断言**长什么样**，不规定**同一事实该写几遍**。`cdd-docs-review` 规定了缺陷的判读，不规定一条 finding 该覆盖多少实例。文档修复这一面只有引擎渲染的派发文本，**没有任何程序**；因此当一轮的 `capability` 让文档面只读、由编排者分批粘贴 `needs-document-edit` 字节时，那只手读不到任何修复程序 —— 而回升段的 `findings` 正是出自那只手写的字节。

**一条附带的悬空承诺**：P56 计划第 9 轮的四条 `REJECTED` 裁定声明它们各自指向的约束「已写进 `docs/kairos/records/p56-review-rounds.md`」，而那份记录里没有这四条。它们今天只住在 `plan-review-9` 的裁定里 —— 那份载体不随仓发布；P56 规格也没有一个「撤回落款」节收住它们。本相位要复活同一批工作，那四条约束必须先有一个可读的家，这个家就是本文的 `## Constraints`。

## Design decisions

### D1 — 一个事实一处陈述（建稿面）

在 `cdd-spec-writer` 与 `cdd-plan` 的 `claim shape` 块内、三条 bullet **之前**加一句，两侧**逐字节相同**：

> **One fact, one statement.** When two sections need the same fact, one of them states it and the other points at that statement — a restatement is a second copy that only one of the two will get updated, and the gap is then found one round at a time.

三处取舍：

- **不新增第四条 bullet。** 规则写成列表**之前**的一句陈述；判它的是两条新断言，加在 `packages/kairos/tests/claim-shapes.test.ts` 的 `claimShapeBullets` 之上：该块恰为三行，且**该句所在行的下一行恰是该块第一条 claim-shape bullet**（邻接）。**该句自成一个段落：其上一行为空行、下一行紧接 `pin`** —— 同一句、同一缩进，缺了这行空行就在两侧并进不同的结构：`packages/kairos/skills/cdd-plan/SKILL.md` 的 `author-plan` 段里该句上一行是同缩进的兄弟 bullet，紧接其后书写会让它成为那条 bullet 的 lazy continuation，规则被并进「Entry-level `Consumes` / `Produces`」那一项；`packages/kairos/skills/cdd-spec-writer/SKILL.md` 的 `author-spec` 段的上一行是散文引导句，同样的字节在那里并进引导句那一段。两种都不是一句独立的陈述，而两侧落进的结构还不一样。**「该块」的外延只有这一处定义** —— 包住三条 claim-shape bullet 的**同缩进 bullet run**：自首条 bullet 起逐行向上向下收，遇非同缩进行即止。实测今天这个外延的形状：`packages/kairos/skills/cdd-plan/SKILL.md` 的 `author-plan` 段是 7 行（三条 claim-shape bullet 与同缩进的兄弟 bullet 连成一串），`packages/kairos/skills/cdd-spec-writer/SKILL.md` 的 `author-spec` 段是 3 行。于是这条计数臂的三种状态都落在可测处：今天 7 行 → 臂红；本句以非 bullet 句落在 `pin` 之前 → 那一串被切断、该 run 是 3 行 → 臂绿；本句若写成与三条 bullet 同缩进的**第四条 bullet**（按本设计它落在 `pin` 之前）→ run 变 4 行（`cdd-spec-writer`）或 8 行（`cdd-plan`）→ 臂红。所以**该句与这条计数臂同批落地，落地之前该臂在 `cdd-plan` 一侧是红的** —— 先落臂后落句会在 `pnpm run validate` 上红，那时该改的是树的落点，不是把外延放宽成「三条前缀 bullet」。「块首句不是 bullet」判不了这件事 —— `nodeText` 交回整段节点，首行是 `###` 标题，本来就不是 bullet，而引导句本身不稀缺：`cdd-spec-writer` 已有引导句，`cdd-plan` 由本相位新增；三种植入（写成第四条 bullet · 写到列表之后 · 只改一侧）它都绿。存在性臂本身仍只过滤 `pin` / `count` / `narrative` 三个前缀，所以「写成第四条 bullet」由这条计数臂判，不由存在性臂判。
- **避开 `pin` 的用词。** `pin` 的「one fact points to one **place**」指树上的一处；本句说的是文档里的一处**陈述**，因此用 `statement`，不用 `place`。
- **两侧同字节，由 twin 臂比一组写死的字节。** 今天的 twin 臂只比 bullet 组；本相位的臂比的是**该句上一行的空行 + 新句所在行 + 三条 claim-shape bullet，按文档序，缩进与字节同算** —— 这组被比的字节**只在这里定义一次**，A1 此后只指回这一处、不重述它；删掉任一侧的那个空行 → twin 臂红。它与「该块」**不是同一个集合**：该块是同缩进 bullet run，引导句落在块外并切断那一串，run 里的兄弟 bullet 也不进比对。两侧的引导句行按设计就不同字节 —— `packages/kairos/skills/cdd-spec-writer/SKILL.md` 的 `author-spec` 段本有一句散文引导句，`packages/kairos/skills/cdd-plan/SKILL.md` 的 `author-plan` 段的上一行是同缩进的 bullet 兄弟 —— 所以 twin 比的是本相位新增的那个空行与其后一行（该句），加三条 bullet，单侧改动即红。

### D2 — 一条 finding 报它的类（评审面）

在 `cdd-docs-review` 的 `carry` 节点加一句：

> **A finding names its class, not one instance.** When the defect is a kind — a fact restated in four places, an enumeration that disagrees with its own source — the finding lists every instance it can prove and carries the one command that enumerates them; a finding that cites a single instance it did not sweep hands the next round the work it had already found.

它要求**带一条可跑的命令**，所以不能靠声明满足：漏掉的实例在下一轮成为一条新 finding。

判它的是 `packages/kairos/tests/self-review-obligations.test.ts` 的一条节点落点断言：该句必须在 `carry` 节点内。今天与 `carry` 节点有关的既有断言只有严重度来源那一条 —— `nodeOf(source, "carry")` 必须含校准词 —— 所以把一句移到别的节点不触红；落点断言是本相位新加的。

### D3 — 文档修复面有程序，且只有一个家

**提炼 `cdd-docs-fix`**，与 `cdd-docs-review` 同族：一趟程序，无自环，`role: utility` / `family: onepass`。四个节点：

```
read-findings → apply → sweep → dispositions
```

- `read-findings` — 读载体与 ruling，**先验证再改**
- `apply` — 把 finding 落到被判文档，改类不改点
- `sweep` — 反向普查：改完一处，重读所有指着它的地方
- `dispositions` — 每条 finding 一条，键同 band

**划分依据 —— band 留「关轮时会判的」，技能留「轮里要想的」**：

| 留在 band（关轮判它） | 进技能（轮里想它） |
|---|---|
| `Written shape`（`line-coordinate` · `live-arithmetic`） | 改类不改点 |
| `Table cells` · `Escaped pipes` | 反向普查 |
| dispositions · rulings · capability · draft fields | |

两条程序句：

> **Close the class, not the instance.** A finding that is one instance of a kind is repaired only when the command that found it returns empty across the whole document — the cited instance is the sample, never the extent.
>
> **Sweep the referrers.** After an edit, re-read every place that pointed at what you changed — a section number, a section title, a record section's name, a test title, a release note. A deletion removes its subject, never the sentences that named it.

**为什么必须是技能，而不是 band 里的一段话**：band 只渲染给派发轮。当 `capability` 让文档面只读时，字节由编排者粘贴 —— 那只手读 `cdd-dev`，从不读 band。同一条程序有两个消费者，`cdd-docs-review` 已是这个形状：一个家，两个指针。

**指针两处，一句话各一处。** band 的 `docs-fix` 段加一行，形状照抄 `packages/cdd-engine/src/surface/render/templates.ts#CALIBRATE_POINTER`：

> this round's repair procedure lives in the `kairos:cdd-docs-fix` procedure — in its entry and in its steps

`cdd-dev` 的 `NEXT-LOOP` 节点加一行同类指针 —— 该节点正是 `needs-document-edit` 行被交出的地方 —— 指明文档面的修复由本程序承载。两行都只指路，不复述程序内容。

**ship 面同批。** 新技能进 `packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ROSTER`（`role: utility` · `family: onepass`）。`family` 进判据（A5）；`role` 退回设计事实 —— `SkillRosterRow.role` 今天在树上没有读者（名册的形状臂按 `family` 判 loop / close / onepass），补一条只读一个没人读的字段的臂是给装饰加机器。这个字段今天没有读者本身是一条树事实，是下一相位的候选，不是本相位的判据。名册是唯一的数，其余每一处不再各自写数：

- `packages/kairos/README.md` 与 `packages/kairos/README.zh-CN.md` 的 `## Skills` 表 —— 行即成员，不写计数；表首那句「six skills share the `cdd-*` family name」改成指名的成员句。`## Installation` 是包级安装表，那里一行都不用动。
- README 家族其余每一处技能计数句 —— 根 `README.md` 与 `README.zh-CN.md` 的插件表行与目录树行，根 `README.md` 与 `README.zh-CN.md` 的 **`## What this is` / 「这是什么」技能计数 bullet**（它既不是插件表行，也不是目录树行），以及 `packages/kairos/README.md` 与 `packages/kairos/README.zh-CN.md` 的引言句与 `## Skills` 表首句 —— 去掉数字，或改成指名的成员句。
- `packages/cdd-engine/src/docs/identity/skill-anatomy.ts` 的 `closedSetRule`、`SKILL_ROSTER` 注释与 `SkillRosterRow` 的文档注释（`The six-skill roster row — … the P4 closed set's data`）、`packages/kairos/tests/helpers.ts` 的 `EXPECTED` 注释 —— `six-set` / `six-skill` 的散文与诊断词同样处理。
- 测试文件里的散文、断言诊断与测试标题：`packages/kairos/tests/presentation-surface.test.ts` 的目录扫描注释与两处 `toBe` 的诊断词（`must be exactly the shipped 6 skills` · `skill table must carry exactly the shipped 6 skills`）、`packages/kairos/tests/skill-anatomy.test.ts` 的测试标题 `the six SKILL.md products pass the skill-anatomy contract` 与文件头注释（`kairos owns its shipped six SKILL.md products`）、`packages/kairos/tests/words.test.ts` 的文件头注释 · `SKILLS_ROOT` 注释 · `SKILL_FILES` 注释（`the six SKILL.md products` · `the six SKILL.md absolute paths`）与测试标题（`the six SKILL.md products carry zero guard-ban vocabulary`）、`packages/kairos/tests/self-review-obligations.test.ts` 与 `packages/kairos/tests/skill-surface-consistency.test.ts` 各一处 `ROSTER` 注释（`the closed six-skill roster on disk`）、`packages/kairos/tests/grep-sweep-regression.test.ts` 的两处注释、`packages/kairos/tests/recovery-wording.test.ts` 的 `closed six-skill consumer surface` —— 计数词去掉或改指名。**实测：A11 的同一读数今天在 `packages/kairos/tests/**` 上是 15 处命中，逐处都在这份清单里** —— 清单即该面的全集，不是抽样。
- 其余 ship 面同样不再各自写数：`AGENTS.md` 的布局行（`packages/kairos/skills/` 那一行）、`docs/diagrams/src/architecture.en.json` 与 `architecture.zh-CN.json` 的插件注记、`templates/report/issue-body.json` 的 `components` —— 带计数的三处文件（`AGENTS.md` 与两份架构图源）把计数退成成员枚举，`templates/report/issue-body.json` 本来不含计数、只补成员 `kairos:cdd-docs-fix`。两条读数分工：成员臂判成员在位（`rg -c 'cdd-docs-fix'` 对四份文件各印 1），零残留臂判 `AGENTS.md` 与两份架构图源上的计数退场。
- `packages/kairos/tests/presentation-surface.test.ts` 的两处 `toBe(6)` —— 改成从名册读出（`helpers.ts#EXPECTED` 已由 `SKILL_ROSTER` 派生），不是改成 7；硬码 6 与硬码 7 是同一个缺陷换一个数。
- `packages/kairos/tests/self-review-obligations.test.ts` 的硬码 `ROSTER` —— 它喂给 `SkillSurface.of()`，臂 ①–④ 按它读文件，所以那几条「恰好三处 / 别无他处」的臂读的是一个不随名册增长的集合，第 7 个技能落盘后仍在一份过时的成员表上判绿。它从 `SKILL_ROSTER` 派生（与 `helpers.ts#EXPECTED` 同一手法），不接受「写明它是刻意保留的第二份成员表」—— 一份不随真名册增长的成员表驱动的臂，判的不是它所声称的东西。

「the P4 closed set」与随它成立的那句「the 9th seat is vacant」一并去掉 —— 登记表的身份由它声明的东西承载，不由它被哪个相位生出来。

### D4 — 那个悬空承诺指回它的真实家

`docs/kairos/records/p56-review-rounds.md` 补一处指回：`plan-review-9` 的四条约束今天只住在那份裁定里，由本文的 `## Constraints` 接住 —— 记录里没有它们，P56 规格也没有一个「撤回落款」节。修的是**指针**，不是内容 —— 四条约束本身进本文的 `## Constraints`，指针指向本文的那一节。

### D5 — 每条验收行的红臂是一个可植入的输入

> **D5 — 每条验收行的红臂是一个可植入的输入。** 一行写「X → 红」，必须同时说清**改哪个字节会让它红**；新增的臂必须给出植入方式 —— 改哪一侧、插哪一行、换成什么值。一条说不出植入方式的红臂不是判据，是一条关于判据的愿望。

**外延先量后写。** 一条判据若点名一个外延 —— 一个块、一个字节集、一组文件、一条区间 —— 就先把它的今天的实际形状测一次，并把测量结果写进那一行；外延与被测量不符的判据，改外延，不改措辞。

理由：本轮三条 blocker 是同一件事的重复发生 —— 一条判据声称的臂在今天的树上不存在，或者恒绿；而 D2 自己写着「报它的类，不是报一处实例」。规格自己不照做，就没有资格要求别人照做。D5 同时覆盖既有的 A1–A12（`## Acceptance` 每一行按它重述，并给出植入列）与未来新增的行。

## Acceptance

**验收只判可观察的程序面，不判效果。** 效果主张（同样的质量下轮次更少）依赖一份缺陷分布不可控的待评审文档，不可复现；它进记录，不进判据。

**效果读数进记录，且分两节。** 实测节只写复算命令与由它直接读出的数；判断节写明归簇的方法与抽样方式，并声明它是判断。把一次读的结论写成一行数值，下一个人会以为它可以复算。

**每一行都带植入方式（D5）：** 判据列写「什么必须成立」，红臂列写「哪条断言会红」，植入列写「改哪个字节让它红」。一条写不出植入方式的行不留在本表里。

缝全部落在既有文件里，逐处如下 —— A1 · A2 · A3 的臂与 A9 的段内命中断言由本相位新增，A12 把既有臂从硬码改成派生并加一条源形臂（不写总数：列全，或者不数）：

- **`packages/kairos/tests/claim-shapes.test.ts`** —— twin 臂（比 D1 写死的那组字节）、bullet 计数臂与邻接臂
- **`packages/kairos/tests/self-review-obligations.test.ts`** —— `carry` 节点的落点断言（A3），以及第 ④ 条 round-log 臂旁新增的 `NEXT-LOOP` 段内命中断言（A9）
- **`packages/kairos/tests/skill-anatomy.test.ts`** —— heading 注册表与名册双向臂
- **`packages/kairos/tests/presentation-surface.test.ts`** —— README `## Skills` 表与目录扫描的双向臂（两处 `toBe(6)` 改派生），以及 A12 那条判实参是 `EXPECTED` 的源形臂
- **`packages/kairos/tests/grep-sweep-regression.test.ts`** —— 技能散文里引擎内部名的零命中臂（A7）
- **`packages/cdd-engine/src/surface/render/__tests__/render.test.ts`** —— 封版契约

| # | 判据 | 红臂 | 植入 |
|---|---|---|---|
| A1 | D1 的那一句在 `cdd-spec-writer` 与 `cdd-plan` 两侧逐字节相同 | 只改一侧 → `claim-shapes.test.ts` 的 twin 臂红（比对 D1 第三处写死的那组字节） | 在一侧把句中的 `statement` 改成 `place`；或删掉任一侧新句上方的那个空行 |
| A2 | 该块（同缩进 bullet run，外延只在 D1 定义一次）恰为三行，且新句所在行的下一行恰是该块第一条 claim-shape bullet（邻接；不是「块首句不是 bullet」）；该句与这条计数臂**同批落地** —— 实测今天 `cdd-plan` 的 run 是 7 行，落地前该臂在那一侧是红的 | 写成第四条 bullet → bullet 计数臂红（实测 run 变 4 行或 8 行）；写到列表之后 → 邻接臂红；只改一侧 → twin 臂红；存在性臂仍只读 `pin` / `count` / `narrative` 三前缀 | 三种植入各一条：把新句写成与三条 bullet 同缩进的第四条 bullet；把新句搬到三条 bullet 之后；只在一侧移动该句 |
| A3 | D2 的那一句在 `cdd-docs-review` 的 `carry` 节点内 | 移到别的节点 → `self-review-obligations.test.ts` 的落点断言红 | 把该句从 `carry` 段剪下、粘到相邻节点的段落里 |
| A4 | `cdd-spec-writer` · `cdd-plan` · `cdd-docs-review` · `cdd-dev` 四份既有技能文件的 heading 集不变（`cdd-dev` 的指针是一行，不是 heading）；`cdd-docs-fix` 的 heading 由 A5 与 anatomy 契约判 | 加一个 `###` → `skill-anatomy.test.ts` 的 heading 注册表红 | 在四份文件中任一份的正文插入一行 `### Extra`（或把指针写成一个新节点） |
| A5 | `packages/kairos/skills/cdd-docs-fix/SKILL.md` 存在，`packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ROSTER` 收 `cdd-docs-fix` 且与技能目录扫描双向相等，且 `family` 为 `onepass`（判据只读成员与 `family` —— 两者在树上都有读者；`role` 是设计事实，不进判据） | 少列或多列 → `skill-anatomy.test.ts` 的名册臂红；把该行的 `family` 改成 `loop` → 形状臂红 | 只加技能目录、不加名册行（或反之）；把该行的 `family` 改成 `loop` |
| A6 | `docs-fix` band 含一行指向该程序的指针，`$version` 已推进且封版通过 | 改 band 不推进 `$version` → `render.test.ts` 的封版臂红 | 在 band 的 `docs-fix` 段加一行而 `$version` 不动 |
| A7 | 技能散文中引擎内部名的计数仍为零；读数是 `grep-sweep-regression.test.ts` 的 `hits(internalShape)` 零命中臂，扫描面是 `packages/kairos/skills/**`，新技能自动在内 | 写出一个内部名 → 该零命中臂红 | 在 `cdd-docs-fix/SKILL.md` 里写一个引擎源路径或一个名册类名 |
| A8 | 本文件无未替换的骨架槽位；读数与形状门读同一面 —— 先把行内代码段抹掉再数槽位：`perl -ne 's/\x60[^\x60]*\x60//g; $n += () = /:::fill/g; END { print "$n\n" }' <本文件>` 印出 0（`\x60` 是反引号）。反向对照：同一条命令在 `schema get single-spec --output skeleton <临时路径>` 生成的骨架文件上印出非零数。这是**定点读数，不是门** —— 今天没有任何门判未替换槽位（`:::fill` 是 holder 状态，文档契约只 refuse `severity: block` 的 finding），本相位不加这样的门 | 印出的数非零 → 红 | 在正文单独一行插入 `:::fill constraints`；反向对照用骨架文件证明同一命令不是空转 |
| A9 | `cdd-dev` 的 `NEXT-LOOP` 节点内有一行指向 `kairos:cdd-docs-fix` 的指针，由 `self-review-obligations.test.ts` 第 ④ 条 round-log 臂旁的段内命中断言判（该文件已有 `nodeOf(source, "NEXT-LOOP")` 的同形助手） | 删掉该行或移出该节点 → 该段内命中断言红（不是一次手读） | 删掉指针行；再粘到相邻节点下 |
| A10 | `p56-review-rounds.md` 的指针在场，且指向本文的 `## Constraints` | 指针缺席或指向别的节 → 记录侧的定点读数失配 | 删掉指针句，或把它指向 `## Acceptance` |
| A11 | 扫描面是四份 README、`skill-anatomy.ts`、`packages/kairos/tests/**`（含 `helpers.ts`）、`AGENTS.md` 与 `docs/diagrams/src/architecture.en.json` · `architecture.zh-CN.json` 上的技能计数零残留（按目录写，不逐文件枚举 —— 逐文件枚举已连续两轮漏项）；`templates/report/issue-body.json` 只含成员、不含计数，不入该读数，它的成员读数与上述四份的成员臂同形（`rg -c 'cdd-docs-fix'` 各印 1）。**允许的例外为零** —— 该面上的每一处计数残留都在 D3 的清单里（含 D3「其余 ship 面」那一条新增的三面），所以判据落地后该面回到 0。该读数只在扫描面之外执行 —— 把这条语法作用于它自己的源码会印出 1 命中，住进被扫目录即恒非零 —— 读数是 `/\b(?:six\|6)\b[^\n]{0,24}?(?:skills?\|sets?\|cdd-\*)\|六个?[^\n]{0,12}?技能/i` 的命中数（大小写不敏感；名词类含 `set`，故 `six-set` 在内；覆盖中文） | 任一处重新写死数字，或写回 `Six skills` / `six-set` / 「六个技能」形态 → 该读数非零、零读数臂红 | 三条植入各一句：向任一 README 写回 `Six skills share`；向 `helpers.ts` 的 `EXPECTED` 注释写回 `six-set`；向 `closedSetRule` 写回 `CLOSED six-set` —— 各跑同一读数，三次都非零。另两处同形植入：向 `AGENTS.md` 的布局行写回 `the six skills`、把 `6 cdd-* skills` 写回任一架构图源 → 各非零一次。反向对照：同一读数在 `skill-anatomy.ts` 与 `helpers.ts` 的 `six-set` / `six-skill` 散文上已有命中，且在 `git show develop:AGENTS.md` 与 `git show develop:docs/diagrams/src/architecture.en.json` 上各印 1，不是空转 |
| A12 | `presentation-surface.test.ts` 的两处 `toBe` 从名册派生，且判的是**派生本身** —— 一条源形臂断言这两处 `toBe` 的实参是 `helpers.ts#EXPECTED`，不是字面量（本相位落地后 7 个技能目录与字面 `7` 相等，按值比对的臂恒绿，故判源形） | 把任一处 `toBe` 的实参换成字面 `7` → 源形臂红；把 `helpers.ts#EXPECTED` 换成字面 `6` → 派生臂红 | 先把 `helpers.ts#EXPECTED` 换成字面 `6`；再把任一 `toBe` 的实参换成字面 `7` —— 两条各红一次 |

## Rejected approaches

| 方案 | 死因 |
|---|---|
| 骨架给每节一个 `Owner:` 槽，非家节只能写指针 | 「两节是否在讲同一事实」是内容判断。骨架只能保证槽位存在，判不了指针指得对不对；再进一步就是内容判断穿结构外衣 |
| 引擎每轮派发自动注入「引用者清单」 | 「谁指着我刚改的这个事实」本身是内容判断。机械能枚举的只有 token 级引用者，而残留引用用的是**指向方式**（节编号 · 节标题 · 记录节名 · 测试标题 · 发布说明句子），token 级扫描恰好漏掉全部真实例；否则清单就是整篇全文 |
| 只做 D1（量最大的一笔） | 三个手法是同一个循环的三面。拆到两个相位，「轮次减少」永远缺一角，无法在同一份记录里读数 |
| 把修复程序写进 `cdd-dev` | 派发轮读 band、编排者读 `cdd-dev` —— 同一程序两个家 |
| 把代码 fix 与文档 fix 合成一个技能 | 代码侧的程序（验证再改 · 红绿驱动）与文档侧（单元格 · 变更历史行 · 引用者普查）零重叠；合并即「需要 and 才能解释的名字」 |
| 加一条「同一节不得重复出 finding」的判据 | channel：评审把第二条 finding 换个节名写就满足了。同理拒绝轮数上限与 `class-done` 字段 |

## Constraints

**四条 governing constraint**（P56 计划第 9 轮 `REJECTED` 裁定所指的约束；那些裁定的载体不随仓发布，本相位把它们收在这里，逐条受其约束）：

1. **追加的工作必须有规格锚点** —— 否则「计划覆盖了哪些规格节」与「哪些规格节没有计划」两个方向同时看不见它。
2. **两个写作节点的共享 bullet 由 twin 臂要求逐字节相同** —— 只改一侧则另一侧不绿。
3. **新规则加在 `claim shape` 列表之前，不新增第四条 bullet** —— 存在性臂只过滤三个前缀。
4. **一份共享的规则靠字节相同来守，靠措辞一致守不住。**

**另五条**：

- **不是门，是程序。** 三处改动作为**规则**不进 CI —— 不加 refusal、不加字段、不判文档内容；判它们是否在位的臂是 `## Acceptance` 自己的事（A1 · A2 · A3 新增，A9 在 `self-review-obligations.test.ts` 新增，A12 改派生）。满足条件由下一轮自己显形，判官仍是循环。
- **验收不放宽。** `APPROVED` 仍是零 finding；本相位只减少到达它的轮数。
- **只管文档面。** 代码 `fix` 面已有程序承载，本相位不并它。
- **技能与它的两处指针同相位落地。** 技能先落而指针未落，是一份没有活读者的产物；指针先落而技能未落，是一句悬空的指令。两者之间不留一个相位。
- **语言纪律**：本文中文；`packages/kairos/skills/**` 与其生成骨架英文主源。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-08 | 初稿：三手法（建稿面一处陈述 · 评审面报类 · 修复面提炼程序）+ 四条 governing constraint；验收只判程序面。 | Claude Opus 5（编排者） |
| v0.2 | 2026-12-08 | 评审轮 1 的七条 finding 全部落地：三条红臂改落到真实测试缝（twin 臂扩到整块 · bullet 计数臂 · `carry` 落点断言）；ship 面点回 `## Skills` 表并改为从名册派生；悬空承诺指回本文 `## Constraints`；读数块按实测 / 判断两节重分；补 `cdd-dev` 与记录指针两条判据；`另四条` 改 `另五条`。 | Claude Opus 5（编排者） |
| v0.3 | 2026-12-08 | 本轮重跑，三处按裁定收紧：A2 的判据改成「该块首句不是 bullet」（与裁定 1 的定向一致，原写法只判「新句所在行」）；A11 写明零残留读数的 token 形态（`\b(six\|6)-?(skill\|set\|seat)`）；缝清单不再声称全部已存在，改成「都落在既有文件里，A1 · A2 · A3 的臂本相位新增、A12 改派生」。 | Claude Opus 5（编排者） |
| v0.4 | 2026-12-08 | 评审轮 2 的八条 finding 全部落地：新增 D5（每条验收行的红臂是一个可植入的输入），A1–A12 逐行补上植入方式；A2 改为邻接（新句所在行的下一行恰是列表首行）并删掉「首句不是 bullet」那半句；A8 改为定点读数、带骨架反向对照，且不再记在文档契约名下；A11 读数覆盖空格与中文两种真实形态并加反向对照；D3 收全 ship 面每一处技能计数句（含两份根 README 的技能计数 bullet、测试散文与测试标题）并把 `self-review-obligations.test.ts` 的硬码 `ROSTER` 改为从名册派生；A4 逐份点名四份既有技能文件；D2 的树事实改成 `carry` 节点上唯一的既有断言；约束的主语收窄到规则本身；A7 点名 `grep-sweep-regression.test.ts` 的零命中臂并进缝清单，A9 落到第 ④ 条 round-log 臂旁。 | Claude Opus 5（编排者） |
| v0.5 | 2026-12-08 | 评审轮 3 的五条 finding 全部落地：「该块」的外延只在 D1 定义一次（从首条 claim-shape bullet 起算至其下最后一条同缩进 bullet 止），该句与计数臂同批落地、落地前在 `cdd-plan` 一侧是红的，引导句的不对称写准（`cdd-spec-writer` 已有、`cdd-plan` 本相位新增）；A5 只判成员与 `family`，`role` 退回 D3 的设计事实（该字段今天无读者，记为下一相位候选）；D3 第 3 条补上 `SkillRosterRow` 的文档注释，第 4 条删掉错挂在文件头 ④ 下的计数句；A11 的读数改成大小写不敏感、名词类含 `set` 的形态，并给出三条植入与四份 README 之外的测试面扫描；band 指针去掉步数。 | Claude Opus 5（编排者） |
| v0.6 | 2026-12-08 | 评审轮 4 的四条 finding 全部落地，并按跨条裁定给 D5 补「外延先量后写」：D1 的「该块」改定义为包住三条 claim-shape bullet 的同缩进 bullet run，并写出实测三段（今天 7 行 → 臂红 · 引导句落地后 3 行 → 臂绿 · 写成第四条 bullet 则 4 行或 8 行 → 臂红）；twin 臂比对的字节集收成一处写死（新句所在行 + 三条 bullet），并写明它与该块不是同一个集合，A1 只指回那一处；A12 改成判派生本身（新增源形臂，删掉「硬码 7 → 红」）；D3 第 4 条补上 `words.test.ts` · `skill-surface-consistency.test.ts` 与 `skill-anatomy.test.ts` 的文件头注释，并记下该面的实测读数；A11 的扫描面改写成 `packages/kairos/tests/**` 加零条例外与实测读数。 | Claude Opus 5（编排者） |
| v0.7 | 2026-12-08 | 评审轮 5 的三条 finding 全部落地：A11 删掉那个总数（原先那个数只对 `packages/kairos/tests/**` 一侧成立），只留「允许的例外为零」并指向 D3 的清单；D1 的插入规格写明该句自成一个段落（其上一行为空行、下一行紧接 `pin`），并把 twin 的字节集扩成「该句上一行的空行 + 新句所在行 + 三条 claim-shape bullet」，删掉任一侧的空行即红；A1 的臂列收成指针（比对 D1 写死的那组字节），不再逐字重述。 | Claude Opus 5（编排者） |
| v0.8 | 2026-12-09 | 分支末审 R1 的文档半落地：D3 补「其余 ship 面」一条（`AGENTS.md` 布局行 · 两份架构图源 · `templates/report/issue-body.json`），A11 的扫描面、例外为零自证与反向对照三段一并改成实测面 —— 只改面不改自证会在旧面上自证。 | Claude Opus 5（编排者） |
| v0.9 | 2026-12-09 | **闭合**。D1–D5 全部落地：`cdd-spec-writer` 与 `cdd-plan` 各得一句 `One fact, one statement`（twin 臂比「空行 + 该句 + 三条 bullet」，另加 bullet 计数臂与邻接臂）· `cdd-docs-review` 的 `carry` 节点得「报类不报点」及其落点断言 · 新技能 `cdd-docs-fix`（四节点，`role: utility` / `family: onepass`）与它的两处指针（band 一行 + `cdd-dev` 的 `NEXT-LOOP` 一行，`$version` 33→34 并重封）· `REF_KEYS` 收该指针的键并补 by-name pin · 技能计数从每一处散文与诊断词退场。验收只判程序面：`validate` exit 0（root 78 · kairos 152 · engine 1078 · typecheck ×3 · dist-smoke · version-sync · no-bare-functions）· `emit:check` fresh；四波与分支末审全部闭合。本规格为独立单规格，无相位行，charter 的 Phase inventory 不动。 | Claude Opus 5（编排者） |
