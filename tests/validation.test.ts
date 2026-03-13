import test from "node:test";
import assert from "node:assert/strict";
import { validateDesmosPayload } from "../src/domain/desmos/validator.js";
import { DEFAULT_VIEWPORT } from "../src/domain/desmos/defaults.js";

test("validateDesmosPayload accepts a valid graph payload", () => {
  const payload = {
    graphability: "graphable",
    title: "Linear graph",
    explanation: "A simple linear function.",
    expressions: [{ id: "expr-1", latex: "y=2x+3" }],
    viewport: DEFAULT_VIEWPORT,
    warnings: []
  };

  const result = validateDesmosPayload(payload);
  assert.equal(result.ok, true);
});

test("validateDesmosPayload rejects invalid graphability and viewport", () => {
  const payload = {
    graphability: "maybe_graphable",
    title: "Bad payload",
    explanation: "Invalid enum and viewport.",
    expressions: [{ id: "expr-1", latex: "y=x" }],
    viewport: { xmin: 5, xmax: 5, ymin: 1, ymax: 0 },
    warnings: []
  };

  const result = validateDesmosPayload(payload);
  assert.equal(result.ok, false);
});
