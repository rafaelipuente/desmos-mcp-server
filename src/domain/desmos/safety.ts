import type { GraphPayloadDraft } from "./draft.js";
import { DEFAULT_VIEWPORT } from "./defaults.js";
import {
  type DesmosExpression,
  type DesmosGraphPayload,
  type DesmosViewport,
  type Graphability
} from "./schema.js";
import { validateDesmosPayload } from "./validator.js";

const ALLOWED_GRAPHABILITY: Graphability[] = [
  "graphable",
  "partially_graphable",
  "not_graphable"
];

const MAX_ABS_VIEWPORT_VALUE = 1_000_000;
const MIN_VIEWPORT_SPAN = 1;
const MAX_TEXT_LENGTH = 500;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function toFiniteNumber(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim().length > 0) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return undefined;
}

function sanitizeText(value: unknown, fallback = ""): string {
  if (typeof value !== "string") {
    return fallback;
  }

  return value.trim().slice(0, MAX_TEXT_LENGTH);
}

function sanitizeGraphability(value: unknown): Graphability {
  if (typeof value !== "string") {
    return "not_graphable";
  }

  const normalized = value.trim();
  if (ALLOWED_GRAPHABILITY.includes(normalized as Graphability)) {
    return normalized as Graphability;
  }

  return "not_graphable";
}

function sanitizeWarnings(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => sanitizeText(item))
    .filter((item) => item.length > 0);
}

function sanitizeExpressions(value: unknown): {
  expressions: DesmosExpression[];
  rejectedCount: number;
} {
  if (!Array.isArray(value)) {
    return { expressions: [], rejectedCount: 0 };
  }

  const expressions: DesmosExpression[] = [];
  let rejectedCount = 0;

  for (const item of value) {
    if (typeof item !== "object" || item === null) {
      rejectedCount += 1;
      continue;
    }

    const maybeExpression = item as Record<string, unknown>;
    const id = sanitizeText(maybeExpression.id);
    const latex = sanitizeText(maybeExpression.latex);

    // Reject malformed expressions to avoid forwarding unusable payload fragments.
    if (id.length === 0 || latex.length === 0) {
      rejectedCount += 1;
      continue;
    }

    expressions.push({ id, latex });
  }

  return { expressions, rejectedCount };
}

function sanitizeViewport(value: unknown): DesmosViewport {
  const source =
    typeof value === "object" && value !== null
      ? (value as Record<string, unknown>)
      : ({} as Record<string, unknown>);

  let xmin = toFiniteNumber(source.xmin) ?? DEFAULT_VIEWPORT.xmin;
  let xmax = toFiniteNumber(source.xmax) ?? DEFAULT_VIEWPORT.xmax;
  let ymin = toFiniteNumber(source.ymin) ?? DEFAULT_VIEWPORT.ymin;
  let ymax = toFiniteNumber(source.ymax) ?? DEFAULT_VIEWPORT.ymax;

  xmin = clamp(xmin, -MAX_ABS_VIEWPORT_VALUE, MAX_ABS_VIEWPORT_VALUE);
  xmax = clamp(xmax, -MAX_ABS_VIEWPORT_VALUE, MAX_ABS_VIEWPORT_VALUE);
  ymin = clamp(ymin, -MAX_ABS_VIEWPORT_VALUE, MAX_ABS_VIEWPORT_VALUE);
  ymax = clamp(ymax, -MAX_ABS_VIEWPORT_VALUE, MAX_ABS_VIEWPORT_VALUE);

  if (xmax <= xmin) {
    xmax = xmin + MIN_VIEWPORT_SPAN;
  }

  if (ymax <= ymin) {
    ymax = ymin + MIN_VIEWPORT_SPAN;
  }

  return { xmin, xmax, ymin, ymax };
}

function createFallbackPayload(reason: string): DesmosGraphPayload {
  return {
    graphability: "not_graphable",
    title: "Fallback graph payload",
    explanation: "Sanitized fallback returned because payload validation failed.",
    expressions: [],
    viewport: DEFAULT_VIEWPORT,
    warnings: [reason]
  };
}

function requiresExpressions(graphability: Graphability): boolean {
  return graphability === "graphable" || graphability === "partially_graphable";
}

/**
 * Central safety gate for graph payloads.
 * Sanitizes and validates before returning machine-readable output.
 */
export function finalizeGraphPayload(input: GraphPayloadDraft): DesmosGraphPayload {
  const source =
    typeof input === "object" && input !== null ? (input as Record<string, unknown>) : {};

  const graphability = sanitizeGraphability(source.graphability);
  const title = sanitizeText(source.title, "Untitled graph");
  const explanation = sanitizeText(source.explanation, "No explanation provided.");
  const warnings = sanitizeWarnings(source.warnings);
  const viewport = sanitizeViewport(source.viewport);
  const { expressions, rejectedCount } = sanitizeExpressions(source.expressions);

  if (rejectedCount > 0) {
    warnings.push(`${rejectedCount} malformed expression(s) were rejected.`);
  }

  const sanitized: DesmosGraphPayload = {
    graphability,
    title,
    explanation,
    expressions,
    viewport,
    warnings
  };

  if (requiresExpressions(sanitized.graphability) && sanitized.expressions.length === 0) {
    return createFallbackPayload("No valid expressions remain after sanitization.");
  }

  const validated = validateDesmosPayload(sanitized);
  if (!validated.ok) {
    return createFallbackPayload("Validation failed after sanitization.");
  }

  return validated.payload;
}
