import { describe, expect, it } from "vitest";
import { splitTextIntoChunks } from "@/lib/chunking";

describe("découpage du texte", () => {
  it("conserve un texte court en un seul morceau", () => {
    expect(splitTextIntoChunks("Court document de révision.", 18_000)).toEqual([
      "Court document de révision.",
    ]);
  });

  it("découpe un long document en morceaux exploitables", () => {
    const text = Array.from(
      { length: 240 },
      (_, index) => `Paragraphe ${index} : une phrase pédagogique avec des informations utiles.`,
    ).join("\n\n");

    const chunks = splitTextIntoChunks(text, 1_200, 200);

    expect(chunks.length).toBeGreaterThan(3);
    expect(chunks.every((chunk) => chunk.length <= 1_200)).toBe(true);
    expect(chunks.at(-1)).toContain("Paragraphe 239");
  });
});
