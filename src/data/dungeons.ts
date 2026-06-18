// Per-dungeon requirements. Two kinds:
//   interior — items needed once inside the actual dungeon
//   entrance — items needed to reach/open the overworld entrance
//
// A requirement is either a single item id, or an OR-group (array) where any one
// member suffices. `likelihood` controls which section the chip lands in.
//
// Note: Bombchu can substitute for a Bomb Bag in most spots, but the tracker
// just shows Bomb Bag as the canonical "bombs" requirement (no parenthetical).

import type { ItemDef } from "./items";

export type Likelihood = "always" | "almostAlways" | "sometimes";

/**
 * A requirement. Either a single item id, or an OR-list where each option is
 * itself either a single item id or an AND-group (nested array, all required):
 *   "bow"                            -> Bow
 *   ["a", "b"]                       -> a OR b
 *   ["bow", ["dins-fire", "magic"]]  -> Bow OR (Din's Fire AND Magic)
 */
export type Req = string | (string | string[])[];

export interface DungeonReq {
  items: Req;
  likelihood: Likelihood;
}

export interface DungeonDef {
  code: string;
  name: string;
  /** Whether this dungeon awards a reward (Well/Ice/GTG do not). */
  hasReward: boolean;
  interior: DungeonReq[];
  entrance: DungeonReq[];
}

const BOMBS: Req = "bomb-bag";

export const DUNGEONS: Record<string, DungeonDef> = {
  de: {
    code: "de",
    name: "Deku",
    hasReward: true,
    interior: [
      { items: ["bow", ["dins-fire", "magic"]], likelihood: "sometimes" },
    ],
    entrance: [{ items: "kokiri-sword", likelihood: "always" }],
  },
  do: {
    code: "do",
    name: "Dodongo",
    hasReward: true,
    interior: [{ items: BOMBS, likelihood: "always" }],
    entrance: [],
  },
  ja: {
    code: "ja",
    name: "Jabu",
    hasReward: true,
    interior: [{ items: "boomerang", likelihood: "always" }],
    entrance: [{ items: "rutos-letter", likelihood: "always" }],
  },
  fo: {
    code: "fo",
    name: "Forest",
    hasReward: true,
    interior: [
      { items: "bow", likelihood: "always" },
      { items: "strength-1", likelihood: "always" },
      { items: "hookshot", likelihood: "sometimes" },
    ],
    entrance: [{ items: "hookshot", likelihood: "always" }],
  },
  fi: {
    code: "fi",
    name: "Fire",
    hasReward: true,
    interior: [
      { items: "hammer", likelihood: "always" },
      { items: BOMBS, likelihood: "sometimes" },
      { items: "strength-1", likelihood: "sometimes" },
      { items: "bow", likelihood: "sometimes" },
    ],
    entrance: [
      {
        items: ["bolero-of-fire", "hookshot", "hover-boots"],
        likelihood: "always",
      },
    ],
  },
  wa: {
    code: "wa",
    name: "Water",
    hasReward: true,
    interior: [
      { items: "iron-boots", likelihood: "always" },
      { items: "hookshot", likelihood: "almostAlways" },
      { items: "bow", likelihood: "sometimes" },
      { items: "song-of-time", likelihood: "sometimes" },
      { items: ["hover-boots", "longshot"], likelihood: "sometimes" },
    ],
    entrance: [
      { items: "hookshot", likelihood: "always" },
      { items: "iron-boots", likelihood: "always" },
    ],
  },
  sh: {
    code: "sh",
    name: "Shadow",
    hasReward: true,
    interior: [
      { items: "hover-boots", likelihood: "always" },
      { items: BOMBS, likelihood: "always" },
      { items: ["bow", "longshot", "bombchu"], likelihood: "always" },
      { items: "zeldas-lullaby", likelihood: "always" },
      { items: "dins-fire", likelihood: "sometimes" },
      { items: "magic", likelihood: "sometimes" },
      { items: "hookshot", likelihood: "sometimes" },
    ],
    entrance: [
      { items: "nocturne-of-shadow", likelihood: "always" },
      { items: "dins-fire", likelihood: "always" },
      { items: "magic", likelihood: "always" },
    ],
  },
  sp: {
    code: "sp",
    name: "Spirit",
    hasReward: true,
    interior: [
      { items: "mirror-shield", likelihood: "always" },
      { items: "strength-2", likelihood: "always" },
      { items: "hookshot", likelihood: "always" },
      { items: ["boomerang", "slingshot", "bombchu"], likelihood: "sometimes" },
      { items: BOMBS, likelihood: "sometimes" },
      { items: "bow", likelihood: "sometimes" },
      { items: "zeldas-lullaby", likelihood: "sometimes" },
      { items: ["fire-arrows", ["dins-fire", "magic"]], likelihood: "sometimes" },
    ],
    entrance: [
      {
        items: ["hookshot", "requiem-of-spirit", "eponas-song"],
        likelihood: "always",
      },
    ],
  },
  bo: {
    code: "bo",
    name: "Well",
    hasReward: false,
    interior: [],
    entrance: [{ items: "song-of-storms", likelihood: "always" }],
  },
  ic: {
    code: "ic",
    name: "Ice",
    hasReward: false,
    interior: [],
    entrance: [
      { items: ["zeldas-lullaby", "hover-boots"], likelihood: "always" },
    ],
  },
  ge: {
    code: "ge",
    name: "GTG",
    hasReward: false,
    interior: [],
    entrance: [
      {
        items: ["hookshot", "requiem-of-spirit", "eponas-song"],
        likelihood: "always",
      },
    ],
  },
};

/** Canonical dungeon codes in spoiler-log / slot order. */
export const DUNGEON_CODES = [
  "de",
  "do",
  "ja",
  "fo",
  "fi",
  "wa",
  "sh",
  "sp",
  "bo",
  "ic",
  "ge",
] as const;

/** Items always required to beat the seed (Ganon fight), regardless of layout. */
export const BOSS_REQUIRED: string[] = ["magic", "bow", "light-arrows"];

// Re-export so logic files can import the item type from one place if needed.
export type { ItemDef };
