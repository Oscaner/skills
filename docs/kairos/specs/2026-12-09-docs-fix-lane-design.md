---
title: 'docs-fix 派发通道：修复轮落到它自己的程序（Spec）'
doc-type: single-spec
date: 2026-12-09
slug: 2026-12-09-docs-fix-lane-design
author: '[human] · Claude Opus 5（kairos:cdd-design → cdd-spec-writer）'
issues: '#643'
---

## Background & root cause

**三处事实。** `packages/cdd-engine/src/env/process/host.ts#DISPATCH.fix` 的四个文档行（`phase-spec` · `single-spec` · `plan` · `charter`）都答 `{ kind: "none" }`。`packages/cdd-engine/src/run/dispatch/frame-assembly.ts#skillRefOf` 把 `kind: "none"` 解析成 `null`，而 `#childPromptOf` 只在 ref 非 `null` 时加前缀，两个 harness 的 `promptForm` 都是 `ref-prefixed` —— 于是 review 轮的子进程拿到 `/kairos:cdd-docs-review <prompt>`，docs-fix 轮拿到**裸 prompt**。唯一的「程序在哪」只住在散文里：`packages/cdd-engine/src/surface/render/templates.ts` 的 docs-fix shell 有一行 *Repair program: this round's repair procedure lives in the `kairos:cdd-docs-fix` procedure — in its entry and in its steps*，而 `host.ts#REF_KEYS` 已登记该键 —— 键可解析，但没有任何机制把子进程送进那个程序。

**根因是一张验收行写成了「指针」。** 提取 `cdd-docs-fix` 的那个相位，其验收行（`docs/kairos/specs/2026-12-08-review-convergence-design.md` 的 A6）只要求 docs-fix band 含一行指向该程序的指针；「形状照抄 `packages/cdd-engine/src/surface/render/templates.ts#CALIBRATE_POINTER`」与「两行都只指路，不复述程序内容」住同一份规格的设计散文（同文件「指针两处，一句话各一处」那段），不在验收行里 —— 那是这一行的来处，不是行的要求。指针是通道：消费者不做它判的那件事也能满足它，而这条判据是本仓自己的 —— 一条可以不做它判之事而满足的规则，是通道，不是规则。抄形状这一步还漏了负载：`CALIBRATE_POINTER` 之所以不冗余，是因为它带走了「按类型的**分支**」这个投递不携带的信息；修复程序没有分支，于是被抄下来的只是形状。

**#643 的 Impact 有一条不成立，本规格据此更正。** 该 issue 称「docs-fix 轮没有键可判，所以消费者未安装 kairos 时不会被拒，而 review 轮会被拒」。实测：`skill-ref` 站判的是 `PluginRoster.unresolved(this.#o.refKeys())`，组合根传的是 `refKeys: () => REF_KEYS`（`packages/cdd-engine/src/bin.ts`）—— **全表 `REF_KEYS`，与当前 frame 无关**。未安装 kairos 时 docs-fix 轮今天同样被拒。后果是 issue 建议的第三条臂（预派发站）今天就是绿的，判不到它声称之事；本规格不采纳它（见 Rejected approaches R3）。

**影响面。** band 承载 close gate 判的那些机械事实（可改范围、change-history 行、表格单元、转义竖线、written shape）；`cdd-docs-fix` 承载 round 边改边想的那些纪律（按类关而非按例关 · 每次编辑后扫引用 · 编辑前先验证 · 每条 finding 一个 disposition）。后者在这个 lane 里**没有读者** —— 程序建好了，发射口没接上。

## Design decisions

**D1 · 派发表收口。** 行的形状只有一处陈述：`FixDispatchRow` 的两支联合退役，与 `ReviewDispatchRow` 合并为一条 `DispatchRow`（`{ readonly ref: string }`），`DispatchTable` 的两面共用它 —— 判别符 `kind` 随联合一起消失，四个文档行与两个码面行走同一个形状，值分别是 `kairos:cdd-docs-fix` 与 `mattpocock-skills:diagnosing-bugs`（写 `{ kind: "ref", … }` 是对着合并后的类型写的多余属性，`satisfies DispatchTable` 在编译期拒绝它）。`frame-assembly.ts#skillRefOf` 删掉 `kind === "none"` 那一支，只保留「键在本 host 无行 → `null`」的防御支；`#childPromptOf` 的 `ref: string | null` 参数与 `promptForm` 列都不动 —— 防御支仍可能落 `null`，那一列仍有两个取值要走。`host.ts#DispatchTable` 的 `fix` 字段说明与 `host.ts#DISPATCH` 顶部那句「文档组答 `none`，因为它的信号是结构门的一行」改写为新事实：**fix 的两组各有自己的程序** —— 码组落到 `mattpocock-skills:diagnosing-bugs`，文档组落到 `kairos:cdd-docs-fix`。**散文同批改口，类是该事实的全部陈述。** 站点先落在消费者最先读到的那个面上：根 `README.md` 的两处（`cdd-docs-fix` 那句 *reached by a pointer rather than chained*；文档面那段的 *their `fix` answers `none` — no dispatch reference at all … reached by pointer*）与 `README.zh-CN.md` 的对应两处（`靠**指针**抵达`；`fix` 答 `none` —— 一条派发引用也没有）；README 对是双语消费面，两侧同批改写，不许只改一侧。然后是同三个测试文件（`frame-assembly.test.ts` · `channel-closure.guard.test.ts` · `process.test.ts`）里**任何断言「代码组之外的 fix 面没有 ref」或「该键没有 `DISPATCH` 行」的散文 —— 注释与 `it(...)` 标题同列**，同批改写，不另立一条臂。`frame-assembly.ts#dispatchSlotOf` 与 `frame-assembly.ts#skillRefOf` 的两处文档注释同样按新事实重写 —— 投递只有一支，`null` 只来自「键在本 host 无行」，不再有「文档组答 `none`」这一支。枚举这一类的命令是下面这一条 —— 文件表把 README 双语对与三个测试文件同列，读数是入口，按臂或按段整段改写（看那条臂或那一段的全部散文，不是命中行），既不是清单，更不是门：

```bash
rg -nU 'answers? `none`|and none on its document targets|the fix face.s code group|contributes no member|no `DISPATCH`(\s*\n\s*//\s*)?row registers|document group|resolves a key on the code group|Filling the document group with a key|reached by a? ?pointer|no dispatch reference|指针|一条派发引用也没有' \
  README.md README.zh-CN.md \
  packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts \
  packages/cdd-engine/src/surface/commands/__tests__/channel-closure.guard.test.ts \
  packages/cdd-engine/src/env/process/__tests__/process.test.ts
```

`process.test.ts` 的 by-name pin 退休，与它那句「该键没有 `DISPATCH` 行」的理由一起删掉 —— 环与 pin 在同一个 `it(...)` 里，合并后那个遍历 `DISPATCH.fix` 的环无条件读每个 fix 行的 `ref` 并断言 `REF_KEYS` 含它，pin 原先守的那一半（`cdd-dev` 的 `NEXT-LOOP` 在散文里点名该键、而没有任何 `DISPATCH` 行登记它）随本相位消失：键现在是一条派发行的输入。退休不是无主的删除 —— 该键此后由那个环与 `channel-closure.guard.test.ts` 的名册臂两侧夹住。issue 第 1 项给的二选一在这里选「删」而不选「写明为什么留」：留下的那一半在同一个臂里已被断言过一遍。这些是散文，`tsc` 与断言都不会把它们变红，所以它们靠这一句被点名。

**D2 · band 只留自己的事实。** docs-fix shell 的 *Repair program* 句退休：ref 带进子进程 prompt 之后，该句与投递说同一件事。review 面的 `templates.ts#CALIBRATE_POINTER` 不属于这一类 —— 它多带了「按类型的**分支**」，那是投递不携带的信息；修复程序一趟、无分支，故无对应物。同一批把 `packages/kairos/skills/cdd-docs-fix/SKILL.md` 的 `I1` 从 *the dispatch band points here* 改成 **the dispatch launches this procedure**，它的分工段（band 渲染 close gate 判的东西／本程序承载 round 边改边想的东西）保留原句 —— 一个事实换一个家，不是加一句。

**D3 · 无 per-type 分支，且这是设计不是偶然。** `cdd-docs-review` 有 `branches/<type>.md`，因为评审员**问的问题**按类型变；修复者的**动作**不随类型变（读 findings → 按类关 → 扫引用 → 每条一个 disposition）。类型差已经住在 band 的 round-context 格：`DOCS_FIX_CONTEXT` 已按 `types` 声明 `INPUT_PLAN` / `INPUT_SPEC` / `INPUT_CHARTER` 三者谁承载被 judge 的文档、谁是参照面。故 `cdd-docs-fix` 不加分支目录；本段是这一差异的唯一陈述（issue 第 3 项要求「立成设计或消掉」，选前者）。这条决定不带臂：它的判据是「不加」，可红的写法只能钉住一个目录不存在，而那不是本相位声称的事 —— 记在这里，不伪装成一条臂。

**D4 · 臂，三条，每条判它自己声称的东西。**
- (a) **派发表**：`DISPATCH.fix` 的文档行携带 `ref === "kairos:cdd-docs-fix"`，无判别符 —— 行形状是 D1 的合并 `DispatchRow`，写 `{ kind: "ref", … }` 是对着合并后的类型写的多余属性；「缺席」断言的是 `none` 支与 `FixDispatchRow` **一起**不存在 —— 类型层删掉，运行层没有行可读，而运行层的读数只读 `ref` 这一个字段。
- (b) **frame 级前缀**：对四个文档类型，`assembleDispatchFrame` 产出的那一个 positional 以该 host 的斜形式开头（claude → `/kairos:cdd-docs-fix`，pi → `/skill:cdd-docs-fix`）。
- (c) **邻居沉默**：`wave` / `branch` 两个码面行的 frame 仍以 `mattpocock-skills:diagnosing-bugs` 的斜形式开头 —— 收口没有顺手改掉码组。

**D5 · 封版是一次原子移动。** `templates.ts#PROMPT_VERSION` `34 → 35`，与 `packages/cdd-engine/src/surface/render/__tests__/render.test.ts#BAND_CONTRACT_SEALS` 的重封同批、同一提交 —— 一次移动，不留半封状态。

**D6 · 逐项比的结果（issue 第 2 项要求的那次对照）。** 下表以 `DOCS_FIX_CONTEXT` 对 `REVIEW_CONTEXT` 为唯一基准，逐格从两份 `ContextLine[]` 声明读出差异并各自定性 —— 表本身就是清单，散文不再复述一个计数；指路方式的差异由 D2 承载，不在本表。

| 差异 | 定性 |
| --- | --- |
| `WAVE` | docs-fix 恒 `requiredOn: NEVER`，review 只在 wave 行声明 —— **设计**：文档面只有文档行，没有 wave |
| `INPUT_WAVE_BRIEF` | docs-fix 未声明，review 在 wave 行声明 —— **设计**：同上，文档面没有 wave brief |
| `BASE_BRANCH` | docs-fix 未声明，review 在 branch / wave 行声明 —— **设计**：文档面无树行，没有 base 可比 |
| `INPUT_REVIEWS` | 只有 docs-fix 声明 —— **设计**：修复轮的输入是被判文档加 findings 载体，评审轮的输入是被判文档本身 |
| `INPUT_RULINGS` | 只有 docs-fix 声明，缺席渲染 `none` —— **设计**：裁定是修复轮的输入，review 不写也不读裁定 |
| `INPUT_PLAN` / `INPUT_SPEC` / `INPUT_CHARTER` 的 `types` 组合 | docs-fix 不含 `branch` / `wave` —— **设计**：文档面没有码面的树行 |

## Acceptance

每一行指向本相位被测试的接缝：优先已存在的接缝，取能触达该行为的最高一层，接缝集合取最小。

- **A1（判 D4(a)）** —— 接缝是 `packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts` 里那条既有的 row-set 臂（今天名为 `it("gives a reference to exactly the fix face's code group")`，本相位随新事实改名；`dispatch.test.ts` 从不读派发表，同一条不变量不为它开第二个主人）。这条臂一条断言集合里判两半：**判组**那一半留着 —— 哪些目标是文档由 `DOC_TYPE_VALUES` 判，那是 `roleOf` 切 fix 面的同一份成员关系，不是第二张分组表；**值**那一半改写 —— 文档行只读 `ref` 且等于 `kairos:cdd-docs-fix`，码面两行的值不变。判别符的读法随联合退役删掉：「`none` 支与 `FixDispatchRow` 一起不存在」是类型层事实，合并后运行层没有该字段可读，读数只读 `ref` 这一个字段。
- **A2（判 D4(b) 与 D4(c)）** —— 违规臂与邻居臂在同一组断言里，四个文档类型 × 两个 host 全覆盖。接缝：`packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts`。
- **A3（D2 · band 散文）** —— docs-fix shell 的固定文本不再含 *Repair program* 句，且渲染出的 docs-fix band 里 `kairos:cdd-docs-fix` 只出现在投递路径上，不在固定文本里。接缝：`packages/cdd-engine/src/surface/render/__tests__/render.test.ts`。
- **A4（D2 · 技能面）** —— `cdd-docs-fix` 的 `I1` 陈述「dispatch launches this procedure」，且文件里没有「the dispatch band points here」这个旧说法；分工段仍在。接缝：`packages/kairos/tests/skill-anatomy.test.ts` 所属的技能解剖面。
- **A5（D5 · 封版）** —— `PROMPT_VERSION` 为 `35`，`BAND_CONTRACT_SEALS` 同批重封，`pnpm run emit:check` fresh。接缝：`render.test.ts` 的封版表本身。
- **A6（门）** —— `pnpm run validate` 退出 0。

## Rejected approaches

- **R1 · 只改派发表，band 散文原样。** 一个事实两处陈述：渲染出的 ref 与 *Repair program* 句说同一件事，且 skill 的 `I1`（band points here）会与投递漂开。
- **R2 · 在 band 里发 ref，表里保留 `none`。** ref 的居所是派发表（一处）；band 发出的 ref 是散文，预派发站读不到 —— 把通道换个位置，不是改成 route。
- **R3 · 用预派发站（`skill-ref`）作第三条臂。** 该站判 `PluginRoster.unresolved(refKeys())`，组合根传的是全表 `REF_KEYS`，与 frame 无关：它对 docs-fix 轮无从触发，且今天就是绿的 —— 判不到它声称之事。issue 的 Impact 第 2 条据此更正，臂由 D4 的三条替代。
- **R4 · 给 `cdd-docs-fix` 加 per-type 分支。** 动作不随类型变（D3）；加了是抽象膨胀，而 issue 要求的二选一已选「立成设计」。
- **R5 · 回溯改 `2026-12-08-review-convergence-design.md` 的 A6。** 已闭合的规格不回溯改写；根因在本规格的 Background 引用，不在旧文件里改字。

## Constraints

- **review 面不动**：`REVIEW_CONTEXT` · `templates.ts#CALIBRATE_POINTER` · `templates.ts#DOCUMENT_CRITERIA` · `cdd-docs-review` 的 `branches/` 一律不改；D6 的表逐格定性，表里的差异在两侧都是设计，没有偶然的一格要消。
- **码组不动**：`DISPATCH.fix` 的 `wave` / `branch` 两行的**派发目标**与 `mattpocock-skills:diagnosing-bugs` 不变 —— 行字面量随 D1 的合并形状改写（两行今天带判别符，合并后写 `{ ref }`），不变的是目标不是字节。D4(c) 已把这一点写成邻居臂的判据，本约束指向它，不复述。
- **不新增键**：`host.ts#REF_KEYS` 已有 `kairos:cdd-docs-fix`，`env/provision/plugins.ts` 的安装行不改。
- **消费面纯净**：`packages/kairos/skills/cdd-docs-fix/SKILL.md` 只写可观察性质 —— `DISPATCH.fix` · `skillRefOf` · `PROMPT_VERSION` 这类引擎内部名不进该文件。
- **changeset**：`@oscaner-skills/cdd-engine` minor（派发表字节 + band 字节 + 封版）与 `@oscaner-skills/kairos` minor（`cdd-docs-fix` 的 `I1` 改口）各一条；按 D74，消费面字节变化不是 major 的理由。
- **范围外**：发布接线（`.changeset/README.md` 的十约束）不改；review 面的程序提取不重做。

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-09 | 初稿：`DISPATCH.fix` 四行落到 `kairos:cdd-docs-fix`、band 指针退休、类型联合收口、封版原子移动、三条臂，并更正 #643 的 Impact 第 2 条 | [human] · Claude Opus 5（kairos:cdd-design → cdd-spec-writer） |
| v0.2 | 2026-12-09 | 第 1 轮评审的三条 warn 全数落地：D6 的对照表以 `DOCS_FIX_CONTEXT` 对 `REVIEW_CONTEXT` 重写（`INPUT_REVIEWS` / `INPUT_RULINGS` 是设计差异，不是「同形」）、D1 补上 `dispatchSlotOf` 与 `skillRefOf` 的文档注释及断言注释改口、Background 的根因括注同时点名 A6 行与同节的设计散文 | [human] · Claude Opus 5（kairos:cdd-docs-fix） |
| v0.3 | 2026-12-09 | 回填（计划评审第 1 轮 blocker 1 的根）：D1 原先同时写着中间态的 `{ kind: "ref", … }` 与合并后的 `DispatchRow`（`{ ref }`），同一事实两处且互相矛盾 —— 改为只陈述合并后的形状一次，并写明 `kind` 随联合消失 | [human] · Claude Opus 5（编排者回填） |
| v0.4 | 2026-12-09 | 第 2 轮评审的一条 blocker 与一条 warn 全数落地：D4(a) 与 A1 移到合并后的 `DispatchRow` 形状（无判别符，缺席只作类型层事实，运行层读数只读 `ref`）；D1 的散文改口从「随极性翻转的断言注释」改成按类陈述 —— 注释与 `it(...)` 标题同列，并给出枚举清单命令，`process.test.ts` 的 by-name pin 留着、只重写理由 | [human] · Claude Opus 5（kairos:cdd-docs-fix） |
| v0.5 | 2026-12-09 | 第 3 轮评审的一条 blocker 与三条 warn 全数落地：A1 的接缝移到 `frame-assembly.test.ts` 既有的 row-set 臂（保留 `DOC_TYPE_VALUES` 判组半边、加上文档行的 `ref` 值，`dispatch.test.ts` 退出 A1）；`process.test.ts` 的 by-name pin 与它的理由一起退休，该键改由环与 `channel-closure` 名册臂两侧夹住；枚举命令补齐覆盖该类的模式并把口径改成「读数是入口、按臂整段改写」；Constraints 的码组主语收到派发目标上，行字面量随 D1 改写 | [human] · Claude Opus 5（kairos:cdd-docs-fix） |
| v0.6 | 2026-12-09 | 第 4 轮评审的两条 warn 全数落地：D1 的散文改口类从三个测试文件扩到该事实的全部陈述 —— README 双语对的四处站点在前（两侧同批，不许只改一侧）、三个测试文件在后，枚举命令的文件表补上 README 对与其模式；Constraints 的 kairos changeset 范围收到 `I1` 改口，分工段保留原句（D2 已定） | [human] · Claude Opus 5（kairos:cdd-docs-fix） |
| v0.7 | 2026-12-09 | **交付**：分支 `feat/docs-fix-lane` 上四个 task 两波落地 —— `DISPATCH.fix` 的文档行落到 `kairos:cdd-docs-fix`、行类型收成 `{ readonly ref: string }`、band 的 *Repair program* 句退休并封版 `$version 35`、`cdd-docs-fix` 的 `I1` 改口、README 双语对与两份图示源同批改口、三条臂（派发 · 前缀 · 邻居）与五处遗产注释翻新。`pnpm run validate` 退出 0（engine 1079 例）；changeset 一条文件两条 minor 条目。`#643` 的 Impact 第 2 条（预派发站对 docs-fix 轮不可触发）由本规格更正 | [human] · Claude Opus 5（编排者 / cdd-close） |
