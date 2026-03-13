import test from "node:test";
import assert from "node:assert/strict";
import { registerNlToDesmosTool } from "../src/tools/nlToDesmosTool.js";
import { registerPlotExpressionTool } from "../src/tools/plotExpressionTool.js";
import { registerPlotMultipleExpressionsTool } from "../src/tools/plotMultipleExpressionsTool.js";

type ToolHandler = (args: Record<string, unknown>) => Promise<{
  content: Array<{ type: string; text: string }>;
}>;

type RegisteredTool = {
  name: string;
  description: string;
  schema: unknown;
  handler: ToolHandler;
};

function createFakeServer() {
  const tools: RegisteredTool[] = [];

  return {
    server: {
      tool(name: string, description: string, schema: unknown, handler: ToolHandler) {
        tools.push({ name, description, schema, handler });
      }
    },
    tools
  };
}

test("tool handlers return machine-readable structured payload shape", async () => {
  const fake = createFakeServer();

  registerNlToDesmosTool(fake.server as never);
  registerPlotExpressionTool(fake.server as never);
  registerPlotMultipleExpressionsTool(fake.server as never);

  const nlTool = fake.tools.find((tool) => tool.name === "nl_to_desmos");
  const singleTool = fake.tools.find((tool) => tool.name === "plot_expression");
  const multiTool = fake.tools.find((tool) => tool.name === "plot_multiple_expressions");

  assert.ok(nlTool);
  assert.ok(singleTool);
  assert.ok(multiTool);

  const nlResult = await nlTool.handler({ prompt: "plot y = 2x + 3" });
  const singleResult = await singleTool.handler({ latex: "y=x^2" });
  const multiResult = await multiTool.handler({
    expressions: [
      { id: "e1", latex: "y=x" },
      { id: "e2", latex: "y=2x+1" }
    ]
  });

  for (const result of [nlResult, singleResult, multiResult]) {
    assert.equal(Array.isArray(result.content), true);
    assert.equal(result.content[0]?.type, "text");

    const parsed = JSON.parse(result.content[0]?.text ?? "{}") as Record<string, unknown>;
    assert.equal(typeof parsed.graphability, "string");
    assert.equal(typeof parsed.title, "string");
    assert.equal(typeof parsed.explanation, "string");
    assert.equal(Array.isArray(parsed.expressions), true);
    assert.equal(typeof parsed.viewport, "object");
    assert.equal(Array.isArray(parsed.warnings), true);
  }
});
