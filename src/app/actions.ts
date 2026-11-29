"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LEVELS } from "@/config/levels";
import { GOALS } from "@/lib/profile";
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
  const level = String(formData.get("level") ?? "");
  const subject = String(formData.get("subject") ?? "").trim();
  const goal = String(formData.get("goal") ?? "");

  if (!(LEVELS as readonly string[]).includes(level)) {
    return { status: "error", message: "Choisis ton niveau." };
  }
  if (subject.length < 2 || subject.length > 80) {
    return {
      status: "error",
      message: "Indique une matière entre 2 et 80 caractères.",
    };
  }
  if (!(GOALS as readonly string[]).includes(goal)) {
    return { status: "error", message: "Choisis un objectif valide." };
  }

  const profile = {
    level: level as (typeof LEVELS)[number],
    subject,
    goal: goal as (typeof GOALS)[number],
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
