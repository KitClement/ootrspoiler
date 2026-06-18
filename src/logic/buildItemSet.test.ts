import { describe, expect, it } from "vitest";
import { buildItemSet, requiredDungeons } from "./buildItemSet";
import { parseDungeonLayout, parseRewards } from "./parseLayout";

// Vanilla entrance order; dungeons behind them are vanilla here for simplicity.
const VANILLA = "dedojafofiwashspboicge";

describe("parseLayout", () => {
  it("chunks a concatenated string into 2-letter codes", () => {
    expect(parseDungeonLayout(VANILLA).valid).toBe(true);
    expect(parseDungeonLayout(VANILLA).codes).toHaveLength(11);
  });

  it("flags duplicates and unknown codes", () => {
    const r = parseDungeonLayout("dedede");
    expect(r.valid).toBe(false);
    expect(r.errors.filter(Boolean).length).toBeGreaterThan(0);
  });

  it("rewards require 9 codes", () => {
    expect(parseRewards("stfofifiwashsplili").valid).toBe(true); // 9 codes
    expect(parseRewards("stst").valid).toBe(false);
  });
});

describe("requiredDungeons", () => {
  it("treats medallion-reward dungeons as required, stones as optional", () => {
    // Free=st, Deku=st, Dodongo=st, Jabu=fo, Forest=fi, Fire=wa, Water=sh,
    // Shadow=sp, Spirit=li  -> required = ja fo fi wa sh sp
    const rewards = parseRewards("ststst fo fi wa sh sp li").codes;
    expect(requiredDungeons(rewards, false).sort()).toEqual(
      ["fi", "fo", "ja", "sh", "sp", "wa"].sort(),
    );
  });

  it("includes stone dungeons when allDungeons is on", () => {
    const rewards = parseRewards("ststst fo fi wa sh sp li").codes;
    expect(requiredDungeons(rewards, true)).toContain("de");
    expect(requiredDungeons(rewards, true)).toContain("do");
  });
});

describe("buildItemSet", () => {
  const entrances = parseDungeonLayout(VANILLA).codes;
  const dungeons = parseDungeonLayout(VANILLA).codes;

  it("always includes boss items", () => {
    const chips = buildItemSet({
      entrances,
      dungeons,
      rewards: [],
      allDungeons: false,
    });
    const ids = chips.map((c) => c.itemId);
    expect(ids).toContain("magic");
    expect(ids).toContain("bow");
    expect(ids).toContain("light-arrows");
  });

  it("folds entrance access reqs into a required dungeon", () => {
    // Make Forest required (medallion in the Forest slot).
    const rewards = parseRewards("st st st st fo st st st st").codes;
    const chips = buildItemSet({
      entrances,
      dungeons,
      rewards,
      allDungeons: false,
    });
    const ids = chips.map((c) => c.itemId);
    // Forest interior: bow, strength-1; Forest entrance: hookshot
    expect(ids).toContain("strength-1");
    expect(ids).toContain("hookshot");
  });

  it("requires Iron Boots (not scale) for Water", () => {
    const rewards = parseRewards("st st st st st st wa st st").codes;
    const chips = buildItemSet({
      entrances,
      dungeons,
      rewards,
      allDungeons: false,
    });
    const ids = chips.map((c) => c.itemId);
    expect(ids).toContain("iron-boots");
    expect(ids).not.toContain("gold-scale");
    expect(ids).not.toContain("silver-scale");
  });

  it("collapses 'X or (Din's Fire and Magic)' to {X, Din's Fire} since Magic is guaranteed", () => {
    // Spirit required. Its conditional fire requirement is
    // (Fire Arrows) OR (Din's Fire AND Magic); Magic is always guaranteed, so
    // the merged chips reduce to a Fire Arrows / Din's Fire either-or.
    const rewards = parseRewards("st st st st st st st st sp").codes;
    const chips = buildItemSet({
      entrances,
      dungeons,
      rewards,
      allDungeons: false,
    });
    const fire = chips.filter(
      (c) => c.itemId === "fire-arrows" || c.itemId === "dins-fire",
    );
    expect(fire.map((c) => c.itemId).sort()).toEqual(["dins-fire", "fire-arrows"]);
    // Both share an OR-group (neither is forced on its own).
    expect(fire.every((c) => c.orGroup?.includes("fire-arrows"))).toBe(true);
  });

  it("forces lower Strength tiers to Required (Strength II -> Strength I)", () => {
    const rewards = parseRewards("st st st st st st st st sp").codes; // Spirit
    const chips = buildItemSet({
      entrances,
      dungeons,
      rewards,
      allDungeons: false,
    });
    const s1 = chips.find((c) => c.itemId === "strength-1");
    expect(s1?.section).toBe("required");
  });

  it("records dungeon associations (always vs sometimes) on chips", () => {
    const rewards = parseRewards("st st st st st st st st sp").codes; // Spirit
    const chips = buildItemSet({
      entrances,
      dungeons,
      rewards,
      allDungeons: false,
    });
    // Hookshot is always required for Spirit (interior + entrance option).
    const hook = chips.find((c) => c.itemId === "hookshot");
    expect(
      hook?.associations.find((a) => a.dungeonCode === "sp")?.likelihood,
    ).toBe("always");
    // Boomerang is only sometimes required for Spirit.
    const boom = chips.find((c) => c.itemId === "boomerang");
    expect(
      boom?.associations.find((a) => a.dungeonCode === "sp")?.likelihood,
    ).toBe("sometimes");
    // Magic associates with Ganon (boss).
    const magic = chips.find((c) => c.itemId === "magic");
    expect(magic?.associations.some((a) => a.dungeonCode === "ganon")).toBe(true);
  });

  it("marks an always this-or-that group member with pick keys", () => {
    const rewards = parseRewards("st st st st st fi st st st").codes; // Fire
    const chips = buildItemSet({
      entrances,
      dungeons,
      rewards,
      allDungeons: false,
    });
    // Fire entrance is (Bolero / Hookshot / Hover Boots), always required.
    const bolero = chips.find((c) => c.itemId === "bolero-of-fire");
    const fire = bolero?.associations.find((a) => a.dungeonCode === "fi");
    expect(fire?.likelihood).toBe("always");
    expect(fire?.pick?.optionKey).toBe("bolero-of-fire");
    expect(fire?.pick?.groupKey).toContain("hookshot");
  });

  it("drops an OR-group already guaranteed by an always single", () => {
    // Shadow required -> interior OR-group {bow,longshot,bombchu}. Bow is an
    // always boss item, so that OR-group should be suppressed.
    const rewards = parseRewards("st st st st st st st sh st").codes;
    const chips = buildItemSet({
      entrances,
      dungeons,
      rewards,
      allDungeons: false,
    });
    const orGroups = chips.filter((c) => c.orGroup?.includes("longshot"));
    expect(orGroups.length).toBe(0);
  });
});
