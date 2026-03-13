/**
 * Untrusted graph payload candidate produced by services/providers.
 * This intentionally allows unknown values that must pass the safety gate.
 */
export type GraphPayloadDraft = {
  graphability?: unknown;
  title?: unknown;
  explanation?: unknown;
  expressions?: unknown;
  viewport?: unknown;
  warnings?: unknown;
  [key: string]: unknown;
};
