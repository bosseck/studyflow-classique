"use client";

import { useEffect, useState } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { ButtonLink } from "@/components/ui/button";
import { formatBytes, formatDate } from "@/lib/format";
import { deleteDocument, listDocuments } from "@/lib/store";
import type { StudyDocument } from "@/lib/types";

export default function LibraryPage() {
  const [documents, setDocuments] = useState<StudyDocument[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    listDocuments()
      .then((items) => {
        if (active) {
          setDocuments(items);
          setLoading(false);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Bibliothèque indisponible.");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  async function remove(id: string) {
    await deleteDocument(id);
    setDocuments((current) => current.filter((item) => item.id !== id));
  }

  const visible = documents.filter((document) =>
    `${document.title} ${document.filename}`.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <main id="main" className="flex flex-1 flex-col">
      <AppHeader />
      <section className="mx-auto w-full max-w-6xl px-6 py-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-brand">Ton espace local</p>
            <h1 className="text-3xl font-semibold sm:text-4xl">Bibliothèque</h1>
            <p className="text-muted">
              {documents.length} document{documents.length > 1 ? "s" : ""} enregistré
              {documents.length > 1 ? "s" : ""} dans ce navigateur.
            </p>
          </div>
          <ButtonLink href="/import">Importer un PDF</ButtonLink>
        </div>

        <label className="mb-6 flex max-w-md flex-col gap-2">
          <span className="text-sm font-medium">Rechercher</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Titre ou nom de fichier"
            className="rounded-xl border border-border bg-surface px-4 py-3 text-sm placeholder:text-muted"
          />
        </label>

        {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
        {loading ? <p className="text-sm text-muted">Chargement de la bibliothèque…</p> : null}
        {!loading && !visible.length ? (
          <div className="glass-panel flex flex-col items-start gap-4 rounded-3xl p-8">
            <h2 className="text-lg font-semibold">Aucun document pour le moment</h2>
            <p className="text-sm text-muted">
              Importe un PDF pour créer ta première fiche, ton premier quiz et ton premier podcast.
            </p>
            <ButtonLink href="/import">Commencer</ButtonLink>
          </div>
        ) : null}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((document) => (
            <article key={document.id} className="glass-panel flex flex-col gap-4 rounded-3xl p-6">
              <div className="flex flex-col gap-1">
                <h2 className="line-clamp-2 text-lg font-semibold">{document.title}</h2>
                <p className="text-xs text-muted">{formatDate(document.createdAt)}</p>
              </div>
              <p className="text-sm text-muted">
                {document.content.sections.length} sections · {document.content.flashcards.length} cartes · {document.content.quiz.questions.length} questions
              </p>
              <p className="text-xs text-muted">
                {document.filename} · {formatBytes(document.size)}
              </p>
              <div className="mt-auto flex flex-wrap gap-2">
                <ButtonLink href={`/documents/${document.id}`}>Ouvrir</ButtonLink>
                <ButtonLink href={`/quiz/${document.id}`} variant="secondary">
                  Quiz
                </ButtonLink>
                <button
                  type="button"
                  onClick={() => void remove(document.id)}
                  className="rounded-xl border border-border px-4 py-2.5 text-sm text-muted hover:text-danger"
                >
                  Supprimer
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
