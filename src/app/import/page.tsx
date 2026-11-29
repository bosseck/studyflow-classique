import type { Metadata } from "next";
import { AppHeader } from "@/components/layout/app-header";
import { ImportForm } from "@/components/import-form";

export const metadata: Metadata = { title: "Importer un PDF" };

export default function ImportPage() {
  return (
    <main id="main" className="flex flex-1 flex-col">
      <AppHeader />
      <section className="mx-auto w-full max-w-6xl px-6 py-12">
        <div className="mb-8 flex flex-col gap-3">
          <p className="text-sm font-medium text-brand">Nouveau document</p>
          <h1 className="text-3xl font-semibold sm:text-4xl">Importer un cours PDF</h1>
          <p className="max-w-2xl text-muted">
            StudyFlow génère automatiquement une fiche de révision, des cartes questions/réponses,
            un quiz corrigé et la base d’un podcast audio. Aucun quota, aucun compte.
          </p>
        </div>
        <div className="glass-panel rounded-3xl p-6 sm:p-8">
          <ImportForm />
        </div>
      </section>
    </main>
  );
}
