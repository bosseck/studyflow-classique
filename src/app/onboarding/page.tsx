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
      className="flex min-h-screen flex-col items-center justify-center px-4 py-12 sm:px-6"
    >
      <div className="mb-6 flex items-center gap-2">
        <SiteLogo compact />
        <span className="text-lg font-semibold">StudyFlow</span>
      </div>
      <div className="w-full max-w-2xl rounded-[28px] border border-border bg-card p-6 shadow-[0_1px_3px_rgba(19,19,22,0.04)] sm:p-8">
        <OnboardingForm />
      </div>
    </main>
  );
}
