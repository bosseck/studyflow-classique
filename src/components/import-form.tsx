"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { putDocument } from "@/lib/store";

export function ImportForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [detailLevel, setDetailLevel] = useState("concise");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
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
      const formData = new FormData();
      formData.set("file", file);
      formData.set("title", title);
      formData.set("detailLevel", detailLevel);

      const response = await fetch("/api/import", { method: "POST", body: formData });
      const payload = (await response.json()) as {
        document?: Awaited<ReturnType<typeof putDocument>>;
        error?: string;
      };

      if (!response.ok || !payload.document) {
        throw new Error(payload.error ?? "L’import a échoué.");
      }

      await putDocument(payload.document);
      router.push(`/documents/${payload.document.id}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "L’import a échoué.");
      setBusy(false);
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
          onChange={(event) => setDetailLevel(event.target.value)}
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
          Le texte est extrait sur le serveur, puis la fiche, les cartes et le quiz sont générés.
        </p>
      </div>

      {busy ? (
        <div className="flex flex-col gap-2" role="status" aria-live="polite">
          <div className="shimmer h-2 w-full rounded-full" />
          <p className="text-sm text-muted">
            Lecture du PDF et génération des supports… Cela peut prendre quelques instants.
          </p>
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
