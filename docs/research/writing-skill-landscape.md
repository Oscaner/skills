# Writing Agent Skill Landscape Research

Research date: 2026-12-20. Data points were measured with `gh api repos/<owner>/<repo>` (stars, license, archived status, last push time); content points were read from each repository's README / SKILL.md source.

## Conclusions first

1. **There are many similar projects, but most are thin.** The existing writing skills are overwhelmingly single-file, checklist-style "remove AI flavor / polish" prompts; very few have a methodology, an evaluation set, flow control or a multi-skill family. The existing `polish-prose` is already deeper than most researched repositories in theoretical grounding (cohesion, information structure, Chinese parataxis, punctuation standards).
2. **Build a family, not an engine.** Follow kairos packaging (`packages/<name>`, the `SKILL.md` shape, marketplace emit, changeset) to make a first-party writing plugin: one shared writing contract (the rule core of `writing-style.md`), with skills split by genre underneath (polish, argument/essay, academic paper, ...). Do not fork or vendor any existing repository.
3. **Upstream is a ref, not a copy.** Drafting / composition flows can reference the published `writing-fragments` / `writing-shape` / `writing-beats` from `mattpocock-skills` (kairos's existing ref/import mechanism applies directly); the other repositories are inspiration only and never enter runtime dependencies.
4. **No mechanical gate for prose.** This repository's AGENTS.md already rules "structure can be mechanized; content cannot": prose review is a reading procedure, not a script. Convergence for a writing skill library can only rest on a reading checklist plus a per-item disposition; it cannot copy the cdd `implement/review/fix` engine verdict, and it has no exit code that declares a terminal state.

## Ecosystem survey

Stars / licenses / status are measured with `gh api` as of 2026-12-20.

### A. Removing AI flavor / polishing (the most crowded category)

| Repository | Stars | License | Shape | Key points |
|---|---:|---|---|---|
| [blader/humanizer](https://github.com/blader/humanizer) | 82,957 | MIT | Single skill | English, 26 patterns, derived from Wikipedia's "Signs of AI writing"; can align tone to an author sample |
| [op7418/Humanizer-zh](https://github.com/op7418/Humanizer-zh) | 25,301 | MIT | Single skill | Chinese translation; 31 checkpoints (groups A–F); explicitly preserves facts / stance / degree of certainty; rewrote its rules in 2026-09 and no longer blanket-deletes parallelism, dashes or connectives |
| [hardikpandya/stop-slop](https://github.com/hardikpandya/stop-slop) | 19,749 | MIT | Single skill + references | English; banned phrases / structural patterns / sentence-level rules plus a five-dimension score (rewrite below 35/50) |
| [ai-zixun/humanizer-zh](https://github.com/ai-zixun/humanizer-zh) | 234 | MIT | Single skill | Chinese remove-AI-flavor, aimed at blogs / comments / newsletters |
| [taxueseek/plainspoken-writing](https://github.com/taxueseek/plainspoken-writing) | 83 | MIT | Multi-skill suite | Chinese "baimiao": 25-dimension diagnosis, reports only by default; also `tech-anti-noise` `editor-revisor` `style-blade` `compose-tech` `compose-fiction` `punct-polish` `packaging-workshop` `scene-fit` `fact-review` `voice-dissolver` |
| [kylehughes/writing-prose-like-a-human-for-agents](https://github.com/kylehughes/writing-prose-like-a-human-for-agents) | 24 | CC BY-SA 4.0 | Single-skill plugin | Adapted from the Wikipedia article; five editing rules; ships CI, packaging and attribution tracking |
| [adoresever/baimiao](https://github.com/adoresever/baimiao) | 15 | Apache-2.0 | Single skill + references | Chinese "baimiao": diagnose first, then select among 25 writing techniques; layered rewriting from structure to paragraph to sentence; each technique carries applicability signals and withdrawal conditions |
| [KamiOrz/stop-slop-zh](https://github.com/KamiOrz/stop-slop-zh) | 10 | MIT | Single skill + references | Chinese localization of stop-slop |
| [vidanov/writing-craft-skill](https://github.com/vidanov/writing-craft-skill) | 5 | MIT | Single skill | Writing principles (Ogilvy/Zinsser etc.) plus 24 classes of AI traces plus voice calibration |
| [Rohtanza/prose-polish](https://github.com/Rohtanza/prose-polish) | 1 | MIT | Single skill | Changes wording only, never the claims; preserves numbers / citations / hedges |
| [earino/beautiful-prose](https://github.com/earino/beautiful-prose) | 2 | MIT | Single skill | Read the audience, order the ideas, fix paragraph transitions and sentence voice |
| [jah2488/proof](https://github.com/jah2488/proof) | 0 | MIT | Single skill | Sentence-level edits (remove wordiness, affirmative phrasing, concrete nouns, end stress); optional voice file |
| [alanh-code/polish](https://github.com/alanh-code/polish) | 0 | MIT | Single skill | Multiple profiles (work/casual/academic); detects language and style automatically |
| [linxumoney/voice-preserving-editor](https://github.com/linxumoney/voice-preserving-editor) | 0 | MIT | Single skill | Chinese "remove AI tone + preserve the author's voice" |
| [woderfulmagic/humanized-chinese-writing-polisher](https://github.com/woderfulmagic/humanized-chinese-writing-polisher) | 3 | MIT | Single skill | Chinese human-sounding polish workflow |

Observation: these repositories compete on how complete their "AI trace checklist" is; almost none has a systematic cohesion theory, punctuation-standard sources or a replayable diagnostic procedure, and most have no tests. `op7418/Humanizer-zh` has a structural-check test (`tests/check_structure.py`); the rest are mostly pure prompts.

### B. Composition / drafting / argument structure

| Repository | Stars | License | Shape | Key points |
|---|---:|---|---|---|
| [mattpocock/skills](https://github.com/mattpocock/skills) | 353,978 | MIT | Multi-skill | Under `in-progress/` sits a trio: `writing-fragments` (explore, gathering material only), `writing-shape` (exploit, write paragraph by paragraph, offering 2–3 opening candidates and fixing the reader's starting concept first), `writing-beats` (exploit, proceed beat by beat); explicitly user-invoked |
| [benjaminjackson/writing-skills](https://github.com/benjaminjackson/writing-skills) | 3 | MIT | Plugin marketplace, 3 plugins | `draft` (`critique` reads and reviews only / `tighten` applies edits / `skeleton` writes from the core in six stages, critic based on McCloskey's *Economical Writing*; with a 15-example eval set and LLM judging), `pitch` (editor-in-chief role simulating topic selection), `documentation` (technical docs) |
| [shimellism-eng/essay-writer-editor](https://github.com/shimellism-eng/essay-writer-editor) | 3 | MIT | Single skill | Write papers/articles from scratch, revise, review argument, audit citations, compare against rubrics; stresses not fabricating facts or quotations |
| [gnurio/nurijanian-skills](https://github.com/gnurio/nurijanian-skills/blob/main/skills/rulebook-for-arguments/SKILL.md) | — | — | Single skill | Argument construction / audit based on Weston's *A Rulebook for Arguments* |
| [hermes-hq/hodios-dist](https://github.com/hermes-hq/hodios-dist/blob/main/native/claude-code/.claude/skills/plan-essay-argument/SKILL.md) | — | — | Single skill | Unpack the prompt, set the thesis, order the evidence, pre-empt objections (does not ghost-write the body) |

### C. Academic papers

| Repository | Stars | License | Shape | Key points |
|---|---:|---|---|---|
| [Imbad0202/academic-research-skills](https://github.com/Imbad0202/academic-research-skills) | 61,323 | **CC BY-NC 4.0** | Plugin, skill suite | Full academic research / writing pipeline; Socratic planning (`/ars-plan`), multi-stage human confirmation, style calibration, quality checks. **Non-commercial license, cannot be merged into an MIT repository** |
| [ysm827/paper-writing-skill](https://github.com/ysm827/paper-writing-skill) | 0 | MIT | Single skill + multiple files | Five-stage pipeline (brainstorm 34 questions → architecture → sections → integrate → compress 30–50%); mechanical gates M1–M18 run on every edit plus semantic gates S1–S31 plus an independent red-team; `project_context.md` serves as the contract |
| [vishalsachdev/claude-skills](https://github.com/vishalsachdev/claude-skills/blob/main/paper-writing/SKILL.md) | — | MIT | Single skill | Planning, structure and revision for academic / research papers |
| [JonasWeinert/EconAgentSkills](https://github.com/JonasWeinert/EconAgentSkills/blob/main/_skills/writing/academic-paper-writer/SKILL.md) | — | — | Single skill | Economics empirical / theoretical papers, including causal-wording and referee-response discipline |
| [Ziyad-Altamimi/paper-orchestra-claude-skill](https://github.com/Ziyad-Altamimi/paper-orchestra-claude-skill/blob/HEAD/SKILL.md) | — | — | Single skill | Evidence-first paper workflow: literature review with a source-evidence matrix, outline, drafting, reviewer-style critique |
| [Vesper14916/writing-partner](https://github.com/Vesper14916/writing-partner) | 0 | **Mixed: MIT + CC BY-NC 4.0** | Single skill | Chinese/English writing partner: academic papers / posts / essays; drafting, rewriting, critique; some rules and scripts are non-commercially licensed |

### D. Official and general-purpose

| Repository | Stars | License | Key points |
|---|---:|---|---|
| [anthropics/skills](https://github.com/anthropics/skills) | 210,305 | No license declared | `doc-coauthoring` (three stages: gather context → polish section by section → have a fresh Claude without context run a "reader test"), `internal-comms`, `docx`/`pdf`/`pptx`/`xlsx`; this is a document collaboration flow, not sentence-level writing craft |
| [obra/superpowers](https://github.com/obra/superpowers) | 341,395 | MIT | Software engineering methodology; its `writing-skills` is about how to write a skill, not prose |
| [ComposioHQ/awesome-claude-skills](https://github.com/ComposioHQ/awesome-claude-skills) | 81,982 | — | Directory repository, includes `content-research-writer` etc.; it only indexes and does not represent review |
| [claudeskills.info writing category](https://claudeskills.info/skills/category/writing/) | — | — | Second-hand ranking claiming 788 writing skills sorted by install count; usable only as an index |

## Gaps against kairos

- **Shape**: the overwhelming majority are single-skill repositories; the only multi-skill families are `plainspoken-writing`, `academic-research-skills`, `benjaminjackson/writing-skills` and mattpocock's writing trio. None has a plugin marketplace plus a single `package.json` source of truth plus an emitted derived manifest.
- **Quality assurance**: only a few ship tests or gates — `benjaminjackson/draft` has a 15-example eval plus LLM judging calibration, `ysm827/paper-writing-skill` has the M/S gate sets, and `op7418/Humanizer-zh` has a structural test. No repository has kairos's loop of "engine verdict + convergence rule + per-item disposition".
- **Theoretical grounding**: `polish-prose` already cites Gopen & Swan, Williams, Haviland & Clark, Xia Mianzun/Ye Shengtao, Lü Shuxiang/Zhu Dexi, Yu Guangzhong, *Xiandai Hanyu Babai Ci*, APA 7 and GB/T 15834-2011, more complete than any single researched repository. Most existing repositories only list "AI-flavor word lists" without explaining why.
- **Chinese**: Chinese repositories cluster around "remove AI flavor"; genre-oriented Chinese writing (essays, academic papers, expository / practical writing) has almost no mature skill library. `baimiao` and `plainspoken-writing` show methodological awareness but are small with few stars.

## Recommendation

**Build a first-party family packaged the kairos way; reference upstream only through ref/import.**

Reasons:

1. Existing repositories are either narrow (checklist-style AI-flavor removal), license-blocked (the CC BY-NC academic suites), or unmaintained (most have 0–15 stars); none can serve as a base to grow a cross-genre skill library directly.
2. There are already two assets, `writing-style.md` and `polish-prose`, and the latter already exceeds most competitors in theoretical depth; splitting them into a shared contract plus a reusable procedure is exactly the family's first foundation.
3. This repository's `Package-as-source` plus emit plus structural gates plus `REF_KEYS` machinery is already proven, so the cost of a second-party / first-party plugin is low.

Suggested concrete approach (to be refined in a later step):

- **Shared layer**: one writing contract (the rule core, corresponding to today's `writing-style.md`); one "read + dispose" procedure (follow the shape of `cdd-docs-review`/`cdd-docs-fix`: reading procedure, per-item finding, per-item disposition, report-only versus apply-edits, but **do not introduce a mechanical gate**).
- **Genre layer**: first extend the existing prose family → argument / essay (drawing on `rulebook-for-arguments` and `skeleton`'s sentence-outline / connective methods) → academic paper (drawing on `paper-writing-skill`'s stage split and context contract, with self-written rules that avoid NC-licensed content).
- **Upstream ref**: the drafting flow references `mattpocock-skills:writing-fragments` / `writing-shape` (MIT, `REF_KEYS` already integrated; note that they currently live under `in-progress/` and their interface may change, so the README must flag this risk before referencing them). The other repositories enter no dependency; at most their provenance stays in comments or internal records.
- **Explicitly not doing**: no forking, vendoring or copying their word lists as gates; do not make "detect AI style" a core selling point (the reader's contract in `polish-prose` already covers it); do not turn prose judgment into a script (conflicts with AGENTS.md's ruling).

## Open questions to confirm

- ~~Should the new library live in this repository as a new package, or in a separate repository?~~ Decided: this repository's `packages/lexis`, npm package `@oscaner-skills/lexis`, plugin name `lexis`.
- ~~The bare-name prefix for skill entries~~ Decided: family prefix `lexis-*` (`lexis-polish`, `lexis-essay`, `lexis-paper`); `/skill:lexis-polish` in pi, `/lexis:lexis-polish` in Claude Code.
- Should the first genre besides prose be argumentative essays or academic papers (the former has more of a gap; the latter has strong competitors but incompatible licenses)?
- Whether to add an eval set (known-bad calibrated LLM judging like `benjaminjackson/draft`) — this is the only way to turn "prose judgment" into regressible evidence, but it is expensive.

## Sources

- Stars / licenses / status: `gh api repos/<owner>/<repo>`, measured 2026-12-20.
- Repository content: the README / SKILL.md source linked above.
- Second-hand ranking: <https://claudeskills.info/skills/category/writing/> (index only; its install-count data was not verified item by item).
