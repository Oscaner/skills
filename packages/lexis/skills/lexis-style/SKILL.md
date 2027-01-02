---
name: lexis-style
description: The reader-oriented prose rulebook for English and Chinese writing. States the four rule groups for paragraphs and transitions, connectives, reference and terms, and punctuation, with reasons, sources and the confirmed, disputed, house-style or judgment distinctions made explicit. Rules only; never rewrites a manuscript or delivers a revised draft.
---

# Lexis Style

## Flow Digraph

```mermaid
flowchart TD
  A[paragraphs] --> B[connectives]
  B --> C[reference]
  C --> D[punctuation]
  D --> E((APPLIED: rules held))
```

## Node Definitions

### `paragraphs`

- **Do**: State the paragraph and transition rules. Open with a backward link to what the reader already has on the page, then state the point. A verdict or topic sentence may open a paragraph when it carries that link; otherwise put the point at the end of a one- or two-sentence opening segment. The piece's first sentence has no sentence before it, so the backward link has nowhere to land there and the opening tells the reader what the piece is about instead; a scene or a quotation may open when it hangs on the topic the opening names, and the choice is a judgment that varies by genre. A generic signpost that could open any paragraph is a label, not a link. Relations between sentences are carried by the sentences, not by punctuation. At a register change, bridge on the last concrete thing the reader saw before the switch. Give each paragraph one topic and break where the topic shifts; paragraph length follows the topic rather than a fixed count. Diagnose structure and hierarchy before length. Vary sentence length; no source sets a minimum or maximum sentence length. Where a rule is broken, say the reason aloud. When a seam is reported, name it before rewriting; if two adjacent paragraphs share nothing, name the missing relation before choosing a connective or reordering. The adjacency test is a diagnostic question, not a gate. Language-specific rules, examples and sources: [locales/english.md](./locales/english.md) (English) · [locales/chinese.md](./locales/chinese.md) (Chinese).
- **Read**: the passage's paragraph boundaries, the first sentence of each paragraph, the last sentence before each boundary, and any register change.
- **Exit**: the paragraph and transition rules stated for the passage, with the confirmed, disputed, house-style or judgment status of each rule made explicit.
- **Fail**: no passage or draft text is in hand → ask the author for the text instead of inventing an example or a passage.

### `connectives`

- **Do**: State the connective rules. Use a connective when it marks a real relation, and do not stack connectives or repeat one down a page. A connective that fakes a relation is worse than none, and a series of loose sentences joined by the same connectives produces mechanical symmetry and sing-song. Do not make things explicit for explicitness' sake: a redundant connective can leave the sentence less clean. Confirmed: over-signposting and mechanical connectives are criticized in both traditions. Disputed or qualitative only: no source sets a numeric threshold outside a few times a page, and omitting a needed connective when the relation is genuinely unclear is also a fault. Language-specific rules, examples and sources: [locales/english.md](./locales/english.md) (English) · [locales/chinese.md](./locales/chinese.md) (Chinese).
- **Read**: the passage's sentence and clause boundaries, every connective already present, and the relation each one marks.
- **Exit**: the connective rules stated for the passage, naming which relations need an explicit connective and which read better through the language's own preference for omission.
- **Fail**: no passage or draft text is in hand → ask the author for the text instead of inventing an example or a passage.

### `reference`

- **Do**: State the reference and terminology rules. Leave nothing for the reader to decode: every pronoun has exactly one compatible candidate, and the reader takes the nearest compatible noun, so a nearer noun that fits steals the reading and the writer repeats the noun instead of using a pronoun; every time, quantity or scope expression has one reading; an elided subject names a carrier that is unique and reachable; and every ellipsis is recoverable. A measure name (a rate, a ratio, a score) does not stand as the subject in place of the group or the person that carries it, so the comparison sentence names both sides itself. A phrase that can be taken two ways is the writer's fault, not the reader's. Carry the topic or a familiar referent forward, not necessarily the same word: reference, substitution, ellipsis, conjunction and lexical cohesion all carry the link. Old information comes before new, and given information with a direct antecedent is easier to process. One term for one thing: reuse the word the piece already gave a thing, and give a new distinction a new word rather than a fresh figure, a looser synonym or a scare-quoted phrase. Prefer the plain word already in use over a new image. A transition that could connect any paragraph to any other is a label; pick up what the previous paragraph actually left. Confirmed: cohesion is not coherence, and a locally cohesive passage can still fail globally. Language-specific rules, examples and sources: [locales/english.md](./locales/english.md) (English) · [locales/chinese.md](./locales/chinese.md) (Chinese).
- **Read**: the passage's pronouns and the nearest compatible noun for each, demonstratives, time and scope expressions, ellipses and elided subjects, repeated terms and fresh synonyms, and each measure name with the group or person that carries it.
- **Exit**: the reference and terminology rules stated for the passage, with each ambiguous expression and its clearer replacement identified.
- **Fail**: no passage or draft text is in hand → ask the author for the text instead of inventing an example or a passage.

### `punctuation`

- **Do**: State the punctuation rules and distinguish house style from a universal norm. House style: avoid the label colon and the dash as a label; let the sentence carry the relation with a period, a comma, because, so, namely, parentheses or a second sentence, and use em dashes sparingly. Always fine: hyphens in compounds, paths, times, ratios, code, YAML, tables; a colon introducing a fenced code block, a list, or quoted speech. A quotation mark promises the reader verbatim wording or a term the source itself uses; a self-made paraphrase is written without quotation marks. Scan the draft for the colon and dash marks the passage's language file names; every hit must be quoted speech, code, YAML, a table, a block lead-in or a list, or it is rewritten into a sentence. Three or more scanned marks in a short reply mean the passage wants shorter sentences, not smarter punctuation. The shape "X is not Y — it is Z" is a taste preference, not a documented norm: no consulted source bans it, and the faults to name are ready-made phrasing, mechanical symmetry and dash overuse. Disputed: label colons and dashes differ by function, style manual and language, so a claim of one norm overreaches. Language-specific rules, examples and sources: [locales/english.md](./locales/english.md) (English) · [locales/chinese.md](./locales/chinese.md) (Chinese).
- **Read**: every colon, dash and label-punctuation mark the language file names in the passage, every quotation mark, plus any "X is not Y — it is Z" construction.
- **Exit**: the punctuation rules stated for the passage, each hit classified as quoted speech, code, YAML, a table, a block lead-in, a list, a rewrite target, a quotation whose text is a verbatim source sentence or the source's own term, or a self-made paraphrase to unquote.
- **Fail**: no passage or draft text is in hand → ask the author for the text instead of inventing an example or a passage.

## Invariants

| # | Invariant |
|---|---|
| I1 | **Rules only** — this skill states rules, reasons, sources and diagnostics; it does not rewrite the manuscript |
| I2 | **No revised draft delivered** — a reply names the rule and the diagnosis, never a rewritten passage presented as the finished product |
| I3 | **No invented source** — a rule with no known source states its reason only; no citation is fabricated |
| I4 | **No invented text** — when no text is in hand, the reply asks the author for the text |

## Failure Modes

| failure | behavior | reason | recovery |
|---|---|---|---|
| no passage or manuscript text is in hand | ask the author for the text rather than inventing an example or a passage | invented text teaches the author to satisfy a made-up case, not the draft | request the passage the author wants judged, then apply the rule groups to it |
| the author asks for a rewritten draft | state the applicable rules and diagnose the passage; do not deliver a rewritten draft | the skill is a rulebook, and a silent rewrite hides the rule the author needs next time | name the rule and the seam, and leave the revision to the author |
| a rule has no known source | write the reason only and label the rule as house style or judgment where that is what it is | a fabricated citation lends false authority and cannot be checked | keep the reason, mark the rule's status honestly, and cite only verified works |
| a rule conflicts across traditions or manuals | state the confirmed core, name the dispute, and separate house style from universal norms | the same punctuation or paragraph rule differs by language, manual and function | give the English and Chinese guidance distinctly and preserve the disputed status |

## Disciplines

### The reader brings ordinary language

- **Applies to**: `paragraphs` · `connectives` · `reference` · `punctuation`
- **Rule**: Assume the reader brings ordinary language and a concrete situation, nothing else. Define every term in plain words, leave no background unstated, and make every reference reachable from the page.
- **Reason**: Ambiguity is a debt the writer pays, never the reader; a passage that needs the writer's head to decode has already failed.
- **Authority**: procedure:self

### Rules are heuristics

- **Applies to**: `paragraphs` · `connectives` · `reference` · `punctuation`
- **Rule**: Treat every rule as a heuristic subject to the reader's judgment. A rule may be broken when the passage needs it, and the reason is said out loud rather than hidden.
- **Reason**: All consulted traditions treat their rules as heuristics, and a mechanical pass/fail gate produces writing that satisfies the spelling instead of the meaning.
- **Authority**: procedure:self

### One home for the rules

- **Applies to**: `paragraphs` · `connectives` · `reference` · `punctuation`
- **Rule**: Keep the rule text, reasons and sources in this skill only. Other skills and replies point here rather than restating a second copy of a rule.
- **Reason**: Two homes for one rule give the same question two answers, and the copy the reader finds is not the one that was maintained.
- **Authority**: procedure:self

### House style is not a universal norm

- **Applies to**: `punctuation` · `paragraphs` · `connectives`
- **Rule**: Mark each rule's status as confirmed, disputed, house style or judgment. Present punctuation and formatting preferences as house style where the sources differ, and keep the Chinese and English norms distinct.
- **Reason**: APA 7, Chicago, GOV.UK and GB/T 15834-2011 differ by function and language; presenting a house preference as a universal norm overstates the evidence and misrules the other language.
- **Authority**: human-gate
