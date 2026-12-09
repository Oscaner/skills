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

#### Consumes
`host.ts#DISPATCH` · `#DispatchTable` · `#REF_KEYS`（既有键，只读）

#### Produces
`host.ts#DispatchRow` —— 两面共用的单一行类型 `{ readonly ref: string }`；文档 fix 行的 `ref` 值 `kairos:cdd-docs-fix`

#### Steps
- 四个文档行改为 `{ ref: "kairos:cdd-docs-fix" }`，码组两行与 `dispatchSlotOf` 的两处返回同样收成 `{ ref }`（ref 值不变）— checkable: `rg -c 'ref: "kairos:cdd-docs-fix"' packages/cdd-engine/src/env/process/host.ts` 印出 4，且 `! rg -q 'kind: "ref"' packages/cdd-engine/src/env/process/host.ts` 退出 0
- 退役 `FixDispatchRow` 与 `ReviewDispatchRow`，合并为 `DispatchRow`，`DispatchTable` 两面共用 — checkable: `! rg -q 'FixDispatchRow|ReviewDispatchRow' packages/cdd-engine/src/env/process/host.ts packages/cdd-engine/src/run/dispatch/frame-assembly.ts` 退出 0
- `skillRefOf` 删掉 `kind === "none"` 支，只留「键在本 host 无行 → `null`」；`#childPromptOf` 的 `ref: string | null` 与 `promptForm` 列不动 — checkable: `! rg -q 'slot\.kind|kind: "none"|kind: "ref"' packages/cdd-engine/src/env/process/host.ts packages/cdd-engine/src/run/dispatch/frame-assembly.ts` 退出 0
- 上文符号清单里的理由句按新事实改写（fix 的两组各有自己的程序）—— 散文面不带臂，验收是照那份清单逐处读一遍

#### Acceptance
- `pnpm exec tsc --noEmit -p packages/cdd-engine` 退出 0 —— 联合退役后没有读者还写着旧类型。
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
臂落在已存在的接缝上：派发表四行的 `ref` 读数与「`none` 支不存在」在一条臂上断言；frame 级在四个文档类型 × 两个 host 上断言 positional 以该 host 的斜形式开头，同组断言里 `wave` / `branch` 仍以 `diagnosing-bugs` 的斜形式开头（邻居）；随各自那条臂的极性翻转，同批改写散在 `frame-assembly.test.ts` · `channel-closure.guard.test.ts` · `process.test.ts` 的断言注释。

#### Files
- Test: packages/cdd-engine/src/run/dispatch/__tests__/dispatch.test.ts
- Test: packages/cdd-engine/src/run/dispatch/__tests__/frame-assembly.test.ts
- Test: packages/cdd-engine/src/surface/commands/__tests__/channel-closure.guard.test.ts
- Test: packages/cdd-engine/src/env/process/__tests__/process.test.ts

#### Consumes
`host.ts#DISPATCH` · `host.ts#REFS` · `frame-assembly.ts#assembleDispatchFrame`

#### Produces
派发表臂 · frame 前缀臂 · 邻居沉默臂；测试文件里与新事实一致的注释

#### Steps
- 派发表臂：四个文档行的 `ref` 值 + `none` 支缺席 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/dispatch/__tests__/dispatch.test.ts` 退出 0
- frame 前缀臂与邻居臂：`assembleDispatchFrame` 在四个文档类型 × 两个 host 上都以 `/kairos:cdd-docs-fix` / `/skill:cdd-docs-fix` 开头，`wave` / `branch` 仍以 `diagnosing-bugs` 的两个斜形式开头 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/run/dispatch/__tests__/frame-assembly.test.ts` 退出 0
- 三份测试文件按新事实改写 —— `frame-assembly.test.ts` 的 `FixDispatchRow` import 换成 `DispatchRow`；`channel-closure.guard.test.ts` 删掉 `slot.kind` 的读法、名册里加上 `kairos:cdd-docs-fix`；`process.test.ts` 同样删掉 `slot.kind` 的读法；三者的断言注释与 `it(...)` 标题同批改口 —— 散文面不带臂，验收是照这份清单逐处读一遍；类型读法退役这一半是机械面，由下面的命令回答 — checkable: `pnpm -C packages/cdd-engine exec vitest run src/surface/commands/__tests__/channel-closure.guard.test.ts src/env/process/__tests__/process.test.ts` 退出 0

#### Acceptance
- 三条手臂各有一次植入即红的读数：`DISPATCH.fix.plan` 换成 `kairos:cdd-docs-review` → 派发表臂红；`skillRefOf` 对文档 fix 返回 `null` → 前缀臂红；码面 `wave` 行的 ref 换成文档键 → 邻居臂红。三次植入各复原，复原后全绿。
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
