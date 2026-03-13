import { z } from "zod";

export const graphabilitySchema = z.enum([
  "graphable",
  "partially_graphable",
  "not_graphable"
]);

export const desmosExpressionSchema = z
  .object({
    id: z.string().min(1),
    latex: z.string().min(1)
  })
  .strict();

export const viewportSchema = z
  .object({
    xmin: z.number(),
    xmax: z.number(),
    ymin: z.number(),
    ymax: z.number()
  })
  .strict()
  .refine((value) => value.xmax > value.xmin, {
    message: "xmax must be greater than xmin"
  })
  .refine((value) => value.ymax > value.ymin, {
    message: "ymax must be greater than ymin"
  });

export const desmosGraphPayloadSchema = z
  .object({
    graphability: graphabilitySchema,
    title: z.string(),
    explanation: z.string(),
    expressions: z.array(desmosExpressionSchema),
    viewport: viewportSchema,
    warnings: z.array(z.string())
  })
  .strict();

export type Graphability = z.infer<typeof graphabilitySchema>;
export type DesmosExpression = z.infer<typeof desmosExpressionSchema>;
export type DesmosViewport = z.infer<typeof viewportSchema>;
export type DesmosGraphPayload = z.infer<typeof desmosGraphPayloadSchema>;
