import { DEFAULT_VIEWPORT } from "./defaults.js";
import { type DesmosExpression, type DesmosViewport, type Graphability } from "./schema.js";
import { type GraphPayloadDraft } from "./draft.js";

type BuildGraphPayloadParams = {
  graphability: Graphability;
  title: string;
  explanation: string;
  expressions: DesmosExpression[];
  viewport?: DesmosViewport;
  warnings?: string[];
};

export function buildGraphPayloadDraft(params: BuildGraphPayloadParams): GraphPayloadDraft {
  return {
    graphability: params.graphability,
    title: params.title,
    explanation: params.explanation,
    expressions: params.expressions,
    viewport: params.viewport ?? DEFAULT_VIEWPORT,
    warnings: params.warnings ?? []
  };
}
