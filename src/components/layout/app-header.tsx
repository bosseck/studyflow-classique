"use client";

import Link from "next/link";
import { resetProfileAction } from "@/app/actions";
import { SiteLogo } from "@/components/layout/site-logo";

const links = [
  { href: "/", label: "Accueil" },
  { href: "/import", label: "Importer" },
  { href: "/library", label: "Bibliothèque" },
  { href: "/podcasts", label: "Podcasts" },
];

export function AppHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <Link href="/" aria-label="StudyFlow Classique, accueil">
          <SiteLogo compact />
        </Link>
        <nav className="flex flex-wrap items-center gap-1" aria-label="Navigation principale">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-surface hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/onboarding"
            className="rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-surface hover:text-foreground"
          >
            Profil
          </Link>
          <form action={resetProfileAction}>
            <button
              type="submit"
              className="rounded-lg border border-border px-3 py-2 text-sm text-muted transition-colors hover:text-danger"
            >
              Réinitialiser
            </button>
          </form>
        </nav>
      </div>
    </header>
  );
}
