import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { NoteChipData } from "../state/useChips";
import { useTracker } from "../state/store";

export function NoteChip({ chip }: { chip: NoteChipData }) {
  const setNoteText = useTracker((s) => s.setNoteText);
  const removeNote = useTracker((s) => s.removeNote);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: chip.chipId });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-2 rounded-lg border border-amber-700/50 bg-amber-950/20 px-2 py-1.5"
    >
      <button
        className="cursor-grab select-none px-1 text-slate-500 hover:text-slate-300"
        title="Drag to reorder"
        {...attributes}
        {...listeners}
      >
        ⠿
      </button>

      <span
        className="rounded bg-amber-700/40 px-1 text-[10px] uppercase tracking-wide text-amber-200"
        title="Routing note"
      >
        note
      </span>

      <input
        className="flex-1 rounded bg-slate-900 border border-slate-700 px-2 py-1 text-sm text-slate-100 focus:outline-none focus:ring-1 focus:ring-amber-500"
        placeholder="routing note…"
        value={chip.text}
        onChange={(e) => setNoteText(chip.noteId, e.target.value)}
        spellCheck={false}
        autoFocus={chip.text === ""}
      />

      <button
        className="px-1 text-slate-500 hover:text-rose-400"
        title="Remove note"
        onClick={() => removeNote(chip.noteId)}
      >
        ✕
      </button>
    </div>
  );
}
