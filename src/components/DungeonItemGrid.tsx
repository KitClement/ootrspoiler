import { Fragment } from "react";
import { useDungeonRows, useObtainedItems } from "../state/useTrackers";
import { rewardColor } from "../data/rewards";
import { ItemIcon } from "./ItemIcon";
import { useTracker, sometimesKey } from "../state/store";
import type { ReqUnit } from "../logic/buildItemSet";

/** One AND-group: icons joined by "+", wrapped in parens when it has 2+ items. */
function AndGroup({
  items,
  obtained,
  paren,
}: {
  items: string[];
  obtained: Set<string>;
  paren: boolean;
}) {
  const wrap = paren && items.length > 1;
  return (
    <span className="inline-flex items-center gap-0.5">
      {wrap && <span className="text-xs text-slate-500">(</span>}
      {items.map((id, i) => (
        <Fragment key={id}>
          {i > 0 && <span className="text-[10px] text-slate-400">+</span>}
          <ItemIcon itemId={id} obtained={obtained.has(id)} size={24} />
        </Fragment>
      ))}
      {wrap && <span className="text-xs text-slate-500">)</span>}
    </span>
  );
}

function Unit({ unit, obtained }: { unit: ReqUnit; obtained: Set<string> }) {
  const dim = unit.likelihood !== "always";
  const isOr = unit.options.length > 1;
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded px-0.5 ${
        isOr ? "bg-slate-700/30 ring-1 ring-slate-600/50" : ""
      } ${dim ? "opacity-50" : ""}`}
      title={unit.likelihood !== "always" ? unit.likelihood : undefined}
    >
      {isOr && <span className="text-sm text-slate-500">(</span>}
      {unit.options.map((opt, i) => (
        <Fragment key={i}>
          {i > 0 && <span className="text-[10px] text-slate-500">/</span>}
          {/* Inner parens only needed to disambiguate an AND-group among OR options */}
          <AndGroup items={opt} obtained={obtained} paren={isOr} />
        </Fragment>
      ))}
      {isOr && <span className="text-sm text-slate-500">)</span>}
    </span>
  );
}

export function DungeonItemGrid() {
  const rows = useDungeonRows();
  const obtained = useObtainedItems();
  const sometimesEnabled = useTracker((s) => s.sometimesEnabled);

  // Only the Ganon row present means no dungeons are required yet.
  if (rows.length <= 1) {
    return (
      <section className="rounded-lg bg-slate-900/60 border border-slate-700 p-4">
        <h2 className="text-lg font-bold text-slate-100 mb-1">Dungeon Items</h2>
        <p className="text-xs text-slate-500">
          Enter rewards to see the items each required dungeon needs.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-lg bg-slate-900/60 border border-slate-700 p-4">
      <h2 className="text-lg font-bold text-slate-100 mb-3">Dungeon Items</h2>
      <div className="flex flex-col gap-1.5">
        {rows.map((row) => {
          const always = row.units.filter((u) => u.likelihood === "always");
          // Confirmed "sometimes" items (toggled on for this dungeon on the chips).
          const enabled = [
            ...new Set(
              row.units
                .filter((u) => u.likelihood !== "always")
                .flatMap((u) => u.options.flat()),
            ),
          ].filter((id) => sometimesEnabled[sometimesKey(id, row.code)]);
          return (
            <div key={row.code} className="flex items-center gap-2">
              <div
                className="w-16 shrink-0 text-right text-sm font-bold uppercase"
                style={{
                  color: row.reward ? rewardColor(row.reward) : "#f9a8a8",
                }}
              >
                {row.name}
              </div>
              <div className="flex flex-wrap items-center gap-1">
                {always.map((unit, i) => (
                  <Unit key={`a${i}`} unit={unit} obtained={obtained} />
                ))}
                {enabled.length > 0 && (
                  <span className="ml-1 flex flex-wrap items-center gap-1 border-l-2 border-amber-700/50 pl-2">
                    <span className="text-[9px] font-semibold uppercase tracking-wide text-amber-500/70">
                      needed
                    </span>
                    {enabled.map((id) => (
                      <ItemIcon
                        key={id}
                        itemId={id}
                        obtained={obtained.has(id)}
                        size={24}
                      />
                    ))}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-[11px] text-slate-500">
        Always-needed items show automatically. Items only <em>sometimes</em>
        required appear under “needed” once you enable them for this dungeon using
        the toggles on their chip below. “/” means any one works, “+” means all
        together. Icons light up as you check items off.
      </p>
    </section>
  );
}
