import { z } from "zod";

export const chunkSummarySchema = z.object({
  sections: z
    .array(
      z.object({
        heading: z.string().min(1).max(200),
        points: z.array(z.string().min(1).max(800)).min(1).max(5),
      }),
    )
    .min(1)
    .max(3),
  keyTerms: z
    .array(
      z.object({
        term: z.string().min(1).max(200),
        definition: z.string().min(1).max(800),
      }),
    )
    .max(6)
    .default([]),
});

export type ChunkSummary = z.infer<typeof chunkSummarySchema>;
