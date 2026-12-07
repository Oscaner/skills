---
title: '完整性与严重度的边界（P55 实施计划）'
doc-type: plan
date: 2026-12-07
slug: 2026-12-06-engine-doc-tooling-p55-design
base: develop
---

## Constraints

- 随包正文（`packages/kairos/skills/**`）英文为主，零引擎内部名 —— `grep-sweep-regression` 的既有臂钉着三种内部名形状（source path · registry name · member marker）。零规格小节号（`§N`）**没有臂**：它是阅读义务，落进正文的句子只写可观察的事，评审读它，不写成「已有臂守着」。
- 判据只住规格；章程、记录与技能正文里的摘要只指向，不转述（规格 §2.10）。
- 本相位唯一一处引擎改动面：轮的上下文 `CYCLE` 一格（四个布局各一行）+ 每一条 band 的固定文本三句（三条 work shell 与 `REVIEW_FRAME`）+ `PROMPT_VERSION` + `BAND_CONTRACT_SEALS` 摘要 + 一处改动面的一条臂（同一夹具里连派两次读 `CYCLE` 的差 · 同一行换一个 op 的第一次派发读出 `1`，并读四个布局各印这一格）；判据表（`docs/judging/criteria.ts`）、骨架元素、契约面、派发前那道门一字不动（规格 §5.3）。
- 不新增技能小节：义务写进既有节点的 `Do` / `Exit` 与既有 bullet；`branches/*.md` 的 `^### ` 行集合不变。
- 每条臂的红面必须「今天绿、坏则红」；一条臂能用手工字面量满足时它没在测那个机制。

### Task 1: 引擎 · 轮的上下文新增 CYCLE 一格

#### Objective
轮的上下文新增一格 `CYCLE`，值取账本本轮的 `cycle`（按 op 计），四个 round-context 布局（`IMPLEMENT_CONTEXT` · `FIX_CONTEXT` · `DOCS_FIX_CONTEXT` · `REVIEW_CONTEXT`）各印它；每一条 band 的固定文本加三句纪律（三条 work shell 各一次、六条 review band 共用的 `REVIEW_FRAME` 一次）；`PROMPT_VERSION` 随文本抬一次，并同批更新守着 band 契约的摘要。

#### Files
packages/cdd-engine/src/run/dispatch/values.ts · packages/cdd-engine/src/surface/render/templates.ts · packages/cdd-engine/src/surface/render/__tests__/render.test.ts · packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts

规格 §5.3 点名的引擎改动面是 `values.ts` · `templates.ts` · `render.test.ts`（封条）与 `dispatch.test.ts`（那一条臂）—— 最后这一处归 Task 7，本任务的 `Files` 与 Task 7 的 `Files` 合起来覆盖相位收口时 `git diff --name-only a4016047..HEAD -- packages/cdd-engine/src` 的每一行。`frame-assembly.test.ts` 不在 §5.3 的枚举里，也不改 band 的字节：它是 §2.7 的同批改既有臂 —— 新的 `fixed` 字节让那条 `expands every clause partial the shells name, and ships none of the spellings` 必须与它同批重读，省掉它那条臂就拿着旧读数判新字节。

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §2.11 — 轮的上下文新增一格，值等于本轮的 `cycle`（账本 `run/ledger/identity.ts#RoundIdentity` 已有的字段，按 op 逐轮递增），不引入新字段
- 规格 §2.11 — 格名取账本字段名本身；一个词只留一种用法
- 规格 §2.11 — 四个 round-context 布局（`IMPLEMENT_CONTEXT` · `FIX_CONTEXT` · `DOCS_FIX_CONTEXT` · `REVIEW_CONTEXT`）各印这一格；纪律第 ① 句按 op 措辞
- 规格 §2.11 — 每一条 band 的固定文本三句（三条 work shell 各一次、六条 review band 共用的 `REVIEW_FRAME` 一次）：① 本线本 op 的第 N 轮 / ② 前序载体在 `WORKSPACE_DIR` 下可自行读（上下文，不是输入契约）/ ③ 一条前序 `rejected` 是先例不是命令：**可以重新提出**，但**必须写出这一次与那次处置的差**；前序判过、本版未改且未被改动波及的字节不必再判一遍 —— ③ 的每一段都写进同一条子句，缺「写出差」那一段即将一个 `rejected` 原样再提一遍
- 规格 §5.3 — 唯一一处引擎改动；判据表 / 骨架 / 契约 / 派发前那道门一字不动
- 规格 §5.3 — 抬版本 = 版本常量 + `BAND_CONTRACT_SEALS` 摘要两处同批
- 规格 验收「§2.11 的 CYCLE 格与它的臂」

**树上符号（不进入 `U`）**
`values.ts#PLAIN_CELLS` · `values.ts#DispatchValues.compose` · `templates.ts#CLAUSES` · `templates.ts#MODE_SHELLS` · `templates.ts#REVIEW_FRAME` · `templates.ts#IMPLEMENT_CONTEXT` · `templates.ts#FIX_CONTEXT` · `templates.ts#DOCS_FIX_CONTEXT` · `templates.ts#REVIEW_CONTEXT` · `templates.ts#PROMPT_VERSION` · `render.test.ts#BAND_CONTRACT_SEALS` · `render.test.ts#bandContractDigest`

`templates.ts#CLAUSES` 的不变式：跨 band 共用的句子只写一次，各 shell 与 frame 用 `{{> cl:…}}` 引用它，同一句不会在两个 band 之间分叉。`dispatch.test.ts` 的 `declares every record cell a basis — the roster and the record are one set` 与本任务的写面无关，本任务只读它（那是名册与赋值成对的那条既有臂）。

#### Produces
`PLAIN_CELLS` 多一个裸名 `CYCLE`、`compose` 一行按账本赋值；四个布局各多一行 `CYCLE`；三句纪律进 `CLAUSES` 各一条，第 ① 句的拼写带 `{{CYCLE}}` 槽（句子自己读出轮次，四处只引用、不重写这三句），三条 work shell 与 `REVIEW_FRAME` 各加**一条**以 `- ` 开头的引用行、那一行引用这三句（形如 `- {{> cl:<key-1>}} · {{> cl:<key-2>}} · {{> cl:<key-3>}}`，四处引用、三条拼写）；`PROMPT_VERSION` 抬一次；`BAND_CONTRACT_SEALS` 的旧行换成新版本一行（旧行删除，名册只剩一行）；`render.test.ts` 的两条既有臂同批更新读数 —— review band 的行数臂（`renders each review band at its pinned line count with the five obligations intact` 的 counts 表）与封条臂（`seals each band contract's bytes to the version that declares it`）；`frame-assembly.test.ts` 的 `expands every clause partial the shells name, and ships none of the spellings` 同批更新读数 —— shell 点名的每一句先按同一趟 `{{> cl:…}}` / `{{TOKEN}}` 替换展开，再判存在一条以 `- ` 开头、含它点名的各句渲染文本的行（带槽的句子只有展开后才等于渲染结果，一条引用行里的第二、第三句不再各自带 `- `）。

#### Steps
- 在 `PLAIN_CELLS` 加裸名并让 `compose` 按本轮 `cycle` 赋值 — checkable: `grep -c '"CYCLE"' packages/cdd-engine/src/run/dispatch/values.ts` 命中，且 `pnpm -C packages/cdd-engine exec vitest run src/run/dispatch/__tests__/dispatch.test.ts` 绿（失败形状：零命中即名册未落；名册落了而 `compose` 的赋值没落时 grep 照样命中，红的是同一命令里 `declares every record cell a basis — the roster and the record are one set` 那条臂 —— 它比对 `Object.keys(values)` 与 `PATH_CELLS` 并上 `PLAIN_CELLS` 的集合，所以 grep 只判名册那一半，不能当这一对的判据）
- 四个布局各加一行 `cell("CYCLE")` — checkable: `pnpm -C packages/cdd-engine exec vitest run src/surface/render/__tests__/render.test.ts`（失败形状：这一格进的是 `layout`，而 `layout` 是摘要的输入之一（`bandContractDigest()` 取 `parts.layout`），所以本步的红面是封条臂 `seals each band contract's bytes to the version that declares it` —— 布局改了而封条没同批重封时它红；行数臂在这一步不动，`#band` 只拼 `fixed` 与 `returning`，band 里没有布局；四个布局的在场今天没有任何臂读它，那一半属 Task 7 那一条臂，所以三个布局落了而第四个没落时本任务的 checkable 全绿）
- 三句纪律进 `CLAUSES` 各一条（第 ① 句带 `{{CYCLE}}` 槽），三条 work shell 与 `REVIEW_FRAME` 各加**一条**以 `- ` 开头的行引用这三句（形如 `- {{> cl:<key-1>}} · {{> cl:<key-2>}} · {{> cl:<key-3>}}`，四处引用、三条拼写）：引用是一整行、句首 `- `，不写成散文段里的一句 — checkable: 同一命令 `pnpm -C packages/cdd-engine exec vitest run src/surface/render/__tests__/render.test.ts`，且在包内跑 `pnpm -C packages/cdd-engine exec vitest run src/run/dispatch/__tests__/frame-assembly.test.ts`，那条 `expands every clause partial the shells name, and ships none of the spellings` 绿（失败形状：字节动了而读数没同批更新时 render 一侧红 —— 行数臂数 review band 的行数，封条臂比对 `bandContractDigest()` 与 `BAND_CONTRACT_SEALS`；两条臂都只在「字节与读数不同批」时红，所以它们守的是同批；引用的形状由 `frame-assembly.test.ts` 那条子句覆盖臂判 —— 它先按同一趟替换把 shell 点名的每一句展开，再断言存在一条以 `- ` 开头、含它点名的各句的行，所以引用写成散文段里的一句即红，而带槽的句子不展开就在这条臂上恒红（读数同批展开是本步的一半）；三句在不在由 Acceptance 逐句读）
- 抬 `PROMPT_VERSION` 并把 `BAND_CONTRACT_SEALS` 里旧版本那一行换成新版本一行（旧行删除，不与新行并排）— checkable: 同一命令（失败形状：名册的键集不等于当版版本时红 —— 旧行留着即报一条陈旧封条与新版本并排）

#### Acceptance
- 四个布局（`IMPLEMENT_CONTEXT` · `FIX_CONTEXT` · `DOCS_FIX_CONTEXT` · `REVIEW_CONTEXT`）的提示里各出现一次 `CYCLE`，值为本轮 `cycle`
- 三条 work band（`implement` · `fix` · `docs-fix`）的 shell 与六条 review band 共用的 `REVIEW_FRAME`，固定文本各带三句；第 ① 句按 op 生效、在各 band 逐字节相同
- 第 ② 句在每一条 band 里把前序载体说成 `WORKSPACE_DIR` 下可自行读的**上下文**，并写明它不是本轮的输入契约（本轮要读什么仍只由轮的上下文指定）
- 第 ③ 句在每一条 band 里逐段说全：前序 `rejected` 是先例不是命令 · 可以重新提出 · 必须写出这一次与那次处置的差 · 前序判过、本版未改且未被改动波及的字节不必再判一遍；「必须写出差」那一段缺席即那条纪律少一段
- 三句纪律各只在 `CLAUSES` 写一次（三条拼写，第 ① 句带 `{{CYCLE}}` 槽），四条固定文本各带一条以 `- ` 开头的引用行、那一行引用这三句（四处引用）；把同一句铺成四份手写即与 `CLAUSES` 的不变式相悖
- 任务级读数：`git diff --name-only HEAD -- packages/cdd-engine/src` 列出的每一行都落在本任务的 `Files` 里 —— 这一句只在本任务收口时读一次，读的是本任务自己的差。相位级的那句断言（整个相位的引擎改动面 = 本任务 `Files` 与 Task 7 的 `dispatch.test.ts`，判据表 `docs/judging/criteria.ts` · 骨架元素 · 契约面 · 派发前那道门 `run/gate/preflight.ts#PRE_FLIGHT_GATE_NAMES` 都不在其中）不在本行 —— 本任务关不上它：`dispatch.test.ts` 今天不属本任务的 `Files`，相位收口时同一命令必然带上它，写在这里就是一条在本任务收口即红的读数，由 Task 8 的 `Acceptance` 在相位收口时读；`PROMPT_VERSION` 与摘要同批一致，`BAND_CONTRACT_SEALS` 只剩新版本一行（旧行删除，不是并列）；`render.test.ts` 的行数臂与封条臂、`frame-assembly.test.ts` 的子句覆盖臂同批更新且绿

#### DependsOn
none

### Task 2: 文档面入口 · 两级校准与同批断言

#### Objective
`cdd-docs-review` 入口的分档判据换成「会不会改变行动者要做什么」的两个等级（英文），并在同批改 `self-review-obligations.test.ts` 的 `CALIBRATION_PARTS`（三句退、三句进）与同文件里的三条断言（两条新增 + 一条同批改指）。

#### Files
packages/kairos/skills/cdd-docs-review/SKILL.md · packages/kairos/tests/self-review-obligations.test.ts

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §4.1 — blocker = 行动者跟着这份文档走，要做的事因此分叉（两个合格的实施者必须分歧，而分歧在文档治理的产物里没有一处能写下来），或他要遵循的规则本身自相矛盾、他无法判断哪一半算；warn = 他只信错了一件事（证据面：读数 · 枚举 · 引用的数字），或文档留了一个选择而他能把选的写进它治理的那个产物
- 规格 §4.1 — 入口那一段的三句英文逐字（引号内的字节就是验收读的字节，不另写措辞）：判据句 `The criterion is therefore whether the finding changes what the person acting on this document has to do:`；blocker 句 "`blocker` — it does: that person would have to build something different, or could not tell which half of a self-contradicting rule applies, and this round can say which."；warn 句 "`warn` — it does not: only what a reader believes is wrong, or the document leaves a choice that person can write into the artefact it governs."（两条等级 bullet 的 `- ` 前缀属同一条字节）
- 规格 §4.1 — `CALIBRATION_PARTS` 的三条新 fragment 是上面三句的子串，逐字：`changes what the person acting on this document has to do` · `would have to build something different` · `only what a reader believes is wrong`
- 规格 §4.1 — 退役与断言：入口那一段的三句旧 fragment 零出现、分界句恰好出现一次，两条断言与 `CALIBRATION_PARTS` 的修改落在同一个既有测试文件里（§2.5 / §2.7）
- 规格 §4.1 — 第三条既有断言也在退役清单里：同一测试文件断言 `SEVERITY_RUBRIC` 不含被换掉的框架句 `changes what the next person decides`，同批改指新分界句的片段 —— 旧句退役后它留在旧字节上，就再也红不了它命名的那条违规（代码面的判据表取了文档面的判据）
- 规格 §4.2 — 形状只在入口写一次；四个分支的行动者句零改动
- 规格 §4.3 — 轮次不是任何一条判据的输入（入口这一段不改写它，禁令的作用域另落）
- 规格 验收「§4 严重度的形状」

**树上符号（不进入 `U`）**
`self-review-obligations.test.ts#CALIBRATION_PARTS` · `#CALIBRATION_HEAD`

#### Produces
入口的 calibration 块换成两等级：分界句与两条等级 bullet 逐字携带规格 §4.1 的三句英文（判据句 · blocker 句 · warn 句），不另写措辞；`CALIBRATION_PARTS` 三条旧 fragment 换成三条新 fragment，三条都是那三句的子串（分界句 · blocker 句 · warn 句各取一段）；同一个测试文件里写两条断言：三句旧句在 `packages/kairos/skills/cdd-docs-review/SKILL.md` 零出现、分界句在同一文件恰好出现一次；并把 `is a different set from the engine's rubric` 那一条断言（`SEVERITY_RUBRIC` 不含旧框架句）同批改指新分界句的片段。

#### Steps
- 重写入口的分档句：判据句与两条等级 bullet 按规格 §4.1 的字节逐字落（英文，不带引擎名与符号名） — checkable: `pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts`，且 `grep -c "The criterion is therefore whether the finding changes what the person acting on this document has to do" packages/kairos/skills/cdd-docs-review/SKILL.md` 恰好为一（失败形状：`CALIBRATION_PARTS` 未同批改时红；判据句与规格的字节不等时 `CALIBRATION_PARTS` 里对应那条子串找不回它，臂红）
- 同批换 `CALIBRATION_PARTS` 的三条 fragment（三条各是规格那三句的子串，逐字）— checkable: 同一命令转绿
- 写两条断言（三句旧句零出现、分界句恰好一次） — checkable: 同一命令（失败形状：旧句留着、或分界句缺席时红）
- 同批把 `is a different set from the engine's rubric` 那一条断言改指新分界句的片段 — checkable: 同一命令（失败形状：断言仍钉在旧框架句上时，把新分界句植入 `SEVERITY_RUBRIC` 不再让该臂红）
- 确认四个分支的行动者句未被改动 — checkable: 四个分支文件逐个 `grep -c 'the person acting on this document' packages/kairos/skills/cdd-docs-review/branches/<file>.md` 各为一，且 `git diff -U0 -- packages/kairos/skills/cdd-docs-review/branches | grep -c 'the person acting on this document'` 为零（失败形状：任一份缺那句、或多出一处即红 —— 主语是四句本身，不是整个目录不变；本相位的改动落到那四行任一行，第二个 grep 即非零）

#### Acceptance
- 两等级各一句、各一次，且能被「会不会改变行动者要做什么」判定
- 入口的 calibration 块逐字携带规格 §4.1 的三句英文（判据句 · blocker 句 · warn 句），不另写措辞；`CALIBRATION_PARTS` 的三条新 fragment 各是这三句的子串（`changes what the person acting on this document has to do` · `would have to build something different` · `only what a reader believes is wrong`），不是计划自造的短语
- 三句旧句在入口零出现；新分界句在入口恰好出现一次；`is a different set from the engine's rubric` 那条断言改指新分界句的片段（两张表仍是两套判据）；四条行动者句零改动

#### DependsOn
none

### Task 3: 作者面 · Ruling Landing · 矩阵句 · pin 规则与摘要指针

#### Objective
三份编排技能的 `Ruling Landing` 各在三行已对的后缀半句之后追加一句（§5.2 的两半：`none` 就是没有、名字不对的同族文件不是输入），既有的「照 `next:` 印出的路径逐字复制，不推导」那半句一字不改、现有句子不重写；`cdd-spec-writer` 的 `author-spec` 在 `Do` 正文加一句英文矩阵句（六件事，不是新开一条 claim-shape bullet）；两份作者技能的 `pin` bullet 收成一条覆盖三个情形的规则（pin 的两种写法 · 闭集指到声明处 · 先决条件指访问器）；两份作者技能各在 `Do` 正文加一句摘要只指向，落在 claim-shape 三行之外（`narrative` 那一行被 twin 臂钉成两节点逐字节相同，改一侧即红）；两份作者技能的 `self-review` 机械尾改准（禁的是未替换的骨架槽，不是散文里的占位符）。

#### Files
packages/kairos/skills/cdd-spec-writer/SKILL.md · packages/kairos/skills/cdd-plan/SKILL.md · packages/kairos/skills/cdd-dev/SKILL.md

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §1.1 — 落点是一句英文，主语与条件写在同一句里（`In a phase-spec or an overall document, every section that defines a product`）；六件事逐项落：表（一块板的一个档一张表）· 行（行是行族）· 列（这块板声明的数据列）· 列的类（`measurement` · `identity` · `narrative` 三类，由文档在表头或该节的一句话里声明）· 格（在场与字节；测量列的格写明单位，单位只取四个成员 `runs` · `segments` · `counts` · `set members`；身份列的单位 `identities` 由类声明给出、不写进格；叙述列没有单位）· 位次（逐行写法首族 `(first)`、末族 `(last)`、中间族前驱与后继，或一句全序覆盖端点）；位置写在该节点的 `Do` 正文里，不是另开一条 claim-shape bullet —— 前缀集闭在 `pin` · `count` · `narrative` 三处（§2.4），第四个前缀不被任何臂读、也不被它禁止
- 规格 验收「§1 矩阵义务的落点」 — 判那句英文逐项携带六件事（一条阅读结论），不判与 §1.1 的中文引文字节相等
- 规格 §2.4 — 一条规则三个情形，名为「一个事实只指一处」：pin 的两种写法按规格的**占位符字节**写（模块级符号 `<path>#<SYMBOL>`，类成员 `<path>#<Class>#<member>`；尖括号是那两种写法的字节、不是未填的骨架槽；行号不是 pin）· 闭集报「声明处 + 成员表」、成员从声明处读 · 先决条件指访问器、不复述它的内部；前缀仍是 `pin`，改后两行逐字节相同、`pin` 行仍只命名 `line-coordinate`（两条既有臂守）
- 规格 §2.4 / §2.8 — 两种写法带尖括号，于是两份作者技能 `self-review` 机械尾的那一条要改准：它禁的是**未替换的骨架槽**（`:::fill` 与未填的 `<>` 骨架字段），不是散文里的占位符 —— 禁令的作用域由对象派生（§2.8），拿一个正枚举去套全部会把 `pin` 那一行自己的字节判成残留
- 规格 §2.10 — 摘要只指向，不复述判据；两份作者技能各一句，各写在自己节点的 `Do` 正文里（`cdd-spec-writer#author-spec` 的 `Do` 正文 · `cdd-plan#author-plan` 的 `Do` 正文；两个节点今天都有 `Do` 正文，不借用 `narrative` bullet，也不新开 bullet），不落进 `pin` · `count` · `narrative` 三行 —— 那三行被 `claim-shapes` 的 twin 臂钉成两节点逐字节相同，改一侧即红；两句措辞可以不同（不同文件、不同作者动作）
- 规格 §5.1 / §5.2 — 照引擎印出的路径逐字复制、不推导；`none` 就是没有
- 规格 验收「§2.4 / §2.10 / §5.1 / §5.2」

**树上符号（不进入 `U`）**
三份 `SKILL.md` 各自的 `Ruling Landing` 不变式 · `cdd-spec-writer#author-spec` 的 `pin` 行 · `packages/kairos/tests/claim-shapes.test.ts` · `tests/skill-surface-consistency.test.ts`

#### Produces
三行逐字节相同的 `Ruling Landing`：每一行在既有的 `the orchestrator never derives that path itself` 之后只追加 §5.2 那一句，保留的字节一字不改；`author-spec` 的 `Do` 正文加矩阵句；两行 `pin` bullet 收成一条三个情形的规则，两种写法按规格的占位符字节落（`<path>#<SYMBOL>` · `<path>#<Class>#<member>`，尖括号不省）；两份作者技能的 `self-review` 机械尾改成禁未替换的骨架槽（`:::fill` 与未填的 `<>` 骨架字段），不禁散文里的占位符；两份作者技能各在 `Do` 正文加一句摘要只指向（`cdd-spec-writer#author-spec` 与 `cdd-plan#author-plan` 各自的 `Do` 正文，两句措辞可以不同）；矩阵句按规格的分辨率落（主语与条件 · 三列类名 · 四个单位成员 · 两种位次写法与端点字节）；零改动的是三个变体 bullet 与 claim-shape 的 `count` · `narrative` 两行，`pin` 那一行按重写的三个情形落（两种写法 · 闭集指到声明处 · 先决条件指访问器）、改后与 `cdd-plan` 逐字节相同 —— 动的只有 `pin` 这一条 bullet，claim-shape 仍是三行、不新增第四条。

#### Steps
- 三行 `Ruling Landing` 各在既有的半句之后追加 §5.2 那一句，保留的字节一字不改 — checkable: `grep -c 'When the engine prints'` 在 `packages/kairos/skills/cdd-spec-writer/SKILL.md` · `packages/kairos/skills/cdd-plan/SKILL.md` · `packages/kairos/skills/cdd-dev/SKILL.md` 各为一，三个文件各 `grep -c 'nothing to land'` 与 `grep -c 'a sibling file whose name is not the one printed'` 也各为一（失败形状：任一文件零命中即那一句未落 —— 这两条 grep 今天全为零、落句后为一；三行同文不破由 `Acceptance` 的 ⑯ 守，不作本步的红面 —— ⑯ 只断言三行相等，而三行今天已经相等，它不随本步的增句而移动）
- `author-spec` 的 `Do` 正文加矩阵句（英文；主语与条件、三列类名、四个单位成员、两种位次写法与端点字节逐项落；不新开 claim-shape bullet，也不塞进三个变体 bullet） — checkable: `grep -c "In a phase-spec or an overall document" packages/kairos/skills/cdd-spec-writer/SKILL.md` 非零、`grep -c "set members"` 非零、`grep -c "(first)"` 非零，且 `grep -cE '\*\*matrix\*\*' packages/kairos/skills/cdd-spec-writer/SKILL.md` 为零（失败形状：任一段零命中即那句未按规格的分辨率落；矩阵句被写成第四条前缀 bullet 即末一条命中 —— 三个前缀 bullet 是两空格缩进写在条件句下面的，所以这一条用 `-E` 看整行、不锚列 0，锚列 0 的写法看不见它）
- `pin` 行改成一条覆盖三个情形的规则，两种写法按规格的占位符字节落（`<path>#<SYMBOL>` · `<path>#<Class>#<member>`，尖括号不省），并与 `cdd-plan` 同文 — checkable: `pnpm -C packages/kairos exec vitest run tests/claim-shapes.test.ts` 绿，`grep -c '#<member>' packages/kairos/skills/cdd-plan/SKILL.md` 与 `grep -c '#<member>' packages/kairos/skills/cdd-spec-writer/SKILL.md` 各非零，且 `grep -rnE '[A-Za-z][A-Za-z0-9]*#[a-z][A-Za-z0-9]*' packages/kairos/skills/ --include='*.md'` 无命中（失败形状：两行不同文、或 `pin` 行命名 `line-coordinate` 之外的 rule-id 时 claim-shapes 报红；把占位符的尖括号省掉就写成 `path#Class#member`，`grep-sweep-regression` 的成员标记臂就在这两个文件上红 —— 那条臂今天绿，而本任务的写面正是它判的那两个文件）
- 两份作者技能的 `self-review` 机械尾改准：禁的是未替换的骨架槽（`:::fill` 与未填的 `<>` 骨架字段），不是散文里的占位符 — checkable: `grep -c 'zero angle-bracket literals outside link-anchor slots' packages/kairos/skills/cdd-plan/SKILL.md packages/kairos/skills/cdd-spec-writer/SKILL.md` 各为零，两份文件各 `grep -c ':::fill'` 非零（骨架槽的那个对象今天已在，换措辞时不能把它一并删掉），且 `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts tests/grep-sweep-regression.test.ts` 绿（失败形状：旧措辞留着即两条禁令互斥 —— `pin` 行按规格的字节落下来就自我违规；`:::fill` 为零即尾巴没改到未替换的骨架槽上；`<>` 骨架字段那一半是**读数**，规格没有固定这句英文的字节，本步不给它一条 grep，由 Acceptance 的「禁的是未替换的骨架槽、不是这两行的尖括号」那一行判；`skill-anatomy` 只判标题集合，不受这句措辞影响）
- 两份作者技能各在 `Do` 正文加一句摘要只指向（点一个文档路径，不复述判据句），落在 claim-shape 三行之外 — checkable: `pnpm -C packages/kairos exec vitest run tests/claim-shapes.test.ts` 仍绿；本 Step 只读自己新增的那两句 —— `git diff -U0 -- packages/kairos/skills/cdd-plan/SKILL.md packages/kairos/skills/cdd-spec-writer/SKILL.md | grep '^+' | grep 'A summary'` 恰好给出 `A summary this plan carries`（`cdd-plan/SKILL.md`）与 `A summary the document carries`（`cdd-spec-writer/SKILL.md`），且两句都不在 `pin` · `count` · `narrative` 三行上（失败形状：三行任一被改即 twin 臂红；两个文件都没有那两句即未落；把读面放回整任务的累计差即红 —— Step 1 追加的 `Ruling Landing` 行、Step 3 重写的 `pin` 行与 Step 4 改的机械尾各自正确，却让这一条读成红，本 Step 判的是它自己那两句指针）

#### Acceptance
- 三行逐字节相同（⑯ 作「同文不许破」的守卫保留在 `Acceptance`）；每行既有的 `the orchestrator never derives that path itself` 逐字留在原位、三个文件各出现一次 —— 本次只在它之后加 §5.2 那一句，不重写现有半句；两行 `pin` 行逐字相同、`pin` 行仍只命名 `line-coordinate`（两条既有臂绿）
- 矩阵句不含引擎内部名与规格小节号；§5.2 的那一句英文按字节判：以 `When the engine prints` 开头，`nothing to land` 与 `a sibling file whose name is not the one printed` 两处都在（⑯ 只判三行同文，判不到这一句）
- 矩阵句的主语与条件单独判（一句英文写明「凡定义了一个乘积的一节」，主语只有 phase-spec 与 overall 两类文档），它不列进下面六件里
- 矩阵句逐项携带六件事，每件各占一条读数：
  - 表 — 一块板的一个档一张表
  - 行 — 行是行族
  - 列 — 这块板声明的数据列
  - 列的类 — `measurement` · `identity` · `narrative` 三类，由文档在表头或该节的一句话里声明
  - 格 — 字节与单位：测量列的格写明单位，单位只取四个成员逐字（`runs` · `segments` · `counts` · `set members`）；身份列的单位 `identities` 由类声明给出、不写进格；叙述列没有单位
  - 位次 — 两种写法与 `(first)` / `(last)` 端点字节
- `pin` 两行带的是规格的占位符字节，两份作者技能的 `self-review` 机械尾禁的是未替换的骨架槽（`:::fill` 与未填的 `<>` 骨架字段）、不是这两行的尖括号
- 两处摘要句各在各自节点的 `Do` 正文、claim-shape 三行之外，不复述判据句（点一个文档路径）；矩阵句同样在 `author-spec` 的 `Do` 正文，`pin` · `count` · `narrative` 之外没有第四个前缀 bullet；`pin` · `count` · `narrative` 三行仍逐字节相同（twin 臂绿）
- 三份技能正文零 `.rulings.md` / `.rulings.json` 字面

#### DependsOn
none

### Task 4: 两个分支 · 乘积 · 逐格四读与一个读数一个家

#### Objective
`branches/overall.md` 的 `inventory` 与 `branches/phase-spec.md` 的 `whole-doc self-read` 各承接完整性：乘积即文档声明的那张表、四读、列类第一问、一个读数一个家 —— 两处措辞可以不同，判据必须同一；本任务把两处新加的对按节点摊开，并与既有的那一对并列。

#### Files
packages/kairos/skills/cdd-docs-review/branches/overall.md · packages/kairos/skills/cdd-docs-review/branches/phase-spec.md

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §1.1 — 乘积 = 文档为某一套产物声明的那张表；几张表就是几个乘积，按表逐个适用；矩阵四维各有家（表 = (板, 档) · 行 = 行族 · 列 = 数据列 · 格 = 字节 + 单位 · 位次 = 行级）
- 规格 §1.2 — 列的三个类互斥（测量 / 身份 / 叙述），由文档声明；未声明即 finding；单位闭集四成员
- 规格 §1.3 — 位次两种写法各有着落（含端点）
- 规格 §1.4 — 四读 + 第四读；第二读按**四个结局**写（不是「占位符即缺陷」一句），四个结局同序：① 格写的是**这一档、这一列真正印出的东西** → 通过；② 格写的是 `—` / `n/a` 这类占位符 → 缺陷；③ 这一档印得出来的格写成「不印」→ 缺陷；④ 而这一档真的不印那一族时写「不印」是**合法读数**、计进「四读全过的格」；第一问是「声明了列类吗」
- 规格 §1.4 — 章程侧的第四读由每张表自己的声明序承担，按表逐张点名：`## Phase inventory` 按相位号（相位号本身就是一条全序）· 决策索引按 id 序 · issue 登记按条目序 · 变更历史按版本序；相位序承担的是第四读，不是其余三读中的任何一读
- 规格 §1.4 — 章程侧的数按表分开出：每一张乘积各报「定义过的格 / 四读全过的格」一对，各张的数不掺成一对；`inventory` 的三对两侧都点名 —— 标记 Done 的行数 / 树上游闭合的相位数 · 定义过的格 / 四读全过的格（每张表各出一对）· 文档声明的测量列数 / 判过的测量列数
- 规格 §2.9 — 一个测量一个家
- 规格 验收「§1.1 / §1.2 / §1.3 / §1.4」

**树上符号（不进入 `U`）**
`branches/overall.md#inventory` · `branches/phase-spec.md#whole-doc self-read`（`Do` 与 `Exit`）

#### Produces
两处各新加三对并列（逐格对 · 列类对 · §2.9 对）：`whole-doc self-read` 与它原有的那一对并列，`inventory` 与它原有的「Done 行 / 闭合相位」对并列；章程侧的逐格对每张表各出一对，各张不掺；各对各自出数，不掺对、不替旧对。

#### Steps
- `overall#inventory` 的 `Exit` 写四读、列类第一问，并在它原有的数行那一对（标记 Done 的行数 / 树上游闭合的相位数）之外并列三对新数：逐格对（定义过的格 / 四读全过的格）· 列类对（文档声明的测量列数 / 判过的测量列数）· §2.9 对（文档间共用的测量数 / 只在一处写数、其余处指向它的测量数）；第四读按表逐张点名它自己的声明序（`## Phase inventory` 按相位号 · 决策索引按 id 序 · issue 登记按条目序 · 变更历史按版本序），逐格对每张表各出一对、各张不掺；第二读的四个结局都写进这句里、与 `Consumes` 的 §1.4 枚举同序（① 这一档、这一列真正印出的东西 → 通过 · ② 占位符 → 缺陷 · ③ 这一档印得出来却写「不印」→ 缺陷 · ④ 真的不印那一族时写「不印」→ 合法），并写明「不印」怎么入数：这一档真的不印那一族时那一格计进「四读全过的格」，占位符与「印得出来却写不印」都不计 — checkable: `git diff --stat -- packages/kairos/skills/cdd-docs-review/branches/overall.md` 非空，且 `git diff -U0 -- packages/kairos/skills/cdd-docs-review/branches/overall.md | grep -c '^+### '` 与同一条命令的 `grep -c '^-### '` 都为零（失败形状：diff 为空即该 `Exit` 未落；`^### ` 行集合变化即红 —— 本任务不新增节点，增删标题与改标题都落在集合上，行数不变也红）
- `phase-spec#whole-doc self-read` 的 `Do` 写四读的四问（第二读按四个结局问，问题本身按 `Consumes` 的 §1.4 同序摊开：这一档、这一列真正印出的是哪一个字节 · 是不是占位符 · 是不是印得出来却写了「不印」 · 这一族是不是真的不印）、`Exit` 写它新加的三对（逐格 · 列类 · §2.9），并写明「不印」在逐格对里的入数：这一档真的不印那一族时合法、计进「四读全过的格」，占位符与假「不印」不计 — checkable: `git diff --stat -- packages/kairos/skills/cdd-docs-review/branches/phase-spec.md` 非空，且 `git diff -U0 -- packages/kairos/skills/cdd-docs-review/branches/phase-spec.md | grep -c '^+### '` 与同一条命令的 `grep -c '^-### '` 都为零（失败形状：diff 为空即该节点未落；`^### ` 行集合变化即红 —— 增删标题与改标题都落在集合上，行数不变也红）
- 两个分支文件改完跑读分支目录的那个套件 — checkable: `pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` 绿（失败形状：`PROMPT_POINTERS` 的三处退役 scale 指针在 `branches/overall.md` 或 `branches/phase-spec.md` 命中即红 —— 那个套件用 `procedureFiles()` 读整个分支目录，本任务改的正是它判的字节）

#### Acceptance
- 两处的判据同一（措辞可不同）；每一对各出两数、各对不掺成一对、新对不替旧对
- 章程侧的第四读由每张表自己的声明序承担（逐张点名）；`inventory` 的逐格对每张表各出一对，各张的数不掺成一对
- 两处的第二读都按四个结局判、与 `Consumes` 的 §1.4 枚举同序：① 格写的是这一档、这一列真正印出的东西 → 通过；② 占位符 → 一条缺陷；③ 这一档印得出来却写「不印」→ 一条缺陷；④ 这一档真的不印那一族时写「不印」→ 合法读数、计进「四读全过的格」；① 是这一读的正向判据 —— 少了它，一个写着看似合理、却不是这一档这一列印出的字节就无人判；两个节点对同一格给出同一个结论
- 两处 `^### ` 行集合不变

#### DependsOn
3

### Task 5: phase-spec 分支 · 判据的形状（八处）

#### Objective
`branches/phase-spec.md` 的四个节点各承接判据的形状：五个边界输入、一词一义、字段承载其意、禁区闭合或派生、退役留零出现臂、点名机制带读到的形状、加臂先查；同文件的 `Claimed to pin` 里写 pin 写法的两句改成指向两行 `pin` 声明点。

#### Files
packages/kairos/skills/cdd-docs-review/branches/phase-spec.md

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §2.1 — 五个边界输入（空值 · 未变 · 一对多 · 记录缺字段 · 并列键），每格一条结论
- 规格 §2.2 — 一个词一种用法；**属于历史陈述的是记录的变更叙述与旧句**；**记录里判据表的当前条目不是历史** —— 一个词在记录的当前判据条目里换了指称（或复述了一条已在规格改过的判据），那是那条条目与规格之间的矛盾、不是历史行，按 §2.10 处置：该条目只指向规格、不复述
- 规格 §2.3 — 字段承载其判据的意思
- 规格 §2.4 — `Claimed to pin` 里只有写 pin 写法的两句改成指向两行 `pin` 声明点（正面那句与否定面 `A line number is not a pin` 那句）；执行句 · 计数规则句 · naming-the-guard 句与 `Binds to:` 原样留下
- 规格 §2.5 — 每条退役留一条可红断言
- 规格 §2.6 — 点名树上机制的句子带读到的形状；phase-spec 侧的落点是 `carrier sweep` 的 `Exit` 那一对，不向 `Present tense is refused` 的块加句
- 规格 §2.7 — 要求新增臂的验收点名它不复述的既有臂
- 规格 §2.8 — 禁区由派生给出、例外由对象性质给出：随包正文 + 引擎判据文本；本相位自己的规格、章程与记录不在禁区内；规格引用该措辞不在禁区内
- 规格 验收「§2 每一条的落点」 — 条数不在引用里写数：那一行自己把条数弃了（改「每一条」），本行按现名引

**树上符号（不进入 `U`）**
`reading evaluation` · `whole-doc self-read` · `carrier sweep` · `resolution check` · 该文件的 `Claimed to pin`

#### Produces
四个节点的 `Exit` 各按实数加对：`reading evaluation` 一对（文档点名的规则数 / 五个边界输入上都有结论的规则数）· `whole-doc self-read` 两对（文档定义过的词与符号数 / 报过一处定义一种用法的数；禁令 / 作用域闭合或派生的禁令）· `carrier sweep` 两对（点名的载体 / 判过其字段承载该意的载体；点名树上机制的句子 / 带着它读到的形状的句子）· `resolution check` 两对（退役项 / 有可红零出现臂的退役项；要求新增可红断言的验收项 / 点名既有臂的验收项）；`whole-doc self-read` 的 `Do` 加问句；`Claimed to pin` 的两句改成指针；`Present tense is refused` 那一块零改动。

#### Steps
- `reading evaluation` 的 `Exit` 补五个边界输入的那一对（文档点名的规则数 / 其中在五个边界输入上都有结论的规则数） — checkable: `git diff -U0 -- packages/kairos/skills/cdd-docs-review/branches/phase-spec.md` 在 `reading evaluation` 那一节有新增行，且 `git diff -U0 -- packages/kairos/skills/cdd-docs-review/branches/phase-spec.md | grep -c '^+### '` 与同一条命令的 `grep -c '^-### '` 都为零（失败形状：该节零新增即未落；`^### ` 行集合变化即红 —— 增删标题与改标题都落在集合上，行数不变也红）
- `carrier sweep` 的 `Exit` 补字段承载其意与 §2.6 的两对（点名的载体 / 判过其字段承载该意的载体；点名树上机制的句子 / 带着它读到的形状的句子） — checkable: `git diff -U0 -- packages/kairos/skills/cdd-docs-review/branches/phase-spec.md` 在 `carrier sweep` 那一节有新增行，且 `git diff -U0 -- packages/kairos/skills/cdd-docs-review/branches/phase-spec.md | grep -c '^+### '` 与同一条命令的 `grep -c '^-### '` 都为零（失败形状：该节零新增即未落；`^### ` 行集合变化即红 —— 增删标题与改标题都落在集合上，行数不变也红）
- `resolution check` 的 `Exit` 补零出现臂与 §2.7 的两对（退役项 / 有可红零出现臂的退役项；要求新增可红断言的验收项 / 点名既有臂的验收项） — checkable: `git diff -U0 -- packages/kairos/skills/cdd-docs-review/branches/phase-spec.md` 在 `resolution check` 那一节有新增行，且 `git diff -U0 -- packages/kairos/skills/cdd-docs-review/branches/phase-spec.md | grep -c '^+### '` 与同一条命令的 `grep -c '^-### '` 都为零（失败形状：该节零新增即未落；`^### ` 行集合变化即红 —— 增删标题与改标题都落在集合上，行数不变也红）
- `whole-doc self-read` 的 `Do` 补一词一义与禁区闭合两问、`Exit` 补两对（文档定义过的词与符号数 / 报过一处定义一种用法的数；禁令 / 作用域闭合或派生的禁令） — checkable: `git diff -U0 -- packages/kairos/skills/cdd-docs-review/branches/phase-spec.md` 在 `whole-doc self-read` 那一节有新增行，且 `git diff -U0 -- packages/kairos/skills/cdd-docs-review/branches/phase-spec.md | grep -c '^+### '` 与同一条命令的 `grep -c '^-### '` 都为零（失败形状：该节零新增即未落；`^### ` 行集合变化即红 —— 增删标题与改标题都落在集合上，行数不变也红）
- `Claimed to pin` 的两句整句改成指针，指针点名两份作者技能各自的 `pin` 声明行（那一行叫 `pin`、只命名 `line-coordinate`），随包正文不用 `skill#node` 形 — checkable: `grep -c "must cite a colocated pin by module path plus symbol name" packages/kairos/skills/cdd-docs-review/branches/phase-spec.md` 为零、`grep -c "A line number is not a pin"` 同为零、`grep -c "The round checks every claim against its pin"` 非零，且 `grep -rnE '[A-Za-z][A-Za-z0-9]*#[a-z][A-Za-z0-9]*' packages/kairos/skills/ --include='*.md'` 无命中（失败形状：旧句留着、执行句被一并改掉、或指针写成成员标记形即红；**两句同时删掉、指针没写也满足上面每一条** —— 所以正向那一半另有一条读数：`grep -c 'author-spec' packages/kairos/skills/cdd-docs-review/branches/phase-spec.md` 非零、`grep -c 'author-plan' packages/kairos/skills/cdd-docs-review/branches/phase-spec.md` 同非零（指针点的是两份作者技能各自的 `pin` 声明行，两个节点名都在才指得着两处），而这一段里「pin 怎么写」只剩这一处指向、不再有第二种写法（退役的那两句各自零命中即这一半，两个节点名非零即指向那一半）
- 确认 `Present tense is refused` 那一块未动 — checkable: 读 `git diff -- packages/kairos/skills/cdd-docs-review/branches/phase-spec.md`，diff 只落在上述节点上
- 分支文件改完跑读分支目录的那个套件 — checkable: `pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` 绿（失败形状：`PROMPT_POINTERS` 的退役 scale 指针在本文件命中、本文件首行不再开在自己那一型上、或它带的透镜词与入口那一面不一致即红）

#### Acceptance
- 每个 `Exit` 新加的对与 `§2 每一条的落点` 一行按节点写出的实数一致，不重复、不掺
- `Claimed to pin` 的正面句与否定面句都不再出现，执行句 · 计数规则句 · naming-the-guard 句与 `Binds to:` 仍在；原处留下的那一句指针点名 `author-spec` 与 `author-plan` 两个节点各自的 `pin` 声明行，这一段里「pin 怎么写」只剩这一处指向（不是只有退役、没有指向）
- `Present tense is refused` 仍是一块、正文零改动；`^### ` 行集合不变

#### DependsOn
4

### Task 6: 计划面 · 分支三问与 author-plan 的判据

#### Objective
`branches/plan.md` 的三个节点各补一问（`mapping sweep` 读数的主语 · `write-surface sweep` 的 `Files` 每行一条读数 · `spec-literal sweep` 的落法集合），`cdd-plan` 的 `author-plan` 把 §3 的判据落进同一个既有 bullet（`Citations` —— `author-plan` 的任务字段条目，§3.1 的落点；`Write authority` 不是 §3 的落点），`Present tense is refused` 补 §2.6 的计划侧半句（一处锚加一句条件，不新设节点），`Claimed to pin` 按保留清单逐句改。

#### Files
packages/kairos/skills/cdd-docs-review/branches/plan.md · packages/kairos/skills/cdd-plan/SKILL.md

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §3.1 — 读数的主语 = 拥有它的任务的写面，四条从句逐句可判：① 一条读数报出的每一个命中都在拥有它的任务的 `Files` 里 · ② `Steps` 与 `Acceptance` 引同一条读数时用同一个写法 · ③ 两条读数不许合并 · ④ 一条读数不许混两个面（四问缺一句，这一行就只判到第一问 —— 数不是判据，四个名字才是）
- 规格 §3.2 — `Files` 每行一条读数
- 规格 §3.3 — `Files` 的五个动词各一句、各有自己的极性：`Modify:` 必须被 `git ls-files` 命中 · `Create:` 必须不被命中 · `Delete:` 必须被命中（一个不存在的路径删不掉，所以它与 `Modify:` 同侧、不与 `Create:` 同侧）· `Test:` 必须被命中（测试文件在树上是这条读数的家）· `Other:` 在同一行写明它为什么不属于前四类，并同样过一遍存在性；五句都写成「命令 + 失败形状」，缺一句即为空格
- 规格 §3.4 — 同波写面不相交；冲突收窄写面；落点与 §3.1 同一处（`author-plan` 的任务字段条目，树上落在 `Citations` bullet），不是 `Write authority`
- 规格 §3.5 — 不许要求后序波先完成；同一落点（`Citations`，与 §3.1 同处）
- 规格 §3.6 — 零改动写成 `git diff --stat … -- ` 后接被点名路径，结果为空；同一落点（`Citations`，与 §3.1 同处）
- 规格 §3.7 — 一条声明零命中的读数写成「一条命令 + 该命令的失败形状」（`rg` 在路径不存在时 stdout 为空而 exit 2、无命中时 exit 1）；**同一句**写明它与骨架里那个同名的字段锚 `Step checkable` 同名不同物 —— 那个名字是骨架字段锚，与技能里的这条 bullet 不是同一个东西，本相位不动它的 `valuePattern`（它属 §5.3 的判据表与机械面）；那句话不带任何路径
- 规格 §3.8 — 落法集合相等
- 规格 §2.4 — `Claimed to pin` 的第一句与第三句整句改成指针（否定面随声明点收走），其余句子与 `Binds to:` 原样留下
- 规格 §2.6 — 计划侧半句：`branches/plan.md` 的 `Present tense is refused` 那一块（`Binds to: marker sweep`，没有 `carrier sweep` 节点）的正文补一处锚加一句必须成立的条件；不新设节点、`marker sweep` 不补新问
- 规格 验收「§3.1–§3.8 / §2.4」

**树上符号（不进入 `U`）**
`branches/plan.md` 的 `mapping sweep` · `write-surface sweep` · `spec-literal sweep` · 该文件的 `Claimed to pin` · `cdd-plan#author-plan` 的 `Citations` bullet（§3 的落点）· `Write authority` bullet（只读，不动）与 `Do` 正文

#### Produces
分支三问各一次；`author-plan` 的 §3.1–§3.7 全部落进同一个既有 bullet（`Citations` 收 §3.1 · §3.2 · §3.3 · §3.4 · §3.5 · §3.6 · §3.7，不新增 bullet），其中 §3.7 那一句同时写明它与骨架字段锚 `Step checkable` 同名不同物、且不带任何路径；`Write authority` 零改动；`Claimed to pin` 的第一句与第三句整句改成指针，其余三句与 `Binds to:` 原样留下；`Present tense is refused` 的块体多一处锚与一句条件（该块仍是一块、节点数不变）。

#### Steps
- 分支三处各补一问：`mapping sweep` 读数主语、`write-surface sweep` 的 `Files` 每行一条读数、`spec-literal sweep` 的落法集合；`marker sweep` 不补新问（§3.3 与 §3.7 只属作者面） — checkable: `git diff -U0 -- packages/kairos/skills/cdd-docs-review/branches/plan.md` 在这三个节点各有一处新增，且 `git diff -U0 -- packages/kairos/skills/cdd-docs-review/branches/plan.md | grep -c '^+### '` 与同一条命令的 `grep -c '^-### '` 都为零（失败形状：某节点零新增即未落；`^### ` 行集合变化即红 —— 增删标题与改标题都落在集合上，行数不变也红）
- `Present tense is refused` 的块体补半句：点名树上机制的那一句带**一处锚（模块路径加符号，与两份作者技能 `pin` 行同一占位符字节）**加**一句必须成立的条件**，块仍是一块、`marker sweep` 不补新问 — checkable: `git diff -U0 -- packages/kairos/skills/cdd-docs-review/branches/plan.md` 在 `### Present tense is refused` 那一块有新增行、且 `git diff -U0 -- packages/kairos/skills/cdd-docs-review/branches/plan.md | grep -c '^+### '` 与同一条命令的 `grep -c '^-### '` 都为零，`grep -c '<path>#<SYMBOL>' packages/kairos/skills/cdd-docs-review/branches/plan.md` 非零（失败形状：该块零新增即半句未落；零命中即锚没落，或把锚写成了本仓的具体路径 —— 随包正文零引擎内部名；新增行落在别的节点上即落错位置；条件那半句是读数，由 Acceptance 的「带一处锚加一句条件」那一行判）
- `author-plan` 的 `Citations` 写 §3.1 的四条从句（①②③④ 各一句）、§3.2 的一句、§3.3 的五个动词各一句且各带它的极性（`Modify:` 命中 · `Create:` 不命中 · `Delete:` 命中 · `Test:` 命中 · `Other:` 归类理由并同样过存在性）、§3.4 · §3.5 · §3.6 的三句、§3.7 的退出码与同一句里「与骨架字段锚 `Step checkable` 同名不同物」那一半 — checkable: `grep -c "git ls-files" packages/kairos/skills/cdd-plan/SKILL.md` 非零、`grep -c "exit 2" packages/kairos/skills/cdd-plan/SKILL.md` 非零、`grep -c "Step checkable" packages/kairos/skills/cdd-plan/SKILL.md` 非零、`grep -c "git diff --stat" packages/kairos/skills/cdd-plan/SKILL.md` 非零，另五个动词各自的标签各非零（失败形状：任一段零命中即那几条未落 —— `Citations` 这个 bullet 名今天已在，判它等于什么都没判；`Step checkable` 零命中即同名不同物那一半未落；**极性本身是读数**：五个标签全在、命令名全在时 `Create:` 仍可能被写成「必须命中」，所以在 Acceptance 里单列一条判它的极性，不拿命令名冒充它；§3.1 的四条从句同理 —— 它们没有标签可 grep，所以在 Acceptance 里逐条判，只落了其中几句那一行就只判到那几句）
- 确认 `Write authority` 那一条未被改 — checkable: `git diff -U0 -- packages/kairos/skills/cdd-plan/SKILL.md` 在 `Write authority` 那一条上没有新增行（失败形状：§3.4–§3.6 落进 `Write authority` 即红 —— 那一 bullet 的主语是编排者对任务保留节的改写权，不是一条读数该怎么写）
- `Claimed to pin` 的第一句与第三句整句改成指针，指针点名两份作者技能各自的 `pin` 声明行（那一行叫 `pin`、只命名 `line-coordinate`），随包正文不用 `skill#node` 形 — checkable: `grep -c "the path and line plus the assertion face" packages/kairos/skills/cdd-docs-review/branches/plan.md` 为零、`grep -c "the pin is the module path plus the symbol name"` 同为零、`grep -c "The round checks every claim against its pin"` 非零，且 `grep -rnE '[A-Za-z][A-Za-z0-9]*#[a-z][A-Za-z0-9]*' packages/kairos/skills/ --include='*.md'` 无命中（失败形状：旧句留着、执行句被一并改掉、或指针写成成员标记形即红；**第一句与第三句删掉、指针没写也满足上面每一条** —— 所以正向那一半另有一条读数：`grep -c 'author-plan' packages/kairos/skills/cdd-docs-review/branches/plan.md` 非零、`grep -c 'author-spec' packages/kairos/skills/cdd-docs-review/branches/plan.md` 同非零（指针点的是两份作者技能各自的 `pin` 声明行，两个节点名都在才指得着两处），而这一段里「pin 怎么写」只剩这一处指向（退役的那两句各自零命中即这一半）
- 分支文件与 `cdd-plan` 改完跑读分支目录的那个套件 — checkable: `pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` 绿（失败形状：`PROMPT_POINTERS` 的退役 scale 指针在 `branches/plan.md` 命中、该文件首行不再开在自己那一型上、或入口新带上透镜词即红）

#### Acceptance
- §3.1–§3.7 各落在 `author-plan` 的同一个既有 bullet（`Citations`，§3.1 的落点）里，不新增 bullet，`Write authority` 零改动；§3.8 落在 `spec-literal sweep` 的一问上
- `Citations` 里 §3.1 的四条从句逐句在位、各可判：① 每一个命中都在拥有它的任务的 `Files` 里 · ② `Steps` 与 `Acceptance` 引同一条读数时用同一个写法 · ③ 两条读数不许合并 · ④ 一条读数不许混两个面；少一句这一条就只判到它前面那一句（只落了第一句时，合并两条读数与混两个面都无处可红）
- `Citations` 里 §3.3 的五句各带极性：`Modify:` · `Delete:` · `Test:` 三句要求命中，`Create:` 那一句要求不命中（一个不存在的路径删不掉，所以它在 `Modify:` 一侧），`Other:` 那一句自带归类理由并同样过存在性；五个标签与命令名全在时极性仍可能是反的，所以这一条是读数，不是 grep
- 分支三问各一次；`^### ` 行集合不变
- `Present tense is refused` 仍是一块、`^### ` 行集合不变；块体里点名树上机制的那一句带一处锚加一句条件（`marker sweep` 无新问）
- §3.7 那一句在同一句里写明它与骨架字段锚 `Step checkable` 同名不同物，且那句话不带任何路径（`grep -c 'Step checkable' packages/kairos/skills/cdd-plan/SKILL.md` 非零，同一文件 `grep -c 'packages/cdd-engine'` 为零）
- `Claimed to pin` 的保留清单在位：执行句 · 计数规则句 · naming-the-guard 句与 `Binds to:` 都还在，第一句与第三句为零；原处留下的那一句指针点名 `author-plan` 与 `author-spec` 两个节点各自的 `pin` 声明行，这一段里「pin 怎么写」只剩这一处指向（不是只有退役、没有指向）

#### DependsOn
3

### Task 7: 引擎 · CYCLE 的真派发臂

#### Objective
一条臂：同一行同 op 连续两次派发，`CYCLE` 递增，同一行换一个 op 的第一次派发回到 `1`；同一夹具里四个布局各印这一格。

#### Files
packages/cdd-engine/src/run/dispatch/__tests__/dispatch.test.ts

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §2.11 — 第二次的 `CYCLE` = 第一次 + 1，第一次为 `1`；换一个 op 的第一次回到 `1`
- 规格 §2.11 — 四个布局都印这一格
- 规格 验收「§2.11 的 CYCLE 格与它的臂」

**树上符号（不进入 `U`）**
`dispatch.test.ts` 的假子进程夹具 · `values.ts#PLAIN_CELLS`

#### Produces
一处改动面、**一条臂**：同一条臂里，同一行同 op 两次派发读出 `CYCLE` 的差、同一行换一个 op 的第一次派发读出 `1`（账本按 op 分配，`run/ledger/ledger.ts#Ledger#nextCycle` 取 `op` 这一参数），且同一夹具读四个布局各印这一格、各印得出本轮值；换 op 那一个断言写在这同一条臂里，臂数不变。

#### Steps
- 写那一条臂：同一行同 op 连派两次读两次 `CYCLE`、同一行换一个 op 再派一次读出 `1`，同一夹具里再读四个布局各印这一格 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/dispatch/__tests__/dispatch.test.ts`（失败形状：把 `compose` 的 `CYCLE` 赋值删掉，递增那一半、换 op 那一半与四布局那一半一起红；把这一格改成按行计而不按 op 计，换 op 那一半红而递增那一半照样绿 —— 两半各守一句话，缺哪一半这一条臂就只判到前一半）

#### Acceptance
- 删掉 `compose` 的那行赋值，那一条臂红
- 同一行换一个 op 的第一次派发读出 `1`：这一格若改成按行计而不按 op 计，这一个断言红而递增那一个照样绿 —— 它是这一条臂里独立的一半，不是递增那一半的复述
- 臂数与规格 §5.3 的 ④ 以及本文件的 `## Constraints` 同一读法：一处改动面、一条臂；四个布局的在场读在同一夹具里，不另立第二条
- 值从账本读，不用手工字面量拼

#### DependsOn
1

### Task 8: changeset 与全量门

#### Objective
加 changeset（两包 minor）并跑全量门与生成物检查。

#### Files
.changeset/p55-completeness-and-severity.md

#### Consumes
**规格锚点（`U` 的成员）**

- 规格 §5.3 — 一处引擎改动 + 随包正文的方法论改动

**树上符号（不进入 `U`）**
`.changeset/README.md`（行为变化即加 changeset —— 这条是仓库纪律、不指规格的任何一节，所以不进入 `U`；两包 minor 那一半由本任务的 `Produces` 承载）· `scripts/__tests__/changeset-levels.test.ts`

#### Produces
一份 changeset：`@oscaner-skills/cdd-engine` minor · `@oscaner-skills/kairos` minor。

#### Steps
- 写 changeset — checkable: `pnpm exec vitest run scripts/__tests__/changeset-levels.test.ts`（失败形状：等级越界时红）
- 跑全量门 — checkable: `pnpm run validate`（失败形状：任一 job 非零即未过）

#### Acceptance
- `pnpm run validate` 退出 0
- `pnpm run emit:check` 报 fresh
- 相位级引擎改动面（**相位自己的提交**，从计划的提交 `a4016047` 起）：`git diff --name-only a4016047..HEAD -- packages/cdd-engine/src` 列出的每一行都是 Task 1 的 `Files` 或 Task 7 的 `dispatch.test.ts`。 这条分支还载着**一处兄弟修**：`packages/cdd-engine/src/surface/words/words.ts`（`467d5bd3`，`--cutover` 的提示语），它有自己的 changeset（`.changeset/cutover-hint-names-the-authority.md`），**不算**本相位的改动面 —— 于是 `<base>`（`develop`）不是这条读数的基，相位自己的第一个提交才是（Task 1 的 `Acceptance` 只读它自己的任务级差，读不到后序波写入的文件）。 判据表（`docs/judging/criteria.ts`）· 骨架元素 · 契约面 · 派发前那道门（`run/gate/preflight.ts#PRE_FLIGHT_GATE_NAMES`）任何一个出现在这一行里即红。

#### DependsOn
1,2,3,4,5,6,7

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-07 | 初稿。八任务四波：W1 引擎 CYCLE 格 · 文档面入口 · 三份编排技能的 Ruling Landing 与 `author-spec` 矩阵句；W2 两个分支的乘积与四读 · 计划面（分支四问 + `author-plan`）；W3 phase-spec 的判据形状（同文件续写）；W4 引擎真派发臂 · changeset 与全量门。波宽 3 · 2 · 2 · 1。 | Claude（编排者 · 2026-12-07） |
| v0.2 | 2026-12-07 | 计划评审 1 的十七条全接（11 blocker · 6 warn），`rejected 0`；改动只落在各任务的 `Consumes` / `Produces` / `Steps` / `Acceptance`，任务集与 `DependsOn` 边不动。覆盖收口：T1 的 `CYCLE` 进四个 round-context 布局、三句纪律进三条 work shell 与 `REVIEW_FRAME`；T2 按「三句退 · 三句进」换 `CALIBRATION_PARTS` 并加两条断言（旧句零出现 · 分界句恰好一次），§2.8 移出 T2，§4.1 的锚点改按当前规格的两段定义；T3 的两行 `pin` 收成一条三情形规则、`narrative` 收 `cdd-plan` 的摘要指针、验收加 §5.2 的字节判面；T4 与 T5 按节点摊开实数对，§2.9 与 §1.4 列类对各归两侧，§2.6 的计划侧半句落 `branches/plan.md` 的 `Present tense is refused`、phase-spec 侧落 `carrier sweep` 的 `Exit`，§2.4 的 phase-spec 侧两句同批改指针；T6 的三问各归其位（`mapping sweep` · `write-surface sweep` · `spec-literal sweep`），§3.3 与 §3.7 只落 `author-plan` 的 `Citations`，§3.4–§3.6 落 `Write authority`，`Claimed to pin` 按保留清单逐句改；`## Constraints` 的「零规格小节号」改成阅读义务（没有臂）。波宽按 `DependsOn` 边派生为 `{1,2,3}` / `{4,6,7}` / `{5}` / `{8}`，T7 与 T8 不同波；上一行的波宽是当时读数，不回写。 | Claude（编排者 · 2026-12-07） |
| v0.3 | 2026-12-07 | 计划评审 2 的十条全接（4 blocker · 6 warn），`rejected 0`；改动只落在各任务的 `Consumes` / `Produces` / `Steps` / `Acceptance`，任务 id 集与 `DependsOn` 边不动。T1 的 `BAND_CONTRACT_SEALS` 改成替换那一行（旧行删除、名册只剩一行），`## Constraints` 与 T7 的臂数统一成「一处改动面 · 两条臂」；T2 的退役清单补上第三条既有断言（`SEVERITY_RUBRIC` 不含旧框架句）并同批改指新分界句的片段；T3 的矩阵句按规格的分辨率落（主语与条件 · 三列类名 · 四个单位成员与身份列的 `identities` 规则 · 两种位次写法与 `(first)` / `(last)` 端点字节），checkable 改钉规格原句里的字节而不是计划自造的短语，§2.10 的两句各落 claim-shape 三行之外，`narrative` 那一行被 twin 臂钉成两节点逐字节相同，因此评审 2 的 U3 里「`cdd-plan` 落 `narrative`」这一半改落 `Do` 正文（U3 的裁定本身照办：两处各一句、不照抄同一句）；T4 · T5 · T6 的七个改分支文件的 Step 把 `skill-anatomy` 判面换成该文件自己的 `git diff` 与该文件的 `^### ` 行数，`skill-anatomy` 只留给 `SKILL.md`；T6 补 §2.6 的计划侧半句（`Present tense is refused` 的块体加一处锚加一句条件，块仍是一块、节点数与 `marker sweep` 的问数不变），并给 `Citations` / `Write authority` 换成今天必红的坐标（`git ls-files` · `exit 2` · `git diff --stat`）；两处 `Claimed to pin` 的指针点名两份作者技能各自的 `pin` 声明行，随包正文不用 `skill#node` 形（成员标记臂把那一形状钉在零命中，评审 2 的 U9 里那一写法按此收口，指针的写法定死这一裁定不改）。 | Claude（编排者 · 2026-12-07） |
| v0.4 | 2026-12-07 | 计划评审 3 的九条全接（2 blocker · 7 warn），`rejected 0`；改动只落在各任务的 `Consumes` / `Produces` / `Steps` / `Acceptance`，任务 id 集与 `DependsOn` 边不动。T2 的 `Consumes` 逐句抄规格 §4.1 的三句英文（引号内即字节），`CALIBRATION_PARTS` 的三条 fragment 逐字抄成那三句的子串，验收改判原句的字节而不是「各一句、各一次」；T1 的三句纪律改住 `CLAUSES` 各一条、四条固定文本各引一次，第三 Step 的红面改成行数臂与封条臂守「字节与读数同批」，第二 Step 的红面改成 review band 的行数臂（四布局在场臂今天不存在，属 T7），第一 Step 补上 `declares every record cell a basis` 那条臂并说明 grep 只见名册、不见 `compose` 的赋值；T3 的矩阵句与两处摘要句都落各自节点的 `Do` 正文，不新开 claim-shape bullet；T4 的章程侧按表逐张点名第四读的声明序，`inventory` 的三对两侧都点名、逐格对每张表各出一对；T6 的 §3.4–§3.6 与 §3.1 同一落点（`Citations`），不借用 `Write authority`。 | Claude（编排者 · 2026-12-07） |
| v0.5 | 2026-12-07 | 计划评审 4 的八条全接（4 blocker · 4 warn），`rejected 0`；改动只落在各任务的 `Consumes` / `Produces` / `Steps` / `Acceptance`，任务 id 集与 `DependsOn` 边不动。T1 的第三句纪律按规格的每个部分落全（先例不是命令 · 可以重新提出 · 必须写出这一次与那次处置的差 · 前序未改且未被波及的字节不必再判），验收给第 ② 句与第 ③ 句各加一条读数，子句引用定成以 `- ` 开头的一行并把 `frame-assembly.test.ts` 的子句覆盖臂写进 checkable；T2 的第四条 Step 从「整个 branches 目录不变」收窄到四句行动者句（逐个 grep 各一次 + `git diff -U0` 里该句零命中）；T3 的 pin 两种写法恢复规格的占位符字节（`<path>#<SYMBOL>` 与 `<path>#<Class>#<member>`）并把成员标记 grep 写进 checkable，两份作者技能的 `self-review` 机械尾改准为「禁未替换的骨架槽、不禁散文占位符」（与规格 §2.8 同形），矩阵句验收改成六件逐件各一行、主语与条件单列；T4 的第二读按三个结局写（真正印出的 · 占位符 · 假「不印」各有结论，真「不印」是合法读数），两处 `Exit` 写明「不印」的入数；T5 的验收行按现名 `§2 每一条的落点` 引；T6 的 §3.7 补上与骨架字段锚 `Step checkable` 同名不同物那一半，验收加一条读那句不带路径的话。 | Claude（编排者 · 2026-12-07） |
| v0.6 | 2026-12-07 | 计划评审 5 的六条全接（2 blocker · 4 warn），`rejected 0`；改动只落在各任务的 `Consumes` / `Produces` / `Steps` / `Acceptance`，任务 id 集与 `DependsOn` 边不动。T1 的 Step 2 红面换成封条臂：布局是摘要的输入、不在 `#band` 的拼接里，行数臂在这一步不动，四个布局的在场加一句「本任务读不到、属 T7 那一条臂」；T1 的 Step 3 测试路径改到 `src/surface/render/__tests__/render.test.ts`，与 Step 2 的「同一命令」同一文件；T3 的 `skeleton slot` grep 撤掉（计划自造的拼写），未填 `<>` 骨架字段那一半明写成 Acceptance 读数；T5 的 §2.2 两半都写（记录的变更叙述与旧句是历史陈述 · 记录的当前判据条目不是历史，按 §2.10 只指向）；T6 的 §3.3 按五个动词各带自己的极性写，并单列一条判 `Create:` 极性的读数（五个标签全在时极性仍可反），补一条 Step 落 `Present tense is refused` 块体的半句（一处锚加一句条件，块与 `^### ` 行集合不动）；T7 折回一条臂（同一夹具里连派两次读 `CYCLE` 的差 + 读四个布局各印这一格），`Acceptance` 与 `## Constraints` 同句，与规格 §5.3 的 ④ 同数。 | Claude（编排者 · 2026-12-07） |
| v0.7 | 2026-12-07 | 计划评审 6 的三条全接（1 blocker · 2 warn），`rejected 0`；改动只落在各任务的 `Objective` / `Consumes` / `Produces` / `Steps` / `Acceptance`，任务 id 集与 `DependsOn` 边不动。T7 那一条臂补上规格 §2.11 的第三句：同一行换一个 op 的第一次派发读出 `1`（`cycle` 由账本按 op 分配，`run/ledger/ledger.ts#Ledger#nextCycle` 收 `op` 这一参数），`Objective` 与 `Produces` / `Steps` / `Acceptance` 同批写全，两半各守一句话，臂数仍是一条；T1 的零差读数从「`packages/cdd-engine/src/docs` 的 `git diff --stat` 为空」改成判改动文件的集合 —— `packages/cdd-engine/src` 下只许出现本任务 `Files` 与 Task 7 的 `dispatch.test.ts`，判据表 · 骨架元素 · 契约面 · 派发前那道门（`run/gate/preflight.ts#PRE_FLIGHT_GATE_NAMES`）任何一个文件出现即红；T6 的 §3.1 从「四个从句」这一数改成四句逐句点名（`Consumes` · `Steps` 的 checkable 失败形状与 `Acceptance` 三处），与 §3.3 的五句五个极性同一写法：数不是判据，名字才是。 | Claude（编排者 · 2026-12-07） |
| v0.8 | 2026-12-07 | 计划评审 7 的六条全接（1 blocker · 5 warn），`rejected 0`；改动只落在各任务的 `Objective` / `Produces` / `Steps` / `Acceptance` 与 T1 的 `Files`，任务 id 集与 `DependsOn` 边不动。T1 的 `Files` 增入 `packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts`：第 ① 句纪律的拼写带 `{{CYCLE}}` 槽、四处只引用不重写，那条子句覆盖臂同批改成先按同一趟 `{{> cl:…}}` / `{{TOKEN}}` 替换展开、再判存在一条以 `- ` 开头且含它点名的各句渲染文本的行；T1 的 `Produces` / `Steps` / `Acceptance` 三处统一成「四处引用、三条拼写」—— 四条固定文本各带一条引用行，行内引用这三句；T3 的 `Objective` 改成在三行已对的后缀半句之后各加 §5.2 那一句、不重写已有半句，`Produces` 明写保留的字节，`Acceptance` 加一条读 `the orchestrator never derives that path itself` 在三个文件各一次；T3 的 Step 1 红面换成逐文件 grep 新句（⑯ 留在 `Acceptance` 作同文守卫），Step 2 的第四种 bullet 读数改用 `-E` 看整行、不锚列 0；T4 / T5 / T6 各加一条读分支目录的 `self-review-obligations.test.ts` 的 Step（`PROMPT_POINTERS` 与分支文件的那些面）。 | Claude（编排者 · 2026-12-07） |
| v0.9 | 2026-12-07 | 计划评审 8 的四条全接（0 blocker · 4 warn），`rejected 0`；改动只落在 T1 / T3 / T4 / T5 / T6 / T8 的 `Produces` / `Steps` / `Acceptance`，任务 id 集与 `DependsOn` 边不动。T1 的 `Acceptance` 拆成两条读数：任务级那条（本任务自己的 `git diff`）留在 T1；相位级的引擎改动面（本任务 `Files` 与 Task 7 的 `dispatch.test.ts`，四个禁区文件都不在其中）移到 T8 的 `Acceptance` —— 相位那句留在 T1 只会在本任务收口时红，因为 `dispatch.test.ts` 不属 T1 的 `Files`；T3 的 `Produces` 改准零改动清单：三个变体 bullet 与 `count` · `narrative` 两行零改动，`pin` 那一行按三个情形重写（两种写法 · 闭集指到声明处 · 先决条件指访问器）；T4 的第二读从三个结局改成四个（与 `Consumes` 的 §1.4 同序：① 真正印出的字节 → 通过 ② 占位符 → 缺陷 ③ 该印却不印 → 缺陷 ④ 真的不印是合法读数），`Consumes` · 两个 `Steps` · `Acceptance` 四处同批；T5 / T6 的 `Claimed to pin` 各补一条正向读数（指针点名 `author-spec` 与 `author-plan` 两个节点各自的 `pin` 声明行，两个名字今天零命中，只有退役那三句的零命中看不见指针缺席），指针写法仍不用 `skill#node` 形（成员标记臂钉在零命中）。 | Claude（编排者 · 2026-12-07） |
| v0.9b | 2026-12-07 | W4 评审 1 的 AD1（编排者按计划写权落）：相位级引擎改动面的读数从 `<base>..HEAD` 收窄到**相位自己的提交**（`a4016047..HEAD`），并把 `words.ts` 的兄弟修（`467d5bd3`，自带 changeset）点名 —— 规格 §5.3 的相位级断言为真，而分支级读数会读到那处兄弟修。 | Claude（编排者 · 2026-12-07） |
| v0.10 | 2026-12-07 | 计划评审 9 的四条全接（0 blocker · 4 warn），`rejected 0`；改动只落在 T1 的 `Files` 与 T3 / T4 / T5 / T6 的 `Steps`、T8 的 `Consumes`，任务 id 集与 `DependsOn` 边不动。T1 的 `Files` 之后写明 §5.3 那一组的归属：`dispatch.test.ts` 归 Task 7，Task 1 与 Task 7 的 `Files` 合起来覆盖相位收口那条读数，并写明 `frame-assembly.test.ts` 是 §5.3 未枚举的同批重读臂（§2.7）—— 相位收口因此读不出一处无人计划的引擎改动；T3 的 Step 5 只读本 Step 新增的那两句摘要句（`A summary this plan carries` · `A summary the document carries`），不再读整任务的累计差；T4 / T5 / T6 的八条 `^### ` 读数从「与改动前同数」换成集合判 —— `git diff -U0` 的 `^+### ` 与 `^-### ` 都为零，行数相同而集合已变的形状因此可红；T8 的 `Consumes` 里那行「仓库纪律」移进 `树上符号（不进入 `U`）`（它的家是 `.changeset/README.md`），`U` 的每个成员都指得到规格的某一节。 | Claude（编排者 · 2026-12-07） |
