import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { ItemChipData } from "../state/useChips";
import { itemName } from "../data/items";
import { useTracker, sometimesKey, orChoiceKey } from "../state/store";
import { rewardColor } from "../data/rewards";
import { ItemIcon } from "./ItemIcon";

const LIKELIHOOD_BADGE: Record<string, { text: string; cls: string } | null> = {
  always: null,
  almostAlways: { text: "almost always", cls: "bg-amber-600/30 text-amber-200" },
  sometimes: { text: "sometimes", cls: "bg-slate-600/40 text-slate-300" },
};

export function ItemChip({ chip }: { chip: ItemChipData }) {
  const toggleChecked = useTracker((s) => s.toggleChecked);
  const setLocation = useTracker((s) => s.setLocation);
  const removeAddedItem = useTracker((s) => s.removeAddedItem);
  const toggleSometimes = useTracker((s) => s.toggleSometimes);
  const sometimesEnabled = useTracker((s) => s.sometimesEnabled);
  const setOrChoice = useTracker((s) => s.setOrChoice);
  const orChoice = useTracker((s) => s.orChoice);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: chip.chipId });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const badge = LIKELIHOOD_BADGE[chip.likelihood];
  const orAlternatives = chip.orGroup
    ?.filter((id) => id !== chip.itemId)
    .map(itemName);

  // Plain always-required dungeons (static), always "this or that" picks
  // (radio-like per dungeon), and sometimes toggles.
  const alwaysFor = chip.associations.filter(
    (a) => a.likelihood === "always" && !a.pick,
  );
  const pickFor = chip.associations.filter(
    (a) => a.likelihood === "always" && a.pick,
  );
  const sometimesFor = chip.associations.filter((a) => a.likelihood === "sometimes");

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex flex-col gap-1 rounded-lg border px-2 py-1.5 ${
        chip.checked
          ? "border-emerald-700/60 bg-emerald-900/20"
          : "border-slate-700 bg-slate-800"
      }`}
    >
      <div className="flex items-center gap-2">
        <button
          className="cursor-grab text-slate-500 hover:text-slate-300 px-1 select-none"
          title="Drag to reorder"
          {...attributes}
          {...listeners}
        >
          ⠿
        </button>

        <input
          type="checkbox"
          checked={chip.checked}
          onChange={() => toggleChecked(chip.chipId)}
          className="h-4 w-4 accent-emerald-500"
          title="Obtained"
        />

        <ItemIcon
          itemId={chip.itemId}
          obtained={chip.checked}
          title={`${itemName(chip.itemId)} — ${chip.sources.join(", ")}`}
        />

        <div className="min-w-0">
          <div
            className={`text-sm font-medium leading-tight ${
              chip.checked ? "text-slate-400 line-through" : "text-slate-100"
            }`}
          >
            {itemName(chip.itemId)}
          </div>
          <div className="flex flex-wrap items-center gap-1">
            {chip.orGroup && (
              <span
                className="rounded bg-sky-700/40 px-1 text-[10px] text-sky-200"
                title={`Any one of: ${[itemName(chip.itemId), ...(orAlternatives ?? [])].join(" / ")}`}
              >
                any one of
              </span>
            )}
            {badge && (
              <span className={`rounded px-1 text-[10px] ${badge.cls}`}>
                {badge.text}
              </span>
            )}
          </div>
        </div>

        <input
          className="ml-auto w-40 max-w-[40vw] rounded bg-slate-900 border border-slate-700 px-2 py-1 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-sky-500"
          placeholder="location…"
          value={chip.location}
          onChange={(e) => setLocation(chip.chipId, e.target.value)}
          spellCheck={false}
        />

        {chip.added && (
          <button
            className="text-slate-500 hover:text-rose-400 px-1"
            title="Remove added item"
            onClick={() => removeAddedItem(chip.itemId)}
          >
            ✕
          </button>
        )}
      </div>

      {(alwaysFor.length > 0 || pickFor.length > 0 || sometimesFor.length > 0) && (
        <div className="flex flex-wrap items-center gap-1 pl-8 text-[10px]">
          {alwaysFor.length > 0 && (
            <span className="text-slate-500">needed&nbsp;for:</span>
          )}
          {alwaysFor.map((a) => (
            <span
              key={a.dungeonCode}
              className="rounded px-1 py-0.5 font-semibold"
              style={{
                color: a.reward ? rewardColor(a.reward) : "#f9a8a8",
                border: `1px solid ${a.reward ? rewardColor(a.reward) : "#f9a8a8"}55`,
              }}
            >
              {a.dungeonName}
            </span>
          ))}

          {pickFor.length > 0 && (
            <span className="ml-1 text-slate-500">
              required&nbsp;(pick&nbsp;to&nbsp;use):
            </span>
          )}
          {pickFor.map((a) => {
            const key = orChoiceKey(a.dungeonCode, a.pick!.groupKey);
            const on = orChoice[key] === a.pick!.optionKey;
            const color = a.reward ? rewardColor(a.reward) : "#f9a8a8";
            return (
              <button
                key={a.dungeonCode}
                onClick={() =>
                  setOrChoice(a.dungeonCode, a.pick!.groupKey, a.pick!.optionKey)
                }
                title={
                  on
                    ? `Chosen as ${a.dungeonName}'s option — click to clear`
                    : `Use this as ${a.dungeonName}'s "this or that" option`
                }
                className="rounded px-1 py-0.5 font-semibold transition-colors"
                style={{
                  color: on ? "#0b0e14" : color,
                  backgroundColor: on ? color : "transparent",
                  border: `1px solid ${color}${on ? "" : "55"}`,
                }}
              >
                {a.dungeonName}
                {on ? " ✓" : ""}
              </button>
            );
          })}

          {sometimesFor.length > 0 && (
            <span className="ml-1 text-slate-500">
              sometimes&nbsp;(tap&nbsp;to&nbsp;add):
            </span>
          )}
          {sometimesFor.map((a) => {
            const on = !!sometimesEnabled[sometimesKey(chip.itemId, a.dungeonCode)];
            const color = a.reward ? rewardColor(a.reward) : "#f9a8a8";
            return (
              <button
                key={a.dungeonCode}
                onClick={() => toggleSometimes(chip.itemId, a.dungeonCode)}
                title={
                  on
                    ? `Needed for ${a.dungeonName} — click to unset`
                    : `Mark needed for ${a.dungeonName} (adds it to that dungeon's items)`
                }
                className="rounded px-1 py-0.5 font-semibold transition-colors"
                style={{
                  color: on ? "#0b0e14" : color,
                  backgroundColor: on ? color : "transparent",
                  border: `1px solid ${color}${on ? "" : "55"}`,
                }}
              >
                {a.dungeonName}
                {on ? " ✓" : ""}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
