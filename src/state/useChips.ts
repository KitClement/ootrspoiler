import { useMemo } from "react";
import { useTracker, type Section } from "./store";
import { buildItemSet, type GeneratedChip } from "../logic/buildItemSet";
import { parseDungeonLayout, parseRewards } from "../logic/parseLayout";

export interface ResolvedChip extends GeneratedChip {
  checked: boolean;
  location: string;
  /** True for chips the user added manually (removable). */
  added: boolean;
}

export interface ChipsBySection {
  required: ResolvedChip[];
  sometimes: ResolvedChip[];
}

/**
 * Builds the live chip lists: derived requirements + manually added items,
 * merged with persisted per-chip state, split and sorted per section.
 */
export function useChips(): ChipsBySection {
  const entranceStr = useTracker((s) => s.entranceStr);
  const dungeonStr = useTracker((s) => s.dungeonStr);
  const rewardStr = useTracker((s) => s.rewardStr);
  const allDungeons = useTracker((s) => s.allDungeons);
  const addedItems = useTracker((s) => s.addedItems);
  const chipMeta = useTracker((s) => s.chipMeta);

  return useMemo(() => {
    const entrances = parseDungeonLayout(entranceStr).codes;
    const dungeons = parseDungeonLayout(dungeonStr).codes;
    const rewards = parseRewards(rewardStr).codes;

    const generated = buildItemSet({
      entrances,
      dungeons,
      rewards,
      allDungeons,
    });

    // Manually added items become chips, unless already present as a derived chip.
    const derivedItemIds = new Set(generated.map((c) => c.itemId));
    const addedChips: GeneratedChip[] = addedItems
      .filter((id) => !derivedItemIds.has(id))
      .map((itemId) => ({
        chipId: `add:${itemId}`,
        itemId,
        section: "required" as Section,
        likelihood: "always" as const,
        sources: ["Added"],
      }));

    const all = [...generated, ...addedChips];

    const resolved: ResolvedChip[] = all.map((c) => {
      const meta = chipMeta[c.chipId];
      const section: Section = meta?.section ?? c.section;
      return {
        ...c,
        section,
        checked: meta?.checked ?? false,
        location: meta?.location ?? "",
        added: c.chipId.startsWith("add:"),
      };
    });

    const orderOf = (chipId: string, fallback: number) =>
      chipMeta[chipId]?.order ?? fallback;

    const bySection = (section: Section) =>
      resolved
        .map((chip, i) => ({ chip, i }))
        .filter(({ chip }) => chip.section === section)
        .sort(
          (a, b) =>
            orderOf(a.chip.chipId, a.i) - orderOf(b.chip.chipId, b.i),
        )
        .map(({ chip }) => chip);

    return {
      required: bySection("required"),
      sometimes: bySection("sometimes"),
    };
  }, [entranceStr, dungeonStr, rewardStr, allDungeons, addedItems, chipMeta]);
}
