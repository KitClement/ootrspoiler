import { useTracker } from "../state/store";
import { parseDungeonLayout } from "../logic/parseLayout";
import { DUNGEONS } from "../data/dungeons";

function CodeBox(props: {
  label: string;
  hint: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const result = parseDungeonLayout(props.value);
  return (
    <div className="flex-1 min-w-[220px]">
      <label className="block text-sm font-semibold text-slate-200 mb-1">
        {props.label}
      </label>
      <input
        className="w-full rounded-md bg-slate-800 border border-slate-600 px-3 py-2 font-mono tracking-wider text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
        placeholder={props.hint}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        spellCheck={false}
        autoCapitalize="none"
      />
      <div className="mt-1 min-h-[1rem] text-xs">
        {result.codes.length > 0 && !result.valid && (
          <span className="text-rose-400">
            {result.errors.find((e) => e) ??
              `Expected 11 codes, got ${result.codes.length}`}
          </span>
        )}
      </div>
    </div>
  );
}

export function LayoutInput() {
  const entranceStr = useTracker((s) => s.entranceStr);
  const dungeonStr = useTracker((s) => s.dungeonStr);
  const setEntranceStr = useTracker((s) => s.setEntranceStr);
  const setDungeonStr = useTracker((s) => s.setDungeonStr);

  const entrances = parseDungeonLayout(entranceStr);
  const dungeons = parseDungeonLayout(dungeonStr);

  const pairs = entrances.codes.map((entranceCode, i) => ({
    entranceCode,
    dungeonCode: dungeons.codes[i],
  }));

  return (
    <section className="rounded-lg bg-slate-900/60 border border-slate-700 p-4">
      <h2 className="text-lg font-bold text-slate-100 mb-3">Dungeon Layout</h2>
      <div className="flex flex-wrap gap-4">
        <CodeBox
          label="Entrances (order they appear)"
          hint="e.g. dedojafofiwashspboicge"
          value={entranceStr}
          onChange={setEntranceStr}
        />
        <CodeBox
          label="Actual dungeons (behind each entrance)"
          hint="e.g. fideja…"
          value={dungeonStr}
          onChange={setDungeonStr}
        />
      </div>

      {pairs.some((p) => p.entranceCode && p.dungeonCode) && (
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1 text-sm">
          {pairs.map((p, i) => {
            const e = DUNGEONS[p.entranceCode];
            const d = DUNGEONS[p.dungeonCode];
            if (!e && !d) return null;
            return (
              <div key={i} className="text-slate-300">
                <span className="text-slate-400">{e?.name ?? "?"}</span>
                <span className="text-slate-500"> entrance → </span>
                <span className="font-semibold text-slate-100">
                  {d?.name ?? "?"}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
