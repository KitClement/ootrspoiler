import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { ResolvedChip } from "../state/useChips";
import { itemInitials, itemName } from "../data/items";
import { useTracker } from "../state/store";

const LIKELIHOOD_BADGE: Record<string, { text: string; cls: string } | null> = {
  always: null,
  almostAlways: { text: "almost always", cls: "bg-amber-600/30 text-amber-200" },
  sometimes: { text: "sometimes", cls: "bg-slate-600/40 text-slate-300" },
};

export function ItemChip({ chip }: { chip: ResolvedChip }) {
  const toggleChecked = useTracker((s) => s.toggleChecked);
  const setLocation = useTracker((s) => s.setLocation);
  const removeAddedItem = useTracker((s) => s.removeAddedItem);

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

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 ${
        chip.checked
          ? "border-emerald-700/60 bg-emerald-900/20"
          : "border-slate-700 bg-slate-800"
      }`}
    >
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

      <div
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-slate-700 text-[10px] font-bold text-slate-200"
        title={chip.sources.join(", ")}
      >
        {itemInitials(chip.itemId)}
      </div>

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
  );
}
