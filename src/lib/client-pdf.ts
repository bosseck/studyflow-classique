import { extractText, getDocumentProxy } from "unpdf";

export async function extractPdfTextInBrowser(file: File) {
  if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
    throw new Error("Le fichier doit être un PDF.");
  }

  const data = new Uint8Array(await file.arrayBuffer());
  const pdf = await getDocumentProxy(data, { maxImageSize: 16_777_216 });
  const result = await extractText(pdf, { mergePages: true });
  const text = String(result.text ?? "").replace(/\u0000/g, " ").trim();

  if (text.length < 100) {
    throw new Error("Aucun texte lisible n’a été trouvé dans ce PDF.");
  }

  return text;
}
