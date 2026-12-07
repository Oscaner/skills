---
title: P55 完整性与严重度的边界
doc-type: phase-spec
version: v0.19
date: 2026-12-06
slug: 2026-12-06-engine-doc-tooling-p55-design
program: 2026-10-10-engine-doc-tooling
author: Claude Opus 5（编排者）
---

## Design

### 1. 完整性：一个文档定义的乘积，空格就是缺陷

#### 1.1 矩阵住技能正文，不进骨架

**一个乘积 = 一份文档为某一套产物声明的那张表**：一张表就是行集 × 列集，外加它自己声明的板与档；文档里有几张这样的表，就有几个乘积 —— 一张表与一个乘积是同一件事的两种说法，承载记录的几张表（`## File paths` 这类路径表、`## Change history` 这类版本表）同样是表、同样是一个乘积，「记录型表不算」没有这一档，所以下面这条规则按表逐张适用，「这份文档里哪一张才是乘积」不是另一个问题。据此，一份 **phase-spec 或 overall** 文档若定义了一个乘积，它的维度是文档**自己声明**的：**行集**与**列集**是任何乘积都有的，**板**与**档**是声明了才有的 —— 有板才有板，有档才有档；一份两个维度都没有声明的文档，它的表就只有一张。它的陈述形式是**矩阵**，各维度各有一处家：**板 · 档**是表的单位 —— 一块板的一个档一张表；**行族**是表的行；**列**是表的列轴，即这块板声明的数据列；**格**承载**在场与字节** —— 这一档不印这一族时写「不印」，印时写这一族在这一列、这一档印出的字节，并写明那个字节的单位（闭集在 §1.2）；**位次**是**行的属性** —— 印在每行行首的一段行级注记里，一行写一次前驱与后继，或一句话把全序说出来（§1.3），它既不是表的维度、也不逐格一份。每个维度只有一种意思：**板**是一块独立的陈述面（一份文档可以有多块板 —— 一个程序一块板，一份 inventory 一块板），**档**是一块板的读数分档（一块板有几个档就出几张表），**列**只指表的列轴，即这块板声明的数据列（有几种彼此独立的读数就有几列），任何一词在本版正文里都没有第二个意思（变更历史行与记录里的旧语句是历史陈述，§2.2）。于是写定了那一张表（一块板，一个档）之后，**一格就是（行族，列）这一对**：空格是可数的，散文不可数。这一相位要抓的缺陷正是某一行族在某一列、某一档的格上没有字节 —— 档若被折进「在场」那一格里，一块板就只剩一张表，这一格在纸上也不存在，缺陷被一句散文吸收；所以档必须是表的身份，不是格里的一个词。

落点分两面看，**陈述要求归作者面**，而它今天还不存在：本相位在 `cdd-spec-writer` 的 `author-spec` 那一节**新增一句英文**（这一相位之前的随包正文里没有任何矩阵句），位置写在该节点的 `Do` 正文里，不是另开一条 claim-shape bullet —— 前缀集闭在 `pin` · `count` · `narrative` 三处（§2.4），第四个前缀不被任何臂读、也不被它禁止。义务的陈述住在随包正文里，而随包正文英文为主（`## Constraints`）—— 所以引文是这条义务的**中文设计陈述**，不是要搬进技能正文的字节：落点收到的是一句**英文**句子，六件事逐项落在它里面 —— 表（一块板的一个档一张表）· 行（行是行族）· 列（这块板声明的数据列）· 列的类（每一列属测量 · 身份 · 叙述三类之一，由文档在表头或该节的一句话里声明）· 格（在场与字节；测量列的格写明单位，单位只取四个成员 `runs` · `segments` · `counts` · `set members`；身份列的单位 `identities` 由类声明给出、不写进格；叙述列没有单位）· 位次（每一行另给，端点含在内）。那句英文写「In a phase-spec or an overall document, every section that defines a product states it as a matrix: one table per board and tier; rows are row families; columns are the data columns that board declares; every column's class — measurement, identity or narrative — is declared by the document, in the header or in one sentence of that section; each cell carries what this row family prints in this column at this tier; a measurement column's cell writes the unit of that byte, the unit being one of `runs`, `segments`, `counts`, `set members` — an identity column's unit `identities` is given by its declared class and is never written in a cell — and a narrative column (prose, a date, a link) carries no unit; every row carries its own position: the first row family `(first)`, the last `(last)`, a middle row family its predecessor and successor, or one sentence giving the whole order.」，并写清义务的两半（下一段）。**验收的哪几行点名这句话、哪一行是例外，写在验收行的 `§1 矩阵义务的落点` 里** —— 位次那一行指回的是同一句话，不是上一行的证据面；验收判的是**那句英文逐项携带了六件事** —— 一条阅读结论，指名每一件在英文里的落处，**不是**与中文引文字节相等：跨语言没有字节相等，声称它有就是一条假的可判条件。评审面不承接这条陈述要求，只承接 §1.4 的逐格兜底问 —— `branches/phase-spec.md` 的 `whole-doc self-read` 节点 `Exit` 与 `branches/overall.md` 的 `inventory` 节点 `Exit`（章程侧的乘积见 §1.4：`## Phase inventory` 是点名的那一张，其余各张按同一套四读逐张判），两处都是同一个问：这一格有没有内容、以及它的字节是不是这一档真正印出的那个。**不进骨架** —— 骨架只能声明「这一节必须是表」，而这对没有乘积的文档一视同仁，是噪声；「这份文档定义了乘积吗」不可机判，做成元素就滑进 §1 禁止的那一类。

主语收窄到这两类文档，是为了让主语与落点同域：plan 侧只有一个乘积（任务 × 字段），形状与 spec 侧不同，由 §3 承接，本相位不给它同一条陈述要求 —— 一条主语说「任何文档」而落点只覆盖 spec 侧的规则，读者分不清沉默是收窄还是遗漏。

理由（实测）：P54 规格线的 A 类缺陷（交叉积某格没有字节）占那一段读数的一个稳定份额，而那段里每一轮都是**人肉枚举**交叉积发现的；填满之后这一族归零。矩阵化把「人肉每轮重算」换成「写的时候一次摆平」。**两件事各有各的家**：逐轮的 findings 与 blocker 只以 `docs/kairos/records/p55.md` 的 `## 规格线的逐轮计数` 那一张表为准（那一节自述逐轮计数只在那里）；A 类的占比与归零边界只以同一记录的 `### 起因一` 的类表与那条附注为准 —— 那一节是这两件事的**唯一家**，它数的是类别份额与归零边界，不是按轮的 findings 与 blocker。两处措辞因此不可互换（§2.9），本规格的 §1.1、§2.9 与章程的 P55 行各指向对应的一处，不各写一个边界，也不在规格里重写任何一个数。两个轮数各有各的边界：`#611` 量到的是一段窗口，§末指向的是 P54 两条文档线的完整轮数 —— 数与出处同住在 `docs/kairos/records/p54.md` 的 `## 结果与证据`，而 `docs/kairos/records/p55.md` 的 `### 起因一` 同批已收成指向同一个家的一句指针（本相位不写记录），所以这一族数在树上只有一个家；本规格不重写那两个数，一个窗口的数也不许拿去核整线的账。

反面也写进同一段：一张可数的表会诱导作者填 `—` / `n/a` 过关，于是空格从「没人想到」变成「有人写了占位」。因此义务是**两半**：格必须写字节，且写的字节必须是这一档**真正印出**的那个东西；一个既不说「不印」、也没有写出这一档真正印出的字节的格，是一条该被提出的缺陷，不是一次填表。两半各有各的腿，缺一条这条义务就只落在纸上：第一半落在第一读，第二半落在第二读，两条各有一条验收行（`§1.4 的「真正印出」那一读`）。

#### 1.2 每一格报它的单位

同一格只有一种单位，且测量列的格只取四个成员之一：`轮` · `段` · `计数` · `集合成员`。身份列的格不写单位 —— `身份` 是身份列这一类声明给出的那一项，写进格里即为缺陷。单位不另占一列：它住在格里 —— 一格写这一族在这一列、这一档印什么时，同一格里写明那个东西的单位。

单位这一读只对**测量列**的格成立，而列分三类、判读不同：

| 列的类型 | 成员（举例） | 第三读的单位读 |
| --- | --- | --- |
| 测量列 | 计数 · 轮 · 段 · 集合成员 | 必须写明单位，取值落在上面那组闭集里 |
| 身份列 | 版本号 · 相位号 · slug · 一次派发的 id | **不参与**第三读 —— 它的单位 `身份` 由类声明给出，格内不另写 |
| 叙述列 | 散文 · 日期 · 链接 | 没有单位，**不参与**第三读；它照旧参与其余几读 |

哪一列属哪一类（测量列 · 身份列 · 叙述列）由文档自己声明 —— 表头或该节的一句话 —— 三类的判定不留给读者猜。三行因此是划分不是重叠：`身份` 是身份列这一类声明给出的单位、从不写进格里（写进去即为缺陷，它由身份列声明），所以它不出现在测量列的成员里 —— 同一列不会在这张表里拿到两个相反的结论，同一格也不会同时拿到「合法」与「缺陷」两个结论。这张表只陈述列类的判读规则、不为某一套产物声明一张表（与 §1.4 那张维度映射表同性质），所以它不新增一个乘积。这份规格自己的 `## Change history` 按 §1.1 同样是一个乘积，四列逐列归类：

| 列 | 类 | 第三读 |
| --- | --- | --- |
| `Version` | 身份列（版本号是身份 token，不是量） | 不参与（按身份读） |
| `date` | 叙述列（日期） | 不参与 |
| `summary` | 叙述列（散文） | 不参与 |
| `author` | 叙述列（散文） | 不参与 |

落点：与 §1.1 同一处 —— `cdd-spec-writer#author-spec` 的矩阵句（本相位新增）里，字节与它的单位写在同一格，闭集就写在那句英文里，**每一列的类也由同一句要求文档自己声明**（测量 · 身份 · 叙述三类，写在表头或该节的一句话里 —— 这一条义务的作者面腿就是那半句英文，评审侧不判这句措辞，只判这份声明在不在：§1.4 逐格问的第三读第一问）（随包正文写作 `runs` · `segments` · `counts` · `set members`，本规格的中文写法 `轮` · `段` · `计数` · `集合成员` 是同一组四个成员的设计记录；四个成员都在引文中，不另立一处，身份列的单位 `identities` / `身份` 由类声明给出、不在这一组里），评审侧落在 §1.4 的逐格问的第三读（第一问是这份文档声明了列类吗，未声明即为一条 finding；声明了才按列问：这一格印出时有没有写明单位、那个单位在闭集里、且不是 `身份` —— 身份列的类声明已给出单位 `身份`、格内不再另写，写进去即为缺陷；叙述列不参与这一读；这一读按列报一对数：文档声明的测量列数与判过的测量列数）。不新增节点，也不新增一列 —— 单位住在格里。

理由（实测）：P54 规格线的一条 blocker（逐轮读数住在 `docs/kairos/records/p54.md`）是同一个键有三种读法（按 op 计数 / 按 `(op, cycle)` 分段 / 按动词序展开），三种都写在同一句里；它的下游是一整串 findings。单位不是措辞，它是这一格能被谁读的前提。

#### 1.3 行族给位次，位次给全序

一个乘积的每一行族要在矩阵里给齐三件事：**在场**与**字节**（由它的格说出，§1.1）· **位次**（坐在谁和谁之间）。

位次不是「在相位表之后」这种半序：两族可以共用一个半序而撞车。写「表区之后、`next:` 之前」不够，要写**前驱与后继**，或一句话把全序说出来。两种写法各有着落：**逐行写法**里，**首族写「（首）」、末族写「（末）」**，中间族写前驱与后继 —— 首族没有前驱、末族没有后继，留空的那一半与「位次没写」在纸上分不开，所以逐行写法里端点必须写字节，不是「无前驱」这类自由写法；**全序写法**里端点由那句全序覆盖，逐行不再写端点字节 —— 两种写法因此都不留空的那一半。

落点：与 §1.1 同一处 —— 矩阵的**行级注记**（每行行首那一段），二选一：逐行写法写一次前驱与后继，首族「（首）」、末族「（末）」、中间族前驱与后继，端点在这条写法里必须有字节；全序写法写一句把全序说出来的话，端点由那句全序覆盖、逐行不再写。作者面是 `cdd-spec-writer#author-spec` 的矩阵句（§1.1 新增）里的位次从句，评审侧落在 §1.4 的第四读。位次是**行的属性**、不是表的一列、也不是一个档：它逐行一份、不逐格一份，所以它不占数据列，也不新增节点 —— 表只有一组列，就是这块板声明的数据列。

理由（实测）：`stuck:` 段在 P54 规格线暴露过（逐轮读数住在 `docs/kairos/records/p54.md`）—— 在场有、字节有、位次一次都没出现，于是同一棵树、同一档，两个实现可以把它放在相位表之前或之后，验收都绿。

#### 1.4 A 类的兜底问住评审面

矩阵化的陈述要求是作者面的义务，落点是 `cdd-spec-writer#author-spec` 的矩阵句（§1.1 新增）。评审面不承接这条陈述要求，只承接兜底问，而兜底问是**一个问、四个读**：这份文档定义过的每一个乘积逐格报四读 —— ①「这一格有没有内容」（空着的一格是缺陷，不叫空格）· ②「这一格写的东西**是不是这一档、这一列真正印出的那个**」（`—` / `n/a` 这类占位符，或把这一档印得出来的格写成「不印」，都算这一读不过）· ③ 第一问是「这份文档声明了列类吗」—— 未声明即为一条 finding，这一份的四读**读不起来**（不是「四读全过」）；声明了才判印出时有没有写明闭集里的四个成员之一，且那个单位不是 `身份`（§1.2）—— 第三读按列报一对数：文档声明的测量列数与判过的测量列数 · ④ 位次有没有在行首那段行级注记里写出前驱与后继或一句全序（§1.3）。四读里任何一读不过，这一格就是一条该被提出的缺陷。作者面不出现这四读的逐格写法，评审面不出现陈述要求。四读按文档**声明了的维度**映射，两个维度各自只有「声明」与「未声明」两种取值，四种组合穷尽：

| 声明了什么 | 表数（`计数`） | 格（`身份`） |
| --- | --- | --- |
| 都没有 | 一张 | （行族，列） |
| 只有板 | 一块板一张 | （行族，列） |
| 只有档 | 一个档一张 | （行族，列，档） |
| 都有 | 一块板的一个档一张 | （行族，列，档） |

这张表只陈述映射规则、不为某一套产物声明一张表，四读照样成立：① ② 逐格有字节，且写的是这一组合真正印出的那个；③ 按列，而列分测量 · 身份 · 叙述三类（§1.2 的列类处置：测量列写明单位、取值落在闭集，身份列按身份读、不参与第三读，叙述列没有单位、不参与第三读）—— 这张映射表的「表数」列是 `计数`、「格」列是 `身份`；④ 由那句全序承担 —— 四行按声明的维度从少到多排，维度数相同时板先于档 —— 逐行不再另写前驱与后继。章程的每一张表都是一个乘积 —— 一张表与一个乘积是同一件事（§1.1），数从树上读、这里不写死 —— 每一张都是行集 × 列集，所以每一张各按同一套四读判，不因为下文只点名一张就免判。点名的那一张是 `## Phase inventory`：它只有行与列两个维度 —— 行是相位行，列是它的七列 —— 于是 ① ② 逐格成立，③ 按列（`#` 列是相位号，按 §1.2 是身份列 —— 按身份读、不参与第三读；`Phase` · `Conclusion` · `Design spec` · `Implementation plan` · `Record` · `Dependency` 各列按 §1.2 是叙述列，不参与这一读），④ 由**行的声明序**承担：相位号本身就是一条全序，位次不必另起一列。其余各张按同一规则逐张判，各自的 ④ 由它自己的行序承担（决策索引的编号序 · issue 登记的行序 · 变更历史的版本序各是一条全序）。相位序承担的是第四读（位次），不是其余三读中的任何一读。

这一问在它落的那两个 `Exit` 各**并列**新数，不另起一个单侧结论：`branches/phase-spec.md` 的 `whole-doc self-read` 与 `branches/overall.md` 的 `inventory` 各报**定义过的格**与**四读全过的格**两个数，两侧都按四读命名，不按「有没有字节」命名：这一档真的不印这一族时格写「不印」，那是**合法读数**、按四读计入后数；占位符不是；把这一档印得出来的族写成「不印」的格也不是。第三读自己还有一列自带的一对数（它按列，不按格）：**文档声明的测量列数**与**判过的测量列数** —— 这一对只对声明了列类的文档成立；未声明的那份在第三读的第一问上已经是一条 finding，两个数都不出（两个零不算这对数成立，§1.2）。章程侧的数**按表分开出**：每一张乘积各自报**定义过的格（行 × 列）**与**四读全过的格**，各张的数不掺成一对（同一句里写明每张表的第四读由它自己的行序承担、第三读按 §1.2 的列类处置成立）。两个 `Exit` 因此各并列三对数：`whole-doc self-read` 那一侧是它已有的那一对、逐格的一对与第三读的列类对，`inventory` 那一侧是「标记 Done 的行数 / 树上游闭合的相位数」（数行）、「定义过的格 / 四读全过的格」（数格，各张表各出一对）与第三读的列类对 —— 各对各自成对、各自出数，**数行、数格、数列三类不可互算，也不许掺成一对**，也不许用新对数替掉旧的那一对。一个只报「没有空格」而不报这几对数的结论，下一轮无法反驳。

它住 `branches/phase-spec.md` 的 `whole-doc self-read` 节点（该节点已经在做「逐句找第二处陈述」，这一问是同一个动作的另一半：找**该有而没有**的）与 `branches/overall.md` 的 `inventory` 节点（它已经在逐行给结论，这一问是逐格的结论）。不新增节点 —— 两个分支都是五个节点，现有节点足够，不新增。

### 2. 判据的形状

这一节的全部条目是**阅读义务**，没有一条做成门或臂；理由写在 `AGENTS.md` 的两条纪律里（`Structure can be mechanized; content cannot` · `No semantic adjudication becomes a mechanical arm or a gate`），本节只把它们落到具体的节点上。

#### 2.1 一条规则要在五个边界输入上读出什么

每一条规则报五个结论，各一条。头四格取自技能已有的 `domain-before-rule` 自检义务（`packages/kairos/skills/cdd-docs-review/SKILL.md` 入口的 `domain-before-rule` 那一行，一处声明，本规格不复述成另一套）：**空值**（零个成员时它说这棵树是健康的还是坏的）· **未变的值**（这个值没变时它印什么）· **一对多的关系**（一个任务带三处偏差时它怎么记）· **记录缺字段**（它读的那一行或那个字段不在时它是缺席还是失败）。第五格是**并列键**：两件事撞同一个键时谁在前。并列键不是一对多的第五个例子 —— 一对多问的是「一个主语带多个对象时怎么落」，并列键问的是「两个对象撞同一个键时谁在前」，后者在两个一对一的关系相撞时同样出现（两条同键的读数就是两条，那仍不是一对多）。

落点：`branches/phase-spec.md` 的 `reading evaluation` 节点 `Exit`。这一问**加入**该 `Exit` 已有的那一对计数，不另起一句结论：报**文档点名的规则数**（从被审文档里数，不取决于本轮读了几条）与**其中在五个边界输入上都有结论的规则数**两个数 —— 左侧与那个 `Exit` 既有的「文档的数 against 树的数」同形，一个只挑几条读的轮次因此填不满左侧；五个结论缺一条的规则不计入后数。

理由（实测）：B 类占一个稳定的份额（那一份额只在 `docs/kairos/records/p55.md` 的 `### 起因一` 类表里，本节不写数），而 `reading evaluation` 只数「文档给的读数 vs 树上的条数」，不数一次规则在边界上的读数。

#### 2.2 一个词一种用法

文档定义过的每个词与每个符号（含引擎已经用了的同形词）报一次「一处定义 + 一种用法」；一个词两处用，各自成 finding。判面只读**本版正文**：**变更历史行与记录里的旧语句是历史陈述**，不参与这条规则 —— 一个词在本版正文里一处定义、一种用法，就满足了它；历史行里的旧义不被记为 finding，也不许被改写（`Closed waves are history`）。例外写在规则里，不躲在某一格的括注里。分界再写一句：记录里属于历史陈述的是它的**变更叙述与旧句**；**判据表的当前条目不是历史** —— 一个词在记录的当前判据条目里换了指称（或复述了一条已经在规格里改过的判据），是那条条目与规格之间的矛盾，不是历史行，按 §2.10 处置：该条目只指向规格，不复述。

落点：`branches/phase-spec.md` 的 `whole-doc self-read` 节点两个面，各补一处，两个面都已有。**问句进 `Do`**：该节点在逐句找第二处陈述，本问是同一个动作的另一半 —— 本版正文里的每个词与符号是不是只有一处定义、一种用法（判面只读本版正文，历史行是历史陈述）。**那一对计数进 `Exit`**：这一问**加入**该 `Exit` 已有的那一对计数，报**文档定义过的词与符号数**（从本版正文里数，历史行不计，不取决于本轮读了几个）与**报过「一处定义 + 一种用法」的词与符号数**两个数 —— 与 §2.1 / §2.3 / §2.5 同形，一个只扫了几个词的轮次因此填不满左侧；一个词若两处用法各指一事（它自己已是一条 finding），不计入后数。**不加节点** —— 现有 `clarity` 是镜头词，不是节点。

#### 2.3 判据不许钉在不承载它的格上

落点：`branches/phase-spec.md` 的 `carrier sweep` 节点 `Exit` 补一问：一条判据钉在一个字段上时，报「**这个字段承载它要的意思**」的证据（该字段的类型与取值域和判据的语义是不是同一件事），而不只是「该字段存在」。这一问**加入**该 `Exit` 已有的那一对计数：**点名的载体**与**判过其字段承载该意的载体**两个数。

实例形状（不写进技能正文）：一个表示「本轮没有硬违规」的字段，被规格当成「评审通过了」。

#### 2.4 一个名字指到一处：pin · 闭集 · 先决条件

- **pin** = 模块路径 + 符号，两种写法各一格，都以占位符陈述：模块级符号写 `<path>#<SYMBOL>`；类成员写 `<path>#<Class>#<member>`（路径与成员之间写类名，因为同一成员名可能在同一文件的多类上各有一个）。行号不是 pin。**不举本仓的任何具体路径为例子** —— 这两行住在随包正文里，点名一个引擎内部文件会被 `grep-sweep-regression` 的零内部名臂判红；本仓模块级 arrow const 没有类这个事实只留在本规格内，规格内的先例是 `surface/commands/declare.ts#CLI_COMMANDS`，它不进随包正文。
- **闭集**（op 集 / 命令集 / 类型集 / 旗标集）：报「声明处 + 成员表」，成员表从声明处读，不从记忆写。
- **先决条件**：一条先决条件的「保」若写成对实现内部丢弃类别的枚举，那条枚举就是第二个来源，且必然追不完；指访问器，不复述它的内部。

三者同一形状：一个名字能指到多处，一个集合也能；判据不许复述它依赖的那个东西的形状。三条因此是**一条规则**的三个情形，那条规则的名字是**一个事实只指一处**。

落点：**声明点只有一处** —— `cdd-plan#author-plan` 与 `cdd-spec-writer#author-spec` 的 `- **pin** —` 两行。这两行的前缀属于 `claim-shapes` 的封闭前缀集（`pin` · `count` · `narrative`，每个前缀恰好一条 bullet），所以三条不各开一条 bullet，也不新开第四个前缀：**前缀仍是 `pin`，前缀之后的那句话把三条并成一条规则的名字**（「一个事实只指一处」，pin · 闭集 · 先决条件是它的三个情形），闭集与先决条件都指向这一处声明，不另写一份 —— 多出来的 bullet 不被任何臂读，也不被它禁止，所以它既不受守也不受拒。`packages/kairos/tests/claim-shapes.test.ts` 另有两条臂同时钉这两行：twin 臂要求两行逐字节相同，mapping 臂要求 `pin` 行只命名 `line-coordinate`（前缀解析到的 rule-id 集合是闭的）。这两条臂与那两行是同一件事的两端 —— 改一端不改另一端才是缺陷，所以本相位改这两行时要保住的是「两行仍逐字节相同、`pin` 行仍只命名 `line-coordinate`」这个关系（一个 twin 同形的改写让两条臂都保持绿，测试文件因此可以不动）；`packages/kairos/tests/**` 按 §5.3 只收 §4.1 那一批。两个分支文件（`branches/phase-spec.md` 与 `branches/plan.md`）的 `Claimed to pin` 一段里，**只有写 pin 写法的那几句**改成指向这两行，不各自再写一种写法；改哪几句**按句子点名**，不按词类枚举 —— 先把整段逐句点清，再动。

`branches/phase-spec.md` 的那一段是五个句子单元加一个段末标注，其中**两句**写 pin 的写法：正面那句（`must cite a colocated pin by module path plus symbol name`）与否定面那句（`A line number is not a pin: it moves the day something above it moves, and it names no fact a reader can find unaided`）—— 后者是同一个事实的第二个家，而声明点已经带着同一句的压缩形；只改前者不碰后者，声明点收掉的那一句就还留在分支里。两句同批改成指向这两行的指针。

`branches/plan.md` 的那一段**按句子点清**再动：写 pin 写法的是第一句（`Every behaviour claim … must cite a colocated pin: the path and line plus the assertion face that holds it.`）与第三句（`Where an assertion is about behaviour rather than about a place in a file, the pin is the module path plus the symbol name — a line number alone moves the day something above it moves and names no fact a reader can find unaided.`）—— 第二句（`The round checks every claim against its pin …`）是执行句，不写写法，不在这一批里。两句同批**整句**改成指向这两行的指针：否定面（`a line number alone …`）随声明点一起收走 —— 只把第三句里的从句换成指针、把否定面留在分支里，正是这一节要消掉的第二个家。

同段里其余句子原封不动留在分支里，逐句点名：计数规则那句（`A count carries no mechanical face …`）· 「naming the guard that maintains a value is the reason for a reference, not its form」那句 · 无 pin 即 finding 的那句执行句（`The round checks every claim against its pin …`）· 以及段末 `Binds to:` 的节点归属 —— 没有一句写 pin 的写法，整段被指走会把别的义务一起抬走。`branches/plan.md` 的 `Present tense is refused` 是**下一节**、不在这段里：本相位在那一节上只补 §2.6 要求的那半句（点名机制的句子带一处锚加一句必须成立的条件），它现有的句子一字不动。

#### 2.5 退役必须留一条零出现臂

每一条「退役」都要在验收面留一条**可红**的断言：`X` 在输出里零出现。一条退役 + 一条零出现臂 = 一次可反驳的删除；只有散文退役的删除等于没有退役。

落点：`branches/phase-spec.md` 的 `resolution check`（它已经在判「结论粒度能不能实施」）。这一问**加入**该 `Exit` 已有的那一对计数：**退役项**与**有可红零出现臂的退役项**两个数。

#### 2.6 一条关于树的断言，写之前先读树

一条规则若点名树上已有的机制 —— 一条测试、一条臂、一张判据表、一处渲染文案、一个文件名后缀、一个路径 —— 写它之前必须读过那一处，并让那句话带上**读到的形状**：它读哪些行、断言什么、判的对象是什么。文档侧只带一处锚（路径加符号）加一句必须成立的条件；读到的形状写进本轮 report 的枚举里作证据 —— 那是「读过了」的可反驳面，也是唯一该承载机制细节的地方。没读过就写下的断言判的不是树，是作者记忆里的树，而记忆里的树与树之间差的那一格，正是这条规则自己要抓的缺陷。

红面是本相位自己的三例，每一例都读得出、写不出：`packages/kairos/tests/skill-surface-consistency.test.ts` 早有一条守住三行同文的臂（第 2 轮要求再造一条）；同一文件的 ⑰ 断言随包正文里侧车文件名的字面后缀零出现（第 5 轮要求把后缀写进正文）；`packages/cdd-engine/src/docs/judging/criteria.ts` 的 blocker 判的是交付物与契约的差，与「两个实施者分叉」不是一件事（规格曾说它「用另一种措辞说同一件事」）。

落点：`branches/phase-spec.md` 的 `Present tense is refused` 那一块的**推论**，不是第二个节点。那一块已经 `Binds to: carrier sweep` · `whole-doc self-read`，判的是「一个句子描述的树在不在」；本问判的是另一半 ——「一个点名既有机制的句子，有没有带它读过的那一处」。两半合起来是一句话的两端（句子与树的关系，句子与它读过的那一处的关系），所以本问不新立一个问，落在同一块已经绑定的 `carrier sweep` `Exit` 上，**加入**该 `Exit` 已有的那一对计数：**点名树上机制的句子**与**带着它读到的形状的句子**（后一个读作「带一处锚加一句条件的句子」）两个数。证据的形状归本轮 report（上一段），文档侧只带一处锚与一句条件 —— 那一块的「mechanism prose 至多一处锚」因此不被本问推翻。两半各有自己的落点：规格侧是 `branches/phase-spec.md` 的 `carrier sweep` `Exit` 那一对新数（那个节点由那一块自己的 `Binds to` 已绑定）；计划侧是 `branches/plan.md` 的 `Present tense is refused` 那一块 —— 它 `Binds to: marker sweep`，没有 `carrier sweep` 节点，所以那半句补在它的正文里，不新设节点。

#### 2.7 加一条臂之前，先查它是否已存在

一条验收若要求「新增一条可红断言」，必须点名两件事：它判的**机制**，以及它**不复述**的既有臂。既有臂在，验收改成「指向它」—— 同一个不变式两条臂，是仓库点名的重复主人：改一处时另一处不动，两条臂从此各判一半。

落点：`branches/phase-spec.md` 的 `resolution check` —— 它已经在判「结论粒度能不能实施」，而一条要求新增臂的验收正是它要落地的结论。这一问**加入**该 `Exit` 已有的那一对计数：**要求新增可红断言的验收项**与**点名既有臂（或证明没有）的验收项**两个数。可反驳面在验收侧：它判的机制已有臂时，「要新写一条臂」这类措辞零出现，满足的写法只有一种 —— 验收行指向那条既有臂（`<path>` 加臂号或符号）。

#### 2.8 禁区与例外必须闭合或派生

一条禁令的适用范围由**派生**给出，不写两个各漏一格的正枚举：正枚举漏的那一格，恰好是这条规则的作者自己站的那一格。派生的形状是：禁区由禁令的对象推出来，例外由对象的性质推出来，两条合起来把它所指的东西全部说完。

本相位那一条（`轮次不是输入`）因此写成三句：禁区 = `packages/kairos/skills/**` 的随包正文 + `packages/cdd-engine/src/**` 的判据文本；`docs/kairos/**` 下本相位自己的规格、章程与记录不在禁区内 —— 它们是这一条要**记录**的；规格**引用**这句措辞时也不在禁区内 —— 一份文档必须能引用它要禁的那句。三句缺一句，这条规则就判自己的作者违规。

落点：`branches/phase-spec.md` 的 `whole-doc self-read` —— 一条禁令的作用域是它自己的自洽问题，而该节点已经在找「同一事实的第二处陈述」。这一问**加入**该 `Exit` 已有的那一对计数：**禁令**与**作用域闭合或派生的禁令**两个数。

#### 2.9 一个读数一个家

同一个测量在两个文档里出现时，只有一处写数，另一处**指向**它；两处措辞不同即为一条 finding，哪怕两个数相等 —— 两个边界不同的措辞（本相位第 6 轮那条 finding 的两句：「第 14 轮整族归零」与「14 轮之后归零」；「第 14 轮整族归零」那一句已改成指向记录，见 §1.1）不是同一个读数的两种说法，而是两个都无法被反驳的读数：读者无法重算，下一份引用它们的文件随手抄一个。

落点：`branches/phase-spec.md` 的 `whole-doc self-read` 与 `branches/overall.md` 的 `inventory` —— 前者找同一事实的第二处陈述，后者是章程侧逐格的结论。这一问**加入**两侧各自已有的那一对计数：**文档间共用的测量数**与**只在一处写数、其余处指向它的测量数**两个数；章程侧的 `inventory` 与 §1.4 的逐格问并列，不掺成一对。

本相位自己的落点是 §1.1 那一句与记录的那两节：逐轮的 findings 与 blocker 只以 `docs/kairos/records/p55.md` 的 `## 规格线的逐轮计数` 那一张表为准；A 类的占比与归零边界只以 `### 起因一` 的类表与那条附注为准 —— 两件事各有各的家，措辞不可互换；规格 §1.1 指向这两处，章程的 P55 行也指向它们（本行不另写一个边界）；计划面那一批数只住在 §3。

#### 2.10 摘要式文档只指向，不转述

一份**摘要** —— 章程的结论格、记录的判据清单、任何「一句话结论」—— 只写「见规格 §N」，不复述它指向的判据。理由（本相位实测）：复述在规格下一次修改时陈旧，而陈旧是行动者察觉不到的（按 §4.1 属 warn），却让同一个问题在两处得到相反的答案 —— 章程的 P55 结论格与记录的判据清单都在规格改过之后各给出了一条相反的答案。

摘要与历史的分界与 §2.2 同一句：复述**当轮判据的旧句**是历史陈述，放行且不许改写；复述**当前**判据的条目是第二个家，收成指针。

落点：`cdd-spec-writer#author-spec` 与 `cdd-plan#author-plan` 各一句 —— 写摘要时只指路（点一个 `§N` 或一个文档路径），不抄判据的句子。不新增节点：这一问落在写摘要的那个动作上，评审侧没有对应的读数，验收侧有一行判它（`§2.10 的落点`）。

#### 2.11 轮次的上下文由 round context 给，不靠 report 账本

一条线走到第 N 轮时，评审手里没有「前几轮判过什么」的任何字节：评审帧不带 `INPUT_REVIEWS`，只有轮次自己的输入。于是每轮都是「重新通读 + 从零判断」，而前一轮的修改会让**没有改动的句子**变假（引文、计数、交叉引用），那些句子没有任何一轮负责重判 —— 同一片区域因此带着新侧面反复回来。

修法三处，**不设账本**（载体文件本身就是账本，`.kairos/cdd/<slug>/` 下每一轮的 findings 与侧车都在）：

- **引擎**：轮的上下文新增一格 `CYCLE` —— 格名取账本字段名本身，不用 `ROUND`：那个词在本仓已经指「一次派发」（`round-blocked` · `BoardRound` · 一轮一次派发），而这一格是 `(line, op, cycle, attempt)` 里的 `cycle`，**一个词只留一种用法**（§2.2）。值等于本轮的 `cycle` —— 账本 `run/ledger/identity.ts#RoundIdentity` 已有的正整数字段，按 op 逐轮递增，**不引入任何新字段**；`board` 的 `rounds` 格印的是同一族事实（按 op 分段的 cycle），`CYCLE` 是这一族里的一个数。
- **纪律**（**每一条 band** 的固定文本，与 `Scope lock` 同段 —— `CYCLE` 在四个 round-context 布局里都印，所以说明它的三句也进每一条 band 的固定文本：三条 work band 各自的 shell 一次，六条 review band 共用的那一帧一次）：① 这是本线本 op 的第 `cycle` 轮，该 op 在本线的第 1 轮没有前序 —— 这一句不点名 op，所以在每一条 band 里逐字节相同，而它读出的是该 op 的轮次；② 前序轮次的 finding 与侧车决定在 `WORKSPACE_DIR` 下，**可以自行读** —— 它是**上下文**，不是本轮的输入契约（本轮要读什么仍只由轮的上下文指定）；③ 一条前序 `rejected` 是**先例不是命令**：可以重新提出，但必须写出这一次与那次处置的差；前序判过、本版未改且未被改动波及的字节，不必再判一遍。
- **臂**：真派发两次同一行同一 op，第二次的 `CYCLE` 等于第一次 + 1、且第一次的值为 `1`；同一条线上换一个 op 的第一次派发，`CYCLE` 回到 `1`（`cycle` 按 op 计）。这条臂住**引擎包的黑盒 dispatch 套件** `packages/cdd-engine/src/run/dispatch/__tests__/dispatch.test.ts`，不住 `packages/kairos/tests/**` —— 那里今天没有任何 engine-CLI 派发，而 `precommit` 跑的是全量 kairos 套件，把一次真实派发放进去会让它依赖脏树。

两条护栏写进同一段：前序载体是上下文不是输入（否则回到 #612 那条「作者把名字不对的文件当输入」）；`rejected` 不得当权威（否则「已审判面」会把一次错判固化成不可再碰的先例 —— 那是另一种绕道，且更难发现）。

落点：引擎的轮上下文装配与每一条 band 的固定文本 —— `CYCLE` 是一个不带路径的数，落 `packages/cdd-engine/src/run/dispatch/values.ts#PLAIN_CELLS` 的一个裸名加 `DispatchValues.compose` 里的一行赋值，值由装配时按账本给出；`producer` 与 `anchor` 只属同一文件的 `PATH_CELLS`，这一格没有它们。这一格在四个布局里各一行 —— `packages/cdd-engine/src/surface/render/templates.ts` 的 `IMPLEMENT_CONTEXT` · `FIX_CONTEXT` · `DOCS_FIX_CONTEXT` · `REVIEW_CONTEXT` 各加一行 `cell("CYCLE")`，四个布局因此都说得出本轮是第几轮，而不再只有评审帧说得出；三句纪律进同一文件 `MODE_SHELLS` 的三个 shell 与 `REVIEW_FRAME` 那一帧，纪律第 ① 句按 op 生效因而四侧都成立。验收一行判这一格、这四个布局与它的臂。

### 3. 计划的判据：主语与它能编辑的东西

`plan` 的错几乎不是「计划写错了」，而是「判据的主语与它能编辑的东西不是同一个东西」。两个数各写各的，谁也不从另一个算出来：`#612` 的实测是一个**产品面相位**（21 任务 / 10 波 · 24 轮；本仓的 P20 是另一个相位，不是这份统计的来源），按镜头分组共 169 条 finding —— 85 条 blocker 与 84 条 warn；按族分组则七族命中合计 276 条（87 · 52 · 36 · 35 · 27 · 25 · 14），一条 finding 可以同时落在两族里，所以两个数不必相等，也不许拿一族的数去核另一族的账。七族里**五族**落在这句话上（判据的主语与它能编辑的东西不是同一个），另外两族落在**写计划的动作**上，各有各的落点：路径存在性（27 条）在 §3.3、退出码（52 条）在 §3.7 —— 它们判的是作者写的时候做没做，不是这一句里的判据。**这一批数的唯一写数处是本节的这一段**：它们是 `#612` 那一侧的一次统计，本程序文档只在这里写一次 —— 章程的 P55 issue 行与记录的 `### 起因二` 都指向本节，不各写一个数（§2.9）。

#### 3.1 读数的主语 = 拥有它的任务的写面

`author-plan` 加一条不变式：一条读数报出的每一个命中，都在拥有它的任务的 `Files` 里；`Steps` 与 `Acceptance` 引同一条读数时用同一个写法；两条读数不许合并；一条读数不许混两个面。

`branches/plan.md` 的 `mapping sweep` 加一问：*这条读数的主语是什么？拥有它的任务能编辑那些文件吗？*

理由（实测）：87 条，最大一族（#612 那个产品面相位的 24 轮）；写成不变式之后，**该族整族消失** —— 24 轮里唯一一次「一族消失」而不是「条数下降」。

#### 3.2 `Files` 每一行都要有一条读数判它

`Files` 点了而没有任何读数判它的，视为该任务未完成。落点：`cdd-plan#author-plan` 的 `Citations` bullet 下补一句 —— 那一 bullet 已经在说一个任务怎么点名它改的文件与它引的读数，本句加在它下面，**不新开 bullet、不新增小节标题**；`Files granularity` 只谈条目的粒度、`Task sizing` 只谈一个任务的宽度，两条都不动。评审侧落在 `branches/plan.md` 的 `write-surface sweep` 的一问。

#### 3.3 路径存在性：作者面自查，不做门

`author-plan` 加一条命令级自查，`Files` 的五个动词各一句，不共用一句：`Modify:` 的路径必须被 `git ls-files` 命中 · `Create:` 的路径必须不被命中 · `Delete:` 的路径必须被命中（一个不存在的路径删不掉，所以它归 `Modify:` 一侧，不归 `Create:` 一侧）· `Test:` 的路径必须被命中（测试文件在树上是这条读数的家）· `Other:` 的行必须在同一行写明它为什么不属于前四类，并同样过一遍存在性自查。词表是五个动词（`create` · `modify` · `test` · `delete` · `other`），五个动词各一句，缺一句即为空格。

**不做成门**（用户裁定）：它判的是计划与树的关系，技术上可机判，但 #612 那个产品面相位的 24 轮里它一次都没被想起，说明缺陷在**写的时候**；把它放进派发前的门，等于让引擎替作者检查一件作者本该自查的事，而计划面真正需要引擎守的是「轮次」而不是「作者有没有跑命令」。

#### 3.4 同波写面不得相交；冲突时收窄写面，不移动依赖

移动依赖会连锁改变下游所有层的层宽（`wave-width-at-most-three` 会立刻撞上）；收窄写面只影响一个任务。

落点：`cdd-plan#author-plan` 的任务字段条目（与 §3.1 同一处）—— 同一波的两个任务不得共写一个文件；冲突时收窄写面，不移动依赖。

#### 3.5 一条读数不许要求后序波先完成

一条读数若依赖后序任务的交付，改写成「本任务能判的那部分 + 一句明写的预期红」。

落点：同一处（`cdd-plan#author-plan` 的任务字段条目）—— 一条读数不许要求后序波先完成。

#### 3.6 否定式验收由 diff 判

「零改动」是一个可观察的事实，形状是 `git diff --stat … -- <path>` 为空。

落点：`cdd-plan#author-plan` 的任务字段条目把 `Acceptance` 写成条件句 —— 一条零改动的验收写 `git diff --stat … -- <path>` 为空并点名路径；一个数、一个 diff，都是必须由工具回答的事实。

#### 3.7 退出码纪律

一条声明「零命中」的读数必须检查退出码：`rg` 在路径不存在时 stdout 为空而 exit 2，在无命中时 exit 1。

同样**不做门**（与 §3.3 同一裁定）：它判的是命令怎么写。

落点：`cdd-plan#author-plan` 的 `Citations` 条目（那一 bullet 已经在说一个任务怎么点名它引的读数）下补一句 —— 一条声明零命中的读数写成「一条命令 + 该命令的失败形状」（`rg` 在路径不存在时 stdout 为空而 exit 2、无命中时 exit 1）；同一句写明它与骨架里那个同名的字段锚 `Step checkable` 同名不同物 —— 那个名字是骨架字段锚，与技能里的这条 bullet 不是同一个东西，本相位不动它的 `valuePattern`（它属 §5.3 的判据表与机械面）。**要搬进随包正文的那句话不带任何路径**（`## Constraints` 的零引擎内部名）：骨架侧那个锚在树上的位置只作规格内证据 —— `packages/cdd-engine/src/docs/identity/registry.ts#PLAN` 的锚行与 `packages/cdd-engine/src/docs/skeleton/assembler.ts#SkeletonAssembler#taskBlock` 的探针 —— 供实施者核实那两个同名物，不写进技能正文；两条锚与本句的路径都留在本节，验收判的是不带路径的那句话。

#### 3.8 落法集合 = spec 声明的集合

`spec-literal sweep` 加一问：这份计划用的落法集合，是否恰好等于 spec 声明的那个集合。计划不许发明第四档。

### 4. 严重度的边界

#### 4.1 blocker 改变行动者做什么，warn 不改变

> **blocker** —— 行动者跟着这份文档走，会产出**不同的、或不可察觉地错**的东西。两类成员：① 两个合格的实施者必须分歧，而分歧**在文档治理的产物里**没有一处能写下来；② 他要遵循的规则本身自相矛盾或不完整 —— 他无法判断哪一半算。
> **warn** —— 行动者不会因此走错：证据面（读数、枚举、引用的数字）有误，或文档留了一个选择，而他能把选的那个写进**它治理的那个产物**（一列、一节、一行注记）。

严重度的两个等级由**同一个问题**分开：这份文档会不会改变行动者要做的事。会 —— 他要做的事因此分叉，或者他只能照着自相矛盾的一半做 —— 落 blocker；不会 —— 错的只是读者信的东西，或者文档把选择留给了他而他能把选的写进产物 —— 落 warn。这两个等级是同一个问题的两个答案，因此按构造穷尽，不需要「互斥且穷尽」这句话去撑。

评审轮的 report 不是文档治理的产物 —— 它记的是这一条的等级，不是这个分歧的选择，所以写进 report 的出路不算记录处。能记的是 warn 里「文档留了选择」那一形（行动者选一个、写下选的是哪个，下一个读者因此拿到确定的东西）；不能记的是 blocker 的第一类（沉默不给任何读者一个可以落笔的位置，两个合格的实施者各选各的，字节不同，谁也没有违约）。于是「文档没说清楚」落在 blocker 一侧，而不是「文档留了选择」：一份留了选择却没有记录处的文档，仍然落进 blocker。

这条判据今天已见的样本**至少三类**：**格没有字节**（文档定义了乘积，而某一格空着）· **行族没有位次**（同一棵树、同一档，两个实现可以把它放在相位表之前或之后，验收都绿）· **一个选择没有记录处**（判据写了两条路，没说选了哪条写在哪）。warn 侧的样本是证据面的错 —— 一个过期的数、一个数错的枚举 —— 它不动手做什么，只动读者信什么。枚举**不是定义** —— 它只是到今天已见的样本，不是判据的全部：一个不在这几类里、却强迫两个合格实施者产出不同字节的缺陷，仍是 blocker；一条不在这几类里、却让行动者无法判断该照哪一半做的规则，也仍是 blocker。后者的集合不需要为零。

这一条替换入口现判据里「行动者会造错东西」这一半的可终止性：那半句把**开放集合**定义成了 blocker 集（任何空格都算「会造错东西」），于是 blocker 条数只受读者耐心限制。新的分界问的是**行动者要做的事会不会因此不同**：一个过期的数、一句证据面上的错话不让两个人做不同的东西，落 warn；一条自相矛盾的规则让行动者无法判断该照哪一半做，落 blocker。判据的第二个半句（**谁**是行动者）保留，仍按面分开。

落点收到的是**英文**三句（上面的中文定义是设计陈述，形状按 §1.1），字节如下：

```
The criterion is therefore whether the finding changes what the person acting on this document has to do:
```

```
- `blocker` — it does: that person would have to build something different, or could not tell which half of a self-contradicting rule applies, and this round can say which.
- `warn` — it does not: only what a reader believes is wrong, or the document leaves a choice that person can write into the artefact it governs.
```

被换掉的句子按 §2.5 点名，并各自留一条零出现臂：入口那一段的**三句** —— 框架句 `The criterion is therefore whether the finding changes what the next person decides:` 与它下面两条 tier bullet（`the person acting on this document would build the wrong thing` · `that person can resolve it correctly on their own`）。这三句在树上**已有一条既有臂要求它们必须在**：`packages/kairos/tests/self-review-obligations.test.ts` 的 `CALIBRATION_PARTS` 逐条 `toContain` 断言入口块里带这三个 fragment —— 只新建一个文件、不动那条清单，三句一退役，这条臂三条同时红。所以退役与臂**同批**：`CALIBRATION_PARTS` 里被退役的三个 fragment 换成上面三句英文各取一段 —— 分界句的 `changes what the person acting on this document has to do` · blocker 句的 `would have to build something different` · warn 句的 `only what a reader believes is wrong`（`changes what the next person decides` 一并换掉），这是 §2.7 说的「同批改既有臂」，不是新增第二条同义的臂。两条可红断言 —— 三句在 `packages/kairos/skills/cdd-docs-review/SKILL.md` 里零出现、分界句 `The criterion is therefore whether the finding changes what the person acting on this document has to do:` 在同一个文件里恰好出现一次（断言的是这句**英文**的字节，而不是上面那句中文描述）—— 与那条清单的修改落在**同一个既有文件**里，不新立文件，引擎面除 §5.3 那一处之外不动。臂写在测试面、被断言的对象是随包正文的字节 —— 这正是 §2.5 要的形状：可红的零出现臂，而散文退役不算退役。

本相位在章程 `## Phase inventory` 的 P55 结论格上只写指向本节的一句（章程侧由编排者回填，§2.10）：同一个问题不再有第二个判据，下一次回归只改这一处。

#### 4.2 形状写一次，行动者各点各的

形状只在 `cdd-docs-review` 的入口写一次。四个 `branches/<type>.md` **已经各自有一句**行动者陈述（P54 落的：`overall` 是程序的主人 · `plan` 是派发者 · `phase-spec` 与 `single-spec` 是实施者），说的是这一面**谁**在行动、他会造错什么，本相位在这一面**零改动** —— 既不新增第二句，也不改那四句的措辞：严重度怎么判只在 §4.1 那一处说一次，四句因此不承载判据，只标行动者。文档面（照着它实施的人）拿到的是这张形状表。代码面的 tier 判据不在技能侧 —— 它住引擎的 `packages/cdd-engine/src/docs/judging/criteria.ts` 的 `CRITERIA_ROWS`，由 `SEVERITY_RUBRIC` 渲染进代码面评审 prompt；它判的是**另一个对象**：交付物与它声明的契约之间的差（消费者收到的字节、退出码或渲染与文档写下的相反），没有「两个实施者分叉」这个测试。那张表本相位不动，也不声称两个面同形、或已经说了同一件事 —— 把逼出来的判据搀进代码面，会越过 §5.3 划定的那一处引擎改动。

#### 4.3 轮次不是任何一条判据的输入

不写「N 轮之后带残余关闭」。理由：它是一条可选的绕道（判据不再判、改数轮次），并把轮次变成评审者的杠杆 —— 想出去的人每轮少写几条即可。收口靠判据终止，不靠轮次终止。（`AGENTS.md`：`A rule the consumer can satisfy without its judgment is a channel, not a rule.`）

### 5. sidecar：只认它被印出的那个名字

#### 5.1 技能侧照印出的路径复制，不写死后缀

落点：三份编排技能的 `Ruling Landing` 不变式各写一句 —— `packages/kairos/skills/cdd-spec-writer/SKILL.md` 的 I4、`packages/kairos/skills/cdd-plan/SKILL.md` 的 I5、`packages/kairos/skills/cdd-dev/SKILL.md` 的 I6（三行正文除编号外逐字相同，本相位同批改，改后仍逐字相同）：**照引擎在 `next:` 里印出的那个路径逐字复制，不许自己推导；名字不对的同族文件不是输入。** 正文里不上纸侧车文件名的任何一个后缀 —— 后缀是引擎印出来的东西，写进正文就是把推导还给读者。

这一节在本相位因此几乎没有工作，这个结论要写下来：那一行今天的措辞已经对（它说的是「ruling lands at the sidecar path the engine prints in `next:`; the orchestrator never derives that path itself」），真正缺的不是一句技能正文，是作者的习惯 —— 作者照着磁盘上 P47 之前的旧样例写了另一个后缀，于是引擎按契约印 `none`，而 fix 轮自己去磁盘取（§5.2 就是这半边的一句）。把后缀补进正文不但不修这个缺陷，还会撞上一条既有臂。本相位在这三行上只加 §5.2 那一句（`none` 就是没有；名字不对的同族文件不是输入），后缀那一半一字不改 —— 它已经对。

三行「除编号外逐字相同」今天已经由 `packages/kairos/tests/skill-surface-consistency.test.ts` 的 ⑯ 守着：它按 `RULING_LANDING_ROWS`（`cdd-dev` 的 I6 · `cdd-plan` 的 I5 · `cdd-spec-writer` 的 I4）取出三行的正文格，用 `invariantRowsOf` 解析 `| I<n> | body |` 形状，断言三者相等。**本相位不新增第二条臂**（§2.7）—— 同一个不变式的第二个主人只会让改一处时漏另一处。⑯ 判的是三行**相等**这一关系：三行同批改成同一句，它仍绿；只改其中一行，它才红。它是漂移守，不是变更探测器，所以本相位要保的正是改后它还绿。

同一文件的 ⑰ 断言随包正文里侧车文件名的字面后缀零出现。所以 §5.1 的那一行**不能**写「核结尾是不是某个后缀」：那句会把 ⑰ 判红，而退役 ⑰ 需要它自己的零出现臂（§2.5），本相位不退役它 —— 它是这条纪律的守门人，不是障碍。

理由（实测）：七份旧样例侧车全程未被当作输入递过去，而每一轮 fix 都写了「按它落地」—— 是 fix 轮自己从磁盘找的；若某轮没找，落笔就会按 finding 自己的写法走。

#### 5.2 「名字不对的同族文件不是输入」—— 作者面一句，引擎侧不新增读数

`INPUT_RULINGS` 递的是一份**散文 `.md` 的路径**（或 `none`）。P47 之后 `.json` 不是「另一种可接受的写法」，它**不是任何一种产物**：`run/ledger/artifacts.ts` 的 `TAILS` 只认 `.rulings.md`，注释明写 `.rulings.json` 在那里**无处声明**，于是它归不到 kind、归不到轮次，`board` 把它当 unattributed observation 印出来。

那七轮的真实形状因此是：

```
作者照着磁盘上 P47 之前的旧样例写了 .json
⇒ 引擎按契约印 INPUT_RULINGS: none（它没有说谎：那份文件确实不是 rulings）
⇒ fix 轮自己去磁盘把 .json 找出来读（自取，而不是被递过去）
```

修法只有一句作者面的话，落点是**英文**，中文这一句是它的设计陈述：**引擎说 `none` 就是没有；一个名字不对的同族文件不是输入，不要从磁盘自取。** 落点收到的那一句英文是：

```
When the engine prints `none`, there is nothing to land: a sibling file whose name is not the one printed is not an input, never fetch it from disk yourself.
```

没有可报的东西 —— 它是残留，不是第二种写法；把它「报出来」等于让引擎去枚举自己从未印过的名字，而 P51 已经拒过同一形状（孤儿记录不判）。

落点：与 §5.1 同一处 —— 三份编排技能的 `Ruling Landing` 行，**作者面**，不是评审面：评审帧不带 `INPUT_RULINGS`，钉在那里的一句永远看不到这个事实。

**引擎侧第三个读数不新增**，理由同上：那个信息只在静态磁盘里存在，而读者（那一轮）手上就有目录。

#### 5.3 本相位对引擎的改动只有一处

本相位的义务绝大部分落在随包正文里，但**不是零引擎改动** —— §2.11 要在轮的上下文里新增一格 `CYCLE`，那住在引擎的轮上下文装配与每一条 band 的固定文本里，并因此抬一次 `PROMPT_VERSION`。所以零差的范围不是 `packages/cdd-engine/src/**`，而是：

- **这一处改动**（同批落地 —— 少一样，那条验收就绿而实际没落地）：① 轮的上下文一格 `CYCLE` 印在四个布局里 —— `packages/cdd-engine/src/run/dispatch/values.ts#PLAIN_CELLS` 的一个裸名加 `DispatchValues.compose` 里的一行赋值（`producer` 与 `anchor` 只属同一文件的 `PATH_CELLS`，这一格没有它们），`packages/cdd-engine/src/surface/render/templates.ts` 的 `IMPLEMENT_CONTEXT` · `FIX_CONTEXT` · `DOCS_FIX_CONTEXT` · `REVIEW_CONTEXT` 各加一行 `cell("CYCLE")`（`layout` 面）；② 每一条 band 的固定文本三句（三条 work band 各自的 shell 一次、六条 review band 共用的 `REVIEW_FRAME` 一次，其中纪律第 ① 句按 op 生效；`fixed` 面）；③ `PROMPT_VERSION` 与它的封条；④ 一条臂（真派发两次，`CYCLE` 递增，住 `packages/cdd-engine/src/run/dispatch/__tests__/dispatch.test.ts`）。抬版本是**两处同批**：`PROMPT_VERSION` 一抬，`packages/cdd-engine/src/surface/render/__tests__/render.test.ts#BAND_CONTRACT_SEALS` 的封条必须按新版本重封 —— 那个摘要哈希九条 band 的 `fixed` / `returning` / `layout`（三条 work band：`implement` · `fix` · `docs-fix`；六条 review band：`TARGET_TYPE_VALUES` 的六型），且取 `fixed.slice(1)` —— 首行版本行不参与摘要，所以单抬版本号改变的是版本格本身、不是摘要的输入；摘要之所以必变，是 band 的字节变了（`CYCLE` 那一格让 `layout` 变、三句让 `fixed` 变），而树上既有那条封条臂（`seals each band contract's bytes to the version that declares it`）要求新版本号下有一条新封条。这是 §2.7 的「同批改既有臂」，不是新增一条臂。
- **判据表与机械面一字不动**：`docs/judging/criteria.ts` 的 `SEVERITY_RUBRIC`、骨架元素、契约面、以及那道派发前的门（`packages/cdd-engine/src/run/gate/preflight.ts#PRE_FLIGHT_GATE_NAMES` 判的那几道）都不动 —— 树上只有这一道门，这一条不点第二道。
- `packages/kairos/tests/**` 只收 §4.1 那一批（三句的零出现断言与分界句英文的恰好一次断言）与同批改的 `CALIBRATION_PARTS` 条目。**§2.11 的 `CYCLE` 臂不在这里**：真派发的黑盒面在引擎包的 `__tests__`，而 `precommit` 只跑引擎套件里点名的 guard 文件，其余黑盒派发放给 CI 或干净树。

### Acceptance criteria

- `§1 矩阵义务的落点` — 陈述要求落在 `cdd-spec-writer#author-spec` 的矩阵句（本相位**新增**这一句，见 §1.1：一句**英文**，逐项携带六件事 —— 表（一块板的一个档一张表）· 行（行是行族）· 列（这块板声明的数据列）· 列的类（每一列属测量 · 身份 · 叙述三类之一，并写明由文档在表头或该节的一句话里声明）· 格（字节；测量列的格带单位，单位只取四个成员 `runs` · `segments` · `counts` · `set members`，身份列的单位 `identities` 由类声明给出、不写进格，叙述列不带）· 位次（每一行另给，含端点，两种写法各有着落，见 §1.3））；主语只有 **phase-spec 与 overall** 两类文档、条件是「凡定义了一个乘积的一节」，两者都写在同一句英文里，plan 侧的任务 × 字段乘积由 §3 承接、不被这条要求覆盖；`branches/phase-spec.md` 的 `whole-doc self-read` 与 `branches/overall.md` 的 `inventory` 各只承接逐格兜底问，两段措辞可以不同，**判据必须同一**；作者面不出现逐格兜底问，评审面不出现陈述要求；证据面 = **那句英文逐项携带六件事**（一条阅读结论，指名每一件在英文里的落处；§1 · §1.2 · §1.3 三行各自点名它，§1 这一组的其余行也与它自述的证据面一致），**不是**与 §1.1 的中文引文字节相等 —— 跨语言没有字节相等；§1.4 一行是唯一例外 —— 它指向两个 `Exit` 各自并列的两对数，因为它判的是评审侧的兜底问。
- `§1.2 的单位` — 矩阵的每一个测量列的格里，印出的字节写明单位，且每个取值都在闭集（`轮` · `段` · `计数` · `集合成员`）之内 —— `身份` 不在测量列的闭集里：它由身份列声明，写进格即为缺陷；证据面 = `cdd-spec-writer#author-spec` 的矩阵句（本相位新增，那句英文自带四个成员 `runs` · `segments` · `counts` · `set members`，并要求文档声明每一列的类 —— 测量 · 身份 · 叙述，写在表头或该节的一句话里），外加 `branches/phase-spec.md` 的 `whole-doc self-read` 与 `branches/overall.md` 的 `inventory` 的逐格问的第三读（按列报一对数：文档声明的测量列数与判过的测量列数；列类未声明即为一条 finding，这一对不出数）；身份列（版本号 · 相位号这类身份 token）按身份读、不参与这一读；叙述列（散文 · 日期 · 链接）没有单位、不参与这一读（§1.2 的列类处置：测量列写明单位，身份列按身份读，叙述列没有单位，这一条同时覆盖本规格自己的变更历史）。
- `§1.3 的位次` — 矩阵每一行有**行级注记**（行首那一段）写位次，两种写法各有着落：逐行写法写前驱与后继（首族写「（首）」、末族写「（末）」、中间族前驱与后继，端点必须有字节），全序写法由那一句全序覆盖端点、逐行不再写；位次不占数据列；端点字节在同一句英文的位次从句里，§1.3 只解释它、不另立一处；证据面 = `cdd-spec-writer#author-spec` 的矩阵句里的位次从句（本相位新增，与 §1.2 同一句英文），外加两个节点逐格问的第四读；不新增节点（`branches/*.md` 的 `^### ` 行集合不变）。
- `§1.4 的「真正印出」那一读` — 逐格问的第二读在位：一格写 `—` / `n/a` 这类占位符、或把这一档印得出来的格写成「不印」，在报告里作为一条缺陷出现；证据面 = 两个节点 `Exit` 各自并列的那几对数（其中新的一对是定义过的格与四读全过的格；`inventory` 那一侧与「Done 行 / 闭合相位」那一对并列，数行 · 数格 · 数列三类不掺成一对），四读与这一对数在同一句里实现，不另起一个单侧结论。
- `§2 每一条的落点` — §2 的每一条各有一处落点：`reading evaluation` 的 `Exit`（§2.1）· `whole-doc self-read` 的 `Do` 与 `Exit`（§2.2：问句进 `Do`，那一对计数进 `Exit`）· `carrier sweep` 的 `Exit`（§2.3）· 两份作者技能的 `- **pin** —` 两行（§2.4；一条规则覆盖 pin · 闭集 · 先决条件，前缀仍是 `pin`，改后两行仍逐字节相同、`pin` 行仍只命名 `line-coordinate`）· `resolution check`（§2.5）· `carrier sweep`（§2.6）· `resolution check`（§2.7）· `whole-doc self-read`（§2.8）· `whole-doc self-read` 与 `inventory`（§2.9）· 两份作者技能的写摘要那句话（§2.10）· 引擎的轮上下文装配与每一条 band 的固定文本（§2.11）；同一义务不在两个家里各写一份写法。带一对新数的条目落在**五个** `Exit` 节点上（逐格问同时落 `whole-doc self-read` 与 `inventory`，§2.9 两侧各一对；§2.10 不带新数 —— 它落两份作者技能各一句与一条验收行，评审侧没有读数；§2.11 也不带计数对 —— 它判的是轮的身份，不是文档的一条读数），按节点写实数：`reading evaluation` 一对（§2.1）· `whole-doc self-read` 五对（§1.4 逐格 · §1.4 列类 · §2.2 · §2.8 · §2.9）· `carrier sweep` 两对（§2.3 · §2.6）· `resolution check` 两对（§2.5 · §2.7）· `inventory` 三对（§1.4 逐格 · §1.4 列类 · §2.9）；每个节点把属于它的那一对或几对并列进去，不另起一个单侧结论：逐格问报定义过的格与四读全过的格（§1.4）· 列类报文档声明的测量列数与判过的测量列数（§1.4 的第三读；列类未声明即为一条 finding，这一对不出数）· 边界读数报文档点名的规则数与其中五个边界输入上都有结论的规则数（§2.1：头四格取自 `domain-before-rule`，第五格是并列键）· 一个词一种用法报本版正文里定义过的词与符号数与报过「一处定义 + 一种用法」的词与符号数（§2.2；历史行是历史陈述，不计）· 字段承载其意报点名的载体与判过其字段承载该意的载体（§2.3）· 退役零出现臂报退役项与有可红零出现臂的退役项（§2.5）· 读树报点名树上机制的句子与带着它读到的形状的句子（§2.6）· 查臂报要求新增可红断言的验收项与点名既有臂的验收项（§2.7）· 禁区报禁令与作用域闭合或派生的禁令（§2.8）· 一个读数一个家报文档间共用的测量数与只在一处写数、其余指向它的测量数（§2.9）；两个分支文件的 `Claimed to pin` 只把写 pin 写法的那几句改成指针（`branches/phase-spec.md` 那一段里有两句：正面那句与「A line number is not a pin」那句；`branches/plan.md` 那一段是第一句与第三句 —— 第一句给写法、第三句含从句与否定面，两句整句改成指针、否定面随声明点收走，第二句是执行句不在这一批里），同一段无 pin 即 finding 的执行句、计数规则、naming-the-guard 那句与两段各自的 `Binds to:` 原样留在分支里；`branches/phase-spec.md` 的 `Present tense is refused` 一节不动，`branches/plan.md` 的那一节只补 §2.6 要求的那半句。
- `§2.11 的 CYCLE 格与它的臂` — 轮的上下文里 `CYCLE` 一格在位、且 `packages/cdd-engine/src/surface/render/templates.ts` 的四个布局（`IMPLEMENT_CONTEXT` · `FIX_CONTEXT` · `DOCS_FIX_CONTEXT` · `REVIEW_CONTEXT`）各印它（`packages/cdd-engine/src/run/dispatch/values.ts#PLAIN_CELLS` 的成员，值由 `DispatchValues.compose` 按账本给出），值等于本轮的 `cycle`（账本 `run/ledger/identity.ts#RoundIdentity` 已有的字段；同一条线上该 op 的第一次派发为 `1`）；一条臂真派发两次同一行同一 op，第二次的 `CYCLE` = 第一次 + 1，同一条线换 op 的第一次派发回到 `1`，这条臂住 `packages/cdd-engine/src/run/dispatch/__tests__/dispatch.test.ts`（引擎包的黑盒派发面，不在 `packages/kairos/tests/**`）；`packages/cdd-engine/src/surface/render/__tests__/render.test.ts#BAND_CONTRACT_SEALS` 在新 `PROMPT_VERSION` 下有一条按新摘要重封的封条，既有那条封条臂为绿；每一条 band 的固定文本同时带三句（本线本 op 的第 `cycle` 轮 · 前序载体可自行读 · `rejected` 是先例不是命令），三句各在一处、不重复，且这一覆盖面与四个布局一致；`§2.11` 不带计数对 —— 它判的是轮的身份，不是文档的一条读数；证据面 = 该臂的断言、那条封条与帧文本的那三句。
- `§2.6 的落点与它的形状` — §2.6 是 `Present tense is refused` 那一块的推论，不新增节点、不新立第二个问：规格与计划里，每一句点名树上机制（测试 · 臂 · 判据表 · 渲染文案 · 后缀 · 路径）的句子都带一处锚（路径加符号）加一句必须成立的条件，读到的形状（它读哪些行、断言什么）落在本轮 report 的枚举里作证据；反向的措辞「树上没有 X」在 X 已在树上时零命中；两半各有自己的落点 —— 规格侧 = `branches/phase-spec.md` 的 `carrier sweep` `Exit` 那一对新数（那个节点由那一块自己的 `Binds to` 已经绑定），计划侧 = `branches/plan.md` 的 `Present tense is refused` 那一块（它 `Binds to: marker sweep`，没有 `carrier sweep` 节点）的正文补同一半句；两半都不新增节点。
- `§2.7 的落点` — 每一条要求新增可红断言的验收行都点名它判的机制与它不复述的既有臂；该机制已有臂时，「要新写一条臂」这类措辞零出现，而验收行指向既有臂（`<path>` 加臂号或符号）；本相位自己的两个样本是 §5.1（验收指向 `packages/kairos/tests/skill-surface-consistency.test.ts` 的 ⑯，不新增臂）与 §4.1（退役三句同批改 `packages/kairos/tests/self-review-obligations.test.ts` 的 `CALIBRATION_PARTS`，不新建同义的臂）。
- `§2.8 的落点` — `轮次不是输入` 那一条的禁区由三句闭合：禁区（`packages/kairos/skills/**` 的随包正文 + `packages/cdd-engine/src/**` 的判据文本）· `docs/kairos/**` 下本相位的规格、章程与记录不在禁区内（它们是记录）· 规格引用该措辞时不在禁区内；三句缺一句即为一条 finding，而它判的是自己的作者。
- `§2.9 的落点` — 同一个测量只在一处写数：逐轮的 findings 与 blocker 只以 `docs/kairos/records/p55.md` 的 `## 规格线的逐轮计数` 那一张表为准，A 类的占比与归零边界只以同一记录的 `### 起因一` 的类表与附注为准（两件事各有各的家，措辞不可互换），计划面那一批数只在 §3 写一次（章程的 P55 issue 行与记录的 `### 起因二` 指向它），规格 §1.1 与章程的 P55 行指向各自的家、不另写一个边界，也不在规格里重写任何一个数；两处措辞不同即为一条 finding；落点 = `whole-doc self-read` 与 `inventory` 各一对新数（文档间共用的测量数 / 只在一处写数的测量数）。
- `§2.10 的落点` — 摘要式文档只指向、不转述：章程 `## Phase inventory` 的 P55 结论格与 `docs/kairos/records/p55.md` 的 `## 判据` 清单只登记面名与指向规格 `§N` 的指针，不含判据句，也不点名任何格名与字段名（§2.10；章程与记录两侧都由编排者回填，本相位不写这两处）；`cdd-spec-writer#author-spec` 与 `cdd-plan#author-plan` 各有一句把摘要写成指针；复述当轮判据的旧句仍按 §2.2 作历史陈述放行，不记为 finding。
- `§3.1 的落点` — `cdd-plan#author-plan` 正文里有一条不变式，四个从句各可判：① 一条读数报出的每一个命中，都在拥有它的任务的 `Files` 里；② `Steps` 与 `Acceptance` 引同一条读数时用同一个写法；③ 两条读数不许合并；④ 一条读数不许混两个面。四问缺一句，这一行就只判到第一问。
- `§3.2 的落点` — `cdd-plan#author-plan` 的 `Citations` bullet 下写「`Files` 点了而没有任何读数判它的，视为该任务未完成」（不新开 bullet、不新增小节标题；`Files granularity` 与 `Task sizing` 两条不动），`branches/plan.md` 的 `write-surface sweep` 有同一问。
- `§3.3 的路径自查` — `Files` 的五个动词各有自己的一句、不共用一句：`Modify:` 命中 · `Create:` 不命中 · `Delete:` 命中 · `Test:` 命中 · `Other:` 自带归类理由并同样过一遍存在性；五句在 `author-plan` 正文里以一条**命令**陈述，且带该命令的失败形状（`git ls-files <path>` 的命中数）。
- `§3.4 的落点` — `cdd-plan#author-plan` 的任务字段条目里有一句可判的话：同一波的两个任务不得共写一个文件；冲突时收窄写面，不移动依赖（任务块的 `DependsOn` 一行不变）。
- `§3.5 的落点` — 同一处另有一句：一条读数不许要求后序波先完成，依赖后序交付的那部分改写成「本任务能判的那部分 + 一句明写的预期红」。
- `§3.6 的落点` — 同一处把「零改动」的 `Acceptance` 写成条件句：`git diff --stat … -- <path>` 为空并点名路径；一个数、一个 diff 都是工具回答的事实，不由散文叙述。
- `§3.7 的落点` — `cdd-plan#author-plan` 的 `Citations` 条目下有一句把一条声明零命中的读数写成「一条命令 + 该命令的失败形状」（声明零命中的读数检查退出码：`rg` 在路径不存在时 stdout 为空而 exit 2、无命中时 exit 1），同一句写明它与骨架字段锚 `Step checkable` 同名不同物（那个名字是骨架字段锚，与技能里的 bullet 不是同一个东西），且那句话不带任何路径 —— 骨架侧两处锚的位置只写在 §3.7 落点段的规格内附注里（`packages/cdd-engine/src/docs/identity/registry.ts#PLAN` · `packages/cdd-engine/src/docs/skeleton/assembler.ts#SkeletonAssembler#taskBlock`），随包正文不带路径；骨架侧的 `Step checkable` 锚与它的 `valuePattern` 一字不动（它属 §5.3 的判据表与机械面）。
- `§3.8 的落点` — `branches/plan.md` 的 `spec-literal sweep` 有一问：这份计划用的落法集合，是否恰好等于 spec 声明的那个集合。
- `§4 严重度的形状` — §4.1 的分界句 `The criterion is therefore whether the finding changes what the person acting on this document has to do:` 在 `cdd-docs-review` 的入口出现一次（判的是这句**英文**的字节；上面那句中文是 §4.1 的设计陈述，不落进随包正文）；入口那一段被替换的三句零出现（框架句 `The criterion is therefore whether the finding changes what the next person decides:` · `the person acting on this document would build the wrong thing` · `that person can resolve it correctly on their own`），这两条断言与 `CALIBRATION_PARTS` 的修改同批落在**既有的** `packages/kairos/tests/self-review-obligations.test.ts` 里（不新立文件；退役的三个 fragment 换成 §4.1 给的那三句英文各取一段 —— 分界句 · blocker 句 · warn 句 —— 本相位改这一条既有臂、不新建同义的臂，§2.7），除 §2.11 的那一条臂之外（它住在引擎包的黑盒派发面，§5.3 列的就是这一处），`packages/cdd-engine/src/**` 下不新增任何臂；四个分支文件各自的行动者陈述保持原样（它已经在树上，本相位在这一面零改动），不出现第二份形状；引擎的 `SEVERITY_RUBRIC` 一字不动。
- `§5.1 的落点` — 三份编排技能（`cdd-spec-writer` · `cdd-plan` · `cdd-dev`）的 `Ruling Landing` 行同批改成同一个可复制的写法（照 `next:` 印出的路径逐字复制，不推导），改后仍逐字相同，且正文里零侧车文件名的后缀字面；这条逐字相同由**既有的** ⑯（`packages/kairos/tests/skill-surface-consistency.test.ts`，取三行正文格断言相等）守，本相位不新增臂；同一文件的 ⑰ 仍绿（侧车文件名字面在随包正文里零出现）。
- `§5.2 的作者面一句` — §5.2 的那一句**英文**出现在与 §5.1 同一处（三份编排技能的 `Ruling Landing`），不出现在 `cdd-docs-review` 的任何节点 —— 断言它时判的是那句英文的字节：以 `When the engine prints` 开头，且 `nothing to land` 与 `a sibling file whose name is not the one printed` 两处都在；`INPUT_RULINGS` 这一格的行为一字不动 —— 它读的是一份散文 `.md` 的路径、它的两个取值（`none` / 印出的那个路径）与它的 `path: true` 位都照旧；那两个文件在本相位的改动各有且只有 §5.3 列的那一处（`packages/cdd-engine/src/run/dispatch/values.ts` 的 `PLAIN_CELLS` 加一个裸名并由 `DispatchValues.compose` 赋一行值，`packages/cdd-engine/src/surface/render/templates.ts` 的 round-context 布局加一行 `CYCLE`（四个布局各一行）· 每一条 band 的固定文本三句 · `PROMPT_VERSION`），`INPUT_RULINGS` 不在这两处改动里。
- `不新增节点` — `branches/*.md` 的 `^### ` 行集合不变、新增 `### ` 行数为零（一条 `git diff` 形状即可判）；义务只进既有节点的 `Do` / `Exit`。
- `轮次不是输入` — 没有任何一条新判据的输入是轮次；禁令的禁区由派生给出，不靠枚举：`packages/kairos/skills/**` 的随包正文与 `packages/cdd-engine/src/**` 的判据文本里，「N 轮之后」或等价措辞零命中；`docs/kairos/**` 下本相位自己的规格、章程与记录**不在**禁区内（它们是这一条要记录的东西），规格引用该措辞时同样不在禁区内 —— 一份文档必须能引用它要禁的那句。
- `零引擎内部名` — `packages/kairos/skills/**` 的正文里零引擎内部名（`grep-sweep-regression` 已有此臂，本相位不得让它红）。

这些验收行里没有一条可以被机判正确性：结构面判得出「义务有没有家、家在不在既有节点」，判不出「这条义务的措辞与它判的对象是不是同一件事」。其余由下一份真实文档的评审轮检验 —— P54 的规格线与计划线是这类相位的天然试验台，两条线的完整轮数见 `docs/kairos/records/p54.md` 的 `## 结果与证据`，本规格不重写那两个数。

## Rejected approaches

- **把矩阵做进骨架**（新增 matrix 元素 + 契约 + 迁移全部存量 spec —— 要迁移的是树上每一个定义了乘积的 spec，数量由树上读出，不在这份规格里写死）。理由：骨架能声明的只有「这一节必须是表」，而这对没有乘积的文档一视同仁；「这份文档定义了乘积吗」不可机判，做成元素就是语义裁定穿了结构外衣。
- **把路径存在性与退出码做成派发前的门**。理由：两者判的都是作者写的时候该做的事；门在这里会让引擎替作者自查，而计划面真正需要引擎守的是轮次。技术上合法（判的是产物之间的关系），但价值与成本不成比：它挡住的 79 条里，绝大多数在写作时就能被作者自己拦下。
- **写「有界收口」**（N 轮之后带残余关闭）。理由：给消费者一条可选的绕道，并把轮次变成评审者的杠杆。
- **为「作废的轮次」新增一个 `--withdraw` 旗标**。理由：**缺口不存在**。`run/gate/authority.ts` 的 leg ① 明写 `Identity is NOT an input` —— 死记录由任何一次带 `--cutover` 的派发接管。真正的缺陷只是那句拒语（`re-run the same command with --cutover`）把「任何一次派发」说成了「同一条命令」；已在 `467d5bd3` 修掉，含 changeset。
- **词表扫描做成门**：一个词是否只有一种用法是语义判断，做成门会教作者为词表写作。

## Constraints

- 随包正文（`packages/kairos/skills/**`）英文为主，且**零引擎内部名**（既有 `grep-sweep-regression` 臂）。
- 内仓记录（`docs/kairos/**`）中文。
- 一切机械臂只度量引擎对**自有 fixture** 的行为（D101）；`docs/kairos/**` 不进测试断言。
- 本相位不新增骨架元素，不改契约面；判据表与机械面（`docs/judging/criteria.ts` 的判据表 · 骨架 · 契约 · 那道派发前的门）一字不动。
- 本相位唯一的一处引擎改动是 §5.3 列的那一处（轮的上下文一格，四个布局各一行；每一条 band 的固定文本三句；`PROMPT_VERSION` 随它抬一次；那一条臂）；那一处之外，`packages/cdd-engine/src/**` 不动。
- 散落在别处的「零引擎差」引用一律指向 §5.3，不各写一句。
- 不新增任何技能小节标题：义务写进既有节点的 `Do` / `Exit`，`skill-anatomy` 的注册表不新增行（分支侧新增节点的判面在验收，不在那条臂上 —— 它只扫 `SKILL.md`）。
- 每条机械臂的红面必须「今天绿、坏则红」；一条臂若能用手工字面量满足，它没在测那个机制。

## Change history

| Version | date | summary | author |
|---|---|---|---|
| v0.1 | 2026-12-06 | 初稿。五节：完整性（矩阵 / 单位 / 位次 / 兜底问）· 判据的形状（六条阅读义务）· 计划的判据（八条，两条为作者面自查）· 严重度的边界（强迫 vs 选择）· sidecar 只认印出的名字。grilling 四个分歧已裁定：矩阵只进技能正文 · 严重度技能侧一处 · P3/P7 两条都留作者面 · R1 不成立（`--cutover` 已足，真缺陷是拒语，已单独修）。 | Claude（编排者 · 2026-12-06） |
| v0.2 | 2026-12-06 | §5 收干净：裁定的 sidecar 自 P47 起就是散文 `.rulings.md`，而 `.rulings.json` 在 `run/ledger/artifacts.ts` 里**无处声明**（不属任何 kind），所以「引擎报侧车在别处」这个读数不该存在 —— 改为作者面一句「名字不对的同族文件不是输入」；新增 §5.3 声明本相位对引擎的改动为零；验收补「不含『测试通过 = 交付正确』」与「不新增小节标题」；约束补「不动 `packages/cdd-engine/src/**`」。 | Claude（编排者 · 2026-12-06） |
| v0.3 | 2026-12-06 | 评审 1 的十六条全接（9 blocker · 7 warn）：每条义务都写出真实存在的落点 —— §1.1 与 §1.4 落在 `branches/phase-spec.md` 的 `whole-doc self-read` 与 `branches/overall.md` 的 `inventory`（overall 侧原来点的 `whole-doc self-read` 不存在）；§2.1 / §2.2 / §2.3 各点一个既有节点，§2.4 与 §2.5 合并成一条并收 pin 的两格语法，§2.6 改为 §2.5，验收随之为五条；§3.4–§3.7 各写落点（§3.7 只写阅读义务，`valuePattern` 不动）；§4.2 去掉「两面共用」的「因此」，代码面那张表本相位不动；`PROMPT_VERSION` 归入零渲染差；§5 按名字指名三份编排技能的 `Ruling Landing`，那一句的落点从评审面改回作者面；数字各标来源相位（P20 与 P54）；零命中验收收窄到判据面；验收八条改为十二个行内代码主体，`skill-anatomy` 那条换成 `branches/*.md` 的 `git diff` 形状。 | Claude（编排者 · 2026-12-06） |
| v0.4 | 2026-12-06 | 评审 2 的九条全接（2 blocker · 7 warn）：§1.2 的单位与 §1.3 的位次各得落点 —— 矩阵列化为在场 · 字节 · 位次，单位写在「字节」格、位次列给前驱与后继，陈述要求归 `cdd-spec-writer#author-spec`，评审面只承接逐格兜底问（§1.4 改写），验收补两条；§2.4 的 pin 语法改为占位符（`<path>#<SYMBOL>` 与 `<path>#<Class>#<member>`），不再举本仓具体路径，并写明 `claim-shapes.test.ts` 的 twin 臂与 mapping 臂都要同批改；§2.4 的三条收成一条名为「一个事实只指一处」的规则（前缀仍是 `pin`），验收同步；§3.3 的 `Delete:` 写全三句（命中 · 不命中 · 命中）；§3 的三处数字改指 #612 的产品面相位，不再派给本仓 P20；§2.2 删掉指向 `## Constraints` 的英文半句；§5.1 的逐字相同改由一条要新写的 `packages/kairos/tests/` 结构臂守，§5.3 随之写清唯一代码面新增。 | Claude（编排者 · 2026-12-06） |
| v0.5 | 2026-12-06 | 评审 3 的八条全接（2 blocker · 6 warn）：§1.1 的四个维度各归其家 —— 板 · 列是表的单位（一块板 × 一列一张表）· 行族是行 · 档是列 · 格写这一族在这一档的在场与字节 · 位次是行级一列，档不再被折进「在场」格里，`列` 不再同时指乘积因子与表的列；义务的第二半（格里的字节必须是这一档真正印出的那个，不许占位）落到三处（作者句 · §1.4 第四读 · 一条验收行）；§1.2 · §1.3 · §1.4 与三条验收行按同一张表对齐；逐格问 · 边界读数 · 字段承载其意 · 退役零出现臂各自报出它加入的那一对计数；§2.4 的 `Claimed to pin` 只改 pin 那一句，计数规则、叙述规则与 `Binds to:` 留在分支里；§4.2 改成陈述句（四句已在树上，本相位零改动）；`templates.ts` 在验收里写全路径；被拒方案里没有出处的 spec 数量改成从树上读。 | Claude（编排者 · 2026-12-06） |
| v0.6 | 2026-12-06 | 评审 4 的七条全接（2 blocker · 5 warn）：§1.1 的四个维度按「表 = 一块板的一个档」重摆 —— 板 · 档定表，行族是行，列只指这一块板的数据列，格写字节 + 单位，位次是行级一列，`列` 的第二义删除，`板` 与 `列` 各得一句定义；作者句带上闭集五个成员，与 §1.2 的证据面同一；§1.4 的一对计数改为「定义过的格 / 四读全过的格」并写明「不印」是合法读数、占位符不是；§4.1 的 blocker 枚举补第二类（行族无位次）并写明枚举不是定义；§2.1 的左数改为文档点名的规则数；§2.4 按句子点名 `branches/plan.md` 的两句 pin 写法，`Present tense is refused` 明写不动；§3.4–§3.7 各补一行验收。 | Claude（编排者 · 2026-12-06） |
| v0.7 | 2026-12-06 | 评审 5 的八条全接（2 blocker · 6 warn）：§1.1 的乘积改成文档自己声明的维度（行集 × 列集，加上声明了的板与档），引文补上第四件事 —— 每一行另给位次，验收每一行都点名同一句引文、不写「同上」；位次从「行级一列」改为「行的属性，印在行首的行级注记里」，`列` 只剩数据列一个意思（v0.4–v0.6 三行里的旧写法是那三个版本当时的落法，历史行不改写）；§1.4 的逐格问按声明了的维度映射，章程侧 ④ 由相位序承担，`inventory` 的 `Exit` 并列两对数（数行的一对与数格的一对不掺）；§2.4 逐句点清 `branches/phase-spec.md` 那一段的两句 pin 写法（正面与否定面）并同批改成指针，保留的句子逐句点名；§3 的两个数各写各的（169 条 finding 与七族命中 276，可重叠），七族里五族落在主语那句话上、路径与退出码两族另说，验收改成「四个问、五个 `Exit` 落点」；§5.1 改成「复制，不推导；结尾不对就是写错了」；验收 §3.1 补足四个从句。 | Claude（编排者 · 2026-12-06） |
| v0.8 | 2026-12-06 | 评审 6 的九条全接（3 blocker · 6 warn），并把本相位实测出的四条新判据写进 §2：§4.1 的两档改由「分歧能不能被记录」分开（能记录 = warn，不能记录 = blocker，「文档没说清楚」落 blocker），并点名入口那一段被替换的三句、留零出现臂；§5.1 删掉那条「要新写」的第二条臂，指向既有的 ⑯（取三行正文格断言相等），并把「照 `next:` 印出的路径逐字复制、正文不上纸后缀」写成结论；⑰ 的立场写进 §5.1（它是守门人，不退役）；§2.2 补上它的一对计数；§1.1 的主语收窄到 phase-spec 与 overall（plan 侧由 §3 承接），且第 14 轮的边界只在这一处写数（§2.9）；§4.2 删掉代码面「用另一种措辞说同一件事」的断言，改成事实句；验收的禁区改成派生（规格自身的引用不在禁区内）；新增 §2.6 读树 · §2.7 查臂 · §2.8 禁区闭合或派生 · §2.9 一个读数一个家，各带落点、一对新数与验收行；§5.3 改为零代码面新增。 | Claude（编排者 · 2026-12-06） |
| v0.9 | 2026-12-06 | 评审 7 的十一条全接（5 blocker · 6 warn），其中四条 blocker 是本相位自己的新规则打在作者身上：§1.4 的四读重编号为 ① 格有内容 · ② 写的是这一档这一列真正印出的东西 · ③ 单位落在闭集 · ④ 位次（行级），章程侧映射写成 ① ② 逐格 · ③ 按列 · ④ 相位序，§1.1 的括注与两半腿、§1.2 与 §1.3 的读数号、三条验收行同批对齐；§4.1 的记录处收窄到文档治理的那个产物，写明评审 report 只记档、不记选择；§2.6 改成 `Present tense is refused` 那一块的推论（那一块判句子与树的关系，本问判句子与它读过的那一处的关系），读到的形状归本轮 report、文档带一处锚加一句条件；§1.1 与 §2.9 的读数家改指 `docs/kairos/records/p55.md` 的逐轮计数（编排者已回填，章程 P55 行同批改成指向），并写明 22 轮窗口与整线轮数是两个边界；§1.3 给位次的端点定字节（首族「（首）」· 末族「（末）」），§1.1 的引文与三条验收行随之带上端点指针；§1.1 的引文补主语与条件（「在 phase-spec 与 overall 文档里，凡定义了一个乘积的一节」）；§3.3 的自查补齐五个 `Files` 动词（`Test:` 必须命中 · `Other:` 自带归类理由并过存在性）；§5.1 删掉「⑯ 跟着红」的说法，改成「三行同批改，改后 ⑯ 仍绿」；§5.3 的零差范围收窄到 `packages/cdd-engine/src/**`，`packages/kairos/tests/**` 可以改；验收里「不写同上」收窄到三行并点名 §1.4 是唯一例外。 | Claude（编排者 · 2026-12-06） |
| v0.10 | 2026-12-06 | 评审 8 的七条全接（3 blocker · 4 warn）：§4.1 的两档改按「这份文档会不会改变行动者要做的事」分区 —— blocker 是行动者要做的事因此分叉、或规则本身自相矛盾而他无法判断该照哪一半做，warn 是证据面的错（读数 · 枚举 · 引用的数字）或一个他能记进产物的选择，「互斥且穷尽」那句删掉，warn 补上「不改变行动者做什么」的第二形并给出证据面样本，§4.1 的标题随之改名；§1.1 的引文自足 —— 端点字节（首族 `（首）` · 末族 `（末）` · 中间族前驱与后继）写进位次从句，引文不再留指向 §1.3 的交叉引用，验收两行同批指回同一句；引文的义务改成五件并逐件点名（表 · 行 · 列 · 格＋单位 · 位次）；§1.1 与 §2.9 的数之家改指记录 `## 规格线的逐轮计数` 与 `### 起因一` 的开头段与类表，规格不再重写边界数、只指路；§3.3 删掉「两个动词没有结论」的旧诊断句，改成五个动词各一句；验收 `§2 九条的落点` 按节点写实数（reading evaluation 一对 · whole-doc self-read 四对 · carrier sweep 两对 · resolution check 两对 · inventory 两对）并删掉「每个节点一对」的总述；§2.6 的计划半边补上落点（`branches/plan.md` 的 `Present tense is refused` 那一块，`Binds to: marker sweep`），§2.4 与验收随之写明那一节只补这半句。 | Claude（编排者 · 2026-12-06） |
| v0.11 | 2026-12-06 | 评审 9 的八条全接（3 blocker · 5 warn）：引文定义义务、不传递字节 —— §1.1 的落点改成随包正文收到一句英文（五件事逐项落在句里），中文原句退成设计陈述，三条验收行的证据面改成「那句英文逐项携带五件事」的阅读结论而不是字节相等；§4.1 的退役三句各配一条零出现断言、写在 `packages/kairos/tests/**`，§5.3 据此把零差的范围收在 `packages/cdd-engine/src/**`；§2.2 把变更历史行与记录里的旧语句定为历史陈述（例外写在规则里），判面只读本版正文；逐轮计数收成一处口径 —— 记录 `## 规格线的逐轮计数` 那一张表，`### 起因一` 的叙述不是第二个家；§1.3 的端点与「一句全序」两种写法各有着落；§2.1 取 `domain-before-rule` 的四格再加第五格并列键；§2.2 的落点写明问句进 `Do`、计数进 `Exit`；§3.2 的落点改指 `author-plan` 的 `Citations` bullet。 | Claude（编排者 · 2026-12-06） |
| v0.12 | 2026-12-06 | 评审 10 的十条全接（2 blocker · 8 warn），并落第五面：**乘积有了派生定义** —— 一份文档为某一套产物声明的那张表，文档里有几张就几个乘积，规则按表逐张适用；§1.4 因此点名章程的四张表（决策索引 · issue 登记 · 相位登记 · 变更历史），点名 `## Phase inventory` 而其余三张同规则逐张判、不因未点名免判，章程侧的数按表分开出；**退役与臂同批** —— §4.1 那三句在 `packages/kairos/tests/self-review-obligations.test.ts` 的 `CALIBRATION_PARTS` 里被要求必须在，于是退役同批换掉那三个 fragment（§2.7 的同批改既有臂，不新立文件、不新建同义的臂），两条零出现断言落在同一文件里，§5.3 与验收行点名该文件；**一个读数一个家落到两件事上** —— 逐轮 findings 与 blocker 以记录的逐轮计数表为家，A 类的占比与归零边界以 `### 起因一` 的类表与附注为家，计划面那一批数只在 §3 写一次（章程 issue 行与记录 `### 起因二` 指向它），§1.1 与 §2.9 的措辞随之分开；§2.2 的例外收窄成「当轮判据的旧句是历史，当前判据条目不是」；新增 **§2.10 摘要式文档只指向、不转述**（章程结论格与记录判据清单只写「见规格 §N」），落点是两份作者技能各一句加一条验收行；§4.1 的「两档」改称**两个等级**，`档` 只指读数分档，章程结论格只指向本节；`branches/plan.md` 那一段按句子点清（第一句给写法 · 第三句含从句与否定面，第二句是执行句），两句整句改成指针、否定面随声明点收走；§1.2 与 §1.3 的两个轮数带上它的线（P54 规格线）。 | Claude（编排者 · 2026-12-06） |
| v0.13 | 2026-12-06 | 新增 §2.11（轮次的上下文由 round context 给，不靠 report 账本：`CYCLE` 一格 + 三句纪律 + 一条臂 + 两条护栏）；§5.3 改口 —— 本相位**不是**零引擎改动，唯一改动是那一格与帧文本（判据表与机械面仍一字不动）；验收补 `§2.11` 一行。 | Claude（编排者 · 2026-12-06） |
| v0.14 | 2026-12-06 | 评审 11 的十一条全接（3 blocker · 8 warn），`rejected 0`，其中三条 blocker 是 v0.13 自己带出来的：`## Constraints` 第 4 条按 §5.3 改成三句（判据表与机械面一字不动 · 唯一一处引擎改动 · 其余「零引擎差」引用一律指向 §5.3），§4.2 / §3.7 / §2.4 的旧话同批改指；§5.3 的穷举补上抬版本必然连带的 `BAND_CONTRACT_SEALS` 重封，并写明抬版本 = 版本常量 + 它的摘要两处同批；§4.1 的三句与 §5.2 的一句给出落点收到的**英文**字节，并写明它替掉的三个 `CALIBRATION_PARTS` fragment，两行验收改成断言英文而不是中文句子；§2 的条数不再写数（改「每一条」并补上 §2.11 的落点），§2.11 不带计数对写进它自己那一行；§2.11 的臂改住引擎包的黑盒 dispatch 套件（`precommit` 与 kairos 套件今天都不派发 engine CLI），§5.3 与验收同步；§1.4 的维度映射改成四种组合穷尽的一张表，带位次与按列单位。章程与记录的四处回填由编排者落，本行只记引用。 | Claude（编排者 · 2026-12-06） |
| v0.15 | 2026-12-06 | 评审 12 的八条全接（4 blocker · 4 warn），`rejected 0`：`CYCLE` 定死为账本已有的 `cycle`（不引入新字段，按 op 逐轮递增），落 `run/dispatch/values.ts#PLAIN_CELLS` 的裸名加 `DispatchValues.compose`，`producer` 与 `anchor` 只属 `PATH_CELLS`，§2.11 的 board 括注改成「同一族事实」、纪律 ① 与那条臂改成按 op 计；§1.4 不再写章程的表数（每一张表都是一个乘积，数从树上读），§1.2 给叙述列一个处置（第三读只对测量列成立，节内附列类表、写明本规格自己的变更历史同样适用，作者句的英文与两行验收同批收口），§1.2 与 §1.4 的验收行同批收口；§2.2 的那一对改成「加入该 `Exit` 已有的那一对」；§5.3 的摘要是九条 band（三条 work 与六条 review）且取 `fixed.slice(1)`，因果改成「band 字节变了才重封」；验收 `§4 严重度的形状` 改成「除 §2.11 的那一条臂之外」。 | Claude（编排者 · 2026-12-06） |
| v0.16 | 2026-12-06 | 那一格由 `ROUND` 改名 `CYCLE`（用户裁定）：格名取账本字段名本身，理由写进 §2.11 —— `ROUND` 在本仓已经指「一次派发」，而这一格是 `cycle`，§2.2 要求一个词一种用法。全文所有引用同批改（不写数），值、落点、臂都不变。 | Claude（编排者 · 2026-12-06） |
| v0.17 | 2026-12-06 | 评审 13 的四条全接（1 blocker · 3 warn），`rejected 0`：那两条互斥的验收收口 —— `§5.2 的作者面一句` 的「一字不动」从两个文件收到 `INPUT_RULINGS` 这一格的行为（读的是一份散文 `.md` 的路径 · 两个取值 `none` / 印出的路径 · `path: true` 位），并写明这两个文件在本相位各只有 §5.3 的那一处改动（`run/dispatch/values.ts` 的 `PLAIN_CELLS` 裸名加 `DispatchValues.compose` 一行、`surface/render/templates.ts` 的帧文本三句与 `PROMPT_VERSION`），`git diff` 那半句删除；§5.3 与 `## Constraints` 里「那道派发前的门」取代一个不在树上的门名，并点名 `run/gate/preflight.ts#PRE_FLIGHT_GATE_NAMES`；§1.2 的列分三类（测量 · 身份 · 叙述）并逐列点名本规格变更历史的四列，§1.2 的落点、§1.4 的映射段与两行验收同批对齐；`§2.10 的落点` 按记录实际登记的东西收口（面名加 `§N` 指针，不含判据句、不点格名与字段名），记录本身由编排者回填、本轮不动。 | Claude（编排者 · 2026-12-06） |
| v0.18 | 2026-12-06 | 评审 14 的六条全接（2 blocker · 4 warn），`rejected 0`：两处落点按「先读那一处、再写名字」重写 —— §3.7 的落点从树上不存在的 `Step checkable` 条目改成 `cdd-plan#author-plan` 的 `Citations` 条目新增的一句（并写明它与骨架字段锚同名不同物、锚的 `valuePattern` 不动），§5.3 与 `§5.2 的作者面一句` 的 `templates.ts` 改动枚举补上 round-context 布局那一行并写明同批落地；§1.2 的列类表改成三行互斥（`身份` 仍属闭集、由身份列声明、从不写进格里），「声明列的类」有了作者面的一腿（§1.1 的英文从五件事变六件事，§1.2 的落点与 §1.1 `§1.2` 两行验收同批对齐）；§2.11 的 `CYCLE` 覆盖面定死 —— 四个布局都印、三句纪律按 op 措辞进每一条 band 的固定文本，§5.3 与 `## Constraints` 随之一并收口；§末与 §1.1 的 P54 轮数改成指向 `docs/kairos/records/p54.md` 的 `## 结果与证据`，不再重写那两个数。 | Claude（编排者 · 2026-12-06） |
| v0.19 | 2026-12-06 | 评审 15 的四条全接（0 blocker · 4 warn），`rejected 0`：单位闭集收到测量列的四个成员（`计数` · `轮` · `段` · `集合成员`），`身份` 改记为身份列的类声明、写进格即为缺陷，§1.1 的中文与英文句、§1.2 的开篇与落点、两行验收同批改成四个（英文句里 `identities` 只由类声明给出）；§1.4 的第三读补上第一问「这份文档声明了列类吗」（未声明即为一条 finding、这一份的四读读不起来），并按列报一对数（文档声明的测量列数 / 判过的测量列数），两个 `Exit` 的对数与验收的按节点实数随之同批；§3.7 的落点把两个引擎锚移出「同一句」的作用域 —— 要搬进技能正文的那句话不带路径，两处锚留作本节规格内证据，验收判的是不带路径的那句；P54 的数只以 `docs/kairos/records/p54.md` 为家（记录 `### 起因一` 已同批收成指针），§1.2 与 §1.3 的理由段不再带 P54 的轮次坐标。 | Claude（编排者 · 2026-12-06） |
