# desmos-mcp-server

MCP-compatible tool server that converts natural-language math/stat prompts into validated Desmos graph payloads for agent use.

## Short Pitch

`desmos-mcp-server` is a TypeScript/Node.js MCP server that exposes structured graph tools (`nl_to_desmos`, `plot_expression`, `plot_multiple_expressions`) and returns machine-readable payloads with validation, sanitization, and fallback safeguards.

## Why I Built It

Most AI demos stop at text generation. I built this project to show a more reliable pattern: AI-assisted interpretation connected to strict tool contracts, safety checks, and deterministic outputs that another system can execute.

## What MCP Is (Concise)

Model Context Protocol (MCP) is a standard way for AI clients to call external tools through a consistent interface. Instead of relying on free-form chat responses, MCP servers expose typed operations that return structured data, making tool use more predictable, testable, and automatable.

## Available Tools

- `nl_to_desmos`
  - Input: `{ "prompt": string }`
  - Purpose: translate supported natural-language prompts into a graph payload
- `plot_expression`
  - Input: `{ "latex": string, "viewport"?: { xmin, xmax, ymin, ymax } }`
  - Purpose: generate payload for one expression
- `plot_multiple_expressions`
  - Input: `{ "expressions": [{ id, latex }...], "viewport"?: { xmin, xmax, ymin, ymax } }`
  - Purpose: generate payload for many expressions

## Architecture Overview

```txt
MCP tool handler (src/tools/*)
  -> translator/service layer (src/services/translator/*) [nl_to_desmos]
  -> domain safety layer (src/domain/desmos/safety.ts)
  -> schema validation (src/domain/desmos/schema.ts + validator.ts)
  -> final structured payload to client
```

- `src/index.ts`: STDIO MCP entrypoint
- `src/server/createServer.ts`: server bootstrap + tool registration
- `src/tools/*`: tool definitions and I/O schemas
- `src/services/translator/*`: reusable translator interface + rule-based provider
- `src/domain/desmos/*`: payload contract, sanitization, validation, fallback behavior

## Request Flow

1. MCP client calls a tool with typed input.
2. Tool handler delegates to domain/service logic (no business logic in bootstrap).
3. Raw payload passes through sanitization:
   - trims strings
   - normalizes arrays
   - clamps viewport bounds
   - rejects malformed expressions
4. Payload is validated against strict schema.
5. Valid payload is returned; otherwise, a safe fallback payload is returned.

## Example Payloads

### `nl_to_desmos` (linear equation)

Input:

```json
{ "prompt": "plot y = 2x + 3" }
```

Output:

```json
{
  "graphability": "graphable",
  "title": "Linear graph",
  "explanation": "Detected an explicit linear equation.",
  "expressions": [{ "id": "expr-1", "latex": "y=2x+3" }],
  "viewport": { "xmin": -10, "xmax": 10, "ymin": -10, "ymax": 10 },
  "warnings": []
}
```

### `nl_to_desmos` (ambiguous wording)

Input:

```json
{ "prompt": "plot a parabola" }
```

Output:

```json
{
  "graphability": "partially_graphable",
  "title": "Parabola (default interpretation)",
  "explanation": "Detected parabola wording without a fully specified function.",
  "expressions": [{ "id": "expr-1", "latex": "y=x^2" }],
  "viewport": { "xmin": -10, "xmax": 10, "ymin": -10, "ymax": 10 },
  "warnings": ["Prompt is ambiguous. Using default parabola y=x^2."]
}
```

### `plot_multiple_expressions`

Input:

```json
{
  "expressions": [
    { "id": "e1", "latex": "y=x" },
    { "id": "e2", "latex": "y=2x+1" }
  ]
}
```

Output:

```json
{
  "graphability": "graphable",
  "title": "Multiple expression plot",
  "explanation": "Constructed graph payload from multiple LaTeX expressions.",
  "expressions": [
    { "id": "e1", "latex": "y=x" },
    { "id": "e2", "latex": "y=2x+1" }
  ],
  "viewport": { "xmin": -10, "xmax": 10, "ymin": -10, "ymax": 10 },
  "warnings": []
}
```

## Local Setup

Requirements:
- Node.js 20+

Commands:

```bash
npm install
npm run build
npm run mcp:start
```

Useful scripts:
- `npm run mcp:dev` - run server directly from TypeScript via `tsx`
- `npm run mcp:start` - build and run stable compiled entrypoint
- `npm run typecheck` - static type checking
- `npm run test` - run tests

Stable MCP runtime entrypoint: `dist/index.js`  
Source entrypoint: `src/index.ts`

## Cursor Usage Notes

Add this to your local Cursor MCP config (replace with your absolute path):

```json
{
  "mcpServers": {
    "desmos-mcp-server": {
      "command": "node",
      "args": ["/ABSOLUTE/PATH/TO/desmos-mcp-server/dist/index.js"]
    }
  }
}
```

Development variant:

```json
{
  "mcpServers": {
    "desmos-mcp-server-dev": {
      "command": "npx",
      "args": ["tsx", "/ABSOLUTE/PATH/TO/desmos-mcp-server/src/index.ts"]
    }
  }
}
```

Note: stdout is reserved for MCP transport; diagnostics should go to stderr.

## Limitations

- Rule-based translator currently supports only a small deterministic subset:
  - explicit linear equations (`y=mx+b` style)
  - explicit quadratic equations (`x^2` present)
  - simple wording like "plot a parabola"
- No symbolic algebra, solving, statistics pipeline, or expression simplification.
- No remote deployment/auth/database in this version (local STDIO first).

## Future Improvements

- Add pluggable LLM translator provider behind existing translator interface.
- Expand parser support for piecewise, inequalities, and parametric forms.
- Add confidence scoring and richer warning taxonomy.
- Add contract/integration tests against real MCP clients.
- Add optional expression canonicalization and stricter LaTeX linting.

## Technical Notes

- TypeScript MCP server with typed tool contracts and STDIO transport.
- Layered execution: tool handler -> translator service -> sanitization/validation -> structured output.
- Payload sanitization includes string trimming, viewport clamping, and malformed expression rejection.
- Deterministic fallback: if a payload fails validation after sanitization, a safe default is returned.
- Translator classifies prompts as `graphable`, `partially_graphable`, or `not_graphable` with warnings for ambiguity.
- Tests cover schema validation, sanitization edge cases, fallback behavior, translator rules, and tool output shape.
