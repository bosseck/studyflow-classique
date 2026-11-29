import { PDFDocument, StandardFonts } from "pdf-lib";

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
    "Ce document de test permet de valider l import PDF, la fiche, le quiz et le podcast audio.",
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

async function checkImport() {
  const bytes = await makePdf();
  const formData = new FormData();
  formData.set("title", "Droit constitutionnel - smoke test");
  formData.set("detailLevel", "concise");
  formData.append(
    "file",
    new Blob([bytes], { type: "application/pdf" }),
    "cours-constitutionnel.pdf",
  );

  const response = await fetch(`${baseUrl}/api/import`, {
    method: "POST",
    body: formData,
  });
  const payload = await response.json();
  assert(response.ok, `Import échoué: ${payload.error ?? response.status}`);
  const document = payload.document;
  assert(document?.id, "Aucun identifiant de document renvoyé");
  assert(document.content.sections.length > 0, "Aucune section générée");
  assert(document.content.flashcards.length >= 3, "Trop peu de cartes générées");
  assert(document.content.quiz.questions.length > 0, "Aucune question générée");
  console.log(
    `OK  import: ${document.content.sections.length} sections, ${document.content.flashcards.length} cartes, ${document.content.quiz.questions.length} questions`,
  );
  return document.content;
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
    const payload = await response.json();
    assert(response.ok, `Podcast échoué: ${payload.error ?? response.status}`);
    assert(payload.fallback === true, "Repli navigateur attendu");
    assert(payload.script?.length > 100, "Script de repli vide");
    console.log(
      `OK  podcast: repli navigateur actif, script de ${payload.script.length} caractères`,
    );
    return;
  }

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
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
  const content = await checkImport();
  await checkPodcast(content);
  console.log("Smoke test terminé avec succès.");
}

main().catch((error) => {
  console.error("Smoke test échoué:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
