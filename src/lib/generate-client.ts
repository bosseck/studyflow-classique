import type { GeneratedContent } from "@/lib/ai/schemas";
import type { ChunkSummary } from "@/lib/ai/summary-schema";
import { splitTextIntoChunks } from "@/lib/chunking";
import { buildSummaryText } from "@/lib/content";
import { readJson } from "@/lib/http";

const CHUNK_SIZE = 18_000;
const CHUNK_OVERLAP = 600;
const CONCURRENCY = 2;

async function requestSummary(input: {
  title: string;
  text: string;
  part: { index: number; total: number };
}): Promise<ChunkSummary> {
  const response = await fetch("/api/summarize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const payload = await readJson<{ summary?: ChunkSummary; error?: string }>(response);

  if (!response.ok || !payload.summary) {
    throw new Error(payload.error ?? "La synthèse du document a échoué.");
  }

  return payload.summary;
}

async function requestGeneration(input: {
  title: string;
  text: string;
  detailLevel: "concise" | "detailed";
}): Promise<GeneratedContent> {
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const payload = await readJson<{ content?: GeneratedContent; error?: string }>(response);

  if (!response.ok || !payload.content) {
    throw new Error(payload.error ?? "La génération a échoué.");
  }

  return payload.content;
}

export async function generateStudyContentInBrowser(input: {
  title: string;
  text: string;
  detailLevel: "concise" | "detailed";
  onProgress?: (message: string) => void;
}): Promise<GeneratedContent> {
  const chunks = splitTextIntoChunks(input.text, CHUNK_SIZE, CHUNK_OVERLAP);

  if (chunks.length <= 1) {
    input.onProgress?.("Génération de la fiche, des cartes et du quiz…");
    return requestGeneration({
      title: input.title,
      text: chunks[0] ?? input.text,
      detailLevel: input.detailLevel,
    });
  }

  const summaries = new Array<ChunkSummary>(chunks.length);
  let cursor = 0;
  let completed = 0;

  input.onProgress?.(`Synthèse de ${chunks.length} parties…`);
  const workers = Array.from({ length: Math.min(CONCURRENCY, chunks.length) }, async () => {
    while (cursor < chunks.length) {
      const index = cursor++;
      input.onProgress?.(`Synthèse de la partie ${index + 1}/${chunks.length}…`);

      summaries[index] = await requestSummary({
        title: input.title,
        text: chunks[index],
        part: { index: index + 1, total: chunks.length },
      });

      completed++;
      input.onProgress?.(`Parties synthétisées : ${completed}/${chunks.length}`);
    }
  });

  await Promise.all(workers);

  input.onProgress?.("Génération de la fiche, des cartes et du quiz…");
  return requestGeneration({
    title: input.title,
    text: buildSummaryText(summaries, input.title),
    detailLevel: input.detailLevel,
  });
}
