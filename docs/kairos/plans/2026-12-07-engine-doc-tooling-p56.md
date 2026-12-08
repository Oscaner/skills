---
title: P56 overall → charter 改名 · 实现计划
doc-type: plan
date: 2026-12-08
slug: 2026-12-07-engine-doc-tooling-p56-design
base: develop
---

## Constraints

- **闭集只能一次改全** —— `DOC_TYPE_VALUES` / `TARGET_TYPE_VALUES` 是字面 union 的来源，改成含 `charter` 的那一分钟起，全部编译点、夹具字符串、分支文件名、图源与 `schema get` 调用必须同批在树上，否则任何一道门都红。这不是可以拆波的选择，是类型系统的约束。
- **提交边界是波次，不是包** —— 一次提交可以同时落 `packages/cdd-engine/**`、`packages/kairos/**` 与 `scripts/**`（波 1 必然如此）；发布是收口时一次。
- **线格式三端同批** —— `INPUT_OVERALL` → `INPUT_CHARTER` 的 producer（引擎的单元表与提示字面）与 consumer（`scripts` 的两处 + 夹具 + 三份技能分支文件的副本）在同一个提交里；分期改的中间那一版，子代理会被指去读一个不存在的单元。
- **消费者面 purity** —— `packages/kairos/skills/**` 是 instruction document：不写程序史、不写相位号、不引引擎内部名。技能说读者能观察到的性质。
- **历史只增不改** —— 两份 `CHANGELOG.md` 里的 `overall` 不动；`.changeset/` 加新条目，不改旧发布记录。
- **级别 minor（D74）** —— 两个包各一条 changeset。

### Task 1: 类型词一次改全 —— 两个元组、全部编译点、名字面

#### Objective
把「文档类型词」的家收成一个：`DOC_TYPE_VALUES` 与 `TARGET_TYPE_VALUES` 是两个唯一手写的元组，`DocType` / `TargetType` 从它们派生（`(typeof …)[number]`），`DOC_TYPE_VALUES satisfies readonly TargetType[]` 判子集；`ReviewKind` 收成 `TargetType` 的折叠派生。同一次改动落全部编译点、169 处内部标识符、六份夹具字符串、分支文件名、图源与三处 `schema get overall` —— 闭集在类型系统里不可分，这一相位的第一波承担它。

#### Files
- Modify: `packages/cdd-engine/src/`
- Modify: `packages/kairos/tests/self-review-obligations.test.ts`
- Create: `packages/kairos/skills/cdd-docs-review/branches/charter.md`
- Delete: `packages/kairos/skills/cdd-docs-review/branches/overall.md`
- Modify: `docs/diagrams/src/`
- Modify: `package.json`
- Modify: `.github/workflows/release.yml`
- Modify: `docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md`
- Modify: `scripts/__tests__/journey-twin.test.ts`

#### Consumes
- 规格 §1.3 的成员集样本表（哪一处是编译错误、哪一处是静默漂移）
- 规格 §1.4 的六→五折叠映射与 §1.1 的 `RENAMED_TYPES` 值域（`Readonly<Record<string, DocType>>`）
- `packages/cdd-engine/src/docs/identity/types.ts#DOC_TYPE_VALUES` 与 `#TARGET_TYPE_VALUES` —— 改写的入口

#### Produces
- `types.ts#DocType` / `#TargetType` —— 从元组派生，各只有一条右式
- `types.ts#RENAMED_TYPES` —— 一行 `overall: "charter"`，退役词唯一的手写处
- `criteria.ts#ReviewKind` —— `Exclude<TargetType, "phase-spec" | "single-spec"> | "spec"`

#### Steps
- 交换两个元组的成员（`overall` → `charter`），把两个 union 改成从元组派生，删掉 `DocType` 的 `Exclude` 右式、保留 `DOC_TYPE_VALUES satisfies readonly TargetType[]` — checkable: `pnpm -C packages/cdd-engine exec tsc --noEmit -p packages/cdd-engine` 在补齐编译点后 exit 0，且 `types.ts` 里 `DocType` 只出现一条赋值右式
- `ReviewKind` 改折叠派生，`REVIEW_CODE_KINDS` / `CodeReviewKind` / `isCodeReviewKind` 零改动（它们只含 `wave` / `branch`） — checkable: `criteria.ts#ReviewKind` 是派生式，`REVIEW_CODE_KINDS` 的 diff 为空
- 逐处编译点改词：`DeclaredRegistries` interface 改 `Record<DocType, ElementRegistry>`；`SCHEMA_TYPE_KEYS` 手改写 `charter`（保留 `phaseSpec` 别名）；`REQUIRED_GROUPS` 内层键保持 `string` 只改词；`IDENTITY_DOC_TYPES` 改 `new Set(DOC_TYPE_VALUES.filter((type) => type !== "plan"))`；`SLOT_WORDS` 改词 — checkable: 这五处各有一条 pin，且 `tsc` 对每一处都不再报错
- `run/index.ts#Run#docLinesOf` 的 `word: "overall"` 与 `Run` 里 `line.word === "overall"` 两处活字面量改词 — checkable: `cdd board` 的 program 行仍取 program seat（不是节点台账）
- 删 `packages/cdd-engine/src/run/ledger/identity.ts#DOC_LINE_WORDS`（零读者） — checkable: `rg DOC_LINE_WORDS` 无输出（exit 1）
- 169 处内部标识符按**保持词位**的替换改词（`Overall` → `Charter` · `OVERALL` → `CHARTER` · `overall` → `charter`），不重命名、不重排 — checkable: `rg -o '[A-Za-z_#]*(overall|Overall|OVERALL)[A-Za-z_]*' packages/cdd-engine/src` 的残余只剩 `types.ts#RENAMED_TYPES` 那一行与英文散文
- `--type` 通道拒绝退役词并**命名新词**，取值从 `RENAMED_TYPES` 读出；hook 落在 `declare.ts#ARGV_CHANNEL.type` 那一行，不是共享的 `VALUE_SHAPES.enum` 形状 — checkable: `cdd review --type overall --dry-run` 印 `did you mean "charter"`；`cdd board --detail overall` 仍印 `must be one of brief | standard | full`
- 三张布局表（`DISPATCH.review` · `DISPATCH.fix` · `REVIEW_VARIANTS`）与 `REVIEW_SHELLS` 的行键随闭集改 — checkable: 四处对象字面量的键集与 `TARGET_TYPE_VALUES` 相同，`tsc` exit 0
- 六份夹具字符串与 charter 的 `doc-type: overall` → `charter` — checkable: `git grep -l 'doc-type: overall'` 只命中两份 CHANGELOG 与本相位自己的文档
- `branches/overall.md` 改名成 `branches/charter.md`（内容不变，标题词随类型词） — checkable: `cdd-docs-review` 的分支文件集与 `DOC_TYPE_VALUES` 一一对应，`pnpm -C packages/kairos test` exit 0
- 图源的 `--type` 词表与流水线交接词改词，然后 `pnpm run emit` — checkable: `pnpm run emit:check` 报 fresh
- `journey-twin.test.ts` 的 `TYPE_WORDS` 改读引擎的 `TARGET_TYPE_VALUES`、删掉 `targetUnion()` 的正则腿、三处反向注入夹具改词 — checkable: `pnpm exec vitest run scripts/__tests__/journey-twin.test.ts` exit 0
- `check:dist-smoke` 的两次 `schema get overall` 与 `.github/workflows/release.yml` 的第三次改成 `charter` — checkable: `pnpm run check:dist-smoke` exit 0

#### Acceptance
- `pnpm run validate` exit 0（root · kairos · engine · tsc ×3 · dist-smoke · version-sync · no-bare-functions）
- `pnpm run emit:check` 报 fresh
- `node packages/cdd-engine/src/bin.ts board --spec docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md` 的 doc 行词是 `charter`
- `node packages/cdd-engine/src/bin.ts review --type charter --dry-run --spec <charter>` 仍拒绝并要 `--spec`（条件必填组未静默失效）
- `node packages/cdd-engine/src/bin.ts board --detail overall` 仍印 `must be one of brief | standard | full`（提示没有渗到别的 enum 通道）
- `git diff --stat` 显示 `packages/cdd-engine/CHANGELOG.md` 与 `packages/kairos/CHANGELOG.md` 为空

#### DependsOn
none

### Task 2: 散文本面 —— 注释与消息字面量逐句判

#### Objective
把机械面之外的 `overall` 逐句判完：判据是替换测试（换成 `charter` 是否仍指同一件东西），候选集是 `git grep -in overall` 的行集减规格 §4 的五类。这一波的范围是**注释**与**渲染给消费者的消息**——两者按语法分开（剥注释得代码 token，注释即散文），不按「消息 / 非消息」分（那没有机械谓词）。清单落 `docs/kairos/records/p56.md#散文残余`，编排者是它唯一的写者。

#### Files
- Modify: `packages/cdd-engine/src/`
- Modify: `packages/kairos/skills/`
- Modify: `packages/kairos/tests/`
- Modify: `scripts/`
- Modify: `docs/kairos/records/p56.md`

#### Consumes
- 规格 §4 的候选集定义与替换测试判据
- `docs/kairos/records/p56.md#量的读数` 的口径（读数不在此重算）

#### Produces
- `docs/kairos/records/p56.md#散文残余` 的清单：一行一句候选 + 一句理由（改 / 留）

#### Steps
- 按 §4 的五步减法定出候选集，逐行判，改产品名、留英文形容词 — checkable: 记录里每一行候选都有理由，且候选集行数与 `git grep -in overall` 减五类后的行数相同
- 引擎的渲染消息（`invariants.ts` 等的拒绝消息正文里的旧 token 与旧类型名列表）改词 — checkable: `rg 'docs/kairos/overalls|overall / phase-spec' packages/cdd-engine/src` 无输出（exit 1）
- 技能散文逐句判：产品名改，英文形容词留 — checkable: `pnpm -C packages/kairos test` exit 0（含 skill-anatomy 的 heading 注册表）

#### Acceptance
- `docs/kairos/records/p56.md#散文残余` 的清单覆盖候选集全集（每一行有理由，无遗漏）
- `pnpm run validate` exit 0
- 两份 `CHANGELOG.md` 的 diff 为空

#### DependsOn
1

### Task 3: 路径根 —— 目录改成 charters，文件名后缀随批

#### Objective
把路径面改成 `charters`：`DOC_ROOT_KEYS` 的成员 `overalls` → `charters`、`DOC_ROOT_SEGMENTS` 的值 → `docs/kairos/charters`、`roots.overalls` 的属性名与全部读取点同批改口；目录用 `git mv` 移动，文件名后缀 `-overall.md` → `-charter.md`。后缀是可选项（身份住 `slug:`），改的理由是面的一致。

#### Files
- Modify: `packages/cdd-engine/src/env/paths/doc-roots.ts`
- Modify: `packages/cdd-engine/src/`
- Modify: `docs/diagrams/src/`
- Create: `docs/kairos/charters/2026-10-10-engine-doc-tooling-charter.md`
- Delete: `docs/kairos/overalls/2026-10-10-engine-doc-tooling-overall.md`
- Modify: `docs/kairos/records/p56.md`

#### Consumes
- `packages/cdd-engine/src/env/paths/doc-roots.ts#DOC_ROOT_KEYS` 与 `#DOC_ROOT_SEGMENTS`
- `packages/cdd-engine/src/docs/world.ts#DocWorld` 的三个根扫描

#### Produces
- `doc-roots.ts#DOC_ROOT_KEYS` 的成员 `charters` 与对应的段值
- `docs/kairos/charters/` 目录与 `*-charter.md` 后缀

#### Steps
- 改 `DOC_ROOT_KEYS` / `DOC_ROOT_SEGMENTS` 与 `roots` 的属性名，全部读取点同批（`world.ts` · `closure.ts` · `invariants.ts` · `docs/index.ts` · `bin.ts`） — checkable: `rg 'roots\.overalls|DOC_ROOT_SEGMENTS\.overalls'` 无输出（exit 1）
- `git mv docs/kairos/overalls docs/kairos/charters`，文件改名为 `…-charter.md` — checkable: `git ls-files '*-overall.md'` 为空（exit 0 且无输出）
- 图源的根表（`docs/kairos/{overalls,specs,plans}`）改词，然后 `pnpm run emit` — checkable: `pnpm run emit:check` 报 fresh，且渲染后的 HTML 里出现 `docs/kairos/charters`
- 记录里指向旧路径的引用改口 — checkable: `rg 'docs/kairos/overalls' docs/kairos/records packages/kairos/skills` 无输出（exit 1）

#### Acceptance
- `pnpm run validate` exit 0
- `pnpm run emit:check` 报 fresh
- `node packages/cdd-engine/src/bin.ts board --spec docs/kairos/charters/2026-10-10-engine-doc-tooling-charter.md` 找到 charter 并打印 `v6.1`
- `git ls-files '*-overall.md'` 输出为空

#### DependsOn
1, 2

### Task 4: token 面与探针 —— 线格式三端同批，六条断言常驻

#### Objective
把 `INPUT_OVERALL` 改成 `INPUT_CHARTER`，三端同批：producer（引擎的单元表 + 三处 `cell(...)` + 五行行内提示）、consumer（`scripts/monitor-dispatch.ts` 的单元表与四处夹具、三份技能分支文件的 token 副本）。同时落 `check-retired-words` 的六条断言（①–⑤ 读命名源，⑥ 读代码 token 层、豁免 `RENAMED_TYPES` 自己的那一行），并把 engine 与 kairos 的同版本升级写进三处 README 与 `.changeset/README.md`。

#### Files
- Modify: `packages/cdd-engine/src/run/dispatch/values.ts`
- Modify: `packages/cdd-engine/src/surface/render/templates.ts`
- Modify: `scripts/monitor-dispatch.ts`
- Modify: `scripts/__tests__/monitor-dispatch.test.ts`
- Modify: `packages/kairos/skills/cdd-docs-review/branches/`
- Modify: `scripts/run.ts`
- Create: `scripts/__tests__/retired-words.test.ts`
- Modify: `package.json`
- Modify: `README.md`
- Modify: `README.zh-CN.md`
- Modify: `packages/kairos/README.md`
- Modify: `packages/kairos/README.zh-CN.md`
- Modify: `packages/cdd-engine/README.md`
- Modify: `packages/cdd-engine/README.zh-CN.md`
- Modify: `AGENTS.md`
- Modify: `.changeset/README.md`
- Create: `.changeset/p56-overall-to-charter.md`

#### Consumes
- 规格 §2.4 的三端清单与 §3.1 的六条断言与 §3.2 的「只读命名源」
- `packages/cdd-engine/src/run/dispatch/values.ts#PATH_CELLS` 的 `anchor: "document"` 三项

#### Produces
- `values.ts#PATH_CELLS` 的单元 `INPUT_CHARTER` 与 `templates.ts` 的对应提示字面
- `scripts/run.ts check-retired-words` 子命令与 `package.json#scripts.validate` 的挂载
- 三处 README 的 lockstep 句与 `.changeset/README.md` 的第八条约束

#### Steps
- 引擎侧：`PATH_CELLS` 的单元、三处 `cell("INPUT_OVERALL", …)`、五行行内提示（`fix` 行 · `may.amend` 行 · `docs-fix` 行 · `PROGRAM_CHARTER_CLAUSE` · `CODE_CRITERIA`）改词 — checkable: `rg INPUT_OVERALL packages/cdd-engine/src` 无输出（exit 1）
- 消费者侧：`scripts/monitor-dispatch.ts#PATH_CELLS` 改成从引擎的 `PATH_CELLS` 取 `anchor: "document"` 的子集（不是 `Object.keys` 的全部九项）、四处夹具改词、三份技能分支文件的 token 副本改词 — checkable: `rg INPUT_OVERALL` 全仓无输出（exit 1）
- 新增 `check-retired-words`：①–⑤ 各读一个命名源（`DOC_TYPE_VALUES` · `TARGET_TYPE_VALUES` · `DOC_ROOT_KEYS` 与 `DOC_ROOT_SEGMENTS` · `PATH_CELLS` 的 document 子集 · `git ls-files '*-<退役词>.md'`），⑥ 剥注释后扫 `packages/cdd-engine/src` 与 `scripts` 的代码 token 并为 0（豁免 `types.ts#RENAMED_TYPES` 的那一行） — checkable: `node scripts/run.ts check-retired-words` exit 0，且给 `RENAMED_TYPES` 加一行 `plan: "phase-spec"` 时 ①–⑤ 全红
- 挂进 `package.json#scripts.validate`（与 `check:no-bare-functions` 并列） — checkable: 从 `validate` 链里删掉它后 `pnpm run validate` 仍绿但 `check-retired-words` 单独红——即它确实在链上
- 四个 README 与 `AGENTS.md` 的 `overall` 逐处改口（engine README 的文档类型表 · `AGENTS.md` 的 layout 行与纪律引用），lockstep 句写在根 `README.md` 的 `### What gets installed` 表旁与 `packages/kairos/README.md` 的 `## Installation`，两份 `README.zh-CN.md` 同步；`.changeset/README.md` 补第八条约束 — checkable: `rg -w overall README.md README.zh-CN.md packages/*/README*.md AGENTS.md` 无输出（exit 1），且 `pnpm exec vitest run scripts/__tests__/` exit 0（含 `presentation-surface.test.ts` 的 `MIRROR_PAIRS`） — checkable: `pnpm exec vitest run scripts/__tests__/` exit 0（含 `presentation-surface.test.ts` 的 `MIRROR_PAIRS`）
- 两个包各一条 minor changeset — checkable: `pnpm exec changeset status` 列出 cdd-engine 与 kairos 的 minor

#### Acceptance
- `pnpm run check-retired-words` exit 0（六条断言全绿）
- `pnpm run validate` exit 0
- `rg INPUT_OVERALL` 与 `rg 'docs/kairos/overalls'` 全仓无输出（各自 exit 1）
- 三处 README 各有一句写死 engine 与 kairos 必须同版本升级，且中英成对
- `pnpm exec changeset status` 列出两个包的 minor

#### DependsOn
1, 2, 3

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-08 | 初稿：四波按面切（类型词 · 散文 · 路径根 · token 与探针），波 1 承担闭集的一次改全 | Claude Opus 5（编排者） |
