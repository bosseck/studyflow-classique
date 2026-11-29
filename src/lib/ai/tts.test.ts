import { describe, expect, it } from "vitest";
import { mergeWavFiles, splitIntoChunks } from "@/lib/ai/tts";

function wav(payload: number[]) {
  const body = Buffer.from(payload);
  const buffer = Buffer.alloc(44 + body.length);
  buffer.write("RIFF", 0, "ascii");
  buffer.writeUInt32LE(36 + body.length, 4);
  buffer.write("WAVE", 8, "ascii");
  buffer.write("fmt ", 12, "ascii");
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(24_000, 24);
  buffer.writeUInt32LE(48_000, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36, "ascii");
  buffer.writeUInt32LE(body.length, 40);
  body.copy(buffer, 44);
  return new Uint8Array(buffer);
}

describe("découpage audio", () => {
  it("découpe en respectant la limite et les mots", () => {
    const chunks = splitIntoChunks("un deux trois quatre cinq six sept huit", 12);
    expect(chunks.join(" ")).toBe("un deux trois quatre cinq six sept huit");
    expect(chunks.every((chunk) => chunk.length <= 12)).toBe(true);
  });

  it("conserve un mot long dans un chunk", () => {
    expect(splitIntoChunks("anticonstitutionnellement", 10)).toEqual([
      "anticonstitutionnellement",
    ]);
  });
});

describe("fusion WAV", () => {
  it("fusionne deux fichiers avec un en-tête valide", () => {
    const merged = mergeWavFiles([wav([1, 2, 3]), wav([4, 5])]);
    const view = new DataView(merged.buffer, merged.byteOffset, merged.byteLength);

    expect(merged.subarray(0, 4).toString()).toBe("RIFF");
    expect(merged.subarray(8, 12).toString()).toBe("WAVE");
    expect(view.getUint32(40, true)).toBe(5);
    expect(view.getUint32(4, true)).toBe(41);
    expect(Array.from(merged.subarray(44))).toEqual([1, 2, 3, 4, 5]);
  });

  it("rejette une réponse invalide", () => {
    expect(() => mergeWavFiles([new Uint8Array(10)])).toThrow();
  });
});
