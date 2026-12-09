---
title: 'docs-fix 派发通道：修复轮落到它自己的程序（Plan）'
doc-type: plan
date: 2026-12-09
slug: 2026-12-09-docs-fix-lane-design
base: develop
---

## Constraints

- **review 面不动**：`packages/cdd-engine/src/surface/render/templates.ts#REVIEW_CONTEXT` · `#CALIBRATE_POINTER` · `#DOCUMENT_CRITERIA` · `packages/kairos/skills/cdd-docs-review/` 一律不改。
- **码组不动**：`packages/cdd-engine/src/env/process/host.ts#DISPATCH.fix` 的 `wave` / `branch` 两行的 ref 值仍是 `mattpocock-skills:diagnosing-bugs` —— 行字面量随联合合并改写（判别符 `kind` 消失），不变的是派发目标，不是字节。
- **不新增键**：`packages/cdd-engine/src/env/process/host.ts#REF_KEYS` 已有 `kairos:cdd-docs-fix`；`packages/cdd-engine/src/env/provision/plugins.ts` 的安装行不改。
- **消费面纯净**：`packages/kairos/skills/cdd-docs-fix/SKILL.md` 不写引擎内部名（`DISPATCH.fix` · `skillRefOf` · `PROMPT_VERSION`）。
- **版本级**：一条 changeset、两条包条目，各为 `minor`（D74 —— 消费面字节变化不是 major）。
- **封版原子**：`PROMPT_VERSION` 的推进与封版表的重封同批、同一提交，不留半封状态。

### Task 1: 派发表收口 —— 四个文档行的 ref 与类型联合的退役

#### Objective
把 `DISPATCH.fix` 的四个文档行从 `{ kind: "none" }` 改成落到 `kairos:cdd-docs-fix` 的 ref；`FixDispatchRow` 的两支联合与 `ReviewDispatchRow` 合并成一条 `DispatchRow`（`{ readonly ref: string }`），`skillRefOf` 删掉 `kind === "none"` 那一支；下文符号清单里的理由句按新事实改写 —— `packages/cdd-engine/src/env/process/host.ts#DispatchTable` 的 `fix` 字段说明 · `packages/cdd-engine/src/env/process/host.ts#DISPATCH` 顶部理由句 · `packages/cdd-engine/src/run/dispatch/frame-assembly.ts#dispatchSlotOf` 的文档注释 · `packages/cdd-engine/src/run/dispatch/frame-assembly.ts#skillRefOf` 的文档注释首句。

#### Files
- Modify: packages/cdd-engine/src/env/process/host.ts
- Modify: packages/cdd-engine/src/run/dispatch/frame-assembly.ts
- Modify: packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts
- Modify: packages/cdd-engine/src/env/process/__tests__/process.test.ts
- Modify: packages/cdd-engine/src/surface/commands/__tests__/channel-closure.guard.test.ts

#### Consumes
`host.ts#DISPATCH` · `#DispatchTable` · `#REF_KEYS`（既有键，只读）

#### Produces
`host.ts#DispatchRow` —— 两面共用的单一行类型 `{ readonly ref: string }`；文档 fix 行的 `ref` 值 `kairos:cdd-docs-fix`；三份测试文件的机械类型读法改动（`FixDispatchRow` 的 import 名 · 两处 `slot.kind` 读法 · `channel-closure` 的名册期望行），臂与散文不在这里

#### Steps
- 四个文档行改为 `{ ref: "kairos:cdd-docs-fix" }`，码组两行与 `dispatchSlotOf` 的两处返回同样收成 `{ ref }`（ref 值不变）— checkable: `rg -c 'ref: "kairos:cdd-docs-fix"' packages/cdd-engine/src/env/process/host.ts` 印出 4，且 `! rg -q 'kind: "ref"' packages/cdd-engine/src/env/process/host.ts` 退出 0
- 退役 `FixDispatchRow` 与 `ReviewDispatchRow`，合并为 `DispatchRow`，`DispatchTable` 两面共用 — checkable: `! rg -q 'FixDispatchRow|ReviewDispatchRow' packages/cdd-engine/src/env/process/host.ts packages/cdd-engine/src/run/dispatch/frame-assembly.ts` 退出 0
- `skillRefOf` 删掉 `kind === "none"` 支，只留「键在本 host 无行 → `null`」；`#childPromptOf` 的 `ref: string | null` 与 `promptForm` 列不动 — checkable: `! rg -q 'slot\.kind|kind: "none"|kind: "ref"' packages/cdd-engine/src/env/process/host.ts packages/cdd-engine/src/run/dispatch/frame-assembly.ts` 退出 0
- 三份测试文件的**机械**类型读法改动与形状改动同批落地（不写臂、不写散文）—— `frame-assembly.test.ts` 的 `type FixDispatchRow` import 换成 `DispatchRow`；`process.test.ts` 里 `if (slot.kind === "ref")` 那个守卫删掉、循环改成无条件读 `ref`；`channel-closure.guard.test.ts` 的 `slot.kind` 读法同样退役，名册期望里加上 `kairos:cdd-docs-fix` — checkable: `pnpm exec tsc --noEmit -p packages/cdd-engine` 退出 0
- 上文符号清单里的理由句按新事实改写（fix 的两组各有自己的程序）—— 散文面不带臂，验收是照那份清单逐处读一遍

#### Acceptance
- `pnpm exec tsc --noEmit -p packages/cdd-engine` 退出 0 —— 联合退役后没有读者还写着旧类型。`packages/cdd-engine/tsconfig.json` 的 `include` 覆盖 `src`（测试文件在内），所以那条编译读数只在上面那步机械改动与本 task 的生产改动同批落地后才绿：把测试侧的改动留给后一波，等于交付一棵不 typecheck 的树。
- 步骤里的读数各给一次：`rg -c` 那条印出 4；三条零命中命令（三处 `! rg -q`）读的是退出码 0，不是 `rg -c` 的输出 —— 无命中时 `rg` 退出 1 且不打印。

#### DependsOn
none

### Task 2: band 只留自己的事实 —— *Repair program* 句退休与封版的原子移动

#### Objective
docs-fix shell 的 *Repair program: this round's repair procedure lives in the `kairos:cdd-docs-fix` procedure — in its entry and in its steps* 一行退休 —— ref 投递之后它与投递说同一件事；同一提交把 `PROMPT_VERSION` 推到 35 并重封 `BAND_CONTRACT_SEALS`，同时补一条臂：渲染出的 docs-fix 固定文本里不再出现该键。

#### Files
- Modify: packages/cdd-engine/src/surface/render/templates.ts
- Test: packages/cdd-engine/src/surface/render/__tests__/render.test.ts

#### Consumes
`templates.ts#PROMPT_VERSION` · `#CALIBRATE_POINTER`（只读，标尺对照）

#### Produces
docs-fix shell 的固定文本（无 *Repair program* 句）· `PROMPT_VERSION` = 35 · 重封后的 `render.test.ts#BAND_CONTRACT_SEALS` · 一条固定文本臂

#### Steps
- 删掉 docs-fix shell 的 *Repair program* 行 — checkable: `! rg -q 'Repair program' packages/cdd-engine/src/surface/render/templates.ts` 退出 0
- `PROMPT_VERSION` `34 → 35` — checkable: `rg -c 'PROMPT_VERSION = 35' packages/cdd-engine/src/surface/render/templates.ts` 印出 1
- 重封 `BAND_CONTRACT_SEALS` 并加「固定文本不含该键」的臂 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/surface/render/__tests__/render.test.ts` 退出 0（未重封时封版臂红）

#### Acceptance
- `pnpm -C packages/cdd-engine exec vitest run src/surface/render/__tests__/render.test.ts` 退出 0。
- 把 *Repair program* 行整行写回 docs-fix shell → 固定文本臂红；复原后回绿。
- `pnpm run emit:check` fresh。

#### DependsOn
none

### Task 3: 三条臂与测试文件注释的极性翻转

#### Objective
臂落在规格 A1 点名的**已存在接缝**上：`frame-assembly.test.ts` 里那条既有的 row-set 臂（今天名为 `it("gives a reference to exactly the fix face's code group")`）**改写并重命名** —— 判组那半留着，哪些目标是文档由 `DOC_TYPE_VALUES` 的成员关系判，那是 `roleOf` 切分 fix 面同一份成员关系，不是第二张分组表；值那半改写，文档行只读 `ref` 且等于 `kairos:cdd-docs-fix`，码面两行的值不变。「`none` 支与 `FixDispatchRow` 一起不存在」是合并后类型自带的事实，运行层没有该字段可读，所以臂只读 `ref`、不另作运行时空缺断言。frame 级在四个文档类型 × 两个 host 上断言 positional 以该 host 的斜形式开头，同组断言里 `wave` / `branch` 仍以 `diagnosing-bugs` 的斜形式开头（邻居）；随各自那条臂的极性翻转，同批改写散在 `frame-assembly.test.ts` · `channel-closure.guard.test.ts` · `process.test.ts` 的断言注释与 `it(...)` 标题。同一条不变量不为 `dispatch.test.ts` 开第二个主人 —— 那个文件从不读派发表。

#### Files
- Test: packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts
- Test: packages/cdd-engine/src/surface/commands/__tests__/channel-closure.guard.test.ts
- Test: packages/cdd-engine/src/env/process/__tests__/process.test.ts

#### Consumes
`host.ts#DISPATCH` · `host.ts#REFS` · `frame-assembly.ts#assembleDispatchFrame` · `docs/identity/types.ts#DOC_TYPE_VALUES`

#### Produces
改写并改名后的 row-set 臂 · frame 前缀臂 · 邻居沉默臂；测试文件里与新事实一致的注释

#### Steps
- row-set 臂改写并重命名：改名后的标题不再说 *code group*（改口成每个目标各有自己的程序的那句）—— 判组那半保留 `(DOC_TYPE_VALUES as readonly string[]).includes(type)`，值那半改成「文档行 `ref === "kairos:cdd-docs-fix"`、码面两行 `mattpocock-skills:diagnosing-bugs`」，`rows[type]?.kind` 的三处读法随之消失，`FixDispatchRow` 的类型断言换成 `DispatchRow` — checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/dispatch/__tests__/frame-assembly.test.ts` 退出 0
- frame 前缀臂与邻居臂：`assembleDispatchFrame` 在四个文档类型 × 两个 host 上都以 `/kairos:cdd-docs-fix` / `/skill:cdd-docs-fix` 开头，`wave` / `branch` 仍以 `diagnosing-bugs` 的两个斜形式开头 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/dispatch/__tests__/frame-assembly.test.ts` 退出 0
- 断言注释与 `it(...)` 标题按新事实改口，并退休 `process.test.ts` 的 by-name pin —— `channel-closure.guard.test.ts` 里「代码组答键、文档组答 `none`」那半句注释按新事实写（名册期望行已在 Task 1 的机械改动里加上 `kairos:cdd-docs-fix`）；`process.test.ts` 做两件事，(a) `slot.kind` 的读法归 Task 1 的机械改动、本步不重复，(b) `expect(REF_KEYS).toContain("kairos:cdd-docs-fix")` 这条 by-name pin 与它上方的理由句（`no DISPATCH row registers it`）一并退休 —— 该键此后归派发环与 `channel-closure` 名册臂两侧夹住，相邻的 `mattpocock-skills:pr` pin 与它的理由句不动；`frame-assembly.test.ts` 的臂注释随第一步的改写同批 —— 散文面不带臂，验收是照这份清单逐处读一遍 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/surface/commands/__tests__/channel-closure.guard.test.ts src/env/process/__tests__/process.test.ts` 退出 0

#### Acceptance
- 三条手臂各有一次植入即红的读数：`DISPATCH.fix.plan` 换成 `kairos:cdd-docs-review` → row-set 臂红；`skillRefOf` 对文档 fix 返回 `null` → 前缀臂红；码面 `wave` 行的 ref 换成文档键 → 邻居臂红。三次植入各复原，复原后全绿。
- `pnpm -C packages/cdd-engine exec vitest run src/run/dispatch` 退出 0。
- `pnpm run validate` 退出 0（在全部 wave 落地之后跑）。

#### DependsOn
1

### Task 4: 技能面改口与 changeset

#### Objective
`cdd-docs-fix` 的 `I1` 从 *the dispatch band points here* 改成 **the dispatch launches this procedure**，分工段保留原句；双语 README 里「文档 fix 面无派发引用」的四处散文按新事实改口；一条 changeset 的两条 `minor` 条目各声明一个包的消费面字节变化。

#### Files
- Modify: packages/kairos/skills/cdd-docs-fix/SKILL.md
- Modify: README.md
- Modify: README.zh-CN.md
- Create: .changeset/docs-fix-lane.md

#### Consumes
`packages/kairos/skills/cdd-docs-fix/SKILL.md` 的 `I1` 行与「division with the dispatch band」段 · 根 `README.md` 与 `README.zh-CN.md` 里断言文档 fix 面无派发引用的四处散文

#### Produces
改口后的 `I1` 行 · 双语 README 四处散文改口后的版本 · 一条含两个包 `minor` 条目的 changeset

#### Steps
- `I1` 行改口，分工段不动 — checkable: `! rg -q 'the dispatch band points here' packages/kairos/skills/cdd-docs-fix/SKILL.md` 退出 0
- README 双语对的四个站点按新事实改写：`README.md` 的两处（`cdd-docs-fix` 那句 *reached by a pointer rather than chained*；文档面那段的 *their `fix` answers `none` — no dispatch reference at all … reached by pointer*）与 `README.zh-CN.md` 的对应两处（`靠**指针**抵达`；`fix` 答 `none` —— 一条派发引用也没有）；两侧同批，不许只改一侧 —— 入口读数（清单，不是臂）: `rg -n 'reached by a pointer|answers .none.|靠\*\*指针\*\*抵达|fix. 答 .none.' README.md README.zh-CN.md` 列出四处待改站点，逐处按整段读、整段改写
- 一条 changeset、两条包条目 — checkable: `rg -c '^"@oscaner-skills/(cdd-engine|kairos)": minor$' .changeset/docs-fix-lane.md` 印出 2

#### Acceptance
- `pnpm -C packages/kairos exec vitest run tests/skill-anatomy.test.ts tests/grep-sweep-regression.test.ts` 退出 0 —— 技能面的章节集不变，且不新增引擎内部名。
- 把 `I1` 改回 *the dispatch band points here* → `I1` 那条 checkable 退出 1；复原后退出 0。

#### DependsOn
none

## Change history

| Version | date | summary | author |
| --- | --- | --- | --- |
| v0.1 | 2026-12-09 | 初稿：四个 task 两波 —— 派发表收口（T1）· band 句退休与原子封版（T2）· 三条臂与注释翻转（T3，依赖 T1）· 技能面与 changeset（T4） | [human] · Claude Opus 5（kairos:cdd-plan） |
| v0.2 | 2026-12-09 | 第 1 轮评审的四条 blocker 与一条 warn 全数落地：行形状只陈述一次（文档行与码面行走同一个 `{ ref }`，判别符消失，checkable 换成 `ref:` 计数加判别符零命中）；两条零命中 checkable 收窄到 Task 1 的两个文件；changeset checkable 改钉 `"@oscaner-skills/<pkg>": minor` 的真实形状，并统一为「一条文件、两条条目」；`channel-closure.guard.test.ts` 路径改正，`slot.kind` 读法退役与名册新增 `kairos:cdd-docs-fix` 落到 Task 3；站点按符号点名、散文面记成无臂，README 双语对四处补进 Task 4 的 Files 与 Steps | [human] · Claude Opus 5（kairos:cdd-docs-fix） |
| v0.3 | 2026-12-09 | 第 2 轮计划的四条 findings（三条 blocker + 一条 warn）全数落地：row-set 臂回到规格 A1 点名的 `frame-assembly.test.ts` 既有一条（`dispatch.test.ts` 从 Task 3 的 Files 与 checkable 里撤出，臂按「判组 / 取值」两半陈述，`none` 支缺席归还类型层）；Task 1 收下三份测试文件的机械类型读法改动，使它的 `tsc` 验收在 wave 1 内可绿；`process.test.ts` 的 by-name pin 与理由句登记为退休，相邻 pr pin 不动 | [human] · Claude Opus 5（kairos:cdd-docs-fix） |
