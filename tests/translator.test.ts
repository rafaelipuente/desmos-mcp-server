import test from "node:test";
import assert from "node:assert/strict";
import { RuleBasedTranslatorProvider } from "../src/services/translator/ruleBasedTranslatorProvider.js";

const provider = new RuleBasedTranslatorProvider();

test("rule-based translator handles linear equations deterministically", () => {
  const result = provider.translate("plot y = 2x + 3");

  assert.equal(result.graphability, "graphable");
  assert.deepEqual(result.expressions, [{ id: "expr-1", latex: "y=2x+3" }]);
});

test("rule-based translator handles quadratic equations deterministically", () => {
  const result = provider.translate("graph y = x^2 - 4x + 1");

  assert.equal(result.graphability, "graphable");
  assert.deepEqual(result.expressions, [{ id: "expr-1", latex: "y=x^2-4x+1" }]);
});

test("rule-based translator marks generic parabola prompt as partially graphable", () => {
  const result = provider.translate("plot a parabola");

  assert.equal(result.graphability, "partially_graphable");
  assert.deepEqual(result.expressions, [{ id: "expr-1", latex: "y=x^2" }]);
  assert.ok(Array.isArray(result.warnings));
  assert.ok(result.warnings.length > 0);
});
