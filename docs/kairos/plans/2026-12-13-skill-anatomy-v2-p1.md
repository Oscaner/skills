---
title: 技能骨架 v2 · P1 契约与检查面 · 实现计划
doc-type: plan
date: 2026-12-13
slug: 2026-12-13-skill-anatomy-v2-p1-design
base: develop
---

## Constraints

实现子读到的约束面 —— 每一条都是它在自己的回合里必须守住的东西；机械读数住在各任务的 `Steps` / `Acceptance` 里，`charter 是契约` 与 `跨相位不越界` 两条没有机械读数，由评审的人工通读守住（后者另有一条读侧的锚：Task 4 的 `Consumes` 点到 §3.3 的那一格）：

- **声明面一处**：段键、四字段形态、family 表、成员表、标题域全在 `packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY`。探针从它读，不第二处登记、不手抄读数；`identity.test.ts` 的「`const SKILL_ANATOMY` 只有一处」那条 pin 因此不能被夹具绕开 —— 夹具用 `{ ...SKILL_ANATOMY, disciplineStage: "closed" }`，不新开一份常量。
- **派生不手抄**：`words:` 的成员集合由声明面导出（规格 §1.4 那句性质是它唯一的家）。任何一份手写的成员字面清单都是漂移点；臂 (d) 的判据必须读派生，不读一份名单。
- **消费面纯**：技能文本里不出现引擎源码路径、不出现引擎内部符号名。`cdd-close` / `cdd-docs-fix` 的新文本由 `grep-sweep-regression` 的零命中兜底。
- **零裸函数**：新判据是 `SkillAnatomyCheck` 的 `static`；需要静态面时按既有先例带一行 `// biome-ignore` reason。
- **charter 是契约**：不重开「一段 · 四条臂 · `disciplineStage` 两态 · 四类成员」。发现 charter 与树冲突时回填 charter，再改代码。
- **版本级**：消费面字节变化按 charter 的判据发 `minor`，两个包各一条。
- **跨相位不越界**：`cdd-dev` 与 `skill-surface-consistency` 的 ⑲ 臂属 P2，本相位不改它们。
- **`checkable` 的形状**：一条 `checkable` 只有三种合法形状 —— ① 退出码（`pnpm exec tsc …` · `vitest run …`）；② **从声明面派生的读数**（`node -e` 直接 import 引擎或探针的 `.ts`，断言一个数据事实；Node 26 原生可读 `.ts`）；③ **文件自身结构的切片读数**（先按段或按块切出被审的那一段，再在片内读）。**对全文做无锚的字面子串计数不是合法形状** —— 它在自己点名的违规上照样绿：`"disciplines"` 被格式化器去掉引号后只剩 `public` 一处，`route` 在 `### finish?` 的散文里出现三次而与 gate 行名无关。**零命中禁令不受此限** —— 它判的是「没有出现」，不是「出现了几次」。

### Task 1: 声明面与类型：一个段键、两个表、两态开关、标题域

#### Objective
`SKILL_ANATOMY` 增 `disciplines` 段键（落 `sectionRegistry.public`，排在既有四项之后）、`disciplineElements` 四字段（键即 label 印出来的显示名）、`disciplineFamilies` 五行、`authorityMembers` 四类、`sectionRegistry.headingKinds.title` 与顶层 `disciplineStage: "seeded"`；同时把 `wording.headingKindRule` 收窄为「`## Node Definitions` 段内的 `### `」。类型侧同批：`SkillAnatomyContract` 增四个成员、`AnatomySectionRegistry.headingKinds` 增 `title`、`disciplineStage` 声明为 `"seeded" | "closed"` 两值联合（不吃 `as const` 收出的字面量）。段键进 `public` 的同一步落 `missing public section` 的 stage-aware 存在判（`static publicSectionProblem(src, anatomy)`，`## Disciplines` 那一条读 `disciplineStage`）并接上 `check()` 的 `for (const key of reg.public)` —— 否则本波交付后凡缺 `## Disciplines` 的技能各产一条 `missing public section`，而本任务的读数看不见那个红。

#### Files
- Modify: `packages/cdd-engine/src/docs/identity/skill-anatomy.ts`
- Modify: `packages/kairos/tests/skill-anatomy.test.ts`（只加 `publicSectionProblem` 这一个 `static` 与它的一对夹具，Task 2 写余下两个判据 —— 两波不共写同一条判据）

`git ls-files packages/cdd-engine/src/docs/identity/skill-anatomy.ts packages/kairos/tests/skill-anatomy.test.ts` 必须命中两行；少一行即失败。

#### Consumes
- 规格锚：§1.1 段键与四字段 grammar · §1.1 stage-aware 存在判（`publicSectionProblem` 的 `## Disciplines` 那一半）· §1.1 类型侧与常量同批 · §1.2 `disciplineStage` 两态 · §1.4 两张表（`disciplineFamilies` · `authorityMembers`）。
- 树上的符号：`packages/cdd-engine/src/docs/index.ts` —— `docs` 切片的唯一入口，签名不变；`skill-anatomy.ts` 既有的 `sectionRegistry` · `nodeElements` · `wording` 形状（新键照它们的形状写）。
- 前序交付：无（本计划第一个任务）。

#### Produces
`SKILL_ANATOMY.disciplineStage` · `.disciplineElements` · `.disciplineFamilies` · `.authorityMembers` · `.sectionRegistry.sections.disciplines` · `.sectionRegistry.headingKinds.title`，以及 `SkillAnatomyContract` 的同名成员 —— 这六个是后续任务唯一读取的数据面。另交付 `SkillAnatomyCheck.publicSectionProblem`（`## Disciplines` 的 stage-aware 存在判）与它的一对夹具，Task 2 只接线不重写。

#### Steps
- 在 `sections` 里加 `disciplines: { heading: "## Disciplines" }`，并把 `"disciplines"` 放进 `sectionRegistry.public` —— checkable: `node -e 'const m = await import("./packages/cdd-engine/src/docs/identity/skill-anatomy.ts"); const r = m.SKILL_ANATOMY.sectionRegistry; console.log(JSON.stringify([r.public.includes("disciplines"), r.sections.disciplines?.heading]))'` 打印 `[true,"## Disciplines"]`（今天打印 `[false,null]`）。派生读数不碰引号也不碰缩进 —— 段键照同级的 `flowDigraph` 那样不引号（格式化器会把多余引号删掉），引号计数因此不是判据。
- 加 `disciplineElements`（四个 pattern，照 `nodeElements` 的形状，**键就是 label 印出来的显示名**：`"Applies to"` · `"Rule"` · `"Reason"` · `"Authority"`。不复用 `nodeElements` 的小写键，因为规格 §2.5 的 label 已是标题式（`**Authority**`，不是 `**authority:**`）—— 键取显示名，label 就不需要一张手写的「键 → 显示名」映射表，而「键原样印进粗体」这条先例（`nodeElements` 的 `do` · `read` … 印出 `**do:**`）照旧成立）与 `disciplineFamilies`（五行，键为纪律标题原文）。两条在场 label 的形状由这组键唯一决定，别处不再写第二份：`discipline <title>: missing its **<key>** field` 与 `discipline <title>: empty **<key>**`，`<title>` 是纪律的 `### ` 标题原文、`<key>` 是上面四个键之一、原样落进粗体 —— checkable: `node -e 'const m = await import("./packages/cdd-engine/src/docs/identity/skill-anatomy.ts"); console.log(JSON.stringify(Object.keys(m.SKILL_ANATOMY.disciplineFamilies)))'` 打印五个标题原文（`Invocation discipline` · `Dispatch boundary` · `Failure face` · `Finish is the terminal gate` · `The division with the dispatch band`）—— 键写成 family 名即失败，family 值不进这条读数。
- 加 `authorityMembers` 与顶层 `disciplineStage: "seeded"`：`authorityMembers: { words: { kind: "rendered-label" }, typed: ["failure-modes:self", "human-gate", "procedure:self"] }` —— `words` 那一格声明的是**类**（一个渲染标签），成员集合由探针的臂 (d) 从声明面导出，不手写名单 —— checkable: `rg -n '^  disciplineStage: "seeded",$' packages/cdd-engine/src/docs/identity/skill-anatomy.ts` 打印恰好一行。pattern 只数常量那一行：常量成员写 `disciplineStage: "seeded",`（以逗号收尾），接口成员以 `;` 收尾，`^  disciplineStage:` 会同时命中两者（现成读数：`rg -n '^  sectionRegistry:'` 今天打印 `129` 与 `182`），故不许用。
- 落 `static publicSectionProblem(src, anatomy): string[]`（四个既有公共段照旧产出，`## Disciplines` 那一条按 `anatomy.disciplineStage` 定），把 `check()` 的 `for (const key of reg.public)` 接上它，并写它的一对夹具 —— checkable: 同一份无 `## Disciplines` 的源码配 `{ ...SKILL_ANATOMY, disciplineStage: "closed" }` 产出一条，配 shipped 常量（`seeded`）时零条；`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 通过（性质：`seeded` 下凡缺 `## Disciplines` 的技能都不产 `missing public section`）。
- 在 `SkillAnatomyContract` 与 `AnatomySectionRegistry` 上补类型（四成员 + `headingKinds.title`，`disciplineStage: "seeded" | "closed"`），并把 `wording.headingKindRule` 改写为限定 `## Node Definitions` 段的句子 —— checkable: `pnpm exec tsc --noEmit -p packages/cdd-engine` 退出 0，只判退出码（该命令在 TTY 上打印 `TypeScript: No errors found`、重定向后才零字节，输出随 TTY 变化，不作判据）。

#### Acceptance
`pnpm exec tsc --noEmit -p packages/cdd-engine` 退出 0（只判退出码，Step 里同一条命令的说明是它唯一的读数定义）；`pnpm -C packages/cdd-engine exec vitest run src/docs/identity/__tests__/identity.test.ts` 通过（`[...public, ...conditional]` 的并集等式与「`const SKILL_ANATOMY` 一处」两条 pin 原样成立，不改测试）；`rg -n '^  disciplineStage: "seeded",$' packages/cdd-engine/src/docs/identity/skill-anatomy.ts` 打印恰好一行 —— 一条都不打印或多于一行即失败；`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 通过 —— 本波交付后该套件是绿的：`publicSectionProblem` 的 stage 判与它的一对夹具随本任务落地，红不留给下一波。

#### DependsOn
none

### Task 2: 标题域与四字段在场判的 `static` 入口

#### Objective
在 `SkillAnatomyCheck` 上落两个 `static` 判据，各自返回 label 数组、`skill` 由 `check()` 补：`titleProblem(src, anatomy)`（`# ` 行数一个谓词 —— 只数 front-matter 之后、首个 `## ` 之前的那一个窗口 —— 加三条互斥 label：缺行 · 多于一行 · 恰好一行而 `# ` 之后无内容）、`disciplinePresenceProblem(src, anatomy)`（四字段以非空值逐条在场，缺字段与空值各一条 label；不以「段内至少一条纪律」为前提 —— 空段合法）。两者接进 `check()` 的聚合面，`check()` 只补 `skill` 与聚合。`publicSectionProblem` 已随 Task 1 落地，本任务不给它写第二份，只确认 `check()` 对它也只补 `skill`。

#### Files
- Modify: `packages/kairos/tests/skill-anatomy.test.ts`

`git ls-files packages/kairos/tests/skill-anatomy.test.ts` 必须命中；未命中即失败。

#### Consumes
- 规格锚：§1.3 `# ` 标题域（三条 label · 读数底两步 · **窗口** · 四条邻居）· §2.5 四字段的在场判（非空值 + 两条 label）· §1.1 空段合法（在场判不以「段内至少一条纪律」为前提）· §2 入口两形与 `check()` 的定位 · §2.6 成对夹具。
- 树上的符号：既有的 `analyzeSkill(name, src)` / `stripFences(src)` 解析面，签名不变。
- 前序交付：`skill-anatomy.ts#SKILL_ANATOMY` 的六个成员（Task 1 产出）。

#### Produces
`SkillAnatomyCheck.titleProblem` · `.disciplinePresenceProblem` 两个 `static`（返回 `string[]`），供 Task 3 的夹具与 `check()` 共用。

#### Steps
- 落 `static titleProblem(src, anatomy): string[]`：**它只有一个谓词** —— front-matter 之后、**首个 `## ` 之前**、以 `# ` 开头的非空行数；读数分两步 —— 先剥 front-matter 的 `---` 围栏，再过 `stripFences`；条数由 `^# ` 数出，`headingKinds.title.pattern` 只判内容、不参与计数 —— checkable: 同一步的夹具三条违规各红在自己的 label、**四条邻居**不红：一行带标题 · 一行带标题 + 围栏内一条 `# install …` · 一行带标题 + front-matter 内一行 `# ` 注释 · 一行带标题 + `## Invariants` 段内一行 `# note`（第二条证的是 `stripFences` 之后才计数 —— 围栏内的 `# install …` 不算标题；第三条证的是读数底的第一步「先剥 front-matter 围栏」—— 一个从第 0 行起算的实现会把它数成第二条 `# ` 行；**第四条证的是窗口**：`# note` 落在首个 `## ` 之后不计入条数，一个在整份正文里数 `^# ` 的实现会把它数成第二条 `# ` 行而红，所以这一条对「有没有窗口」不是盲的）。
- 落 `static disciplinePresenceProblem(src, anatomy): string[]`：四个字段逐条非空（键与两条 label 的形状住在 Task 1 的 `disciplineElements` 那一句，本任务不另写一份）—— checkable: 缺 `Authority` 的源产 `discipline <title>: missing its **Authority** field` 整串（`<title>` 是该纪律的标题原文；断言取整串相等，不是 `toContain` —— 前缀与纪律标题名因此都在读数里），四字段齐备但 `Applies to` 冒号后只留空白的源产 `discipline <title>: empty **Applies to**` 整串（同一形态，不另开句式），写了 `## Disciplines` 而段内一条纪律都没有的源产零 finding（空段合法，不写占位行）。
- 把两个 `static` 接进 `check()` 的聚合（补 `skill`），并确认 `publicSectionProblem` 只有 Task 1 落的那一份（本任务不复制它的 stage 分支）—— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 通过。

#### Acceptance
`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 通过且零 finding；`pnpm exec tsc --noEmit -p packages/kairos/tests` 退出 0；两条在场判的成对夹具按 §2.6 的形状齐备：`disciplinePresenceProblem` 一对 + 空值违规一条 + 空段一条零 finding（两条 label 均以整串相等断言，前缀与纪律标题名都在读数里）· `titleProblem` 三条违规 + **四条邻居**（一行带标题 · 围栏内一行 `# install …` · front-matter 内一行 `# ` 注释 · `## Invariants` 段内一行 `# note` —— 第四条证窗口，无窗口的全文计数对它红）—— 这些夹具全在同一文件的同一处断言（`publicSectionProblem` 的一对随 Task 1 交付，本行不重数）。

#### DependsOn
1

### Task 3: 四条臂、h3 按段收窄与 `check()` 接线

#### Objective
落四条臂的 `static` 判据并接进 `check()`：单源臂 (a) 标题闭集（`disciplineFamilies` 行集）· (b) 双向（`Applies to` 的每个值落在 mermaid 的 rect ∪ diamond 标签集内；`Do` 块含 `cdd-engine@latest (implement|review|fix)` 的节点必须被至少一条纪律点名）· (d) 成员归属（`words:` 中段落在派生集合；非 `words:` 值必须是三类字面量这一；空值让开）；分区臂 (c) `familyEquality(rows)`（行类型 `{ skill, family, applies, rule, reason, authority }`，只比 `rule` · `reason` · `authority`，`applies` 读到不进比较）。同时把 `unregistered ### heading(s)` 改成按段判的派生式（`## Node Definitions` 套节点标题形态 · `## Disciplines` 交臂 (a) · 其余一律产出），`orphan ### section` 做同一步收窄并记明行为中性。

#### Files
- Modify: `packages/kairos/tests/skill-anatomy.test.ts`

`git ls-files packages/kairos/tests/skill-anatomy.test.ts` 必须命中；未命中即失败。

#### Consumes
- 规格锚：§2.1–§2.4 四条臂（每条臂的判据与 label 前缀）· §2 入口两形与 `check()` 的定位（单源臂返回 label 数组 · 分区臂自带 `skill`）· §2.6 成对夹具 · §1.4 的三处声明面（`words:` 成员集合的导出源）· §1.1 的 h3 按段收窄（`## Node Definitions` 套节点形态 · `## Disciplines` 交臂 (a) · 其余一律产出）。
- 树上的符号：`analyzeSkill` 的 `an.headings.h3` / `an.sections` 读数面与 `digraphSection` 的切片行为（既有）。
- 前序交付：`SkillAnatomyCheck.publicSectionProblem`（Task 1）· `.titleProblem` · `.disciplinePresenceProblem`（Task 2）与 `SKILL_ANATOMY.disciplineFamilies` / `.authorityMembers` / `.disciplineElements`（Task 1 的数据面）。

#### Produces
`SkillAnatomyCheck.disciplineFamilyProblem`（臂 (a)）· `.appliesToProblem`（臂 (b)）· `.familyEquality(rows)`（臂 (c)）· `.authorityMemberProblem`（臂 (d)）四个 `static`，与 `check()` 的派生 · 聚合接线。

#### Steps
- 落臂 (a)(b)(d) 三个单源 `static`（返回 `string[]`），label 分别以 `arm (a):` · `arm (b) existence:` / `arm (b) coverage:` · `arm (d):` 开头（臂 (c) 的 `arm (c):` 前缀由 Step 2 的分区入口自己带）—— checkable: 成对夹具按 §2.6 的形状齐备（条数与分工由本任务的 Acceptance 列，本节不重数），每对里违规只红在自己的 label、邻居零 finding。
- 臂 (d) 的成员集合**从声明面导出**，判据不持有一份标签名单：三处声明面是 `WORDS` 声明的标签 · 渲染面写死并印出的 `<label>: ` · 派发面声明的旗标（规格 §1.4）—— checkable 两半：夹具里 `words:status:`（由声明面派生的标签）绿、`words:summary:`（由派生排除的 capsule 内容格）红、`words:nonsense` 红；再把判据体切出来读 `awk '/static authorityMemberProblem/,/^  }$/' packages/kairos/tests/skill-anatomy.test.ts`，其中 `grep -c 'WORDS\|COMMAND'` 至少一行、`grep -c '\[[[:space:]]*"'` 为零行（字面量名单不参与判定，导出集合才是成员面）。
- 落臂 (c) 的分区入口 `static familyEquality(rows): AnatomyFinding[]`，行键叫 `family` —— checkable: 两条同 family、`rule` 差一字节的合成行产出 finding；同 family、三字段相同而 `applies` 不同的两条合成行零 finding。
- 把 `unregistered ### heading(s)` 改成按段判：`## Node Definitions` 段内套 `headingKinds.nodeName`、`## Disciplines` 段内不判（交臂 (a)）、其余一律产出 —— checkable: `## Invariants` 段里一行 `### foo` 产出 finding，前导区一行 `### foo` 产出 finding，`## Node Definitions` 里一行 `### `node`` 零 finding，mermaid 之后一行 `### x` 产出 finding。
- 在 `check()` 里派生分区（按 `disciplineFamilies` 把每条纪律归入 family，把派生出的 family 名填进 `family` 列）并逐条调用四个 `static`，`check()` 自己不写这四条臂与三条在场与存在判的判据体 —— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 通过。

#### Acceptance
`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 通过且零 finding；`pnpm exec tsc --noEmit -p packages/kairos/tests` 退出 0；`pnpm -C packages/kairos exec vitest run tests/grep-sweep-regression.test.ts` 通过（消费面纯的零命中不被新文本打破）；四条臂的成对夹具按 §2.6 的形状展开 —— 臂 (a) 一对 · 臂 (b) existence 一对 + coverage 一对 · 臂 (c) 两条合成行 · 臂 (d) 成员违规一对 + 形态违规一对（`Authority: status:` 这类无 `words:` 前缀的值是一条形态违规，与成员违规各自只红在自己的 label 上）· 臂 (d) 的 `typed` 三格通过夹具三条（`failure-modes:self` · `human-gate` · `procedure:self` 各一条，各只调 `authorityMemberProblem` 且零 finding —— 规格 §2.4 的「三类字面量各有一条通过 fixture」由这三条承接，它们与上述两条违规同处断言）（三条在场与存在判的成对夹具由 T1 与 T2 的验收承担，本行不重数）；臂 (b) 的两向不得被一句「至少一对」合成一对，一个只做 existence 的夹具集合不算齐备；臂 (d) 的成员面读导出集合而不是字面量名单 —— 成员违规取 `words:summary:`、邻居取 `words:status:`，两格的归属都由派生决定；臂 (c) 的 finding label 以 `arm (c):` 开头；每条夹具只调 `static`、不经 `SKILL_DIRS`；夹具拥有自己的名字 —— 每个 inline 夹具用中性 slug（如 `2026-01-01-demo-p39-design`），`rg -n 'docs/kairos/' packages/kairos/tests/skill-anatomy.test.ts` 零命中 —— 这份读数覆盖 T2 与 T3 写进同一文件的所有 inline 夹具。

#### DependsOn
2

### Task 4: `cdd-close` 迁移：四条纪律、零前导段落

#### Objective
把 `cdd-close` 的四个前导子句搬进 `## Disciplines`（标题 · family · `Authority` · `Applies to` 全按规格 §3.1 的表），程序介绍移入 front-matter `description`，前导段落清空到零；`invocation-discipline` / `dispatch-boundary` / `failure-face` 三条用规格 §3.3 的 canonical 文本（写成读者义务、不枚举引擎产物），`finish-gate` 搬原文但删掉其中的引擎措辞枚举。

#### Files
- Modify: `packages/kairos/skills/cdd-close/SKILL.md`

`git ls-files packages/kairos/skills/cdd-close/SKILL.md` 必须命中；未命中即失败。

#### Consumes
- 规格锚：§3.1 的表（四条纪律的 `Authority` 与 `Applies to`）· §3.3 的 canonical 文本归属与否定式判据 · §3.3 的跨相位那一格（⑲ 臂与 canonical 正面冲突，处置注册在 charter 的 P2 结论格，本相位不改那条臂）。
- 树上的符号：`packages/kairos/skills/cdd-close/SKILL.md` 的既有正文与其 digraph 节点集（三个 rect 加 `finish?`）。
- 前序交付：`SKILL_ANATOMY.disciplineFamilies` 的五行为标题键（Task 1），臂 (a)(b)(d) 的判据（Task 3）。

#### Produces
`cdd-close` 的四条纪律块（标题与 family 与 `disciplineFamilies` 的五行一致），以及一个空的前导区（front-matter 之后只有一行 `# ` 标题）。

#### Steps
- 删前导段落（`# ` 行之后的全部散文），把程序介绍一句并进 front-matter `description` —— checkable: `awk '/^---$/{n++; if(n==2){p=1; next}} p&&/^## /{exit} p&&NF' packages/kairos/skills/cdd-close/SKILL.md` 只打印 `# Kairos CDD-Close` 一行。
- 写 `## Disciplines` 段，四条纪律各带四个字段，取值照规格 §3.1 —— checkable: `rg -c '^- \*\*(Applies to|Rule|Reason|Authority)\*\*: ' packages/kairos/skills/cdd-close/SKILL.md` 命中 16 行（四条 × 四字段）。
- 三条 family 纪律按 canonical 文本写、`finish-gate` 搬到单例时删掉其中的枚举（同受这一否定式约束）：正文不枚举 gate 行名 / 身份字段 / capsule 槽名字面清单 —— checkable: **三个半边合成一条派生读数**（T5 用同一条命令），禁集全部从声明面派生、不手挑 —— gate 行集 `CDD_BLOCKED_GATES` · 身份字段名（`WORDS.inFlight` 的各字符串里 `{pid}` · `{command}` · `{startedAt}` 三个占位符剥括号后的名字，因此它们随词表自动变）· capsule 的五个站标签与三个槽名（`WORDS.capsule.stations` · `WORDS.capsule.slots`）；读数只落在 `## Disciplines` 段的切片内，并剔掉 `- **Authority**:` 字段行 —— 那一格正是引擎产物合法的家，留着它会命中 `words:status:` 自己的标签、读数在自己的合法交付上恒红 —— `node -e 'const fs = await import("node:fs"); const w = (await import("./packages/cdd-engine/src/surface/words/words.ts")).WORDS; const gates = (await import("./packages/cdd-engine/src/surface/index.ts")).CDD_BLOCKED_GATES; const held = Object.values(w.inFlight).filter((v) => typeof v === "string").join(" "); const ids = [...held.matchAll(/\{(pid|command|startedAt)\}/g)].map((m) => m[1]); const cap = [...Object.values(w.capsule.stations), ...Object.values(w.capsule.slots)]; const forbid = [...new Set([...gates, ...ids, ...cap])]; const md = fs.readFileSync(process.argv[1], "utf8"); const start = md.indexOf("\n## Disciplines"); if (start < 0) { console.log(JSON.stringify(["missing section"])); } else { const end = md.indexOf("\n## ", start + 1); const sec = md.slice(start, end < 0 ? md.length : end); const prose = sec.split("\n").filter((l) => !/^-\s\*\*Authority\*\*:/.test(l)).join("\n"); const hit = (t) => new RegExp("(^|[^A-Za-z0-9_-])" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[^A-Za-z0-9_-])").test(prose); console.log(JSON.stringify(forbid.filter(hit))); }' packages/kairos/skills/cdd-close/SKILL.md` 打印 `[]`（今天打印 `["missing section"]` —— 段还没有）。三个半边各有一个命中样本，各打印自己那一格：闸门行（`in-flight` · `carrier`）· 身份字段（`pid` · `command`）· 槽名（`status` · `handoff`）；同一段合法纪律（四字段齐备、`Authority: words:CDD_BLOCKED:`）打印 `[]`。切片止于下一个 `## ` 标题，`### finish?` 的 `Do` 因此不在片内：那里三处裸词 `route` 是散文动词与否定句，不是行名；片内按词形读而不按子串读，`routes the outcome` 这类屈折动词不命中，裸枚举照样命中。
- **canonical 文本的家就是这三块纪律本身**：`cdd-close` 是这三个 family 的第一个成员，它的 `Rule` / `Reason` 字节即 canonical，P2 迁移另三份技能时采用同一份字节、只写各自的 `Applies to` —— checkable: 从 `cdd-close/SKILL.md` 里这三块纪律的 `Rule` / `Reason` 各取一行原文，`rg -F --count-matches '<该值>' packages/ docs/` 每个值打印 1（打印 2 即出现第二份拷贝）；计划不另设 canonical 文件。

#### Acceptance
`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 通过且 `cdd-close` 零 finding（四条纪律过臂 (a) 的行集、臂 (b) 的存在向、臂 (d) 的成员归属）；`pnpm -C packages/kairos exec vitest run tests/grep-sweep-regression.test.ts` 通过；前导段落读数为零、纪律字段计数为 16、否定式的派生禁集打印 `[]` —— 三条读数都由上面 Steps 的命令打印（最后一条与 T5 共用同一条命令）。

#### DependsOn
3

### Task 5: `cdd-docs-fix` 迁移：一条纪律、零前导段落

#### Objective
把 `cdd-docs-fix` 的那一条跨节点规则（band 与 check 子句的分工）搬成 `## Disciplines` 里的一条纪律（family `band-division`、`Authority: procedure:self`、`Applies to` 四个节点），程序介绍移入 front-matter `description`，前导段落清空到零。

#### Files
- Modify: `packages/kairos/skills/cdd-docs-fix/SKILL.md`

`git ls-files packages/kairos/skills/cdd-docs-fix/SKILL.md` 必须命中；未命中即失败。

#### Consumes
- 规格锚：§3.2 的表（一条纪律的 `Authority` 与四个 `Applies to` 值）· §3.3 的否定式判据（`band-division` 是单例，搬原文但把枚举删掉）。
- 树上的符号：`packages/kairos/skills/cdd-docs-fix/SKILL.md` 的既有正文与其 digraph 的四个 rect 节点（两个 circle 终态不在节点集内）。
- 前序交付：`SKILL_ANATOMY.disciplineFamilies` 的 `band-division` 一行（Task 1），臂 (a)(b)(d) 的判据（Task 3）。

#### Produces
`cdd-docs-fix` 的一条纪律块（标题 `The division with the dispatch band`、family `band-division`），以及一个空的前导区。

#### Steps
- 删前导段落，程序介绍并进 front-matter `description` —— checkable: `awk '/^---$/{n++; if(n==2){p=1; next}} p&&/^## /{exit} p&&NF' packages/kairos/skills/cdd-docs-fix/SKILL.md` 只打印 `# Kairos CDD-Docs-Fix` 一行。
- 写 `## Disciplines` 段的一条纪律，四字段齐备、`Applies to` 点名 `read-findings` · `apply` · `sweep` · `dispositions` —— checkable: `rg -c '^- \*\*(Applies to|Rule|Reason|Authority)\*\*: ' packages/kairos/skills/cdd-docs-fix/SKILL.md` 命中 4 行。
- 这条纪律的 `Rule` 写成读者义务、正文不枚举引擎产物，且它的字节全树只有一份 —— checkable: 前一半与 T4 第 3 条**同一条**命令，只把它末尾的路径换成 `packages/kairos/skills/cdd-docs-fix/SKILL.md`（命令与它的派生禁集只在 T4 写一份，本步不复制），打印 `[]`（今天打印 `["missing section"]` —— 段还没有；三个半边在这里同样成立，`band-division` 的 `Rule` 不点名任何引擎产物）；后一半取该 `Rule` 值的一行原文，`rg -F --count-matches '<该值>' packages/ docs/` 打印 1（`band-division` 是单例，第二份拷贝即失败；读数形状与 T4 的 canonical 计数同形）。

#### Acceptance
`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 通过且 `cdd-docs-fix` 零 finding（一条纪律过臂 (a) 与臂 (d)，零派发面因此臂 (b) 的覆盖向对它不要求任何纪律）；否定式的派生禁集以本技能路径打印 `[]`（T4 Step 3 那条命令）；`pnpm -C packages/kairos exec vitest run tests/grep-sweep-regression.test.ts` 通过。

#### DependsOn
3

### Task 6: changeset 与整门

#### Objective
为两个包各写一条 `minor` changeset（消费面字节变化：骨架契约与两份技能文本），并跑完整门确认 `seeded` 下整门绿。

#### Files
- Create: `.changeset/skill-anatomy-v2-p1.md`

`git ls-files .changeset/skill-anatomy-v2-p1.md` 在本任务之前必须**不命中**；命中即失败（该路径被占用）。

#### Consumes
- 规格锚：Constraints 的「版本级」一条（消费面字节变化发 `minor`）。
- 树上的符号：`.changeset/README.md` 的格式与级别判据（`minor` 判据住那里，不在此复述）。
- 前序交付：Task 4 与 Task 5 的两份技能文本（changeset 的摘要点名它们）。

#### Produces
`.changeset/skill-anatomy-v2-p1.md` —— 两个包各一条 `minor`。

#### Steps
- 写 changeset（`@oscaner-skills/cdd-engine` 与 `@oscaner-skills/kairos` 各一条 `minor`），摘要点名「骨架契约增一个类型化段与四条臂 · 两份技能迁入」—— checkable: `rg -c '^"@oscaner-skills/(cdd-engine|kairos)": minor$' .changeset/skill-anatomy-v2-p1.md` 命中 2 行（行锚定的行计数，不是全文子串计数）。

#### Acceptance
`pnpm run validate` 退出 0（八条链：`emit:check` · 根 vitest · kairos · engine · typecheck ×3 · `check:dist-smoke` · `version-sync` · `check:no-bare-functions`）；`pnpm run emit:check` 报 fresh；`.changeset/skill-anatomy-v2-p1.md` 被 `git ls-files` 命中。

#### DependsOn
4, 5

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-13 | 计划起草（六个任务 · 五波）：声明面与类型 → 三条在场判据 → 四条臂与 h3 按段收窄 → 两份试点（同波、不同文件）→ changeset 与整门。任务边界按「一个上下文窗口 + 独立可证」切；`cdd-close` 与 `cdd-docs-fix` 并行是因为它们的写面不相交。 | [human] · perch-orchestrator（kairos:cdd-plan） |
| v0.2 | 2026-12-13 | 首轮计划评审七条发现收口，四处「判据挑实例」改成派生或按形状展开：T1 的 `disciplineStage` 读数 pattern 收到只匹配常量行（`^  disciplineStage: "seeded",$` —— 接口成员与常量成员共用 2 空格缩进，`^  disciplineStage:` 会打印两行）；T1 删 tsc 的「零输出」（随 stdout 是否 TTY 变化），只判退出码；T2 的存在判读数改成性质（凡缺 `## Disciplines` 的技能，T2 时七份、本相位收尾时五份）；T2 · T3 的成对夹具按 §2.6 的形状展开（`publicSectionProblem` 补一对 · 臂 (b) 的 existence 与 coverage 各一对 · 臂 (d) 补形态违规一对）；T4 的 gate 行读数改为从 `CDD_BLOCKED_GATES` 派生整集、canonical「一份」改为按 `Rule` / `Reason` 字节全树计数，T5 补同形读数；T3 的验收补夹具命名面（中性 slug，不指向 `docs/kairos/**`）；六个 `Consumes` 按「规格锚 · 树上的符号 · 前序交付」三分法分开写并补规格节锚。 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.3 | 2026-12-13 | 第二轮计划评审七条发现收口，并把 `checkable` 的形状写成一条 `Constraints`：T1 的两条读数换成派生式（`sectionRegistry.public.includes` 与 `disciplineFamilies` 的键），键写成 family 名与引号版因此都红；T4 的 gate 行读数收窄到 `## Disciplines` 段的切片并按词形读，`### finish?` 散文里的 `routes` 不再计入、裸枚举照样命中，今天的读数是 `missing section`；stage-aware 存在判挪进 T1（`publicSectionProblem` 与它的一对夹具随第一波落地，`Files` 增至两个文件，任务边界不变）；T2 补 `titleProblem` 的第三条邻居（front-matter 内一行 `# ` 注释）与空段零 finding；T3 补臂 (d) 的派生读数与 `arm (c):` 前缀；六个 `Consumes` 补规格锚（空段合法 · stage-aware 存在判 · 类型侧同批 · 入口两形与 `check()` 定位 · 成对夹具 · 跨相位那一格）；`Constraints` 前言不再声称每条都有 `Acceptance` 读数。 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
| v0.4 | 2026-12-13 | 第三轮计划评审四条发现收口，三条都是「判据只盖它自己命名的一部分」：T4 的否定式读数从「只判 gate 行名」扩成三个半边合成的一条派生读数（`CDD_BLOCKED_GATES` · `WORDS.inFlight` 里 `{pid}` / `{command}` / `{startedAt}` 剥括号后的字段名 · capsule 的五个站标签与三个槽名），且剔掉 `- **Authority**:` 字段行 —— 那一格正是引擎产物合法的家，不剔就在自己的合法交付上恒红；T5 改用同一条命令（命令只在 T4 写一份，不复制），两处 Acceptance 同步加上读数；T2 的 `titleProblem` 谓词补回「首个 `## ` 之前」的窗口，并加第四条邻居（`## Invariants` 段内一行 `# note` 仍绿）—— 原三条邻居对「有没有窗口」是盲的；`disciplineElements` 的键改为 label 印出来的显示名（`"Applies to"` · `"Rule"` · `"Reason"` · `"Authority"`），两条在场 label 的完整形态与「键 → label」的对应写在这组键旁一处，T2 的夹具改成整串相等，前缀与纪律标题名因此进读数；T3 的夹具清单补 `typed` 三格的通过夹具三条（`failure-modes:self` · `human-gate` · `procedure:self`）。 | [human] · perch-orchestrator（kairos:cdd-docs-fix） |
