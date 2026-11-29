"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { listDocuments } from "@/lib/store";
import type { StudyDocument } from "@/lib/types";

export default function StatistiquesPage() {
  const [documents, setDocuments] = useState<StudyDocument[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    listDocuments()
      .then((items) => {
        if (active) {
          setDocuments(items);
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

  const attempts = documents.flatMap((document) => document.attempts);
  const totalScore = attempts.reduce((total, attempt) => total + attempt.score, 0);
  const totalQuestions = attempts.reduce((total, attempt) => total + attempt.total, 0);
  const average = totalQuestions ? Math.round((totalScore / totalQuestions) * 100) : 0;
  const minutes = Math.round(attempts.reduce((total, attempt) => total + attempt.durationSeconds, 0) / 60);
  const stats = [
    { label: "Documents", value: documents.length, icon: "file" as const },
    { label: "Quiz joués", value: attempts.length, icon: "quiz" as const },
    { label: "Score moyen", value: `${average}%`, icon: "chart" as const },
    { label: "Temps de révision", value: `${minutes} min`, icon: "clock" as const },
  ];

  return (
    <AppShell>
      <section className="mx-auto w-full max-w-6xl px-6 py-10 sm:px-8">
        <div className="mb-8 flex flex-col gap-3">
          <p className="text-sm font-medium text-brand">Progression</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Statistiques</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Un aperçu simple de ton activité locale, sans compte et sans synchronisation.
          </p>
        </div>

        {loading ? <p className="text-sm text-muted-foreground">Chargement des statistiques…</p> : null}
        {!loading && !documents.length ? (
          <div className="panel flex flex-col items-start gap-4 p-8">
            <span className="tint-card flex h-12 w-12 items-center justify-center rounded-2xl text-brand">
              <Icon name="chart" className="h-6 w-6" />
            </span>
            <div>
              <h2 className="text-lg font-semibold">Aucune donnée pour le moment</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                importe un cours et joue un quiz pour voir ta progression apparaître ici.
              </p>
            </div>
            <ButtonLink href="/import">Commencer</ButtonLink>
          </div>
        ) : null}

        {!loading && documents.length ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {stats.map((stat) => (
                <article key={stat.label} className="panel flex flex-col gap-4 p-6">
                  <span className="tint-card flex h-10 w-10 items-center justify-center rounded-xl text-brand">
                    <Icon name={stat.icon} className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-2xl font-semibold">{stat.value}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{stat.label}</p>
                  </div>
                </article>
              ))}
            </div>

            <section className="panel mt-6 p-6">
              <h2 className="text-lg font-semibold">Derniers quiz</h2>
              {attempts.length ? (
                <ul className="mt-4 flex flex-col gap-2">
                  {attempts.slice(0, 8).map((attempt) => {
                    const document = documents.find((item) => item.attempts.some((entry) => entry.id === attempt.id));
                    return (
                      <li
                        key={attempt.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-secondary/40 px-4 py-3"
                      >
                        <span className="text-sm font-medium">{document?.title ?? "Quiz"}</span>
                        <span className="text-xs text-muted-foreground">
                          {attempt.score}/{attempt.total} · {attempt.durationSeconds} s
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-muted-foreground">
                  Aucun quiz joué. Lance un quiz depuis la bibliothèque ou la page Révision.
                </p>
              )}
            </section>
          </>
        ) : null}
      </section>
    </AppShell>
  );
}
