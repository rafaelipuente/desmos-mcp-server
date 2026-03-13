import test from "node:test";
import assert from "node:assert/strict";
import { finalizeGraphPayload } from "../src/domain/desmos/safety.js";

test("finalizeGraphPayload trims strings and normalizes arrays", () => {
  const result = finalizeGraphPayload({
    graphability: " graphable ",
    title: "  My Graph  ",
    explanation: "  Plot this please.  ",
    expressions: [{ id: " expr-1 ", latex: " y = x^2 " }, { id: "", latex: "y=x" }],
    viewport: { xmin: "-2000000", xmax: "-3000000", ymin: 5, ymax: 1 },
    warnings: undefined
  });

  assert.equal(result.graphability, "graphable");
  assert.equal(result.title, "My Graph");
  assert.equal(result.explanation, "Plot this please.");
  assert.deepEqual(result.expressions, [{ id: "expr-1", latex: "y = x^2" }]);
  assert.deepEqual(result.viewport, {
    xmin: -1_000_000,
    xmax: -999_999,
    ymin: 5,
    ymax: 6
  });
  assert.deepEqual(result.warnings, ["1 malformed expression(s) were rejected."]);
});

test("finalizeGraphPayload returns fallback when graphability requires expressions", () => {
  const result = finalizeGraphPayload({
    graphability: "graphable",
    title: "Will fail safely",
    explanation: "Expressions are malformed and should be rejected.",
    expressions: [{ id: "", latex: "" }],
    viewport: { xmin: -10, xmax: 10, ymin: -10, ymax: 10 },
    warnings: []
  });

  assert.equal(result.graphability, "not_graphable");
  assert.equal(result.title, "Fallback graph payload");
  assert.equal(result.expressions.length, 0);
  assert.ok(result.warnings.includes("No valid expressions remain after sanitization."));
});
