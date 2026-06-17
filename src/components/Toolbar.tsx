import { useRef, useState } from "react";
import { useTracker } from "../state/store";
import { AddItemDialog } from "./AddItemDialog";

function download(filename: string, text: string) {
  const blob = new Blob([text], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function Toolbar() {
  const allDungeons = useTracker((s) => s.allDungeons);
  const setAllDungeons = useTracker((s) => s.setAllDungeons);
  const reset = useTracker((s) => s.reset);
  const importState = useTracker((s) => s.importState);
  const [showAdd, setShowAdd] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const s = useTracker.getState();
    // Keep only the serializable fields (skip action functions).
    const data = {
      entranceStr: s.entranceStr,
      dungeonStr: s.dungeonStr,
      rewardStr: s.rewardStr,
      allDungeons: s.allDungeons,
      addedItems: s.addedItems,
      chipMeta: s.chipMeta,
    };
    download(
      `ootr-race-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(data, null, 2),
    );
  };

  const handleImport = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        importState(data);
      } catch {
        alert("Could not read that file as a saved race.");
      }
    };
    reader.readAsText(file);
  };

  const btn =
    "rounded-md border border-slate-600 bg-slate-800 px-3 py-1.5 text-sm text-slate-200 hover:border-sky-500 hover:text-white";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <label className="flex items-center gap-2 rounded-md border border-slate-600 bg-slate-800 px-3 py-1.5 text-sm text-slate-200">
        <input
          type="checkbox"
          checked={allDungeons}
          onChange={(e) => setAllDungeons(e.target.checked)}
          className="h-4 w-4 accent-sky-500"
        />
        All Dungeons (stones required)
      </label>

      <button className={btn} onClick={() => setShowAdd(true)}>
        + Add item
      </button>
      <button className={btn} onClick={handleExport}>
        Export
      </button>
      <button className={btn} onClick={() => fileRef.current?.click()}>
        Import
      </button>
      <button
        className="rounded-md border border-rose-800 bg-rose-950/40 px-3 py-1.5 text-sm text-rose-300 hover:bg-rose-900/40"
        onClick={() => {
          if (confirm("Start a new race? This clears all current data.")) reset();
        }}
      >
        New race
      </button>

      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleImport(f);
          e.target.value = "";
        }}
      />

      {showAdd && <AddItemDialog onClose={() => setShowAdd(false)} />}
    </div>
  );
}
