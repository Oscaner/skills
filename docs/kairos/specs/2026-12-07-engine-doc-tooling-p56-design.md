---
title: P56 overall → charter 改名
doc-type: phase-spec
version: v0.1
date: 2026-12-07
slug: 2026-12-07-engine-doc-tooling-p56-design
program: 2026-10-10-engine-doc-tooling
author: Claude Opus 5（编排者 · 本文件由编排者在本会话内撰写）
---

## Design

这个相位删掉一个旧同义词。同一件事今天有两个名字：技能侧一律说 charter（`run-cdd-charter` · 节点名 · 散文），文档侧说 overall（`DocType` · `doc-type:` · `--type` · `docs/kairos/overalls/` · `INPUT_OVERALL`）。改名不造新词 —— 它让一个已经有两个名字的东西只剩一个。

范围是可量的，且**已经缩过一半**：登记体量是 157 文件 / 1490 处（`#583` 正文，2026-12-02 读数），而 charter v6.0 退役了五十五个相位的历史文档（`#629`），今天活面上的读数是 **68 文件 / 403 处**外加约 130 处内部标识符。本规格不写那份逐面读数 —— 它只有一个家，在 `docs/kairos/records/p56.md` 的 `## 量的读数`。

grilling 落了四裁，本规格逐条承接：**类型词在引擎里有六个手写的家**（§1.3 收敛为一个）；**退役词的家是一行记录**（§1.1–§1.2，同时喂 §2.1 的 did-you-mean 与 §3 的五条断言）；**`INPUT_OVERALL` 是 engine → kairos 的跨包传输词**（§2.4，不留 shim）；**验收面是派生集而非全文 grep**（§3.2，注释是散文）。

### 1. 一条记录，五个形态

#### 1.1 `RENAMED_TYPES` 是退役词唯一的手写处

退役词只写一次：`packages/cdd-engine/src/docs/identity/types.ts` 新增 `export const RENAMED_TYPES`，一行一条 `<退役词>: <现行词>`，紧邻 `DOC_TYPE_VALUES`。它是 `Readonly<Record<string, DocType>>`，键不在 `DocType` 里（退役词不是文档类型），值必须在 —— 一条把退役词映射到不存在的词，是编译错误。

这条记录只有一个读者面和两个消费者。读者面是 `--type` 的类型校验（`packages/cdd-engine/src/run/gate/refusal.ts` 的 `TARGET_TYPE_VALUES.includes` 分支）与 `schema get <type>` 的键表（`packages/cdd-engine/src/surface/commands/declare.ts#SCHEMA_TYPE_KEYS`）；消费者是 §2.1 的 did-you-mean 与 §3 的五条断言。**第一个相位结束之后它仍只有一行** —— 记录是**本程序**退役词的账，不是一份历史，下一条退役词出现时追加，与 charter 的 `## Change history` 同性质（追加，不改写）。

寿命定在这里，因为「一行记录」与「一份兼容面」在纸上分不开：记录**不承担读入**。`--type overall` 被拒（R12：不留别名），记录的用途是拒绝时**命名新词**，而不是让旧词继续工作。一个既不读入、也不改判的词条是提示，不是通道。

#### 1.2 五个形态由这一条记录派生

退役词在树上活成五个形态，每个形态一处 —— 五处各写一次就是五个家，所以五处的**内容**由这一行派生：

| 形态 | 派生 | 今天住哪 |
| --- | --- | --- |
| 单数词（CLI · `doc-type`） | 记录的值本身 | `types.ts#DOC_TYPE_VALUES` 与 `#TARGET_TYPE_VALUES` |
| 复数（目录根键） | 值 + `s` | `packages/cdd-engine/src/env/paths/doc-roots.ts#DOC_ROOT_KEYS` |
| 大写 token（派发输入） | `INPUT_` + 值的大写 | `packages/cdd-engine/src/run/dispatch/values.ts#PATH_CELLS` |
| 文件名后缀 | `-` + 值 + `.md` | 仓库里的文档文件名 |
| 目录段 | `docs/kairos/` + 复数 | `packages/cdd-engine/src/env/paths/doc-roots.ts#DOC_ROOT_SEGMENTS` |

这张表**只陈述派生规则**、不为某一套产物声明一次读数（每行的「今天住哪」是 pin 不是量），所以它不新增一个乘积 —— 与 §1.4 同性质。五行是划分不是重叠：同一形态在树上只有一个落点，同一个落点只承接一个形态。

派生只在**枚举**上成立，不在**字符串拼接**上成立：目录段的字面量仍是手写的 `"docs/kairos/charters"`（`DOC_ROOT_SEGMENTS` 的值不能从记录算出，因为它同时承载 `specs` 与 `plans` 两条无关的根），能派生的只有「该出现哪几个成员」这件事。把这两件事混成一个函数，会让一次改名去重写根表的形状。

#### 1.3 类型的家：元组当家，union 派生

类型词今天有**六个手写的家**，而它们的注释都自称单一来源：

```
types.ts        type DocType = "overall" | …            ① 手写 union
types.ts        DOC_TYPE_VALUES = ["overall", …]        ② 手写元组（as const satisfies）
doc-parse.ts    readonly docType: "overall"             ③ 字面类型
doc-parse.ts    docTypeName = "overall" as const        ④ 字面常量
doc-parse.ts    docType: "overall"（两处返回）          ⑤⑥ 字面值
registry.ts     overall: { docType: "overall", … }      ⑦ 键 + 字面值
```

改名能被抓住（元组里的退役词撞 union 报错），但「一个家」这个意图没达成 —— `satisfies readonly DocType[]` 抓得住**错成员**，抓不住**漏成员**：`readonly DocType[]` 接受任何长度的元组，union 加了成员而元组忘了加，编译通过。

所以形态翻转：**元组当家**。`DOC_TYPE_VALUES` 是唯一手写处，`export type DocType = (typeof DOC_TYPE_VALUES)[number]` 从它派生；`TARGET_TYPE_VALUES` 与 `TargetType` 同法；`DocType` 再从 `TargetType` 用 `Exclude<TargetType, "wave" | "branch">` 派生 —— 文档类型是目标类型的子集，这个包含关系写在类型里，不靠人记。exhaustiveness 由构造保证：漏一个成员是编译错误，不是一次静默的第二来源。

③④⑤⑥⑦ 是**同一个类型词的字面量**，收敛形态是「每一处都被编译器强制」：`docTypeName` 标注为 `DocType`，`OverallParsed.docType` 保持字面量（一次 parse 的类型是确定的，标注成 union 会把确定退化为任意），而它的值由 `registry.ts#declaredRegistries` 的键类型 `Record<DocType, …>` 强制 —— 漏改一处，`Record` 的键集与 `DocType` 不同，编译错误。`registry.ts` 的键 `overall` 与它内部的值同批改。

#### 1.4 `ReviewKind` 合并为 `TargetType` 的别名

`packages/cdd-engine/src/docs/judging/criteria.ts#ReviewKind` 与 `types.ts#TargetType` 是同一组六个词，两处手写、顺序不同：

```
TargetType  = "phase-spec" | "overall" | "plan" | "single-spec" | "wave" | "branch"
ReviewKind  = "wave" | "branch" | "plan" | "overall" | "single-spec" | "phase-spec"
```

同一个概念两处声明，改名时没有任何东西会提醒第二处 —— 与 §1.3 是同一个缺陷，只是小一号。合并为 `export type ReviewKind = TargetType;`。将来真要分裂（例如 `wave` 不参与评审）再抽一个 `Exclude`，而不是现在先预存两份。

#### 1.5 内部标识符跟改：保持词位的大小写替换

消费面之外，`overall` 还活成约 130 处内部标识符（`OVERALL` 常量 · `OverallParser` · `OverallParsed` · `OVERALL_FILLS` · `inputOverall` · `overallLink` · `#overallCrosslinks` · `overallElement` · 测试夹具的 `OVERALL_PATH` / `OVERALL_REL` / `OVERALL_TARGET` …）。它们**跟改**，规则是**保持词位的替换**：标识符里的 `overall` 按原大小写换成 `charter`（`Overall` → `Charter` · `OVERALL` → `CHARTER` · `overall` → `charter`），不重命名、不重排、不借机改词序。

理由是「两个词指一件事」长进内部名里，而内部名不在消费面（技能散文禁引内部名），所以它只能靠**机械替换**保持一个词 —— 一旦允许「顺便改得更准」，每一处都要一次判断，判断的产物是一个第三名字。替换的可判条件是 `grep -rn 'overall' packages/cdd-engine/src` 的残余只剩英文形容词（§4 的替换测试），不是一份逐处清单。

两条边界：

- **`NODE_CHARTER` · `charterSeat` · `#charterSeatOf` 已经在说 charter**（`packages/cdd-engine/src/run/index.ts`）—— 它们是替换的**目标态**，不是待改项；改完后同一个文件里不再有两个词。
- **carrier 名不迁移**：carrier 的文件名由类型词派生（`packages/cdd-engine/src/run/ledger/artifacts.ts#ArtifactIdentity#nameOf` 的 `rulings` 分支：`<stem>.c<cycle>.rulings.md`，`stem` 来自 `RoundIdentity.lineWordOf(type, key)`），改名后派生出新名；旧文件留在旧名下、不 `git mv`。

  理由不是「改名不彻底」，而是两条：
  - **没有在飞的 carrier 可迁**：改名只发生在派发之前，而派发的前置门是 `in-flight: free`（一次 `review` · `implement` · `fix` 占据了在飞记录时，引擎拒绝下一次派发）。既有 carrier 全部属于**已闭合**的相位，它们的轮次不会再被读。
  - **迁移是让历史假装自己是现在的词**：把一份已闭合轮次的证据改名成新词，与「历史只增不改」同源 —— 同一条理由也让 `CHANGELOG` 里的 `overall` 留着（§Constraints）。

  本条与 `carrierPathOf` 的两段解析一致，不是绕过它：`packages/cdd-engine/src/run/ledger/ledger.ts#Ledger#carrierPathOf` 先读轮次记录里**记下的** `carrierPath`（引擎自己从不写这个字段，它是子代理记自定义路径的口），否则按类型词探 `final` 再探 `draft`、找不到返回空串。所以一个 booked 轮次的 carrier 位置只有两种来源：记录里那句，或派生名 —— 两者都不因迁移而更稳，只会因迁移而与磁盘上的文件对不上。

### 2. 四个消费面

#### 2.1 CLI 词：`--type charter` 与它的 did-you-mean

`--type` 的取值集合从 `TARGET_TYPE_VALUES` 派生（`packages/cdd-engine/src/surface/commands/declare.ts` 用 `.filter` 去掉 `wave` 得 `--type` 词汇），所以改名本身只动 §1.3 的那一处；帮助文本按同一处重写。

拒绝面是**一个新的行为**：消费者升级后输 `--type overall`，引擎拒绝并**命名新词**（`unknown document type "overall" — did you mean "charter"?`）。提示的取值来自 `RENAMED_TYPES`（§1.1），不是硬编码字符串 —— 硬编码的提示是记录的第二份抄写。`schema get <type>` 走同一张表（`SCHEMA_TYPE_KEYS` 的键随 `RENAMED_TYPES` 改）。

`--type overalls`（复数笔误）**不**给提示：记录只收单数词，复数不是一条退役词，是一条拼写错误 —— 把两者混起来会让记录长成一张笔误表。

#### 2.2 front-matter `doc-type: charter`

`DocType` 的改名让仓库里每一份 `doc-type:` 必须同批改口，否则文档从 doc world 里静默消失（`docs/world.ts#scan` 把认不出的 `doc-type` 计入 discarded，不报错）。今天仓库有**一份**这样的文档 —— 本程序的 charter。它的 `doc-type: overall` 与 `DocType` 的改名在同一个提交里落地，因为分开落地的中间态是「charter 不在 doc world 里」，而那个态下 `cdd board` 会打印一行空 board 而不报错。

#### 2.3 目录根 `charters/` 与文件名后缀 `-charter.md`

`DOC_ROOT_KEYS` 的成员 `overalls` 与 `DOC_ROOT_SEGMENTS` 的值 `docs/kairos/overalls` 同批改为 `charters` / `docs/kairos/charters`；`roots.overalls` 的**属性名**随键改（读取点全部改口：`packages/cdd-engine/src/docs/world.ts`、`src/docs/judging/closure.ts`、`src/docs/judging/invariants.ts`、`src/docs/index.ts`、`src/bin.ts`）。目录用 `git mv` 移动，文件名后缀 `-overall.md` → `-charter.md` 同批。

后缀是可选项而不是身份项：文档身份住在 front-matter `slug:`（`2026-10-10-engine-doc-tooling`，不含 overall），路径是派生面。改的理由是**面的一致**而不是身份 —— 一个只认目录名的读者会以为 `*-overall.md` 里住着另一种文档。

#### 2.4 派发输入 `INPUT_CHARTER` 与布局键：跨包 lockstep

`INPUT_OVERALL` 是 engine 写进帧、kairos 从帧里读的**跨包传输词**（`packages/cdd-engine/src/run/dispatch/values.ts#PATH_CELLS` 的单元 + `packages/cdd-engine/src/surface/render/templates.ts` 的三处 `cell("INPUT_OVERALL", …)`），`DISPATCH.review` 的布局键 `overall`（`templates.ts#REVIEW_VARIANTS` 的 `row("overall", …)`）与之同批 —— P17 立的「改名要成对」，理由在这里才真正成立：一个叫 `INPUT_CHARTER` 的输入配一个叫 `overall` 的布局键，读者要判「这两个是不是同一件事」。

**不留 shim。** 两个包分开发布，新 engine + 旧 kairos 时帧里叫 `INPUT_CHARTER`，旧技能找 `INPUT_OVERALL` —— 它不会报错，会凭上下文猜。这是本相位唯一一条**静默失败**风险，处置是写死 lockstep 而不是发一版兼容读：

- `README.md` 的安装表与 `.changeset/README.md` 的发布约束各加一句：engine 与 kairos **必须同版本升级**（同一 Release PR 发布两个包）。
- 理由：一个既 reject 旧词、又在帧里发两份的引擎，是在用一个月的双写换一次升级 —— 而双写期间每个读帧的人都要判「该读哪一行」。R12 已裁不留别名；跨包不改变这条，只改变它的**举证责任**（写在安装表里，而不是留给消费者猜）。

### 3. 探针：`check:retired-words`

#### 3.1 五条断言全部读命名的派生源

新增 `scripts/run.ts check-retired-words` 子命令（同 `emit-check` · `version-sync` 的形态），挂进 `package.json#scripts.validate`，与 `check:no-bare-functions` 并列。五条断言，每条对 `RENAMED_TYPES` 的每一行成立：

| # | 断言 | 读的源 |
| --- | --- | --- |
| ① | 闭集不含退役词 | `types.ts#DOC_TYPE_VALUES` |
| ② | 目标闭集不含退役词 | `types.ts#TARGET_TYPE_VALUES` |
| ③ | 根键不含复数形 | `doc-roots.ts#DOC_ROOT_KEYS` |
| ④ | 输入单元表不含 `INPUT_<大写>` | `values.ts#PATH_CELLS` |
| ⑤ | 仓库里不存在 `*-<退役词>.md` | 文件系统（`docs/kairos/**` 与仓库根） |

五条都是**结构面**：一条断言问「这个命名的集合里有没有这个成员」，而不是「这段散文说得好不好」。谓词恒为「不含」，所以今天它绿（记录里没有退役词），下一个写 `overall` 的人让它红。**这条探针有一个守得住的红面**：把 `RENAMED_TYPES` 加一行 `plan: "spec"`，五条里 ① ② ⑤ 立刻红 —— 一条加得进去、红得起来的断言，不是一条「已经绿所以测不到东西」的断言。

#### 3.2 为什么不 grep 全文：注释是散文

「机械面零命中」是最自然的写法，也最假：`packages/cdd-engine/src/docs/judging/invariants.ts` 的注释里就有 `docs/kairos/…` 这类散文路径，`overall` 作为**英文形容词**（`overall approval`）在源码注释与技能散文里合法存在。一条 `grep -w overall` 扫 `.ts` 全文，红与绿都由散文决定 —— 正是 AGENTS.md 禁止的「用机械臂判语义」。

所以探针只读**命名的派生源**（§3.1 的表），不扫全文。残余的散文面由 §4 的替换测试逐句判，清单留记录 —— 一条**阅读程序**，不是一条脚本。

### 4. 散文面：替换测试

机械面（§1–§3）之外的 `overall` 逐句判，判据是**替换测试**：把 `overall` 换成 `charter`，这句话是否仍指同一件东西？

- **是** ⇒ 它是产品名（`the overall document` · `overall's Phase inventory`），改。
- **否** ⇒ 它是英文形容词（`overall approval` · `the overall shape`），留。

替换测试是判据，不是探针：它逐句读，没有自动面。清单（改了的句子 · 判为形容词而留下的句子 · 每条一句理由）住在 `docs/kairos/records/p56.md` 的 `## 散文残余`，因为「哪一句是产品名」这个问题在树上只有一个家 —— 写进技能散文的理由会污染消费者面（`packages/kairos/skills/**` 是 instruction document，不承载程序史）。

机械面与散文面的边界由**派生**给出，不由枚举给出：派生集是 §3.1 的五行，其余全部是散文。一条「禁词清单」永远漏掉「规格自己引用了那个词」这一类（P55 §2.8 的教训），派生集不会 —— 它的成员来自记录本身。

### 5. 波次：按面切，不按兼容切

四个波次，每波单独绿（`pnpm run validate` exit 0），一个提交只落一个面：

| 波 | 面 | 内容 |
| --- | --- | --- |
| W1 | 类型词 | §1.1 记录 · §1.3 元组当家 · §1.4 别名 · §1.5 内部标识符 · §2.2 仓库里那份文档的 front-matter · 全部编译点 |
| W2 | 技能散文 | §4 的替换测试逐句改，`cdd-docs-review` 的 `branches/overall.md` → `branches/charter.md` |
| W3 | 路径 | §2.3 目录根 + 属性名 + `git mv` 目录与文件名后缀 |
| W4 | 输入与生成面 | §2.1 §2.4 的 token 与布局键 · §3 探针 · 生成面重跑（`emit`）· README 家族 · `AGENTS.md` · `check:dist-smoke` 的 `schema get overall` |

W1 必须含全部编译点（闭集改名在类型系统里是「一次改全」）；W3 必须在 W1 之后（`doc-type` 先改，目录才不会在中间态里住着认不出的文档）。W4 排在最后因为它动的是**发布面**：`check:dist-smoke` 与 README 的锁步说明要与同一次发布对齐。

`check:dist-smoke`（`package.json#scripts.validate` 链上）今天两次调用 `schema get overall` —— 它是本相位**已经存在**的消费者视角黑盒臂：改名漏一处，它红。这条不需要新写，只需要跟着改。

### Acceptance criteria

- `types.ts#RENAMED_TYPES` — 一行 `overall: "charter"`，是退役词唯一的手写处；`--type overall` 被拒时提示的取值从它读出，不是硬编码字符串。
- `types.ts#DocType` — 从 `DOC_TYPE_VALUES` 派生（`(typeof …)[number]`），`DocType` 再从 `TargetType` 用 `Exclude` 派生；给 union 加一个成员而元组忘了加，编译报错（seam：`packages/cdd-engine/src/docs/identity/__tests__/identity.test.ts`）。
- `criteria.ts#ReviewKind` — 是 `TargetType` 的别名，不是第二份六词声明。
- `doc-roots.ts#DOC_ROOT_KEYS` — 成员 `charters`，`roots` 的属性名与全部读取点同批改口；`docs/kairos/charters/` 里的文件名后缀是 `-charter.md`。
- `values.ts#PATH_CELLS` — 单元 `INPUT_CHARTER`；`templates.ts#REVIEW_VARIANTS` 的布局键是 `charter`；两者在同一个提交里（seam：`packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts`）。
- `scripts/run.ts check-retired-words` — 五条断言各自读 §3.1 表里的命名源；给 `RENAMED_TYPES` 加一行 `plan: "spec"` 让 ① ② ⑤ 变红（seam：`scripts/__tests__/retired-words.test.ts`）。
- 内部标识符 — `grep -rn 'overall' packages/cdd-engine/src` 的残余只剩英文形容词（§1.5 的保持词位替换 + §4 的替换测试）。
- 仓库里的文档 `doc-type:` — 全树只剩 `charter`，`cdd board --spec docs/kairos/charters/*-charter.md` 打印 `overall` 行改名后的词（seam：`packages/cdd-engine/src/__tests__/smoke.integration.test.ts` 的黑盒派发）。
- `README.md` 与 `.changeset/README.md` — 各有一句写死 engine 与 kairos 必须同版本升级。
- 每一波结束时 `pnpm run validate` exit 0，且 `pnpm run emit:check` fresh。

## Rejected approaches

- **留一版别名**（`--type overall` 仍可读，下一个 minor 删）— 闭集 union 里两个词并存 = 两条代码路径永远维护，而本相位的存在理由正是「两个词指一件事」（R12）。别名服务的是我们自己的迁移，不是兼容。
- **只改文档侧**（目录与散文改，`doc-type: overall` 留）— 类型名与目录名分裂成两个词，比今天更差。
- **一次改全**（68 文件一个提交）— `pnpm run validate` 的红点无法定位到面；技能面是英文散文，机械替换会造出假句子。
- **union 当家 + `satisfies`**（今天的形状，只换字符串）— 本相位能被抓住，但「union 加成员、元组忘加」的洞留给下一相位（§1.3）。
- **`ReviewKind` 保持独立**— 同一组六个词两处手写，改名时没有任何东西提醒第二处（§1.4）。
- **跨包发一版兼容读**（帧里同时发 `INPUT_OVERALL` 与 `INPUT_CHARTER`）— 双写期间每个读帧的人都要判「该读哪一行」，且与 R12 的「不留别名」直接冲突（§2.4）。
- **探针 grep 全文**— 注释是散文，红绿由散文决定（§3.2）。
- **只留报告，不加探针**— 便宜，但下一个写 `overall` 的人没有任何东西提醒他；一条能红得起来的五断言探针比一份会腐烂的报告便宜。

## Constraints

- **级别 minor**（D74）：消费者可见的字节变化（`--type` 词 · `doc-type` 值 · 目录根 · 输入 token · board 行词）不是 major 的理由，major 只留给方法论变更。
- **消费者面 purity**：`packages/kairos/skills/**` 是 instruction document —— 不写程序史、不写相位号、不引引擎内部名（`RENAMED_TYPES` · `DOC_TYPE_VALUES` 这类名字留在本规格与计划的 `Files` 里）。技能说读者能观察到的性质。
- **一条规则一个家**：退役词只写在 `RENAMED_TYPES` 一处；逐面读数只写在 `docs/kairos/records/p56.md`；本规格引用它们，不重写。
- **历史只增不改**：`packages/cdd-engine/CHANGELOG.md` 与 `packages/kairos/CHANGELOG.md` 里的 `overall` 不改（66 处），它们是历史陈述。
- **发布 lockstep**：engine 与 kairos 同版本升级（§2.4），写进 README 安装表与 `.changeset/README.md` 的约束清单。
- **`.changeset/` 义务**：两个包各一条 changeset，级别 minor。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-07 | 初稿：四裁落地（元组当家 · `RENAMED_TYPES` 一行五形态 · 跨包 lockstep 无 shim · 派生集五条断言），四个消费面 + 内部标识符 + 探针，四波按面切 | Claude Opus 5（编排者） |
