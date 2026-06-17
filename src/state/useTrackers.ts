import { useMemo } from "react";
import { useTracker } from "./store";
import {
  buildDungeonBreakdown,
  requiredDungeons,
  type DungeonRow,
} from "../logic/buildItemSet";
import { parseDungeonLayout, parseRewards } from "../logic/parseLayout";
import { DUNGEONS } from "../data/dungeons";
import { isMedallion, REWARD_SLOTS } from "../data/rewards";

/** Extract the item id encoded in a chip id (`s:`, `o:group:`, `add:`). */
export function itemIdFromChip(chipId: string): string {
  const parts = chipId.split(":");
  if (parts[0] === "o") return parts[2];
  return parts[1];
}

/** Item ids the user has marked obtained (any chip for that item is checked). */
export function useObtainedItems(): Set<string> {
  const chipMeta = useTracker((s) => s.chipMeta);
  return useMemo(() => {
    const out = new Set<string>();
    for (const [chipId, meta] of Object.entries(chipMeta)) {
      if (meta.checked) out.add(itemIdFromChip(chipId));
    }
    return out;
  }, [chipMeta]);
}

/** Per-dungeon requirement rows for the item-grid tracker. */
export function useDungeonRows(): DungeonRow[] {
  const entranceStr = useTracker((s) => s.entranceStr);
  const dungeonStr = useTracker((s) => s.dungeonStr);
  const rewardStr = useTracker((s) => s.rewardStr);
  const allDungeons = useTracker((s) => s.allDungeons);

  return useMemo(
    () =>
      buildDungeonBreakdown({
        entrances: parseDungeonLayout(entranceStr).codes,
        dungeons: parseDungeonLayout(dungeonStr).codes,
        rewards: parseRewards(rewardStr).codes,
        allDungeons,
      }),
    [entranceStr, dungeonStr, rewardStr, allDungeons],
  );
}

export interface EntranceRow {
  slot: number;
  entranceCode: string;
  dungeonCode: string;
  /** Reward of the dungeon behind this entrance (null if none / not entered). */
  reward: string | null;
  required: boolean;
}

/** Entrance → dungeon pairs with the reward behind each, for the layout tracker. */
export function useEntranceLayout(): EntranceRow[] {
  const entranceStr = useTracker((s) => s.entranceStr);
  const dungeonStr = useTracker((s) => s.dungeonStr);
  const rewardStr = useTracker((s) => s.rewardStr);
  const allDungeons = useTracker((s) => s.allDungeons);

  return useMemo(() => {
    const entrances = parseDungeonLayout(entranceStr).codes;
    const dungeons = parseDungeonLayout(dungeonStr).codes;
    const rewards = parseRewards(rewardStr).codes;
    const requiredSet = new Set(requiredDungeons(rewards, allDungeons));

    const len = Math.max(entrances.length, dungeons.length);
    const rows: EntranceRow[] = [];
    for (let i = 0; i < len; i++) {
      const dungeonCode = dungeons[i];
      const slotIdx = REWARD_SLOTS.findIndex((s) => s.dungeon === dungeonCode);
      const reward = slotIdx === -1 ? null : rewards[slotIdx] ?? null;
      rows.push({
        slot: i,
        entranceCode: entrances[i],
        dungeonCode,
        reward,
        required: dungeonCode ? requiredSet.has(dungeonCode) : false,
      });
    }
    return rows;
  }, [entranceStr, dungeonStr, rewardStr, allDungeons]);
}

/** True when a reward code counts toward the win condition (medallion, or stone w/ allDungeons). */
export function rewardIsRequired(code: string | null, allDungeons: boolean): boolean {
  if (!code) return false;
  return isMedallion(code) || (allDungeons && code === "st");
}

/** Resolve an entrance/dungeon code to its display name. */
export function dungeonName(code: string | undefined): string {
  return code ? DUNGEONS[code]?.name ?? "?" : "?";
}
