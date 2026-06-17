import { useMemo, useState } from "react";
import { ITEMS, type ItemCategory } from "../data/items";
import { useTracker } from "../state/store";

const CATEGORY_ORDER: ItemCategory[] = ["song", "equipment", "misc", "boss"];
const CATEGORY_LABEL: Record<ItemCategory, string> = {
  song: "Songs",
  equipment: "Equipment",
  misc: "Misc",
  boss: "Boss",
};

export function AddItemDialog({ onClose }: { onClose: () => void }) {
  const addItem = useTracker((s) => s.addItem);
  const addedItems = useTracker((s) => s.addedItems);
  const [query, setQuery] = useState("");

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    const result: Record<ItemCategory, typeof ITEMS[string][]> = {
      song: [],
      equipment: [],
      misc: [],
      boss: [],
    };
    Object.values(ITEMS).forEach((item) => {
      if (q && !item.name.toLowerCase().includes(q)) return;
      result[item.category].push(item);
    });
    return result;
  }, [query]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-20"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-lg border border-slate-700 bg-slate-900 p-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-100">Add item</h2>
          <button
            className="text-slate-400 hover:text-slate-200"
            onClick={onClose}
          >
            ✕
          </button>
        </div>
        <input
          autoFocus
          className="mb-3 w-full rounded-md bg-slate-800 border border-slate-600 px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
          placeholder="Search items…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="max-h-[50vh] overflow-y-auto pr-1">
          {CATEGORY_ORDER.map((cat) =>
            grouped[cat].length === 0 ? null : (
              <div key={cat} className="mb-3">
                <h3 className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-500">
                  {CATEGORY_LABEL[cat]}
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {grouped[cat].map((item) => {
                    const added = addedItems.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        disabled={added}
                        onClick={() => addItem(item.id)}
                        className={`rounded-full border px-2.5 py-1 text-xs ${
                          added
                            ? "cursor-default border-emerald-700 bg-emerald-900/30 text-emerald-300"
                            : "border-slate-600 bg-slate-800 text-slate-200 hover:border-sky-500 hover:text-white"
                        }`}
                      >
                        {item.name}
                        {added && " ✓"}
                      </button>
                    );
                  })}
                </div>
              </div>
            ),
          )}
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Added items appear in the Required section. Items already required by a
          dungeon can't be added twice.
        </p>
      </div>
    </div>
  );
}
