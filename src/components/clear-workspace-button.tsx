"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { clearWorkspace } from "@/lib/store";

export function ClearWorkspaceButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function clear() {
    if (!window.confirm("Supprimer tous les documents, quiz et podcasts de ce navigateur ?")) {
      return;
    }
    setBusy(true);
    try {
      await clearWorkspace();
      setDone(true);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <Button type="button" variant="secondary" onClick={() => void clear()} disabled={busy}>
        {busy ? "Suppression…" : "Vider tout le stockage local"}
      </Button>
      {done ? <p className="text-sm text-success">Stockage local vidé.</p> : null}
    </div>
  );
}
