"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LEVELS } from "@/config/levels";
import { GOALS, SUBJECT_OPTIONS, type Profile } from "@/lib/profile";
import {
  clearProfileCookie,
  decodeProfile,
  encodeProfile,
} from "@/lib/server-profile";

export type OnboardingState = {
  status: "idle" | "error";
  message: string;
};

export async function saveProfileAction(
  _previous: OnboardingState,
  formData: FormData,
): Promise<OnboardingState> {
  const name = String(formData.get("name") ?? "").trim();
  const level = String(formData.get("level") ?? "");
  const goal = String(formData.get("goal") ?? "");
  const subjects = String(formData.get("subjects") ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter((item) => (SUBJECT_OPTIONS as readonly string[]).includes(item))
    .slice(0, 3);

  if (name.length < 2 || name.length > 40) {
    return { status: "error", message: "Indique ton prénom entre 2 et 40 caractères." };
  }
  if (!(LEVELS as readonly string[]).includes(level)) {
    return { status: "error", message: "Choisis ton niveau." };
  }
  if (!(GOALS as readonly string[]).includes(goal)) {
    return { status: "error", message: "Choisis un objectif valide." };
  }

  const profile: Profile = {
    name,
    level: level as Profile["level"],
    subject: subjects[0] ?? "Général",
    goal: goal as Profile["goal"],
    subjects,
  };

  const store = await cookies();
  store.set("sf_classique_profile", encodeProfile(profile), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });

  redirect("/");
}

export async function resetProfileAction() {
  await clearProfileCookie();
  redirect("/onboarding");
}

export async function updateProfileAction(formData: FormData) {
  const raw = String(formData.get("profile") ?? "");
  const profile = decodeProfile(raw);
  if (!profile) {
    redirect("/onboarding");
  }

  const store = await cookies();
  store.set("sf_classique_profile", encodeProfile(profile), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  redirect("/");
}
