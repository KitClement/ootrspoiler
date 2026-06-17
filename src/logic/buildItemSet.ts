// Derives the set of item chips a racer must chase, from the parsed layout +
// rewards. The heart of the tool.
//
// Rules (from the spec):
//   - A dungeon is REQUIRED when its reward is a medallion. With `allDungeons`
//     on, stone-reward dungeons are required too.
//   - Each required actual dungeon contributes its interior requirements AND the
//     access requirements of whichever entrance leads to it (positional pairing).
//   - Boss items (Magic, Bow, Light Arrows) are always required.
//   - "always" requirements -> Required section; "almostAlways"/"sometimes" ->
//     Sometimes section.
//   - Either/or requirements become separate chips that share an `orGroup`.
//   - An OR-group is dropped if one of its members is already guaranteed by an
//     "always" single requirement (you'll have it anyway).

import {
  BOSS_REQUIRED,
  DUNGEONS,
  type DungeonReq,
  type Likelihood,
} from "../data/dungeons";
import { isMedallion, REWARD_SLOTS } from "../data/rewards";

/**
 * Progressive prerequisites: an upgrade implies the lower tiers (you collect
 * them in sequence), so each lower tier is itself required. Maps an item to its
 * immediate predecessor; the chain is resolved transitively.
 */
const PROGRESSIVE_PREREQ: Record<string, string> = {
  "gold-scale": "silver-scale",
  longshot: "hookshot",
  "strength-2": "strength-1",
  "strength-3": "strength-2",
};

/** Reward code for an actual-dungeon code, from the parsed rewards box. */
function rewardForDungeon(dungeonCode: string, rewards: string[]): string | null {
  const slot = REWARD_SLOTS.findIndex((s) => s.dungeon === dungeonCode);
  if (slot === -1) return null;
  return rewards[slot] ?? null;
}

export interface GeneratedChip {
  /** Stable id, unique across the generated set. */
  chipId: string;
  itemId: string;
  section: "required" | "sometimes";
  likelihood: Likelihood;
  /** When part of an either/or choice, all item ids in that choice (incl. this). */
  orGroup?: string[];
  /** Human labels describing why this item is needed (for tooltips). */
  sources: string[];
}

interface Unit {
  /** Sorted item ids; length 1 = single, >1 = OR-group. */
  items: string[];
  likelihood: Likelihood;
  sources: Set<string>;
}

const LIKELIHOOD_RANK: Record<Likelihood, number> = {
  always: 3,
  almostAlways: 2,
  sometimes: 1,
};

function unitKey(items: string[]): string {
  return items.length === 1 ? `s:${items[0]}` : `o:${items.join("|")}`;
}

function addReq(
  units: Map<string, Unit>,
  req: DungeonReq,
  source: string,
): void {
  const items = (Array.isArray(req.items) ? [...req.items] : [req.items]).sort();
  if (items.length === 0) return;
  const key = unitKey(items);
  const existing = units.get(key);
  if (existing) {
    if (LIKELIHOOD_RANK[req.likelihood] > LIKELIHOOD_RANK[existing.likelihood]) {
      existing.likelihood = req.likelihood;
    }
    existing.sources.add(source);
  } else {
    units.set(key, {
      items,
      likelihood: req.likelihood,
      sources: new Set([source]),
    });
  }
}

export interface BuildInput {
  /** Parsed entrance-layout codes (index-aligned with `dungeons`). */
  entrances: string[];
  /** Parsed actual-dungeon codes. */
  dungeons: string[];
  /** Parsed reward codes (9 slots: Free + 8 dungeons). */
  rewards: string[];
  allDungeons: boolean;
}

/** Which actual-dungeon codes are required, based on rewards + allDungeons. */
export function requiredDungeons(
  rewards: string[],
  allDungeons: boolean,
): string[] {
  const out: string[] = [];
  REWARD_SLOTS.forEach((slot, i) => {
    if (!slot.dungeon) return; // "Free" slot
    const reward = rewards[i];
    if (!reward) return;
    if (isMedallion(reward) || (allDungeons && reward === "st")) {
      out.push(slot.dungeon);
    }
  });
  return out;
}

export function buildItemSet(input: BuildInput): GeneratedChip[] {
  const { entrances, dungeons, rewards, allDungeons } = input;
  const units = new Map<string, Unit>();

  // Boss / win-condition items (always).
  for (const itemId of BOSS_REQUIRED) {
    addReq(units, { items: itemId, likelihood: "always" }, "Ganon");
  }

  const required = requiredDungeons(rewards, allDungeons);
  for (const code of required) {
    const dungeon = DUNGEONS[code];
    if (!dungeon) continue;

    // Interior requirements of the actual dungeon.
    for (const req of dungeon.interior) {
      addReq(units, req, dungeon.name);
    }

    // Access requirements of the entrance that leads to this dungeon
    // (positional pairing: find the slot where the dungeon box equals `code`).
    const slot = dungeons.indexOf(code);
    if (slot !== -1) {
      const entranceCode = entrances[slot];
      const entrance = DUNGEONS[entranceCode];
      if (entrance) {
        for (const req of entrance.entrance) {
          addReq(units, req, `${entrance.name} entrance`);
        }
      }
    }
  }

  // Set of item ids guaranteed by an "always" single requirement.
  const guaranteed = new Set<string>();
  for (const unit of units.values()) {
    if (unit.items.length === 1 && unit.likelihood === "always") {
      guaranteed.add(unit.items[0]);
    }
  }

  const chips: GeneratedChip[] = [];
  for (const unit of units.values()) {
    const section: GeneratedChip["section"] =
      unit.likelihood === "always" ? "required" : "sometimes";
    const sources = [...unit.sources];

    if (unit.items.length === 1) {
      chips.push({
        chipId: `s:${unit.items[0]}`,
        itemId: unit.items[0],
        section,
        likelihood: unit.likelihood,
        sources,
      });
    } else {
      // Drop OR-groups already satisfied by a guaranteed single item.
      if (unit.items.some((id) => guaranteed.has(id))) continue;
      const groupKey = unit.items.join("|");
      for (const itemId of unit.items) {
        chips.push({
          chipId: `o:${groupKey}:${itemId}`,
          itemId,
          section,
          likelihood: unit.likelihood,
          orGroup: unit.items,
          sources,
        });
      }
    }
  }

  // Progressive prerequisites: needing an upgrade forces every lower tier into
  // Required (you can't have the Gold Scale without the Silver Scale, etc.).
  const present = new Set(chips.map((c) => c.itemId));
  const forced = new Set<string>();
  for (const id of present) {
    let cur: string | undefined = PROGRESSIVE_PREREQ[id];
    while (cur) {
      forced.add(cur);
      cur = PROGRESSIVE_PREREQ[cur];
    }
  }
  for (const id of forced) {
    const single = chips.find((c) => c.chipId === `s:${id}`);
    if (single) {
      single.section = "required";
      single.likelihood = "always";
    } else {
      chips.push({
        chipId: `s:${id}`,
        itemId: id,
        section: "required",
        likelihood: "always",
        sources: ["Progressive prerequisite"],
      });
    }
  }

  return chips;
}

// ---------------------------------------------------------------------------
// Per-dungeon breakdown (for the dungeon item-grid tracker). Unlike the merged
// chip set, this keeps each dungeon's requirements separate and un-deduped.

export interface ReqUnit {
  /** Item ids; length 1 = single requirement, >1 = either/or. */
  items: string[];
  likelihood: Likelihood;
}

export interface DungeonRow {
  /** Dungeon code, or "ganon" for the boss row. */
  code: string;
  name: string;
  /** Reward code for this dungeon (null for Ganon). */
  reward: string | null;
  units: ReqUnit[];
}

export function buildDungeonBreakdown(input: BuildInput): DungeonRow[] {
  const { entrances, dungeons, rewards, allDungeons } = input;
  const rows: DungeonRow[] = [];

  for (const code of requiredDungeons(rewards, allDungeons)) {
    const dungeon = DUNGEONS[code];
    if (!dungeon) continue;

    const units: ReqUnit[] = [];
    const push = (req: DungeonReq) =>
      units.push({
        items: Array.isArray(req.items) ? req.items : [req.items],
        likelihood: req.likelihood,
      });

    // Entrance access first (you need to get there), then interior.
    const slot = dungeons.indexOf(code);
    if (slot !== -1) {
      const entrance = DUNGEONS[entrances[slot]];
      if (entrance) entrance.entrance.forEach(push);
    }
    dungeon.interior.forEach(push);

    rows.push({
      code,
      name: dungeon.name,
      reward: rewardForDungeon(code, rewards),
      units,
    });
  }

  // Ganon / win-condition row.
  rows.push({
    code: "ganon",
    name: "Ganon",
    reward: null,
    units: BOSS_REQUIRED.map((id) => ({
      items: [id],
      likelihood: "always" as Likelihood,
    })),
  });

  return rows;
}
