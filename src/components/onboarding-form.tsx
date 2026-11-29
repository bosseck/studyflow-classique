"use client";

import { useActionState, useState } from "react";
import { LEVEL_GROUPS, LEVEL_LABELS, type Level, type LevelGroup } from "@/config/levels";
import { saveProfileAction, type OnboardingState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { SUBJECT_OPTIONS } from "@/lib/profile";

const initialState: OnboardingState = { status: "idle", message: "" };

const categoryLabels: Record<LevelGroup, { title: string; detail: string }> = {
  college: { title: "Collège", detail: "De la 6ème à la 3ème" },
  lycee: { title: "Lycée", detail: "Seconde, Première, Terminale" },
  superieur: { title: "Études supérieures", detail: "Université, Prépa, BTS..." },
};

export function OnboardingForm() {
  const [state, formAction, pending] = useActionState(saveProfileAction, initialState);
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<LevelGroup | "">("");
  const [level, setLevel] = useState<Level | "">("");
  const [subjects, setSubjects] = useState<string[]>([]);

  const levelOptions = category ? LEVEL_GROUPS[category] : [];
  const canContinue =
    (step === 0 && name.trim().length >= 2 && Boolean(category)) ||
    (step === 1 && Boolean(level));

  function chooseCategory(next: LevelGroup) {
    setCategory(next);
    setLevel("");
  }

  function toggleSubject(subject: string) {
    setSubjects((current) => {
      if (current.includes(subject)) {
        return current.filter((item) => item !== subject);
      }
      if (current.length >= 3) {
        return current;
      }
      return [...current, subject];
    });
  }

  return (
    <form action={formAction} className="flex w-full flex-col gap-6">
      <input type="hidden" name="name" value={name.trim()} />
      <input type="hidden" name="level" value={level} />
      <input type="hidden" name="goal" value="Régularité" />
      <input type="hidden" name="subjects" value={subjects.join(",")} />

      {step === 0 ? (
        <>
          <div className="flex flex-col gap-2 text-center">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Comment tu t&apos;appelles ?
            </h2>
            <p className="text-sm text-muted-foreground">Et quel est ton niveau scolaire ?</p>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="name" className="text-sm font-medium">
              Prénom
            </label>
            <input
              id="name"
              name="onboarding-name"
              type="text"
              required
              minLength={2}
              maxLength={40}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="ton prénom"
              className="rounded-2xl border border-border bg-secondary px-4 py-3.5 text-sm text-foreground placeholder:text-muted-foreground"
            />
          </div>

          <div className="flex flex-col gap-3">
            <p className="text-sm font-medium">Niveau</p>
            <div className="grid gap-3 sm:grid-cols-3">
              {(Object.keys(categoryLabels) as LevelGroup[]).map((key) => {
                const selected = category === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => chooseCategory(key)}
                    className={`flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition-colors ${
                      selected
                        ? "border-brand bg-brand/10"
                        : "border-border bg-secondary/40 hover:border-brand"
                    }`}
                  >
                    <span className="text-sm font-semibold">{categoryLabels[key].title}</span>
                    <span className="text-xs leading-relaxed text-muted-foreground">
                      {categoryLabels[key].detail}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <Button type="button" disabled={!canContinue} onClick={() => setStep(1)} className="w-full">
            Continuer
          </Button>
        </>
      ) : null}

      {step === 1 ? (
        <>
          <div className="flex flex-col gap-2 text-center">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Tu es en quelle classe ?
            </h2>
            <p className="text-sm text-muted-foreground">Pour adapter le contenu à ton niveau</p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {levelOptions.map((option) => {
              const selected = level === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setLevel(option)}
                  className={`rounded-2xl border px-4 py-4 text-sm font-medium transition-colors ${
                    selected
                      ? "border-brand bg-brand/10 text-foreground"
                      : "border-border bg-secondary/40 text-muted-foreground hover:border-brand hover:text-foreground"
                  }`}
                >
                  {LEVEL_LABELS[option]}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="secondary" onClick={() => setStep(0)}>
              Retour
            </Button>
            <Button type="button" disabled={!canContinue} onClick={() => setStep(2)} className="flex-1">
              Continuer
            </Button>
          </div>
        </>
      ) : null}

      {step === 2 ? (
        <>
          <div className="flex flex-col gap-2 text-center">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Quelles matières te posent problème ?
            </h2>
            <p className="text-sm text-muted-foreground">
              Choisis jusqu’à 3 matières (optionnel)
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {SUBJECT_OPTIONS.map((subject) => {
              const selected = subjects.includes(subject);
              return (
                <button
                  key={subject}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleSubject(subject)}
                  className={`flex items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left text-sm transition-colors ${
                    selected
                      ? "border-brand bg-brand/10 text-foreground"
                      : "border-border bg-secondary/40 text-muted-foreground hover:border-brand hover:text-foreground"
                  }`}
                >
                  <span>{subject}</span>
                  {selected ? <Icon name="check" className="h-4 w-4 shrink-0 text-brand" /> : null}
                </button>
              );
            })}
          </div>
          <p className="text-center text-xs text-muted-foreground">{subjects.length}/3 sélectionnées</p>

          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="secondary" onClick={() => setStep(1)}>
              Retour
            </Button>
            <Button type="button" onClick={() => setStep(3)} className="flex-1">
              Passer
            </Button>
          </div>
        </>
      ) : null}

      {step === 3 ? (
        <>
          <div className="flex flex-col items-center gap-4 py-6 text-center">
            <span className="tint-card flex h-16 w-16 items-center justify-center rounded-2xl text-brand">
              <Icon name="check" className="h-8 w-8" />
            </span>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              C&apos;est parti {name.trim() || "Justin"} !
            </h2>
            <p className="max-w-lg text-sm leading-relaxed text-muted-foreground">
              Ton espace est prêt. Importe ton premier cours en PDF et laisse StudyFlow générer ta
              fiche et ton quiz.
            </p>
          </div>

          {state.status === "error" ? (
            <p role="alert" className="text-sm text-danger">
              {state.message}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="secondary" onClick={() => setStep(2)}>
              Retour
            </Button>
            <Button type="submit" disabled={pending} className="flex-1">
              {pending ? "Création de ton espace…" : "Accéder à StudyFlow"}
            </Button>
          </div>
        </>
      ) : null}
    </form>
  );
}
