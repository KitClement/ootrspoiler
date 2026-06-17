import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Section = "required" | "sometimes";

export interface ChipMeta {
  checked: boolean;
  location: string;
  /** Section override set when the user drags a chip across sections. */
  section?: Section;
  /** Explicit sort position within its section, assigned on drag. */
  order?: number;
}

export interface TrackerState {
  // Raw inputs
  entranceStr: string;
  dungeonStr: string;
  rewardStr: string;
  allDungeons: boolean;

  // Manually added item ids (chip id = `add:<itemId>`)
  addedItems: string[];

  // Per-chip user data, keyed by chipId
  chipMeta: Record<string, ChipMeta>;

  // Input setters
  setEntranceStr: (v: string) => void;
  setDungeonStr: (v: string) => void;
  setRewardStr: (v: string) => void;
  setAllDungeons: (v: boolean) => void;

  // Item management
  addItem: (itemId: string) => void;
  removeAddedItem: (itemId: string) => void;

  // Per-chip updates
  toggleChecked: (chipId: string) => void;
  setLocation: (chipId: string, location: string) => void;

  // Reorder: receives the new ordered chipId arrays for both sections.
  applyOrder: (required: string[], sometimes: string[]) => void;

  // Bulk
  reset: () => void;
  importState: (data: Partial<TrackerState>) => void;
}

function metaFor(
  chipMeta: Record<string, ChipMeta>,
  chipId: string,
): ChipMeta {
  return chipMeta[chipId] ?? { checked: false, location: "" };
}

export const useTracker = create<TrackerState>()(
  persist(
    (set) => ({
      entranceStr: "",
      dungeonStr: "",
      rewardStr: "",
      allDungeons: false,
      addedItems: [],
      chipMeta: {},

      setEntranceStr: (v) => set({ entranceStr: v }),
      setDungeonStr: (v) => set({ dungeonStr: v }),
      setRewardStr: (v) => set({ rewardStr: v }),
      setAllDungeons: (v) => set({ allDungeons: v }),

      addItem: (itemId) =>
        set((s) =>
          s.addedItems.includes(itemId)
            ? s
            : { addedItems: [...s.addedItems, itemId] },
        ),

      removeAddedItem: (itemId) =>
        set((s) => {
          const chipId = `add:${itemId}`;
          const { [chipId]: _removed, ...rest } = s.chipMeta;
          return {
            addedItems: s.addedItems.filter((id) => id !== itemId),
            chipMeta: rest,
          };
        }),

      toggleChecked: (chipId) =>
        set((s) => {
          const prev = metaFor(s.chipMeta, chipId);
          return {
            chipMeta: {
              ...s.chipMeta,
              [chipId]: { ...prev, checked: !prev.checked },
            },
          };
        }),

      setLocation: (chipId, location) =>
        set((s) => {
          const prev = metaFor(s.chipMeta, chipId);
          return {
            chipMeta: { ...s.chipMeta, [chipId]: { ...prev, location } },
          };
        }),

      applyOrder: (required, sometimes) =>
        set((s) => {
          const chipMeta = { ...s.chipMeta };
          const write = (ids: string[], section: Section) => {
            ids.forEach((chipId, order) => {
              chipMeta[chipId] = {
                ...metaFor(chipMeta, chipId),
                section,
                order,
              };
            });
          };
          write(required, "required");
          write(sometimes, "sometimes");
          return { chipMeta };
        }),

      reset: () =>
        set({
          entranceStr: "",
          dungeonStr: "",
          rewardStr: "",
          allDungeons: false,
          addedItems: [],
          chipMeta: {},
        }),

      importState: (data) =>
        set((s) => ({
          entranceStr: data.entranceStr ?? s.entranceStr,
          dungeonStr: data.dungeonStr ?? s.dungeonStr,
          rewardStr: data.rewardStr ?? s.rewardStr,
          allDungeons: data.allDungeons ?? s.allDungeons,
          addedItems: data.addedItems ?? s.addedItems,
          chipMeta: data.chipMeta ?? s.chipMeta,
        })),
    }),
    { name: "ootr-spoiler-tracker" },
  ),
);
