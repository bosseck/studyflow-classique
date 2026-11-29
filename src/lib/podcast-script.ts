import type { GeneratedContent } from "@/lib/ai/schemas";

export const MAX_SCRIPT_CHARACTERS = 4_000;

export function buildPodcastScript(input: {
  title: string;
  sections: GeneratedContent["sections"];
  keyTerms?: GeneratedContent["keyTerms"];
}) {
  const intro = `Révision audio : ${input.title}. `;
  const body = input.sections
    .map((section) => `${section.heading}. ${section.points.join(". ")}.`)
    .join(" ");
  const terms = (input.keyTerms ?? [])
    .map((term) => `${term.term} : ${term.definition}.`)
    .join(" ");
  const script = `${intro}${body} ${terms}`.replace(/\s+/g, " ").trim();

  if (script.length <= MAX_SCRIPT_CHARACTERS) {
    return script;
  }

  const clipped = script.slice(0, MAX_SCRIPT_CHARACTERS);
  const lastStop = Math.max(
    clipped.lastIndexOf(". "),
    clipped.lastIndexOf("! "),
    clipped.lastIndexOf("? "),
  );
  return lastStop > MAX_SCRIPT_CHARACTERS * 0.6
    ? clipped.slice(0, lastStop + 1)
    : clipped;
}
