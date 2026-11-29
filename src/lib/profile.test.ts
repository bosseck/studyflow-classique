import { describe, expect, it } from "vitest";
import { isProfile, normalizeProfile, readProfile } from "@/lib/profile";

describe("profil classique", () => {
  it("valide un profil complet", () => {
    expect(
      isProfile({ level: "L3", subject: "Droit constitutionnel", goal: "Examen" }),
    ).toBe(true);
  });

  it("rejette un niveau ou un objectif inconnu", () => {
    expect(isProfile({ level: "X9", subject: "Droit", goal: "Examen" })).toBe(false);
    expect(isProfile({ level: "L3", subject: "Droit", goal: "Autre" })).toBe(false);
  });

  it("lit un profil sérialisé", () => {
    expect(readProfile('{"level":"M1","subject":"Économie","goal":"Régularité"}')).toEqual({
      level: "M1",
      subject: "Économie",
      goal: "Régularité",
    });
    expect(readProfile("json cassé")).toBeNull();
  });

  it("normalise les espaces", () => {
    expect(
      normalizeProfile({ level: "BTS", subject: "  Marketing  ", goal: "Compréhension" }),
    ).toEqual({ level: "BTS", subject: "Marketing", goal: "Compréhension" });
  });
});
