# 2026-12-10-doc-gate-check-design · 文档门禁的轮内判点（cdd check）— 记录

> 判据只有一个来源：规格 `docs/kairos/specs/2026-12-10-doc-gate-check-design.md` 的 `## Acceptance` A1–A8。本文件是它们的读数与差异登记，不是第二套判据。**已交付**：九个任务六层全闭，分支终审一轮 fix 后 APPROVED，收口读数 `pnpm run validate` 退出 0。

## 交付了什么（截至 wave 5）

- **T1**（`54a6d62d`）：「文档文本 → 声明类型」的窄化收成 `docs/identity/declared-type.ts` 一个家，闭值三理由（`absent-line` · `unknown-value` 带原值 · `unparsable-front-matter`），四处调用点（组合根两处 · `AdvanceReads` · `docs/world.ts`）全部改读；单住处形态臂进 `slice-invariants.test.ts`。
- **T5**（`54a6d62d`）：共享 clause 进五个承载 band（docs-fix + 四个文档面 review），`Written shape` 行删假理由指向 clause；`PROMPT_VERSION` 推进并重封（`render.test.ts#BAND_CONTRACT_SEALS`），四个文档面的钉死行数重取；渲染面内部名零残留臂。
- **T2**（`e5b569e9`）：「计划文本 → 任务块，语法坏答 `null`」收成 `TaskGraph` 旁一个入口，三处 try/catch 提取改读它；形态臂带允许清单。
- **T7**（`e5b569e9`）：`cdd-docs-fix/SKILL.md` 头部分工段改写 + 一句命令指针，零引擎内部名。
- **T4**（`8f5dd9a5`）：finding 行（`kind@field: message`）收成一个产生者，`PreFlight#docContract` 的 `details` 与命令输出共读。
- **T3**（`1054bfd9`）：`cdd check` 的命令面 —— 声明行（`scope: "pure"`，排在 `fix` 后 `base` 前）· shell · 判读门（读、装、判一个门，不过身份门）· 输出面（自有 `cdd check:` 面、分组、退出 0/1/2）· 接线三件套。
- **T6 · T8**（`82406021`）：等式臂（六份夹具 · 字节相等 · 环读数 · yield 读数 · 豁免读数 · 单接线读数 · A8 脏树持有臂）与九个枚举站点的扫尾（含六份技能的读命令括号、两份图源与重渲染、计数措辞退场）。
- **T9**（`cbd2b865`）：两条 changeset，`@oscaner-skills/cdd-engine` 与 `@oscaner-skills/kairos` 均判 minor（D74）。
- **分支终审**（`ac0dece9`）：终审唯一一条 warn 是真实缺陷 —— 判点入口的层扣留只认 `cycle`，自环与悬空 id 同样产生半截分解却照喂层规则；修复为「validate() 非空即扣留」，并加自环夹具。修复后 APPROVED。

六轮 wave review 与一轮分支终审，未决发现除已登记的一条 needs-document-edit 外为零。

## 差异登记

### Task 8 · 间距 grep 的第九个站点

```
delivered-as: 8
planned: 间距 grep（fix…check…base）在计划列出的九个站点上逐处命中
built: 八个站点命中；declare.ts 是竖排声明形态（CliVerb 联合成员行 · 声明行的 name: 格），行模式的间距 grep 永远表达不了它 —— 该站点的读数是顺序读数：rg -n '"fix"|"check"' 显示 "check" 紧邻 "fix" 之后（声明序），实现报告如实记录了 0 命中
```

树上的事实正确（`check` 在声明序上紧随 `fix`），消费者可见字节无一处错误；缺陷只在计划文本断言了一条行模式读数写不出的期望。wave 5 的 review 以 `needs-document-edit` 报出，wave fix 轮以「非代码发现」拒收（`fixed 0 · rejected 1`）；计划线的 fix 轮被路由行拒（头是 wave 车道），而 T8 的任务块已随 wave 5 闭合冻结 —— 差异登记在此，任务块不回改。
