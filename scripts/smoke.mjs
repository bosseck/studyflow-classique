import { PDFDocument, StandardFonts } from "pdf-lib";
import { extractText, getDocumentProxy } from "unpdf";

const baseUrl = process.env.SMOKE_BASE_URL ?? "http://127.0.0.1:3100";

async function makePdf() {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const lines = Array.from(
    { length: 380 },
    (_, index) =>
      `Paragraphe ${index} : le droit constitutionnel organise les pouvoirs publics et garantit les libertes fondamentales de facon claire.`,
  );

  let page = pdf.addPage([595, 842]);
  let y = 790;
  for (const line of lines) {
    if (y < 60) {
      page = pdf.addPage([595, 842]);
      y = 790;
    }
    page.drawText(line.slice(0, 110), { x: 30, y, size: 8, font });
    y -= 12;
  }

  return { bytes: await pdf.save(), text: lines.join("\n") };
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function readJson(response) {
  const raw = await response.text();
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error(`Réponse non JSON (${response.status}) : ${raw.slice(0, 180)}`);
  }
}

async function checkProxy() {
  const anonymous = await fetch(`${baseUrl}/`, { redirect: "manual" });
  assert(anonymous.status === 307, `Redirection serveur attendue, reçu ${anonymous.status}`);
  const location = anonymous.headers.get("location") ?? "";
  assert(location.includes("/onboarding"), "La redirection doit pointer vers /onboarding");

  const profile = Buffer.from(
    JSON.stringify({
      name: "Justin",
      level: "L3",
      subject: "Droit",
      goal: "Examen",
      subjects: ["Droit"],
    }),
  ).toString("base64url");
  const authenticated = await fetch(`${baseUrl}/`, {
    headers: { cookie: `sf_classique_profile=${profile}` },
    redirect: "manual",
  });
  assert(authenticated.status === 200, `Accueil attendu, reçu ${authenticated.status}`);
  console.log("OK  proxy: redirection serveur et cookie profil");
}

async function extractTextFromPdf(bytes) {
  const pdf = await getDocumentProxy(new Uint8Array(bytes), { maxImageSize: 16_777_216 });
  const result = await extractText(pdf, { mergePages: true });
  const text = String(result.text ?? "").replace(/\u0000/g, " ").trim();
  assert(text.length >= 100, `Texte PDF trop court: ${text.length} caractères`);
  return text;
}

function splitIntoChunks(text, chunkSize = 18_000, overlap = 600) {
  const chunks = [];
  let start = 0;
  while (start < text.length) {
    let end = Math.min(start + chunkSize, text.length);
    if (end < text.length) {
      const space = text.lastIndexOf(" ", end);
      if (space > start + Math.floor(chunkSize / 2)) {
        end = space;
      }
    }
    chunks.push(text.slice(start, end).trim());
    if (end >= text.length) {
      break;
    }
    start = Math.max(end - overlap, start + 1);
  }
  return chunks;
}

async function checkGeneration() {
  const { bytes } = await makePdf();
  const text = await extractTextFromPdf(bytes);
  assert(text.length > 36_000, `Document de test trop court: ${text.length} caractères`);

  const chunks = splitIntoChunks(text);
  assert(chunks.length >= 2, `Le document doit être découpé, reçu ${chunks.length} partie(s)`);

  const title = "Droit constitutionnel - smoke test long";
  const summaries = [];

  for (const [index, chunk] of chunks.entries()) {
    const response = await fetch(`${baseUrl}/api/summarize`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        text: chunk,
        part: { index: index + 1, total: chunks.length },
      }),
    });
    const payload = await readJson(response);
    assert(
      response.ok,
      `Synthèse partie ${index + 1}/${chunks.length} échouée: ${payload.error ?? response.status}`,
    );
    assert(payload.summary?.sections.length > 0, `Aucune section synthétisée pour la partie ${index + 1}`);
    summaries.push(payload.summary);
  }

  const summaryLines = [`Titre du document : ${title}`, "Synthèse des parties du document :"];
  summaries.forEach((summary, index) => {
    summaryLines.push(`Partie ${index + 1} :`);
    summary.sections.forEach((section) => {
      summaryLines.push(`- ${section.heading} : ${section.points.join(" ; ")}`);
    });
    summary.keyTerms.forEach((term) => {
      summaryLines.push(`Terme clé : ${term.term} — ${term.definition}`);
    });
  });

  const finalResponse = await fetch(`${baseUrl}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, text: summaryLines.join("\n"), detailLevel: "concise" }),
  });
  const finalPayload = await readJson(finalResponse);
  assert(finalResponse.ok, `Génération finale échouée: ${finalPayload.error ?? finalResponse.status}`);

  const content = finalPayload.content;
  assert(content?.sections.length > 0, "Aucune section générée");
  assert(content.flashcards.length >= 3, "Trop peu de cartes générées");
  assert(content.quiz.questions.length > 0, "Aucune question générée");

  console.log(
    `OK  génération longue: ${chunks.length} parties synthétisées, ${content.sections.length} sections, ${content.flashcards.length} cartes, ${content.quiz.questions.length} questions`,
  );
  return content;
}

async function checkPodcast(content) {
  const response = await fetch(`${baseUrl}/api/podcast`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: content.title,
      sections: content.sections,
      keyTerms: content.keyTerms,
    }),
  });

  const type = response.headers.get("content-type") ?? "";
  if (type.includes("application/json")) {
    const payload = await readJson(response);
    assert(response.ok, `Podcast échoué: ${payload.error ?? response.status}`);
    assert(payload.fallback === true, "Repli navigateur attendu");
    assert(payload.script?.length > 100, "Script de repli vide");
    console.log(
      `OK  podcast: repli navigateur actif, script de ${payload.script.length} caractères`,
    );
    return;
  }

  if (!response.ok) {
    const payload = await readJson(response);
    throw new Error(`Podcast échoué: ${payload.error ?? response.status}`);
  }

  const bytes = new Uint8Array(await response.arrayBuffer());
  assert(type.includes("audio/"), `Type audio inattendu: ${type}`);
  assert(bytes.byteLength > 44, "Audio vide ou invalide");
  console.log(
    `OK  podcast: ${bytes.byteLength} octets, ${response.headers.get("x-audio-chunks") ?? "?"} chunks`,
  );
}

async function main() {
  await checkProxy();
  const content = await checkGeneration();
  await checkPodcast(content);
  console.log("Smoke test terminé avec succès.");
}

main().catch((error) => {
  console.error("Smoke test échoué:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
