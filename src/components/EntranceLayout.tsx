import {
  useEntranceLayout,
  dungeonName,
} from "../state/useTrackers";
import { rewardIconUrl } from "../data/icons";
import { rewardName } from "../data/rewards";

export function EntranceLayout() {
  const rows = useEntranceLayout();
  const hasAny = rows.some((r) => r.entranceCode || r.dungeonCode);

  return (
    <section className="rounded-lg bg-slate-900/60 border border-slate-700 p-4">
      <h2 className="text-lg font-bold text-slate-100 mb-3">Entrance Layout</h2>
      {!hasAny ? (
        <p className="text-xs text-slate-500">
          Enter the layout boxes to see the entrance → dungeon map.
        </p>
      ) : (
        <div className="flex flex-col gap-1">
          {rows.map((row) => {
            if (!row.entranceCode && !row.dungeonCode) return null;
            return (
              <div
                key={row.slot}
                className={`flex items-center gap-2 rounded px-2 py-1 text-sm ${
                  row.required
                    ? "bg-amber-500/10 ring-1 ring-amber-500/40"
                    : "bg-slate-800/40"
                }`}
              >
                <span className="w-6 shrink-0 text-center">
                  {row.reward ? (
                    <img
                      src={rewardIconUrl(row.reward, row.required)}
                      alt={rewardName(row.reward)}
                      title={rewardName(row.reward)}
                      width={22}
                      height={22}
                      style={{ imageRendering: "pixelated" }}
                      className="inline-block"
                    />
                  ) : (
                    <span className="text-slate-600">·</span>
                  )}
                </span>
                <span className="text-slate-400">
                  {dungeonName(row.entranceCode)}
                </span>
                <span className="text-slate-600">→</span>
                <span
                  className={
                    row.required
                      ? "font-semibold text-slate-100"
                      : "text-slate-300"
                  }
                >
                  {dungeonName(row.dungeonCode)}
                </span>
              </div>
            );
          })}
        </div>
      )}
      <p className="mt-3 text-[11px] text-slate-500">
        Each row shows the dungeon behind an entrance and its reward. Highlighted
        rows are required (medallion, or stone with All Dungeons).
      </p>
    </section>
  );
}
