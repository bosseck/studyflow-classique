import { describe, expect, it } from "vitest";
import { MAX_SCRIPT_CHARACTERS, buildPodcastScript } from "@/lib/podcast-script";
import type { GeneratedContent } from "@/lib/ai/schemas";

const content: Pick<GeneratedContent, "sections" | "keyTerms"> = {
  sections: [
    { heading: "Les pouvoirs", points: ["Le Parlement vote la loi.", "Le juge contrôle."] },
  ],
  keyTerms: [{ term: "Constitution", definition: "Texte fondamental." }],
};

describe("script de podcast", () => {
  it("construit un script à partir de la fiche", () => {
    const script = buildPodcastScript({ title: "Droit", ...content });
    expect(script).toContain("Révision audio : Droit.");
    expect(script).toContain("Le Parlement vote la loi.");
    expect(script).toContain("Constitution : Texte fondamental.");
  });

  it("limite la longueur du script", () => {
    const longContent = {
      sections: Array.from({ length: 30 }, (_, index) => ({
        heading: `Section ${index}`,
        points: Array.from({ length: 20 }, (_, point) => `Point ${index}-${point}. `.repeat(8)),
      })),
      keyTerms: [],
    };
    const script = buildPodcastScript({ title: "Très long cours", ...longContent });
    expect(script.length).toBeLessThanOrEqual(MAX_SCRIPT_CHARACTERS);
  });
});
