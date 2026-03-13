import { z } from "zod";
import { desmosExpressionSchema, viewportSchema } from "../domain/desmos/schema.js";
import { plotMultipleExpressions } from "../domain/desmos/plotMultipleExpressions.js";
import { asJsonToolResult } from "./result.js";
import { type ToolRegistrar } from "./types.js";

const plotMultipleExpressionsInputSchema = {
  expressions: z
    .array(desmosExpressionSchema)
    .min(1, "expressions must contain at least one entry")
    .describe("Array of expression objects: { id, latex }."),
  viewport: viewportSchema.optional()
};

export const registerPlotMultipleExpressionsTool: ToolRegistrar = (server) => {
  server.tool(
    "plot_multiple_expressions",
    "Build a validated graph payload from multiple LaTeX expressions.",
    plotMultipleExpressionsInputSchema,
    async ({ expressions, viewport }) => {
      const payload = plotMultipleExpressions(expressions, viewport);
      return asJsonToolResult(payload);
    }
  );
};
