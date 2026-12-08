---
title: P56 overall → charter 改名
doc-type: phase-spec
version: v0.27
date: 2026-12-07
slug: 2026-12-07-engine-doc-tooling-p56-design
program: 2026-10-10-engine-doc-tooling
author: Claude Opus 5（编排者 · 本文件由编排者在本会话内撰写）
---

## Design

这个相位删掉一个旧同义词。同一件事今天有两个名字：技能侧一律说 charter（`run-cdd-charter` · 节点名 · 散文），文档侧说 overall（`DocType` · `doc-type:` · `--type` · `docs/kairos/overalls/` · `INPUT_OVERALL`）。改名不造新词 —— 它让一个已经有两个名字的东西只剩一个。

范围是可量的，且**已经缩过一半**：登记体量是 157 文件 / 1490 处（`#583` 正文，2026-12-02 读数），而 charter v6.0 退役了五十五个相位的历史文档（`#629`）。今天活消费面的逐面读数**只有一个家**：`docs/kairos/records/p56.md` 的 `## 量的读数` —— 那一节带着复算必须的 scope（读哪些目录 · 区分大小写否 · 是否排除两份 `CHANGELOG.md` · 是否排除本相位自己的文档）与逐行复算命令，散文面的清单住在同一份记录的 `## 散文残余`。本规格引用那两节，不重写它们：读数的第二份抄写就是两个数并存的开始；唯一的例外是**散文候选集的定义**——那一条住在 §4，记录的 `## 散文残余` 只放清单与逐句理由（一条规则一个家）。

grilling 落了五裁，本规格逐条承接，与 charter 的 P56 注册行同列一组：**六处消费面同批改口**（§2 的六个面分别住在四节与 §2 段首那一段里）；**类型词在引擎里散在多处手写的家**（§1.3 逐处列账：能派生的收敛掉，不能派生的点名守）；**`ReviewKind` 派生自 `TargetType`**（§1.4：六个目标词收进五个评审类）；**退役词的家是一行记录**（§1.1–§1.2，同时喂 §2.1 的 did-you-mean 与 §3 的六条断言）；**`INPUT_OVERALL` 是 engine → kairos 的跨包传输词**（§2.4，不留 shim）。验收面是派生集而非全文 grep（§3.2，注释是散文）—— 那是这五裁共同的落地形态，不是第六裁。

### 1. 一条记录，五个形态

#### 1.1 `RENAMED_TYPES` 是退役词唯一的手写处

退役词只写一次：`packages/cdd-engine/src/docs/identity/types.ts` 新增 `export const RENAMED_TYPES`，一行一条 `<退役词>: <现行词>`，紧邻 `DOC_TYPE_VALUES`。它是 `Readonly<Record<string, DocType>>`，键不在 `DocType` 里（退役词不是文档类型），值必须在 —— 一条把退役词映射到不存在的词，是编译错误。

这条记录只有两个消费者：§2.1 的 did-you-mean 与 §3 的六条断言 —— 它自己不承担读入，它是提示的来源、不是通道。**第一个相位结束之后它仍只有一行** —— 记录是**本程序**退役词的账，不是一份历史，下一条退役词出现时追加，与 charter 的 `## Change history` 同性质（追加，不改写）。

闭集元组另有三处读点，它们读的是 `TARGET_TYPE_VALUES`、不是这条记录，各自收窄一类入参：入参校验在 `packages/cdd-engine/src/run/advance/frame.ts#Frame#of`（新派发拒旧词）；记录格校验在 `packages/cdd-engine/src/run/gate/refusal.ts` 的 `#illegalWordOf`（已写入轮次记录的旧 `type` 格同批被拒）；键守卫在 `packages/cdd-engine/src/run/advance/target-faces.ts#TargetFaces#rowOf`（`TargetFaces` 自己的取值域，注释写着闭集的值是唯一合法键 —— 漏掉它，那张键集就继续接受旧词）。三处是同一个谓词、同一个元组（`(TARGET_TYPE_VALUES as readonly string[]).includes(…)`）：元组当家（§1.3）之后，改元组一处、三处同时跟随，三处自身没有一行要改 —— 所以「只改一处、另一半旧词继续通过」在单一元组下不可能发生。仍然要数全它们，理由在另一侧：一处若被改成自查字面量而不读元组，它就变成旧词的第二条通道，而那一次改法不会红，只会多一条接受旧词的缝。

`schema get <type>` 的键表（`packages/cdd-engine/src/surface/commands/declare.ts#SCHEMA_TYPE_KEYS`）**不从这条记录派生。** 它承载一条遗留别名（`phaseSpec` → `phase-spec`），所以它不是记录到闭集的纯投影 —— 派生会把别名挤出表；它随批手改，由一条取值断言守（§1.3）。

寿命定在这里，因为「一行记录」与「一份兼容面」在纸上分不开：记录**不承担读入**。`--type overall` 被拒（`docs/kairos/records/p56.md` 的 `## 裁定` 里的 R12：不留别名），记录的用途是拒绝时**命名新词**，而不是让旧词继续工作。一个既不读入、也不改判的词条是提示，不是通道。

#### 1.2 五个形态由这一条记录派生

退役词在树上活成五个形态，每个形态一个**主家** —— 五个主家各写一次就是五份手抄，所以五处的**内容**由这一行派生。**形态是退役词在树上的形状；名字面不是第六个形状，它是扫描层** —— 同一批字节在代码 token 层的读数（§1.5 的名字面 · §3.1 的 ⑥）：

| 形态 | 派生 | 今天住哪 |
| --- | --- | --- |
| 单数词（CLI · `doc-type`） | 记录的值本身 | `types.ts#DOC_TYPE_VALUES` 与 `#TARGET_TYPE_VALUES` |
| 复数（目录根键） | 值 + `s` | `packages/cdd-engine/src/env/paths/doc-roots.ts#DOC_ROOT_KEYS` |
| 大写 token（派发输入） | `INPUT_` + 值的大写 | `packages/cdd-engine/src/run/dispatch/values.ts#PATH_CELLS` |
| 文件名后缀 | `-` + 值 + `.md` | 仓库里的文档文件名 |
| 目录段 | `docs/kairos/` + 复数 | `packages/cdd-engine/src/env/paths/doc-roots.ts#DOC_ROOT_SEGMENTS` |

这张表**只陈述派生规则**、不为某一套产物声明一次读数（每行的「今天住哪」是 pin 不是量），所以它不新增一个乘积 —— 与 §1.4 同性质。表里的形态互不重叠（同一个字节只有一种形状），且每个形态只有一个**主家**（派生从它出发）；同一形态的其余出现处由 §1.3 的命名词表与 §2.4 的 token 账各自承接。名字面不是这张表的第六行：它是**扫描层**，把同一批字节在代码 token 层再读一遍（**含全部形态内部的标识符**），所以形态与断言不是一一对应（§3.1）。

派生只在**枚举**上成立，不在**字符串拼接**上成立：目录段的字面量仍是手写的 `"docs/kairos/charters"`（`DOC_ROOT_SEGMENTS` 的值不能从记录算出，因为它同时承载 `specs` 与 `plans` 两条无关的根），能派生的只有「该出现哪几个成员」这件事。把这两件事混成一个函数，会让一次改名去重写根表的形状。

#### 1.3 类型的家：元组当家，union 派生

类型词今天散在多处手写的家里，而它们的注释都自称单一来源。下面的表是这一批家的**样本** —— 每一行是一处**手写的成员集**，以及改名后这一处是**编译错误**还是**静默漂移**：

| 家 | 声明形态 | 改名的后果 |
| --- | --- | --- |
| `types.ts#DocType` 与 `types.ts#TargetType` | 手写 union | 编译错误（元组里的退役词撞 union） |
| `types.ts#DOC_TYPE_VALUES` 与 `types.ts#TARGET_TYPE_VALUES` | 手写元组 | 源头 |
| `doc-parse.ts#OverallParsed#docType` 与另外三份 parsed 记录的同名字段 | 字面字段类型 | **静默漂移**（由 §1.5 的名字面接住：`docType: "overall"` 是代码 token 里的类型词字面量；树上没有把它收窄到单个 parsed 记录再与 `DocType` 比较的读者） |
| `doc-parse.ts#DocParser#docTypeName` 的四个实现 | 字面常量 | 编译错误（抽象成员标注为 `DocType`） |
| `doc-parse.ts#docTypeParsers` | `Record<DocType, …>` 的键与构造实参 | 编译错误（键与值两侧都要求 `DocType`） |
| `registry.ts#DOC_FACES` | `Record<DocType, …>` 的键 | 编译错误（键集从闭集派生） |
| `types.ts#DeclaredRegistries`（取值点 `registry.ts#declaredRegistries`） | 手写 interface 的四个键 | **静默漂移**（本相位收敛，见下） |
| `docs/judging/closure.ts#IDENTITY_DOC_TYPES` | 按文档类型手写的子集，标注成 `ReadonlySet<string>` 的 `new Set([...])` | **无漂移风险（派生）**（今天的形状是静默漂移 + 行为回归：`DocumentIndex#hasIdentity` 对只由 charter 承载的 slug 答 false，`#planChain` 于是报「没有同 slug 的身份文档」，它自己那条渲染消息也把类型名列成旧词；本相位把取值收成从闭集算出的派生，集合不再有第二处可漂） |
| `declare.ts#SCHEMA_TYPE_KEYS` | `Readonly<Record<string, string>>` 的键 | **静默漂移**（`schema get` 的取值域） |
| `declare.ts#REQUIRED_GROUPS` | 两行按目标词手写的键，内层 `Record<string, …>` | **静默漂移 + 行为回归**（内层键改名后查不到，条件必填组静默失效） |
| `run/index.ts#Run#docLinesOf` | 行词的字符串字面量 `word: "overall"` | **静默漂移 + 行为回归**（改名后 charter 行拿不到 program seat） |
| `run/index.ts#Run` | `line.word === "overall"` 的比较操作数 | **静默漂移 + 行为回归**（改名后恒假，charter 行拿节点台账而不是 program seat） |
| `env/process/host.ts#SLOT_WORDS` | 手写元组（`DISPATCH.review` 与 `.fix` 的键域 `SlotWord`） | **编译错误**，两个方向都在编译面报出（元组一改就是两张派发表的行键一起改：字面量缺新键报 TS2741、仍带旧键而缺新键报 TS2353；闭集加了词而元组没加，由 `run/dispatch/frame-assembly.ts#REVIEW_SLOTS` 与 `#FIX_SLOTS` 报出 —— 它们把 `Readonly<Record<SlotWord, …>>` 赋给 `Readonly<Record<TargetType, …>>`，缺词那一刻是 TS2741，而表自己的 `satisfies` 对着的是 `SLOT_WORDS` 这份陈旧键域，看不见这个方向）。**静默的只有删词** —— 闭集删了词而元组留着，两侧都不报；本相位只加不删，那个方向由 §3.1 的 ⑥ 兜住。码号只在本行写，§2.4 与验收行指的是这里 |
| `words.ts#BoardWords#lines` | 手写键 | **静默漂移**（board 的行标签） |

**这张表是样本，不是集合。** 它列出本轮找到的家，让读者看清形状；收口的义务不落在表上，而落在**探针与编译器**上 —— 相位收口的判据是「六条断言转绿（§3.1：⑥ 就是那条「退役词只出现在 `RENAMED_TYPES` 的声明里」）+ `tsc` 全绿」，不是「表里每一行都改完」。所以收口时再发现一个家，是**本相位收口判据的一次失败**，不是一条新需求：它说明探针的覆盖面不够，处置是加宽探针，不是给这张表补一行。一张自称「真账」的枚举表在下一轮就被推翻，而推翻时读者分不清是表错了还是树错了；一张自称「样本」的表被推翻时只说一件事 —— 探针还要加宽。

改名能被抓住（元组里的退役词撞 union 报错），但「一个家」这个意图没达成 —— `satisfies readonly DocType[]` 抓得住**错成员**，抓不住**漏成员**：`readonly DocType[]` 接受任何长度的元组，union 加了成员而元组忘了加，编译通过。

所以形态翻转：**元组当家，union 派生**。两个元组各自当家，每条 union 只有一条右式：

```ts
export const DOC_TYPE_VALUES = [ … ] as const satisfies readonly TargetType[];
export type DocType = (typeof DOC_TYPE_VALUES)[number];

export const TARGET_TYPE_VALUES = [ … ] as const;
export type TargetType = (typeof TARGET_TYPE_VALUES)[number];
```

两条 union 都从自己的元组派生，exhaustiveness 因此由构造保证：一个 union 的成员集就是它那个元组的元素集，「union 加了、元组忘了」在两处都不可表达，不是一次静默的第二来源。

子集关系 `DocType ⊂ TargetType` 由 `DOC_TYPE_VALUES` 上的 `satisfies readonly TargetType[]` 判 —— 那是**一次检查，不是第二次派生**：它不给 `DocType` 添第二条右式，只让「一个文档类型不是目标类型」成为编译错误。于是「文档类型是目标类型的子集」仍写在类型里，不靠人记。§1.4 的 `ReviewKind` 折叠式里的 `Exclude` 与这里无关 —— 那一条是另一个类型对 `TargetType` 的子集导出，两处不要混。

**读这条 union 源码文本的读者同批改口。** `scripts/__tests__/journey-twin.test.ts#targetUnion()` 今天用一条正则读 `export type TargetType = …` 的源码、再按 `|` 切词，与图源的词表比对；`TargetType` 变成 `(typeof TARGET_TYPE_VALUES)[number]` 之后它读出一个不是词的成员，那条 `toEqual` 必红，而根 vitest 是 `pnpm run validate` 的第二道门。这条腿**删除**而不是改造：它判的是「union 的源码文本与词表一致」，而 union 由元组派生之后这件事既不可表达、也不必要 —— 元组本身就是那张词表。同一文件里读图源的那条腿保留，判据换成「图源的 `--type` 词表与元组一致」（`TYPE_WORDS` 改为直接读 `TARGET_TYPE_VALUES`，见 §3.1 的 ②）：图源与元组不一致仍然红，那才是这条 pin 真正判的东西。

**同一文件里的反向注入夹具同批改口。** `describe("the three legs can go red (reverse injection on copied strings)")` 里 `it("a missing target word or an offered bare spec is reported")` 的两条 `source.strings.map` 拿 `text.includes("phase-spec · overall")` 与 `text.replace("phase-spec · overall", …)` 直接取图源的字面词：图源的 `--type` 词表改成 `charter` 之后这三处字面量（两处 `text.includes(...)` 的实参与一处 `text.replace(...)` 的实参）条件恒假、替换不发生，`targetVocabularyProblems()` 读出空集，那两条断言必红。处置是字面词同批改为 `phase-spec · charter`，与 `TYPE_WORDS` 改读元组、`targetUnion()` 删除落在同一个提交。

表里的**静默漂移**逐处处置 —— `DeclaredRegistries` 的键集与 `IDENTITY_DOC_TYPES` 的取值能派生（前者是把标注换成 `Record<DocType, …>`，后者是标注不动、取值由闭集算出）；`REQUIRED_GROUPS` 的内层键手写不动、值不可派生，由一条双向取值断言守：

- **`types.ts#DeclaredRegistries` 改成 `Readonly<Record<DocType, ElementRegistry>>`。** 它今天是一个手写的四键 interface，键集不来自闭集，而**漏加一个成员它不会有任何反应**：闭集多了 `charter`、interface 没加，编译器一句话都不说，只有真去读 `declaredRegistries["charter"]` 的地方才炸 —— 于是「已经改完」与「漏了一处」在编译面上同形，那是本相位最像「已经改完」的坑。反方向的多余键倒是会报错（对象字面量的 excess property），所以并存不是这里的洞。`registry.ts#declaredRegistries` 是被这个 interface 标注的取值点，标注本身不变。收敛之后键集由闭集派生，漏一个成员是编译错误。树上被 `Record<DocType, …>` 强行约束的是 `DOC_FACES` 与 `docTypeParsers`，这一处是唯一漏掉的。
- **`docs/judging/closure.ts#IDENTITY_DOC_TYPES` 改成派生，标注不动。** 它今天是按文档类型手写的 `new Set([...])`，标注成 `ReadonlySet<string>` —— 注释自述「every declared type except a plan」，而注释不是编译面：闭集改名后它仍读旧字面量，`DocumentIndex#hasIdentity` 对只由 charter 承载的 slug 答 false，`docs/judging/invariants.ts#Judge#planChain` 于是报「the plan carries no identity document with the same slug」，而且它自己那条渲染消息也把类型名列成旧词。处置是取值改成 `new Set(DOC_TYPE_VALUES.filter((t) => t !== "plan"))`，注释所指的集合于是由闭集给出。
  **标注不收窄成 `ReadonlySet<Exclude<DocType, "plan">>`**：那会让它唯一的读者编译不过 —— `DocumentIndex#hasIdentity` 写 `IDENTITY_DOC_TYPES.has(entry.docType)`，而 `IndexedDocument#docType` 是 `string`（由 `docs/world.ts#scan` 填入），`strict` 下是 TS2345；而读者侧的补救 `as DocType` 正是本节在 `ReviewKind` 一带反对的旁路断言。**派生本身就是保证** —— 一个从闭集算出来的集合没有漂移的余地，所以这里不需要第二条断言；它也不与 `SCHEMA_TYPE_KEYS` 同一形态，那一处的键是手写的、断言才抓得住漂移。读者一行不改。可观察输出：只由 charter 承载的 slug 上 `hasIdentity` 答 true，同 slug 的 plan 不产生 finding。
- **`SCHEMA_TYPE_KEYS` 不能派生。** 它的键集里还要收 `phaseSpec` 这个历史拼写别名（kebab 归一化的输入口），而那个词不是文档类型 —— 派生会把别名挤出表，读者输 `schema get phaseSpec` 就不再被归一。所以它随批手改，由一条取值断言守：`SCHEMA_PRIMARY_KEYS` 的成员与 `DOC_TYPE_VALUES` 相同。
- **`REQUIRED_GROUPS` 不能派生：内层键手写不动，值不可派生。** 它的内层键今天是 `Readonly<Record<"review" | "fix", Readonly<Record<string, readonly string[]>>>>`，闭集改名**没有任何编译错误**；唯一读者 `projection.ts#Projection#assertRequiredGroups` 在查不到键时 `return`，于是条件必填组静默失效 —— 这是一次**行为回归**（`cdd review --type charter` 无 `--spec` 会被接受）。
  **内层键保持 `Record<string, readonly string[]>`**：收窄成 `Partial<Record<TargetType, readonly string[]>>` 会让 `REQUIRED_GROUPS[verb][type]`（`type` 来自 `opts.type` 的 `string`）在 `strict` 下报 TS7053，而让读者窄化就得写 `as TargetType` —— 那会把在册之外的词静默塞进查表，正是本相位要治的病。内层键手写时没有东西可派生：真要算出取值，就需要一条「目标词 → 必填组」的规则，而那条规则正是今天的表本身（`fix.branch` 是 `["--reviews", "--plan"]`，从 `TARGET_TYPE_VALUES` 算不出来）。所以收窄由一条**双向取值断言**代替：每个内层键都在 `TARGET_TYPE_VALUES` 里，且 `review` 与 `fix` 两行各覆盖全部目标类型。可观察输出：`cdd review --type charter --dry-run`（无 `--spec`）退出非零并印 `--spec required when --type charter`；在册之外的词仍 `return`（不抛），与今天同。
- **`DOC_LINE_WORDS` 是死代码，删掉。** 它今天零读点（`git grep` 只命中声明本身），账本的行词实际来自 `run/index.ts#Run#docLinesOf` 的 `word: "overall"` 字面量与 `run/index.ts#Run` 里 `line.word === "overall"` 的比较 —— 两处都是代码 token，由 §1.5 的名字面接住，但它们**行为相关**：前者改名后 `charter` 行拿不到 program seat，后者恒假、让 `charter` 行拿节点台账而不是 program seat。一个没人读的元组是死代码，一条钉死代码的断言只会让死代码长生，所以这一行是**删除**而不是加臂；两处活落点进上面那张名册，替换由 W1 的同批改承担（可观察输出：`cdd board` 的 program 行仍取 program seat）。
- **`SLOT_WORDS` 不能派生。** 它是 `DISPATCH.review` 与 `.fix` 两张表的**键域**（`SlotWord` 从它派生，模块内私有），而那两个表的行键是在表自己的 `satisfies` 处对着闭集检查的：从 `TargetType` 派生键域，会让行键变成一条由闭集铺开的映射，「表自己的键集对不对」就不再是一个可检查的对象。它随批手改。**「漏改」不是静默方向**：改元组而两张表不跟，是对象字面量处的编译错误；闭集加了词而 `SlotWord` 没加，也报 —— 报在 `run/dispatch/frame-assembly.ts#REVIEW_SLOTS` 与 `#FIX_SLOTS` 那两处**类型面赋值**上（`Readonly<Record<SlotWord, …>>` 赋给 `Readonly<Record<TargetType, …>>`，缺词即报错），而表自己的 `satisfies` 只对着 `SLOT_WORDS` 这份陈旧键域检查行键，看不见这个方向。**真正静默的是反方向** —— 闭集删了词而 `SlotWord` 留着，两侧都不报（`frame-assembly.ts` 的注自述「a word DROPPED from the vocabulary passes both sides」）；本相位只加不删，那个方向由 §3.1 的 ⑥ 兜住。诊断码在 §1.3 上面那张表的一行里写一次，这里不重列。
- **`BoardWords#lines` 不能派生。** 它同时承载 `spec` 这个**合并**标签（`phase-spec` 与 `single-spec` 都印 `spec`，`surface/render/board.ts` 的行标签分支按 `reviewKindOf` 的同一折叠取值）与 `wave`，所以它不是 `DocType` 的像 —— `Record<DocType, …>` 在这里连编译都不成立。它随批手改，由渲染面的 charter 行断言守（见 Acceptance criteria）。

其余行不要新机制，但各自的臂不同：`DocParser#docTypeName` 的四个实现被抽象成员的 `DocType` 标注夹住，`docTypeParsers` 与 `DOC_FACES` 被 `Record<DocType, …>` 的键夹住，元组里的退役词撞 union。`OverallParsed.docType` 这类字面字段看似最脆，实际**没有编译臂**：它的值是 parse 的确定结果（标注成 union 会把确定退化为任意），而树上那处 docType 比较（`docs/judging/invariants.ts#Judge` 的 `ctx.parsed.docType === docType`）左边是四份 parsed 记录的字面量**并集**，不是单个 `"overall"` —— 闭集改名后两边仍在 `plan` / `phase-spec` / `single-spec` 上重叠，`tsc` 一行不报；`docTypeParsers.overall` 的两处消费（`docs/judging/closure.ts` · `packages/cdd-engine/src/bin.ts`）只读 `.tables` / `.chain`，不比较 `docType`。所以这一行是**静默漂移**，由 §1.5 的名字面接住（该字面量是代码 token 里的类型词）—— 一个将来把字段收窄到单个 parsed 记录再与 `DocType` 比较的读者才会遇到 TS2367，今天没有这样的读者。`registry.ts` 的键 `overall` 与它内部的值同批改。

#### 1.4 `ReviewKind` 与 `TargetType`：一个派生，一个折叠

`packages/cdd-engine/src/docs/judging/criteria.ts#ReviewKind` 与 `types.ts#TargetType` 看着像同一组词，实际是**六个目标词收进五个评审类**：

| 目标词（`TargetType`） | 评审类（`ReviewKind`） |
| --- | --- |
| `wave` | `wave` |
| `branch` | `branch` |
| `plan` | `plan` |
| `overall` | `overall` |
| `phase-spec` | `spec` |
| `single-spec` | `spec` |

`criteria.ts#reviewKindOf` 是这张表的唯一实现：两个 spec 形的目标折叠到 `spec`，因为它们的校准槽与 board 标签本就相同 —— 这是一次刻意的合并，不是一个集合在两处的两次手写。

所以合并不是 `export type ReviewKind = TargetType`：那会让 `reviewKindOf` 返回 `spec` 而 `spec` 不在 `TargetType` 里（编译错误），两个选择都错 —— 强转回 `spec` 多一处旁路类型断言，把 `spec` 拆成两个则改变每个文档面的校准槽与 board 标签。正确的形状是让 `ReviewKind` 从闭集派生、并把这条折叠写在类型里：

```ts
type ReviewKind = Exclude<TargetType, "phase-spec" | "single-spec"> | "spec";
```

`reviewKindOf` 仍是那个唯一映射（它从六个目标词走到五个评审类），而 `ReviewKind` 不再手写成员：`TargetType` 改名时它跟着改，没有第二处可忘。它的三个连带面**跟随、无各自的编辑**：`criteria.ts#REVIEW_CODE_KINDS` 的成员是 `wave` 与 `branch`（退役词不在其中）· `criteria.ts#CodeReviewKind` 从它派生 · `criteria.ts#isCodeReviewKind` 只比对它 —— 这一批这三处一行都不用改。

**本相位在它的注册行之内。** charter 的 P56 注册行现在写「`ReviewKind` **派生自** `TargetType`（六个目标词收进五个评审类）」，与本节的折叠形态是同一件事：注册行的「派生」落到树上就是上面那行 `Exclude<…> | "spec"`，不是无条件别名 —— 别名那一支在 `reviewKindOf` 的返回处就编译不过。

将来真要分裂（例如 `wave` 不参与评审）再动那张表，而不是现在先预存两份。

#### 1.5 内部标识符跟改：保持词位的大小写替换

消费面之外，`overall` 还活成一批内部标识符（`OVERALL` 常量 · `OverallParser` · `OverallParsed` · `OVERALL_FILLS` · `inputOverall` · `overallLink` · `#overallCrosslinks` · `overallElement` · 测试夹具的 `OVERALL_PATH` / `OVERALL_REL` / `OVERALL_TARGET` …；口径与复算命令见 `docs/kairos/records/p56.md` 的 `## 量的读数`）。它们**跟改**，规则是**保持词位的替换**：标识符里的 `overall` 按原大小写换成 `charter`（`Overall` → `Charter` · `OVERALL` → `CHARTER` · `overall` → `charter`），不重命名、不重排、不借机改词序。

理由是「两个词指一件事」长进内部名里，而内部名不在消费面（技能散文禁引内部名），所以它只能靠**机械替换**保持一个词 —— 一旦允许「顺便改得更准」，每一处都要一次判断，判断的产物是一个第三名字。

这一面分两层判，因为它们是两种东西：

- **名字面判机械。** 臂：`packages/cdd-engine/src` 与 `scripts/` 两个 scope 里，退役词作为**代码 token** 只出现在 `RENAMED_TYPES` 的声明里（`packages/cdd-engine/src/docs/identity/types.ts#RENAMED_TYPES`），其余处为 0 —— 标识符 · 成员名 · 比较操作数 · 字面量（**含渲染给消费者的消息字面量**；复数成员名 `overalls` 也是 token）。成员名正是裸词（`run/advance/frame.ts#FrameScene#overall` 的 `overall: string | null` · `identity.overall` · `run/index.ts` 的 `line.word === "overall"`），`scripts/**` 里还有 `const OVERALL` 与 `const overall`。豁免只有这一条，且是**机械的一条**（声明的文件 + 符号），不是一张允许清单 —— 允许清单是通道（`AGENTS.md`）；为 ⑥ 提供红臂的测试从记录取值（`Object.keys(RENAMED_TYPES)`），不字面写旧词，所以它们不落进这一面。
  **判据是先剥注释、再判 token** —— 一条机械步骤，不是「grep 之后人工读」；两面的切法是**注释 vs 代码**，不是「消息 vs 非消息」：`packages/cdd-engine/src` 的注释里 `overall` 全是产品名（`the overall document` · `overall line` · `parent overall`），按 token 判会把它们算成假红，而一张散文 allow-list 正是本节要避免的东西。剥掉的那些行不落空：它们归**句子面**（§5 的 W2），两面的切法与 §4 的候选集同一句话。它判的是名字而不是句子，因此不落在 §3.2 的禁令下：没有任何散文能决定它的红绿；`run/index.ts` 的 `line.word === "overall"` 比较是行为相关的，它进 §1.3 的名册。**这条臂就是 §3.1 的 ⑥**：与那五条同一次扫描、同一个测试文件，不另起一处实现。
- **句子面判阅读。** 注释与技能散文里的 `overall` 由 §4 的替换测试逐句判，清单落那份记录的 `## 散文残余`。渲染给消费者的**消息字面量不在这一层** —— 剥掉注释之后它仍是代码 token，归名字面（⑥）判，W2 把那条消息改口之后 ⑥ 才转绿。`grep` 在这一层只用来**枚举候选句**，不判红绿 —— 一条 `grep -w overall` 的红绿由散文决定，正是 §3.2 与 `AGENTS.md` 禁的那一类；把它写成验收判据，结果是红臂最后靠一个容量不受控的 allow-list 关掉。

两层合起来才叫退役：一处只有散文记录的退役与没退役同价 —— 下一次有人写回 `OverallParser`，名字面会红。

两条边界：

- **`NODE_CHARTER` · `charterSeat` · `#charterSeatOf` 已经在说 charter**（`packages/cdd-engine/src/run/index.ts`）—— 它们是替换的**目标态**，不是待改项；改完后同一个文件里不再有两个词。
- **carrier 名不迁移**：carrier 的文件名由类型词派生（`packages/cdd-engine/src/run/ledger/artifacts.ts#ArtifactIdentity#nameOf` 的 `rulings` 分支：`<stem>.c<cycle>.rulings.md`，`stem` 来自 `RoundIdentity.lineWordOf(type, key)`），改名后派生出新名；旧文件留在旧名下、不 `git mv`。

  理由不是「改名不彻底」，而是两条：
  - **没有在飞的 carrier 可迁**：改名只发生在派发之前，而派发的前置门是 `in-flight: free`（一次 `review` · `implement` · `fix` 占据了在飞记录时，引擎拒绝下一次派发）。既有 carrier 全部属于**已闭合**的相位，它们的轮次不会再被读。
  - **迁移是让历史假装自己是现在的词**：把一份已闭合轮次的证据改名成新词，与「历史只增不改」同源 —— 同一条理由也让 `CHANGELOG` 里的 `overall` 留着（§Constraints）。

  本条与 `carrierPathOf` 的两段解析一致，不是绕过它：`packages/cdd-engine/src/run/ledger/ledger.ts#Ledger#carrierPathOf` 先读轮次记录里**记下的** `carrierPath`（引擎自己从不写这个字段，它是子代理记自定义路径的口），否则按类型词探 `final` 再探 `draft`、找不到返回空串。所以一个 booked 轮次的 carrier 位置只有两种来源：记录里那句，或派生名 —— 两者都不因迁移而更稳，只会因迁移而与磁盘上的文件对不上。

### 2. 消费面

**六个面分别住在四节与本节的段首里**：§2.1 管 CLI 词、§2.2 管 `doc-type`、§2.3 管目录根与文件名后缀（两面合在一节）、§2.4 管派发输入的 token，第六面住在本节开头那一段 —— 它没有 `####` 标题，因为它是**发布契约**而不是本仓的一份文档，给它一个标题会让它看起来与其余五面同类。**一个面的「家」是它在文档里的位置，而位置的形状（节 · 段）不影响它是不是一个面**：节数是四、面是六，本程序记录与 charter 的 P56 两行数的都是面，不是标题，所以第六面进那三处是加一个成员，不是改口径。第六面的注册随 charter v6.4 写进 `## Issue inventory` 的 P56 行（`f5d4276b`），v6.5（`6ac8c6a0`）把那一行里的半句改准 —— 随这一面动的是 `Deviations columns` 的 `valuePattern` 与**第三列的 cell 锚点**，**行锚点 `Deviations row` 不动**（下一段给理由）；另两处由**编排者回填**，与 charter 的下一次版本 bump 同批：`## Phase inventory` 的 P56 行把第六个面写进它的范围句，记录的 `## 五处消费面` 连标题带清单收下它 —— 标题里的数是那一面存在之前写的。

**第六个面（W1 落地后补记）**：`schema get phase-spec --output json` 的 **`Deviations columns` 声明面**也随本相位改口 —— 它的 `valuePattern` 与选择器正则从 `| Overall assumption | Phase decision | Overall updated? |` 变成 `| Charter assumption | Phase decision | Charter updated? |`。同处声明的 `Charter updated answer` 是那只表**第三列的 cell 锚点**（`Loc.cell(row, /^Yes/, 3)`），不是行锚点；行锚点 `Deviations row` 的 pattern 在改名前后都不含类型词，所以它不随这一面改口。三个元素都住在 `packages/cdd-engine/src/docs/identity/registry.ts` 的 `## Deviations` 名下，这一面的发布面是那个命令的 json 声明（`properties["Deviations columns"].pattern`）—— **`--output skeleton` 不印它**：条件元素不生成槽位（`packages/cdd-engine/src/docs/identity/project.ts` 的「optional/conditional elements generate no slot」），骨架里没有 `## Deviations` 这一节。**「发布」不等于「生成」**：一个元素的声明与它在骨架里的槽位是两件东西，而条件元素只有前者。这一面也不是「一份文档」：一份按旧表头写的 phase spec 升级后，那一行是 `presence: "conditional"`，元素命中 0 次、`PresenceInvariant` 不报也不绿 —— **它从此不再被判**，为这条断言供红臂的是 `packages/cdd-engine/src/docs/identity/__tests__/identity.test.ts` 的四条 `it`（`RETIRED_HEADER_WORDS` 从 `RENAMED_TYPES` 派生，所以那几条臂不字面写旧词）。这一面因此与其余五个不同：它是一个**发布契约**级的面，不是本仓的一份文档。

#### 2.1 CLI 词：`--type charter` 与它的 did-you-mean

`--type` 的取值集合从 `TARGET_TYPE_VALUES` 派生：`packages/cdd-engine/src/surface/commands/declare.ts#TYPE_VALUES` 的形状是「手写的两个节点词 `wave` 与 `branch`，加上 `TARGET_TYPE_VALUES` 去掉这两个节点词」—— 与树上那句逐字对应，所以改名本身只动 §1.3 的那一处；帮助文本按同一处重写。

拒绝面是**一个新的行为**：消费者升级后输 `--type overall`，引擎拒绝并**命名新词**（`unknown document type "overall" — did you mean "charter"?`）。提示的取值来自 `RENAMED_TYPES`（§1.1），不是硬编码字符串 —— 硬编码的提示是记录的第二份抄写。

**这一格钉在 `--type` 通道上，不在共享的形状里。** `--type` 的取值域由 `declare.ts#VALUE_SHAPES.enum` 执行（`row.values.includes(raw)` 不过就抛 `must be one of …`），而那个 `enum` 形状由**五个通道共用**（`--type` · `--source` · `--harness` · `--detail` · `--output`，各带自己的 `values`）：钩在形状上，任何通道上的退役词都会印出一条文档类型提示 —— `cdd board --detail overall` 会从 `must be one of brief | standard | full` 变成一条 board 深度上的文档类型消息。所以钩子钉在**通道**上（`packages/cdd-engine/src/surface/commands/declare.ts#ARGV_CHANNEL.type` 的那一行 —— `flag: "--type"`，也正是 `VALUE_SHAPES.enum.parse(raw, row)` 真正收到的 `row`；`VALUE_SHAPES.enum` 一行不动），也不在 commander 内部：先问记录「这个词退役了吗」，是则印提示行，否则原样交给形状规则。注意 `CLI_COMMANDS` 的行里没有 `flag` 字段 —— 它是「命令 → `keys[]`」表，钩子不挂在那里。另一支等价的落法是让形状拿到通道（`row.flag`）并在提示前判 `row.flag === "--type"` —— 两支落在同一张表上，两选一写死，形状的其余四个通道行为不变。

其余两类非法值**不改口**：`--type nope`（在册之外的乱词）与 `--type overalls`（复数笔误）都仍印 `must be one of …` —— 记录只收退役词，不收笔误（本节末与 `## 裁定` 的 R1 同一裁）。于是提示面只多一条分支：五个 enum 通道里只有 `--type` 一个会印提示，其余四个仍是今天那一行 —— charter 的「在册之外零意外行为变化」面不为它开口子。

`schema get <type>` 的键表（`declare.ts#SCHEMA_TYPE_KEYS`）不读这张记录：它随批手改，不派生 —— 它要收 `phaseSpec` 这个遗留别名，派生会把别名挤出表（§1.1 · §1.3）。

**契约归位**：charter 的 `### Cross-cutting` 把「did-you-mean 零自定义 hint 码」列为任何重构下不变的语义契约，而那条说的是**命令树层**的建议 —— `packages/cdd-engine/src/surface/commands/projection.ts` 的节点候选集，由 commander 自带，树上没有一张手写提示表。取值级提示是另一层：一张**从退役记录派生**的小表，只回答「这个值被谁替换」，没有第二个来源，也没有一条可被编辑的提示字符串。两层不冲突 —— 这一句写在这里，是因为一条现行契约条文可以被后来者用来判这条新行为违规；charter 的 `### Cross-cutting` 行现在带着这个限定语（把提示排除在「零自定义 hint 码」之外，并说明它是一张从退役记录派生的小表），所以两处说的是同一件事；这一限定语的收窄形态是「**`--type` 取值级**」—— 通道是 `--type`，不是「任何取值域」。charter 的 `### Cross-cutting` 那一句限定语由**编排者回填**（已落地，charter v6.1）；§2.2 那张表的活字节是**波次的工作**，不由回填承接 —— 两种字节不混成一句。

这条新行为有四个 pin，都在 `packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts`（CLI 词汇表的既有测试面），四个各是一个 `it`：**帮助文本**（`ARGV_CHANNEL` 的 `--type` 行，取值列表由 `declare.ts#TYPE_VALUES` 渲染）；**退役词的拒绝文本** —— `cdd review --type overall --dry-run` 印 did-you-mean 行；**非 `--type` 通道不变** —— `cdd board --detail overall` 仍印 `must be one of brief | standard | full`（今天的字节），同一个词打在 `--source` 上也仍印 `must be one of …`（它自己的取值表）；**在册之外的乱词与复数笔误** —— `--type nope` 与 `--type overalls` 都仍印 `must be one of …`、都不印 did-you-mean，这一格必须有自己的 `it`：该文件今天零命中 `must be one of`，而一个把提示挂在「取值不在 `row.values` 里」的实现会同时通过另三格。后两条是两个不同的格（退役词一格、非 `--type` 通道一格）。这四个 `it` **不**重复 `scripts/__tests__/retired-words.test.ts` 的 ①：① 判词表内容（记录里有没有那一行），这四条判拒绝消息的形状与取值来源。

`--type overalls`（复数笔误）**不**给提示：记录只收单数词，复数不是一条退役词，是一条拼写错误 —— 把两者混起来会让记录长成一张笔误表。

#### 2.2 front-matter 与 charter 的活字节

本节的写面里，charter 那部分是它整份文档：表里 `## File paths` 之外的每一行随 W1，`## File paths` 那一行随 W3 —— 下表逐行给位置与波次，§5 的 W1 与 W3 两行各引这一节。**表是唯一的成员清单**：别处引用它时按它读，行数不许在别处重数 —— 数错一次，读者的波次就少落一行，而少落的那一行不会红。

`DocType` 的改名让 `doc-type:` 的读面必须同批改口，否则文档从 doc world 里静默消失（`docs/world.ts#scan` 把认不出的 `doc-type` 计入 discarded，不报错）。本相位改的 `doc-type:` 集只有两句，两句分居本节前后 —— 本段之后是 charter 那一句（`doc-type:` 的**值**），本节末尾是引擎夹具那六份（`doc-type:` 的**字面量**）：

- **被 doc world 读的文档：本程序的 charter，一份。** 它的 `doc-type: overall` 与 `DocType` 的改名在同一个提交里落地，因为分开落地的中间态是「charter 不在 doc world 里」，而那个态下 `cdd board` 会打印一行空 board 而不报错。

**改的是它整份文档的活字节，不只是 front-matter 那一行。** 下表是这张集的**全部成员**，逐行给波次；「位置」列说的是该行落在 charter 的哪一节 —— 判读按节读，不按坐标读：

| 活字节 | charter 里的位置 | 波次 |
| --- | --- | --- |
| `title: … — Overall Spec` | front-matter | W1 |
| `doc-type: overall` | front-matter | W1 |
| `cdd review/fix --type overall` | `## Document scope` | W1 |
| `**Overall approval is not equivalent to any phase started（GATE）**` | `## Document scope` | W1 |
| `*-overall.md → overall` 的后缀映射 · `kairos 的 overall 变体` | `## Program charter` 的 `### Goal` 首条（同一行两处） | W1 |
| `schema get` 的取值举例（`phase-spec` · `overall` · `plan`） | `## Program charter` 的 `### Goal` 第二条 | W1 |
| `DOC_TYPE_VALUES（overall · plan · phase-spec · single-spec）` | `## Program charter` 的 `### Non-goals` | W1 |
| 「回填本 overall 后再议实现」 | `## Maintenance` | W1 |
| **同一行按句分属两波**：`P4（review-face overall 键）` 这句引用**留**，同行的「引擎判不了 overall」是产品名、**随 W1 改** —— 判据是替换测试 | `## Constraints` 的 `**本程序的来源**` 一条 | W1（活句）· 留（引用句） |
| `## File paths` 的 `Overall` 行（`overalls/2026-10-10-engine-doc-tooling-overall.md`） | 路径 | W3 |

波次只有两批：**类型词随 W1（闭集）**，它自己的**路径**随 **W3（目录移动）**。另有**四条引用句原样未动**（单位是**引用句**，不是行 —— `## Constraints` 那一条在表里，因为它的活句要改）、不在这张集里，四条各按自己的节名给地址：`## Issue inventory` 的 P56 注册行 · `## Phase inventory` 的 P56 相位行（前两行的引用对象都是本相位自己的名字，但**住在两个节里** —— 注册行在 `## Issue inventory`，`## Phase inventory` 里那一行是相位行，按一个节名去找会少读到一行）· `## Constraints` 的 `**本程序的来源**` 一条里的 `P4（review-face overall 键）`（过去相位的编号引用）· `## Change history` 的 v6.1 行（历史只增不改）。**一份文档在教消费者一个 CLI 会拒绝的值，是比代码更硬的缺陷** —— 代码会红，文档不会。

**判据是替换测试，不是逐词替换**：`Overall approval is not equivalent to any phase started` 里的 `overall` 是产品名（换成 `charter` 仍指同一件东西）⇒ 改；本相位之前各相位的编号引用（`P4（review-face overall 键）` 这类）是历史陈述 ⇒ 留。

- **引擎测试夹具里手写的六个旧词**（`identity.test.ts` · `judging.test.ts` · `skeleton.test.ts` · `phase-order.test.ts` · `smoke.integration.test.ts` · `reads.test.ts`）：闭集改名后它们会被 `#scan` 计入 discarded，套件随之变红。它们是夹具而不是文档，但它们的词必须同批改 —— 否则 W1 的绿只绿在真树上。

**明确不改**：两份 `CHANGELOG.md` · `docs/kairos/records/p56.md` · 以及本规格正文里以旧词为**引用对象**的句子。它们是历史与引用，不是活读面；把它们一起改，就是让历史假装自己是现在的词（§1.5 的第二条边界同源）。

#### 2.3 目录根 `charters/` 与文件名后缀 `-charter.md`

`DOC_ROOT_KEYS` 的成员 `overalls` 与 `DOC_ROOT_SEGMENTS` 的值 `docs/kairos/overalls` 同批改为 `charters` / `docs/kairos/charters`；`roots.overalls` 的**属性名**随键改（读取点全部改口：`packages/cdd-engine/src/docs/world.ts`、`src/docs/judging/closure.ts`、`src/docs/judging/invariants.ts`、`src/docs/index.ts`、`src/bin.ts`）。目录用 `git mv` 移动，文件名后缀 `-overall.md` → `-charter.md` 同批。

后缀是可选项而不是身份项：文档身份住在 front-matter `slug:`（`2026-10-10-engine-doc-tooling`，不含 overall），路径是派生面。改的理由是**面的一致**而不是身份 —— 一个只认目录名的读者会以为 `*-overall.md` 里住着另一种文档。

#### 2.4 派发输入 `INPUT_CHARTER` 与布局键：token 走 lockstep，布局键走编译器

`INPUT_OVERALL` 是 engine 写进帧、kairos 从帧里读的**跨包传输词**。它是一条**线格式**：两端必须同一个提交落地。线的一端在引擎，**四处声明**一起改：

- **单元表：** `packages/cdd-engine/src/run/dispatch/values.ts#PATH_CELLS` 的 `INPUT_OVERALL` 格。
- **单元键名：** 同一个文件的 `values.ts#compose` 里记帧的那一格 —— `INPUT_OVERALL: DispatchValues.#inputOverall(identity, scene, docPath)`。它不住在单元表里：只改 roster 格而留它，`compose` 仍把退役 token 写进帧，而帧是子代理唯一的读面。这是**第四个**声明 —— 三处的清单数漏的正是它。
- **单元声明：** `packages/cdd-engine/src/surface/render/templates.ts` 的三处 `cell("INPUT_OVERALL", …)`。
- **提示字面：** 同一个文件里五处指向该单元的**行内提示** —— `fix` 变体行 · `capability: may.amend` 行 · `docs-fix` 行 · `templates.ts#PROGRAM_CHARTER_CLAUSE` · `templates.ts#CODE_CRITERIA`。它们渲染进子代理的提示正文：只改 cell 而不改提示，就是把子代理指去读一个不存在的单元 —— 本节下面自称的「唯一一条静默失败风险」，会先在引擎自己的模板里发生一次。

线的另一端在引擎之外。这些位置没有一行是编译器点名的，但它们读的是同一个词，所以与上面**四处声明**同批：

- **脚本的单元表与夹具：** `scripts/monitor-dispatch.ts#PATH_CELLS` 手写路径单元 —— 处置是把它改成从引擎的 `PATH_CELLS` 派生，第二份消失（§3.1 的 ④ 因此只读派生后的那一处）。派生式是**按 `anchor` 取子集**，不是 `Object.keys`：`Object.entries(PATH_CELLS).filter(([, cell]) => cell.anchor === "document").map(([name]) => name)` —— monitor 那张表的语义是「值必须指向 workspace 里真有的文件」，而 `document` 恰是这条语义的谓词（其余单元的 anchor 是 `workspace` 与 `caller`，brief 还是场景洞）。两张表成员数不同，`Object.keys` 会把全部单元都算成 owed 路径，判读随之改变；一张手写排除表则第二份仍在，④ 的前提「第二份消失」为假。`scripts/__tests__/monitor-dispatch.test.ts` 里按旧 token 取值有四处命中：一件 `it` 标题 · 两条注释 · 一处 `token === "INPUT_OVERALL"` 的定向查格 —— 只有最后一处是查格，四处都要改；它们不派生，随批手改。
- **技能侧的 token 命中：** `packages/kairos/skills/cdd-docs-review/branches/{phase-spec,plan,single-spec}.md` 里有四处 token 命中 —— 一处 `templates.ts#PROGRAM_CHARTER_CLAUSE` 的**近抄写**（`phase-spec.md` 的「Judge it against its parent charter at `INPUT_OVERALL` — the overall its `program:` names」）· 一处**改写**（`plan.md` 的「… hands that charter in at `INPUT_OVERALL`」）· 两处**否定陈述**（`single-spec.md` 的「carries no `program:` front-matter and no `INPUT_OVERALL`」）。四处都随 token 改口，但不叫「同一句话的副本」—— 只有 `phase-spec.md` 那处是副本，另三处只是命中同一个 token；不随 §4 的散文面改口。

两端不能拆波次：线格式的两端分期改，中间那一版就是「子代理被指去读一个不存在的单元」。所以 §5 的 W4 一次列全引擎侧与消费者侧的位置，而 W2 的散文面**明确排除** token 命中（§5）。

两张布局表是两个**接线点**，各管一件事：**派发面** `packages/cdd-engine/src/env/process/host.ts#DISPATCH.review` 的 `overall` 行，决定这条线派发到哪个技能；**提示面** `packages/cdd-engine/src/surface/render/templates.ts#REVIEW_VARIANTS` 的 `row("overall", …)`，决定提示的变体行。它们是两张表，不是同一张，连**标注也不同**：`REVIEW_VARIANTS` 是 `Readonly<Record<TargetType, ReviewVariantRow>>` —— 随 `TargetType` 自动要求新词；`DISPATCH.review` 是 `satisfies DispatchTable`，其 `review` 行的键域是 `Readonly<Record<SlotWord, ReviewDispatchRow>>`，而 `SlotWord` 来自 `env/process/host.ts#SLOT_WORDS` 那份手写元组（§1.3 表里的一行）—— 它要手改。**两张布局表都跟着闭集走**：元组换成含 `charter` 的六词之后，`REVIEW_VARIANTS` 的对象字面量缺 `charter`、多 `overall`，`DISPATCH.review` 与 `DISPATCH.fix` 的行键同样缺 `charter`，两者都是编译错误（码号见 §1.3 的 `SLOT_WORDS` 一行）—— 所以它们与元组同批、进 W1，不是 W4 的内容；`SLOT_WORDS` 是 `DISPATCH` 两侧的键域，改元组就是同时改那两张表的行键。两个臂各管一个方向：表自己的 `satisfies` 对着 `SLOT_WORDS` 检查行键，而 `run/dispatch/frame-assembly.ts#REVIEW_SLOTS` 与 `#FIX_SLOTS` 那两处**类型面赋值**（`Readonly<Record<TargetType, …>>`）才是闭集加词时报错的地方。兄弟行（`DISPATCH.fix` · `REVIEW_SHELLS`）随之一起走，不需要单独安排 —— `REVIEW_SHELLS` 的 `reviewShell("overall")` 一项也是闭集的读面。

**一个面的成员集不许有两处枚举。** 定义这一面的就是上面那四处声明 —— 本节是它唯一的清单，别处引用它时按它读、不重列：重列的副本不会红，只会少列一处，而少列的那一处恰好是读者以为自己改完了的地方。

**两个面各归各波，成对落在发布面而不是提交面。** 布局键由编译器强制（上一段），token 由发布 lockstep 强制（下一段）—— 它们都提到 `overall`，但不因为提到同一个词就并成一波：一个面的边界是「谁强制它」，不是「它碰巧写哪个词」。P17 立的「改名要成对」在消费者拿到的那一版里成立：`INPUT_CHARTER` 与叫 `charter` 的布局键同时在位。**提交边界是波次，不是包**：W1 那一个提交同时落两个包的字节，发布是收口时一次（`.changeset` 在收口时加）—— 包级切法正是 W1 自己论证禁止的那一种，所以波次切分不改变那一对，只决定每次 `validate` 红在哪一面。

**不留 shim。** 两个包分开发布，新 engine + 旧 kairos 时帧里叫 `INPUT_CHARTER`，旧技能找 `INPUT_OVERALL` —— 它不会报错，会凭上下文猜。这是本相位唯一一条**静默失败**风险，处置是写死 lockstep 而不是发一版兼容读：

- **三个落点点名。** `packages/kairos/README.md` 的 `## Installation` 是 per-harness 安装表，lockstep 那句住这里；根 `README.md` 的 `### What gets installed` 只回答「装什么」，不承载版本约束，所以它只加一句指向前者 `## Installation` 的链；两份中文镜像 `packages/kairos/README.zh-CN.md` 与 `README.zh-CN.md` 手写同一句 —— `presentation-surface.test.ts` 的 `MIRROR_PAIRS` 逐段比标题，**句子缺失不会被这条结构性 pin 发现**，所以镜像句只能手写、不能指望机械面。`.changeset/README.md` 的发布约束清单同批加一句：engine 与 kairos **必须同版本升级**（同一 Release PR 发布两个包）。
- 理由：一个既 reject 旧词、又在帧里发两份的引擎，是在用一个月的双写换一次升级 —— 而双写期间每个读帧的人都要判「该读哪一行」。`## 裁定` 的 R12 已裁不留别名；跨包不改变这条，只改变它的**举证责任**（写在安装表里，而不是留给消费者猜）。

### 3. 探针：`check:retired-words`

#### 3.1 六条断言：五个命名源加一个名字面

新增 `scripts/run.ts check-retired-words` 子命令（同 `emit-check` · `version-sync` 的形态），挂进 `package.json#scripts.validate`，与 `check:no-bare-functions` 并列。六条断言，每条对 `RENAMED_TYPES` 的每一行成立：

| # | 断言 | 读的源 |
| --- | --- | --- |
| ① | 闭集不含退役词 | `types.ts#DOC_TYPE_VALUES` |
| ② | 目标闭集不含退役词 | `types.ts#TARGET_TYPE_VALUES`（`journey-twin` 的第二份抄写删除后它成了唯一处，见下） |
| ③ | 根键与根段都不含复数形 | `packages/cdd-engine/src/env/paths/doc-roots.ts#DOC_ROOT_KEYS` 的**键**与同一个文件的 `#DOC_ROOT_SEGMENTS` 的**值**（后者是路径串，谓词是「值里不含复数形」） |
| ④ | 输入单元表不含 `INPUT_<大写>` | `values.ts#PATH_CELLS`（`scripts/monitor-dispatch.ts#PATH_CELLS` 改为从它派生 —— 取 `anchor: "document"` 的子集，见 §2.4；第二份消失） |
| ⑤ | 仓库里不存在 `*-<退役词>.md` | `git ls-files '*-<退役词>.md'`（全部已跟踪文件；谓词与读数同域） |
| ⑥ | 退役词作为代码 token 只出现在 `RENAMED_TYPES` 的声明里，其余处为 0 | `packages/cdd-engine/src` 与 `scripts` 两个 scope：先按词法剥掉注释行，再判标识符 · 成员名 · 比较操作数 · 字面量（**含渲染给消费者的消息字面量**；复数成员名 `overalls` 也是 token，见 §1.5 的名字面）；唯一豁免是 `packages/cdd-engine/src/docs/identity/types.ts#RENAMED_TYPES` 那条声明本身 |

六条都是**结构面**：一条断言问「这个命名的集合里有没有这个成员」，而不是「这段散文说得好不好」。谓词恒为「不含」，而**今天它红**：闭集的元组里就是那个词，根键的成员与根段的值是那个词，单元表里是 `INPUT_OVERALL`，文件名里有 `*-overall.md`，两个 scope 的代码 token 里也有（`OverallParser` · `overallElement` · `line.word === "overall"`）—— 六条各自命中今天的树。绿是本相位收口时的状态，不是今天的读数：W1 把那个词从闭集、根键、单元表与代码 token 里移走，W3 把目录与文件名后缀移走，六条随之**转绿** —— ⑥ 在收口态只剩 `RENAMED_TYPES` 的那一行，它是豁免的声明本身；转绿之后再把退役词写回别处，它立刻再红。所以它是一条**绿得起来也红得起来**的臂，不是一条已经绿的臂 —— 红与绿是同一个谓词的两个读数，不是两条判据。

**探针的每一个源都是一个可能再来第二份的集合**，所以每条断言的「读的源」写的是这一词表在**树上的全部家**，不是作者想到的那一个。今天有一处第二份要处置：`scripts/monitor-dispatch.ts#PATH_CELLS` 手写路径单元，处置是把它改成从引擎的 `PATH_CELLS` 派生（第二份消失，④ 只读派生后的那一处）。派生式必须是**按 `anchor` 取子集**而不是 `Object.keys` —— 两张表的成员数与语义都不同，§2.4 把这一式写死；一张手写排除表则第二份仍在，「第二份消失」这四个字就为假。另一处曾经像第二份的 `scripts/__tests__/journey-twin.test.ts#TYPE_WORDS` 不再手写：它改成直接读引擎的 `TARGET_TYPE_VALUES`（`const TYPE_WORDS = TARGET_TYPE_VALUES`），于是第二份抄写消失 —— 它本就不能被探针读：那是模块私有常量，同一文件顶层直接 `describe(...)`，从 `scripts/run.ts` import 它会在普通 Node 进程里在模块求值阶段报错（`describe is not defined`），树上没有第二个出口。图源与元组的比对腿因此仍判真东西：图源的 `--type` 词表与元组不一致就红。

**token 形态不由 ④ 接住。** ④ 只读 `values.ts#PATH_CELLS` 这张命名的单元表，而 `templates.ts` 提示正文里的旧 token 是**字面量**，不是那个表的成员 —— 它们由 §1.5 的名字面（⑥）接住：剥掉注释之后那五处提示字符串仍是代码 token，所以 ⑥ 会红，W2 把提示改口之后它才转绿；④ 与 ⑥ 因此各判一处、不重叠，散文面的候选集里也不再出现它们。

**五个形态与六条断言不是一一对应。** ①–⑤ 各读一个形态的**命名源**：① ② 各判单数词的一处闭集，③ 一条断言读**两处**源（复数形在树上有两个家 —— 一处作键、一处作值，同文件相邻），④ 判大写 token，⑤ 只判文件名后缀；而 ③ 同时接住目录段（那一段的「命名源」就是复数形本身），所以目录段没有自己的断言。⑥ 读**全部形态的代码 token 层**（含内部标识符），它就是 §1.5 的名字面 —— 它原本是一条散臂，现在有编号、与五条共用同一次扫描与同一个测试文件，不新增机制。

**charter 的 P56 Issue 行归属编排者回填。** 它原写「`check:retired-words` 的**五条**派生断言」，与本节的六条不同 —— 它的枚举（闭集值两处 · 目录根 · 输入 token · 文件名后缀）里没有名字面那一条；回填后的措辞是「六条派生断言（五条读各形态的命名源，第六条读代码 token 层）」，本轮已落。它与 §2.1 的 Cross-cutting 限定语、§1.4 的「派生自」同属编排者的回填清单 —— 本规格点名这一处，不写 charter 本身。

**这条探针有一个守得住的红面**：六条断言**各有一个红臂**，期望集合是 `{①…⑥}` —— 每一条都必须被一次种子命中，而不是「至少一条红」。种子是往 `RENAMED_TYPES` 加一行 `plan: "phase-spec"`（值必须在 `DOC_TYPE_VALUES` 里：记录的值域是 `DocType`，一条把退役词映射到闭集外的词是编译错误，那种子连编译都过不了，红出来的不是断言）：① ② ③ ④ 立刻红（① ② 命中字面词 `plan`，③ 的两处源同时命中 —— 键 `plans` 与值 `docs/kairos/plans`，④ 命中单元 `INPUT_PLAN`）。⑤ 与 ⑥ 判的不是记录里的字：⑤ 的读数是文件名后缀，而树上没有任何 `*-plan.md`；⑥ 的读数是代码 token 层，而种子只动记录。所以这两条的红臂靠**注入**：探针的记录、文件名单与 scope 根都可注入 —— 同一行种子加一个中性 slug 的 `…-plan.md` 文件名，⑤ 即红；把一份含退役词代码 token 的夹具文件与它的 scope 根交给 ⑥，⑥ 即红。红臂之所以靠注入而不靠今天的树，是因为探针排在 W4：它落地时树已经是收口态、六条绿，种子正是把绿读回红的唯一办法 —— 拿「今天的树本来就红」充红臂，收口那一次提交之后这条臂就再没有第二次被验证的机会。

#### 3.2 为什么不 grep 全文：注释是散文

「机械面零命中」是最自然的写法，也最假：`overall` 作为**产品名**与**英文形容词**在字面上同形 —— `packages/cdd-engine/src` 的注释与技能散文里，`overall` 全是产品名（`the overall document` · `overall line` · `parent overall`），而 `overall` 作为**历史引用**（`P4（review-face overall 键）` 这类过去相位编号 · 两份 `CHANGELOG.md` 的历史行）住在本相位自己的规格 · 计划 · 记录与历史里、被 §4 的减法排掉，charter 的那四行引用则由 §2.2 的「留」侧点名；一条机械 `grep` 分不开这两种用法，而 §4 的义务恰恰是**分开它们**。一条 `grep -w overall` 扫 `.ts` 全文，红与绿都由散文决定 —— 正是 AGENTS.md 禁止的「用机械臂判语义」。

所以探针只读**命名的派生源**（§3.1 的 ①–⑤）与 §1.5 的名字面（⑥：先剥注释、再判代码 token），不扫散文 —— ⑥ 判的是 token，它的红绿与注释里那句产品名无关。残余的散文面由 §4 的替换测试逐句判，清单留记录 —— 一条**阅读程序**，不是一条脚本。

### 4. 散文面：替换测试

机械面（§1–§3）之外的 `overall` 逐句判，判据是**替换测试**：把 `overall` 换成 `charter`，这句话是否仍指同一件东西？

- **是** ⇒ 它是产品名（`the overall document` · `overall's Phase inventory`），改。
- **否** ⇒ 它是历史引用或英文形容词（`P4（review-face overall 键）` · `the overall shape`），留。

替换测试是判据，不是探针：它逐句读，没有自动面。清单（改了的句子 · 判为历史引用或形容词而留下的句子 · 每条一句理由）住在 `docs/kairos/records/p56.md` 的 `## 散文残余`，因为「哪一句是产品名」这个问题在树上只有一个家 —— 写进技能散文的理由会污染消费者面（`packages/kairos/skills/**` 是 instruction document，不承载程序史）。

机械面与散文面的边界由**派生**给出，不由枚举给出：派生集 = §3.1 的六条断言所读的源（含 ⑥ 的名字面）+ §1.3 的命名词表；剩下的才是散文。一条「禁词清单」永远漏掉「规格自己引用了那个词」这一类 —— 所以机械面必须取派生集而不是枚举：一份手写的清单只收作者想到的词形，而写进规格里的那次引用永远落在清单之外，且没人会去补。派生集的成员来自记录本身，不来自作者的记性。

**候选集按 token 枚举，不按词边界，单位是行。** `grep -w overall` 看不见 `INPUT_OVERALL` —— `_` 是词字符，词边界永远不会在那里出现；而候选集与减法必须覆盖同一批行，否则含跨包传输词的那一行既不进候选集、也不进任何一类的减数，它就成了「谁都没判」的一行。所以枚举用子串（不分大小写）、单位是行，命中的代码行再按 §1.5 的名字面归入减数。

候选集在这个文件里定义**一处**，它是一道可复算的减法，不是「全仓除了一些」：

```
候选集 = git grep -in overall b9d480e8 -- <scope>   （只扫已跟踪文件，单位是行；成员固定在分叉点）
        − docs/kairos/{specs,plans,records}/** · CHANGELOG.md  （本相位自己的三份文档与历史，逐字不动）
        − §3.1 的派生源（①–⑤）                （闭集元组 · 根键与根段值 · 单元表 · 文件名后缀）
        − §1.5 的名字面（⑥）                （含 overall / Overall / OVERALL 的代码 token 行 —— 标识符 · 成员名 · 比较操作数 · 字面量，**消息字面量也在其中**；注释行不在此类，它是散文）
        − 生成物                           （docs/diagrams/*.html · dist/** · .claude-plugin/**）
```

**集合的成员固定在分叉点 `b9d480e8`**（本分支与 `develop` 的合并基），式子读的是那个提交，不是今天的工作树：不带版本的 `git grep -in overall` 算不出这个集合 —— W2 每改一句注释或技能散文，那一行就不再命中 `overall`，于是收口时的一次新读只剩**被留下**的行，一份只列了四行引用的清单也可以自称覆盖全集，而改动类的那批句子在清单里一个成员也没有。一个随工作树变化的集合，在它判断的工作把它清空之后会看起来完美覆盖 —— 与「一条已经绿的 `checkable` 测不到东西」是同一个缺陷。锚点上的成员固定，`改` 与 `留` 两类的句子因此都有成员可核。

五类各有一主：前两类不改（历史与引用）· 中间两类各有自己的臂（§3.1 的 ①–⑤ 与 ⑥）· 最后一类由 `emit` 重生。走 `git grep` 而不是递归 `grep`，是因为后者会把 `node_modules/` · `dist/` · `.kairos/` 扫进来 —— 它们不是散文面的成员，而 `.kairos/` 是本相位自己的轮次载体，把它算进候选集就是让规格判自己的报告。剩下的行就是散文，逐行判。

**两面按注释 vs 代码切。** 一条机械扫描没有「这个消息算不算渲染给消费者」的谓词 —— 同一个字符串既可以是消息（`docs/judging/invariants.ts` 的两条拒绝消息），也可以是比较操作数（`=== "overall"`）与类型词位置（`doc-parse.ts` 的 `"overall" as const`）；按用途判就是逐字面量阅读，正是机械面被禁的那一类。而**注释 vs 代码**有机械谓词：剥离器。所以名字面（机械）判**代码 token、含消息字面量**，散文面（阅读）只剩**注释与技能散文**。渲染给消费者的消息字面量因此不落在这一节的候选集里：它由 ⑥ 的机械臂判，W2 把它改口之后 ⑥ 才转绿 —— 这样两边才与 §1.5 的两层同一刀。

单位必须是行，因为义务的单位是句子：`grep -o` 打印的是命中片段，同一行里的多个片段会变成多个「候选」，于是「逐句判过」与「覆盖候选集全集」这两件事就没有同一个成员集可以比对。数「处」时用 `-o`、数文件用 `-il`，两者都不是候选集的口径。

记录的 `## 散文残余` 只有**清单**（哪一句改 · 哪一句留 · 每句一句理由），不带候选集推导 —— 「候选集怎么来」在这个树上的唯一家是本节。它现在那段「候选集怎么来」仍是本节的第二份抄写，且与本节**四处**不同（减法仍是五类，分歧是四处；下列按记录的 ①–⑤ 编号逐项对，不按本节想到的顺序写）：① 它的减数写成「`docs/kairos/**` 整类」，而本节只排 `docs/kairos/{specs,plans,records}/**`（charter 不在减法里，由 §2.2 的表承接）；② 与本节同一类（§3.1 的派生源），两边一致；③ 它多一句「**消息字面量不在此列** —— 渲染给消费者的消息归散文面」，与 §1.5 相反（消息在名字面）；④ 与本节同类（生成物），两边一致；⑤ 它有一类「已由 W1 改口的夹具字面量」，本节不承载这一类。第四处不同不在记录的编号里：它**没有版本锚** —— 它的式子是 `git grep -in overall`，扫的是当天的工作树，而本节把成员固定在 `b9d480e8`，成员不随工作树漂移；这一处正是上一轮为它立的那条规则。

一条规则在立它的下一轮就漏掉，说明「清单式枚举」的老毛病还在：清单要按记录的编号逐项对，而不是按本节想到的顺序写。

**记录不在本相位的写面内**，W2 收口时由编排者**整段删掉**（随编排者回填）。本节的判据与那份清单的**唯一写者是编排者**：W2 收口时由它写满并删掉该节自带的推导，本规格点名这一处义务，不再指派第二个人。清单的**首行写 `candidate-anchor: b9d480e8`**，其后逐条按**锚点上的行**给结论（改 · 留 · 一句理由），不按收口那天的工作树 —— 锚点上的成员固定，清单覆盖它才算覆盖。覆盖面按**本节这道减法**复算，不按 §5 的 W2 行内枚举复算 —— 那一行是波次的安排，不是集合的定义。

### 5. 波次：按面切，不按兼容切

四个波次，每波一个提交，一个提交只落一个面。**W1 之外的每一波单独绿**（`pnpm run validate` exit 0）；W1 自身由整条 `validate` 链的绿承担 —— 一个闭集的词在类型系统里只能「一次改全」，被它 pin 住的产物也只能同批落地：

| 波 | 面 | 内容 |
| --- | --- | --- |
| W1 | 类型词与其全部被 pin 耦合的面 | §1.1 记录 · §1.3 元组当家、**静默漂移**的收口、`targetUnion()` 的删除与反向注入夹具的改口 · §1.4 派生折叠 · §1.5 的全部内部标识符 · §2.1 的取值级 did-you-mean（从 `RENAMED_TYPES` 派生的拒绝提示 · 帮助文本的取值列表 · 两者各自的 pin） · §2.2 的 charter 活字（表里 `## File paths` 之外的每一行）与六份夹具字符串 · 全部编译点（`DeclaredRegistries` · `IDENTITY_DOC_TYPES` · `SCHEMA_TYPE_KEYS` · `REQUIRED_GROUPS` · `run/index.ts#Run#docLinesOf` 的 `word: "overall"` 与 `line.word === "overall"` 的比较 · `words.ts#BoardWords#lines` · `SLOT_WORDS` 的元组与它的两个行键读面 `env/process/host.ts#DISPATCH.review` · `env/process/host.ts#DISPATCH.fix` · `templates.ts#REVIEW_VARIANTS` 与 `templates.ts#REVIEW_SHELLS`（含它的 `reviewShell("overall")` 一项）） · `SCHEMA_TYPE_KEYS` 的键与三处 `schema get overall`（`check:dist-smoke` 的两次 · `release.yml` 的那一次） · `cdd-docs-review` 的 `branches/overall.md` → `branches/charter.md`（正文**两处**带类型词：首行 `# overall branch` 与第三行 `serves the target type` 那句的自述词；校准指针不含类型词，不在这一批） · `docs/diagrams/src/*.json` 的 `--type` 词表与交接词先改再 `emit` · `scripts/__tests__/journey-twin.test.ts` 的 `TYPE_WORDS` 改读元组与反向注入夹具的 `"phase-spec · overall"` → `"phase-spec · charter"` |
| W2 | 散文本面 | §4 的替换测试逐句改引擎 `src` 的**注释**（名字面剥掉的正是这些行）与技能散文；**渲染给消费者的消息**同批改口、红绿由 ⑥ 的机械臂判（消息面按家点名：`packages/cdd-engine/src/docs/judging/invariants.ts` 的**四个消息家** —— `LinkTargetShape` 那条拒绝消息正文里写着 `docs/kairos/overalls/…-overall.md` · `SlugRefInvariant` 的两条（一个 `slug-ref` 解析不到 on-disk overall 文档）· `CrossDocChainInvariant#overallChain` 的 Phase-inventory 消息 · 同类的 `#planChain` identity 消息；`declare.ts` 的 `ARGV_CHANNEL.spec.help` 与 `CLI_COMMANDS` 里 review / fix / board 的描述字面；`words.ts` 的 `route.docType` 提示 · **渲染型占位串 `<overall-slug>`** —— `packages/cdd-engine/src/docs/skeleton/assembler.ts` 渲染 `program: "<overall-slug>"`，`cdd schema get phase-spec --output skeleton <target>` 把这一串印进它生成的骨架；三份 `src` 夹具镜像它：`docs/skeleton/__tests__/skeleton.test.ts` 的 `replace("<overall-slug>", …)` 与 `not.toContain("<overall-slug>")`、`docs/identity/__tests__/identity.test.ts` 的夹具头。四处都在 ⑥ 的 scope 里、⑥ 的谓词要求它们为 0，而它归这一格不归 W1：它不是闭集成员，也不被编译器强制，它是一个**印进产物**的字符串，与消息同类。**这一格按「被印出来的字符串」判，不按「函数名里有没有 message」判** —— `assembler.ts` 那一处没有任何 message 字样，它是 `program:` 的默认值。`CrosslinkInvariant#overallCrosslinks` **不在这条消息例子里** —— 它在消息面是空集（它的两条消息都不带这个词）：四处命中里三处是代码 token（比较 · 方法名 · `record(ctx, "overall")`），归 §1.5 的名字面、由 ⑥ 判，第四处是它自己的注释，归本格的注释那一段（散文面）；`templates.ts` 的 `INPUT_OVERALL` 提示字面是同一批字面量的 token 端，随 W4） · `packages/kairos/tests/**` 的注释与退役技能名（这个 scope 不在 §1.5 的名字面里，只由这一面承接） · `scripts/**` 的注释行 · 技能散文 · 包根的一条注释（`packages/cdd-engine/vitest.config.ts`，与 `src` 的注释同一类句子，只是不住在 `src` 下）；`docs/kairos/records/p56.md#散文残余` 的清单在此收口时由编排者写满、并删掉该节自带的候选集推导 —— 清单的覆盖面按 §4 的式子复算，不按本行的枚举复算。**散文行的分工按成员点名**：锚点集合里不被 W1 / W3 点名的散文行，成员名落在 W2 或 W4 的格上 —— 不吃「其余都归某一波」的补集口径，因为那种写法在纸上读起来覆盖全集，而漏掉的成员不会红。**不含** `INPUT_OVERALL` 的四处 token 命中（线格式的一端，随 W4 同批） |
| W3 | 路径根 | §2.2 的 charter `## File paths` 行 · §2.3 `DOC_ROOT_KEYS` 的键 + `DOC_ROOT_SEGMENTS` 的值 + `roots.overalls` 的属性名 + 全部读取点 + `git mv` 目录与文件名后缀；`docs/diagrams/src/architecture.*.json` 的**根表**（`docs/kairos/{overalls,specs,plans}`）同批改口，随后 `pnpm run emit` —— 它是**路径**读面，与 `git mv` 同属路径改名，写进同一个提交，渲染出的 HTML 才不会在中间态里说一条树还没有的路径 |
| W4 | token 面（线格式）· 发布面 | §3 探针 · §2.4 的 token 改名**两端同批**：引擎侧（`values.ts#PATH_CELLS` 的单元 · `values.ts#compose` 的那一格键名 · `templates.ts` 的三处 `cell(...)` 与五处行内提示字面）与消费者侧（`scripts/monitor-dispatch.ts#PATH_CELLS` 改为派生 · `scripts/__tests__/monitor-dispatch.test.ts` 的四处命中 · `cdd-docs-review` 三份分支文件里的四处 token 命中 —— 一处近抄写（`phase-spec.md`）· 一处改写（`plan.md`）· 两处否定陈述（`single-spec.md`）） · **README 家族六份逐行改口**（根 · kairos · engine 各一份英文与一份中文镜像）：`packages/cdd-engine/README.md` 与它的中文镜像的 `--type` 取值举例 · board 的文档面枚举 · 「`overall`（the program charter）映射到 `branches/overall.md`」那一行 · 「a phase-spec's `program:` names its overall」那一句 · 根 `README.md` 与它的中文镜像的 review-kind 句与 `overall charter` · `packages/kairos/README.md` 与它的中文镜像的插件表 —— **锁步句只写在 `packages/kairos/README.md` 的 `## Installation` 与它的中文镜像**，根 `README.md` 只加一句指向它的链（它的中文镜像手写同一句） · `.changeset/README.md` 的 lockstep 文字（约束清单加一条） · `AGENTS.md` |

W1 之所以必须收这些面，是因为它们都是**闭集改动的读面**或**被闭集 pin 住的产物**，与闭集属同一次语义改动：`SCHEMA_TYPE_KEYS` 的键与那三处 `schema get` 调用（把它们留在 W4，W1 就会红在一个 W4 的面里）；§2.1 的 reject 面（闭集改了而拒绝不给提示，等于把迁移成本推给消费者）；以及两处**引擎之外**、却直接从闭集派生的既有 pin —— `packages/kairos/tests/self-review-obligations.test.ts` 用 `DOC_TYPE_VALUES.map((type) => `${type}.md`)` 与分支目录双向比对（闭集一改就报缺 `charter.md`、多 `overall.md`，而分支文件改名原本排在 W2），`scripts/__tests__/journey-twin.test.ts` 的 `--type` 腿比对图源里的字面词（图源一改又要求同一次 `emit` 重渲染，而 `emit:check` 是 `validate` 的第一道门），两边任一侧单独改都红。把它们分别留在 W2 / W4，W1 就会红在两个从没被本节点名的包外文件上，「每波单独绿」与分面归属只能保一个 —— 本相位保绿：W1 因此是唯一一个可能很大的波，这是闭集的代价，不是分面失败。

§2.4 的 token 落在 W4 而不是 W1，因为它是**跨包传输面**而不是编译点：没有任何类型错误会提示它，它只在子代理读帧时静默失败 —— 所以它与同一次发布上说出口的 lockstep 句子同提交，而不是与闭集同提交。W4 也因此必须**一次列全两端**：只列引擎侧就等于把静默失败挪到消费者侧，且没有任何套件会变红（技能散文不与 `PATH_CELLS` 比对；夹具会在下一波跑套件时红，而那时是发现而不是预防）。

W1 必须含全部编译点（闭集改名在类型系统里是「一次改全」）；W3 必须在 W1 之后（`doc-type` 先改，目录才不会在中间态里住着认不出的文档）；W4 排在最后因为它动的是**发布面**：README 家族的六份与同一次发布对齐 —— 引擎 README 教的是同一个 CLI 的 `--type` 取值与 `branches/` 路径，读者从它得到的东西与 `schema get` 印出的必须同一批改口，否则 README 会晚一个发布继续教一个 CLI 会拒绝的值；`.changeset` 的文字与 `AGENTS.md` 指同一件事。图的源与它们各自的那次 `emit` 分随 W1 与 W3 落地（`validate` 的第一道门要求它与源同提交），所以 W4 不再带生成面。

**已经存在的消费者视角黑盒臂有三处，同一份枚举、随 `SCHEMA_TYPE_KEYS` 的键进 W1**（它们不是本相位新写的臂）：

- `package.json#scripts.check:dist-smoke` 的两次调用：`node packages/cdd-engine/dist/bin.js schema get overall`，以及 symlink 成 `cdd` 之后的 `cdd schema get overall`。它坐在 `validate` 链上，本地就能发现漏改。
- `.github/workflows/release.yml` 里打包 tarball 之后的那一次 `npx cdd schema get overall`。它是**发布前置门**：改名漏一处，Release PR 在 publish 之前非零退出；而 `pnpm run validate` 跑不到这条工作流，所以它只能靠规格点名，本地门永远看不见它。

生成面按**源**归属分两处，不整体挂在某一波：**W1** 带 `--type` 词表与流水线交接词（`journey.*.json` 的 `--type` 说明与 `single-spec · phase-spec · overall` 的副标、`next-loop.*.json` 的 `overall → done`）—— 它们由闭集 pin 住，与闭集属同一次语义改动；**W3** 带 `architecture.*.json` 的**根表**（`docs/kairos/{overalls,specs,plans}`）—— 它是**路径**读面，与 `git mv` 同一个提交。两处的顺序都不能倒：先改源、再 `pnpm run emit`，重跑只会把旧源重新渲染成新的 HTML。W3 欠自己的一次 `emit`：`emit:check` 是 `validate` 的第一道门，只改源不 emit 的提交单独必红。`scripts/__tests__/journey-twin.test.ts` 的 `TYPE_WORDS` 同批随 W1 改为读元组、`targetUnion()` 同批删除（§1.3 · §3.1），于是图源、元组与 pin 三者在同一个提交里对齐。

### Acceptance criteria

- `types.ts#RENAMED_TYPES` — 一行 `overall: "charter"`，是退役词唯一的手写处；`--type overall` 被拒时提示的取值从它读出，不是硬编码字符串。提示只挂在 `--type` 通道上：`cdd review --type overall --dry-run` 印 did-you-mean 行，`cdd review --type nope --dry-run` 仍印 `must be one of …`，而 `cdd board --detail overall` 仍印 `must be one of brief | standard | full`（今天那一行字节；同一个词打在 `--source` 上也同理）—— 四个 `it`（帮助文本 · 退役词的拒绝文本 · 非 `--type` 通道 · 乱词与复数笔误；seam：`packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts`；它们不重复 ① —— ① 判词表内容，这四条判拒绝消息的形状与取值来源）。
- `types.ts#DocType` — 从 `DOC_TYPE_VALUES` 派生（`(typeof …)[number]`），`DOC_TYPE_VALUES` 上带 `satisfies readonly TargetType[]` 判子集（**一次检查，不是第二条右式**）；「union 加了、元组忘了」在两条 union 上都不可表达，所以它不再有自己的测试臂。**剩下不能派生的手写家各有一个臂**：`DeclaredRegistries` 留一个闭集没有的键必须是 `// @ts-expect-error`（seam：`packages/cdd-engine/src/docs/identity/__tests__/identity.test.ts`），`SCHEMA_TYPE_KEYS` 由一条取值断言守 —— `SCHEMA_PRIMARY_KEYS` 的成员与 `DOC_TYPE_VALUES` 相同（seam：`packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts`），`REQUIRED_GROUPS` 的内层键保持 `Record<string, readonly string[]>` 手写不动（读者 `projection.ts#Projection#assertRequiredGroups` 一行不改），取值不可派生（没有「目标词 → 必填组」的规则可算，`fix.branch` 的两个 flag 从闭集推不出来），由一条**双向**取值断言守 —— 每个内层键都在 `TARGET_TYPE_VALUES` 里、`review` 与 `fix` 两行各覆盖全部目标类型；可观察输出是 `cdd review --type charter --dry-run`（无 `--spec`）退出非零并打印 `--spec required when --type charter`，在册之外的词仍 `return`（不抛）（seam：`packages/cdd-engine/src/surface/commands/__tests__/commands.test.ts`）；`run/index.ts#Run#docLinesOf` 的 `word: "overall"` 与 `line.word === "overall"` 两处随批改，可观察输出是 `cdd board --spec` 的 program 行仍取 program seat —— 这条臂要**新写**：那份夹具的 `board.charterSeat` 今天钉成 `{ rounds: [] }`，charter 行退到节点台账也是空，两条路径在读数上同形，文件里也没有别处断言 charter 行；夹具要改成返回一个**非空** seat（有 rounds 或非零版本），断言 charter 行的读数来自 seat（seam：`packages/cdd-engine/src/run/advance/__tests__/advance.test.ts` 的 board 夹具与 charter 行断言）；`docs/judging/closure.ts#IDENTITY_DOC_TYPES` 取值收成闭集减 `plan` 的派生（`new Set(DOC_TYPE_VALUES.filter((t) => t !== "plan"))`）而标注仍是 `ReadonlySet<string>`（唯一读者 `DocumentIndex#hasIdentity` 一行不改），**派生本身就是保证**（取值与闭集由同一表达式求出，没有第二条手写清单可漂移，也不需要第二条断言），可观察输出是只由 charter 承载的 slug 上 `hasIdentity` 答 true、同 slug 的 plan 不产生 finding（seam：`packages/cdd-engine/src/docs/judging/__tests__/judging.test.ts`）。
- `criteria.ts#ReviewKind` — 从 `TargetType` 派生的折叠形式（`Exclude<TargetType, "phase-spec" | "single-spec"> | "spec"`），不是第二份手写声明；`REVIEW_CODE_KINDS` · `CodeReviewKind` · `isCodeReviewKind` **三处跟随、无各自的编辑**（成员里没有退役词），`reviewKindOf` 仍是唯一映射。
- `doc-roots.ts#DOC_ROOT_KEYS` — 成员 `charters`，`roots` 的属性名与全部读取点同批改口；`docs/kairos/charters/` 里的文件名后缀是 `-charter.md`。
- `values.ts#PATH_CELLS` — 单元 `INPUT_CHARTER`，且 `templates.ts` 的三处 `cell(...)` 与五处行内提示字面同批改口（提示正文里不再出现旧 token），**外加 `values.ts#compose` 的那一格键名**—— 一处单元 · `values.ts#compose` 里的 `INPUT_OVERALL: DispatchValues.#inputOverall(...)` **键名** · 三处 `cell(...)` · 五处行内提示字面，合计**十处**落在 W4 的同一个提交。**seam 分两处**：九处（单元格 · 三处 `cell(...)` · 五处行内提示）住 `packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts`；composer 的那一格键名住 `packages/cdd-engine/src/run/dispatch/__tests__/dispatch.test.ts` 的 partition equality —— `Object.keys(values)` 对 `[...Object.keys(PATH_CELLS), ...PLAIN_CELLS].sort()`，它**已经**双向持有「composer 长出一格而 roster 没声明」与反方向两个方向，不新写第二条。seam 指错一个文件，等于把已经有人持有的不变式再点给第二个人，而两份会在改一处时静默留着旧期望。**布局键不在这一批**：`env/process/host.ts#DISPATCH.review` 与 `#DISPATCH.fix` 的 `charter` 行键要求 `#SLOT_WORDS` 的元组里是 `charter`（它是那两张表的键域），`templates.ts#REVIEW_VARIANTS` 的 `row(...)` 键与 `#REVIEW_SHELLS` 的 `reviewShell("overall")` 一项也是 `charter` —— 这四张表（`DISPATCH.review` · `DISPATCH.fix` · `REVIEW_VARIANTS` · `REVIEW_SHELLS`）随闭集进 W1、与元组同一个提交，漏一个键是编译错误而不是静默漂移（码号见 §1.3 的 `SLOT_WORDS` 一行；seam：`packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts` 与 `packages/cdd-engine/src/surface/render/__tests__/render.test.ts`）。
- `scripts/run.ts check-retired-words` — 六条断言各自读 §3.1 表里的命名源（①–⑤）或名字面（⑥）；六条**各有一个红臂**，期望集合是 `{①…⑥}`：加一行 `plan: "phase-spec"` 让 ① ② ③ ④ 变红，⑤ 的红臂由注入的 `…-plan.md` 文件名提供，⑥ 的红臂由注入的含退役词代码 token 的夹具与它的 scope 根提供（seam：`scripts/__tests__/retired-words.test.ts`）。六条**今天对树全红，本相位收口时转绿** —— 收口判据是「转绿」，不是「保持绿」。⑤ 的读数是 `git ls-files '*-<退役词>.md'`（全部已跟踪文件，与「仓库里」同域）；⑥ 的三种读数是同一谓词的三处取值：今天**红**（退役词在 `RENAMED_TYPES` 的声明之外到处都在）· 收口时**绿**（只剩那条声明本身，豁免是声明的文件 + 符号、不是允许清单）· 退役词写回别处**再红**。
- 内部标识符 — **名字面**：`packages/cdd-engine/src` 与 `scripts/` 两个 scope 里，退役词作为代码 token 只出现在 `RENAMED_TYPES` 的声明里、其余处为 0（标识符 · 成员名 · 比较操作数 · 字面量，**消息字面量也在其中**），判定前先按词法剥掉注释行 —— 两面按**注释 vs 代码**切，剥掉的注释行与技能散文归句子面；这条臂就是 §3.1 的 ⑥，与 ①–⑤ 共用同一次扫描与同一个测试文件（seam：`scripts/__tests__/retired-words.test.ts`）；**句子面**：`docs/kairos/records/p56.md` 的 `## 散文残余` 清单存在、首行写着 `candidate-anchor: b9d480e8`、每一句都有一句理由、且覆盖**锚点集合**的全集（候选集 = `git grep -in overall b9d480e8 -- <scope>` 在**分叉点上**的**行集**，减掉 `docs/kairos/{specs,plans,records}/**` · `CHANGELOG.md` · §3.1 的派生源 · §1.5 的名字面 · 生成物五类，逐类见 §4；成员固定在锚点、不随工作树的改动漂移，`grep` 只用来枚举候选行，不判红绿）。
- charter 的活字节（§2.2 的表）— W3 收口时，表里的每一行读作 `charter` / `charters`（含 `## Constraints` 那一条的活句），**四条引用句**逐字未动。**判法是读那张表，不是 grep** —— 同一行里可能同时有要改与要留的两处，而任何把两者分开的机械谓词都是 §3.2 禁的那一类；它是**阅读**、不是新红臂，不增断言也不增测试面。
- 仓库里的文档 `doc-type:` — doc world 的文档与六份夹具里只剩 `charter`；board 的 charter 行标签（今天印 `overall`）由行词表 `words.ts#BoardWords#lines` 给出、由 `surface/render/board.ts` 的行标签读出，所以它的臂是 `packages/cdd-engine/src/surface/render/__tests__/render.test.ts` 的 charter 行，**不新写一条 smoke** —— 渲染面已经判它，两条臂守一个不变式会在改一处时静默留着旧期望（`packages/cdd-engine/src/__tests__/smoke.integration.test.ts` 对 board 只断 usage，不判行词）。
- 图的源 — `docs/diagrams/src/*.json` 与它渲染出的 HTML 里，`--type` 的取值词表与流水线交接词不含退役词（W1：改源、再 `emit`，`emit:check` fresh），**根表指向 `docs/kairos/charters`**（W3：与 `git mv` 同提交，`emit` 同批、`emit:check` fresh —— 渲染出的 HTML 就是根表那条路径读面的臂）；同批 `journey-twin` 的 `TYPE_WORDS` 读引擎元组、`targetUnion()` 已删除、反向注入夹具里的 `"phase-spec · overall"` 改为 `"phase-spec · charter"`（`describe("the three legs can go red (reverse injection on copied strings)")` 里 `it("a missing target word or an offered bare spec is reported")` 的两条 `source.strings.map`），`pnpm exec vitest run scripts/__tests__/journey-twin.test.ts` 全绿（seam：`scripts/__tests__/journey-twin.test.ts`）。
- README 家族六份与 `.changeset/README.md` — `packages/kairos/README.md` 的 `## Installation` 与它的中文镜像各有一句写死 engine 与 kairos 必须同版本升级；根 `README.md` 与它的中文镜像只带一句指向 `packages/kairos/README.md` 的链（两份手写同一句）；`packages/cdd-engine/README.md` 与它的中文镜像不再教退役词 —— `--type` 的取值举例 · board 的文档面枚举 · `overall` 到 `branches/overall.md` 的那一行 · `program:` 那一句同一批改口；`.changeset/README.md` 的约束清单多一条 lockstep。门只有一条且是阅读：README 不是臂，改没改由读那一句判，不新增断言。
- 每一波结束时 `pnpm run validate` exit 0，且 `pnpm run emit:check` fresh。

## Rejected approaches

- **留一版别名**（`--type overall` 仍可读，下一个 minor 删）— 闭集 union 里两个词并存 = 两条代码路径永远维护，而本相位的存在理由正是「两个词指一件事」（R12）。别名服务的是我们自己的迁移，不是兼容。
- **只改文档侧**（目录与散文改，`doc-type: overall` 留）— 类型名与目录名分裂成两个词，比今天更差。
- **一次改全**（整棵树的文件名一个提交）— `pnpm run validate` 的红点无法定位到面；技能面是英文散文，机械替换会造出假句子。
- **union 当家 + `satisfies`**（今天的形状，只换字符串）— 本相位能被抓住，但「union 加成员、元组忘加」的洞留给下一相位（§1.3）。
- **`ReviewKind` 收成 `TargetType` 的无条件别名**（`type ReviewKind = TargetType`）— 两个 spec 形的目标因此分裂成两个评审类，每个文档面的校准槽与 board 标签一起改掉，且 `reviewKindOf` 返回的 `spec` 不在 `TargetType` 里（编译错误）；那是一次方法论语义变更，不是一次去重（§1.4）。
- **跨包发一版兼容读**（帧里同时发 `INPUT_OVERALL` 与 `INPUT_CHARTER`）— 双写期间每个读帧的人都要判「该读哪一行」，且与 R12 的「不留别名」直接冲突（§2.4）。
- **探针 grep 全文**— 注释是散文，红绿由散文决定（§3.2）。
- **只留报告，不加探针**— 便宜，但下一个写 `overall` 的人没有任何东西提醒他；一条能红得起来的六条断言的探针比一份会腐烂的报告便宜。

## Constraints

- **级别 minor**（D74）：消费者可见的字节变化（`--type` 词 · `doc-type` 值 · 目录根 · 输入 token · board 行词）不是 major 的理由，major 只留给方法论变更。
- **消费者面 purity**：`packages/kairos/skills/**` 是 instruction document —— 不写程序史、不写相位号、不引引擎内部名（`RENAMED_TYPES` · `DOC_TYPE_VALUES` 这类名字留在本规格与计划的 `Files` 里）。技能说读者能观察到的性质。
- **一条规则一个家**：退役词只写在 `RENAMED_TYPES` 一处；逐面读数只写在 `docs/kairos/records/p56.md`；散文候选集的定义只在 §4，记录只放清单。本规格引用它们，不重写。
- **历史只增不改**：`packages/cdd-engine/CHANGELOG.md` 与 `packages/kairos/CHANGELOG.md` 里的 `overall` 不改，它们是历史陈述。它们的复算口径与读数只以 `docs/kairos/records/p56.md` 的 `## 量的读数` 为准 —— 那一节写着每种 `grep` 形态各得哪个数、单位是什么，本规格引用它、不重写它们。
- **发布 lockstep**：engine 与 kairos 同版本升级（§2.4），写进 `packages/kairos/README.md` 的 `## Installation`、根 `README.md` 的那一句链与两份中文镜像，以及 `.changeset/README.md` 的约束清单。
- **`.changeset/` 义务**：两个包各一条 changeset，级别 minor。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-07 | 初稿：四裁落地（元组当家 · `RENAMED_TYPES` 一行五形态 · 跨包 lockstep 无 shim · 派生集五条断言），四个消费面 + 内部标识符 + 探针，四波按面切 | Claude Opus 5（编排者） |
| v0.2 | 2026-12-07 | 评审轮 1 的十六条 findings 全数采纳：§1.3 换成树上真账并把 `declaredRegistries` 收敛成闭集派生 · §1.4 改成六个目标词进五个评审类的派生 · §1.1 的两处 `includes` 读点与 §2.1 的 `TYPE_VALUES` 形状改口 · §3.1 的源写全、五条各有红臂 · §5 把三处既有黑盒臂与 `schema get` 并进 W1、图的源进 W4 · 读数带 scope 并落到记录 · 内部标识符加名字面零命中臂 · 验收行的四条 seam 换成真正持有它的那一层 | Claude Opus 5（docs-fix 轮） |
| v0.3 | 2026-12-07 | 评审轮 2 的十一条 findings 全数采纳：§2.4 的 token 家写全三处（单元表 · 三处 `cell` · 五处行内提示字面）并把「布局键」拆成派发面与提示面两个 pin · §4 的候选集改成按 token 枚举（子串 · 不分大小写）并就地重述「禁词清单必漏引用」 · §3.1 补 token 形态归散文面、⑤ 的红臂与种子值改口 · §5 把 §2.1 归 W1、§2.4 归 W4 · §1.1 的读者面改为三处读点、`SCHEMA_TYPE_KEYS` 移出读者面 · §1.3 的 pin 改到 `types.ts#DeclaredRegistries`、理由改成漏成员静默 · §1.4 与 §Design 对齐注册行（五裁 · 派生而非别名） · Constraints 的 CHANGELOG 读数改成引用记录 · `R12` 与 `## 裁定` 的引用补上路径 | Claude Opus 5（docs-fix 轮） |
| v0.4 | 2026-12-07 | 评审轮 3 的九条 findings 全数采纳：§1.3 改成一条 union 一条右式（`DocType` 从 `DOC_TYPE_VALUES` 派生，子集关系改为 `satisfies readonly TargetType[]` 的一次检查，`Exclude` 只留在 §1.4 的 `ReviewKind` 折叠）· §1.3 的手写成员集表补 `env/process/host.ts#SLOT_WORDS` 一行并说明它为何不能派生 · §1.1 把三处读点改写成跟随同一次元组改名（无各自编辑）并移出「记录读者面」的称呼 · §2.1 删掉「走同一张表」，改成手写表加一条取值断言 · §2.4 把 token 的账写全引擎侧三处与消费者侧两组（脚本单元与夹具 · 技能副本）并钉成同一提交、标明 W2 排除 token 副本 · §2.4 逐张写清两张布局表的标注（`Record<TargetType, …>` 与 `Record<SlotWord, …>`）· §3.1 的 ③ 读 `DOC_ROOT_KEYS` 的键与 `DOC_ROOT_SEGMENTS` 的值两处，并写明形态与断言是 2-1 · §4 的候选集改成 `grep -in overall` 的行集且成为唯一定义处，记录的 `## 散文残余` 只放清单（记录由编排者回填）· 验收行与 Constraints 同批改口 | Claude Opus 5（docs-fix 轮） |
| v0.5 | 2026-12-07 | 评审轮 4 的九条 findings 全数采纳：§1.3 增一段「读 union 源码文本的读者同批改口」—— `journey-twin` 的 `targetUnion()` 删除、`TYPE_WORDS` 改读 `TARGET_TYPE_VALUES`（§3.1 的 ② 因此只读元组一个源，第二份手写抄写消失）· §5 四波重排：W1 吸收一切被闭集 pin 住的包外面（`branches/overall.md` → `charter.md` · 图的源先改再 `emit` · `journey-twin` 的读法与删除），序约束改成「W1 之外每波单独绿、W1 由整条 `validate` 承担」· §5 W2 改名「散文本面」，引擎 `src` 的注释与渲染给消费者的消息进面，记录的 `## 散文残余` 唯一写者是编排者 · §4 的候选集改成 `git grep` 行集减五类并逐类点名，与验收行同一集合 · §1.2 改成「每个形态一个主家」并删掉「一个落点」，§4 的派生集边界补上 §1.3 的命名词表与 §1.5 的名字面 · §2.4 的夹具计数改成一件 `it` 标题 · 两条注释 · 一处定向查格 · §1.4 的三处连带面改成「跟随、无各自的编辑」· 「落点」一词拆成面 / 接线点 / 家 | Claude Opus 5（docs-fix 轮） |
| v0.6 | 2026-12-07 | 评审轮 5 的六条 findings 全数采纳：§1.3 的名册补 `declare.ts#REQUIRED_GROUPS`（内层键收成 `Partial<Record<TargetType, …>>`，标静默漂移 + 行为回归）与 `run/index.ts#Run` 的两处活落点（`#docLinesOf` 的 `word: "overall"` 与 `line.word === "overall"` 的比较），`DOC_LINE_WORDS` 作为死代码删除 · §1.5 的名字面口径改成「退役词作为代码 token 为 0」（标识符 · 成员名 · 字符串字面量 · 比较操作数），`packages/cdd-engine/src` 与 `scripts/` 两个 scope 进面，排除项只剩注释里的英文散文 · §2.4 的四处 token 命中按真实形状写（一处近抄写 · 一处改写 · 两处否定陈述），W4 行同批 · §3.2 的举证换成「产品名与形容词字面同形，机械 grep 分不开」· §4 恢复记录「候选集怎么来」由编排者 W2 回填并删去该节自带推导的义务，W2 行与验收行同批 | Claude Opus 5（docs-fix 轮） |
| v0.7 | 2026-12-07 | 评审轮 6 的九条 findings 全数采纳：§1.5 的名字面改成「先剥注释、再判代码 token」（标识符 · 成员名 · 比较操作数 · **非消息**字面量），删掉「src 里没有这种散文」这句假现状 · §4 补「两面按用途切」一段：渲染给消费者的消息是散文、留在候选集随 W2 改，减法的第三类收窄为非消息字面量 · §5 的 W2 补上 `packages/kairos/tests/**` 与 `scripts/**` 的注释行，并写明清单按 §4 的式子复算 · §1.3 的名册补 `docs/judging/closure.ts#IDENTITY_DOC_TYPES`（收成闭集减 `plan` 的派生 + 取值断言），名册地位由「真账」改成「样本」—— 收口判据是探针与 `tsc`，不是表里每行 · §3.1 五条断言改成「今天全红、收口时转绿」，红臂靠 W4 的种子 · §2.4 的派生式写死为 `anchor: "document"` 的子集 · §2.1 补上提示在 enum 形状之前拦截、其余两类非法值不改口 · 图的根表由 W1 移到 W3 并带一次 `emit`，验收行补根表读数 · §2.4 的 lockstep 落点点名三个文件（kairos 安装表 · 根 README 的链 · 两份中文镜像） | Claude Opus 5（docs-fix 轮） |
| v0.8 | 2026-12-07 | 评审轮 7 的五条 findings 全数采纳：§2.1 的 did-you-mean 钉在 `--type` 通道上（`declare.ts#CLI_COMMANDS` 里 `flag: "--type"` 的那一行），不再钩在五个通道共用的 `VALUE_SHAPES.enum` 形状上，收口句改成数通道，验收补上 `cdd board --detail overall` 的既有字节 · §1.3 的 `OverallParsed#docType` 那一行由「编译错误」改判静默漂移（`docs/judging/invariants.ts#Judge` 那处比较的左边是四份 parsed 记录的并集，`tsc` 不报），`IDENTITY_DOC_TYPES` 与 `REQUIRED_GROUPS` 的标注不再收窄、改由双向取值断言守（收窄会让 `DocumentIndex#hasIdentity` 与 `Projection#assertRequiredGroups` 编译不过） · §1.2 加形态 6（名字）、§3.1 加第 ⑥ 条断言，期望集合改成 `{①…⑥}`，§3.2 的边界、§4 的减法与验收行同批 · 两条缺 seam 的验收各点一个落点（名字面与 ①–⑤ 同文件、同一次扫描；did-you-mean 的三个 `it` 住 `commands.test.ts`） | Claude Opus 5（docs-fix 轮） |
| v0.9 | 2026-12-07 | 评审轮 8 的九条 findings 全数采纳：⑥ 的谓词改成「退役词作为代码 token 只出现在 `RENAMED_TYPES` 的声明里」（豁免是声明的文件 + 符号，不是允许清单；为它提供红臂的测试从记录取值），验收写清今天红 / 收口绿 / 回写再红三态 · `REQUIRED_GROUPS` 的处置统一成「内层键手写、值不可派生、双向取值断言守」（§1.3 开头 · 条目标题 · 正文 · 验收四处同口）· did-you-mean 的钩子钉到 `declare.ts#ARGV_CHANNEL.type`（`CLI_COMMANDS` 的行里没有 `flag` 字段，两支落在同一张表）· `IDENTITY_DOC_TYPES` 改称「派生本身就是保证」、名册标无漂移风险（派生）· `#docLinesOf` 的 seam 改指 `advance.test.ts` 的 board 夹具要返回非空 seat、charter 行的臂要新写 · 机械面的切法改成注释 vs 代码（消息字面量归名字面、散文面只剩注释与技能散文），§4 的减法、W2 行与记录的第 ③ 类减法同批 · 形态 6 撤回、五形态 + 名字面作扫描层（形态与断言不是一一对应）· charter 的 P56 Issue 行「五条 → 六条」进回填清单 · ⑤ 的读数改成 `git ls-files` | Claude Opus 5（docs-fix 轮） |
| v0.10 | 2026-12-07 | 评审轮 9 的三条 findings 全数采纳：三张布局表（`env/process/host.ts#DISPATCH.review` · `env/process/host.ts#DISPATCH.fix` · `templates.ts#REVIEW_VARIANTS`，兄弟 `templates.ts#REVIEW_SHELLS`）从 W4 移进 W1 的编译点名单，W4 只留 token 面 · §2.4 的「只有一张跟着编译器走」改成「两张布局表都跟着闭集走，与元组同批进 W1」，并把原来的「与 token 同批」改成「成对落在发布面、两面各归各波」· §1.3 的 `SLOT_WORDS` 一行由静默漂移改判编译错误，正文同时点明反方向（元组漏改才是静默漂移）· `scripts/__tests__/journey-twin.test.ts` 的三处反向注入夹具进 W1 与验收行 · Rejected approaches 的探针条数改成六条 · 验收行把布局键的臂指到 `frame-assembly.test.ts` 与 `render.test.ts` | Claude Opus 5（docs-fix 轮） |
| v0.11 | 2026-12-07 | 评审轮 10 的四条 findings 全数采纳：§1.3 的 `SLOT_WORDS` 一行与正文改判漂移方向 —— 加词是编译错误（`run/dispatch/frame-assembly.ts#REVIEW_SLOTS` 与 `#FIX_SLOTS` 的类型面赋值），静默的是删词，「运行时重钉」改成「类型面赋值」· 诊断码收进一句、只写在 §1.3 的 `SLOT_WORDS` 一行，并改用最小片段实测的码号、删掉那个从不出现的（`as` 断言的诊断，本相位三处都不是），§2.4 与验收行改成指针 · §2.4 的「分两次提交」删掉，提交边界改成波次 · 验收行两处计数按自己的枚举改正 —— 布局表四张 · token 面九处，即一处单元、三处 `cell(...)`、五处提示字面 | Claude Opus 5（docs-fix 轮） |
| v0.12 | 2026-12-08 | **计划线回填**（`backfill-design`）：§2.2 从「front-matter」扩到「整份 charter 的活字节」，并给出活字节的五处与两批归属（类型四处随 W1 · 自身路径随 W3）与替换测试判据 —— 原句只覆盖 front-matter 一行，计划线评审指出 charter 的正文仍在教 `--type overall`；§5 的 W1 行括注从「三处」改成「两处」——校准指针不含类型词，原句把它算作一处是事实错误。本版是计划线发现的规格事实错误与缺口，不是规格线的评审轮。 | Claude Opus 5（编排者） |
| v0.13 | 2026-12-08 | 评审轮 11 的四条 findings 全数采纳（裁定 11 无 `REJECTED`）：§2.2 的活字节集改写成一张逐行给波次的表 —— 九行活字按节给位置与波次，四行引用按名留在集外，`title:` 标 front-matter，替换测试保留为判据；§4 的减法按理由收窄成 `docs/kairos/{specs,plans,records}/**` 与 `CHANGELOG.md`，例证换成本相位之前各相位的编号引用，§3.2 与验收里的候选集同步改口；§5 的 W1 格改称 charter 活字八行、W3 格补 charter 的 `## File paths` 行，§2.1 的「charter 不在写面内」收窄成 `### Cross-cutting` 限定语的编排者回填；验收补一条 charter 活字节的收口判据（读 §2.2 的表，不是 grep）。 | Claude Opus 5（docs-fix 轮） |
| v0.14 | 2026-12-08 | 评审轮 12 的三条 findings 全数采纳（裁定 12 无 `REJECTED`）：§4 的候选集加上**版本锚** `b9d480e8`（本分支与 `develop` 的合并基）并写明无锚集合会被它判的工作自己消解 —— 记录 `## 散文残余` 的首行写 `candidate-anchor: b9d480e8`、清单按锚点上的行给结论，验收行改成「覆盖锚点集合的全集」；§5 的 W4 格把 **README 家族六份**逐行点名（引擎 README 的 `--type` 取值举例 · board 的文档面枚举 · `overall` → `branches/overall.md` 行 · `program:` 一句与根 README 的 review-kind 句 · `overall charter`），锁步句只写 kairos README 的 `## Installation` 与它的镜像、根 README 只带链、`.changeset/README.md` 加一条约束，W2 格补上包根注释 `packages/cdd-engine/vitest.config.ts` 并写明两格按成员点名分工、不按补集；§2.2 的四行引用逐行给节名 —— 注册行住 `## Issue inventory`、相位行住 `## Phase inventory`、`P4（review-face overall 键）` 住 `## Constraints` 的 `**本程序的来源**` 一条 · 验收的 README 行按同批改口重写。 | Claude Opus 5（docs-fix 轮） |
| v0.15 | 2026-12-08 | **计划线第二次回填**（`backfill-design`）：§2.1 的 pin 从**三**改成**四** —— 补上「在册之外的乱词 `--type nope` 与复数笔误 `--type overalls` 仍印 `must be one of …`」那一格，并写明为什么它必须有自己的 `it`（该测试文件今天零命中 `must be one of`，而一个把提示挂在「取值不在 `row.values` 里」的实现会同时通过另三格）；§4 对记录那节的描述改成**真实的三处分歧**（减数宽了一档 · ③ 多一句与 §1.5 相反的消息子句 · ⑤ 这一类本节不承载），原文把 ③ 写成「已由 W1 改口的夹具字面量」是错的，那是 ⑤。 | Claude Opus 5（编排者） |
| v0.16 | 2026-12-08 | 评审轮 13 的三条 findings 全数采纳（裁定 13 无 `REJECTED`）：§5 的 W2 格把消息面改成按家点名 —— `invariants.ts` 的**四个消息家**（`LinkTargetShape` 的那条 · `SlugRefInvariant` 的两条 · `CrossDocChainInvariant#overallChain` 的 Phase-inventory 消息 · 同类的 `#planChain` identity 消息）加 `declare.ts` 的帮助与命令描述、`words.ts` 的 `route.docType` 提示，并写明 `CrosslinkInvariant#overallCrosslinks` 在消息面是空集（四处命中里三处代码 token 归 §1.5 的名字面与 ⑥、一处注释归散文面）、`templates.ts` 的 `INPUT_OVERALL` 提示字面是 token 端随 W4；§2.1 与验收把 did-you-mean 的 pin 数统一成**四个 `it`**（帮助文本 · 退役词的拒绝文本 · 非 `--type` 通道 · 乱词与复数笔误），并删掉「随同一个文件里的 `--type` 取值面判」那半句（它与「这一格必须有自己的 `it`」互斥，且该文件今天零命中 `must be one of`）；§4 的分歧清单从**三处**改成**四处**并按记录的 ①–⑤ 编号逐项对齐（② 与本节同一类、④ 同类、⑤ 本节不承载），补上第四处「**没有版本锚**」（记录的式子是 `git grep -in overall`，本节固定在 `b9d480e8`），并写明清单要按记录的编号逐项对而非按本节想到的顺序写。 | Claude Opus 5（docs-fix 轮） |
| v0.17 | 2026-12-08 | 评审轮 14 的一条 finding 采纳（裁定 14 无 `REJECTED`）：§5 的 W2 格的消息面名词表补上**渲染型占位串 `<overall-slug>`** —— `docs/skeleton/assembler.ts` 渲染 `program:` 的默认值，`cdd schema get phase-spec --output skeleton <target>` 把这一串印进它生成的骨架，三份 `src` 夹具镜像它（`skeleton.test.ts` 的 `replace` 与 `not.toContain` · `identity.test.ts` 的夹具头），四处都在 ⑥ 的 scope 里而没有一波认领；同批写明它归 W2 不归 W1 的理由（不是闭集成员、不被编译器强制，是印进产物的字符串），与这一格的判据（按「被印出来的字符串」判，不按「函数名里有没有 message」判）。 | Claude Opus 5（docs-fix 轮） |
| v0.18 | 2026-12-08 | **计划线第三次回填**（`backfill-design`）：追加 §6「写作面的产生规则」与 §5 的 W5 行 —— 计划线在 v0.10 追加的 T5/T6 在规格里零锚点（`R − U` 与 `U − R` 同时看不见它们，而 §5 的表已加 W5、那句散文仍写四个波次 —— v0.19 同批改）。§6 承接其要求、`twin` 约束与「两块同波一个提交」的硬边，验收两行同批。 | Claude Opus 5（编排者） |
| v0.19 | 2026-12-08 | 评审轮 15 的五条 findings 全数采纳（裁定 15 无 `REJECTED`）：§6 补一段**注册行** —— charter v6.2 已把写作面的产生规则收进 P56 的两行与 `## Document scope`，它是编排者的回填、不在任何波次里 · §6 把三类从句按节点归位：`Produce before you assert` 与 `count` 从句两侧逐字节相同，`checkable` 从句与读面归属只在 `cdd-plan`（`checkable` 是计划骨架的槽，`phase-spec` 骨架零命中），并写明 twin 臂只覆盖两侧共有的那两句 · census 一步答全四个问题（谁写 · 住哪 · 谁读 · 哪一步折掉）并写明它是工作清单、不是交付物 · §6 的开头删掉总数，改成指向记录的复算去处 · §5 的散文从四个波次改成五个，并写明 W5 的两块共用一个提交 | Claude Opus 5（docs-fix 轮） |
| v0.20 | 2026-12-08 | 评审轮 16 的四条 findings 全数采纳（裁定 16 无 `REJECTED`）：§6 的 `checkable` 落点把其余副本改齐 —— W5 行改成「一处共享从句（`count`）」并把 `checkable` 从句与读面归属限在 `cdd-plan`，验收的技能行同批（逐字节相同只覆盖两个节点共有的那两句，`checkable` 不进 twin 的判据） · §5 的排序句从「W4 排在最后」改成「W4 在 W5 之前」并由 W5 收尾（与前面四波改名的文件不重叠，那一格读作一个面、一个提交） · §6 的指针补上它指向什么 —— 记录的标题不带总数、规模只由复算命令给出，标题行同受这条规则约束、是编排者回填的一项 · §2.2 的节标题跟上它自己的正文（`front-matter 与 charter 的活字节`），节首写明两批范围（类型行随 W1、路径行随 W3） | Claude Opus 5（docs-fix 轮） |
| v0.21 | 2026-12-08 | **撤回 v0.18–v0.20 引入的 §6**（评审轮 17 的四条 findings 全数采纳，裁定 17 无 `REJECTED`）：§6「写作面的产生规则」与 §5 的 W5 行整块撤出本相位，被撤的只是这两块的字节 —— 记录它们被加进来的 v0.18 · v0.19 · v0.20 三行原样放回本表（历史只增不改，§1.1）；一次撤回产生一行，不删除任何一行。§6 由归因读数触发（`docs/kairos/records/p56-review-rounds.md`），与改名的面不重叠，它花掉四轮规格评审 + 两轮计划而自身只有四个句子，且每修一处都要重新协调 charter 的注册行、波次表、验收行与两个写作节点的 twin 约束。§2.2 的节标题恢复成 `front-matter 与 charter 的活字节` 并在节首给出两批（类型相关八行随 W1 · `## File paths` 那一行随 W3）；`doc-type:` 的「两句」改成两句分居本节前后（值在本段之后、字面量在本节末尾）。本相位回到「只做改名」，交付物回到四项（五处消费面 · 类型词一个家 · 退役词一条探针 · 跨包 lockstep）；§6 的要求留在那份归因记录里，由下一个相位承载。那份记录首段的括注由编排者改成规则自陈、不再引已被撤掉的节号（charter 的 v6.2 行同批回填，两份都不在本相位的写面内）。 | Claude Opus 5（编排者） |
| v0.22 | 2026-12-08 | **计划线第四次回填**（`backfill-design`）：① §2.4 的 token 面从**九处**改成**十处** —— 补 `values.ts#compose` 里那一格键名（计划线在 W4 的步骤里已经这么算，规格漏了它，两份文档对「W4 收口时哪些字节算完成」给了两个集合）；② §2.2 的表加一行 `## Constraints` 的 `**本程序的来源**`（**同一行按句分属两波**：引用句留、活句改），并把「四行引用」的单位从**行**改成**引用句** —— 按行读与按句改在同一行上给出相反结论。 | Claude Opus 5（编排者） |
| v0.23 | 2026-12-08 | 评审轮 18 的三条 findings 全数采纳（裁定 18 无 `REJECTED`，0 blocker / 3 warn）：三条是同一个形状 —— v0.22 只改了验收行，而定义那个集合的其余各处留在改之前。① §2.4 的 token 面从**三处**改成**四处声明**（token 家族共十处）—— 补 `values.ts#compose` 里记帧的那一格键名，`线的一端在引擎，四处声明一起改` 与 `上面四处声明同批` 同批改口，§5 的 W4 格引擎侧括注补上它，并给这一面加一条判据（一个面的成员集不许有两处枚举 —— 本节是唯一的清单，别处引用它、不重列）；② §2.2 的引子与 §5 的 W1 格不再各自数行数（改成「表里 `## File paths` 之外的每一行随 W1」），§2.1 的「九行活字节」改成「那张表的活字节」，并把「表是唯一的成员清单、行数不许在别处重数」写进本节 —— 裁定 18 的落法要求两处改写成「九行 / 十行」，与它自己在同一句里立的「行数不许在别处重数」冲突，本版按后者落：数只在表上数一次；③ 验收里那十处的 seam 拆成两条 —— 九处（单元格 · 三处 `cell(...)` · 五处行内提示）住 `frame-assembly.test.ts`，composer 的那一格键名住 `dispatch.test.ts` 的 partition equality（它已经双向持有那条不变式，不新写第二条）。 | Claude Opus 5（docs-fix 轮） |
| v0.24 | 2026-12-08 | **分支评审回填**：§2 的消费面普查补**第六个面** —— `schema get phase-spec` 发布的骨架模式（`## Deviations` 表头 + 行锚点）随 W1 改口。§2.2 原先把它写成「唯一一份文档」，而它是引擎印给作者的**模板**；条件行的改名会让一份按旧表头写的 phase spec 从「不匹配」变成「不再被判」。 | Claude Opus 5（编排者） |
| v0.25 | 2026-12-08 | 评审轮 19 的两条 findings 全数采纳（裁定 19 无 `REJECTED`，1 blocker / 1 warn）：§2 的普查从「五个面收在四节里、那两处不改口」改成**六个面**（§2 开头 · §Design 的承接句 · 节标题不再数面），并写明 charter 的 `## Issue inventory` P56 行已随 v6.4 落地、`## Phase inventory` 的 P56 行与记录的 `## 五处消费面` 连标题带清单由编排者回填 —— 半句说五半句说六，收口者无从决定要不要写 charter 的下一行；第六个面的载体从「`schema get phase-spec` 发布的骨架模式」与「引擎印给作者的模板」改到真正的家：`registry.ts` 的 `## Deviations` 三元素，发布面是那个命令的 `--output json` 声明（`properties["Deviations columns"].pattern`），而 `--output skeleton` 不生成它（条件元素零槽位）—— 「发布」不等于「生成」；「行锚点」改成第三列的 cell 锚点。 | Claude Opus 5（docs-fix 轮） |
| v0.26 | 2026-12-08 | 评审轮 20 的两条 findings 全数采纳（裁定 20 无 `REJECTED`，0 blocker / 2 warn）：§2 的普查段把「六个面收在四节里」改成**四节与本节段首那一段**并逐节点名每节管哪个面（第六面没有 `####` 标题，因为它是发布契约、不是本仓的一份文档），§Design 的承接句同批改口；§2 的登记句把随第六面改口的东西写准 —— 是 `Deviations columns` 的 `valuePattern` 与第三列的 cell 锚点、行锚点 `Deviations row` 不动，并记下 charter 的 Issue 行在 v6.4 落地、v6.5（`6ac8c6a0`）把那半句改准，欠回填仍是另两处。 | Claude Opus 5（docs-fix 轮） |
| v0.27 | 2026-12-08 | **P56 闭合**：四波落地，三条收口命令全绿（`validate` exit 0 · `emit:check` fresh · `check:retired-words` 0）。四个消费面 + 第六个（发布契约）全部改口，122 行散文候选逐条判过，六条断言常驻。**规格线的终态**。 |
