"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { PodcastPlayer } from "@/components/podcast-player";
import { ButtonLink } from "@/components/ui/button";
import { formatBytes, formatDate } from "@/lib/format";
import { listDocuments, listPodcasts } from "@/lib/store";
import type { Podcast, StudyDocument } from "@/lib/types";

export default function PodcastsPage() {
  const [podcasts, setPodcasts] = useState<Podcast[]>([]);
  const [documents, setDocuments] = useState<StudyDocument[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([listPodcasts(), listDocuments()])
      .then(([audio, docs]) => {
        if (active) {
          setPodcasts(audio);
          setDocuments(docs);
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

  const titles = new Map(documents.map((document) => [document.id, document.title]));

  return (
    <main id="main" className="flex flex-1 flex-col">
      <AppHeader />
      <section className="mx-auto w-full max-w-5xl px-6 py-12">
        <div className="mb-8 flex flex-col gap-2">
          <p className="text-sm font-medium text-brand">Audio</p>
          <h1 className="text-3xl font-semibold sm:text-4xl">Mes podcasts</h1>
          <p className="text-muted">Réécoute tes fiches de révision où tu veux.</p>
        </div>

        {loading ? <p className="text-sm text-muted">Chargement des podcasts…</p> : null}
        {!loading && !podcasts.length ? (
          <div className="glass-panel flex flex-col items-start gap-4 rounded-3xl p-8">
            <h2 className="text-lg font-semibold">Aucun podcast encore</h2>
            <p className="text-sm text-muted">
              Ouvre un document puis clique sur « Générer le podcast ».
            </p>
            <ButtonLink href="/library">Choisir un document</ButtonLink>
          </div>
        ) : null}

        <div className="grid gap-5 sm:grid-cols-2">
          {podcasts.map((podcast) => (
            <article key={podcast.id} className="glass-panel flex flex-col gap-4 rounded-3xl p-6">
              <div className="flex flex-col gap-1">
                <h2 className="text-lg font-semibold">{titles.get(podcast.documentId) ?? podcast.title}</h2>
                <p className="text-xs text-muted">
                  {formatDate(podcast.createdAt)} · {formatBytes(podcast.blob?.size ?? 0)} · environ {podcast.durationSeconds} s
                </p>
              </div>
              <PodcastPlayer podcast={podcast} />
              <Link href={`/documents/${podcast.documentId}`} className="text-sm text-brand hover:underline">
                Voir la fiche associée
              </Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
