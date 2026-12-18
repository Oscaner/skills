// packages/cdd-engine/tests/support/catalog-parity.ts
// Catalog parity helpers — the single home of the placeholder extraction, ICU parseability
// and declared-key / catalog-key parity checks the catalog consistency gate and its
// violating fixtures share. One mechanism per concern: the guard reads these; the Messages
// adapter's own suite pins adapter behaviour only.

import { IntlMessageFormat } from "intl-messageformat";

type AstNode = {
  type?: number;
  value?: string;
  options?: Record<string, { value?: readonly AstNode[] }>;
  children?: readonly AstNode[];
};

/** Placeholder names in one ICU message — every argument name in the parsed AST, including
 *  plural / select arguments nested under their branches. */
export const placeholdersOf = (message: string, locale: string): readonly string[] => {
  const found = new Set<string>();
  const walk = (nodes: readonly AstNode[]): void => {
    for (const node of nodes) {
      if (node.type !== undefined && node.type >= 1 && node.type <= 4) {
        if (typeof node.value === "string") found.add(node.value);
      }
      if (node.type === 5 || node.type === 6) {
        if (typeof node.value === "string") found.add(node.value);
        for (const option of Object.values(node.options ?? {})) walk(option.value ?? []);
      }
      if (Array.isArray(node.children)) walk(node.children);
    }
  };
  walk(new IntlMessageFormat(message, locale).getAst() as unknown as readonly AstNode[]);
  return [...found].sort();
};

/** One ICU message's parse problem, or null when it parses. */
export const parseProblem = (message: string, locale: string): string | null => {
  try {
    new IntlMessageFormat(message, locale);
    return null;
  } catch (raw) {
    return raw instanceof Error ? raw.message : String(raw);
  }
};

/** Every difference between the declared translation key list and one catalog's key set. */
export const keySetViolations = (
  declared: readonly string[],
  actual: readonly string[],
): readonly string[] => {
  const violations: string[] = [];
  const declaredSeen = new Set<string>();
  for (const key of declared) {
    if (declaredSeen.has(key)) violations.push(`duplicate declared key ${key}`);
    declaredSeen.add(key);
  }
  const actualSet = new Set(actual);
  for (const key of declaredSeen) {
    if (!actualSet.has(key)) violations.push(`declared key missing from catalog: ${key}`);
  }
  for (const key of actualSet) {
    if (!declaredSeen.has(key)) violations.push(`catalog key undeclared: ${key}`);
  }
  return violations;
};

/** Every violation of the catalog consistency rule for one target locale against `en`. */
export const catalogViolations = (
  en: Readonly<Record<string, string>>,
  target: Readonly<Record<string, string>>,
  locale: string,
): readonly string[] => {
  const violations: string[] = [];
  const enKeys = Object.keys(en).sort();
  const targetKeys = Object.keys(target).sort();
  for (const key of enKeys) {
    if (target[key] === undefined) violations.push(`${locale}: missing key ${key}`);
  }
  for (const key of targetKeys) {
    if (en[key] === undefined) violations.push(`${locale}: extra key ${key}`);
  }
  for (const key of enKeys) {
    const enMessage = en[key];
    const targetMessage = target[key];
    if (enMessage === undefined || targetMessage === undefined) continue;
    const enProblem = parseProblem(enMessage, "en");
    if (enProblem !== null) violations.push(`en: ${key}: ${enProblem}`);
    const targetProblem = parseProblem(targetMessage, locale);
    if (targetProblem !== null) violations.push(`${locale}: ${key}: ${targetProblem}`);
    if (enProblem === null && targetProblem === null) {
      const left = placeholdersOf(enMessage, "en");
      const right = placeholdersOf(targetMessage, locale);
      if (left.join(",") !== right.join(",")) {
        violations.push(
          `${locale}: ${key}: placeholders [${right.join(",")}] != [${left.join(",")}]`,
        );
      }
    }
  }
  return violations;
};
