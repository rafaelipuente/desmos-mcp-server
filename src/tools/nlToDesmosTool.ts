import { z } from "zod";
import { finalizeGraphPayload } from "../domain/desmos/safety.js";
import { createNlToDesmosTranslatorService } from "../services/translator/nlToDesmosTranslatorService.js";
import { asJsonToolResult } from "./result.js";
import { type ToolRegistrar } from "./types.js";

const nlToDesmosInputSchema = {
  prompt: z
    .string()
    .min(1, "prompt is required")
    .describe("Natural-language math/stat request to convert into graph payload data.")
};

const translatorService = createNlToDesmosTranslatorService();

export const registerNlToDesmosTool: ToolRegistrar = (server) => {
  server.tool(
    "nl_to_desmos",
    "Convert natural-language math/stat prompt into a structured Desmos graph payload.",
    nlToDesmosInputSchema,
    async ({ prompt }) => {
      // Service output is treated as untrusted draft data until finalized.
      const rawPayload = translatorService.translateRaw(prompt);
      const payload = finalizeGraphPayload(rawPayload);
      return asJsonToolResult(payload);
    }
  );
};
