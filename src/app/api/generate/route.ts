import { generateStudyContent } from "@/lib/ai/generate";
import { readableAiError } from "@/lib/pdf";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      title?: unknown;
      text?: unknown;
      detailLevel?: unknown;
      part?: { index?: unknown; total?: unknown };
    };
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const text = typeof body.text === "string" ? body.text.trim() : "";
    const partIndex = Number(body.part?.index);
    const partTotal = Number(body.part?.total);
    const part =
      Number.isInteger(partIndex) &&
      Number.isInteger(partTotal) &&
      partIndex >= 1 &&
      partTotal >= partIndex
        ? { index: partIndex, total: partTotal }
        : undefined;

    if (!title || text.length < 100) {
      return Response.json(
        { error: "Le texte du document est introuvable ou illisible." },
        { status: 400 },
      );
    }

    const content = await generateStudyContent({
      title,
      text,
      detailLevel: body.detailLevel === "detailed" ? "detailed" : "concise",
      ...(part ? { part } : {}),
    });

    return Response.json({ content });
  } catch (error) {
    console.error("Génération des révisions impossible", error);
    return Response.json({ error: readableAiError(error) }, { status: 500 });
  }
}
