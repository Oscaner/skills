// packages/cdd-engine/src/surface/words/__tests__/words.test.ts
// The word table's pins, one group per fact it owns:
//
//   · the refusal sets — the stations ARE the gate's own set (members of its row set,
//     never a set beside it), every named reason has its row, and the two rows that ARE an
//     in-flight word (`held`, `corrupt-record`) reference the family rather than repeat it;
//   · the `checked:` face — the in-flight state rows by NAME (every member of
//     `CheckedWords.inFlight`, never a count that would drift from the set), and the fourth
//     state NOT among them (it renders through the in-flight family instead);
//   · the capsule — three slots, the two line labels, the fixed slot order, and the
//     disposition summary template filling to its own shape;
//   · one spelling only — a sentence this table owns may appear NOWHERE else under `src/`
//     outside the table's own home, and the two legend tails are ONE template one scope word
//     apart (the current wave's row annotation is a separate word);
//   · the board's fact block and artifact rows — every label readable, and the two
//     continuation contracts (the board's and the gate's) kept apart;
//   · the word-table class — the in-flight rows computed through the INJECTED clock, so a
//     frozen clock answers the same bytes twice.
//
// Zero module-level bare functions — the helpers below are `const` arrows.

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { specifiersIn } from "../../../../tests/support/module-specifiers.ts";
import { REGRADE_MARK, REGRADE_NOTE_SEPARATOR } from "../../../docs/judging/criteria.ts";
import { Clock } from "../../../env/process/clock.ts";
import { TARGET_FACTS } from "../../../run/dispatch/inflight.ts";
import {
  PRE_FLIGHT_GATE_NAMES,
  PRE_FLIGHT_REASONS,
  ROW_STATIONS,
} from "../../../run/gate/preflight.ts";
import { Messages } from "../messages.ts";
import { type BoardFactRowWords, FIX_DISPOSITIONS_SUMMARY, WORDS, Words } from "../words.ts";

/** The engine's `src` root — the scan set. */
const SRC_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

/** The word table's own home — the one place a word-table sentence may be written. */
const WORDS_HOME = path.join(SRC_DIR, "surface", "words", "words.ts");

/** A fixed instant — the injected clock's one reading. */
const FIXED_NOW = 1_700_000_000_000;

/** A fixed clock — the word table reads no wall clock of its own. */
const pinnedClock = (): Clock => new Clock(() => FIXED_NOW);

/** The catalog lookups the word-face pins read their English / zh-CN expected bytes from. */
const en = Messages.english().translate;
const zh = Messages.of("zh-CN").translate;

/** One source file with its comments blanked — prose may name a byte, code may not. */
const stripComments = (text: string): string =>
  text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");

/** Every production source under `src`, the table's own home aside. */
const productionSources = (): readonly { readonly path: string; readonly text: string }[] =>
  readdirSync(SRC_DIR, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".ts"))
    .filter((entry) => !entry.parentPath.includes("__tests__"))
    .map((entry) => path.join(entry.parentPath, entry.name))
    .filter((file) => file !== WORDS_HOME)
    .map((file) => ({
      path: file.slice(SRC_DIR.length + 1),
      text: stripComments(readFileSync(file, "utf8")),
    }));

/** The sources carrying one sentence — the single scan both the ban and its red arm use. */
const sourcesCarrying = (
  sources: readonly { readonly path: string; readonly text: string }[],
  sentence: string,
): readonly string[] =>
  sources.filter((source) => source.text.includes(sentence)).map((s) => s.path);

/** The sentences one fact is spelled with — each one a row this table owns. */
const OWNED_SENTENCES = (): readonly string[] => [
  en("surface.refusal.reasons.dirty-tree"),
  en("surface.refusal.reasons.doc-contract"),
  en("surface.inFlight.held", {
    pid: "{pid}",
    command: "{command}",
    startedAt: "{startedAt}",
    uptime: "{uptime}",
    wave: "{wave}",
    cycle: "{cycle}",
    attempt: "{attempt}",
    slug: "{slug}",
  }),
  en("surface.inFlight.recovery.0"),
  en("surface.inFlight.corruptLocked"),
  en("surface.checked.skipped.no-doc-target"),
  en("surface.checked.skipped.no-ledger-facts"),
  en("surface.board.facts.orphan.unowned"),
  en("surface.board.titles.waveBoard"),
  en("surface.refusal.corrupt"),
  en("surface.summary.fixDispositions", { fixed: "{fixed}", rejected: "{rejected}" }),
];

describe("the refusal sets", () => {
  it("takes its station vocabulary from the gate's own set, never a set beside it", () => {
    expect(Object.keys(WORDS.refusal.stations)).toEqual([...ROW_STATIONS]);
    for (const station of ROW_STATIONS) {
      // Containment, never equality: the stations are members of the gate's row set.
      expect(PRE_FLIGHT_GATE_NAMES).toContain(station);
      expect(WORDS.refusal.stations[station].length).toBeGreaterThan(0);
    }
  });

  it("names every declared reason, one readable row each", () => {
    const words = new Words({ clock: pinnedClock() });
    const reasons = words.refusalWords().reasons;
    const fixed = PRE_FLIGHT_REASONS.filter((reason) => reason !== "graph");
    expect(Object.keys(reasons)).toEqual(fixed);
    for (const reason of fixed) {
      expect(reasons[reason as keyof typeof reasons].trim().length).toBeGreaterThan(0);
    }
    // `graph` is count-bearing, so it has no fixed sentence in the record: the parameterized
    // read fills the count and renders the pre-i18n en sentence byte for byte.
    expect(words.refusalReason("graph", { count: 2 })).toBe(
      "the plan graph has 2 edge violation(s) — fix the **DependsOn** edges first",
    );
  });

  it("spells the held refusal's detail as the held report, never a second sentence", () => {
    // The gate's `held` refusal carries the in-flight report filled from the record's OWN
    // cells — the recorded `f8.blocked.message` line is that report, and the family's own
    // template is what fills it. So this row is the template, not a paraphrase: a sentence
    // of its own here would print without the holder's pid, command and uptime, a byte no
    // face produces.
    const words = new Words({ clock: pinnedClock() });
    const refusal = words.refusalWords();
    const inFlight = words.inFlightWords();
    expect(refusal.reasons.held).toBe(inFlight.held);
    // Same rule for the other in-flight-backed reason: the gate answers the family's row.
    expect(refusal.reasons["corrupt-record"]).toBe(inFlight.corruptLocked);
  });

  it("declares the blocked anchor and the station join once", () => {
    expect(WORDS.refusal.prefix).toBe("CDD_BLOCKED:");
    expect(WORDS.refusal.prefix).toBe(WORDS.capsule.stations.blocked);
    expect(WORDS.refusal.join).toBe(WORDS.capsule.separator);
  });
});

describe("the checked face", () => {
  it("carries the six in-flight state rows", () => {
    const rows = new Words({ clock: pinnedClock() }).checkedWords().inFlight;
    expect(Object.keys(rows)).toEqual([
      "free",
      "carrierOnly",
      "held",
      "stale",
      "corruptLocked",
      "corruptUnlocked",
    ]);
    for (const row of Object.values(rows)) expect(row.length).toBeGreaterThan(0);
  });

  it("keeps the checked rows and the held block's rows apart — two faces, never one", () => {
    // The `checked:` rows and the held block's tail sentences are different byte contracts:
    // a corrupt record reads as a short row in the checked list and as an instruction in the
    // block, and neither may stand in for the other.
    const words = new Words({ clock: pinnedClock() });
    const checked = words.checkedWords().inFlight;
    const inFlight = words.inFlightWords();
    expect(checked.corruptLocked).not.toBe(inFlight.corruptLocked);
    expect(checked.corruptUnlocked).not.toBe(inFlight.corruptUnlocked);
    expect(checked.corruptLocked).toBe("unreadable record — lock on disk");
    expect(checked.corruptUnlocked).toBe("unreadable record — no lock behind");
  });

  it("declares one yield row per reason the gate can render", () => {
    const words = new Words({ clock: pinnedClock() });
    for (const reason of [
      "no-doc-target",
      "doc-not-judged",
      "unreadable-doc",
      "closed-document",
      "no-plan-layers",
      "no-ledger-facts",
    ] as const) {
      expect(words.checkedSkip(reason).length).toBeGreaterThan(0);
    }
  });

  it("renders the count-bearing rows only through their parameterized reads", () => {
    // The ICU plurals take a number, so the fixed-row fields were dropped: these two reads
    // are the contract, and under `en` they render today's sentences byte for byte.
    const words = new Words({ clock: pinnedClock() });
    expect(words.checkedWarned(2)).toBe("warned — 2 warning(s)");
    expect(words.checkedPlanAhead(3)).toBe("plan-ledger: info (plan leads ledger by 3 tasks)");
  });

  it("names the grouped command path in the check conclusion", () => {
    const words = new Words({ clock: pinnedClock() });
    expect(WORDS.check.conclusion).toBe("cdd inspect check: {verdict}");
    expect(words.checkConclusion("pass")).toBe("cdd inspect check: passed");
    expect(words.checkConclusion("fail")).toBe("cdd inspect check: failed");
  });

  it("spells a block set in ONE home — the braces and the join live with the checked words", () => {
    // route.ts composes no block set of its own: it hands the ids here and prints what comes
    // back, so the declaration has one spelling and the render face cannot fork it.
    const words = new Words({ clock: pinnedClock() });
    expect(words.checkedPlanFreeze([3, 7])).toBe("{3, 7}");
    expect(words.checkedPlanFreeze([3])).toBe("{3}");
  });

  it("composes the folded block's summary line from the heading and the count template", () => {
    const words = new Words({ clock: pinnedClock() });
    expect(words.checkedSummary(2, 1, 3)).toBe("checked: 2 passed · 1 failed · 3 skipped");
    expect(words.checkedSummary(0, 0, 0)).toBe("checked: 0 passed · 0 failed · 0 skipped");
    // The catalog value carries the counts alone — the `checked:` prefix is the heading's,
    // composed by the words method and never spelled inside the template.
    expect(en("surface.checked.summary", { passed: 2, failed: 1, skipped: 3 })).toBe(
      "2 passed · 1 failed · 3 skipped",
    );
    const zhSummary = new Words({ clock: pinnedClock(), translate: zh });
    expect(zhSummary.checkedSummary(2, 1, 3)).toBe(
      `checked: ${zh("surface.checked.summary", { passed: 2, failed: 1, skipped: 3 })}`,
    );
    expect(zhSummary.checkedSummary(2, 1, 3).startsWith("checked: ")).toBe(true);
    expect(zhSummary.checkedSummary(2, 1, 3)).not.toBe(words.checkedSummary(2, 1, 3));
  });
});

describe("the capsule", () => {
  it("carries three slots, the two line labels and the fixed slot order", () => {
    expect(WORDS.capsule.slots).toEqual({
      status: "status",
      handoff: "handoff",
      summary: "summary",
    });
    expect(WORDS.capsule.lines).toEqual({ next: "next:", reason: "reason:" });
    expect(WORDS.capsule.order).toEqual(["status", "summary", "next", "reason"]);
  });

  it("fills the disposition summary template to its own shape", () => {
    const words = new Words({ clock: pinnedClock() });
    expect(FIX_DISPOSITIONS_SUMMARY).toBe("surface.summary.fixDispositions");
    expect(en(FIX_DISPOSITIONS_SUMMARY, { fixed: "{fixed}", rejected: "{rejected}" })).toBe(
      "fixed {fixed} · rejected {rejected}",
    );
    expect(words.dispositionsSummary(3, 1)).toBe("fixed 3 · rejected 1");
    // The translation lives in the catalog, never as an English sentence inside WORDS.
    expect(JSON.stringify(WORDS)).not.toContain("fixed {fixed}");
  });

  it("keeps the re-grade note out of the table — its composition belongs to the criteria", () => {
    const text = readFileSync(WORDS_HOME, "utf8");
    // The note is not a word row: its mark, its fold and its synthesis are the criteria's,
    // so this module neither imports them nor declares any of their bytes.
    expect(text).not.toContain(REGRADE_MARK);
    expect(stripComments(text)).not.toContain("downgraded");
    expect(stripComments(text)).not.toContain("notes +");
    expect(specifiersIn(text)).not.toContain("../../../docs/judging/criteria.ts");
    expect(REGRADE_NOTE_SEPARATOR.length).toBeGreaterThan(0);
    // …while the status vocabulary does carry the three conclusions the roll-up derives.
    for (const conclusion of ["APPROVED", "CHANGES_REQUESTED", "REVIEW_FIX"]) {
      expect(WORDS.capsule.statuses).toContain(conclusion);
    }
  });
});

describe("one spelling only", () => {
  it("writes no owned sentence anywhere but the catalog-backed table", () => {
    const sources = productionSources();
    expect(sources.length).toBeGreaterThan(10);
    for (const sentence of OWNED_SENTENCES()) {
      expect(sourcesCarrying(sources, sentence)).toEqual([]);
    }
  });

  it("sees a second copy when there is one — the scan cannot pass on a spelling mismatch", () => {
    // The red arm: the very sentence, written into a renderer the way a hand-rolled board
    // would. The scan reads the code (comments are blanked), so a quoted literal is a hit.
    const sentence = en("surface.board.facts.orphan.unowned");
    const renderer = [
      { path: "surface/render/board.ts", text: `rows.push(\`  orphan: \${name} — ${sentence}\`);` },
    ];
    expect(sourcesCarrying(renderer, sentence)).toEqual(["surface/render/board.ts"]);
    // …and prose is not a byte: a comment naming the sentence is blanked before the scan.
    expect(
      sourcesCarrying([{ path: "x.ts", text: stripComments(`// ${sentence}`) }], sentence),
    ).toEqual([]);
  });

  it("carries the three progress markers once, and one legend template two scopes fill", () => {
    const words = new Words({ clock: pinnedClock() });
    const { markers, legend, scopes, annotation, judgement, fixNote } = words.boardWords().progress;
    expect(Object.values(markers)).toEqual(["✔", "▶", "○"]);
    // ONE template: the three markers and the scope word are SLOTS, never re-spelled.
    expect(legend).toContain("{done}");
    expect(legend).toContain("{current}");
    expect(legend).toContain("{pending}");
    expect(legend).toContain("{scope}");
    for (const scope of ["board", "graph"] as const) {
      const tail = words.legendTail(scope);
      expect(tail).toContain(markers.done);
      expect(tail).toContain(markers.current);
      expect(tail).toContain(markers.pending);
      expect(tail).toContain(scopes[scope]);
      expect(tail).not.toContain("{");
    }
    // ONE progress line: the board's tail is the graph's, its scope word narrowed, plus the
    // two judgement explanations and the fix note. A renderer that wrote a whole `progress:`
    // tail itself would break this, and so would a wave board that explained a judgement
    // glyph it can never print.
    const progressOf = (scope: "board" | "graph"): string =>
      words.legendTail(scope).replace(scopes[scope], "{scope}");
    expect(
      words
        .legendTail("board")
        .startsWith(words.legendTail("graph").replace(scopes.graph, scopes.board)),
    ).toBe(true);
    expect(progressOf("graph")).toBe(progressOf("board").slice(0, progressOf("graph").length));
    expect(words.legendTail("graph")).not.toContain(WORDS.board.tokens.judgement.passed);
    expect(words.legendTail("graph")).not.toContain(WORDS.board.tokens.judgement.failed);
    expect(words.legendTail("graph")).not.toContain(fixNote);
    // The board explains both glyphs it can print, and says the fix fact once.
    expect(words.legendTail("board")).toContain(WORDS.board.tokens.judgement.passed);
    expect(words.legendTail("board")).toContain(WORDS.board.tokens.judgement.failed);
    expect(words.legendTail("board")).toContain(judgement.passed);
    expect(words.legendTail("board")).toContain(judgement.failed);
    expect(words.legendTail("board")).toContain(fixNote);
    // The current wave's ROW annotation is its own word — the legend's scope names the two
    // boards' difference and never rides a row.
    expect(words.currentWaveAnnotation()).toBe(annotation);
    expect(annotation).not.toBe(scopes.graph);
    expect(annotation).not.toBe(scopes.board);
    expect(words.boardWords().titles.progress).toBe("progress:");
  });

  it("declares the two judgement glyphs and only two — the recovered edge is retired", () => {
    const { judgement, count, notes } = WORDS.board.tokens;
    expect(Object.keys(judgement)).toEqual(["passed", "failed"]);
    expect(judgement).toEqual({ passed: "✓", failed: "✗" });
    // Completion is the progress family's glyph set, never a fourth judgement glyph.
    for (const glyph of Object.values(judgement)) {
      expect(Object.values(WORDS.board.progress.markers)).not.toContain(glyph);
    }
    // `notes +M` keeps the ONE count template the retired findings suffix used to share.
    expect(count).toBe("+{count}");
    expect(notes).toBe("notes");
  });

  it("declares the six display columns once, with the old column words retired", () => {
    const { columns, cells, subRows, join } = new Words({ clock: pinnedClock() }).boardWords()
      .program;
    // The header's six names, in one order, spelled once. The first column is `row` — its
    // cells name a row, and only one of the row families is a phase.
    expect(cells).toEqual(["row", "status", "provenance", "rounds", "findings", "blockers"]);
    expect(cells.map((column) => columns[column])).toEqual([
      "row",
      "status",
      "version/tasks/wave",
      "rounds",
      "findings",
      "blockers",
    ]);
    // The set is the union's own members: a column without a name cannot type-check.
    expect(Object.keys(columns).sort()).toEqual([...cells].sort());
    expect(join).toBe(WORDS.capsule.separator);
    // The sub-row vocabulary is the OTHER declaration and keeps its own three words; none of
    // them is a display column any more, and the wave word belongs to neither set (it is a
    // cell VALUE, not a key). The retired first-column word `phase` is zero here too.
    for (const retired of ["phase", "spec", "plan", "wave", "branch"]) {
      expect(cells as readonly string[]).not.toContain(retired);
    }
    expect(subRows).toEqual(["spec", "plan", "branch"]);
    expect(cells as readonly string[]).not.toEqual(subRows as readonly string[]);
  });

  it("names the `findings` column once — the word lives in the table's header row", () => {
    const { columns, cells } = new Words({ clock: pinnedClock() }).boardWords().program;
    const rendered = cells.map((column) => columns[column]);
    expect(rendered.filter((name) => name === "findings")).toHaveLength(1);
  });

  it("spells the program table's two tail lines, its wave cell and its segment joins", () => {
    const program = WORDS.board.program;
    // The counting line: one template whose `{n}` is the count OR the absence glyph, and an
    // identity segment that is APPENDED only when there is one to name.
    expect(program.done).toBe("done {n}");
    expect(program.latest).toBe(" · latest {id}");
    // The defect line: the `#` cell that names the file, then the file itself.
    expect(program.missing).toBe("missing: {id} ({file})");
    // The wave column is the two TASK counts, and the self-closing wave rows' `W<n>` label is
    // NOT this word (it is a row label, and it is a constant per phase).
    expect(program.wave).toBe("wave {done}/{total}");
    expect(program.wave).not.toContain("W");
    // One row's findings segments are sub-rows, so they join on their own byte — not on the
    // segment join a row's verbs use.
    expect(program.findingsJoin).toBe("/");
    expect(program.findingsJoin).not.toBe(program.join);
    // The retired prose-row vocabulary: the row and its title annotation have no word left.
    expect(Object.keys(program)).not.toContain("title");
    expect(Object.values(program)).not.toContain("title:");
  });

  it("spells the conclusion segment's two cells and the two absence glyphs apart", () => {
    expect(WORDS.board.conclusion).toEqual({
      current: "current:",
      blockers: "blockers:",
      attribution: "({row})",
    });
    // `blockers:` and the column's `blockers` are one word for one fact, one colon apart.
    expect(WORDS.board.conclusion.blockers).toBe(
      `${new Words({ clock: pinnedClock() }).boardWords().program.columns.blockers}:`,
    );
    // The attribution is a SHELL, not a word: the row label rides in its one placeholder.
    expect(WORDS.board.conclusion.attribution.replace("{row}", "charter")).toBe("(charter)");
    // Two conclusions, two glyphs: unread is not absent.
    expect(WORDS.board.absence).toEqual({ unreadable: "?", none: "—" });
    expect(WORDS.board.absence.unreadable).not.toBe(WORDS.board.absence.none);
  });

  it("spells the `stuck:` section's four branches off ONE line", () => {
    const board = new Words({ clock: pinnedClock() }).boardWords();
    const stuck = board.stuck;
    // One line shell carries the row, the round's coordinate and the quantifier slot; the four
    // branches fill that slot alone — a count, a ruling, an unreadable carrier.
    expect(stuck.label).toBe("stuck:");
    expect(stuck.line).toBe("{row} · {op} {cycle} · {quantifier}");
    expect(stuck.blockers).toBe("blockers {n}");
    expect(stuck.blockers.replace("{n}", "2")).toBe("blockers 2");
    expect(stuck.unreadable).toBe("carriers unreadable");
    // The ruling branch reuses the `blockers` column's ONE phrase: on one diagram the two faces
    // print the same word, so a second spelling here would be a second source.
    expect(board.rulings).toBe("held by rulings");
    // The continuation row's two cells: the list marker, and a position whose colon belongs to
    // the line alone.
    expect(stuck.continuation).toBe("  - ");
    expect(stuck.position.replace("{section}", "§4.1").replace("{line}", "12")).toBe("§4.1:12");
    // The charter-unreadable note is one sentence, and it says WHY the slot is empty.
    expect(board.charterUnreadable.startsWith("phases: unreadable")).toBe(true);
  });

  it("gives every interruption word one sentence, and the two ruling words none", () => {
    const advice = new Words({ clock: pinnedClock() }).boardWords().diedAdvice;
    expect(Object.keys(advice).sort()).toEqual(
      ["child-exit", "over-budget", "signal", "spawn-failure", "stalled"].sort(),
    );
    for (const sentence of Object.values(advice)) expect(sentence.trim().length).toBeGreaterThan(0);
    // The closed set is the type's: a word outside the five cannot be written here…
    // @ts-expect-error — `round-blocked` is a ruling, and a ruling carries no advice.
    const blocked: keyof typeof advice = "round-blocked";
    expect(blocked).toBe("round-blocked");
    // …and a sixth interruption word is a type error too.
    // @ts-expect-error — the advice table is closed over the five stop words.
    const sixth: keyof typeof advice = "cancelled";
    expect(sixth).toBe("cancelled");
  });
});

describe("the board's fact block and artifact rows", () => {
  it("reads every label of the tree fact block", () => {
    const board = new Words({ clock: pinnedClock() }).boardWords();
    expect(WORDS.board.facts.orphan.label).toBe("orphan:");
    expect(board.facts.orphan.unowned).toBe("no recorded round owns it");
    // The one stop-word cell shape, and the two family rows it fills.
    expect(WORDS.board.facts.round).toBe("{row} · {op} {cycle}·a{attempt} {cause}");
    expect(WORDS.board.facts.advice).toBe(" — {advice}");
    expect(board.reads.label).toBe("reads:");
    expect(board.reads.orphanDrafts).toBe(" · orphan drafts: ");
    expect(board.reads.join).toBe(" · ");
  });

  it("composes each row with its own join — the shipped lines, byte for byte", () => {
    // The orphan row separates its name from the sentence with an em dash — a byte of its own.
    // The two stop-word rows declare NO join: their cells join on the board's one list
    // separator, the same byte the capsules' segments spend, read through its accessor.
    const words = new Words({ clock: pinnedClock() });
    const { orphan, died, blocked } = words.boardWords().facts;
    const separator = words.capsuleSeparator();
    expect(orphan.join).toBe(" — ");
    const orphanRow = (name: string): string =>
      `  ${orphan.label} ${name}${orphan.join}${orphan.unowned}`;
    expect(orphanRow("tasks-1-1.json")).toBe(
      "  orphan: tasks-1-1.json — no recorded round owns it",
    );
    const familyRow = (row: BoardFactRowWords, cells: readonly string[]): string =>
      `  ${row.label} ${cells.join(separator)}`;
    expect(familyRow(died, ["wave W1 · fix 2·a1 child-exit — read its log"])).toBe(
      "  died: wave W1 · fix 2·a1 child-exit — read its log",
    );
    expect(
      familyRow(blocked, [
        "spec · review 2·a1 round-blocked",
        "branch · fix 1·a1 contract-violation",
      ]),
    ).toBe("  blocked: spec · review 2·a1 round-blocked · branch · fix 1·a1 contract-violation");
    // Zero cells render no line at all — the row is absent, never an empty label. That arm
    // belongs to the renderer; this table owns the row WORD alone.
  });

  it("answers one stop word's advice, and null for a ruling", () => {
    const words = new Words({ clock: pinnedClock() });
    const advice = words.boardWords().diedAdvice;
    // Five words, five sentences — and the two ruling words answer no sentence, because advice
    // on a designed result reads as an accident.
    expect(words.diedAdviceOf("child-exit")).toBe(advice["child-exit"]);
    expect(words.diedAdviceOf("signal")).toBe(advice.signal);
    expect(words.diedAdviceOf("round-blocked")).toBeNull();
    expect(words.diedAdviceOf("contract-violation")).toBeNull();
    // The cell: one shape for both families, with the advice appended only where the ledger
    // put the word in `died`.
    const cell = {
      line: "tasks-1",
      op: "fix" as const,
      cycle: 2,
      attempt: 1,
      cause: "child-exit" as const,
      family: "died" as const,
    };
    expect(words.boardCrashCell("wave W1", cell)).toBe(
      `wave W1 · fix 2·a1 child-exit — ${advice["child-exit"]}`,
    );
    const blocked = {
      ...cell,
      cause: "round-blocked" as const,
      family: "blocked" as const,
    };
    expect(words.boardCrashCell("spec", blocked)).toBe("spec · fix 2·a1 round-blocked");
  });

  it("reads the `art:` label and its four state words", () => {
    const words = new Words({ clock: pinnedClock() });
    expect(WORDS.artifacts.label).toBe("art:");
    expect(Object.keys(WORDS.artifacts.states)).toEqual(["ok", "absent", "misplaced", "invalid"]);
    // The two anomalous states carry the prefix; health and absence carry none — the healthy
    // round's cell is the plain artifact-read member name.
    expect(words.artifactState("ok")).toBe("ok");
    expect(words.artifactState("absent")).toBe("absent");
    expect(words.artifactState("misplaced")).toBe("! misplaced");
    expect(words.artifactState("invalid")).toBe("! invalid");
  });

  it("keeps the board's continuation labels and the gate's rows apart — two byte contracts", () => {
    expect(WORDS.artifacts.continuation).toEqual({
      derived: "derived",
      found: "found",
      reason: "reason",
    });
    // The gate's rows are the colon form with the two-space column; the board's carry no
    // colon. One label source could not serve both, which is why they are two rows.
    const words = new Words({ clock: pinnedClock() });
    expect(WORDS.refusal.artifact.derived).toContain("derived:");
    expect(WORDS.refusal.artifact.derived).toContain("  derived:  {derived}");
    expect(WORDS.artifacts.continuation.derived).not.toContain(":");
    expect(words.refusalWords().artifact.repair).toHaveLength(2);
  });

  it("casts the artifact coordinate once, and keeps the board's list separator single", () => {
    expect(WORDS.artifacts.coordinate).toBe("c{cycle}·a{attempt}");
    expect(WORDS.artifacts.join).toBe(WORDS.capsule.separator);
    // The two stop-word rows carry their WORD alone: the byte between their cells is
    // `capsuleSeparator()`'s, so this table holds no second ` · ` to drift.
    expect(WORDS.board.facts.died).not.toHaveProperty("join");
    expect(WORDS.board.facts.blocked).not.toHaveProperty("join");
    expect(WORDS.artifacts.gap).toBe("   ");
    expect(WORDS.artifacts.anomalyPrefix).toBe("! ");
  });
});

describe("the in-flight family", () => {
  it("renders the held report through the injected clock", () => {
    const words = new Words({ clock: pinnedClock() });
    const facts = {
      pid: 4242,
      command: "cdd implement --tasks 1",
      startedAt: FIXED_NOW - 5 * 60_000,
      wave: "1",
      cycle: 1,
      attempt: 1,
      slug: "p9",
    };
    const held = words.inFlightHeld(facts);
    expect(held).toBe(
      `a dispatch is already in flight — pid 4242 · command: cdd implement --tasks 1 · started: ${pinnedClock().isoOf(facts.startedAt)} · running for 5m · wave: 1 · cycle: 1 · attempt: 1 · slug: p9`,
    );
    // The same row twice is the same byte: no wall clock enters the row.
    expect(words.inFlightHeld(facts)).toBe(held);
  });

  it("prints the declared `none` for a record that names no round", () => {
    const words = new Words({ clock: pinnedClock() });
    // A record written by no dispatch names no cycle and no attempt — the cell prints the same
    // declared word the wave slot uses, never a `null`.
    const held = words.inFlightHeld({
      pid: 7,
      command: "cdd board",
      startedAt: FIXED_NOW,
      wave: null,
      cycle: null,
      attempt: null,
      slug: "p9",
    });
    expect(held).toContain("wave: none · cycle: none · attempt: none · slug: p9");
    expect(held).not.toContain("null");
  });

  it("renders the fourth state's naked line from the cells that read out missing", () => {
    const words = new Words({ clock: pinnedClock() });
    const row = words.inFlightWords().targetGone;
    expect(words.inFlightTargetGone([])).toContain(row.lead);
    expect(words.inFlightTargetGone(["plan"])).toContain(row.cells.plan);
    expect(words.inFlightTargetGone(["plan"])).not.toContain(row.cells.workspace);
    // The takeover hint: the naked line when a fact is gone, the ordinary sentence otherwise.
    expect(words.inFlightTakeoverHint(TARGET_FACTS)).toBe(words.inFlightTargetGone(TARGET_FACTS));
    expect(words.inFlightTakeoverHint([])).toBe(words.inFlightWords().stealable);
    expect(words.inFlightTakeoverHint([])).toContain("--cutover");
  });

  it("fills the stale row's own `{pid}` slot and leaves the rest of its bytes alone", () => {
    const words = new Words({ clock: pinnedClock() });
    // One filler for one state: the row's template with exactly the pid slot substituted, so
    // the preview's `checked:` row and both hold refusals print one sentence.
    expect(words.inFlightStale(42)).toBe(
      words.checkedWords().inFlight.stale.replace("{pid}", "42"),
    );
    expect(words.inFlightStale(42)).toContain("pid 42");
  });

  it("renders the lock row and the free row from the same family", () => {
    const words = new Words({ clock: pinnedClock() });
    const lock = words.inFlightLock({
      pid: 4242,
      command: "cdd review",
      startedAt: FIXED_NOW,
      wave: null,
      slug: "p9",
    });
    expect(lock).toContain("held by pid 4242");
    expect(lock).toContain("wave: none");
    expect(words.inFlightWords().free).toBe("free — no dispatch holds this tree");
    expect(words.inFlightWords().recovery).toHaveLength(3);
  });
});

describe("the word-table class", () => {
  it("answers the same bytes twice for the same row under a frozen clock", () => {
    const words = new Words({ clock: pinnedClock() });
    expect(words.statusVocab()).toEqual(words.statusVocab());
    expect(words.capsuleKeys("APPROVED", false)).toEqual(["status", "handoff"]);
    expect(words.capsuleKeys("BLOCKED", false)).toEqual(["status"]);
    expect(words.capsuleKeys("BLOCKED", true)).toEqual(["status", "handoff"]);
    // A judge round's refusal prints the SUCCESS row set: the word says "no conclusion", the
    // coordinate still holds a file the round wrote. Its failure is judged on the round's
    // conclusion, never on this row set — so the word joins the vocabulary without joining
    // `failureStatuses`.
    expect(words.capsuleKeys("UNREAD", false)).toEqual(["status", "handoff"]);
    expect(words.statusVocab()).toContain("UNREAD");
    expect(words.routeWord("done")).toBe("done");
    expect(words.handoffRefWord("/skill:x")).toBe("route to /skill:x skill");
  });

  it("reads `run/` through types only — the table calls no round verb", () => {
    const text = readFileSync(WORDS_HOME, "utf8");
    const blocks = text.match(/^import[\s\S]*?from\s+"[^"]+";$/gm) ?? [];
    const runBlocks = blocks.filter((block) => block.includes('"../../run/'));
    // The two vocabularies (`TargetFact`, the gate's row and reason sets) are the reason the
    // table reads `run/` at all — and each is a TYPE read, so no round verb is callable here.
    expect(runBlocks.length).toBeGreaterThan(0);
    for (const block of runBlocks) expect(block.startsWith("import type ")).toBe(true);
    expect(text).not.toContain("new Run(");
  });

  it("hands out the guard-ban vocabulary from one home", () => {
    const words = new Words({ clock: pinnedClock() });
    expect(words.guardBanTokens()).toContain("CDD_GATE");
    expect(words.guardBanWords("gate").map((row) => row.token)).toContain("gateDecide");
    // The three families are declared, and the shape family rides the table as data even
    // though no engine scan reads it.
    expect(["stale", "gate", "shape"]).toEqual(["stale", "gate", "shape"]);
    for (const family of ["stale", "gate", "shape"] as const) {
      expect(words.guardBanWords(family).length).toBeGreaterThan(0);
    }
  });
});

describe("the zh-CN injected arm", () => {
  it("renders human-facing sentences from zh-CN while frozen tokens stay byte-literal", () => {
    const words = new Words({ clock: pinnedClock(), translate: zh });
    expect(words.capsuleAbsentCarrier()).toBe("（无 — 本轮未写交接载体）");
    expect(words.outsideRepo("a.ts")).toBe("路径位于仓库之外: a.ts");
    expect(words.dispositionsSummary(1, 2)).toBe("已修复 1 · 已拒绝 2");
    expect(words.boardWords().titles.progress).toBe("进度:");
    expect(words.boardWords().absent).toBe("（无）");
    expect(words.boardWords().program.columns.row).toBe("行");
    expect(words.checkedWarned(2)).toBe("warned — 2 条警告");
    expect(words.planFreezeClause([3, 7])).toBe(" 除区块 {3, 7} 外");
    expect(words.refusalReason("graph", { count: 2 })).toBe(
      "计划图有 2 条边违规 — 请先修复 **DependsOn** 边",
    );
    expect(words.translate("surface.render.capsule.committedWithoutReport")).toBe(
      "round: 已提交但未写报告",
    );
    // Frozen tokens and labels stay byte-equal to the literal table.
    expect(words.capsuleSeparator()).toBe(WORDS.capsule.separator);
    expect(words.boardWords().progress.markers).toEqual(WORDS.board.progress.markers);
    expect(words.statusVocab()).toEqual(WORDS.capsule.statuses);
    expect(words.routeWord("done")).toBe(WORDS.route.done);
  });

  it("keeps translated sentences out of the WORDS literal table", () => {
    const literal = JSON.stringify(WORDS);
    expect(literal).not.toContain("no recorded round owns it");
    expect(literal).not.toContain("cdd board");
    expect(literal).not.toContain("free — no dispatch holds this tree");
    expect(literal).not.toContain("downgraded without a regrade reason");
  });

  it("defaults to en without reading the environment", () => {
    const previous = process.env.LANG;
    process.env.LANG = "zh_CN.UTF-8";
    try {
      const words = new Words({ clock: pinnedClock() });
      expect(words.outsideRepo("a.ts")).toBe("path is outside the repository: a.ts");
    } finally {
      if (previous === undefined) delete process.env.LANG;
      else process.env.LANG = previous;
    }
  });
});
