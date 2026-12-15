# 2026-12-14-frozen-block · 冻结块纪律与编排者的指令行 — 记录

> 判据只有一个来源：规格 `docs/kairos/specs/2026-12-14-frozen-block-design.md` 与计划 `docs/kairos/plans/2026-12-14-frozen-block.md`。本文件是交付的差异登记，不是第二套判据。

## 差异登记

### T2 · 写面少一份：`cdd-plan` 的 `NEXT-LOOP` pin 随收缩重锚

```
delivered-as: 2
planned: Modify: packages/cdd-engine/src/docs/identity/skill-anatomy.ts · Modify: packages/cdd-engine/src/run/gate/preflight.ts · Modify: packages/cdd-engine/src/run/advance/lifecycle.ts · Modify: packages/cdd-engine/src/surface/index.ts · Modify: packages/kairos/skills/cdd-plan/SKILL.md · Modify: packages/kairos/skills/cdd-dev/SKILL.md · Test: packages/cdd-engine/src/run/gate/__tests__/gate.test.ts · Test: packages/cdd-engine/src/surface/__tests__/blocked-gates.test.ts · Test: packages/cdd-engine/src/surface/render/__tests__/render.test.ts · Test: packages/kairos/tests/skill-anatomy.test.ts
built: 同上 + Test: packages/kairos/tests/cdd-plan-spec.test.ts —— 它是 `cdd-plan` `NEXT-LOOP` 片段的重锚 pin；§D4 把两条处置移出那段切片，收缩必然触及它
```

## 交付面

| 面 | 交付 |
|---|---|
| 派生 | 冻结集成为一次 frame-free 的**纯函数**读（入参：目标类型 · 被判文档的文本 · 已闭合波次行；体内无 I/O），闸门收窄到 `plan` 目标 —— 别的 doc-shape 目标按构造为空 |
| 传递 | 集合挂在「下一条指令」自己的值上；三处调用点（`preflight` · `dispatchFrame` · `hopOf`）与 board 的装配行各从已持有的读面取文本 |
| 印点 | 四个渲染面在行末印括号句 `(plan-freeze: {3, 7})`；空集不印任何字节，整行与改动前逐字节相同 |
| 一个名字 | gate 的行名声明成一个可 import 的值；渲染面不抄字面量；`Authority: words:plan-freeze:` 由派生面入册 |
| 一种拼法 | ` except blocks {3, 7}` 整句由词层产成品字节，`DispatchSceneFacts` 换格，`run/dispatch/values.ts` 不再拼块集合 —— `run/` 一次都没有 import `surface/` |
| 槽位 | `frozen-block` family + 载体集字段 + 在场臂（按**声明**枚举，点不到的载体名也红）；`cdd-plan` 与 `cdd-dev` 各一条 `### Frozen block`，三字段逐字节相同 |
| 收缩 | 三处节点散文缩成指针（`author-plan` 段 · `cdd-plan` 的 `NEXT-LOOP` · `cdd-dev` 的 `NEXT-LOOP`）；`cdd-docs-review/branches/plan.md` 按角色切成两半，作者那一半移出 |
| 发行 | 两个包各一条 `minor` |

## 评审线

| 线 | 轮 | findings |
|---|---|---|
| 规格 | review 4 · fix 4 | 26 |
| 计划 | review 7 · fix 7 | 30 |
| 波 W1 | implement 1 · review 1 · fix 1 | 3 |
| 波 W2 | implement 1 · review 1 · fix 1 | 1 |
| 分支 | review 1 · fix 1 | 2 |
| **合计** | | **62** |

零驳回。另有两次 `contract-violation`，两次同源：计划线的 fix 轮**做完没提交**（`doc: +0/−0` 而 `fixed > 0`），引擎按提交记账，于是同一轮被重派；第二次把引擎那条规则的原文放到了裁定第一行才通。根因在技能侧：`cdd-docs-fix` 全文没有一句「改完提交」，而 `cdd-plan` 的 `commit-plan` 只管作者那一次提交。

## 收口读数

`pnpm run validate` exit 0（8 道门，含 `emit:check` 与 `check:dist-smoke`）· 板面 `next: route to /skill:cdd-close skill (plan-freeze: {1, 2, 3})` · 三任务全冻结。

**这一期最贵的三笔，都在「判据挑了实例」这一类上**：

1. **规格第 4 轮** —— 主臂锚在唯一看不见缺席的那个文件里；
2. **实现 W2** —— 提到能力句的两条臂都**自填**那一格，等于拿夹具与它自己比较（隔壁文件自己写着这条准则）；
3. **计划的分支终审** —— 普查只在各 `SKILL.md` 上跑 `grep -c frozen`，而 `cdd-docs-review/branches/plan.md` 完整复述同一条规则。

三次都靠**把面放宽**（`packages/kairos/skills/**` 而不是 `SKILL.md`；生产路径而不是自填夹具）修掉，没有一次靠多列实例。收敛的机制是「面越来越贴近读者真会碰到的一切」。

**另一笔**：计划的步骤三轮里被裁定三次 —— R1 不写路线 · R2 不写数 · R3 不写分区。合起来一句：**计划陈述条件，树的事实由实施轮在树下读**。30 条计划 finding 里没有一条推翻设计，全部打在「这份计划能不能被执行」上。
