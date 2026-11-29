import { describe, expect, it } from "vitest";
import type { Profile } from "@/lib/profile";
import { decodeProfile, encodeProfile } from "@/lib/server-profile";

const profile: Profile = {
  name: "Justin",
  level: "M2",
  subject: "Finances publiques",
  goal: "Examen",
  subjects: ["Finances publiques"],
};

describe("cookie de profil", () => {
  it("encode puis décode un profil", () => {
    const encoded = encodeProfile(profile);
    expect(encoded).not.toContain("{");
    expect(decodeProfile(encoded)).toEqual(profile);
  });

  it("ignore une valeur absente ou invalide", () => {
    expect(decodeProfile(null)).toBeNull();
    expect(decodeProfile(undefined)).toBeNull();
    expect(decodeProfile("!!!")).toBeNull();
    expect(decodeProfile(Buffer.from("{\"?\"}").toString("base64url"))).toBeNull();
  });
});
