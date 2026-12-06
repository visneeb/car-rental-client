import type { JsonSchema } from "@/lib/api";

// Small client-side checks for form values, so obvious mistakes show before a request.
// The server stays the authority: it re-validates everything.

/* Returns an error message, or undefined when the value is fine. */
export type Rule = (value: string | undefined) => string | undefined;

// Every rule except `required` passes empty values, so optional fields work.
const filled =
  (fn: (v: string) => string | undefined): Rule =>
  (v) =>
    v ? fn(v) : undefined;

export const rules = {
  required:
    (message = "Required"): Rule =>
    (v) =>
      v?.trim() ? undefined : message,

  /* Whole number, optionally within min..max. */
  int: ({ min, max }: { min?: number; max?: number } = {}): Rule =>
    filled((v) => {
      const n = Number(v);
      if (!Number.isInteger(n)) return "Enter a whole number";
      if (min !== undefined && n < min) return `Must be at least ${min}`;
      if (max !== undefined && n > max) return `Must be at most ${max}`;
    }),

  pattern: (regex: RegExp, message = "Invalid format"): Rule =>
    filled((v) => (regex.test(v.trim()) ? undefined : message)),

  url: (): Rule =>
    filled((v) => {
      try {
        const { protocol } = new URL(v);
        if (protocol === "http:" || protocol === "https:") return;
      } catch {}
      return "Enter a full link starting with http(s)://";
    }),

  maxLength: (max: number): Rule =>
    filled((v) => (v.length > max ? `At most ${max} characters` : undefined)),
};

export function rulesFromJsonSchema(json: JsonSchema): Record<string, Rule[]> {
  return Object.fromEntries(
    Object.entries(json.properties ?? {}).map(([name, p]) => {
      const list: Rule[] = [];
      if (json.required?.includes(name)) list.push(rules.required());
      if (p.type === "integer")
        list.push(rules.int({ min: p.minimum, max: p.maximum }));
      if (p.type === "string") {
        if (p.format === "uri") list.push(rules.url());
        if (p.maxLength !== undefined) list.push(rules.maxLength(p.maxLength));
        if (p.pattern) list.push(rules.pattern(new RegExp(p.pattern)));
      }
      return [name, list];
    }),
  );
}

export function validate(
  values: Record<string, string>,
  schema: Record<string, Rule[]>,
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const [field, fieldRules] of Object.entries(schema)) {
    for (const rule of fieldRules) {
      const message = rule(values[field]);
      if (message) {
        errors[field] = message;
        break;
      }
    }
  }
  return errors;
}
