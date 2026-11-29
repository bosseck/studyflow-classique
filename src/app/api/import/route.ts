import { generateStudyContent } from "@/lib/ai/generate";
import { extractPdfText, readableAiError } from "@/lib/pdf";
import type { StudyDocument } from "@/lib/types";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return Response.json({ error: "Ajoute un fichier PDF." }, { status: 400 });
    }
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      return Response.json({ error: "Le fichier doit être un PDF." }, { status: 400 });
    }
    if (file.size === 0) {
      return Response.json({ error: "Ce fichier PDF est vide." }, { status: 400 });
    }

    const requestedTitle = String(formData.get("title") ?? "").trim();
    const title =
      requestedTitle ||
      file.name.replace(/\.pdf$/i, "").replace(/[-_]+/g, " ").slice(0, 200);
    const detailLevel = formData.get("detailLevel") === "detailed" ? "detailed" : "concise";

    const text = await extractPdfText(await file.arrayBuffer());
    const content = await generateStudyContent({ text, title, detailLevel });
    const document: StudyDocument = {
      id: crypto.randomUUID(),
      title,
      filename: file.name,
      size: file.size,
      createdAt: new Date().toISOString(),
      status: "ready",
      text,
      content,
      notes: "",
      attempts: [],
    };

    return Response.json({ document });
  } catch (error) {
    console.error("Import PDF impossible", error);
    return Response.json({ error: readableAiError(error) }, { status: 500 });
  }
}
