import Link from "next/link";
import { AppHeader } from "@/components/layout/app-header";
import { ButtonLink } from "@/components/ui/button";
import { getCurrentProfile } from "@/lib/server-profile";

const levelLabels: Record<string, string> = {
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

const features = [
  {
    title: "Importe tes PDF",
    text: "Tes polycopiés deviennent une fiche structurée, des cartes de révision et un quiz complet.",
    href: "/import",
    action: "Importer un cours",
  },
  {
    title: "Révise sans limite",
    text: "Relis tes fiches, retourne tes cartes et refais tes quiz autant de fois que tu veux.",
    href: "/library",
    action: "Ouvrir la bibliothèque",
  },
  {
    title: "Écoute tes révisions",
    text: "Transforme chaque fiche en podcast audio et emporte ton cours partout avec toi.",
    href: "/podcasts",
    action: "Voir les podcasts",
  },
];

export default async function HomePage() {
  const profile = await getCurrentProfile();

  return (
    <main id="main" className="relative flex flex-1 flex-col overflow-hidden">
      <div className="hero-glow pointer-events-none absolute -top-48 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2" />
      <AppHeader />

      <section className="relative mx-auto w-full max-w-6xl px-6 pb-12 pt-14 sm:pt-20">
        <div className="reveal-up flex flex-col gap-6">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted">
            <span className="live-dot h-2 w-2 rounded-full bg-success" />
            Mode classique actif : aucun compte, aucun paiement
          </span>
          <h1 className="brand-text max-w-4xl text-4xl font-semibold leading-tight sm:text-6xl">
            Ton cours devient ton support de révision.
          </h1>
          <p className="max-w-2xl text-base text-muted sm:text-lg">
            Bienvenue {profile ? `${levelLabels[profile.level] ?? profile.level}` : "à toi"}.
            Ton espace {profile?.subject ? `pour ${profile.subject}` : "de révision"} est prêt.
            Importe un PDF et récupère une fiche, des réponses, un quiz et un podcast audio.
          </p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/import">Importer mon premier PDF</ButtonLink>
            <ButtonLink href="/library" variant="secondary">
              Voir ma bibliothèque
            </ButtonLink>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="features-title"
        className="relative mx-auto grid w-full max-w-6xl gap-5 px-6 pb-20 sm:grid-cols-3"
      >
        <h2 id="features-title" className="sr-only">
          Fonctionnalités
        </h2>
        {features.map((feature, index) => (
          <article
            key={feature.title}
            className="glass-panel reveal-up flex flex-col gap-4 rounded-3xl p-6"
            style={{ animationDelay: `${index * 90}ms` }}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-sm font-semibold text-brand">
              0{index + 1}
            </span>
            <h3 className="text-lg font-semibold">{feature.title}</h3>
            <p className="flex-1 text-sm leading-relaxed text-muted">{feature.text}</p>
            <ButtonLink href={feature.href} variant="secondary">
              {feature.action}
            </ButtonLink>
          </article>
        ))}
      </section>

      <section className="relative border-t border-border">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-muted">
          <p>Tes documents restent dans ce navigateur. Aucune donnée n’est envoyée à un compte.</p>
          <Link href="/settings" className="text-brand hover:underline">
            Paramètres et stockage
          </Link>
        </div>
      </section>
    </main>
  );
}
