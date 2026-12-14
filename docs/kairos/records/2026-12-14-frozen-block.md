# 2026-12-14-frozen-block · 冻结块纪律与编排者的指令行 — 记录

> 判据只有一个来源：规格 `docs/kairos/specs/2026-12-14-frozen-block-design.md` 与计划 `docs/kairos/plans/2026-12-14-frozen-block.md`。本文件是交付的差异登记，不是第二套判据。

## 差异登记

### T2 · 写面少一份：`cdd-plan` 的 `NEXT-LOOP` pin 随收缩重锚

```
delivered-as: 2
planned: Modify: packages/cdd-engine/src/docs/identity/skill-anatomy.ts · Modify: packages/cdd-engine/src/run/gate/preflight.ts · Modify: packages/cdd-engine/src/run/advance/lifecycle.ts · Modify: packages/cdd-engine/src/surface/index.ts · Modify: packages/kairos/skills/cdd-plan/SKILL.md · Modify: packages/kairos/skills/cdd-dev/SKILL.md · Test: packages/cdd-engine/src/run/gate/__tests__/gate.test.ts · Test: packages/cdd-engine/src/surface/__tests__/blocked-gates.test.ts · Test: packages/cdd-engine/src/surface/render/__tests__/render.test.ts · Test: packages/kairos/tests/skill-anatomy.test.ts
built: 同上 + Test: packages/kairos/tests/cdd-plan-spec.test.ts —— 它是 `cdd-plan` `NEXT-LOOP` 片段的重锚 pin；§D4 把两条处置移出那段切片，收缩必然触及它
```
