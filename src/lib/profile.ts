import { LEVELS, type Level } from "@/config/levels";

export const GOALS = ["Examen", "Régularité", "Compréhension"] as const;

export type Goal = (typeof GOALS)[number];

export type Profile = {
  level: Level;
  subject: string;
  goal: Goal;
};

export const PROFILE_COOKIE = "sf_classique_profile";
export const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

export function isProfile(value: unknown): value is Profile {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.level === "string" &&
    (LEVELS as readonly string[]).includes(candidate.level) &&
    typeof candidate.subject === "string" &&
    candidate.subject.trim().length >= 2 &&
    candidate.subject.trim().length <= 80 &&
    typeof candidate.goal === "string" &&
    (GOALS as readonly string[]).includes(candidate.goal)
  );
}

export function readProfile(raw: string | null | undefined): Profile | null {
  if (!raw) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    return isProfile(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function normalizeProfile(value: unknown): Profile | null {
  if (!isProfile(value)) {
    return null;
  }
  return {
    level: value.level,
    subject: value.subject.trim(),
    goal: value.goal,
  };
}
