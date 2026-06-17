import { Fragment } from "react";
import { useDungeonRows, useObtainedItems } from "../state/useTrackers";
import { rewardColor } from "../data/rewards";
import { ItemIcon } from "./ItemIcon";
import type { ReqUnit } from "../logic/buildItemSet";

function Unit({
  unit,
  obtained,
}: {
  unit: ReqUnit;
  obtained: Set<string>;
}) {
  const dim = unit.likelihood !== "always";
  const isGroup = unit.items.length > 1;
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded px-0.5 ${
        isGroup ? "bg-slate-700/30 ring-1 ring-slate-600/50" : ""
      } ${dim ? "opacity-50" : ""}`}
      title={unit.likelihood !== "always" ? unit.likelihood : undefined}
    >
      {isGroup && <span className="text-sm text-slate-500">(</span>}
      {unit.items.map((id, i) => (
        <Fragment key={id}>
          {i > 0 && <span className="text-[10px] text-slate-500">/</span>}
          <ItemIcon itemId={id} obtained={obtained.has(id)} size={24} />
        </Fragment>
      ))}
      {isGroup && <span className="text-sm text-slate-500">)</span>}
    </span>
  );
}

export function DungeonItemGrid() {
  const rows = useDungeonRows();
  const obtained = useObtainedItems();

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
          const maybe = row.units.filter((u) => u.likelihood !== "always");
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
                {maybe.length > 0 && (
                  <span className="ml-1 flex flex-wrap items-center gap-1 border-l-2 border-slate-600 pl-2">
                    <span className="text-[9px] font-semibold uppercase tracking-wide text-slate-500">
                      if&nbsp;needed
                    </span>
                    {maybe.map((unit, i) => (
                      <Unit key={`m${i}`} unit={unit} obtained={obtained} />
                    ))}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-[11px] text-slate-500">
        Icons light up as you check items off in the route below. Faded items are
        only sometimes required; “/” means any one of them works.
      </p>
    </section>
  );
}
