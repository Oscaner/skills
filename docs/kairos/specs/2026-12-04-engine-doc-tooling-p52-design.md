---
title: P52 — 循环纪律的归属（四条纪律上到每个 next-loop · `--recover` 穿过锁 carrier）
doc-type: phase-spec
date: 2026-12-04
slug: 2026-12-04-engine-doc-tooling-p52-design
program: 2026-10-10-engine-doc-tooling
author: "[human] · Claude Opus 5 (1M context)（kairos:cdd-design · grilling 裁定落文档）"
---

## Design

本相位只做两件事，而它们同形：**一条纪律或一个标志，承诺了一件它到不了的事。**

- `--recover` 的说明书说「接住死掉的持有者」，而挡路的事实住在它下面一层 —— 锁 carrier 没有 recovery 输入，只能等 proper-lockfile 的十二小时。
- 「后端派发」这条纪律只写了义务，没写**代价** —— 于是它被当成风格：同步跑一次 `review` 不是「慢一点」，是**被 abort**，而一次 abort 留下一条 in-flight 记录，挡住下一次派发。

第二件不是新题目。它是同一段散文（六份 skill 各一份）缺了那半句后果 —— 与 `--recover` 缺了那一层，是同一个病：**承诺与它落点的层之间断了一节。**

本相位**不做**第三件事，尽管它看起来属于同一族：「中断之后手工清哪三样残留」。那条因果是反的 —— 手工清之所以发生，是因为 `--recover` 走不通；走得通的时候，编排者根本不会想到去手工清。**症状不是纪律**，修好因，症状自然消失（见 `## Rejected approaches` ①）。

### 1. 引擎：`--recover` 必须穿过锁 carrier

**今天的三层事实**（本相位实测，不是读代码推的）：

```
dry-run + --recover   过      in-flight 行 checked 通过 —— gate 层的 --recover 是有效的
真派发  + --recover   拒      拒语是 held，念的是已死的 pid；而 checked 行同一时刻写 stale holder
预览                          lock: held by pid … 与「the holding process is gone — … --recover」同句
```

`Lock.acquire()` 没有 recovery 输入：`stale: 12h`、`update: 60s`、`retries: 0`，一次尝试，失败即 `{kind:"held"}`；`release()` 会 `rmSync(carrier, {recursive, force})`，而 `acquire()` 从不。

**决策：接管授权进锁层。** `Lock` 接受一个「允许接管」的输入，其授权条件与 gate 的 `in-flight` 行**同一个事实** —— 记录读成死/陈旧（`#inFlightReading` 已经派生过它）。carrier 在、而记录读成死 ⇒ 先清 carrier 再取锁。

**不变的是什么：** 活着的持有者，无论带不带 `--recover`，一律拒绝。这条今天有臂（`gate.test.ts`「never crosses a live holder, whatever the flag says」），本相位不许它变。

**为什么不在 gate 里清：** gate 面不写文件 —— `#refuse` 的注释把这件事写成机制而不是习惯（「nothing in this method writes a ledger cell」）。carrier 是文件系统的事实，拥有它的对象是 `Lock`；让 gate 去 `rmSync` 等于把只读面变成写者。

**一处自相矛盾的报告要收成一句：** 预览的 in-flight 行与 gate 的 `in-flight` 行今天读的是两个不同的事实来源（锁 vs 记录），于是一句说「held」、下一句说「gone」。收成**一个**答案：`held` 只在记录读成活着时印；记录读成死而 carrier 仍在时，那一行说的是它真正的事实。

### 2. 派发段：两个事实（六份 skill 各一处）

那段散文今天的形状是「每个引擎命令都走后端派发 …… 输出过滤被禁止」。它缺两件事，**而两件都不是新规则**：

**① 代价。** 同步跑一次引擎命令的后果不是慢，而是被 abort；而一次 abort 留下一条 in-flight 记录，挡住下一次派发（实测：一次会话三次）。写下代价，是因为**只写义务不写代价的纪律会被当作风格违反** —— 今晚违反它的人读得懂那句义务，仍然违反。

**② 账本。** 那句话已经写着「终结契约 …… never by exit code 0」，缺的是**那看什么**：一轮的完成是账本里的 wave 行。一轮可以提交了工作、然后在一个自检上非零退出 —— 工作成了、轮没入账，同一条派发会再跑一次。`--dry-run` 读的就是同一个面，零成本。

**不改的：** 「输出过滤被禁止」那一句原样保留。本相位没有证据说决策被过滤带错过 —— 四十多次过滤里，每一次结论都取自胶囊那几行。要动那一句，先要一条反证。

### 3. 循环：两个条件（三份 skill）

跑 review-fix 环的三份（`cdd-dev` · `cdd-plan` · `cdd-spec-writer`）各写自己那句，**不整段复制**：共享的是条件，不是副本。

**① 写权的理由。** 那一句今天写着「不得就地改」（`cdd-dev` I2）/「作者写文档、修复轮写处置」（另两份的派发段）。缺的是**为什么**：就地改让文档的指纹离开评审记录下来的那一版，引擎答 `doc-drift`，把同一个面原样递回来 —— 抄近路的代价是一整轮，且什么都没改。理由写在**声明这条规则的那一面**上，各写一次。

**② 闭线条件。** 环退出那句话今天写着 `until next is terminal`，没说**线什么时候闭**：评审无 blocker ⇒ 它的修复落地后闭线；返回过 blocker ⇒ 修复之后再跑**一次**确认性的评审。哪一种是下一个，仍由引擎的 `next:` 说 —— 一个 `next:` 点名又一次评审，是那句确认，不是「文档还不对」的判词。

### 4. 不写什么

- **不写三样残留的清法** —— 理由见开头与 `## Rejected approaches` ①。
- **不加「哪些命令算派发级」的表** —— 原句写的是「每个引擎命令」，被违反的不是分类。
- **不改引擎的门、状态与词表** —— 唯一的引擎改动是 `--recover` 的路径与那句自相矛盾的话；不新增拒因、不新增状态词。
- **不为散文形状立测试** —— 六份 skill 的正文由既有的 skill 解剖与 grep 钉子看，不新增正则。

### Acceptance criteria

1. **死记录 + carrier + `--recover` ⇒ 派发进行，且记录被接管**：那一轮折进账本（leg ① 的既有行为）。臂：`Lock` 的接管分支 + 一条 gate 级的成对臂（活持有者仍拒 / 死持有者带标志放行）。
2. **活持有者 + `--recover` ⇒ 仍拒**：既有臂不许变。
3. **预览一行不互斥**：记录读成死而 carrier 在时，预览的 in-flight 行不再同时说 held 与 gone —— 一句一个答案。
4. **六份的派发段各带代价与账本**，且六份的字节不是复制粘贴的整段（每份写自己那句；共享的是两个事实）。
5. **三份的环退出各带闭线条件**，措辞只写本流程的主语。
6. **写权的理由落在声明规则的那一面**：`cdd-dev` I2 · `cdd-plan` I3 · `cdd-spec-writer` 的派发段（它没有独立的不变式行）。
7. **两包各一条 changeset**：`cdd-engine` minor（`--recover` 的行为变化）· `kairos` minor（消费者可见正文）。
8. `pnpm run validate` exit 0。

## Rejected approaches

**① 把「中断之后清三样残留」写进 skill**（#591 的原始提案）。它描述的是**绕过的步骤**，而绕过的原因是 `--recover` 走不通；修好之后，编排者不会想到手工清 —— 一句为症状写的纪律，会在因被修好之后变成一段没人需要的说明书，而它教的正是「绕过」。本相位把因修掉，把症状从提案里删掉。

**② 给「派发级」加一张命令清单。** 原句写的是「每个引擎命令都走后端派发」，`review` 明明在其中 —— 被违反的不是分类，是那句没有代价。加一张表等于承认原句没用，而且表一定会过期（第四个抄本）。

**③ 由 preflight 在 in-flight 行放行之后清 carrier。** gate 面的只读是机制（`#refuse` 的注释），不是风格；清了就把 gate 变成写者，而 carrier 属于 `Lock`。

**④ 用散文重写「输出保真」那一条。** 本轮不动：四十多次过滤里决策都取自胶囊，没有一条反证。**先有反证，再改规则** —— 否则改的是我的行为，不是规则的缺陷。

## Constraints

- **引擎侧只许一条路径改动**：`--recover` 穿过 carrier。不新增拒因、不新增状态词、不改 `CDD_BLOCKED_GATES` 的名册。
- **`stale: 12h` 不许调小当作修复** —— 那是把窗口缩短，不是把路接上。
- **消费者面纯度**：六份正文不出现相位号、程序史、被否方案的叙述；理由一律写成通用原则。
- **一条事实一个家**：`held` 的判定读**一个**来源（记录的活性）；预览与 gate 行共用它。
- **两份 changeset 各写枚举，不写数** —— 数会漂，成员集不会。

## Change history

| Version | Date | Summary | Author |
|---|---|---|---|
| v0.1 | 2026-12-04 | 首版：两件同形的事（`--recover` 穿不过锁 carrier · 派发段缺代价与账本）· 症状不立纪律 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-04） |
