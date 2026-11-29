import { describe, expect, it } from "vitest";
import { isProfile, normalizeProfile, readProfile } from "@/lib/profile";

describe("profil classique", () => {
  it("valide un profil complet", () => {
    expect(
      isProfile({
        name: "Justin",
        level: "L3",
        subject: "Droit constitutionnel",
        goal: "Examen",
        subjects: ["Droit constitutionnel"],
      }),
    ).toBe(true);
  });

  it("rejette un nom, un niveau ou un objectif invalide", () => {
    expect(
      isProfile({ name: "J", level: "L3", subject: "Droit", goal: "Examen", subjects: [] }),
    ).toBe(false);
    expect(
      isProfile({ name: "Justin", level: "X9", subject: "Droit", goal: "Examen", subjects: [] }),
    ).toBe(false);
    expect(
      isProfile({ name: "Justin", level: "L3", subject: "Droit", goal: "Autre", subjects: [] }),
    ).toBe(false);
  });

  it("lit un profil sérialisé", () => {
    expect(
      readProfile(
        '{"name":"Justin","level":"M1","subject":"Économie","goal":"Régularité","subjects":["Économie"]}',
      ),
    ).toEqual({
      name: "Justin",
      level: "M1",
      subject: "Économie",
      goal: "Régularité",
      subjects: ["Économie"],
    });
    expect(readProfile("json cassé")).toBeNull();
  });

  it("normalise les espaces", () => {
    expect(
      normalizeProfile({
        name: "  Justin  ",
        level: "BTS",
        subject: "  Marketing  ",
        goal: "Compréhension",
        subjects: ["  Marketing  "],
      }),
    ).toEqual({
      name: "Justin",
      level: "BTS",
      subject: "Marketing",
      goal: "Compréhension",
      subjects: ["Marketing"],
    });
  });
});
