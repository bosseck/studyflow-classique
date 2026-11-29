import type { Metadata } from "next";
import { HomeDashboard } from "@/components/home-dashboard";
import { getCurrentProfile } from "@/lib/server-profile";

export const metadata: Metadata = { title: "Accueil" };

export default async function HomePage() {
  const profile = await getCurrentProfile();
  return <HomeDashboard subject={profile?.subject} />;
}
