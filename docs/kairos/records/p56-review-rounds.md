# P56 · 评审轮次的归因

> 规模按复算命令给出，标题不带总数 —— 一个活在账本上的总数，在量它的那一轮就过期（同一条规则：列全，或者不数）。

> 对象：P56 两条评审线的全部 findings。**本记录不写死一个总数** —— 账本是活的，写下来的数一定会过期；
> 复算：`python3 -c "import json,glob;print(sum(len(json.load(open(f)).get('findings',[])) for f in glob.glob('.kairos/cdd/2026-12-07-engine-doc-tooling-p56-design/*-review-*.json')))"`。
> 撰写时是 161 条 / 23 份载体；本记录**不复述**此后任何一轮的读数 —— 复算命令是唯一的数。
> 问题：**能否靠调整 `packages/kairos/skills/**` 的措辞减少轮次**。
> 载体：`.kairos/cdd/2026-12-07-engine-doc-tooling-p56-design/*-review-*.json`（本地账本，不随仓库发布）。

## 决定性读数

**每一条 finding 的证据（`evidence.repro`）都是一条 shell 命令** —— 撰写时 161/161，此后新增的每一轮也是。

| 证据形态 | 条数 |
| --- | --- |
| 全文搜（`grep` / `rg`） | 112 |
| 读文件区间（`sed`） | 93 |
| git（`grep` / `log` / `ls-files`） | 30 |
| 跑引擎（`node` / `pnpm`） | 24 |

（重叠计入；一条 finding 常同时用两种。）

**结论一：没有一轮是关于品味的。** 每一条都是「跑一条命令就能看见」的事实差异 —— 作者写了那句话，但没有跑那条命令。

按评审 lens 分布：consistency 68 · completeness 52 · buildability 26 · decomposition 8 · clarity 7。前三类合计 146，全部是事实面。

## 归因：四类，各有一个「缺的措辞」

| 类 | 形态 | 现有措辞 | 缺的那一句 |
| --- | --- | --- | --- |
| **A · 存在性与符号** | 断言一个符号/路径/文件在树上，而它不在（或反过来） | `claim shape` 三条（`pin` · `count` · `narrative`）说**断言该是什么形状** | 说**断言该怎么产生**：先跑一条命令，命令就是断言的证人 |
| **B · 总数与枚举不齐** | 写「三处」而列了四处；写「九项」而表里十项 | `count` 条说计数是写作约定、不由门判 | 一句：「**不许写总数** —— 你要么列全，要么不数」 |
| **C · 归属跨波** | 一条 checkable 读到的字节不在任何波的 `Files` 里 | 计划侧有 `Citations`（写面归属），但没有「读面必须被某个写面覆盖」 | 一句：「checkable 读的每一处字节，必须落在某一波的 `Files` 里」 |
| **D · 判据不可满足** | 一条 checkable 永不绿（红臂毒死自己）· 两侧同源的双向断言 · 在白集上判绿 | 有「already green 的 checkable 测不到东西」 | 一句：「**每条 checkable 要给出它的绿态与红态** —— 说不出哪个输入让它红，它就不是判据」 |

**A 类占多数，B 类最常见，C、D 各是几轮的主题。**

**`plan-review-9` 那四条 `REJECTED` 裁定所指的约束，今天只住在那轮裁定里 —— 它们由 `docs/kairos/specs/2026-12-08-review-convergence-design.md` 的 `## Constraints` 接住，本节不重述那四条。**

## 缺的一句（最高杠杆）

`packages/kairos/skills/cdd-spec-writer/SKILL.md` 的 `state the condition, never a snapshot of today's tree` 那一段（`pin` · `count` · `narrative` 三条）说的是**断言的形状**，不是**断言的来源**。于是一句完全符合 `pin` 形状的话，仍可能指向一个不存在的符号 —— 形似而无所出。

建议加的一句（消费者面英文，不写程序史）：

> **Produce before you assert.** Every claim about the tree — a symbol, a path, a count, a closed set's member, whether a file exists — is written only after a command in this session produced it, and that command is the claim's witness. A claim you cannot attach a command to is a snapshot, and it belongs to neither document.

同一条落在 `packages/kairos/skills/cdd-plan/SKILL.md` 的 `Citations` 段旁 —— 计划侧的读数（`checkable`）读的是树，同样要先跑。

## 三句次高杠杆

1. **`count` 段加一句**：「a total beside an enumeration you also write is the one number you cannot keep true — enumerate, or do not count.」（B 类）
2. **`Citations` 段加一句**：「every byte a reading reads must fall inside some wave's `Files`; a reading that spans a surface no block owns cannot go green in the wave that owns it.」（C 类）
3. **`claim shape` 段加一句**：「every checkable states the input that makes it red as well as the state that makes it green — a checkable whose red arm cannot be produced is not a criterion.」（D 类）

## 能不能不靠措辞：一条程序

数据说 100% 的 findings 是命令可证的，所以最有效的不是措辞而是**一道作者面的程序**：在第一次评审之前，把文档里每一句关于树的断言列成一张表，逐条附上产生它的命令与输出 —— 一张「断言 census」。它不进门（AGENTS.md 禁止机械门判语义散文），但它是一个**读的程序**，可以在 `author-spec` / `author-plan` 里写成一步。

## 诚实的估计

- 措辞（四条）+ 程序（census）能关掉 A、B 两类的大部分，C、D 的大部分 —— 剩下的是**结构矛盾**：同一个类型两条右式 · 波次序被仓内既有 pin 打穿 · 枚举与派生之争。这一类只在**整份文档被通读**时才显形，任何作者面规则都抓不到（它要求把两处互相矛盾的话摆在一起看）。
- 量级估计：**23 轮 → 10–12 轮，161 条 → 50–60 条**。剩余的三分之一仍会来，因为它们是「两处陈述的关系」，不是「一处陈述的真值」。
- 另一条不能再降的部分：**修复轮会带进新缺陷**（规格线实测每轮约 2 条）。所以轮数有一个下限 N ≈ 首轮缺陷数 / 每轮发现率 + 修复自身引入的轮数。措辞压低的是分子，不是分母。

## 一句话结论

**能减，而且减得最多的一处是一句话：把「断言的形状」升级成「断言的来源」。** 但减不到零 —— 剩下的那三分之一要求「整份文档被一次读完」，而那是评审存在的定义。
