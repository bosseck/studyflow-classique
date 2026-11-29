import { generateStudyContent } from "@/lib/ai/generate";
import { readableAiError } from "@/lib/pdf";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      title?: unknown;
      text?: unknown;
      detailLevel?: unknown;
    };
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const text = typeof body.text === "string" ? body.text.trim() : "";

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
    });

    return Response.json({ content });
  } catch (error) {
    console.error("Génération des révisions impossible", error);
    return Response.json({ error: readableAiError(error) }, { status: 500 });
  }
}
