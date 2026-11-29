import { createAIClient, getAIConfig } from "./config";

export function splitIntoChunks(text: string, maxCharacters: number) {
  const words = text.split(/\s+/).filter(Boolean);
  const chunks: string[] = [];
  let current = "";

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxCharacters && current) {
      chunks.push(current);
      current = word;
    } else {
      current = next;
    }
  }

  if (current) {
    chunks.push(current);
  }
  return chunks;
}

function fourCC(bytes: Uint8Array, offset: number) {
  return String.fromCharCode(...bytes.subarray(offset, offset + 4));
}

export function mergeWavFiles(files: Uint8Array[]) {
  if (!files.length) {
    throw new Error("Aucune réponse audio à fusionner.");
  }

  let audioFormat = 1;
  let numChannels = 1;
  let sampleRate = 24_000;
  let bitsPerSample = 16;
  const dataChunks: Uint8Array[] = [];

  for (const file of files) {
    if (file.length < 44 || fourCC(file, 0) !== "RIFF" || fourCC(file, 8) !== "WAVE") {
      throw new Error("Réponse audio WAV invalide du fournisseur.");
    }

    const view = new DataView(file.buffer, file.byteOffset, file.byteLength);
    let offset = 12;

    while (offset + 8 <= file.length) {
      const id = fourCC(file, offset);
      const size = view.getUint32(offset + 4, true);
      const bodyStart = offset + 8;
      if (bodyStart + size > file.length) {
        throw new Error("Réponse audio WAV tronquée du fournisseur.");
      }

      if (id === "fmt " && size >= 16) {
        audioFormat = view.getUint16(bodyStart, true);
        numChannels = view.getUint16(bodyStart + 2, true);
        sampleRate = view.getUint32(bodyStart + 4, true);
        bitsPerSample = view.getUint16(bodyStart + 14, true);
      }

      if (id === "data") {
        dataChunks.push(file.subarray(bodyStart, bodyStart + size));
      }

      offset = bodyStart + size + (size % 2);
    }
  }

  if (!dataChunks.length) {
    throw new Error("Aucune donnée audio dans les réponses WAV.");
  }

  const dataSize = dataChunks.reduce((total, chunk) => total + chunk.length, 0);
  const merged = Buffer.alloc(44 + dataSize);
  merged.write("RIFF", 0, "ascii");
  merged.writeUInt32LE(36 + dataSize, 4);
  merged.write("WAVE", 8, "ascii");
  merged.write("fmt ", 12, "ascii");
  merged.writeUInt32LE(16, 16);
  merged.writeUInt16LE(audioFormat, 20);
  merged.writeUInt16LE(numChannels, 22);
  merged.writeUInt32LE(sampleRate, 24);
  merged.writeUInt32LE(sampleRate * numChannels * (bitsPerSample / 8), 28);
  merged.writeUInt16LE(numChannels * (bitsPerSample / 8), 32);
  merged.writeUInt16LE(bitsPerSample, 34);
  merged.write("data", 36, "ascii");
  merged.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (const chunk of dataChunks) {
    Buffer.from(chunk).copy(merged, offset);
    offset += chunk.length;
  }

  return merged;
}

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  handler: (item: T) => Promise<R>,
) {
  const results = new Array<R>(items.length);
  let cursor = 0;

  async function worker() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await handler(items[index]);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, () => worker()),
  );
  return results;
}

export async function generateSpeech(text: string) {
  const config = getAIConfig();
  const client = createAIClient(config);
  const chunks = splitIntoChunks(text, config.ttsMaxCharacters);
  if (!chunks.length) {
    throw new Error("Aucun texte à convertir en audio.");
  }

  const audios = await mapWithConcurrency(chunks, 4, async (chunk) => {
    const response = await client.audio.speech.create({
      model: config.ttsModel,
      voice: config.ttsVoice as "nova",
      input: chunk,
      response_format: config.ttsFormat,
    });
    return new Uint8Array(await response.arrayBuffer());
  });

  const audio =
    config.ttsFormat === "wav"
      ? mergeWavFiles(audios)
      : Buffer.concat(audios.map((file) => Buffer.from(file)));

  return {
    audio,
    extension: config.ttsFormat,
    contentType: config.ttsFormat === "wav" ? "audio/wav" : "audio/mpeg",
    chunkCount: chunks.length,
  };
}
