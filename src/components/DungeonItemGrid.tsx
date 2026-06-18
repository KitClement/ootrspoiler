import { Fragment } from "react";
import { useDungeonRows, useObtainedItems } from "../state/useTrackers";
import { rewardColor } from "../data/rewards";
import { ItemIcon } from "./ItemIcon";
import { useTracker, sometimesKey, orChoiceKey } from "../state/store";
import { optionKey, optionsKey, type ReqUnit } from "../logic/buildItemSet";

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

/**
 * An always-required unit. A single option is shown as-is. A this-or-that
 * (OR) group is pickable: click an option to commit to it for this dungeon.
 * Once an option is chosen the group collapses to just that item (click it to
 * reopen the choice). Until then all options show side by side in parentheses.
 */
function AlwaysUnit({
  unit,
  code,
  obtained,
}: {
  unit: ReqUnit;
  code: string;
  obtained: Set<string>;
}) {
  const setOrChoice = useTracker((s) => s.setOrChoice);
  const chosen = useTracker(
    (s) => s.orChoice[orChoiceKey(code, optionsKey(unit.options))],
  );

  if (unit.options.length <= 1) {
    return <AndGroup items={unit.options[0] ?? []} obtained={obtained} paren={false} />;
  }

  const groupKey = optionsKey(unit.options);

  // Collapsed: only the chosen option shows; click to reopen the full choice.
  const chosenOpt = unit.options.find((o) => optionKey(o) === chosen);
  if (chosenOpt) {
    return (
      <button
        type="button"
        onClick={() => setOrChoice(code, groupKey, chosen!)}
        title="Chosen for this dungeon — click to change"
        className="rounded ring-1 ring-emerald-500/70 bg-emerald-900/30 px-0.5"
      >
        <AndGroup items={chosenOpt} obtained={obtained} paren={false} />
      </button>
    );
  }

  return (
    <span className="inline-flex items-center gap-0.5 rounded px-0.5 bg-slate-700/30 ring-1 ring-slate-600/50">
      <span className="text-sm text-slate-500">(</span>
      {unit.options.map((opt, i) => {
        const ok = optionKey(opt);
        return (
          <Fragment key={ok}>
            {i > 0 && <span className="text-[10px] text-slate-500">/</span>}
            <button
              type="button"
              onClick={() => setOrChoice(code, groupKey, ok)}
              title="Pick this option for this dungeon"
              className="rounded hover:bg-slate-600/40"
            >
              <AndGroup items={opt} obtained={obtained} paren />
            </button>
          </Fragment>
        );
      })}
      <span className="text-sm text-slate-500">)</span>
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
          // Items the user confirmed for this dungeon via the chip toggles.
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
              <div className="flex flex-wrap items-center gap-1.5">
                {always.map((unit, i) => (
                  <AlwaysUnit
                    key={`a${i}`}
                    unit={unit}
                    code={row.code}
                    obtained={obtained}
                  />
                ))}
                {enabled.map((id) => (
                  <ItemIcon
                    key={id}
                    itemId={id}
                    obtained={obtained.has(id)}
                    size={24}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-[11px] text-slate-500">
        Always-needed items show automatically. For a “this or that” group, click
        the option you’ll use to commit to it. Items only <em>sometimes</em>{" "}
        required appear once you turn them on for a dungeon using the toggles on
        their chip below. “+” means all together. Icons light up as you check
        items off.
      </p>
    </section>
  );
}
