import { PDFDocument, StandardFonts } from "pdf-lib";
import { extractText, getDocumentProxy } from "unpdf";

const baseUrl = process.env.SMOKE_BASE_URL ?? "http://127.0.0.1:3100";

async function makePdf() {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595, 842]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const lines = [
    "Cours de droit constitutionnel - support de test",
    "Le droit constitutionnel organise les pouvoirs publics et garantit les libertes fondamentales.",
    "La constitution est la regle supreme de l'Etat et definit les institutions.",
    "Le parlement vote la loi, le gouvernement applique la loi et le juge controle sa conformite.",
    "Le conseil constitutionnel verifie que les lois respectent la constitution.",
    "Les droits fondamentaux protegent la liberte d'expression, d'association et de reunion.",
    "La separation des pouvoirs evite la concentration de l'autorite entre les mains d'une seule institution.",
    "Ce document de test permet de valider l extraction PDF, la fiche, le quiz et le podcast audio.",
  ];
  lines.forEach((line, index) => {
    page.drawText(line, { x: 40, y: 790 - index * 32, size: 11, font });
  });
  return await pdf.save();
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
    JSON.stringify({ level: "L3", subject: "Droit", goal: "Examen" }),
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

async function checkGeneration() {
  const bytes = await makePdf();
  const text = await extractTextFromPdf(bytes);
  const title = "Droit constitutionnel - smoke test";

  const response = await fetch(`${baseUrl}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, text, detailLevel: "concise" }),
  });
  const payload = await readJson(response);
  assert(response.ok, `Génération échouée: ${payload.error ?? response.status}`);
  const content = payload.content;
  assert(content?.title, "Aucun contenu généré renvoyé");
  assert(content.sections.length > 0, "Aucune section générée");
  assert(content.flashcards.length >= 3, "Trop peu de cartes générées");
  assert(content.quiz.questions.length > 0, "Aucune question générée");
  console.log(
    `OK  génération: ${content.sections.length} sections, ${content.flashcards.length} cartes, ${content.quiz.questions.length} questions`,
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
