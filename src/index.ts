import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createServer } from "./server/createServer.js";

async function main(): Promise<void> {
  const server = createServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.stack ?? error.message : String(error);
  // Keep logs on stderr; stdout must stay reserved for MCP transport.
  console.error(`[desmos-mcp-server] startup error\n${message}`);
  process.exit(1);
});
