"use client";

import { useActionState } from "react";
import { LEVELS, type Level } from "@/config/levels";
import { saveProfileAction, type OnboardingState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { GOALS, type Goal } from "@/lib/profile";

const initialState: OnboardingState = { status: "idle", message: "" };

const levelLabels: Record<Level, string> = {
  L1: "Licence 1",
  L2: "Licence 2",
  L3: "Licence 3",
  M1: "Master 1",
  M2: "Master 2",
  Prepa: "Prépa",
  BTS: "BTS",
  BUT: "BUT",
  Autre: "Autre",
};

const goalLabels: Record<Goal, string> = {
  Examen: "Préparer un examen",
  Régularité: "Réviser régulièrement",
  Compréhension: "Mieux comprendre mon cours",
};

export function OnboardingForm() {
  const [state, formAction, pending] = useActionState(
    saveProfileAction,
    initialState,
  );

  return (
    <form action={formAction} className="flex w-full max-w-lg flex-col gap-5">
      <div className="flex flex-col gap-2">
        <label htmlFor="level" className="text-sm font-medium">
          Tu es en quelle classe ?
        </label>
        <select
          id="level"
          name="level"
          required
          defaultValue=""
          className="rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground"
        >
          <option value="" disabled>
            Choisis ton niveau
          </option>
          {LEVELS.map((item) => (
            <option key={item} value={item}>
              {levelLabels[item]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="subject" className="text-sm font-medium">
          Ta matière principale
        </label>
        <input
          id="subject"
          name="subject"
          type="text"
          required
          minLength={2}
          maxLength={80}
          placeholder="Droit constitutionnel"
          className="rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground placeholder:text-muted"
        />
        <span className="text-xs text-muted">
          Elle est enregistrée dans un cookie sécurisé sur le serveur.
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="goal" className="text-sm font-medium">
          Ton objectif
        </label>
        <select
          id="goal"
          name="goal"
          defaultValue="Examen"
          className="rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground"
        >
          {GOALS.map((item) => (
            <option key={item} value={item}>
              {goalLabels[item]}
            </option>
          ))}
        </select>
      </div>

      {state.status === "error" ? (
        <p role="alert" className="text-sm text-danger">
          {state.message}
        </p>
      ) : null}

      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Création de ton espace…" : "Commencer sans compte"}
      </Button>
    </form>
  );
}
