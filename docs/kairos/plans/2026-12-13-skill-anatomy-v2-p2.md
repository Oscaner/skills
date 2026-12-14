---
title: 技能骨架 v2 · P2 三份编排型技能 · 实现计划
doc-type: plan
date: 2026-12-14
slug: 2026-12-13-skill-anatomy-v2-p2-design
base: develop
---

## Constraints

实现子读到的约束面 —— 每条末尾的括注指出谁判它：

- **一次落地**：四份技能（`cdd-close` · `cdd-dev` · `cdd-plan` · `cdd-spec-writer`）必须在**同一个任务**里改完。臂 (c) 在第二个成员出现时就开始比较，分批必红 —— 中间态没有豁免，也不为它开一个。（判它：`skill-anatomy.test.ts` 的臂 (c) 零 finding）
- **canonical 的两条判据**：住 `docs/kairos/specs/2026-12-13-skill-anatomy-v2-p2-design.md` §1.2，本文件不复述。（判它：评审读 spec 那一节，不读本文件）
- **派生不手抄**：零命中臂的禁集从 `packages/cdd-engine/src/surface/index.ts#CDD_BLOCKED_GATES` import，不写一份字面清单。（判它：Task 3 那条臂的 import）
- **消费面纯**：四份技能的文本不出现引擎源码路径、不出现引擎内部符号名。（判它：`grep-sweep-regression.test.ts` 只钉三种形状 —— 四切片与 `src/` 组合根里的源码路径 · 两个 registry 名 · `Class#member` 标记；裸的内部符号名不在它视野内，所以这一期另配一条自己的读数 `rg -qF 'reportCapsule' packages/kairos/skills/` 退出 1，见 Task 2 Step 3 与 `Acceptance`）
- **`disciplineStage` 不翻**：`closed` 与前导段落 BLOCK 属 P3。（判它：Task 1 的 `node -e` 读数）
- **版本级**：两个包各一条 `minor` changeset。（判它：Task 4 的 changeset 读数）
- **读数形状**：一条 checkable 只有三种合法形状 —— 退出码 · 声明面派生（`node -e` 解析声明面）· 按段/按块切片读数。`rg` 对全文做字面子串计数不是合法形状。（判它：本计划每条 checkable 自己的形状）

### Task 1: 声明面：五行 family

#### Objective
`SKILL_ANATOMY.disciplineFamilies` 增五行（键为标题原文）：`Round rhythm` → `round-rhythm` · `Approval gate` → `approval-gate` · `Write authority` → `write-authority` · `Round logs` → `round-logs` · `Output contract` → `output-contract`。`disciplineStage` 保持 `seeded`，其余声明面一字不改。

#### Files
- Modify: `packages/cdd-engine/src/docs/identity/skill-anatomy.ts`

`git ls-files packages/cdd-engine/src/docs/identity/skill-anatomy.ts` 必须命中；未命中即失败。

#### Consumes
- 规格锚：`docs/kairos/specs/2026-12-13-skill-anatomy-v2-p2-design.md` §2.1（五行的 family 与 `Authority`）
- 前序交付：无（P1 的声明面已在线）
- 树上的符号：`packages/cdd-engine/src/docs/identity/skill-anatomy.ts#SKILL_ANATOMY`

#### Produces
`SKILL_ANATOMY.disciplineFamilies` 的十行（P1 的五 + 本相位的五），供 Task 2 的纪律块与臂 (a) / (c) 读取。

#### Steps
- 在 `disciplineFamilies` 里加五行，键为标题原文、值为 kebab family —— checkable: `node -e 'const m = await import("./packages/cdd-engine/src/docs/identity/skill-anatomy.ts"); console.log(JSON.stringify(Object.keys(m.SKILL_ANATOMY.disciplineFamilies).sort()))'` 打印十个标题，含 `Round rhythm` · `Approval gate` · `Write authority` · `Round logs` · `Output contract`。
- 确认 `disciplineStage` 仍为 `seeded` —— checkable: 同上命令加打 `m.SKILL_ANATOMY.disciplineStage`，值为 `"seeded"`。

#### Acceptance
`pnpm exec tsc --noEmit -p packages/cdd-engine` 退出 0；`pnpm -C packages/cdd-engine exec vitest run src/docs/identity/__tests__/identity.test.ts` 通过（并集等式与「一处声明」两条 pin 不改）；上面那条 `node -e` 的读数打印十行含新五行。

#### DependsOn
none

### Task 2: 四份技能一次落地：六条 canonical 与它们的实例

#### Objective
把 `cdd-close` · `cdd-dev` · `cdd-plan` · `cdd-spec-writer` 在同一次改动里迁进 `## Disciplines`：前导段落归零、程序介绍进 front-matter `description`、六条共享标题各成一块四字段纪律。`Rule` 只写规则句，实例（谁提交哪份文档、哪个触发面、写面、哪本账）搬进各技能的节点文本，目的地节点与该节点这一期之后必须收到的句子见 `Produces`；`cdd-dev` 另得 `Round logs` 与 `Output contract` 两条独有纪律。`Invocation discipline` 的 canonical 取 `cdd-close` 的两句，再加 §1.1 形态 ① 列的三处例外（清单只住 §1.1，本文件不复述）—— 其中「读命令与预览不占锁、不写记录」那句是读者义务，由 canonical 承担、四份都带（`cdd-close` 因这条补句而字节变）：臂 (c) 判的是同一 family 内各成员的整块字节，不是按技能各写各的规则，缺这一句等于把该义务从发布面删掉。`Dispatch boundary` 的账本读行义务同样进 canonical（四份都带），账本名字留节点。

#### Files
- Modify: `packages/kairos/skills/cdd-close/SKILL.md`
- Modify: `packages/kairos/skills/cdd-dev/SKILL.md`
- Modify: `packages/kairos/skills/cdd-plan/SKILL.md`
- Modify: `packages/kairos/skills/cdd-spec-writer/SKILL.md`
- Modify: `packages/kairos/tests/self-review-obligations.test.ts`

`git ls-files <每个 path>` 必须命中；任一未命中即失败。

#### Consumes
- 规格锚：§1.1（六条的三类差异形态）· §1.2（canonical 判据与两句补句）· §2.1（五行的 `Authority`）· §3.1 / §3.2（`Output contract` 的留删分界）· §4.1（停次句）
- 前序交付：Task 1 的五行（臂 (a) 的行集）
- 树上的符号：`packages/kairos/skills/cdd-close/SKILL.md` 的三块纪律（`invocation-discipline` · `dispatch-boundary` · `failure-face` 的字节基准）；`packages/kairos/tests/self-review-obligations.test.ts` 的四组 pin（`TOKENS.approvalGate` · `TOKENS.writeAuthority` · `TOKENS.submission` · `TOKENS.roundLog`）与读它们的 `carrying()` / `clauseOf()` —— `TOKENS.submission` 是 `this document was written by the orchestrator in this session`，它同钉 approval-gate 那一块：这句 authorship 声明是规则句、三份字节相同，随 canonical 留在 `### Approval gate` 块内，那一组 pin 的形式不用改

#### Produces
四份 `SKILL.md` 的 `## Disciplines` 段：`invocation-discipline` · `dispatch-boundary` · `failure-face` 三条在四份之间逐字节相同；`round-rhythm` · `approval-gate` · `write-authority` 三条在三份编排型之间逐字节相同；`round-logs` · `output-contract` 两条只在 `cdd-dev`。`packages/kairos/tests/self-review-obligations.test.ts` 的四组 pin 里两组改读 `### ` 标题（`TOKENS.approvalGate` · `TOKENS.writeAuthority`），语义不变 —— `Approval gate` 与 `Write authority` 各仍归三份编排型；另两组不改形式 —— `TOKENS.submission` 随 canonical 留在 `### Approval gate` 块内，`TOKENS.roundLog` 仍只归 `cdd-dev`。

实例搬进哪一节 —— 每一行是本任务要做的一件事：某个节点这一期之后必须收到某一串句子（措辞不重写，读数就按这一串取）：

| 实例 | 这一期之后住哪个节点 | 该节点收到的句子 |
| --- | --- | --- |
| `Round rhythm` 的提交义务 · `cdd-dev` | `### implement-wave` | `the implement child commits its own work` |
| `Round rhythm` 的提交义务 · `cdd-plan` | `### commit-plan` | `commit the authored plan before the first review round` |
| `Round rhythm` 的提交义务 · `cdd-spec-writer` | `### commit-spec` | `commit the authored spec before the first review round` |
| `Approval gate` 的提交对象与触发面 · `cdd-dev` | `### implement-wave` | `the plan this dispatch implements` |
| `Approval gate` 的提交对象与触发面 · `cdd-plan` | `### NEXT-LOOP` | `submit the authored plan` |
| `Approval gate` 的提交对象与触发面 · `cdd-spec-writer` | `### NEXT-LOOP` | `submit the authored spec` |
| `Write authority` 的写面实例 · `cdd-spec-writer` | `### author-spec` | authoring the spec 与 content / structure face 的分界 |
| `Write authority` 的写面实例 · `cdd-plan` | `### author-plan` | authoring the plan 与 content / structure face 的分界 |
| `Write authority` 的写面实例 · `cdd-dev` | `### implement-wave` · `### NEXT-LOOP` | implement / fix 写代码、`needs-document-edit` 交回编排者 |
| `Dispatch boundary` 的账本名 · `cdd-dev` | `### implement-wave` · `### NEXT-LOOP` | `wave ledger` · `branch ledger` |
| `Dispatch boundary` 的账本名 · `cdd-plan` | `### NEXT-LOOP` | `document ledger` |
| `Dispatch boundary` 的账本名 · `cdd-spec-writer` | `### NEXT-LOOP` | `document ledger` |

#### Steps
- 四份技能各删前导段落、把程序介绍并进 front-matter `description` —— checkable: 对每份跑 `awk 'BEGIN{n=0} /^---$/{n++; if(n==2){p=1; next}} p&&/^## /{exit} p&&NF' <path>`，只打印那一行 `# ` 标题。
- 写六条 canonical；`Applies to` 各写各的（`cdd-dev` / `cdd-plan` / `cdd-spec-writer` 的节点名不同）—— checkable: `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 通过且零 finding（臂 (a) 行集 · 臂 (b) 双向 · 臂 (c) 字节相等 · 臂 (d) 成员归属全部走这条）。
- `cdd-dev` 的 `Output contract` 只留 §3.1 的三条读者义务，删掉 §3.2 的四类复述，并删掉义务 2 里 `reportCapsule` 那个括注（义务 2 要的只是 `CDD_BLOCKED:` 宣布「没有派发任何一轮」这一句；括注是引擎内部符号名，发布面读不到它）—— checkable（两条零命中退出码 + 一条声明面派生）: `awk '/^## Disciplines$/{p=1;next} p&&/^## /{exit} p' packages/kairos/skills/cdd-dev/SKILL.md | rg -qF 'the gate rows under'` 退出 1；`rg -qF 'reportCapsule' packages/kairos/skills/` 退出 1；同一段切片再按 `### ` 分块，判「同一纪律块内不同 gate 行名的最大数」：`node -e 'import fs from "node:fs"; const seg=(fs.readFileSync("packages/kairos/skills/cdd-dev/SKILL.md","utf8").split(/^## Disciplines$/m)[1]||"").split(/^## /m)[0]; const m=await import("./packages/cdd-engine/src/surface/index.ts"); const b=seg.split(/^### /m).slice(1); console.log(Math.max(0,...b.map((x)=>[...new Set(m.CDD_BLOCKED_GATES.filter((r)=>x.includes(r)))].length)))'` 打印 `≤1`（canonical 的 `Invocation discipline` 里 `in-flight` 合法出现一次，故这一期之后是 `1`；`≥2` 即 roster 回来了）。
- `cdd-dev` 写 `Round logs`（`Authority: words:log:`）与 `Output contract`（`Authority: words:CDD_BLOCKED:`）两条独有纪律 —— checkable（按段切片，切片条件写进同一条命令）: `awk '/^## Disciplines$/{p=1;next} p&&/^## /{exit} p&&/^### /{n++} END{print n+0}' packages/kairos/skills/cdd-dev/SKILL.md` 打印 `8`（六条共享 + 两条独有）。
- 把 `self-review-obligations.test.ts` 的两组 pin 从粗体行改到 `### ` 标题：`**Approval gate**` → `### Approval gate`、`**Write authority**` → `### Write authority`，各仍钉 `cdd-dev` · `cdd-plan` · `cdd-spec-writer` 三份；读面收进 `## Disciplines` 段（`carrying()` 只在段内认标题，`clauseOf()` 的边界从下一个粗体子句改成下一个 `### ` 标题）。`TOKENS.submission` 那一组不改：`this document was written by the orchestrator in this session` 是规则句、三份字节相同，随 canonical 留在 `### Approval gate` 块内 —— 它不在上表要搬走的实例之列，`clauseOf()` 换了边界之后仍读得到。`roundLog` 那条 pin 的语义不变：只钉 `cdd-dev`，且它那一块的 `Rule` 同一条带 `.kairos/cdd/<slug>/logs/` · `CDD_BLOCKED` · `stderr` 三样 —— checkable: `pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` 退出 0，且 `rg -qF '**Approval gate**' packages/kairos/tests/self-review-obligations.test.ts` 退出 1（粗体行不再是 pin 的对象）。

#### Acceptance
`pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts` 通过且零 finding（四份技能的四条臂 + 三条在场/存在判据）；`pnpm -C packages/kairos exec vitest run tests/self-review-obligations.test.ts` 通过（四组 pin 里改读标题的两组全绿，`submission` 与 `roundLog` 语义不变）；`pnpm exec tsc --noEmit -p packages/kairos/tests` 退出 0；四份技能的前导段落为零（Step 1 的读数）；`pnpm -C packages/kairos exec vitest run tests/grep-sweep-regression.test.ts` 通过；`rg -qF 'reportCapsule' packages/kairos/skills/` 退出 1 —— 探针只钉三种形状，裸内部符号名由这条读数自己判（见 Constraints 的「消费面纯」）。

四条按段/按块切片读数，各由一条命令打印：

- **纪律块数**：`awk '/^## Disciplines$/{p=1;next} p&&/^## /{exit} p&&/^### /{n++} END{print n+0}' packages/kairos/skills/<skill>/SKILL.md` —— `cdd-close` 打印 `4`（family 集不变）· `cdd-dev` 打印 `8`（六条共享 + `round-logs` · `output-contract`）· `cdd-plan` 与 `cdd-spec-writer` 各打印 `6`。
- **停次句（两头都判）**：canonical 的 `Rule` 用两句英文措辞写停次 —— `Once per slug` 与 `the round the engine's next: line names`；读数按 `### Approval gate` 块切片，三份逐份跑一条命令、打印四个计数，期望每份 `once=1 next=1 retired_before=0 retired_buys=0`：`for f in cdd-dev cdd-plan cdd-spec-writer; do b=$(awk '/^### Approval gate$/{p=1;next} p&&/^### /{exit} p' packages/kairos/skills/$f/SKILL.md); printf '%s once=%s next=%s retired_before=%s retired_buys=%s\n' "$f" "$(printf '%s\n' "$b" | grep -c -F 'Once per slug')" "$(printf '%s\n' "$b" | grep -c -F "the round the engine's next: line names")" "$(printf '%s\n' "$b" | grep -c -F 'before the first')" "$(printf '%s\n' "$b" | grep -c -F 'an approval buys one')"; done`。后两个零命中是这一期的交付之一：旧的 `before the first … dispatch` 与 `an approval buys one dispatch` 任一留着，gate 块就同时说两套停次规则，而前两个 1 照样成立。
- **实例在节点里**：按目的地节点切片、命中 `Produces` 表第三列给的那一串，`rg -qF` 退出 0 即通过 —— 十条读数，三元组依次是文件 · 节点切片 · 句子：`cdd-dev` · `implement-wave` · `the implement child commits its own work`；`cdd-plan` · `commit-plan` · `commit the authored plan before the first review round`；`cdd-spec-writer` · `commit-spec` · `commit the authored spec before the first review round`；`cdd-dev` · `implement-wave` · `the plan this dispatch implements`；`cdd-plan` · `NEXT-LOOP` · `submit the authored plan`；`cdd-spec-writer` · `NEXT-LOOP` · `submit the authored spec`；`cdd-dev` · `implement-wave` · `wave ledger` 与 `cdd-dev` · `NEXT-LOOP` · `branch ledger`；`cdd-plan` · `NEXT-LOOP` · `document ledger` 与 `cdd-spec-writer` · `NEXT-LOOP` · `document ledger`。命令形：`awk '/^### .*implement-wave/{p=1;next} p&&/^### /{exit} p' packages/kairos/skills/cdd-dev/SKILL.md | rg -qF 'the implement child commits its own work'` 退出 0，其余各条只换文件、节点模式与那串句子。
- **roster 零命中**：`cdd-dev` 的 `## Disciplines` 段上两条读数 —— 锚句半条 `awk '/^## Disciplines$/{p=1;next} p&&/^## /{exit} p' packages/kairos/skills/cdd-dev/SKILL.md | rg -qF 'the gate rows under'` 退出 1；行名半条与 Step 3 那条声明面派生同形（同一命令跑在 `cdd-dev` 上），打印 `≤1`。

**这一波被中途杀掉时怎么办**：树会因臂 (c) 而红 —— 那是设计，不是故障。恢复只有一个方向：把四份技能连同那条测试的 pin 补完并在**一个提交**里落地，不拆波、不带中间态通过。

#### DependsOn
1

### Task 3: ⑲ 臂退役与零命中臂

#### Objective
删掉 `skill-surface-consistency.test.ts` 的 ⑲ 臂（它要求 `cdd-dev` 逐行拼出 `CDD_BLOCKED_GATES` 的每一行），同批落一条零命中臂：读 `packages/kairos/skills/cdd-dev/SKILL.md` 的 `## Disciplines` 段切片，判两件事 —— 锚句 `the gate rows under \`CDD_BLOCKED_GATES\`` 零命中，且同一纪律块内不出现两个以上不同的 gate 行名。禁集从声明面 import。

#### Files
- Modify: `packages/kairos/tests/skill-surface-consistency.test.ts`

`git ls-files packages/kairos/tests/skill-surface-consistency.test.ts` 必须命中；未命中即失败。

#### Consumes
- 规格锚：§5.1（⑲ 与它的零命中臂）
- 前序交付：Task 2 已把那份 roster 从 `cdd-dev` 删掉（否则本任务的臂必红）
- 树上的符号：`packages/cdd-engine/src/surface/index.ts#CDD_BLOCKED_GATES`

#### Produces
`skill-surface-consistency.test.ts` 少一条 ⑲、多一条 roster 零命中臂。

#### Steps
- 删 ⑲ 臂及其专用的常量与注释 —— checkable（三条退出码，不做逐行文字裁决；`⑲` 那个字符不在 ASCII 源里，所以读数取旧臂的 ASCII 字符串）: `rg -qF 'spells every row' packages/kairos/tests/skill-surface-consistency.test.ts`、`rg -qF 'roster drifted from the engine' packages/kairos/tests/skill-surface-consistency.test.ts`、`rg -qF 'toEqual([...CDD_BLOCKED_GATES].sort())' packages/kairos/tests/skill-surface-consistency.test.ts` 各退出 1 —— 旧臂的标题、它的漂移断言与那句整表相等都不在了；`CDD_BLOCKED_GATES` 的 import 与它在新臂里的引用照旧存在，因此不按全文出现次数判。
- 落零命中臂：`CDD_BLOCKED_GATES` import 自 `surface/index.ts`；段切片取 `packages/kairos/skills/cdd-dev/SKILL.md` 的 `## Disciplines`；判锚句与「同一块内 ≥2 个不同行名」—— checkable（成对，两条退出码）: 基线 `pnpm -C packages/kairos exec vitest run tests/skill-surface-consistency.test.ts` 退出 0；把锚句插在 `## Disciplines` 行之后、同一条命令退出非 0，从备份还原后再跑一次退出 0 —— ``f=packages/kairos/skills/cdd-dev/SKILL.md; cp "$f" /tmp/cdd-dev.skill.bak; awk '{print} /^## Disciplines$/{print "the gate rows under `CDD_BLOCKED_GATES`"}' /tmp/cdd-dev.skill.bak > "$f"; pnpm -C packages/kairos exec vitest run tests/skill-surface-consistency.test.ts; cp /tmp/cdd-dev.skill.bak "$f"; pnpm -C packages/kairos exec vitest run tests/skill-surface-consistency.test.ts``（第一条退出非 0、第二条退出 0；插入的锚句与 Task 3 Step 1 判的是同一串）。

#### Acceptance
`pnpm -C packages/kairos exec vitest run tests/skill-surface-consistency.test.ts` 通过；Step 2 那对退出码立：把锚句插到 `## Disciplines` 段首时该臂红（备份还原后回绿）；`pnpm exec tsc --noEmit -p packages/kairos/tests` 退出 0。

#### DependsOn
2

### Task 4: changeset 与整门

#### Objective
两个包各一条 `minor` changeset（四份技能文本归一 + 五条新 family + ⑲ 退役），并跑完整门。

#### Files
- Create: `.changeset/skill-anatomy-v2-p2.md`

`git ls-files .changeset/skill-anatomy-v2-p2.md` 在本任务之前必须不命中；命中即失败。

#### Consumes
- 规格锚：Constraints 的「版本级」一条
- 前序交付：Task 1–3
- 树上的符号：`.changeset/README.md`（格式与级别判据住那里，不在此复述）

#### Produces
`.changeset/skill-anatomy-v2-p2.md` —— 两个包各一条 `minor`。

#### Steps
- 写 changeset —— checkable（解析声明面，不做全文字面子串计数）: `node -e 'const t=require("node:fs").readFileSync(".changeset/skill-anatomy-v2-p2.md","utf8"); const rows=t.split("\n").map((l)=>l.trim()).filter((l)=>l.includes("@oscaner-skills/")); console.log(rows.join(" | "))'` 打印 `"@oscaner-skills/cdd-engine": minor | "@oscaner-skills/kairos": minor`。

#### Acceptance
`pnpm run validate` 退出 0；`pnpm run emit:check` 报 fresh；`.changeset/skill-anatomy-v2-p2.md` 被 `git ls-files` 命中。

#### DependsOn
3

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-14 | 计划起草（四任务四波）：声明面五行 → 四份技能一次落地（六条 canonical + 两条独有纪律 + 两句补句）→ ⑲ 退役与零命中臂 → changeset 与整门。四份技能必须同任务落地，因为臂 (c) 在第二个成员出现时就开始比较。 | [human] · perch-orchestrator（kairos:cdd-plan） |
| v0.2 | 2026-12-14 | **修复（计划评审第 1 轮，六条全接受）**：Task 2 的写面补上 `packages/kairos/tests/self-review-obligations.test.ts` —— 两组 pin 改读 `### ` 标题（语义不变，`roundLog` 仍只归 `cdd-dev` 且三样同句）；停次句读数从中文句子换成英文措辞 `Once per slug` 与 `the round the engine's next: line names`，按 `### Approval gate` 块切片读；`Invocation discipline` 的 canonical 认下 §1.1 的第三处例外（读命令与预览不占锁、不写记录），本文件只留指针；Constraints 的 canonical 判据改成指回 spec §1.2 的一行指针，并逐条注明谁判它；三条不合法的 checkable 改成退出码 / `awk` 段切片 / 声明面解析；补一张「实例 → 节点」的对应（提交对象、写面、账本名各自的节点）与对应的切片读数。 | 编排者（cdd-docs-fix） |
| v0.3 | 2026-12-14 | **修复（计划评审第 2 轮，六条全接受）**：实例表补 `Round rhythm` 的提交义务三行（`cdd-dev` 进 `implement-wave`，两份编排型进 `commit-plan` / `commit-spec`），`Objective` 的实例集合同批补上「谁提交哪份文档」；表的中间列从「今天住哪」改成「这一期之后住哪个节点」、第三列改成该节点必须收到的句子（计划写条件，不写树的现状）；停次读数补零命中半边（`### Approval gate` 块内 `before the first` 与 `an approval buys one` 各零次）；四处只有句子没有命令的读数换成退出码与声明面派生（roster 锚句零命中 · 按块派生的 gate 行名最大数 · ⑲ 旧断言字面量 · 零命中臂的成对退出码）；消费面纯的判据从 `grep-sweep-regression` 换成它真正钉的三种形状加一条自己的 `reportCapsule` 零命中，`Output contract` 那一步同批删掉该括注；调用面普查从三组 pin 改成四组，并写明 `TOKENS.submission` 是规则句、随 canonical 留在 `### Approval gate` 块内。 | 编排者（cdd-docs-fix） |
| v0.4 | 2026-12-14 | **修复（计划评审第 3 轮，四条全接受）**：四条 finding 全部落在已冻结的任务块上，按 `Frozen blocks` 家族取差异登记 —— 任务块 1–4 在冻结登记之后字节不动（`b5b656ec` 在冻结之前改写过其中两行的裸路径，冻结字节即改写后），四条差异各一节写进 P2 的相位记录（实例表 12 行而读数 10 条 · 零命中臂只成对证明了锚句半 · `Objective` 把 `cdd-close` 说成六条 · 自检谓词与臂不同形），且每条都给出 `delivered-as` / `planned` / `built`；本行同时补记本行之前未进登记的一处回填（波 4 修复交回的两处裸路径，`b5b656ec`）。 | 编排者（cdd-docs-fix） |
