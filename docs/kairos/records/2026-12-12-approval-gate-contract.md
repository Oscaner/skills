# 2026-12-12-approval-gate-contract · 审批门只授权引擎指名的那一轮 — 记录

> 判据只有一个来源：规格 `docs/kairos/specs/2026-12-12-approval-gate-contract-design.md`（v0.9）与计划 `docs/kairos/plans/2026-12-12-approval-gate-contract.md`（v0.9）。本文件是交付的差异登记与读回名单，不是第二套判据。

## 一句话结论

`route` 拒绝现在在对它自己的判决上多印一行 `  next: <值>`（值只由 `nextValue` 产出，经 verdict 携带的 hop 追加，不进 `details`），三份 `Approval gate` 段落按 D2 的 (a)(b)(c) 与那条空值句重写，`cdd-docs-review` / `cdd-docs-fix` 落 `user-invocable: false`，`cdd-dev` 的 Output contract 与 kairos README 双语各改成两面／双方同形；两个包各一条 `minor` changeset。全量门禁退 0。

## 交付读数

### 验收臂（A1–A9）

| # | 臂名 | 文件 | 承载的判据 |
|---|---|---|---|
| A1 | `prints the step its own refusal demands — the assembly, the judgment, the row` | `packages/cdd-engine/src/run/advance/__tests__/reads.test.ts` | 装配 seam：`preflight` → `vet` → 对同一个 verdict 调 `refusalBody` / `refusalDetails`；正文仍是 `route · not-your-turn`，detail 恰一行且与该 hop 单独经 `nextValue` 的取值逐字节相等；`verdict.next` 与 `context.nextHop` 是同一对象，`verdict.details` 未定义 |
| A2 | `admits the step it assembled, and refuses the request beside it — the production pair`（既有） | 同上 | 同轮放行：`ok === true`。渲染面不为此立臂（一个被放行的 verdict 到不了 `refusalDetails`，那样的臂恒真），另一侧由生产面调用事实承担 |
| A3 | `prints nothing on the four faces whose route cell is null — no blank row, no degradation` | `packages/cdd-engine/src/surface/render/__tests__/render.test.ts` | 四格（`done` · `handoff` · `soft-cap` · 失败面）各喂一个 `hop` 轴为 `null` 的 hop，断 `refusalDetails` 只回既有 detail 行、无 `(none)`、无空行；四格另断 `nextValue(hop)` 非 `null` |
| A4 | `still prints the hop it was judged against when only the TARGET moved — both mirrors` | 同上 | 两个 mirror（wave head 对 branch 请求 · branch head 对 wave 请求）都仍拒，且各印各自 hop 的值；两值不等 |
| A4 | `compares the target's TYPE too — an op-only compare would admit the mirrors`（既有） | `packages/cdd-engine/src/run/gate/__tests__/gate.test.ts` | 判据那一半：同一对 mirror 上 `ok === false`、邻居 `ok === true` —— 携带 hop 没有放宽判 |
| A5 | `prints one refusal row per state, and none for an absent record`（既有） | `packages/cdd-engine/src/surface/render/__tests__/render.test.ts` | board 的 `next:` / `reason:` / `refused:` 逐字节不变 |
| A5 | `keeps the refused tail and the routed reason in their own word domains`（既有） | `packages/cdd-engine/src/run/gate/__tests__/gate.test.ts` | 同上，装配侧：拒绝记录的 `detail` 格仍是原因词 |
| A6 | 引擎套件 | `packages/cdd-engine` | `pnpm -C packages/cdd-engine exec vitest run` → 39 文件 · 1250 测试，退 0 |
| A7 | kairos 套件 | `packages/kairos` | `pnpm -C packages/kairos exec vitest run` → 15 文件 · 155 测试，退 0（两份 front-matter 仍过真 YAML 解析，标题注册表与节点语法不变） |
| A8 | 全量门禁 | 仓库根 | `pnpm run validate` 退 0（见「收口读数」） |
| A9 | `leaves the other structural rows' bytes exactly as they were — the scope neighbour` | `packages/cdd-engine/src/surface/render/__tests__/render.test.ts` | `gate: "tree-clean"` 的 verdict 携带一个非 `null` 的 hop，正文与 detail 行逐字节同本期之前（`refusalDetails === []`） |
| A9 | `leaves the other structural rows' refusals without a hop — the assembly side` | `packages/cdd-engine/src/run/gate/__tests__/gate.test.ts` | 装配侧：dirty tree 拒绝时 `verdict.gate === "tree-clean"` 且 `verdict.next === undefined` |

第四处冻结字节（拒绝记录的 `detail` 格与 board 的 `refused:` 行）的装配侧另有一格：`hands the surface the hop its `route` refusal demands, and only that row's`（`gate.test.ts`）—— `verdict.next` 是 context 携来的同一个对象，`verdict.details` 未定义，`verdict.record.detail === "not-your-turn"`。

**臂不空转的实测**：把 `refusalDetails` 的 guard 改成 presence-only（`verdict.next !== undefined`）后，A3 的四格与 A9 的渲染格同时红 —— 这五格喂的都是非 `null` 的 `next`。

### 范围与产出点

| 读数 | 命令 | 结果 |
|---|---|---|
| 范围的决定点只有一处 | `rg -c 'gate === "route"' packages/cdd-engine/src/run/gate/preflight.ts` | `1`（`#refuse` 体内） |
| 读回那个决定的 guard 只有一处 | 同上，`packages/cdd-engine/src/surface/render/route.ts` | `1`（`refusalDetails` 体内） |
| 一个装配点，一次读取 | `rg -n 'nextHop' packages/cdd-engine/src/run/advance/reads.ts` | 一处赋值（`nextHop: hop`），hop 由 `const hop = this.hopOf(frame)` 一次读出，同时喂 `route` 格与 `nextHop` 格 |
| 承载格是不透明值 | `rg -c 'readonly nextHop' …/run/gate/preflight.ts` | `1`（`unknown`） |
| 四处字面量都补了格 | `rg -c 'nextHop'` 四文件 | `check.test.ts` 1 · `gate.test.ts` 3 · `dispatch.test.ts` 1 · `advance.test.ts` 1（`gate.test.ts` 为 3 是两条新臂各需一个**特定** hop 的代价） |

### 消费面纯度与触发面（D5 · D8）

| 读数 | 命令 | 结果 |
|---|---|---|
| 零引擎内部名 | `rg -n 'RouteHead\|refusalDetails\|PreFlightContext\|advance/reads\|AdvanceOutcome' packages/kairos/skills packages/kairos/README.md packages/kairos/README.zh-CN.md` | 零输出，退 1 |
| 旧字节已走 | `rg -n 'that approved it\|the self-check conclusion that approved it\|批准它的自检结论' packages/kairos --glob '!**/CHANGELOG.md'` | 零输出，退 1 |
| 旧行形已走 | `rg -n 'suffix inside a single stderr line' packages/kairos` | 零输出，退 1 |
| 三份 gate 子句的既有字节 | `rg -c 'dispatch only after an explicit approval'` | 三份各 `1` |
| 触发面未动（D8） | `rg -c 'before the first implement / review / fix dispatch of a slug'` · `rg -c 'before the first NEXT-LOOP dispatch'` | `cdd-dev` 1 · `cdd-plan` 1 · `cdd-spec-writer` 1 |
| 两份 round skill 出菜单 | `rg -c '^user-invocable: false$'` | `cdd-docs-review` 1 · `cdd-docs-fix` 1 |

## B1 读回（散文面，不设脚本判）

散文面是三处，逐处读完只留结论；读的是改后的字节。

### 三份 `Approval gate` 段落（`cdd-dev` · `cdd-plan` · `cdd-spec-writer`）

- **(a) 归属** —— 三份都写「the approval is the author's, since the author is the only party in this flow who can give one」。零句把授权给自查：三份都另有一段写明自查「grants nothing」／「is not a source of permission」。
- **(b) 对象** —— 三份都写「ONE round — the round the engine's `next:` names」，并显式否认另外两个候选（文档终态 · 一律「继续」），理由落在「an approval buys one dispatch and not a finished document」。
- **(c) 提名方式** —— 三份都只点只读命令 `cdd board --plan <path>` / `cdd board --spec <path>` 与它印出的 `next:` 值；**被派发那一轮的命令字面量一个字没有**。三份都写明散文若键入那个命令就是给「下一轮是哪一轮」造第二个家。
- **空值不是许可** —— 三份都以自己的说法收尾：`next:` 行不指名一个可派发的轮次时，「this gate asks the author to approve nothing」。句内出现的词都是读者在 board 的 `next:` 行上看得见的；`handoff` · `soft-cap` 一类引擎内部格名没有进散文（三份里 `handoff` 另有合法的出现：`cdd-dev` 3 次 · `cdd-plan` 1 次 · `cdd-spec-writer` 2 次；`soft-cap` 只在 `cdd-dev` 有 1 次、另两份为 0 —— 故逐句读，grep 不判）。
- **自包含** —— 每份段落单独读得通：不引本规格，不引另外两份技能，也不引任何引擎内部名。
- **既有字节面** —— 三份 gate 子句仍含 `submit … to the author and stop` 与 `dispatch only after an explicit approval`；提交声明 `this document was written by the orchestrator in this session` 仍在 `**Approval gate**` 到下一个加粗子句之间（`packages/kairos/tests/self-review-obligations.test.ts` 的两条臂全绿）。

### `cdd-dev` 的 Output contract 那一句

那一句不再把拒绝面的 `next:` 说成一概是单行内的后缀。改后它把两个面各自的行形都写出来：任务腿的 `next:` 仍是同一行里的内联后缀（` — <cause> · next: <value>`），`route` 拒绝的 `next:` 是正文下一行、缩进两空格的 detail 行。紧随其后那句（扫行首 `next:` 问的是 capsule 的问题）原样保留，并补了一句判据：区分 `route` 行与 capsule 行的是**缩进**，不是标签。自包含：只点读者能敲的命令与可观察的 stderr 形，不引本规格、不引另外两份技能。

### `packages/kairos/README.md` 与 `README.zh-CN.md`

那一句原来把自查说成「批准它的自检结论」。改后两侧同形：呈上的是**产物**（`presents its artifact` / `呈上产物`）；批准**只属于作者**；它授权的**是一轮** —— 即 `cdd board` 在 `next:` 行上印出的那一轮；自查通过**不授权任何事**（`A self-check that passed authorizes nothing` / `自查通过不授权任何事`），它只是编排器对文档自身的通读。自查不在批准链上这一条，中英两侧都说到了。位置不动（仍在名册表与安装节之间）。自包含：不引本规格，不引任何技能。

### 不适用项

- 规格 B1 的 seam 列写的是「阅读（D6），无 seam」—— 这三处没有可判的机制面，故本节的结论**不是臂的替代品**，是 D6 指定的那一份读回本身。
- `mattpocock-skills:code-review` · `mattpocock-skills:diagnosing-bugs` 两个第三方 round skill 的菜单可见性：不属本仓库发行物，D5 只声明自有的两份，不读。

## 差异登记

本期不是零偏离：两处，都在已闭合的 T1 上（T1 字节不动，差异落在这里）。

### T1 · 承载格的机制叙述

```
delivered-as: T1
planned: 收窄在 `#refusalDetails` · twin pin 在编译期判 · `nextValue(verdict.next)` 逐字拼字节
built: 收窄在 `RouteRenderer#hopCarried`（`surface/render/route.ts`）· 边界由 `run/gate/__tests__/gate.test.ts` 的 `the segment boundary` 用例（`imports no later run segment …`）在测试期判 · 步 4 经 `#hopCarried` 收窄后调 `nextValue`
```

### T1 · A4 的两个家

```
delivered-as: T1
planned: A4 全由渲染 seam 的两个 mirror 承载，两 mirror 仍拒
built: 渲染格只断印出的值取自 hop（拒绝是 verdict 的输入，不是断言）· `type` 的比较照旧由既有 `gate.test.ts` 的 `compares the target's TYPE too — an op-only compare would admit the mirrors` 用例真判
```

两处都是「计划里的机制叙述比实交付窄一截」：判据都成立，只是承载它的那个符号换了个名字、或那条判据的**一半**搬到了既有臂上。T1 的字节已冻结，回改只会让一个已满足的验收再交一次，故按裁定登记于此。

`delivered-as: ` 开头的行共 **2** 条，与本节声明的条数一致。

## 收口读数

| 命令 | 退出码 | 结果 |
|---|---|---|
| `pnpm run validate` | 0 | `emit:check` → `OK — emit fresh` · 根套件 7 文件 78 测试 · kairos 15 文件 155 测试 · engine 39 文件 1250 测试 · typecheck ×3 · `check:dist-smoke` · `version-sync` → `OK — kairos 1.27.0 · cdd-engine 4.37.0` · `check:no-bare-functions` 全绿 |
| `pnpm run emit:check` | 0 | `OK — emit fresh`（本期无 emit 触发面：未改任何 `package.json#oscaner`、版本、`templates/report/issue-body.json` 或 `docs/diagrams/src/*.json`） |

- 零模块级裸函数：本期新增行为落在既有 `RouteRenderer` 的成员上（`static #hopCarried` 是类成员），`check:no-bare-functions` 绿。
- 记录不是 doc root 条目：本文件的路径是 `docs/kairos/records/2026-12-12-approval-gate-contract.md`，`git ls-files` 在 `records/` 下命中它；`charters` 与 `specs` 两处没有同名文件。**`plans` 那一处如实记一笔**：计划自己的文件名就是 `docs/kairos/plans/2026-12-12-approval-gate-contract.md`（同 basename、不同目录），故「三处不出现该文件名」按字面读不成立 —— 成立的只是它的实质：本文件是**记录**（`records/` 下、无 `doc-type` 门类），不是三处 doc root 的任何一条；计划是本期的判据来源，不是本记录的第二个家。文档面在本轮只读，这条计划侧的命名重叠不在本轮写面内。
- 提交：`docs(records): register the approval-gate contract's delivery readings`。
