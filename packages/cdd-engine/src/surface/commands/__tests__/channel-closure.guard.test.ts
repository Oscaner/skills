// packages/cdd-engine/src/surface/commands/__tests__/channel-closure.guard.test.ts
// The channel-closure guard — four closure legs, each read off the engine's OWN typed single
// sources: `surface/commands/declare.ts` (the command declarations and the argv channel) and
// `env/process/host.ts` (the harness detect rows, the dispatch table and the ref table). The
// guard reads the surfaces the runtime consumes — never a parallel allowlist, which would be a
// second declaration of the very facts it claims to check.
//
//   1. the CLI channel closure: every declared key resolves in the channel, and every
//      non-program channel row is declared by a command;
//   2. the host-marker closure: the detect env keys plus `PATH` are the pinned three;
//   3. the dispatch/refs derivation: every ref-shaped dispatch slot is registered and derives
//      both per-harness forms;
//   4. the pipeline ref closure: every `PIPELINE_NEXT` ref entry is registered and derives
//      those same forms.
//
// Precedent: `precommit` pointed at the old tree's file of this name; the cutover retargets it
// here (T18).

import { describe, expect, it } from "vitest";
import { DISPATCH, HOSTS, REFS } from "../../../env/process/host.ts";
import { CatalogLoader } from "../../../locale/index.ts";
import { PIPELINE_NEXT } from "../../../run/advance/next.ts";
import { ARGV_CHANNEL, CLI_COMMANDS } from "../declare.ts";

/** Every key any command or leaf declares — the closure's forward leg's input. */
const declaredKeys = (): ReadonlySet<string> => {
  const keys = new Set<string>();
  const collect = (spec: {
    readonly keys: readonly { readonly key: string }[];
    readonly leaves?: readonly { readonly keys: readonly { readonly key: string }[] }[];
    readonly members?: readonly {
      readonly keys: readonly { readonly key: string }[];
      readonly leaves?: readonly { readonly keys: readonly { readonly key: string }[] }[];
      readonly members?: readonly unknown[];
    }[];
  }): void => {
    for (const declared of spec.keys) keys.add(declared.key);
    for (const leaf of spec.leaves ?? []) collect(leaf);
    for (const member of spec.members ?? []) collect(member as typeof spec);
  };
  for (const command of CLI_COMMANDS) collect(command);
  return keys;
};

/** The ref-shaped subset of a table's values — the closed `pkg:skill` spelling, so a prose
 *  literal is not mistaken for a reference. */
const refSpelling = /^[a-z][a-z-]*:[a-z][a-z-]*$/;

/** One ref's per-harness slash form. */
const formOf = (host: "claude" | "pi", ref: string): string =>
  host === "pi" ? `/skill:${ref.split(":")[1]}` : `/${ref}`;

describe("the CLI channel closure — command keys × the declared argv channel", () => {
  it("every declared key resolves in the channel, and every non-program channel row is declared", () => {
    const declared = declaredKeys();
    expect([...declared].filter((key) => ARGV_CHANNEL[key] === undefined)).toEqual([]);
    const orphan = Object.entries(ARGV_CHANNEL)
      .filter(([key, row]) => !declared.has(key) && row.scope !== "program")
      .map(([key]) => key);
    expect(orphan).toEqual([]);
  });

  it("keeps the `output` row on each document group's schema leaf — the two schema faces are one declaration", () => {
    for (const group of ["spec", "plan", "decision"] as const) {
      const schema = CLI_COMMANDS.find((command) => command.name === group)?.members?.find(
        (member) => member.name === "schema",
      );
      expect(
        schema?.keys.map((declared) => declared.key),
        group,
      ).toContain("output");
    }
    expect(ARGV_CHANNEL.output?.values).toEqual(["json", "skeleton"]);
  });

  it("closes every declared help, description and example key over both packaged catalogs", () => {
    // The declaration holds catalog keys, not sentences: every text cell it declares must
    // resolve in the en baseline and in the shipped target locale.
    const keys = new Set<string>();
    for (const row of Object.values(ARGV_CHANNEL)) keys.add(row.help);
    const collectText = (
      commands: readonly {
        readonly description: string;
        readonly example?: string;
        readonly leaves?: readonly { readonly description: string }[];
        readonly members?: readonly unknown[];
      }[],
    ): void => {
      for (const command of commands) {
        keys.add(command.description);
        if (command.example !== undefined) keys.add(command.example);
        for (const leaf of command.leaves ?? []) keys.add(leaf.description);
        collectText((command.members ?? []) as typeof commands);
      }
    };
    collectText(CLI_COMMANDS);
    const loader = new CatalogLoader();
    for (const locale of ["en", "zh-CN"] as const) {
      const read = loader.read(locale);
      expect(read.kind, `${locale} catalog reads`).toBe("ok");
      if (read.kind !== "ok") continue;
      const missing = [...keys].filter((key) => read.entries[key] === undefined);
      expect(missing, `${locale} carries every declared CLI text key`).toEqual([]);
    }
  });
});

describe("the host-marker closure — the detect env keys plus PATH", () => {
  it("derives exactly the pinned three from the harness detect rows", () => {
    const markers = Object.values(HOSTS).map((row) => row.detect.env);
    expect([...markers, "PATH"].sort()).toEqual(
      ["AI_AGENT", "CLAUDE_CODE_SESSION_ID", "PATH"].sort(),
    );
  });
});

describe("the dispatch and refs derivation", () => {
  it("registers every ref-shaped dispatch slot and derives both per-harness forms", () => {
    const refs: string[] = [];
    const push = (ref: string): void => {
      if (refSpelling.test(ref)) refs.push(ref);
    };
    push(DISPATCH.implement);
    for (const slot of Object.values(DISPATCH.review)) push(slot.ref);
    // The fix face joins the collection through the same row shape: each group names its own
    // program — the code group the debugging discipline, the document group the repair one.
    for (const slot of Object.values(DISPATCH.fix)) push(slot.ref);
    // The roster, member by member: the implement face names `mattpocock-skills:implement`;
    // the review rows resolve two keys — the two node faces name
    // `mattpocock-skills:code-review`, the document faces `kairos:cdd-docs-review`; the fix
    // face's code group names `mattpocock-skills:diagnosing-bugs` and its document group
    // `kairos:cdd-docs-fix`. Each member must be registered in the per-harness table.
    expect([...new Set(refs)].sort()).toEqual([
      "kairos:cdd-docs-fix",
      "kairos:cdd-docs-review",
      "mattpocock-skills:code-review",
      "mattpocock-skills:diagnosing-bugs",
      "mattpocock-skills:implement",
    ]);
    for (const ref of refs) {
      const form = (REFS as Readonly<Record<string, Record<string, string> | undefined>>)[ref];
      expect(form, `dispatch slot names the registered ref "${ref}"`).toBeDefined();
      for (const host of ["claude", "pi"] as const) {
        expect(form?.[host], `${ref} · ${host}`).toBe(formOf(host, ref));
      }
    }
  });

  it("closes the pipeline handoff table over the same ref table", () => {
    const refs = Object.values(PIPELINE_NEXT)
      .filter(
        (entry): entry is { readonly kind: "ref"; readonly ref: string } => entry.kind === "ref",
      )
      .map((entry) => entry.ref);
    expect(refs.length).toBeGreaterThan(0);
    for (const ref of refs) {
      const form = (REFS as Readonly<Record<string, Record<string, string> | undefined>>)[ref];
      expect(form, `PIPELINE_NEXT names the registered ref "${ref}"`).toBeDefined();
      for (const host of ["claude", "pi"] as const) {
        expect(form?.[host], `${ref} · ${host}`).toBe(formOf(host, ref));
      }
    }
  });
});
