import { useMemo } from "react";
import { useTracker, type Section } from "./store";
import { buildItemSet, type GeneratedChip } from "../logic/buildItemSet";
import { parseDungeonLayout, parseRewards } from "../logic/parseLayout";

export interface ItemChipData extends GeneratedChip {
  kind: "item";
  checked: boolean;
  location: string;
  /** True for chips the user added manually (removable). */
  added: boolean;
}

export interface NoteChipData {
  kind: "note";
  chipId: string;
  noteId: string;
  section: Section;
  text: string;
}

export type RouteItem = ItemChipData | NoteChipData;

// Back-compat alias used by ItemChip.
export type ResolvedChip = ItemChipData;

export interface ChipsBySection {
  required: RouteItem[];
  sometimes: RouteItem[];
}

/**
 * Builds the live route lists: derived requirements + manually added items +
 * free-text notes, merged with persisted per-chip state, split and sorted per
 * section.
 */
export function useChips(): ChipsBySection {
  const entranceStr = useTracker((s) => s.entranceStr);
  const dungeonStr = useTracker((s) => s.dungeonStr);
  const rewardStr = useTracker((s) => s.rewardStr);
  const allDungeons = useTracker((s) => s.allDungeons);
  const addedItems = useTracker((s) => s.addedItems);
  const notes = useTracker((s) => s.notes);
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
        associations: [],
      }));

    const itemChips: ItemChipData[] = [...generated, ...addedChips].map((c) => {
      const meta = chipMeta[c.chipId];
      return {
        ...c,
        kind: "item",
        section: meta?.section ?? c.section,
        checked: meta?.checked ?? false,
        location: meta?.location ?? "",
        added: c.chipId.startsWith("add:"),
      };
    });

    const noteChips: NoteChipData[] = notes.map((n) => {
      const chipId = `note:${n.id}`;
      return {
        kind: "note",
        chipId,
        noteId: n.id,
        section: chipMeta[chipId]?.section ?? "required",
        text: n.text,
      };
    });

    const all: RouteItem[] = [...itemChips, ...noteChips];

    const orderOf = (chipId: string, fallback: number) =>
      chipMeta[chipId]?.order ?? fallback;

    const bySection = (section: Section) =>
      all
        .map((chip, i) => ({ chip, i }))
        .filter(({ chip }) => chip.section === section)
        .sort((a, b) => orderOf(a.chip.chipId, a.i) - orderOf(b.chip.chipId, b.i))
        .map(({ chip }) => chip);

    return {
      required: bySection("required"),
      sometimes: bySection("sometimes"),
    };
  }, [entranceStr, dungeonStr, rewardStr, allDungeons, addedItems, notes, chipMeta]);
}
