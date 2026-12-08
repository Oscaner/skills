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

- **不新增第四条 bullet。** 规则写成列表**之前**的一句陈述；判它的是一条新臂 —— `packages/kairos/tests/claim-shapes.test.ts` 的 `claimShapeBullets` 之上，块内 bullet 行恰为三条，且该块**首句不是 bullet**（本相位加的那句正是首句）。存在性臂本身仍只过滤 `pin` / `count` / `narrative` 三个前缀，所以「写成第四条 bullet」由这条计数臂判，不由存在性臂判。
- **避开 `pin` 的用词。** `pin` 的「one fact points to one **place**」指树上的一处；本句说的是文档里的一处**陈述**，因此用 `statement`，不用 `place`。
- **两侧同字节，由 twin 臂扩到整块来守。** 今天的 twin 臂只比 bullet 组；本相位的臂把它扩到整个 `claim shape` 块（该句所在行 + 三条 bullet，缩进与字节），单侧改动即红。

### D2 — 一条 finding 报它的类（评审面）

在 `cdd-docs-review` 的 `carry` 节点加一句：

> **A finding names its class, not one instance.** When the defect is a kind — a fact restated in four places, an enumeration that disagrees with its own source — the finding lists every instance it can prove and carries the one command that enumerates them; a finding that cites a single instance it did not sweep hands the next round the work it had already found.

它要求**带一条可跑的命令**，所以不能靠声明满足：漏掉的实例在下一轮成为一条新 finding。

判它的是 `packages/kairos/tests/self-review-obligations.test.ts` 的一条节点落点断言：该句必须在 `carry` 节点内。那个文件今天只判严重度来源与四元素在场，移一句不触红 —— 落点断言是本相位新加的。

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

> this round's repair procedure lives in the `kairos:cdd-docs-fix` procedure — in its entry and in its four steps

`cdd-dev` 的 `NEXT-LOOP` 节点加一行同类指针 —— 该节点正是 `needs-document-edit` 行被交出的地方 —— 指明文档面的修复由本程序承载。两行都只指路，不复述程序内容。

**ship 面同批。** 新技能进 `packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ROSTER`（`role: utility` · `family: onepass`）。名册是唯一的数，四处不再各自写数：

- `packages/kairos/README.md` 与 `packages/kairos/README.zh-CN.md` 的 `## Skills` 表 —— 行即成员，不写计数；表首那句「six skills share the `cdd-*` family name」改成指名的成员句。`## Installation` 是包级安装表，那里一行都不用动。
- README 家族其余每一处技能计数句（根 `README.md` 与 `README.zh-CN.md` 的插件表行与目录树行、`packages/kairos/README.md` 与 `README.zh-CN.md` 的引言句）—— 去掉数字，或改成指名的成员句。
- `packages/cdd-engine/src/docs/identity/skill-anatomy.ts` 的 `closedSetRule` 与 `SKILL_ROSTER` 注释、`packages/kairos/tests/helpers.ts` 的 `EXPECTED` 注释 —— `six-set` / `six-skill` 的散文与诊断词同样处理。
- `packages/kairos/tests/presentation-surface.test.ts` 的两处 `toBe(6)` —— 改成从名册读出（`helpers.ts#EXPECTED` 已由 `SKILL_ROSTER` 派生），不是改成 7；硬码 6 与硬码 7 是同一个缺陷换一个数。

「the P4 closed set」与随它成立的那句「the 9th seat is vacant」一并去掉 —— 登记表的身份由它声明的东西承载，不由它被哪个相位生出来。

### D4 — 那个悬空承诺指回它的真实家

`docs/kairos/records/p56-review-rounds.md` 补一处指回：`plan-review-9` 的四条约束今天只住在那份裁定里，由本文的 `## Constraints` 接住 —— 记录里没有它们，P56 规格也没有一个「撤回落款」节。修的是**指针**，不是内容 —— 四条约束本身进本文的 `## Constraints`，指针指向本文的那一节。

## Acceptance

**验收只判可观察的程序面，不判效果。** 效果主张（同样的质量下轮次更少）依赖一份缺陷分布不可控的待评审文档，不可复现；它进记录，不进判据。

**效果读数进记录，且分两节。** 实测节只写复算命令与由它直接读出的数；判断节写明归簇的方法与抽样方式，并声明它是判断。把一次读的结论写成一行数值，下一个人会以为它可以复算。

缝全部落在既有文件里，逐处如下 —— A1 · A2 · A3 的臂由本相位新增，A12 把既有臂从硬码改成派生（不写总数：列全，或者不数）：

- **`packages/kairos/tests/claim-shapes.test.ts`** —— twin 臂（扩到整个 `claim shape` 块）与 bullet 计数臂
- **`packages/kairos/tests/self-review-obligations.test.ts`** —— `carry` 节点的落点断言
- **`packages/kairos/tests/skill-anatomy.test.ts`** —— heading 注册表与名册双向臂
- **`packages/kairos/tests/presentation-surface.test.ts`** —— README `## Skills` 表与目录扫描的双向臂（两处 `toBe(6)` 改派生）
- **`packages/cdd-engine/src/surface/render/__tests__/render.test.ts`** —— 封版契约

| # | 判据 | 红臂 |
|---|---|---|
| A1 | D1 的那一句在 `cdd-spec-writer` 与 `cdd-plan` 两侧逐字节相同 | 只改一侧 → `claim-shapes.test.ts` 的 twin 臂红（该臂读整个 `claim shape` 块，不只 bullet 组） |
| A2 | `claim shape` 块内 bullet 行恰三条，且该块首句不是 bullet（新句即首句） | 把新句写成第四条 bullet → 同文件的 bullet 计数臂红；存在性臂仍只读 `pin` / `count` / `narrative` 三前缀 |
| A3 | D2 的那一句在 `cdd-docs-review` 的 `carry` 节点内 | 移到别的节点 → `self-review-obligations.test.ts` 的落点断言红 |
| A4 | 三个技能文件均无新增 heading | 加一个 `###` → heading 注册表红 |
| A5 | `packages/kairos/skills/cdd-docs-fix/SKILL.md` 存在，`packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ROSTER` 收 `cdd-docs-fix` 且与技能目录扫描双向相等，`role`/`family` 如上 | 少列或多列 → `skill-anatomy.test.ts` 的名册臂红 |
| A6 | `docs-fix` band 含一行指向该程序的指针，`$version` 已推进且封版通过 | 改 band 不推进 `$version` → `render.test.ts` 的封版臂红 |
| A7 | 技能散文中引擎内部名的计数仍为零 | 写出一个内部名 → 扫描臂红 |
| A8 | 本文件无未替换的骨架槽位 | 留一个槽位 → 文档契约红 |
| A9 | `cdd-dev` 的 `NEXT-LOOP` 节点内有一行指向 `kairos:cdd-docs-fix` 的指针 | 删掉该行或移出该节点 → 限定 `NEXT-LOOP` 段的命中读数归零 |
| A10 | `p56-review-rounds.md` 的指针在场，且指向本文的 `## Constraints` | 指针缺席或指向别的节 → 记录侧的定点读数失配 |
| A11 | 四份 README、`skill-anatomy.ts`、`helpers.ts` 上的技能计数零残留 —— 读数是 `\b(six\|6)-?(skill\|set\|seat)` 一类形态的命中数 | 任一处重新写死数字或写回 `six-set` 形态 → 该读数非零、零读数臂红 |
| A12 | `presentation-surface.test.ts` 的两处 `toBe` 从名册派生 | 改回硬码 6 或硬码 7 → 该臂红 |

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

- **不是门，是程序。** 三处改动都不进 CI、不加 refusal、不加字段；满足条件由下一轮自己显形，判官仍是循环。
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
