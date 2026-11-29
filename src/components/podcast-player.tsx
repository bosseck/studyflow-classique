"use client";

import { useEffect, useMemo, useState } from "react";
import { splitIntoSpeechChunks } from "@/lib/speech";
import type { Podcast } from "@/lib/types";

export function PodcastPlayer({ podcast, title }: { podcast: Podcast; title?: string }) {
  const url = useMemo(() => {
    if (!podcast.blob || typeof URL.createObjectURL !== "function") {
      return null;
    }
    return URL.createObjectURL(podcast.blob);
  }, [podcast.blob]);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (url) {
        URL.revokeObjectURL(url);
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [url]);

  function speak() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setError("La synthèse vocale n’est pas disponible dans ce navigateur.");
      return;
    }

    const chunks = splitIntoSpeechChunks(podcast.script);
    if (!chunks.length) {
      setError("Aucun script audio disponible.");
      return;
    }

    window.speechSynthesis.cancel();
    setError("");
    setPlaying(true);
    chunks.forEach((chunk, index) => {
      const utterance = new SpeechSynthesisUtterance(chunk);
      utterance.lang = "fr-FR";
      utterance.rate = 1;
      utterance.pitch = 1;
      utterance.onend = () => {
        if (index === chunks.length - 1) {
          setPlaying(false);
        }
      };
      utterance.onerror = () => setPlaying(false);
      window.speechSynthesis.speak(utterance);
    });
  }

  function stop() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setPlaying(false);
  }

  return (
    <div className="flex flex-col gap-2">
      {title ? <p className="text-sm font-medium">{title}</p> : null}
      {url ? (
        <audio controls preload="metadata" src={url} className="w-full">
          Ton navigateur ne prend pas en charge l’audio.
        </audio>
      ) : (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-surface p-4">
          <button
            type="button"
            onClick={speak}
            className="gradient-button rounded-2xl px-4 py-2 text-sm font-medium text-white"
          >
            {playing ? "Réécouter depuis le début" : "Écouter avec la voix du navigateur"}
          </button>
          {playing ? (
            <button
              type="button"
              onClick={stop}
              className="rounded-xl border border-border px-4 py-2 text-sm"
            >
              Arrêter
            </button>
          ) : null}
          <span className="text-xs text-muted">Lecture audio locale, sans service externe.</span>
        </div>
      )}
      {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
    </div>
  );
}
