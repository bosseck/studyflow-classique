export const LEVELS = ["L1", "L2", "L3", "M1", "M2", "Prepa", "BTS", "BUT", "Autre"] as const;

export type Level = (typeof LEVELS)[number];
