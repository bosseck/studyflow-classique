import { describe, expect, it } from "vitest";
import { splitIntoSpeechChunks } from "@/lib/speech";

describe("découpage vocal navigateur", () => {
  it("découpe un long texte en phrases", () => {
    const text = "Première phrase courte. Deuxième phrase un peu plus longue mais correcte. Troisième phrase finale.";
    const chunks = splitIntoSpeechChunks(text, 45);
    expect(chunks.join(" ")).toBe(text);
    expect(chunks.every((chunk) => chunk.length <= 45)).toBe(true);
  });

  it("coupe une phrase trop longue", () => {
    const text = " ".repeat(0) + "abcdefghij ".repeat(30);
    const chunks = splitIntoSpeechChunks(text.trim(), 50);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every((chunk) => chunk.length <= 50)).toBe(true);
  });
});
