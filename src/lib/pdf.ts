import { extractText, getDocumentProxy } from "unpdf";

const EXTRACTION_TIMEOUT_MS = 25_000;

async function withTimeout<T>(
  promise: Promise<T>,
  milliseconds: number,
  label: string,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`${label} trop long.`)), milliseconds);
      }),
    ]);
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
}

export async function extractPdfText(data: ArrayBuffer) {
  const pdf = await withTimeout(
    getDocumentProxy(new Uint8Array(data), { maxImageSize: 16_777_216 }),
    EXTRACTION_TIMEOUT_MS,
    "Lecture du PDF",
  );

  const result = await withTimeout(
    extractText(pdf, { mergePages: true }),
    EXTRACTION_TIMEOUT_MS,
    "Extraction du texte",
  );
  const text = String(result.text ?? "").replace(/\u0000/g, " ").trim();

  if (text.length < 100) {
    throw new Error("Aucun texte lisible n’a été trouvé dans ce PDF.");
  }

  return text;
}

export function readableAiError(error: unknown) {
  if (error instanceof Error) {
    if (error.message.includes("OPENAI_API_KEY")) {
      return "La clé IA n’est pas configurée sur le serveur.";
    }
    if (error.message.includes("401") || error.message.includes("credential")) {
      return "La clé IA est invalide ou expirée.";
    }
    if (error.message.includes("429") || error.message.toLowerCase().includes("quota")) {
      return "Le fournisseur IA est momentanément saturé. Réessaie dans un instant.";
    }
    if (error.message.includes("texte lisible")) {
      return error.message;
    }
    return error.message;
  }
  return "Une erreur inconnue est survenue.";
}
