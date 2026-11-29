export const LEVELS = [
  "6e",
  "5e",
  "4e",
  "3e",
  "Seconde",
  "Première",
  "Terminale",
  "L1",
  "L2",
  "L3",
  "M1",
  "M2",
  "Prepa",
  "BTS",
  "BUT",
  "Autre",
] as const;

export type Level = (typeof LEVELS)[number];

export const LEVEL_GROUPS = {
  college: ["6e", "5e", "4e", "3e"],
  lycee: ["Seconde", "Première", "Terminale"],
  superieur: ["L1", "L2", "L3", "M1", "M2", "Prepa", "BTS", "BUT", "Autre"],
} as const;

export type LevelGroup = keyof typeof LEVEL_GROUPS;

export const LEVEL_LABELS: Record<Level, string> = {
  "6e": "6ème",
  "5e": "5ème",
  "4e": "4ème",
  "3e": "3ème",
  Seconde: "Seconde",
  Première: "Première",
  Terminale: "Terminale",
  L1: "Licence 1",
  L2: "Licence 2",
  L3: "Licence 3",
  M1: "Master 1",
  M2: "Master 2",
  Prepa: "Prépa",
  BTS: "BTS",
  BUT: "BUT",
  Autre: "Autre",
};
