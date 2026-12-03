---
title: 'kairos 只剩一个上游：mattpocock 能力面逐个落位（P50 · 三面派发 · 借三个想法 · 文档的作者是本会话）'
doc-type: phase-spec
date: 2026-12-02
slug: 2026-12-02-engine-doc-tooling-p50
program: 2026-10-10-engine-doc-tooling
author: Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-02）
---

## Design

判据承 #558：**一个上游能力可留，当且仅当它不与引擎的可生成骨架争同一个位置。** 骨架可生成、可判、可漂移检测；被描述的形状只能靠读。P49 把这条用在 import 面上（撤掉教文档文体的三处 import），本相位把同一条用在**能力**面上：一个能力被派发，就是一条形状落在某处 —— 与我们有同一位置的要裁「谁活」，有位置而空的要裁「要不要填」，两类都不许两个家。

判据有第二句，与第一句同等重要：**「形态同构」不是留下的理由。** 上游某个技能的输入契约可以与我们长得一样（spec + 带阻塞关系的任务图 + 恒有可领取的 frontier），而机制相斥（它要 issue tracker 上的 tickets、子代理扇出、每个 ticket 一个 worktree），那么同构只是巧合，留下的成本却按天计。§2.1 与 §4.1 的两次否决都落在这第二句上。

### 1. 能力面：三面派发，与 fix 面的两组

一张总表，后四节各自展开：

| 面 | 键域 | 指向 |
|---|---|---|
| implement | 一个串 | `mattpocock-skills:implement` |
| review | `TargetType` 的字面键 | `wave` · `branch` → `mattpocock-skills:code-review`；`DocType` 的成员 → `kairos:cdd-docs-review` |
| fix（本相位新增） | `TargetType` 的字面键 | `wave` · `branch` → `mattpocock-skills:diagnosing-bugs`；`DocType` 的成员 → 不带引用 |

### 2. implement 面：留 `mattpocock-skills:implement`，连同它的尾巴

`packages/cdd-engine/src/env/process/host.ts#DISPATCH.implement` 指向它，而 `HOSTS` 的两行都是 `promptForm: "ref-prefixed"` —— 引用以 `/` 形前缀在那个唯一的 positional 前面，所以 implement 的子进程今天已经在照那份技能的正文执行。那份正文的收尾是三件事：提交 → 调 `code-review` → 把修复补提交上。

裁定：**保留**。它构成两段式的第一段（作者先自审一遍），判官始终是引擎后面那一轮独立评审 —— 与本仓 `cdd-docs-review` 的作者侧自检同形：产出方自己走一遍，另一个子进程独立判一遍。

#### 2.1 否掉 `implement-spec`：三条机制相斥，不是「它写得不如」

- 它的正文要求 issue tracker 上的 ticket 与 triage 标签词汇，产物落在 tracker 上；而引擎的文档面读仓内 `docs/kairos/**`，`doc-contract` 与 `INPUT_SPEC` 对 tracker 不可见。
- 它明写每个 implementer 各在自己的 worktree、自己的分支上，另有 merger 子代理；而 `AGENTS.md` 与 `cdd-close` 的 I1 都禁 worktree，引擎又一轮一个子进程，没有扇出的面。
- 它的任务图住在 tracker 上；我们任务图的家在计划文档的 `#### DependsOn` —— 同一张图放进 tracker 就是同一事实的第二处。

它还以 `to-spec` 与 `to-tickets` 为输入契约，所以留下它等于把 §4.1 否掉的那条链一并留下。

#### 2.2 两条后果

- **评审轮读到的 diff 已经含着自审修复。** 这是设计意图，不是越界：波次评审的 Scope 轴判的是「每个改动文件须落在 brief 的 `**Files:**` 面内，或可归因于被审意图」，而自审修复可归因于被审意图。把「作者自审改过的东西」判成越界，就是把两段式判成一次。
- **我们的 implement brief 不禁止 `code-review`。** implement 子进程的 brief 正文既不要求也不禁止它，所以这一条是**前向护栏**，相位前后同值 —— 写成条件，不写成一次核查。评审 prompt 的判据提到 `code-review`（`packages/cdd-engine/src/docs/judging/criteria.ts` 的 `wave` 判据）是另一个面，不是这一条在说的事。它没有机械面：判「一份 brief 有没有禁止某件事」要读句子，而那种规则本仓不建；这一半归评审面读。

#### 2.3 review 面零改动

`DISPATCH.review` 的六行本相位逐字不动。「谁活」的裁定不能顺手把评审面也挪一格：那是 P48 落下的面，键域与派发都没变。

### 3. fix 面：新增一个面，按 target 种类分两组

**本节写的是本相位改动之前的状态**；交付的形态指向 Acceptance criteria 与树，不用现在时重述一遍。

改动之前 `DispatchTable` 只有两个面：`implement` 是一个串，`review` 是一张按 `TargetType` 键住的表。fix 相位落到 `packages/cdd-engine/src/run/dispatch/frame-assembly.ts#dispatchSlotOf` 的最后一个 `return null` —— 它的注释原样写着「the fix face carries none (its discipline rides the prompt body)」。这是本相位唯一的结构性增量。交付之后，`#dispatchSlotOf` 已对 `RoundPhase` 穷尽，那个落空的 `return null` 不在树上了；文件里剩下的唯一 `return null` 在 `frame-assembly.ts#skillRefOf` 的 `kind === "none"` 分支，那是另一个面的事。

**「同形」指的是域的写法，不是行类型相同**：一张 `Readonly<Record<TargetType, …>>`、键域是 `TargetType` 的**字面 union**、落在 `satisfies` 上（写错键在 `satisfies` 处是编译错，不是静默 miss），与 `packages/cdd-engine/src/run/dispatch/frame-assembly.ts#REVIEW_SLOTS` 的域同形。

**这个值沿用不了 `ReviewDispatchRow`**：那个类型只装得下 `ref: string`，它能表达的唯一事实是「这一格有一个引用」；而 fix 面的两组里有一组本来就不带引用。所以 fix 行的值是一个**带判别词的闭集**，两种形态各一个成员 —— `{ kind: "ref", ref: string }` 与 `{ kind: "none" }`。空串不是答案（它会被 `dispatchSlotOf` 当成引用带进 positional），`null` 也不是（它装不进 `ref: string`）：**「这一格不带引用」是一个值，不是一个缺席**。

| 键（`TargetType` 的一个词） | 组 | `ref` |
|---|---|---|
| `wave` · `branch` | code-fix | `mattpocock-skills:diagnosing-bugs` |
| `DocType` 的成员 | docs-fix | 无（这一组不带引用） |

**分组判据不是新立的**：`packages/cdd-engine/src/run/dispatch/values.ts#DispatchValues#roleOf` 今天已经按 `DOC_TYPE_VALUES`（`overall` · `plan` · `phase-spec` · `single-spec`）的成员资格把 fix 面切成两个工作词。fix 行集的两组必须读同一个归属 —— 「哪几个面是文档」只许有一个定义。上表左栏因此写 `DocType` 的成员，不写「两个」与「四个」。

**取行只走一条路**：`frame-assembly.ts` 增一个与 `#REVIEW_SLOTS` 同形的域重钉（`FIX_SLOTS`），`dispatchSlotOf` 于是对 `RoundPhase` 穷尽 —— implement 取串、fix 取 fix 行、review 与 branch-review 取 review 行；落空的 `return null` 退场，因为 fix 面现在有行了。fix 行的文档面答 `{ kind: "none" }` 是那张表自己的答案，不再是「这个相位没有面」—— 取行读到它就不给 positional 加前缀。

**散文面同批改口**：「fix 面没有引用」这句话在本相位之后描述的是一个不存在的行为。按位置点名：`host.ts#DISPATCH` 的注释、`frame-assembly.ts#dispatchSlotOf` 的注释，以及 `packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts` 里断言同一件退休事实的每一处 —— 文件头注释 · fix 面 positional pin 的行内注释 · 那个测试标题。测试文件里的这几处 pin 的是 docs-fix 面（`type: "phase-spec"`），相位之后照样绿，而它们给的理由已被退休：**要改的是理由，不是行为** —— docs-fix 的 prompt 仍不带前缀，退休的是「因为 fix 面没有槽」这个解释（fix 面现在有槽，只是文档面那一格是空的）。存活下来的规则据此写成：fix 面在 `wave` / `branch` 上带引用，在 `DocType` 的成员上不带。`DispatchTable` 接口的注释在改动之前只声明 `implement` 与 `review` 的形状；交付之后 `fix` 成员带着自己的注释（形态见 Acceptance criteria，此处不重述）。

**这一格的内容不变量交给一条 pin，不交给类型表达**：「文档面不带引用」把六个键拆成两张相交的表可以在编译期钉住，但那会让取行多一步分组推导，而分组判据已经住在 `roleOf` 一处。这里的取舍是一个键域、一条取行、一条 pin。

`REF_KEYS` 增 `mattpocock-skills:diagnosing-bugs`；安装表零改动（命名空间是已经装着的 `mattpocock-skills` 行），所以 `skill-ref` 站点当场解析得到。

**消费面可见的两处**：code-fix 子进程的单个 positional 现在以该技能的 per-harness 形起头；docs-fix 的 prompt 与今天逐字相同（没有前缀）。爆炸半径只在 code-fix 面。

两条既有臂随新行变化，两条都不新增判据：`packages/cdd-engine/src/env/process/__tests__/process.test.ts` 那条「每个被派发的引用键都在册、表里没有孤儿槽」扩到 fix 行；`packages/cdd-engine/src/surface/commands/__tests__/channel-closure.guard.test.ts` 的 per-harness 名册期望集多一名成员 —— 而它的收集循环今天只走 `DISPATCH.implement` 与 `Object.values(DISPATCH.review)`，来了 fix 面就得一并走 fix 行里带引用的那一组。**这条臂能判什么，与它被用来担保什么，不是同一件事**：期望集是手写的一串 per-harness 名，与收集循环收上来的集合按相等判，所以名册与循环只落一侧 ⇒ 两个集合当场不等、红；两侧都不动 ⇒ 臂绿，而新槽既没进收集、期望集也还是原来那几名。于是这条臂**无法靠「新槽缺席」自己变红** —— 它只在其中一侧动过之后才红。「新槽进了名册」因此是一条真的内容义务，不是这条臂能单独担保的事；相位要做的正是两侧同动。同一个文件注释在改动之前把数写在枚举本该在的地方 —— review 的行数 · 解析到的引用键数 · 节点面与文档面的个数，以及名册那句「so the set is three members」。判据是 `count-is-not-identity` 自己那两句：**枚举必须覆盖每一个成员，不许让一个数站在枚举本该在的地方**（数作句中的一步是允许的）。交付的注释逐个点名名册的每一个成员，而「the review rows resolve two keys」随后把两个键都点出来 —— 数只是句中的一步，所以这一格不再是欠账。

### 4. 首尾两段：不 import，借三个想法

#### 4.1 `to-spec` / `to-tickets` 为什么都不 import

- **产物发到 issue tracker。** 引擎的文档面读仓内 `docs/kairos/**`；tracker 上的 spec 对 `doc-contract` 与 `INPUT_SPEC` 不可见。
- **七节散文模板对一份可生成的骨架。** `to-spec` 给一份固定七节模板，而引擎经 `packages/cdd-engine/src/docs/identity/project.ts#Projector#projectDocSkeleton` 投影出骨架，消费面明写「structure stays as generated」。同一个位置上两个作者，其一只能被判失 —— 承 #558 判据。
- **`to-tickets` 明写禁止文件路径与代码片段**，而计划任务的 `**Files:**` 正是本仓唯一写在事前、可被事后推翻的断言面。把路径从任务里拿走，等于拿走那个能被推翻的东西。

结论：这两段继续**自建**，不 import。

#### 4.2 三个想法住进 writer 已有的正文

借的是想法，不是文体；三处都是正文里的一段，不新开任何 `##` 节、不新开任何 `### ` 节点。

| 想法 | 落点（文件 + 节点） | 落成的样子 |
|---|---|---|
| **先点 seam 再写验收** | `packages/kairos/skills/cdd-spec-writer/SKILL.md` 的 `author-spec` 节点 Do | 写验收之前先点出这一相位在哪测 —— 优先用既有缝、取能达到该行为的最高一道、缝集越小越好；验收行点的是缝。用户对这些缝的确认由**既有的 approval gate** 承担，不新开一次确认 |
| **任务按一个上下文窗口定大小** | `packages/kairos/skills/cdd-plan/SKILL.md` 的 `author-plan` 节点 Do，新增一条与既有粗体小面同形的 `**Task sizing**` | 一个任务是一个上下文窗口装得下的工作；装不下就拆，而拆完的每一半仍要能自己验证 |
| **wide refactor 走 expand–contract** | 同一节点的下一条 `**Wide refactors**` | 一次机械改动、爆炸半径横贯整棵树的那类工作不塞进一个绿切片：expand → migrate → contract，边用既有的 `#### DependsOn` 表达。零新字段、零新 slot |

**为什么不开新的 `##` 节**：`## ` 的集合是 `packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY.sectionRegistry` 里那些节标题的集合，`packages/kairos/tests/skill-anatomy.test.ts` 对不在集合里的 `## ` 逐份记一条 finding 并点出那个标题。三个想法是写作方法，不是结构 —— 多开一节要动那张注册表，而注册表声明的是「这份技能的骨架有哪几节」，不是一块可随手扩的空地。

**为什么不开新的 `### ` 节点**：`### ` 只有节点名一种形态（同一注册表的 `headingKinds.nodeName`），节点是流程步骤；这三个都是写作方法，落在节点正文里才是它们的位置。

#### 4.3 三个想法都不带判据

它们不新增 severity、不新增判定器、不新增 `packages/cdd-engine/src/docs/judging/rules.ts` 的一行。判「一条验收点名了缝还是一句散文」要读内容，而那种规则本仓一律不建。它们是无检查者的写作义务，与注册表里那些纪律同一类。

### 5. 两个缺口

#### 5.1 `tdd` 随 `implement` 传递进来

`mattpocock-skills:implement` 的正文里有一句「Call the Skill tool with "tdd" where possible, at pre-agreed seams」—— 它随 implement 的派发进入执行。**不为它加键**，也不加它背后那条链上的任何键：加键只多一个检查同一条安装行（同一命名空间、同一行）的点，零新覆盖 —— 而站点判的是命名空间，传递引用依旧不被判。这正是不加它的理由，也是 §6.2 要写下的边界。

要写下的事实是：**传递依赖是 `skill-ref` 看不见的。** 站点只解析 `REF_KEYS` 里的 key，而 `implement` 正文里点到的技能不在键表里，因此它们的在场不被判。§6.2 把这一条列进「不解析什么」。

#### 5.2 `diagnosing-bugs`：只接 code-fix 面

**code-fix 的信号是测试或 `repro`**，而那正是该技能的本行：它的第一相要求「先造出一个在这个 bug 上会红的 pass/fail 信号」，造不出就不许猜。fix 轮的载体带着 findings 的 `repro`（blocker 必填），所以那一面天然喂得进它。

**docs-fix 的信号是结构门的一行**，而这一行本来就有 —— `doc-contract` 报出规则 id 与位置。把调试的程序交给它，等于让一轮修复先去造一个会红的信号，而信号已经在手里 —— 那是把工具配错了地方。于是 fix 面的两组不是折衷，是**两个信号类**的分界。

自写一份调试纪律同样不做：本相位只接线，不写第二份调试程序。

### 6. 在场判据：`skill-ref` 解析什么、不解析什么

#### 6.1 解析粒度是命名空间，不是技能名

站点行取 `packages/cdd-engine/src/env/provision/plugins.ts#PluginRoster#unresolved`，而它用 `#installRowOf` 拿 key 的第一个 `:` 之前的段当命名空间、在 `PLUGINS` 里按行 `name` 找行；解析不到 ⇒ 派发前 `refused: skill-ref`，派发不发生。

因此粒度是**命名空间 → 安装行**：行不按技能列清单，所以一个键通过，判的是「这份安装在场」，不是「这个技能名在场」。

#### 6.2 三件它不解析的事

- **安装单元内部的技能名** —— 上一段的直接后果：一个键写错了技能名，只要命名空间有行，它就通过。
- **传递引用** —— §5.1：`REF_KEYS` 之外的点名（`implement` 正文里的 `tdd`）不被判。
- **版本** —— §6.3。

这三件是**已知的边界**，不是待修的缺陷：修第一件要在安装行里列技能清单（同一事实的第二份），修第二件要在散文里判「技能有没有被点名」（被禁止），修第三件没有可读的版本（下一节）。写清它们，是为了让下一个读者知道这条门判到哪为止。

#### 6.3 不 pin 版本

两个渠道都不暴露可读版本：claude 侧是 marketplace 别名（安装序列先 `marketplace add`，再 install 一个「包名加 `@` 加 marketplace 名」的串），pi 侧是一个 git 源、跟 HEAD。

于是「pin 最低版本」会是一条**只会通过的门**（没有可读版本可比），而「只 pin 一半平台」比不 pin 更坏 —— 它让人以为这件事被管住了。我们依赖的是**技能名与其契约形状**，不是版本；「在场」的判据留在 `skill-ref`，本相位只增一个键。

### 7. 两个空槽归家

#### 7.1 共享词汇：`codebase-design` / `writing-for-agents` 都不留指针

- `codebase-design` 的 deep module / interface / seam 词汇与 `AGENTS.md` 的 OOP-first 是同一套词，而后者是**规则**，不是词汇表 —— 两份都已经在我们这里。
- `writing-for-agents` 的两个负载（context load · cognitive load）与「一分支一触发」我们已经在做：`packages/kairos/tests/self-review-obligations.test.ts` 的 `RUBRIC_RESTATEMENTS` 红的那一份，是**正文里复述了分级正文**的技能（命中注册正文里那几个短语），只点 id 的不红 —— 那是它的另一种说法。

留指针的唯一效果是让 `REF_KEYS` 多一个**不被任何一轮派发使用**的 key：`skill-ref` 会为它留一个解析点，而没有任何一轮因为它变好。

#### 7.2 ADR：三条门槛管长度，不管存在

ADR 的对应物是宪章的决策表，不是第二个目录。三条门槛（难反转 · 无上下文会显得奇怪 · 真有过替代方案）是那张表的**写作尺子**：每条裁定仍有行，门槛判的是这几行写多长 —— 过门槛的写长论证，不通过的写一行。

**否掉「不通过就不写」**：它的代价是沉默，而沉默在判据链上没有形态，与「没人问过」无从区分。

**也否掉本相位做文件化**：长裁定的文件形态（表里一句话加落点、文件里长论证、中间一条必须被解析的指针）已另开议题 github#582；本相位只记它的形态与那两个前提，不实现。

这条是写作纪律，零机械面 —— 判一条裁定过不过门槛要读内容。它不改树上任何一条决策行：尺子先成立，此后写下的决策行按它写。

#### 7.3 不建 `GLOSSARY`

本仓零 glossary，而**封闭词表已经在代码里**：`docs/identity/types.ts` 的 `DocType` 与 `Presence` · `run/gate/preflight.ts` 的 `RowStation` 与 `PreFlightGateName` —— 那些词有家、`grep` 得到。没有家的只是散文领域词，而那个代价**从未被测量到**：翻不到一条 finding 是因为词义多义而红的。

于是给一条**可反驳的触发条件**代替一个感觉：同一个散文词在一轮评审的两份输入里被读成两个意思 —— 出现一次就建。

### 8. 推导：`grill-with-docs` 关闭

它的正文只有一行：调用 `grilling` 与 `domain-modeling`。而 `domain-modeling` 的两个产物正是 §7.2 与 §7.3 否掉的那两个（文件化的 ADR · `GLOSSARY`）。于是它等于 `grilling` 加上两个我们不要的产物，而 `grilling` 我们自己已经在用（`REF_KEYS` 在册，`cdd-design` 的 `run-grilling-session` 派发它）。

**这一条是推导，不是一条独立裁定**：它没有自己的理由，它的理由就是 §7.2 与 §7.3。同一个推导也覆盖 `domain-modeling` 本身。

这条关闭不改任何一句字节：两个名字在 `REF_KEYS` 与 `packages/kairos/skills/` 的每一份里零命中，所以它记的是一个理由，不是一个动作。

### 9. 文档的作者是本会话 —— spec 与 plan 都不交给子进程

#### 9.1 规则

**一份文档由持有它裁定理由的那个会话自己写。** spec 与 plan 不派给子进程、子代理、也不派给一个「新起一个干净上下文去写」的协作方。`cdd-spec-writer` 与 `cdd-plan` 是**要加载的程序**，不是**要交出去的活**：它们的前置输入写的就是「the design decisions landed in this session」，而一个子进程没有这个会话。

#### 9.2 为什么：理由不在文档里

一份文档的判据来自裁定的**理由**，而理由住在会话里，不在文档里。把稿子交出去，就只剩一条转述通道：

```
会话里的裁定（连同为什么）→ brief → 子进程 → 文档
```

brief 是唯一载体，而**它不是文档的一部分**：评审轮读文档、读文档自洽，读不到 brief。于是转述里丢掉的、加进去的、写走样的，**没有任何读者能看见** —— 一份自洽的文档可以整体地不是当初裁的那件事。这与「一个事实两个家，而两个家里不等价」是同一个病，只是第二次有形。

#### 9.3 本相位自己的物证

这一稿的第一版是派子进程写的（本会话违反了上面那条），而它随稿交付了三处自己发现的树事实写错。剩下没被它发现的那些，形状是这样的：

> 它把 `packages/kairos/tests/skill-anatomy.test.ts` 的那条 finding 写成 `unregistered ## heading(s)`；而树上那条 label 是把 `## ` 裹在反引号里、再点出违规的那个标题。按文档里那串字符去 grep，零命中。

这不是笔误。**它是转述**：子进程确实读了树，然后把读到的东西重写了一遍，而它没有理由对那次重写负责 —— 因为它的活是「写一份文档」，不是「保住一个裁定」。作者是会话时，同一处错误不会发生：那串字符要么被复制，要么被写成一个符号名。

#### 9.4 落点：按文件切，不按条文切

**文件碰撞先定**：§4.2 借进 writer 正文的想法（seam 段 · `**Task sizing**` · `**Wide refactors**`）改的正是 `author-spec` 与 `author-plan`，而本节的作者纪律落的是同一对文件里的 `**Invocation discipline**` 那一句。**同一文件的改动拆给两个任务、落在不同波次就是 drift 的形状**（本程序的 `doc-drift` 大半由此而来）。所以落点按文件切，不按条文切：

| 任务 | 文件与节点 | 内容 |
|---|---|---|
| **A** | `cdd-spec-writer` 的 `**Invocation discipline**` 与 `author-spec` + `cdd-plan` 的同两处 | 借的想法（seam 段 · `**Task sizing**` · `**Wide refactors**`，写进节点 Do）**与** `**Write authority**` 的措辞收紧（点名「只有 brief 的子进程」） |
| **B** | `cdd-design` 的 `run-cdd-spec` · `run-cdd-charter` · `I1` · `I3` | 收掉「delegated」作为「一种可选的安排」的每一处说法：writer 写成流程 import 的那个程序（写在这会话里），`I1` 的收尾仍说「流程结束在 writer 流，不结束在实现」而不再用那个说法 |

**这条纪律不新写第三句 —— 它在两个技能文件里各自已经有一个家。** 每份技能的 `**Invocation discipline**` 段里已经有 `**Write authority**`（spec 那一份写「the document is written in this session … never handed wholesale to a subagent」，plan 那一份写「written in this session and never handed wholesale to a subagent」）。同一段的 approval gate 里还有一句「this document was written by the orchestrator in this session」—— 它**不是**这条规则的第二个陈述，理由见下一段。

**先分开两种言语行为，再收「一个家」的范围。** `**Write authority**` 是**规则的陈述**：它说谁可以写这份稿、什么形态交出去就不算写；它也是这条规则在该文件里唯一的陈述，本相位收紧的正是它。approval gate 那句是**合规断言**：它在批准那一刻记录「这份稿是本会话写的」，是那道门自己要核的那一行，而不是把规则再说一遍 —— 它留着（它必须留着，它是批准动作的凭据本身），也不算第二个家。

所以「一个家」只判规则陈述：**这条规则在文件里只有一个陈述（`Write authority` 那一句）；在 `**Invocation discipline**` 段外再写一个陈述 ⇒ 红；approval gate 那句作为合规断言留着不算第二个陈述。** 在节点 Do 里再加一句，就是这条规则在新位置的又一个陈述 —— 换了一个限定词（`只有 brief 的子进程` 对 `wholesale`）而让原处那句逐字留着，那正是本节为节点碰撞给出的理由：一条规则一处家，两处不等价就是 drift。

不分开的代价是具体的：后来改 `Write authority` 的人会看见旁边另有一句同样的话，然后合理地以为那是另一件事；规则与合规断言的区别一旦丢失，下一个读者就会在门那一侧把规则重新发明一次。

于是这一相位做的是**收紧一处措辞，不是新增第一条**：`**Write authority**` 那句「never handed wholesale」换成点名**实际发生的形态**的说法 —— 交给一个**只有 brief 的子进程**也算，因为裁定的理由住在会话里，而 brief 不是文档的一部分，转述的走样没有任何读者能看见。位置不动（它已经在每份技能最先读到的那一段里），两个文件的 `##` 与 `###` 集合、节点 Do 的结构都不动。

**这一轮学到的**：那句「绝不」一直都在，而它没拦住本稿的第一版 —— 因为派发方从未加载那份技能，它只是把技能名交给了子进程。真正的漏洞不在句子的位置，在另一侧：`cdd-design` 把「delegated」列成了一个可选项。所以**先修矛盾（B），再修措辞（A）** —— 一个说「绝不」、另一个说「或者交出去」，只改措辞就是让一句更硬的话与一句相反的话并排站着。

`cdd-spec-writer` 与 `cdd-plan` 本相位动的是 `**Invocation discipline**` 的一段措辞与节点 Do 里的分句 —— `## Invariants`、`## ` 与 `### ` 的集合都不在落点表里，也就没有一行改动。

- `packages/kairos/skills/cdd-spec-writer/SKILL.md`：把 `**Invocation discipline**` 的 `**Write authority**` 收紧成点名「只有 brief 的子进程」的说法，并给出 §9.2 的一句理由（理由写成通用原则，不带本仓程序史）；`author-spec` 的 Do 只承接 §4.2 的 seam 段。
- `packages/kairos/skills/cdd-plan/SKILL.md`：收紧同一句 `**Write authority**`，措辞与 spec-writer 那一份**逐字同一条**；`author-plan` 的 Do 只承接 `**Task sizing**` 与 `**Wide refactors**`。
- `packages/kairos/skills/cdd-design/SKILL.md`：`run-cdd-spec` 的 Do 今天把「in this session」与「delegated」并列成一个选择（「A spec written in this session instead of delegated is self-checked by …」），而同一节点的前半句仍把 writer 叫「The delegated writer」，`run-cdd-charter` 的 Do 与 `I3` 的收尾同形，`I1` 的收尾还写着「the delegated writer flows」。**这个说法在该文件的每一处都收掉**：`run-cdd-spec` 与 `run-cdd-charter` 的 Do 把 writer 写成它 import 的那个程序、写在这会话里；`I1` 与 `I3` 的收尾只改称呼，实质一字不动 —— `I1` 仍说「流程结束在 writer 流，不结束在实现」。

**节点名的一步序事实**：`cdd-design` 里两个 writer 节点是 `run-cdd-spec` 与 `run-cdd-charter`，而「the delegated writer lands the document's front-matter `slug:`」那一句住在 `run-cdd-charter` 的 Do 上 —— 这个文件里没有第三个 writer 节点。这个名字在计划里已经是对的（计划修复 v0.2 改的），错只在本文档：修复落在本节，不再作为计划的问题重开。

**回填侧：活的那一列是权威，历史行是记录。** 宪章 D110 的落点列已经与本节的落点一致 —— 它写的就是 `cdd-spec-writer` 与 `cdd-plan` 的 `**Invocation discipline**` 里 `**Write authority**` 那一句（approval gate 那句作为合规断言排除在外），所以那一格**不再欠回填**；计划 Task 2 的 `Produces` · `Steps` 也已经是收紧一处措辞，同样不欠。仍然写着旧落点的是 D110 自己那条 v5.42 的历史行（「落点是三处技能措辞 … `author-spec` / `author-plan` 的 Do 第一条」）—— 那记的是**当次版本裁定的落点**，是当时的事实，**不回改**：改它就是伪造记录，而伪造一条历史行比留下一条过时的历史行更坏。于是判一致性只有一句判据：**读活的落点列，永不读历史行** —— 历史行是记录，不是断言；把两者混读的读者会得到「宪章与设计不一致」这个错误结论。

#### 9.5 为什么落在这里而不是别处

因为它是**写作纪律**，不是结构判据：判「这份稿是不是本会话写的」要读会话，而会话不在文档里。**裁定住宪章决策表的 D110**，本节只承载它的设计面（为什么、物证、落点）；两处各有其家，不重复论证。能落成机械面的只有一件事 —— 文档里出现「曾派子进程写」这种自述时没有一处该写它（它属于程序史，而 `packages/kairos/skills/**` 是消费面）。所以这一条与 §4.3 的三个想法同类：**有义务、无检查者**，归评审面读。

### 10. 一棵没有读者的旗标：`--round` 退役

**本节写的是本相位改动之前的状态**；交付的形态指向 Acceptance criteria 与树。

#### 10.1 它是什么

改动之前 `ARGV_CHANNEL` 里有一行声明 `--round`（帮助文本写「the review/fix round number」），`review` 的键集引用它 —— 于是它出现在 `cdd review --help` 里，是一个消费面看得见的旋钮。而 `fix` **没有**声明它：帮助文本点名了一个不接受它的命令。交付之后那一行声明与那一条引用都不在树上。

#### 10.2 没有读者

全引擎的非测试源码里，改动之前 `round` 作为键名只出现在两处 —— `ARGV_CHANNEL.round` 声明这面旗，`review` 的键集引用它 —— 而两处都只服务这一面旗，没有第三个读者。轮号与 attempt 都从账本派生（`run/advance/frame.ts` 的 `Frame#roundOf` 与 `FrameLines.attemptOf`），不由入参携带；测试面零命中。交付之后零处。

于是改动之前它的行为是：**传它什么也不发生**；交付之后同一个调用是一次 usage 拒绝，错误信息点出那个选项名（§10.5 的解析面）。

#### 10.3 为什么它不该有读者

轮次身份是账本派生的（`(line, op, cycle, attempt)`，P34 收的形态）。一个传进来的轮号若被读，就是同一身份的第二处 —— `count-is-not-identity` 的同一类：编号成了某物的身份的第二个家。

所以正确的修法不是「让它被读」，而是**删掉它**（裁定住宪章决策表的 **D111**）。一个没有被任何一种读取承担的声明，删掉它不损失任何能力。

#### 10.4 三件随之记录、不随之为动作的事

- **改动之前帮助文本点名了 `fix`**，而 `fix` 不接受这面旗。交付之后这句错话随那一行一并消失；留着它则它会一直说一件不成立的事。
- **这条债没有看守它的臂**：一个「声明了但没有读者」的输入在今天的门里是隐形的。本相位**不为它新增判据** —— 判「有没有人读这个键」要读访问，而那种规则可被任何一次读取满足，本仓不建。这条债的发现面因此仍然是人的阅读。**它的来历只写到可核为止**：本相位的普查（§10.2）就是那次观察 —— 读者缺席由 grep 建立在树上。**「它在相位之前是否被观察到」本稿不立**：可核的只有改动之前没有读者、没有一条臂会红、本相位的计划初稿被它误导过；再往前补一个我没有核过的来源，与那条旗标本身是同一个病 —— 一件事被说成成立，而没有人核过它。
- **本相位的计划初稿曾被它误导**：它写了一个不存在的 `--round-id`，评审第一轮以 blocker 退回。一个死旗标不只不做事，它还**教人以为它做某事**。

#### 10.5 落点与它的成对臂

删两侧：`ARGV_CHANNEL` 的那一行，与 `review` 键集里的那一条。**两侧必须同删**，而这件事已经有一条既有臂管着 —— `channel-closure` 的闭包臂要求「每个被声明的键都在通道里，且每一行非程序通道都被声明」：只删键集那一侧 ⇒ 那一行成了孤儿 ⇒ 红；只删通道那一侧 ⇒ 键集指向不存在的行 ⇒ 红。

本相位不新写这条臂，它已经在。

消费面的代价落在**三面**，而 §10.2 的「传它什么也不发生」只覆盖了其中之一：

- **渲染面**：`--help` 的字节变化 —— 那一行不再印出。**没有任何 pin 看守它**（那句帮助文本在树上只出现在它自己的声明里）—— 这是已知的、被记下的边界，不是一个待补的门。
- **解析面**：改动之前一个携带 `--round` 的调用被接受、那个值被丢弃（§10.2）；交付之后同一个调用变成一次 usage 拒绝 —— `error: unknown option '--round'`，exit 2。方向是好的（一个被静默忽略的入参比一个被拒绝的更坏），但它是消费面真实的行为变化：从**静默忽略**转为**响亮拒绝**，而这一半比少印一行更接近消费者会撞到的地方。
- **发布面**：改动之前随包发出的两个 README 把它写成 `cdd review` 的选项举例 —— 删 `declare.ts` 的两侧碰不到它们，那两句当时仍在，而读者照它跑就撞上第 ② 面。一份发出去的文档说着一条不存在的选项，比少印一行帮助更糟；这一面**没有任何 pin 看守**（README 的选项举例没有字节臂），所以它只能靠本相位按位置点名。交付之后两份 README 的选项举例都写 `--recover`，两语同形。

于是这一条的验收落在三面各一件：`cdd review --help` 不再印出那一行；一个携带该旗标的调用在相位之后以非零退出、错误信息点出那个选项名；两份 README 的选项举例里都不再有它（两语同形）。`--round` 那一份 changeset 的正文把上面这三面各枚举一件 —— 消费者撞到的多半是解析面与发布面，不是少掉的那一行帮助。**枚举本身只写在验收行，本节只指路**：一份交付的账不能两处各写一半，否则那条管着「要写什么」的行会红掉本节刚规定的交付。

**父表不欠回填**：宪章 v5.44（`12530093`）已把 D111 的落点列补到这三面、并把 P50 行第 ⑥ 条验收扩到四面，两格的读法写在 Constraints 的「宪章的边界面」里。

### 11. 一张表、两份拼法、两条对账 —— 让每个名字说出它的角色

#### 11.1 现状：三个名字指一份数据

`DISPATCH`（`env/process/host.ts`）是那张表本身：哪个面解析到哪个 skill ref。而 `run/dispatch/frame-assembly.ts` 里另有 `REVIEW_SLOTS` 与 `FIX_SLOTS`，各是一行**带类型的赋值**：

```
const REVIEW_SLOTS: Readonly<Record<TargetType, ReviewDispatchRow>> = DISPATCH.review;
const FIX_SLOTS:    Readonly<Record<TargetType, FixDispatchRow>>    = DISPATCH.fix;
```

它们不是第二份数据（值就是那张表的行），而是**对账**：左边用规范词汇 `TargetType` 拼，右边用表自己拼的词。

#### 11.2 为什么会有两份拼法：声明文件是零 import 的叶子

**本节写的是本相位改动之前的状态**；交付的形态指向 §11.3 与 Acceptance criteria。

`env/process/host.ts` **一个 import 都没有** —— 这是它作为宿主契约的性质：改适配层不牵动别的切片，别人改词汇也不牵动它。于是它不能写 `Record<TargetType, …>`，只能自己拼。改动之前那两个面各是一行手拼的并集：

```
review: Readonly<Record<"phase-spec" | "single-spec" | "plan" | "overall" | "wave" | "branch", ReviewDispatchRow>>
fix:    Readonly<Record<"phase-spec" | "single-spec" | "plan" | "overall" | "wave" | "branch", FixDispatchRow>>
```

**代价是改动之前这六个词在同一个文件里出现了三处拼法**：类型面拼了两遍（两个面各一行手拼的并集），值面是第三处。改动之后类型面是一处来源（由元组派生的 `SlotWord`），值面是两行被 `satisfies DispatchTable` 检查的字面量 —— §11.3 说「它不是第三个家」，说的正是改动之后的形态；改动之前值面确实是第三处拼法，而两行类型拼法里没有一处被检查。

#### 11.3 裁定一：声明面只拼一次

在 `host.ts` 里立一个**常量元组**（六个词，一次），由它派生一个并集类型，`DispatchTable` 的两个面都按那个类型键住：

```
const SLOT_WORDS = ["phase-spec", "single-spec", "plan", "overall", "wave", "branch"] as const;
type SlotWord = (typeof SLOT_WORDS)[number];
interface DispatchTable { … review: Readonly<Record<SlotWord, ReviewDispatchRow>>; fix: Readonly<Record<SlotWord, FixDispatchRow>>; … }
```

**它仍然是零 import**，而**能收成一处的只有类型面**：`DispatchTable` 的两个面从两行手拼的并集收成一个由元组派生的类型，六个词作为类型的来源只写一次。**值面仍是字面量拼法**，保留不动 —— `as const` 要的就是字面量键 —— 而它不是第三个家：它是被 `satisfies DispatchTable` **检查的那一侧**，少一行、多一行、拼错一个词都在那里红。于是这个文件里六个词仍然出现于元组那一处（类型面）与两行对象键（`DISPATCH.review` 与 `DISPATCH.fix` 的值面）；要收成一处的是前者，后两者是刻意的字面量，不能从元组派生 —— 派生会让那条 `satisfies` 失去被检查的对象。

#### 11.4 裁定二：对账留在唯一能看见两边的地方，且名字要说出来

`REVIEW_SLOTS` / `FIX_SLOTS` **保留**，理由是**它们不是同一个东西的两份，而是两个面的各一条对账**：一条对账只能管一个面，第三个键住的面出现时就要第三条 —— 这是这个形状的正确代价，不是冗余。

但名字与注释要说清角色：它们是对账（pin），不是数据。**并且规格要记下它们能抓到什么、抓不到什么**（不许把它写成覆盖）：

- 加一个词到 `TargetType` 而不动表 ⇒ 这一行报 missing property。**没有这条对账时，同一个错仍在**：`dispatchSlotOf` 里的 `REVIEW_SLOTS[frame.type]` 会报 `TS7053 Property '…' does not exist`（这张表只有六个键，多出来的那个词索引不到，不是「取值可能是 undefined」），读者要绕一圈才知道问题在表上。**有了它，同一个错出现在表与词汇对账的那一行** —— 两个机制都抓得住这一向，**对账换的是错误的位置，不是覆盖**；
- 表比词汇宽（表多一个键）⇒ `satisfies DispatchTable` 先抓，对账不参与；
- 少一个词于 `TargetType` ⇒ 两边都过，谁都不管（记为边界）。

所以这条对账的**独占价值是让错误出现在它该出现的位置**，不是覆盖。写成覆盖就是一句假话。

#### 11.5 为什么不做「让 `host.ts` 直接 import `TargetType`」

那样确实只剩一份拼法，但那会把零 import 的叶子变成依赖 `docs/identity` 的节点 —— 而这条叶子性质是 `env/` 切片的价值本身（P39 立的依赖方向：适配层可被替换而不牵动契约层）。**用一次搬家换掉两行注释式的拼法，代价与收益不成比例。**

另一条更彻底的路（把 `TargetType` 下沉到一个叶子词表模块，两边都引它）能同时消掉两份拼法与两条对账 —— 但那是一次跨切片的搬家，不属于本相位的轴，记为后续候选而不在本文档实现。

### Acceptance criteria

- `packages/cdd-engine/src/env/process/host.ts#DISPATCH.implement` — 仍是 `mattpocock-skills:implement`；`DISPATCH.review` 的六行逐字不动（成对：`implement-spec` 在派发面零命中，且它要求的 tracker ticket 与 worktree 机制在树的任何一处都不存在 —— 留下它就必须先留下那条链）
- `packages/cdd-engine/src/env/process/host.ts#DispatchTable` — 新增 fix 行集，键域是 `TargetType` 的字面值，**域**与 review 同形而**行类型不同**：fix 行的值是带判别词的闭集，带引用的一组答引用、`DocType` 的成员答一个显式的「没有」，不沿用 `ReviewDispatchRow`；`wave` · `branch` 指向 `mattpocock-skills:diagnosing-bugs`（成对：一条 pin 读 fix 行的每一个键，把文档面挂到诊断键上即红；把文档面那格写成空串、或把行类型换回 `ReviewDispatchRow` ⇒ `satisfies` 处编译错；把不是 `TargetType` 的词当键 ⇒ 同样的编译错）
- `packages/cdd-engine/src/env/process/host.ts#REF_KEYS` — `mattpocock-skills:diagnosing-bugs` 在册（成对：它解析到已有的 `mattpocock-skills` 安装行，`env/provision/plugins.ts` 因此零改动）
- `packages/cdd-engine/src/run/dispatch/frame-assembly.ts#dispatchSlotOf` — 对 `RoundPhase` 穷尽：implement 取串、fix 取 fix 行、review 与 branch-review 取 review 行；那个落空的 `return null` 兜底分支删掉、不留座位 —— 不是「不再返回 null」，而是这个分支不再存在，因为 fix 面每一格都有答案（成对：code-fix 子进程的单个 positional 以该技能的 per-harness 形起头；docs-fix 的 prompt 与今天逐字相同）
- `packages/cdd-engine/src/run/dispatch/values.ts#DispatchValues#roleOf` — 「哪几个面是文档」仍只由 `DOC_TYPE_VALUES` 的归属回答，fix 行集不立第二份（成对：把一个文档面写成带引用 ⇒ 同一轮同时拿到 `docs-fix` 的角色词与一个调试技能的引用，两个读者读得出矛盾）
- 「fix 面没有引用」零残座，按位置点名：`host.ts#DISPATCH` 的注释 · `frame-assembly.ts#dispatchSlotOf` 的注释 · `packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts` 的文件头注释 · 那个 fix 面 positional pin 的行内注释 · 那个测试标题（成对：那几处描述的是本相位之后不存在的行为 —— 改的是理由不是行为，docs-fix 的 prompt 仍不带前缀，而「因为 fix 面没有槽」这个解释不再出现在任何一处；测试标题改说 `wave` / `branch` 带引用而 `DocType` 的成员不带）
- `packages/cdd-engine/src/surface/commands/__tests__/channel-closure.guard.test.ts` — 名册含 fix 行的每一个带引用的槽，per-harness 形逐行相等，**收集循环一并扩到 fix 行带引用的那一组**，注释逐个点名名册的每一个成员，数只作句中的一步 —— 不留一个数站在枚举本该在的地方（成对：注释只留一个数而不点名成员 ⇒ 枚举没有覆盖每一个成员，这一格不成立；名册与收集循环只落一侧 ⇒ 集合相等当场红；两侧都不动而只在 `DISPATCH` 里加了带引用的 fix 槽 ⇒ 臂绿、新槽缺席 —— 这条臂担保不了它，所以「新槽进门册」是内容义务，而相位要两侧同时落）
- `packages/cdd-engine/src/env/process/__tests__/process.test.ts` — 「每个被派发的引用键都在册、表里没有孤儿槽」覆盖 fix 行（成对：把 fix 行的引用换成一个 `REF_KEYS` 之外的键 ⇒ 红；而 `skill-ref` 站点并不因此变红 —— 它判的是命名空间，两臂判的不是同一件事）
- `packages/kairos/skills/cdd-spec-writer/SKILL.md` — `author-spec` 的 Do 含 seam 段（优先既有缝、取最高一道、缝集越小越好、确认走既有 approval gate、验收行点缝），且 `**Invocation discipline**` 的 `**Write authority**` 收紧成点名「只有 brief 的子进程」的一句（成对：`**Invocation discipline**` 段外再出现这条规则的一个陈述 ⇒ 同一个家两份措辞，红；新开一个 `## ` 节 ⇒ `packages/kairos/tests/skill-anatomy.test.ts` 逐份报一条 finding）
- `packages/kairos/skills/cdd-plan/SKILL.md` — `author-plan` 的 Do 含 `**Task sizing**` 与 `**Wide refactors**` 两条（后者只用 `#### DependsOn` 表达边），且 `**Write authority**` 与 `cdd-spec-writer` 那一份**逐字同一条**（成对：两份措辞不同 ⇒ 同一个家两个版本，红；`## ` 与 `### ` 的集合都不变，计划的登记元素集同批不变）
- `packages/kairos/skills/cdd-design/SKILL.md` — 「delegated」在该文件里不再作为「一种可选的安排」出现：`run-cdd-spec` 与 `run-cdd-charter` 的 Do 把 writer 写成它 import 的那个程序、写在这会话里，`I1` 与 `I3` 的收尾不再用它称呼 writer 而 `I1` 仍说「流程结束在 writer 流，不结束在实现」（成对：该节点仍 import `cdd-spec-writer` 并保留「指向 `cdd-docs-review` 的自检义务」那一句，`I1` 的实质「design first、零实现派发」一字不动）
- 作者纪律在两个 writer 文件里各只有一个家 —— `**Invocation discipline**` 的 `**Write authority**`，措辞点名「只有 brief 的子进程」并给出通用理由（「brief 不是文档的一部分，转述的走样没有读者能看见」），不带相位号与程序史（成对：`**Invocation discipline**` 段外再出现这条规则的一个陈述 ⇒ 同一个家两份措辞，红；approval gate 那句是合规断言，不是这条规则的一个陈述，不计入这一对；`packages/kairos/skills/**` 出现相位号或程序史 ⇒ 那份文件不再是指令文档）
- 三个借用想法各零判据：`packages/cdd-engine/src/docs/judging/rules.ts` 的规则行零新增（成对：要判「一条验收点名了缝还是一句散文」必须读内容，那种规则本仓不建）
- `packages/kairos/skills/**` — `cdd-spec-writer` 的 `**Invocation discipline**` 与 `author-spec` · `cdd-plan` 的同两处 · `cdd-design#run-cdd-spec` 的正文改动都不带程序史与相位号，理由只写成通用原则（成对：出现相位号或程序史 ⇒ 那份文件不再是指令文档）
- `docs/identity/registry.ts#DOC_FACES` 与登记元素集本相位零新增（成对：`schema` 面取 phase-spec 的节集与节序与今天相同，只有 `date:` 取当天 —— 多一个槽那条节序就变）
- `grill-with-docs` 与 `domain-modeling` 在 `REF_KEYS` 与 `packages/kairos/skills/` 的每一份里零命中（成对：同值臂 —— §8 的关闭不改任何一句字节，把这两个名字写进任一份技能即破）
- `mattpocock-skills:tdd` 不在 `REF_KEYS`（成对：同值臂 —— 它今天也不在；这一条记录的是「传递依赖不被 `skill-ref` 判」这个边界，不是一次改动的证明）
- `code-review` 在 implement 子进程的 brief 正文里既不被要求也不被禁止（成对：同值臂 —— 相位前后同值；它是一条前向护栏，不是一次核查；评审 prompt 的判据提到 `code-review` 属于评审面，不判这一条）
- `ARGV_CHANNEL` 的键集与任何命令的键集里都不再出现 `round`；`cdd review --help` 不再印出那一行；**一个携带该旗标的调用在相位之后以非零退出，且错误信息点出 `--round` 这个选项名** —— 渲染面与解析面各一件：前者是那一行没了，后者是同一个调用从被接受变成被拒绝（成对：只删键集那一侧 ⇒ `channel-closure` 的闭包臂红；只删通道那一侧 ⇒ 同一条臂红 —— 这一对既是那条臂存在的理由，也是宪章 P50 行第 ⑥ 条验收所点的；而 `--type` 与 `--dry-run` 等其它旗标在 `--help` 里仍在）
- 发布面：`packages/cdd-engine/README.md` 与 `packages/cdd-engine/README.zh-CN.md` 的选项举例里都不再有它，且两语同形（成对：只改一语的举例 ⇒ 两语不再一致；其它选项举例仍在）
- `env/process/host.ts` 的**类型面只有一个来源**：`DispatchTable` 的两个面都按一个常量元组派生的并集键住，六个词作为类型的来源只写一次，而该文件仍然**零 import**；**值面是字面量**（`as const` 要的就是字面量键），`DISPATCH.review` 与 `DISPATCH.fix` 的键各自写着原词，由 `satisfies DispatchTable` 对着那一处类型检查（成对：把元组里改一个词 ⇒ 值里仍写原词 ⇒ `satisfies DispatchTable` 处编译错 —— 这条正是值面被检查的证据；**删**掉元组里的一个词 ⇒ 每个面各**多**一行（值里多出的那一行是多余属性），**加**一个词 ⇒ 每个面各**缺**一行 —— 成对臂按「谁多了谁少了」写，不按「会不会红」写 ⇒ 同一个命令红；把值改写成从元组派生 ⇒ 那条 `satisfies` 失去被检查的对象，`ReviewDispatchRow` 的多余属性臂不再成立）
- `run/dispatch/frame-assembly.ts` 的两个对账各一行、各带 `Record<TargetType, …>` 的类型标注，且注释与名字说清它们是**对账**不是数据（成对：把 `TargetType` 加一个词而不动表 ⇒ `pnpm run typecheck` 在那两行报 missing property；对账换的是报错的位置，不是覆盖 —— 规格 §11.4 记下它抓不到的那一向）
- 规格 §11.4 的三向表与 §11.5 的两条被否路线都在正文里（成对：把对账写成「覆盖」⇒ 与本节的「独占价值是位置不是覆盖」相抵，评审面据此判）
- `pnpm run validate` — exit 0；**changeset 随交付**：每条交付随它自己声明的那份改动落地，级别按 D74 判 minor，正文枚举它自己那份清单、不给计数 —— fix 面那份枚举 `DISPATCH` 的 fix 面 · `REF_KEYS` 的新键 · `dispatchSlotOf` 的相位穷尽 · 两条既有臂的覆盖扩面；`--round` 那份枚举三面 —— 被删的两侧（`ARGV_CHANNEL` 那一行与 `review` 键集里那一条）· 解析面那一半（携带该旗标的调用从静默忽略变成 usage 拒绝）· 发布面那一半（两份随包 README 的选项举例里都不再有它，两语同形）；技能面正文那份枚举它自己改的那几处（成对：对每一条交付都能指到一份 changeset 且它的正文枚举了这条改动；某一处字节变了而没有任何一份 changeset 枚举它 ⇒ 红）

## Rejected approaches

- **`implement-spec`** —— 留下它要一并留下 tracker ticket、子代理扇出与每个 ticket 一个 worktree：撞 worktree 禁令、撞一轮一个子进程的派发模型、把任务图搬出计划文档。形态同构不是留下的理由（§2.1）。
- **import `to-spec` / `to-tickets`** —— 产物发到 tracker（对文档面不可见）· 七节散文模板与可生成的骨架争位 · 禁止文件路径，而 `**Files:**` 是本仓唯一可被事后推翻的事前断言（§4.1）。
- **为 `tdd` 加一个 `REF_KEYS` 键** —— 它随 implement 的正文传递进来，加键只多一个检查同一条安装行的点（§5.1）。
- **`diagnosing-bugs` 也接 docs-fix 面** —— docs-fix 的信号是结构门的一行，本来就有；调试程序要求先造一个信号，那是把工具配错地方（§5.2）。
- **自写一份调试纪律** —— 同一位置两个作者，其一只能被判失；本相位只接线（§5.2）。
- **让 `--round` 被读起来**（而不是删掉它）—— 轮次身份是账本派生的，一个被读的入参号码就是同一身份的第二处；它今天没有读者，而它进 `--help` 说的是一件不成立的事（§10）
- **给 `codebase-design` / `writing-for-agents` 留指针** —— 两者的负载我们已经承担；指针只让 `REF_KEYS` 多一个不被任何一轮派发使用的 key（§7.1）。
- **pin 上游版本** —— 两个渠道都没有可读版本，那条门会永远通过；只 pin 一半平台比不 pin 更坏（§6.3）。
- **「不过门槛的裁定就不写」** —— 代价是沉默，而沉默与「没人问过」无从区分（§7.2）。
- **本相位把长裁定文件化** —— 已另开 github#582（§7.2）。
- **建 `GLOSSARY`** —— 封闭词表已经在代码里；散文领域词的代价从未被测量到，给触发条件而不是先建一座库（§7.3）。
- **在 writer 里新开一个 `##` 节承载借用** —— `## ` 是技能骨架注册表的白名单，集合外的标题逐份红；写作方法住节点正文（§4.2）。
- **把 spec / plan 派给只有 brief 的子进程** —— 理由不在文档里，转述的走样没有任何读者能看见（§9）。这一稿的第一版就是那样写的，见 §9.3。
- **在节点 Do 里新写一句作者纪律** —— 这条规则在每份技能的 `**Invocation discipline**` 里已经有一个陈述（`**Write authority**`；approval gate 那句是合规断言，不是陈述）；再加一处就是同一个家的第二个陈述、换了一个限定词而让原处逐字留着 —— 收紧那一句就够（§9.4）。

## Constraints

- **不给坐标**：本相位与它的产出不写行号、不写测试标题清单、不写活文件算式 —— `line-coordinate` 与 `live-arithmetic` 是既有 block 规则，本相位不新判一次；测量方式住在提交信息里。
- **一条规则一个家**：三个借用想法各住一处正文；技能的正文点 id 或符号，不复述义务正文（那些正文仍只住在 `SELF_REVIEW_OBLIGATIONS`）。
- **`count-is-not-identity`**：能用类型或集合命名的地方不写计数 —— fix 面按 `DocType` 的成员资格命名，不按「两个」与「四个」命名。
- **消费面纯度**：`packages/kairos/skills/**` 不带程序史、相位号、重构理由；理由只写成通用原则。
- **时态**：设计面用「改动之前」写它要改的状态，用「改动之后」或指向 Acceptance criteria 与树写它交付的形态 —— 不用现在时描述一个本相位已经改掉的事实。一份用现在时描述旧状态的文档，在读者手里就是一条假的可核事实。
- **不新增评审判据**：本相位只做接线、借正文、一条新 dispatch 面，以及 `cdd-spec-writer#author-spec` · `cdd-plan#author-plan` · `cdd-design` 里的作者纪律措辞；`rules.ts` 的规则行零新增。
- **changeset 随交付**：每条随它自己声明的那份改动落地，级别按 D74 判 minor，正文各枚举清单、不给计数；份数由任务切分决定，本文档不点它的数（那是计划的事实）。
- **语言**：`docs/kairos/**` 中文；引擎侧的标识符与任何随 `cdd-engine` 发布的字段是英文。
- **宪章的边界面**：P50 的 Phase inventory 行已注册，两格已回填成 `✔ Done`（`2026-12-02-engine-doc-tooling-p50-design.md` · `2026-12-02-engine-doc-tooling-p50.md`）—— 本相位已交付并闭合过一次，而 §11 与它带的那条追加任务是**交付之后并进来的**（用户提问带出）；第二次闭合时由收口重新落证据，两格不回退成 `[Pending]`；本相位的裁定住决策表的 **D110**（§9 的作者纪律）与 **D111**（§10 的旗标退役），**那一格已经补上，不再欠回填**：宪章 v5.44（`12530093`）把 D111 的落点列补到三面 —— `declare.ts` 的通道行与 `review` 键集（两侧同删，闭包臂管着）· 解析面（键集空了它就按构造被拒）· 发布面（两份随包 README 的选项举例，没有字节臂、只能按位置点名核）；同批把 P50 行第 ⑥ 条验收从「两个键集与 help 那一行」扩到四面（含「携带它的调用按构造被拒」与发布面）。判一致的判据与 §9.4 同形：**读活的落点列，永不读历史行**。本稿写的是设计面，落点两处（§9 · §10）。**一条用户裁定并进来的要求若不落进父表，闭合时它既无法记账也无法验证** —— 这就是那一格在第一次闭合之前就被移动的理由。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-02 | 初稿（本会话重写）：判据承 #558 用到能力面 · 三面派发（implement 留、review 零改动、fix 面新增并按 `DocType` 分两组）· implement 面的两段式与两条后果 · 首尾两段不 import 而借三个想法进已有正文 · 两个缺口（`tdd` 传递 · `diagnosing-bugs` 只接 code-fix 面）· 在场判据的粒度与三件不解析的事 · 两个空槽归家与 `grill-with-docs` 的推导关闭 · **§9 文档的作者是本会话**（宪章 D110 · 本相位自己的物证 · 落点按文件切成 A/B 两个任务，因 §4.2 与本节改的是同两个节点）· 不做清单与 github#582 的指针 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-02） |
| v0.2 | 2026-12-02 | 评审第一轮的意见全部落进正文：计数换成枚举（§9.4 的「想法」、Constraints 与两行验收改成点名节点）· 删掉那句两遍都写错的 `## Invariants` 前提，改成本相位只动节点 Do · 「fix 面没有引用」的退休面从两处注释扩到测试文件里断言同一事实的文件头 · 行内注释与测试标题，理由改成「文档面那一格是空的」· §5.1 改成裁决句「不为它加键」· Task B 覆盖 `delegated` 在 `cdd-design` 的每一处说法 · `code-review` 的前向护栏收窄到 implement brief 正文，评审判据点名另算一面 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-02） |
| v0.3 | 2026-12-02 | **§10 新增（用户裁定 · 并入本相位）**：`--round` 退役 —— 一棵没有读者的旗标。它进 `cdd review --help`、帮助文本还点名了不接受它的 `fix`，而轮号与 attempt 都由账本派生 ⇒ 传它什么也不发生，若被读则是轮次身份的第二处。落点是两侧同删，成对臂是既有的 `channel-closure` 闭包臂；消费面的 `--help` 字节变化没有任何 pin 看守（记为边界，不补门）。随记三件：帮助文本的错话 · 没有一条臂会红 · 本相位的计划初稿曾被它误导（写了不存在的 `--round-id`）| Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-02） |
| v0.4 | 2026-12-02 | 评审第二轮的六条意见与五条 notes 全部落进正文：§9.4 三处节点名改成 `run-cdd-charter`（含计划已先对的那一步序事实） · 作者纪律不新写第三句，改成收紧两个技能 `**Invocation discipline**` 里 `**Write authority**` 的措辞（点名「只有 brief 的子进程」），并把「先修矛盾、再修措辞」记下 · §3 把 fix 行的值写成一个带判别词的闭集，明写不沿用 `ReviewDispatchRow`、空串与 `null` 都不是答案 · §10.2 的普查从「只出现一次」改成两处（通道行与 `review` 键集）· §10.2 的第二个 pin 改成 `run/advance/frame.ts` 的 `FrameLines.attemptOf` · §10 与 Constraints 指向 D111、P50 行已带第四个判据面与第 ⑥ 条验收，「本稿不移动父表」删除 · notes 收五处：§10.4 的 bullet 标题收窄到这条债 · §7.1 的 `RUBRIC_RESTATEMENTS` 改成「正文复述即红」· 第 76 条 finding 补上路径指针 · §3 的 `channel-closure` 注释改成计数改写为枚举并补收集循环的扩面 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-02） |
| v0.5 | 2026-12-02 | 规格评审第三轮的两条 warn 落进正文：§9.4 先把「规则的陈述」与「合规断言」分开 —— `**Write authority**` 是这条规则唯一的陈述（本相位收紧它），approval gate 那句是门自己要核的合规断言、不算第二个家 —— 两行验收的范围收成同一个并只判规则陈述 · §10.4 删掉指向 P49 计划 change history（v0.15 · v0.16）的来源指针，改成「本相位的普查即那次观察」并明写「它在相位之前是否被观察到」本稿不立（父表 D111 已同批改准） | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-02） |
| v0.6 | 2026-12-02 | 计划评审第二轮的第 4 条回灌：验收行与 Constraints 里按包点数的 changeset 账改成按**交付**叙述（`count-is-not-identity` 在本相位自己身上再适用一次）| Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-02） |
| v0.7 | 2026-12-02 | 规格评审第四轮的三条 warn 落进正文：§9.4 的「回填侧」改真 —— D110 的落点列与计划 Task 2 都已与本设计一致、不再欠回填，v5.42 的历史行记的是当次版本裁定的落点因而不回改，判一致的判据写成「读活的落点列，永不读历史行」· 验收行的 changeset 账不再点数，与 Constraints 统一成同一条规则加同一条成对判据，份数由任务切分决定只留在 Constraints · §10.5 补上解析面那一半（携带 `--round` 的调用从静默忽略转为 usage 拒绝），验收行与那份 changeset 的枚举一并带上它 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-02） |
| v0.8 | 2026-12-02 | 计划评审第四轮的第 1 条回灌：一条旗标的退役有**三个**消费面，不是两个 —— 补上**发布面**（随包的两个 README 把它写成 `cdd review` 的选项举例；两侧同删之后那两句仍在，读者照它跑就撞上解析面）。三面各进一条验收（渲染 · 解析 · 发布），并写明发布面没有字节臂、只能靠按位置点名 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-02） |
| v0.9 | 2026-12-02 | 规格评审第五轮的三条 warn 全部落进正文：§10.5 与那份 `--round` changeset 的验收行统一成三面（渲染 · 解析 · 发布），枚举只留在验收行、本节只指路 · §3 把 `channel-closure` 那条臂的失效条件改真 —— 期望集与收集循环只落一侧即红、两侧都不动才绿，于是「新槽进名册」是内容义务而不是这条臂能单独担保的事，§3 与验收行同改 · Constraints 与 §10.5 点名宪章 v5.44（`12530093`）的回填，不再声称父表不欠 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-02） |
| v0.10 | 2026-12-02 | **交付（`cdd-close`）**：`DISPATCH.fix` 两组 · `dispatchSlotOf` 穷尽 · `--round` 三面退役 · 三份技能正文；规格 5 轮评审 20 条（1B）· 全相位 11 轮 39 条（5B）· `rejected 0`。`pnpm run validate` exit 0 | Oscaner M. · Claude（kairos:cdd-close · 2026-12-02） |
| v0.11 | 2026-12-02 | **§11 新增（用户提问带出的要求 · 交付后并入本相位）**：一张表、两份拼法、两条对账。现状是 `DISPATCH`（数据）+ `REVIEW_SLOTS`/`FIX_SLOTS`（各一条带类型的对账）；根因是 `env/process/host.ts` 零 import，六个目标词在那个文件里被拼了两遍。裁定一：立一个常量元组，六个词只拼一次（仍然零 import）。裁定二：对账保留，一条对账管一个面、第三个键住的面要第三条 —— 并把「它能抓到什么、抓不到什么」写成三向表，**不许写成覆盖**。§11.5 否掉两条更彻底的路（让叶子 import 契约层 · 把 `TargetType` 下沉为共享词表）并写明理由 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-02） |
| v0.12 | 2026-12-02 | 规格评审第六轮的四条 warn 全部落进正文：§11.3 与验收行改准 —— 能收成一处的是**类型面**，值面仍是字面量（`as const` 要求）且由 `satisfies DispatchTable` 对着那一处检查，不再声称六个词只拼成一处 · §11.4 三向表头一行改真：没有对账时同一个错是 `TS7053`、位置在索引那一处，对账换的是位置不是覆盖 —— 正文与验收行里那句覆盖claim一并删掉 · Constraints 的宪章边界面改事实：两格已是 `✔ Done`，§11 与它的任务是交付后并进来的追加，第二次收口重落证据而不回退成 `[Pending]` · 给本文档立一条时态纪律（Constraints 的「时态」），§3 三处现在时改成「改动之前」并加一句本节读法 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-02） |
| v0.13 | 2026-12-02 | 计划评审第七轮的唯一一条 warn 回灌：§11 的类型面验收格里那条成对臂**方向反了**（写的是「删词 ⇒ 各缺一行」，实际删词让每个面各**多**一行 —— 多余属性；缺行来自相反方向「加词于元组」）。改成四向两句话，并写下判据句：**一条成对臂的方向必须由「谁多了谁少了」写，不能由「会不会红」写**。这一条改在规格而非计划，理由是计划自己的 Constraints 第 11 行：设计面的改动一律回规格改 —— v0.14 把它落在计划里，于是同一事实两份文档各一个陈述且不等价 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-02） |
| v0.14 | 2026-12-02 | 规格评审第七轮的三条 warn 全部落进正文：§11.2 加 `改动之前` 标记，把「一个事实三个家」改回它真实的历史形状 —— 改动之前类型面拼了两遍、值面是第三处拼法；改动之后类型面是一处来源、值面是两行被检查的字面量（§11.3 说的「不是第三个家」正是后者）· §10 按 §3 的先例加「本节写的是本相位改动之前的状态」，四处现在时改成 `改动之前` 的叙述（通道行与 `review` 键集的引用 · `round` 作为键名的两处 · 「传它什么也不发生」· 两份 README 的选项举例），交付后的形态指到验收行与树 · §3 的普查改成注释真实带过的数（名册那句 `the set is three members`），不再说 `REF_KEYS` 的键数 —— 那个文件从不提它；判据改成 `count-is-not-identity` 自己那两句（枚举覆盖每一个成员、不许让一个数站在枚举本该在的地方），并写明交付的注释满足它、这一格不再是欠账，验收行同改 | Oscaner M. · Claude（kairos:cdd-spec-writer · 2026-12-02） |
| v0.15 | 2026-12-02 | **第二次交付（`cdd-close`）**：§11 的类型面（常量元组 + 派生并集 · 零 import 保持）· 两条对账各说角色并写下抓不到的那一向 · 五节时态收准（§3 / §10 / §11.2）。本段规格 7 轮 27 条；全相位 18 轮 54 条（6B）· `rejected 0`。`pnpm run validate` exit 0 | Oscaner M. · Claude（kairos:cdd-close · 2026-12-02） |
