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

**根因只有一条**：一个事实在文档里被抄成几份，评审每轮报其中一份，修复改那一份，其余各份留到下一轮。四类被 `summary` 措辞指认的事实，横跨的节数与条数在记录里逐条列出 —— 那一次的归簇是**判断**（`summary` 首段措辞 + 逐条读），不是数；可复算的只有上面那一条命令。

**读数（实测，可由上一条命令的产物直接得出）**：

- 两条线合起来的 `findings` 落在「已被评过的节」上的比例，规格线明显高于计划线；一节的重访次数最高者在十余轮里持续出现。
- 存在若干轮，其全部 `findings` 都落在已被评过的节上 —— 这些轮里没有任何新地面被踩到。
- 计划线在末段出现每轮条数回升，回升段的 `findings` 全部指向同一个动作：撤回一批已写的内容。

**为什么现有规则够不到**：`cdd-spec-writer` 与 `cdd-plan` 的 `claim shape` 三条（`pin` · `count` · `narrative`）规定一句关于树的断言**长什么样**，不规定**同一事实该写几遍**。`cdd-docs-review` 规定了缺陷的判读，不规定一条 finding 该覆盖多少实例。文档修复这一面只有引擎渲染的派发文本，**没有任何程序**；因此当一轮的 `capability` 让文档面只读、由编排者分批粘贴 `needs-document-edit` 字节时，那只手读不到任何修复程序 —— 而回升段的 `findings` 正是出自那只手写的字节。

**一条附带的悬空承诺**：P56 计划第 9 轮的四条 `REJECTED` 裁定声明它们各自指向的约束「已写进 `docs/kairos/records/p56-review-rounds.md`」，而那份记录里没有这四条；它们实际落在 P56 规格的撤回落款里。本相位要复活同一批工作，那四条约束必须先进一个可读的家。

## Design decisions

### D1 — 一个事实一处陈述（建稿面）

在 `cdd-spec-writer` 与 `cdd-plan` 的 `claim shape` 块内、三条 bullet **之前**加一句，两侧**逐字节相同**：

> **One fact, one statement.** When two sections need the same fact, one of them states it and the other points at that statement — a restatement is a second copy that only one of the two will get updated, and the gap is then found one round at a time.

三处取舍：

- **不新增第四条 bullet。** 存在性臂只过滤 `pin` / `count` / `narrative` 三个前缀，第四条 bullet 不进门；规则写成列表**之前**的一句陈述。
- **避开 `pin` 的用词。** `pin` 的「one fact points to one **place**」指树上的一处；本句说的是文档里的一处**陈述**，因此用 `statement`，不用 `place`。
- **两侧同字节。** 一句共享规则由字节相同来守，不由措辞一致来守。

### D2 — 一条 finding 报它的类（评审面）

在 `cdd-docs-review` 的 `carry` 节点加一句：

> **A finding names its class, not one instance.** When the defect is a kind — a fact restated in four places, an enumeration that disagrees with its own source — the finding lists every instance it can prove and carries the one command that enumerates them; a finding that cites a single instance it did not sweep hands the next round the work it had already found.

它要求**带一条可跑的命令**，所以不能靠声明满足：漏掉的实例在下一轮成为一条新 finding。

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

`cdd-dev` 加一行同类指针，指明文档面的修复由本程序承载。两行都只指路，不复述程序内容。

**ship 面同批。** 新技能进 `packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ROSTER`（`role: utility` · `family: onepass`），并同步 kairos README 的安装表与每一处枚举技能名的断言。闭集保留（一条不多、一条不少），但注释里的世代标签（`the P4 closed set`）与随它成立的那句 `the 9th seat is vacant` 一并去掉 —— 登记表的身份由它声明的东西承载，不由它被哪个相位生出来。

### D4 — 那个悬空承诺指回它的真实家

`docs/kairos/records/p56-review-rounds.md` 补一处指回：`plan-review-9` 的四条约束住在 P56 规格的撤回落款，不在该记录里。修的是**指针**，不是内容 —— 四条约束本身进本文的 `## Constraints`。

## Acceptance

**验收只判可观察的程序面，不判效果。** 效果主张（同样的质量下轮次更少）依赖一份缺陷分布不可控的待评审文档，不可复现；它进记录，不进判据。

**效果读数进记录，且分两节。** 实测节只写复算命令与由它直接读出的数；判断节写明归簇的方法与抽样方式，并声明它是判断。把一次读的结论写成一行数值，下一个人会以为它可以复算。

测试缝只有三处，全部已存在：

- **`packages/kairos/tests/claim-shapes.test.ts`** —— twin 臂与 bullet 计数
- **`packages/kairos/tests/skill-anatomy.test.ts`** —— heading 注册表
- **`packages/cdd-engine/src/surface/render/__tests__/render.test.ts`** —— 封版契约

| # | 判据 | 红臂 |
|---|---|---|
| A1 | D1 的那一句在 `cdd-spec-writer` 与 `cdd-plan` 两侧逐字节相同 | 只改一侧 → twin 臂红 |
| A2 | `claim shape` 块仍恰好三条 bullet，新句在列表之前 | 写成第四条 bullet → 计数臂红 |
| A3 | D2 的那一句在 `cdd-docs-review` 的 `carry` 节点内 | 移到别的节点 → 节点结构断言红 |
| A4 | 三个技能文件均无新增 heading | 加一个 `###` → heading 注册表红 |
| A5 | `cdd-docs-fix/SKILL.md` 存在，`packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ROSTER` 恰为七元，`role`/`family` 如上 | 少列或错列 → 名册臂红 |
| A6 | `docs-fix` band 含一行指向该程序的指针，`$version` 已推进且封版通过 | 改 band 不推进 `$version` → 封版臂红 |
| A7 | 技能散文中引擎内部名的计数仍为零 | 写出一个内部名 → 扫描臂红 |
| A8 | 本文件无未替换的骨架槽位 | 留一个槽位 → 文档契约红 |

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

**四条 governing constraint**（P56 计划第 9 轮 `REJECTED` 裁定的落款；本相位复活同一批工作，逐条受其约束）：

1. **追加的工作必须有规格锚点** —— 否则「计划覆盖了哪些规格节」与「哪些规格节没有计划」两个方向同时看不见它。
2. **两个写作节点的共享 bullet 由 twin 臂要求逐字节相同** —— 只改一侧则另一侧不绿。
3. **新规则加在 `claim shape` 列表之前，不新增第四条 bullet** —— 存在性臂只过滤三个前缀。
4. **一份共享的规则靠字节相同来守，靠措辞一致守不住。**

**另四条**：

- **不是门，是程序。** 三处改动都不进 CI、不加 refusal、不加字段；满足条件由下一轮自己显形，判官仍是循环。
- **验收不放宽。** `APPROVED` 仍是零 finding；本相位只减少到达它的轮数。
- **只管文档面。** 代码 `fix` 面已有程序承载，本相位不并它。
- **技能与它的两处指针同相位落地。** 技能先落而指针未落，是一份没有活读者的产物；指针先落而技能未落，是一句悬空的指令。两者之间不留一个相位。
- **语言纪律**：本文中文；`packages/kairos/skills/**` 与其生成骨架英文主源。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-08 | 初稿：三手法（建稿面一处陈述 · 评审面报类 · 修复面提炼程序）+ 四条 governing constraint；验收只判程序面。 | Claude Opus 5（编排者） |
