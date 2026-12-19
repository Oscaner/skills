// packages/cdd-engine/src/docs/grammar/doc-syntax.ts
// The document-syntax rejection: a structural break of a document's OWN grammar (a reserved
// task section declared twice) is a value the judgment face turns into a finding, never a
// bare `Error` a consumer has to interpret.
//
// The type lives in the grammar layer because the grammar is its thrower: the task-block
// parse refuses a duplicated reserved section in the `plan` scope, and the identity parse
// face re-exports the class for the public surface. A type declared beside a reader that
// cannot throw it is a rejection nothing can raise.

/**
 * DocSyntaxError — the document-syntax rejection. The anchored field, the catalog key with
 * its named parameters, and the fix all ride the rejection, so the judgment face resolves
 * the message through the injected translation port and materializes one finding without
 * re-deriving any of the three from a string.
 */
export class DocSyntaxError extends Error {
  /** The anchored field the break sits on. */
  readonly field: string;
  /** The catalog key of the one-line message — what is structurally wrong. */
  readonly key: string;
  /** The named parameters the catalog entry fills. */
  readonly params: Readonly<Record<string, string | number>>;
  /** The actionable fix. */
  readonly fix: string;

  constructor(
    field: string,
    key: string,
    params: Readonly<Record<string, string | number>>,
    fix: string,
  ) {
    super(key);
    this.name = "DocSyntaxError";
    this.field = field;
    this.key = key;
    this.params = params;
    this.fix = fix;
  }
}
