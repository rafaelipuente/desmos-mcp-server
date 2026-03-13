import { type DesmosGraphPayload, type DesmosViewport } from "./schema.js";
import { buildGraphPayloadDraft } from "./buildGraphPayload.js";
import { finalizeGraphPayload } from "./safety.js";

export function plotExpression(latex: string, viewport?: DesmosViewport): DesmosGraphPayload {
  const payload = buildGraphPayloadDraft({
    graphability: "graphable",
    title: "Single expression plot",
    explanation: "Constructed graph payload from one LaTeX expression.",
    expressions: [{ id: "expr-1", latex: latex.trim() }],
    viewport
  });

  return finalizeGraphPayload(payload);
}
