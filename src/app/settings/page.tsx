import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { ClearWorkspaceButton } from "@/components/clear-workspace-button";
import { ButtonLink } from "@/components/ui/button";
import { getCurrentProfile } from "@/lib/server-profile";

export const metadata: Metadata = { title: "Paramètres" };

export default async function SettingsPage() {
  const profile = await getCurrentProfile();

  return (
    <AppShell>
      <section className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-10 sm:px-8">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-brand">Paramètres</p>
          <h1 className="text-3xl font-semibold sm:text-4xl">Ton espace classique</h1>
          <p className="text-muted">
            Aucun compte, aucun abonnement, aucune limite d’usage. Tes révisions restent sur cet appareil.
          </p>
        </div>

        <div className="glass-panel flex flex-col gap-4 rounded-3xl p-6">
          <h2 className="text-lg font-semibold">Profil</h2>
          {profile ? (
            <dl className="grid gap-3 text-sm sm:grid-cols-4">
              <div>
                <dt className="text-muted-foreground">Prénom</dt>
                <dd className="font-medium">{profile.name}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Niveau</dt>
                <dd className="font-medium">{profile.level}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Matières</dt>
                <dd className="font-medium">{profile.subjects.join(", ") || "Général"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Objectif</dt>
                <dd className="font-medium">{profile.goal}</dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-muted">Aucun profil enregistré.</p>
          )}
          <ButtonLink href="/onboarding" variant="secondary" className="w-fit">
            Modifier le profil
          </ButtonLink>
        </div>

        <div className="glass-panel flex flex-col gap-4 rounded-3xl p-6">
          <h2 className="text-lg font-semibold">Stockage</h2>
          <p className="text-sm text-muted">
            Les documents, fiches, quiz et podcasts sont conservés dans IndexedDB sur ce navigateur.
            Vider le stockage supprime définitivement ces données.
          </p>
          <ClearWorkspaceButton />
        </div>
      </section>
    </AppShell>
  );
}
