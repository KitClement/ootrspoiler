// Dungeon rewards. The rewards text box lists one 2-letter code per slot, in a
// fixed order. "Free" is the reward you start the seed already holding.

export interface RewardDef {
  code: string;
  name: string;
  /** Medallions can gate the win condition; stones are the three spiritual stones. */
  kind: "medallion" | "stone";
}

export const REWARDS: Record<string, RewardDef> = {
  st: { code: "st", name: "Spiritual Stone", kind: "stone" },
  fo: { code: "fo", name: "Forest Medallion", kind: "medallion" },
  fi: { code: "fi", name: "Fire Medallion", kind: "medallion" },
  wa: { code: "wa", name: "Water Medallion", kind: "medallion" },
  sh: { code: "sh", name: "Shadow Medallion", kind: "medallion" },
  sp: { code: "sp", name: "Spirit Medallion", kind: "medallion" },
  li: { code: "li", name: "Light Medallion", kind: "medallion" },
};

/**
 * Reward slot order. Index 0 is "Free" (pre-owned). Indices 1-8 map to the
 * actual dungeons that award a reward, in this order.
 */
export const REWARD_SLOTS: { label: string; dungeon: string | null }[] = [
  { label: "Free", dungeon: null },
  { label: "Deku", dungeon: "de" },
  { label: "Dodongo", dungeon: "do" },
  { label: "Jabu", dungeon: "ja" },
  { label: "Forest", dungeon: "fo" },
  { label: "Fire", dungeon: "fi" },
  { label: "Water", dungeon: "wa" },
  { label: "Shadow", dungeon: "sh" },
  { label: "Spirit", dungeon: "sp" },
];

export function isMedallion(code: string): boolean {
  return REWARDS[code]?.kind === "medallion";
}

export function rewardName(code: string): string {
  return REWARDS[code]?.name ?? code;
}

/** Display color for a reward code (medallion area color / stone teal). */
export const REWARD_COLOR: Record<string, string> = {
  fo: "#4caf50",
  fi: "#e53935",
  wa: "#1e88e5",
  sh: "#7e57c2",
  sp: "#fb8c00",
  li: "#fdd835",
  st: "#26a69a",
};

export function rewardColor(code: string): string {
  return REWARD_COLOR[code] ?? "#94a3b8";
}
