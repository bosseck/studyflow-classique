"use client";

import { useEffect, useState } from "react";
import { PodcastPlayer } from "@/components/podcast-player";
import { Button } from "@/components/ui/button";
import { readJson } from "@/lib/http";
import { getPodcastForDocument, putPodcast } from "@/lib/store";
import type { Podcast, StudyDocument } from "@/lib/types";

export function PodcastPanel({ document }: { document: StudyDocument }) {
  const [podcast, setPodcast] = useState<Podcast | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getPodcastForDocument(document.id)
      .then((existing) => {
        if (active) {
          setPodcast(existing);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [document.id]);

  async function generate() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/podcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: document.content.title || document.title,
          sections: document.content.sections,
          keyTerms: document.content.keyTerms,
        }),
      });

      if (!response.ok) {
        const payload = await readJson<{ error?: string }>(response);
        throw new Error(payload.error ?? "La génération audio a échoué.");
      }

      const contentType = response.headers.get("content-type") ?? "";
      let blob: Blob | null = null;
      let script = "";
      let durationSeconds = 1;

      if (contentType.includes("audio/")) {
        blob = await response.blob();
        const scriptLength = Number(response.headers.get("X-Script-Length") ?? 0);
        durationSeconds = Math.max(1, Math.round(scriptLength / 15));
      } else {
        const payload = await readJson<{ script?: string; error?: string }>(response);
        if (payload.error) {
          throw new Error(payload.error);
        }
        script = payload.script ?? "";
        durationSeconds = Math.max(1, Math.round(script.length / 15));
      }

      const next: Podcast = {
        id: crypto.randomUUID(),
        documentId: document.id,
        title: document.content.title || document.title,
        createdAt: new Date().toISOString(),
        blob,
        durationSeconds,
        script,
      };
      await putPodcast(next);
      setPodcast(next);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "La génération audio a échoué.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="glass-panel flex flex-col gap-4 rounded-3xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Podcast de révision</h2>
          <p className="text-sm text-muted">Écoute ta fiche comme un cours audio.</p>
        </div>
        <Button type="button" onClick={() => void generate()} disabled={busy} variant="secondary">
          {busy ? "Génération audio…" : podcast ? "Régénérer" : "Générer le podcast"}
        </Button>
      </div>
      {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
      {podcast ? (
        <PodcastPlayer podcast={podcast} title={podcast.title} />
      ) : (
        <p className="text-sm text-muted">
          Aucun podcast pour ce document. La génération peut prendre une à deux minutes.
        </p>
      )}
    </section>
  );
}
