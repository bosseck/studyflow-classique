"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { PodcastPanel } from "@/components/podcast-panel";
import { Button, ButtonLink } from "@/components/ui/button";
import { formatBytes, formatDate } from "@/lib/format";
import { readJson } from "@/lib/http";
import { getDocument, putDocument } from "@/lib/store";
import type { StudyDocument } from "@/lib/types";

export default function DocumentPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [document, setDocument] = useState<StudyDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [regenerating, setRegenerating] = useState(false);
  const [showText, setShowText] = useState(false);

  useEffect(() => {
    let active = true;
    getDocument(id)
      .then((found) => {
        if (active) {
          setDocument(found);
          setLoading(false);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Document introuvable.");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [id]);

  async function saveNotes(value: string) {
    if (!document) {
      return;
    }
    const updated = { ...document, notes: value };
    setDocument(updated);
    try {
      await putDocument(updated);
    } catch {
      setError("Les notes n’ont pas pu être enregistrées.");
    }
  }

  async function regenerate(detailLevel: "concise" | "detailed") {
    if (!document) {
      return;
    }
    setRegenerating(true);
    setError("");
    try {
      const response = await fetch("/api/regenerate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: document.title,
          text: document.text,
          detailLevel,
        }),
      });
      const payload = await readJson<{
        content?: StudyDocument["content"];
        error?: string;
      }>(response);
      if (!response.ok || !payload.content) {
        throw new Error(payload.error ?? "La régénération a échoué.");
      }
      const updated = { ...document, content: payload.content };
      setDocument(updated);
      await putDocument(updated);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "La régénération a échoué.");
    } finally {
      setRegenerating(false);
    }
  }

  if (loading) {
    return (
      <main id="main" className="flex flex-1 flex-col">
        <AppHeader />
        <div className="mx-auto w-full max-w-6xl px-6 py-16">
          <div className="shimmer h-10 w-2/3 rounded-xl" />
          <div className="shimmer mt-6 h-40 rounded-3xl" />
        </div>
      </main>
    );
  }

  if (!document) {
    return (
      <main id="main" className="flex flex-1 flex-col">
        <AppHeader />
        <div className="mx-auto w-full max-w-3xl px-6 py-16">
          <h1 className="text-2xl font-semibold">Document introuvable</h1>
          <p className="mt-2 text-muted">{error || "Il a peut-être été supprimé."}</p>
          <div className="mt-6">
            <ButtonLink href="/library">Retour à la bibliothèque</ButtonLink>
          </div>
        </div>
      </main>
    );
  }

  const content = document.content;

  return (
    <main id="main" className="flex flex-1 flex-col">
      <AppHeader />
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-12">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2 text-xs text-muted">
            <Link href="/library" className="hover:text-brand">
              Bibliothèque
            </Link>
            <span>/</span>
            <span>{formatDate(document.createdAt)}</span>
            <span>/</span>
            <span>{formatBytes(document.size)}</span>
          </div>
          <h1 className="text-3xl font-semibold sm:text-4xl">{document.title}</h1>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={`/quiz/${document.id}`}>Lancer le quiz</ButtonLink>
            <Button
              type="button"
              variant="secondary"
              onClick={() => void regenerate("concise")}
              disabled={regenerating}
            >
              {regenerating ? "Régénération…" : "Régénérer en version courte"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => void regenerate("detailed")}
              disabled={regenerating}
            >
              Régénérer en version détaillée
            </Button>
          </div>
        </div>

        {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}

        <section className="glass-panel flex flex-col gap-6 rounded-3xl p-6 sm:p-8">
          <div>
            <p className="text-sm font-medium text-brand">Fiche de révision</p>
            <h2 className="mt-1 text-2xl font-semibold">{content.title}</h2>
          </div>
          {content.sections.map((section) => (
            <article key={section.heading} className="flex flex-col gap-2">
              <h3 className="text-lg font-medium">{section.heading}</h3>
              <ul className="flex list-disc flex-col gap-1 pl-5 text-sm leading-relaxed text-muted">
                {section.points.map((point, index) => (
                  <li key={`${section.heading}-${index}`}>{point}</li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        <section className="glass-panel flex flex-col gap-4 rounded-3xl p-6 sm:p-8">
          <h2 className="text-xl font-semibold">Questions / réponses</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {content.flashcards.map((card, index) => {
              const key = `${index}`;
              const isRevealed = Boolean(revealed[key]);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setRevealed((current) => ({ ...current, [key]: !current[key] }))}
                  className="flex min-h-28 flex-col items-start gap-3 rounded-2xl border border-border bg-surface p-4 text-left transition-colors hover:border-brand"
                >
                  <span className="text-sm font-medium">{card.front}</span>
                  <span className={`text-sm text-muted ${isRevealed ? "" : "blur-sm select-none"}`}>
                    {card.back}
                  </span>
                  <span className="mt-auto text-xs text-brand">
                    {isRevealed ? "Réponse affichée" : "Cliquer pour révéler"}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {content.keyTerms.length ? (
          <section className="glass-panel flex flex-col gap-4 rounded-3xl p-6 sm:p-8">
            <h2 className="text-xl font-semibold">Lexique</h2>
            <dl className="grid gap-3 sm:grid-cols-2">
              {content.keyTerms.map((term) => (
                <div key={term.term} className="rounded-2xl border border-border bg-surface p-4">
                  <dt className="text-sm font-medium">{term.term}</dt>
                  <dd className="mt-1 text-sm text-muted">{term.definition}</dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}

        <PodcastPanel document={document} />

        <section className="glass-panel flex flex-col gap-4 rounded-3xl p-6 sm:p-8">
          <h2 className="text-xl font-semibold">Mes notes</h2>
          <textarea
            defaultValue={document.notes}
            onBlur={(event) => void saveNotes(event.target.value)}
            rows={6}
            placeholder="Écris ici ce que tu veux retenir…"
            className="w-full rounded-2xl border border-border bg-surface p-4 text-sm placeholder:text-muted"
          />
          <p className="text-xs text-muted">Enregistrement automatique quand tu quittes le champ.</p>
        </section>

        <section className="flex flex-col gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setShowText((current) => !current)}
            className="w-fit"
          >
            {showText ? "Masquer le texte extrait" : "Voir le texte extrait"}
          </Button>
          {showText ? (
            <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-2xl border border-border bg-surface p-4 text-xs leading-relaxed text-muted">
              {document.text}
            </pre>
          ) : null}
        </section>
      </section>
    </main>
  );
}
