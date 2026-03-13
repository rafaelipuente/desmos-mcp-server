import { type ZodIssue } from "zod";
import { desmosGraphPayloadSchema, type DesmosGraphPayload } from "./schema.js";

export type ValidationResult =
  | { ok: true; payload: DesmosGraphPayload }
  | { ok: false; errors: ZodIssue[] };

export function validateDesmosPayload(input: unknown): ValidationResult {
  const parsed = desmosGraphPayloadSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, errors: parsed.error.issues };
  }

  return { ok: true, payload: parsed.data };
}
