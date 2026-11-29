import { z } from "zod";

const optionSchema = z.object({
  id: z.string().min(1).max(20),
  label: z.string().min(1).max(500),
});

const questionSchema = z
  .object({
    prompt: z.string().min(1).max(1000),
    options: z.array(optionSchema).min(2).max(6),
    correctOptionId: z.string().min(1).max(20),
    explanation: z.string().max(1000).optional(),
  })
  .superRefine((question, context) => {
    const ids = question.options.map((option) => option.id);
    if (new Set(ids).size !== ids.length) {
      context.addIssue({
        code: "custom",
        message: "Les identifiants d’options doivent être uniques.",
      });
    }
    if (!ids.includes(question.correctOptionId)) {
      context.addIssue({
        code: "custom",
        message: "La bonne réponse doit correspondre à une option existante.",
        path: ["correctOptionId"],
      });
    }
  });

export const generatedContentSchema = z.object({
  title: z.string().min(1).max(200),
  sections: z
    .array(
      z.object({
        heading: z.string().min(1).max(200),
        points: z.array(z.string().min(1).max(1000)).min(1).max(30),
      }),
    )
    .min(1)
    .max(30),
  keyTerms: z
    .array(
      z.object({
        term: z.string().min(1).max(200),
        definition: z.string().min(1).max(1000),
      }),
    )
    .max(40)
    .default([]),
  flashcards: z
    .array(
      z.object({
        front: z.string().min(1).max(500),
        back: z.string().min(1).max(2000),
      }),
    )
    .min(3)
    .max(60),
  quiz: z.object({
    title: z.string().min(1).max(200),
    questions: z.array(questionSchema).min(1).max(30),
  }),
});

export type GeneratedContent = z.infer<typeof generatedContentSchema>;
