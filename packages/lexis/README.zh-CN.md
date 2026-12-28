# @oscaner-skills/lexis

> 🔗 **Mirror 同步声明**：本文件（`README.zh-CN.md`）是英文源 [README.md](README.md) 的同步中文 **mirror**——顶层章节集合逐条一致（4 段，节点按位置一一对应）；语义以英文源为准。**同步时间戳**：2026-12-24。

[English](README.md) | [中文](README.zh-CN.md)

## 这是什么

Lexis 是面向 AI 编程 harness（Claude Code 与 Pi）的可安装插件，承载一套面向读者的写作规则母本、一条润色流程，以及议论文、说明文、短文案、记叙叙事、散文随笔、学术论文与应用文体裁层（公文、事务文书与工作书信/邮件）。规则覆盖段落与过渡、关联词、指代与术语、标点；中英两种传统有差异的地方分别说明。

## 技能

| 技能 | 说明 |
|---|---|
| `lexis-style` | 写作规则母本：四组规则、其理由与出处、纪律与失败形态 |
| `lexis-polish` | 行文润色流程：诊断段落、指名接缝，并对照规则母本修改 |
| `lexis-argument` | 议论文论证层：规划或审查论点、骨架、证据、反驳、谬误、语域与收束，润色前设有具名审查闸门 |
| `lexis-exposition` | 说明文说明层：规划或审查说明对象、读者起点、结构、证据、术语、语域与收束，润色前设有具名审查闸门 |
| `lexis-copy` | 短文案体裁层：规划、起草或审查平台文案的简报、钩子、信息、形式、证据、语域与行动号召，附带平台指南、语言约定，润色前设有具名审查闸门 |
| `lexis-narrative` | 记叙与叙事体裁层：规划、起草或审查个人叙事、回忆片段、人物故事与叙事性非虚构的核心事件、顺序、场景、张力、叙述者站位与观照，附带语言约定，润色前设有具名审查闸门 |
| `lexis-literary` | 散文与随笔体裁层：规划、起草或审查个人随笔、抒情与思辨散文、札记与文学性非虚构的文学层——主题与切入角度、素材、塑形、声音、质地与落点，附带语言约定，润色前设有具名审查闸门 |
| `lexis-paper` | 学术论文体裁层：规划、起草或审查学术论文、学位论文、综述与毕业论文——聚焦、证据、论证、结构、语域与收束，附带语言约定，润色前设有具名审查闸门 |
| `lexis-practical` | 应用文体裁层：规划、起草或审查公文、事务文书与工作书信/邮件——事务情境、受文对象、材料依据、结构、语域与收束，附带语言约定，润色前设有具名审查闸门 |

迁移说明：旧名已停用、不再可用，请改用 `lexis-argument`。

## 安装

先安装声明的上游包 `mattpocock-skills`，再按所用 harness 的命令安装 Lexis。

```bash
# Claude Code——先 mattpocock-skills，后 lexis
claude plugin marketplace add mattpocock/skills
claude plugin install mattpocock-skills@mattpocock
claude plugin marketplace add oscaner/skills
claude plugin install lexis@oscaner-skills

# Pi——先 mattpocock-skills，后 lexis
pi install git:github.com/mattpocock/skills
pi install npm:@oscaner-skills/lexis
```

| Package | Claude Code | Pi |
|---|---|---|
| mattpocock-skills | `claude plugin marketplace add mattpocock/skills；claude plugin install mattpocock-skills@mattpocock` | `pi install git:github.com/mattpocock/skills` |
| lexis | `claude plugin marketplace add oscaner/skills；claude plugin install lexis@oscaner-skills` | `pi install npm:@oscaner-skills/lexis` |

同一格内的命令请逐条执行；分隔符仅用于并列展示。`mattpocock-skills` 是声明的上游依赖，安装顺序排在 Lexis 之前。

上游起草技能 `writing-fragments`、`writing-shape`、`writing-beats` 即使已安装也不由模型自动触发。起草阶段需要用户手动运行其命令（Pi `/skill:<name>`，Claude Code `/mattpocock-skills:<name>`）后继续。

## 许可

MIT
