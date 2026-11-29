"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { extractPdfTextInBrowser } from "@/lib/client-pdf";
import { readJson } from "@/lib/http";
import { putDocument } from "@/lib/store";
import type { StudyDocument } from "@/lib/types";

export function ImportForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [detailLevel, setDetailLevel] = useState<"concise" | "detailed">("concise");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!file) {
      setError("Choisis un fichier PDF.");
      return;
    }

    setBusy(true);
    try {
      setStatus("Lecture du PDF dans ton navigateur…");
      const text = await extractPdfTextInBrowser(file);
      const documentTitle =
        title.trim() || file.name.replace(/\.pdf$/i, "").replace(/[-_]+/g, " ").slice(0, 200);

      setStatus("Génération de la fiche, des cartes et du quiz…");
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: documentTitle,
          text,
          detailLevel,
        }),
      });
      const payload = await readJson<{ content?: StudyDocument["content"]; error?: string }>(
        response,
      );

      if (!response.ok || !payload.content) {
        throw new Error(payload.error ?? "La génération a échoué.");
      }

      const document: StudyDocument = {
        id: crypto.randomUUID(),
        title: documentTitle,
        filename: file.name,
        size: file.size,
        createdAt: new Date().toISOString(),
        status: "ready",
        text,
        content: payload.content,
        notes: "",
        attempts: [],
      };

      await putDocument(document);
      router.push(`/documents/${document.id}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "L’import a échoué.");
      setBusy(false);
      setStatus("");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-2xl flex-col gap-6">
      <div className="flex flex-col gap-2">
        <label htmlFor="title" className="text-sm font-medium">
          Titre du document
        </label>
        <input
          id="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={200}
          placeholder="Laissez vide pour utiliser le nom du fichier"
          className="rounded-xl border border-border bg-surface px-4 py-3 text-sm placeholder:text-muted"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="detailLevel" className="text-sm font-medium">
          Niveau de détail
        </label>
        <select
          id="detailLevel"
          value={detailLevel}
          onChange={(event) =>
            setDetailLevel(event.target.value === "detailed" ? "detailed" : "concise")
          }
          className="rounded-xl border border-border bg-surface px-4 py-3 text-sm"
        >
          <option value="concise">Fiche essentielle</option>
          <option value="detailed">Fiche détaillée</option>
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="file" className="text-sm font-medium">
          Fichier PDF
        </label>
        <input
          id="file"
          type="file"
          accept="application/pdf,.pdf"
          required
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          className="rounded-xl border border-border bg-surface p-3 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-brand file:px-4 file:py-2 file:text-white"
        />
        <p className="text-xs text-muted">
          Le texte est extrait dans ton navigateur, puis la fiche, les cartes et le quiz sont générés.
        </p>
      </div>

      {busy ? (
        <div className="flex flex-col gap-2" role="status" aria-live="polite">
          <div className="shimmer h-2 w-full rounded-full" />
          <p className="text-sm text-muted">{status}</p>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}

      <Button type="submit" disabled={busy} className="w-fit">
        {busy ? "Génération en cours…" : "Générer mes révisions"}
      </Button>
    </form>
  );
}
