import type { Metadata } from "next";
import { OnboardingForm } from "@/components/onboarding-form";
import { SiteLogo } from "@/components/layout/site-logo";

export const metadata: Metadata = {
  title: "Questionnaire",
  robots: { index: false, follow: false },
};

export default function OnboardingPage() {
  return (
    <main
      id="main"
      className="relative flex flex-1 flex-col items-center justify-center gap-8 overflow-hidden px-6 py-16"
    >
      <div className="hero-glow pointer-events-none absolute left-1/2 top-0 h-80 w-80 -translate-x-1/2" />
      <div className="relative flex flex-col items-center gap-3 text-center">
        <SiteLogo />
        <h1 className="brand-text mt-2 text-3xl font-semibold sm:text-4xl">
          Bienvenue sur StudyFlow Classique
        </h1>
        <p className="max-w-md text-sm text-muted">
          Quelques informations suffisent pour préparer ton espace de révision.
          Aucun compte, aucun paiement, aucune limite.
        </p>
      </div>
      <div className="glass-panel relative w-full max-w-xl rounded-3xl p-6 sm:p-8">
        <OnboardingForm />
      </div>
    </main>
  );
}
