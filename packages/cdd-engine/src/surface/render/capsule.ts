// packages/cdd-engine/src/surface/render/capsule.ts
// The capsule — one round's `status · handoff` line and the rows that follow it.
//
// INVARIANT — the ROW ORDER is the contract, and this class only CONNECTS it: the status line,
// then the summary cell (when the round's facts carry one), then the target document's growth
// (when the record carries the measurement), then the route rows. Nothing here counts,
// composes or judges, so the fix round's disposition summary and a judge round's re-grade note
// arrive as one already-rendered value and cannot grow a second composition point.
//
// The rows, each a different fact:
//   · the status line — `status: <status> · handoff: <path>`; a failure status (`BLOCKED` ·
//     `TIMEOUT`) prints `status` alone, plus `handoff` only when the round wrote a crash
//     record; a round that wrote no carrier fills that slot with
//     `surface/words/words.ts#WORDS.capsule.absentCarrier`, so the absence is stated rather
//     than printed as an empty half;
//   · the summary row — between the status line and the growth row; its absence shortens the
//     frame by one ROW, never by one slot;
//   · the growth row — `doc: +N/−M`, printed off the record's own `docGrowth` key: the key's
//     PRESENCE is the whole measurement, so a record without it prints no row and this face
//     re-measures nothing;
//   · the round row — `round: committed without a report`, printed only when the round's own
//     settlement answered that fact: it is a ROUND's state, not a contract row, so it rides
//     neither the word table's key set nor the route renderer. Position: the last row before
//     the route rows, so the summary and growth rows stand above it;
//   · the route rows — `next:` and its `reason:` for a round with a hop, the `reason:` alone
//     for a round that ended (the shared route renderer spells both).
//
// The key words ride the word table's key set (`capsuleKeys`), the separator its own row,
// and the route rows the shared route renderer, so a capsule and a board print one hop with
// one spelling.
//
// Module-level exports are the types and the class — zero bare functions.

import type { NextHop } from "../../run/advance/next.ts";
import type { RoundDocGrowth } from "../../run/ledger/ledger.ts";
import type { CapsuleKey, Words } from "../words/words.ts";
import type { RouteRenderer, RouteStop } from "./route.ts";

/** The round-state row's ONE literal — a round that committed but left no report to read. It
 *  is a fact about the ROUND, so it is neither a capsule emit-key (the pair stays
 *  `status · handoff`) nor a route value: nothing but the round's own settlement decides it. */
export const COMMITTED_WITHOUT_REPORT = "round: committed without a report";

/** One round's capsule facts — the values the row order is filled from. */
export interface CapsuleFacts {
  /** The round's conclusion word (`APPROVED` · `BLOCKED` · `CHANGES_REQUESTED` · …). */
  readonly status: string;
  /** The round's carrier coordinate (the `handoff:` cell); empty when the round wrote none. */
  readonly handoff: string;
  /** The summary cell — the fix round's disposition counts or a judge round's re-grade
   *  note, already composed by the round that judged it. Absent when the round contributed
   *  none. */
  readonly summary?: string;
  /** Whether the round wrote a crash record — the failure status's second key. */
  readonly crashRecord?: boolean;
  /** The line's one next hop; absent on the failure face. */
  readonly hop?: NextHop | null;
  /** The failure face's two cells, carried unchanged from `DispatchFace.stop`: the stop word
   *  and the round's ending sentence. Both fill the ONE `reason:` row, so this face reads
   *  neither a fallback nor the record; absent on the success face, because the cell follows
   *  the round's `failed` answer rather than the ledger's entry count. */
  readonly stop?: RouteStop;
  /** The record's `docGrowth` key, carried unchanged: its presence IS the measurement, so no
   *  second presence question is asked here. */
  readonly doc?: RoundDocGrowth;
  /** The round log's coordinate (the record's `end.logPath`) — the `reason:` row's last cell,
   *  moved in by `surface/index.ts#reportCapsule` so this face reaches it through the facts
   *  alone and never reads the face a second time. */
  readonly logPath?: string;
  /** Whether the round committed but left no report to read — the ONE fact `Capsule.emit`
   *  prints the round row from. Absent on every normal round, so the row is missing rather
   *  than empty. */
  readonly committedWithoutReport?: boolean;
}

/**
 * Capsule — the capsule face. Invariant: one facts value renders the row order declared by
 * the word table and nothing else (see the file's header).
 */
export class Capsule {
  readonly #words: Words;
  readonly #route: RouteRenderer;

  constructor(words: Words, route: RouteRenderer) {
    this.#words = words;
    this.#route = route;
  }

  /** One round's capsule rows. */
  emit(facts: CapsuleFacts): readonly string[] {
    const words = this.#words;
    const cells: Record<CapsuleKey, string> = {
      status: facts.status,
      // An empty coordinate is the DECLARED absence (a work round writes none): the slot
      // states it with the table's own bytes instead of printing a bare `handoff: `.
      handoff: facts.handoff === "" ? words.capsuleAbsentCarrier() : facts.handoff,
    };
    const statusLine = words
      .capsuleKeys(facts.status, facts.crashRecord === true)
      .map((key) => `${key}: ${cells[key]}`)
      .join(words.capsuleSeparator());
    const rows: string[] = [statusLine];
    if (facts.summary !== undefined) rows.push(facts.summary);
    if (facts.doc !== undefined) rows.push(`doc: +${facts.doc.added}/−${facts.doc.removed}`);
    if (facts.committedWithoutReport === true) rows.push(COMMITTED_WITHOUT_REPORT);
    rows.push(...this.#route.capsuleRows(facts.hop ?? null, facts.stop, facts.logPath));
    return rows;
  }
}
