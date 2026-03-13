import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerNlToDesmosTool } from "./nlToDesmosTool.js";
import { registerPlotExpressionTool } from "./plotExpressionTool.js";
import { registerPlotMultipleExpressionsTool } from "./plotMultipleExpressionsTool.js";
import { type ToolRegistrar } from "./types.js";

const TOOL_REGISTRARS: ToolRegistrar[] = [
  registerNlToDesmosTool,
  registerPlotExpressionTool,
  registerPlotMultipleExpressionsTool
];

export function registerTools(server: McpServer): void {
  // Central registry keeps server bootstrap minimal and extension-friendly.
  for (const registerTool of TOOL_REGISTRARS) {
    registerTool(server);
  }
}
