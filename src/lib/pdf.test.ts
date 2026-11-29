import { PDFDocument, StandardFonts } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { extractPdfText } from "@/lib/pdf";

describe("extraction PDF", () => {
  it("extrait le texte d’un PDF généré", async () => {
    const pdf = await PDFDocument.create();
    const page = pdf.addPage([595, 842]);
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const lines = [
      "StudyFlow classique - cours de test",
      "Le droit constitutionnel organise les pouvoirs publics et garantit les libertes.",
      "La constitution est la regle fondamentale de l'Etat.",
      "Le parlement vote la loi et le juge controle sa conformite.",
      "Ce texte sert a verifier que l'extraction PDF fonctionne correctement.",
    ];
    lines.forEach((line, index) => {
      page.drawText(line, { x: 40, y: 780 - index * 28, size: 12, font });
    });

    const bytes = await pdf.save();
    const data = bytes.buffer.slice(
      bytes.byteOffset,
      bytes.byteOffset + bytes.byteLength,
    ) as ArrayBuffer;
    const text = await extractPdfText(data);

    expect(text).toContain("StudyFlow classique");
    expect(text).toContain("constitution");
    expect(text.length).toBeGreaterThan(100);
  });
});
