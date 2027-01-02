# @oscaner-skills/lexis

## 0.9.0

### Minor Changes

- [#839](https://github.com/Oscaner/skills/pull/839) [`294e131`](https://github.com/Oscaner/skills/commit/294e1318ddc01ea3ad7d835ff5c0acfe66346fbd) Thanks [@Oscaner](https://github.com/Oscaner)! - Land the four syntax-gap rules in `lexis-style`'s `paragraphs`, `reference` and `punctuation` rule groups, name them in `lexis-polish`'s `diagnose` block and six-question check, point `lexis-exposition`'s quotation attribution at the `punctuation` rule group, and carry the four shapes in both language files of `lexis-style` and `lexis-polish`.

## 0.8.0

### Minor Changes

- [#832](https://github.com/Oscaner/skills/pull/832) [`e74b5a8`](https://github.com/Oscaner/skills/commit/e74b5a8b8a5da41dc601f22c8e2df75df477e303) Thanks [@Oscaner](https://github.com/Oscaner)! - Fold the exposition data-claim checks into `lexis-exposition` and its two locale files, and keep the author's material intact as the exposition skill's own scoped rule.

## 0.7.0

### Minor Changes

- [#826](https://github.com/Oscaner/skills/pull/826) [`faf3af7`](https://github.com/Oscaner/skills/commit/faf3af7ee4bea6f946437c1f6aaf074e96aa0b8f) Thanks [@Oscaner](https://github.com/Oscaner)! - Name cross-skill references in the lexis skill prose by bare skill name instead of harness slash spellings.

## 0.6.0

### Minor Changes

- [#780](https://github.com/Oscaner/skills/pull/780) [`8ae75c3`](https://github.com/Oscaner/skills/commit/8ae75c37f379e1ee1b5e59a66897e1ab00b1efac) Thanks [@Oscaner](https://github.com/Oscaner)! - The seven genre skills now place the working markdown file by default beside the finished file: same directory, the finished file's name with a `-working.md` suffix. The author's explicitly named path always wins; when the finished-file path is not given, the skill asks for it once at planning, then derives and writes the working file and tells the author where it landed instead of asking for the working-file path separately. When the derived path already exists the author is asked once whether to continue that file or choose another. The working file is ordinary repository content and stays in place after delivery, and the skills execute no git commands and do not delete or move it unless the author asks.

## 0.5.0

### Minor Changes

- [#763](https://github.com/Oscaner/skills/pull/763) [`8de35fb`](https://github.com/Oscaner/skills/commit/8de35fb1f61658553f97867c97c3646c92ca09c2) Thanks [@Oscaner](https://github.com/Oscaner)! - Drafting delegation in the genre skills now docks at the drafting nodes when an upstream `mattpocock-skills` drafting skill is manual-only: the author runs `writing-fragments`, `writing-shape` or `writing-beats` manually and then continues. The upstream-missing BLOCKED terminal and its edges are retired; the `lexis-style` and `lexis-polish` BLOCKED states stay.

- [#767](https://github.com/Oscaner/skills/pull/767) [`a42c226`](https://github.com/Oscaner/skills/commit/a42c2266d224683a8136b08c776bd0ea074363f5) Thanks [@Oscaner](https://github.com/Oscaner)! - Register now belongs to the genre layer. `lexis-exposition` and `lexis-argument` gain a `register` planning node, `lexis-copy` gains a `voice` planning node, and each of the three adds a matching audit node plus review and recheck coverage: the register tier is settled by the three tenor questions, written into the author-named working file, an explicit author instruction always wins, an unspecified tier is proposed once for confirmation, and an undeterminable tier is asked once. Each of the three ships the register conventions in both language files (`## Register conventions` in English, `## 语域约定` in Chinese). `lexis-style` and `lexis-polish` are unchanged.

## 0.4.0

### Minor Changes

- [#752](https://github.com/Oscaner/skills/pull/752) [`70ee536`](https://github.com/Oscaner/skills/commit/70ee536ca1fd576b4983c4c5b204e2a2fa32f621) Thanks [@Oscaner](https://github.com/Oscaner)! - Rename the public `lexis-essay` skill to `lexis-argument` and add the `lexis-exposition` skill for explanatory writing and popular science. Migrate by installing the new package version and invoking `lexis-argument` instead of the retired `lexis-essay` name; the old name is no longer available and no alias is kept. The package description now covers both the argumentative essay and explanatory writing layers.

- [#753](https://github.com/Oscaner/skills/pull/753) [`be28ef3`](https://github.com/Oscaner/skills/commit/be28ef3d3d3fb2c81229ebfd26e37d591e665c9c) Thanks [@Oscaner](https://github.com/Oscaner)! - Add the `lexis-copy` short-form copy genre layer: planning, drafting and auditing platform copy through the named review gate before polishing, with six platform guides and language conventions.

- [#755](https://github.com/Oscaner/skills/pull/755) [`e86782c`](https://github.com/Oscaner/skills/commit/e86782cb7c3da310b944e27f8af049c90ddf92b4) Thanks [@Oscaner](https://github.com/Oscaner)! - Add the `lexis-literary` prose and personal essay layer: plan, draft or audit the literary layer of personal essays, reflective and lyric prose, prose sketches and literary nonfiction through six planning and six audit responsibilities behind a named review gate before polishing, with language conventions and no fabricated detail. The package description now covers the literary prose layer alongside argumentative essays, explanatory writing, short-form copy and narrative nonfiction.

- [#754](https://github.com/Oscaner/skills/pull/754) [`80dc22c`](https://github.com/Oscaner/skills/commit/80dc22c853113861ef838a74f5b97d1f08029449) Thanks [@Oscaner](https://github.com/Oscaner)! - Add the `lexis-narrative` narrative nonfiction layer: plan, draft or audit personal narrative, memoir fragments, people stories and narrative nonfiction through six planning and six audit responsibilities behind a named review gate before polishing, with language conventions and no fabricated detail. The package description now covers the narrative genre layer alongside argumentative essays, explanatory writing and short-form copy.

- [#756](https://github.com/Oscaner/skills/pull/756) [`d7817de`](https://github.com/Oscaner/skills/commit/d7817de8a3a6f133f42d03efbb405265dc180437) Thanks [@Oscaner](https://github.com/Oscaner)! - Add the `lexis-paper` academic paper layer: plan, draft or audit academic papers, theses, dissertations and review articles through six planning, drafting and review responsibilities behind a named review gate before polishing, with language conventions and no fabricated sources or claims. The package description now covers the academic paper layer alongside argumentative essays, explanatory writing, short-form copy, narrative nonfiction, and literary prose and personal essay.

- [#757](https://github.com/Oscaner/skills/pull/757) [`a86f9ad`](https://github.com/Oscaner/skills/commit/a86f9ade3a7157810a6f5f51763b8b12f27f3b84) Thanks [@Oscaner](https://github.com/Oscaner)! - Add the `lexis-practical` practical writing layer: plan, draft or audit official documents, transaction documents and work letters or emails through six planning, drafting and review responsibilities behind a named review gate before polishing, with language conventions and the facts-and-accountability completeness contract. The package description now covers the practical writing layer alongside argumentative essays, explanatory writing, short-form copy, narrative nonfiction, literary prose and personal essay, and academic paper.

## 0.3.1

### Patch Changes

- [#742](https://github.com/Oscaner/skills/pull/742) [`f6c8152`](https://github.com/Oscaner/skills/commit/f6c81521cd14d1d7801c2da749c4e3a8ed8fb456) Thanks [@Oscaner](https://github.com/Oscaner)! - Mention the argumentative essay layer in the package description.

## 0.3.0

### Minor Changes

- [#738](https://github.com/Oscaner/skills/pull/738) [`7034f8d`](https://github.com/Oscaner/skills/commit/7034f8d32e47aceb60bd94da3816683a851da538) Thanks [@Oscaner](https://github.com/Oscaner)! - Add the `lexis-essay` skill for the essay argument layer: plan or audit thesis, skeleton, evidence, rebuttal, fallacies and closure, with a named review gate before polishing.

## 0.2.0

### Minor Changes

- [#734](https://github.com/Oscaner/skills/pull/734) [`5a158ae`](https://github.com/Oscaner/skills/commit/5a158ae82a8785837a3353e2fe44884dc6f47289) Thanks [@Oscaner](https://github.com/Oscaner)! - Initial lexis package with the `lexis-style` rulebook and the `lexis-polish` prose polishing procedure. Each skill ships a pure-English `SKILL.md` body and carries its language-specific rules, examples and sources in `locales/english.md` and `locales/chinese.md`; `lexis-polish` locales present generic pattern-level contrast pairs rather than one-passage examples.
