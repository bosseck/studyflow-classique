"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { ButtonLink } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { listDocuments } from "@/lib/store";
import type { StudyDocument } from "@/lib/types";

export default function RevisionPage() {
  const [documents, setDocuments] = useState<StudyDocument[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    listDocuments()
      .then((items) => {
        if (active) {
          setDocuments(items.filter((item) => item.status === "ready"));
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <AppShell>
      <section className="mx-auto w-full max-w-6xl px-6 py-10 sm:px-8">
        <div className="mb-8 flex flex-col gap-3">
          <p className="text-sm font-medium text-brand">Révision active</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Réviser mes cours</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Relis une fiche, puis enchaîne avec le quiz pour vérifier ce qui est vraiment acquis.
          </p>
        </div>

        {loading ? <p className="text-sm text-muted-foreground">Chargement de tes cours…</p> : null}
        {!loading && !documents.length ? (
          <div className="panel flex flex-col items-start gap-4 p-8">
            <span className="tint-card flex h-12 w-12 items-center justify-center rounded-2xl text-brand">
              <Icon name="quiz" className="h-6 w-6" />
            </span>
            <div>
              <h2 className="text-lg font-semibold">Aucun cours à réviser</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Importe un PDF pour créer ta première fiche et ton premier quiz.
              </p>
            </div>
            <ButtonLink href="/import">Importer un cours</ButtonLink>
          </div>
        ) : null}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {documents.map((document) => {
            const best = document.attempts.reduce(
              (maximum, attempt) => Math.max(maximum, attempt.score),
              0,
            );
            return (
              <article key={document.id} className="panel flex flex-col gap-4 p-6">
                <span className="tint-card flex h-11 w-11 items-center justify-center rounded-xl text-brand">
                  <Icon name="book" className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="line-clamp-2 text-lg font-semibold">{document.title}</h2>
                  <p className="mt-1 text-xs text-muted-foreground">{formatDate(document.createdAt)}</p>
                </div>
                <p className="text-sm text-muted-foreground">
                  {document.content.sections.length} sections · {document.content.flashcards.length} cartes ·{" "}
                  {document.content.quiz.questions.length} questions
                </p>
                {document.attempts.length ? (
                  <p className="text-xs text-success">Meilleur score : {best}/{document.content.quiz.questions.length}</p>
                ) : (
                  <p className="text-xs text-muted-foreground">Pas encore de quiz joué.</p>
                )}
                <div className="mt-auto flex flex-wrap gap-2">
                  <ButtonLink href={`/quiz/${document.id}`}>Lancer le quiz</ButtonLink>
                  <ButtonLink href={`/documents/${document.id}`} variant="secondary">
                    Voir la fiche
                  </ButtonLink>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </AppShell>
  );
}
