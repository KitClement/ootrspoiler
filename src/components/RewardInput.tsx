import { useTracker } from "../state/store";
import { parseRewards } from "../logic/parseLayout";
import { REWARD_SLOTS, rewardName, isMedallion } from "../data/rewards";

export function RewardInput() {
  const rewardStr = useTracker((s) => s.rewardStr);
  const setRewardStr = useTracker((s) => s.setRewardStr);
  const result = parseRewards(rewardStr);

  return (
    <section className="rounded-lg bg-slate-900/60 border border-slate-700 p-4">
      <h2 className="text-lg font-bold text-slate-100 mb-3">Dungeon Rewards</h2>
      <input
        className="w-full rounded-md bg-slate-800 border border-slate-600 px-3 py-2 font-mono tracking-wider text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
        placeholder="9 codes: Free, Deku, Dodongo, Jabu, Forest, Fire, Water, Shadow, Spirit"
        value={rewardStr}
        onChange={(e) => setRewardStr(e.target.value)}
        spellCheck={false}
        autoCapitalize="none"
      />
      <div className="mt-1 min-h-[1rem] text-xs">
        {result.codes.length > 0 && !result.valid && (
          <span className="text-rose-400">
            {result.errors.find((e) => e) ??
              `Expected 9 codes, got ${result.codes.length}`}
          </span>
        )}
      </div>

      {result.codes.length > 0 && (
        <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1 text-sm">
          {REWARD_SLOTS.map((slot, i) => {
            const code = result.codes[i];
            if (!code) return null;
            const med = isMedallion(code);
            return (
              <div key={i} className="text-slate-300">
                <span className="text-slate-400">{slot.label}: </span>
                <span
                  className={
                    med ? "font-semibold text-amber-300" : "text-teal-300"
                  }
                >
                  {rewardName(code)}
                </span>
                {slot.dungeon && med && (
                  <span className="text-emerald-400" title="Required dungeon">
                    {" "}
                    ★
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
