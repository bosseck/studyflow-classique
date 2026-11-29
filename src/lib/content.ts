import type { GeneratedContent } from "@/lib/ai/schemas";
import type { ChunkSummary } from "@/lib/ai/summary-schema";

export const CONTENT_LIMITS = {
  sections: 30,
  keyTerms: 40,
  flashcards: 60,
  questions: 30,
} as const;

function normalizeKey(value: string) {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

function uniqueBy<T>(values: T[], key: (value: T) => string, limit: number) {
  const seen = new Set<string>();
  const result: T[] = [];

  for (const value of values) {
    const normalized = key(value);
    if (!normalized || seen.has(normalized)) {
      continue;
    }
    seen.add(normalized);
    result.push(value);
    if (result.length >= limit) {
      break;
    }
  }

  return result;
}

export function mergeGeneratedContent(results: GeneratedContent[], title: string): GeneratedContent {
  const parts = results.filter((part): part is GeneratedContent => Boolean(part));
  const finalTitle = title.trim() || parts[0]?.title || "Document";

  const sections = uniqueBy(
    parts.flatMap((part) => part.sections),
    (section) => normalizeKey(section.heading),
    CONTENT_LIMITS.sections,
  );
  const keyTerms = uniqueBy(
    parts.flatMap((part) => part.keyTerms),
    (term) => normalizeKey(term.term),
    CONTENT_LIMITS.keyTerms,
  );
  const flashcards = uniqueBy(
    parts.flatMap((part) => part.flashcards),
    (card) => normalizeKey(card.front),
    CONTENT_LIMITS.flashcards,
  );
  const questions = uniqueBy(
    parts.flatMap((part) => part.quiz.questions),
    (question) => normalizeKey(question.prompt),
    CONTENT_LIMITS.questions,
  );

  return {
    title: finalTitle,
    sections: sections.length
      ? sections
      : [{ heading: "Points clés", points: ["Aucun point clé n’a pu être généré."] }],
    keyTerms,
    flashcards: flashcards.length
      ? flashcards
      : [{ front: "Quel est le sujet principal ?", back: finalTitle }],
    quiz: {
      title: parts[0]?.quiz.title || `Quiz — ${finalTitle}`,
      questions: questions.length
        ? questions
        : [
            {
              prompt: `Que contient ${finalTitle} ?`,
              options: [
                { id: "a", label: "Un support de révision" },
                { id: "b", label: "Un document vide" },
              ],
              correctOptionId: "a",
              explanation: "Le document a été importé sans contenu généré exploitable.",
            },
          ],
    },
  };
}

export function buildSummaryText(summaries: ChunkSummary[], title: string) {
  const lines = [`Titre du document : ${title}`, "Synthèse des parties du document :"];

  summaries.forEach((summary, index) => {
    if (!summary) {
      return;
    }
    lines.push(`Partie ${index + 1} :`);
    summary.sections.forEach((section) => {
      lines.push(`- ${section.heading} : ${section.points.join(" ; ")}`);
    });
    summary.keyTerms.forEach((term) => {
      lines.push(`Terme clé : ${term.term} — ${term.definition}`);
    });
  });

  return lines.join("\n");
}
