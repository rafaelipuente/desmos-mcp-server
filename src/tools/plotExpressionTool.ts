import { z } from "zod";
import { viewportSchema } from "../domain/desmos/schema.js";
import { plotExpression } from "../domain/desmos/plotExpression.js";
import { asJsonToolResult } from "./result.js";
import { type ToolRegistrar } from "./types.js";

const plotExpressionInputSchema = {
  latex: z.string().min(1, "latex is required").describe("Desmos-compatible LaTeX expression."),
  viewport: viewportSchema.optional()
};

export const registerPlotExpressionTool: ToolRegistrar = (server) => {
  server.tool(
    "plot_expression",
    "Build a validated graph payload from one LaTeX expression.",
    plotExpressionInputSchema,
    async ({ latex, viewport }) => {
      const payload = plotExpression(latex, viewport);
      return asJsonToolResult(payload);
    }
  );
};
