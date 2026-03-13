import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerTools } from "../tools/registerTools.js";

export function createServer(): McpServer {
  const server = new McpServer({
    name: "desmos-mcp-server",
    version: "0.1.0"
  });

  registerTools(server);
  return server;
}
