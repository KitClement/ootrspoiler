import { LayoutInput } from "./components/LayoutInput";
import { RewardInput } from "./components/RewardInput";
import { Toolbar } from "./components/Toolbar";
import { RouteBoard } from "./components/RouteBoard";
import { DungeonItemGrid } from "./components/DungeonItemGrid";
import { EntranceLayout } from "./components/EntranceLayout";

export default function App() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <header className="mb-4">
        <h1 className="text-2xl font-extrabold text-slate-50">
          OoTR Spoiler Race Tracker
        </h1>
        <p className="text-sm text-slate-400">
          Enter the layout and rewards from your spoiler log, then build and check
          off your route. Everything is saved in your browser.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <LayoutInput />
        <RewardInput />
      </div>

      <div className="my-4">
        <Toolbar />
      </div>

      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <DungeonItemGrid />
        <EntranceLayout />
      </div>

      <RouteBoard />

      <footer className="mt-8 border-t border-slate-800 pt-3 text-xs text-slate-600">
        Codes — Dungeons: de do ja fo fi wa sh sp bo ic ge · Rewards: st fo fi wa
        sh sp li
      </footer>
    </div>
  );
}
