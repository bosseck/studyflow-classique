import { cookies } from "next/headers";
import {
  ONE_YEAR_IN_SECONDS,
  PROFILE_COOKIE,
  normalizeProfile,
  readProfile,
  type Profile,
} from "@/lib/profile";

export function encodeProfile(profile: Profile) {
  return Buffer.from(JSON.stringify(normalizeProfile(profile)), "utf8").toString(
    "base64url",
  );
}

export function decodeProfile(raw: string | undefined | null) {
  if (!raw) {
    return null;
  }
  try {
    return readProfile(Buffer.from(raw, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

export async function getCurrentProfile() {
  const store = await cookies();
  return decodeProfile(store.get(PROFILE_COOKIE)?.value);
}

export async function setProfileCookie(profile: Profile) {
  const store = await cookies();
  store.set(PROFILE_COOKIE, encodeProfile(profile), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ONE_YEAR_IN_SECONDS,
  });
}

export async function clearProfileCookie() {
  const store = await cookies();
  store.delete(PROFILE_COOKIE);
}
