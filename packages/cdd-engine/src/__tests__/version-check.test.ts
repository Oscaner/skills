// packages/cdd-engine/src/__tests__/version-check.test.ts
// The update hint at the boot face — one arm per acceptance row: who may be asked (A1, A6, A9),
// what one answer means (A2, A3, A5), how long it may take and in what order it happens (A4),
// and the two defaults a real invocation runs on (A10, A11). A7 is the previous period's byte
// contract: it is held by `program-facts.test.ts` and only re-read from here.
//
// CONVENTION — the environment of every arm is given by the document, never by the machine the
// suite runs on: each arm injects the gate's two cells (`stderrIsTTY`, `hostEnv`) explicitly, so
// a host exporting `CDD_NO_UPDATE_CHECK` cannot move a cell and a developer's terminal answers
// the same bytes CI sees. A10 is the one exception and the point: it arranges
// `process.stderr.isTTY` and `process.env` itself and restores both in `finally`, because that
// arm exists to pin the two defaults a production invocation uses.
//
// And no arm reaches a network or sleeps a real deadline: every transport here is a substitute
// that reports one value the arm chose, and "no answer ever arrives" is a promise that never
// settles rather than a timer.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { type BootSeams, main } from "../bin.ts";
import type { TransportAnswer, VersionProbe } from "../surface/index.ts";

/** This package's manifest — the version byte's ONE source, read at test time so no arm types
 *  it, and the local side of A3's "equal" cell, which must agree with the real default. */
const MANIFEST = JSON.parse(
  readFileSync(new URL("../../package.json", import.meta.url), "utf8"),
) as { version: string };

/** The version bytes a script reads: the manifest's value plus exactly one newline. */
const VERSION_BYTES = `${MANIFEST.version}\n`;

/** The endpoint the hint reads — D9's literal. Asserted as a value, not derived: what the CLI
 *  asks is part of the contract a consumer observes, so a second URL is a different answer. */
const LATEST_ENDPOINT = "https://registry.npmjs.org/@oscaner-skills%2fcdd-engine/latest";

/** One invocation's two streams, as a caller observes them — the same capture shape the boot
 *  face's existing arms use (`program-facts.test.ts#Answer`), held here so no arm shares state. */
class Answer {
  readonly out: string[] = [];
  readonly err: string[] = [];

  /** The streams this answer captures, handed to whichever face is driving. */
  get streams(): { stdout: (text: string) => void; stderr: (text: string) => void } {
    return {
      stdout: (text) => this.out.push(text),
      stderr: (text) => this.err.push(text),
    };
  }

  /** Run one argv through the exported entry, with this arm's seams over the captured io. */
  async run(argv: readonly string[], seams: BootSeams = {}): Promise<number> {
    return main(argv, { io: this.streams, ...seams });
  }

  get stdout(): string {
    return this.out.join("");
  }

  get stderr(): string {
    return this.err.join("");
  }
}

/** An answer that never arrives: the shape of a hung connection, expressed without a timer, so
 *  only the checker's own deadline can end the wait. */
const NEVER: Promise<TransportAnswer> = new Promise(() => {
  /* never settles — the checker's budget is the only thing that can end this wait */
});

/** The registry's answer for one published version, in the document shape the endpoint returns:
 *  the manifest of the version tag `latest` points at, so its field is `version`. */
const published = (version: string): TransportAnswer => ({
  kind: "response",
  status: 200,
  body: JSON.stringify({ version }),
});

/** One substituted transport: it counts its calls, remembers every URL it was handed, and — for
 *  A4 — freezes the stdout it could see at the moment it was called, since "the version bytes
 *  were already out" is an observation only the probe can make from inside the ask. `answer:
 *  null` means no answer ever arrives. */
class Probe {
  readonly urls: string[] = [];
  readonly stdoutAtCall: string[] = [];
  readonly #answer: TransportAnswer | null;
  readonly #observed: () => string;

  constructor(settings: {
    readonly answer: TransportAnswer | null;
    readonly observed?: () => string;
  }) {
    this.#answer = settings.answer;
    this.#observed = settings.observed ?? (() => "");
  }

  /** The capability the boot face asks — one URL in, one raw answer out, never a rejection. */
  readonly probe: VersionProbe = async (url) => {
    this.urls.push(url);
    this.stdoutAtCall.push(this.#observed());
    if (this.#answer !== null) return this.#answer;
    return await NEVER;
  };
}

describe("A1 — the non-terminal path asks nobody", () => {
  it("prints the manifest's version and calls the transport zero times when stderr is no terminal", async () => {
    const answer = new Answer();
    const probe = new Probe({ answer: published("9.9.9") });

    expect(
      await answer.run(["--version"], {
        stderrIsTTY: false,
        hostEnv: {},
        registry: probe.probe,
      }),
    ).toBe(0);

    expect(answer.stdout).toBe(VERSION_BYTES);
    expect(answer.stderr).toBe("");
    // The count, not the silence: a probe that was asked and answered "not newer" is silent too.
    expect(probe.urls).toHaveLength(0);
  });
});

describe("A6 — the opt-out switch closes the gate", () => {
  it("calls the transport zero times when CDD_NO_UPDATE_CHECK is 1", async () => {
    const answer = new Answer();
    const probe = new Probe({ answer: published("9.9.9") });

    expect(
      await answer.run(["--version"], {
        stderrIsTTY: true,
        hostEnv: { CDD_NO_UPDATE_CHECK: "1" },
        registry: probe.probe,
      }),
    ).toBe(0);

    expect(probe.urls).toHaveLength(0);
    expect(answer.stdout).toBe(VERSION_BYTES);
    expect(answer.stderr).toBe("");
  });
});

describe("A9 — the gate belongs to the version branch, not to the entry", () => {
  it("asks nobody for the help block, with both gate cells open", async () => {
    const answer = new Answer();
    const probe = new Probe({ answer: published("9.9.9") });

    expect(
      await answer.run(["--help"], { stderrIsTTY: true, hostEnv: {}, registry: probe.probe }),
    ).toBe(0);

    expect(probe.urls).toHaveLength(0);
    expect(answer.stdout.startsWith("Usage: cdd")).toBe(true);
    expect(answer.stderr).toBe("");
  });

  it("asks nobody when no argument was given either", async () => {
    const answer = new Answer();
    const probe = new Probe({ answer: published("9.9.9") });

    expect(await answer.run([], { stderrIsTTY: true, hostEnv: {}, registry: probe.probe })).toBe(2);

    expect(probe.urls).toHaveLength(0);
    expect(answer.stdout).toBe("");
    expect(answer.stderr.startsWith("Usage: cdd")).toBe(true);
  });
});

describe("A2 — a later release is announced on the diagnostic stream", () => {
  it("prints one line naming 5.0.0 over an installed 4.36.0, leaving the version byte untouched", async () => {
    const answer = new Answer();
    const probe = new Probe({ answer: published("5.0.0") });

    expect(
      await answer.run(["--version"], {
        stderrIsTTY: true,
        hostEnv: {},
        localVersion: "4.36.0",
        registry: probe.probe,
      }),
    ).toBe(0);

    // The first differing segment is the first one, so this cell pins order rather than
    // dominance: a "every segment is not smaller" reading calls 4.36.0 versus 5.0.0 "not
    // later" and stays silent.
    expect(answer.stdout).toBe("4.36.0\n");
    expect(answer.stderr.endsWith("\n")).toBe(true);
    expect(answer.stderr.split("\n")).toHaveLength(2);
    expect(answer.stderr).toContain("5.0.0");
    expect(probe.urls).toHaveLength(1);
  });
});

/** One silent cell: the local side (omitted means "the real default"), and the answer. */
type SilentCell = {
  readonly name: string;
  readonly localVersion?: string;
  readonly answer: TransportAnswer;
};

/** D6's five classes, with each suffix class split by side: seven cells, every one silent. */
const SILENT_CELLS: readonly SilentCell[] = [
  { name: "the published version equals the installed one", answer: published(MANIFEST.version) },
  {
    name: "the installed version is the later one",
    localVersion: "5.0.0",
    answer: published("4.36.0"),
  },
  {
    name: "the installed version carries a prerelease suffix",
    localVersion: "4.36.0-beta.1",
    answer: published("9.9.9"),
  },
  { name: "the published version carries a prerelease suffix", answer: published("9.9.9-beta.1") },
  {
    name: "the installed version carries build metadata",
    localVersion: "4.36.0+sha",
    answer: published("9.9.9"),
  },
  { name: "the published version carries build metadata", answer: published("9.9.9+sha") },
  {
    name: "the installed version is not three numeric segments",
    localVersion: "4.36",
    answer: published("9.9.9"),
  },
];

describe("A3 — the seven silent cells", () => {
  for (const cell of SILENT_CELLS) {
    it(`says nothing when ${cell.name}`, async () => {
      const answer = new Answer();
      const probe = new Probe({ answer: cell.answer });

      expect(
        await answer.run(["--version"], {
          stderrIsTTY: true,
          hostEnv: {},
          ...(cell.localVersion === undefined ? {} : { localVersion: cell.localVersion }),
          registry: probe.probe,
        }),
      ).toBe(0);

      expect(answer.stderr).toBe("");
      // The ask happened, so the silence above is a judgment rather than a closed gate.
      expect(probe.urls).toHaveLength(1);
      // An injected local version is also the printed byte: one read serves both sides.
      if (cell.localVersion !== undefined) {
        expect(answer.stdout).toBe(`${cell.localVersion}\n`);
      }
    });
  }
});

describe("A4 — bounded, and the version bytes are already out", () => {
  it("answers within the injected budget, and the probe saw the finished version line", async () => {
    const answer = new Answer();
    const probe = new Probe({ answer: null, observed: () => answer.stdout });
    const started = Date.now();

    expect(
      await answer.run(["--version"], {
        stderrIsTTY: true,
        hostEnv: {},
        updateBudgetMs: 20,
        registry: probe.probe,
      }),
    ).toBe(0);

    expect(Date.now() - started).toBeLessThan(1000);
    expect(answer.stderr).toBe("");
    expect(answer.stdout).toBe(VERSION_BYTES);
    // The order, observed from inside the ask: a check-first implementation shows "" here, so
    // the version a script reads never waits for a network.
    expect(probe.stdoutAtCall).toEqual([VERSION_BYTES]);
  });
});

/** One failure cell: an answer that must leave no byte behind on either stream. */
const FAILURE_CELLS: readonly { readonly name: string; readonly answer: TransportAnswer }[] = [
  {
    name: "the status is not 200",
    answer: { kind: "response", status: 500, body: "" },
  },
  {
    name: "the body is not JSON",
    answer: { kind: "response", status: 200, body: "{" },
  },
  {
    name: "the body carries no `version` field",
    answer: { kind: "response", status: 200, body: "{}" },
  },
  {
    // The packument's `dist-tags` shape is a different document: reading `latest` here would
    // turn every real manifest answer into this cell, so the wrong shape stays silent.
    name: "the body is the `dist-tags` shape rather than the manifest",
    answer: { kind: "response", status: 200, body: '{"latest":"9.9.9"}' },
  },
  {
    name: "the `version` field is not three numeric segments",
    answer: { kind: "response", status: 200, body: '{"version":"x.y"}' },
  },
  {
    name: "no answer arrives before the deadline",
    answer: { kind: "unanswered", reason: "timeout" },
  },
  {
    name: "no answer arrives because the connection failed",
    answer: { kind: "unanswered", reason: "connection" },
  },
];

describe("A5 — the failure matrix leaves no byte behind", () => {
  for (const cell of FAILURE_CELLS) {
    it(`stays silent and exits 0 when ${cell.name}`, async () => {
      const answer = new Answer();
      const probe = new Probe({ answer: cell.answer });

      expect(
        await answer.run(["--version"], {
          stderrIsTTY: true,
          hostEnv: {},
          registry: probe.probe,
        }),
      ).toBe(0);

      // The classification is the checker's internal fact; the arm pins what a reader can see.
      expect(answer.stderr).toBe("");
      // The ask happened, so the silence above is a judgment about the answer rather than a
      // closed gate: without this count the whole matrix stays green on a host that exports
      // the opt-out switch, i.e. when nothing was asked at all.
      expect(probe.urls).toHaveLength(1);
    });
  }

  it("hands the transport the registry's `latest` manifest endpoint", async () => {
    const answer = new Answer();
    const probe = new Probe({ answer: published("9.9.9") });

    expect(
      await answer.run(["--version"], {
        stderrIsTTY: true,
        hostEnv: {},
        registry: probe.probe,
      }),
    ).toBe(0);

    expect(probe.urls).toEqual([LATEST_ENDPOINT]);
  });
});

describe("A10 — the two defaults are the production path", () => {
  it("asks when the process's own stderr is a terminal and its environment carries no switch", async () => {
    // Neither gate cell is injected on this arm: the host is arranged instead, and both the
    // property and the variable are restored in `finally` so no other arm inherits them.
    const original = Object.getOwnPropertyDescriptor(process.stderr, "isTTY");
    const priorSwitch = process.env.CDD_NO_UPDATE_CHECK;
    try {
      Object.defineProperty(process.stderr, "isTTY", { value: true, configurable: true });
      delete process.env.CDD_NO_UPDATE_CHECK;

      const answer = new Answer();
      const probe = new Probe({ answer: published("5.0.0") });
      expect(
        await answer.run(["--version"], { localVersion: "4.36.0", registry: probe.probe }),
      ).toBe(0);

      expect(probe.urls).toHaveLength(1);
      expect(answer.stdout).toBe("4.36.0\n");
      expect(answer.stderr.endsWith("\n")).toBe(true);
      expect(answer.stderr.split("\n")).toHaveLength(2);
      expect(answer.stderr).toContain("5.0.0");
    } finally {
      if (original === undefined) delete (process.stderr as { isTTY?: boolean }).isTTY;
      else Object.defineProperty(process.stderr, "isTTY", original);
      if (priorSwitch === undefined) delete process.env.CDD_NO_UPDATE_CHECK;
      else process.env.CDD_NO_UPDATE_CHECK = priorSwitch;
    }
  });

  it("reads the switch off the process's own environment, not off an empty one", async () => {
    // The second default's content, which the arm above cannot show: a host that exports the
    // switch must be obeyed while `hostEnv` is left unresolved.
    const original = Object.getOwnPropertyDescriptor(process.stderr, "isTTY");
    const priorSwitch = process.env.CDD_NO_UPDATE_CHECK;
    try {
      Object.defineProperty(process.stderr, "isTTY", { value: true, configurable: true });
      process.env.CDD_NO_UPDATE_CHECK = "1";

      const answer = new Answer();
      const probe = new Probe({ answer: published("5.0.0") });
      expect(
        await answer.run(["--version"], { localVersion: "4.36.0", registry: probe.probe }),
      ).toBe(0);

      expect(probe.urls).toHaveLength(0);
      expect(answer.stdout).toBe("4.36.0\n");
      expect(answer.stderr).toBe("");
    } finally {
      if (original === undefined) delete (process.stderr as { isTTY?: boolean }).isTTY;
      else Object.defineProperty(process.stderr, "isTTY", original);
      if (priorSwitch === undefined) delete process.env.CDD_NO_UPDATE_CHECK;
      else process.env.CDD_NO_UPDATE_CHECK = priorSwitch;
    }
  });
});

describe("A11 — the switch recognises the value `1`, not the presence of a key", () => {
  it("still asks, and still prints one line, when CDD_NO_UPDATE_CHECK is 0", async () => {
    const answer = new Answer();
    const probe = new Probe({ answer: published("5.0.0") });

    expect(
      await answer.run(["--version"], {
        stderrIsTTY: true,
        hostEnv: { CDD_NO_UPDATE_CHECK: "0" },
        localVersion: "4.36.0",
        registry: probe.probe,
      }),
    ).toBe(0);

    // Reading the key's presence (or the string "0" as a truth value) closes the gate here.
    expect(probe.urls).toHaveLength(1);
    expect(answer.stdout).toBe("4.36.0\n");
    expect(answer.stderr.endsWith("\n")).toBe(true);
    expect(answer.stderr.split("\n")).toHaveLength(2);
    expect(answer.stderr).toContain("5.0.0");
  });
});
