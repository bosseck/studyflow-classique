import { readableAiError } from "@/lib/pdf";
import { summarizeChunk } from "@/lib/ai/summarize";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      title?: unknown;
      text?: unknown;
      part?: { index?: unknown; total?: unknown };
    };
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const text = typeof body.text === "string" ? body.text.trim() : "";
    const partIndex = Number(body.part?.index);
    const partTotal = Number(body.part?.total);

    if (
      !title ||
      text.length < 100 ||
      !Number.isInteger(partIndex) ||
      !Number.isInteger(partTotal) ||
      partIndex < 1 ||
      partTotal < partIndex
    ) {
      return Response.json({ error: "Partie de document invalide." }, { status: 400 });
    }

    const summary = await summarizeChunk({
      title,
      text,
      part: { index: partIndex, total: partTotal },
    });

    return Response.json({ summary });
  } catch (error) {
    console.error("Synthèse de partie impossible", error);
    return Response.json({ error: readableAiError(error) }, { status: 500 });
  }
}
