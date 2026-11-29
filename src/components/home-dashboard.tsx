"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Icon, type IconName } from "@/components/ui/icon";
import { formatDate } from "@/lib/format";
import { listDocuments } from "@/lib/store";
import type { StudyDocument } from "@/lib/types";

export function HomeDashboard({ subject }: { subject?: string }) {
  const [documents, setDocuments] = useState<StudyDocument[]>([]);
  const [today] = useState(() =>
    new Intl.DateTimeFormat("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(new Date()),
  );

  useEffect(() => {
    let active = true;
    listDocuments()
      .then((items) => {
        if (active) {
          setDocuments(items);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const readyDocuments = documents.filter((document) => document.status === "ready");
  const firstDocument = readyDocuments[0] ?? documents[0];
  const steps: { title: string; detail: string; href: string; icon: IconName; done: boolean }[] = [
    {
      title: "Importe ton premier cours",
      detail: "Ton PDF devient une fiche et un quiz.",
      href: "/import",
      icon: "upload",
      done: documents.length > 0,
    },
    {
      title: "Lis ta première fiche",
      detail: "L’essentiel du cours en quelques minutes.",
      href: firstDocument ? `/documents/${firstDocument.id}` : "/library",
      icon: "book",
      done: readyDocuments.length > 0,
    },
    {
      title: "Joue ton premier quiz",
      detail: "Dix questions pour voir ce qui tient.",
      href: firstDocument ? `/quiz/${firstDocument.id}` : "/revision",
      icon: "quiz",
      done: documents.some((document) => document.attempts.length > 0),
    },
    {
      title: "Reviens demain",
      detail: "Pour commencer ta série de révisions.",
      href: "/statistiques",
      icon: "clock",
      done: false,
    },
  ];
  const completed = steps.filter((step) => step.done).length;

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-6xl px-6 py-10 sm:px-8">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm capitalize text-muted-foreground">{today || "Bienvenue"}</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              Salut, {subject ?? "prêt à réviser ?"}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Ton espace de révision classique, simple et sans limite.
            </p>
          </div>
          <Link href="/import" className="gradient-button flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold">
            Importer un cours
            <Icon name="arrow-right" className="h-4 w-4" />
          </Link>
        </header>

        <section className="panel relative overflow-hidden p-6 sm:p-8">
          <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full bg-brand/10 blur-3xl" />
          <div className="relative grid gap-6 md:grid-cols-[auto_1fr] md:items-center">
            <span className="tint-card flex h-14 w-14 items-center justify-center rounded-2xl text-brand">
              <Icon name="upload" className="h-7 w-7" />
            </span>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="max-w-2xl">
                <h2 className="text-xl font-semibold sm:text-2xl">
                  Bienvenue sur StudyFlow Classique !
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Importe ton premier cours en PDF : une fiche claire et un quiz corrigé en quelques minutes.
                  Aucun compte, aucun paiement, aucune restriction.
                </p>
              </div>
              <Link href="/import" className="gradient-button flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold">
                Commencer
                <Icon name="arrow-right" className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <section className="panel p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">Tes premiers pas</h2>
                <p className="text-sm text-muted-foreground">Commence en quelques clics.</p>
              </div>
              <span className="rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium">
                {completed} sur {steps.length}
              </span>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-secondary">
              <div
                className="brand-gradient h-full rounded-full transition-all duration-300"
                style={{ width: `${(completed / steps.length) * 100}%` }}
              />
            </div>
            <ul className="mt-5 flex flex-col gap-3">
              {steps.map((step) => (
                <li key={step.title}>
                  <Link
                    href={step.href}
                    className="flex items-center gap-3 rounded-2xl border border-border bg-secondary/40 p-3 transition-colors hover:border-brand"
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        step.done ? "bg-success/15 text-success" : "bg-card text-brand"
                      }`}
                    >
                      <Icon name={step.done ? "check" : step.icon} className="h-4 w-4" />
                    </span>
                    <span className="flex flex-col">
                      <span className="text-sm font-medium">{step.title}</span>
                      <span className="text-xs text-muted-foreground">{step.detail}</span>
                    </span>
                    <Icon name="arrow-right" className="ml-auto h-4 w-4 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="panel p-6">
            <h2 className="text-lg font-semibold">Comment ça marche ?</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Une méthode simple, du PDF à la révision active.
            </p>
            <ol className="mt-5 flex flex-col gap-5">
              {[
                { icon: "upload" as const, title: "Importe", detail: "Glisse ton PDF de cours." },
                { icon: "wand" as const, title: "Génère", detail: "L’IA crée tes ressources." },
                { icon: "sparkles" as const, title: "Révise", detail: "Ta fiche, puis ton quiz." },
              ].map((item, index) => (
                <li key={item.title} className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-sm font-semibold text-brand">
                    {index + 1}
                  </span>
                  <span className="flex flex-col">
                    <span className="flex items-center gap-2 text-sm font-medium">
                      <Icon name={item.icon} className="h-4 w-4 text-muted-foreground" />
                      {item.title}
                    </span>
                    <span className="mt-1 text-xs text-muted-foreground">{item.detail}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            { icon: "file" as const, title: "Fiches de révision", detail: "L’essentiel, bien structuré." },
            { icon: "quiz" as const, title: "Quiz interactifs", detail: "Correction immédiate." },
            { icon: "headphones" as const, title: "Podcasts audio", detail: "Révise où tu veux." },
          ].map((card) => (
            <Link key={card.title} href="/library" className="panel flex items-start gap-3 p-5 transition-colors hover:border-brand">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
                <Icon name={card.icon} className="h-5 w-5" />
              </span>
              <span className="flex flex-col">
                <span className="text-sm font-semibold">{card.title}</span>
                <span className="mt-1 text-xs text-muted-foreground">{card.detail}</span>
              </span>
            </Link>
          ))}
        </div>

        {documents.length ? (
          <section className="panel mt-6 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">Documents récents</h2>
                <p className="text-sm text-muted-foreground">Reprends là où tu t’es arrêté.</p>
              </div>
              <Link href="/library" className="text-sm font-medium text-brand hover:underline">
                Tout voir
              </Link>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {documents.slice(0, 3).map((document) => (
                <Link
                  key={document.id}
                  href={`/documents/${document.id}`}
                  className="rounded-2xl border border-border bg-secondary/40 p-4 transition-colors hover:border-brand"
                >
                  <p className="line-clamp-2 text-sm font-medium">{document.title}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{formatDate(document.createdAt)}</p>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <Link
          href="/import"
          className="gradient-button fixed bottom-6 right-6 z-30 hidden h-14 w-14 items-center justify-center rounded-full shadow-lg md:flex"
          aria-label="Importer un cours"
        >
          <Icon name="plus" className="h-6 w-6" />
        </Link>
      </div>
    </AppShell>
  );
}
