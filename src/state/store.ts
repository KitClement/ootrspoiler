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

  // Free-text routing notes (chip id = `note:<id>`)
  notes: { id: string; text: string }[];

  // Confirmed "sometimes" item->dungeon needs, keyed by `<itemId>@<dungeonCode>`.
  // When true, the item shows in that dungeon's row of the Dungeon Items tracker.
  sometimesEnabled: Record<string, boolean>;

  // For an always-required "this-or-that" group, which option the user committed
  // to for a given dungeon. Keyed by `<dungeonCode>::<groupKey>` -> option key.
  orChoice: Record<string, string>;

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

  // Note management
  addNote: () => void;
  setNoteText: (id: string, text: string) => void;
  removeNote: (id: string) => void;

  // Toggle a "sometimes" item's need for a specific dungeon.
  toggleSometimes: (itemId: string, dungeonCode: string) => void;

  // Pick (or clear, if already picked) which option of an always OR-group shows
  // in a dungeon's Dungeon Items row.
  setOrChoice: (dungeonCode: string, groupKey: string, optionKey: string) => void;

  // Per-chip updates
  toggleChecked: (chipId: string) => void;
  setLocation: (chipId: string, location: string) => void;

  // Reorder: receives the new ordered chipId arrays for both sections.
  applyOrder: (required: string[], sometimes: string[]) => void;

  // Bulk
  reset: () => void;
}

function metaFor(
  chipMeta: Record<string, ChipMeta>,
  chipId: string,
): ChipMeta {
  return chipMeta[chipId] ?? { checked: false, location: "" };
}

/** Key for the sometimesEnabled map. */
export function sometimesKey(itemId: string, dungeonCode: string): string {
  return `${itemId}@${dungeonCode}`;
}

/** Key for the orChoice map (dungeon + which OR-group). */
export function orChoiceKey(dungeonCode: string, groupKey: string): string {
  return `${dungeonCode}::${groupKey}`;
}

export const useTracker = create<TrackerState>()(
  persist(
    (set) => ({
      entranceStr: "",
      dungeonStr: "",
      rewardStr: "",
      allDungeons: false,
      addedItems: [],
      notes: [],
      sometimesEnabled: {},
      orChoice: {},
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

      addNote: () =>
        set((s) => ({
          notes: [
            ...s.notes,
            { id: `${Date.now()}-${s.notes.length}`, text: "" },
          ],
        })),

      setNoteText: (id, text) =>
        set((s) => ({
          notes: s.notes.map((n) => (n.id === id ? { ...n, text } : n)),
        })),

      removeNote: (id) =>
        set((s) => {
          const chipId = `note:${id}`;
          const { [chipId]: _removed, ...rest } = s.chipMeta;
          return {
            notes: s.notes.filter((n) => n.id !== id),
            chipMeta: rest,
          };
        }),

      toggleSometimes: (itemId, dungeonCode) =>
        set((s) => {
          const key = `${itemId}@${dungeonCode}`;
          return {
            sometimesEnabled: {
              ...s.sometimesEnabled,
              [key]: !s.sometimesEnabled[key],
            },
          };
        }),

      setOrChoice: (dungeonCode, groupKey, optionKey) =>
        set((s) => {
          const key = orChoiceKey(dungeonCode, groupKey);
          const next = { ...s.orChoice };
          if (next[key] === optionKey) delete next[key];
          else next[key] = optionKey;
          return { orChoice: next };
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
          notes: [],
          sometimesEnabled: {},
          orChoice: {},
          chipMeta: {},
        }),
    }),
    { name: "ootr-spoiler-tracker" },
  ),
);
