import type { GeneratedContent } from "@/lib/ai/schemas";
import { describe, expect, it } from "vitest";
import { buildSummaryText, mergeGeneratedContent } from "@/lib/content";

function makePart(heading: string, front: string, prompt: string): GeneratedContent {
  return {
    title: "Partie",
    sections: [{ heading, points: ["Point important"] }],
    keyTerms: [{ term: heading, definition: "Définition" }],
    flashcards: [{ front, back: "Réponse" }],
    quiz: {
      title: "Quiz de partie",
      questions: [
        {
          prompt,
          options: [
            { id: "a", label: "Vrai" },
            { id: "b", label: "Faux" },
          ],
          correctOptionId: "a",
        },
      ],
    },
  };
}

describe("fusion des générations partielles", () => {
  it("deduplique les contenus et conserve le titre du document", () => {
    const merged = mergeGeneratedContent(
      [
        makePart("Introduction", "Qu’est-ce que ce chapitre ?", "Question A"),
        makePart("Introduction", "Qu’est-ce que ce chapitre ?", "Question A"),
        makePart("Conclusion", "Que retenir ?", "Question B"),
      ],
      "Droit constitutionnel",
    );

    expect(merged.title).toBe("Droit constitutionnel");
    expect(merged.sections.map((section) => section.heading)).toEqual([
      "Introduction",
      "Conclusion",
    ]);
    expect(merged.keyTerms).toHaveLength(2);
    expect(merged.flashcards).toHaveLength(2);
  expect(merged.quiz.questions.map((question) => question.prompt)).toEqual([
    "Question A",
    "Question B",
  ]);
  });
});

describe("texte de synthèse", () => {
  it("rassemble les sections et les termes clés des parties", () => {
    const text = buildSummaryText(
      [
        {
          sections: [{ heading: "Introduction", points: ["Premier point"] }],
          keyTerms: [{ term: "Constitution", definition: "Règle suprême" }],
        },
      ],
      "Droit constitutionnel",
    );

    expect(text).toContain("Droit constitutionnel");
    expect(text).toContain("Introduction : Premier point");
    expect(text).toContain("Constitution — Règle suprême");
  });
});
