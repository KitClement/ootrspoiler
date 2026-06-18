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
//   - A requirement is OR-of-AND: a list of options, each option one or more
//     items that must all be held. Either/or options become separate chips that
//     share an `orGroup`.
//   - When building chips, items guaranteed by an "always" single requirement
//     are pruned from options; an option that becomes empty satisfies the whole
//     requirement, so it is dropped.

import {
  BOSS_REQUIRED,
  DUNGEONS,
  type DungeonReq,
  type Likelihood,
  type Req,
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

export type AssocLikelihood = "always" | "sometimes";

/** A dungeon (or Ganon) that needs this item, and how firmly. */
export interface DungeonAssoc {
  dungeonCode: string;
  dungeonName: string;
  /** Reward code of the dungeon (for coloring); null for Ganon. */
  reward: string | null;
  likelihood: AssocLikelihood;
  /**
   * Set when this item is one option of an always-required "this or that"
   * group for the dungeon: the user picks which option to actually use. Keys
   * match the Dungeon Items tracker (groupKey = optionsKey, optionKey = this
   * option). Absent for plain singles and for sometimes requirements.
   */
  pick?: { groupKey: string; optionKey: string };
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
  /** Dungeons/Ganon that need this item, split by always vs sometimes. */
  associations: DungeonAssoc[];
}

/** OR-list where each option is an AND-group of item ids (all required). */
export type Options = string[][];

interface Unit {
  options: Options;
  likelihood: Likelihood;
  sources: Set<string>;
}

const LIKELIHOOD_RANK: Record<Likelihood, number> = {
  always: 3,
  almostAlways: 2,
  sometimes: 1,
};

/** Normalize a requirement into OR-of-AND options, with each AND-group sorted. */
export function toOptions(req: Req): Options {
  if (typeof req === "string") return [[req]];
  return req.map((opt) => (Array.isArray(opt) ? [...opt].sort() : [opt]));
}

/** Stable key for one OR option (AND-group of items). */
export function optionKey(option: string[]): string {
  return [...option].sort().join("+");
}

/** Stable key identifying a whole OR-group (all its options). */
export function optionsKey(options: Options): string {
  return options.map(optionKey).sort().join("|");
}

function addReq(units: Map<string, Unit>, req: DungeonReq, source: string): void {
  const options = toOptions(req.items);
  if (options.length === 0) return;
  const key = optionsKey(options);
  const existing = units.get(key);
  if (existing) {
    if (LIKELIHOOD_RANK[req.likelihood] > LIKELIHOOD_RANK[existing.likelihood]) {
      existing.likelihood = req.likelihood;
    }
    existing.sources.add(source);
  } else {
    units.set(key, {
      options,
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

const isPlainSingle = (options: Options) =>
  options.length === 1 && options[0].length === 1;

export function buildItemSet(input: BuildInput): GeneratedChip[] {
  const { entrances, dungeons, rewards, allDungeons } = input;
  const units = new Map<string, Unit>();

  // Per-item dungeon associations. For a given (item, dungeon) pair we keep the
  // most-definite category: a plain always-single beats an always OR-member
  // (pick), which beats a sometimes requirement.
  const assoc = new Map<string, Map<string, DungeonAssoc>>();
  const catRank = (a: DungeonAssoc) =>
    a.likelihood === "sometimes" ? 0 : a.pick ? 1 : 2;
  const recordAssoc = (itemId: string, a: DungeonAssoc) => {
    let m = assoc.get(itemId);
    if (!m) {
      m = new Map();
      assoc.set(itemId, m);
    }
    const ex = m.get(a.dungeonCode);
    if (!ex || catRank(a) > catRank(ex)) m.set(a.dungeonCode, a);
  };

  // Record every atom of one requirement. Always OR-groups carry pick keys so
  // the user can choose which option to use; sometimes/plain singles do not.
  const recordReq = (
    req: DungeonReq,
    code: string,
    name: string,
    reward: string | null,
    forceAlways = false,
  ) => {
    const options = toOptions(req.items);
    const lk: AssocLikelihood =
      forceAlways || req.likelihood === "always" ? "always" : "sometimes";
    const isOr = options.length > 1;
    const groupKey = optionsKey(options);
    for (const opt of options) {
      const ok = optionKey(opt);
      for (const atom of opt) {
        recordAssoc(atom, {
          dungeonCode: code,
          dungeonName: name,
          reward,
          likelihood: lk,
          pick: isOr && lk === "always" ? { groupKey, optionKey: ok } : undefined,
        });
      }
    }
  };

  // Boss / win-condition items (always).
  for (const itemId of BOSS_REQUIRED) {
    addReq(units, { items: itemId, likelihood: "always" }, "Ganon");
    recordAssoc(itemId, {
      dungeonCode: "ganon",
      dungeonName: "Ganon",
      reward: null,
      likelihood: "always",
    });
  }

  const required = requiredDungeons(rewards, allDungeons);
  for (const code of required) {
    const dungeon = DUNGEONS[code];
    if (!dungeon) continue;
    const reward = rewardForDungeon(code, rewards);

    // Interior requirements of the actual dungeon.
    for (const req of dungeon.interior) {
      addReq(units, req, dungeon.name);
      recordReq(req, code, dungeon.name, reward);
    }

    // Access requirements of the entrance that leads to this dungeon
    // (positional pairing: find the slot where the dungeon box equals `code`).
    const slot = dungeons.indexOf(code);
    if (slot !== -1) {
      const entrance = DUNGEONS[entrances[slot]];
      if (entrance) {
        for (const req of entrance.entrance) {
          addReq(units, req, `${entrance.name} entrance`);
          // Entrance access is always needed to reach this dungeon.
          recordReq(req, code, dungeon.name, reward, true);
        }
      }
    }
  }

  // Items guaranteed by an "always" plain-single requirement.
  const guaranteed = new Set<string>();
  for (const unit of units.values()) {
    if (unit.likelihood === "always" && isPlainSingle(unit.options)) {
      guaranteed.add(unit.options[0][0]);
    }
  }

  // Build chips, deduping by chipId (keep the highest likelihood / merge sources).
  const chipMap = new Map<string, GeneratedChip>();
  const addChip = (chip: GeneratedChip) => {
    const existing = chipMap.get(chip.chipId);
    if (!existing) {
      chipMap.set(chip.chipId, chip);
      return;
    }
    if (LIKELIHOOD_RANK[chip.likelihood] > LIKELIHOOD_RANK[existing.likelihood]) {
      existing.likelihood = chip.likelihood;
      existing.section = chip.section;
    }
    existing.sources = [...new Set([...existing.sources, ...chip.sources])];
  };

  for (const unit of units.values()) {
    const section: GeneratedChip["section"] =
      unit.likelihood === "always" ? "required" : "sometimes";
    const sources = [...unit.sources];

    // Plain single requirement (also the source of "guaranteed") — always kept.
    if (isPlainSingle(unit.options)) {
      const itemId = unit.options[0][0];
      addChip({ chipId: `s:${itemId}`, itemId, section, likelihood: unit.likelihood, sources, associations: [] });
      continue;
    }

    // Prune guaranteed items from each option; an emptied option means the whole
    // requirement is already satisfied for free, so drop it.
    const reduced = unit.options.map((o) => o.filter((a) => !guaranteed.has(a)));
    if (reduced.some((o) => o.length === 0)) continue;

    // With Magic/Bow always guaranteed, AND-groups reduce to singles in practice;
    // flatten remaining options into a single OR-group of distinct items.
    const atoms = [...new Set(reduced.flat())].sort();
    if (atoms.length === 1) {
      addChip({ chipId: `s:${atoms[0]}`, itemId: atoms[0], section, likelihood: unit.likelihood, sources, associations: [] });
    } else {
      const groupKey = atoms.join("|");
      for (const itemId of atoms) {
        addChip({
          chipId: `o:${groupKey}:${itemId}`,
          itemId,
          section,
          likelihood: unit.likelihood,
          orGroup: atoms,
          sources,
          associations: [],
        });
      }
    }
  }

  const chips = [...chipMap.values()];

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
        associations: [],
      });
    }
  }

  // A "pick" association is moot when its OR-group is already satisfied for free
  // by a guaranteed item (e.g. Spirit's entrance hookshot/requiem/epona when
  // Hookshot is independently required) — drop those so they don't show.
  const pickSatisfied = (a: DungeonAssoc) =>
    a.pick != null &&
    a.pick.groupKey
      .split("|")
      .flatMap((o) => o.split("+"))
      .some((atom) => guaranteed.has(atom));

  // Attach dungeon associations: plain-always, then always-picks, then
  // sometimes; ties broken by dungeon name.
  for (const chip of chips) {
    chip.associations = [...(assoc.get(chip.itemId)?.values() ?? [])]
      .filter((a) => !pickSatisfied(a))
      .sort(
        (a, b) =>
          catRank(b) - catRank(a) || a.dungeonName.localeCompare(b.dungeonName),
      );
  }

  return chips;
}

// ---------------------------------------------------------------------------
// Per-dungeon breakdown (for the dungeon item-grid tracker). Unlike the merged
// chip set, this keeps each dungeon's requirements separate, un-deduped, and
// shows them verbatim (including compound "and" groups).

export interface ReqUnit {
  /** OR-of-AND options. One option of one item = a plain single requirement. */
  options: Options;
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
      units.push({ options: toOptions(req.items), likelihood: req.likelihood });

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
      options: [[id]],
      likelihood: "always" as Likelihood,
    })),
  });

  return rows;
}
