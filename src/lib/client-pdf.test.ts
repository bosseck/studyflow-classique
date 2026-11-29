import { PDFDocument, StandardFonts } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { extractPdfTextInBrowser } from "@/lib/client-pdf";

describe("extraction PDF navigateur", () => {
  it("extrait le texte d’un fichier PDF généré", async () => {
    const pdf = await PDFDocument.create();
    const page = pdf.addPage([595, 842]);
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const lines = [
      "StudyFlow classique - extraction navigateur",
      "Le droit constitutionnel organise les pouvoirs publics et garantit les libertes.",
      "La constitution est la regle fondamentale de l'Etat.",
      "Le parlement vote la loi et le juge controle sa conformite.",
      "Ce texte sert a verifier que l'extraction cote navigateur fonctionne.",
    ];
    lines.forEach((line, index) => {
      page.drawText(line, { x: 40, y: 780 - index * 28, size: 12, font });
    });

    const bytes = await pdf.save();
    const data = bytes.buffer.slice(
      bytes.byteOffset,
      bytes.byteOffset + bytes.byteLength,
    ) as ArrayBuffer;
    const file = new File([data], "cours.pdf", { type: "application/pdf" });
    const text = await extractPdfTextInBrowser(file);

    expect(text).toContain("extraction navigateur");
    expect(text).toContain("constitution");
    expect(text.length).toBeGreaterThan(100);
  });
});
