"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { Button, ButtonLink } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { getDocument, putDocument } from "@/lib/store";
import type { StudyDocument } from "@/lib/types";

export default function QuizPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [document, setDocument] = useState<StudyDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | null>>({});
  const [finished, setFinished] = useState(false);
  const [startedAt, setStartedAt] = useState(0);

  useEffect(() => {
    let active = true;
    getDocument(id)
      .then((found) => {
        if (active) {
          setDocument(found);
          setLoading(false);
          setStartedAt(Date.now());
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Quiz introuvable.");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <main id="main" className="flex flex-1 flex-col">
        <AppHeader />
        <div className="mx-auto w-full max-w-3xl px-6 py-16">
          <div className="shimmer h-10 rounded-xl" />
          <div className="shimmer mt-6 h-64 rounded-3xl" />
        </div>
      </main>
    );
  }

  if (!document) {
    return (
      <main id="main" className="flex flex-1 flex-col">
        <AppHeader />
        <div className="mx-auto w-full max-w-3xl px-6 py-16">
          <h1 className="text-2xl font-semibold">Quiz introuvable</h1>
          <p className="mt-2 text-muted">{error || "Le document associé n’existe plus."}</p>
          <div className="mt-6">
            <ButtonLink href="/library">Retour à la bibliothèque</ButtonLink>
          </div>
        </div>
      </main>
    );
  }

  const questions = document.content.quiz.questions;
  const current = questions[index];
  const selected = current ? answers[current.prompt] : undefined;
  const isAnswered = selected !== undefined;
  const isCorrect = selected === current?.correctOptionId;
  const score = questions.reduce(
    (total, question) => total + (answers[question.prompt] === question.correctOptionId ? 1 : 0),
    0,
  );

  function choose(optionId: string) {
    if (!current || isAnswered) {
      return;
    }
    setAnswers((existing) => ({ ...existing, [current.prompt]: optionId }));
  }

  function skip() {
    if (!current || isAnswered) {
      return;
    }
    setAnswers((existing) => ({ ...existing, [current.prompt]: null }));
  }

  async function finish() {
    if (!document) {
      return;
    }
    const attempt = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      score,
      total: questions.length,
      durationSeconds: Math.max(1, Math.round((Date.now() - startedAt) / 1000)),
      answers,
    };
    const updated = {
      ...document,
      attempts: [attempt, ...document.attempts].slice(0, 50),
    };
    setDocument(updated);
    setFinished(true);
    try {
      await putDocument(updated);
    } catch {
      setError("Le résultat n’a pas pu être enregistré.");
    }
  }

  function restart() {
    setAnswers({});
    setIndex(0);
    setFinished(false);
    setStartedAt(Date.now());
  }

  return (
    <main id="main" className="flex flex-1 flex-col">
      <AppHeader />
      <section className="mx-auto w-full max-w-3xl px-6 py-12">
        <div className="mb-8 flex flex-col gap-2">
          <Link href={`/documents/${id}`} className="text-sm text-brand hover:underline">
            ← Retour au document
          </Link>
          <p className="text-sm font-medium text-brand">{document.content.quiz.title}</p>
          <h1 className="text-3xl font-semibold sm:text-4xl">Quiz de révision</h1>
          <p className="text-muted">{questions.length} questions · correction immédiate</p>
        </div>

        {error ? <p role="alert" className="mb-4 text-sm text-danger">{error}</p> : null}

        {!finished && current ? (
          <div className="glass-panel flex flex-col gap-6 rounded-3xl p-6 sm:p-8">
            <div className="flex items-center justify-between text-sm text-muted">
              <span>
                Question {index + 1} sur {questions.length}
              </span>
              <span aria-live="polite">{Object.keys(answers).length} répondue(s)</span>
            </div>
            <h2 className="text-xl font-medium">{current.prompt}</h2>
            <div className="flex flex-col gap-3">
              {current.options.map((option) => {
                const isSelected = selected === option.id;
                const showCorrect = isAnswered && option.id === current.correctOptionId;
                const showWrong = isAnswered && isSelected && !isCorrect;
                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => choose(option.id)}
                    className={`rounded-2xl border px-4 py-3 text-left text-sm transition-colors ${
                      showCorrect
                        ? "border-success text-success"
                        : showWrong
                          ? "border-danger text-danger"
                          : "border-border bg-surface hover:border-brand"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
            {isAnswered ? (
              <p
                role="status"
                className={`text-sm ${isCorrect ? "text-success" : selected === null ? "text-muted" : "text-danger"}`}
              >
                {isCorrect
                  ? "Bonne réponse."
                  : selected === null
                    ? "Question passée."
                    : "Réponse incorrecte."}
                {current.explanation ? ` ${current.explanation}` : ""}
              </p>
            ) : null}
            <div className="flex flex-wrap gap-3">
              {!isAnswered ? (
                <Button type="button" variant="secondary" onClick={skip}>
                  Passer
                </Button>
              ) : null}
              {index < questions.length - 1 ? (
                <Button
                  type="button"
                  onClick={() => setIndex((value) => value + 1)}
                  disabled={!isAnswered}
                >
                  Question suivante
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={() => void finish()}
                  disabled={!isAnswered}
                >
                  Terminer le quiz
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="glass-panel flex flex-col gap-5 rounded-3xl p-6 sm:p-8">
            <p className="text-sm font-medium text-brand">Résultat</p>
            <h2 className="text-3xl font-semibold">
              {score} / {questions.length}
            </h2>
            <p className="text-muted">
              {score === questions.length
                ? "Parfait, tu maîtrises ce chapitre."
                : "Relis la fiche puis retente ce quiz autant de fois que nécessaire."}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button type="button" onClick={restart}>
                Refaire le quiz
              </Button>
              <ButtonLink href={`/documents/${id}`} variant="secondary">
                Revoir la fiche
              </ButtonLink>
            </div>
          </div>
        )}

        {document.attempts.length ? (
          <section className="mt-8 flex flex-col gap-3">
            <h2 className="text-lg font-semibold">Historique</h2>
            <ul className="flex flex-col gap-2 text-sm text-muted">
              {document.attempts.map((attempt) => (
                <li key={attempt.id} className="rounded-xl border border-border bg-surface px-4 py-3">
                  {formatDate(attempt.date)} — {attempt.score}/{attempt.total} en {attempt.durationSeconds} s
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </section>
    </main>
  );
}
