# 写作类 Agent Skill 生态调研

调研时间：2026-12-20。数据点用 `gh api repos/<owner>/<repo>` 实测（星数、许可证、是否归档、最后推送时间），内容点读自各仓库 README / SKILL.md 原文。

## 结论先行

1. **同类东西很多，但都薄。** 现有写作 skill 绝大多数是单文件、清单式的「去 AI 味 / 润色」提示词；带方法体系、评测集、流程控制或多技能家族的极少。已有 `polish-prose` 在理论出处（衔接、信息结构、中文意合、标点规范）上已经比调研到的多数仓库更深。
2. **建议自建一个家族，但不是一个引擎。** 按 kairos 的打包方式（`packages/<name>`、`SKILL.md` 结构、marketplace emit、changeset）做第一方写作插件：共享一份写作契约（`writing-style.md` 的规则内核），下面按体裁分技能（润色、议论文/论证、学术论文……）。不 fork、不 vendor 任何现有仓库。
3. **上游只做 ref，不做抄。** 起草/成文流程可以引用 `mattpocock-skills` 已上架的 `writing-fragments` / `writing-shape` / `writing-beats`（kairos 已有的 ref/import 机制直接可用）；其余仓库只当灵感来源，不进入运行时依赖。
4. **不要给散文做机械门禁。** 本仓库 AGENTS.md 已裁定「结构可机械化，内容不可机械化」，散文审读是阅读程序而不是脚本。写作技能库的「收敛」只能靠阅读清单 + 逐条处置，不能照搬 cdd 的 `implement/review/fix` 引擎判定，也没有可判定终态的退出码。

## 生态盘点

星数/许可证/状态为 2026-12-20 `gh api` 实测。

### A. 去 AI 味 / 润色（最拥挤的一类）

| 仓库 | 星 | 许可证 | 形态 | 要点 |
|---|---:|---|---|---|
| [blader/humanizer](https://github.com/blader/humanizer) | 82,957 | MIT | 单 skill | 英文，26 条模式，源自 Wikipedia《Signs of AI writing》；可按作者样本对齐语气 |
| [op7418/Humanizer-zh](https://github.com/op7418/Humanizer-zh) | 25,301 | MIT | 单 skill | 中文汉化版，31 个检查点（A–F 分类），明确保留事实/立场/确定程度；2026-09 重写规则，不再一刀切删排比、破折号、连接词 |
| [hardikpandya/stop-slop](https://github.com/hardikpandya/stop-slop) | 19,749 | MIT | 单 skill + references | 英文，禁用短语/结构套路/句级规则 + 五维评分（低于 35/50 重写） |
| [ai-zixun/humanizer-zh](https://github.com/ai-zixun/humanizer-zh) | 234 | MIT | 单 skill | 中文去 AI 味，面向博客/评论/newsletter |
| [taxueseek/plainspoken-writing](https://github.com/taxueseek/plainspoken-writing) | 83 | MIT | 多 skill 套件 | 中文「白描」：25 维诊断、默认只报告不改稿，另有 `tech-anti-noise` `editor-revisor` `style-blade` `compose-tech` `compose-fiction` `punct-polish` `packaging-workshop` `scene-fit` `fact-review` `voice-dissolver` |
| [kylehughes/writing-prose-like-a-human-for-agents](https://github.com/kylehughes/writing-prose-like-a-human-for-agents) | 24 | CC BY-SA 4.0 | 单 skill 插件 | 改编自 Wikipedia 文章，五条编辑规则；带 CI、打包与署名追踪 |
| [adoresever/baimiao](https://github.com/adoresever/baimiao) | 15 | Apache-2.0 | 单 skill + references | 中文「白描」：先诊断再选配 25 种写作手法，结构 → 段落 → 句子分层改写，每种手法带适用信号与撤回条件 |
| [KamiOrz/stop-slop-zh](https://github.com/KamiOrz/stop-slop-zh) | 10 | MIT | 单 skill + references | stop-slop 中文本土化 |
| [vidanov/writing-craft-skill](https://github.com/vidanov/writing-craft-skill) | 5 | MIT | 单 skill | 写作原则（Ogilvy/Zinsser 等）+ 24 类 AI 痕迹清单 + 声音校准 |
| [Rohtanza/prose-polish](https://github.com/Rohtanza/prose-polish) | 1 | MIT | 单 skill | 只改写法不改主张，保留数字/引用/限定语 |
| [earino/beautiful-prose](https://github.com/earino/beautiful-prose) | 2 | MIT | 单 skill | 看读者、理顺想法顺序、修段落衔接与句声 |
| [jah2488/proof](https://github.com/jah2488/proof) | 0 | MIT | 单 skill | 句子级修改（去冗、肯定式、具体名词、句尾重音），可选 voice file |
| [alanh-code/polish](https://github.com/alanh-code/polish) | 0 | MIT | 单 skill | 多 profile（work/casual/academic），自动识别语言与文体 |
| [linxumoney/voice-preserving-editor](https://github.com/linxumoney/voice-preserving-editor) | 0 | MIT | 单 skill | 中文「去 AI 腔 + 保留作者声音」 |
| [woderfulmagic/humanized-chinese-writing-polisher](https://github.com/woderfulmagic/humanized-chinese-writing-polisher) | 3 | MIT | 单 skill | 中文真人感润色工作流 |

观察：这类仓库的竞争点在「AI 痕迹清单有多全」，几乎都没有成体系的衔接理论、标点规范出处、或可回放的诊断程序；多数也没有测试。`op7418/Humanizer-zh` 有结构检查测试（`tests/check_structure.py`）；其余基本是纯提示词。

### B. 成稿 / 起草 / 论证结构

| 仓库 | 星 | 许可证 | 形态 | 要点 |
|---|---:|---|---|---|
| [mattpocock/skills](https://github.com/mattpocock/skills) | 353,978 | MIT | 多 skill | `in-progress/` 下有 `writing-fragments`（explore，只攒素材）、`writing-shape`（exploit，逐段成文，开场先给 2–3 个候选，先定读者起点概念）、`writing-beats`（exploit，按 beat 走）三件套；用户显式调用 |
| [benjaminjackson/writing-skills](https://github.com/benjaminjackson/writing-skills) | 3 | MIT | 插件市场，3 个插件 | `draft`（`critique` 只读评稿 / `tighten` 应用修改 / `skeleton` 从内核出发六阶段成文，critic 基于 McCloskey《Economical Writing》；带 15 例 eval 集和 LLM 判分）、`pitch`（模拟主编评选题）、`documentation`（技术文档） |
| [shimellism-eng/essay-writer-editor](https://github.com/shimellism-eng/essay-writer-editor) | 3 | MIT | 单 skill | 论文/文章从零写、改稿、论证评审、引用审计、评分标准对照，强调不编造事实与引文 |
| [gnurio/nurijanian-skills](https://github.com/gnurio/nurijanian-skills/blob/main/skills/rulebook-for-arguments/SKILL.md) | — | — | 单 skill | 基于 Weston《A Rulebook for Arguments》的论证构建/审计 |
| [hermes-hq/hodios-dist](https://github.com/hermes-hq/hodios-dist/blob/main/native/claude-code/.claude/skills/plan-essay-argument/SKILL.md) | — | — | 单 skill | 拆题、立论、排证据、预设反驳（不代写正文） |

### C. 学术论文

| 仓库 | 星 | 许可证 | 形态 | 要点 |
|---|---:|---|---|---|
| [Imbad0202/academic-research-skills](https://github.com/Imbad0202/academic-research-skills) | 61,323 | **CC BY-NC 4.0** | 插件，技能套件 | 全流程学术研究/写论文；Socratic 规划（`/ars-plan`）、多阶段人工确认、风格校准、质量检查。**非商业许可，不能并入 MIT 仓库** |
| [ysm827/paper-writing-skill](https://github.com/ysm827/paper-writing-skill) | 0 | MIT | 单 skill + 多文件 | 五阶段流水线（头脑风暴 34 问 → 架构 → 分节 → 整合 → 压缩 30–50%）；机械门禁 M1–M18 每次编辑必跑 + 语义门禁 S1–S31 + 独立 red-team；`project_context.md` 作为契约 |
| [vishalsachdev/claude-skills](https://github.com/vishalsachdev/claude-skills/blob/main/paper-writing/SKILL.md) | — | MIT | 单 skill | 学术/研究论文的规划、结构、修订 |
| [JonasWeinert/EconAgentSkills](https://github.com/JonasWeinert/EconAgentSkills/blob/main/_skills/writing/academic-paper-writer/SKILL.md) | — | — | 单 skill | 经济学实证/理论论文，含因果措辞与审稿回应纪律 |
| [Ziyad-Altamimi/paper-orchestra-claude-skill](https://github.com/Ziyad-Altamimi/paper-orchestra-claude-skill/blob/HEAD/SKILL.md) | — | — | 单 skill | 证据先行的论文流程：带来源证据矩阵的文献综述、提纲、起草、审稿式评审 |
| [Vesper14916/writing-partner](https://github.com/Vesper14916/writing-partner) | 0 | **混合：MIT + CC BY-NC 4.0** | 单 skill | 中英文写作搭子：学术论文 / Post / 散文，起稿改写点评；部分规则与脚本为非商业许可 |

### D. 官方与通用

| 仓库 | 星 | 许可证 | 要点 |
|---|---:|---|---|
| [anthropics/skills](https://github.com/anthropics/skills) | 210,305 | 未声明许可证 | `doc-coauthoring`（三阶段：收集上下文 → 逐节打磨 → 找无上下文的新 Claude 做「读者测试」）、`internal-comms`、`docx`/`pdf`/`pptx`/`xlsx`；是文档协作流程，不是句段级写作技艺 |
| [obra/superpowers](https://github.com/obra/superpowers) | 341,395 | MIT | 软件工程方法论；其中的 `writing-skills` 是「怎么写 skill」，与 prose 无关 |
| [ComposioHQ/awesome-claude-skills](https://github.com/ComposioHQ/awesome-claude-skills) | 81,982 | — | 目录仓库，含 `content-research-writer` 等；本身只做索引，不代表审核 |
| [claudeskills.info writing 类目](https://claudeskills.info/skills/category/writing/) | — | — | 二手榜单，声称收录 788 个写作技能，按安装量排；只能当索引用 |

## 对标 kairos 的差距

- **形态**：绝大多数是单 skill 仓库；多技能家族只有 `plainspoken-writing`、`academic-research-skills`、`benjaminjackson/writing-skills`、mattpocock 的 writing 三件套。有插件市场 + `package.json` 单一来源 + emit 派生清单的，一个都没有。
- **质量保障**：只有少数带测试或门禁——`benjaminjackson/draft` 有 15 例 eval + LLM 判分校准，`ysm827/paper-writing-skill` 有 M/S 两套门禁，`op7418/Humanizer-zh` 有结构测试。没有仓库有 kairos 那种「引擎判定 + 收敛规则 + 逐条处置」的闭环。
- **理论出处**：`polish-prose` 已引 Gopen & Swan、Williams、Haviland & Clark、夏丏尊/叶圣陶、吕叔湘/朱德熙、余光中、《现代汉语八百词》、APA 7、GB/T 15834-2011，比调研到的任何单一仓库都完整。现有仓库多数只列「AI 味词表」，不解释为什么。
- **中文**：中文仓库集中在「去 AI 味」；体裁化的中文写作（议论文、学术论文、说明/应用文）几乎没有成熟 skill 库。`baimiao` 和 `plainspoken-writing` 有方法意识但体量小、星少。

## 建议

**自建第一方家族，按 kairos 的包装方式发布；上游只按 ref/import 引用。**

理由：

1. 既有仓库要么窄（清单式去 AI 味）、要么许可卡死（学术套件 CC BY-NC）、要么无人维护（多数 0–15 星），没有一个可以作为底座直接长出一个跨体裁技能库。
2. 已有 `writing-style.md` + `polish-prose` 两份资产，后者在理论深度上已超过多数竞品；把它们拆成共享契约 + 可复用程序，正好是家族的第一块地基。
3. 本仓库的 `Package-as-source` + emit + 结构门禁 + `REF_KEYS` 机制已经验证过，做第二方/第一方插件的成本很低。

具体做法建议（下一步再细化）：

- **共享层**：一份写作契约（规则内核，对应现在的 `writing-style.md`）；一份「阅读 + 处置」程序（参考 `cdd-docs-review`/`cdd-docs-fix` 的「阅读程序、逐条 finding、逐条处置、不改文档只报告 vs 应用修改」形状，但**不引入机械门禁**）。
- **体裁层**：先扩展已有 prose 家族 → 议论文/论证（可借鉴 `rulebook-for-arguments` 与 `skeleton` 的句纲/衔接词方法）→ 学术论文（借鉴 `paper-writing-skill` 的阶段划分与上下文契约，自撰规则避免 NC 许可内容）。
- **上游 ref**：起草流程引用 `mattpocock-skills:writing-fragments` / `writing-shape`（MIT，已集成 `REF_KEYS`；注意它们目前在 `in-progress/`，接口可能变，引用前要在 README 标注这一风险）。其余仓库不进入依赖，最多在注释或内部记录里留出处。
- **明确不做**：不 fork、不 vendor、不抄它们的词表当门禁；不把「检测 AI 文风」做成卖点之外的核心（`polish-prose` 的读者的契约已经覆盖它）；不把散文判断写成脚本（与 AGENTS.md 的裁定冲突）。

## 待确认的开放问题

- ~~新库放在本仓库作为新 package，还是单独建仓库？~~ 已定：本仓库 `packages/lexis`，npm 包 `@oscaner-skills/lexis`，插件名 `lexis`。
- ~~技能条目的裸名前缀~~ 已定：家族前缀 `lexis-*`（`lexis-polish`、`lexis-essay`、`lexis-paper`），pi 下 `/skill:lexis-polish`，Claude Code 下 `/lexis:lexis-polish`。
- 第一款体裁除 prose 外选议论文还是学术论文（前者空白更大，后者已有强对手但许可不兼容）。
- 是否需要 eval 集（像 `benjaminjackson/draft` 那样做 known-bad 校准的 LLM 判分）——这是把「散文判断」变成可回归证据的唯一方式，但成本高。

## 来源

- 星数/许可证/状态：`gh api repos/<owner>/<repo>`，2026-12-20 实测。
- 各仓库内容：上文链接的 README / SKILL.md 原文。
- 二手榜单：<https://claudeskills.info/skills/category/writing/>（仅索引，未逐一验证其安装量数据）。
