"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { SiteLogo } from "@/components/layout/site-logo";
import { Icon, type IconName } from "@/components/ui/icon";

type NavigationItem = {
  href: string;
  label: string;
  icon: IconName;
};

const navigation: NavigationItem[] = [
  { href: "/", label: "Accueil", icon: "home" },
  { href: "/library", label: "Bibliothèque", icon: "library" },
  { href: "/podcasts", label: "Podcasts", icon: "headphones" },
  { href: "/revision", label: "Révision", icon: "sparkles" },
  { href: "/statistiques", label: "Statistiques", icon: "chart" },
  { href: "/onboarding", label: "Profil", icon: "user" },
  { href: "/settings", label: "Paramètres", icon: "settings" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <div className="app-layout">
      <aside className="app-sidebar">
        <Link href="/" className="mb-8 flex items-center gap-3 px-2">
          <SiteLogo compact />
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-semibold">StudyFlow</span>
            <span className="text-xs text-muted-foreground">Classique</span>
          </span>
        </Link>

        <nav className="flex flex-col gap-1" aria-label="Navigation principale">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              data-active={isActive(item.href)}
              className="app-nav-link"
            >
              <Icon name={item.icon} className="h-[18px] w-[18px]" />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-4">
          <Link href="/import" className="gradient-button flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold">
            <Icon name="gift" className="h-4 w-4" />
            Accès classique gratuit
          </Link>
          <div className="panel flex flex-col gap-2 p-4">
            <p className="text-sm font-medium">Tout est inclus</p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Fiches, quiz et podcasts sans compte, sans paiement et sans quota.
            </p>
          </div>
          <p className="flex items-center gap-2 px-2 text-xs text-muted-foreground">
            <Icon name="lock" className="h-3.5 w-3.5" />
            Données locales à cet appareil
          </p>
        </div>
      </aside>

      <main id="main" className="app-paper" tabIndex={-1}>
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-card/95 px-4 py-3 backdrop-blur md:hidden">
          <Link href="/" className="flex items-center gap-2">
            <SiteLogo compact className="h-7" />
            <span className="text-sm font-semibold">StudyFlow</span>
          </Link>
          <Link href="/import" className="gradient-button rounded-xl px-3 py-2 text-xs font-semibold">
            Importer
          </Link>
        </div>
        <nav className="flex gap-2 overflow-x-auto border-b border-border px-3 py-2 md:hidden" aria-label="Navigation mobile">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              data-active={isActive(item.href)}
              className="app-nav-link shrink-0 px-3 py-2 text-xs"
            >
              <Icon name={item.icon} className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        {children}
      </main>
    </div>
  );
}
