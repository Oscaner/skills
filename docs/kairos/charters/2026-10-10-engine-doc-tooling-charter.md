---
title: 引擎文档工具（Engine Doc-Tooling）— Charter Spec
doc-type: charter
date: 2026-12-07
slug: 2026-10-10-engine-doc-tooling
author: "[human] · Claude Opus 5 (1M context)（kairos:cdd-design 元层裁定 → 独立整体注册 · v6.0 重写 · v6.1 同步 P56 范围）"
---

## Document scope

Charter only, zero implementation detail. 本程序收口引擎 doc 面的两个能力缺口 —— **裁判侧**（review face 的整体契约键：消费者第一次能对整体契约跑 `cdd review/fix --type charter`，零 phase-spec 误报）与**写作侧**（骨架生成：文档结构 by construction 保真，作者先 gen 后填）。两个缺口都已交付；本文件此后只作契约。

**Charter approval is not equivalent to any phase started（GATE）**——各 phase 串行执行，顺序 = **注册序，除依赖格明确写出重排者**：重排须由该相位的 `Dependency` 格写出理由。全部引擎改动实现于现行 `src/` 树。

**v6.0 是一次重写。** 此前五十五个相位的规格、计划与记录自本版起退役（它们全部已闭合；当时唯一的进行中相位是 P56，此后已闭合） —— 需要时从删除提交取（`git log --diff-filter=D -- docs/kairos`）。**退役的判据是「没有活读者」，不是「已经旧了」**：每一份被删文件的内容今天都在别处有家 —— 契约面在本文件，发布面在 `packages/kairos/skills/`，纪律面在 `AGENTS.md` 与 `.changeset/README.md`。一条判据同时也是删除的举证义务：**说不出「它里面哪一句话在别处找不到」的文件不删。**

**决策与纪律的活家是 `AGENTS.md` 与 `.changeset/README.md`**，本文件不另存一份。

**P57 注册后本程序多出第三个面：判定规则面的散文/结构边界。** 它不是新缺口，是裁判侧规则的收口 —— P56 之前的两条形门（`line-coordinate` · `live-arithmetic`）规训的是决策面句子的写法，本程序在裁判侧的一贯判据（结构可机制化 · 散文只可阅读）把它们判为越界。该面的范围见 Phase inventory P57。

## File paths

| Artifact | Path |
|---|---|
| Charter | `charters/2026-10-10-engine-doc-tooling-charter.md` |

相位 spec 与 plan 的文件名不由 `slug:` 推导，只有三条约定：茎随各自注册日取；spec 文件名以 `-design.md` 收尾，而 slug 已经带 `-design` 时文件名不再重复这一截；plan 用裸茎，不跟 slug 的后缀。反查是引擎的活——`cdd board --spec <path>` 摊开相位树（board 以 `--spec` / `--plan` 为入口，不吃位置参数），`schema get` 读声明面——两处都按 `slug:` 认身份：**文件名不是身份，判身份只读 `slug:`**。

## Program charter

### Goal

**① 消费者整体契约门禁。** doc-contract 的 docKey 推导从硬编码 `phaseSpec` 放开为与 validate 同源的推导（`*-charter.md → charter` · 其他 → phaseSpec），消费者首次可对整体契约跑评审与整改；kairos 的 charter 变体评审字面可满足，无需 skill 例外。

**② 写文档方案重设计。** 骨架从声明面派生：`schema get <phase-spec|charter|plan> --output skeleton <target>` 给出 YAML front-matter 头（`title` · `doc-type` · `date` · `slug` · `author`；phase-spec 另带 `program`，plan 另带 `base`）+ 标题树 + 表列头 + change-history 首行脚手架。编排器（cdd-spec-writer / cdd-plan 的 author 节点）**先 gen 后填**——`###`/`##` 层级的转写失误整类死亡，而 doc-contract 判定语义不变，仍是兜底终判。

**③ CLI 框架化收口。** commander 原生为基（CLI parse + help 渲染管线），CLI 面声明单源 `face/declare.ts`（数据驱动），行为面全保。

### Non-goals

- **不发布**：发布姿态与六条硬性接线约束住 `.changeset/README.md`。
- **文档类型与结构：闭集，闭集之外不发明。** 声明的类型集就是 `DOC_TYPE_VALUES`（`charter` · `plan` · `phase-spec` · `single-spec`）；结构由 `declare.ts` 登记表派生，`schema get --output skeleton` 只是它的投影，**不是 gate 豁免通道**。
- **引擎行为变化 = 能力面增量在册 + 七前提重构许可。** 七前提（含「不造轮子，优先第三方 pkg」）是本程序持有的属性，每个相位在设计会话重取同一组前提即成立；许可面 = 整 CLI/face 面（`face/cli.ts` + 组合根 + capsule + words + graph-view + host · 目录级重组 · OOP 统一零裸函数 · 死码/空壳清理 · 高内聚低耦合 · 最大精简）。**语义契约在任何重构下保**；**在册之外零意外行为变化**——错误消息 / 帮助形面 / usage 字节开放 commander 原生更替，这是 deliberate 的 pin 重锚，不是豁免。
- **不 retro-改消费者已发面。** 历史文档不回溯改写；判据是「这件事是否被某一个相位登记过」，不是「它写在哪一类文件里」——消费者可见的变更既发生在 author 节点的表述，也发生在引擎声明的表面上。

### Cross-cutting（程序级横切约束，先立后执行）

- **模板结构保真由构造保证**：骨架 = declare.ts 登记表派生（标题树 · 表列头 · 版本/change-history 脚手架——`###`/`##` 层级无转写席位）；编辑器在槽位填内容，不重排结构。
- **gate 零例外底线**：每条规则留成对夹具——**违规必报 · 邻居沉默**；零候选那一臂是生产者的义务，不是消费者的。生成物一致性只归 `emit:check`。
- **消费面先 gen 后填**：author 节点从「`--output json` 参考 + 手工转写」更新为「`--output skeleton` 骨架 + 就地填内容」；`--output json` 保留（声明参考面）。
- **语义契约**（任何重构下不变）：退出码 0/1/2（0 含 `--help`，`exitOverride` 归一）· CDD_BLOCKED stderr 通道 · 裸 `cdd` usage 退 2 · did-you-mean 三 ID 用例（命令树结构保真 · 零自定义 hint 码 —— 这条管的是**命令树层**的建议：候选集随出错的命令节点走、由 commander 自带）· `--help` 任意位置 · 领域 run 语义。
- **分级判收敛是方法论主轴**：有 blocker 就把线推回 fix 并重新评审 · 无 blocker 时以 `REVIEW_FIX` 收敛 · 全空即通过 · 连续八十个 blocker 周期触软上限交人裁定。此后任何相位**不得把下一跳改由 route kind 反推 / 漂移抢判 / 新分级信号决定**；**定级口径与分级计数是同一件事的两半**，改一半必须同批改另一半。
- **版本级以方法论契约为准**：CDD 流程语义不变时，即使消费面字节破坏（旗标 / 词表 / 字面重命名），changeset 也只发 **minor**；`major` 保留给方法论本身变化。破坏性字节仍须「pins 整体重锚 + 消费面同步」，与版本级是两件事。

## Issue inventory

> 历史登记随 v6.0 退役；新 issue 一行一条，只记身份与它指向的相位。

| # | Issue | 起因 |
|---|---|---|
| P57 | （#661） | **散文形机械门退役 · 坐标纪律回归评审面**：裁决把坐标的写作与分档从引擎规则面移出 —— 引擎只判骨架与模板面，散文语义由 `cdd-docs-review` 的阅读面判。判定规则面的散文/结构边界由此成为本程序的第三个面。 |
| P56 | （#583） | **overall → charter 改名**：同一件事今天有两个名字 —— 技能侧一律说 charter，文档侧说 overall（`DocType` · `doc-type:` · `--type` · `docs/kairos/overalls/` · `INPUT_OVERALL`）。这不是造新词，是**删掉一个旧同义词**。**五个消费面**同批改口；级别按 D74 仍判 minor。**v6.1 扩范围**（grilling 五裁）：类型词在引擎里有多个手写的家，收敛为「元组当家 + 编译器强制其余」；`ReviewKind` **派生自** `TargetType`（六个目标词收进五个评审类，`phase-spec` / `single-spec` → `spec`）；`INPUT_OVERALL` 是跨包传输词，不留 shim，engine 与 kairos 写死同版本升级。 |

## Phase inventory

> 此前五十五个相位已全部闭合，它们的规格、计划与记录随 v6.0 退役。两格写 `✔ Done（<文件名> · <日期>）`，注册文档的当前版本读它自己的 front-matter 或变更历史最新行——**格里不镜像版本**。

| # | Phase | Conclusion | Design spec | Implementation plan | Record | Dependency |
|---|---|---|---|---|---|---|
| P57 | 散文形机械门退役 · 坐标纪律回归评审面（两条形门 + 只为它们存在的 face map） | 已交付：五个面同批收口 —— ① 决策面句子的写法不再由任何引擎规则判（`line-coordinate` · `live-arithmetic` 连同 face map 整条 slice 退役）；② 丢掉的结构判决由一条纯结构 heading 规则接替；③ 四个从散文词推断判据的规则（依赖链读法 · 依赖格词表 · `Files` label 词表 · placeholder 豁免）改为词表进声明面、代码不留字面词；④ 坐标按动词与文档类型分档，判据留在评审的阅读面；⑤ 本程序契约面的两个预存红（change-history 七行缺 `author` 格 · Phase 的 Record 格非整格链接）同批恢复 —— 它们是本程序的契约面，评审 `#661` 的第 11 条要求登记先于实现。⑥ **骨架单语**：骨架与它的词表只有英文，系统不提供任何 locale 的识别或渲染路径 —— `Translator` · `LocalizedWord` · `localeRows` · `RowSource` 的 canonicalize 与 `JudgeContext#text` 一并退役，W5 期间落的五行语言别名随之撤出（W5 实现期的两条口头裁定，登记先于实现）。 | ✔ [design](docs/kairos/specs/2026-12-11-engine-doc-tooling-p57-design.md) | ✔ [plan](docs/kairos/plans/2026-12-11-engine-doc-tooling-p57.md) | [p57.md](docs/kairos/records/p57.md) | ‖（无硬依赖 —— P56 动类型词与路径根，本相位动判定规则面，两面不相交） |
| P56 | overall → charter 改名（词与路径同批 · 类型词一个家 · 跨包 lockstep） | 同一件事只剩一个名字 —— CLI 词、`doc-type` 闭集、目录根、文件名后缀与派发输入同批改口，内部标识符跟改，类型词从「六处手写」收敛为「元组当家」。 | ✔ [design](docs/kairos/specs/2026-12-07-engine-doc-tooling-p56-design.md) | ✔ [plan](docs/kairos/plans/2026-12-07-engine-doc-tooling-p56.md) | [p56.md](docs/kairos/records/p56.md) | ‖（无硬依赖 —— 历史面已随 v6.0 退役，改名只动活面） |

## Boundary rules

- 每 phase 完整 brainstorm → plan → dev 闭环；**serial-phase 硬门**：注册 phase 的 hard-dependency 前驱 Design spec ≠ Done → BLOCKED。
- **验证面的归属**：引擎的行为由夹具判，物料的状态由引擎判；测试里不出现手写的语料读数，生成物一致性只经 `emit:check`。规定本体住 `AGENTS.md`，此处只留指针。
- **边界的划法**：按消费者划，不按路径划 —— 退役面只有 `docs/kairos/**`；保留面是消费者拿到的字节：README family · `AGENTS.md` · `marketplace/source.json` · `packages/kairos/skills/` 与其探针 · 生成物。规范本体住 `AGENTS.md`。
- **相位开工的两件初始化**：特性分支（`feat/<phase>`）与 `base.json`（`cdd base set --source plan-field`）。两者缺任一，`--type wave` 与 `--type branch` 的派发都以 `BASE_BRANCH · empty-value` 拒绝——`develop` 上直接开工因此不可行。
- **引擎命令是状态机，不是开关**：`--cutover` 只在 stale holder 或 `drift ∧ pending-fix` 时有效；`--dry-run` 预览下一步派发，判的与真派发是同一套门，只是不写、不占轮次；`implement --tasks` 是波次事务，波未闭合不能回补。三条都曾按「选项」误用并各付一次拒绝。
- **回填纪律**：需求变更在 phase 中发生时，受影响 phase 的 Conclusion / Record / Dependency 三格随同一次写入同步；回填是独立改动（单独提交），不与实现混在一个提交里。

## Constraints

- **本程序的来源**：自「依赖升级与 src 更名」程序拆出，承接其 **P4（review-face overall 键）** 与写文档方案重设计——同属引擎 doc-tooling 能力面（裁判侧缺口：引擎判不了 charter · 写侧缺口：引擎不给写作结构）。
- **语言纪律**：内部 `docs/kairos/**` 中文；消费面 `packages/kairos/skills/**` 与生成的骨架英文主源，无中文镜像。
- **CLI 面的例外面按声明面读**：命令清单读 `src/surface/commands/declare.ts#CLI_COMMANDS`（声明序，含 `check`），运行时依赖读 `package.json#dependencies`——本文件不手写清单也不手写计数。
- **文档身份的判法**：`slug:` 是唯一身份；`doc-type` 是闭集的成员；路径是派生面。三者不一时，以 `slug:` 与 `doc-type` 为准。

## Maintenance

- 三表随每 phase 回填：Issue inventory（新增 anchor 注册）· Phase inventory（design / plan 列状态 + 依赖格）· Change history（版本行逐 phase 追加）。
- **Charter only**——无任务清单；phase 细节归 phase spec；策略转向立即回填本 charter 后再议实现。
- 本程序为引擎 doc 工具面；实施期发现相邻缺口（例如 fill 阶段的结构校验、骨架进可写面），同样回填追加。
- **历史只增不改**：切过 v6.0 的线不再回头补记录——退役的文档从 git 取，不重建第二份。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v6.0 | 2026-12-07 | **重写**：活契约留下，历史退役 —— 五十五个相位的规格、计划与记录（155 份决策记录 · 108 份规格与计划 · 382 行变更历史）一并删除，可从删除提交取。判据是「没有活读者」：每一份的内容今天都在本文件的契约节、`packages/kairos/skills/` 的发布面，或 `AGENTS.md` / `.changeset/README.md` 的纪律面。此前五十五个相位的交付内容（整体契约键 · 骨架生成 · CLI 框架化 · 以及此后各相位在评审面、派发面、账本面、board 面逐批收口的纪律）由 `packages/kairos/skills/**` 与 `packages/cdd-engine/**` 的现行字节承担。 | [human] · Claude Opus 5（v6.0 重写 · 2026-12-07） |
| v6.1 | 2026-12-07 | **P56 范围同步**（grilling 三裁落地）：类型词在引擎里有六个手写的家（`DocType` union · `DOC_TYPE_VALUES` · `OverallParsed.docType` · `docTypeName` · `parse` 两处 · `registry` 键）⇒ 收敛为元组当家（`type DocType = (typeof DOC_TYPE_VALUES)[number]`，`satisfies` 抓得住错成员、抓不住漏成员）；`ReviewKind` 与 `TargetType` 是同一组六个词、两处手写 ⇒ 合并为别名；退役词的家是一行 `RENAMED_TYPES = { overall: "charter" }`，同时喂 CLI 的 did-you-mean 与 `check:retired-words` 的六条派生断言（五条读各形态的命名源，第六条读代码 token 层）（闭集值 ×2 · 目录根 · 输入 token · 文件名后缀）；`INPUT_OVERALL` → `INPUT_CHARTER` 是 engine → kairos 的跨包传输词，不留 shim，两个包写死同版本升级。 | 编排者（P56） |
| v6.2 | 2026-12-08 | **P56 第三次扩范围**：规格 v0.18 的 §6 把**写作面的产生规则**排进本相位（两个写作节点各一句 `Produce before you assert` + 两处从句 + claims census），Issue 行的起因与 Phase 行的范围同批补上，`## Document scope` 声明这第三项。它不是改名的一部分 —— 本相位的 findings 全部命令可证，缺的从来是「断言怎么产生」。 | 编排者（P56） |
| v6.3 | 2026-12-08 | **撤回 v6.2 的第三项**：P56 的写作面产生规则整块撤出，注册行回到四项（五处消费面 · 类型词一个家 · 退役词一条探针 · 跨包 lockstep）。它由归因读数触发、与改名的面不重叠，四轮规格加两轮计划之后仍未收口。要求与去向见 `docs/kairos/records/p56-review-rounds.md` 与规格 v0.20 行。 | 编排者（P56） |
| v6.4 | 2026-12-08 | **P56 的第六个消费面**：`schema get phase-spec --output json` 的 `Deviations columns` 声明面（`valuePattern` · 行锚点）随 W1 改口。Issue 行与本行的「五处」改成「六处」—— 它是本程序第一条**发布契约**级的面（不是本仓的文档，是引擎印给作者的模板）。 | 编排者（P56） |
| v6.5 | 2026-12-08 | **v6.4 的那半句改准**：随第六面改口的是 `Deviations columns` 的 `valuePattern` 与**第三列的 cell 锚点**，**不是行锚点** —— `Deviations row` 的 pattern 不含类型词，不随这一面动。 | 编排者（P56） |
| v6.6 | 2026-12-08 | **P56 闭合**：四波全部落地（W1 类型词 · W2 散文本面 · W3 路径根 · W4 token 与探针），`validate` exit 0 · `emit:check` fresh · `check:retired-words` 0；规格 20 轮评审 / 112 findings · 计划 18 轮 / 105 findings · 波与分支 9 轮 / 22 findings，**rejected 4（全部因 §6 撤回）**。Phase 行的三格指向交付物。 | 编排者（P56） |
| v6.7 | 2026-12-08 | **撤回第六个面**：`schema get phase-spec --output json` 的 `Deviations columns` 声明面不再单列 —— 它随类型词一起改口是**必然**的（它印的就是那个词），单列它等于在注册面上为退役词再立一行。P56 回到**五个消费面**。 | 编排者（P56） |
| v6.8 | 2026-12-08 | **撤回探针与提示的登记**：`## Issue inventory` 与 `## Phase inventory` 的 P56 行去掉 `RENAMED_TYPES` / `check:retired-words` / did-you-mean 的登记，`### Cross-cutting` 的语义契约括注去掉「取值级提示」那半句 —— 三处都登记一件已被 T5 删掉的交付物（`0bad73da`）。P56 的结论句改为由三格 ✔ 承载。 | Claude Opus 5（编排者） |
| v6.9 | 2026-12-08 | **P56 闭合**：探针与提示的退役随 W5 落地（`0bad73da`），`validate` exit 0 · `emit:check` fresh；P56 的结论由三格 ✔ 承载，活面不再引用被撤回的交付物。 | Claude Opus 5（编排者） |
| v6.10 | 2026-12-11 | **P57 注册**：`#661` 的裁定（三条讨论轮 + 共识评论）登记为本程序第三面 —— 引擎退役 `path:firstLine-lastLine` 的机械判定（两条形门 + `FaceMap`/`DOC_FACES`/`ProseWalk` 整条 slice + pins），坐标的写作与分档纪律回归 `cdd-docs-review` 的阅读面。`## Document scope` 同批补第三面的由来，`## Issue inventory` 与 `## Phase inventory` 各加一行。 | 编排者（cdd-design） |
| v6.11 | 2026-12-11 | **P57 范围扩到全量（grilling 裁「不留已知债务」）**：`#661` 正文 §Proposed migration 余下四条并入本相位 —— `crosslink` 的 DependsOn 数字扫描（与 `TaskBlocks.dependsOnOf` 一表面两读者）· `dependency-cell-grammar` 的代码内英文 class · `single-create` 的 label 字面词表（`add`/`新建`/`修改`/`modified`）· `isPlaceholder` 的字面词豁免。四者收敛为一条不变式：**词表进声明面，代码不留字面词**。Phase 行的 Conclusion 改为四面对照。 | 编排者（cdd-design） |
| v6.12 | 2026-12-11 | **P57 补登第五面**：规格评审第 1 轮的第 11 条指出，本相位被要求恢复本契约面的两类预存红，但 P57 行与 v6.10/v6.11 只登记了四面 —— 登记与规格不同源。补登 ⑤：`change-history` 七行补第四格 `author`、Phase 的 Record 格写整格链接（`✔ ` 属于 Design spec 与 plan 两格）。登记先于实现，规格的 Constraints 行指本行。 | 编排者（cdd-spec-writer） |
| v6.13 | 2026-12-11 | **P57 补登第六面（骨架单语）**：W5 实现期间的两条口头裁定 —— 骨架按英文主语言判、`Translator` 整删 —— 把「系统不提供 locale 识别或渲染路径」登记为本相位的第六个面：`Translator` · `LocalizedWord` · `localeRows` · `RowSource` 的 canonicalize · `JudgeContext#text` 退役，W5 落的五行语言别名撤出词表。规格回填在 `v0.14`，计划追加 T8。 | 编排者（cdd-dev） |
| v6.14 | 2026-12-11 | **P57 闭合**：八波全部 ✔（引擎侧净删两条款式门与承载它们的整条 slice、新增一条结构规则与两组声明行；消费面四份 branch 各写本类型分档；骨架单语把那条约 120 行的 locale 通路整类退役），分支 2 轮评审已闭。`pnpm run validate` exit 0 · `emit:check` fresh · 本文件自身的 `check --spec` exit 0；Phase 行的三格指向交付物，交付记录与六处差异见 `docs/kairos/records/p57.md`。 | 编排者（cdd-close） |
