import { z } from "zod";
import { generateSpeech } from "@/lib/ai/tts";
import { readableAiError } from "@/lib/pdf";
import { buildPodcastScript } from "@/lib/podcast-script";

export const maxDuration = 60;

const podcastRequestSchema = z.object({
  title: z.string().min(1).max(200),
  sections: z
    .array(
      z.object({
        heading: z.string().min(1).max(200),
        points: z.array(z.string().min(1).max(1000)).min(1).max(30),
      }),
    )
    .min(1)
    .max(30),
  keyTerms: z
    .array(
      z.object({
        term: z.string().min(1).max(200),
        definition: z.string().min(1).max(1000),
      }),
    )
    .max(40)
    .default([]),
});

export async function POST(request: Request) {
  let script = "";

  try {
    const body: unknown = await request.json();
    const parsed = podcastRequestSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: "Les données du document sont invalides." },
        { status: 400 },
      );
    }

    script = buildPodcastScript(parsed.data);
    const speech = await generateSpeech(script);

    return new Response(new Uint8Array(speech.audio), {
      status: 200,
      headers: {
        "Content-Type": speech.contentType,
        "Content-Length": String(speech.audio.byteLength),
        "Cache-Control": "no-store",
        "X-Audio-Chunks": String(speech.chunkCount),
        "X-Script-Length": String(script.length),
      },
    });
  } catch (error) {
    console.error("TTS serveur indisponible, repli navigateur", error);
    const reason = readableAiError(error);
    if (script) {
      return Response.json(
        { fallback: true, reason, script },
        {
          status: 200,
          headers: { "Cache-Control": "no-store" },
        },
      );
    }
    return Response.json({ error: reason }, { status: 500 });
  }
}
