import { type DesmosExpression, type DesmosGraphPayload, type DesmosViewport } from "./schema.js";
import { buildGraphPayloadDraft } from "./buildGraphPayload.js";
import { finalizeGraphPayload } from "./safety.js";

export function plotMultipleExpressions(
  expressions: DesmosExpression[],
  viewport?: DesmosViewport
): DesmosGraphPayload {
  const payload = buildGraphPayloadDraft({
    graphability: "graphable",
    title: "Multiple expression plot",
    explanation: "Constructed graph payload from multiple LaTeX expressions.",
    expressions: expressions.map((expression) => ({
      id: expression.id.trim(),
      latex: expression.latex.trim()
    })),
    viewport
  });

  return finalizeGraphPayload(payload);
}
