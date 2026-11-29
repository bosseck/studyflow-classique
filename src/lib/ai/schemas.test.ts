import { describe, expect, it } from "vitest";
import { generatedContentSchema } from "@/lib/ai/schemas";

const validContent = {
  title: "Le droit constitutionnel",
  sections: [{ heading: "Définition", points: ["Le droit constitutionnel organise les pouvoirs."] }],
  keyTerms: [{ term: "Constitution", definition: "Texte fondamental de l’État." }],
  flashcards: [
    { front: "Qu’est-ce que la constitution ?", back: "Le texte fondamental." },
    { front: "Quel rôle a le juge ?", back: "Contrôler la conformité." },
    { front: "Qu’est-ce qu’un amendement ?", back: "Une modification du texte." },
  ],
  quiz: {
    title: "Quiz express",
    questions: [
      {
        prompt: "Que organise le droit constitutionnel ?",
        options: [
          { id: "a", label: "Les pouvoirs publics" },
          { id: "b", label: "Les contrats privés" },
        ],
        correctOptionId: "a",
        explanation: "Il organise l’État.",
      },
    ],
  },
};

describe("schéma de contenu généré", () => {
  it("accepte un contenu complet", () => {
    expect(generatedContentSchema.parse(validContent)).toEqual(validContent);
  });

  it("rejette une bonne réponse absente des options", () => {
    const invalid = structuredClone(validContent);
    invalid.quiz.questions[0].correctOptionId = "z";
    expect(() => generatedContentSchema.parse(invalid)).toThrow();
  });

  it("rejette une fiche sans flashcards", () => {
    const invalid = structuredClone(validContent);
    invalid.flashcards = [];
    expect(() => generatedContentSchema.parse(invalid)).toThrow();
  });
});
